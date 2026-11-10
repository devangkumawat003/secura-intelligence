import { describe, expect, it } from "vitest";
import { accountBrief, validateBrief, type BriefFact } from "./account-brief";
import { guessPathType, prefillBrief, renderBriefMarkdown, type PrefillFact, type PrefillInput } from "./prefill";

const fact = (id: string, sentence: string, over: Partial<PrefillFact> = {}): PrefillFact => ({ claimId: id, sentence, when: null, confidenceWord: "Proven", quote: null, sourceUrl: null, ...over });

const input: PrefillInput = {
  account: { name: "Politiet", parentName: null, typeWord: "National police", sizeWord: "national", tier: 1, score: 12, countryName: "Norway" },
  dock: fact("c-dock", "Politiet has 1 DJI Dock 3 dock", { when: "seen in an article from 9 Feb 2026", quote: "DJI Dock 3 som er den konkrete plattformen" }),
  stage: fact("c-stage", "Politiet is expanding", { confidenceWord: "Probably true" }),
  otherFacts: [fact("c-money", "Politiet tender: inntil 300 millioner kroner")],
  champion: { name: "Jørgen Lunde Rogne", title: "leder for Politiets droneprogram", statusWord: "Possible champion", buyingRoleWord: "Internal advocate", roleFacts: [fact("c-role", "Jørgen Lunde Rogne is leder for Politiets droneprogram")], statements: [fact("c-say", "said", { quote: "Vi dekker nå fire politidistrikt" })], appearances: ["UNC 2026"], communities: [] },
  wayIn: { pathIn: null, suggestions: ["Anna worked at Bremen Police (a Secura customer)"] },
};

describe("prefillBrief (9.10, Appendix A)", () => {
  it("fills the five answers from facts and cites every claim it used", () => {
    const p = prefillBrief(input);
    expect(p.answers.q1_account_why).toContain("Politiet, National police, national size, Norway. Tier 1 (12/15).");
    expect(p.answers.q1_account_why).toContain("Dock: Politiet has 1 DJI Dock 3 dock (seen in an article from 9 Feb 2026) — Proven: “DJI Dock 3 som er den konkrete plattformen”");
    expect(p.answers.q2_trigger).toContain("Stage: Politiet is expanding — Probably true");
    expect(p.answers.q3_champion).toContain("Jørgen Lunde Rogne, leder for Politiets droneprogram — Possible champion, Internal advocate.");
    expect(p.answers.q4_angle).toContain("“Vi dekker nå fire politidistrikt”");
    expect(p.answers.q5_path_in).toBe("Suggested: Anna worked at Bremen Police (a Secura customer)");
    expect(p.pathType).toBe("warm_intro");
    expect(new Set(p.citedClaimIds)).toEqual(new Set(["c-dock", "c-stage", "c-money", "c-role", "c-say"]));
  });
  it("says plainly when facts are missing", () => {
    const p = prefillBrief({ ...input, dock: null, stage: null, otherFacts: [], champion: { ...input.champion, statements: [] }, wayIn: { pathIn: null, suggestions: [] } });
    expect(p.answers.q1_account_why).toContain("No proven dock fact yet.");
    expect(p.answers.q2_trigger).toBe("No proven stage yet.");
    expect(p.answers.q4_angle).toContain("No public statement");
    expect(p.answers.q5_path_in).toBe("");
    expect(p.citedClaimIds).toEqual(["c-role"]);
  });
  it.each([
    ["DroneWorks, a Secura partner, is the integrator", "partner"],
    ["both spoke at DFR Summit 2026", "shared_event"],
    ["Anna worked at Bremen Police (a customer)", "warm_intro"],
    ["cold email", "cold"],
    [null, null],
  ])("guessPathType(%s) → %s", (text, expected) => {
    expect(guessPathType(text)).toBe(expected);
  });
  it("renders Appendix A", () => {
    const md = renderBriefMarkdown({ championName: "A", championTitle: "Chief", agencyName: "X", ownerName: "Bhimrao", nextAction: "Call", dueDate: "1 Nov 2026", statusWord: "Draft", answers: { q1_account_why: "why", q2_trigger: "", q3_champion: "c", q4_angle: "a", q5_path_in: "p" } });
    expect(md).toContain("# Champion brief: A, Chief, X");
    expect(md).toContain("2. What is the trigger");
    expect(md).toContain("(blank)");
  });
});

describe("accountBrief (cited bullets only)", () => {
  const facts: BriefFact[] = [
    { claimId: "1", claimType: "dock_deployment", sentence: "X has 2 DJI docks", when: null, confidence: "confirmed", confidenceWord: "Proven", personName: null },
    { claimId: "2", claimType: "stage", sentence: "X is testing (pilot)", when: "since May 2026", confidence: "likely", confidenceWord: "Probably true", personName: null },
    { claimId: "3", claimType: "person_role", sentence: "Y leads", when: null, confidence: "confirmed", confidenceWord: "Proven", personName: "Y" },
    { claimId: "4", claimType: "stage", sentence: "X stopped", when: null, confidence: "contradicted", confidenceWord: "Sources disagree", personName: null },
  ];
  it("builds dock, stage, people and a disagreement warning, each cited", () => {
    const b = accountBrief(facts);
    expect(b.bullets.map((x) => x.kind)).toEqual(["dock", "stage", "people", "warning"]);
    expect(b.bullets.every((x) => x.claimIds.length > 0)).toBe(true);
    expect(b.factsUsed).toBe(4);
  });
  it("validateBrief drops uncited bullets and unknown citations", () => {
    const out = validateBrief([{ text: "made up", claimIds: [], kind: "other" }, { text: "half", claimIds: ["1", "nope"], kind: "dock" }], facts);
    expect(out).toEqual([{ text: "half", claimIds: ["1"], kind: "dock" }]);
  });
});
