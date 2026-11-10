import "server-only";
import { z } from "zod";
import { checkQuote } from "@/modules/extraction";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { STANCE_WORDS } from "@/shared/ui/words";
import { factSentence } from "../../rules/fact-words";
import { CLAIM_TYPES, CONFIDENCE_LABELS, DATE_PRECISIONS, DFR_STAGES, STANCES } from "../../rules/vocab";
import { sanitizeSearch } from "./errors";
import type { ClaimOption, PageEvidence, PageEvidenceHighlight, PageQuoteContext, SubjectOption } from "./types";

// Read-only queries for the quote → claim panel on a saved page (P5, PRD 6.6
// step 6). Each checks the session; rows are Zod-parsed. Writes: actions.ts.

type Supabase = Awaited<ReturnType<typeof createClient>>;

export const CLAIM_COLUMNS =
  "id, claim_type, subject_account_id, subject_person_id, stage, event_date, date_precision, confidence, confidence_override, disputed, status, created_at, value";

const claimRowSchema = z.object({
  id: z.uuid(),
  claim_type: z.enum(CLAIM_TYPES),
  subject_account_id: z.uuid().nullable(),
  subject_person_id: z.uuid().nullable(),
  stage: z.enum(DFR_STAGES).nullable(),
  event_date: z.string().nullable(),
  date_precision: z.enum(DATE_PRECISIONS).nullable(),
  confidence: z.enum(CONFIDENCE_LABELS),
  confidence_override: z.enum(CONFIDENCE_LABELS).nullable(),
  disputed: z.boolean(),
  status: z.string(),
  created_at: z.string(),
  value: z.record(z.string(), z.unknown()).nullable().catch(null),
});
type ClaimRow = z.infer<typeof claimRowSchema>;

const LINKED = ["linked", "created", "auto_linked"] as const;
const SEARCH_LIMIT = 20;
const CLAIM_LIMIT = 50;

const uniq = (values: (string | null)[]) => [...new Set(values.filter((v): v is string => !!v))];

export async function namesFor(supabase: Supabase, accountIds: string[], personIds: string[]) {
  const [accounts, people] = await Promise.all([
    accountIds.length
      ? supabase.from("account").select("id, canonical_name").in("id", accountIds)
      : Promise.resolve({ data: [], error: null }),
    personIds.length ? supabase.from("person").select("id, full_name").in("id", personIds) : Promise.resolve({ data: [], error: null }),
  ]);
  if (accounts.error) throw new Error(`Could not load organisations: ${accounts.error.message}`);
  if (people.error) throw new Error(`Could not load people: ${people.error.message}`);
  return {
    account: new Map((accounts.data ?? []).map((a) => [a.id, a.canonical_name])),
    person: new Map((people.data ?? []).map((p) => [p.id, p.full_name])),
  };
}

/** Raw claim rows → options with subject names (one name lookup per call). */
export async function toClaimOptions(supabase: Supabase, data: unknown[]): Promise<ClaimOption[]> {
  const rows = z.array(claimRowSchema).parse(data);
  const names = await namesFor(
    supabase,
    uniq(rows.map((r) => r.subject_account_id)),
    uniq(rows.map((r) => r.subject_person_id)),
  );
  return rows.map((r: ClaimRow) => ({
    id: r.id,
    claimType: r.claim_type,
    accountName: r.subject_account_id ? (names.account.get(r.subject_account_id) ?? "Organisation") : null,
    personName: r.subject_person_id ? (names.person.get(r.subject_person_id) ?? "Person") : null,
    stage: r.stage,
    eventDate: r.event_date,
    datePrecision: r.date_precision,
    confidence: r.confidence_override ?? r.confidence,
    isManual: r.confidence_override !== null,
    disputed: r.disputed,
    status: r.status,
    createdAt: r.created_at,
    value: r.value ?? {},
  }));
}

/** Non-archived claims about any of these organisations or people, newest first. */
export async function claimsAbout(
  supabase: Supabase,
  accountIds: string[],
  personIds: string[],
  limit = CLAIM_LIMIT,
): Promise<ClaimOption[]> {
  const filters = [
    accountIds.length ? `subject_account_id.in.(${accountIds.join(",")})` : null,
    personIds.length ? `subject_person_id.in.(${personIds.join(",")})` : null,
  ].filter(Boolean);
  if (filters.length === 0) return [];
  const { data, error } = await supabase
    .from("claim")
    .select(CLAIM_COLUMNS)
    .neq("status", "archived")
    .or(filters.join(","))
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Could not load claims: ${error.message}`);
  return toClaimOptions(supabase, data ?? []);
}

/** Organisations (kind = account) or people whose name contains `q` (≤ 20, not merged away). */
export async function searchSubjectsQuery(supabase: Supabase, kind: "account" | "person", q: string): Promise<SubjectOption[]> {
  const term = sanitizeSearch(q);
  if (term.length < 2) return [];
  if (kind === "account") {
    const { data, error } = await supabase
      .from("account")
      .select("id, canonical_name, native_name, country_code, kind")
      .is("merged_into_id", null)
      .or(`canonical_name.ilike.*${term}*,native_name.ilike.*${term}*`)
      .order("canonical_name")
      .limit(SEARCH_LIMIT);
    if (error) throw new Error(`Organisation search failed: ${error.message}`);
    return (data ?? []).map((a) => ({
      id: a.id,
      name: a.canonical_name,
      detail: [a.native_name && a.native_name !== a.canonical_name ? a.native_name : null, a.country_code, a.kind]
        .filter(Boolean)
        .join(" · ") || null,
    }));
  }
  const { data, error } = await supabase
    .from("person")
    .select("id, full_name, native_name, country_code")
    .is("merged_into_id", null)
    .or(`full_name.ilike.*${term}*,native_name.ilike.*${term}*`)
    .order("full_name")
    .limit(SEARCH_LIMIT);
  if (error) throw new Error(`People search failed: ${error.message}`);
  return (data ?? []).map((p) => ({
    id: p.id,
    name: p.full_name,
    detail: [p.native_name && p.native_name !== p.full_name ? p.native_name : null, p.country_code].filter(Boolean).join(" · ") || null,
  }));
}

/** Claims whose organisation or person name contains `q` (≤ 20, non-archived). */
export async function searchClaimsQuery(supabase: Supabase, q: string): Promise<ClaimOption[]> {
  const [accounts, people] = await Promise.all([searchSubjectsQuery(supabase, "account", q), searchSubjectsQuery(supabase, "person", q)]);
  return claimsAbout(
    supabase,
    accounts.map((a) => a.id),
    people.map((p) => p.id),
    SEARCH_LIMIT,
  );
}

// ---------------------------------------------------------------------------
// Page context: linked records, their claims, evidence quoted from this page
// ---------------------------------------------------------------------------

const evidenceRowSchema = z.object({
  id: z.uuid(),
  claim_id: z.uuid(),
  quote: z.string(),
  quote_prefix: z.string().nullable(),
  quote_suffix: z.string().nullable(),
  quote_translation: z.string().nullable(),
  stance: z.enum(STANCES),
  captured_via: z.enum(["manual", "ai_extract"]),
  created_at: z.string(),
});

const EVIDENCE_LIMIT = 500;

/**
 * Everything the quote panel needs for one saved page: organisations and
 * people linked from its mentions, claims about them, and the evidence
 * already quoted from this page (located in the snapshot with checkQuote).
 */
export async function getPageQuoteContext(itemId: string, snapshotText: string | null): Promise<PageQuoteContext> {
  await requireUser();
  const supabase = await createClient();

  const [mentions, evidenceRes] = await Promise.all([
    supabase
      .from("mention")
      .select("resolved_account_id, resolved_person_id")
      .eq("source_item_id", itemId)
      .in("resolution", [...LINKED])
      .limit(1000),
    supabase
      .from("claim_evidence")
      .select("id, claim_id, quote, quote_prefix, quote_suffix, quote_translation, stance, captured_via, created_at")
      .eq("source_item_id", itemId)
      .order("created_at", { ascending: true })
      .limit(EVIDENCE_LIMIT),
  ]);
  if (mentions.error) throw new Error(`Could not load linked records: ${mentions.error.message}`);
  if (evidenceRes.error) throw new Error(`Could not load evidence: ${evidenceRes.error.message}`);

  const accountIds = uniq((mentions.data ?? []).map((m) => m.resolved_account_id));
  const personIds = uniq((mentions.data ?? []).map((m) => m.resolved_person_id));
  const evidenceRows = z.array(evidenceRowSchema).parse(evidenceRes.data ?? []);

  const evidenceClaimIds = uniq(evidenceRows.map((e) => e.claim_id));
  const [names, claims, evidenceClaimsRes] = await Promise.all([
    namesFor(supabase, accountIds, personIds),
    claimsAbout(supabase, accountIds, personIds),
    evidenceClaimIds.length
      ? supabase.from("claim").select(CLAIM_COLUMNS).in("id", evidenceClaimIds)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (evidenceClaimsRes.error) throw new Error(`Could not load claims: ${evidenceClaimsRes.error.message}`);
  const evidenceClaims = new Map((await toClaimOptions(supabase, evidenceClaimsRes.data ?? [])).map((c) => [c.id, c]));

  const evidence: PageEvidence[] = evidenceRows.map((e) => {
    let range: PageEvidence["range"] = null;
    if (snapshotText) {
      const hit = checkQuote({
        pageText: snapshotText,
        quote: e.quote,
        prefix: e.quote_prefix ?? undefined,
        suffix: e.quote_suffix ?? undefined,
      });
      if (hit.found) range = { start: hit.start, end: hit.end };
    }
    return {
      id: e.id,
      claimId: e.claim_id,
      quote: e.quote,
      stance: e.stance,
      capturedVia: e.captured_via,
      translation: e.quote_translation,
      createdAt: e.created_at,
      claim: evidenceClaims.get(e.claim_id) ?? null,
      range,
    };
  });

  return {
    accounts: accountIds.map((id) => ({ id, name: names.account.get(id) ?? "Organisation", detail: "Linked on this page" })),
    people: personIds.map((id) => ({ id, name: names.person.get(id) ?? "Person", detail: "Linked on this page" })),
    claims,
    evidence,
  };
}

/** Proof on this page → underlines in the page text (agrees / disagrees). */
export function evidenceHighlights(evidence: readonly PageEvidence[]): PageEvidenceHighlight[] {
  return evidence.flatMap((e) => {
    if (!e.range) return [];
    const sentence = e.claim ? factSentence(e.claim) : "A fact";
    return [
      {
        id: e.id,
        start: e.range.start,
        end: e.range.end,
        stance: e.stance,
        title: `${STANCE_WORDS[e.stance].label}: ${sentence}`,
      },
    ];
  });
}
