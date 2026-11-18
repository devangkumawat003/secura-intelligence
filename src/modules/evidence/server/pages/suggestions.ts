import "server-only";
import { z } from "zod";
import { checkQuote } from "@/modules/extraction";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";

/**
 * What the AI suggested from one saved page (any status), located in the
 * saved text so the viewer can tint and scroll to the words (P10c, R1).
 * Reads research_answer by page; the reader run's refused rows come with it.
 */
export type PageSuggestion = {
  id: string;
  question: string;
  field: string;
  value: string;
  words: string;
  /** The reader's English for `words` on a non-English page (a reading aid). */
  wordsEnglish: string | null;
  start: number | null;
  end: number | null;
  origin: "manual" | "import" | "ai";
  status: "proposed" | "accepted" | "edited" | "rejected" | "undone";
  verdict: "ok" | "wrong" | "not_supported" | "missed" | null;
  account: { id: string; name: string } | null;
  pendingName: string | null;
  claimId: string | null;
};
export type PageRefused = { question: string; field: string; value: string; reason: string };
export type PageAi = { readOn: string | null; suggestions: PageSuggestion[]; refused: PageRefused[]; line: string | null };

const row = z.object({
  id: z.uuid(),
  question: z.string(),
  field: z.string(),
  value: z.unknown(),
  words: z.string(),
  words_en: z.string().nullable(),
  quote_start: z.number().int().nullable(),
  quote_end: z.number().int().nullable(),
  origin: z.enum(["manual", "import", "ai"]),
  status: z.enum(["proposed", "accepted", "edited", "rejected", "undone"]),
  verifier_verdict: z.enum(["ok", "wrong", "not_supported", "missed"]).nullable(),
  claim_id: z.uuid().nullable(),
  account: z.object({ id: z.uuid(), canonical_name: z.string() }).nullable(),
  mention: z.object({ raw_text: z.string() }).nullable(),
});
const valueText = (v: unknown): string => {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    const o = v as Record<string, unknown>;
    const first = Object.values(o)[0];
    return first === undefined ? "" : String(first);
  }
  return v === null || v === undefined ? "" : String(v);
};
const formatDate = (iso: string | null | undefined) => (iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null);

export async function getPageAi(itemId: string, text: string | null): Promise<PageAi> {
  await requireUser();
  const supabase = await createClient();
  const [{ data, error }, { data: runs }] = await Promise.all([
    supabase.from("research_answer").select("id, question, field, value, words, words_en, quote_start, quote_end, origin, status, verifier_verdict, claim_id, account:account(id, canonical_name), mention:mention(raw_text)").eq("source_item_id", itemId).order("created_at").limit(200),
    supabase.from("ai_run").select("started_at, status, dropped").eq("source_item_id", itemId).eq("step", "reader").order("started_at", { ascending: false }).limit(1),
  ]);
  if (error) throw new Error(`Could not load the AI suggestions: ${error.message}`);
  const suggestions = z.array(row).parse(data ?? []).map((r) => {
    let start = r.quote_start;
    let end = r.quote_end;
    if (text) {
      const ok = start !== null && end !== null && text.slice(start, end) === r.words;
      if (!ok) {
        const hit = checkQuote({ pageText: text, quote: r.words });
        start = hit.found ? hit.start : null;
        end = hit.found ? hit.end : null;
      }
    }
    return {
      id: r.id,
      question: r.question,
      field: r.field,
      value: valueText(r.value),
      words: r.words,
      wordsEnglish: r.words_en,
      start,
      end,
      origin: r.origin,
      status: r.status,
      verdict: r.verifier_verdict,
      account: r.account ? { id: r.account.id, name: r.account.canonical_name } : null,
      pendingName: r.mention?.raw_text ?? null,
      claimId: r.claim_id,
    };
  });
  const run = runs?.[0];
  const refused = ((run?.dropped as { question?: string; field?: string; value?: string; reason?: string }[] | null) ?? []).map((d) => ({ question: d.question ?? "", field: d.field ?? "", value: d.value ?? "", reason: d.reason ?? "" }));
  const readOn = formatDate(run?.started_at);
  const pending = suggestions.filter((s) => s.status === "proposed").length;
  const decided = suggestions.length - pending;
  const line = run
    ? `Processed by AI on ${readOn}: ${suggestions.length} suggestion${suggestions.length === 1 ? "" : "s"}${decided ? ` (${decided} decided, ${pending} pending)` : ""}${refused.length ? ` · ${refused.length} failed validation` : ""}`
    : null;
  return { readOn, suggestions, refused, line };
}

/** The words a link asked for: `?answer=<id>`, `?evidence=<id>` or `?s=&e=`. */
export async function resolveFocus(itemId: string, text: string, sp: Record<string, string | string[] | undefined>): Promise<{ start: number; end: number; label: string } | null> {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const locate = (words: string, start: number | null, end: number | null, label: string) => {
    if (start !== null && end !== null && text.slice(start, end) === words) return { start, end, label };
    const hit = checkQuote({ pageText: text, quote: words });
    return hit.found ? { start: hit.start, end: hit.end, label } : null;
  };
  const supabase = await createClient();
  const answer = first(sp.answer);
  if (answer && z.uuid().safeParse(answer).success) {
    const { data } = await supabase.from("research_answer").select("words, quote_start, quote_end, field").eq("id", answer).eq("source_item_id", itemId).maybeSingle();
    if (data) return locate(data.words, data.quote_start, data.quote_end, `AI suggestion: ${data.field}`);
  }
  const evidence = first(sp.evidence);
  if (evidence && z.uuid().safeParse(evidence).success) {
    const { data } = await supabase.from("claim_evidence").select("quote, quote_prefix, quote_suffix").eq("id", evidence).eq("source_item_id", itemId).maybeSingle();
    if (data) {
      const hit = checkQuote({ pageText: text, quote: data.quote, prefix: data.quote_prefix ?? undefined, suffix: data.quote_suffix ?? undefined });
      return hit.found ? { start: hit.start, end: hit.end, label: "Proof of a fact" } : null;
    }
  }
  const s = Number(first(sp.s));
  const e = Number(first(sp.e));
  if (Number.isInteger(s) && Number.isInteger(e) && s >= 0 && e > s && e <= text.length) return { start: s, end: e, label: "The words this link pointed at" };
  return null;
}

export type PageTranslation = { text: string; model: string | null; createdOn: string | null };

/** The cached English translation of a saved page, if someone asked for it (a reading aid; the saved text stays the proof). */
export async function getPageTranslation(itemId: string): Promise<PageTranslation | null> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("source_item_translation").select("text, model, created_at").eq("source_item_id", itemId).maybeSingle();
  if (error) throw new Error(`Could not load the translation: ${error.message}`);
  return data ? { text: data.text, model: data.model, createdOn: formatDate(data.created_at) } : null;
}
