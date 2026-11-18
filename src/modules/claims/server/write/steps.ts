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
import type { ClaimType, DfrStage } from "../../rules/vocab";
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
export function judgeQuote(pageText: string | null, quote: string): QuoteJudgement {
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
  return judgeQuote(await readPageText(supabase, itemId), quote);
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

/**
 * An existing non-archived fact that is "the same" when no date is stated:
 * same agency + kind (+ stage for stage facts, + person for person facts).
 * Newest first, at most 5 rows (CLAIM_COLUMNS).
 */
/** Docks are the same fact only with the same vendor (a DJI dock is not a dock of unknown vendor). Pure. */
export function sameDockVendor(rowValue: unknown, value: Record<string, unknown> | undefined): boolean {
  const vendorOf = (v: unknown) =>
    v && typeof v === "object" && "vendor" in v && typeof (v as { vendor: unknown }).vendor === "string"
      ? (v as { vendor: string }).vendor.trim().toLowerCase()
      : "";
  return vendorOf(rowValue) === vendorOf(value);
}

export async function findUndatedTwins(
  supabase: Supabase,
  f: { claimType: ClaimType; subjectAccountId: string | null; subjectPersonId: string | null; stage: DfrStage | null; value?: Record<string, unknown> },
): Promise<{ rows: unknown[]; error: string | null }> {
  if (!f.subjectAccountId && !f.subjectPersonId) return { rows: [], error: null };
  let q = supabase.from("claim").select(CLAIM_COLUMNS).eq("claim_type", f.claimType).eq("program", "dfr").neq("status", "archived");
  q = f.subjectAccountId ? q.eq("subject_account_id", f.subjectAccountId) : q.is("subject_account_id", null);
  q = f.subjectPersonId ? q.eq("subject_person_id", f.subjectPersonId) : q.is("subject_person_id", null);
  if (f.stage) q = q.eq("stage", f.stage);
  const { data, error } = await q.order("created_at", { ascending: false }).limit(5);
  if (error) return { rows: [], error: claimDbMessage(error, "Could not check whether you already have this fact") };
  const rows = (data ?? []) as Array<{ value?: unknown }>;
  return { rows: f.claimType === "dock_deployment" ? rows.filter((r) => sameDockVendor(r.value, f.value)) : rows, error: null };
}

/** Two dock sites are the same unless both are named and differ (folded). Pure. */
export function sameDockSite(rowValue: unknown, value: Record<string, unknown> | undefined): boolean {
  const siteOf = (v: unknown) =>
    v && typeof v === "object" && "site" in v && typeof (v as { site: unknown }).site === "string"
      ? (v as { site: string }).site.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase()
      : "";
  const a = siteOf(rowValue);
  const b = siteOf(value);
  return !a || !b || a === b;
}

/** The first and last day of the stated date's month (or year, for a year-precision date). Pure. */
export function datedTwinWindow(eventDate: string, precision: "day" | "month" | "year"): { from: string; to: string } {
  const [y = "1970", m = "01"] = eventDate.split("-");
  if (precision === "year") return { from: `${y}-01-01`, to: `${y}-12-31` };
  const last = new Date(Date.UTC(Number(y), Number(m), 0)).getUTCDate();
  return { from: `${y}-${m}-01`, to: `${y}-${m}-${String(last).padStart(2, "0")}` };
}

/**
 * Owner decision 25 (17 Nov 2026, replaces rule 9.4's "a match only suggests a merge"): a dated proof joins an
 * existing dock or stage fact of the same agency, person, kind (+ stage) whose stated date falls in the same month (or year, for a
 * year-precision date); for docks also the same vendor and site. Two press articles about one dock then make one
 * Verified fact instead of two Likely ones. A person can still remove a proof or split by hand.
 */
export async function findDatedTwin(
  supabase: Supabase,
  f: { claimType: ClaimType; subjectAccountId: string | null; subjectPersonId: string | null; stage: DfrStage | null; value?: Record<string, unknown> },
  date: { eventDate: string; precision: "day" | "month" | "year" },
): Promise<{ id: string | null; error: string | null }> {
  // Only docks and stages: two tenders or grants in one month are often different ones.
  if (!f.subjectAccountId || (f.claimType !== "dock_deployment" && f.claimType !== "stage")) return { id: null, error: null };
  const w = datedTwinWindow(date.eventDate, date.precision);
  let q = supabase
    .from("claim")
    .select("id, value")
    .eq("claim_type", f.claimType)
    .eq("program", "dfr")
    .neq("status", "archived")
    .eq("subject_account_id", f.subjectAccountId)
    .gte("event_date", w.from)
    .lte("event_date", w.to);
  q = f.subjectPersonId ? q.eq("subject_person_id", f.subjectPersonId) : q.is("subject_person_id", null);
  if (f.stage) q = q.eq("stage", f.stage);
  const { data, error } = await q.order("created_at", { ascending: true }).limit(10);
  if (error) return { id: null, error: claimDbMessage(error, "Could not check whether you already have this fact") };
  const rows = (data ?? []) as Array<{ id: string; value?: unknown }>;
  const match = f.claimType === "dock_deployment" ? rows.find((r) => sameDockVendor(r.value, f.value) && sameDockSite(r.value, f.value)) : rows[0];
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
