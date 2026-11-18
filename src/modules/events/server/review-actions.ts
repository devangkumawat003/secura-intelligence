"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { EVENT_REVIEW_WORDS as W } from "@/shared/ui/words-v8-events";

// S-local-63: Keep / Undo for event rows written by research (pending review). Each action validates with Zod,
// checks the session and calls keep_event_rows / undo_event_rows (evidence.write, audited). A person's Keep or
// Undo is final: the RPCs refuse a second decision. Keep all is for approvers and admins.

export type EventReviewResult = { ok: true; message: string; count: number } | { ok: false; message: string };

type DbError = { code?: string | null; message?: string | null; hint?: string | null };

function plainError(error: DbError): string {
  if (error.hint === "already_reviewed") return "Someone already kept or undid this. Reload the page.";
  switch (error.code) {
    case "42501":
      return "You don't have permission to keep or undo this.";
    case "22023":
      return error.message?.includes("reason") ? "Say why you are undoing it." : "Too many rows at once. Try again with fewer.";
    default:
      return "Could not save. Try again.";
  }
}

const failed = (err: unknown, what: string): EventReviewResult => {
  unstable_rethrow(err);
  console.error(`event review: ${what} failed`, err);
  return { ok: false, message: `Could not ${what}. Try again.` };
};

function refresh() {
  revalidatePath("/events", "layout");
  revalidatePath("/accounts", "layout");
  revalidatePath("/contacts", "layout");
  revalidatePath("/partners", "layout");
  revalidatePath("/review");
}

const ids = z.array(z.uuid()).max(500);
const rowsSchema = z.object({ appearanceIds: ids.default([]), presenceIds: ids.default([]) }).refine((r) => r.appearanceIds.length + r.presenceIds.length > 0);
const undoSchema = z.object({ appearanceIds: ids.default([]), presenceIds: ids.default([]), reason: z.string().trim().min(3).max(500) });
const editionSchema = z.object({ editionId: z.uuid() });

/** Keep one or more pending rows. */
export async function keepEventRowsAction(input: z.input<typeof rowsSchema>): Promise<EventReviewResult> {
  try {
    await requireUser();
    const parsed = rowsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "That row is not valid. Reload the page." };
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("keep_event_rows", { p_appearance_ids: parsed.data.appearanceIds, p_presence_ids: parsed.data.presenceIds });
    if (error) return { ok: false, message: plainError(error) };
    refresh();
    return { ok: true, message: W.kept(data ?? 0), count: data ?? 0 };
  } catch (err) {
    return failed(err, "keep it");
  }
}

/** Undo pending rows, with a reason: hidden from every list and count, never added again. */
export async function undoEventRowsAction(input: z.input<typeof undoSchema>): Promise<EventReviewResult> {
  try {
    await requireUser();
    const parsed = undoSchema.safeParse(input);
    if (!parsed.success || parsed.data.appearanceIds.length + parsed.data.presenceIds.length === 0)
      return { ok: false, message: "Say why you are undoing it (at least 3 characters)." };
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("undo_event_rows", {
      p_appearance_ids: parsed.data.appearanceIds,
      p_presence_ids: parsed.data.presenceIds,
      p_reason: parsed.data.reason,
    });
    if (error) return { ok: false, message: plainError(error) };
    refresh();
    return { ok: true, message: W.undone, count: data ?? 0 };
  } catch (err) {
    return failed(err, "undo it");
  }
}

/** Keep all: every row pending review at one edition (approver or admin). */
export async function keepAllEventRowsAction(input: z.input<typeof editionSchema>): Promise<EventReviewResult> {
  try {
    const user = await requireUser();
    if (user.tokenRole !== "approver" && user.tokenRole !== "admin") return { ok: false, message: "Only an approver or admin can keep all." };
    const parsed = editionSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "That event is not valid. Reload the page." };
    const supabase = await createClient();
    const [a, p] = await Promise.all([
      supabase.from("event_appearance").select("id").eq("edition_id", parsed.data.editionId).eq("review_status", "pending").limit(1000),
      supabase.from("event_presence").select("id").eq("edition_id", parsed.data.editionId).eq("review_status", "pending").limit(1000),
    ]);
    if (a.error || p.error) return { ok: false, message: "Could not load the rows. Try again." };
    const appearanceIds = (a.data ?? []).map((r) => r.id);
    const presenceIds = (p.data ?? []).map((r) => r.id);
    let kept = 0;
    // 500 rows a call (the RPC's limit).
    for (let i = 0; i < Math.max(appearanceIds.length, presenceIds.length); i += 250) {
      const { data, error } = await supabase.rpc("keep_event_rows", { p_appearance_ids: appearanceIds.slice(i, i + 250), p_presence_ids: presenceIds.slice(i, i + 250) });
      if (error) return { ok: false, message: plainError(error) };
      kept += data ?? 0;
    }
    refresh();
    return { ok: true, message: W.kept(kept), count: kept };
  } catch (err) {
    return failed(err, "keep all");
  }
}
