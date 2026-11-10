/**
 * Reads for the account-first To do sections (P6d): New agencies and
 * Unassigned pages. Server-only. They sit next to the sections that use
 * them; move them to `server/` if anything else needs them.
 */
import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { PAGE_TIERS } from "../../server/pages/types";
import { listResolveQueue } from "../../server/resolve/queries";
import type { MatchCard } from "../../server/resolve/types";

/** A match card with the page's web address (for the page title link). */
export type NewAgencyCard = MatchCard & { page: MatchCard["page"] & { url: string | null } };

/** New agencies: organisation names waiting for a match decision, oldest first. */
export async function listNewAgencyCards(limit: number): Promise<{ cards: NewAgencyCard[]; total: number }> {
  const result = await listResolveQueue({ kind: "account", status: null, page: 1, pageSize: limit });
  return {
    total: result.total,
    cards: result.groups.flatMap((g) =>
      g.mentions.map((mention) => ({
        mention,
        page: { id: g.sourceItemId, title: g.title, publisher: g.publisher, url: g.url },
        pageAccounts: g.pageAccounts,
      })),
    ),
  };
}

export type UnassignedPageRow = {
  id: string;
  title: string;
  url: string;
  publisher: string | null;
  tier: (typeof PAGE_TIERS)[number] | null;
  fetchedAt: string;
  /** Nothing marked on it at all yet. */
  unread: boolean;
};

/** How many of the newest saved pages are checked for "no agency on it". */
export const UNASSIGNED_WINDOW = 300;
const CHUNK = 100;

const pageRowSchema = z.object({
  source_item_id: z.uuid(),
  title: z.string().nullable(),
  url: z.string(),
  publisher: z.string().nullable(),
  tier: z.enum(PAGE_TIERS).nullable(),
  fetched_at: z.string(),
  mention_count: z.coerce.number().int().min(0),
});

/**
 * Unassigned pages: saved pages (latest version of each address) with no
 * organisation on them yet — no organisation name that is matched or waiting
 * (set-aside names don't count). Unread pages are included. Looks at the
 * newest UNASSIGNED_WINDOW pages; `capped` says there may be more.
 */
export async function listUnassignedPages(limit: number): Promise<{ rows: UnassignedPageRow[]; total: number; capped: boolean }> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_saved_pages")
    .select("source_item_id, title, url, publisher, tier, fetched_at, mention_count")
    .order("fetched_at", { ascending: false })
    .range(0, UNASSIGNED_WINDOW - 1);
  if (error) throw new Error(`Could not load saved pages: ${error.message}`);
  const pages = z.array(pageRowSchema).parse(data ?? []);

  // Pages with an organisation name on them (anything but set aside).
  const withAgency = new Set<string>();
  const marked = pages.filter((p) => p.mention_count > 0).map((p) => p.source_item_id);
  for (let i = 0; i < marked.length; i += CHUNK) {
    const ids = marked.slice(i, i + CHUNK);
    const { data: mentions, error: mErr } = await supabase
      .from("mention")
      .select("source_item_id")
      .in("source_item_id", ids)
      .eq("entity_kind", "account")
      .neq("resolution", "dismissed")
      .limit(1000);
    if (mErr) throw new Error(`Could not check the names on saved pages: ${mErr.message}`);
    for (const m of z.array(z.object({ source_item_id: z.uuid() })).parse(mentions ?? [])) withAgency.add(m.source_item_id);
  }

  const all = pages
    .filter((p) => !withAgency.has(p.source_item_id))
    .map((p) => ({
      id: p.source_item_id,
      title: p.title ?? p.url,
      url: p.url,
      publisher: p.publisher,
      tier: p.tier,
      fetchedAt: p.fetched_at,
      unread: p.mention_count === 0,
    }));
  const size = Math.min(Math.max(1, Math.floor(limit)), 50);
  return { rows: all.slice(0, size), total: all.length, capped: pages.length === UNASSIGNED_WINDOW };
}
