import "server-only";
import { normalizeUrl, readability } from "@/modules/evidence";
import { isEnglishTitle, type RegisterRecordInput } from "@/modules/tenders";
import { saveRenderedWebSource, saveWebSource } from "@/modules/evidence/server";
import { aiProviderConfig, judgeRelevance, readPage, translatePage, verifyPage } from "@/modules/extraction/server";
import { wordSort } from "../rules/word-sort";
import { jobDb, type Db } from "./db";
import { firecrawlConfig, PDF_MAX_PAGES, scrapePage } from "./firecrawl";
import { waybackCopy } from "./wayback";

/**
 * open_and_save: the only tool that writes. Same path as a pasted URL
 * (saveWebSource → add_source_item), then the feed's own rows: the hit (with
 * the agency hint), the word sort, the readable flag, the judge's hint. Never
 * account, person, mention or claim (FR-SRC-9/10).
 */
export type SaveContext = {
  db: Db;
  feedId: string;
  runId: string | null;
  accountHintId: string | null;
  accountHintName: string | null;
  language: string;
  /** The country the pages are about (ISO-2), so the Firecrawl fallback renders them as a visitor from there. */
  country?: string | null;
  tier: "primary" | "strong" | "weak";
  isPrimaryPublisher: boolean;
  judge: boolean;
  /** Read every new page at once (owner decision 1 Nov 2026): the reader proposes, names we do not hold park. */
  autoRead?: boolean;
};

export type SaveOutcome =
  | { kind: "saved"; itemId: string; created: boolean; wordSort: string; readable: boolean; judgeScore: number | null; costUsd: number; proposals: number; parkedNames: string[]; title: string | null; registerError?: string }
  | { kind: "known"; itemId: string }
  | { kind: "refused"; reason: string }
  | { kind: "failed"; reason: string };

/** Already saved under this address? Then only the hit is recorded (no fetch, no new version). */
export async function knownItem(db: Db, url: string): Promise<string | null> {
  const { data } = await db.from("source_item").select("id").eq("normalized_url", normalizeUrl(url)).order("fetched_at", { ascending: false }).limit(1).maybeSingle();
  return data?.id ?? null;
}

/**
 * How a saved page is word-sorted (word sort v2, remediation plan Phase 4 item 3): with the page's own language (as
 * saved, else as read back from the row) next to the feed's, never the feed's alone; a register notice with every
 * language's words (registers mix languages) and its CPV codes (a drone tender code is always relevant).
 */
type SortInput = { language?: string | null; register?: boolean; cpvCodes?: readonly string[] | null };

async function pageLanguage(db: Db, itemId: string): Promise<string | null> {
  const { data } = await db.from("source_item").select("language").eq("id", itemId).maybeSingle();
  return data?.language ?? null;
}

async function afterSave(ctx: SaveContext, itemId: string, created: boolean, text: string, title: string | null, sortInput: SortInput = {}): Promise<SaveOutcome> {
  const read = readability(text);
  const language = sortInput.register ? null : (sortInput.language ?? (await pageLanguage(ctx.db, itemId)));
  // A page with no language of its own is sorted with every language's words (the feed's language is only a guess).
  const sort = wordSort(text, language ? [language, ctx.language] : null, null, { cpvCodes: sortInput.cpvCodes ?? null });
  const { error } = await ctx.db.rpc("record_feed_hit", {
    p_feed_id: ctx.feedId,
    p_source_item_id: itemId,
    p_job_run_id: ctx.runId ?? undefined,
    p_account_hint_id: ctx.accountHintId ?? undefined,
    p_word_sort: sort.sort,
    p_readable: read.readable,
    p_readable_note: read.note ?? undefined,
  });
  if (error) return { kind: "failed", reason: `record_feed_hit: ${error.message}` };
  let judgeScore: number | null = null;
  let costUsd = 0;
  let proposals = 0;
  const parkedNames: string[] = [];
  if (created && read.readable && sort.sort !== "noise") {
    const provider = aiProviderConfig();
    if (ctx.autoRead !== false && provider.config) {
      // The reader is the stronger signal: it proposes suggestions (or parks them under a new name) at once.
      const r = await readPage(ctx.db, itemId, { config: provider.config, trigger: "job" }).catch(() => null);
      if (r?.status === "succeeded") {
        proposals = r.proposals;
        costUsd += r.costUsd;
        for (const a of r.agencies) if (a.waiting) parkedNames.push(a.name);
        // The second reader checks what the reader proposed, as the worker does (4 Nov 2026: it ran on 72 of
        // 2,640 reads because save-time reads skipped it). A failure never blocks the save.
        if (r.proposals > 0) {
          const v = await verifyPage(ctx.db, itemId, { config: provider.config, trigger: "job" }).catch(() => null);
          if (v) {
            costUsd += v.costUsd;
            proposals += v.missedProposed;
          }
        }
      }
    } else if (ctx.judge) {
      const verdict = await judgeRelevance(ctx.db, { itemId, title, text, hint: ctx.accountHintName, trigger: "job" });
      if (verdict) {
        judgeScore = verdict.score;
        costUsd += verdict.costUsd;
        await ctx.db.rpc("record_judge_score", { p_source_item_id: itemId, p_score: verdict.score, p_reason: verdict.reason, p_prompt_version: verdict.promptVersion });
      }
    }
  }
  return { kind: "saved", itemId, created, wordSort: sort.sort, readable: read.readable, judgeScore, costUsd, proposals, parkedNames, title };
}

/**
 * Open and save, then the Wayback fallback (owner decision 16, 3 Nov 2026): when our fetch and Firecrawl both fail
 * (403, paywall shell, JavaScript only, timeout), the Internet Archive's
 * closest public copy is saved at its own archive address with "(Wayback Machine copy of <day>)" in the title.
 * A malformed or private address is still refused.
 */
export async function openAndSave(ctx: SaveContext, url: string, opts: { force?: boolean } = {}): Promise<SaveOutcome> {
  const live = await openAndSaveLive(ctx, url, opts.force ?? false);
  const blocked = live.kind === "failed";
  if (!blocked) return live;
  const copy = await waybackCopy(url);
  if (!copy) return { ...live, reason: `${live.reason} (no usable Wayback Machine copy either)` };
  const known = opts.force ? null : await knownItem(ctx.db, copy.viewUrl);
  if (known) {
    await ctx.db.rpc("record_feed_hit", { p_feed_id: ctx.feedId, p_source_item_id: known, p_job_run_id: ctx.runId ?? undefined, p_account_hint_id: ctx.accountHintId ?? undefined, p_word_sort: "maybe" });
    return { kind: "known", itemId: known };
  }
  const saved = await saveRenderedWebSource({ db: ctx.db, url: copy.viewUrl, title: copy.title, publisher: copy.publisher, publishDate: copy.publishDate, language: copy.language, text: copy.text, tier: ctx.tier, isPrimaryPublisher: ctx.isPrimaryPublisher });
  if (!saved.ok) return { kind: "failed", reason: `${live.reason}; Wayback copy could not be saved: ${saved.message}` };
  return afterSave(ctx, saved.itemId, saved.created, saved.text, saved.title, { language: copy.language });
}

/** `force` (Review queue › Processing errors › Retry): fetch again even though the address is saved already. */
async function openAndSaveLive(ctx: SaveContext, url: string, force: boolean): Promise<SaveOutcome> {
  const known = force ? null : await knownItem(ctx.db, url);
  if (known) {
    await ctx.db.rpc("record_feed_hit", { p_feed_id: ctx.feedId, p_source_item_id: known, p_job_run_id: ctx.runId ?? undefined, p_account_hint_id: ctx.accountHintId ?? undefined, p_word_sort: "maybe" });
    return { kind: "known", itemId: known };
  }
  const saved = await saveWebSource({ db: ctx.db, url, tier: ctx.tier, isPrimaryPublisher: ctx.isPrimaryPublisher });
  if (saved.ok && readability(saved.text).readable) return afterSave(ctx, saved.itemId, saved.created, saved.text, saved.title);
  if (saved.ok === false && saved.urlError) return { kind: "refused", reason: saved.message };
  // Our own fetch failed or the text did not save properly (JavaScript, cookie wall): render it with Firecrawl.
  const fc = firecrawlConfig();
  const fcOn = fc ? (await ctx.db.from("job_switch").select("enabled").eq("job", "firecrawl").maybeSingle()).data?.enabled !== false : false;
  // robots.txt does not stop the Firecrawl render (owner, 5 Nov 2026).
  if (fc && fcOn) {
    try {
      const page = await scrapePage(fc, url, { country: ctx.country ?? null, lang: ctx.language });
      if (page.text.trim().length >= 200) {
        const baseTitle = page.title ?? (saved.ok ? saved.title : null) ?? url;
        const title = page.truncatedFromPages ? `${baseTitle} (first ${PDF_MAX_PAGES} of ${page.truncatedFromPages} pages)` : baseTitle;
        const rendered = await saveRenderedWebSource({ db: ctx.db, url: page.url, title, publisher: null, publishDate: page.publishedAt ? page.publishedAt.slice(0, 10) : null, language: page.language, text: page.text, tier: ctx.tier, isPrimaryPublisher: ctx.isPrimaryPublisher });
        if (rendered.ok) {
          const out = await afterSave(ctx, rendered.itemId, rendered.created, rendered.text, rendered.title, { language: page.language });
          return out.kind === "saved" ? { ...out, costUsd: out.costUsd + page.costUsd } : out;
        }
        return rendered.urlError ? { kind: "refused", reason: rendered.message } : { kind: "failed", reason: `${url}: ${rendered.message}` };
      }
    } catch (err) {
      if (!saved.ok) return { kind: "failed", reason: `${url}: ${saved.message}; Firecrawl: ${err instanceof Error ? err.message : String(err)}` };
    }
  }
  if (saved.ok) return afterSave(ctx, saved.itemId, saved.created, saved.text, saved.title);
  return { kind: "failed", reason: `${url}: ${saved.message}` };
}

/** The CPV codes a register record carries (tenders); a waiver or permit has none. */
function registerCpv(record: RegisterRecordInput): string[] {
  const codes = (record.fields as { cpvCodes?: unknown }).cpvCodes;
  return Array.isArray(codes) ? codes.filter((c): c is string => typeof c === "string") : [];
}

/**
 * A register's own fields next to its saved page (S-local-20): code-parsed,
 * never a fact, idempotent on the page. A failure is reported, the page stays.
 */
export async function recordRegister(db: Db, itemId: string, feedId: string, record: RegisterRecordInput): Promise<string | null> {
  const { error } = await db.rpc("record_register_item", {
    p_source_item_id: itemId,
    p_feed_id: feedId,
    p_kind: record.kind,
    p_register: record.register,
    p_fields: record.fields,
    p_parsed_by: "code",
  });
  return error ? `record_register_item: ${error.message}` : null;
}

/** Relevance check + English translation for a new register notice; returns the AI cost. */
export async function registerExtras(ctx: Pick<SaveContext, "db" | "accountHintName">, itemId: string, title: string | null, text: string, record: RegisterRecordInput): Promise<number> {
  let cost = 0;
  const verdict = await judgeRelevance(ctx.db, { itemId, title, text, hint: ctx.accountHintName, trigger: "job" }).catch(() => null);
  if (verdict) {
    cost += verdict.costUsd;
    await ctx.db.rpc("record_judge_score", { p_source_item_id: itemId, p_score: verdict.score, p_reason: verdict.reason, p_prompt_version: verdict.promptVersion });
  }
  if (!isEnglishTitle(record.titleLanguage)) {
    const tr = await translatePage(ctx.db, itemId, "job").catch(() => null);
    if (tr?.ok) cost += tr.costUsd;
  }
  return cost;
}

export async function saveRendered(
  ctx: SaveContext,
  page: { url: string; title: string; publisher: string; publishDate: string | null; language: string | null; text: string; record?: RegisterRecordInput | null },
): Promise<SaveOutcome> {
  const saved = await saveRenderedWebSource({ db: ctx.db, url: page.url, title: page.title, publisher: page.publisher, publishDate: page.publishDate, language: page.language, text: page.text, tier: ctx.tier, isPrimaryPublisher: ctx.isPrimaryPublisher });
  if (!saved.ok) return saved.urlError ? { kind: "refused", reason: saved.message } : { kind: "failed", reason: `${page.url}: ${saved.message}` };
  const registerError = page.record ? await recordRegister(ctx.db, saved.itemId, ctx.feedId, page.record) : null;
  const outcome = await afterSave(ctx, saved.itemId, saved.created, saved.text, saved.title, page.record ? { register: true, cpvCodes: registerCpv(page.record) } : { language: page.language });
  // A new register notice also gets the relevance check (the Tenders board hides
  // off-topic notices by default) and, when its title is not English, a
  // translation (the board shows the English title). Hints only; with AI off
  // both are skipped and the notice still lands.
  if (page.record && saved.created && outcome.kind === "saved") {
    const extra = await registerExtras(ctx, saved.itemId, saved.title, saved.text, page.record);
    outcome.costUsd += extra;
  }
  // A record that could not be written is reported on the run, never dropped silently.
  return registerError && outcome.kind === "saved" ? { ...outcome, registerError: `${page.url}: ${registerError}` } : outcome;
}

/**
 * Backfill for notices saved before the relevance check and title translation
 * ran on register pages (P9c audit, 2 Nov 2026): every register notice with no
 * relevance score, or with a non-English title and no translation, gets them.
 * Titles are re-read from the saved text's "Title:" line; the language comes
 * from TED (`titleLanguage` is not stored), so a title of only ASCII letters is
 * taken as English and skipped.
 */
export async function backfillRegisterExtras(opts: { limit: number }, db: Db = jobDb()): Promise<{ checked: number; scored: number; translated: number; costUsd: number }> {
  // At most 1,000 records a run (PostgREST's cap; `.limit(2000)` returned 1,000 anyway). Newest first.
  const { data: recs, error: recsError } = await db.from("register_record").select("source_item_id, title").order("source_item_id", { ascending: false }).limit(1000);
  if (recsError) throw new Error(`register records: ${recsError.message}`);
  const ids = (recs ?? []).map((r) => r.source_item_id);
  const [triage, trans] = await Promise.all([
    ids.length ? db.from("page_triage").select("source_item_id, judge_score").in("source_item_id", ids) : Promise.resolve({ data: [] as { source_item_id: string; judge_score: number | null }[] }),
    ids.length ? db.from("source_item_translation").select("source_item_id").in("source_item_id", ids) : Promise.resolve({ data: [] as { source_item_id: string }[] }),
  ]);
  const scored = new Set((triage.data ?? []).filter((t) => t.judge_score !== null).map((t) => t.source_item_id));
  const translated = new Set((trans.data ?? []).map((t) => t.source_item_id));
  const nonAscii = (s: string | null) => !!s && /[^\x00-\x7F]/.test(s);
  const todo = (recs ?? []).filter((r) => !scored.has(r.source_item_id) || (nonAscii(r.title) && !translated.has(r.source_item_id))).slice(0, opts.limit);
  let costUsd = 0;
  let nScored = 0;
  let nTranslated = 0;
  for (const r of todo) {
    const { data: item } = await db.from("source_item").select("title, snapshot_path").eq("id", r.source_item_id).maybeSingle();
    const file = item?.snapshot_path ? (await db.storage.from("snapshots").download(item.snapshot_path)).data : null;
    const body = file ? await file.text() : "";
    if (!scored.has(r.source_item_id)) {
      const v = await judgeRelevance(db, { itemId: r.source_item_id, title: item?.title ?? r.title, text: body, hint: null, trigger: "job" }).catch(() => null);
      if (v) {
        costUsd += v.costUsd;
        nScored += 1;
        await db.rpc("record_judge_score", { p_source_item_id: r.source_item_id, p_score: v.score, p_reason: v.reason, p_prompt_version: v.promptVersion });
      }
    }
    if (nonAscii(r.title) && !translated.has(r.source_item_id)) {
      const t = await translatePage(db, r.source_item_id, "job").catch(() => null);
      if (t?.ok) {
        costUsd += t.costUsd;
        nTranslated += 1;
      }
    }
  }
  return { checked: todo.length, scored: nScored, translated: nTranslated, costUsd: Math.round(costUsd * 10_000) / 10_000 };
}
