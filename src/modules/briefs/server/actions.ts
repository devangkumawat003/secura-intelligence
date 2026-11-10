"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import type { Json } from "@/shared/db/types";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { BRIEF_QUESTIONS, PATH_TYPES } from "../rules/vocab";
import { prefillForLead } from "./queries";
import type { BriefActionResult } from "./types";

// Server Actions of the briefs module (P7). The brief is a person's work:
// pre-filled from accepted facts, edited by hand, frozen at Ready with the
// facts it cites. Status is set by people only (FR-BRIEF-6).

type DbError = { code?: string | null; message?: string | null; hint?: string | null };
function plain(e: DbError, fallback: string): string {
  if (e.code === "42501") return "You don't have permission to do this.";
  switch (e.hint) {
    case "blank_answer":
      return "Answer all five questions first.";
    case "missing_owner":
      return "Set the owner, the next action and the due date first.";
    case "suppressed":
      return "The agency or the champion's email is suppressed, so this brief cannot be Ready.";
    case "champion_not_verified":
      return "The champion's job was not checked in the last 12 months. Check it on the person page first.";
    case "not_draft":
      return "Only a draft can be edited. Set it back to draft first.";
    case "has_brief":
      return "This lead already has a brief.";
    case "disqualified":
      return "A disqualified lead gets no brief.";
    case "archived":
      return "An archived brief is final.";
  }
  if (e.code === "P0002") return "It was not found. Reload the page.";
  return fallback;
}

const failed = (err: unknown, what: string): BriefActionResult => {
  unstable_rethrow(err);
  console.error(`briefs: ${what} failed`, err);
  return { ok: false, message: `Could not ${what}. Try again.` };
};

function revalidate() {
  revalidatePath("/briefs");
  revalidatePath("/briefs/[id]", "page");
  revalidatePath("/leads");
  revalidatePath("/accounts/[id]", "page");
}

/** Leads › Write the Champion Brief: creates it pre-filled from accepted facts. */
export async function createBriefAction(input: { leadId: string }): Promise<BriefActionResult> {
  try {
    const user = await requireUser();
    const leadId = z.uuid().safeParse(input.leadId);
    if (!leadId.success) return { ok: false, message: "Unknown lead." };
    const supabase = await createClient();
    const { prefill, triggerClaimId } = await prefillForLead(supabase, leadId.data);
    const answers: Json = prefill.answers;
    const { data, error } = await supabase.rpc("create_brief", {
      p_lead_id: leadId.data,
      p_answers: answers,
      p_trigger_claim_id: triggerClaimId ?? undefined,
      p_path_type: prefill.pathType ?? undefined,
      p_owner_user_id: user.id,
    });
    if (error) return { ok: false, message: plain(error, "Could not create the brief. Try again.") };
    revalidate();
    return { ok: true, message: "Brief created, pre-filled from the accepted facts. Edit every answer.", briefId: data ?? undefined };
  } catch (err) {
    return failed(err, "create the brief");
  }
}

const answersSchema = z.object(Object.fromEntries(BRIEF_QUESTIONS.map((q) => [q.key, z.string().trim().max(4000).default("")])) as Record<(typeof BRIEF_QUESTIONS)[number]["key"], z.ZodDefault<z.ZodString>>);
const updateSchema = z.object({
  briefId: z.uuid(),
  answers: answersSchema,
  pathType: z.enum(PATH_TYPES).nullable().default(null),
  ownerUserId: z.uuid().nullable().default(null),
  nextAction: z.string().trim().max(500).default(""),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().default(null),
  triggerClaimId: z.uuid().nullable().default(null),
});

export async function updateBriefAction(input: z.input<typeof updateSchema>): Promise<BriefActionResult> {
  try {
    await requireUser();
    const parsed = updateSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Some fields are missing or invalid." };
    const d = parsed.data;
    const supabase = await createClient();
    const answers: Json = d.answers;
    const { error } = await supabase.rpc("update_brief", {
      p_brief_id: d.briefId,
      p_answers: answers,
      p_path_type: d.pathType ?? undefined,
      p_owner_user_id: d.ownerUserId ?? undefined,
      p_next_action: d.nextAction || undefined,
      p_due_date: d.dueDate ?? undefined,
      p_trigger_claim_id: d.triggerClaimId ?? undefined,
    });
    if (error) return { ok: false, message: plain(error, "Could not save the brief. Try again.") };
    revalidate();
    return { ok: true, message: "Saved." };
  } catch (err) {
    return failed(err, "save the brief");
  }
}

const idSchema = z.object({ briefId: z.uuid(), citedClaimIds: z.array(z.uuid()).max(100).optional(), reason: z.string().trim().max(500).optional() });

/** Ready (approver/admin): the database checks blanks, owner, suppression and still-in-role, and freezes the cited facts. */
export async function setBriefReadyAction(input: z.input<typeof idSchema>): Promise<BriefActionResult> {
  try {
    await requireUser();
    const parsed = idSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Unknown brief." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_brief_ready", { p_brief_id: parsed.data.briefId, p_cited_claim_ids: parsed.data.citedClaimIds ?? [] });
    if (error) return { ok: false, message: plain(error, "Could not mark the brief Ready. Try again.") };
    revalidate();
    return { ok: true, message: "Ready. The brief is frozen with the facts it cites; it goes stale if one of them changes." };
  } catch (err) {
    return failed(err, "mark the brief Ready");
  }
}

export async function setBriefDraftAction(input: z.input<typeof idSchema>): Promise<BriefActionResult> {
  try {
    await requireUser();
    const parsed = idSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Unknown brief." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_brief_status", { p_brief_id: parsed.data.briefId, p_status: "draft", p_reason: parsed.data.reason ?? undefined });
    if (error) return { ok: false, message: plain(error, "Could not set the brief back to draft. Try again.") };
    revalidate();
    return { ok: true, message: "Back to draft. Edit, then mark it Ready again." };
  } catch (err) {
    return failed(err, "set the brief back to draft");
  }
}

export async function archiveBriefAction(input: z.input<typeof idSchema>): Promise<BriefActionResult> {
  try {
    await requireUser();
    const parsed = idSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Unknown brief." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_brief_status", { p_brief_id: parsed.data.briefId, p_status: "archived", p_reason: parsed.data.reason ?? undefined });
    if (error) return { ok: false, message: plain(error, "Could not archive the brief. Try again.") };
    revalidate();
    return { ok: true, message: "Archived." };
  } catch (err) {
    return failed(err, "archive the brief");
  }
}
