"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { SUPPRESSION_REASONS } from "../rules/suppression";

// Suppression management (9.9, FR-ACCT-4; P7): who must never be emailed.
// Customer / open-deal / other-CRM rows need a source and a verified date and
// expire after 90 days; opt-outs keep a hash of the email.

export type SuppressionActionResult = { ok: true; message: string } | { ok: false; message: string };

const addSchema = z
  .object({
    accountId: z.uuid().nullable().default(null),
    email: z.string().trim().toLowerCase().email().nullable().default(null),
    reason: z.enum(SUPPRESSION_REASONS),
    source: z.string().trim().max(200).default(""),
    verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().default(null),
    note: z.string().trim().max(500).default(""),
  })
  .refine((v) => v.accountId || v.email, { message: "Give an agency or an email." });

export async function addSuppressionAction(input: z.input<typeof addSchema>): Promise<SuppressionActionResult> {
  try {
    await requireUser();
    const parsed = addSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Some fields are missing or invalid." };
    const d = parsed.data;
    if (["customer", "open_deal", "other_crm"].includes(d.reason) && (!d.source || !d.verifiedAt)) {
      return { ok: false, message: "A customer or open-deal row needs a source and the date you verified it." };
    }
    const supabase = await createClient();
    const { error } = await supabase.rpc("add_suppression", {
      p_account_id: d.accountId ?? undefined,
      p_email: d.email ?? undefined,
      p_reason: d.reason,
      p_source: d.source || undefined,
      p_verified_at: d.verifiedAt ? `${d.verifiedAt}T00:00:00Z` : undefined,
      p_note: d.note || undefined,
    });
    if (error) return { ok: false, message: error.code === "42501" ? "You don't have permission to do this." : "Could not add the row. Try again." };
    revalidatePath("/accounts/[id]", "page");
    revalidatePath("/leads");
    return { ok: true, message: "Added. This agency or email is now never emailed." };
  } catch (err) {
    unstable_rethrow(err);
    console.error("accounts: add suppression failed", err);
    return { ok: false, message: "Could not add the row. Try again." };
  }
}

const endSchema = z.object({ id: z.uuid(), reason: z.string().trim().min(3).max(500) });

export async function endSuppressionAction(input: z.input<typeof endSchema>): Promise<SuppressionActionResult> {
  try {
    await requireUser();
    const parsed = endSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Say why (at least 3 characters)." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("end_suppression", { p_id: parsed.data.id, p_reason: parsed.data.reason });
    if (error) return { ok: false, message: error.code === "42501" ? "You don't have permission to do this." : "Could not end the row. Try again." };
    revalidatePath("/accounts/[id]", "page");
    revalidatePath("/leads");
    return { ok: true, message: "Ended." };
  } catch (err) {
    unstable_rethrow(err);
    console.error("accounts: end suppression failed", err);
    return { ok: false, message: "Could not end the row. Try again." };
  }
}
