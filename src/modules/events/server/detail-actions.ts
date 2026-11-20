"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import type { EventReviewResult } from "./review-actions";

// S-local-90 / 93: Keep / Undo for the size figures and the event details research added (Pending review). Session →
// Zod → keep_edition_figures / undo_edition_figures / keep_edition_details / undo_edition_details (evidence.write,
// audited). A person's Keep or Undo is final: only pending rows change.

const kinds = z.enum(["figure", "detail"]);
const keepSchema = z.object({ kind: kinds, ids: z.array(z.uuid()).min(1).max(500) });
const undoSchema = keepSchema.extend({ reason: z.string().trim().min(3, "Say why you are undoing it.").max(500) });

const RPC = {
  figure: { keep: "keep_edition_figures", undo: "undo_edition_figures" },
  detail: { keep: "keep_edition_details", undo: "undo_edition_details" },
} as const;

function failed(err: unknown, what: string): EventReviewResult {
  unstable_rethrow(err);
  console.error(`events: ${what} failed`, err);
  return { ok: false, message: `Could not ${what}. Try again.` };
}

function plain(error: { code?: string | null; hint?: string | null }): string {
  if (error.code === "42501") return "You don't have permission to keep or undo this.";
  if (error.hint === "reason") return "Say why you are undoing it.";
  return "Could not save. Try again.";
}

export async function keepEditionRowsAction(input: { kind: string; ids: string[] }): Promise<EventReviewResult> {
  try {
    await requireUser();
    const parsed = keepSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Nothing to keep." };
    const supabase = await createClient();
    const { data, error } = await supabase.rpc(RPC[parsed.data.kind].keep, { p_ids: parsed.data.ids });
    if (error) return { ok: false, message: plain(error) };
    revalidatePath("/events", "layout");
    const count = Number(data ?? 0);
    return { ok: true, count, message: count ? "Kept." : "Someone already kept or undid this. Reload the page." };
  } catch (err) {
    return failed(err, "keep this");
  }
}

export async function undoEditionRowsAction(input: { kind: string; ids: string[]; reason: string }): Promise<EventReviewResult> {
  try {
    await requireUser();
    const parsed = undoSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Say why you are undoing it." };
    const supabase = await createClient();
    const { data, error } = await supabase.rpc(RPC[parsed.data.kind].undo, { p_ids: parsed.data.ids, p_reason: parsed.data.reason });
    if (error) return { ok: false, message: plain(error) };
    revalidatePath("/events", "layout");
    const count = Number(data ?? 0);
    return { ok: true, count, message: count ? "Undone." : "Someone already kept or undid this. Reload the page." };
  } catch (err) {
    return failed(err, "undo this");
  }
}
