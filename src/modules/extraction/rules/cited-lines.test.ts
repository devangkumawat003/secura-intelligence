import { describe, expect, it } from "vitest";
import {
  CITED_LINE_MAX_WORDS,
  CITED_SECTION_MAX,
  citedLinesPromptRules,
  oneFact,
  validateCitedLines,
  type CodeDisagreement,
} from "./cited-lines";

const KNOWN = new Set(["acct", "m1.s1", "k.deploy", "df1"]);
const run = (sections: unknown, codeDisagreements: CodeDisagreement[] = []) =>
  validateCitedLines({ sections, knownIds: KNOWN, codeDisagreements });

describe("validateCitedLines — ported from Dock Radar brief.test.ts", () => {
  it("drops a line citing an id that is not known, whole, and counts it", () => {
    const v = run({
      stands: [{ text: "Recorded as contacted.", cite: ["acct"] }],
      matters: [
        { text: "Made up.", cite: ["m9.s1"] },
        { text: "Half real.", cite: ["acct", "k.invented"] },
        { text: "Real.", cite: ["m1.s1"] },
      ],
    });
    expect(v.lines.matters.map((c) => c.text)).toEqual(["Real."]);
    expect(v.dropped).toHaveLength(2);
    expect(v.dropped[0]?.reason).toMatch(/m9\.s1/);
    expect(v.dropped[1]?.reason).toMatch(/k\.invented/);
    expect(v.empty).toBe(false);
  });

  it("drops a line with no citation at all", () => {
    const v = run({ matters: [{ text: "Trust me." }, "bare string", { text: "x", cite: [] }] });
    expect(v.lines.matters).toHaveLength(0);
    expect(v.dropped).toHaveLength(3);
    expect(v.empty).toBe(true);
  });

  it("treats bracketed ids as the same citation, not a wrong one", () => {
    const v = run({ stands: [{ text: "Contacted.", cite: ["[acct]"] }] });
    expect(v.lines.stands[0]?.cite).toEqual(["acct"]);
    expect(v.dropped).toHaveLength(0);
  });

  it("keeps disagreements with both sides and drops one-sided ones", () => {
    const v = run({
      disagreements: [
        { text: "Our records say contacted; the meeting notes say lost in 2023.", cite: ["acct", "m1.s1"] },
        { text: "One-sided.", cite: ["acct"] },
        { text: "Same id twice.", cite: ["acct", "acct"] },
      ],
    });
    expect(v.lines.disagreements).toHaveLength(1);
    expect(v.lines.disagreements[0]?.cite).toEqual(["acct", "m1.s1"]);
    expect(v.dropped.map((d) => d.reason)).toEqual([
      "a disagreement must cite both sides",
      "a disagreement must cite both sides",
    ]);
  });

  it("always shows code disagreements, and skips a model restatement without counting it", () => {
    const rule = { text: "Sources disagree on how many docks.", cite: ["k.deploy", "df1"] };
    const v = run({ stands: [{ text: "Contacted.", cite: ["acct"] }], disagreements: [] }, [rule]);
    expect(v.lines.disagreements).toEqual([{ ...rule, by: "code" }]);
    const w = run(
      { stands: [{ text: "Contacted.", cite: ["acct"] }], disagreements: [{ text: "8 vs 1", cite: ["df1", "k.deploy"] }] },
      [rule],
    );
    expect(w.lines.disagreements).toHaveLength(1);
    expect(w.dropped).toHaveLength(0);
  });

  it("is empty when only code disagreements remain", () => {
    const v = run("not an object", [{ text: "x", cite: ["k.deploy", "df1"] }]);
    expect(v.empty).toBe(true);
    expect(v.lines.disagreements).toHaveLength(1);
  });

  it("enforces section caps in code and keeps the first lines whole", () => {
    const many = (n: number) => Array.from({ length: n }, (_, k) => ({ text: `Fact ${k}.`, cite: ["acct"] }));
    const v = run({ stands: many(5), matters: many(9), next: many(5), questions: many(5) });
    for (const s of ["stands", "matters", "next", "questions"] as const) {
      expect(v.lines[s]).toHaveLength(CITED_SECTION_MAX[s]);
    }
    expect(CITED_SECTION_MAX).toEqual({ stands: 2, matters: 4, next: 2, questions: 3, disagreements: 3 });
    expect(v.lines.matters.map((c) => c.text)).toEqual(["Fact 0.", "Fact 1.", "Fact 2.", "Fact 3."]);
  });

  it("keeps whole sentences up to the word limit; the first sentence always stays", () => {
    const first = "The research says eight docks are deployed across the city for patrol and traffic work.";
    const second = "A second sentence that pushes this line well over the word budget for one single fact.";
    expect(oneFact(`${first} ${second}`)).toBe(first);
    expect(oneFact("Short. Also short.")).toBe("Short. Also short.");
    // Abbreviations and decimals are not sentence ends.
    expect(oneFact("RUNCO S.A. is a vertical lead, confidence 0.85.")).toBe(
      "RUNCO S.A. is a vertical lead, confidence 0.85.",
    );
    const v = run({ matters: [{ text: `${first} ${second}`, cite: ["acct"] }] });
    expect(v.lines.matters[0]?.text).toBe(first);
  });

  it("puts code disagreements first and lets the model fill what is left of the cap", () => {
    const rule = { text: "Sources disagree on how many docks.", cite: ["k.deploy", "df1"] };
    const model = Array.from({ length: 4 }, (_, k) => ({ text: `M${k}`, cite: ["acct", "m1.s1"] }));
    const v = run({ stands: [{ text: "x", cite: ["acct"] }], disagreements: model }, [rule]);
    expect(v.lines.disagreements).toHaveLength(CITED_SECTION_MAX.disagreements);
    expect(v.lines.disagreements[0]?.by).toBe("code");
  });
});

describe("validateCitedLines — fixes vs Dock Radar", () => {
  it("counts lines cut by a section cap as dropped", () => {
    const many = (n: number) => Array.from({ length: n }, (_, k) => ({ text: `Fact ${k}.`, cite: ["acct"] }));
    const v = run({ stands: many(5), matters: many(9) });
    const over = v.dropped.filter((d) => d.reason === "over the section limit");
    expect(over).toHaveLength(3 + 5);
    expect(over.filter((d) => d.section === "matters").map((d) => d.text)).toEqual([
      "Fact 4.",
      "Fact 5.",
      "Fact 6.",
      "Fact 7.",
      "Fact 8.",
    ]);
  });

  it("counts model disagreements pushed out by code disagreements as dropped", () => {
    const rules = [
      { text: "A", cite: ["k.deploy", "df1"] },
      { text: "B", cite: ["acct", "df1"] },
    ];
    const model = [
      { text: "M0", cite: ["acct", "m1.s1"] },
      { text: "M1", cite: ["m1.s1", "k.deploy"] },
    ];
    const v = run({ disagreements: model }, rules);
    expect(v.lines.disagreements.map((l) => l.text)).toEqual(["A", "B", "M0"]);
    expect(v.dropped).toEqual([
      { section: "disagreements", text: "M1", cite: ["m1.s1", "k.deploy"], reason: "over the section limit" },
    ]);
  });

  it("keeps every code disagreement even past the cap, deduped by cited ids", () => {
    const rules = [
      { text: "A", cite: ["k.deploy", "df1"] },
      { text: "A again", cite: ["df1", "k.deploy"] },
      { text: "B", cite: ["acct", "df1"] },
      { text: "C", cite: ["acct", "m1.s1"] },
      { text: "D", cite: ["m1.s1", "df1"] },
    ];
    const v = run({}, rules);
    expect(v.lines.disagreements.map((l) => l.text)).toEqual(["A", "B", "C", "D"]);
  });

  it("uses one word limit for the prompt and the trimming", () => {
    expect(citedLinesPromptRules().join("\n")).toContain(`at most ${CITED_LINE_MAX_WORDS} words`);
    expect(citedLinesPromptRules({ maxWords: 12 }).join("\n")).toContain("at most 12 words");
    const long = "One two three four five. Six seven eight nine ten.";
    expect(oneFact(long, 5)).toBe("One two three four five.");
    const v = validateCitedLines({
      sections: { matters: [{ text: long, cite: ["acct"] }] },
      knownIds: KNOWN,
      limits: { maxWords: 5 },
    });
    expect(v.lines.matters[0]?.text).toBe("One two three four five.");
  });

  it("honours custom section limits in the check and the prompt", () => {
    const v = validateCitedLines({
      sections: { next: [{ text: "a", cite: ["acct"] }, { text: "b", cite: ["acct"] }] },
      knownIds: KNOWN,
      limits: { sectionMax: { next: 1 } },
    });
    expect(v.lines.next).toHaveLength(1);
    expect(v.dropped[0]?.reason).toBe("over the section limit");
    expect(citedLinesPromptRules({ sectionMax: { next: 1 } }).join("\n")).toContain("next at most 1");
  });
});
