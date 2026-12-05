/**
 * The car: what the fuel costs per kilometre, how much it burns, and everything else the car costs.
 *
 * ---- where the numbers live ----
 *
 * A refuel is an ordinary expense in the fuel category, and the two numbers only the driver knows -
 * how many litres went in and how many kilometres the trip meter shows since the last fill - ride on
 * that transaction as `karburanti: { litra, km }`. No store of its own, on purpose: the money is
 * already in the ledger (balance, budgets, the daily allowance all see it), the record already syncs,
 * and a refuel deleted from the transaction list cannot leave a ghost behind on this page. The price
 * per litre is not stored at all - it is the amount divided by the litres, so it can never disagree
 * with them.
 *
 * ---- the consumption sum ----
 *
 * The method every trip computer and fuel log uses: fill the tank, reset the trip meter, drive, fill
 * it again. The litres that went in the second time are what the kilometres on the meter burned, so
 * this fill's consumption is `litra / km × 100`. Each fill therefore stands on its own - no previous
 * row has to be found, and a forgotten fill in the middle only costs that one row, rather than
 * quietly folding two trips into one.
 *
 * The averages are weighted, never an average of averages: 20 L over 400 km and 5 L over 50 km is
 * 25 L over 450 km (5,6 L/100 km), not the mean of 5,0 and 10,0. A short hop must not count as much
 * as a long journey.
 *
 * ---- which spending is the car's ----
 *
 * Fuel, service and tyres, registration, the car wash, parking and tolls, the car's insurance and a
 * garage, out of the box - the starter categories that are only ever about a car. The profile can
 * replace the list (`kategoriteMakines`, chosen on the page), and a category counts with its
 * subcategories, the way budgets read a family. Fuel always counts: it is what the page is built on.
 */

import { familjaSet } from "./kategorite";

/** The starter fuel category - the one the page and the form look for unless the profile says otherwise. */
export const KARBURANTI_PARAZGJEDHUR = "cat_default_karburant";

/** The starter categories that are only ever about a car. */
export const KATEGORITE_MAKINES_PARAZGJEDHUR = [
  KARBURANTI_PARAZGJEDHUR,
  "cat_default_transport_servis",
  "cat_default_transport_regjistrim",
  "cat_default_transport_larje",
  "cat_default_transport_parkim",
  "cat_default_sigurime_makine",
  "cat_default_qira_garazh",
];

const rrumbullako = (v, shifra = 2) => {
  const f = 10 ** shifra;
  return Math.round((Number(v) || 0) * f) / f;
};

/** A positive finite number, or null - what the two fields hold once cleaned. */
function pozitiv(v) {
  const n = typeof v === "string" ? Number(v.replace(",", ".")) : Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** The fuel category of this profile. */
export function karburantiId(profile = {}) {
  return profile?.kategoriaKarburantit || KARBURANTI_PARAZGJEDHUR;
}

/** Whether a category is fuel - the fuel category itself or one of its subcategories. */
export function eshteKarburant(categories = [], kategoriaId, profile = {}) {
  if (!kategoriaId) return false;
  return familjaSet(categories, karburantiId(profile)).has(kategoriaId);
}

/** The categories the car's spending is made of, as one set with their subcategories. Only ids that
 * still exist count, so a deleted category does not keep a family open. */
export function kategoriteEMakines(categories = [], profile = {}) {
  const zgjedhura = Array.isArray(profile?.kategoriteMakines) ? profile.kategoriteMakines : KATEGORITE_MAKINES_PARAZGJEDHUR;
  const ekzistuese = new Set(categories.map((c) => c.id));
  const bashke = new Set();
  for (const id of [karburantiId(profile), ...zgjedhura]) {
    if (!ekzistuese.has(id)) continue;
    for (const anetari of familjaSet(categories, id)) bashke.add(anetari);
  }
  return bashke;
}

/**
 * The fuel fields as they are saved: litres and kilometres, each a positive number or left out.
 * `null` when neither was given, so an ordinary fuel expense carries nothing extra.
 */
export function pastroKarburantin(k) {
  const litra = pozitiv(k?.litra);
  const km = pozitiv(k?.km);
  if (litra === null && km === null) return null;
  return { litra: litra === null ? null : rrumbullako(litra, 2), km: km === null ? null : rrumbullako(km, 1) };
}

/**
 * The form's three linked numbers: amount, litres and price per litre. Whichever two are known give
 * the third - the pump shows the amount and the litres, the sign outside shows the price - so the
 * driver types what is in front of them. Returns the litres to save (or null).
 */
export function litratNgaCmimi(vlera, cmimi) {
  const v = pozitiv(vlera);
  const c = pozitiv(cmimi);
  return v !== null && c !== null ? rrumbullako(v / c, 2) : null;
}

/** Price per litre of a fill, or null. */
export function cmimiILitrit(vlera, litra) {
  const v = pozitiv(vlera);
  const l = pozitiv(litra);
  return v !== null && l !== null ? rrumbullako(v / l, 3) : null;
}

/** One fill's figures: price per litre, litres per 100 km, money per 100 km - each null when the
 * numbers it needs are missing. */
export function shifratEMbushjes(vlera, karburanti) {
  const litra = pozitiv(karburanti?.litra);
  const km = pozitiv(karburanti?.km);
  const v = pozitiv(vlera);
  return {
    litra,
    km,
    cmimi: cmimiILitrit(v, litra),
    konsumi: litra !== null && km !== null ? rrumbullako((litra / km) * 100, 2) : null,
    kostoPer100: v !== null && km !== null ? rrumbullako((v / km) * 100, 2) : null,
  };
}

/** Every refuel, newest first, with its figures. */
export function mbushjet(transactions = [], categories = [], profile = {}) {
  return transactions
    .filter((t) => t.lloji === "shpenzim" && eshteKarburant(categories, t.kategoriaId, profile))
    .map((t) => ({ tx: t, ...shifratEMbushjes(t.vlera, t.karburanti) }))
    .sort(
      (a, b) =>
        String(b.tx.data).localeCompare(String(a.tx.data)) ||
        String(b.tx.krijuar ?? "").localeCompare(String(a.tx.krijuar ?? ""))
    );
}

/**
 * The averages over a set of fills. Consumption only from fills that have both litres and
 * kilometres; cost per kilometre only from fills that have kilometres. Weighted by distance (see the
 * header), and null where nothing qualifies - "no data yet" is not "0 L/100 km".
 */
export function permbledhjaKarburantit(lista = []) {
  let litraKm = 0;
  let kmLitra = 0;
  let vleraKm = 0;
  let kmVlera = 0;
  let litraGjithsej = 0;
  let vleraGjithsej = 0;
  let vleraMeLitra = 0;
  for (const m of lista) {
    const vlera = Number(m.tx?.vlera) || 0;
    vleraGjithsej += vlera;
    if (m.litra) {
      litraGjithsej += m.litra;
      vleraMeLitra += vlera;
    }
    if (m.km) {
      vleraKm += vlera;
      kmVlera += m.km;
      if (m.litra) {
        litraKm += m.litra;
        kmLitra += m.km;
      }
    }
  }
  return {
    mbushje: lista.length,
    vlera: rrumbullako(vleraGjithsej),
    litra: rrumbullako(litraGjithsej),
    km: rrumbullako(kmVlera, 1),
    konsumi: kmLitra > 0 ? rrumbullako((litraKm / kmLitra) * 100) : null,
    kostoPer100: kmVlera > 0 ? rrumbullako((vleraKm / kmVlera) * 100) : null,
    cmimiMesatar: litraGjithsej > 0 ? rrumbullako(vleraMeLitra / litraGjithsej, 3) : null,
  };
}

/**
 * The car's spending between two dates (inclusive, ISO), by category: what each one cost, ordered
 * from the largest, plus the total. A category is reported under its own name - "Servis & Gomat",
 * not "Transport" - because that is the line a driver reads.
 */
export function shpenzimetEMakines(transactions = [], categories = [], profile = {}, { nga = "", deri = "" } = {}) {
  const tona = kategoriteEMakines(categories, profile);
  const sipas = new Map();
  let gjithsej = 0;
  for (const t of transactions) {
    if (t.lloji !== "shpenzim" || !tona.has(t.kategoriaId)) continue;
    if (nga && t.data < nga) continue;
    if (deri && t.data > deri) continue;
    const vlera = Number(t.vlera) || 0;
    gjithsej += vlera;
    const r = sipas.get(t.kategoriaId) ?? { kategoriaId: t.kategoriaId, vlera: 0, nr: 0 };
    r.vlera += vlera;
    r.nr += 1;
    sipas.set(t.kategoriaId, r);
  }
  const rreshtat = [...sipas.values()]
    .map((r) => ({ ...r, vlera: rrumbullako(r.vlera) }))
    .sort((a, b) => b.vlera - a.vlera);
  return { rreshtat, gjithsej: rrumbullako(gjithsej) };
}

/** The car's spending per month for the last `sa` months up to `sot` (oldest first): `{ muaji, vlera, karburant }`. */
export function shpenzimetMujore(transactions = [], categories = [], profile = {}, sot, sa = 12) {
  const [v, m] = String(sot).split("-").map(Number);
  const muajt = [];
  for (let i = sa - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(v, m - 1 - i, 1));
    muajt.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
  }
  const tona = kategoriteEMakines(categories, profile);
  const rezultati = new Map(muajt.map((k) => [k, { muaji: k, vlera: 0, karburant: 0 }]));
  for (const t of transactions) {
    if (t.lloji !== "shpenzim" || !tona.has(t.kategoriaId)) continue;
    const r = rezultati.get(String(t.data).slice(0, 7));
    if (!r) continue;
    const vlera = Number(t.vlera) || 0;
    r.vlera += vlera;
    if (eshteKarburant(categories, t.kategoriaId, profile)) r.karburant += vlera;
  }
  return muajt.map((k) => {
    const r = rezultati.get(k);
    return { ...r, vlera: rrumbullako(r.vlera), karburant: rrumbullako(r.karburant) };
  });
}

/** The car's expenses other than fuel, newest first - the list under the fills on the page. */
export function shpenzimetTjera(transactions = [], categories = [], profile = {}) {
  const tona = kategoriteEMakines(categories, profile);
  return transactions
    .filter((t) => t.lloji === "shpenzim" && tona.has(t.kategoriaId) && !eshteKarburant(categories, t.kategoriaId, profile))
    .sort(
      (a, b) =>
        String(b.data).localeCompare(String(a.data)) || String(b.krijuar ?? "").localeCompare(String(a.krijuar ?? ""))
    );
}

/** The ids the page's picker shows as ticked: the profile's list, or the starters that exist. */
export function zgjedhjaEKategorive(categories = [], profile = {}) {
  const ekzistuese = new Set(categories.map((c) => c.id));
  const lista = Array.isArray(profile?.kategoriteMakines) ? profile.kategoriteMakines : KATEGORITE_MAKINES_PARAZGJEDHUR;
  return lista.filter((id) => ekzistuese.has(id) && id !== karburantiId(profile));
}
