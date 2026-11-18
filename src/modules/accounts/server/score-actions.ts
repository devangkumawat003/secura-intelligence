"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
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
    if (!parsed.success) return { ok: false, message: "Keep the way in under 500 characters and the next step under 300." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_way_in", {
      p_account_id: parsed.data.accountId,
      p_path_in: parsed.data.pathIn,
      p_next_step: parsed.data.nextStep,
    });
    if (error) return { ok: false, message: plainError(error) };
    return done("Way in and next step saved.");
  } catch (err) {
    return failed(err, "save the way in");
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
