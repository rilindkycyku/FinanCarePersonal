import { describe, expect, it } from "vitest";
import {
  idetEZgjedhura, KATALOGU_I_VEPRIMEVE, rreshtatERedaktorit, VEPRIMET_PARAZGJEDHUR, veprimetSipasGrupeve, zhvendos,
} from "./veprimetShpejta";

describe("veprimet e shpejta", () => {
  it("pa zgjedhje dalin parazgjedhjet, me Makinën", () => {
    expect(idetEZgjedhura({})).toEqual(VEPRIMET_PARAZGJEDHUR);
    expect(idetEZgjedhura({})).toContain("makina");
  });

  it("zgjedhja e profilit: radha ruhet, të panjohurat dhe dyfishet hiqen", () => {
    expect(idetEZgjedhura({ veprimetShpejta: ["makina", "zhdukur", "transaksionet", "makina"] })).toEqual([
      "makina",
      "transaksionet",
    ]);
    expect(idetEZgjedhura({ veprimetShpejta: [] })).toEqual([]);
  });

  it("grupet sipas menysë, radha e përdoruesit brenda grupit, pa grupe bosh", () => {
    const g = veprimetSipasGrupeve({ veprimetShpejta: ["statistikat", "makina", "buxhetet"] });
    expect(g.map((x) => x.grupi)).toEqual(["Planifikimi", "Më Shumë"]);
    expect(g[0].veprimet.map((v) => v.id)).toEqual(["makina", "buxhetet"]);
  });

  it("redaktori: të zgjedhurat para, pastaj të tjerat", () => {
    const r = rreshtatERedaktorit(["makina", "transaksionet"]);
    expect(r).toHaveLength(KATALOGU_I_VEPRIMEVE.length);
    expect(r.slice(0, 2).map((x) => [x.id, x.zgjedhur])).toEqual([["makina", true], ["transaksionet", true]]);
    expect(r[2].zgjedhur).toBe(false);
  });

  it("zhvendosja lart/poshtë, pa dalë jashtë skajeve", () => {
    expect(zhvendos(["a", "b", "c"], "b", -1)).toEqual(["b", "a", "c"]);
    expect(zhvendos(["a", "b", "c"], "c", 1)).toEqual(["a", "b", "c"]);
    expect(zhvendos(["a", "b"], "x", 1)).toEqual(["a", "b"]);
  });
});
