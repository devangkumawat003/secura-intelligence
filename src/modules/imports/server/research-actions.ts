"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { addMention, saveWebSource } from "@/modules/evidence/server";
import {
  ANSWER_FILE_MAX_BYTES,
  ANSWER_FILE_MAX_SETS,
  ANSWER_REJECT_WORDS,
  answerFileSchema,
  answerSetUrls,
  checkAnswerSet,
  checkQuote,
  parseProofQuoteParams,
  type AnswerSet,
  type ProofQuoteParams,
  type CheckedAnswer,
  type PagePublisher,
} from "@/modules/extraction";
import { requireUser } from "@/shared/auth/session";
import type { Json } from "@/shared/db/types";
import { createClient } from "@/shared/supabase/server";
import type { ResearchImportResult, ResearchRejectedRow, ResearchSetResult } from "./research-types";

/**
 * Import research JSON (P9a, owner decision 10 step 2). For each agency's
 * answer set: save every page it refers to through the app's own fetcher,
 * run the grounding checks against the saved text, mark the agency's name
 * on its page (an existing agency links; a new name waits in To do › Match
 * names, nothing is created), match the people it names, and hand every
 * passing answer to `propose_answer` with origin import. Refused rows are
 * reported with their reason and never stored.
 */
type Supabase = Awaited<ReturnType<typeof createClient>>;

const TIER: Record<PagePublisher, { tier: "primary" | "strong" | "weak"; isPrimaryPublisher: boolean }> = {
  agency: { tier: "primary", isPrimaryPublisher: true },
  press: { tier: "strong", isPrimaryPublisher: false },
  weak: { tier: "strong", isPrimaryPublisher: false }, // S-local-81: nothing is saved Weak (the DB floors it too)
};

const fileSchema = z.object({
  file: z
    .instanceof(File, { error: "Choose a JSON file." })
    .refine((f) => f.size > 0, "The file is empty.")
    .refine((f) => f.size <= ANSWER_FILE_MAX_BYTES, "The file is larger than 5 MB. Split it into smaller files.")
    .refine((f) => /\.json$/i.test(f.name) || f.type === "application/json", "Choose a .json file."),
});

type SavedPages = Map<string, { itemId: string; text: string }>;

async function savePages(set: AnswerSet): Promise<{ pages: SavedPages; failed: { url: string; message: string }[] }> {
  const publisher = new Map(set.pages.map((p) => [p.url, p.publisher]));
  const pages: SavedPages = new Map();
  const failed: { url: string; message: string }[] = [];
  for (const url of answerSetUrls(set)) {
    const res = await saveWebSource({ url, ...TIER[publisher.get(url) ?? "weak"] });
    if (res.ok) pages.set(url, { itemId: res.itemId, text: res.text });
    else failed.push({ url, message: res.message });
  }
  return { pages, failed };
}

/** Marks a name on its page (once) and returns the record it resolved to, if any. */
async function markName(
  supabase: Supabase,
  pages: SavedPages,
  kind: "account" | "person",
  url: string,
  text: string,
  country: string,
): Promise<{ accountId: string | null; personId: string | null; marked: boolean; mentionId: string | null; pending: boolean }> {
  const page = pages.get(url);
  if (!page) return { accountId: null, personId: null, marked: false, mentionId: null, pending: false };
  const hit = checkQuote({ pageText: page.text, quote: text });
  if (!hit.found) return { accountId: null, personId: null, marked: false, mentionId: null, pending: false };
  // The same name on the same page is one card in To do, however often it is imported.
  const { data: existing } = await supabase
    .from("mention")
    .select("id, resolved_account_id, resolved_person_id, resolution")
    .eq("source_item_id", page.itemId)
    .eq("entity_kind", kind)
    .ilike("raw_text", text)
    .limit(1)
    .maybeSingle();
  if (existing) return { accountId: existing.resolved_account_id, personId: existing.resolved_person_id, marked: true, mentionId: existing.id, pending: existing.resolution === "proposed" || existing.resolution === "review" };
  const res = await addMention({
    itemId: page.itemId,
    kind,
    rawText: page.text.slice(hit.start, hit.end),
    prefix: page.text.slice(Math.max(0, hit.start - 30), hit.start),
    suffix: page.text.slice(hit.end, hit.end + 30),
    context: kind === "account" ? { country } : {},
  });
  if (!res.ok) return { accountId: null, personId: null, marked: false, mentionId: null, pending: false };
  const { data } = await supabase.from("mention").select("resolved_account_id, resolved_person_id, resolution").eq("id", res.mentionId).maybeSingle();
  return { accountId: data?.resolved_account_id ?? null, personId: data?.resolved_person_id ?? null, marked: true, mentionId: res.mentionId, pending: data?.resolution === "proposed" || data?.resolution === "review" };
}

/** A person already on record with exactly this name (at this agency first). Nobody is created. */
async function findPerson(supabase: Supabase, name: string, accountId: string): Promise<string | null> {
  const { data } = await supabase.rpc("top_person_matches", { p_name: name, p_account_id: accountId, p_limit: 1 });
  const best = data?.[0];
  if (best && Number(best.score) >= 0.99) return best.person_id;
  return null;
}

/** The live proof-quote params (form labels, dock maker window), else the defaults. */
async function proofQuoteParams(supabase: Supabase): Promise<ProofQuoteParams> {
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

async function importSet(supabase: Supabase, set: AnswerSet, index: number, params: ProofQuoteParams): Promise<ResearchSetResult> {
  const { pages, failed } = await savePages(set);
  const base: ResearchSetResult = {
    name: set.account.name,
    country: set.account.country,
    status: "no_pages",
    accountId: null,
    accountName: null,
    pagesSaved: pages.size,
    pagesFailed: failed,
    proposed: 0,
    rejected: [],
    peopleMatched: [],
    peopleWaiting: [],
    notStated: set.notStated.length,
  };
  if (pages.size === 0) return base;

  const check = checkAnswerSet(set, (url) => pages.get(url)?.text ?? null, params);
  const rejected: ResearchRejectedRow[] = check.rejected.map((r) => ({
    question: r.row.question,
    field: r.row.field,
    value: String(r.row.value),
    reason: ANSWER_REJECT_WORDS[r.reason],
    detail: r.detail ?? null,
  }));

  // The agency: an existing record links by exact website or name; anything else waits for a person.
  const agencyPage = pages.get(set.account.sourceUrl);
  const nameOnPage = agencyPage ? checkQuote({ pageText: agencyPage.text, quote: set.account.name }).found : false;
  const agency = await markName(supabase, pages, "account", set.account.sourceUrl, nameOnPage ? set.account.name : set.account.nameWords, set.account.country);
  if (!agency.accountId) {
    // S-local-16: park every passing answer under the pending name; a person's match moves them to the account.
    let parked = 0;
    if (agency.pending && agency.mentionId) {
      for (const row of check.ok) {
        const page = pages.get(row.sourceUrl);
        if (!page) continue;
        const value: Json = row.value;
        const { error } = await supabase.rpc("propose_answer", {
          // The generated type wants a string; the SQL accepts null when a pending name (mention) owns the row (S-local-16).
              p_account_id: null as unknown as string,
          p_mention_id: agency.mentionId,
          p_question: row.question,
          p_field: row.field,
          p_value: value,
          p_words: row.quote,
      p_words_en: row.wordsEnglish ?? undefined,
          p_source_item_id: page.itemId,
          p_quote_start: row.start,
          p_quote_end: row.end,
          p_origin: "import",
          p_group_key: `import:${agency.mentionId}:${row.group ?? `row-${index + 1}`}`,
        });
        if (!error) parked++;
      }
    }
    return {
      ...base,
      proposed: parked,
      status: "waiting_for_match",
      rejected: [
        ...rejected,
        ...(agency.marked ? [] : [{ question: "stage" as const, field: "account", value: set.account.nameWords, reason: "the agency's name is not on its page", detail: null }]),
      ],
    };
  }
  const { data: acc } = await supabase.from("account").select("canonical_name").eq("id", agency.accountId).maybeSingle();

  // People: matched by exact name; otherwise marked on their page and left for Match names.
  const personIds = new Map<string, string>();
  const peopleWaiting: string[] = [];
  for (const p of set.people) {
    const found = await findPerson(supabase, p.name, agency.accountId);
    if (found) {
      personIds.set(p.name, found);
      continue;
    }
    const marked = await markName(supabase, pages, "person", p.sourceUrl, p.name, set.account.country);
    if (marked.personId) personIds.set(p.name, marked.personId);
    else peopleWaiting.push(p.name);
  }

  let proposed = 0;
  const propose = async (row: CheckedAnswer) => {
    const page = pages.get(row.sourceUrl);
    if (!page) return;
    const personId = row.question === "people" && row.person ? personIds.get(row.person) : undefined;
    if (row.question === "people" && !personId) {
      rejected.push({ question: row.question, field: row.field, value: String(row.value), reason: "the person is not matched yet", detail: row.person ?? null });
      return;
    }
    const value: Json = row.value;
    const { error } = await supabase.rpc("propose_answer", {
      p_account_id: agency.accountId as string,
      p_question: row.question,
      p_field: row.field,
      p_value: value,
      p_words: row.quote,
      p_words_en: row.wordsEnglish ?? undefined,
      p_source_item_id: page.itemId,
      p_quote_start: row.start,
      p_quote_end: row.end,
      p_origin: "import",
      p_person_id: personId,
      p_group_key: `import:${agency.accountId}:${row.group ?? `row-${index + 1}`}`,
    });
    if (error) rejected.push({ question: row.question, field: row.field, value: String(row.value), reason: "could not be proposed", detail: error.message });
    else proposed++;
  };
  for (const row of check.ok) await propose(row);

  return {
    ...base,
    status: proposed > 0 ? "proposed" : "nothing_to_propose",
    accountId: agency.accountId,
    accountName: acc?.canonical_name ?? null,
    proposed,
    rejected,
    peopleMatched: [...personIds.keys()],
    peopleWaiting,
  };
}

/** Upload a research JSON file: pages saved, answers checked, proposals written, the rest refused with reasons. */
export async function importResearchAction(formData: FormData): Promise<ResearchImportResult> {
  try {
    await requireUser();
    const parsed = fileSchema.safeParse({ file: formData.get("file") });
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Choose a JSON file." };
    let raw: unknown;
    try {
      raw = JSON.parse(await parsed.data.file.text());
    } catch {
      return { ok: false, message: "The file is not valid JSON." };
    }
    const file = answerFileSchema.safeParse(raw);
    if (!file.success) {
      const issue = file.error.issues[0];
      return { ok: false, message: `The file does not follow the answer format${issue ? ` (${issue.path.join(".") || "top level"}: ${issue.message})` : ""}.` };
    }
    const sets = file.data;
    if (sets.length === 0) return { ok: false, message: "The file holds no agencies." };
    if (sets.length > ANSWER_FILE_MAX_SETS) return { ok: false, message: `A file can hold at most ${ANSWER_FILE_MAX_SETS} agencies.` };

    const supabase = await createClient();
    const results: ResearchSetResult[] = [];
    const params = await proofQuoteParams(supabase);
    for (const [i, set] of sets.entries()) results.push(await importSet(supabase, set, i, params));

    const proposed = results.reduce((n, r) => n + r.proposed, 0);
    const waiting = results.filter((r) => r.status === "waiting_for_match").length;
    const refused = results.reduce((n, r) => n + r.rejected.length, 0);
    revalidatePath("/todo");
    revalidatePath("/accounts/[id]/review", "page");
    return {
      ok: true,
      message: `${proposed} answer${proposed === 1 ? "" : "s"} now wait for review across ${results.length} agenc${results.length === 1 ? "y" : "ies"}; ${waiting} agenc${waiting === 1 ? "y waits" : "ies wait"} for a name match; ${refused} answer${refused === 1 ? "" : "s"} refused.`,
      sets: results,
    };
  } catch (err) {
    unstable_rethrow(err);
    console.error("imports: research import failed", err);
    return { ok: false, message: "The import failed. Try again." };
  }
}
