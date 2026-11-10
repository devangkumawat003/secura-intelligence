import { describe, expect, it } from "vitest";
import { keepCandidateChoice, matchOutputSchema, matchUserMessage, type MatchName } from "./match-output";
import { READER_MAX_PAGE_CHARS, readerUserMessage } from "./reader-output";

const KASTZE = { accountId: "00000000-0000-4000-8000-000000000001", name: "Police zone KASTZE (5412)", nativeName: "Politiezone KASTZE", agencyType: "police_local", matched: "Schoten", via: "town" as const, score: 0.7 };
const VOORKEMPEN = { accountId: "00000000-0000-4000-8000-000000000002", name: "Police zone Voorkempen (5355)", nativeName: "Lokale Politie Voorkempen", agencyType: "police_local", matched: "Lokale Politie Voorkempen", via: "alias" as const, score: 0.3 };
const names: MatchName[] = [
  { name: "Schotense politie", nameWords: "De Schotense politie test een drone", country: "BE", candidates: [KASTZE, VOORKEMPEN] },
  { name: "politie", nameWords: "de politie zet drones in", country: "BE", candidates: [KASTZE, VOORKEMPEN] },
  { name: "Gemeente Voeren", nameWords: "Gemeente Voeren koopt een drone", country: "BE", candidates: [] },
];
const out = (matches: { name: string; choice: string | null; kind: "match" | "new_agency" | "too_vague" | "not_an_agency"; reason: string }[]) => matchOutputSchema.parse({ matches });

describe("keepCandidateChoice (S-local-29)", () => {
  it.each([
    ["town match: Schotense politie → KASTZE", [{ name: "Schotense politie", choice: "A1", kind: "match" as const, reason: "Schoten is in zone KASTZE" }], { accountId: KASTZE.accountId, kind: "match" }],
    ["label in lower case is fine", [{ name: "schotense politie", choice: "a1", kind: "match" as const, reason: "Schoten is in zone KASTZE" }], { accountId: KASTZE.accountId, kind: "match" }],
    ["generic word: too vague, no account", [{ name: "politie", choice: null, kind: "too_vague" as const, reason: "could be any zone" }], { accountId: null, kind: "too_vague" }],
    ["unknown agency: new_agency", [{ name: "Gemeente Voeren", choice: null, kind: "new_agency" as const, reason: "a municipality we do not hold" }], { accountId: null, kind: "new_agency" }],
  ])("%s", (_t, matches, want) => {
    const r = keepCandidateChoice(names, out(matches));
    expect(r.dropped).toEqual([]);
    expect(r.kept[0]).toMatchObject(want);
  });

  it.each([
    ["a label it was not given", [{ name: "Schotense politie", choice: "A5", kind: "match" as const, reason: "x" }], "a match that is not one of the candidates given"],
    ["a match with no label", [{ name: "Schotense politie", choice: null, kind: "match" as const, reason: "x" }], "a match that is not one of the candidates given"],
    ["a match on a name with no candidates", [{ name: "Gemeente Voeren", choice: "A1", kind: "match" as const, reason: "x" }], "a match that is not one of the candidates given"],
    ["a label with another kind", [{ name: "politie", choice: "A1", kind: "too_vague" as const, reason: "x" }], "a candidate chosen with a kind that is not a match"],
    ["a name not asked about", [{ name: "Politie Brussel", choice: "A1", kind: "match" as const, reason: "x" }], "a name that was not asked about"],
    ["no reason", [{ name: "politie", choice: null, kind: "too_vague" as const, reason: "  " }], "no reason given"],
    ["an id instead of a label", [{ name: "Schotense politie", choice: "0000", kind: "match" as const, reason: "x" }], "a match that is not one of the candidates given"],
  ])("drops %s", (_t, matches, reason) => {
    const r = keepCandidateChoice(names, out(matches));
    expect(r.kept).toEqual([]);
    expect(r.dropped[0]?.reason).toBe(reason);
  });

  it("keeps one answer per name", () => {
    const r = keepCandidateChoice(names, out([
      { name: "Schotense politie", choice: "A1", kind: "match", reason: "town" },
      { name: "Schotense politie", choice: "A2", kind: "match", reason: "other" },
    ]));
    expect(r.kept).toHaveLength(1);
    expect(r.dropped[0]?.reason).toBe("a second answer for the same name");
  });
});

describe("matchUserMessage", () => {
  it("labels candidates and never shows ids", () => {
    const m = matchUserMessage({ url: "https://www.hln.be/x", title: "Drone" }, names);
    expect(m).toContain("A1. Police zone KASTZE (5412)");
    expect(m).toContain("matched town: Schoten");
    expect(m).toContain("(no candidates found)");
    expect(m).not.toContain(KASTZE.accountId);
  });
});

describe("readerUserMessage", () => {
  it("sends the page and no account list", () => {
    const m = readerUserMessage({ url: "https://a.be", title: "T", text: "De politie test een drone." });
    expect(m).toContain("PAGE URL: https://a.be");
    expect(m).toContain("De politie test een drone.");
    expect(m).not.toMatch(/AGENCIES WE ALREADY TRACK/);
  });
  it("cuts long pages with a note", () => {
    const m = readerUserMessage({ url: "u", title: null, text: "x".repeat(READER_MAX_PAGE_CHARS + 10) });
    expect(m).toContain(`[page cut after ${READER_MAX_PAGE_CHARS} characters]`);
  });
});
