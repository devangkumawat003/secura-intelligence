/**
 * Fact groups across pages (owner, 18 Nov 2026; plan `contextual-reader-and-auto-accept.md` Part A). Pure.
 *
 * `groupAnswers` makes one proposed fact per page. The same fact read on five pages is five groups, so the review
 * screen shows it five times and auto-accept judges each alone. Here the open groups of ONE account are joined
 * across pages when they state the same fact, and each joined fact is compared with what the account already holds:
 *
 *   new          no fact of this kind and value yet
 *   known        an accepted fact with the same value exists ("Add as proof" adds each page as evidence)
 *   changes      the same dock (vendor, model, site) with another count, or the same person with another role
 *   contradicts  `conflictingGroupKeys` flagged one of its pages
 *
 * The key follows rule 9.4 (account + fact type + event month): a stage or money fact with a stated date keys on
 * its month; without one it keys on the value alone. Values are compared after folding (case, accents, spacing,
 * "Dock3" = "Dock 3", a leading "DJI" in the model). Nothing is merged that a person would have to choose between:
 * a dock with a count and one without, an Unknown vendor and a named one, or a stage with two stated months stay
 * apart. People join only when they are the same person record. Date-only rows never join.
 *
 * Order (owner: "what is more important for me to look at"): a Signal priority rule (9.15) as if the fact were
 * accepted (timed by its stated month, else its newest page; a dock must name a dock, as auto-accept requires), then new, changes, contradicts, known; then the best source tier, more sources, newest page.
 * Nothing here writes; accepting still goes through `acceptGroupWith` one page group at a time.
 */
import { computeConfidence, dockWordsIn, type Confidence, type DfrStage, type SourceTier } from "@/modules/claims";
import { DEFAULT_SIGNAL_PRIORITY_PARAMS, signalPriority, type SignalPriorityParams, type SignalPriorityRule } from "@/modules/recommendations";
import { productOf } from "@/shared/dock-models";
import { foldName } from "@/shared/name-fold";
import { draftFromGroup, normalizeStage, proofWords, readAnswerDate, type AnswerGroup, type FieldValue, type ReviewQuestion, type VerifierVerdict } from "./answers";

export const CLUSTER_STATUSES = ["new", "changes", "contradicts", "known"] as const;
export type ClusterStatus = (typeof CLUSTER_STATUSES)[number];

/** An accepted fact on the account, as the clustering needs it (mapped from the account's ClaimView rows). */
export type KnownFact = {
  claimId: string;
  claimType: string;
  stage: DfrStage | null;
  dock: { vendor: string | null; model: string | null; count: number | null; site: string | null } | null;
  value: Record<string, unknown>;
  personId?: string | null;
  /** Stated event date (never a seen date) and its precision. */
  eventDateIso: string | null;
  datePrecision: "day" | "month" | "year" | null;
};

export type FactCluster = {
  key: string;
  question: ReviewQuestion;
  moneyKind: "tender" | "grant" | null;
  status: ClusterStatus;
  /** The accepted fact it repeats (known) or changes (changes); null otherwise. */
  matchedClaimId: string | null;
  /** The page group shown first and accepted as the fact: buildable first, then best tier, then newest page. */
  lead: AnswerGroup;
  /** Every page group of this fact, lead first. */
  groups: AnswerGroup[];
  /** Every open answer id of every group (rows and dates). */
  answerIds: string[];
  /** Distinct saved pages, and distinct origins (copies of one article count once, rule 9.1). */
  pageCount: number;
  originCount: number;
  bestTier: SourceTier | null;
  /** Newest page date (publish date, else the day saved), yyyy-mm-dd. */
  newestSeen: string | null;
  /** The label the fact would get from these pages alone if it were accepted (rule 9.1). */
  wouldBe: Confidence;
  /** Worst second-reader verdict over the groups (null: none checked). */
  verdict: VerifierVerdict | null;
  /** Signal priority (rule 9.15) if accepted now; null when none applies or it is already known. */
  priority: SignalPriorityRule | null;
};

export type ClusterContext = {
  /** sourceItemId → its root original (null: it is the original). Missing ids count as their own origin. */
  originOf: ReadonlyMap<string, string | null>;
  /** The account's current Dock stage (for "stage moved up"). */
  dockStage: DfrStage | null;
  now: Date;
  priorityParams?: SignalPriorityParams;
};

// ---------------------------------------------------------------------------
// Value keys
// ---------------------------------------------------------------------------

const f = (v: unknown): string => (v === null || v === undefined ? "" : foldName(String(v)));

const DJI_MODEL = /^(dock [123]|matrice [34] ?t?d|m[34]t?d)$/;

/** Dock model key: folded, a leading "dji" dropped, "dock3" → "dock 3". */
export function dockModelKey(model: unknown): string {
  return f(model)
    .replace(/^dji\s+/, "")
    .replace(/\b(dock|matrice)(\d)/g, "$1 $2")
    .trim();
}

/** Dock vendor key: folded; "" when not given; "unknown" stays its own value; a DJI-only model with no vendor is DJI. */
export function dockVendorKey(vendor: unknown, model: unknown): string {
  const v = f(vendor);
  if (v) return v;
  return DJI_MODEL.test(dockModelKey(model)) ? "dji" : "";
}

const countKey = (c: unknown): string => {
  const n = typeof c === "number" ? c : typeof c === "string" && /^\d+$/.test(c.trim()) ? Number(c.trim()) : null;
  return n === null ? "" : String(n);
};

/** yyyy-mm (or yyyy for a year-precision date) of a stated date; "" when none. */
function monthOf(iso: string | null | undefined, precision: "day" | "month" | "year" | null | undefined): string {
  if (!iso) return "";
  return precision === "year" ? iso.slice(0, 4) : iso.slice(0, 7);
}

function groupMonth(g: AnswerGroup): string {
  if (!g.date) return "";
  const d = readAnswerDate(g.date.value);
  return d ? monthOf(d.eventDate, d.datePrecision) : "";
}

type Slot = { key: string; slot: string; detail: string };

/** The cluster key of a page group, its "slot" (same thing, any detail) and its detail (count, role). */
export function groupKeyOf(g: AnswerGroup): Slot {
  const x = g.fields;
  switch (g.question) {
    case "dock": {
      const slot = ["dock", dockVendorKey(x.vendor, x.model), dockModelKey(x.model), f(x.site)].join("|");
      const detail = countKey(x.count);
      return { key: `${slot}|${detail}`, slot, detail };
    }
    case "stage": {
      const stage = normalizeStage(typeof x.stage === "string" ? x.stage : null) ?? f(x.stage);
      const k = ["stage", stage, groupMonth(g)].join("|");
      return { key: k, slot: k, detail: "" };
    }
    case "money": {
      const k =
        g.moneyKind === "grant"
          ? ["grant", f(x["grant.programme"]), groupMonth(g)].join("|")
          : x["tender.reference"]
            ? ["tender", "ref", f(x["tender.reference"])].join("|")
            : ["tender", "title", f(x["tender.title"]), groupMonth(g)].join("|");
      return { key: k, slot: k, detail: "" };
    }
    case "people": {
      if (!g.personId) return { key: `people|page|${g.key}`, slot: `people|page|${g.key}`, detail: "" };
      const slot = `people|${g.personId}`;
      const detail = f(x.role);
      return { key: slot, slot, detail };
    }
    default:
      return { key: `date|${g.key}`, slot: `date|${g.key}`, detail: "" };
  }
}

/** The same key, slot and detail for an accepted fact (null: a kind the review screen does not group). */
export function knownKeyOf(k: KnownFact): Slot | null {
  const v = k.value;
  switch (k.claimType) {
    case "dock_deployment": {
      const d = k.dock ?? { vendor: (v.vendor as string) ?? null, model: (v.model as string) ?? null, count: (v.count as number) ?? null, site: (v.site as string) ?? null };
      const slot = ["dock", dockVendorKey(d.vendor, d.model), dockModelKey(d.model), f(d.site)].join("|");
      const detail = countKey(d.count);
      return { key: `${slot}|${detail}`, slot, detail };
    }
    case "stage": {
      const k2 = ["stage", k.stage ?? "", monthOf(k.eventDateIso, k.datePrecision)].join("|");
      return { key: k2, slot: k2, detail: "" };
    }
    case "grant": {
      const k2 = ["grant", f(v.programme ?? v["grant.programme"]), monthOf(k.eventDateIso, k.datePrecision)].join("|");
      return { key: k2, slot: k2, detail: "" };
    }
    case "tender": {
      const ref = v.reference ?? v["tender.reference"];
      const k2 = ref ? ["tender", "ref", f(ref)].join("|") : ["tender", "title", f(v.title ?? v["tender.title"]), monthOf(k.eventDateIso, k.datePrecision)].join("|");
      return { key: k2, slot: k2, detail: "" };
    }
    case "person_role": {
      if (!k.personId) return null;
      const slot = `people|${k.personId}`;
      return { key: slot, slot, detail: f(v.roleTitle ?? v.role) };
    }
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Clustering
// ---------------------------------------------------------------------------

const TIER_RANK: Record<SourceTier, number> = { primary: 3, strong: 2, weak: 1 };
const VERDICT_RANK: Record<VerifierVerdict, number> = { wrong: 4, not_supported: 3, missed: 2, ok: 1 };
const STATUS_RANK: Record<ClusterStatus, number> = { new: 0, changes: 1, contradicts: 2, known: 3 };

const seenOf = (g: AnswerGroup) => g.page?.seenDate?.slice(0, 10) ?? null;
const tierOf = (g: AnswerGroup): SourceTier | null => g.page?.tier ?? null;
const idsOf = (g: AnswerGroup) => [...g.answers.map((a) => a.id), ...(g.date ? [g.date.id] : [])];

function leadOrder(a: AnswerGroup, b: AnswerGroup): number {
  return (
    Number(draftFromGroup(b).ok) - Number(draftFromGroup(a).ok) ||
    (TIER_RANK[tierOf(b) ?? "weak"] ?? 0) - (TIER_RANK[tierOf(a) ?? "weak"] ?? 0) ||
    (seenOf(b) ?? "").localeCompare(seenOf(a) ?? "") ||
    a.key.localeCompare(b.key)
  );
}

/**
 * A dock fact counts as a dock for priority only like auto-accept's `looksLikeDock` (extraction): its words name a
 * dock or drone-in-a-box (never an aircraft alone: owner, 19 Nov 2026), and any model it gives is a dock or a
 * dock-only aircraft. "DJI M30", "Mavic" or "Matrice 3TD" alone is a drone.
 */
function namesADock(groups: readonly AnswerGroup[], model: unknown): boolean {
  if (dockWordsIn(groups.map((g) => proofWords(g.answers)).join(" ")).length === 0) return false;
  const m = typeof model === "string" ? model.trim() : "";
  return !m || dockWordsIn(m).length > 0 || productOf(m)?.kind === "dji_dock_aircraft";
}

/** When the fact happened, for the 9.15 recency windows: its stated month, else the newest page date. Never "now". */
function happenedOn(groups: readonly AnswerGroup[]): string | null {
  const stated = groups.map(groupMonth).filter(Boolean).sort().at(-1);
  if (stated) return stated.length === 4 ? `${stated}-12-31` : `${stated}-28`;
  return groups.map(seenOf).filter((d): d is string => !!d).sort().at(-1) ?? null;
}

function priorityOf(question: ReviewQuestion, groups: readonly AnswerGroup[], wouldBe: Confidence, ctx: ClusterContext): SignalPriorityRule | null {
  const lead = groups[0];
  if (!lead) return null;
  const p = ctx.priorityParams ?? DEFAULT_SIGNAL_PRIORITY_PARAMS;
  const at = happenedOn(groups);
  const x = lead.fields;
  if (question === "dock") {
    if (!namesADock(groups, x.model)) return null;
    return signalPriority({ type: "new_dock", reviewed: true, claimType: "dock_deployment", confidence: wouldBe, vendorDji: dockVendorKey(x.vendor, x.model) === "dji", gainedAt: at }, p, ctx.now);
  }
  if (question === "stage") {
    const to = normalizeStage(typeof x.stage === "string" ? x.stage : null);
    return signalPriority({ type: "stage_moved", reviewed: true, stageFrom: ctx.dockStage, stageTo: to, changedAt: at }, p, ctx.now);
  }
  if (question === "money" && lead.moneyKind === "tender") {
    const deadline = typeof x["tender.deadline"] === "string" ? x["tender.deadline"] : null;
    const future = deadline !== null && Date.parse(deadline) >= ctx.now.getTime();
    return signalPriority({ type: "money", reviewed: true, mentionsDrones: true, lifecycle: future ? "open" : null, openedOn: seenOf(lead), deadlineAt: deadline }, p, ctx.now);
  }
  return null;
}

/**
 * Joins one account's open page groups into facts and orders them. `conflicts` is `conflictingGroupKeys(groups, …)`.
 */
export function clusterFacts(groups: readonly AnswerGroup[], known: readonly KnownFact[], conflicts: ReadonlySet<string>, ctx: ClusterContext): FactCluster[] {
  const byKey = new Map<string, { slot: Slot; groups: AnswerGroup[] }>();
  for (const g of groups) {
    const s = groupKeyOf(g);
    const e = byKey.get(s.key) ?? { slot: s, groups: [] };
    e.groups.push(g);
    byKey.set(s.key, e);
  }

  const knownKeys = known.flatMap((k) => {
    const s = knownKeyOf(k);
    return s ? [{ fact: k, ...s }] : [];
  });

  const clusters: FactCluster[] = [];
  for (const [key, e] of byKey) {
    const sorted = [...e.groups].sort(leadOrder);
    const lead = sorted[0];
    if (!lead) continue;
    const question = lead.question;
    const datedOnly = question === "date";
    const same = datedOnly ? undefined : knownKeys.find((k) => k.key === key && (k.detail === e.slot.detail || k.detail === "" || e.slot.detail === ""));
    const changed =
      datedOnly || same
        ? undefined
        : knownKeys.find((k) => k.slot === e.slot.slot && k.detail !== "" && e.slot.detail !== "" && k.detail !== e.slot.detail);
    const contradicts = sorted.some((g) => conflicts.has(g.key));
    const status: ClusterStatus = contradicts ? "contradicts" : same ? "known" : changed ? "changes" : "new";

    const pages = new Map<string, SourceTier>();
    for (const g of sorted) {
      const t = tierOf(g);
      if (t && (!pages.has(g.sourceItemId) || TIER_RANK[t] > TIER_RANK[pages.get(g.sourceItemId) ?? "weak"])) pages.set(g.sourceItemId, t);
    }
    const origins = new Set([...pages.keys()].map((id) => ctx.originOf.get(id) ?? id));
    const confidence = computeConfidence(
      sorted.flatMap((g) => {
        const t = tierOf(g);
        return t ? [{ sourceItemId: g.sourceItemId, originItemId: ctx.originOf.get(g.sourceItemId) ?? null, tier: t, stance: "supports" as const, quote: proofWords(g.answers) || " " }] : [];
      }),
    );
    const bestTier = [...pages.values()].sort((a, b) => TIER_RANK[b] - TIER_RANK[a])[0] ?? null;
    const newestSeen = sorted.map(seenOf).filter((d): d is string => !!d).sort().at(-1) ?? null;
    const verdict = sorted.reduce<VerifierVerdict | null>((w, g) => (g.verdict && (!w || VERDICT_RANK[g.verdict] > VERDICT_RANK[w]) ? g.verdict : w), null);

    clusters.push({
      key,
      question,
      moneyKind: lead.moneyKind,
      status,
      matchedClaimId: same?.fact.claimId ?? changed?.fact.claimId ?? null,
      lead,
      groups: sorted,
      answerIds: sorted.flatMap(idsOf),
      pageCount: pages.size || sorted.length,
      originCount: origins.size || sorted.length,
      bestTier,
      newestSeen,
      wouldBe: confidence.label,
      verdict,
      priority: status === "known" || datedOnly ? null : priorityOf(question, sorted, confidence.label, ctx),
    });
  }

  return clusters.sort(
    (a, b) =>
      Number(b.priority !== null) - Number(a.priority !== null) ||
      STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
      (TIER_RANK[b.bestTier ?? "weak"] ?? 0) - (TIER_RANK[a.bestTier ?? "weak"] ?? 0) ||
      b.originCount - a.originCount ||
      (b.newestSeen ?? "").localeCompare(a.newestSeen ?? "") ||
      a.key.localeCompare(b.key),
  );
}

/** Counts for a header line: how many facts, how many repeat what is known, how many pages they came from. */
export function clusterSummary(clusters: readonly FactCluster[]): Record<ClusterStatus, number> & { facts: number; suggestions: number; priority: number } {
  const out = { new: 0, changes: 0, contradicts: 0, known: 0, facts: clusters.length, suggestions: 0, priority: 0 };
  for (const c of clusters) {
    out[c.status] += 1;
    out.suggestions += c.groups.length;
    if (c.priority) out.priority += 1;
  }
  return out;
}

export type { FieldValue };
