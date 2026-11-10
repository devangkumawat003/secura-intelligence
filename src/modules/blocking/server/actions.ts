"use server";

import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { BLOCK_DONE_WORDS } from "@/shared/ui/words";
import { targetLabel, type ActiveBlock, type BlockTarget } from "../rules/target";
import { BLOCK_REASONS, BLOCK_STRENGTHS, CAME_BACK_DECISIONS, NAME_ENTITY_KINDS, WEBSITE_LET_THROUGH } from "../rules/vocab";
import { getActiveBlock } from "./queries";
import type { BlockActionResult, BlockDoneResult } from "./types";

// Server Actions of the blocking module (owner decision 6). Zod at the edge,
// session check, then the audited RPCs (block_thing / unblock /
// decide_block_hit) with the user's client. Errors come back as plain words.
// The caller refreshes the page (router.refresh) and the menu badge
// (requestNavCountsRefresh) on the client.

type DbError = { code?: string | null; message?: string | null; hint?: string | null };

function plain(error: DbError, fallback: string): string {
  if (error.code === "42501") return "You don't have permission to do this.";
  if (error.code === "P0002") {
    if (/already/i.test(error.message ?? "")) return "This was already done by someone else. Reload to see the latest.";
    return "Nothing to block here.";
  }
  if (error.code === "22023" || error.code === "23514") return "One of the choices is not allowed. Pick again.";
  return fallback;
}

const targetSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("person"), personId: z.uuid(), label: z.string().trim().min(1).max(300) }),
  z.object({ kind: z.literal("account"), accountId: z.uuid(), label: z.string().trim().min(1).max(300) }),
  z.object({
    kind: z.literal("name_spelling"),
    entityKind: z.enum(NAME_ENTITY_KINDS),
    text: z.string().trim().min(1, "There is no name to block.").max(300),
    country: z.string().regex(/^[A-Z]{2}$/).nullish(),
  }),
  z.object({ kind: z.literal("website"), url: z.string().trim().min(1, "There is no website to block.").max(2048) }),
]);

const blockSchema = z.object({
  target: targetSchema,
  strength: z.enum(BLOCK_STRENGTHS),
  reason: z.enum(BLOCK_REASONS, { error: "Pick a reason." }),
  note: z.string().trim().max(500, "Keep the note under 500 characters.").optional(),
});

export type BlockInput = z.input<typeof blockSchema>;

/** Block or Never a thing; on something already blocked it changes the strength. */
export async function blockAction(input: BlockInput): Promise<BlockActionResult> {
  await requireUser();
  const parsed = blockSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the reason and try again." };
  const { target, strength, reason, note } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("block_thing", {
    p_target_kind: target.kind,
    p_strength: strength,
    p_reason: reason,
    p_note: note || undefined,
    p_person_id: target.kind === "person" ? target.personId : undefined,
    p_account_id: target.kind === "account" ? target.accountId : undefined,
    p_entity_kind: target.kind === "name_spelling" ? target.entityKind : undefined,
    p_text: target.kind === "name_spelling" ? target.text : target.kind === "website" ? target.url : undefined,
    p_country: target.kind === "name_spelling" ? target.country || undefined : undefined,
  });
  if (error) return { ok: false, message: plain(error, "It could not be blocked. Try again.") };
  if (!data) return { ok: false, message: "It could not be blocked. Try again." };
  const label = targetLabel(target);
  return { ok: true, blockId: data, message: strength === "never" ? BLOCK_DONE_WORDS.never(label) : BLOCK_DONE_WORDS.blocked(label) };
}

const unblockSchema = z.object({ blockId: z.uuid(), note: z.string().trim().max(500).optional() });

/** Unblock (anyone may). Waiting Came back cards of this block go through to Match names. */
export async function unblockAction(input: z.input<typeof unblockSchema>): Promise<BlockDoneResult> {
  await requireUser();
  const parsed = unblockSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Reload the page and try again." };
  const supabase = await createClient();
  const { data: row } = await supabase.from("block_list").select("label").eq("id", parsed.data.blockId).maybeSingle();
  const { error } = await supabase.rpc("unblock", { p_block_id: parsed.data.blockId, p_note: parsed.data.note || undefined });
  if (error) {
    if (error.code === "P0002") return { ok: false, message: "It is already unblocked. Reload to see the latest." };
    return { ok: false, message: plain(error, "It could not be unblocked. Try again.") };
  }
  return { ok: true, message: BLOCK_DONE_WORDS.unblocked(row?.label ?? "it") };
}

const decideSchema = z.object({
  hitId: z.uuid(),
  decision: z.enum(CAME_BACK_DECISIONS),
  /** A website card: the page is already saved, so "let through" says so. */
  isWebsite: z.boolean().optional(),
});

/** To do › Came back: Keep blocked, or Let it through (this once; a name goes to Match names). */
export async function decideCameBackAction(input: z.input<typeof decideSchema>): Promise<BlockDoneResult> {
  await requireUser();
  const parsed = decideSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Reload the page and try again." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("decide_block_hit", { p_hit_id: parsed.data.hitId, p_decision: parsed.data.decision });
  if (error) {
    if (error.code === "P0002") return { ok: false, message: "This card was already decided. Reload to see the latest." };
    return { ok: false, message: plain(error, "The decision could not be saved. Try again.") };
  }
  if (parsed.data.decision === "kept_blocked") return { ok: true, message: BLOCK_DONE_WORDS.keptBlocked };
  return { ok: true, message: parsed.data.isWebsite ? WEBSITE_LET_THROUGH : BLOCK_DONE_WORDS.letThrough };
}

/** The current block on a thing, for a BlockButton that was not given it by its page. */
export async function getActiveBlockAction(target: BlockTarget): Promise<{ ok: true; block: ActiveBlock } | { ok: false }> {
  await requireUser();
  const parsed = targetSchema.safeParse(target);
  if (!parsed.success) return { ok: false };
  try {
    return { ok: true, block: await getActiveBlock(parsed.data) };
  } catch (err) {
    unstable_rethrow(err);
    console.error("getActiveBlockAction failed", err);
    return { ok: false };
  }
}
