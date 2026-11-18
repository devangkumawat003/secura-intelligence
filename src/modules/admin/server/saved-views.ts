import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { cleanFilters, SAVED_VIEW_PAGES, type SavedViewItem, type SavedViewPage } from "../rules/saved-view";

// S-local-37: reads of saved views. RLS shows the owner's own views and shared ones
// (plus any view used as a campaign audience, for outreach readers).

const rowSchema = z.object({
  id: z.uuid(),
  owner_id: z.uuid(),
  page: z.enum(SAVED_VIEW_PAGES),
  name: z.string(),
  filters: z.record(z.string(), z.unknown()),
  shared: z.boolean(),
  created_at: z.string(),
});

function toItem(r: z.infer<typeof rowSchema>, me: string): SavedViewItem {
  return { id: r.id, page: r.page, name: r.name, filters: cleanFilters(r.filters), shared: r.shared, mine: r.owner_id === me, createdAt: r.created_at };
}

/** The views for one list page: mine first, then shared, by name. */
export async function listSavedViews(page: SavedViewPage): Promise<SavedViewItem[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_view")
    .select("id, owner_id, page, name, filters, shared, created_at")
    .eq("page", page)
    .is("archived_at", null)
    .order("name")
    .limit(200);
  if (error) throw new Error(`Could not load saved views: ${error.message}`);
  const items = z.array(rowSchema).parse(data).map((r) => toItem(r, user.id));
  return [...items.filter((v) => v.mine), ...items.filter((v) => !v.mine)];
}

/** One view by id (archived ones too, so a campaign still names its audience). */
export async function getSavedView(id: string): Promise<(SavedViewItem & { archived: boolean }) | null> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_view")
    .select("id, owner_id, page, name, filters, shared, created_at, archived_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load the saved view: ${error.message}`);
  if (!data) return null;
  return { ...toItem(rowSchema.parse(data), user.id), archived: data.archived_at !== null };
}
