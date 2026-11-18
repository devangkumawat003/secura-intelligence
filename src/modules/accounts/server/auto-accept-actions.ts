"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { AUTO_ACCEPT_ITEM_KINDS } from "./auto-accept-queries";

// Keep / Undo for "Added automatically" (owner decision 23, S-local-51). Each action validates with Zod,
// checks the session and calls one RPC (proposal.review; undoing an MQL also needs lead.qualify). A
// person's Keep or Undo is final: the RPCs refuse a second decision.

export type AutoAcceptActionResult = { ok: true; message: string; count?: number } | { ok: false; message: string };

type DbError = { code?: string | null; message?: string | null; hint?: string | null };

function plainError(error: DbError): string {
  if (error.hint === "already_reviewed") return "Someone already kept or undid this. Reload the page.";
  if (error.hint === "name_in_use") return "Suggestions a person accepted under this name depend on the match. Undo those first.";
  if (error.message?.includes("lead.qualify")) return "Only an approver or admin can undo an MQL.";
  switch (error.code) {
    case "42501":
      return "You don't have permission to keep or undo this.";
    case "P0002":
      return "That item no longer exists. Reload the page.";
    case "22023":
      return "Say why you are undoing it.";
    default:
      return "Could not save. Try again.";
  }
}

const failed = (err: unknown, what: string): AutoAcceptActionResult => {
  unstable_rethrow(err);
  console.error(`auto-accept: ${what} failed`, err);
  return { ok: false, message: `Could not ${what}. Try again.` };
};

function refresh(accountId: string) {
  revalidatePath("/accounts");
  revalidatePath(`/accounts/${accountId}`);
  revalidatePath("/leads");
  revalidatePath("/dashboard");
  revalidatePath("/pending-review");
}

const reason = z.string().trim().min(3).max(500);
const itemSchema = z.object({ accountId: z.uuid(), batchId: z.uuid(), kind: z.enum(AUTO_ACCEPT_ITEM_KINDS), refId: z.uuid() });
const undoItemSchema = itemSchema.extend({ reason });
const batchSchema = z.object({ accountId: z.uuid(), batchId: z.uuid() });
const undoBatchSchema = batchSchema.extend({ reason });
const accountSchema = z.object({ accountId: z.uuid() });

/** Keep one item of a batch. */
export async function keepAutoAcceptItemAction(input: z.input<typeof itemSchema>): Promise<AutoAcceptActionResult> {
  try {
    await requireUser();
    const parsed = itemSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "That item is not valid. Reload the page." };
    const { accountId, batchId, kind, refId } = parsed.data;
    const supabase = await createClient();
    const { error } = await supabase.rpc("keep_accept_item", { p_batch_id: batchId, p_kind: kind, p_ref_id: refId });
    if (error) return { ok: false, message: plainError(error) };
    refresh(accountId);
    return { ok: true, message: "Kept." };
  } catch (err) {
    return failed(err, "keep it");
  }
}

/** Undo one item of a batch, with a reason. Undoing a fact, contact status, email or job check also undoes the batch's MQL. */
export async function undoAutoAcceptItemAction(input: z.input<typeof undoItemSchema>): Promise<AutoAcceptActionResult> {
  try {
    await requireUser();
    const parsed = undoItemSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Say why you are undoing it (at least 3 characters)." };
    const { accountId, batchId, kind, refId, reason: why } = parsed.data;
    const supabase = await createClient();
    const { error } = await supabase.rpc("undo_accept_item", { p_batch_id: batchId, p_kind: kind, p_ref_id: refId, p_reason: why });
    if (error) return { ok: false, message: plainError(error) };
    refresh(accountId);
    return { ok: true, message: "Undone." };
  } catch (err) {
    return failed(err, "undo it");
  }
}

/** Keep every item of one batch that is still pending. */
export async function keepAutoAcceptBatchAction(input: z.input<typeof batchSchema>): Promise<AutoAcceptActionResult> {
  try {
    await requireUser();
    const parsed = batchSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "That batch is not valid. Reload the page." };
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("keep_accept_batch", { p_batch_id: parsed.data.batchId });
    if (error) return { ok: false, message: plainError(error) };
    refresh(parsed.data.accountId);
    return { ok: true, message: "Kept.", count: data ?? 0 };
  } catch (err) {
    return failed(err, "keep them");
  }
}

/** Undo every item of one batch that is still pending, with a reason. */
export async function undoAutoAcceptBatchAction(input: z.input<typeof undoBatchSchema>): Promise<AutoAcceptActionResult> {
  try {
    await requireUser();
    const parsed = undoBatchSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Say why you are undoing it (at least 3 characters)." };
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("undo_accept_batch", { p_batch_id: parsed.data.batchId, p_reason: parsed.data.reason });
    if (error) return { ok: false, message: plainError(error) };
    refresh(parsed.data.accountId);
    return { ok: true, message: "Undone.", count: data ?? 0 };
  } catch (err) {
    return failed(err, "undo them");
  }
}

/** Keep all: every pending batch of the account. */
export async function keepAllAutoAcceptAction(input: z.input<typeof accountSchema>): Promise<AutoAcceptActionResult> {
  try {
    await requireUser();
    const parsed = accountSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "That account is not valid. Reload the page." };
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("keep_all_for_account", { p_account_id: parsed.data.accountId });
    if (error) return { ok: false, message: plainError(error) };
    refresh(parsed.data.accountId);
    return { ok: true, message: "Kept all.", count: data ?? 0 };
  } catch (err) {
    return failed(err, "keep them");
  }
}

const undoAccountSchema = accountSchema.extend({ reason });

/** Undo all: every pending batch of the account, one `undo_accept_batch` call per batch, with the same reason. */
export async function undoAllAutoAcceptAction(input: z.input<typeof undoAccountSchema>): Promise<AutoAcceptActionResult> {
  try {
    await requireUser();
    const parsed = undoAccountSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Say why you are undoing it (at least 3 characters)." };
    const supabase = await createClient();
    const { data: batches, error: listError } = await supabase
      .from("auto_accept_batch")
      .select("id")
      .eq("account_id", parsed.data.accountId)
      .eq("review_state", "pending")
      .gt("items", 0)
      .limit(100);
    if (listError) return { ok: false, message: plainError(listError) };
    let count = 0;
    for (const b of batches ?? []) {
      const { data, error } = await supabase.rpc("undo_accept_batch", { p_batch_id: b.id, p_reason: parsed.data.reason });
      if (error) {
        refresh(parsed.data.accountId);
        return { ok: false, message: plainError(error) };
      }
      count += data ?? 0;
    }
    refresh(parsed.data.accountId);
    return { ok: true, message: "Undone.", count };
  } catch (err) {
    return failed(err, "undo them");
  }
}
