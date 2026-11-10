"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { SCUBA_PARTS, scubaValueSchema } from "../rules/scuba";
import { plainScubaError, refreshAllScuba, refreshScuba, SCUBA_MESSAGES } from "./scuba";

// Server actions for the SCUBA card (owner decision 7). Each checks the
// session, Zod-parses its input and calls an audited RPC with the user's
// client. Errors come back in plain words.

export type ScubaActionResult = { ok: true; message: string } | { ok: false; message: string };

const INVALID: ScubaActionResult = { ok: false, message: "Some fields are missing or invalid." };

function done(message: string): ScubaActionResult {
  revalidatePath("/accounts");
  revalidatePath("/accounts/[id]", "page");
  return { ok: true, message };
}

const failed = (err: unknown, what: string): ScubaActionResult => {
  unstable_rethrow(err);
  console.error(`accounts: ${what} failed`, err);
  return { ok: false, message: `Could not ${what}. Try again.` };
};

// --- One part by hand ----------------------------------------------------------

const setPartSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("set"),
    accountId: z.uuid(),
    part: z.enum(SCUBA_PARTS),
    value: scubaValueSchema,
    reason: z.string().trim().min(3).max(500),
  }),
  z.object({ mode: z.literal("clear"), accountId: z.uuid(), part: z.enum(SCUBA_PARTS) }),
]);

/** Sets one SCUBA part by hand (reason required), or clears it to use the suggestion. */
export async function setScubaPartAction(input: z.input<typeof setPartSchema>): Promise<ScubaActionResult> {
  try {
    await requireUser();
    const parsed = setPartSchema.safeParse(input);
    if (!parsed.success) {
      return input.mode === "set" ? { ok: false, message: "Say why you set it (at least 3 characters)." } : INVALID;
    }
    const d = parsed.data;
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_scuba_part", {
      p_account_id: d.accountId,
      p_part: d.part,
      // null clears the part; the generated types mark it as a number, but the SQL function accepts null.
      p_value: d.mode === "set" ? d.value : (null as unknown as number),
      p_reason: d.mode === "set" ? d.reason : undefined,
    });
    if (error) return { ok: false, message: plainScubaError(error) };
    return done(d.mode === "set" ? "Set by hand. It will not be changed automatically." : "Now using the suggestion from facts.");
  } catch (err) {
    return failed(err, "save the score");
  }
}

// --- Way in + next step ---------------------------------------------------------

const wayInSchema = z.object({
  accountId: z.uuid(),
  pathIn: z.string().trim().max(500),
  nextStep: z.string().trim().max(300),
});

export async function setWayInAction(input: z.input<typeof wayInSchema>): Promise<ScubaActionResult> {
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
    if (error) return { ok: false, message: plainScubaError(error) };
    return done("Way in and next step saved.");
  } catch (err) {
    return failed(err, "save the way in");
  }
}

// --- Re-check -----------------------------------------------------------------------

export async function recheckScoreAction(input: { accountId: string }): Promise<ScubaActionResult> {
  try {
    const parsed = z.object({ accountId: z.uuid() }).safeParse(input);
    if (!parsed.success) return { ok: false, message: SCUBA_MESSAGES.notFound };
    const r = await refreshScuba(parsed.data.accountId);
    if (!r.ok) return r;
    const total = r.score === null ? "" : ` ${r.score}/15`;
    return done(
      r.tierChanged && r.tier !== null
        ? `Score re-checked:${total}, now Tier ${r.tier}.`
        : `Score re-checked:${total}${r.tier === null ? "" : `, still Tier ${r.tier}`}.`,
    );
  } catch (err) {
    return failed(err, "re-check the score");
  }
}

export async function recheckAllScoresAction(): Promise<ScubaActionResult> {
  try {
    const r = await refreshAllScuba();
    const msg = `Checked ${r.checked} ${r.checked === 1 ? "agency" : "agencies"}; ${r.tierChanged} changed tier.`;
    return done(r.failed > 0 ? `${msg} ${r.failed} could not be checked.` : msg);
  } catch (err) {
    return failed(err, "re-check the scores");
  }
}
