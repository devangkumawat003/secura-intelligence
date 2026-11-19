"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { plainRpcError } from "@/shared/db-errors";
import { SCORE_CARD_WORDS } from "@/shared/ui/words";
import { refreshAllScores, refreshScore, SCORE_MESSAGES } from "./scoring";

// Server actions for the account score (Fit + Intent, owner decision 25) and the way in. Each checks the session,
// Zod-parses its input and calls an audited RPC with the user's client. Errors come back in plain words.

export type ScoreActionResult = { ok: true; message: string } | { ok: false; message: string };

type DbError = { code?: string | null; message?: string | null; hint?: string | null };
function plainError(error: DbError): string {
  if (error.hint === "no_profile") return SCORE_MESSAGES.noProfile;
  if (error.code === "42501") return "You don't have permission to change this.";
  if (error.code === "P0002" || error.code === "23503") return SCORE_MESSAGES.notFound;
  return "Could not save. Try again.";
}

function done(message: string): ScoreActionResult {
  revalidatePath("/accounts");
  revalidatePath("/accounts/[id]", "page");
  return { ok: true, message };
}

const failed = (err: unknown, what: string): ScoreActionResult => {
  unstable_rethrow(err);
  console.error(`accounts: ${what} failed`, err);
  return { ok: false, message: `Could not ${what}. Try again.` };
};

const wayInSchema = z.object({
  accountId: z.uuid(),
  pathIn: z.string().trim().max(500),
  nextStep: z.string().trim().max(300),
});

export async function setWayInAction(input: z.input<typeof wayInSchema>): Promise<ScoreActionResult> {
  try {
    await requireUser();
    const parsed = wayInSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Keep the warm introduction under 500 characters and the next step under 300." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_way_in", {
      p_account_id: parsed.data.accountId,
      p_path_in: parsed.data.pathIn,
      p_next_step: parsed.data.nextStep,
    });
    if (error) return { ok: false, message: plainError(error) };
    return done("Warm introduction and next step saved.");
  } catch (err) {
    return failed(err, "save the warm introduction");
  }
}

export async function recheckScoreAction(input: { accountId: string }): Promise<ScoreActionResult> {
  try {
    const parsed = z.object({ accountId: z.uuid() }).safeParse(input);
    if (!parsed.success) return { ok: false, message: SCORE_MESSAGES.notFound };
    const r = await refreshScore(parsed.data.accountId);
    if (!r.ok) return r;
    return done(r.tierChanged && r.tier !== null ? `Score re-checked: now Tier ${r.tier}.` : `Score re-checked${r.tier === null ? "" : `: still Tier ${r.tier}`}.`);
  } catch (err) {
    return failed(err, "re-check the score");
  }
}

export async function recheckAllScoresAction(): Promise<ScoreActionResult> {
  try {
    const r = await refreshAllScores();
    const msg = `Checked ${r.checked} ${r.checked === 1 ? "account" : "accounts"}; ${r.tierChanged} changed tier.`;
    return done(r.failed > 0 ? `${msg} ${r.failed} could not be checked.` : msg);
  } catch (err) {
    return failed(err, "re-check the scores");
  }
}

const tierSchema = z.object({
  accountId: z.uuid(),
  // "" = Reset: back to the tier Fit and Intent give.
  tier: z.enum(["", "1", "2", "3"]),
  reason: z.string().trim().min(3).max(500),
});

export type TierActionResult = { ok: true; message?: string } | { ok: false; error: string };

/**
 * Set by hand (remediation plan Phase 5 item 2): an approver or admin sets the tier, or resets it, with a reason.
 * RPC `set_account_tier` checks the permission, refuses the Auto-accept user and writes audit_log; scoring never
 * changes it (a person always wins). The precomputed account list is refreshed so lists show it at once.
 */
export async function setTierByHandAction(formData: FormData): Promise<TierActionResult> {
  try {
    await requireUser();
    const parsed = tierSchema.safeParse({ accountId: formData.get("accountId"), tier: formData.get("tier") ?? "", reason: formData.get("reason") ?? "" });
    if (!parsed.success) return { ok: false, error: SCORE_CARD_WORDS.reasonNeeded };
    const supabase = await createClient();
    const tier = parsed.data.tier === "" ? null : Number(parsed.data.tier);
    const { error } = await supabase.rpc("set_account_tier", {
      p_account_id: parsed.data.accountId,
      // null clears the hand-set tier; the generated type does not mark the argument nullable.
      p_tier: tier as number,
      p_reason: parsed.data.reason,
    });
    if (error) {
      if (error.hint === "reason") return { ok: false, error: SCORE_CARD_WORDS.reasonNeeded };
      if (error.hint === "no_profile") return { ok: false, error: SCORE_MESSAGES.noProfile };
      if (error.code === "42501") return { ok: false, error: SCORE_CARD_WORDS.notAllowed };
      return { ok: false, error: plainRpcError(error, "Could not save the tier") };
    }
    // The lists read the precomputed copy (refreshed every 20 s anyway); a failure here is not the person's problem.
    const refreshed = await supabase.rpc("refresh_account_profile");
    if (refreshed.error) console.error("accounts: could not refresh the account list after a tier change", refreshed.error.message);
    revalidatePath("/accounts");
    revalidatePath("/accounts/[id]", "page");
    return { ok: true, message: tier === null ? SCORE_CARD_WORDS.resetDone : SCORE_CARD_WORDS.setDone(tier) };
  } catch (err) {
    unstable_rethrow(err);
    console.error("accounts: set the tier by hand failed", err);
    return { ok: false, error: "Could not save the tier. Try again." };
  }
}
