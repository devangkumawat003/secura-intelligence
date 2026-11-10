import "server-only";
import { z } from "zod";
import { suggestAgencyType } from "@/modules/accounts";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { parseMentionContext, splitEventYear } from "./context";
import {
  MENTION_KINDS,
  QUEUE_MAX_PAGE_SIZE,
  QUEUE_PAGE_SIZE,
  QUEUE_STATUSES,
  SUGGEST_MIN,
  type AccountRef,
  type Candidate,
  type MatchCardsResult,
  type MentionKind,
  type QueueGroup,
  type QueueMention,
  type ResolveQueueParams,
  type ResolveQueueResult,
} from "./types";

// Read-only queries for /resolve (P4, PRD 6.6 steps 3–5, 10.4). Every
// function checks the session first and Zod-parses what the database returns.

type Client = Awaited<ReturnType<typeof createClient>>;

// ---------------------------------------------------------------------------
// Search params
// ---------------------------------------------------------------------------

const first = (v: unknown) => (Array.isArray(v) ? v[0] : v);
const paramsSchema = z.object({
  kind: z.preprocess(first, z.enum(MENTION_KINDS).nullable().catch(null)).default(null),
  status: z.preprocess(first, z.enum(QUEUE_STATUSES).nullable().catch(null)).default(null),
  page: z.preprocess(first, z.coerce.number().int().min(1).max(10_000).catch(1)).default(1),
});

/** Parse `/resolve` search params; bad values fall back to defaults. */
export function parseResolveParams(raw: Record<string, string | string[] | undefined>): ResolveQueueParams {
  return paramsSchema.parse(raw);
}

// ---------------------------------------------------------------------------
// Queue
// ---------------------------------------------------------------------------

const queueRowSchema = z.object({
  mention_id: z.uuid(),
  entity_kind: z.enum(MENTION_KINDS),
  raw_text: z.string(),
  text_prefix: z.string().nullable(),
  text_suffix: z.string().nullable(),
  context: z.unknown(),
  resolution: z.enum(QUEUE_STATUSES),
  match_score: z.number().nullable(),
  created_at: z.string(),
  source_item_id: z.uuid().nullable(),
  source_title: z.string().nullable(),
  source_url: z.string().nullable(),
  source_publisher: z.string().nullable(),
});
type QueueRow = z.infer<typeof queueRowSchema>;

const QUEUE_COLUMNS =
  "mention_id, entity_kind, raw_text, text_prefix, text_suffix, context, resolution, match_score, created_at, source_item_id, source_title, source_url, source_publisher";

/** Run async work over items with at most `limit` in flight. */
async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i] as T);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

/** Organisations already linked from mentions on these pages, per page. */
async function linkedAccountsByPage(supabase: Client, itemIds: string[]): Promise<Map<string, AccountRef[]>> {
  const map = new Map<string, AccountRef[]>();
  if (itemIds.length === 0) return map;
  const { data, error } = await supabase
    .from("mention")
    .select("source_item_id, resolved_account_id")
    .in("source_item_id", itemIds)
    .eq("entity_kind", "account")
    .in("resolution", ["auto_linked", "linked", "created"])
    .not("resolved_account_id", "is", null)
    .limit(1000);
  if (error) throw new Error(`Could not load linked organisations: ${error.message}`);
  const rows = z.array(z.object({ source_item_id: z.uuid(), resolved_account_id: z.uuid() })).parse(data);
  const ids = [...new Set(rows.map((r) => r.resolved_account_id))];
  if (ids.length === 0) return map;
  const { data: accounts, error: accErr } = await supabase
    .from("account")
    .select("id, canonical_name, merged_into_id")
    .in("id", ids);
  if (accErr) throw new Error(`Could not load linked organisations: ${accErr.message}`);
  const names = new Map(
    z
      .array(z.object({ id: z.uuid(), canonical_name: z.string(), merged_into_id: z.uuid().nullable() }))
      .parse(accounts)
      .map((a) => [a.id, a.canonical_name]),
  );
  for (const r of rows) {
    const list = map.get(r.source_item_id) ?? [];
    if (!list.some((a) => a.id === r.resolved_account_id)) {
      list.push({ id: r.resolved_account_id, name: names.get(r.resolved_account_id) ?? "Organisation" });
    }
    map.set(r.source_item_id, list);
  }
  return map;
}

const accountMatchSchema = z.array(
  z.object({ account_id: z.uuid(), canonical_name: z.string(), matched_alias: z.string().nullable(), score: z.number() }),
);
const personMatchSchema = z.array(
  z.object({
    person_id: z.uuid(),
    full_name: z.string(),
    current_title: z.string().nullable(),
    current_account: z.string().nullable(),
    score: z.number(),
  }),
);
const eventMatchSchema = z.array(
  z.object({
    series_id: z.uuid(),
    series_name: z.string(),
    edition_id: z.uuid().nullable(),
    edition_label: z.string().nullable(),
    score: z.number(),
  }),
);

/** Top 3 candidates for one mention (G.5: below 0.4 is not suggested). */
async function candidatesFor(
  supabase: Client,
  kind: MentionKind,
  text: string,
  opts: { country: string | null; accountId: string | null; year: number | null },
): Promise<Candidate[]> {
  let out: Candidate[] = [];
  if (kind === "account") {
    // One row per alias: fetch more, keep each account's best alias.
    const { data, error } = await supabase.rpc("top_account_matches", {
      p_name: text,
      p_country_code: opts.country ?? undefined,
      p_limit: 12,
    });
    if (error) throw new Error(`Could not match organisations: ${error.message}`);
    const seen = new Set<string>();
    for (const m of accountMatchSchema.parse(data)) {
      if (seen.has(m.account_id)) continue;
      seen.add(m.account_id);
      out.push({
        targetId: m.account_id,
        label: m.canonical_name,
        detail: m.matched_alias && m.matched_alias !== m.canonical_name ? `also called “${m.matched_alias}”` : null,
        score: m.score,
      });
    }
  } else if (kind === "person") {
    const { data, error } = await supabase.rpc("top_person_matches", {
      p_name: text,
      p_account_id: opts.accountId ?? undefined,
      p_limit: 10,
    });
    if (error) throw new Error(`Could not match people: ${error.message}`);
    const seen = new Set<string>();
    for (const m of personMatchSchema.parse(data)) {
      if (seen.has(m.person_id)) continue;
      seen.add(m.person_id);
      const job = [m.current_title, m.current_account].filter(Boolean).join(" at ");
      out.push({ targetId: m.person_id, label: m.full_name, detail: job || "Job not known", score: m.score });
    }
  } else {
    const { data, error } = await supabase.rpc("top_event_matches", {
      p_name: text,
      p_year: opts.year ?? undefined,
      p_limit: 3,
    });
    if (error) throw new Error(`Could not match events: ${error.message}`);
    out = eventMatchSchema.parse(data).map((m) => ({
      targetId: m.edition_id,
      seriesId: m.series_id,
      label: m.series_name,
      detail: m.edition_label
        ? `The ${m.edition_label} event`
        : opts.year
          ? `We don't have the ${opts.year} one yet`
          : "No year given",
      score: m.score,
    }));
  }
  return out.filter((c) => c.score >= SUGGEST_MIN).slice(0, 3);
}

function groupRows(rows: { row: QueueRow; mention: QueueMention }[], pageAccounts: Map<string, AccountRef[]>): QueueGroup[] {
  const groups = new Map<string, QueueGroup>();
  for (const { row, mention } of rows) {
    const key = row.source_item_id ?? "__import__";
    let g = groups.get(key);
    if (!g) {
      g = {
        sourceItemId: row.source_item_id,
        title: row.source_item_id ? row.source_title || row.source_url || "Untitled page" : "An import",
        url: row.source_url,
        publisher: row.source_publisher,
        pageAccounts: row.source_item_id ? (pageAccounts.get(row.source_item_id) ?? []) : [],
        mentions: [],
      };
      groups.set(key, g);
    }
    g.mentions.push(mention);
  }
  return [...groups.values()];
}

/** v_resolve_queue, oldest first, paged (≤ 50), grouped by source page, with top-3 candidates. */
export async function listResolveQueue(params: ResolveQueueParams): Promise<ResolveQueueResult> {
  await requireUser();
  const supabase = await createClient();
  const pageSize = Math.min(Math.max(1, Math.floor(params.pageSize ?? QUEUE_PAGE_SIZE)), QUEUE_MAX_PAGE_SIZE);

  const run = async (page: number) => {
    let q = supabase.from("v_resolve_queue").select(QUEUE_COLUMNS, { count: "exact" });
    if (params.kind) q = q.eq("entity_kind", params.kind);
    if (params.status) q = q.eq("resolution", params.status);
    const from = (page - 1) * pageSize;
    return q.order("created_at", { ascending: true }).order("mention_id").range(from, from + pageSize - 1);
  };

  let page = params.page;
  let res = await run(page);
  if (res.error) throw new Error(`Could not load the names waiting for a match: ${res.error.message}`);
  const total = res.count ?? 0;
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  if (page > lastPage) {
    page = lastPage;
    res = await run(page);
    if (res.error) throw new Error(`Could not load the names waiting for a match: ${res.error.message}`);
  }

  const waitingRes =
    params.kind || params.status
      ? await supabase.from("v_resolve_queue").select("mention_id", { count: "exact", head: true })
      : null;
  if (waitingRes?.error) throw new Error(`Could not count the names waiting for a match: ${waitingRes.error.message}`);
  const waiting = waitingRes ? (waitingRes.count ?? 0) : total;

  const rows = z.array(queueRowSchema).parse(res.data ?? []);
  const itemIds = [...new Set(rows.map((r) => r.source_item_id).filter((v): v is string => v !== null))];
  const pageAccounts = await linkedAccountsByPage(supabase, itemIds);

  const built = await mapLimit(rows, 8, async (row) => {
    const context = parseMentionContext(row.context);
    const linked = row.source_item_id ? (pageAccounts.get(row.source_item_id) ?? []) : [];
    const event = row.entity_kind === "event" ? splitEventYear(row.raw_text, context.year) : null;
    const candidates = await candidatesFor(supabase, row.entity_kind, event?.name ?? row.raw_text, {
      country: context.country,
      // People: boost the organisation linked on the same page, when exactly one.
      accountId: linked.length === 1 ? (linked[0]?.id ?? null) : null,
      year: event?.year ?? null,
    });
    const mention: QueueMention = {
      id: row.mention_id,
      kind: row.entity_kind,
      rawText: row.raw_text,
      prefix: row.text_prefix,
      suffix: row.text_suffix,
      context,
      status: row.resolution,
      matchScore: row.match_score,
      createdAt: row.created_at,
      candidates,
      suggestedAgencyType: row.entity_kind === "account" ? (suggestAgencyType(row.raw_text)?.type ?? null) : null,
      eventName: event?.name ?? null,
      eventYear: event?.year ?? null,
    };
    return { row, mention };
  });

  return { groups: groupRows(built, pageAccounts), total, waiting, page, pageSize };
}

/** To do › Match names: the `limit` oldest waiting names, one card each, with their page. */
export async function listMatchCards(limit: number): Promise<MatchCardsResult> {
  const result = await listResolveQueue({ kind: null, status: null, page: 1, pageSize: limit });
  return {
    total: result.total,
    cards: result.groups.flatMap((g) =>
      g.mentions.map((mention) => ({
        mention,
        page: { id: g.sourceItemId, title: g.title, publisher: g.publisher },
        pageAccounts: g.pageAccounts,
      })),
    ),
  };
}
