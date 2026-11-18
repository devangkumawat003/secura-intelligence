"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { cleanFilters, SAVED_VIEW_PAGES } from "../rules/saved-view";

// S-local-37: Server Actions for saved views. Both go through audited RPCs.

type Result = { ok: true; message?: string; id?: string } | { ok: false; error: string };

const saveSchema = z.object({
  page: z.enum(SAVED_VIEW_PAGES),
  name: z.string().trim().min(1, "Give the view a name.").max(120),
  filters: z.record(z.string(), z.unknown()),
  shared: z.boolean(),
  basePath: z.string().startsWith("/").max(200),
});

export async function saveViewAction(input: z.input<typeof saveSchema>): Promise<Result> {
  try {
    await requireUser();
    const parsed = saveSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the fields." };
    const { page, name, filters, shared, basePath } = parsed.data;
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("save_view", { p_page: page, p_name: name, p_filters: cleanFilters(filters), p_shared: shared });
    if (error) {
      console.error("admin: save_view failed", error);
      return { ok: false, error: error.code === "42501" ? "You don't have permission to save views." : "Could not save the view. Try again." };
    }
    revalidatePath(basePath);
    return { ok: true, message: "View saved.", id: data };
  } catch (err) {
    unstable_rethrow(err);
    console.error("admin: save view failed", err);
    return { ok: false, error: "Could not save the view. Try again." };
  }
}

const deleteSchema = z.object({ id: z.uuid(), basePath: z.string().startsWith("/").max(200) });

export async function deleteViewAction(input: z.input<typeof deleteSchema>): Promise<Result> {
  try {
    await requireUser();
    const parsed = deleteSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Unknown view." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("delete_view", { p_id: parsed.data.id });
    if (error) {
      return { ok: false, error: error.code === "42501" ? "Only the owner or an admin can delete this view." : error.code === "P0002" ? "The view was already deleted." : "Could not delete the view. Try again." };
    }
    revalidatePath(parsed.data.basePath);
    return { ok: true, message: "View deleted." };
  } catch (err) {
    unstable_rethrow(err);
    console.error("admin: delete view failed", err);
    return { ok: false, error: "Could not delete the view. Try again." };
  }
}
