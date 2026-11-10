"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { ROLES } from "@/shared/auth/roles";
import { createClient } from "@/shared/supabase/server";

export type ActionResult = { ok: true; message: string } | { ok: false; message: string };

const setRoleInput = z.object({
  userId: z.uuid(),
  role: z.enum(ROLES),
  reason: z.string().trim().max(500).optional(),
});

/** Admin-only role change through the audited set_user_role() RPC. */
export async function setUserRole(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  await requireUser();
  const parsed = setRoleInput.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
    reason: formData.get("reason") || undefined,
  });
  if (!parsed.success) return { ok: false, message: "Invalid role change." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_user_role", {
    p_user_id: parsed.data.userId,
    p_role: parsed.data.role,
    p_reason: parsed.data.reason,
  });
  if (error) {
    return {
      ok: false,
      message: error.code === "42501" ? "Only admins can change roles." : error.message,
    };
  }

  revalidatePath("/settings", "layout");
  return { ok: true, message: "Role updated. It applies at the user's next token refresh." };
}

const jobSwitchInput = z.object({ job: z.string().regex(/^[a-z_]+$/), enabled: z.boolean(), reason: z.string().trim().max(500).optional() });

/** Settings › Jobs: a job's kill switch (approver/admin; set_job_switch needs collector.manage and audits). */
export async function setJobSwitchAction(input: z.input<typeof jobSwitchInput>): Promise<ActionResult> {
  try {
    const user = await requireUser();
    if (user.tokenRole !== "approver" && user.tokenRole !== "admin") return { ok: false, message: "Only an approver or admin can do this." };
    const parsed = jobSwitchInput.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Unknown job." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_job_switch", { p_job: parsed.data.job, p_enabled: parsed.data.enabled, p_reason: parsed.data.reason });
    if (error) return { ok: false, message: error.code === "42501" ? "You don't have permission to do this." : "Could not change the switch. Try again." };
    revalidatePath("/settings", "layout");
    return { ok: true, message: parsed.data.enabled ? "Switched on." : "Switched off. A run already going finishes." };
  } catch (err) {
    unstable_rethrow(err);
    console.error("admin: job switch failed", err);
    return { ok: false, message: "Could not change the switch. Try again." };
  }
}
