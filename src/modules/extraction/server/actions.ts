"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { plainErrorText } from "@/shared/db-errors";
import { createClient } from "@/shared/supabase/server";
import { AI_RUN_STEPS, aiProviderConfig, AiOffError } from "./provider";
import { readPage } from "./reader";
import { translatePage, translateText } from "./translate";
import type { AiActionResult } from "./types";
import { verifyPage } from "./verifier";
import { runExtractJob } from "./worker";

// Server Actions of the extraction module (P10a). Each checks the session,
// Zod-parses its input and calls an audited RPC with the user's client; the
// reader and reviewer run as the signed-in person (same RPCs as a job).

type DbError = { code?: string | null; message?: string | null; hint?: string | null };
const plain = (e: DbError, fallback: string) =>
  e.code === "42501"
    ? "You don't have permission to do this."
    : e.hint === "no_eval"
      ? "Run the eval on this version first (npm run eval)."
      : e.hint === "scores_lower"
        ? "This version scores lower than the live one on the test set, so it cannot go live."
        : e.hint === "not_reviewed"
          ? "Mark a trial Kundli reviewed first (Mark trial reviewed)."
          : e.hint === "checks_failed"
            ? "The automatic Kundli checks did not pass (npm run eval -- --step kundli --prompt <id>)."
        : e.code === "P0002"
          ? "It was not found. Reload the page."
          : fallback;

const failed = (err: unknown, what: string): AiActionResult => {
  unstable_rethrow(err);
  if (err instanceof AiOffError) return { ok: false, message: err.message };
  console.error(`extraction: ${what} failed`, err);
  return { ok: false, message: `Could not ${what}. Try again.` };
};

function revalidate() {
  revalidatePath("/settings", "layout");
  revalidatePath("/todo");
  revalidatePath("/pages/[id]", "page");
  revalidatePath("/accounts/[id]/review", "page");
}

async function requireRole(roles: ("approver" | "admin")[]): Promise<AiActionResult | null> {
  const user = await requireUser();
  if (user.tokenRole && (roles as string[]).includes(user.tokenRole)) return null;
  return { ok: false, message: roles.includes("approver") ? "Only an approver or admin can do this." : "Only an admin can do this." };
}

/** "Read with AI" on a saved page: the page reader, then the second reader, as the signed-in person. */
export async function readPageWithAiAction(input: { itemId: string }): Promise<AiActionResult> {
  try {
    await requireUser();
    const itemId = z.uuid().safeParse(input.itemId);
    if (!itemId.success) return { ok: false, message: "Unknown page." };
    const provider = aiProviderConfig();
    if (!provider.config) return { ok: false, message: provider.reason };
    const supabase = await createClient();
    const read = await readPage(supabase, itemId.data, { config: provider.config, trigger: "ui" });
    if (read.status !== "succeeded") return { ok: false, message: plainErrorText(read.message, "The page could not be read. Try again.") };
    let extra = "";
    let verifierFailed = false;
    if (read.proposals > 0) {
      const v = await verifyPage(supabase, itemId.data, { config: provider.config, trigger: "ui" });
      verifierFailed = v.status !== "succeeded";
      extra = verifierFailed ? ` The second reader did not finish: ${plainErrorText(v.message, "Try again.")} Its suggestions wait for review without that check.` : ` ${v.message}`;
    }
    const waiting = read.agencies.filter((a) => a.waiting).map((a) => a.name);
    revalidate();
    const message = `${read.message}${extra}${waiting.length ? ` New names wait in To do: ${waiting.join(", ")}.` : ""}`;
    // Half done is not done: the page was read, but the second reader failed, so the button says so (and shows it as an alert).
    return verifierFailed ? { ok: false, message } : { ok: true, message };
  } catch (err) {
    return failed(err, "read this page with AI");
  }
}

const switchSchema = z.object({ scope: z.enum(["all", "step", "source"]), key: z.string().max(80).default(""), enabled: z.boolean(), reason: z.string().trim().max(500).optional() });

/** Settings › AI: a switch at any of the three levels (audited). */
export async function setAiSwitchAction(input: z.input<typeof switchSchema>): Promise<AiActionResult> {
  try {
    const denied = await requireRole(["approver", "admin"]);
    if (denied) return denied;
    const parsed = switchSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Some fields are missing or invalid." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_ai_switch", { p_scope: parsed.data.scope, p_key: parsed.data.key, p_enabled: parsed.data.enabled, p_reason: parsed.data.reason ?? undefined });
    if (error) return { ok: false, message: plain(error, "Could not change the switch. Try again.") };
    revalidate();
    return { ok: true, message: parsed.data.enabled ? "Switched on." : "Switched off. Existing proposals stay reviewable." };
  } catch (err) {
    return failed(err, "change the switch");
  }
}

/** Settings › AI › Run now: the extraction job at once (approver or admin). */
export async function runExtractNowAction(): Promise<AiActionResult> {
  try {
    const denied = await requireRole(["approver", "admin"]);
    if (denied) return denied;
    const r = await runExtractJob({ trigger: "ui" });
    revalidate();
    return r.outcome === "succeeded" ? { ok: true, message: r.message } : { ok: false, message: r.message };
  } catch (err) {
    return failed(err, "run the AI reading job");
  }
}

const draftSchema = z.object({
  step: z.enum(AI_RUN_STEPS),
  body: z.string().trim().min(50).max(40_000),
  model: z.string().trim().max(120).optional(),
  note: z.string().trim().max(500).optional(),
});

/** Settings › Prompts: a new draft version (approver or admin). Live only through the gate. */
export async function createPromptVersionAction(input: z.input<typeof draftSchema>): Promise<AiActionResult> {
  try {
    const denied = await requireRole(["approver", "admin"]);
    if (denied) return denied;
    const parsed = draftSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "The prompt needs at least 50 characters." };
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("create_prompt_version", { p_step: parsed.data.step, p_body: parsed.data.body, p_model: parsed.data.model ?? undefined, p_note: parsed.data.note ?? undefined });
    if (error) return { ok: false, message: plain(error, "Could not save the draft. Try again.") };
    revalidatePath("/settings", "layout");
    return { ok: true, message: `Draft saved${data ? "" : ""}. Run the eval on it, then an admin can make it live.` };
  } catch (err) {
    return failed(err, "save the draft");
  }
}

const idSchema = z.object({ id: z.uuid(), reason: z.string().trim().max(500).optional() });

/** Settings › Prompts: make a version live (admin; the gate is checked in the database). */
export async function setPromptLiveAction(input: z.input<typeof idSchema>): Promise<AiActionResult> {
  try {
    const denied = await requireRole(["admin"]);
    if (denied) return denied;
    const parsed = idSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Unknown version." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_prompt_live", { p_id: parsed.data.id, p_reason: parsed.data.reason ?? undefined });
    if (error) return { ok: false, message: plain(error, "Could not make this version live. Try again.") };
    revalidatePath("/settings", "layout");
    return { ok: true, message: "This version is live. The previous one is retired." };
  } catch (err) {
    return failed(err, "make this version live");
  }
}

export async function retirePromptVersionAction(input: z.input<typeof idSchema>): Promise<AiActionResult> {
  try {
    const denied = await requireRole(["admin"]);
    if (denied) return denied;
    const parsed = idSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Unknown version." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("retire_prompt_version", { p_id: parsed.data.id, p_reason: parsed.data.reason ?? undefined });
    if (error) return { ok: false, message: plain(error, "Could not retire this version. Try again.") };
    revalidatePath("/settings", "layout");
    return { ok: true, message: "Retired." };
  } catch (err) {
    return failed(err, "retire this version");
  }
}

/** "Translate to English" on a saved page: one cached translation per page (the original stays the proof). */
export async function translatePageAction(input: { itemId: string }): Promise<AiActionResult> {
  try {
    await requireUser();
    const itemId = z.uuid().safeParse(input.itemId);
    if (!itemId.success) return { ok: false, message: "Unknown page." };
    const supabase = await createClient();
    const r = await translatePage(supabase, itemId.data, "ui");
    if (!r.ok) return r;
    revalidate();
    return { ok: true, message: r.cached ? "Already translated." : `Translated (${r.chars.toLocaleString("en-GB")} characters).` };
  } catch (err) {
    return failed(err, "translate this page");
  }
}

/** "Translate" on a quote (Signals drawer, account review): English for reading only, not stored. */
export async function translateQuoteAction(input: { text: string; sourceItemId?: string | null }): Promise<{ ok: true; text: string } | { ok: false; message: string }> {
  try {
    await requireUser();
    const parsed = z.object({ text: z.string().trim().min(1).max(6000), sourceItemId: z.uuid().nullish() }).safeParse(input);
    if (!parsed.success) return { ok: false, message: "Nothing to translate." };
    const supabase = await createClient();
    return await translateText(supabase, parsed.data.text, parsed.data.sourceItemId ?? null);
  } catch (err) {
    const r = failed(err, "translate this quote");
    return { ok: false, message: r.message };
  }
}

/** Settings › Prompts (Kundli): a person has read a trial Kundli of this draft (admin; the gate needs it). */
export async function markPromptReviewedAction(input: z.input<typeof idSchema>): Promise<AiActionResult> {
  try {
    const denied = await requireRole(["admin"]);
    if (denied) return denied;
    const parsed = idSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Unknown version." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("mark_prompt_reviewed", { p_id: parsed.data.id, p_note: parsed.data.reason ?? undefined });
    if (error) return { ok: false, message: plain(error, "Could not mark this version reviewed. Try again.") };
    revalidatePath("/settings", "layout");
    return { ok: true, message: "Marked reviewed." };
  } catch (err) {
    return failed(err, "mark this version reviewed");
  }
}

const resolveSchema = z.object({ id: z.uuid(), note: z.string().trim().max(500).optional() });

/** Settings › AI › Monitoring: resolve an alert (approver or admin, audited). Resuming a paused source is its switch. */
export async function resolveAiAlertAction(input: z.input<typeof resolveSchema>): Promise<AiActionResult> {
  try {
    const denied = await requireRole(["approver", "admin"]);
    if (denied) return denied;
    const parsed = resolveSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Unknown alert." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("resolve_ai_alert", { p_id: parsed.data.id, p_note: parsed.data.note ?? undefined });
    if (error) return { ok: false, message: plain(error, "Could not resolve the alert. Try again.") };
    revalidatePath("/settings", "layout");
    return { ok: true, message: "Resolved." };
  } catch (err) {
    return failed(err, "resolve the alert");
  }
}
