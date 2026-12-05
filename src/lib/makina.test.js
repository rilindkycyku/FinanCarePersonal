import { describe, expect, it } from "vitest";
import {
  cmimiILitrit,
  eshteKarburant,
  kategoriteEMakines,
  litratNgaCmimi,
  mbushjet,
  pastroKarburantin,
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

  it("mesataret peshohen me kilometra, jo mesatare e mesatareve", () => {
    const lista = mbushjet(
      [
        tx("a", { vlera: 30, karburanti: { litra: 20, km: 400 } }),
        tx("b", { vlera: 7.5, karburanti: { litra: 5, km: 50 } }),
        tx("c", { vlera: 15, karburanti: { litra: 10 } }),
        tx("d", { vlera: 20 }),
      ],
      categories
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
