"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { plainProgramError } from "./program-errors";

// S-local-44 (owner, 11 Nov 2026): a person links a force or service to the
// account that runs a program it takes part in (UK: NPCC Drones Programme), or
// ends that link. One write path each: add_program_member / end_program_member
// (approver/admin, audited on both accounts). The AI links nothing. Docks,
// stages and money never pass along the link.

type Result = { ok: true; message?: string } | { ok: false; error: string };

const canChange = (role: string | null) => role === "approver" || role === "admin";

const addSchema = z.object({
  memberId: z.uuid(),
  programName: z.string().trim().min(2, "Type the account that runs the program.").max(300),
  claimId: z.uuid("Choose the fact that proves it."),
  reason: z.string().trim().max(500).optional(),
});

/** Account record › Related accounts › Add program. */
export async function addProgramAction(formData: FormData): Promise<Result> {
  try {
    const user = await requireUser();
    if (!canChange(user.tokenRole)) return { ok: false, error: "Only an approver or admin can link a program." };
    const parsed = addSchema.safeParse({
      memberId: formData.get("memberId") ?? "",
      programName: formData.get("programName") ?? "",
      claimId: formData.get("claimId") ?? "",
      reason: formData.get("reason") ?? undefined,
    });
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the fields." };
    const d = parsed.data;
    const supabase = await createClient();

    const { data: self, error: selfError } = await supabase.from("account").select("country_code").eq("id", d.memberId).maybeSingle();
    if (selfError) throw new Error(selfError.message);
    if (!self) return { ok: false, error: "This account no longer exists. Reload the page." };
    let q = supabase.from("account").select("id, canonical_name").is("merged_into_id", null).ilike("canonical_name", d.programName.replace(/[%_\\]/g, (c) => `\\${c}`));
    q = self.country_code ? q.or(`country_code.eq.${self.country_code},kind.eq.parent_body`) : q.eq("kind", "parent_body");
    const { data: matches, error: findError } = await q.limit(3);
    if (findError) throw new Error(findError.message);
    if (!matches || matches.length === 0) return { ok: false, error: `No account named "${d.programName}" in this country. Pick a name from the list.` };
    if (matches.length > 1) return { ok: false, error: `More than one account is named "${d.programName}". Merge them first.` };
    const program = matches[0]!; // length checked above

    const { error } = await supabase.rpc("add_program_member", {
      p_member: d.memberId,
      p_program_account: program.id,
      p_claim_id: d.claimId,
      p_reason: d.reason || undefined,
    });
    if (error) return { ok: false, error: plainProgramError(error) };
    revalidatePath(`/accounts/${d.memberId}`);
    revalidatePath(`/accounts/${program.id}`);
    return { ok: true, message: `Linked to ${program.canonical_name}. Docks are still counted per account.` };
  } catch (err) {
    unstable_rethrow(err);
    console.error("accounts: add program failed", err);
    return { ok: false, error: "Could not link the program. Try again." };
  }
}

const endSchema = z.object({
  relationshipId: z.uuid(),
  accountId: z.uuid(),
  until: z.iso.date("Give the end date."),
  reason: z.string().trim().min(5, "Say why (at least 5 characters).").max(500),
});

/** Account record › Related accounts › End (a force that left the program). Never a delete. */
export async function endProgramAction(formData: FormData): Promise<Result> {
  try {
    const user = await requireUser();
    if (!canChange(user.tokenRole)) return { ok: false, error: "Only an approver or admin can end a program link." };
    const parsed = endSchema.safeParse({
      relationshipId: formData.get("relationshipId") ?? "",
      accountId: formData.get("accountId") ?? "",
      until: formData.get("until") ?? "",
      reason: formData.get("reason") ?? "",
    });
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the fields." };
    const d = parsed.data;
    const supabase = await createClient();
    const { error } = await supabase.rpc("end_program_member", { p_id: d.relationshipId, p_until: d.until, p_reason: d.reason });
    if (error) return { ok: false, error: plainProgramError(error) };
    revalidatePath("/accounts/[id]", "page");
    return { ok: true, message: "Program link ended. It stays in History." };
  } catch (err) {
    unstable_rethrow(err);
    console.error("accounts: end program failed", err);
    return { ok: false, error: "Could not end the program link. Try again." };
  }
}
