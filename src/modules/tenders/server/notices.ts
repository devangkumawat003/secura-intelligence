import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";

/** A register notice's subject and CPV codes, by its page (source item). */
export type NoticeSubject = { subject: string | null; cpvCodes: string[] };

/**
 * The register records behind these pages (one per register `source_item`): the notice's title and CPV codes. Used by
 * the Auto-accept money guard (extraction `moneyGuard`): a notice for drones (its subject or CPV 35613000 / 34711200)
 * makes its estimated value drone money even when the value's own words are only "Estimated value: 6000000".
 * Read with the caller's client (RLS applies); pages without a record are left out.
 */
export async function loadNoticesWith(db: SupabaseClient<Database>, sourceItemIds: readonly string[]): Promise<Map<string, NoticeSubject>> {
  const out = new Map<string, NoticeSubject>();
  const ids = [...new Set(sourceItemIds.filter(Boolean))];
  for (let i = 0; i < ids.length; i += 200) {
    const { data, error } = await db.from("register_record").select("source_item_id, title, cpv_codes").eq("kind", "tender").in("source_item_id", ids.slice(i, i + 200));
    if (error) throw new Error(`register records: ${error.message}`);
    for (const r of data ?? []) out.set(r.source_item_id, { subject: r.title, cpvCodes: r.cpv_codes ?? [] });
  }
  return out;
}
