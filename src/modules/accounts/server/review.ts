import "server-only";
import { cache } from "react";
import { z } from "zod";
import { DOCK_VENDOR_UNKNOWN, SOURCE_TIERS, factWhen, vendorMentions } from "@/modules/claims";
import { readSnapshot } from "@/modules/extraction/server";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import {
  agreedGroups,
  answerOriginSchema,
  canonicalField,
  conflictingGroupKeys,
  draftFromGroup,
  groupAnswerIds,
  groupAnswers,
  groupAsDisagreementFact,
  reviewGaps,
  reviewQuestionSchema,
  showValue,
  verifierVerdictSchema,
  VERIFIER_REASON_CODES,
  withAnswersAccepted,
  REVIEW_QUESTIONS,
  type AnswerGroup,
  type ReviewAnswer,
  type ReviewQuestion,
} from "../rules/answers";
import { findDisagreements } from "../rules/disagreements";
import { scoreFitIntent } from "../rules/fit-intent";
import { countryName, formatDate } from "./format";
import { getAccountClaims, getAccountCore, toDisagreementFact } from "./queries";
import { loadScoreInput, loadScoringRules } from "./scoring";
import { guessPersonName } from "../rules/person-guess";
import { REVIEW_LABELS } from "../ui/review/labels";
import type { ClaimView } from "./types";
import type {
  AgencyReviewLookup,
  EditKind,
  KnownFactView,
  ReviewAnswerView,
  ReviewGroupView,
  ReviewQueuePage,
  ScoreSnapshot,
} from "./review-types";

// The agency review screen (owner decision 10, S-local-13b): open
// `research_answer` rows for one agency, grouped into proposed facts, beside
// what is already accepted. Read-only; decisions go through review-actions.ts.

type Supabase = Awaited<ReturnType<typeof createClient>>;

export const answerRowSchema = z.object({
  id: z.uuid(),
  account_id: z.uuid(),
  person_id: z.uuid().nullable(),
  question: reviewQuestionSchema,
  field: z.string(),
  value: z.unknown(),
  words: z.string(),
  words_en: z.string().nullable().optional(),
  source_item_id: z.uuid(),
  quote_start: z.number().int().nullable().optional(),
  quote_end: z.number().int().nullable().optional(),
  group_key: z.string().nullable(),
  origin: answerOriginSchema,
  verifier_verdict: verifierVerdictSchema.nullable(),
  verifier_note: z.string().nullable(),
  verifier_reason: z.enum(VERIFIER_REASON_CODES).nullable().optional(),
  created_at: z.string(),
  source_item: z
    .object({
      url: z.string(),
      title: z.string().nullable(),
      tier: z.enum(SOURCE_TIERS),
      publish_date: z.string().nullable(),
      fetched_at: z.string(),
      language: z.string().nullable().optional(),
    })
    .nullable(),
});

export const ANSWER_COLUMNS =
  "id, account_id, person_id, question, field, value, words, words_en, source_item_id, quote_start, quote_end, group_key, origin, verifier_verdict, verifier_note, verifier_reason, created_at, source_item(url, title, tier, publish_date, fetched_at, language)";

export function toAnswer(r: Omit<z.infer<typeof answerRowSchema>, "account_id">): ReviewAnswer {
  const si = r.source_item;
  return {
    id: r.id,
    question: r.question,
    field: r.field,
    value: r.value,
    words: r.words,
    wordsEnglish: r.words_en ?? null,
    sourceItemId: r.source_item_id,
    personId: r.person_id,
    groupKey: r.group_key,
    origin: r.origin,
    verdict: r.verifier_verdict,
    verifierNote: r.verifier_note,
    verifierReason: r.verifier_reason ?? null,
    createdAt: r.created_at,
    page: si
      ? {
          title: si.title,
          url: si.url,
          tier: si.tier,
          seenDate: si.publish_date ?? si.fetched_at.slice(0, 10),
          seenFromPublishDate: si.publish_date !== null,
          language: si.language ?? null,
        }
      : null,
  };
}

/** Open answers of one agency (≤ 1000, oldest first). */
export async function loadOpenAnswers(supabase: Supabase, accountId: string, ids?: string[]): Promise<ReviewAnswer[]> {
  // Contact status suggestions (reader v4) are confirmed on the Contact record, not here (S-local-43).
  let query = supabase.from("research_answer").select(ANSWER_COLUMNS).eq("account_id", accountId).eq("status", "proposed").neq("field", "contact_status");
  if (ids) query = query.in("id", ids);
  const { data, error } = await query.order("created_at").limit(1000);
  if (error) throw new Error(`Could not load answers: ${error.message}`);
  return z.array(answerRowSchema).parse(data).map(toAnswer);
}

/**
 * The account's open answers, once per request: the review screen reads them for its page groups and again for the
 * fact groups (`getAccountFactGroups`). React `cache` dedupes within one render; outside a render it just calls through.
 */
export const openAnswersOf = cache(async (accountId: string): Promise<ReviewAnswer[]> => loadOpenAnswers(await createClient(), accountId));

/** The vendors a saved page names, once per page per request (snapshot reads are the slow part of the screen). */
const vendorsInSnapshot = cache(async (snapshotPath: string | null): Promise<string[]> => {
  try {
    const text = await readSnapshot(await createClient(), snapshotPath);
    return text ? vendorMentions(text).map((m) => m.vendor) : [];
  } catch {
    return []; // unreadable page: only Unknown is offered
  }
});

// ---------------------------------------------------------------------------
// The screen
// ---------------------------------------------------------------------------

const QUESTION_CLAIM_TYPES: Record<Exclude<ReviewQuestion, "date">, string[]> = {
  dock: ["dock_deployment"],
  stage: ["stage"],
  money: ["tender", "grant"],
  people: ["person_role"],
};

const EDIT_KIND: Record<string, EditKind> = {
  count: "number",
  stage: "stage",
  date: "date",
  "tender.deadline": "date",
  proofType: "proofType",
  championRole: "championRole",
};

/** Fields a person may fix, per question (filled with what the answers say). */
const EDITABLE_FIELDS: Record<ReviewQuestion, string[]> = {
  dock: ["vendor", "model", "count", "site"],
  stage: ["stage"],
  money: [],
  people: ["role", "proofType"],
  date: [],
};

export function summaryOf(g: AnswerGroup, personName: string | null): string {
  const values = Object.values(g.fields).map(String);
  if (g.question === "people") return [personName ?? "Someone not matched yet", ...values.slice(0, 1)].join(" · ");
  if (g.question === "date" && g.date) return showValue("date", g.date);
  const base = values.join(" · ") || "an answer";
  return g.date ? `${base} · ${showValue("date", g.date)}` : base;
}

function answerView(a: ReviewAnswer): ReviewAnswerView {
  return {
    id: a.id,
    field: canonicalField(a.question, a.field),
    value: showValue(a.question, a),
    words: a.words,
    wordsEnglish: a.wordsEnglish ?? null,
    verdict: a.verdict,
    verifierNote: a.verifierNote,
    verifierReason: a.verifierReason ?? null,
    origin: a.origin,
  };
}

export function groupView(
  g: AnswerGroup,
  conflicts: Set<string>,
  agreed: Set<string>,
  personNames: Map<string, string>,
  markedPeople: Map<string, string[]>,
  pageVendors: Map<string, string[]> = new Map(),
): ReviewGroupView {
  const draft = draftFromGroup(g);
  const personName = g.personId ? (personNames.get(g.personId) ?? null) : null;
  const fields = g.question === "money" ? Object.keys(g.fields) : EDITABLE_FIELDS[g.question];
  const editable: ReviewGroupView["editable"] = fields.map((field) => ({
    field,
    value: field === "proofType" ? String(g.fields[field] ?? "named_in_case_study") : String(g.fields[field] ?? ""),
    kind: EDIT_KIND[field] ?? "text",
  }));
  // Dock vendor: the vendor in the words (if any), vendors the page names, and Unknown.
  const vendorEdit = g.question === "dock" ? editable.find((e) => e.field === "vendor") : undefined;
  if (vendorEdit) {
    vendorEdit.kind = "vendor";
    vendorEdit.options = [...new Set([...(vendorEdit.value ? [vendorEdit.value] : []), ...(pageVendors.get(g.sourceItemId) ?? []), DOCK_VENDOR_UNKNOWN])];
  }
  if (g.date) editable.push({ field: "date", value: showValue("date", g.date), kind: "date" });
  return {
    key: g.key,
    question: g.question,
    summary: summaryOf(g, personName),
    answers: g.answers.map(answerView),
    date: g.date ? answerView(g.date) : null,
    page: g.page
      ? {
          title: g.page.title ?? g.page.url,
          url: g.page.url,
          // Opens the saved page at the first answer's words (R1: the live highlight).
          href: `/pages/${g.sourceItemId}?answer=${g.answers[0]?.id ?? g.date?.id ?? ""}`,
          tier: g.page.tier,
          seen: g.page.seenDate
            ? factWhen({ eventDate: null, datePrecision: null, seenDate: g.page.seenDate, seenFromPublishDate: g.page.seenFromPublishDate })
            : null,
          sourceItemId: g.sourceItemId,
          english: /^en\b/i.test(g.page.language ?? ""),
        }
      : null,
    origin: g.origin,
    verdict: g.verdict,
    personId: g.personId,
    personName,
    personGuess:
      g.question === "people" && !g.personId
        ? guessPersonName({ words: g.answers.map((a) => a.words), role: typeof g.fields.role === "string" ? g.fields.role : null, markedNames: markedPeople.get(g.sourceItemId) ?? [] })
        : null,
    answerIds: groupAnswerIds(g),
    blocker: draft.ok
      ? null
      : {
          problem: draft.problem,
          // A dock with no vendor in its words: point to the Vendor picker instead of the schema's wording.
          message: g.question === "dock" && draft.problem === "bad_value" && !g.fields.vendor ? REVIEW_LABELS.vendorMissing : draft.message,
        },
    dateLeftOpen: draft.ok ? draft.dateLeftOpen : false,
    conflict: conflicts.has(g.key),
    agreed: agreed.has(g.key),
    editable,
  };
}

function knownView(c: ClaimView): KnownFactView {
  return { id: c.id, sentence: c.sentence, when: c.when, confidence: c.confidence, disputed: c.disputed };
}

function snapshot(s: { fit: number; intent: number; tier: 1 | 2 | 3 }): ScoreSnapshot {
  return { tier: s.tier, fit: s.fit, intent: s.intent };
}

/** Person names marked on these pages (any resolution but dismissed), for the Who leads pre-fill. */
export async function markedPeopleOf(supabase: Supabase, itemIds: string[]): Promise<Map<string, string[]>> {
  const out = new Map<string, string[]>();
  if (itemIds.length === 0) return out;
  const { data } = await supabase.from("mention").select("source_item_id, raw_text").eq("entity_kind", "person").neq("resolution", "dismissed").in("source_item_id", itemIds.slice(0, 200)).limit(1000);
  for (const m of data ?? []) if (m.source_item_id) out.set(m.source_item_id, [...(out.get(m.source_item_id) ?? []), m.raw_text]);
  return out;
}

/** Vendors each dock suggestion's saved page names (the Vendor picker; owner, 3 Nov 2026). At most 20 pages. */
export async function pageVendorsOf(supabase: Supabase, itemIds: string[]): Promise<Map<string, string[]>> {
  const out = new Map<string, string[]>();
  if (itemIds.length === 0) return out;
  const { data } = await supabase.from("source_item").select("id, snapshot_path").in("id", itemIds.slice(0, 20));
  await Promise.all(
    (data ?? []).map(async (row) => {
      out.set(row.id, await vendorsInSnapshot(row.snapshot_path ?? null));
    }),
  );
  return out;
}

export async function personNamesOf(supabase: Supabase, ids: string[]): Promise<Map<string, string>> {
  if (ids.length === 0) return new Map();
  const { data, error } = await supabase.from("person").select("id, full_name").in("id", ids.slice(0, 200));
  if (error) throw new Error(`Could not load people: ${error.message}`);
  return new Map(z.array(z.object({ id: z.uuid(), full_name: z.string() })).parse(data).map((p) => [p.id, p.full_name]));
}

/** Everything the agency review screen shows. */
/**
 * What both the review screen and the fact groups (`getAccountFactGroups`) start from, once per request: the account,
 * its facts, its open answers grouped per page, the disagreements, and the names / vendors the group views need.
 */
export const reviewBaseOf = cache(async (accountId: string) => {
  // Facts and answers need only the id: start them with the account (each query is a network round trip).
  const early = Promise.all([getAccountClaims(accountId), openAnswersOf(accountId)]);
  early.catch(() => undefined); // awaited below; a lookup that ends early must not leave it unhandled
  const lookup = await getAccountCore(accountId);
  if (lookup.status !== "found") return { found: false as const, lookup };
  const account = lookup.account;
  const supabase = await createClient();
  const [claims, answers] = account.id === accountId ? await early : await Promise.all([getAccountClaims(account.id), openAnswersOf(account.id)]);
  const groups = groupAnswers(answers);
  const facts = claims.map(toDisagreementFact);
  const conflicts = conflictingGroupKeys(groups, facts, account.anchorClaimId);
  const agreed = new Set(agreedGroups(groups, conflicts).map((g) => g.key));
  const [personNames, markedPeople, pageVendors] = await Promise.all([
    personNamesOf(supabase, [...new Set(groups.flatMap((g) => (g.personId ? [g.personId] : [])))]),
    markedPeopleOf(supabase, [...new Set(groups.filter((g) => g.question === "people" && !g.personId).map((g) => g.sourceItemId))]),
    pageVendorsOf(supabase, [...new Set(groups.filter((g) => g.question === "dock").map((g) => g.sourceItemId))]),
  ]);
  return { found: true as const, lookup, account, supabase, claims, answers, groups, facts, conflicts, agreed, personNames, markedPeople, pageVendors };
});

export const getAgencyReview = cache(async (accountId: string): Promise<AgencyReviewLookup> => {
  // The score inputs need only the id: load them beside the review base, not after it (each query is a round trip,
  // ~180 ms from the dev laptop to the dev database, 18 Nov 2026).
  const scoreLoad = createClient().then((c) => Promise.all([loadScoreInput(c, accountId), loadScoringRules(c)]));
  scoreLoad.catch(() => undefined); // awaited below; a lookup that ends early must not leave it unhandled
  const base = await reviewBaseOf(accountId);
  if (!base.found) return base.lookup;
  const { account, supabase, claims, answers, groups, facts, conflicts, agreed, personNames, markedPeople, pageVendors } = base;

  const questions = REVIEW_QUESTIONS.map((question) => {
    const known =
      question === "date"
        ? claims.filter((c) => c.when && c.claimType !== "person_role").map(knownView)
        : claims.filter((c) => QUESTION_CLAIM_TYPES[question].includes(c.claimType)).map(knownView);
    return {
      question,
      known,
      groups: groups.filter((g) => g.question === question).map((g) => groupView(g, conflicts, agreed, personNames, markedPeople, pageVendors)),
    };
  });

  const pseudo = groups.flatMap((g) => {
    const f = groupAsDisagreementFact(g, account.name, formatDate(g.page?.seenDate ?? null));
    return f ? [f] : [];
  });
  const contradictions = findDisagreements({ facts: [...facts, ...pseudo], provenStageFactId: account.anchorClaimId });

  const gaps = reviewGaps(
    claims.map((c) => ({
      claimType: c.claimType,
      statedDate: c.eventDateIso,
      dockVendor: c.dock?.vendor ?? null,
      proofPageIds: c.proof.filter((p) => p.stance === "supports").map((p) => p.sourceId),
    })),
    groups,
  );

  let impact: { before: ScoreSnapshot; after: ScoreSnapshot } | null = null;
  const [loaded, rules] = account.id === accountId ? await scoreLoad : await Promise.all([loadScoreInput(supabase, account.id), loadScoringRules(supabase)]);
  if (loaded) {
    const today = new Date();
    const before = scoreFitIntent(loaded.input, today, rules.params);
    const after = scoreFitIntent(withAnswersAccepted(loaded.input, groups), today, rules.params);
    impact = { before: snapshot(before), after: snapshot(after) };
  }

  return {
    status: "found",
    review: {
      account: {
        id: account.id,
        name: account.name,
        countryName: account.countryName,
        researchStatus: account.researchStatus,
        researchedOn: account.researchedOn,
      },
      questions,
      contradictions,
      gaps,
      impact,
      openCount: answers.length,
    },
  };
});

// ---------------------------------------------------------------------------
// Review queue (rendered by the To do module)
// ---------------------------------------------------------------------------

export const REVIEW_QUEUE_PAGE_SIZE = 50;

const queueRowSchema = z.object({
  account_id: z.uuid(),
  canonical_name: z.string(),
  country_code: z.string().nullable(),
  open_answers: z.number().int(),
  lead_answers: z.number().int(),
  flagged_answers: z.number().int(),
  oldest_at: z.string(),
});

/**
 * Agencies with open answers, ranked: answers that can make a lead (docks,
 * stage) first, then flagged answers, then the oldest. Paged (≤ 50 per page).
 */
/**
 * The account to review after this one: the Review queue's first other account in the same order ("most"), in the
 * Scope country (null = all). Null when no other account has AI suggestions pending review.
 */
export async function nextReviewAccount(currentId: string, country: string | null): Promise<{ accountId: string; name: string } | null> {
  await requireUser();
  const supabase = await createClient();
  let q = supabase.from("v_review_queue").select("account_id, canonical_name").neq("account_id", currentId);
  if (country && /^[A-Z]{2}$/.test(country)) q = q.eq("country_code", country);
  const { data, error } = await q
    .order("open_answers", { ascending: false })
    .order("lead_answers", { ascending: false })
    .order("flagged_answers", { ascending: false })
    .order("oldest_at", { ascending: true })
    .order("account_id")
    .limit(1);
  if (error) throw new Error(`Could not find the next account to review: ${error.message}`);
  const r = z.array(z.object({ account_id: z.uuid(), canonical_name: z.string() })).parse(data ?? [])[0];
  return r ? { accountId: r.account_id, name: r.canonical_name } : null;
}

export async function listReviewQueue({
  page = 1,
  country = null,
  sort = "lead",
}: {
  page?: number;
  /** ISO-2 scope (V7 Scope menu); null = every country. */
  country?: string | null;
  /** "lead" (default): lead answers first; "most": accounts with the most suggestions first (V7 Review queue). */
  sort?: "lead" | "most";
} = {}): Promise<ReviewQueuePage> {
  await requireUser();
  const p = z.number().int().min(1).max(10_000).catch(1).parse(page);
  const supabase = await createClient();
  const from = (p - 1) * REVIEW_QUEUE_PAGE_SIZE;
  let q = supabase
    .from("v_review_queue")
    .select("account_id, canonical_name, country_code, open_answers, lead_answers, flagged_answers, oldest_at", { count: "exact" });
  if (country && /^[A-Z]{2}$/.test(country)) q = q.eq("country_code", country);
  if (sort === "most") q = q.order("open_answers", { ascending: false });
  const { data, error, count } = await q
    .order("lead_answers", { ascending: false })
    .order("flagged_answers", { ascending: false })
    .order("oldest_at", { ascending: true })
    .order("account_id")
    .range(from, from + REVIEW_QUEUE_PAGE_SIZE - 1);
  if (error && error.code !== "PGRST103") throw new Error(`Could not load the review list: ${error.message}`);
  const rows = error ? [] : z.array(queueRowSchema).parse(data);
  return {
    rows: rows.map((r) => ({
      accountId: r.account_id,
      name: r.canonical_name,
      countryCode: r.country_code,
      countryName: countryName(r.country_code),
      openAnswers: r.open_answers,
      leadAnswers: r.lead_answers,
      flaggedAnswers: r.flagged_answers,
      oldestAt: r.oldest_at,
      oldest: formatDate(r.oldest_at),
    })),
    total: count ?? rows.length,
    page: p,
    pageSize: REVIEW_QUEUE_PAGE_SIZE,
  };
}
