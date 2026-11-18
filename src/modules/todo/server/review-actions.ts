"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { AGENCY_TYPES } from "@/modules/accounts";
import { decideCameBackAction } from "@/modules/blocking/server";
import { createAccountsFromPendingNamesAction, dismissPendingNameAction, linkPendingNameAction } from "@/modules/evidence/server";

/**
 * V7 Review queue form actions (V7-7): thin FormData adapters over the existing
 * audited actions (evidence: link / create / dismiss a pending name; blocking:
 * Came back). They return the kit's ActionResult.
 */
type Result = { ok: true; message?: string } | { ok: false; error: string };

const ids = (fd: FormData) => z.array(z.uuid()).min(1).max(200).safeParse(fd.getAll("mentionId").map(String));
const done = (): void => {
  revalidatePath("/review");
};
const fail = (err: unknown): Result => {
  unstable_rethrow(err);
  console.error("review queue action failed", err);
  return { ok: false, error: "Something went wrong. Try again." };
};

export async function linkNameFormAction(fd: FormData): Promise<Result> {
  try {
    const m = ids(fd);
    const account = z.uuid().safeParse(fd.get("accountId"));
    if (!m.success || !account.success) return { ok: false, error: "Pick an account." };
    const r = await linkPendingNameAction({ mentionIds: m.data, accountId: account.data });
    if (!r.ok) return { ok: false, error: r.message };
    done();
    return { ok: true, message: r.message };
  } catch (err) {
    return fail(err);
  }
}

export async function createNameFormAction(fd: FormData): Promise<Result> {
  try {
    const m = ids(fd);
    if (!m.success) return { ok: false, error: "Nothing to create." };
    const type = z.enum(AGENCY_TYPES).safeParse(fd.get("agencyType"));
    if (!type.success) return { ok: false, error: "Pick the agency type." };
    const reason = String(fd.get("reason") ?? "").trim();
    const r = await createAccountsFromPendingNamesAction({ rows: [{ mentionIds: m.data, agencyType: type.data }], reason: reason || undefined });
    if (!r.ok) return { ok: false, error: r.message };
    if (r.created === 0) return { ok: false, error: r.needsReview.length ? "A close match exists: link it, or give a reason to create anyway." : (r.failed[0] ?? r.message) };
    done();
    return { ok: true, message: r.message };
  } catch (err) {
    return fail(err);
  }
}

export async function dismissNameFormAction(fd: FormData): Promise<Result> {
  try {
    const m = ids(fd);
    if (!m.success) return { ok: false, error: "Nothing to dismiss." };
    const r = await dismissPendingNameAction({ mentionIds: m.data, reason: String(fd.get("reason") ?? "") });
    if (!r.ok) return { ok: false, error: r.message };
    done();
    return { ok: true, message: r.message };
  } catch (err) {
    return fail(err);
  }
}

export async function decideCameBackFormAction(fd: FormData): Promise<Result> {
  try {
    const hitId = z.uuid().safeParse(fd.get("hitId"));
    const decision = z.enum(["kept_blocked", "let_through"]).safeParse(fd.get("decision"));
    if (!hitId.success || !decision.success) return { ok: false, error: "Reload the page and try again." };
    const r = await decideCameBackAction({ hitId: hitId.data, decision: decision.data, isWebsite: fd.get("isWebsite") === "true" });
    if (!r.ok) return { ok: false, error: r.message };
    done();
    return { ok: true, message: r.message };
  } catch (err) {
    return fail(err);
  }
}
