"use server";

import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import type { ActionResult } from "@/shared/kit";
import { DISQUALIFY_REASONS } from "../rules/vocab";
import { disqualifyAccountAction, disqualifyLeadAction, qualifyLeadAction, undoDisqualifyAction } from "./actions";

// V7-4 form wrappers around the existing lead actions (rule 9.12): the kit's
// ActionForm posts FormData and expects ActionResult. Validation, session and
// the RPC (which refuses a member) stay in `actions.ts`.

const text = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
};

/** Qualify modal: `pick` = "<accountId>|<championId>|<dockClaimId>". */
export async function qualifyLeadFormAction(fd: FormData): Promise<ActionResult> {
  try {
    const [accountId = "", championId = "", dockClaimId = ""] = text(fd, "pick").split("|");
    const note = text(fd, "note").trim();
    const r = await qualifyLeadAction({ accountId, championId, dockClaimId, note: note || undefined });
    return r.ok ? { ok: true, message: r.message } : { ok: false, error: r.message };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, error: "Could not qualify this agency. Try again." };
  }
}

export async function disqualifyLeadFormAction(fd: FormData): Promise<ActionResult> {
  try {
    const note = text(fd, "note").trim();
    const reason = z.enum(DISQUALIFY_REASONS).safeParse(text(fd, "reason"));
    if (!reason.success) return { ok: false, error: "Pick a reason." };
    // S-local-69: an account that is not an MQL posts `accountId` instead of `leadId`.
    const accountId = text(fd, "accountId");
    const r = accountId
      ? await disqualifyAccountAction({ accountId, reason: reason.data, note: note || undefined })
      : await disqualifyLeadAction({ leadId: text(fd, "leadId"), reason: reason.data, note: note || undefined });
    return r.ok ? { ok: true, message: r.message } : { ok: false, error: r.message };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, error: "Could not disqualify this lead. Try again." };
  }
}

/** Undo a person's disqualification (S-local-69). */
export async function undoDisqualifyFormAction(fd: FormData): Promise<ActionResult> {
  try {
    const note = text(fd, "note").trim();
    const r = await undoDisqualifyAction({ leadId: text(fd, "leadId"), note: note || undefined });
    return r.ok ? { ok: true, message: r.message } : { ok: false, error: r.message };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, error: "Could not undo the disqualification. Try again." };
  }
}
