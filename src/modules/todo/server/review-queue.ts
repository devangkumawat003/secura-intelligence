import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { selectAll } from "@/shared/paging";
import { createClient } from "@/shared/supabase/server";
import { getNavCounts } from "@/shared/nav-counts";

/**
 * V7 Review queue reads (V7-7, boards V7_Review*). Composes reads over other
 * modules' views; owns no table. Every list takes the Scope country where the
 * view has one (null = all countries).
 */

export type ReviewTabCounts = { suggestions: number; match: number; cameBack: number; byHand: number };

/** Tab counts: AI suggestions = open suggestions, Match review = names waiting, Came back, Added by hand. */
export async function getReviewTabCounts(scope: string | null): Promise<ReviewTabCounts> {
  await requireUser();
  const supabase = await createClient();
  const nav = await getNavCounts();
  const [suggestions, match, byHand] = await Promise.all([
    scope
      ? selectAll((f, t) => supabase.from("v_review_queue").select("open_answers").eq("country_code", scope).range(f, t), { what: "suggestions" }).then((rows) => rows.reduce((n, r) => n + (r.open_answers ?? 0), 0))
      : Promise.resolve(nav.review),
    (scope ? supabase.from("v_pending_names").select("name_key", { count: "exact", head: true }).eq("country", scope) : supabase.from("v_pending_names").select("name_key", { count: "exact", head: true })).then((r) => r.count ?? 0),
    addedByHandQuery(supabase, true).then((r) => r.count ?? 0),
  ]);
  return { suggestions, match, cameBack: nav.cameBack, byHand };
}

// ---------------------------------------------------------------------------
// Match review: names per country, one name in the drawer
// ---------------------------------------------------------------------------

export type MatchCountryRow = { country: string; names: number; mentions: number; firstKey: string };

/** Pending names (v_pending_names) per country, most names first. "" = no country on the page. */
export async function listMatchCountries(scope: string | null): Promise<MatchCountryRow[]> {
  await requireUser();
  const supabase = await createClient();
  const rows = await selectAll(
    (f, t) => {
      let q = supabase.from("v_pending_names").select("name_key, country, mentions, parked");
      if (scope) q = q.eq("country", scope);
      return q.order("parked", { ascending: false }).order("name_key").range(f, t);
    },
    { what: "names", cap: 10_000 },
  );
  const by = new Map<string, MatchCountryRow>();
  for (const r of rows) {
    const c = r.country ?? "";
    const g = by.get(c) ?? { country: c, names: 0, mentions: 0, firstKey: r.name_key ?? "" };
    g.names += 1;
    g.mentions += Number(r.mentions ?? 0);
    by.set(c, g);
  }
  return [...by.values()].sort((a, b) => b.names - a.names || a.country.localeCompare(b.country));
}

export type MatchCandidate = { accountId: string; name: string; alias: string | null; score: number };
export type PendingNameDetail = {
  nameKey: string;
  name: string;
  nameEnglish: string | null;
  country: string;
  domain: string | null;
  agencyType: string | null;
  mentionIds: string[];
  pages: Array<{ id: string; title: string }>;
  mentions: number;
  parked: number;
  bestScore: number | null;
  candidates: MatchCandidate[];
  nextKey: string | null;
};

const pendingRow = z.object({
  name_key: z.string(),
  raw_text: z.string(),
  country: z.string(),
  name_en: z.string().nullable(),
  domain: z.string().nullable(),
  agency_type: z.string().nullable(),
  mention_ids: z.array(z.uuid()),
  source_item_ids: z.array(z.uuid()).nullable(),
  mentions: z.coerce.number(),
  parked: z.coerce.number(),
  best_score: z.coerce.number().nullable(),
});

/** One pending name (spelling + country) with its pages and candidates by similarity within its country (≥ 0.4). */
export async function getPendingName(nameKey: string, country: string): Promise<PendingNameDetail | null> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_pending_names")
    .select("name_key, raw_text, country, name_en, domain, agency_type, mention_ids, source_item_ids, mentions, parked, best_score")
    .eq("name_key", nameKey)
    .eq("country", country)
    .maybeSingle();
  if (error) throw new Error(`Could not load the name: ${error.message}`);
  if (!data) return null;
  const r = pendingRow.parse(data);
  const itemIds = (r.source_item_ids ?? []).slice(0, 20);
  const [items, matches, next] = await Promise.all([
    itemIds.length ? supabase.from("source_item").select("id, title, url").in("id", itemIds) : Promise.resolve({ data: [] as Array<{ id: string; title: string | null; url: string }> }),
    supabase.rpc("top_account_matches", { p_name: r.name_en ?? r.raw_text, p_country_code: r.country || undefined, p_limit: 12 }),
    supabase.from("v_pending_names").select("name_key").eq("country", country).neq("name_key", nameKey).order("parked", { ascending: false }).order("name_key").limit(1),
  ]);
  const seen = new Set<string>();
  const candidates: MatchCandidate[] = [];
  for (const m of matches.data ?? []) {
    if (seen.has(m.account_id) || m.score < 0.4) continue;
    seen.add(m.account_id);
    candidates.push({ accountId: m.account_id, name: m.canonical_name, alias: m.matched_alias && m.matched_alias !== m.canonical_name ? m.matched_alias : null, score: m.score });
  }
  // A name read in English as well: also match the original spelling.
  if (r.name_en && r.name_en !== r.raw_text) {
    const { data: more } = await supabase.rpc("top_account_matches", { p_name: r.raw_text, p_country_code: r.country || undefined, p_limit: 6 });
    for (const m of more ?? []) {
      if (seen.has(m.account_id) || m.score < 0.4) continue;
      seen.add(m.account_id);
      candidates.push({ accountId: m.account_id, name: m.canonical_name, alias: m.matched_alias && m.matched_alias !== m.canonical_name ? m.matched_alias : null, score: m.score });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  return {
    nameKey: r.name_key,
    name: r.raw_text,
    nameEnglish: r.name_en && r.name_en.toLowerCase() !== r.raw_text.toLowerCase() ? r.name_en : null,
    country: r.country,
    domain: r.domain,
    agencyType: r.agency_type,
    mentionIds: r.mention_ids,
    pages: (items.data ?? []).map((i) => ({ id: i.id, title: i.title ?? i.url })),
    mentions: r.mentions,
    parked: r.parked,
    bestScore: r.best_score,
    candidates: candidates.slice(0, 5),
    nextKey: next.data?.[0]?.name_key ?? null,
  };
}

// ---------------------------------------------------------------------------
// Added by hand: pages a person saved (created_by set, found by no source)
// ---------------------------------------------------------------------------

type Supabase = Awaited<ReturnType<typeof createClient>>;
function addedByHandQuery(supabase: Supabase, head: boolean) {
  return supabase
    .from("source_item")
    .select("id, title, url, capture_kind, captured_from, created_at, created_by, feed_hit!left(id)", head ? { count: "exact", head: true } : { count: "exact" })
    .not("created_by", "is", null)
    .is("feed_hit", null);
}

export type AddedByHandRow = { id: string; title: string; url: string; kind: string; capturedFrom: string | null; createdAt: string; createdBy: string | null };

export async function listAddedByHand(offset: number, pageSize: number): Promise<{ rows: AddedByHandRow[]; total: number }> {
  await requireUser();
  const supabase = await createClient();
  const { data, error, count } = await addedByHandQuery(supabase, false).order("created_at", { ascending: false }).range(offset, offset + pageSize - 1);
  if (error) throw new Error(`Could not load the pages added by hand: ${error.message}`);
  const rows = (data ?? []) as unknown as Array<{ id: string; title: string | null; url: string; capture_kind: string; captured_from: string | null; created_at: string; created_by: string | null }>;
  return {
    total: count ?? rows.length,
    rows: rows.map((r) => ({ id: r.id, title: r.title ?? r.url, url: r.url, kind: r.capture_kind, capturedFrom: r.captured_from, createdAt: r.created_at, createdBy: r.created_by })),
  };
}
