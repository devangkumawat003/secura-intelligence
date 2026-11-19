import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ANSWER_FILE_MAX_SETS, answerFileSchema, answerSetJsonSchema, answerSetSchema, type AnswerSet } from "./answer-schema";
import { answerSetUrls, checkAnswerSet, sentenceAround } from "./answer-check";

const PAGE = "https://rcmp.ca/en/alberta/news/2026/10/4357682";
const TEXT =
  "Alberta RCMP expands drone first responder program. Launched on June 18, 2026, the DFR program deploys drones to calls for service with responding personnel. " +
  "Two DJI Dock 3 units sit on the Red Deer detachment rooftop. “We will add more sites,” says Paul Bruce, the manager for the drone program at the RCMP's Air Services Branch.";
const pages = (url: string) => (url === PAGE ? TEXT : null);

const base: AnswerSet = answerSetSchema.parse({
  account: { name: "Alberta RCMP (K Division)", country: "CA", nameWords: "Alberta RCMP", sourceUrl: PAGE },
  people: [{ name: "Paul Bruce", sourceUrl: PAGE, title: "manager for the drone program" }],
  answers: [],
});
const withRows = (rows: AnswerSet["answers"]): AnswerSet => ({ ...base, answers: rows });

describe("answerFileSchema (one set, a list, or { sets })", () => {
  it("accepts the three shapes and normalises to a list", () => {
    expect(answerFileSchema.parse(base)).toHaveLength(1);
    expect(answerFileSchema.parse([base, base])).toHaveLength(2);
    expect(answerFileSchema.parse({ sets: [base] })).toHaveLength(1);
    expect(ANSWER_FILE_MAX_SETS).toBe(100);
  });
  it("exports a JSON Schema with the five questions", () => {
    const s = JSON.stringify(answerSetJsonSchema());
    expect(s).toContain('"dock"');
    expect(s).toContain('"nameWords"');
  });
});

describe("checkAnswerSet: what passes", () => {
  it("a grounded stage + date group, a dock group and a people group", () => {
    const r = checkAnswerSet(
      withRows([
        { question: "stage", field: "stage", value: "deployed", words: "Launched on June 18, 2026, the DFR program deploys drones to calls for service", sourceUrl: PAGE, group: "s1" },
        { question: "date", field: "date", value: "2026-06-18", words: "Launched on June 18, 2026", sourceUrl: PAGE, group: "s1" },
        { question: "dock", field: "vendor", value: "DJI", words: "Two DJI Dock 3 units sit on the Red Deer detachment rooftop", sourceUrl: PAGE, group: "d1" },
        { question: "dock", field: "model", value: "Dock 3", words: "Two DJI Dock 3 units sit on the Red Deer detachment rooftop", sourceUrl: PAGE, group: "d1" },
        { question: "dock", field: "site", value: "Red Deer", words: "Two DJI Dock 3 units sit on the Red Deer detachment rooftop", sourceUrl: PAGE, group: "d1" },
        { question: "people", field: "role", value: "the manager for the drone program at the RCMP's Air Services Branch", words: "says Paul Bruce, the manager for the drone program at the RCMP's Air Services Branch", sourceUrl: PAGE, group: "p1", person: "Paul Bruce" },
        { question: "people", field: "proofType", value: "quoted", words: "says Paul Bruce, the manager for the drone program at the RCMP's Air Services Branch", sourceUrl: PAGE, group: "p1", person: "Paul Bruce" },
      ]),
      pages,
    );
    expect(r.rejected).toEqual([]);
    // 7 rows + the dock count the dock-count rule adds from "Two DJI Dock 3 units".
    expect(r.ok).toHaveLength(8);
    expect(r.ok[7]).toMatchObject({ question: "dock", field: "count", value: 2, group: "d1" });
    expect(r.ok[0]).toMatchObject({ start: expect.any(Number), quote: expect.stringContaining("Launched on June 18, 2026") });
    expect(r.missingPages).toEqual([]);
  });
});

describe("checkAnswerSet: a dock whose vendor the page does not name", () => {
  it("Unknown passes on words that name a dock", () => {
    const r = checkAnswerSet(withRows([{ question: "dock", field: "vendor", value: "Unknown", words: "Two DJI Dock 3 units sit on the Red Deer detachment rooftop", sourceUrl: PAGE }]), pages);
    expect(r.rejected).toEqual([]);
    expect(r.ok.map((o) => o.field)).toEqual(["vendor", "count"]);
  });
});

describe("checkAnswerSet: what is refused (doctored files)", () => {
  const cases: [string, AnswerSet["answers"][number], string][] = [
    ["a date the words do not state", { question: "date", field: "date", value: "2026-07-01", words: "Launched on June 18, 2026", sourceUrl: PAGE, group: "s1" }, "date_not_stated"],
    ["Unknown vendor on words that name no dock", { question: "dock", field: "vendor", value: "Unknown", words: "deploys drones to calls for service with responding personnel", sourceUrl: PAGE }, "not_a_dock"],
    ["a city not in the words", { question: "dock", field: "site", value: "Calgary", words: "Two DJI Dock 3 units sit on the Red Deer detachment rooftop", sourceUrl: PAGE }, "value_not_in_words"],
    ["a count the words do not give", { question: "dock", field: "count", value: 4, words: "Two DJI Dock 3 units sit on the Red Deer detachment rooftop", sourceUrl: PAGE }, "value_not_in_words"],
    ["a count as text", { question: "dock", field: "count", value: "two", words: "Two DJI Dock 3 units", sourceUrl: PAGE }, "bad_choice"],
    ["paraphrased words", { question: "stage", field: "stage", value: "deployed", words: "The program was launched in June 2026 and deploys drones", sourceUrl: PAGE }, "words_not_on_page"],
    ["an unknown stage", { question: "stage", field: "stage", value: "live", words: "the DFR program deploys drones", sourceUrl: PAGE }, "bad_choice"],
    ["an unknown field", { question: "dock", field: "colour", value: "grey", words: "Two DJI Dock 3 units", sourceUrl: PAGE }, "unknown_field"],
    ["a page we do not have", { question: "stage", field: "stage", value: "pilot", words: "anything", sourceUrl: "https://example.org/other" }, "page_missing"],
    ["a person not listed", { question: "people", field: "role", value: "Inspector", words: "says Paul Bruce, the manager", sourceUrl: PAGE, person: "Jay Jestings" }, "person_unknown"],
    ["words that do not name the person", { question: "people", field: "role", value: "manager", words: "the DFR program deploys drones to calls for service", sourceUrl: PAGE, person: "Paul Bruce" }, "person_not_named"],
    ["a role not in the words", { question: "people", field: "role", value: "Superintendent", words: "says Paul Bruce, the manager for the drone program", sourceUrl: PAGE, person: "Paul Bruce" }, "value_not_in_words"],
    ["a proof type outside the list", { question: "people", field: "proofType", value: "linkedin", words: "says Paul Bruce, the manager", sourceUrl: PAGE, person: "Paul Bruce" }, "bad_choice"],
  ];
  it.each(cases)("%s → %s", (_, row, reason) => {
    const r = checkAnswerSet(withRows([row]), pages);
    // The refused row never passes (a dock count stated in the same words may still be added by the dock-count rule).
    expect(r.ok.some((o) => o.field === row.field && o.value === row.value)).toBe(false);
    expect(r.rejected[0]?.reason).toBe(reason);
  });

  it("owner decision 25: a vendor named in another sentence on the page is kept with that sentence as its words", () => {
    const r = checkAnswerSet(withRows([{ question: "dock", field: "vendor", value: "DJI", words: "the DFR program deploys drones to calls for service", sourceUrl: PAGE }]), pages);
    expect(r.rejected).toEqual([]);
    expect(r.ok[0]?.words).toContain("DJI Dock 3");
    expect(TEXT.slice(r.ok[0]?.start, r.ok[0]?.end)).toContain("DJI");
  });

  it("a vendor the page never names is still refused", () => {
    const r = checkAnswerSet(withRows([{ question: "dock", field: "vendor", value: "Skydio", words: "the DFR program deploys drones to calls for service", sourceUrl: PAGE }]), pages);
    expect(r.rejected[0]?.reason).toBe("value_not_in_words");
  });

  it("owner decision 25: deployed on future words is kept as Intent, not refused", () => {
    const r = checkAnswerSet(withRows([{ question: "stage", field: "stage", value: "deployed", words: "We will add more sites", sourceUrl: PAGE }]), pages);
    expect(r.rejected).toEqual([]);
    expect(r.ok.map((o) => o.value)).toEqual(["intent"]);
    expect(r.retagged[0]).toMatchObject({ from: "deployed", phrases: ["will"] });
  });

  it.each([
    ["German werden counts as the future (kept as Intent)", "Drohnen werden eingesetzt", "intent"],
    ["Norwegian skal is the future", "Politiet skal ta i bruk droner", "intent"],
    ["English will is the future", "The force will use drones", "intent"],
    ["plain past stays deployed", "the DFR program deploys drones", "deployed"],
  ])("%s", (_c, words, stage) => {
    const text = `${TEXT} ${words}.`;
    const r = checkAnswerSet(withRows([{ question: "stage", field: "stage", value: "deployed", words, sourceUrl: PAGE }]), (u) => (u === PAGE ? text : null));
    expect(r.ok.map((o) => o.value)).toEqual([stage]);
  });

  it("a date may be less exact than its words (month from a day), never more", () => {
    const stage = { question: "stage" as const, field: "stage", value: "deployed", words: "the DFR program deploys drones to calls for service", sourceUrl: PAGE, group: "s1" };
    const month = checkAnswerSet(withRows([stage, { question: "date", field: "date", value: "2026-06", words: "Launched on June 18, 2026", sourceUrl: PAGE, group: "s1" }]), pages);
    expect(month.rejected).toEqual([]);
    const day = checkAnswerSet(withRows([stage, { question: "date", field: "date", value: "2026-06-18", words: "Launched in June 2026", sourceUrl: PAGE, group: "s1" }]), pages);
    expect(day.rejected.map((r) => r.reason)).toEqual(["words_not_on_page"]);
  });

  it("a date alone in its group is refused as a date without a fact", () => {
    const r = checkAnswerSet(withRows([{ question: "date", field: "date", value: "2026-06-18", words: "Launched on June 18, 2026", sourceUrl: PAGE, group: "lonely" }]), pages);
    expect(r.ok).toEqual([]);
    expect(r.rejected[0]?.reason).toBe("date_without_fact");
  });

  it("lists the pages the set refers to, once each", () => {
    expect(answerSetUrls(withRows([{ question: "stage", field: "stage", value: "pilot", words: "x", sourceUrl: "https://a.example/1" }]))).toEqual([PAGE, "https://a.example/1"]);
  });
});

describe("checkAnswerSet: the dock-count rule (18 Nov 2026)", () => {
  const ORL = "https://example.org/orlando";
  const ORL_TEXT = "Nine rooftop docks hold drones in pre-positioned standby across the city. Eleven aircraft, nine docks, autonomous flight, sub-three-minute response target.";
  const orlPages = (url: string) => (url === ORL ? ORL_TEXT : null);

  it("an explicit dock count wins over a drone count read as the dock count", () => {
    const r = checkAnswerSet(withRows([{ question: "dock", field: "count", value: 11, words: "Eleven aircraft, nine docks, autonomous flight", sourceUrl: ORL, group: "d1" }]), orlPages);
    expect(r.rejected).toEqual([]);
    expect(r.ok[0]).toMatchObject({ value: 9, quote: "Eleven aircraft, nine docks, autonomous flight" });
    expect(r.dockCounts).toEqual([{ group: "d1", from: 11, to: 9, basis: "stated_dock_count", words: "Eleven aircraft, nine docks, autonomous flight" }]);
  });

  it("a dock-based programme with only a drone count: docks = drones", () => {
    const url = "https://example.org/jpso";
    const text = "The Louisiana agency began its DFR program in November 2025 and has expanded to 26 dock-based drones.";
    const r = checkAnswerSet(withRows([{ question: "dock", field: "vendor", value: "Unknown", words: text, sourceUrl: url, group: "d1" }]), (u) => (u === url ? text : null));
    expect(r.ok.find((o) => o.field === "count")).toMatchObject({ value: 26, quote: text });
  });
});

describe("checkAnswerSet: unreadable words (ROT47 paywall text)", () => {
  it("refuses a scrambled quote even when it is on the saved page", () => {
    const url = "https://pantagraph.com/news/a.html";
    const scrambled = "%96 56A2CE>6?E 2=C625J 92D AFC492D65 5C@?6 5@4<:?8 DE2E:@?D 7C@> $<J5:@";
    const r = checkAnswerSet(withRows([{ question: "dock", field: "vendor", value: "Unknown", words: scrambled, sourceUrl: url }]), (u) => (u === url ? `Intro.\n${scrambled}` : null));
    expect(r.ok).toEqual([]);
    expect(r.rejected[0]?.reason).toBe("words_unreadable");
  });
});

describe("checkAnswerSet: the maker of THIS dock (remediation plan Phase 3 item 2)", () => {
  const URL = "https://example.be/nieuws/zone-drone";
  const advert = "Shop the new DJI Mini 5 Pro today at our partner store.";
  const ban = "Elsewhere, the city of Gent banned DJI drones from its parks.";
  const DOCK = "The fire zone installed a docking station on the roof of the Moen fire station.";
  const filler = " The council also approved new fire engines, a training centre and extra staff for the coming year.".repeat(5);
  const page = (t: string) => (u: string) => (u === URL ? t : null);
  const set = (rows: AnswerSet["answers"]): AnswerSet =>
    answerSetSchema.parse({ account: { name: "Brandweerzone Fluvia", country: "BE", nameWords: "Brandweerzone Fluvia", sourceUrl: URL }, people: [], answers: rows });
  const vendorRow = (words: string, value = "DJI"): AnswerSet["answers"][number] => ({ question: "dock", field: "vendor", value, words, sourceUrl: URL, group: "d1" });

  const cases: [string, string, string, string | null, string][] = [
    // name, page text, row words, expected words (null = maker Unknown), expected value
    ["an advert sentence elsewhere on the page → Unknown", `${advert}\n\n${DOCK}${filler}\n\n${ban}`, DOCK, null, "Unknown"],
    ["a ban story about another city, far away → Unknown", `${DOCK}${filler}\n\n${ban}`, DOCK, null, "Unknown"],
    ["the maker in the next sentence of the same paragraph → kept", `${advert}\n\n${DOCK} The station houses a DJI aircraft.`, DOCK, "The station houses a DJI aircraft.", "DJI"],
    ["a Matrice 3TD sentence far away → DJI (names the dock product)", `${DOCK}${filler}\n\nThe drone is a Matrice 3TD that launches on every 112 call.`, DOCK, "The drone is a Matrice 3TD that launches on every 112 call.", "DJI"],
    ["a sentence naming this agency → kept", `${DOCK}${filler}\n\nBrandweerzone Fluvia chose DJI for the project.`, DOCK, "Brandweerzone Fluvia chose DJI for the project.", "DJI"],
  ];
  it.each(cases)("%s", (_, text, words, wantWords, wantValue) => {
    const r = checkAnswerSet(set([vendorRow(words)]), page(text));
    expect(r.rejected).toEqual([]);
    const row = r.ok.find((o) => o.field === "vendor");
    expect(row?.value).toBe(wantValue);
    expect(row?.words).toBe(wantWords ?? words);
    if (wantWords === null) expect(r.makerUnknown).toEqual([{ row: expect.objectContaining({ value: "DJI" }), from: "DJI" }]);
    else expect(r.makerUnknown).toEqual([]);
  });

  it("the maker in the dock's own sentence is kept as it is", () => {
    const words = "A DJI Dock 3 sits on the roof of the Moen fire station.";
    const r = checkAnswerSet(set([vendorRow(words)]), page(`${advert}\n\n${words}`));
    expect(r.ok[0]).toMatchObject({ value: "DJI", words });
  });

  it("words naming a Matrice 3TD prove DJI without the word DJI", () => {
    const words = "A Matrice 3TD flies from the docking station on the roof of the Moen fire station.";
    const r = checkAnswerSet(set([vendorRow(words)]), page(`${advert}\n\n${words}`));
    expect(r.ok[0]).toMatchObject({ value: "DJI", words });
  });

  it("a product sentence for another dock model does not prove this dock's maker", () => {
    const text = `${DOCK}${filler}\n\nThe neighbouring zone runs a DJI Dock 2.`;
    const r = checkAnswerSet(set([vendorRow(DOCK), { question: "dock", field: "model", value: "Matrice 4TD", words: "Matrice 4TD", sourceUrl: URL, group: "d1" }]), page(`${text} It flies a Matrice 4TD.`));
    // "Dock 2" is not the Matrice 4TD's dock (Dock 3); the Matrice 4TD sentence is.
    expect(r.ok.find((o) => o.field === "vendor")?.words).toBe("It flies a Matrice 4TD.");
  });

  it("no dock words and no sentence about this dock → refused, as before", () => {
    const words = "The fire zone bought new equipment.";
    const r = checkAnswerSet(set([vendorRow(words)]), page(`${words}${filler}\n\n${ban}`));
    expect(r.rejected[0]?.reason).toBe("value_not_in_words");
  });

  it("the window is a rule param: 0 characters keeps only the dock's own sentence", () => {
    const text = `${DOCK} The station houses a DJI aircraft.`;
    const r = checkAnswerSet(set([vendorRow(DOCK)]), page(text), { boilerplate: [], dockMakerWindowChars: 0 });
    // The next sentence starts one space after the dock's words: 1 character > 0.
    expect(r.ok[0]?.value).toBe("Unknown");
  });
});

describe("checkAnswerSet: form labels are never proof (remediation plan Phase 3 item 4)", () => {
  const URL = "https://ted.europa.eu/notice/123";
  const TENDER =
    "Address for submission: https://tenders.example.org/123\nA contract/lot is awarded: Yes\nThe Police Service of Northern Ireland seeks a supplier of drone docking stations, deadline 12 December 2026.";
  const page = (u: string) => (u === URL ? TENDER : null);
  const set = (rows: AnswerSet["answers"]): AnswerSet =>
    answerSetSchema.parse({ account: { name: "PSNI", country: "GB", nameWords: "Police Service of Northern Ireland", sourceUrl: URL }, people: [], answers: rows });
  const cases: [string, string, string, string | null][] = [
    ["Address for submission", "tender.portal", "Address for submission: https://tenders.example.org/123", "boilerplate_quote"],
    ["A contract/lot is awarded: Yes", "tender.title", "A contract/lot is awarded: Yes", "boilerplate_quote"],
    ["a normal tender sentence", "tender.title", "seeks a supplier of drone docking stations", null],
  ];
  it.each(cases)("%s", (_, field, words, reason) => {
    const value = field === "tender.title" && reason === null ? "supplier of drone docking stations" : field === "tender.title" ? "contract" : "https://tenders.example.org/123";
    const r = checkAnswerSet(set([{ question: "money", field, value, words, sourceUrl: URL, group: "m1" }]), page);
    if (reason) {
      expect(r.ok).toEqual([]);
      expect(r.rejected[0]?.reason).toBe(reason);
    } else expect(r.rejected).toEqual([]);
  });
});

describe("checkAnswerSet: remediation plan Phase 7 (19 Nov 2026), dates and stages fixed in code", () => {
  const stageRow = { question: "stage" as const, field: "stage", value: "deployed", words: "the DFR program deploys drones to calls for service", sourceUrl: PAGE };

  it("a date with no group is refused as a date without a fact (the indexOf bug kept it)", () => {
    const r = checkAnswerSet(withRows([stageRow, { question: "date", field: "date", value: "2026-06-18", words: "Launched on June 18, 2026", sourceUrl: PAGE }]), pages);
    expect(r.ok.map((o) => o.question)).toEqual(["stage"]);
    expect(r.rejected.map((x) => x.reason)).toEqual(["date_without_fact"]);
  });

  it("a date in its fact's group is kept", () => {
    const r = checkAnswerSet(withRows([{ ...stageRow, group: "s1" }, { question: "date", field: "date", value: "2026-06-18", words: "Launched on June 18, 2026", sourceUrl: PAGE, group: "s1" }]), pages);
    expect(r.rejected).toEqual([]);
    expect(r.ok.map((o) => o.question)).toEqual(["stage", "date"]);
  });

  const TR = "https://kadikoy.bel.tr/haber/1";
  const TR_TEXT = "Kadıköy Belediyesi 14 Nisan 2026'da DJI Dock 3 kurdu. Dron 14 Nisan'da ilk uçuşunu yaptı. Program 2026 yılında başladı.";
  const PL = "https://policja.pl/news/1";
  const PL_TEXT = "Policja uruchomiła 14 kwietnia 2026 r. stację dokującą DJI Dock 3.";
  const multi = (url: string) => (url === PAGE ? TEXT : url === TR ? TR_TEXT : url === PL ? PL_TEXT : null);
  const dated = (url: string, value: string, words: string) =>
    checkAnswerSet(withRows([{ ...stageRow, sourceUrl: PAGE, group: "g" }, { question: "date", field: "date", value, words, sourceUrl: url, group: "g" }]), multi);

  it.each([
    ["Turkish day", TR, "2026-04-14", "14 Nisan 2026'da DJI Dock 3 kurdu", true],
    ["Turkish, less exact than the words", TR, "2026-04", "14 Nisan 2026'da DJI Dock 3 kurdu", true],
    ["Turkish, a different day", TR, "2026-04-15", "14 Nisan 2026'da DJI Dock 3 kurdu", false],
    ["Turkish, no year in the words (the page's year is not used)", TR, "2026-04-14", "Dron 14 Nisan'da ilk uçuşunu yaptı", false],
    ["Turkish, a year only: no day from it", TR, "2026-04-14", "Program 2026 yılında başladı", false],
    ["Polish genitive", PL, "2026-04-14", "uruchomiła 14 kwietnia 2026 r. stację dokującą", true],
    ["English with no year", PAGE, "2026-06-18", "Launched on June 18", false],
  ])("%s", (_c, url, value, words, kept) => {
    const r = dated(url, value, words);
    expect(r.ok.some((o) => o.question === "date")).toBe(kept);
    if (!kept) expect(r.rejected.map((x) => x.reason)).toContain("date_not_stated");
  });

  it("a date whose words are only a date (a dateline or heading) is refused", () => {
    const text = `${TEXT}\nOctober 19, 2026\n`;
    const r = checkAnswerSet(withRows([{ ...stageRow, group: "g" }, { question: "date", field: "date", value: "2026-10-19", words: "October 19, 2026", sourceUrl: PAGE, group: "g" }]), (u) => (u === PAGE ? text : null));
    expect(r.ok.some((o) => o.question === "date")).toBe(false);
    expect(r.rejected[0]).toMatchObject({ reason: "date_not_stated", detail: expect.stringContaining("bare_date") });
  });

  it("a refused date says why (logged in ai_run.dropped by the reader)", () => {
    const r = dated(TR, "2026-04-14", "Dron 14 Nisan'da ilk uçuşunu yaptı");
    expect(r.rejected[0]).toMatchObject({ reason: "date_not_stated", detail: expect.stringContaining("no_year") });
  });

  const HAM = "https://polizei.hamburg/drohnen";
  const HAM_TEXT =
    "Die Polizei Hamburg setzt Drohnen ein. Ab 2027 sollen zwei DJI Docks auf Wachen eingesetzt werden. " +
    "Das Drohnendock ist Teil eines Pilotprojekts, das die Hamburger Polizei derzeit erprobt. " +
    "In der Testphase fliegen zwei DJI Dock 2 vom Dach der Wache.";
  const ham = (url: string) => (url === HAM ? HAM_TEXT : null);

  it("future words in the quote's sentence cap a dock-grouped stage at Intent, before the dock-count rule", () => {
    const words = "zwei DJI Docks auf Wachen eingesetzt";
    const r = checkAnswerSet(
      withRows([
        { question: "dock", field: "vendor", value: "DJI", words, sourceUrl: HAM, group: "d1" },
        { question: "stage", field: "stage", value: "deployed", words, sourceUrl: HAM, group: "d1" },
      ]),
      ham,
    );
    expect(r.ok.find((o) => o.question === "stage")?.value).toBe("intent");
    expect(r.retagged[0]).toMatchObject({ from: "deployed", to: "intent", why: "future", phrases: expect.arrayContaining(["sollen"]) });
    // An Intent group states no installed docks: the dock-count rule adds no count.
    expect(r.ok.some((o) => o.field === "count")).toBe(false);
  });

  it("trial words cap a dock-grouped stage at Pilot (never Deployed or Expanded)", () => {
    const words = "Das Drohnendock ist Teil eines Pilotprojekts, das die Hamburger Polizei derzeit erprobt.";
    for (const from of ["deployed", "expanded"]) {
      const r = checkAnswerSet(
        withRows([
          { question: "dock", field: "vendor", value: "Unknown", words, sourceUrl: HAM, group: "d1" },
          { question: "stage", field: "stage", value: from, words, sourceUrl: HAM, group: "d1" },
        ]),
        ham,
      );
      expect(r.ok.find((o) => o.question === "stage")?.value).toBe("pilot");
      expect(r.retagged[0]).toMatchObject({ from, to: "pilot", why: "trial" });
    }
  });

  it("an ungrouped stage and a second reader's missed row are capped the same way", () => {
    const words = "fliegen zwei DJI Dock 2 vom Dach der Wache";
    const alone = checkAnswerSet(withRows([{ question: "stage", field: "stage", value: "deployed", words, sourceUrl: HAM }]), ham);
    const missed = checkAnswerSet(withRows([{ question: "stage", field: "stage", value: "expanded", words, sourceUrl: HAM, group: "missed-stage" }]), ham);
    expect(alone.ok.map((o) => o.value)).toEqual(["pilot"]);
    expect(missed.ok.map((o) => o.value)).toEqual(["pilot"]);
  });

  it("owner, 19 Nov 2026: an Ended on trial words is a finished trial, kept as Pilot (retagged)", () => {
    const words = "Das Drohnendock ist Teil eines Pilotprojekts, das die Hamburger Polizei derzeit erprobt.";
    const r = checkAnswerSet(withRows([{ question: "stage", field: "stage", value: "ended", words, sourceUrl: HAM }]), ham);
    expect(r.ok.map((o) => o.value)).toEqual(["pilot"]);
    expect(r.retagged[0]).toMatchObject({ from: "ended", to: "pilot", why: "trial" });
  });

  it("a Pilot, Procurement or Ended stage is never moved by future words; a plain Deployed stays", () => {
    for (const v of ["pilot", "procurement", "ended"]) {
      const r = checkAnswerSet(withRows([{ question: "stage", field: "stage", value: v, words: "Ab 2027 sollen zwei DJI Docks auf Wachen eingesetzt werden.", sourceUrl: HAM }]), ham);
      expect(r.ok.map((o) => o.value)).toEqual([v]);
    }
    const plain = checkAnswerSet(withRows([{ question: "stage", field: "stage", value: "deployed", words: "Die Polizei Hamburg setzt Drohnen ein.", sourceUrl: HAM }]), ham);
    expect(plain.ok.map((o) => o.value)).toEqual(["deployed"]);
    expect(plain.retagged).toEqual([]);
  });
});

describe("checkAnswerSet: Polizei Hamburg in the gold set (the main overstatement case)", () => {
  const gold = (id: string) => fs.readFileSync(path.join(__dirname, "..", "evals", "gold", "pages", `${id}.txt`), "utf8");
  const HAM_PAGE = "https://example.org/hamburg";
  it.each([
    ["the dock pilot (erprobt)", "6b4a4779b4af", "Es ist Teil eines Pilotprojekts, das die Hamburger Polizei derzeit erprobt.", "pilot"],
    ["test flights", "6b4a4779b4af", "Von hier aus starten die Testflüge.", "pilot"],
    ["the planned network (werden … geparkt)", "2d99fb1023e3", "Diese werden stadtweit auf Dächern von Polizeiwachen geparkt", "intent"],
    ["the senate's plan (soll)", "2d99fb1023e3", "Auf jedem Polizeidach soll in Hamburg eine Drohne stehen", "intent"],
    ["a live demonstration (werden … eingesetzt)", "7f99d511da2f", "Live-Demonstrationen zeigten, wie Drohnen im Alltag eingesetzt werden", "intent"],
  ])("%s → %s", (_c, id, words, stage) => {
    const text = gold(id);
    const r = checkAnswerSet(withRows([{ question: "stage", field: "stage", value: "deployed", words, sourceUrl: HAM_PAGE }]), (u) => (u === HAM_PAGE ? text : null));
    expect(r.rejected).toEqual([]);
    expect(r.ok.map((o) => o.value)).toEqual([stage]);
  });
});

describe("sentenceAround", () => {
  const t = "Erster Satz. Am 18. Juni 2026 sollen z. B. Drohnen fliegen. Dritter Satz.";
  it("reaches the sentence ends, not a full stop after a digit or a single letter", () => {
    const s = t.indexOf("Drohnen");
    expect(sentenceAround(t, s, s + "Drohnen".length)).toBe("Am 18. Juni 2026 sollen z. B. Drohnen fliegen.");
  });
  it("a quote that ends its sentence reaches no further", () => {
    const q = "Erster Satz.";
    expect(sentenceAround(t, 0, q.length)).toBe("Erster Satz.");
  });
});
