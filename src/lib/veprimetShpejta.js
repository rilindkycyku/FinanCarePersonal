/**
 * The home screen's quick actions: which tiles show, in what order, and under which heading.
 *
 * The catalogue is every page worth a tile, grouped the way the menu groups them (NavBar), so a
 * tile is found where the menu taught the reader to look. The profile keeps only the chosen ids in
 * the reader's order (`veprimetShpejta`); without it the starters below show. An id the catalogue
 * no longer has is skipped rather than shown blank, and the groups keep the reader's order inside
 * each heading. Pure - icons and the figures on the tiles live in the component.
 */

export const GRUPET_E_VEPRIMEVE = ["Financat", "Planifikimi", "Më Shumë"];

export const KATALOGU_I_VEPRIMEVE = [
  { id: "transaksionet", to: "/transaksionet", label: "Transaksionet", grupi: "Financat" },
  { id: "llogarite", to: "/llogarite", label: "Llogaritë", grupi: "Financat" },
  { id: "borxhet", to: "/borxhet", label: "Borxhet & Kartelat", grupi: "Financat" },
  { id: "grupet", to: "/grupet", label: "Grupet", grupi: "Financat" },
  { id: "kategorite", to: "/kategorite", label: "Kategoritë", grupi: "Financat" },
  { id: "planifikuara", to: "/planifikuara", label: "Shpenzimet e Planifikuara", grupi: "Planifikimi" },
  { id: "buxhetet", to: "/buxhetet", label: "Buxhetet", grupi: "Planifikimi" },
  { id: "qellimet", to: "/qellimet", label: "Qëllimet e Kursimit", grupi: "Planifikimi" },
  { id: "te-perseritura", to: "/te-perseritura", label: "Pagesat e Përsëritura", grupi: "Planifikimi" },
  { id: "udhetimet", to: "/udhetimet", label: "Udhëtimet", grupi: "Planifikimi" },
  { id: "makina", to: "/makina", label: "Makina", grupi: "Planifikimi" },
  { id: "statistikat", to: "/statistikat", label: "Statistikat", grupi: "Më Shumë" },
  { id: "raportet", to: "/raportet", label: "Raportet", grupi: "Më Shumë" },
  { id: "viti", to: "/viti", label: "Viti në një faqe", grupi: "Më Shumë" },
  { id: "vendet", to: "/vendet", label: "Vendet", grupi: "Më Shumë" },
  { id: "cilesimet", to: "/cilesimet", label: "Cilësimet", grupi: "Më Shumë" },
  { id: "te-dhena", to: "/te-dhena", label: "Të dhënat & Sinkronizimi", grupi: "Më Shumë" },
  { id: "importo-csv", to: "/importo-csv", label: "Importo nga CSV", grupi: "Më Shumë" },
  { id: "udhezuesi", to: "/udhezuesi", label: "Udhëzuesi", grupi: "Më Shumë" },
];

/** What showed before the tiles could be chosen (2.41.0), plus Makina. */
export const VEPRIMET_PARAZGJEDHUR = [
  "transaksionet", "llogarite", "borxhet", "kategorite", "planifikuara", "buxhetet", "qellimet",
  "te-perseritura", "udhetimet", "makina", "statistikat", "cilesimet", "te-dhena", "importo-csv", "udhezuesi",
];

const sipasId = new Map(KATALOGU_I_VEPRIMEVE.map((v) => [v.id, v]));

/** The chosen ids in order: the profile's (unknown and repeated ids dropped) or the starters. */
export function idetEZgjedhura(profile = {}) {
  const lista = Array.isArray(profile?.veprimetShpejta) ? profile.veprimetShpejta : VEPRIMET_PARAZGJEDHUR;
  return [...new Set(lista)].filter((id) => sipasId.has(id));
}

/** The chosen tiles under their headings, headings in menu order, empty headings left out. */
export function veprimetSipasGrupeve(profile = {}) {
  const ide = idetEZgjedhura(profile);
  return GRUPET_E_VEPRIMEVE.map((grupi) => ({
    grupi,
    veprimet: ide.map((id) => sipasId.get(id)).filter((v) => v.grupi === grupi),
  })).filter((g) => g.veprimet.length > 0);
}

/** The editor's rows: the chosen ones first in their order, then the rest in catalogue order. */
export function rreshtatERedaktorit(ide = []) {
  const zgjedhur = new Set(ide);
  return [
    ...ide.filter((id) => sipasId.has(id)).map((id) => ({ ...sipasId.get(id), zgjedhur: true })),
    ...KATALOGU_I_VEPRIMEVE.filter((v) => !zgjedhur.has(v.id)).map((v) => ({ ...v, zgjedhur: false })),
  ];
}

/** Moves `id` one place up (-1) or down (+1) among the chosen ids; unchanged at either end. */
export function zhvendos(ide = [], id, drejtimi) {
  const i = ide.indexOf(id);
  const j = i + drejtimi;
  if (i < 0 || j < 0 || j >= ide.length) return ide;
  const kopja = [...ide];
  [kopja[i], kopja[j]] = [kopja[j], kopja[i]];
  return kopja;
}
