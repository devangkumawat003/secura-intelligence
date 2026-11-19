import { describe, expect, it } from "vitest";
import {
  DEFAULT_FACT_JOIN_PARAMS,
  datedTwinMatches,
  datedTwinWindow,
  dockModelKey,
  dockSiteRelation,
  dockVendorKey,
  parseFactJoinParams,
  sameDock,
  sameDockSite,
  sameDockVendor,
  sameFactValue,
  undatedJoinDecision,
  withinMonths,
} from "./fact-join";

describe("rule 9.4 v3: dock maker key", () => {
  it.each([
    ["DJI", "dji"],
    ["DJI Enterprise", "dji"],
    ["SZ DJI Technology Co., Ltd.", "dji"],
    [" citymesh", "citymesh"],
    ["Flock Safety", "flock safety"],
    ["Unknown", "unknown"],
    ["", ""],
    [null, ""],
    ["Mapture.ai", "mapture ai"],
  ] as const)("%s → %s", (v, key) => expect(dockVendorKey(v)).toBe(key));

  it.each([
    ["same vendor", { vendor: "DJI" }, { vendor: "DJI" }, true],
    ["DJI and DJI Enterprise are one maker", { vendor: "DJI Enterprise" }, { vendor: "DJI" }, true],
    ["case and spaces ignored", { vendor: " citymesh" }, { vendor: "Citymesh" }, true],
    ["DJI is not Unknown", { vendor: "DJI" }, { vendor: "Unknown" }, false],
    ["Citymesh is not DJI", { vendor: "Citymesh" }, { vendor: "DJI" }, false],
    ["no value on the row", null, { vendor: "DJI" }, false],
  ] as const)("sameDockVendor: %s", (_c, row, value, same) => expect(sameDockVendor(row, value)).toBe(same));

  it.each([
    ["both empty", {}, {}, true],
    ["v4: an empty site joins a named site", { site: "Santarém" }, {}, true],
    ["v4: a named site joins an empty site", {}, { site: "Santarém" }, true],
    ["same, accents and case folded", { site: "Santarém" }, { site: "santarem" }, true],
    ["different", { site: "Santarém" }, { site: "Lisboa" }, false],
  ])("sameDockSite: %s", (_c, a, b, want) => expect(sameDockSite(a, b)).toBe(want));
});

describe("rule 9.4 v3: the same fact value", () => {
  it.each([
    ["stage: the query matches the stage", "stage", {}, { summary: "x" }, true],
    ["dock: same maker, model, site", "dock_deployment", { vendor: "DJI", model: "Dock 3", site: "Gent" }, { vendor: "DJI Enterprise", model: "DJI Dock3", site: "gent" }, true],
    ["dock: model only on one side joins", "dock_deployment", { vendor: "DJI" }, { vendor: "DJI", model: "Dock 2" }, true],
    ["dock: other model stays apart", "dock_deployment", { vendor: "DJI", model: "Dock 2" }, { vendor: "DJI", model: "Dock 3" }, false],
    ["dock: other site stays apart", "dock_deployment", { vendor: "DJI", site: "Gent" }, { vendor: "DJI", site: "Brugge" }, false],
    ["v4 dock: another count alone is the same dock", "dock_deployment", { vendor: "DJI", count: 2 }, { vendor: "DJI", count: 5 }, true],
    ["tender: same reference", "tender", { title: "Drones", reference: "604372-2026" }, { title: "Drone purchase", reference: "604372-2026" }, true],
    ["tender: other reference", "tender", { title: "Drones", reference: "1-2026" }, { title: "Drones", reference: "2-2026" }, false],
    ["tender: same title, no references", "tender", { title: "Drónok beszerzése" }, { title: "dronok beszerzese" }, true],
    ["tender: any tender never joins the newest tender", "tender", { title: "Thermal cameras" }, { title: "Drones" }, false],
    ["grant: same programme", "grant", { programme: "ISF" }, { programme: "isf" }, true],
    ["grant: other programme", "grant", { programme: "ISF" }, { programme: "BMVI" }, false],
    ["role: same role title", "person_role", { roleTitle: "Head of Drone Unit", proofType: "quoted" }, { roleTitle: "head of drone unit", proofType: "named_in_case_study" }, true],
    ["role: any role never joins any role", "person_role", { roleTitle: "Head of Drone Unit" }, { roleTitle: "Chief of Police" }, false],
  ] as const)("%s", (_c, type, existing, value, want) => expect(sameFactValue(type, existing, value)).toBe(want));
});

describe("rule 9.4 v3: an undated proof joins only an undated, same and near fact", () => {
  const pilot = { eventDate: null, value: {}, proofDays: ["2021-03-02"] };
  it.each([
    ["2026 undated pilot vs a 2021 pilot stays separate", "2026-05-01", pilot, { join: false, why: "far_apart" }],
    ["same pilot seen 4 months later joins", "2021-07-02", pilot, { join: true }],
    ["any one proof page within 12 months is enough", "2026-05-01", { ...pilot, proofDays: ["2021-03-02", "2025-12-01"] }, { join: true }],
    ["a dated fact never takes an undated proof", "2021-03-03", { ...pilot, eventDate: "2021-03-01" }, { join: false, why: "dated" }],
    ["no proof page day on the fact", "2021-03-03", { ...pilot, proofDays: [] }, { join: false, why: "no_day" }],
    ["no day for the new page", null, pilot, { join: false, why: "no_day" }],
  ] as const)("%s", (_c, day, cand, want) => expect(undatedJoinDecision("stage", {}, day, cand)).toEqual(want));

  it("different values never join, whatever the dates", () => {
    expect(undatedJoinDecision("tender", { title: "Drones" }, "2026-01-01", { eventDate: null, value: { title: "Cameras" }, proofDays: ["2026-01-01"] })).toEqual({ join: false, why: "different" });
  });

  it("the window is a parameter", () => {
    expect(undatedJoinDecision("stage", {}, "2021-09-10", pilot, { ...DEFAULT_FACT_JOIN_PARAMS, undatedJoinMonths: 3 })).toEqual({ join: false, why: "far_apart" });
  });

  it.each([
    ["2026-01-31", "2027-01-31", 12, true],
    ["2026-01-31", "2027-02-01", 12, false],
    ["2027-02-01", "2026-01-31", 12, false],
  ] as const)("withinMonths(%s, %s, %i) = %s", (a, b, m, want) => expect(withinMonths(a, b, m)).toBe(want));
});

describe("owner decision 25 + rule 9.4 v3: dated twins combine only within a month", () => {
  it.each([
    ["2026-06-18", "day", { from: "2026-06-01", to: "2026-06-30" }],
    ["2026-02-01", "month", { from: "2026-02-01", to: "2026-02-28" }],
    ["2024-02-01", "month", { from: "2024-02-01", to: "2024-02-29" }],
    ["2026-01-01", "year", null],
  ] as const)("window for %s (%s)", (date, precision, want) => expect(datedTwinWindow(date, precision)).toEqual(want));

  it.each([
    ["stage stated to the month joins", "stage", {}, { value: {}, datePrecision: "month" }, true],
    ["a year-only fact never takes a proof", "stage", {}, { value: {}, datePrecision: "year" }, false],
    ["DJI vs DJI Enterprise combine", "dock_deployment", { vendor: "DJI" }, { value: { vendor: "DJI Enterprise" }, datePrecision: "day" }, true],
    ["v4: empty site joins a set site", "dock_deployment", { vendor: "DJI" }, { value: { vendor: "DJI", site: "Gent" }, datePrecision: "day" }, true],
    ["v4: set site joins an empty site", "dock_deployment", { vendor: "DJI", site: "Gent" }, { value: { vendor: "DJI" }, datePrecision: "day" }, true],
    ["v4: another site stays apart", "dock_deployment", { vendor: "DJI", site: "Gent" }, { value: { vendor: "DJI", site: "Brugge" }, datePrecision: "day" }, false],
    ["empty site joins empty site", "dock_deployment", { vendor: "DJI" }, { value: { vendor: "DJI" }, datePrecision: "month" }, true],
    ["other model stays apart", "dock_deployment", { vendor: "DJI", model: "Dock 2" }, { value: { vendor: "DJI", model: "Dock 3" }, datePrecision: "day" }, false],
  ] as const)("%s", (_c, type, value, cand, want) => expect(datedTwinMatches(type, value, cand)).toBe(want));
});

// Rule 9.4 v4 (owner, 19 Nov 2026): the owner's review of the 49 planned dock splits. Every example: same → join,
// different → apart.
describe("rule 9.4 v4: dock model key (dock products only; an aircraft is no model)", () => {
  it.each([
    ["DJI Dock 3", "dji dock 3"],
    ["DOCK3", "dji dock 3"],
    ["Dock 3", "dji dock 3"],
    ["DJI DJI Dock 3", "dji dock 3"],
    ["DJI DOCK 3 / MATRICE 4TD", "dji dock 3"],
    ["DJI DJI Dock 4", "dji dock 4"],
    ["DOCK4", "dji dock 4"],
    ["DJI Dock 2", "dji dock 2"],
    ["DJI DJI Dock1 med en DJI M30T Dock Version", "dji dock 1"],
    ["Dock1", "dji dock 1"],
    ["DJI DJI Dock", ""],
    ["DJI DOCK", ""],
    ["DJI M4TD", ""],
    ["Matrice 4TD", ""],
    ["Matrice 4D", ""],
    ["DJI Matrice 3DT", ""],
    ["Matrice 3TD", ""],
    ["M30 Dock Version", ""],
    ["Matrice 5TD", ""],
    ["Skydio Dock for X10", "skydio dock"],
    ["", ""],
    [null, ""],
  ] as const)("%s → %s", (m, want) => expect(dockModelKey(m)).toBe(want));
});

describe("rule 9.4 v4: dock sites", () => {
  const agency = (n: string) => ({ agencyNames: [n] });
  it.each([
    ["Kooy Sluis ⊂ de Kooy Sluis in Den Helder", "Kooy Sluis", "de Kooy Sluis in Den Helder", {}, "same"],
    ["Islington ⊂ the borough of Islington", "Islington", "the borough of Islington", {}, "same"],
    ["Feuerwache 4 - Schwabing ~ Schwabing", "Feuerwache 4 - Schwabing", "Schwabing", {}, "same"],
    ["Feuerwache 5 - Ramersdorf ~ Feuerwache 5 in Ramersdorf", "Feuerwache 5 - Ramersdorf", "Feuerwache 5 in Ramersdorf", {}, "same"],
    ["Vresse ~ Vresse-sur-Semois", "Vresse", "Vresse-sur-Semois", {}, "same"],
    ["Imog-site in Moen ~ Moen", "Imog-site in Moen", "Moen", {}, "same"],
    ["NPČS ~ NP České Švýcarsko (initials)", "NPČS", "NP České Švýcarsko", {}, "same"],
    ["Blankenbergse brandweerkazerne twice", "Blankenbergse brandweerkazerne", "Blankenbergse brandweerkazerne", {}, "same"],
    ["selected police buildings is no site", "selected police buildings", "Islington", {}, "none"],
    ["the capital is no site", "the capital", "Sandvika", {}, "none"],
    ["diferentes puntos del municipio is no site", "diferentes puntos del municipio", "", {}, "none"],
    ["sull'intera regione is no site", "sull'intera regione", "Calabria", agency("Calabria Region"), "none"],
    ["brannstasjoner is no site", "brannstasjoner", "", {}, "none"],
    ["recinto portuario is no site", "recinto portuario", "Puerto de Barcelona", agency("Port Authority of Barcelona"), "none"],
    ["the agency's own name is no site (Calabria)", "Calabria", "Cosenza", agency("Calabria Region"), "none"],
    ["OSP Bodzanowice is no site", "OSP Bodzanowice", "", agency("Bodzanowice Volunteer Fire Brigade"), "none"],
    ["Dendermonde is no site for Police zone Dendermonde", "Dendermonde", "", agency("Police zone Dendermonde (5443)"), "none"],
    ["Leeds vs Selhurst DFR", "Leeds", "Selhurst DFR", {}, "different"],
    ["Moen vs Kuurne", "Moen", "Kuurne", {}, "different"],
    ["Schwabing vs Feuerwache 5 - Ramersdorf", "Schwabing", "Feuerwache 5 - Ramersdorf", {}, "different"],
    ["Feuerwache 4 vs Feuerwache 5", "Feuerwache 4", "Feuerwache 5", {}, "different"],
    ["Affligem vs Halle", "Affligem", "Halle", {}, "different"],
    ["DronePort in Sint-Truiden vs Brustem", "DronePort in Sint-Truiden", "Brustem", {}, "different"],
    ["the same roof in two languages cannot be matched by words", "Poliisiammattikorkeakoulun rakennuksen katolle", "Polisyrkeshögskolans byggnad", {}, "different"],
  ] as const)("%s", (_c, a, b, ctx, want) => expect(dockSiteRelation({ site: a }, { site: b }, ctx)).toBe(want));

  it("the generic words are a parameter", () => {
    const params = { ...DEFAULT_FACT_JOIN_PARAMS, genericSiteWords: [] };
    expect(dockSiteRelation({ site: "the capital" }, { site: "Sandvika" }, { params })).toBe("different");
  });
});

describe("rule 9.4 v4: the same dock (owner's review, 19 Nov 2026)", () => {
  const D = (vendor: string, model?: string, site?: string, count?: number) => ({ vendor, ...(model ? { model } : {}), ...(site ? { site } : {}), ...(count ? { count } : {}) });
  it.each([
    // same → join
    ["DJI Dock 3 = DOCK3 = DJI DJI Dock 3", D("DJI", "Dock 3"), D("DJI", "DJI DJI Dock 3"), [], true],
    ["Dock 3 with another count (×3 vs ×1) at a named site", D("DJI", "DOCK3", undefined, 3), D("DJI", "Dock 3", "Valley of Five Polish Ponds", 1), [], true],
    ["a bare DJI Dock joins a DJI Dock 3", D("DJI", "DOCK3", undefined, 3), D("DJI", "DJI DJI Dock"), [], true],
    ["an aircraft-only model (M4TD) joins a DJI Dock 3", D("DJI", "Dock 3"), D("DJI", "DJI M4TD"), [], true],
    ["DJI DOCK 3 / MATRICE 4TD = DJI Dock 3", D("DJI", "DJI Dock 3"), D("DJI", "DJI DOCK 3 / MATRICE 4TD"), [], true],
    ["DJI Dock 2 at de Kooy Sluis = Kooy Sluis in Den Helder", D("DJI", "DJI DJI Dock 2", "de Kooy Sluis in Den Helder"), D("DJI", "DJI DJI Dock 2", "Kooy Sluis in Den Helder"), [], true],
    ["Islington = the borough of Islington", D("DJI", "DJI DJI Dock 3", "the borough of Islington"), D("DJI", "DJI Dock 3", "Islington"), [], true],
    ["Unknown at Schwabing = Unknown ×2 at Feuerwache 4 - Schwabing", D("Unknown", undefined, "Schwabing"), D("Unknown", undefined, "Feuerwache 4 - Schwabing", 2), [], true],
    ["Unknown at Moen ×1 = ×5 = ×3 (a rollout)", D("Unknown", undefined, "Moen", 1), D("Unknown", undefined, "Moen", 5), [], true],
    ["Unknown at Moen = Imog-site in Moen", D("Unknown", undefined, "Moen", 1), D("Unknown", undefined, "Imog-site in Moen", 1), [], true],
    ["Unknown at Moen = Unknown with no site", D("Unknown", undefined, "Moen", 1), D("Unknown"), [], true],
    ["Vresse-sur-Semois = Vresse", D("Unknown", undefined, "Vresse-sur-Semois", 2), D("Unknown", undefined, "Vresse", 2), [], true],
    ["Frameries = no site", D("Unknown", undefined, "Frameries"), D("Unknown"), [], true],
    ["selected police buildings = Islington (generic site)", D("Unknown", undefined, "selected police buildings"), D("Unknown", undefined, "Islington"), [], true],
    ["Sandvika = the capital (generic site)", D("Unknown", undefined, "Sandvika"), D("Unknown", undefined, "the capital"), [], true],
    ["×3 = ×3 at brannstasjoner", D("Unknown", undefined, undefined, 3), D("Unknown", undefined, "brannstasjoner", 3), [], true],
    ["×6 = ×6 at diferentes puntos del municipio", D("Unknown", undefined, undefined, 6), D("Unknown", undefined, "diferentes puntos del municipio", 6), [], true],
    ["Dock 3 = Dock 3 at Puerto de Barcelona (agency's name)", D("DJI", "DJI Dock 3"), D("DJI", "DJI DJI Dock 3", "Puerto de Barcelona"), ["Port Authority of Barcelona"], true],
    ["Dock 3 = Dock 3 at recinto portuario", D("DJI", "DJI Dock 3"), D("DJI", "DJI DJI Dock 3", "recinto portuario"), ["Port Authority of Barcelona"], true],
    ["Dock 3 = Dock 3 at OSP Bodzanowice", D("DJI", "DJI DJI Dock 3"), D("DJI", "DJI DJI Dock 3", "OSP Bodzanowice"), ["Bodzanowice Volunteer Fire Brigade"], true],
    ["Matrice 3DT at sull'intera regione = DJI DOCK at Calabria", D("DJI", "DJI Matrice 3DT", "sull'intera regione"), D("DJI", "DJI DJI DOCK", "Calabria"), ["Calabria Region"], true],
    ["DJI Dock at NPČS = DJI Dock 2 at NP České Švýcarsko", D("DJI", "DJI DJI Dock", "NPČS"), D("DJI", "DJI DJI Dock 2", "NP České Švýcarsko"), ["Bohemian Switzerland National Park Administration"], true],
    ["DJI Dock at Malmö = DJI Dock", D("DJI", "DJI DJI Dock", "Malmö"), D("DJI", "DJI DJI Dock"), [], true],
    ["Unknown = Unknown at Dendermonde (agency's name)", D("Unknown"), D("Unknown", undefined, "Dendermonde"), ["Police zone Dendermonde (5443)"], true],
    ["DJI Dock 2 = DJI DJI Dock 2", D("DJI", "DJI Dock 2"), D("DJI", "DJI DJI Dock 2"), [], true],
    ["Unknown maker + dock model names its maker (Dock 3 → DJI)", D("Unknown", "Dock 3"), D("DJI", "DJI Dock 3"), [], true],
    ["Unknown maker, same model and site → the same dock without its maker", D("Unknown", undefined, "Gent"), D("DJI", undefined, "Gent"), [], true],
    ["no maker given (a page's answers name only the site) = Unknown at the same site", { site: "Leeds" }, D("Unknown", undefined, "Leeds"), [], true],
    ["no maker given = DJI Dock 3 at the same site", { site: "Leeds" }, D("DJI", "Dock 3", "Leeds"), [], true],
    // different → apart
    ["no maker given, another site", { site: "Selhurst DFR" }, D("Unknown", undefined, "Leeds"), [], false],
    ["Leeds vs Selhurst DFR", D("Unknown", undefined, "Leeds"), D("Unknown", undefined, "Selhurst DFR"), [], false],
    ["Moen vs Kuurne", D("Unknown", undefined, "Moen", 1), D("Unknown", undefined, "Kuurne", 3), [], false],
    ["Schwabing vs Ramersdorf", D("Unknown", undefined, "Schwabing"), D("Unknown", undefined, "Feuerwache 5 - Ramersdorf", 2), [], false],
    ["Citymesh ×4 at Affligem vs Unknown ×4 at Halle", D("Citymesh", undefined, "Affligem", 4), D("Unknown", undefined, "Halle", 4), [], false],
    ["Tatra Dock 3 vs Dock 4", D("DJI", "DOCK3", undefined, 3), D("DJI", "DJI DJI Dock 4"), [], false],
    ["Dock 3 at Den Helder vs Dock 2 at de Kooy Sluis", D("DJI", "DJI DJI Dock 2", "de Kooy Sluis in Den Helder"), D("DJI", "DJI DJI Dock 3", "Den Helder"), [], false],
    ["Dock 1 at the national centre vs Dock 3", D("DJI", "DJI Dock 3"), D("DJI", "DJI DJI Dock1 med en DJI M30T Dock Version", "det nasjonale beredskapssenteret", 2), [], false],
    ["Dock 4 at Centrala TOPR vs Dock 4 at schronisku", D("DJI", "DJI DJI DOCK4", "Centrala TOPR", 3), D("DJI", "DJI DOCK4", "schronisku 5 Stawów Polskich", 3), [], false],
    ["DronePort in Sint-Truiden vs Brustem", D("Unknown", undefined, "DronePort in Sint-Truiden"), D("Unknown", undefined, "Brustem"), [], false],
    ["Unknown vs DJI Dock 3: another model, so not the same dock described without its maker", D("Unknown"), D("DJI", "DJI Dock 3"), [], false],
    ["Unknown at Gent vs DJI with no site", D("Unknown", undefined, "Gent"), D("DJI"), [], false],
    ["Skydio vs DJI", D("Skydio"), D("DJI"), [], false],
  ] as const)("%s", (_c, a, b, names, want) => {
    expect(sameDock(a, b, { agencyNames: names })).toBe(want);
    expect(sameDock(b, a, { agencyNames: names })).toBe(want);
  });

  it("an undated dock proof joins a DATED dock fact of the same dock; a stage does not", () => {
    const dated = { eventDate: "2025-04-01", value: { vendor: "Unknown", site: "Leeds" }, proofDays: ["2025-04-10"] };
    expect(undatedJoinDecision("dock_deployment", { vendor: "Unknown", site: "Leeds" }, "2025-09-01", dated)).toEqual({ join: true });
    expect(undatedJoinDecision("dock_deployment", { vendor: "Unknown", site: "Selhurst DFR" }, "2025-09-01", dated)).toEqual({ join: false, why: "different" });
    expect(undatedJoinDecision("stage", {}, "2025-09-01", { ...dated, value: {} })).toEqual({ join: false, why: "dated" });
  });

  it("params: v1 rows (months only) get the default site words; v2 rows are folded", () => {
    expect(parseFactJoinParams({ undatedJoinMonths: 6 })).toEqual({ ...DEFAULT_FACT_JOIN_PARAMS, undatedJoinMonths: 6 });
    expect(parseFactJoinParams({ undatedJoinMonths: 12, siteStopWords: ["The"], genericSiteWords: ["Brannstasjoner"] })).toEqual({
      undatedJoinMonths: 12, siteStopWords: ["the"], genericSiteWords: ["brannstasjoner"],
    });
    expect(parseFactJoinParams(null)).toEqual(DEFAULT_FACT_JOIN_PARAMS);
  });
});

describe("rule 9.4 v4: a dock named by its place or dock model ignores the 12-month window", () => {
  const cand = (value: object) => ({ eventDate: null, value, proofDays: ["2024-09-18"] });
  it.each([
    ["same place, two years later", { vendor: "Unknown", site: "Kuurne", count: 2 }, cand({ vendor: "Unknown", site: "Kuurne", count: 3 }), { join: true }],
    ["same dock model, two years later", { vendor: "DJI", model: "DJI Dock 2" }, cand({ vendor: "DJI", model: "Dock 2" }), { join: true }],
    ["known only by its maker: the window holds", { vendor: "DJI" }, cand({ vendor: "DJI", model: "Dock 3" }), { join: false, why: "far_apart" }],
    ["a generic place is no place: the window holds", { vendor: "Unknown", site: "the capital" }, cand({ vendor: "Unknown", site: "Sandvika" }), { join: false, why: "far_apart" }],
    ["another place never joins", { vendor: "Unknown", site: "Moen" }, cand({ vendor: "Unknown", site: "Kuurne" }), { join: false, why: "different" }],
  ] as const)("%s", (_c, value, c, want) => expect(undatedJoinDecision("dock_deployment", value, "2026-11-03", c)).toEqual(want));
});
