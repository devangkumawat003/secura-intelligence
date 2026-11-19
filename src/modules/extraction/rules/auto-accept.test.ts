import { describe, expect, it } from "vitest";
import { contactStatusEligibility, factEligibility, isGenericAgencyName, jobCheckFromPage, looksLikeDock, nameAutoLink, undoRatePause, type FactCandidate } from "./auto-accept";

const base: FactCandidate = { origin: "ai", accountId: "a1", question: "dock", verdict: null, conflicting: false, buildable: true, hasPage: true, personId: null, dockWords: "De politie gebruikt een DJI Dock 2 op het dak.", dockModel: "Dock 2" };

describe("factEligibility (decision 23: which AI suggestions are accepted automatically)", () => {
  it.each<[string, Partial<FactCandidate>, ReturnType<typeof factEligibility>]>([
    ["AI dock, unchecked by the second reader", {}, { ok: true }],
    ["AI stage, second reader agrees", { question: "stage", verdict: "ok" }, { ok: true }],
    ["found by the second reader (missed)", { verdict: "missed" }, { ok: true }],
    ["second reader says wrong", { verdict: "wrong" }, { ok: false, why: "second_reader_disagrees" }],
    ["second reader says not supported", { verdict: "not_supported" }, { ok: false, why: "second_reader_disagrees" }],
    ["a person's own suggestion", { origin: "manual" }, { ok: false, why: "not_ai" }],
    ["an import row", { origin: "import" }, { ok: false, why: "not_ai" }],
    ["parked under a name (no account)", { accountId: null }, { ok: false, why: "no_account" }],
    ["disagrees with an accepted fact", { conflicting: true }, { ok: false, why: "conflict" }],
    ["does not build into a fact", { buildable: false }, { ok: false, why: "not_buildable" }],
    ["page no longer there", { hasPage: false }, { ok: false, why: "no_page" }],
    ["people with no person (Who is this?)", { question: "people", personId: null }, { ok: false, why: "no_person" }],
    ["people with a person", { question: "people", personId: "p1" }, { ok: true }],
    ["a date alone", { question: "date" }, { ok: false, why: "date_only" }],
  ])("%s", (_name, patch, expected) => {
    expect(factEligibility({ ...base, ...patch })).toEqual(expected);
  });
});

describe("contactStatusEligibility", () => {
  const ok = { origin: "ai" as const, accountId: "a1", personId: "p1", verdict: null, status: "decision_maker" };
  it.each<[string, Partial<typeof ok> & { status?: unknown }, boolean]>([
    ["AI decision maker", {}, true],
    ["AI champion", { status: "champion" }, true],
    ["not relevant is never proposed by the reader", { status: "not_relevant" }, false],
    ["no person", { personId: null as unknown as string }, false],
    ["flagged", { verdict: "wrong" as unknown as null }, false],
    ["manual", { origin: "manual" as unknown as "ai" }, false],
  ])("%s", (_n, patch, expected) => {
    expect(contactStatusEligibility({ ...ok, ...patch }).ok).toBe(expected);
  });
});

describe("jobCheckFromPage (verified only from a dated page within 12 months)", () => {
  const now = new Date("2026-11-18T12:00:00Z");
  it.each<[string | null, boolean]>([
    ["2026-11-01", true],
    ["2025-11-19", true],
    ["2025-11-17", false],
    ["2027-03-01", false],
    [null, false],
    ["not a date", false],
  ])("%s → %s", (date, expected) => {
    expect(jobCheckFromPage(date, now)).toBe(expected);
  });
});

describe("nameAutoLink (exactly one ≥ 0.6 in the same country, not blocked, never decided by a person)", () => {
  const c = (accountId: string, score: number, country: string | null = "BE") => ({ accountId, score, country });
  it.each<[string, Parameters<typeof nameAutoLink>[0], ReturnType<typeof nameAutoLink>]>([
    ["one strong match, same country", { mentionCountry: "be", blocked: false, decidedByPerson: false, candidates: [c("a", 0.82), c("b", 0.45)] }, { link: true, accountId: "a" }],
    ["same account through two aliases", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [c("a", 0.7), c("a", 0.9)] }, { link: true, accountId: "a" }],
    ["exactly 0.6 counts", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [c("a", 0.6)] }, { link: true, accountId: "a" }],
    ["two strong matches", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [c("a", 0.8), c("b", 0.7)] }, { link: false, why: "several_matches" }],
    ["only weak matches (review band)", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [c("a", 0.59)] }, { link: false, why: "no_match" }],
    ["no candidate: a new agency stays for a person", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [] }, { link: false, why: "no_match" }],
    ["strong match in another country", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [c("a", 0.9, "NL")] }, { link: false, why: "other_country" }],
    ["strong match with no country", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [c("a", 0.9, null)] }, { link: false, why: "other_country" }],
    ["name with no country never links", { mentionCountry: null, blocked: false, decidedByPerson: false, candidates: [c("a", 1)] }, { link: false, why: "no_country" }],
    ["blocked name", { mentionCountry: "BE", blocked: true, decidedByPerson: false, candidates: [c("a", 1)] }, { link: false, why: "blocked" }],
    ["a person dismissed or undid it before", { mentionCountry: "BE", blocked: false, decidedByPerson: true, candidates: [c("a", 1)] }, { link: false, why: "decided_by_person" }],
  ])("%s", (_n, input, expected) => {
    expect(nameAutoLink(input)).toEqual(expected);
  });
});

describe("undoRatePause (undo > 30% of reviewed batches over 14 days)", () => {
  const now = new Date("2026-11-18T00:00:00Z");
  const params = { pauseAboveUndoRate: 0.3, pauseAfterDays: 14, pauseMinDecisions: 10 };
  const day = (d: number) => new Date(now.getTime() - d * 86_400_000).toISOString();
  const batches = (undone: number, kept: number, ageDays = 1) => [
    ...Array.from({ length: undone }, () => ({ reviewedAt: day(ageDays), state: "undone" as const })),
    ...Array.from({ length: kept }, () => ({ reviewedAt: day(ageDays), state: "kept" as const })),
  ];
  it.each<[string, ReturnType<typeof batches>, boolean, boolean]>([
    ["4 of 10 undone → pause", batches(4, 6), false, true],
    ["3 of 10 undone (exactly 30%) → no pause", batches(3, 7), false, false],
    ["too few reviewed", batches(5, 4), false, false],
    ["old reviews do not count", batches(8, 2, 20), false, false],
    ["already off", batches(10, 0), true, false],
  ])("%s", (_n, rows, off, expected) => {
    expect(undoRatePause(rows, params, now, off).pause).toBe(expected);
  });
});

describe("looksLikeDock (dry run 18 Nov 2026: drones proposed as DJI docks)", () => {
  it.each<[string, string, string | null, boolean]>([
    ["Dock 2 named, model Dock 2", "The police installed a DJI Dock 2 on the roof.", "Dock 2", true],
    ["drone-in-a-box, no model", "A drone-in-a-box system will fly from the station.", null, true],
    ["dock-only aircraft M4TD as the model, docking station in the words", "Twee Matrice 4TD drones met docking station.", "M4TD", true],
    ["an aircraft alone is not a dock (owner, 19 Nov 2026)", "De zone kocht twee Matrice 4TD drones.", "M4TD", false],
    ["Matrice 3TD alone, no model", "The force now flies a Matrice 3TD.", null, false],
    ["Air 3S with no dock words", "The unit bought a DJI Air 3S for training.", "Air3S", false],
    ["Mavic 3T with no dock words", "Les pompiers utilisent le DJI Mavic entreprise 3T.", "DJI Mavic entreprise 3T", false],
    ["Matrice 300 with no dock words", "A DJI Matrice 300 RTK was used in the search.", "DJI Matrice 300", false],
    ["dock named but the model is a drone", "Next to the DJI Dock 2 they also fly a Mavic 3T.", "Mavic 3T", false],
  ])("%s", (_, words, model, want) => {
    expect(looksLikeDock(words, model)).toBe(want);
  });

  it("a dock fact whose words name no dock waits for a person", () => {
    expect(factEligibility({ ...base, dockWords: "A DJI Matrice 300 RTK was used.", dockModel: "DJI Matrice 300" })).toEqual({ ok: false, why: "not_a_dock" });
  });
  it("a stage fact is not held by the dock check", () => {
    expect(factEligibility({ ...base, question: "stage", dockWords: "", dockModel: null })).toEqual({ ok: true });
  });
});

describe("isGenericAgencyName (dry run 18 Nov 2026: 'brandweer' linked to one account)", () => {
  it.each<[string, boolean]>([
    ["brandweer", true],
    ["Belgische politie", true],
    ["the fire service", true],
    ["Police nationale", true],
    ["Brandweer Fluvia", false],
    ["Hulpverleningszone Kempen", false],
    ["Politiezone Antwerpen", false],
    ["Thames Valley Police", false],
  ])("%s → %s", (name, want) => {
    expect(isGenericAgencyName(name)).toBe(want);
  });

  it("a generic name never links, even with one strong same-country match", () => {
    expect(nameAutoLink({ rawText: "brandweer", mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [{ accountId: "a1", score: 0.9, country: "BE" }] })).toEqual({ link: false, why: "generic_name" });
  });
});
