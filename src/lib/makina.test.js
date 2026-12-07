import { describe, expect, it } from "vitest";
import {
  cmimiILitrit,
  eshteKarburant,
  eshteServis,
  gjendjaEServisit,
  intervaletEServisit,
  kategoriteEMakines,
  kilometrazhi,
  listaEMakinave,
  makinaETransaksionit,
  profiliIMakines,
  servisetEMakinave,
  transaksionetEMakines,
  litratNgaCmimi,
  mbushjet,
  parashikimiIMbushjes,
  pastroKarburantin,
  pastroServisin,
  permbledhjaKarburantit,
  shifratEMbushjes,
  shpenzimetEMakines,
  shpenzimetMujore,
  shpenzimetTjera,
  zgjedhjaEKategorive,
} from "./makina";

const cat = (id, extra = {}) => ({ id, emri: id, lloji: "shpenzim", prindi: null, ...extra });
const categories = [
  cat("cat_default_karburant"),
  cat("cat_naft", { prindi: "cat_default_karburant" }),
  cat("cat_default_transport"),
  cat("cat_default_transport_servis", { prindi: "cat_default_transport" }),
  cat("cat_default_transport_parkim", { prindi: "cat_default_transport" }),
  cat("cat_default_sigurime_makine"),
  cat("cat_default_ushqim"),
];
const tx = (id, extra = {}) => ({
  id,
  lloji: "shpenzim",
  data: "2026-11-10",
  vlera: 50,
  kategoriaId: "cat_default_karburant",
  ...extra,
});

describe("karburanti", () => {
  it("njeh kategorinë e karburantit dhe nënkategoritë e saj", () => {
    expect(eshteKarburant(categories, "cat_default_karburant")).toBe(true);
    expect(eshteKarburant(categories, "cat_naft")).toBe(true);
    expect(eshteKarburant(categories, "cat_default_ushqim")).toBe(false);
    expect(eshteKarburant(categories, null)).toBe(false);
    expect(eshteKarburant(categories, "cat_default_ushqim", { kategoriaKarburantit: "cat_default_ushqim" })).toBe(true);
  });

  it("pastron fushat: numra pozitivë, presje si pikë, null kur s'ka asgjë", () => {
    expect(pastroKarburantin({ litra: "35,456", km: "512.34" })).toEqual({ litra: 35.46, km: 512.3 });
    expect(pastroKarburantin({ litra: 30, km: "" })).toEqual({ litra: 30, km: null });
    expect(pastroKarburantin({ litra: "", km: 0 })).toBeNull();
    expect(pastroKarburantin(null)).toBeNull();
    expect(pastroKarburantin({ litra: -4, km: "abc" })).toBeNull();
  });

  it("litrat nga çmimi dhe çmimi nga litrat", () => {
    expect(litratNgaCmimi(60, 1.5)).toBe(40);
    expect(litratNgaCmimi(60, "")).toBeNull();
    expect(cmimiILitrit(60, 40)).toBe(1.5);
    expect(cmimiILitrit(0, 40)).toBeNull();
  });

  it("shifrat e një mbushjeje", () => {
    expect(shifratEMbushjes(60, { litra: 40, km: 500 })).toEqual({
      litra: 40,
      km: 500,
      cmimi: 1.5,
      konsumi: 8,
      kostoPer100: 12,
    });
    expect(shifratEMbushjes(60, { litra: 40 })).toMatchObject({ cmimi: 1.5, konsumi: null, kostoPer100: null });
    expect(shifratEMbushjes(60, { km: 400 })).toMatchObject({ cmimi: null, konsumi: null, kostoPer100: 15 });
    expect(shifratEMbushjes(60, undefined)).toMatchObject({ litra: null, km: null, konsumi: null });
  });

  it("mbushjet: vetëm shpenzimet e karburantit, më e reja e para", () => {
    const lista = mbushjet(
      [
        tx("a", { data: "2026-10-01" }),
        tx("b", { data: "2026-11-01", kategoriaId: "cat_naft" }),
        tx("c", { kategoriaId: "cat_default_ushqim" }),
        tx("d", { lloji: "hyrje" }),
        tx("e", { data: "2026-11-01", krijuar: "2026-11-01T18:00:00Z" }),
      ],
      categories
    );
    expect(lista.map((m) => m.tx.id)).toEqual(["e", "b", "a"]);
  });

  it("mesataret peshohen me kilometra, jo mesatare e mesatareve (plot-plot)", () => {
    const lista = mbushjet(
      [
        tx("a", { vlera: 30, karburanti: { litra: 20, km: 400 } }),
        tx("b", { vlera: 7.5, karburanti: { litra: 5, km: 50 } }),
        tx("c", { vlera: 15, karburanti: { litra: 10 } }),
        tx("d", { vlera: 20 }),
      ],
      categories,
      { metodaKonsumit: "plot" }
    );
    const p = permbledhjaKarburantit(lista);
    expect(p.mbushje).toBe(4);
    expect(p.vlera).toBe(72.5);
    expect(p.litra).toBe(35);
    expect(p.km).toBe(450);
    expect(p.konsumi).toBe(5.56); // 25 L / 450 km
    expect(p.kostoPer100).toBe(8.33); // 37,5 € / 450 km
    expect(p.cmimiMesatar).toBe(1.5); // 52,5 € / 35 L
  });

  it("km e mbushjes i takojnë mbushjes paraprake (rasti 20 € → 51,44 L pas 185,2 km): vetëm €/100 km pa litra", () => {
    const lista = mbushjet(
      [
        tx("vjeter", { data: "2026-11-29", vlera: 20 }),
        tx("20euro", { data: "2026-12-03", vlera: 20 }),
        tx("sot", { data: "2026-12-07", vlera: 76.29, karburanti: { litra: 51.44, km: 185.2 } }),
      ],
      categories
    );
    const [sot, njezet, vjeter] = lista;
    expect(sot).toMatchObject({ km: null, konsumi: null, kmShenuar: 185.2 });
    // 20 € / 185,2 km; litrat s'merren me mend nga çmimi i një mbushjeje tjetër
    expect(njezet).toMatchObject({ km: 185.2, konsumi: null, kostoPer100: 10.8 });
    expect(njezet.kmNga.id).toBe("sot");
    expect(vjeter.km).toBeNull();
    const p = permbledhjaKarburantit(lista);
    expect(p).toMatchObject({ konsumi: null, kostoPer100: 10.8, km: 185.2, litra: 51.44 });
    const meLitra = mbushjet(
      [tx("a", { data: "2026-12-03", vlera: 20, karburanti: { litra: 12 } }), tx("b", { data: "2026-12-07", karburanti: { km: 150 } })],
      categories
    );
    expect(meLitra[1]).toMatchObject({ km: 150, konsumi: 8 });
  });

  it("parashikimi në formular: mbushja paraprake, pa vetveten kur ndryshohet", () => {
    const txs = [
      tx("20euro", { data: "2026-12-03", vlera: 20 }),
      tx("sot", { data: "2026-12-07", vlera: 76.29, karburanti: { litra: 51.44, km: 185.2 } }),
    ];
    const ri = parashikimiIMbushjes(txs.slice(0, 1), categories, {}, { data: "2026-12-07", vlera: 76.29, litra: 51.44, km: 185.2 });
    expect(ri.mbushja.id).toBe("20euro");
    expect(ri).toMatchObject({ litra: null, konsumi: null, kostoPer100: 10.8 });
    const edit = parashikimiIMbushjes(txs, categories, {}, { id: "sot", data: "2026-12-07", vlera: 76.29, litra: 51.44, km: 185.2 });
    expect(edit.mbushja.id).toBe("20euro");
    expect(parashikimiIMbushjes([], categories, {}, { data: "2026-12-07", vlera: 50, km: 100 }).mbushja).toBeNull();
    const plot = parashikimiIMbushjes(txs, categories, { metodaKonsumit: "plot" }, { vlera: 60, litra: 40, km: 500 });
    expect(plot).toMatchObject({ mbushja: null, konsumi: 8, kostoPer100: 12 });
  });

  it("kilometrazhi i shtuar te mbushja ruhet vetëm kur shkruhet", () => {
    expect(pastroKarburantin({ odometri: "276997" })).toEqual({ litra: null, km: null, odometri: 276997 });
    expect(pastroKarburantin({ litra: 10 })).not.toHaveProperty("odometri");
  });

  it("pa të dhëna mesataret janë null, jo zero", () => {
    const p = permbledhjaKarburantit(mbushjet([tx("a")], categories));
    expect(p).toMatchObject({ konsumi: null, kostoPer100: null, cmimiMesatar: null, vlera: 50 });
    expect(permbledhjaKarburantit([])).toMatchObject({ mbushje: 0, vlera: 0, konsumi: null });
  });
});

describe("shpenzimet e makinës", () => {
  it("kategoritë e makinës: karburanti + parazgjedhjet që ekzistojnë, me nënkategoritë", () => {
    const s = kategoriteEMakines(categories);
    expect([...s].sort()).toEqual(
      ["cat_default_karburant", "cat_naft", "cat_default_transport_servis", "cat_default_transport_parkim", "cat_default_sigurime_makine"].sort()
    );
    expect(s.has("cat_default_transport")).toBe(false);
  });

  it("profili mund ta zëvendësojë listën; karburanti mbetet gjithmonë", () => {
    const s = kategoriteEMakines(categories, { kategoriteMakines: ["cat_default_transport"] });
    expect([...s].sort()).toEqual(
      ["cat_default_karburant", "cat_naft", "cat_default_transport", "cat_default_transport_servis", "cat_default_transport_parkim"].sort()
    );
  });

  it("sipas kategorisë, brenda periudhës, nga më e madhja", () => {
    const r = shpenzimetEMakines(
      [
        tx("a", { vlera: 40 }),
        tx("b", { vlera: 25, kategoriaId: "cat_naft" }),
        tx("c", { vlera: 120, kategoriaId: "cat_default_transport_servis" }),
        tx("d", { vlera: 300, kategoriaId: "cat_default_sigurime_makine", data: "2026-01-05" }),
        tx("e", { vlera: 9, kategoriaId: "cat_default_ushqim" }),
      ],
      categories,
      {},
      { nga: "2026-11-01", deri: "2026-11-30" }
    );
    expect(r.gjithsej).toBe(185);
    expect(r.rreshtat).toEqual([
      { kategoriaId: "cat_default_transport_servis", vlera: 120, nr: 1 },
      { kategoriaId: "cat_default_karburant", vlera: 40, nr: 1 },
      { kategoriaId: "cat_naft", vlera: 25, nr: 1 },
    ]);
  });

  it("muaj pas muaji, me karburantin veçmas, përmes ndërrimit të vitit", () => {
    const m = shpenzimetMujore(
      [
        tx("a", { data: "2026-01-03", vlera: 40 }),
        tx("b", { data: "2025-12-20", vlera: 100, kategoriaId: "cat_default_transport_servis" }),
        tx("c", { data: "2025-10-01", vlera: 999 }),
      ],
      categories,
      {},
      "2026-01-15",
      3
    );
    expect(m).toEqual([
      { muaji: "2025-11", vlera: 0, karburant: 0 },
      { muaji: "2025-12", vlera: 100, karburant: 0 },
      { muaji: "2026-01", vlera: 40, karburant: 40 },
    ]);
  });
});

describe("shpenzimet e tjera të makinës", () => {
  it("pa karburantin, më e reja e para", () => {
    const lista = shpenzimetTjera(
      [
        tx("a"),
        tx("b", { kategoriaId: "cat_default_transport_servis", data: "2026-10-01" }),
        tx("c", { kategoriaId: "cat_default_sigurime_makine", data: "2026-11-20" }),
        tx("d", { kategoriaId: "cat_default_ushqim" }),
      ],
      categories
    );
    expect(lista.map((t) => t.id)).toEqual(["c", "b"]);
  });

  it("zgjedhja: parazgjedhjet që ekzistojnë, pa karburantin; ose lista e profilit", () => {
    expect(zgjedhjaEKategorive(categories)).toEqual([
      "cat_default_transport_servis",
      "cat_default_transport_parkim",
      "cat_default_sigurime_makine",
    ]);
    expect(zgjedhjaEKategorive(categories, { kategoriteMakines: ["cat_default_karburant", "cat_default_ushqim", "zhdukur"] })).toEqual([
      "cat_default_ushqim",
    ]);
  });
});

describe("servisi", () => {
  const servis = (id, extra = {}) => tx(id, { kategoriaId: "cat_default_transport_servis", vlera: 80, ...extra });

  it("njeh kategorinë e servisit dhe pastron fushat", () => {
    expect(eshteServis(categories, "cat_default_transport_servis")).toBe(true);
    expect(eshteServis(categories, "cat_default_karburant")).toBe(false);
    expect(pastroServisin({ vogel: true, km: "264500" })).toEqual({ vogel: true, madh: false, km: 264500 });
    expect(pastroServisin({})).toBeNull();
  });

  it("intervalet: 13 000 / 80 000 si parazgjedhje, të ndryshueshme", () => {
    expect(intervaletEServisit({})).toEqual({ vogel: 13000, madh: 80000 });
    expect(intervaletEServisit({ servisi: { intervalet: { vogel: 15000 } } })).toEqual({ vogel: 15000, madh: 80000 });
  });

  it("kilometrazhi = leximi i fundit + km e mbushjeve pas tij", () => {
    const txs = [
      tx("a", { data: "2026-12-01", karburanti: { km: 300 } }),
      tx("b", { data: "2026-12-07", karburanti: { litra: 51, km: 185.2 } }),
    ];
    expect(kilometrazhi(txs, categories, {})).toBeNull();
    const k = kilometrazhi(txs, categories, { kilometrazhi: { km: 276000, data: "2026-12-02" } });
    expect(k).toMatchObject({ km: 276185, shtuar: 185.2 });
    const meMbushje = [...txs, tx("c", { data: "2026-12-07", karburanti: { odometri: 276997 } })];
    expect(kilometrazhi(meMbushje, categories, {}).km).toBe(276997);
  });

  it("servisi i radhës: i fundit + intervali, km të mbetura", () => {
    const txs = [
      servis("v1", { data: "2026-06-01", servisi: { vogel: true, madh: false, km: 260000 } }),
      servis("v2", { data: "2026-10-01", servisi: { vogel: true, madh: false, km: 270000 } }),
      tx("f", { data: "2026-12-07", karburanti: { odometri: 276997 } }),
    ];
    const [vogel, madh] = gjendjaEServisit(txs, categories, { servisi: { iFundit: { madh: { km: 200000, data: "2025-01-01" } } } });
    expect(vogel).toMatchObject({ iRadhes: 283000, mbeten: 6003 });
    expect(vogel.iFundit.tx.id).toBe("v2");
    expect(madh).toMatchObject({ iRadhes: 280000, mbeten: 3003 });
    const [, pa] = gjendjaEServisit(txs, categories, {});
    expect(pa).toMatchObject({ iFundit: null, iRadhes: null, mbeten: null });
  });
});

describe("disa makina", () => {
  const profile = { makinat: [{ id: "m1", emri: "Caddy" }, { id: "m2", emri: "Golf", servisi: { intervalet: { vogel: 10000 } } }] };

  it("pa listë ka një makinë; shpenzimi pa makinë i takon së parës", () => {
    expect(listaEMakinave({})).toEqual([{ id: "makina_1", emri: "Makina" }]);
    const lista = listaEMakinave(profile);
    expect(makinaETransaksionit({}, lista)).toBe("m1");
    expect(makinaETransaksionit({ makinaId: "m2" }, lista)).toBe("m2");
    expect(makinaETransaksionit({ makinaId: "fshire" }, lista)).toBe("m1");
  });

  it("transaksionet e një makine: të tjerat jashtë, shpenzimet jo të makinës mbeten", () => {
    const txs = [
      tx("a", { karburanti: { km: 100 } }),
      tx("b", { makinaId: "m2" }),
      tx("c", { kategoriaId: "cat_default_ushqim" }),
      tx("d", { kategoriaId: "cat_default_transport_servis", makinaId: "m2" }),
    ];
    expect(transaksionetEMakines(txs, categories, profile, "m1").map((t) => t.id)).toEqual(["a", "c"]);
    expect(transaksionetEMakines(txs, categories, profile, "m2").map((t) => t.id)).toEqual(["b", "c", "d"]);
  });

  it("cilësimet e makinës mbi profilin, servisi për çdo makinë", () => {
    expect(intervaletEServisit(profiliIMakines(profile, profile.makinat[1]))).toEqual({ vogel: 10000, madh: 80000 });
    const txs = [
      tx("s1", { kategoriaId: "cat_default_transport_servis", servisi: { vogel: true, km: 100000 } }),
      tx("s2", { kategoriaId: "cat_default_transport_servis", makinaId: "m2", servisi: { vogel: true, km: 50000 } }),
      tx("f2", { makinaId: "m2", data: "2026-12-01", karburanti: { odometri: 59500 } }),
    ];
    const s = servisetEMakinave(txs, categories, profile);
    expect(s).toHaveLength(2); // Caddy: servisi te 100 000 km është edhe lexim i kilometrazhës → edhe 13 000 km
    expect(s[0]).toMatchObject({ id: "vogel", mbeten: 500 });
    expect(s[0].makina.emri).toBe("Golf");
  });
});
