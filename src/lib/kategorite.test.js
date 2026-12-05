import { describe, expect, it } from "vitest";
import {
  emriIPlote, eshteArkivuar, familja, filtroPemen, kategoriaMujore, ritmiIKategorise, kategoriTeHapura, kategoriteQeMungojne, kerkoKategorite, mundTeKeteNjePrind, nenkategorite, pemaKategorive, prinderitEMundshem, prindiI, prindiPerRuajtje, rrenjaE,
} from "./kategorite";

const kategori = (id, emri, extra = {}) => ({ id, emri, lloji: "shpenzim", ...extra });

const lista = [
  kategori("ushqim", "Ushqim & Pije"),
  kategori("market", "Market", { prindi: "ushqim" }),
  kategori("furra", "Furra", { prindi: "ushqim" }),
  kategori("transport", "Transport"),
  kategori("rroga", "Rroga", { lloji: "hyrje" }),
];

describe("kategorite", () => {
  it("reads a category's parent, and nothing for a top-level one", () => {
    expect(prindiI(lista, "market")?.id).toBe("ushqim");
    expect(prindiI(lista, "ushqim")).toBe(null);
  });

  it("lists the subcategories of a parent, by name", () => {
    expect(nenkategorite(lista, "ushqim").map((c) => c.emri)).toEqual(["Furra", "Market"]);
    expect(nenkategorite(lista, "market")).toEqual([]);
  });

  it("groups a family for the totals, budgets and filters that ask about a parent", () => {
    expect(familja(lista, "ushqim").sort()).toEqual(["furra", "market", "ushqim"]);
    expect(familja(lista, "market")).toEqual(["market"]);
    expect(familja(lista, "")).toEqual([]);
  });

  it("spells a subcategory out with the parent it belongs to", () => {
    expect(emriIPlote(lista, "market")).toBe("Ushqim & Pije › Market");
    expect(emriIPlote(lista, "ushqim")).toBe("Ushqim & Pije");
    expect(emriIPlote(lista, "gone", "Pa kategori")).toBe("Pa kategori");
  });

  it("builds one direction as parents with their children, both sorted", () => {
    const pema = pemaKategorive(lista, "shpenzim");
    expect(pema.map((c) => c.emri)).toEqual(["Transport", "Ushqim & Pije"]);
    expect(pema[1].femijet.map((c) => c.emri)).toEqual(["Furra", "Market"]);
    expect(pemaKategorive(lista, "hyrje").map((c) => c.emri)).toEqual(["Rroga"]);
    // Without a direction it is every category at once - what the transactions filter lists.
    expect(pemaKategorive(lista).map((c) => c.emri)).toEqual(["Rroga", "Transport", "Ushqim & Pije"]);
  });

  it("treats a parent that no longer exists as no parent at all", () => {
    const jetim = [kategori("market", "Market", { prindi: "e_fshire" })];
    expect(prindiI(jetim, "market")).toBe(null);
    expect(rrenjaE(jetim, "market")).toBe("market");
    expect(pemaKategorive(jetim, "shpenzim").map((c) => c.emri)).toEqual(["Market"]);
  });

  it("ignores a parent of the other direction", () => {
    const perziera = [kategori("rroga", "Rroga", { lloji: "hyrje" }), kategori("market", "Market", { prindi: "rroga" })];
    expect(prindiI(perziera, "market")).toBe(null);
  });

  it("files a grandchild under the topmost category rather than nesting deeper", () => {
    const thelle = [...lista, kategori("bio", "Bio", { prindi: "market" })];
    expect(rrenjaE(thelle, "bio")).toBe("ushqim");
    expect(nenkategorite(thelle, "ushqim").map((c) => c.emri)).toEqual(["Bio", "Furra", "Market"]);
    expect(pemaKategorive(thelle, "shpenzim")[1].femijet.map((c) => c.emri)).toEqual(["Bio", "Furra", "Market"]);
  });

  it("ends the walk on a cycle instead of hanging, leaving both at the top level", () => {
    const rreth = [kategori("a", "A", { prindi: "b" }), kategori("b", "B", { prindi: "a" })];
    // Which of the two the walk stops on is arbitrary - what matters is that it stops, and that
    // neither category disappears from the page because of a record nothing in the app can produce.
    expect(rrenjaE(rreth, "a")).toBe("a");
    expect(pemaKategorive(rreth, "shpenzim").map((c) => c.emri)).toEqual(["A", "B"]);
  });

  it("survives a list carrying a row that is not a category at all", () => {
    // A hand-edited backup or a half-applied sync can put anything in the array; one bad row must
    // not take the page with it.
    const ndotur = [null, undefined, "jo kategori", { emri: "pa id" }, ...lista];
    expect(pemaKategorive(ndotur, "shpenzim").map((c) => c.emri)).toEqual(["Transport", "Ushqim & Pije"]);
    expect(nenkategorite(ndotur, "ushqim").map((c) => c.emri)).toEqual(["Furra", "Market"]);
    expect(emriIPlote(ndotur, "market")).toBe("Ushqim & Pije › Market");
  });

  it("searches across both levels, and pulls a whole group in when the parent matches", () => {
    expect(kerkoKategorite(lista, "shpenzim", "mark").map((c) => c.emriPlote)).toEqual([
      "Ushqim & Pije › Market",
    ]);
    // The parent matching is a request for everything filed under it.
    expect(kerkoKategorite(lista, "shpenzim", "ushqim").map((c) => c.emriPlote)).toEqual([
      "Ushqim & Pije",
      "Ushqim & Pije › Furra",
      "Ushqim & Pije › Market",
    ]);
    // The direction still decides what is searchable at all, and an empty search is not "match
    // everything" - the picker shows its tree then.
    expect(kerkoKategorite(lista, "shpenzim", "rroga")).toEqual([]);
    expect(kerkoKategorite(lista, "hyrje", "rrog").map((c) => c.id)).toEqual(["rroga"]);
    expect(kerkoKategorite(lista, "shpenzim", "   ")).toEqual([]);
  });

  it("matches what a phone keyboard types: no accents, any case", () => {
    const me = [kategori("keste", "Këste të Kartelës"), kategori("kafshe", "Kafshët Shtëpiake")];
    expect(kerkoKategorite(me, "shpenzim", "keste").map((c) => c.id)).toEqual(["keste"]);
    expect(kerkoKategorite(me, "shpenzim", "KAFSHET").map((c) => c.id)).toEqual(["kafshe"]);
    expect(kerkoKategorite(me, "shpenzim", "kartelës").map((c) => c.id)).toEqual(["keste"]);
  });

  it("says where each hit sits, so a result row reads on its own", () => {
    const [gjetja] = kerkoKategorite(lista, "shpenzim", "furra");
    expect(gjetja.prindi.emri).toBe("Ushqim & Pije");
    expect(gjetja.prindi.femijet).toBeUndefined();
    expect(kerkoKategorite(lista, "shpenzim", "transport")[0].prindi).toBe(null);
  });

  it("offers only top-level categories of the same direction as a parent", () => {
    const mundshem = prinderitEMundshem(lista, kategori("re", "E re"));
    expect(mundshem.map((c) => c.id)).toEqual(["transport", "ushqim"]);
  });

  it("never offers a category itself, nor anything already under it", () => {
    expect(prinderitEMundshem(lista, lista[0]).map((c) => c.id)).toEqual(["transport"]);
  });

  it("keeps the list one level deep: a parent cannot become a subcategory", () => {
    expect(mundTeKeteNjePrind(lista, lista[0])).toBe(false);
    expect(mundTeKeteNjePrind(lista, lista[1])).toBe(true);
  });

  it("stores only a parent that is actually allowed", () => {
    const market = lista[1];
    expect(prindiPerRuajtje(lista, market, "transport")).toBe("transport");
    expect(prindiPerRuajtje(lista, market, "")).toBe(null);
    // Itself, a subcategory, one of the other direction, and one that is gone.
    expect(prindiPerRuajtje(lista, market, "market")).toBe(null);
    expect(prindiPerRuajtje(lista, market, "furra")).toBe(null);
    expect(prindiPerRuajtje(lista, market, "rroga")).toBe(null);
    expect(prindiPerRuajtje(lista, market, "e_fshire")).toBe(null);
    // A category that has children of its own cannot be filed under anything.
    expect(prindiPerRuajtje(lista, lista[0], "transport")).toBe(null);
  });
});

describe("kategori të arkivuara", () => {
  const meArkiv = [
    kategori("ushqim", "Ushqim & Pije"),
    kategori("market", "Market", { prindi: "ushqim" }),
    kategori("transport", "Transport", { arkivuar: true }),
    kategori("taxi", "Taxi", { prindi: "transport" }),
    kategori("rroga", "Rroga", { lloji: "hyrje" }),
  ];

  it("takes the subcategories of an archived parent with it", () => {
    expect(eshteArkivuar(meArkiv, "transport")).toBe(true);
    expect(eshteArkivuar(meArkiv, "taxi")).toBe(true);
    expect(eshteArkivuar(meArkiv, "market")).toBe(false);
    expect(eshteArkivuar(meArkiv, "s_ekziston")).toBe(false);
  });

  it("keeps the archived ones out of what a picker offers", () => {
    expect(kategoriTeHapura(meArkiv).map((c) => c.id)).toEqual(["ushqim", "market", "rroga"]);
  });

  it("still offers the choice a record already holds, together with its parent", () => {
    expect(kategoriTeHapura(meArkiv, "taxi").map((c) => c.id)).toEqual([
      "ushqim", "market", "transport", "taxi", "rroga",
    ]);
    // A value that is not archived at all changes nothing, and neither does an unknown id.
    expect(kategoriTeHapura(meArkiv, "market").map((c) => c.id)).toEqual(["ushqim", "market", "rroga"]);
    expect(kategoriTeHapura(meArkiv, "s_ekziston").map((c) => c.id)).toEqual(["ushqim", "market", "rroga"]);
  });

  it("does not offer an archived category as a parent, unless it is the current one", () => {
    const eRe = kategori("e_re", "E re");
    expect(prinderitEMundshem(meArkiv, eRe).map((c) => c.id)).toEqual(["ushqim"]);
    expect(prinderitEMundshem(meArkiv, { ...eRe, prindi: "transport" }).map((c) => c.id)).toEqual([
      "transport", "ushqim",
    ]);
  });

  it("a tree built from the open list leaves the archived family out whole", () => {
    const pema = pemaKategorive(kategoriTeHapura(meArkiv), "shpenzim");
    expect(pema.map((r) => r.id)).toEqual(["ushqim"]);
    expect(pema[0].femijet.map((c) => c.id)).toEqual(["market"]);
  });

  describe("kategoriteQeMungojne", () => {
    // A ledger seeded by an older release: the travel family is there, but only with what that
    // release shipped - and "Karburant" was deleted, "Udhëtime" archived.
    const parazgjedhurat = [
      kategori("udhetime", "Udhëtime"),
      kategori("udhetime_bileta", "Bileta", { prindi: "udhetime" }),
      kategori("udhetime_plazh", "Plazh & Pishinë", { prindi: "udhetime" }),
      kategori("karburant", "Karburant"),
      kategori("karburant_nafte", "Naftë", { prindi: "karburant" }),
      kategori("dhurata", "Dhurata"),
    ];
    const ekzistuese = [
      kategori("udhetime", "Pushimet", { arkivuar: true }),
      kategori("udhetime_bileta", "Avioni", { prindi: "udhetime" }),
    ];

    it("adds a new subcategory under a parent the ledger already has, even an archived one", () => {
      const ids = kategoriteQeMungojne(parazgjedhurat, ekzistuese, ["karburant"]).map((c) => c.id);
      expect(ids).toContain("udhetime_plazh");
      // Already there under the user's own name - never offered again, never renamed back.
      expect(ids).not.toContain("udhetime");
      expect(ids).not.toContain("udhetime_bileta");
    });

    it("leaves out a deleted default, and the children of a parent that is gone", () => {
      const ids = kategoriteQeMungojne(parazgjedhurat, ekzistuese, ["karburant"]).map((c) => c.id);
      expect(ids).not.toContain("karburant");
      expect(ids).not.toContain("karburant_nafte");
      // A new top-level default nobody deleted still arrives.
      expect(ids).toContain("dhurata");
    });

    it("waits for the parent rather than shipping a child to the top level", () => {
      // "Dhurata" is new in this same pass, but its children arrive on the pass after it is saved.
      const meFemije = [...parazgjedhurat, kategori("dhurata_dasma", "Dasma", { prindi: "dhurata" })];
      expect(kategoriteQeMungojne(meFemije, ekzistuese).map((c) => c.id)).not.toContain("dhurata_dasma");
    });

    it("tolerates a ledger or a profile that holds nothing yet", () => {
      expect(kategoriteQeMungojne(parazgjedhurat, [], undefined).map((c) => c.id)).toEqual([
        "udhetime", "karburant", "dhurata",
      ]);
      expect(kategoriteQeMungojne(undefined, ekzistuese)).toEqual([]);
    });
  });

  it("reads a list that grew after it was first asked about, not a remembered copy of it", () => {
    // The index is cached per array; a caller that pushes into its own list must not be answered
    // from the version before the push.
    const rritet = [kategori("a", "A")];
    expect(emriIPlote(rritet, "b", "?")).toBe("?");
    rritet.push(kategori("b", "B", { prindi: "a" }));
    expect(emriIPlote(rritet, "b")).toBe("A › B");
  });

  it("says which category starts a new expense as monthly - its own mark or its parent's", () => {
    const meShenje = [
      kategori("transport", "Transport", { ritmiParazgjedhur: "mujor" }),
      kategori("servis", "Servis", { prindi: "transport" }),
      kategori("veshje", "Veshje", { ritmiParazgjedhur: "mujor" }),
      kategori("ushqim", "Ushqim & Pije"),
      kategori("market", "Market", { prindi: "ushqim" }),
      // The flag the category carried before it moved to the transaction: not read.
      kategori("karburant", "Karburant", { ritmi: "mujor", jashteLimitit: true }),
      // Income has no daily allowance to protect.
      kategori("rroga", "Rroga", { lloji: "hyrje", ritmiParazgjedhur: "mujor" }),
    ];
    expect(kategoriaMujore(meShenje, "veshje")?.id).toBe("veshje");
    expect(kategoriaMujore(meShenje, "servis")?.id).toBe("transport");
    expect(kategoriaMujore(meShenje, "market")).toBe(null);
    expect(kategoriaMujore(meShenje, "karburant")).toBe(null);
    expect(kategoriaMujore(meShenje, "rroga")).toBe(null);
    expect(kategoriaMujore(meShenje, "")).toBe(null);
    expect(kategoriaMujore(meShenje, "nuk-ekziston")).toBe(null);
  });

  it("narrows the tree to a search, keeping a matching parent's family whole", () => {
    const pema = [
      { id: "k", emri: "Karburant", femijet: [{ id: "n", emri: "Naftë" }, { id: "b", emri: "Benzinë" }] },
      { id: "u", emri: "Ushqim & Pije", femijet: [{ id: "m", emri: "Market" }, { id: "f", emri: "Furra" }] },
      { id: "v", emri: "Veshje", femijet: [] },
    ];
    expect(filtroPemen(pema, "karb").map((c) => [c.id, c.femijet.length])).toEqual([["k", 2]]);
    expect(filtroPemen(pema, "nafte").map((c) => [c.id, c.femijet.map((f) => f.id)])).toEqual([["k", ["n"]]]);
    expect(filtroPemen(pema, "MARK")[0].femijet.map((f) => f.id)).toEqual(["m"]);
    expect(filtroPemen(pema, "  ")).toBe(pema);
    expect(filtroPemen(pema, "zzz")).toEqual([]);
  });
});

describe("ritmi i parazgjedhur i kategorive fillestare", () => {
  const k = (id, extra = {}) => ({ id, emri: id, lloji: "shpenzim", prindi: null, ...extra });

  it("kategoritë që nuk konsumohen përditë janë mujore pa u shkruar", () => {
    expect(ritmiIKategorise(k("cat_default_qira"))).toBe("mujor");
    expect(ritmiIKategorise(k("cat_default_fatura"))).toBe("mujor");
    expect(ritmiIKategorise(k("cat_default_ushqim"))).toBeNull();
    expect(ritmiIKategorise(k("cat_default_restorant"))).toBeNull();
    expect(ritmiIKategorise(k("cat_default_transport_parkim", { prindi: "cat_default_transport" }))).toBeNull();
    expect(ritmiIKategorise(k("cat_default_transport_servis", { prindi: "cat_default_transport" }))).toBe("mujor");
    expect(ritmiIKategorise(k("cat_xyz"))).toBeNull();
    expect(ritmiIKategorise(k("cat_default_qira", { lloji: "hyrje" }))).toBeNull();
  });

  it("përgjigjja e personit fiton: null e shkruar mbetet ditore", () => {
    expect(ritmiIKategorise(k("cat_default_qira", { ritmiParazgjedhur: null }))).toBeNull();
    expect(ritmiIKategorise(k("cat_default_ushqim", { ritmiParazgjedhur: "mujor" }))).toBe("mujor");
  });

  it("nënkategoria e një prindi mujor është mujore", () => {
    const cats = [k("cat_default_fatura"), k("cat_default_fatura_rryme", { prindi: "cat_default_fatura" })];
    expect(kategoriaMujore(cats, "cat_default_fatura_rryme")?.id).toBe("cat_default_fatura");
    const ndryshuar = [k("cat_default_fatura", { ritmiParazgjedhur: null }), cats[1]];
    expect(kategoriaMujore(ndryshuar, "cat_default_fatura_rryme")).toBeNull();
  });
});
