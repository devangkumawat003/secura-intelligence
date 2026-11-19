import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { blockNorm } from "../rules/normalise";
import type { ActiveBlock, BlockTarget } from "../rules/target";
import {
  BLOCK_REASONS,
  BLOCK_STRENGTHS,
  BLOCK_TARGET_KINDS,
  BLOCKED_PAGE_SIZE,
  NAME_ENTITY_KINDS,
} from "../rules/vocab";
import type { BlockListParams, BlockListResult, BlockRow, CameBackCard } from "./types";

// Read-only queries of the blocking module (block_list, block_hit, v_came_back).
// Each checks the session and Zod-parses what the database returns. They read
// cookies: call them only inside <Suspense> or from a server action.

type Supabase = Awaited<ReturnType<typeof createClient>>;

const blockRowSchema = z.object({
  id: z.uuid(),
  target_kind: z.enum(BLOCK_TARGET_KINDS),
  strength: z.enum(BLOCK_STRENGTHS),
  label: z.string(),
  entity_kind: z.enum(NAME_ENTITY_KINDS).nullable().catch(null),
  person_id: z.uuid().nullable(),
  account_id: z.uuid().nullable(),
  reason: z.enum(BLOCK_REASONS).catch("other"),
  note: z.string().nullable(),
  blocked_by: z.uuid(),
  blocked_at: z.string(),
  undone_by: z.uuid().nullable(),
  undone_at: z.string().nullable(),
  hit_count: z.number().int(),
  last_hit_at: z.string().nullable(),
});
const BLOCK_COLUMNS =
  "id, target_kind, strength, label, entity_kind, person_id, account_id, reason, note, blocked_by, blocked_at, undone_by, undone_at, hit_count, last_hit_at";

/** Team member names by id (empty map when none or unreadable). */
async function userNames(supabase: Supabase, ids: (string | null)[]): Promise<Map<string, string>> {
  const wanted = [...new Set(ids.filter((i): i is string => !!i))];
  const names = new Map<string, string>();
  if (wanted.length === 0) return names;
  const { data, error } = await supabase.from("app_user").select("id, display_name, email").in("id", wanted);
  if (error) throw new Error("Could not load who blocked these. Try again.");
  for (const u of z.array(z.object({ id: z.uuid(), display_name: z.string().nullable(), email: z.string().nullable() })).parse(data)) {
    names.set(u.id, u.display_name ?? u.email ?? "Someone");
  }
  return names;
}

// ---------------------------------------------------------------------------
// Blocked page
// ---------------------------------------------------------------------------

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** `?kind=&strength=&undone=1&q=&page=` → validated params (bad values are ignored). */
export function parseBlockListParams(sp: Record<string, string | string[] | undefined>): BlockListParams {
  const kind = z.enum(BLOCK_TARGET_KINDS).safeParse(first(sp.kind));
  const strength = z.enum(BLOCK_STRENGTHS).safeParse(first(sp.strength));
  const page = z.coerce.number().int().min(1).max(10_000).safeParse(first(sp.page));
  return {
    kind: kind.success ? kind.data : null,
    strength: strength.success ? strength.data : null,
    showUndone: first(sp.undone) === "1",
    q: (first(sp.q) ?? "").trim().slice(0, 200),
    page: page.success ? page.data : 1,
  };
}

/** Characters that break PostgREST `ilike` / `or=(…)` syntax. */
const sanitizeSearch = (q: string) => q.replace(/[%_,()*\\"']/g, " ").replace(/\s+/g, " ").trim();

/** Everything blocked (active first by default; with history when `showUndone`), newest first, 100 per page. */
export async function listBlocks(params: BlockListParams): Promise<BlockListResult> {
  await requireUser();
  const supabase = await createClient();
  const from = (params.page - 1) * BLOCKED_PAGE_SIZE;
  let query = supabase
    .from("block_list")
    .select(BLOCK_COLUMNS, { count: "exact" })
    .order("blocked_at", { ascending: false })
    .range(from, from + BLOCKED_PAGE_SIZE - 1);
  if (!params.showUndone) query = query.is("undone_at", null);
  if (params.kind) query = query.eq("target_kind", params.kind);
  if (params.strength) query = query.eq("strength", params.strength);
  const q = sanitizeSearch(params.q);
  if (q) query = query.or(`label.ilike."*${q}*",note.ilike."*${q}*"`);

  const { data, error, count } = await query;
  if (error) throw new Error("Could not load the Blocked list. Try again.");
  const raw = z.array(blockRowSchema).parse(data ?? []);
  const names = await userNames(supabase, raw.flatMap((r) => [r.blocked_by, r.undone_by]));

  const rows: BlockRow[] = raw.map((r) => ({
    id: r.id,
    targetKind: r.target_kind,
    strength: r.strength,
    label: r.label,
    entityKind: r.entity_kind,
    personId: r.person_id,
    accountId: r.account_id,
    reason: r.reason,
    note: r.note,
    blockedByName: names.get(r.blocked_by) ?? null,
    blockedAt: r.blocked_at,
    undoneByName: r.undone_by ? (names.get(r.undone_by) ?? null) : null,
    undoneAt: r.undone_at,
    hitCount: r.hit_count,
    lastHitAt: r.last_hit_at,
  }));
  return {
    rows,
    total: count ?? rows.length,
    page: params.page,
    pageSize: BLOCKED_PAGE_SIZE,
    isFiltered: params.kind !== null || params.strength !== null || q !== "",
  };
}

// ---------------------------------------------------------------------------
// The active block on one thing
// ---------------------------------------------------------------------------

const activeSchema = z.object({
  id: z.uuid(),
  strength: z.enum(BLOCK_STRENGTHS),
  reason: z.string(),
  blocked_by: z.uuid(),
  blocked_at: z.string(),
});

/** The active block on a person, organisation, name spelling or website (subdomains included), or null. */
export async function getActiveBlock(target: BlockTarget): Promise<ActiveBlock> {
  await requireUser();
  const supabase = await createClient();
  const base = () =>
    supabase.from("block_list").select("id, strength, reason, blocked_by, blocked_at").is("undone_at", null).limit(1);

  let res;
  if (target.kind === "person") {
    if (!z.uuid().safeParse(target.personId).success) return null;
    res = await base().eq("target_kind", "person").eq("person_id", target.personId).maybeSingle();
  } else if (target.kind === "account") {
    if (!z.uuid().safeParse(target.accountId).success) return null;
    res = await base().eq("target_kind", "account").eq("account_id", target.accountId).maybeSingle();
  } else if (target.kind === "name_spelling") {
    const key = blockNorm(target.text);
    if (!key) return null;
    res = await base().eq("target_kind", "name_spelling").eq("entity_kind", target.entityKind).eq("key_norm", key).maybeSingle();
  } else {
    // Same matching as add_source_item (the site or a parent domain).
    const hit = await supabase.rpc("find_website_block", { p_url: target.url });
    if (hit.error) throw new Error("Could not check whether this website is blocked.");
    const id = hit.data?.[0]?.block_id;
    if (!id) return null;
    res = await base().eq("id", id).maybeSingle();
  }
  if (res.error) throw new Error("Could not check whether this is blocked.");
  if (!res.data) return null;
  const row = activeSchema.parse(res.data);
  const names = await userNames(supabase, [row.blocked_by]);
  return {
    blockId: row.id,
    strength: row.strength,
    reason: row.reason,
    blockedByName: names.get(row.blocked_by) ?? null,
    blockedAt: row.blocked_at,
  };
}

/** A block by id (any state): its strength and label, e.g. to explain why a name was dropped. */
export async function getBlockById(id: string): Promise<{ strength: "block" | "never"; label: string; active: boolean } | null> {
  await requireUser();
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("block_list").select("strength, label, undone_at").eq("id", id).maybeSingle();
  if (error || !data) return null;
  const strength = z.enum(BLOCK_STRENGTHS).safeParse(data.strength);
  if (!strength.success) return null;
  return { strength: strength.data, label: data.label, active: data.undone_at === null };
}

// ---------------------------------------------------------------------------
// To do › Came back
// ---------------------------------------------------------------------------

const cameBackSchema = z.object({
  hit_id: z.uuid(),
  block_id: z.uuid(),
  raw_text: z.string(),
  target_kind: z.enum(BLOCK_TARGET_KINDS),
  strength: z.enum(BLOCK_STRENGTHS),
  label: z.string(),
  reason: z.string(),
  note: z.string().nullable(),
  blocked_by_name: z.string().nullable(),
  blocked_at: z.string().nullable(),
  source_item_id: z.uuid().nullable(),
  item_title: z.string().nullable(),
  item_url: z.string().nullable(),
  mention_id: z.uuid().nullable(),
  created_at: z.string().nullable(),
});

/** Blocked things that came back and wait for a decision, oldest first. */
export async function listCameBack(limit: number, country: string | null = null): Promise<CameBackCard[]> {
  await requireUser();
  const n = Math.min(Math.max(1, Math.floor(limit)), 100);
  const supabase = await createClient();
  let q = supabase
    .from("v_came_back")
    .select(
      "hit_id, block_id, raw_text, target_kind, strength, label, reason, note, blocked_by_name, blocked_at, source_item_id, item_title, item_url, mention_id, created_at",
    );
  // Scope country (S-local-80): the block's country, else the blocked account's; the same filter as review_counts().
  if (country) q = q.eq("country_code", country);
  const { data, error } = await q.order("created_at", { ascending: true }).limit(n);
  if (error) throw new Error("Could not load what came back. Try again.");
  return z
    .array(cameBackSchema)
    .parse(data ?? [])
    .map((r) => ({
      hitId: r.hit_id,
      blockId: r.block_id,
      rawText: r.raw_text,
      targetKind: r.target_kind,
      strength: r.strength,
      label: r.label,
      reason: r.reason,
      note: r.note,
      blockedByName: r.blocked_by_name,
      blockedAt: r.blocked_at,
      itemId: r.source_item_id,
      itemTitle: r.item_title,
      itemUrl: r.item_url,
      mentionId: r.mention_id,
      cameBackAt: r.created_at,
    }));
}
