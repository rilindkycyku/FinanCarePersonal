/**
 * Subcategories: one optional `prindi` field on a category record, holding the id of the category
 * it sits under.
 *
 * Deliberately *not* a store of its own and not a second list: a subcategory is an ordinary
 * category in every other way - it has a colour, an icon, a direction, it can be budgeted, it is
 * what a transaction points at - so everything that already works on categories goes on working
 * without knowing this field exists. A backup taken before subcategories existed restores without
 * a migration, because a missing `prindi` simply means "top level".
 *
 * The list is **one level deep on purpose**. "Ushqim & Pije › Market" answers the question the flat
 * list could not ("was that groceries, lunch at work, or a restaurant?"); a third level answers no
 * new question and turns every picker into a filing cabinet. The depth is not enforced by refusing
 * to store it, though - a record can arrive from another device, from a hand-edited backup, or from
 * a parent that was later moved - so it is enforced *when read*: a category whose parent has a
 * parent is treated as a child of the topmost one. Same tolerance for the other ways the field can
 * go stale - a parent that was deleted, a category pointing at itself, or a parent of the opposite
 * direction all read as "top level" rather than hiding the category from the app.
 *
 * Pure functions only; the caller saves the record.
 */

import { paTheks } from "./format";

/** Written between a parent and its child wherever the full name is spelled out. */
export const NDARESI = " › ";

const sipasEmrit = (a, b) => String(a.emri || "").localeCompare(String(b.emri || ""), "sq");

/** Every category by id. A row that is not an object at all is dropped rather than indexed: the
 * list can come from a hand-edited backup or from a half-applied sync, and one bad entry must not
 * take the page with it. */
function lista(categories) {
  return (categories || []).filter((c) => c && typeof c === "object" && c.id);
}

/**
 * The index is remembered per list, because the callers ask one name at a time: a statement, a
 * report or the transactions table calls `emriIPlote` once or twice for every row it prints, and
 * each call used to build a fresh Map of the whole category list - 232 entries by default - to read
 * one name out of it. On a year of rows that was most of the time a report took to build.
 *
 * Safe to key on the array itself because the app never edits one in place: `DataContext` replaces
 * the whole list on every reload, so a changed ledger is a different array and a cache miss. The
 * length is checked as well, so code that does push into a list it built (a test, a fixture) gets a
 * fresh index rather than a stale one.
 */
const indekset = new WeakMap();

function indeksi(categories) {
  if (!Array.isArray(categories)) return new Map(lista(categories).map((c) => [c.id, c]));
  const ruajtur = indekset.get(categories);
  if (ruajtur && ruajtur.gjatesia === categories.length) return ruajtur.byId;
  const byId = new Map(lista(categories).map((c) => [c.id, c]));
  indekset.set(categories, { gjatesia: categories.length, byId });
  return byId;
}

/**
 * The parent a category actually has, as opposed to the one its record claims - see the header for
 * why the two can differ.
 */
function prindiVlefshem(byId, kategoria) {
  if (!kategoria?.prindi) return null;
  const prindi = byId.get(kategoria.prindi);
  if (!prindi || prindi.id === kategoria.id) return null;
  if (prindi.lloji !== kategoria.lloji) return null;
  return prindi;
}

/** The topmost category above (or equal to) this one. The `pare` guard makes a cycle - which only a
 * corrupted or hand-edited record can produce - end the walk instead of hanging the page. */
function rrenjaNga(byId, kategoria) {
  let aktuale = kategoria;
  const pare = new Set();
  while (aktuale && !pare.has(aktuale.id)) {
    pare.add(aktuale.id);
    const prindi = prindiVlefshem(byId, aktuale);
    if (!prindi) return aktuale;
    aktuale = prindi;
  }
  return aktuale ?? null;
}

/** The parent record of `id`, or null when it is a top-level category. */
export function prindiI(categories, id) {
  const byId = indeksi(categories);
  return prindiVlefshem(byId, byId.get(id));
}

/** The id of the top-level category `id` belongs to - itself, when it is already one. */
export function rrenjaE(categories, id) {
  const byId = indeksi(categories);
  const kategoria = byId.get(id);
  if (!kategoria) return id ?? null;
  return rrenjaNga(byId, kategoria)?.id ?? id;
}

export function eshteNenkategori(categories, id) {
  return Boolean(prindiI(categories, id));
}

/** The subcategories of `prindiId`, by name. Empty for a subcategory, since nothing sits under one. */
export function nenkategorite(categories, prindiId) {
  if (!prindiId) return [];
  const byId = indeksi(categories);
  return lista(categories)
    .filter((c) => c.id !== prindiId && rrenjaNga(byId, c)?.id === prindiId)
    .sort(sipasEmrit);
}

/**
 * A category together with everything filed under it - the ids a total, a budget or a filter has to
 * count when it is asked about "Ushqim & Pije" and half the month was booked to "Ushqim & Pije ›
 * Market". For a subcategory it is just itself.
 */
export function familja(categories, id) {
  if (!id) return [];
  return [id, ...nenkategorite(categories, id).map((c) => c.id)];
}

/** `familja` as a Set, for the filters that ask the question once per transaction. */
export function familjaSet(categories, id) {
  return new Set(familja(categories, id));
}

/**
 * Whether this category is put away: archived itself, or filed under a parent that is. A parent
 * takes its children with it, because a subcategory left behind alone would come back into every
 * picker as a top-level row - "Market" with nothing above it - which is not what archiving "Ushqim
 * & Pije" was meant to do.
 */
export function eshteArkivuar(categories, id) {
  const byId = indeksi(categories);
  const kategoria = byId.get(id);
  if (!kategoria) return false;
  return Boolean(kategoria.arkivuar || prindiVlefshem(byId, kategoria)?.arkivuar);
}

/**
 * The categories a picker should offer: everything still in use, plus the ids named in `ruaj`.
 *
 * Archiving is for the category that is done with rather than wrong - a subscription that ended, a
 * shop that closed. Deleting it would rewrite history (its transactions become "Pa kategori" and
 * every past month's statistics change), so the record stays and only stops being *offered*.
 *
 * `ruaj` is what keeps that from rewriting history by another route: a form opened on a transaction
 * filed under an archived category passes its own value in, so the field shows what it was filed
 * under instead of coming up empty and saving the change back as "no category". The parent comes
 * along with it, otherwise the picker would have a child with no group to sit in.
 */
export function kategoriTeHapura(categories, ...ruaj) {
  const byId = indeksi(categories);
  const mbaj = new Set();
  ruaj.filter(Boolean).forEach((id) => {
    const kategoria = byId.get(id);
    if (!kategoria) return;
    mbaj.add(kategoria.id);
    const prindi = prindiVlefshem(byId, kategoria);
    if (prindi) mbaj.add(prindi.id);
  });

  return lista(categories).filter((c) => {
    if (mbaj.has(c.id)) return true;
    if (c.arkivuar) return false;
    return !prindiVlefshem(byId, c)?.arkivuar;
  });
}

/** "Ushqim & Pije › Market" for a subcategory, plain "Ushqim & Pije" for a top-level one. */
export function emriIPlote(categories, id, fallback = "") {
  const byId = indeksi(categories);
  const kategoria = byId.get(id);
  if (!kategoria) return fallback;
  const rrenja = rrenjaNga(byId, kategoria);
  return rrenja && rrenja.id !== kategoria.id ? `${rrenja.emri}${NDARESI}${kategoria.emri}` : kategoria.emri;
}

/**
 * The categories of one direction as `[{ ...kategoria, femijet: [...] }]`, parents by name and each
 * one's children by name - the shape every picker and the Kategoritë page render from. Omit `lloji`
 * to get both directions at once (the transactions filter, which lists everything).
 */
export function pemaKategorive(categories, lloji) {
  const perkatese = lista(categories).filter((c) => !lloji || c.lloji === lloji);
  const byId = indeksi(categories);
  const rrenjet = [];
  const femijet = new Map();

  perkatese.forEach((c) => {
    const rrenja = rrenjaNga(byId, c);
    if (!rrenja || rrenja.id === c.id) {
      rrenjet.push(c);
      return;
    }
    femijet.set(rrenja.id, [...(femijet.get(rrenja.id) || []), c]);
  });

  return rrenjet
    .sort(sipasEmrit)
    .map((r) => ({ ...r, femijet: (femijet.get(r.id) || []).sort(sipasEmrit) }));
}

/**
 * A flat search over one direction's tree, for the picker's search box: every category whose own
 * name matches, plus - when a parent matches - everything filed under it, since "ushqim" is a
 * reasonable way to ask for "Ushqim & Pije › Market".
 *
 * Each hit carries `emriPlote` ("Ushqim & Pije › Market") and the `prindi` record it belongs to, so
 * a result row can say where the category sits without the list around it to place it. Results come
 * out grouped by parent and in the tree's own order; an empty search returns nothing rather than
 * everything, because the caller shows the tree in that case.
 */
export function kerkoKategorite(categories, lloji, teksti) {
  const kerkimi = paTheks(teksti);
  if (!kerkimi) return [];

  const gjetjet = [];
  pemaKategorive(categories, lloji).forEach((rrenja) => {
    const rrenjaPerputhet = paTheks(rrenja.emri).includes(kerkimi);
    const { femijet, ...vetRrenja } = rrenja;
    if (rrenjaPerputhet) gjetjet.push({ ...vetRrenja, prindi: null, emriPlote: rrenja.emri });
    femijet.forEach((femija) => {
      if (!rrenjaPerputhet && !paTheks(femija.emri).includes(kerkimi)) return;
      gjetjet.push({ ...femija, prindi: vetRrenja, emriPlote: `${rrenja.emri}${NDARESI}${femija.emri}` });
    });
  });
  return gjetjet;
}

/**
 * The categories that may be chosen as a parent for `kategoria`: same direction, top-level only
 * (one level deep), still in use, and never itself or anything already filed under it. An archived
 * parent is still offered when it is the one this category already sits under - the field has to be
 * able to show where the category is before it can be asked to move it.
 */
export function prinderitEMundshem(categories, kategoria) {
  if (!kategoria?.lloji) return [];
  const byId = indeksi(categories);
  const eSaj = familjaSet(categories, kategoria.id);
  return lista(categories)
    .filter(
      (c) =>
        c.lloji === kategoria.lloji &&
        !eSaj.has(c.id) &&
        !prindiVlefshem(byId, c) &&
        (!c.arkivuar || c.id === kategoria.prindi)
    )
    .sort(sipasEmrit);
}

/**
 * Whether this category may be filed under another one at all. A category that already has
 * subcategories may not: it would put its children on a third level, and the picker would rather
 * say so than accept the choice and quietly flatten it back on the next read.
 */
export function mundTeKeteNjePrind(categories, kategoria) {
  return Boolean(kategoria?.lloji) && nenkategorite(categories, kategoria.id).length === 0;
}

/** The parent id worth storing: the chosen one when it is a legal parent, null otherwise. */
export function prindiPerRuajtje(categories, kategoria, prindiId) {
  if (!prindiId) return null;
  const lejuar = prinderitEMundshem(categories, kategoria).some((c) => c.id === prindiId);
  return lejuar && mundTeKeteNjePrind(categories, kategoria) ? prindiId : null;
}

/**
 * The default categories an existing ledger has never seen - what `ensureDefaultCategories` adds at
 * startup, which is the only way a category shipped in a later release reaches someone whose store
 * was seeded before it (the store is seeded once, at creation).
 *
 * Three rows are held back. One that is already there, under whatever name the user gave it. One
 * whose id is in `hequra` - the profile's `kategoriTeHequra`, left behind when a default is deleted
 * - because a category thrown away stays gone. And a subcategory whose parent is missing: someone
 * who deleted "Udhëtime" said they do not track trips, and shipping its new children into their
 * list as top-level categories is not what they asked for.
 *
 * `ekzistuese` is the ledger's categories, archived ones included - an archived parent still has
 * a history, and its new children are there for the day it is brought back.
 */
export function kategoriteQeMungojne(parazgjedhurat, ekzistuese, hequra = []) {
  const kaId = new Set(lista(ekzistuese).map((c) => c.id));
  const teHequra = new Set(hequra || []);
  return (parazgjedhurat || []).filter(
    (c) => !kaId.has(c.id) && !teHequra.has(c.id) && (!c.prindi || kaId.has(c.prindi))
  );
}

/**
 * The category that makes a new expense start out as **monthly** - this one, or the parent it is
 * filed under - or null when the expense starts out daily.
 *
 * Only a starting point for the transaction form's checkbox, never an answer `dailyLimit` reads.
 * The rhythm stays a property of the purchase (`eshteMujore` in finance.js asks the transaction and
 * nothing else), because the same category holds both the weekly shop and the once-a-season
 * stock-up. It used to be the category's answer outright, and that was taken out for exactly that
 * reason. What came back is the half that was missed: for «Karburant» or «Veshje» almost every
 * purchase lasts for weeks, and ticking the same box by hand every time is the kind of chore that
 * stops getting done - after which the day's figure reads «u tejkalua» over a tank of fuel again.
 *
 * A parent counts for its subcategories, so marking «Transport» covers «Transport › Servis & Gomat»
 * too. The field is `ritmiParazgjedhur` rather than the `ritmi` the old flag was stored under, so a
 * category marked back then does not quietly come back to life with a different meaning.
 */
export function kategoriaMujore(categories, id) {
  if (!id) return null;
  const byId = indeksi(categories);
  const kategoria = byId.get(id);
  if (!kategoria || kategoria.lloji !== "shpenzim") return null;
  if (ritmiIKategorise(kategoria) === "mujor") return kategoria;
  const prindi = prindiVlefshem(byId, kategoria);
  return prindi && ritmiIKategorise(prindi) === "mujor" ? prindi : null;
}

/**
 * The starter categories whose spending is not consumed day by day - rent, bills, the phone, fuel,
 * clothes, health, gifts, a card's instalments - and so starts out monthly. What stays daily is what
 * is eaten, drunk or ridden that same day: food, cafés, a bus or taxi fare, an evening out, and the
 * catch-all buckets. Within «Transport» only the car's service is monthly; a parking ticket is today's.
 */
export const KATEGORITE_MUJORE_PARAZGJEDHUR = new Set([
  "cat_default_shtepi",
  "cat_default_qira",
  "cat_default_fatura",
  "cat_default_telefon",
  "cat_default_karburant",
  "cat_default_transport_servis",
  "cat_default_transport_regjistrim",
  "cat_default_transport_larje",
  "cat_default_shendetesi",
  "cat_default_veshje",
  "cat_default_edukim",
  "cat_default_udhetime",
  "cat_default_sport",
  "cat_default_dhurata",
  "cat_default_kredi",
  "cat_default_keste",
  "cat_default_higjiene",
  "cat_default_barna",
  "cat_default_femijet",
  "cat_default_kafshet",
  "cat_default_abonime",
  "cat_default_bukuri",
  "cat_default_riparime",
  "cat_default_teknologji",
  "cat_default_sigurime",
  "cat_default_taksa",
]);

/**
 * A category's own rhythm: "mujor" or null.
 *
 * Read here rather than written into the rows, because the rows already exist on every device and
 * in the cloud: rewriting a hundred categories at startup would stamp each one as freshly edited and
 * let this device's old copy win over a rename made elsewhere. So a starter category nobody has
 * answered for (`ritmiParazgjedhur` never written - the category form always writes "mujor" or null)
 * takes its answer from `KATEGORITE_MUJORE_PARAZGJEDHUR`, and the moment the person saves the
 * category either way, their answer is the one that counts.
 */
export function ritmiIKategorise(kategoria) {
  if (!kategoria || kategoria.lloji !== "shpenzim") return null;
  if (kategoria.ritmiParazgjedhur !== undefined) return kategoria.ritmiParazgjedhur === "mujor" ? "mujor" : null;
  return KATEGORITE_MUJORE_PARAZGJEDHUR.has(kategoria.id) ? "mujor" : null;
}

/**
 * A category tree (`pemaKategorive` shape: parents with `femijet`) narrowed to what a search matches,
 * for the Kategoritë page. A parent that matches keeps all its children - "Karburant" should show the
 * whole family - while a parent that does not stays only as the heading of the children that do,
 * since a lone "Naftë" with nothing above it would not say where it lives. Accents and case are
 * ignored, as in every other search box here.
 */
export function filtroPemen(pema, teksti) {
  const q = paTheks(String(teksti || "").trim());
  if (!q) return pema || [];
  const perputhet = (c) => paTheks(String(c?.emri || "")).includes(q);
  return (pema || [])
    .map((c) => (perputhet(c) ? c : { ...c, femijet: (c.femijet || []).filter(perputhet) }))
    .filter((c) => perputhet(c) || c.femijet.length > 0);
}
