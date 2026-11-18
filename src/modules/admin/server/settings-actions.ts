"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { runDueFeedsAction } from "@/modules/collectors/server";
import { syncNowAction } from "@/modules/crm/server";
import { setAiSwitchAction } from "@/modules/extraction/server";
import { requireUser } from "@/shared/auth/session";
import { ROLES } from "@/shared/auth/roles";
import { createClient } from "@/shared/supabase/server";
import { setJobSwitchAction } from "./actions";

/**
 * V7-7 Settings form actions (kit ActionResult). Thin adapters over the
 * audited paths: set_ai_switch (extraction), the existing Run now actions,
 * set_user_role, and S-local-40 invite_member / cancel_invite (admin only).
 */
type Result = { ok: true; message?: string } | { ok: false; error: string };
const fail = (err: unknown, what: string): Result => {
  unstable_rethrow(err);
  console.error(`settings: ${what} failed`, err);
  return { ok: false, error: `Could not ${what}. Try again.` };
};
const from = (r: { ok: boolean; message: string }): Result => (r.ok ? { ok: true, message: r.message } : { ok: false, error: r.message });

export async function setAiSwitchFormAction(fd: FormData): Promise<Result> {
  try {
    const scope = z.enum(["all", "step"]).safeParse(fd.get("scope"));
    if (!scope.success) return { ok: false, error: "Unknown switch." };
    const r = await setAiSwitchAction({ scope: scope.data, key: String(fd.get("key") ?? ""), enabled: fd.get("enabled") === "true", reason: "Settings › AI agent" });
    revalidatePath("/settings/ai");
    return from(r);
  } catch (err) {
    return fail(err, "change the switch");
  }
}

/** Jobs that have a Run now on the server (the other jobs run only from their schedule). */
const RUNNABLE = ["feeds", "crm_sync_argus", "crm_sync_flytforce"] as const;

export async function runJobNowFormAction(fd: FormData): Promise<Result> {
  try {
    const job = z.enum(RUNNABLE).safeParse(fd.get("job"));
    if (!job.success) return { ok: false, error: "This job has no Run now." };
    const r = job.data === "feeds" ? await runDueFeedsAction() : await syncNowAction({ system: job.data === "crm_sync_argus" ? "argus" : "flytforce" });
    revalidatePath("/settings/ai");
    return from(r);
  } catch (err) {
    return fail(err, "run the job");
  }
}

const plain = (e: { code?: string | null; message?: string | null }, fallback: string) =>
  e.code === "42501" ? "Only an admin can manage members." : e.code === "22023" || e.code === "P0001" ? (e.message ?? fallback) : e.code === "P0002" ? "That invite was already used or cancelled. Reload the page." : fallback;

const inviteSchema = z.object({ email: z.email("That is not an email address.").max(320), role: z.enum(ROLES) });

export async function inviteMemberAction(fd: FormData): Promise<Result> {
  try {
    await requireUser();
    const parsed = inviteSchema.safeParse({ email: String(fd.get("email") ?? "").trim(), role: fd.get("role") });
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the email and role." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("invite_member", { p_email: parsed.data.email, p_role: parsed.data.role });
    if (error) return { ok: false, error: plain(error, "Could not send the invite.") };
    revalidatePath("/settings/members");
    return { ok: true, message: "Invite saved. Their first Google sign-in with this email gets the role." };
  } catch (err) {
    return fail(err, "save the invite");
  }
}

export async function cancelInviteAction(fd: FormData): Promise<Result> {
  try {
    await requireUser();
    const id = z.uuid().safeParse(fd.get("inviteId"));
    if (!id.success) return { ok: false, error: "Unknown invite." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("cancel_invite", { p_invite_id: id.data });
    if (error) return { ok: false, error: plain(error, "Could not cancel the invite.") };
    revalidatePath("/settings/members");
    return { ok: true, message: "Invite cancelled." };
  } catch (err) {
    return fail(err, "cancel the invite");
  }
}

export async function setRoleFormAction(fd: FormData): Promise<Result> {
  try {
    await requireUser();
    const parsed = z.object({ userId: z.uuid(), role: z.enum(ROLES) }).safeParse({ userId: fd.get("userId"), role: fd.get("role") });
    if (!parsed.success) return { ok: false, error: "Invalid role change." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_user_role", { p_user_id: parsed.data.userId, p_role: parsed.data.role, p_reason: "Settings › Members" });
    if (error) return { ok: false, error: plain(error, "Could not change the role.") };
    revalidatePath("/settings/members");
    return { ok: true, message: "Role updated. It applies at their next sign-in or token refresh." };
  } catch (err) {
    return fail(err, "change the role");
  }
}

/** Settings › Jobs: a job's switch (`job_switch`) from a kit `Switch` form, through the audited `setJobSwitchAction`. */
export async function setJobSwitchFormAction(fd: FormData): Promise<Result> {
  try {
    const r = await setJobSwitchAction({ job: String(fd.get("job") ?? ""), enabled: fd.get("enabled") === "true", reason: "Settings › Jobs" });
    revalidatePath("/settings/jobs");
    return from(r);
  } catch (err) {
    return fail(err, "change the switch");
  }
}
