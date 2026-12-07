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
 * Two ways of driving a fuel log, and the profile picks one (`metodaKonsumit`):
 *
 * - "paraprake" (the default): the trip meter is reset at every fill, full or not, and the
 *   kilometres it shows at the next fill are the road the *previous* fill's fuel covered. So the
 *   kilometres typed on fill N belong to fill N-1: its litres over those kilometres, and its amount
 *   over them for the cost. Before 2.42.0 the kilometres were paired with the litres going in now,
 *   which showed 51 L over 185 km as 27,8 L/100 km when the 185 km had really been driven on the
 *   20 € before it. A fill written down as money only gives €/100 km and no L/100 km: its litres are
 *   never guessed from another fill's price, because a top-up abroad can cost very differently.
 *   The kilometres stay saved on the fill they were typed on - only the pairing is computed - so no
 *   old row has to be edited and a deleted fill re-pairs by itself.
 * - "plot" (full to full, what trip computers do): fill the tank, reset, drive, fill it again; the
 *   litres that go in the second time are what the kilometres burned, so each fill stands alone.
 *
 * The averages are weighted, never an average of averages: 20 L over 400 km and 5 L over 50 km is
 * 25 L over 450 km (5,6 L/100 km), not the mean of 5,0 and 10,0. A short hop must not count as much
 * as a long journey.
 *
 * ---- service ----
 *
 * In Kosovo a car has a small service (oil and filters, every ~13 000 km) and a big one (the timing
 * belt and what goes with it, every ~80 000 km). A service expense can carry
 * `servisi: { vogel, madh, km }` - which of the two it was and the odometer at the time - and the
 * page says when the next of each is due. The intervals, a last service done before the app was
 * used and the odometer reading live on the profile (`servisi`, `kilometrazhi`). The current
 * odometer is the newest reading (the profile's, a service's, or one typed at a fill) plus the trip
 * kilometres of the fills since, so it moves on by itself between readings.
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
  const odometri = pozitiv(k?.odometri);
  if (litra === null && km === null && odometri === null) return null;
  const r = { litra: litra === null ? null : rrumbullako(litra, 2), km: km === null ? null : rrumbullako(km, 1) };
  // Only when typed, so a fill without it saves exactly as it did before the field existed.
  if (odometri !== null) r.odometri = Math.round(odometri);
  return r;
}

/** "paraprake" (the default) or "plot" - see the header. */
export function metodaKonsumit(profile = {}) {
  return profile?.metodaKonsumit === "plot" ? "plot" : "paraprake";
}

const renditMbushjet = (a, b) =>
  String(b.data).localeCompare(String(a.data)) || String(b.krijuar ?? "").localeCompare(String(a.krijuar ?? ""));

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

/**
 * Every refuel, newest first, with its figures. Each row: `litra` (what went in), `kmShenuar` (the
 * trip typed on it), `km` (the road this fill's fuel covered - the next fill's trip under
 * "paraprake", its own under "plot"), `konsumi` (only when its own litres are known), `kostoPer100`,
 * `cmimi`, and `kmNga` (the fill that carried the km).
 */
export function mbushjet(transactions = [], categories = [], profile = {}) {
  const paraprake = metodaKonsumit(profile) === "paraprake";
  const lista = transactions
    .filter((t) => t.lloji === "shpenzim" && eshteKarburant(categories, t.kategoriaId, profile))
    .sort(renditMbushjet);
  const baza = lista.map((t) => {
    const litra = pozitiv(t.karburanti?.litra);
    return { tx: t, litra, kmShenuar: pozitiv(t.karburanti?.km), cmimi: cmimiILitrit(t.vlera, litra) };
  });
  return baza.map((r, i) => {
    const bartesi = paraprake ? baza[i - 1] ?? null : r;
    const km = bartesi?.kmShenuar ?? null;
    const v = pozitiv(r.tx.vlera);
    return {
      ...r,
      km,
      kmNga: km !== null ? bartesi.tx : null,
      konsumi: r.litra !== null && km !== null ? rrumbullako((r.litra / km) * 100, 2) : null,
      kostoPer100: v !== null && km !== null ? rrumbullako((v / km) * 100, 2) : null,
    };
  });
}

/**
 * What the form shows while a fill is being typed. Under "plot" that is this fill's own figures.
 * Under "paraprake" the kilometres typed now belong to the fill before this one (by date, then by
 * when it was entered; the fill being edited is left out), so the figures are that fill's, with
 * `mbushja` set to it - or `mbushja: null` when there is none to pair with.
 */
export function parashikimiIMbushjes(transactions = [], categories = [], profile = {}, forma = {}) {
  const v = pozitiv(forma.vlera);
  const litra = pozitiv(forma.litra);
  const km = pozitiv(forma.km);
  if (metodaKonsumit(profile) === "plot") return { mbushja: null, ...shifratEMbushjes(v, { litra, km }) };
  const data = String(forma.data || "");
  const krijuar = String(forma.krijuar || "\uffff");
  const teMeparshme = mbushjet(transactions, categories, { ...profile, metodaKonsumit: "plot" })
    .map((m) => m.tx)
    .filter((t) => t.id !== forma.id && (t.data < data || (t.data === data && String(t.krijuar ?? "") < krijuar)));
  const mbushja = teMeparshme[0] ?? null;
  if (!mbushja || km === null) return { mbushja, km, litra: null, konsumi: null, kostoPer100: null };
  const litraM = pozitiv(mbushja.karburanti?.litra);
  const vm = pozitiv(mbushja.vlera);
  return {
    mbushja,
    km,
    litra: litraM,
    konsumi: litraM !== null ? rrumbullako((litraM / km) * 100, 2) : null,
    kostoPer100: vm !== null ? rrumbullako((vm / km) * 100, 2) : null,
  };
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

/* ---------------------------------------------------------------- service ---- */

/** The starter service category - «Servis & Gomat». */
export const SERVISI_PARAZGJEDHUR = "cat_default_transport_servis";

/** The usual intervals in Kosovo; both can be changed on the page. */
export const INTERVALET_PARAZGJEDHUR = { vogel: 13000, madh: 80000 };

export const LLOJET_E_SERVISIT = [
  { id: "vogel", emri: "Servisi i vogël", pershkrimi: "vaji i motorit, filtrat" },
  { id: "madh", emri: "Servisi i madh", pershkrimi: "kaishi i motorit, pompa e ujit…" },
];

/** The service category of this profile. */
export function servisiId(profile = {}) {
  return profile?.kategoriaServisit || SERVISI_PARAZGJEDHUR;
}

/** Whether a category is the service category or one of its subcategories. */
export function eshteServis(categories = [], kategoriaId, profile = {}) {
  if (!kategoriaId) return false;
  return familjaSet(categories, servisiId(profile)).has(kategoriaId);
}

/** The service fields as saved: which service it was and the odometer, or null when nothing was given. */
export function pastroServisin(s) {
  const vogel = s?.vogel === true;
  const madh = s?.madh === true;
  const km = pozitiv(s?.km);
  if (!vogel && !madh && km === null) return null;
  return { vogel, madh, km: km === null ? null : Math.round(km) };
}

/** The profile's intervals, each a positive whole number of km. */
export function intervaletEServisit(profile = {}) {
  const i = profile?.servisi?.intervalet ?? {};
  return {
    vogel: Math.round(pozitiv(i.vogel) ?? INTERVALET_PARAZGJEDHUR.vogel),
    madh: Math.round(pozitiv(i.madh) ?? INTERVALET_PARAZGJEDHUR.madh),
  };
}

/**
 * The car's odometer today: the newest reading (by date, the larger one on a tie) from the profile,
 * a service or a fill, plus the trip kilometres typed on fills dated after it. `null` with no reading.
 * Returns `{ km, leximi: { km, data }, shtuar }` - `shtuar` is what the trips added on top.
 */
export function kilometrazhi(transactions = [], categories = [], profile = {}) {
  const leximet = [];
  const p = profile?.kilometrazhi;
  if (pozitiv(p?.km) !== null && p?.data) leximet.push({ km: pozitiv(p.km), data: String(p.data) });
  for (const t of transactions) {
    if (t.lloji !== "shpenzim") continue;
    const km = pozitiv(t.servisi?.km) ?? pozitiv(t.karburanti?.odometri);
    if (km !== null && t.data) leximet.push({ km, data: String(t.data) });
  }
  if (leximet.length === 0) return null;
  leximet.sort((a, b) => b.data.localeCompare(a.data) || b.km - a.km);
  const leximi = leximet[0];
  let shtuar = 0;
  for (const t of transactions) {
    if (t.lloji !== "shpenzim" || !(String(t.data) > leximi.data)) continue;
    if (!eshteKarburant(categories, t.kategoriaId, profile)) continue;
    // A fill that carries its own odometer reading would be newer than the reading; only fills after it count.
    shtuar += pozitiv(t.karburanti?.km) ?? 0;
  }
  shtuar = rrumbullako(shtuar, 1);
  return { km: Math.round(leximi.km + shtuar), leximi, shtuar };
}

/**
 * Where each service stands: the last one (the highest odometer among the service expenses that
 * were that kind, and the profile's "done before the app" entry), the odometer it is next due at,
 * and how many km are left (negative = overdue). Every field null where it cannot be known.
 */
export function gjendjaEServisit(transactions = [], categories = [], profile = {}) {
  const intervalet = intervaletEServisit(profile);
  const tani = kilometrazhi(transactions, categories, profile);
  return LLOJET_E_SERVISIT.map((lloji) => {
    const kandidatet = [];
    const baza = profile?.servisi?.iFundit?.[lloji.id];
    if (pozitiv(baza?.km) !== null) kandidatet.push({ km: Math.round(pozitiv(baza.km)), data: baza.data || null, tx: null });
    for (const t of transactions) {
      if (t.lloji !== "shpenzim" || t.servisi?.[lloji.id] !== true) continue;
      const km = pozitiv(t.servisi?.km);
      if (km !== null) kandidatet.push({ km: Math.round(km), data: t.data, tx: t });
    }
    kandidatet.sort((a, b) => b.km - a.km);
    const iFundit = kandidatet[0] ?? null;
    const intervali = intervalet[lloji.id];
    const iRadhes = iFundit ? iFundit.km + intervali : null;
    const mbeten = iRadhes !== null && tani ? iRadhes - tani.km : null;
    return { ...lloji, intervali, iFundit, iRadhes, mbeten };
  });
}

/* ---------------------------------------------------------------- several cars ---- */

/**
 * A household can have two or three cars. The list lives on the profile (`makinat`), each car with
 * its own settings - `metodaKonsumit`, `servisi`, `kilometrazhi`, the same fields the functions above
 * read off the profile - and every car expense carries `makinaId`. With no list there is one car,
 * and an expense without a car (or with one since deleted) belongs to the first: so a ledger from
 * before cars could be told apart reads exactly as it did, with no row to rewrite.
 */
export const MAKINA_PARAZGJEDHUR = "makina_1";

/** The cars, never empty. */
export function listaEMakinave(profile = {}) {
  const lista = Array.isArray(profile?.makinat) ? profile.makinat.filter((m) => m && m.id) : [];
  return lista.length > 0 ? lista : [{ id: MAKINA_PARAZGJEDHUR, emri: "Makina" }];
}

/** The car an expense belongs to. */
export function makinaETransaksionit(t, lista) {
  return lista.some((m) => m.id === t?.makinaId) ? t.makinaId : lista[0].id;
}

/** The profile as the functions above should read it for one car: the car's own settings on top. */
export function profiliIMakines(profile = {}, makina = {}) {
  return {
    ...profile,
    metodaKonsumit: makina?.metodaKonsumit,
    servisi: makina?.servisi,
    kilometrazhi: makina?.kilometrazhi,
  };
}

/** Whether an expense is a car's at all - its categories, fuel, or service. */
export function eshteIMakines(categories = [], kategoriaId, profile = {}) {
  if (!kategoriaId) return false;
  return kategoriteEMakines(categories, profile).has(kategoriaId) || eshteServis(categories, kategoriaId, profile);
}

/** The transactions with every other car's expenses taken out (everything not a car's stays). */
export function transaksionetEMakines(transactions = [], categories = [], profile = {}, makinaId) {
  const lista = listaEMakinave(profile);
  const id = lista.some((m) => m.id === makinaId) ? makinaId : lista[0].id;
  return transactions.filter(
    (t) => !eshteIMakines(categories, t.kategoriaId, profile) || makinaETransaksionit(t, lista) === id
  );
}

/** Where each car's services stand, the soonest first - for the home screen's tile. */
export function servisetEMakinave(transactions = [], categories = [], profile = {}) {
  return listaEMakinave(profile)
    .flatMap((m) =>
      gjendjaEServisit(transaksionetEMakines(transactions, categories, profile, m.id), categories, profiliIMakines(profile, m)).map(
        (s) => ({ ...s, makina: m })
      )
    )
    .filter((s) => s.mbeten !== null)
    .sort((a, b) => a.mbeten - b.mbeten);
}


