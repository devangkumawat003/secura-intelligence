"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { suppressPolicySchema } from "../rules/suppression-policy";
import { CRM_SYSTEMS, CRM_SYSTEM_WORDS, jobFor } from "../rules/vocab";
import { runCrmSync } from "./sync";
import type { CrmActionResult } from "./types";
import { refreshAllWarmPaths } from "./warm-paths";

// Server Actions of the crm module (P6c). Each checks the session, Zod-parses
// its input and calls an audited RPC with the user's client. Only "Sync now"
// uses the service role, and only for an approver or admin.

type DbError = { code?: string | null; message?: string | null; hint?: string | null };

function plain(error: DbError, fallback: string): string {
  if (error.code === "42501") return "You don't have permission to do this.";
  if (error.hint === "no_profile") return "Set the agency type first, then the warm introduction can be filled.";
  if (error.hint === "reason_needed") return "Say why it is not useful (at least 3 characters).";
  if (error.code === "P0002") return "It was not found. Reload the page.";
  return fallback;
}

function revalidate() {
  revalidatePath("/accounts");
  revalidatePath("/accounts/[id]", "page");
  revalidatePath("/people/[id]", "page");
  revalidatePath("/champions");
  revalidatePath("/todo");
  revalidatePath("/settings", "layout");
}

const failed = (err: unknown, what: string): CrmActionResult => {
  unstable_rethrow(err);
  console.error(`crm: ${what} failed`, err);
  return { ok: false, message: `Could not ${what}. Try again.` };
};

async function requireManager(): Promise<CrmActionResult | null> {
  const user = await requireUser();
  if (user.tokenRole === "approver" || user.tokenRole === "admin") return null;
  return { ok: false, message: "Only an approver or admin can do this." };
}

// --- Warm paths -----------------------------------------------------------------

const useSchema = z.object({ pathId: z.uuid(), pathIn: z.string().trim().max(500).optional() });

/** "Use as way in": fills the agency's way in (the person's words, else the suggestion) and marks the path used. */
export async function applyWarmPathAction(input: z.input<typeof useSchema>): Promise<CrmActionResult> {
  try {
    await requireUser();
    const parsed = useSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "The warm introduction can be at most 500 characters." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("use_warm_path", { p_path_id: parsed.data.pathId, p_path_in: parsed.data.pathIn ?? undefined });
    if (error) return { ok: false, message: plain(error, "Could not use this warm introduction. Try again.") };
    revalidate();
    return { ok: true, message: "Used as the warm introduction." };
  } catch (err) {
    return failed(err, "use this warm introduction");
  }
}

const dismissSchema = z.object({ pathId: z.uuid(), reason: z.string().trim().min(3).max(500) });

/** "Not useful": sets the suggestion aside for good, with a reason. */
export async function dismissWarmPathAction(input: z.input<typeof dismissSchema>): Promise<CrmActionResult> {
  try {
    await requireUser();
    const parsed = dismissSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Say why it is not useful (at least 3 characters)." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("dismiss_warm_path", { p_path_id: parsed.data.pathId, p_reason: parsed.data.reason });
    if (error) return { ok: false, message: plain(error, "Could not set this aside. Try again.") };
    revalidate();
    return { ok: true, message: "Set aside. It will not be suggested again." };
  } catch (err) {
    return failed(err, "set this aside");
  }
}

const referenceSchema = z.object({ accountId: z.uuid(), ok: z.boolean(), reason: z.string().trim().max(500).optional() });

/** "Happy to give references", marked in Secura on a customer's page. */
export async function setReferenceOkAction(input: z.input<typeof referenceSchema>): Promise<CrmActionResult> {
  try {
    await requireUser();
    const parsed = referenceSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Some fields are missing or invalid." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_reference_ok", {
      p_account_id: parsed.data.accountId,
      p_ok: parsed.data.ok,
      p_reason: parsed.data.reason ?? undefined,
    });
    if (error) return { ok: false, message: plain(error, "Could not save this. Try again.") };
    revalidate();
    return { ok: true, message: parsed.data.ok ? "Marked as happy to give references." : "Reference mark removed." };
  } catch (err) {
    return failed(err, "save this");
  }
}

// --- CRM candidates (S-local-15) --------------------------------------------------

const candidateSchema = z.object({ linkId: z.uuid(), accountId: z.uuid() });

/** "Yes, same": the CRM row is this agency. Final for automation. */
export async function confirmCrmLinkAction(input: z.input<typeof candidateSchema>): Promise<CrmActionResult> {
  try {
    await requireUser();
    const parsed = candidateSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Some fields are missing or invalid." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("confirm_crm_link", { p_link_id: parsed.data.linkId, p_account_id: parsed.data.accountId });
    if (error) return { ok: false, message: plain(error, "Could not link this. Try again.") };
    revalidate();
    return { ok: true, message: "Linked. The next sync will apply the lead policy and look for ways in." };
  } catch (err) {
    return failed(err, "link this");
  }
}

/** "Not the same": never suggested for this agency again. */
export async function rejectCrmLinkAction(input: z.input<typeof candidateSchema>): Promise<CrmActionResult> {
  try {
    await requireUser();
    const parsed = candidateSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Some fields are missing or invalid." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("reject_crm_link", { p_link_id: parsed.data.linkId, p_account_id: parsed.data.accountId });
    if (error) return { ok: false, message: plain(error, "Could not set this aside. Try again.") };
    revalidate();
    return { ok: true, message: "Noted. It will not be suggested for this agency again." };
  } catch (err) {
    return failed(err, "set this aside");
  }
}

// --- Settings -------------------------------------------------------------------

const systemSchema = z.enum(CRM_SYSTEMS);

/** Settings › "Sync now" for one CRM: runs its read-only sync at once. */
export async function syncNowAction(input: { system: string }): Promise<CrmActionResult> {
  try {
    const denied = await requireManager();
    if (denied) return denied;
    const system = systemSchema.safeParse(input.system);
    if (!system.success) return { ok: false, message: "Unknown CRM." };
    const result = await runCrmSync({ system: system.data, trigger: "ui" });
    revalidate();
    if (result.outcome === "succeeded") {
      const c = result.counts;
      return {
        ok: true,
        message: `${result.message} ${c.linked} linked by exact match, ${c.candidates} similar name${c.candidates === 1 ? "" : "s"} to confirm on account pages, ${c.suppressed} kept away from leads, ${c.warmPaths} way${c.warmPaths === 1 ? "" : "s"} in suggested.`,
      };
    }
    return { ok: false, message: result.message };
  } catch (err) {
    return failed(err, "run the sync");
  }
}

const switchSchema = z.object({ system: systemSchema, enabled: z.boolean(), reason: z.string().trim().max(500).optional() });

/** Settings: a CRM sync's kill switch (audited). */
export async function setCrmSyncSwitchAction(input: z.input<typeof switchSchema>): Promise<CrmActionResult> {
  try {
    const denied = await requireManager();
    if (denied) return denied;
    const parsed = switchSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Some fields are missing or invalid." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_job_switch", {
      p_job: jobFor(parsed.data.system),
      p_enabled: parsed.data.enabled,
      p_reason: parsed.data.reason ?? undefined,
    });
    if (error) return { ok: false, message: plain(error, "Could not change the switch. Try again.") };
    revalidatePath("/settings", "layout");
    const label = CRM_SYSTEM_WORDS[parsed.data.system];
    return { ok: true, message: parsed.data.enabled ? `The ${label} sync is on.` : `The ${label} sync is off. Running syncs finish; no new one starts.` };
  } catch (err) {
    return failed(err, "change the switch");
  }
}

const policySchema = z.object({
  system: systemSchema,
  policy: suppressPolicySchema,
  hideByDefault: z.boolean(),
  reason: z.string().trim().max(500).optional(),
});

/** Settings: which of a CRM's companies can never become a lead, and whether lists hide them (audited). */
export async function setCrmPolicyAction(input: z.input<typeof policySchema>): Promise<CrmActionResult> {
  try {
    const denied = await requireManager();
    if (denied) return denied;
    const parsed = policySchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Some fields are missing or invalid." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_crm_policy", {
      p_system: parsed.data.system,
      p_policy: parsed.data.policy,
      p_hide_by_default: parsed.data.hideByDefault,
      p_reason: parsed.data.reason ?? undefined,
    });
    if (error) return { ok: false, message: plain(error, "Could not save the policy. Try again.") };
    revalidate();
    return { ok: true, message: "Saved. The lead policy applies on the next sync; hiding applies at once." };
  } catch (err) {
    return failed(err, "save the policy");
  }
}

/** Settings › "Re-check ways in": recomputes suggestions from what we already hold (no CRM call). */
export async function recheckWarmPathsAction(): Promise<CrmActionResult> {
  try {
    await requireUser();
    const supabase = await createClient();
    const r = await refreshAllWarmPaths(supabase);
    revalidate();
    return { ok: true, message: `Checked ${r.targets} agenc${r.targets === 1 ? "y" : "ies"}: ${r.suggested} way${r.suggested === 1 ? "" : "s"} in suggested (${r.added} new, ${r.gone} no longer found).` };
  } catch (err) {
    return failed(err, "re-check ways in");
  }
}
