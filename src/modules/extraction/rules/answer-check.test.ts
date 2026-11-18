import { describe, expect, it } from "vitest";
import { ANSWER_FILE_MAX_SETS, answerFileSchema, answerSetJsonSchema, answerSetSchema, type AnswerSet } from "./answer-schema";
import { answerSetUrls, checkAnswerSet } from "./answer-check";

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
