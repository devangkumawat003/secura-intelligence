import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { selectIn } from "@/shared/paging";
import { computeConfidence, DEFAULT_CONFIDENCE_PARAMS } from "../../rules/confidence";
import { factSentence, proofExplanation } from "../../rules/fact-words";
import { factWhen } from "../../rules/fact-when";
import { CLAIM_TYPES, CONFIDENCE_LABELS, DATE_PRECISIONS, DFR_STAGES, SOURCE_TIERS, STANCES } from "../../rules/vocab";
import { loadTeam, typeLabel } from "./claim-page";
import { formatDate } from "./format";
import { CLAIM_STATUSES, type FactsToCheckResult, type SignalListResult, type SignalParams, type SignalRow } from "./types";

// Facts to check (v_signal_queue): facts with no owner or not checked yet,
// oldest first, ≤ 100 per page. Each row carries its plain sentence and the
// "what would make this proven" line.

const MANUAL_LINE = "An approver set this status by hand, not the sources.";

export const SIGNALS_PAGE_SIZE = 100;

const first = (v: unknown) => (Array.isArray(v) ? v[0] : v);
const flag = z.preprocess((v) => first(v) === "1", z.boolean());

const paramsSchema = z.object({
  type: z.preprocess(first, z.enum(CLAIM_TYPES).nullable().catch(null)).default(null),
  confidence: z.preprocess(first, z.enum(CONFIDENCE_LABELS).nullable().catch(null)).default(null),
  unassigned: flag,
  disputed: flag,
  page: z.preprocess(first, z.coerce.number().int().min(1).max(10_000).catch(1)).default(1),
});

/** Parse `/signals` search params; bad values fall back to defaults. */
export function parseSignalParams(raw: Record<string, string | string[] | undefined>): SignalParams {
  return paramsSchema.parse(raw);
}

const rowSchema = z.object({
  claim_id: z.uuid(),
  claim_type: z.enum(CLAIM_TYPES),
  stage: z.enum(DFR_STAGES).nullable(),
  event_date: z.string().nullable(),
  date_precision: z.enum(DATE_PRECISIONS).nullable(),
  confidence: z.enum(CONFIDENCE_LABELS),
  is_manual: z.boolean(),
  disputed: z.boolean(),
  status: z.enum(CLAIM_STATUSES),
  owner_user_id: z.uuid().nullable(),
  next_action: z.string().nullable(),
  due_date: z.string().nullable(),
  age_days: z.number().int(),
  value: z.unknown(),
  subject_account_id: z.uuid().nullable(),
  account_name: z.string().nullable(),
  person_name: z.string().nullable(),
  evidence_count: z.number().int(),
  supporting_origins: z.number().int(),
  contradicting_count: z.number().int(),
  has_ai_evidence: z.boolean(),
});
const COLUMNS =
  "claim_id, claim_type, stage, event_date, date_precision, value, confidence, is_manual, disputed, status, owner_user_id, next_action, due_date, age_days, subject_account_id, account_name, person_name, evidence_count, supporting_origins, contradicting_count, has_ai_evidence";

export async function listSignals(params: SignalParams): Promise<SignalListResult> {
  const session = await requireUser();
  const supabase = await createClient();

  const run = (page: number) => {
    let q = supabase.from("v_signal_queue").select(COLUMNS, { count: "exact" });
    if (params.type) q = q.eq("claim_type", params.type);
    if (params.confidence) q = q.eq("confidence", params.confidence);
    if (params.unassigned) q = q.is("owner_user_id", null);
    if (params.disputed) q = q.eq("disputed", true);
    const from = (page - 1) * SIGNALS_PAGE_SIZE;
    return q.order("created_at").order("claim_id").range(from, from + SIGNALS_PAGE_SIZE - 1);
  };

  let page = params.page;
  let result = await run(page);
  if (result.error?.code === "PGRST103" && page > 1) {
    page = 1;
    result = await run(page);
  }
  if (result.error) throw new Error(`Could not load the facts to check: ${result.error.message}`);

  const rows = await toSignalRows(z.array(rowSchema).parse(result.data));

  return {
    rows,
    total: result.count ?? rows.length,
    page,
    pageSize: SIGNALS_PAGE_SIZE,
    isFiltered: Boolean(params.type || params.confidence || params.unassigned || params.disputed),
    viewerId: session.id,
  };
}

type Row = z.infer<typeof rowSchema>;

const proofRowSchema = z.object({
  claim_id: z.uuid(),
  stance: z.enum(STANCES),
  quote: z.string(),
  source_item: z.object({ id: z.uuid(), origin_item_id: z.uuid().nullable(), tier: z.enum(SOURCE_TIERS) }),
});

/** Sentence, proof line and display fields for a page of queue rows. */
async function toSignalRows(rows: Row[]): Promise<SignalRow[]> {
  if (rows.length === 0) return [];
  const supabase = await createClient();
  const ids = rows.map((r) => r.claim_id);
  const [{ names }, proofRes, datesRes] = await Promise.all([
    loadTeam(),
    selectIn(ids, (chunk, from, to) => supabase.from("claim_evidence").select("claim_id, stance, quote, source_item(id, origin_item_id, tier)").in("claim_id", chunk).order("id").range(from, to), { what: "the proof for these facts", cap: 50_000 }).then(
      (data) => ({ data, error: null }),
      (e: unknown) => ({ data: null, error: { message: e instanceof Error ? e.message : String(e) } }),
    ),
    supabase.from("v_claim_dates").select("claim_id, seen_date, seen_from_publish_date").in("claim_id", ids),
  ]);
  if (datesRes.error) throw new Error(`Could not load when these facts were seen: ${datesRes.error.message}`);
  const seenByClaim = new Map(
    z
      .array(z.object({ claim_id: z.uuid(), seen_date: z.string().nullable(), seen_from_publish_date: z.boolean().nullable() }))
      .parse(datesRes.data ?? [])
      .map((d) => [d.claim_id, d]),
  );
  if (proofRes.error) throw new Error(`Could not load the proof for these facts: ${proofRes.error.message}`);
  const proofByClaim = new Map<string, z.infer<typeof proofRowSchema>[]>();
  for (const p of z.array(proofRowSchema).parse(proofRes.data)) {
    const list = proofByClaim.get(p.claim_id) ?? [];
    list.push(p);
    proofByClaim.set(p.claim_id, list);
  }

  return rows.map((r) => {
    const computed = computeConfidence(
      (proofByClaim.get(r.claim_id) ?? []).map((p) => ({
        sourceItemId: p.source_item.id,
        originItemId: p.source_item.origin_item_id,
        tier: p.source_item.tier,
        stance: p.stance,
        quote: p.quote,
      })),
      DEFAULT_CONFIDENCE_PARAMS,
    );
    return {
      claimId: r.claim_id,
      sentence: factSentence({
        claimType: r.claim_type,
        accountName: r.account_name,
        personName: r.person_name,
        stage: r.stage,
        eventDate: null, // "when" is its own line (factWhen)
        datePrecision: null,
        value: z.record(z.string(), z.unknown()).catch({}).parse(r.value ?? {}),
      }),
      proofLine: r.is_manual
        ? MANUAL_LINE
        : proofExplanation({
            label: r.confidence,
            disputed: r.disputed,
            supportingOrigins: computed.supportingOrigins,
            strongOriginsToConfirm: DEFAULT_CONFIDENCE_PARAMS.strongOriginsToConfirm,
          }),
      claimType: r.claim_type,
      typeLabel: typeLabel(r.claim_type),
      stage: r.stage,
      when: factWhen({
        eventDate: r.event_date,
        datePrecision: r.date_precision,
        seenDate: seenByClaim.get(r.claim_id)?.seen_date ?? null,
        seenFromPublishDate: seenByClaim.get(r.claim_id)?.seen_from_publish_date ?? false,
        kind: r.claim_type === "stage" ? "stage" : "other",
      }),
      confidence: r.confidence,
      isManual: r.is_manual,
      disputed: r.disputed,
      status: r.status,
      account: r.subject_account_id ? { id: r.subject_account_id, name: r.account_name ?? "Organisation" } : null,
      personName: r.person_name,
      evidenceCount: r.evidence_count,
      supportingOrigins: r.supporting_origins,
      contradictingCount: r.contradicting_count,
      hasAiEvidence: r.has_ai_evidence,
      ageDays: r.age_days,
      ownerId: r.owner_user_id,
      ownerName: r.owner_user_id ? (names.get(r.owner_user_id) ?? "Someone") : null,
      nextAction: r.next_action,
      dueDate: formatDate(r.due_date),
    };
  });
}

/** ③ Check facts on the To do page: the oldest `limit` facts to check, and how many wait in total. */
export async function listFactsToCheck(limit: number): Promise<FactsToCheckResult> {
  await requireUser();
  const supabase = await createClient();
  const size = Math.max(1, Math.min(100, Math.trunc(limit)));
  const { data, error, count } = await supabase
    .from("v_signal_queue")
    .select(COLUMNS, { count: "exact" })
    .order("created_at")
    .order("claim_id")
    .range(0, size - 1);
  if (error) throw new Error(`Could not load the facts to check: ${error.message}`);
  const rows = await toSignalRows(z.array(rowSchema).parse(data));
  return { rows, total: count ?? rows.length };
}
