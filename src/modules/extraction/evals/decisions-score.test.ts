import { describe, expect, it } from "vitest";
import {
  accountClusters,
  accountState,
  agreedRuleDecisions,
  agreementTable,
  currentRuleDecisions,
  groupingInputs,
  groupingScore,
  originMap,
  ownerAgreement,
  partCRuleDecisions,
  passesGate,
  readerTable,
  stratifiedSample,
  toReviewAnswer,
  type AccountContext,
  type DecisionCase,
  type DecisionOutcome,
  type RuleDecision,
} from "./decisions-score";

let n = 0;
const uid = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
const ACC = "10000000-0000-4000-8000-000000000001";
type Tier = "primary" | "strong" | "weak";
const DOCK_WORDS = "The police zone now runs 3 DJI Dock 3 units at the Noord station.";

function kase(over: Partial<DecisionCase> & Pick<DecisionCase, "question" | "field" | "value">, page = "p1", tier: Tier = "strong"): DecisionCase {
  return {
    id: uid(),
    accountId: ACC,
    country: "BE",
    page: { id: page, url: `https://example.org/${page}`, title: "Page", tier, publishDate: "2026-11-01", fetchedAt: "2026-11-02T08:00:00Z", language: "nl", originItemId: null },
    words: DOCK_WORDS,
    groupKey: null,
    personId: null,
    mentionId: null,
    origin: "ai",
    verdict: "ok",
    createdAt: "2026-11-02T09:00:00Z",
    outcome: "accepted",
    reason: null,
    reasonNote: null,
    claimId: "claim-1",
    decidedAt: "2026-11-05T09:00:00Z",
    laterStatus: null,
    ...over,
  };
}
function dock(page: string, tier: Tier, over: Partial<DecisionCase> = {}): DecisionCase[] {
  const groupKey = `g-${page}`;
  return [
    kase({ question: "dock", field: "vendor", value: "DJI", groupKey, ...over }, page, tier),
    kase({ question: "dock", field: "model", value: "Dock 3", groupKey, ...over }, page, tier),
    kase({ question: "dock", field: "count", value: 3, groupKey, ...over }, page, tier),
  ];
}
const ctx = (over: Partial<AccountContext> = {}): AccountContext => ({
  accountId: ACC,
  name: "Zone Noord",
  country: "BE",
  firstDecisionAt: "2026-11-05T09:00:00Z",
  lastDecisionAt: "2026-11-05T10:00:00Z",
  dockStage: null,
  anchorClaimId: null,
  known: [],
  facts: [],
  ...over,
});
const DOCKS_ON = { personOnlyQuestions: [], namesPersonOnly: true } as const;
function decide(cases: DecisionCase[], c = ctx()) {
  const state = accountState(cases, c);
  const clusters = accountClusters(state, c, originMap(cases));
  // These cases are dock facts: score them with docks allowed (the owner keeps docks manual for now, AUTO_ACCEPT_POLICY).
  return { state, clusters, current: currentRuleDecisions(state, c.accountId, DOCKS_ON), partC: partCRuleDecisions(clusters, state, c, DOCKS_ON), agreed: agreedRuleDecisions(state) };
}
const accepts = (m: Map<string, RuleDecision>, cases: DecisionCase[]) => cases.map((c) => m.get(c.id)?.accept ?? false);

describe("toReviewAnswer", () => {
  it("seen date is the publish date, else the day saved", () => {
    const c = kase({ question: "dock", field: "vendor", value: "DJI" });
    expect(toReviewAnswer(c).page).toMatchObject({ seenDate: "2026-11-01", seenFromPublishDate: true });
    const noDate = { ...c, page: c.page ? { ...c.page, publishDate: null } : null };
    expect(toReviewAnswer(noDate).page).toMatchObject({ seenDate: "2026-11-02", seenFromPublishDate: false });
  });
});

describe("auto-accept rules over a case's account, as before the review", () => {
  it.each<[string, () => DecisionCase[], boolean, boolean, string]>([
    ["one strong page, second reader ok: current yes, Part C yes (Likely)", () => dock("p1", "strong"), true, true, "ok"],
    ["one weak page: current yes, Part C no (a single weak source)", () => dock("p1", "weak"), true, false, "one_weak_source"],
    // Checked-only (remediation plan Phase 7, 19 Nov 2026): the job no longer takes a group the second reader did not check.
    ["second reader did not check: current no, Part C no", () => dock("p1", "strong", { verdict: null }), false, false, "unchecked"],
    ["second reader says wrong: both no", () => dock("p1", "primary", { verdict: "wrong" }), false, false, "second_reader_disagrees"],
    ["a drone, not a dock: both no", () => dock("p1", "primary", { words: "The zone flies a DJI Mavic 3 from the station." }).map((c) => (c.field === "model" ? { ...c, value: "Mavic 3" } : c)).filter((c) => c.field !== "count"), false, false, "not_a_dock"],
  ])("%s", (_name, make, cur, partC, partCWhy) => {
    const cases = make();
    const d = decide(cases);
    expect(accepts(d.current, cases).every((x) => x === cur)).toBe(true);
    expect(accepts(d.partC, cases).every((x) => x === partC)).toBe(true);
    expect(d.partC.get(cases[0]?.id ?? "")?.why).toBe(partCWhy);
  });

  it("a date alone is never accepted", () => {
    const cases = [kase({ question: "date", field: "date", value: "2026-05", words: "In May 2026 the zone started." })];
    const d = decide(cases);
    expect(d.current.get(cases[0]?.id ?? "")).toEqual({ accept: false, why: "date_only" });
    expect(d.partC.get(cases[0]?.id ?? "")?.accept).toBe(false);
  });

  it("Part C: already known → not accepted (a proof, under its own switch)", () => {
    const cases = dock("p1", "primary");
    const known = [{ claimId: "c0", claimType: "dock_deployment", stage: null, dock: { vendor: "DJI", model: "Dock 3", count: 3, site: null }, value: {}, eventDateIso: null, datePrecision: null }];
    const d = decide(cases, ctx({ known }));
    expect(d.partC.get(cases[0]?.id ?? "")).toEqual({ accept: false, why: "already_known" });
  });

  // Decision 28 (rule 9.1 v6): one Strong origin is enough, so a copy of the same origin also gives Verified.
  it("two strong pages of one origin are one fact (Verified since decision 28); different origins → Verified", () => {
    const a = dock("p1", "strong");
    const b = dock("p2", "strong").map((c) => ({ ...c, page: c.page ? { ...c.page, originItemId: "p1" } : null }));
    const d = decide([...a, ...b]);
    expect(d.clusters).toHaveLength(1);
    expect(d.clusters[0]?.wouldBe).toBe("verified");
    const e = decide([...dock("p3", "strong"), ...dock("p4", "strong")]);
    expect(e.clusters[0]?.wouldBe).toBe("verified");
  });

  it("the screen's Accept all that agree takes an unchecked group, not a missed one", () => {
    const unchecked = dock("p1", "strong", { verdict: null });
    const missed = dock("p2", "strong", { verdict: "missed" });
    expect(accepts(decide(unchecked).agreed, unchecked).every(Boolean)).toBe(true);
    expect(accepts(decide(missed).agreed, missed).some(Boolean)).toBe(false);
    // Two pages with different counts for the same dock disagree: neither is "agreed", neither is auto-accepted.
    const other = dock("p3", "strong", { words: "Zone Noord has 2 DJI Dock 3 units." }).map((c) => (c.field === "count" ? { ...c, value: 2 } : c));
    const both = decide([...unchecked, ...other]);
    expect(accepts(both.agreed, unchecked).some(Boolean)).toBe(false);
    expect(both.current.get(other[0]?.id ?? "")).toEqual({ accept: false, why: "conflict" });
  });
});

describe("agreementTable", () => {
  const mk = (outcome: DecisionOutcome, question: DecisionCase["question"] = "dock") => kase({ question, field: "x", value: 1, outcome });
  const cases = [mk("accepted"), mk("accepted"), mk("edited"), mk("left"), mk("left"), mk("rejected"), mk("accepted", "stage")];
  const yes = new Set([cases[0], cases[2], cases[3], cases[6]].map((c) => c?.id));
  const decisions = new Map(cases.map((c) => [c.id, { accept: yes.has(c.id), why: yes.has(c.id) ? "ok" : "no" }]));
  const rows = agreementTable(cases, decisions, (c) => c.question);
  it.each([
    ["dock", { cases: 6, positives: 3, wouldAccept: 3, bothAccept: 2, falseAcceptLeft: 1, falseAcceptRejected: 0, missedAccept: 1, bothNot: 2, agreement: 0.667, falseAcceptRate: 0.333, missedAcceptRate: 0.333 }],
    ["stage", { cases: 1, positives: 1, wouldAccept: 1, bothAccept: 1, agreement: 1, falseAcceptRate: 0 }],
    ["ALL", { cases: 7, wouldAccept: 4, falseAcceptLeft: 1, missedAccept: 1 }],
  ])("%s", (key, want) => expect(rows.find((r) => r.key === key)).toMatchObject(want));
  it("ALL comes last", () => expect(rows.at(-1)?.key).toBe("ALL"));
  it.each([
    [{ cases: 50, wouldAccept: 20, falseAcceptRate: 0.05 }, true],
    [{ cases: 49, wouldAccept: 20, falseAcceptRate: 0 }, false],
    [{ cases: 80, wouldAccept: 20, falseAcceptRate: 0.06 }, false],
    [{ cases: 80, wouldAccept: 0, falseAcceptRate: 0 }, false],
  ])("gate %o → %s", (r, want) => expect(passesGate({ ...(rows[0] as NonNullable<(typeof rows)[0]>), ...r })).toBe(want));
});

describe("grouping", () => {
  it("same fact in one cluster → recall 1; two facts in one cluster → over-merging", () => {
    const s = groupingScore([
      [
        { pageGroupKey: "a", clusterKey: "k1", claimIds: ["c1"] },
        { pageGroupKey: "b", clusterKey: "k1", claimIds: ["c1"] },
        { pageGroupKey: "c", clusterKey: "k2", claimIds: ["c1"] },
        { pageGroupKey: "d", clusterKey: "k2", claimIds: ["c2"] },
        { pageGroupKey: "e", clusterKey: "k3", claimIds: ["c3", "c4"] },
      ],
    ]);
    expect(s).toMatchObject({
      labelledGroups: 4,
      mixedGroups: 1,
      sameFactPairs: 3,
      sameFactPairsTogether: 1,
      sameClusterPairs: 2,
      sameClusterPairsDifferentFact: 1,
      multiGroupFacts: 1,
      factsInOneCluster: 0,
      multiGroupClusters: 2,
      overMergedClusters: 1,
      recall: 0.333,
      overMerge: 0.5,
    });
  });
  it("pairs never cross accounts", () => {
    const s = groupingScore([[{ pageGroupKey: "a", clusterKey: "k", claimIds: ["c1"] }], [{ pageGroupKey: "b", clusterKey: "k", claimIds: ["c1"] }]]);
    expect(s.sameFactPairs).toBe(0);
  });
  it("groupingInputs: only page groups whose every row was accepted into a fact", () => {
    const a = dock("p1", "strong", { claimId: "c1" });
    const b = dock("p2", "strong", { claimId: "c1" });
    const left = dock("p3", "strong", { outcome: "left", claimId: null, words: "Zone Zuid has 2 DJI Dock 3 units at Zuid." }).map((c) => (c.field === "count" ? { ...c, value: 2 } : c));
    const all = [...a, ...b, ...left];
    const d = decide(all);
    const inputs = groupingInputs(d.clusters, new Map(all.map((c) => [c.id, c])));
    expect(inputs).toHaveLength(2);
    expect(groupingScore([inputs]).recall).toBe(1);
  });
});

describe("readerTable", () => {
  const cases = (["accepted", "accepted", "edited", "rejected", "left"] as const).map((o) => kase({ question: "stage", field: "stage", value: "pilot", outcome: o }));
  cases.push(kase({ question: "stage", field: "stage", value: "pilot", outcome: "left", origin: "import" }));
  it("accepted share of decided, left share of all; AI rows only", () => {
    expect(readerTable(cases, (c) => c.question).find((r) => r.key === "stage")).toMatchObject({ accepted: 2, edited: 1, rejected: 1, left: 1, acceptedShare: 0.75, leftShare: 0.2 });
  });
});

describe("owner sample", () => {
  const pool = [
    ...Array.from({ length: 30 }, (_, i) => kase({ question: i % 2 ? "stage" : "dock", field: "x", value: i, outcome: "accepted" })),
    ...Array.from({ length: 4 }, (_, i) => kase({ question: "people", field: "x", value: i, outcome: "rejected" })),
    ...Array.from({ length: 30 }, (_, i) => kase({ question: i % 3 ? "money" : "stage", field: "x", value: i, outcome: "left" })),
  ];
  it("same sample every run, quotas filled where possible, the rest from the largest outcome", () => {
    const a = stratifiedSample(pool, 20, { accepted: 8, rejected: 6, left: 6 });
    const b = stratifiedSample([...pool].reverse(), 20, { accepted: 8, rejected: 6, left: 6 });
    expect(a.map((c) => c.id)).toEqual(b.map((c) => c.id));
    expect(a).toHaveLength(20);
    expect(a.filter((c) => c.outcome === "rejected")).toHaveLength(4);
    expect(new Set(a.filter((c) => c.outcome === "accepted").map((c) => c.question))).toEqual(new Set(["dock", "stage"]));
  });
  it.each([
    [[], { checked: 0, rate: 0 }],
    [
      [
        { caseId: "1", claudeOutcome: "accepted", ownerVerdict: "accept" },
        { caseId: "2", claudeOutcome: "left", ownerVerdict: "reject" },
        { caseId: "3", claudeOutcome: "accepted", ownerVerdict: "reject" },
        { caseId: "4", claudeOutcome: "left", ownerVerdict: "accept" },
        { caseId: "5", claudeOutcome: "edited", ownerVerdict: "not_sure" },
        { caseId: "6", claudeOutcome: "edited", ownerVerdict: null },
      ],
      { checked: 4, notSure: 1, agree: 2, rate: 0.5, ownerRejectedClaudeAccepted: 1, ownerAcceptedClaudeNot: 1 },
    ],
  ] as const)("ownerAgreement %#", (items, want) => expect(ownerAgreement(items)).toMatchObject(want));
});
