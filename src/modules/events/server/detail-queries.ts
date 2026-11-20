import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { DETAIL_FIELDS, type DetailField } from "../rules/details";

/**
 * S-local-93: an edition's details found by research (website, organiser, venue, call for speakers address and
 * deadline), the best row per field from v_edition_details (kept before pending, newest), each with its saved page
 * and words. A person's own Edit details (event_edition columns) wins on screen: the caller shows these only where
 * that column is empty. RLS applies.
 */
export type EditionDetail = {
  id: string;
  field: DetailField;
  value: string;
  organiserAccountId: string | null;
  pending: boolean;
  sourceItemId: string;
  sourceUrl: string | null;
  words: string;
};

const rowSchema = z.object({
  detail_id: z.uuid(),
  field: z.enum(DETAIL_FIELDS),
  value: z.string(),
  organiser_account_id: z.uuid().nullable(),
  pending: z.boolean(),
  source_item_id: z.uuid(),
  source_url: z.string().nullable(),
  words: z.string(),
});

/** Details per field for one edition (fields with none found are absent). */
export async function getEditionDetails(editionId: string): Promise<Partial<Record<DetailField, EditionDetail>>> {
  await requireUser();
  if (!z.uuid().safeParse(editionId).success) return {};
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_edition_details")
    .select("detail_id, field, value, organiser_account_id, pending, source_item_id, source_url, words")
    .eq("edition_id", editionId)
    .limit(20);
  if (error) throw new Error(`Could not load the event details: ${error.message}`);
  const out: Partial<Record<DetailField, EditionDetail>> = {};
  for (const r of z.array(rowSchema).parse(data ?? [])) {
    out[r.field] = { id: r.detail_id, field: r.field, value: r.value, organiserAccountId: r.organiser_account_id, pending: r.pending, sourceItemId: r.source_item_id, sourceUrl: r.source_url, words: r.words };
  }
  return out;
}

/** The website found by research for many editions at once (cards and lists: "Open website"). */
export async function getEditionWebsites(editionIds: string[]): Promise<Map<string, string>> {
  await requireUser();
  const ids = [...new Set(editionIds.filter((id) => z.uuid().safeParse(id).success))];
  const out = new Map<string, string>();
  if (!ids.length) return out;
  const supabase = await createClient();
  for (let i = 0; i < ids.length; i += 200) {
    const { data, error } = await supabase.from("v_edition_details").select("edition_id, value").eq("field", "website").in("edition_id", ids.slice(i, i + 200)).limit(1000);
    if (error) throw new Error(`Could not load event websites: ${error.message}`);
    for (const r of data ?? []) if (r.edition_id && r.value) out.set(r.edition_id, r.value);
  }
  return out;
}
