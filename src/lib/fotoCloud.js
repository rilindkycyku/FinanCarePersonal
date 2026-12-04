/**
 * Invoice photos through the user's own Supabase Storage bucket - the half of photo sync that a
 * table row cannot carry.
 *
 * ---- how the two halves fit ----
 *
 * The *metadata* of a photo (which transaction, name, size, dimensions) is an ordinary synced record
 * in the `faturat` store: it travels through `financare_records` with everything else, under the
 * same last-device-wins rule and the same tombstones (sinkronizimi.js). Only the picture itself goes
 * to the bucket, one object per invoice at `<user id>/<invoice id>` (`BUCKET_FATURAVE`, migration 3).
 * So "which photos exist, and which transaction each belongs to" is decided exactly where every
 * other such question already is, and this file only has to move bytes to match.
 *
 * ---- deciding what to move, without remembering anything ----
 *
 * Nothing here keeps a list of "uploaded" or "downloaded" photos. Each pass compares three things it
 * can read fresh - the metadata records, which ids have a picture on this device, and what the
 * bucket lists with each object's size - and that comparison is the whole state (`planiFotove`). A
 * pass that is interrupted, a device that was offline for a month, a bucket emptied by hand: the
 * next pass simply sees what is missing where, and nothing can drift out of step with a ledger of
 * its own.
 *
 * The **size** is what makes that work for a photo that changes. Lowering the quality on the
 * Eksporto / Importo page re-encodes every picture in place (`ringjeshFaturat`), and the metadata's
 * `madhesia` is always the size of the picture written beside it. So a device holding the picture
 * its metadata describes uploads it whenever the bucket's copy has another size; and a device whose
 * metadata arrived with a size its own picture does not have (`mungonSkedari`, set when sync applies
 * the record) downloads the bucket's copy once that copy has the size the metadata promises - and
 * until then waits, rather than either keeping a stale picture or uploading one over the new copy.
 *
 * ---- what the cloud copy is ----
 *
 * The picture is uploaded as it is, never encrypted with the fingerprint lock's key: that key exists
 * on one device only, and a picture another device cannot open would not be synced at all. It is the
 * same choice the table already makes for every record - the lock protects this browser's disk, the
 * project is protected by its own row-level security - and the setting's description says so.
 */

import { STORES, getAll, getFaturaBlob, getFshirjet, getOne, idteMeSkedar, ruajFaturenNgaCloud } from "./db";
import { krijoMiniaturen } from "./images";
import { fshiFotot, listoFotot, ngarkoFoton, shkarkoFoton } from "./supabase";

/** The store whose records describe the photos. */
export const STORI_FATURAVE = STORES.faturat;

/**
 * How many pictures one pass moves. A first pass after switching photo sync on can face a year of
 * invoices; doing them all inside one sync would hold every other sync behind a few hundred uploads
 * on a phone's connection. So a pass does this many and says how many remain, and the caller runs
 * the next one a moment later (SyncContext) - the same work, in pieces that each finish.
 */
export const FOTO_PER_HERE = 30;

/**
 * Whether photos take part in this sync. The setting lives on the profile, which syncs - so, as for
 * locations, the profile coming down in this very batch counts too: a device that learns of the
 * setting in the same pull as the first photo records must treat them as photo records, not skip
 * them. A local profile change that is still unsent is the newer word and wins over the batch.
 */
export function fotoNeCloud(profili, rreshtat = []) {
  const ardhur = [...rreshtat].reverse().find((rr) => rr?.store === "profile" && !rr.fshire && rr.data);
  if (ardhur && !profili?.sinkPezull) return Boolean(ardhur.data.fotoNeCloud);
  return Boolean(profili?.fotoNeCloud);
}

/**
 * What one pass has to move.
 *
 * - `faturat`: the metadata records on this device.
 * - `meSkedar`: the ids that have a picture on this device.
 * - `cloud`: `id → size` of what the bucket holds for this user.
 * - `varret`: ids of invoices deleted on this device (their tombstones).
 *
 * Returns `ngarko` (upload), `shkarko` (download) and `fshi` (delete from the bucket), plus `mbeten`
 * - how many transfers were left for a later pass by `kufiri`.
 */
export function planiFotove({ faturat = [], meSkedar = new Set(), cloud = new Map(), varret = new Set() } = {}, kufiri = FOTO_PER_HERE) {
  const ngarko = [];
  const shkarko = [];
  const lokale = new Set();

  for (const f of faturat) {
    if (!f?.id) continue;
    lokale.add(f.id);
    const madhesia = Number(f.madhesia) || 0;
    const neCloud = cloud.get(f.id);
    const kaSkedarin = meSkedar.has(f.id);

    if (kaSkedarin && !f.mungonSkedari) {
      // This device holds the picture its record describes, so its copy is the right one: it goes up
      // if the bucket has none, or has a different one (re-encoded here since the last upload).
      if (neCloud === undefined || (madhesia > 0 && neCloud !== madhesia)) ngarko.push(f.id);
      continue;
    }
    if (neCloud === undefined) continue;
    // No picture here at all: whatever the bucket has is better than nothing. A stale picture here:
    // only the copy the record promises will do - anything else is the old one, still waiting for
    // the device that re-encoded it to upload the new.
    if (!kaSkedarin || madhesia === 0 || neCloud === madhesia) shkarko.push(f.id);
  }

  // A picture in the bucket whose invoice this device deleted. Only on a tombstone - an object with
  // no record here may simply be a photo whose metadata has not come down yet.
  const fshi = [...cloud.keys()].filter((id) => !lokale.has(id) && varret.has(id));

  const teGjitha = ngarko.length + shkarko.length;
  const ngarkoTani = ngarko.slice(0, kufiri);
  const shkarkoTani = shkarko.slice(0, Math.max(0, kufiri - ngarkoTani.length));
  return {
    ngarko: ngarkoTani,
    shkarko: shkarkoTani,
    fshi,
    mbeten: teGjitha - ngarkoTani.length - shkarkoTani.length,
  };
}

/** Failures that stop the whole pass: every other photo would fail the same way. */
const NDALIN_KALIMIN = new Set(["rrjeti", "sesioni", "pakonfiguruar", "pa-bucket", "leje"]);

/** A downloaded picture written beside its record, with the thumbnail drawn here. The record is
 * read again right before writing, so an edit made while the download ran is not overwritten. */
async function ruajTeShkarkuaren(id, blob) {
  const meta = await getOne(STORI_FATURAVE, id);
  if (!meta) return false;
  const thumb = await krijoMiniaturen(blob).catch(() => null);
  await ruajFaturenNgaCloud({ ...meta, thumb: thumb ?? meta.thumb ?? null }, blob);
  return true;
}

/**
 * One pass: list, compare, move. Returns what it did. Throws only for a failure that says nothing
 * about any single photo (no network, no session, no bucket); one picture that will not upload or
 * download is counted and the pass goes on with the rest.
 */
export async function sinkronizoFotot({ kufiri = FOTO_PER_HERE } = {}) {
  const [faturat, meSkedar, fshirjet, cloud] = await Promise.all([
    getAll(STORI_FATURAVE),
    idteMeSkedar(),
    getFshirjet(),
    listoFotot(),
  ]);
  const varret = new Set(fshirjet.filter((f) => f?.store === STORI_FATURAVE).map((f) => f.id));
  const plani = planiFotove({ faturat, meSkedar, cloud, varret }, kufiri);

  const rezultati = { ngarkuar: 0, shkarkuar: 0, fshire: 0, deshtuar: 0, mbeten: plani.mbeten };
  const provo = async (puna) => {
    try {
      return await puna();
    } catch (err) {
      if (NDALIN_KALIMIN.has(err?.kodi)) throw err;
      rezultati.deshtuar++;
      return false;
    }
  };

  for (const id of plani.ngarko) {
    await provo(async () => {
      const blob = await getFaturaBlob(id);
      if (!blob) return;
      await ngarkoFoton(id, blob);
      rezultati.ngarkuar++;
    });
  }
  for (const id of plani.shkarko) {
    await provo(async () => {
      if (await ruajTeShkarkuaren(id, await shkarkoFoton(id))) rezultati.shkarkuar++;
    });
  }
  if (plani.fshi.length > 0) {
    await provo(async () => {
      await fshiFotot(plani.fshi);
      rezultati.fshire = plani.fshi.length;
    });
  }
  return rezultati;
}

/**
 * One picture, fetched the moment somebody opens it - so a photo whose turn in the background passes
 * has not come yet is still one tap away. Returns the Blob, or null when the bucket has none.
 */
export async function shkarkoNjeFoto(id) {
  try {
    const blob = await shkarkoFoton(id);
    await ruajTeShkarkuaren(id, blob);
    return blob;
  } catch (err) {
    if (err?.kodi === "pa-foto") return null;
    throw err;
  }
}

/** Empties this user's folder in the bucket - for «Fshi kopjen në cloud», which empties the table
 * too. Returns how many pictures went. */
export async function fshiFototECloud() {
  const idte = [...(await listoFotot()).keys()];
  for (let i = 0; i < idte.length; i += 100) await fshiFotot(idte.slice(i, i + 100));
  return idte.length;
}
