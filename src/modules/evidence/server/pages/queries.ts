import "server-only";
import { cache } from "react";
import { z } from "zod";
import { checkQuote } from "@/modules/extraction";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { contentHash } from "../../rules/content-hash";
import {
  MENTION_KINDS,
  MENTION_RESOLUTIONS,
  PAGE_DERIVATIONS,
  PAGE_TIERS,
  type MentionView,
  type PageRef,
  type SavedPage,
  type SavedPagesResult,
  type SnapshotResult,
  type UnreadPagesResult,
  type PageCollectedInfo,
  type HiddenPageRow,
} from "./types";

// Read-only queries for saved pages (P4). Each checks the session first and
// Zod-parses what the database returns. Mutations live in actions.ts.

export const UNREAD_PAGE_SIZE = 100;
export const SNAPSHOT_BUCKET = "snapshots";

const uuid = z.uuid();
export const isUuid = (v: string) => uuid.safeParse(v).success;

/** `items/<sha256>.txt`: one object per distinct cleaned text (dedupes identical content). */
export const snapshotPathFor = (hash: string) => `items/${hash}.txt`;

// ---------------------------------------------------------------------------
// Unread pages (v_unread_pages)
// ---------------------------------------------------------------------------

const unreadRowSchema = z.object({
  source_item_id: z.uuid(),
  title: z.string().nullable(),
  url: z.string(),
  publisher: z.string().nullable(),
  publish_date: z.string().nullable(),
  tier: z.enum(PAGE_TIERS).nullable(),
  fetched_at: z.string(),
  language: z.string().nullable(),
});
const collectedSchema = z.object({
  feed_id: z.uuid().nullable().optional(),
  feed_name: z.string().nullable().optional(),
  account_hint_id: z.uuid().nullable().optional(),
  account_hint_name: z.string().nullable().optional(),
  word_sort: z.enum(["relevant", "maybe", "noise"]).nullable().optional(),
  judge_score: z.number().int().nullable().optional(),
  judge_reason: z.string().nullable().optional(),
  readable: z.boolean().nullable().optional(),
  readable_note: z.string().nullable().optional(),
});
const COLLECTED_COLUMNS = "feed_id, feed_name, account_hint_id, account_hint_name, word_sort, judge_score, judge_reason, readable, readable_note";
function collectedOf(r: z.infer<typeof collectedSchema>): PageCollectedInfo | null {
  if (!r.feed_id) return null;
  return {
    feedId: r.feed_id,
    feedName: r.feed_name ?? "a feed",
    accountHint: r.account_hint_id ? { id: r.account_hint_id, name: r.account_hint_name ?? "an agency" } : null,
    wordSort: r.word_sort ?? null,
    judgeScore: r.judge_score ?? null,
    judgeReason: r.judge_reason ?? null,
    readable: r.readable ?? true,
    readableNote: r.readable_note ?? null,
  };
}

/**
 * Saved pages with nothing marked yet (FR-AIC-2). Default: newest first, 100
 * per page. The To do inbox asks for the oldest first and a small `pageSize`.
 */
export async function listUnreadPages(
  page = 1,
  opts: { oldestFirst?: boolean; pageSize?: number } = {},
): Promise<UnreadPagesResult> {
  await requireUser();
  const supabase = await createClient();
  const pageNo = Math.max(1, Math.floor(page));
  const pageSize = Math.min(Math.max(1, Math.floor(opts.pageSize ?? UNREAD_PAGE_SIZE)), UNREAD_PAGE_SIZE);
  const from = (pageNo - 1) * pageSize;
  const { data, error, count } = await supabase
    .from("v_unread_pages")
    .select(`source_item_id, title, url, publisher, publish_date, tier, fetched_at, language, ${COLLECTED_COLUMNS}`, { count: "exact" })
    .order("fetched_at", { ascending: Boolean(opts.oldestFirst) })
    .range(from, from + pageSize - 1);
  if (error) throw new Error(`Could not load unread pages: ${error.message}`);
  const rows = z.array(unreadRowSchema.extend(collectedSchema.shape)).parse(data ?? []);
  return {
    rows: rows.map((r) => ({
      id: r.source_item_id,
      title: r.title ?? r.url,
      url: r.url,
      publisher: r.publisher,
      publishDate: r.publish_date,
      tier: r.tier,
      fetchedAt: r.fetched_at,
      language: r.language,
      collected: collectedOf(r),
    })),
    total: count ?? rows.length,
    page: pageNo,
    pageSize,
  };
}

/** Collected pages hidden from To do: sorted as noise, or decided by a person (S-10). Newest first. */
export async function listHiddenPages(opts: { limit?: number } = {}): Promise<{ rows: HiddenPageRow[]; total: number }> {
  await requireUser();
  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from("v_hidden_pages")
    .select(`source_item_id, title, url, publisher, publish_date, tier, fetched_at, language, status, decided_at, ${COLLECTED_COLUMNS}`, { count: "exact" })
    .order("fetched_at", { ascending: false })
    .limit(Math.min(opts.limit ?? 50, 200));
  if (error) throw new Error(`Could not load hidden pages: ${error.message}`);
  const rows = z.array(unreadRowSchema.extend(collectedSchema.shape).extend({ status: z.enum(["to_read", "added", "watching", "dismissed"]), decided_at: z.string().nullable() })).parse(data ?? []);
  return {
    rows: rows.map((r) => ({
      id: r.source_item_id,
      title: r.title ?? r.url,
      url: r.url,
      publisher: r.publisher,
      publishDate: r.publish_date,
      tier: r.tier,
      fetchedAt: r.fetched_at,
      language: r.language,
      collected: collectedOf(r),
      status: r.status,
      decidedAt: r.decided_at,
    })),
    total: count ?? rows.length,
  };
}

// ---------------------------------------------------------------------------
// All saved pages (v_saved_pages): latest version of each URL, newest first
// ---------------------------------------------------------------------------

const savedRowSchema = unreadRowSchema.extend({
  is_primary_publisher: z.boolean(),
  derivation: z.enum(PAGE_DERIVATIONS).nullable(),
  mention_count: z.number(),
  evidence_count: z.number(),
});

/** Saved pages (`/pages`). `q` matches title, URL or publisher (case-insensitive). */
export async function listSavedPages(page = 1, q = ""): Promise<SavedPagesResult> {
  await requireUser();
  const supabase = await createClient();
  const pageNo = Math.max(1, Math.floor(page));
  const from = (pageNo - 1) * UNREAD_PAGE_SIZE;
  const term = q.trim().slice(0, 200);
  let query = supabase
    .from("v_saved_pages")
    .select(
      "source_item_id, title, url, publisher, publish_date, tier, fetched_at, language, is_primary_publisher, derivation, mention_count, evidence_count",
      { count: "exact" },
    )
    .order("fetched_at", { ascending: false })
    .range(from, from + UNREAD_PAGE_SIZE - 1);
  if (term) {
    // Escape PostgREST or-filter syntax characters before building the pattern.
    const safe = term.replace(/[%_,()\\]/g, " ").trim();
    if (safe) query = query.or(`title.ilike.%${safe}%,url.ilike.%${safe}%,publisher.ilike.%${safe}%`);
  }
  const { data, error, count } = await query;
  if (error) throw new Error(`Could not load saved pages: ${error.message}`);
  const rows = z.array(savedRowSchema).parse(data ?? []);
  return {
    rows: rows.map((r) => ({
      id: r.source_item_id,
      title: r.title ?? r.url,
      url: r.url,
      publisher: r.publisher,
      publishDate: r.publish_date,
      tier: r.tier,
      fetchedAt: r.fetched_at,
      language: r.language,
      collected: null,
      isPrimaryPublisher: r.is_primary_publisher,
      derivation: r.derivation,
      mentionCount: r.mention_count,
      evidenceCount: r.evidence_count,
    })),
    total: count ?? rows.length,
    page: pageNo,
    pageSize: UNREAD_PAGE_SIZE,
    q: term,
  };
}

// ---------------------------------------------------------------------------
// One saved page
// ---------------------------------------------------------------------------

const itemSchema = z.object({
  id: z.uuid(),
  url: z.string(),
  title: z.string().nullable(),
  publisher: z.string().nullable(),
  publish_date: z.string().nullable(),
  language: z.string().nullable(),
  tier: z.enum(PAGE_TIERS),
  is_primary_publisher: z.boolean(),
  fetched_at: z.string(),
  content_hash: z.string(),
  snapshot_path: z.string().nullable(),
  origin_item_id: z.uuid().nullable(),
  derivation: z.enum(PAGE_DERIVATIONS).nullable(),
  supersedes_item_id: z.uuid().nullable(),
  // image and video items (S-local-53) and crm carriers have public or internal addresses of their own: shown like web pages.
  capture_kind: z.enum(["web", "pasted_text", "file", "team_note", "crm", "image", "video", "crm_call", "crm_note"]),
  captured_from: z.string().nullable(),
  written_by: z.uuid().nullable(),
});

const refSchema = z.object({
  id: z.uuid(),
  title: z.string().nullable(),
  url: z.string(),
  publisher: z.string().nullable(),
  derivation: z.enum(PAGE_DERIVATIONS).nullable(),
});
const REF_COLUMNS = "id, title, url, publisher, derivation";
const toRef = (r: z.infer<typeof refSchema>): PageRef => ({
  id: r.id,
  title: r.title ?? r.url,
  url: r.url,
  publisher: r.publisher,
  derivation: r.derivation,
});

export type SavedPageLookup = { status: "ok"; page: SavedPage } | { status: "not_found" };

/** The source_item with its origin, versions and copies. Deduped per request. */
export const getSavedPage = cache(async (id: string): Promise<SavedPageLookup> => {
  await requireUser();
  if (!isUuid(id)) return { status: "not_found" };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("source_item")
    .select(
      "id, url, title, publisher, publish_date, language, tier, is_primary_publisher, fetched_at, content_hash, snapshot_path, origin_item_id, derivation, supersedes_item_id, capture_kind, captured_from, written_by",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load the page: ${error.message}`);
  if (!data) return { status: "not_found" };
  const item = itemSchema.parse(data);

  const one = async (column: "id" | "supersedes_item_id", value: string | null) => {
    if (!value) return null;
    const res = await supabase.from("source_item").select(REF_COLUMNS).eq(column, value).order("fetched_at", { ascending: false }).limit(1);
    if (res.error) throw new Error(`Could not load linked pages: ${res.error.message}`);
    const row = res.data?.[0];
    return row ? toRef(refSchema.parse(row)) : null;
  };

  const [origin, supersedes, supersededBy, copiesRes] = await Promise.all([
    one("id", item.origin_item_id),
    one("id", item.supersedes_item_id),
    one("supersedes_item_id", item.id),
    // Images and frames saved from this page share its origin (S-local-53); they are not copies of it.
    supabase.from("source_item").select(REF_COLUMNS).eq("origin_item_id", item.id).neq("capture_kind", "image").order("fetched_at", { ascending: false }).limit(50),
  ]);
  if (copiesRes.error) throw new Error(`Could not load copies: ${copiesRes.error.message}`);

  let writtenBy: string | null = null;
  if (item.written_by) {
    const { data: writer } = await supabase.from("app_user").select("display_name, email").eq("id", item.written_by).maybeSingle();
    writtenBy = writer?.display_name ?? writer?.email ?? null;
  }

  return {
    status: "ok",
    page: {
      id: item.id,
      url: item.url,
      title: item.title ?? item.url,
      publisher: item.publisher,
      publishDate: item.publish_date,
      language: item.language,
      tier: item.tier,
      isPrimaryPublisher: item.is_primary_publisher,
      fetchedAt: item.fetched_at,
      contentHash: item.content_hash,
      snapshotPath: item.snapshot_path,
      origin,
      derivation: item.derivation,
      supersedes,
      supersededBy,
      copies: z.array(refSchema).parse(copiesRes.data ?? []).map(toRef),
      capture:
        item.capture_kind === "pasted_text" || item.capture_kind === "file" || item.capture_kind === "team_note" || item.capture_kind === "crm_call" || item.capture_kind === "crm_note"
          ? { kind: item.capture_kind, from: item.captured_from, writtenBy }
          : null,
    },
  };
});

/** The stored snapshot text (Storage, user client), checked against the item's hash. */
export const getSnapshotText = cache(async (page: Pick<SavedPage, "snapshotPath" | "contentHash">): Promise<SnapshotResult> => {
  await requireUser();
  if (!page.snapshotPath) {
    return { status: "missing", message: "This page was saved without its text." };
  }
  const supabase = await createClient();
  const { data, error } = await supabase.storage.from(SNAPSHOT_BUCKET).download(page.snapshotPath);
  if (error || !data) {
    return { status: "missing", message: `The saved text could not be read (${error?.message ?? "nothing came back"}). Try again later.` };
  }
  const text = await data.text();
  return { status: "ok", text, hashMatches: contentHash(text) === page.contentHash };
});

// ---------------------------------------------------------------------------
// Mentions on a page
// ---------------------------------------------------------------------------

const mentionSchema = z.object({
  id: z.uuid(),
  entity_kind: z.enum(MENTION_KINDS),
  raw_text: z.string(),
  text_prefix: z.string().nullable(),
  text_suffix: z.string().nullable(),
  resolution: z.enum(MENTION_RESOLUTIONS),
  match_score: z.coerce.number().nullable(),
  context: z.record(z.string(), z.unknown()).nullable(),
  created_at: z.string(),
  resolved_account_id: z.uuid().nullable(),
  resolved_person_id: z.uuid().nullable(),
  resolved_edition_id: z.uuid().nullable(),
});

const MENTION_LIMIT = 1000;

/** Names marked on a page, located in the snapshot text with checkQuote. */
export async function getPageMentions(itemId: string, snapshotText: string | null): Promise<MentionView[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("mention")
    .select(
      "id, entity_kind, raw_text, text_prefix, text_suffix, resolution, match_score, context, created_at, resolved_account_id, resolved_person_id, resolved_edition_id",
    )
    .eq("source_item_id", itemId)
    .order("created_at", { ascending: true })
    .limit(MENTION_LIMIT);
  if (error) throw new Error(`Could not load mentions: ${error.message}`);
  const rows = z.array(mentionSchema).parse(data ?? []);

  const ids = (pick: (r: (typeof rows)[number]) => string | null) => [...new Set(rows.map(pick).filter((v): v is string => !!v))];
  const accountIds = ids((r) => r.resolved_account_id);
  const personIds = ids((r) => r.resolved_person_id);
  const editionIds = ids((r) => r.resolved_edition_id);

  const [accounts, people, editions] = await Promise.all([
    accountIds.length
      ? supabase.from("account").select("id, canonical_name").in("id", accountIds)
      : Promise.resolve({ data: [], error: null }),
    personIds.length ? supabase.from("person").select("id, full_name").in("id", personIds) : Promise.resolve({ data: [], error: null }),
    editionIds.length
      ? supabase.from("event_edition").select("id, edition_label, event_series(name)").in("id", editionIds)
      : Promise.resolve({ data: [], error: null }),
  ]);
  for (const r of [accounts, people, editions]) {
    if (r.error) throw new Error(`Could not load linked records: ${r.error.message}`);
  }
  const accountName = new Map(
    z.array(z.object({ id: z.string(), canonical_name: z.string() })).parse(accounts.data ?? []).map((a) => [a.id, a.canonical_name]),
  );
  const personName = new Map(
    z.array(z.object({ id: z.string(), full_name: z.string() })).parse(people.data ?? []).map((p) => [p.id, p.full_name]),
  );
  const editionName = new Map(
    z
      .array(
        z.object({
          id: z.string(),
          edition_label: z.string(),
          event_series: z.object({ name: z.string() }).nullable().catch(null),
        }),
      )
      .parse(editions.data ?? [])
      .map((e) => [e.id, e.event_series ? `${e.event_series.name} ${e.edition_label}` : e.edition_label]),
  );

  return rows.map((r): MentionView => {
    let resolved: MentionView["resolved"] = null;
    if (r.resolved_account_id) {
      resolved = { id: r.resolved_account_id, label: accountName.get(r.resolved_account_id) ?? "Account", href: `/accounts/${r.resolved_account_id}` };
    } else if (r.resolved_person_id) {
      resolved = { id: r.resolved_person_id, label: personName.get(r.resolved_person_id) ?? "Person", href: null };
    } else if (r.resolved_edition_id) {
      resolved = { id: r.resolved_edition_id, label: editionName.get(r.resolved_edition_id) ?? "Event edition", href: null };
    }

    let range: MentionView["range"] = null;
    if (snapshotText) {
      const hit = checkQuote({
        pageText: snapshotText,
        quote: r.raw_text,
        prefix: r.text_prefix ?? undefined,
        suffix: r.text_suffix ?? undefined,
      });
      if (hit.found) range = { start: hit.start, end: hit.end };
    }

    const context: Record<string, string> = {};
    for (const [k, v] of Object.entries(r.context ?? {})) {
      if (typeof v === "string" || typeof v === "number") context[k] = String(v);
    }

    return {
      id: r.id,
      kind: r.entity_kind,
      rawText: r.raw_text,
      prefix: r.text_prefix,
      suffix: r.text_suffix,
      resolution: r.resolution,
      matchScore: r.match_score,
      context,
      createdAt: r.created_at,
      resolved,
      range,
    };
  });
}
