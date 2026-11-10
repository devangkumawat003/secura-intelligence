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
    expect(r.ok).toHaveLength(7);
    expect(r.ok[0]).toMatchObject({ start: expect.any(Number), quote: expect.stringContaining("Launched on June 18, 2026") });
    expect(r.missingPages).toEqual([]);
  });
});

describe("checkAnswerSet: a dock whose vendor the page does not name", () => {
  it("Unknown passes on words that name a dock", () => {
    const r = checkAnswerSet(withRows([{ question: "dock", field: "vendor", value: "Unknown", words: "Two DJI Dock 3 units sit on the Red Deer detachment rooftop", sourceUrl: PAGE }]), pages);
    expect(r.rejected).toEqual([]);
    expect(r.ok).toHaveLength(1);
  });
});

describe("checkAnswerSet: what is refused (doctored files)", () => {
  const cases: [string, AnswerSet["answers"][number], string][] = [
    ["a date the words do not state", { question: "date", field: "date", value: "2026-07-01", words: "Launched on June 18, 2026", sourceUrl: PAGE, group: "s1" }, "date_not_stated"],
    ["Unknown vendor on words that name no dock", { question: "dock", field: "vendor", value: "Unknown", words: "deploys drones to calls for service with responding personnel", sourceUrl: PAGE }, "bad_choice"],
    ["a city not in the words", { question: "dock", field: "site", value: "Calgary", words: "Two DJI Dock 3 units sit on the Red Deer detachment rooftop", sourceUrl: PAGE }, "value_not_in_words"],
    ["a count the words do not give", { question: "dock", field: "count", value: 4, words: "Two DJI Dock 3 units sit on the Red Deer detachment rooftop", sourceUrl: PAGE }, "value_not_in_words"],
    ["a count as text", { question: "dock", field: "count", value: "two", words: "Two DJI Dock 3 units", sourceUrl: PAGE }, "bad_choice"],
    ["paraphrased words", { question: "stage", field: "stage", value: "deployed", words: "The program was launched in June 2026 and deploys drones", sourceUrl: PAGE }, "words_not_on_page"],
    ["deployed on future words", { question: "stage", field: "stage", value: "deployed", words: "We will add more sites", sourceUrl: PAGE }, "stage_overstated"],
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
    expect(r.ok).toEqual([]);
    expect(r.rejected[0]?.reason).toBe(reason);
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
