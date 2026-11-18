"use server";

import { unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { refreshScore } from "@/modules/accounts/server";
import { blockAction } from "@/modules/blocking/server";
import { BLOCK_REASONS } from "@/modules/blocking";
import type { ActionResult } from "@/shared/kit";
import { requireUser } from "@/shared/auth/session";
import { rescoreAgencies } from "@/shared/rescore";
import { createClient } from "@/shared/supabase/server";
import { V7_CONTACT_WORDS } from "@/shared/ui/words";
import { CONTACT_STATUSES } from "../rules/vocab";
import { plainChampionError } from "./errors";
import { verifyJobAction } from "@/modules/people/server";

// Contact status (rule 9.6, S-local-33) and Block from the Contact record.
// Zod at the edge, session check, then the audited RPCs set_contact_status /
// add_contact (and block_thing through the blocking module). Plain errors.

const statusSchema = z.object({
  personId: z.uuid(),
  accountId: z.uuid(),
  championId: z.uuid().optional(),
  status: z.enum(CONTACT_STATUSES, { error: "Pick a status." }),
  reason: z.string().trim().max(500).optional(),
  /** Set when a person confirms the AI's proposal (origin ai, V7-10). */
  researchAnswerId: z.uuid().optional(),
});

const opt = (v: FormDataEntryValue | null) => (typeof v === "string" && v.trim() !== "" ? v : undefined);

/** Confirm status: set (or create) the contact row at this account with one of the four statuses. */
export async function setContactStatusAction(fd: FormData): Promise<ActionResult> {
  try {
    await requireUser();
    const parsed = statusSchema.safeParse({
      personId: fd.get("personId"),
      accountId: fd.get("accountId"),
      championId: opt(fd.get("championId")),
      status: fd.get("status"),
      reason: opt(fd.get("reason")),
      researchAnswerId: opt(fd.get("researchAnswerId")),
    });
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
    const p = parsed.data;
    const supabase = await createClient();
    const { error } = p.championId
      ? await supabase.rpc("set_contact_status", { p_champion_id: p.championId, p_status: p.status, p_reason: p.reason, p_research_answer_id: p.researchAnswerId })
      : await supabase.rpc("add_contact", { p_person_id: p.personId, p_account_id: p.accountId, p_status: p.status, p_reason: p.reason, p_research_answer_id: p.researchAnswerId });
    if (error) return { ok: false, error: plainChampionError(error) };
    await rescoreAgencies(refreshScore, { accountIds: [p.accountId] });
    revalidatePath("/contacts");
    revalidatePath(`/contacts/${p.personId}`, "layout");
    return { ok: true, message: V7_CONTACT_WORDS.confirmDone(V7_CONTACT_WORDS.status[p.status]) };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, error: "The status could not be saved. Try again." };
  }
}

const blockSchema = z.object({
  personId: z.uuid(),
  label: z.string().trim().min(1).max(300),
  reason: z.enum(BLOCK_REASONS, { error: "Pick a reason." }),
  note: z.string().trim().max(500).optional(),
});

/** Block (soft) this person; uses the blocking module's audited action. */
export async function blockContactAction(fd: FormData): Promise<ActionResult> {
  try {
    await requireUser();
    const parsed = blockSchema.safeParse({ personId: fd.get("personId"), label: fd.get("label"), reason: fd.get("reason"), note: opt(fd.get("note")) });
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
    const r = await blockAction({
      target: { kind: "person", personId: parsed.data.personId, label: parsed.data.label },
      strength: "block",
      reason: parsed.data.reason,
      note: parsed.data.note,
    });
    if (!r.ok) return { ok: false, error: r.message };
    revalidatePath("/contacts");
    return { ok: true, message: r.message };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, error: "It could not be blocked. Try again." };
  }
}

const verifySchema = z.object({ employmentId: z.uuid(), choice: z.string().min(1, "Pick how you know."), note: z.string().trim().max(500).optional() });

/** Verify job (S-local-61): choice is a fact id, or "today" with a note on where the job was checked. */
export async function verifyJobFromContactAction(fd: FormData): Promise<ActionResult> {
  try {
    const parsed = verifySchema.safeParse({ employmentId: fd.get("employmentId"), choice: fd.get("choice"), note: opt(fd.get("note")) });
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
    const { employmentId, choice, note } = parsed.data;
    const r = await verifyJobAction(choice === "today" ? { employmentId, note } : { employmentId, claimId: choice });
    if (!r.ok) return { ok: false, error: r.message };
    revalidatePath("/contacts");
    revalidatePath("/leads");
    return { ok: true, message: r.message };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, error: "The job could not be verified. Try again." };
  }
}
