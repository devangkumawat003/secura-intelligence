import "server-only";
import { z } from "zod";
import { AGENCY_TYPES, suggestAgencyType } from "@/modules/accounts";
import type { PendingName } from "@/modules/evidence/server";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";

/**
 * Inbox reads (P10c): pending names with their parked suggestions
 * (`v_pending_names`), processing errors (pages that did not save properly
 * or whose reader run failed). The accounts-pending table reuses
 * listAgenciesWithChanges from ./queries.
 */
export type ProcessingError = { itemId: string; title: string; url: string; reason: string; addedOn: string };

const formatDate = (iso: string | null | undefined) => (iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : "");

const pendingRow = z.object({
  name_key: z.string(),
  raw_text: z.string(),
  country: z.string(),
  name_en: z.string().nullable().optional(),
  domain: z.string().nullable().optional(),
  agency_type: z.string().nullable().optional(),
  parked_questions: z.string().nullable().optional(),
  mention_ids: z.array(z.uuid()),
  source_item_ids: z.array(z.uuid()).nullable(),
  mentions: z.coerce.number(),
  parked: z.coerce.number(),
  best_score: z.coerce.number().nullable(),
  has_candidate: z.boolean().nullable(),
  first_seen_at: z.string(),
});

export async function listPendingNames(limit = 50): Promise<{ rows: PendingName[]; total: number }> {
  await requireUser();
  const supabase = await createClient();
  const { data, error, count } = await supabase.from("v_pending_names").select("*", { count: "exact" }).order("parked", { ascending: false }).order("first_seen_at", { ascending: true }).limit(Math.min(limit, 200));
  if (error) throw new Error(`Could not load the pending names: ${error.message}`);
  const rows = z.array(pendingRow).parse(data ?? []);
  const itemIds = [...new Set(rows.flatMap((r) => r.source_item_ids ?? []))];
  const { data: items } = itemIds.length ? await supabase.from("source_item").select("id, title, url").in("id", itemIds) : { data: [] };
  const titles = new Map((items ?? []).map((i) => [i.id, i.title ?? i.url]));
  return {
    total: count ?? rows.length,
    rows: rows.map((r) => ({
      key: `${r.name_key}|${r.country}`,
      name: r.raw_text,
      nameEnglish: r.name_en && r.name_en.toLowerCase() !== r.raw_text.toLowerCase() ? r.name_en : null,
      domain: r.domain ?? null,
      questions: (r.parked_questions ?? "").split(",").filter(Boolean),
      country: r.country || null,
      mentionIds: r.mention_ids,
      pages: (r.source_item_ids ?? []).map((id) => ({ id, title: titles.get(id) ?? "page" })),
      parked: r.parked,
      bestScore: r.best_score,
      hasCandidate: r.has_candidate ?? false,
      suggestedAgencyType: ((AGENCY_TYPES as readonly string[]).includes(r.agency_type ?? "") ? r.agency_type : null) ?? suggestAgencyType(r.name_en ?? r.raw_text)?.type ?? suggestAgencyType(r.raw_text)?.type ?? null,
      firstSeenOn: formatDate(r.first_seen_at),
    })),
  };
}

export async function listProcessingErrors(limit = 30): Promise<{ rows: ProcessingError[]; total: number }> {
  await requireUser();
  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from("page_triage")
    .select("source_item_id, readable_note, updated_at, source_item(title, url)", { count: "exact" })
    .eq("readable", false)
    .eq("status", "to_read")
    .order("updated_at", { ascending: false })
    .limit(Math.min(limit, 100));
  if (error) throw new Error(`Could not load the processing errors: ${error.message}`);
  const rows = (data ?? []) as unknown as { source_item_id: string; readable_note: string | null; updated_at: string; source_item: { title: string | null; url: string } | null }[];
  return {
    total: count ?? rows.length,
    rows: rows.map((r) => ({ itemId: r.source_item_id, title: r.source_item?.title ?? r.source_item?.url ?? "page", url: r.source_item?.url ?? "", reason: r.readable_note ?? "The page did not save properly.", addedOn: formatDate(r.updated_at) })),
  };
}
