import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { selectAll } from "@/shared/paging";
import { createClient } from "@/shared/supabase/server";

/**
 * Settings › Research sources (S-local-40, board V7_SetSources): the level rows
 * of v_source_tree (Europe, one per country), and the feeds under one opened
 * level, paged. Review queue › Processing errors: unreadable pages grouped by
 * the source that found them.
 */
export type SourceLevelRow = {
  level: "europe" | "country";
  country: string | null;
  sources: number;
  pagesRead: number;
  pagesWithFacts: number;
  lastRunAt: string | null;
  status: string;
};
export type SourceFeedRow = {
  feedId: string;
  name: string;
  level: string;
  lane: string;
  kind: string;
  schedule: string;
  cadenceDays: number;
  trust: string;
  enabled: boolean;
  status: string;
  lastRunAt: string | null;
  pagesRead: number;
  pagesWithFacts: number;
};
export type SourceTree = {
  levels: SourceLevelRow[];
  open: { key: string; feeds: SourceFeedRow[]; total: number } | null;
  /** The `feeds` job switch: false = all research paused. */
  researchOn: boolean;
  canManage: boolean;
};

const levelRow = z.object({
  level: z.enum(["europe", "country"]),
  country: z.string().nullable(),
  sources: z.coerce.number(),
  pages_read: z.coerce.number(),
  pages_with_facts: z.coerce.number(),
  last_run_at: z.string().nullable(),
  status: z.string(),
});
const feedRow = z.object({
  feed_id: z.uuid(),
  name: z.string(),
  level: z.string(),
  lane: z.string(),
  kind: z.string(),
  schedule: z.string(),
  cadence_days: z.number(),
  trust: z.string(),
  enabled: z.boolean(),
  status: z.string(),
  last_run_at: z.string().nullable(),
  pages_read: z.coerce.number(),
  pages_with_facts: z.coerce.number(),
});

/** `open` = "europe" or an ISO-2 country; `scope` (the Scope menu) limits the country levels to one. */
export async function getSourceTree({ open, scope, offset, pageSize }: { open: string | null; scope: string | null; offset: number; pageSize: number }): Promise<SourceTree> {
  const user = await requireUser();
  const supabase = await createClient();
  let lq = supabase.from("v_source_tree").select("level, country, sources, pages_read, pages_with_facts, last_run_at, status").eq("row_kind", "level");
  if (scope) lq = lq.or(`country.eq.${scope},level.eq.europe`);
  const [levelsRes, sw] = await Promise.all([lq.limit(500), supabase.from("job_switch").select("enabled").eq("job", "feeds").maybeSingle()]);
  if (levelsRes.error) throw new Error(`Could not load the sources: ${levelsRes.error.message}`);
  const levels = z
    .array(levelRow)
    .parse(levelsRes.data ?? [])
    .map((r) => ({ level: r.level, country: r.country, sources: r.sources, pagesRead: r.pages_read, pagesWithFacts: r.pages_with_facts, lastRunAt: r.last_run_at, status: r.status }));
  // The placeholder Europe row (no Europe source yet) says 0 sources.
  const europeFeeds = await supabase.from("feed").select("id", { count: "exact", head: true }).eq("level", "europe");
  for (const l of levels) if (l.level === "europe") l.sources = europeFeeds.count ?? 0;
  levels.sort((a, b) => (a.level === "europe" ? -1 : b.level === "europe" ? 1 : b.sources - a.sources));

  let openPart: SourceTree["open"] = null;
  const key = open === "europe" ? "europe" : open && /^[A-Z]{2}$/.test(open) ? open : null;
  if (key) {
    let fq = supabase
      .from("v_source_tree")
      .select("feed_id, name, level, lane, kind, schedule, cadence_days, trust, enabled, status, last_run_at, pages_read, pages_with_facts", { count: "exact" })
      .eq("row_kind", "feed");
    fq = key === "europe" ? fq.is("country", null) : fq.eq("country", key);
    const { data, error, count } = await fq.order("level").order("name").range(offset, offset + pageSize - 1);
    if (error) throw new Error(`Could not load the sources: ${error.message}`);
    const feeds = z.array(feedRow).parse(data ?? []).map((r) => ({
      feedId: r.feed_id,
      name: r.name,
      level: r.level,
      lane: r.lane,
      kind: r.kind,
      schedule: r.schedule,
      cadenceDays: r.cadence_days,
      trust: r.trust,
      enabled: r.enabled,
      status: r.status,
      lastRunAt: r.last_run_at,
      pagesRead: r.pages_read,
      pagesWithFacts: r.pages_with_facts,
    }));
    openPart = { key, feeds, total: count ?? feeds.length };
  }
  return { levels, open: openPart, researchOn: sw.data?.enabled !== false, canManage: user.tokenRole === "approver" || user.tokenRole === "admin" };
}

export type UnreadableSource = {
  feedId: string | null;
  name: string;
  country: string | null;
  pages: Array<{ itemId: string; title: string; url: string; reason: string; updatedAt: string }>;
};

/** Unreadable pages waiting (page_triage readable = false, to_read), grouped by the source that found them, most first. */
export async function listUnreadableBySource(scope: string | null): Promise<{ sources: UnreadableSource[]; total: number }> {
  await requireUser();
  const supabase = await createClient();
  const triage = await selectAll(
    (from, to) =>
      supabase
        .from("page_triage")
        .select("source_item_id, readable_note, updated_at, source_item(title, url)")
        .eq("readable", false)
        .eq("status", "to_read")
        .order("updated_at", { ascending: false })
        .range(from, to),
    { what: "processing errors", cap: 5000 },
  );
  const ids = triage.map((t) => t.source_item_id);
  const hits: Array<{ source_item_id: string; feed_id: string; feed: { name: string; country: string | null } | null }> = [];
  for (let i = 0; i < ids.length; i += 200) {
    const { data, error } = await supabase.from("feed_hit").select("source_item_id, feed_id, feed(name, country)").in("source_item_id", ids.slice(i, i + 200));
    if (error) throw new Error(`Could not load the sources of the processing errors: ${error.message}`);
    hits.push(...((data ?? []) as typeof hits));
  }
  const groups = new Map<string, UnreadableSource>();
  for (const t of triage) {
    const hit = hits.find((h) => h.source_item_id === t.source_item_id);
    const country = hit?.feed?.country ?? null;
    if (scope && country !== scope) continue;
    const key = hit?.feed_id ?? "none";
    const g = groups.get(key) ?? { feedId: hit?.feed_id ?? null, name: hit?.feed?.name ?? "", country, pages: [] };
    const si = t.source_item as { title: string | null; url: string } | null;
    g.pages.push({ itemId: t.source_item_id, title: si?.title ?? si?.url ?? "page", url: si?.url ?? "", reason: t.readable_note ?? "The page did not save properly.", updatedAt: t.updated_at });
    groups.set(key, g);
  }
  const sources = [...groups.values()].sort((a, b) => b.pages.length - a.pages.length || a.name.localeCompare(b.name));
  return { sources, total: sources.reduce((n, s) => n + s.pages.length, 0) };
}
