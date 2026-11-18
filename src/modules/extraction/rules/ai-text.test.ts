import { describe, expect, it } from "vitest";
import { cleanSentence, inputHash, splitSentences, validateField, validateText, withRefs, type CitedSentence, type TextFact } from "./ai-text";

const NOW = new Date("2026-11-10T12:00:00Z");
const inputs: TextFact[] = withRefs([
  { id: "c-recent", text: "Has 3 DJI Dock 3.", knownDate: "2026-06-22", kind: "fact" },
  { id: "c-old", text: "Started a pilot.", knownDate: "2024-03-01", kind: "fact" },
  { id: "c-undated", text: "Has a drone unit.", knownDate: null, kind: "fact" },
  { id: "gap-maker", text: "Dock maker not known.", knownDate: null, kind: "gap" },
  { id: "pb-1", text: "Playbook: Frameworks.", knownDate: null, kind: "playbook" },
]);
const s = (text: string, ...cites: string[]): CitedSentence => ({ text, cites });

describe("citation validator (field contract: every sentence cites an accepted fact or is dropped)", () => {
  it.each<[string, CitedSentence, Parameters<typeof validateField>[3], string | null, string | null]>([
    ["cited sentence kept", s("They run DJI docks.", "F1"), {}, "They run DJI docks.", null],
    ["uncited sentence dropped", s("They love drones."), {}, null, "uncited"],
    ["citation not in the input dropped", s("They run docks.", "F9"), {}, null, "unknown_citation"],
    ["one valid citation is enough", s("They run docks.", "F9", "F1"), {}, "They run docks.", null],
    ["why now: a fact under 12 months passes", s("Buying now.", "F1"), { recentMonths: 12 }, "Buying now.", null],
    ["why now: only old facts → dropped", s("Buying now.", "F2"), { recentMonths: 12 }, null, "not_recent"],
    ["why now: an undated fact is not recent", s("Buying now.", "F3"), { recentMonths: 12 }, null, "not_recent"],
    ["a gap does not count as a fact", s("Who makes the dock?", "G1"), {}, null, "wrong_kind"],
    ["open questions cite gaps", s("Who makes the dock?", "G1"), { citeKinds: ["gap"] }, "Who makes the dock?", null],
    ["a playbook alone is not enough", s("Use the framework angle.", "P1"), { citeKinds: ["fact", "playbook"] }, null, "wrong_kind"],
    ["a playbook with a fact passes", s("Use the framework angle.", "P1", "F1"), { citeKinds: ["fact", "playbook"] }, "Use the framework angle.", null],
    ["refs are removed from the words", s("They run docks [F1].", "F1"), {}, "They run docks.", null],
    ["lowercase and bracketed refs are read", s("They run docks.", "[f1]"), {}, "They run docks.", null],
  ])("%s", (_name, sentence, rules, kept, reason) => {
    const v = validateField("x", [sentence], inputs, rules, NOW);
    expect(v.text).toBe(kept);
    expect(v.dropped[0]?.reason ?? null).toBe(reason);
  });

  it("word limit drops the sentences past it, never cuts one", () => {
    const v = validateField("summary", [s("One two three four five.", "F1"), s("Six seven eight nine ten eleven.", "F1")], inputs, { maxWords: 8 }, NOW);
    expect(v.sentences).toEqual(["One two three four five."]);
    expect(v.dropped[0]?.reason).toBe("over_limit");
  });

  it("an item with two sentences is split; the limit drops the second only", () => {
    const v = validateField("t", [s("Docks are in use. A tender opened in June.", "F1")], inputs, { maxSentences: 1 }, NOW);
    expect(v.sentences).toEqual(["Docks are in use."]);
    expect(v.dropped[0]?.reason).toBe("over_limit");
  });

  it.each([
    ["No. 3 is the dock.", 1],
    ["It cost 1.200 euros. Then it grew.", 2],
    ['They said "Yes." Then left.', 2],
  ])("splitSentences(%s) → %i", (text, n) => {
    expect(splitSentences(text)).toHaveLength(n);
  });

  it("sentence limit keeps the first n", () => {
    const v = validateField("q", [s("A?", "G1"), s("B?", "G1"), s("C?", "G1"), s("D?", "G1")], inputs, { maxSentences: 3, citeKinds: ["gap"] }, NOW);
    expect(v.sentences).toHaveLength(3);
  });

  it("validateText collects cited ids across fields", () => {
    const v = validateText(
      "account_brief",
      { summary: [s("Runs DJI docks.", "F1")], why_now: [s("Bought this year.", "F1")], what_to_say: [s("Lead with the framework.", "F1", "P1")], open_questions: [s("Who makes it?", "G1")] },
      inputs,
      NOW,
    );
    expect(v.kept).toBe(4);
    expect(v.cited.sort()).toEqual(["c-recent", "gap-maker", "pb-1"].sort());
  });
});

describe("cleanSentence and inputHash", () => {
  it("strips refs and uuids", () => {
    expect(cleanSentence("Docks (F1, F2) at 3 sites F3 ab12cd34-0000-0000-0000-000000000000.")).toBe("Docks at 3 sites.");
  });
  it("hash is stable across key order and changes with content", () => {
    expect(inputHash({ a: 1, b: [1, 2] })).toBe(inputHash({ b: [1, 2], a: 1 }));
    expect(inputHash({ a: 1 })).not.toBe(inputHash({ a: 2 }));
  });
});
