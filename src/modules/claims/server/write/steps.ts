import "server-only";
import {
  NO_DATE_WORDS,
  allowedPrecisions,
  checkQuote,
  dateAtPrecision,
  parseStatedDate,
  type StatedDatePrecision,
} from "@/modules/extraction";
import type { createClient } from "@/shared/supabase/server";
import {
  DEFAULT_FACT_JOIN_PARAMS,
  datedTwinMatches,
  datedTwinWindow,
  pageSeenDay,
  parseFactJoinParams,
  sameFactValue,
  undatedJoinsDated,
  undatedJoinDecision,
  type FactJoinParams,
} from "../../rules/fact-join";
import { BOILERPLATE_QUOTE_MESSAGE, DEFAULT_BOILERPLATE_PATTERNS, boilerplateMatch, parseProofQuoteParams, type ProofQuoteParams } from "../../rules/proof-quote";
import type { ClaimType, DatePrecision, DfrStage } from "../../rules/vocab";
import { claimDbMessage } from "./errors";
import { CLAIM_COLUMNS } from "./queries";

// Shared steps of the fact write path (S-local-12): a fact is created WITHOUT
// a date, gets its proof, and only then its stated date (set_claim_date) with
// the words on a page that is proof for it.

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** Must match the evidence module's snapshot bucket (saved page text in Storage). */
const SNAPSHOT_BUCKET = "snapshots";

/** The saved text of a page, or null when it has none or it cannot be read. */
export async function readPageText(supabase: Supabase, itemId: string): Promise<string | null> {
  const { data, error } = await supabase.from("source_item").select("snapshot_path").eq("id", itemId).maybeSingle();
  if (error || !data?.snapshot_path) return null;
  const file = await supabase.storage.from(SNAPSHOT_BUCKET).download(data.snapshot_path);
  if (file.error || !file.data) return null;
  return file.data.text();
}

export type ReadDate =
  | { ok: true; eventDate: string; precision: StatedDatePrecision; words: string }
  | { ok: false; message: string };

/**
 * The date the words state, at the precision the person chose (same or
 * coarser than the words, never finer). The words must yield the date: a
 * person may correct the precision but never invent a date.
 */
export function readDateFromWords(words: string, precision: StatedDatePrecision | null): ReadDate {
  const trimmed = words.trim();
  const parsed = parseStatedDate(trimmed);
  if ("none" in parsed) return { ok: false, message: NO_DATE_WORDS[parsed.none] };
  const chosen = precision ?? parsed.precision;
  if (!allowedPrecisions(parsed.precision).includes(chosen)) {
    return { ok: false, message: "The words don't say it that exactly. Pick a less exact date." };
  }
  return { ok: true, eventDate: dateAtPrecision(parsed.eventDate, chosen), precision: chosen, words: trimmed };
}

export type QuoteJudgement = { ok: true } | { ok: false; message: string };

/**
 * Quote or nothing (FR-SIG-6, review item H8): the proof quote the browser
 * sent must be in the page's saved text. Pure decision; `quoteOnPage` does the
 * reading. An unreadable snapshot is a refusal, never a pass.
 */
export function judgeQuote(pageText: string | null, quote: string, boilerplate: readonly string[] = DEFAULT_BOILERPLATE_PATTERNS): QuoteJudgement {
  // A form label on a notice ("Address for submission…") is on the page but proves nothing (S-local-68).
  if (quote.trim() && boilerplateMatch(quote, boilerplate)) return { ok: false, message: BOILERPLATE_QUOTE_MESSAGE };
  if (pageText === null) {
    return { ok: false, message: "The saved text of this page could not be read, so the quote cannot be checked. Reload the page and try again." };
  }
  const r = checkQuote({ pageText, quote });
  if (r.found) return { ok: true };
  if (r.reason === "empty_quote") return { ok: false, message: "Select a quote in the page first." };
  return { ok: false, message: "These words are not on the saved page. Select them in the page text instead of typing them." };
}

/** Reads the page's saved text and judges the quote against it. */
export async function quoteOnPage(supabase: Supabase, itemId: string, quote: string): Promise<QuoteJudgement> {
  const [text, params] = await Promise.all([readPageText(supabase, itemId), loadProofQuoteParams(supabase)]);
  return judgeQuote(text, quote, params.boilerplate);
}

/** The live `rule_version 'proof_quote'` params (S-local-68); the defaults when no live row is readable. */
export async function loadProofQuoteParams(supabase: Supabase): Promise<ProofQuoteParams> {
  const now = new Date().toISOString();
  const { data } = await supabase
    .from("rule_version")
    .select("params")
    .eq("rule", "proof_quote")
    .eq("program", "dfr")
    .lte("valid_from", now)
    .or(`valid_to.is.null,valid_to.gt.${now}`)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  return parseProofQuoteParams(data?.params);
}

/** The plain refusal when a proof quote is a form label (Accept and added proofs), else null. */
export async function boilerplateProblem(supabase: Supabase, quote: string): Promise<string | null> {
  const { boilerplate } = await loadProofQuoteParams(supabase);
  return boilerplateMatch(quote, boilerplate) ? BOILERPLATE_QUOTE_MESSAGE : null;
}

/**
 * True when the date words are on the page: inside the highlighted proof
 * itself (already checked against the page), or anywhere in the page's saved
 * text (checkQuote normalisation).
 */
export async function wordsOnPage(supabase: Supabase, itemId: string, words: string, proofQuote?: string): Promise<boolean> {
  if (proofQuote && checkQuote({ pageText: proofQuote, quote: words }).found) return true;
  const text = await readPageText(supabase, itemId);
  return text !== null && checkQuote({ pageText: text, quote: words }).found;
}

type TwinDraft = { claimType: ClaimType; subjectAccountId: string | null; subjectPersonId: string | null; stage: DfrStage | null; value?: Record<string, unknown> };

/** Rule 9.4 v3 params (`rule_version 'claim_key'`); the defaults when no live row is readable. */
export async function loadFactJoinParams(supabase: Supabase): Promise<FactJoinParams> {
  const now = new Date().toISOString();
  const { data } = await supabase
    .from("rule_version")
    .select("params")
    .eq("rule", "claim_key")
    .eq("program", "dfr")
    .lte("valid_from", now)
    .or(`valid_to.is.null,valid_to.gt.${now}`)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data ? parseFactJoinParams(data.params) : DEFAULT_FACT_JOIN_PARAMS;
}

/** The agency's own name (rule 9.4 v4: a dock site that only repeats it is no site); [] when not readable. */
async function agencyNames(supabase: Supabase, accountId: string | null): Promise<string[]> {
  if (!accountId) return [];
  const { data } = await supabase.from("account").select("canonical_name").eq("id", accountId).maybeSingle();
  return data?.canonical_name ? [data.canonical_name] : [];
}

/** The day a page was seen (publish date, else saved); null when the page cannot be read. */
async function pageDay(supabase: Supabase, itemId: string): Promise<string | null> {
  const { data } = await supabase.from("source_item").select("publish_date, fetched_at").eq("id", itemId).maybeSingle();
  return data ? pageSeenDay({ publishDate: data.publish_date, fetchedAt: data.fetched_at }) : null;
}

/**
 * Existing facts an UNDATED proof on page `proofItemId` may join (rule 9.4 v3/v4, `undatedJoinDecision`): same
 * agency, kind, stage and person, no stated date (a dock: dated too, `undatedJoinsDated`), the same value
 * (`sameFactValue`; docks `sameDock` with the agency's name and the live params) and a proof page seen within
 * `undatedJoinMonths` of this page. Newest first. Used to join (from-proof) and to suggest (createClaimFromQuote).
 */
export async function findUndatedTwins(
  supabase: Supabase,
  f: TwinDraft,
  proofItemId: string,
): Promise<{ rows: unknown[]; error: string | null }> {
  if (!f.subjectAccountId && !f.subjectPersonId) return { rows: [], error: null };
  let q = supabase.from("claim").select(CLAIM_COLUMNS).eq("claim_type", f.claimType).eq("program", "dfr").neq("status", "archived");
  if (!undatedJoinsDated(f.claimType)) q = q.is("event_date", null);
  q = f.subjectAccountId ? q.eq("subject_account_id", f.subjectAccountId) : q.is("subject_account_id", null);
  q = f.subjectPersonId ? q.eq("subject_person_id", f.subjectPersonId) : q.is("subject_person_id", null);
  if (f.stage) q = q.eq("stage", f.stage);
  const { data, error } = await q.order("created_at", { ascending: false }).limit(200);
  if (error) return { rows: [], error: claimDbMessage(error, "Could not check whether you already have this fact") };
  const [params, names] = await Promise.all([loadFactJoinParams(supabase), agencyNames(supabase, f.subjectAccountId)]);
  const rows = ((data ?? []) as Array<{ id: string; event_date: string | null; value?: unknown }>).filter((r) =>
    sameFactValue(f.claimType, r.value, f.value, { params, agencyNames: names }),
  );
  if (rows.length === 0) return { rows: [], error: null };

  const [proofDay, ev] = await Promise.all([
    pageDay(supabase, proofItemId),
    supabase
      .from("claim_evidence")
      .select("claim_id, source_item(publish_date, fetched_at)")
      .eq("stance", "supports")
      .in(
        "claim_id",
        rows.map((r) => r.id),
      ),
  ]);
  if (ev.error) return { rows: [], error: claimDbMessage(ev.error, "Could not check whether you already have this fact") };
  const daysOf = new Map<string, string[]>();
  for (const e of ev.data ?? []) {
    const day = e.source_item ? pageSeenDay({ publishDate: e.source_item.publish_date, fetchedAt: e.source_item.fetched_at }) : null;
    if (day) daysOf.set(e.claim_id, [...(daysOf.get(e.claim_id) ?? []), day]);
  }
  return {
    rows: rows.filter(
      (r) =>
        undatedJoinDecision(f.claimType, f.value, proofDay, { eventDate: r.event_date, value: r.value, proofDays: daysOf.get(r.id) ?? [] }, params, names)
          .join,
    ),
    error: null,
  };
}

/**
 * Owner decision 25 (17 Nov 2026), rule 9.4 v3 (19 Nov 2026): a dated proof joins an existing dock or stage fact of
 * the same agency, person, kind (+ stage) whose stated date falls in the same month (`datedTwinWindow`; a year-only
 * date never joins), and whose own date is not year-only; docks also the same dock (`datedTwinMatches` → `sameDock`,
 * rule 9.4 v4). Two press articles about one dock then make one Verified fact instead of two Likely ones. Every
 * fact in the month is looked at. A person can still remove a proof or split by hand.
 */
export async function findDatedTwin(
  supabase: Supabase,
  f: TwinDraft,
  date: { eventDate: string; precision: "day" | "month" | "year" },
): Promise<{ id: string | null; error: string | null }> {
  // Only docks and stages: two tenders or grants in one month are often different ones.
  if (!f.subjectAccountId || (f.claimType !== "dock_deployment" && f.claimType !== "stage")) return { id: null, error: null };
  const w = datedTwinWindow(date.eventDate, date.precision);
  if (!w) return { id: null, error: null };
  let q = supabase
    .from("claim")
    .select("id, value, date_precision")
    .eq("claim_type", f.claimType)
    .eq("program", "dfr")
    .neq("status", "archived")
    .eq("subject_account_id", f.subjectAccountId)
    .gte("event_date", w.from)
    .lte("event_date", w.to);
  q = f.subjectPersonId ? q.eq("subject_person_id", f.subjectPersonId) : q.is("subject_person_id", null);
  if (f.stage) q = q.eq("stage", f.stage);
  const { data, error } = await q.order("created_at", { ascending: true }).limit(1000);
  if (error) return { id: null, error: claimDbMessage(error, "Could not check whether you already have this fact") };
  const rows = (data ?? []) as Array<{ id: string; value?: unknown; date_precision: string | null }>;
  const [params, names] = f.claimType === "dock_deployment" ? await Promise.all([loadFactJoinParams(supabase), agencyNames(supabase, f.subjectAccountId)]) : [undefined, []];
  const match = rows.find((r) =>
    datedTwinMatches(f.claimType, f.value, { value: r.value, datePrecision: (r.date_precision as DatePrecision | null) ?? null }, { params, agencyNames: names }),
  );
  return { id: match?.id ?? null, error: null };
}

/** Evidence or nothing: a fact whose first proof failed is set aside (no hard deletes). */
export async function archiveEmptyFact(supabase: Supabase, claimId: string): Promise<{ archived: boolean; message: string | null }> {
  const { error } = await supabase.rpc("update_claim_triage", {
    p_claim_id: claimId,
    p_status: "archived",
    p_next_action: "Set aside: its first proof could not be attached.",
  });
  return { archived: !error, message: error ? claimDbMessage(error, "set aside failed") : null };
}

/** set_claim_date; false when a person's (locked) date stands and the origin is automation. */
export async function setStatedDate(
  supabase: Supabase,
  claimId: string,
  date: { eventDate: string; precision: StatedDatePrecision; words: string; itemId: string } | null,
  origin: "manual" | "import" | "ai",
  reason?: string,
): Promise<{ ok: true; applied: boolean } | { ok: false; message: string }> {
  const { data, error } = await supabase.rpc("set_claim_date", {
    p_claim_id: claimId,
    // null clears the date; the generated types mark these args as text/date, the SQL function accepts null.
    p_event_date: (date?.eventDate ?? null) as string,
    p_date_precision: (date?.precision ?? null) as string,
    p_date_quote: (date?.words ?? null) as string,
    p_source_item_id: (date?.itemId ?? null) as string,
    p_origin: origin,
    p_reason: reason,
  });
  if (error) return { ok: false, message: claimDbMessage(error, "The date could not be saved") };
  return { ok: true, applied: data !== false };
}
