/**
 * IndexedDB-backed persistence for FinanCarePersonal. There is no backend - the profile,
 * accounts, categories, transactions, budgets, savings goals and recurring payments all live
 * entirely in this browser. Same hand-rolled openDb/withStore wrapper shape FinanCareLite uses.
 */

import { DEFAULT_CATEGORIES, DEFAULT_ACCOUNTS } from "./options";
import { generateDueTransactions } from "./finance";
import { kategoriteQeMungojne } from "./kategorite";
import { todayISO } from "./format";
import { blobNeDataUrl, dataUrlNeBlob, emriSkedarit, ringjeshFaturen, thumbNeDataUrl } from "./images";
import { krijoZip, lexoZip } from "./zip";
import { pastroKonfigurimin, ruajKonfigurimin, vendosCelesinESesionit } from "./supabase";
import { dekripto, dekriptoBlob, enkripto, enkriptoBlob, eshteZarf } from "./shifrimi";

const DB_NAME = "financarepersonal";
const DB_VERSION = 8;

export const STORES = {
  profile: "profile",
  accounts: "accounts",
  categories: "categories",
  transactions: "transactions",
  budgets: "budgets",
  goals: "goals",
  recurring: "recurring",
  // Debt notes (cards, loans, money lent out). Deliberately a store of its own and never read by
  // the balance maths - see finance.js.
  borxhet: "borxhet",
  // Planned purchases for a month: money the user knows will go out but has not spent yet. Like
  // debts they are not transactions, so they never move a balance - they only reserve part of the
  // month's money so the daily allowance stops handing it out (finance.js).
  planet: "planet",
  // Shared-expense groups (a trip, a flat): the members, the bills and how each was split - see
  // lib/grupet.js. Off-ledger like the debt notes: only the transactions a group books move money.
  grupet: "grupet",
  // Trips: a name, the days, the tag their spending carries, a currency and a budget - see
  // lib/udhetimet.js. Off-ledger like the groups: a trip reads the transactions, it adds none.
  udhetimet: "udhetimet",
  // Invoice photos, split in two on purpose: `faturat` holds only the small metadata record (name,
  // size, thumbnail, which transaction it belongs to) and is loaded with everything else, while the
  // full-size image sits in `faturaSkedaret` keyed by the same id and is read only when a picture is
  // actually opened. Keeping the pictures out of the in-memory snapshot is what lets the app go on
  // loading its whole database at startup.
  faturat: "faturat",
  faturaSkedaret: "faturaSkedaret",
  // Tombstones: `${store}:${id}` of every record deleted on this device, with the moment it went.
  // Nothing else in the app reads them - they exist so that sync (lib/sinkronizimi.js) can tell
  // "this record was deleted here" apart from "this device has never seen that record", which is
  // the same absence to look at and the difference between a delete travelling to the other
  // device and the other device putting the record straight back.
  fshirjet: "fshirjet",
};

const PROFILE_KEY = "main";

/**
 * The lock's own settings: the wrapped data key, the passkey it belongs to, the recovery code's
 * salt (see kycja.js). Deliberately *not* in `STORES`: it is not ledger data, it never syncs, it is
 * never exported, and "Pastro të gjitha të dhënat" - which clears every store in `STORES` - must
 * leave the lock standing. A wipe that quietly removed the lock would hand the next person who
 * picks up the phone an unlocked app.
 */
const STORI_SIGURISE = "siguria";
const CELESI_KYCJES = "kycja";

/**
 * The stores whose records take part in sync, and the id of the profile record inside it.
 *
 * `faturat` is the invoice photos' *metadata* only, and only while the profile says
 * `fotoNeCloud` - sync reads past it otherwise (`lexoGjendjen` in sinkronizimi.js). The pictures
 * themselves never go into the table: they are binary and by far the largest thing here, so they
 * travel through the project's Storage bucket instead (fotoCloud.js), and `faturaSkedaret` stays
 * out of this list for good. The thumbnail inside the metadata record is a Blob, which JSON cannot
 * carry, so it is left behind on the way up and rebuilt from the downloaded photo on the way down.
 */
export const SINK_STORES = [
  STORES.accounts,
  STORES.categories,
  STORES.transactions,
  STORES.budgets,
  STORES.goals,
  STORES.recurring,
  STORES.borxhet,
  STORES.planet,
  STORES.grupet,
  STORES.udhetimet,
  STORES.faturat,
];

export const SINK_PROFILE_ID = PROFILE_KEY;

/**
 * A version upgrade cannot start while another tab, window or the installed app still holds the
 * database open at the older version. The browser reports that with `blocked` and then simply keeps
 * the request waiting - so the app used to sit on "Duke ngarkuar të dhënat..." forever with nothing
 * to explain it.
 *
 * The request is deliberately left waiting, because that is what eventually succeeds: the moment
 * the other side closes, `success` fires on this very request and the app carries on. Abandoning it
 * and opening a fresh one is worse than useless - the abandoned request stays pending in the
 * browser and every later open() queues behind it, which is a hang with extra steps.
 *
 * So instead of failing, the wait is announced to whoever is listening (the UI), and un-announced
 * when it clears.
 */
const degjuesitBllokimit = new Set();

/** Subscribe to "the database is held open elsewhere" / "it just cleared". Returns an unsubscribe. */
export function onBllokimBaze(fn) {
  degjuesitBllokimit.add(fn);
  return () => degjuesitBllokimit.delete(fn);
}

function njoftoBllokimin(bllokuar) {
  degjuesitBllokimit.forEach((fn) => fn(bllokuar));
}

/**
 * "Something in this browser's ledger just changed." Announced by every write below and listened
 * to by automatic sync (Context/SyncContext.jsx), which is what lets a transaction typed on the
 * phone reach the laptop without anyone pressing a button. Deliberately announced from the
 * database rather than from the forms: there is one write path and a dozen forms.
 *
 * Writes made *by* sync while applying what it downloaded go through the `*Raw` helpers and stay
 * silent, so applying a change never schedules another sync to announce it back.
 */
const degjuesitNdryshimit = new Set();

export function onNdryshimLokal(fn) {
  degjuesitNdryshimit.add(fn);
  return () => degjuesitNdryshimit.delete(fn);
}

function njoftoNdryshim() {
  degjuesitNdryshimit.forEach((fn) => fn());
}

/** A phone can freeze the other tab so thoroughly that the browser never gets round to firing
 * `blocked`. Waiting this long with no answer means the same thing to the user, so it is reported
 * the same way. Opening a personal ledger is otherwise instant. */
const AFATI_BLLOKIMIT = 5000;

let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB nuk suportohet në këtë shfletues"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORES.profile)) {
        db.createObjectStore(STORES.profile);
      }
      // Accounts and categories are seeded only at first creation - from then on the user fully
      // owns both lists (can rename, recolor or delete every default row without it coming back
      // on the next load).
      if (!db.objectStoreNames.contains(STORES.accounts)) {
        const store = db.createObjectStore(STORES.accounts, { keyPath: "id" });
        DEFAULT_ACCOUNTS.forEach((a) => store.add(a));
      }
      if (!db.objectStoreNames.contains(STORES.categories)) {
        const store = db.createObjectStore(STORES.categories, { keyPath: "id" });
        DEFAULT_CATEGORIES.forEach((c) => store.add(c));
      }
      if (!db.objectStoreNames.contains(STORES.transactions)) {
        db.createObjectStore(STORES.transactions, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORES.budgets)) {
        db.createObjectStore(STORES.budgets, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORES.goals)) {
        db.createObjectStore(STORES.goals, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORES.recurring)) {
        db.createObjectStore(STORES.recurring, { keyPath: "id" });
      }
      // Added in DB_VERSION 2. The `contains` guard is what lets an existing database gain the
      // store on the next open without touching anything already in it.
      if (!db.objectStoreNames.contains(STORES.borxhet)) {
        db.createObjectStore(STORES.borxhet, { keyPath: "id" });
      }
      // Added in DB_VERSION 3, same guard: an existing database gains the store on the next open.
      if (!db.objectStoreNames.contains(STORES.planet)) {
        db.createObjectStore(STORES.planet, { keyPath: "id" });
      }
      // Added in DB_VERSION 4, which is why the guards matter: a database already at 3 has the
      // planned purchases above and gains only these two on the next open.
      if (!db.objectStoreNames.contains(STORES.faturat)) {
        const store = db.createObjectStore(STORES.faturat, { keyPath: "id" });
        // Every lookup is "the invoices of this transaction", so it goes through an index rather
        // than a full scan of every picture ever attached.
        store.createIndex("transaksioniId", "transaksioniId", { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.faturaSkedaret)) {
        // Plain blobs, keyed by the invoice id - a Blob has no fields to use as a keyPath.
        db.createObjectStore(STORES.faturaSkedaret);
      }
      // Added in DB_VERSION 5, for sync. A database that never syncs simply keeps an empty store.
      if (!db.objectStoreNames.contains(STORES.fshirjet)) {
        db.createObjectStore(STORES.fshirjet, { keyPath: "celesi" });
      }
      // Added in DB_VERSION 6, for shared-expense groups. Same guard as every store above.
      if (!db.objectStoreNames.contains(STORES.grupet)) {
        db.createObjectStore(STORES.grupet, { keyPath: "id" });
        // A database that existed before this store may have been syncing with a device already on
        // the newer release. Its older copy skipped the `grupet` rows it could not store, and its
        // pull watermark has moved past them since - so an incremental pull would never bring
        // them. One full download does, and costs nothing on a device that has never synced.
        if (e.oldVersion > 0) kerkoShkarkimTePlote();
      }
      // Added in DB_VERSION 7, for trips - same guard, and the same full download for a database
      // that may have been syncing with a device that already had them.
      if (!db.objectStoreNames.contains(STORES.udhetimet)) {
        db.createObjectStore(STORES.udhetimet, { keyPath: "id" });
        if (e.oldVersion > 0) kerkoShkarkimTePlote();
      }
      // Added in DB_VERSION 8, for the fingerprint / Face ID lock. One record, out-of-line key.
      if (!db.objectStoreNames.contains(STORI_SIGURISE)) {
        db.createObjectStore(STORI_SIGURISE);
      }
    };
    // The request keeps waiting either way; these only decide whether the user is told about it.
    let njoftuar = false;
    const raportoBllokimin = () => {
      if (njoftuar) return;
      njoftuar = true;
      njoftoBllokimin(true);
    };
    const pastro = () => {
      clearTimeout(roja);
      if (njoftuar) njoftoBllokimin(false);
    };
    const roja = setTimeout(raportoBllokimin, AFATI_BLLOKIMIT);

    req.onsuccess = () => {
      const db = req.result;
      // Without this, an older tab left open from before a DB_VERSION bump holds its connection
      // open forever and every new tab/reload's indexedDB.open() blocks silently - the app just
      // hangs on "Duke ngarkuar...". Closing on versionchange lets the newer connection proceed.
      db.onversionchange = () => db.close();
      pastro();
      resolve(db);
    };
    req.onerror = () => {
      pastro();
      dbPromise = null;
      reject(req.error);
    };
    req.onblocked = raportoBllokimin;
  });
  return dbPromise;
}

function withStore(store, mode, body) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(store, mode);
        const req = body(tx.objectStore(store));
        let result;
        if (req) req.onsuccess = () => (result = req.result);
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      })
  );
}

/** Same as `withStore`, for the writes that must land in two stores or in neither - an invoice
 * record without its picture (or the other way round) would be a dead row. */
function withStores(stores, mode, body) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(stores, mode);
        body(...stores.map((name) => tx.objectStore(name)));
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      })
  );
}

// ---- encryption at rest ----
//
// When the lock is on, every ledger record is stored encrypted (lib/shifrimi.js) and decrypted on
// the way out, here, so nothing above this file - DataContext, sync, the exports - ever sees the
// difference. The tombstones are the one store left in the clear: they hold a store name, an id
// and a timestamp, and sync reads them without caring about anything else.

/** Stores whose records are encrypted while the lock is on. */
const STORET_E_SHIFRUARA = new Set(Object.values(STORES).filter((s) => s !== STORES.fshirjet));

/** What stays readable beside the envelope: the keyPath IndexedDB needs to file the record, and
 * the one indexed field. Ids only - never an amount, a name or a date. */
function fushatHapur(store) {
  if (store === STORES.profile || store === STORES.faturaSkedaret) return [];
  if (store === STORES.faturat) return ["id", "transaksioniId"];
  return ["id"];
}

/** Where a ciphertext belongs, bound into it (AES-GCM additional data) - see shifrimi.js. */
const kontekstiRekordit = (store, celesi) => `${store}:${celesi}`;

/**
 * The data key while the app is unlocked, null otherwise. Lives only in this page's memory: a
 * reload, or the auto-lock (which is a reload), is what forgets it.
 */
let celesiDhenave = null;

/** The lock's settings as last read or written here, `undefined` until the first read. */
let metaKycjes;

/** Decrypted records, keyed by store and id, valid while the stored envelope keeps the same iv.
 * Every save reloads the whole ledger (DataContext), and without this each reload would decrypt
 * every transaction again for the sake of the one that changed. */
const kujtesa = new Map();

const shenjaIv = (zarfi) => Array.from(zarfi.iv, (b) => b.toString(16).padStart(2, "0")).join("");

export class GabimKycjeje extends Error {}

/**
 * Whether a value in this shape may be written given the lock settings stored *right now*. Checked
 * inside every write transaction (see `shkruaj`), against the record read in that same transaction,
 * because the copy of the settings in this tab's memory can be stale: another tab may have switched
 * the lock on or off a second ago. Writing plain data under a lock, or encrypted data nothing can
 * open any more, are both refused instead.
 *
 * `migrimi: "hapje"` is a lock being switched off: the data key is still there to read, but every
 * write already goes out in the clear, which is what lets the sweep in `rishifro` finish.
 */
function formaLejohet(meta, eshteIShifruar) {
  const shkruhetHapur = !meta || meta.migrimi === "hapje";
  return eshteIShifruar ? !shkruhetHapur : shkruhetHapur;
}

function shkruhetShifruar() {
  return Boolean(metaKycjes) && metaKycjes.migrimi !== "hapje";
}

async function siguroMeten() {
  if (metaKycjes === undefined) await lexoKycjen();
}

/** A record as it goes to disk: encrypted when the lock says so, untouched otherwise. */
async function pergatit(store, rekordi, celesi) {
  if (!STORET_E_SHIFRUARA.has(store)) return rekordi;
  await siguroMeten();
  if (!shkruhetShifruar()) return rekordi;
  if (!celesiDhenave) throw new GabimKycjeje("Aplikacioni është i kyçur - hapeni para se të ruani.");
  const konteksti = kontekstiRekordit(store, celesi);
  if (store === STORES.faturaSkedaret) return enkriptoBlob(celesiDhenave, rekordi, konteksti);
  return enkripto(celesiDhenave, rekordi, konteksti, fushatHapur(store));
}

/** A record as it comes off disk. Plain records pass through whatever the lock says: a lock being
 * switched on encrypts the database in passes, and is readable at every point in between. */
async function hap(store, vlera, celesi) {
  if (!eshteZarf(vlera)) return vlera;
  if (!celesiDhenave) throw new GabimKycjeje("Të dhënat janë të kyçura.");
  const konteksti = kontekstiRekordit(store, celesi);
  if (store === STORES.faturaSkedaret) return dekriptoBlob(celesiDhenave, vlera, konteksti);

  const shenja = shenjaIv(vlera);
  const ruajtur = kujtesa.get(konteksti);
  if (ruajtur?.shenja === shenja) return structuredClone(ruajtur.rekordi);
  const rekordi = await dekripto(celesiDhenave, vlera, konteksti);
  kujtesa.set(konteksti, { shenja, rekordi });
  return structuredClone(rekordi);
}

/** The id a stored value is filed under - for decrypting a `getAll`, where the keys are not handed
 * back beside the values. */
const celesiIVleres = (store, vlera) => (store === STORES.profile ? PROFILE_KEY : vlera?.id);

/**
 * The one way prepared values reach disk: in a transaction that also reads the lock's settings, and
 * that aborts rather than write a value whose form those settings do not allow (`formaLejohet`).
 * `hyrjet` are `[store, vlera, celesi?]` - the key only for the out-of-line stores.
 */
function shkruaj(hyrjet) {
  const storet = [...new Set(hyrjet.map(([store]) => store)), STORI_SIGURISE];
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storet, "readwrite");
        let refuzuar = false;
        const kerkesa = tx.objectStore(STORI_SIGURISE).get(CELESI_KYCJES);
        kerkesa.onsuccess = () => {
          const meta = kerkesa.result;
          const keq = hyrjet.some(([store, vlera]) => STORET_E_SHIFRUARA.has(store) && !formaLejohet(meta, eshteZarf(vlera)));
          if (keq) {
            refuzuar = true;
            metaKycjes = meta;
            tx.abort();
            return;
          }
          hyrjet.forEach(([store, vlera, celesi]) => {
            if (celesi === undefined) tx.objectStore(store).put(vlera);
            else tx.objectStore(store).put(vlera, celesi);
          });
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () =>
          reject(
            refuzuar
              ? new GabimKycjeje("Kyçja e aplikacionit ndryshoi në një dritare tjetër. Rifreskoni faqen.")
              : tx.error
          );
      })
  );
}

/** The lock's settings, or null when there is no lock. */
export function lexoKycjen() {
  return withStore(STORI_SIGURISE, "readonly", (s) => s.get(CELESI_KYCJES)).then((meta) => {
    metaKycjes = meta ?? null;
    return metaKycjes;
  });
}

export function ruajKycjen(meta) {
  return withStore(STORI_SIGURISE, "readwrite", (s) => s.put(meta, CELESI_KYCJES)).then(() => {
    metaKycjes = meta;
  });
}

export function fshiKycjen() {
  return withStore(STORI_SIGURISE, "readwrite", (s) => s.delete(CELESI_KYCJES)).then(() => {
    metaKycjes = null;
  });
}

/** Hands this page the data key (after an unlock) or takes it away. The saved Supabase session is
 * encrypted with the same key, so it is told too. */
export async function vendosCelesin(celesi) {
  celesiDhenave = celesi;
  kujtesa.clear();
  await vendosCelesinESesionit(celesi);
}

export function eshteIHapur() {
  return Boolean(celesiDhenave);
}

/**
 * Brings every stored record to one form: `"shifro"` encrypts what is still plain, `"hap"` decrypts
 * what is still encrypted. Run when the lock is switched on or off; the settings must already say
 * which way writes go (see `formaLejohet`), so anything saved meanwhile lands in the target form
 * by itself.
 *
 * Done store by store rather than in one transaction, because the photos alone can be hundreds of
 * megabytes and would all have to sit in memory at once. That is safe for the same reason reads
 * accept both forms: a sweep interrupted halfway (a closed tab, a dead battery) leaves a database
 * that still opens and still reads, and the next unlock simply carries on (`migrimi` in the
 * settings says it has to).
 *
 * Each record is written back only if it is *still* in the old form inside the writing
 * transaction. Since every other write already produces the new form, "still old" means "nobody
 * touched it since it was read" - so the sweep can never put an older version of a record over an
 * edit made while it ran.
 */
export async function rishifro(drejtimi, onProgres) {
  if (!celesiDhenave) throw new GabimKycjeje("Aplikacioni është i kyçur.");
  const neSynim = (vlera) => (drejtimi === "shifro" ? eshteZarf(vlera) : !eshteZarf(vlera));
  const kthe = async (store, vlera, celesi) => {
    const konteksti = kontekstiRekordit(store, celesi);
    if (drejtimi === "hap") {
      return store === STORES.faturaSkedaret ? dekriptoBlob(celesiDhenave, vlera, konteksti) : dekripto(celesiDhenave, vlera, konteksti);
    }
    return store === STORES.faturaSkedaret
      ? enkriptoBlob(celesiDhenave, vlera, konteksti)
      : enkripto(celesiDhenave, vlera, konteksti, fushatHapur(store));
  };

  const storet = [...STORET_E_SHIFRUARA].filter((s) => s !== STORES.faturaSkedaret);
  const fotot = await withStore(STORES.faturaSkedaret, "readonly", (s) => s.getAllKeys());
  const gjithsej = storet.length + (fotot?.length ?? 0);
  let bere = 0;
  onProgres?.(bere, gjithsej);

  for (const store of storet) {
    const [vlerat, celesat] = await Promise.all([
      withStore(store, "readonly", (s) => s.getAll()),
      withStore(store, "readonly", (s) => s.getAllKeys()),
    ]);
    const hyrjet = [];
    for (let i = 0; i < (vlerat ?? []).length; i++) {
      if (neSynim(vlerat[i])) continue;
      hyrjet.push([celesat[i], await kthe(store, vlerat[i], celesat[i])]);
    }
    await shkruajNeseNukNdryshoi(store, hyrjet, neSynim);
    onProgres?.(++bere, gjithsej);
  }

  // One picture at a time: read, convert, write back - never the whole album in memory.
  for (const id of fotot ?? []) {
    const vlera = await withStore(STORES.faturaSkedaret, "readonly", (s) => s.get(id));
    if (vlera !== undefined && !neSynim(vlera)) {
      await shkruajNeseNukNdryshoi(STORES.faturaSkedaret, [[id, await kthe(STORES.faturaSkedaret, vlera, id)]], neSynim);
    }
    onProgres?.(++bere, gjithsej);
  }
  kujtesa.clear();
}

/** The conditional write behind `rishifro`: each value goes in only if what is stored under its key
 * is still not in the target form. */
function shkruajNeseNukNdryshoi(store, hyrjet, neSynim) {
  if (hyrjet.length === 0) return Promise.resolve();
  const jashteRreshtit = store === STORES.profile || store === STORES.faturaSkedaret;
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction([store, STORI_SIGURISE], "readwrite");
        const objektet = tx.objectStore(store);
        let refuzuar = false;
        const kerkesa = tx.objectStore(STORI_SIGURISE).get(CELESI_KYCJES);
        kerkesa.onsuccess = () => {
          if (!formaLejohet(kerkesa.result, eshteZarf(hyrjet[0][1]))) {
            refuzuar = true;
            tx.abort();
            return;
          }
          hyrjet.forEach(([celesi, vlera]) => {
            const tani = objektet.get(celesi);
            tani.onsuccess = () => {
              if (tani.result === undefined || neSynim(tani.result)) return;
              if (jashteRreshtit) objektet.put(vlera, celesi);
              else objektet.put(vlera);
            };
          });
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () =>
          reject(refuzuar ? new GabimKycjeje("Kyçja e aplikacionit ndryshoi në një dritare tjetër.") : tx.error);
      })
  );
}

export function makeId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

// ---- generic list-store helpers ----

export function getAll(store) {
  return withStore(store, "readonly", (s) => s.getAll()).then((all) =>
    Promise.all((all ?? []).map((v) => hap(store, v, celesiIVleres(store, v))))
  );
}

export function getOne(store, id) {
  return withStore(store, "readonly", (s) => s.get(id)).then((v) => hap(store, v, id));
}

/**
 * Writes a record and stamps it with the moment it was written.
 *
 * Two fields make sync possible, and both are written here - at the single point every ordinary
 * change already passes through - so no form, page or importer has to remember them.
 *
 * `sinkPezull` means "changed on this device and not yet accepted by the cloud". It is a flag
 * rather than a comparison of timestamps, and that is the whole point: a phone whose clock is an
 * hour behind would otherwise produce edits that *look* older than the copy they replace, and the
 * next sync would quietly throw them away. A flag cannot be wrong about that.
 *
 * `perditesuar` is the moment of the change, kept for ordering. Once a record has been through the
 * cloud it holds the time the *server* gave it (sinkronizimi.js writes that back), so comparisons
 * between two devices are made in one clock rather than in two.
 *
 * The one path that must *not* be stamped is sync applying what came down from the cloud - that
 * record already has a timestamp, the one it was given on the device where it was edited, and
 * replacing it with "now" would make an old edit look like the newest one everywhere. That path
 * uses `putRaw`.
 */
export async function put(store, record) {
  const stamped = { ...record, perditesuar: Date.now(), sinkPezull: true };
  await shkruaj([[store, await pergatit(store, stamped, stamped.id)]]);
  njoftoNdryshim();
  return stamped;
}

/** Writes a record exactly as given, keeping its own `perditesuar`. For the sync apply path. */
export async function putRaw(store, record) {
  await shkruaj([[store, await pergatit(store, record, record.id)]]);
  return record;
}

/**
 * The timestamp given to records that predate sync, and to the starter lists: the oldest one there
 * is, rather than "now". Sync reads it (see `pastampuarat` in sinkronizimi.js); it lives here
 * because the writes that need it are here and `db.js` cannot import the file that imports it.
 *
 * A record dated this way is still *offered* to the cloud, and still loses to anything the cloud
 * already holds under the same id. That combination is the whole point - see `putSeed`.
 */
export const KOHA_PARA_SINKRONIZIMIT = 1;

/**
 * Writes one of the app's own starter records - a default account, a default category.
 *
 * Not `put`, and the difference has cost somebody their categories. The starter lists have **fixed
 * ids**: `kat_ushqim` is the same row on every device that ever existed. So a device that seeds
 * them writes rows that already exist in the cloud, renamed and recolored over months - and with
 * `put`, those seeded rows are dated *now* and flagged as this device's unsent change, which means
 * they beat the cloud copy and the rename is overwritten everywhere. Wipe a tablet, reconnect it,
 * and a hundred-odd untouched defaults go up over the real ones.
 *
 * Dated `KOHA_PARA_SINKRONIZIMIT` instead, a seeded row behaves exactly as it should: it is
 * uploaded when the cloud has never heard of it, and it loses every time the cloud has anything of
 * its own to say about that id.
 */
export async function putSeed(store, record) {
  const stamped = { ...record, perditesuar: KOHA_PARA_SINKRONIZIMIT, sinkPezull: true };
  await shkruaj([[store, await pergatit(store, stamped, stamped.id)]]);
  njoftoNdryshim();
  return stamped;
}

/**
 * Tells the next sync to download the **whole** cloud table rather than only what changed.
 *
 * The date on a seeded record is what makes the cloud's version of that id win - but only if the
 * cloud's version is in the batch that came down, and an incremental pull returns only rows newer
 * than this device's watermark. A category the cloud has held unchanged since March is not in that
 * batch. So on a device that has been syncing for months, restoring the starter lists wrote a
 * factory "Ushqim & Pije" that nothing came down to beat - and the push, an upsert, which always
 * wins, carried it over the renamed one on every other device.
 *
 * One full download closes it: the cloud's row arrives, beats the seed locally (`gjendjaLokale`
 * keeps a seed out of "unsent wins"), and lands among the keys the push then skips.
 *
 * Called once per seeding run, not once per record: it writes to `localStorage` and wakes every
 * listener of the sync configuration, and a restore of the starter lists writes 121 rows.
 */
export function kerkoShkarkimTePlote() {
  try {
    ruajKonfigurimin({ shkarkimIPloteTjeter: true });
  } catch {
    // No sync configured, or storage refused: nothing to schedule, and the seeding still stands.
  }
}

/**
 * The same, for many records of one store in a single transaction.
 *
 * A first sync applies every record the cloud holds; done one transaction at a time that is one
 * round trip through the database engine per transaction, which on a phone with a few thousand
 * rows is seconds of the app looking stuck. One transaction for the lot is the same work with one
 * commit — and it is also all-or-nothing, so an interrupted sync leaves a batch either fully
 * applied or not at all.
 */
export async function putRawShume(store, records) {
  if (records.length === 0) return;
  // Encrypted before the transaction opens: IndexedDB commits a transaction the moment it is left
  // waiting on anything that is not one of its own requests, WebCrypto included.
  const gati = await Promise.all(records.map(async (record) => [store, await pergatit(store, record, record.id)]));
  await shkruaj(gati);
}

/** Deletes many records of one store and leaves their tombstones, in one transaction across both
 * stores — a deletion without its tombstone would be undone by the next sync. */
export function fshiRawShume(store, hyrjet) {
  if (hyrjet.length === 0) return Promise.resolve();
  // An invoice deleted on another device takes its picture with it here too - the metadata is what
  // synced, but the picture is what fills the disk, and nothing would ever point at it again.
  if (store === STORES.faturat) {
    return withStores([store, STORES.fshirjet, STORES.faturaSkedaret], "readwrite", (objektet, varret, skedaret) => {
      hyrjet.forEach(({ id, perditesuar }) => {
        objektet.delete(id);
        skedaret.delete(id);
        varret.put({ celesi: `${store}:${id}`, store, id, perditesuar, sinkPezull: false });
      });
    });
  }
  return withStores([store, STORES.fshirjet], "readwrite", (objektet, varret) => {
    hyrjet.forEach(({ id, perditesuar }) => {
      objektet.delete(id);
      varret.put({ celesi: `${store}:${id}`, store, id, perditesuar, sinkPezull: false });
    });
  });
}

/** Records many tombstones at once, for the push path marking deletions as sent. */
export function shenoFshirjetShume(hyrjet) {
  if (hyrjet.length === 0) return Promise.resolve();
  return withStore(STORES.fshirjet, "readwrite", (s) => {
    hyrjet.forEach(({ store, id, perditesuar, sinkPezull = false }) => {
      s.put({ celesi: `${store}:${id}`, store, id, perditesuar, sinkPezull });
    });
    return null;
  });
}

/**
 * Deletes a record and leaves a tombstone behind, so the deletion can travel to the other devices.
 * Without one, the next sync would see a record present in the cloud and absent here, conclude
 * this device had simply never received it, and download it again - deleting anything would be
 * impossible on a synced ledger.
 */
export function remove(store, id) {
  return withStore(store, "readwrite", (s) => s.delete(id))
    .then(() => (SINK_STORES.includes(store) ? shenoFshirjen(store, id) : undefined))
    .then(() => njoftoNdryshim())
    .then(() => undefined);
}

export function shenoFshirjen(store, id, perditesuar = Date.now(), sinkPezull = true) {
  return withStore(STORES.fshirjet, "readwrite", (s) =>
    s.put({ celesi: `${store}:${id}`, store, id, perditesuar, sinkPezull })
  ).then(() => undefined);
}

export function getFshirjet() {
  return getAll(STORES.fshirjet);
}

/**
 * Withdraws tombstones for records that exist again.
 *
 * Ids are unique, so a deleted record normally never comes back - except for the two places that
 * write a record whose id is chosen rather than generated: restoring the default categories (their
 * ids are fixed, so deleting "Ushqim" and asking for the defaults back re-creates that very id)
 * and importing a backup taken before the deletion. Leaving the tombstone in place would let the
 * next sync delete the record again, on this device and on every other one.
 */
export function hiqFshirjet(celesat) {
  if (celesat.length === 0) return Promise.resolve();
  return withStore(STORES.fshirjet, "readwrite", (s) => {
    celesat.forEach((celesi) => s.delete(celesi));
    return null;
  });
}

export function clearStore(store) {
  return withStore(store, "readwrite", (s) => s.clear()).then(() => undefined);
}

/**
 * Empties every store that takes part in sync, plus the tombstones - for "take the cloud copy and
 * forget what is here", the one honest way to make a device match the cloud exactly.
 *
 * The profile is deliberately left alone (the cloud's copy overwrites it a moment later if there
 * is one, and if there is not, the device keeps its own currency and targets rather than losing
 * them), and so are the invoice photos - their metadata too, although it can sync: the picture
 * beside it may exist nowhere else (photo sync off, or not uploaded yet), and a photo whose
 * transaction does not come back is swept up at the next load anyway (`fshiFaturatJetime`). The
 * tombstones have to go with the records: a tombstone kept here would travel straight back out and
 * delete the very row that has just been downloaded.
 */
export async function pastroStoretSink() {
  await Promise.all([
    ...SINK_STORES.filter((store) => store !== STORES.faturat).map((store) => clearStore(store)),
    clearStore(STORES.fshirjet),
  ]);
}

/**
 * Adds default categories the database has never seen. The store is seeded once at creation, so a
 * browser that opened the app before a release would otherwise never get the categories added by
 * that release (this is how "Këste të Kartelës" reached existing installs).
 *
 * Deleting a default records its id in `kategoriTeHequra` on the profile, so a category the user
 * threw away stays gone - only genuinely new ones appear.
 *
 * A default *subcategory* is held to one more condition: its parent has to be there. Someone who
 * deleted "Ushqim & Pije" a year ago said they do not use it, and shipping five of its
 * subcategories into their list as five new top-level categories is not what they asked for.
 * (The rule itself is `kategoriteQeMungojne` in kategorite.js, where it is tested.)
 */
export async function ensureDefaultCategories() {
  const [categories, profile] = await Promise.all([getAll(STORES.categories), getProfile()]);
  const munguara = kategoriteQeMungojne(DEFAULT_CATEGORIES, categories, profile?.kategoriTeHequra);
  if (munguara.length === 0) return false;
  // `putSeed`, not `put`: these carry the same fixed ids the user's other devices have been
  // renaming for months, and an untouched default must never win against one of those.
  await Promise.all(munguara.map((c) => putSeed(STORES.categories, c)));
  kerkoShkarkimTePlote();
  return true;
}

/**
 * Books whatever the "regjistroje vetë" schedules owe, at their planned value.
 *
 * Only schedules the user explicitly marked automatic are touched; everything else keeps waiting
 * for the confirmation dialog, where the amount can still be corrected. Run once at startup, so a
 * month away from the app catches up in one go.
 */
export async function bookAutomaticRecurring(todayStr = todayISO()) {
  const recurring = await getAll(STORES.recurring);
  const automatike = recurring.filter((r) => r.automatike && r.aktiv !== false);
  if (automatike.length === 0) return 0;

  let numri = 0;
  for (const rec of automatike) {
    const { transactions, updated, changed } = generateDueTransactions(rec, todayStr);
    if (!changed) continue;
    await Promise.all([
      ...transactions.map((tx) => put(STORES.transactions, { ...tx, automatike: true })),
      put(STORES.recurring, updated),
    ]);
    numri += transactions.length;
  }
  return numri;
}

/** Loads everything the dashboard/statistics pages need in one round trip. */
export function getAllData() {
  return Promise.all([
    getProfile(),
    getAll(STORES.accounts),
    getAll(STORES.categories),
    getAll(STORES.transactions),
    getAll(STORES.budgets),
    getAll(STORES.goals),
    getAll(STORES.recurring),
    getAll(STORES.borxhet),
    getAll(STORES.planet),
    getAll(STORES.grupet),
    getAll(STORES.udhetimet),
    // Metadata only - the pictures themselves stay on disk until one is opened.
    getAll(STORES.faturat),
  ]).then(
    ([profile, accounts, categories, transactions, budgets, goals, recurring, borxhet, planet, grupet, udhetimet, faturat]) => ({
      profile: profile ?? {},
      accounts,
      categories,
      transactions,
      budgets,
      goals,
      recurring,
      borxhet,
      planet,
      grupet,
      udhetimet,
      faturat,
    })
  );
}

// ---- invoice photos ----

/**
 * Metadata + picture in one transaction, so a half-written invoice can never be left behind.
 *
 * Stamped like `put`, because the metadata syncs: a new or re-encoded picture is a change the other
 * devices have to hear about. `mungonSkedari` goes - the picture written here is the one the record
 * describes, by definition.
 */
export async function ruajFaturen(meta, blob) {
  const { mungonSkedari: _mungonSkedari, ...paster } = meta;
  const stamped = { ...paster, perditesuar: Date.now(), sinkPezull: true };
  const [metaGati, blobGati] = await Promise.all([
    pergatit(STORES.faturat, stamped, stamped.id),
    pergatit(STORES.faturaSkedaret, blob, stamped.id),
  ]);
  await shkruaj([
    [STORES.faturat, metaGati],
    [STORES.faturaSkedaret, blobGati, stamped.id],
  ]);
  njoftoNdryshim();
  return stamped;
}

/**
 * A picture that came down from the cloud, written beside the metadata sync already applied - with
 * the thumbnail rebuilt from it. Silent and unstamped, like `putRaw`: nothing changed here, this
 * device only caught up, and stamping it would send the record straight back out as news.
 */
export async function ruajFaturenNgaCloud(meta, blob) {
  const { mungonSkedari: _mungonSkedari, ...paster } = meta;
  const [metaGati, blobGati] = await Promise.all([
    pergatit(STORES.faturat, paster, paster.id),
    pergatit(STORES.faturaSkedaret, blob, paster.id),
  ]);
  await shkruaj([
    [STORES.faturat, metaGati],
    [STORES.faturaSkedaret, blobGati, paster.id],
  ]);
  return paster;
}

/** The ids that have a picture on this device - keys only, so nothing is read or decrypted. */
export function idteMeSkedar() {
  return withStore(STORES.faturaSkedaret, "readonly", (s) => s.getAllKeys()).then((k) => new Set(k ?? []));
}

/** The full-size image, read on demand when a picture is opened. */
export function getFaturaBlob(id) {
  return withStore(STORES.faturaSkedaret, "readonly", (s) => s.get(id)).then((v) => hap(STORES.faturaSkedaret, v, id));
}

/** Deletes an invoice and leaves a tombstone, like `remove` - with photo sync on, that is how the
 * deletion reaches the other devices and the bucket. */
export function fshiFaturen(id) {
  return withStores([STORES.faturat, STORES.faturaSkedaret], "readwrite", (faturat, skedaret) => {
    faturat.delete(id);
    skedaret.delete(id);
  })
    .then(() => shenoFshirjen(STORES.faturat, id))
    .then(() => njoftoNdryshim());
}

export function faturatPerTransaksion(transaksioniId) {
  return withStore(STORES.faturat, "readonly", (s) =>
    s.index("transaksioniId").getAll(transaksioniId)
  ).then((all) => Promise.all((all ?? []).map((v) => hap(STORES.faturat, v, v.id))));
}

/**
 * Applies the list a form was editing to what is actually stored: pictures the user removed are
 * deleted and the newly picked ones (the entries still carrying a `blob`) are written. Nothing is
 * touched until the transaction itself is saved, so cancelling the dialog leaves no orphans.
 */
export async function sinkronizoFaturat(transaksioniId, faturat) {
  const ekzistuese = await faturatPerTransaksion(transaksioniId);
  const mbeten = new Set(faturat.map((f) => f.id));
  await Promise.all(ekzistuese.filter((f) => !mbeten.has(f.id)).map((f) => fshiFaturen(f.id)));
  await Promise.all(
    faturat
      .filter((f) => f.blob)
      .map(({ blob, ...meta }) => ruajFaturen({ ...meta, transaksioniId }, blob))
  );
}

/** Deleting a transaction from any of the places that can delete one leaves its pictures behind,
 * so the load path sweeps up whatever no longer belongs to anything. */
export async function fshiFaturatJetime(faturat, transactions) {
  const idte = new Set(transactions.map((t) => t.id));
  const jetime = faturat.filter((f) => !idte.has(f.transaksioniId));
  if (jetime.length === 0) return faturat;
  await Promise.all(jetime.map((f) => fshiFaturen(f.id)));
  return faturat.filter((f) => idte.has(f.transaksioniId));
}

/**
 * Re-encodes every stored photo at the given setting - what makes lowering the quality worth
 * anything to someone who already has a year of invoices. Each one is read, squeezed and written
 * back on its own, so a run that is interrupted (a closed tab, a full quota) still leaves every
 * picture it already reached smaller and every other one untouched.
 */
export async function ringjeshFaturat(faturat, celesiCilesise, onProgres) {
  let uKursye = 0;
  let ngjeshur = 0;
  for (let i = 0; i < faturat.length; i++) {
    const fatura = faturat[i];
    onProgres?.(i, faturat.length);
    try {
      const blob = await getFaturaBlob(fatura.id);
      if (!blob) continue;
      const re = await ringjeshFaturen(blob, celesiCilesise);
      if (!re) continue;
      const { blob: iRi, ...meta } = re;
      await ruajFaturen({ ...fatura, ...meta }, iRi);
      uKursye += blob.size - iRi.size;
      ngjeshur++;
    } catch {
      // One unreadable picture must not stop the rest of the run.
    }
  }
  onProgres?.(faturat.length, faturat.length);
  return { ngjeshur, uKursye };
}

/** How much room the browser has given this origin and how much is left - the only warning a
 * user gets before writes start failing, since nothing here is stored anywhere else. */
export async function hapesiraRuajtjes() {
  if (!navigator.storage?.estimate) return null;
  try {
    const { usage, quota } = await navigator.storage.estimate();
    return { perdorur: usage ?? 0, kuota: quota ?? 0 };
  } catch {
    return null;
  }
}

// ---- durability ----
// Without a backend, "the browser deleted it" is total loss. Browsers evict ordinary site storage
// when a device runs low, and WebKit clears script-writable storage for a site left unvisited for
// seven days of browsing - which would take the whole ledger, not only the photos. Persistent
// storage is the standard way to ask to be exempt from that.

export async function ruajtjaEshteQendrueshme() {
  if (!navigator.storage?.persisted) return null;
  try {
    return await navigator.storage.persisted();
  } catch {
    return null;
  }
}

/** Chrome and Edge decide silently from how engaged the user is with the site, Firefox asks. Safari
 * ignores the request, and there the equivalent is adding the app to the home screen - a
 * home-screen web app keeps its own counter and is not subject to the seven-day sweep. */
export async function kerkoRuajtjeQendrueshme() {
  if (!navigator.storage?.persist) return false;
  try {
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

// ---- profile: single record keyed by a constant ----

export function getProfile() {
  return withStore(STORES.profile, "readonly", (s) => s.get(PROFILE_KEY)).then((v) => hap(STORES.profile, v, PROFILE_KEY));
}

export async function putProfile(record) {
  const stamped = { ...record, perditesuar: Date.now(), sinkPezull: true };
  await shkruaj([[STORES.profile, await pergatit(STORES.profile, stamped, PROFILE_KEY), PROFILE_KEY]]);
  njoftoNdryshim();
  return stamped;
}

/**
 * Fields the profile no longer has any code to read, removed the next time the app starts.
 *
 * `llogariaKategorive` and `llogariaEFundit` were the account-per-category and account-per-type
 * memories. 2.24.0 stopped reading and writing them, which is the half of a removal that has to
 * ship first; this is the other half. They are worth clearing rather than leaving: the profile is
 * a synced record and one of them grows a key per category, so it would otherwise be carried
 * between devices, into every JSON backup and onto every screen that prints the profile, for ever,
 * meaning nothing.
 *
 * Written only when something is actually there, because `putProfile` stamps the record as this
 * device's unsent change - an unconditional write would push a "new" profile from every device at
 * every startup. A device still on an older release can write the keys back, and the next start
 * here removes them again; that settles by itself once it updates, and until then the only cost is
 * one small record moving.
 */
const FUSHAT_E_HEQURA = ["llogariaKategorive", "llogariaEFundit"];

export async function pastroProfilin() {
  const profile = await getProfile();
  if (!profile) return false;
  const perHeqje = FUSHAT_E_HEQURA.filter((f) => profile[f] !== undefined);
  if (perHeqje.length === 0) return false;

  const i_ri = { ...profile };
  perHeqje.forEach((f) => delete i_ri[f]);
  await putProfile(i_ri);
  return true;
}

/** The profile as it came down from the cloud, keeping its own timestamp - see `putRaw`. */
export async function putProfileRaw(record) {
  await shkruaj([[STORES.profile, await pergatit(STORES.profile, record, PROFILE_KEY), PROFILE_KEY]]);
  return record;
}

// ---- whole-database export / import (JSON backup) ----

/**
 * The ledger as one JSON file. Photos are left out by default and belong in the ZIP backup below:
 * inside JSON they have to be base64, which means the entire backup exists as a single string in
 * memory, and a year of invoices makes that string hundreds of megabytes. `perfshiFaturat: true`
 * still produces the old single-file shape for a handful of pictures, and is what older backups
 * look like on the way back in.
 */
export async function exportAllData({ perfshiFaturat = false } = {}) {
  const data = await getAllData();
  // Both the picture and its thumbnail are stored as binary and have to be base64-encoded to fit
  // in JSON at all - the one place in the app where that cost is unavoidable.
  const faturat = perfshiFaturat
    ? await Promise.all(
        data.faturat.map(async (fatura) => {
          const blob = await getFaturaBlob(fatura.id);
          // A metadata row whose picture went missing is dropped rather than exported as a
          // thumbnail pointing at nothing.
          if (!blob) return null;
          return { ...fatura, thumb: await thumbNeDataUrl(fatura.thumb), dataUrl: await blobNeDataUrl(blob) };
        })
      ).then((lista) => lista.filter(Boolean))
    : [];

  return {
    app: "FinanCarePersonal",
    version: 3,
    exportedAt: new Date().toISOString(),
    profile: data.profile ?? null,
    accounts: data.accounts,
    categories: data.categories,
    transactions: data.transactions,
    budgets: data.budgets,
    goals: data.goals,
    recurring: data.recurring,
    borxhet: data.borxhet,
    planet: data.planet,
    grupet: data.grupet,
    udhetimet: data.udhetimet,
    faturat,
  };
}

/** File names inside the archive come from what the user called the picture, so the folder is
 * readable when opened outside the app - but only after everything a path could choke on is gone. */
function emriISigurt(tekst) {
  return String(tekst).replace(/[^\w.-]+/g, "_").slice(0, 60);
}

/**
 * The whole database as a ZIP: `backup.json` with every record, and the photos as ordinary image
 * files beside it. This is the backup that works at any size - the pictures go in as blobs rather
 * than base64 text, so nothing is held in memory but the one being checksummed, and the archive
 * opens in any file manager if the user ever wants the pictures without this app.
 */
export async function exportZipData(onProgres) {
  // The manifest is the JSON export itself, minus the photos - so a store added to one backup can
  // never go missing from the other.
  const json = await exportAllData();
  const faturat = await getAll(STORES.faturat);
  const hyrjet = [];
  const rreshtat = [];

  for (let i = 0; i < faturat.length; i++) {
    const { thumb, ...meta } = faturat[i];
    onProgres?.(i, faturat.length);
    const blob = await getFaturaBlob(meta.id);
    // A metadata row whose picture went missing is dropped rather than archived as a name
    // pointing at nothing.
    if (!blob) continue;

    const skedari = `faturat/${meta.id}-${emriISigurt(emriSkedarit(meta))}`;
    hyrjet.push({ emri: skedari, blob });

    let miniatura = null;
    if (thumb && typeof thumb !== "string") {
      miniatura = `miniaturat/${meta.id}.${(thumb.type.split("/")[1] || "jpg").replace("jpeg", "jpg")}`;
      hyrjet.push({ emri: miniatura, blob: thumb });
    }
    rreshtat.push({ ...meta, skedari, miniatura });
  }
  onProgres?.(faturat.length, faturat.length);

  json.faturat = rreshtat;
  hyrjet.unshift({
    emri: "backup.json",
    blob: new Blob([JSON.stringify(json, null, 2)], { type: "application/json" }),
  });

  return krijoZip(hyrjet);
}

export async function importZipData(zipBlob, opsionet) {
  const skedaret = await lexoZip(zipBlob);
  const json = skedaret.get("backup.json");
  if (!json) throw new Error("arkivi nuk përmban skedarin backup.json");
  const data = JSON.parse(await json.text());
  if (data.app && data.app !== "FinanCarePersonal") {
    throw new Error(`arkivi është një kopje e "${data.app}", nuk përputhet me FinanCarePersonal`);
  }
  // The pictures are handed over as blobs, exactly as they will be stored.
  data.faturat = (data.faturat ?? []).map((f) => ({
    ...f,
    blob: skedaret.get(f.skedari),
    thumbBlob: f.miniatura ? skedaret.get(f.miniatura) : null,
  }));
  return importAllData(data, opsionet);
}

/** The list stores a backup carries, in the order they are written back. */
const IMPORT_STORES = [
  [STORES.accounts, "accounts"],
  [STORES.categories, "categories"],
  [STORES.transactions, "transactions"],
  [STORES.budgets, "budgets"],
  [STORES.goals, "goals"],
  [STORES.recurring, "recurring"],
  // Absent from a backup taken before debt notes / planned spending existed, which `?? []` turns
  // into "none" rather than a failed import.
  [STORES.borxhet, "borxhet"],
  [STORES.planet, "planet"],
  [STORES.grupet, "grupet"],
  [STORES.udhetimet, "udhetimet"],
];

/**
 * Writes a backup back into the database, in one of two modes.
 *
 * `zevendeso` (the default) is a restore: every store is emptied first, so what is on screen
 * afterwards is exactly what is in the file.
 *
 * `bashko` is for the other case entirely - a backup from another device, or an old one opened by
 * mistake. It adds only the records whose id is not here yet and never touches one that is, so a
 * file from three months ago cannot quietly undo three months of work. The profile is left alone
 * too: currency, targets and the single-account setting belong to this device.
 *
 * Returns what it did, because "u importua me sukses" is not an answer when the interesting part
 * is how much of the file was already here.
 */
export async function importAllData(data, { mode = "zevendeso" } = {}) {
  if (!data || typeof data !== "object") {
    throw new Error("Skedari i importuar nuk është JSON i vlefshëm.");
  }
  const bashko = mode === "bashko";
  // Photos are the one thing written through `ruajFaturen`, since each lands in two stores at
  // once - so they are handled beside the loop rather than inside it. They arrive either as blobs
  // (from a ZIP archive) or as base64 (from a JSON backup that carried them).
  const faturat = (data.faturat ?? []).filter((f) => f?.dataUrl || f?.blob);

  if (!bashko) {
    // A backup that carries photos replaces the photos too. One that does not - the plain JSON
    // export of the ledger - leaves them where they are: wiping every picture because the user
    // moved their ledger between browsers would destroy the one thing here that cannot be
    // retyped. Whatever is left belonging to a transaction the import did not bring back is swept
    // on the next load.
    await Promise.all([
      ...IMPORT_STORES.map(([store]) => clearStore(store)),
      ...(faturat.length > 0 ? [clearStore(STORES.faturat), clearStore(STORES.faturaSkedaret)] : []),
    ]);
    if (data.profile) await putProfile(data.profile);
  }

  const permbledhja = { shtuar: 0, ekzistuese: 0 };
  // A restore says the file is the truth, which includes records this device deleted before the
  // file was taken: every tombstone goes, or the next sync would delete them straight back out.
  if (!bashko) await clearStore(STORES.fshirjet);

  for (const [store, celesi] of IMPORT_STORES) {
    const rreshtat = data[celesi] ?? [];
    // Read once per store rather than per record: a merge of a few thousand transactions would
    // otherwise open a read transaction for every one of them.
    const ekzistueset = bashko ? new Set((await getAll(store)).map((r) => r.id)) : null;
    const teShkruara = bashko ? rreshtat.filter((r) => r?.id && !ekzistueset.has(r.id)) : rreshtat;
    permbledhja.shtuar += teShkruara.length;
    permbledhja.ekzistuese += rreshtat.length - teShkruara.length;
    await Promise.all(teShkruara.map((record) => put(store, record)));
    // A merge brings back only what is missing here - which may include a record deleted on this
    // device, whose tombstone has to be withdrawn now that the record exists again.
    if (bashko) await hiqFshirjet(teShkruara.map((r) => `${store}:${r.id}`));
  }

  // Same rule as every other store, applied to the pictures: a merge adds only the ones this
  // device has never seen and leaves the rest untouched.
  const ekzistueseFoto = bashko ? new Set((await getAll(STORES.faturat)).map((f) => f.id)) : null;
  const fotoTeShkruara = (bashko ? faturat.filter((f) => f.id && !ekzistueseFoto.has(f.id)) : faturat)
    // A ZIP whose image file is missing leaves the record out rather than storing a row with no
    // picture behind it.
    .filter((f) => f.blob || f.dataUrl);
  permbledhja.shtuar += fotoTeShkruara.length;
  permbledhja.ekzistuese += faturat.length - fotoTeShkruara.length;
  await Promise.all(
    fotoTeShkruara.map((f) => {
      // Whichever shape it arrived in, what lands in the database is binary.
      const plot = f.blob || dataUrlNeBlob(f.dataUrl);
      const vogel = f.thumbBlob || (typeof f.thumb === "string" && f.thumb ? dataUrlNeBlob(f.thumb) : null);
      // Rebuilt field by field rather than spread: it drops the archive-only file names, keeps a
      // hand-edited backup from injecting stray fields, and takes the size and type from the
      // picture itself instead of trusting what the file claims about it.
      return ruajFaturen(
        {
          id: f.id,
          transaksioniId: f.transaksioniId,
          emri: f.emri,
          krijuar: f.krijuar,
          gjeresia: f.gjeresia,
          lartesia: f.lartesia,
          madhesiaOrigjinale: f.madhesiaOrigjinale,
          tipi: plot.type || f.tipi,
          madhesia: plot.size,
          thumb: vogel,
        },
        plot
      );
    })
  );

  // A restore leaves the database matching the file the user is holding, so that file *is* a
  // current backup and the reminder should not go off the moment the import finishes. A merge
  // says nothing of the sort: what is here now was never in one file.
  if (!bashko) await shenoKopjen(data.exportedAt);

  return permbledhja;
}

/**
 * Records when the whole database was last written out to a file - the only thing standing between
 * this browser's storage and a cleared cache. Written by the JSON export, the shared copy and the
 * device-to-device transfer, and read by `backupStatus()` in finance.js.
 */
export async function shenoKopjen(kur = new Date().toISOString()) {
  const profile = (await getProfile()) ?? {};
  const data = Number.isFinite(Date.parse(kur)) ? kur : new Date().toISOString();
  return putProfile({ ...profile, kopjaFundit: data });
}

/** Wipes every store (used by "Pastro të gjitha të dhënat" in Cilësimet). Defaults are seeded on
 * store *creation* only, so after this the user starts from a genuinely empty database - the
 * caller re-seeds accounts/categories if it wants the starter lists back. */
export async function wipeAllData() {
  await Promise.all(Object.values(STORES).map((store) => clearStore(store)));
  // The saved Supabase project goes with it, for two reasons. It is a credential kept in this
  // browser, and "pastro të gjitha të dhënat" that leaves credentials behind is not what it says
  // it is. And it is the only way the wipe can mean anything on a synced device: left connected,
  // the next sync would look at an empty ledger, find the whole cloud copy missing from it, and
  // download every last transaction back. The cloud copy is left untouched - reconnecting brings
  // it back deliberately, which is a different act from a wipe undoing itself.
  pastroKonfigurimin();
  // `ensureDefaultCategories()` runs at every startup, so without this the 25 starter categories
  // would quietly reappear on the next reload and a wipe the user confirmed twice would look like
  // it had only half worked. Recording them as removed uses the same marker a manually deleted
  // default leaves behind, and "Kthe listat e parazgjedhura" still brings them all back on demand.
  await putProfile({ kategoriTeHequra: DEFAULT_CATEGORIES.map((c) => c.id) });
}

/** `perfshiLlogarite: false` restores only the categories - single-account mode has one account on
 * purpose, and re-adding "Kesh" / "Llogaria Bankare" would split the ledger again. */
export async function seedDefaults({ perfshiLlogarite = true } = {}) {
  // `putSeed` rather than `put`, which is the difference between restoring the starter lists on
  // this device and pushing them over every other device's edits - see `putSeed`.
  await Promise.all([
    ...(perfshiLlogarite ? DEFAULT_ACCOUNTS.map((a) => putSeed(STORES.accounts, a)) : []),
    ...DEFAULT_CATEGORIES.map((c) => putSeed(STORES.categories, c)),
  ]);
  // Written with fixed ids the cloud may already hold under the user's own names, so the next sync
  // is told to fetch the whole table and let those win - see `kerkoShkarkimTePlote`.
  kerkoShkarkimTePlote();
  // The starter lists have fixed ids, so these rows may be re-creating exactly what a tombstone
  // says was deleted - see `hiqFshirjet`.
  await hiqFshirjet([
    ...(perfshiLlogarite ? DEFAULT_ACCOUNTS.map((a) => `${STORES.accounts}:${a.id}`) : []),
    ...DEFAULT_CATEGORIES.map((c) => `${STORES.categories}:${c.id}`),
  ]);
  // Asking for the default lists back also withdraws every "I threw this one away" marker - the
  // whole set is on the screen again, so nothing is left recorded as removed.
  const profile = await getProfile();
  if (profile?.kategoriTeHequra?.length) await putProfile({ ...profile, kategoriTeHequra: [] });
}
