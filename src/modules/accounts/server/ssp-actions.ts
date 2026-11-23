"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { SSP_ACCOUNT_WORDS as W } from "@/shared/ui/words";

// Owner decision 31 (S-local-112): set an account's status. Any active member (accounts.write); audited in the RPC.

type Result = { ok: true } | { ok: false; error: string };

const schema = z.object({
  accountId: z.uuid(),
  status: z.enum(["qualified", "parked", "disqualified", ""]),
  reason: z.string().max(500, "Keep the reason under 500 characters.").default(""),
  notes: z.string().max(4000, "Keep the notes under 4,000 characters.").default(""),
});

export async function setAccountReviewStatusAction(input: z.input<typeof schema>): Promise<Result> {
  try {
    await requireUser();
    const parsed = schema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? W.cantSave };
    const { accountId, status, reason, notes } = parsed.data;
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_account_review_status", {
      p_account_id: accountId,
      p_status: status, // "" clears the status (the RPC reads blank as none)
      p_reason: reason,
      p_notes: notes,
    });
    if (error) {
      console.error("accounts: set_account_review_status failed", error);
      return { ok: false, error: error.code === "42501" ? W.noPermission : error.code === "22023" ? error.message : W.cantSave };
    }
    revalidatePath("/accounts");
    return { ok: true };
  } catch (err) {
    unstable_rethrow(err);
    console.error("accounts: set status failed", err);
    return { ok: false, error: W.cantSave };
  }
}
