/**
 * The Phase 3 clean-up planner (remediation plan Phase 3, last item; S-local-74). Pure: it reads a snapshot of the
 * live facts, their proofs and the accepted suggestions behind them, and says what the clean-up would do, step by
 * step, using only the rules that already exist:
 *
 *  1. split   — rule 9.4 v3 (`claims/rules/fact-join.ts`): replay each fact's proof pages in the order they were
 *               added; a page the v3 rule would have kept apart starts its own fact (whole pages move, with the
 *               values the accepted suggestions on that page gave).
 *  2. merge   — duplicate live facts: same account, person, kind, stage, stated month (never a year-only date),
 *               docks also the same dock (`datedTwinMatches` → `sameDock`, rule 9.4 v4). Docks and stages only, like the
 *               write path (`findDatedTwin`: two tenders in one month are often different ones). Oldest fact wins.
 *  3. labels  — proofs whose quote is a form label (`claims/rules/proof-quote.ts`, rule_version 'proof_quote')
 *               go to the archive; a fact left with no supporting proof is set aside.
 *  4. vendor  — dock facts whose maker no proof states (the quote names no maker's dock and `dockMakerSentence`
 *               finds no sentence about this dock on any proof page) → the maker the dock's own sentence names
 *               when exactly one does, else Unknown (S-local-68).
 *  5. dates   — undated facts whose proof words state a date with its year (`parseStatedDate`, S-local-12).
 *  6. merge2  — duplicates the new dates create (same rule as 2).
 *  7. recompute — every label after all of the above (`computeConfidence`, rules 9.1 / 9.2; today's tiers and
 *               origins: S-local-72's correct_source_items is separate and not applied here).
 *
 * A person always wins: a fact with a hand-set label (`confidence_override`), a locked field the step touches, or a
 * pending Added automatically batch is never planned; a proof a person added by hand is never archived. Those are
 * listed under `held`.
 */
import {
  CLAIM_VALUE_SCHEMAS,
  DOCK_VENDOR_UNKNOWN,
  KNOWN_DOCK_VENDORS,
  boilerplateMatch,
  computeConfidence,
  dockMakerMentions,
  dockWordsIn,
  dockMakerSentence,
  isUnknownDockVendor,
  vendorMentions,
  wordsNameMakersDock,
  type ClaimType,
  type Confidence,
  type ConfidenceParams,
  type DatePrecision,
  type ProofQuoteParams,
  type SourceTier,
  type Stance,
  type TextSpan,
} from "@/modules/claims";
import {
  datedTwinMatches,
  datedTwinWindow,
  dockVendorKey,
  pageSeenDay,
  sameDock,
  undatedJoinDecision,
  undatedJoinsDated,
  type FactJoinParams,
} from "@/modules/claims/rules/fact-join";
import { checkQuote, parseStatedDate } from "@/modules/extraction";
import { canonicalField, answerScalar, readAnswerDate, type ReviewQuestion } from "@/modules/accounts/rules/answers";

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------

export type PlanClaim = {
  id: string;
  claimType: ClaimType;
  accountId: string | null;
  personId: string | null;
  value: Record<string, unknown> | null;
  stage: string | null;
  eventDate: string | null;
  datePrecision: DatePrecision | null;
  dateSourceItemId: string | null;
  confidence: Confidence;
  override: Confidence | null;
  lockedFields: string[];
  pendingBatch: boolean;
  createdAt: string;
};

export type PlanEvidence = {
  id: string;
  claimId: string;
  sourceItemId: string;
  quote: string;
  stance: Stance;
  capturedVia: string;
  createdAt: string;
};

export type PlanAnswer = {
  id: string;
  claimId: string;
  sourceItemId: string;
  question: string;
  field: string;
  value: unknown;
  words: string;
};

export type PlanPage = {
  id: string;
  tier: SourceTier;
  originItemId: string | null;
  publishDate: string | null;
  fetchedAt: string | null;
};

export type PlanInput = {
  claims: PlanClaim[];
  evidence: PlanEvidence[];
  answers: PlanAnswer[];
  pages: Map<string, PlanPage>;
  /** Saved text of the proof pages of dock facts (others are not needed). */
  pageText: Map<string, string>;
  /** Claims that back an MQL, a contact status or a brief (never set aside by the clean-up). */
  usedBy: Map<string, string>;
  params: { factJoin: FactJoinParams; proofQuote: ProofQuoteParams; confidence: ConfidenceParams };
  /** The agencies' own names (rule 9.4 v4: a dock site that only repeats the agency's name is no site). */
  accountNames?: Map<string, string>;
  /** Only these split reasons / fact kinds (null: all). The owner may apply the split one reason or kind at a time. */
  splitReasons?: readonly SplitReason[] | null;
  splitTypes?: readonly ClaimType[] | null;
};

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

export type SplitPlan = {
  claimId: string;
  newKey: string;
  evidenceIds: string[];
  pageIds: string[];
  value: Record<string, unknown> | null;
  stage: string | null;
  date: { eventDate: string; precision: DatePrecision; words: string; itemId: string } | null;
  why: string;
  reasonCode: SplitReason;
};
/** Why rule 9.4 v3 keeps a page apart (the owner may apply one reason at a time). */
export const SPLIT_REASONS = ["different", "far_apart", "no_day", "undated_on_dated", "dated_on_undated", "other_month"] as const;
export type SplitReason = (typeof SPLIT_REASONS)[number];
export type MergePlan = { loserId: string; winnerId: string; key: string };
export type ArchiveEvidencePlan = { evidenceId: string; claimId: string; quote: string; pattern: string };
export type ArchiveClaimPlan = { claimId: string };
export type VendorPlan = { claimId: string; from: string; to: string; words: string | null; why: string };
export type DatePlan = { claimId: string; eventDate: string; precision: DatePrecision; words: string; itemId: string; quote: string };
export type HeldItem = { step: string; claimId: string; why: string; detail?: string };
export type LabelChange = { claimId: string; claimType: ClaimType; accountId: string | null; from: Confidence | null; to: Confidence | null; effectiveFrom: Confidence | null; effectiveTo: Confidence | null };

export type CleanupPlan = {
  splits: SplitPlan[];
  merges: MergePlan[];
  archiveEvidence: ArchiveEvidencePlan[];
  archiveClaims: ArchiveClaimPlan[];
  vendors: VendorPlan[];
  dates: DatePlan[];
  merges2: MergePlan[];
  labels: LabelChange[];
  held: HeldItem[];
  /** Facts as they would stand after every step (for the report's examples). */
  after: Map<string, SimClaim>;
};

export type SimClaim = PlanClaim & { archived: boolean; splitFrom: string | null; mergedInto: string | null };

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const QUESTION_OF: Partial<Record<ClaimType, ReviewQuestion>> = {
  dock_deployment: "dock",
  stage: "stage",
  tender: "money",
  grant: "money",
  person_role: "people",
};

/** The value fields one page's accepted suggestions gave, in the fact's own shape (null: none on that page). */
export function valueFromAnswers(claimType: ClaimType, answers: readonly PlanAnswer[]): Record<string, unknown> | null {
  const q = QUESTION_OF[claimType];
  if (!q || q === "stage") return null;
  const out: Record<string, unknown> = {};
  for (const a of answers) {
    if (a.question !== q) continue;
    const f = canonicalField(q, a.field);
    const v = answerScalar({ field: a.field, value: a.value });
    if (v === null) continue;
    if (claimType === "dock_deployment" && ["vendor", "model", "site", "count"].includes(f)) out[f] = f === "count" ? Number(v) : v;
    if (claimType === "tender" && f.startsWith("tender.")) out[f.slice(7)] = v;
    if (claimType === "grant" && f.startsWith("grant.")) out[f.slice(6)] = v;
    if (claimType === "person_role" && f === "role") out.roleTitle = v;
    if (claimType === "person_role" && (f === "proofType" || f === "championRole")) out[f] = v;
  }
  return Object.keys(out).length ? out : null;
}

const IDENTITY_KEYS: Partial<Record<ClaimType, string[]>> = {
  dock_deployment: ["vendor", "model", "site", "count"],
  tender: ["title", "reference", "deadline", "portal", "estimatedValue"],
  grant: ["programme", "amount"],
  person_role: ["roleTitle", "proofType", "championRole"],
};

/** A split-off fact's value: the fact's other fields, with its own page's values for the fields that say which fact it is. */
function splitValue(c: PlanClaim, fromPage: Record<string, unknown> | null): Record<string, unknown> | null {
  if (!fromPage) return null; // same value as the fact
  const base = { ...(c.value ?? {}) };
  delete base.merged_into;
  for (const k of IDENTITY_KEYS[c.claimType] ?? []) delete base[k];
  const schema = CLAIM_VALUE_SCHEMAS[c.claimType];
  const merged = { ...base, ...fromPage };
  if (schema.safeParse(merged).success) return merged;
  // The page left out a required field (a dock with no maker, a role with no proof type): keep the fact's own.
  const filled = { ...(c.value ?? {}), ...fromPage };
  delete filled.merged_into;
  return schema.safeParse(filled).success ? filled : null;
}

const knownVendor = (vendor: string): string => {
  const key = dockVendorKey(vendor);
  return KNOWN_DOCK_VENDORS.find((v) => dockVendorKey(v) === key) ?? vendor;
};

const heldWhy = (c: PlanClaim, fields: string[] | null): string | null => {
  if (c.override) return "evidence label set by hand";
  if (c.pendingBatch) return "added automatically, waiting for Keep or Undo";
  const locks = fields ? c.lockedFields.filter((f) => fields.includes(f)) : c.lockedFields;
  return locks.length ? `fields set by hand: ${c.lockedFields.join(", ")}` : null;
};

const monthOf = (d: string, p: DatePrecision | null) => (p === "year" ? d.slice(0, 4) : d.slice(0, 7));

// ---------------------------------------------------------------------------
// The plan
// ---------------------------------------------------------------------------

export function planCleanup(input: PlanInput): CleanupPlan {
  const held: HeldItem[] = [];
  const claims = new Map<string, SimClaim>(input.claims.map((c) => [c.id, { ...c, archived: false, splitFrom: null, mergedInto: null }]));
  // Evidence rows with the fact they would end on (null = archived).
  const evClaim = new Map<string, string | null>(input.evidence.map((e) => [e.id, e.claimId]));
  const evOf = (claimId: string) => input.evidence.filter((e) => evClaim.get(e.id) === claimId);
  const answersBy = new Map<string, PlanAnswer[]>();
  for (const a of input.answers) {
    const k = `${a.claimId}|${a.sourceItemId}`;
    answersBy.set(k, [...(answersBy.get(k) ?? []), a]);
  }
  const live = () => [...claims.values()].filter((c) => !c.archived);

  // ---- 3. form-label proofs ------------------------------------------------------------------------------------
  const archiveEvidence: ArchiveEvidencePlan[] = [];
  const archiveClaims: ArchiveClaimPlan[] = [];
  const touched = new Set<string>();
  for (const e of input.evidence) {
    const claimId = evClaim.get(e.id);
    if (!claimId) continue;
    const pattern = boilerplateMatch(e.quote, input.params.proofQuote.boilerplate);
    if (!pattern) continue;
    const c = claims.get(claimId);
    if (!c || c.archived) continue;
    const why = e.capturedVia === "manual" ? "a person added this proof by hand" : heldWhy(c, null);
    if (why) {
      held.push({ step: "labels", claimId, why, detail: e.quote.slice(0, 120) });
      continue;
    }
    archiveEvidence.push({ evidenceId: e.id, claimId, quote: e.quote, pattern });
    evClaim.set(e.id, null);
    touched.add(claimId);
  }
  for (const claimId of touched) {
    const c = claims.get(claimId);
    if (!c) continue;
    const supports = evOf(claimId).filter((e) => e.stance === "supports" && e.quote.trim());
    if (supports.length > 0) continue;
    const used = input.usedBy.get(claimId);
    if (used) {
      held.push({ step: "labels", claimId, why: `left with no proof, but it backs ${used}` });
      continue;
    }
    archiveClaims.push({ claimId });
    c.archived = true;
  }

  // ---- 1. split (rule 9.4 v3 replay) -------------------------------------------------------------------------
  const splits: SplitPlan[] = [];
  const evidenceByClaim = new Map<string, PlanEvidence[]>();
  for (const e of input.evidence) evidenceByClaim.set(e.claimId, [...(evidenceByClaim.get(e.claimId) ?? []), e]);
  for (const c of input.claims) {
    if (claims.get(c.id)?.archived) continue;
    const rows = (evidenceByClaim.get(c.id) ?? []).filter((e) => evClaim.get(e.id) === c.id);
    const pageIds = [...new Set(rows.map((e) => e.sourceItemId))];
    if (pageIds.length < 2) continue;
    type Unit = { pageId: string; first: string; rows: PlanEvidence[]; value: Record<string, unknown> | null; date: SplitPlan["date"]; day: string | null };
    const units: Unit[] = pageIds
      .map((pageId) => {
        const prs = rows.filter((e) => e.sourceItemId === pageId);
        const ans = answersBy.get(`${c.id}|${pageId}`) ?? [];
        const page = input.pages.get(pageId);
        let date: SplitPlan["date"] = null;
        if (c.dateSourceItemId === pageId && c.eventDate && c.datePrecision) {
          date = { eventDate: c.eventDate, precision: c.datePrecision, words: "", itemId: pageId };
        } else {
          const d = ans.filter((a) => a.question === "date").map((a) => ({ a, d: readAnswerDate(a.value) })).find((x) => x.d);
          if (d?.d) date = { eventDate: d.d.eventDate, precision: d.d.datePrecision, words: d.a.words, itemId: pageId };
        }
        return {
          pageId,
          first: prs.map((e) => e.createdAt).sort()[0] ?? "",
          rows: prs,
          value: valueFromAnswers(c.claimType, ans),
          date,
          day: page ? pageSeenDay(page) : null,
        };
      })
      .sort((a, b) => a.first.localeCompare(b.first));

    type Group = { units: Unit[]; value: Record<string, unknown> | null; date: SplitPlan["date"]; days: string[] };
    const groups: Group[] = [];
    const valueOf = (u: Unit) => u.value ?? c.value;
    const agency = c.accountId && input.accountNames?.get(c.accountId);
    const names = agency ? [agency] : [];
    const ctx = { params: input.params.factJoin, agencyNames: names };
    for (const u of units) {
      let target: Group | undefined;
      if (groups.length > 0) {
        if (!u.date) {
          target = groups.find(
            (g) => undatedJoinDecision(c.claimType, valueOf(u), u.day, { eventDate: g.date?.eventDate ?? null, value: g.value, proofDays: g.days }, input.params.factJoin, names).join,
          );
        } else if (c.claimType === "dock_deployment" || c.claimType === "stage") {
          const w = datedTwinWindow(u.date.eventDate, u.date.precision);
          target = w
            ? groups.find(
                (g) =>
                  g.date &&
                  g.date.eventDate >= w.from &&
                  g.date.eventDate <= w.to &&
                  datedTwinMatches(c.claimType, valueOf(u), { value: g.value, datePrecision: g.date.precision }, ctx),
              )
            : undefined;
        }
      }
      if (target) {
        target.units.push(u);
        // Rule 9.4 v4: the group's value gathers what its pages state (the first page's words win), so a later page
        // is compared with everything the fact's pages say, not only the first one.
        const more = valueOf(u);
        if (more) target.value = { ...more, ...(target.value ?? {}) };
        if (u.day) target.days.push(u.day);
      } else {
        groups.push({ units: [u], value: valueOf(u), date: u.date, days: u.day ? [u.day] : [] });
      }
    }
    if (groups.length < 2) continue;
    const splitReason = (fact: PlanClaim, g: Group, keep: Group): [SplitReason, string] => {
      const lead = g.units[0];
      if (g.date && keep.date) {
        return fact.claimType === "dock_deployment" || fact.claimType === "stage"
          ? ["other_month", "stated in another month than the fact (or a year-only date, which never joins)"]
          : ["other_month", "both dated: dated proofs join only docks and stages"];
      }
      if (g.date) return ["dated_on_undated", "dated proof; the fact has no stated date (a dated proof joins only a fact stated in the same month)"];
      // Rule 9.4 v4: an undated dock proof may join a dated dock fact, so the reason comes from the dock rule below.
      if (keep.date && !undatedJoinsDated(fact.claimType)) return ["undated_on_dated", "undated proof on a dated fact (a dated fact never takes an undated proof)"];
      const d = lead
        ? undatedJoinDecision(fact.claimType, valueOf(lead), lead.day, { eventDate: keep.date?.eventDate ?? null, value: keep.value, proofDays: keep.days }, input.params.factJoin, names)
        : null;
      if (d && !d.join && d.why === "different") return ["different", fact.claimType === "dock_deployment" ? "the page names another dock (maker, dock model or place differs)" : "the page names another fact (reference or role differs)"];
      if (d && !d.join && d.why === "no_day") return ["no_day", "a proof page has no day (no publish date, no saved date)"];
      return ["far_apart", "proof pages more than 12 months apart"];
    };
    const why0 = heldWhy(c, null);
    if (why0) {
      held.push({ step: "split", claimId: c.id, why: why0, detail: `${groups.length} facts by rule 9.4 v3` });
      continue;
    }
    // The group with the page that dates the fact stays on it, else the first page's group.
    // Rule 9.4 v4: else the group that is the fact's own dock (Tatra's Dock 3 fact keeps its Dock 3 pages).
    const stay =
      groups.find((g) => g.units.some((u) => u.pageId === c.dateSourceItemId)) ??
      (c.claimType === "dock_deployment" ? groups.find((g) => sameDock(c.value, g.value, ctx)) : undefined) ??
      groups[0];
    if (!stay) continue;
    let n = 0;
    for (const g of groups) {
      if (g === stay) continue;
      n += 1;
      const lead = g.units[0];
      if (!lead) continue;
      const value = splitValue(c, lead.value);
      const newKey = `split:${c.id}:${n}`;
      const [reasonCode, why] = splitReason(c, g, stay);
      if (input.splitReasons && !input.splitReasons.includes(reasonCode)) continue;
      if (input.splitTypes && !input.splitTypes.includes(c.claimType)) continue;
      const date = g.date && g.date.words ? g.date : null;
      splits.push({
        claimId: c.id,
        newKey,
        evidenceIds: g.units.flatMap((u) => u.rows.map((e) => e.id)),
        pageIds: g.units.map((u) => u.pageId),
        value,
        stage: null,
        date,
        why,
        reasonCode,
      });
      claims.set(newKey, {
        ...c,
        id: newKey,
        value: value ?? c.value,
        eventDate: date?.eventDate ?? null,
        datePrecision: date?.precision ?? null,
        dateSourceItemId: date?.itemId ?? null,
        confidence: "single_weak_source",
        splitFrom: c.id,
        archived: false,
        mergedInto: null,
        createdAt: lead.first,
      });
      for (const u of g.units) for (const e of u.rows) evClaim.set(e.id, newKey);
    }
  }

  // ---- 2. merge duplicates --------------------------------------------------------------------------------------
  const mergePass = (step: "merge" | "merge2"): MergePlan[] => {
    const out: MergePlan[] = [];
    const byKey = new Map<string, SimClaim[]>();
    for (const c of live()) {
      if (c.claimType !== "dock_deployment" && c.claimType !== "stage") continue;
      if (!c.accountId || !c.eventDate || !c.datePrecision || c.datePrecision === "year") continue;
      const key = [c.accountId, c.personId ?? "-", c.claimType, c.stage ?? "-", monthOf(c.eventDate, c.datePrecision)].join("|");
      byKey.set(key, [...(byKey.get(key) ?? []), c]);
    }
    for (const [key, list] of byKey) {
      if (list.length < 2) continue;
      const sorted = [...list].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      const winners: SimClaim[] = [];
      for (const c of sorted) {
        const an = c.accountId && input.accountNames?.get(c.accountId);
        const w = winners.find((x) => datedTwinMatches(c.claimType, c.value, { value: x.value, datePrecision: x.datePrecision }, { params: input.params.factJoin, agencyNames: an ? [an] : [] }));
        if (!w) {
          winners.push(c);
          continue;
        }
        const why = heldWhy(c, null) ?? heldWhy(w, null);
        if (why) {
          held.push({ step, claimId: c.id, why, detail: `duplicate of ${w.id}` });
          continue;
        }
        out.push({ loserId: c.id, winnerId: w.id, key });
        c.archived = true;
        c.mergedInto = w.id;
        for (const e of input.evidence) if (evClaim.get(e.id) === c.id) evClaim.set(e.id, w.id);
      }
    }
    return out;
  };
  const merges = mergePass("merge");

  // ---- 4. dock maker ------------------------------------------------------------------------------------------
  const vendors: VendorPlan[] = [];
  for (const c of live()) {
    if (c.claimType !== "dock_deployment") continue;
    const raw = typeof c.value?.vendor === "string" ? c.value.vendor.trim() : "";
    if (!raw || isUnknownDockVendor(raw)) continue;
    const vendor = knownVendor(raw);
    const model = typeof c.value?.model === "string" ? c.value.model : null;
    const site = typeof c.value?.site === "string" ? c.value.site : null;
    const proofs = evOf(c.id).filter((e) => e.stance === "supports");
    // Proven by a proof's own words: a dock product of this maker, or the maker named in a sentence about a dock.
    const namesVendor = (q: string) => vendorMentions(q, [vendor]).length > 0;
    const inQuote = proofs.some((e) => wordsNameMakersDock(e.quote, vendor, model) || (namesVendor(e.quote) && dockWordsIn(e.quote).length > 0));
    if (inQuote) continue;
    // Otherwise the maker sentence must be about THIS dock. The dock's own words are the proofs that do not just name
    // the maker (a maker sentence added as a second proof is what is being checked, never its own anchor).
    const own = proofs.filter((e) => !namesVendor(e.quote));
    let missingText = 0;
    let onPage: string | null = null;
    const others = new Map<string, string>();
    for (const pageId of new Set(proofs.map((e) => e.sourceItemId))) {
      const text = input.pageText.get(pageId);
      if (!text) {
        missingText += 1;
        continue;
      }
      const anchors: TextSpan[] = [];
      for (const e of own.filter((p) => p.sourceItemId === pageId)) {
        const hit = checkQuote({ pageText: text, quote: e.quote });
        if (hit.found) anchors.push({ start: hit.start, end: hit.end });
      }
      const ctx = { anchors, model, names: [site] };
      const m = dockMakerSentence(text, vendor, ctx, { dockMakerWindowChars: input.params.proofQuote.dockMakerWindowChars });
      if (m) {
        onPage = m.words;
        break;
      }
      for (const o of dockMakerMentions(text, ctx, { dockMakerWindowChars: input.params.proofQuote.dockMakerWindowChars })) {
        if (dockVendorKey(o.vendor) !== dockVendorKey(vendor) && !others.has(o.vendor)) others.set(o.vendor, o.words);
      }
    }
    if (onPage) continue;
    if (missingText > 0 && missingText === new Set(proofs.map((e) => e.sourceItemId)).size) {
      held.push({ step: "vendor", claimId: c.id, why: "no saved text to check the maker against (left as it is)" });
      continue;
    }
    const why0 = heldWhy(c, ["value"]);
    if (why0) {
      held.push({ step: "vendor", claimId: c.id, why: why0, detail: `maker ${raw} not stated about this dock` });
      continue;
    }
    const only = others.size === 1 ? [...others][0] : undefined;
    const to = only ? only[0] : DOCK_VENDOR_UNKNOWN;
    vendors.push({
      claimId: c.id,
      from: raw,
      to,
      words: only ? only[1] : null,
      why: only ? `no proof names ${raw} for this dock; its own sentence names ${only[0]}` : `no proof names ${raw} for this dock`,
    });
    c.value = { ...(c.value ?? {}), vendor: to };
  }

  // ---- 5. missing dates -----------------------------------------------------------------------------------------
  const dates: DatePlan[] = [];
  for (const c of live()) {
    if (c.eventDate) continue;
    const proofs = evOf(c.id)
      .filter((e) => e.stance === "supports" && e.quote.trim())
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    const found = proofs
      .map((e) => ({ e, d: parseStatedDate(e.quote) }))
      .flatMap((x) => ("eventDate" in x.d ? [{ e: x.e, d: x.d }] : []));
    if (found.length === 0) continue;
    const months = new Set(found.map((f) => monthOf(f.d.eventDate, f.d.precision)));
    if (months.size > 1) {
      held.push({ step: "dates", claimId: c.id, why: "its proofs state different dates; a person picks one", detail: [...months].join(", ") });
      continue;
    }
    const why0 = heldWhy(c, ["event_date"]);
    if (why0) {
      held.push({ step: "dates", claimId: c.id, why: why0 });
      continue;
    }
    const first = found[0];
    if (!first) continue;
    dates.push({ claimId: c.id, eventDate: first.d.eventDate, precision: first.d.precision, words: first.d.matched, itemId: first.e.sourceItemId, quote: first.e.quote });
    c.eventDate = first.d.eventDate;
    c.datePrecision = first.d.precision;
    c.dateSourceItemId = first.e.sourceItemId;
  }

  const merges2 = mergePass("merge2");

  // ---- 7. labels after everything --------------------------------------------------------------------------------
  const labels: LabelChange[] = [];
  for (const c of claims.values()) {
    const before = input.claims.find((x) => x.id === c.id);
    const rows = c.archived
      ? []
      : evOf(c.id).flatMap((e) => {
          const page = input.pages.get(e.sourceItemId);
          return page ? [{ sourceItemId: page.id, originItemId: page.originItemId, tier: page.tier, stance: e.stance, quote: e.quote }] : [];
        });
    const to: Confidence | null = c.archived ? null : computeConfidence(rows, input.params.confidence).label;
    const from = before ? before.confidence : null;
    const effectiveFrom = before ? (before.override ?? before.confidence) : null;
    const effectiveTo = to === null ? null : (c.override ?? to);
    if (from !== to || effectiveFrom !== effectiveTo) {
      labels.push({ claimId: c.id, claimType: c.claimType, accountId: c.accountId, from, to, effectiveFrom, effectiveTo });
    }
  }

  return { splits, merges, archiveEvidence, archiveClaims, vendors, dates, merges2, labels, held, after: claims };
}

/** Evidence ids to move for one split, in a stable order (the RPC's p_evidence_ids). */
export const splitEvidenceIds = (p: SplitPlan): string[] => [...p.evidenceIds].sort();
