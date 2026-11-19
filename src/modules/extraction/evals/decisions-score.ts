/**
 * Test set from past review decisions (plan `contextual-reader-and-auto-accept.md` Part B, owner approved
 * 18 Nov 2026). Pure: no I/O, no clock. The export (`scripts/dev/eval-from-decisions.mts`) writes the cases;
 * the runner (`scripts/dev/score-decisions.mts`) loads them and calls these functions.
 *
 * One case = one `research_answer` row a reviewer decided (accepted · edited · rejected) or left proposed on an
 * account they reviewed ("left": a weaker "not accepted" label: they looked past it but did not reject it).
 * The reviewer's decisions are NOT ground truth; every score here is "agreement with the review".
 *
 * Three scores:
 *  1. Auto-accept agreement: the rows of each account are regrouped as they were before the review (every case
 *     treated as proposed) and run through the CURRENT rule (`factEligibility`, built the way
 *     `planAccountFacts` builds its inputs), and through a Part C variant over Part A's `clusterFacts`.
 *  2. Grouping: do accepted page groups that became the same fact land in one cluster (recall), and does a
 *     cluster hold page groups that became different facts (over-merging)?
 *  3. Reader: per question, the share of AI suggestions the reviewer accepted, and the share left.
 */
import {
  agreedGroups,
  answerScalar,
  canonicalField,
  clusterFacts,
  conflictingGroupKeys,
  draftFromGroup,
  groupAnswers,
  type AnswerGroup,
  type DisagreementFact,
  type FactCluster,
  type KnownFact,
  type ReviewAnswer,
  type ReviewQuestion,
  type VerifierVerdict,
} from "@/modules/accounts";
import { DFR_STAGES, type DfrStage, type SourceTier } from "@/modules/claims";
import { factEligibility, type AutoAcceptPolicy } from "../rules/auto-accept";
import type { MoneyNotice } from "../rules/money-guard";

// ---------------------------------------------------------------------------
// The case format (written by the export, one JSON file per country)
// ---------------------------------------------------------------------------

export const DECISION_OUTCOMES = ["accepted", "edited", "rejected", "left"] as const;
export type DecisionOutcome = (typeof DECISION_OUTCOMES)[number];

export type DecisionPage = {
  id: string;
  url: string;
  title: string | null;
  tier: SourceTier;
  publishDate: string | null;
  fetchedAt: string;
  language: string | null;
  /** Root original (rule 9.1: copies count once); null = it is the original. */
  originItemId: string | null;
};

export type DecisionCase = {
  /** The research_answer id. */
  id: string;
  accountId: string | null;
  country: string | null;
  page: DecisionPage | null;
  question: ReviewQuestion;
  field: string;
  value: unknown;
  words: string;
  groupKey: string | null;
  personId: string | null;
  mentionId: string | null;
  origin: "manual" | "import" | "ai";
  verdict: VerifierVerdict | null;
  createdAt: string;
  outcome: DecisionOutcome;
  /** Rejections: the closed reason and the note. */
  reason: string | null;
  reasonNote: string | null;
  /** Accepted / edited: the fact it became. */
  claimId: string | null;
  /** When the reviewer decided it (null for "left"). */
  decidedAt: string | null;
  /** "left" rows someone else decided later: that status (null while still proposed). */
  laterStatus: string | null;
};

/** One reviewed account as it was before the review started (claims created before the first decision). */
export type AccountContext = {
  accountId: string;
  name: string;
  country: string | null;
  firstDecisionAt: string;
  lastDecisionAt: string;
  /** Dock stage from the earlier facts (rule 9.3 v2), for "stage moved up". */
  dockStage: DfrStage | null;
  /** Drone-stage anchor from the earlier facts (`provenStageFactId` for disagreements). */
  anchorClaimId: string | null;
  known: KnownFact[];
  /** The earlier facts as `findDisagreements` reads them (quotes left out of the repo). */
  facts: DisagreementFact[];
};

export type DecisionFile = {
  country: string;
  exportedAt: string;
  reviewer: string;
  window: { from: string; to: string };
  accounts: AccountContext[];
  cases: DecisionCase[];
};

export const isPositive = (o: DecisionOutcome) => o === "accepted" || o === "edited";

/** A case as the review screen's answer row (`toAnswer` in accounts/server/review.ts). */
export function toReviewAnswer(c: DecisionCase): ReviewAnswer {
  const p = c.page;
  return {
    id: c.id,
    question: c.question,
    field: c.field,
    value: c.value,
    words: c.words,
    wordsEnglish: null,
    sourceItemId: p?.id ?? "",
    personId: c.personId,
    groupKey: c.groupKey,
    origin: c.origin,
    verdict: c.verdict,
    verifierNote: null,
    createdAt: c.createdAt,
    page: p
      ? {
          title: p.title,
          url: p.url,
          tier: p.tier,
          seenDate: p.publishDate ?? p.fetchedAt.slice(0, 10),
          seenFromPublishDate: p.publishDate !== null,
          language: p.language,
        }
      : null,
  };
}

// ---------------------------------------------------------------------------
// 1. Auto-accept: what the rules would have done before the review
// ---------------------------------------------------------------------------

export type RuleDecision = { accept: boolean; why: string };

/** The rows `loadOpenAnswers` would have returned: the account's cases, contact-status rows left out. */
export function openAnswersOf(cases: readonly DecisionCase[]): ReviewAnswer[] {
  return cases.filter((c) => c.field !== "contact_status" && c.page).map(toReviewAnswer).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export type AccountState = { groups: AnswerGroup[]; conflicts: Set<string> };

/** Groups and disagreements, the way `planAccountFacts` builds them. */
export function accountState(cases: readonly DecisionCase[], ctx: AccountContext): AccountState {
  const groups = groupAnswers(openAnswersOf(cases));
  return { groups, conflicts: conflictingGroupKeys(groups, ctx.facts, ctx.anchorClaimId) };
}

const idsOfGroup = (g: AnswerGroup) => [...g.answers.map((a) => a.id), ...(g.date ? [g.date.id] : [])];

/** `factEligibility` with the inputs `planAccountFacts` passes (mirrored, pure). */
export function eligibilityOf(g: AnswerGroup, accountId: string, conflicts: ReadonlySet<string>, policy?: AutoAcceptPolicy, notices?: ReadonlyMap<string, MoneyNotice>) {
  const built = draftFromGroup(g);
  const date = built.ok ? built.draft.date : null;
  return factEligibility(
    {
      origin: g.origin,
      accountId,
      question: g.question,
      verdict: g.verdict,
      conflicting: conflicts.has(g.key),
      buildable: built.ok,
      hasPage: g.page !== null,
      personId: g.personId,
      dockWords: g.answers.map((a) => a.words).join(" \n "),
      dockModel: typeof g.fields.model === "string" ? g.fields.model : null,
      rows: g.answers.map((a) => ({ field: canonicalField(g.question, a.field), value: answerScalar(a), words: a.words })),
      stage: built.ok ? built.draft.stage : null,
      pageTitle: g.page?.title ?? null,
      pageUrl: g.page?.url ?? null,
      notice: notices?.get(g.sourceItemId) ?? null,
      date: date ? { words: date.words, eventDate: date.eventDate, precision: date.datePrecision } : null,
    },
    policy,
  );
}

/** Variant "current": every row of a group the job would accept → accept. */
export function currentRuleDecisions(state: AccountState, accountId: string, policy?: AutoAcceptPolicy, notices?: ReadonlyMap<string, MoneyNotice>): Map<string, RuleDecision> {
  const out = new Map<string, RuleDecision>();
  for (const g of state.groups) {
    const e = eligibilityOf(g, accountId, state.conflicts, policy, notices);
    for (const id of idsOfGroup(g)) out.set(id, e.ok ? { accept: true, why: "ok" } : { accept: false, why: e.why });
  }
  return out;
}

/** The review screen's "Accept all that agree" (`agreedGroups`): how the reviewer could accept in bulk. */
export function agreedRuleDecisions(state: AccountState): Map<string, RuleDecision> {
  const agreed = new Set(agreedGroups(state.groups, state.conflicts).map((g) => g.key));
  const out = new Map<string, RuleDecision>();
  for (const g of state.groups) for (const id of idsOfGroup(g)) out.set(id, agreed.has(g.key) ? { accept: true, why: "ok" } : { accept: false, why: "not_agreed" });
  return out;
}

const STAGE_HEIGHT: Record<DfrStage, number> = { intent: 1, pilot: 2, procurement: 3, deployed: 4, expanded: 5, ended: 0 };

function stageOf(c: FactCluster): DfrStage | null {
  const s = c.lead.fields.stage;
  const v = typeof s === "string" ? s.trim().toLowerCase() : "";
  return (DFR_STAGES as readonly string[]).includes(v) ? (v as DfrStage) : null;
}

/**
 * Part C (plan § Part C) over Part A clusters, as the owner asked to compare: accept a whole cluster only when
 *  - it would be Verified or Likely from its own pages (rule 9.1, copies once);
 *  - every page group was checked by the second reader and came back ok or missed (never unchecked);
 *  - it is new, or a stage moving up from the Dock stage (a "changes" stage case);
 *  - it does not contradict;
 *  - and the existing checks still pass on the page group that becomes the fact (`factEligibility` on the lead:
 *    dock words and model, account, page, buildable, person).
 * The relevance condition (Part C.3) is not in this variant: no per-agency relevance is stored on the rows.
 * Accepting a cluster accepts the lead as the fact and every other page group as a proof, so all its rows count.
 */
export function partCDecision(c: FactCluster, accountId: string, conflicts: ReadonlySet<string>, dockStage: DfrStage | null, policy?: AutoAcceptPolicy): RuleDecision {
  if (c.question === "date") return { accept: false, why: "date_only" };
  if (c.status === "contradicts") return { accept: false, why: "contradicts" };
  if (c.wouldBe !== "verified" && c.wouldBe !== "likely") return { accept: false, why: "one_weak_source" };
  if (c.groups.some((g) => g.verdict === null)) return { accept: false, why: "unchecked" };
  if (c.groups.some((g) => g.verdict !== "ok" && g.verdict !== "missed")) return { accept: false, why: "second_reader_disagrees" };
  if (c.status !== "new") {
    const to = stageOf(c);
    const up = c.question === "stage" && c.status === "changes" && to !== null && STAGE_HEIGHT[to] > (dockStage ? STAGE_HEIGHT[dockStage] : 0);
    if (!up) return { accept: false, why: c.status === "known" ? "already_known" : "changes_known_fact" };
  }
  const e = eligibilityOf(c.lead, accountId, conflicts, policy);
  return e.ok ? { accept: true, why: "ok" } : { accept: false, why: e.why };
}

export function accountClusters(state: AccountState, ctx: AccountContext, originOf: ReadonlyMap<string, string | null>): FactCluster[] {
  // "Now" is the start of the review, so priority windows are as they were then.
  return clusterFacts(state.groups, ctx.known, state.conflicts, { originOf, dockStage: ctx.dockStage, now: new Date(ctx.firstDecisionAt) });
}

export function partCRuleDecisions(clusters: readonly FactCluster[], state: AccountState, ctx: AccountContext, policy?: AutoAcceptPolicy): Map<string, RuleDecision> {
  const out = new Map<string, RuleDecision>();
  for (const c of clusters) {
    const d = partCDecision(c, ctx.accountId, state.conflicts, ctx.dockStage, policy);
    for (const id of c.answerIds) out.set(id, d);
  }
  return out;
}

/** Page id → root original, from the cases' pages. */
export function originMap(cases: readonly DecisionCase[]): Map<string, string | null> {
  const m = new Map<string, string | null>();
  for (const c of cases) if (c.page) m.set(c.page.id, c.page.originItemId);
  return m;
}

export type AgreementRow = {
  key: string;
  cases: number;
  /** Reviewer accepted or edited. */
  positives: number;
  wouldAccept: number;
  bothAccept: number;
  /** Would accept, reviewer left it. */
  falseAcceptLeft: number;
  /** Would accept, reviewer rejected it. */
  falseAcceptRejected: number;
  /** Reviewer accepted, the rule would not. */
  missedAccept: number;
  bothNot: number;
  /** (bothAccept + bothNot) / cases. */
  agreement: number;
  /** False accepts / would accept (0 when nothing would be accepted). */
  falseAcceptRate: number;
  /** Missed accepts / positives. */
  missedAcceptRate: number;
};

const ratio = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 1000 : 0);

/** Tallies rule decisions against the reviewer's outcomes, grouped by `keyOf`. Cases with no decision = not accepted. */
export function agreementTable(cases: readonly DecisionCase[], decisions: ReadonlyMap<string, RuleDecision>, keyOf: (c: DecisionCase) => string): AgreementRow[] {
  const rows = new Map<string, AgreementRow>();
  for (const c of cases) {
    for (const key of [keyOf(c), "ALL"]) {
      const r =
        rows.get(key) ??
        { key, cases: 0, positives: 0, wouldAccept: 0, bothAccept: 0, falseAcceptLeft: 0, falseAcceptRejected: 0, missedAccept: 0, bothNot: 0, agreement: 0, falseAcceptRate: 0, missedAcceptRate: 0 };
      const accept = decisions.get(c.id)?.accept === true;
      const pos = isPositive(c.outcome);
      r.cases += 1;
      if (pos) r.positives += 1;
      if (accept) r.wouldAccept += 1;
      if (accept && pos) r.bothAccept += 1;
      else if (accept && c.outcome === "left") r.falseAcceptLeft += 1;
      else if (accept) r.falseAcceptRejected += 1;
      else if (pos) r.missedAccept += 1;
      else r.bothNot += 1;
      rows.set(key, r);
    }
  }
  return [...rows.values()]
    .map((r) => ({
      ...r,
      agreement: ratio(r.bothAccept + r.bothNot, r.cases),
      falseAcceptRate: ratio(r.falseAcceptLeft + r.falseAcceptRejected, r.wouldAccept),
      missedAcceptRate: ratio(r.missedAccept, r.positives),
    }))
    .sort((a, b) => Number(a.key === "ALL") - Number(b.key === "ALL") || b.cases - a.cases || a.key.localeCompare(b.key));
}

/** Plan § Part B gate: a cell may switch auto-accept on only with ≥ minCases and false accepts ≤ maxFalseAccept. */
export function passesGate(r: AgreementRow, gate = { maxFalseAccept: 0.05, minCases: 50 }): boolean {
  return r.cases >= gate.minCases && r.wouldAccept > 0 && r.falseAcceptRate <= gate.maxFalseAccept;
}

/** Why the rule said no, counted (for "missed accepts"). */
export function reasonCounts(cases: readonly DecisionCase[], decisions: ReadonlyMap<string, RuleDecision>, filter: (c: DecisionCase, d: RuleDecision | undefined) => boolean): [string, number][] {
  const m = new Map<string, number>();
  for (const c of cases) {
    const d = decisions.get(c.id);
    if (!filter(c, d)) continue;
    const why = d?.why ?? (c.accountId ? "not_grouped" : "no_account");
    m.set(why, (m.get(why) ?? 0) + 1);
  }
  return [...m].sort((a, b) => b[1] - a[1]);
}

// ---------------------------------------------------------------------------
// 2. Grouping
// ---------------------------------------------------------------------------

export type GroupingScore = {
  /** Accepted page groups with one fact each (date-only groups left out). */
  labelledGroups: number;
  /** Page groups whose rows became more than one fact (left out). */
  mixedGroups: number;
  /** Facts with ≥ 2 page groups, and how many of those sit in one cluster. */
  multiGroupFacts: number;
  factsInOneCluster: number;
  /** Pairs of page groups that became the same fact, and how many share a cluster (pairwise recall). */
  sameFactPairs: number;
  sameFactPairsTogether: number;
  /** Clusters with ≥ 2 labelled page groups, and how many hold more than one fact. */
  multiGroupClusters: number;
  overMergedClusters: number;
  /** Pairs in one cluster, and how many became different facts (pairwise over-merge). */
  sameClusterPairs: number;
  sameClusterPairsDifferentFact: number;
  recall: number;
  overMerge: number;
};

export type GroupingInput = { pageGroupKey: string; clusterKey: string; claimIds: string[] };

/** Per account: each non-date page group with the cluster it landed in and the facts its accepted rows became. */
export function groupingInputs(clusters: readonly FactCluster[], caseById: ReadonlyMap<string, DecisionCase>): GroupingInput[] {
  const out: GroupingInput[] = [];
  for (const c of clusters) {
    if (c.question === "date") continue;
    for (const g of c.groups) {
      const rows = idsOfGroup(g).map((id) => caseById.get(id));
      if (rows.length === 0 || rows.some((r) => !r || !isPositive(r.outcome) || !r.claimId)) continue;
      out.push({ pageGroupKey: g.key, clusterKey: c.key, claimIds: [...new Set(rows.map((r) => r?.claimId ?? ""))] });
    }
  }
  return out;
}

/** Scores one or more accounts' inputs (pairs never cross accounts: pass `accountOf` keys). */
export function groupingScore(accounts: readonly GroupingInput[][]): GroupingScore {
  const s: GroupingScore = {
    labelledGroups: 0,
    mixedGroups: 0,
    multiGroupFacts: 0,
    factsInOneCluster: 0,
    sameFactPairs: 0,
    sameFactPairsTogether: 0,
    multiGroupClusters: 0,
    overMergedClusters: 0,
    sameClusterPairs: 0,
    sameClusterPairsDifferentFact: 0,
    recall: 0,
    overMerge: 0,
  };
  for (const inputs of accounts) {
    const labelled = inputs.filter((i) => i.claimIds.length === 1);
    s.mixedGroups += inputs.length - labelled.length;
    s.labelledGroups += labelled.length;
    const claimOf = (i: GroupingInput) => i.claimIds[0] ?? "";
    for (let a = 0; a < labelled.length; a++) {
      for (let b = a + 1; b < labelled.length; b++) {
        const x = labelled[a];
        const y = labelled[b];
        if (!x || !y) continue;
        const sameFact = claimOf(x) === claimOf(y);
        const sameCluster = x.clusterKey === y.clusterKey;
        if (sameFact) {
          s.sameFactPairs += 1;
          if (sameCluster) s.sameFactPairsTogether += 1;
        }
        if (sameCluster) {
          s.sameClusterPairs += 1;
          if (!sameFact) s.sameClusterPairsDifferentFact += 1;
        }
      }
    }
    const byFact = new Map<string, Set<string>>();
    const byCluster = new Map<string, Set<string>>();
    const groupsPerFact = new Map<string, number>();
    const groupsPerCluster = new Map<string, number>();
    for (const i of labelled) {
      const f = claimOf(i);
      byFact.set(f, (byFact.get(f) ?? new Set()).add(i.clusterKey));
      byCluster.set(i.clusterKey, (byCluster.get(i.clusterKey) ?? new Set()).add(f));
      groupsPerFact.set(f, (groupsPerFact.get(f) ?? 0) + 1);
      groupsPerCluster.set(i.clusterKey, (groupsPerCluster.get(i.clusterKey) ?? 0) + 1);
    }
    for (const [f, clusters] of byFact) {
      if ((groupsPerFact.get(f) ?? 0) < 2) continue;
      s.multiGroupFacts += 1;
      if (clusters.size === 1) s.factsInOneCluster += 1;
    }
    for (const [k, facts] of byCluster) {
      if ((groupsPerCluster.get(k) ?? 0) < 2) continue;
      s.multiGroupClusters += 1;
      if (facts.size > 1) s.overMergedClusters += 1;
    }
  }
  s.recall = ratio(s.sameFactPairsTogether, s.sameFactPairs);
  s.overMerge = ratio(s.sameClusterPairsDifferentFact, s.sameClusterPairs);
  return s;
}

// ---------------------------------------------------------------------------
// 3. Reader: agreement with the review, per question
// ---------------------------------------------------------------------------

export type ReaderRow = { key: string; accepted: number; edited: number; rejected: number; left: number; acceptedShare: number; leftShare: number };

/** acceptedShare = (accepted + edited) / decided; leftShare = left / (decided + left). Only AI rows count. */
export function readerTable(cases: readonly DecisionCase[], keyOf: (c: DecisionCase) => string): ReaderRow[] {
  const rows = new Map<string, ReaderRow>();
  for (const c of cases) {
    if (c.origin !== "ai") continue;
    for (const key of [keyOf(c), "ALL"]) {
      const r = rows.get(key) ?? { key, accepted: 0, edited: 0, rejected: 0, left: 0, acceptedShare: 0, leftShare: 0 };
      r[c.outcome] += 1;
      rows.set(key, r);
    }
  }
  return [...rows.values()]
    .map((r) => {
      const decided = r.accepted + r.edited + r.rejected;
      return { ...r, acceptedShare: ratio(r.accepted + r.edited, decided), leftShare: ratio(r.left, decided + r.left) };
    })
    .sort((a, b) => Number(a.key === "ALL") - Number(b.key === "ALL") || b.accepted + b.left - (a.accepted + a.left) || a.key.localeCompare(b.key));
}

// ---------------------------------------------------------------------------
// Owner sample: 50 cases, mixed outcomes and questions, deterministic
// ---------------------------------------------------------------------------

/** FNV-1a, so the sample is the same on every run. */
export function stableHash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/**
 * A stratified sample: `quota` cases per outcome (fewer when there are fewer; the rest goes to the outcome with
 * the most cases left), and within an outcome round-robin over questions, each in a stable hashed order.
 */
export function stratifiedSample(cases: readonly DecisionCase[], n: number, quota: Partial<Record<DecisionOutcome, number>>): DecisionCase[] {
  const byOutcome = new Map<DecisionOutcome, Map<ReviewQuestion, DecisionCase[]>>();
  for (const c of [...cases].sort((a, b) => stableHash(a.id) - stableHash(b.id) || a.id.localeCompare(b.id))) {
    const q = byOutcome.get(c.outcome) ?? new Map<ReviewQuestion, DecisionCase[]>();
    q.set(c.question, [...(q.get(c.question) ?? []), c]);
    byOutcome.set(c.outcome, q);
  }
  const take = (o: DecisionOutcome, k: number): DecisionCase[] => {
    const qs = byOutcome.get(o);
    if (!qs) return [];
    const out: DecisionCase[] = [];
    const order = [...qs.keys()].sort();
    while (out.length < k && order.some((q) => (qs.get(q)?.length ?? 0) > 0)) {
      for (const q of order) {
        if (out.length >= k) break;
        const next = qs.get(q)?.shift();
        if (next) out.push(next);
      }
    }
    return out;
  };
  const picked: DecisionCase[] = [];
  for (const o of DECISION_OUTCOMES) picked.push(...take(o, quota[o] ?? 0));
  while (picked.length < n) {
    const remaining = DECISION_OUTCOMES.map((o) => [o, [...(byOutcome.get(o)?.values() ?? [])].reduce((s, l) => s + l.length, 0)] as const).sort((a, b) => b[1] - a[1]);
    const top = remaining[0];
    if (!top || top[1] === 0) break;
    picked.push(...take(top[0], Math.min(n - picked.length, 5)));
  }
  return picked.slice(0, n);
}

export const OWNER_VERDICTS = ["accept", "reject", "not_sure"] as const;
export type OwnerVerdict = (typeof OWNER_VERDICTS)[number];

export type OwnerSampleItem = { caseId: string; claudeOutcome: DecisionOutcome; ownerVerdict: OwnerVerdict | null };

/** Owner vs reviewer, over the items the owner filled in. "left" counts as "not accepted"; not_sure is left out. */
export function ownerAgreement(items: readonly OwnerSampleItem[]): { checked: number; notSure: number; agree: number; rate: number; ownerRejectedClaudeAccepted: number; ownerAcceptedClaudeNot: number } {
  let checked = 0;
  let notSure = 0;
  let agree = 0;
  let ownerRejectedClaudeAccepted = 0;
  let ownerAcceptedClaudeNot = 0;
  for (const i of items) {
    if (i.ownerVerdict === null) continue;
    if (i.ownerVerdict === "not_sure") {
      notSure += 1;
      continue;
    }
    checked += 1;
    const claudeYes = isPositive(i.claudeOutcome);
    const ownerYes = i.ownerVerdict === "accept";
    if (claudeYes === ownerYes) agree += 1;
    else if (claudeYes) ownerRejectedClaudeAccepted += 1;
    else ownerAcceptedClaudeNot += 1;
  }
  return { checked, notSure, agree, rate: ratio(agree, checked), ownerRejectedClaudeAccepted, ownerAcceptedClaudeNot };
}
