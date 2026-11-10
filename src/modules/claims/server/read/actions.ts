"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { refreshScuba } from "@/modules/accounts/server";
import { requireUser } from "@/shared/auth/session";
import { rescoreAgencies } from "@/shared/rescore";
import { createClient } from "@/shared/supabase/server";
import { CONFIDENCE_LABELS } from "../../rules/vocab";
import { plainDbError } from "./errors";
import type { ActionResult } from "./types";

// Server actions for the claim page and the signal queue (P5). Each checks
// the session, Zod-parses its input and calls an audited RPC. DB errors come
// back as plain words.

const INVALID: ActionResult = { ok: false, message: "Some fields are missing or invalid." };
const reason = z.string().trim().min(5).max(500);

function done(message: string, redirectTo?: string): ActionResult {
  revalidatePath("/signals");
  revalidatePath("/todo");
  revalidatePath("/claims/[id]", "page");
  revalidatePath("/accounts/[id]", "page");
  return redirectTo ? { ok: true, message, redirectTo } : { ok: true, message };
}

// --- Evidence ------------------------------------------------------------------

const removeSchema = z.object({ evidenceId: z.uuid(), reason });

/** remove_evidence: a wrong quote goes, with a reason; confidence recomputes. */
export async function removeEvidenceAction(input: z.input<typeof removeSchema>): Promise<ActionResult> {
  await requireUser();
  const parsed = removeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Give a reason (at least 5 characters)." };
  const supabase = await createClient();
  // Which agency's score to re-check, read before the proof goes.
  const { data: ev } = await supabase.from("claim_evidence").select("claim(subject_account_id)").eq("id", parsed.data.evidenceId).maybeSingle();
  const agencyOfEvidence = ev?.claim?.subject_account_id ?? null;
  const { error } = await supabase.rpc("remove_evidence", {
    p_evidence_id: parsed.data.evidenceId,
    p_reason: parsed.data.reason,
  });
  if (error) return { ok: false, message: plainDbError(error) };
  await rescoreAgencies(refreshScuba, { accountIds: [agencyOfEvidence] });
  return done("Proof removed. The status was worked out again without it.");
}

// --- Confidence override (FR-SIG-3; approver/admin, enforced in the DB) ----------

const overrideSchema = z.object({
  claimId: z.uuid(),
  override: z.enum(CONFIDENCE_LABELS).nullable(),
  reason,
});

export async function setConfidenceOverrideAction(input: z.input<typeof overrideSchema>): Promise<ActionResult> {
  await requireUser();
  const parsed = overrideSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Pick a status and give a reason (at least 5 characters)." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_confidence_override", {
    p_claim_id: parsed.data.claimId,
    // null clears the override (set_confidence_override); the generated type
    // marks the arg as text, but the SQL function accepts null.
    p_override: parsed.data.override as string,
    p_reason: parsed.data.reason,
  });
  if (error) {
    if (error.code === "42501") return { ok: false, message: "Only an approver or admin can set the status by hand." };
    return { ok: false, message: plainDbError(error) };
  }
  await rescoreAgencies(refreshScuba, { claimIds: [parsed.data.claimId] });
  return done(parsed.data.override ? "Saved. The status now shows as set by hand." : "Cleared. The status comes from the sources again.");
}

// --- Triage (FR-SIG-7) ----------------------------------------------------------

const triageSchema = z.object({
  claimId: z.uuid(),
  ownerId: z.uuid().nullable(),
  nextAction: z.string().trim().max(500).nullable(),
  dueDate: z.iso.date().nullable(),
  status: z.enum(["new", "reviewed", "archived"]),
});

export async function updateTriageAction(input: z.input<typeof triageSchema>): Promise<ActionResult> {
  await requireUser();
  const parsed = triageSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_claim_triage", {
    p_claim_id: d.claimId,
    p_owner_user_id: d.ownerId ?? undefined,
    p_next_action: d.nextAction || undefined,
    p_due_date: d.dueDate ?? undefined,
    p_status: d.status,
  });
  if (error) return { ok: false, message: plainDbError(error) };
  if (d.status === "archived") await rescoreAgencies(refreshScuba, { claimIds: [d.claimId] });
  return done(d.status === "archived" ? "Set aside as not relevant." : d.status === "reviewed" ? "Checked. Follow-up saved." : "Follow-up saved.");
}

const assignSchema = z.object({ claimId: z.uuid() });

/** Signal queue quick action: owner = me; next action, due date and status stay as they are. */
export async function assignToMeAction(input: z.input<typeof assignSchema>): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = assignSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const supabase = await createClient();
  const { data, error: readError } = await supabase
    .from("claim")
    .select("next_action, due_date")
    .eq("id", parsed.data.claimId)
    .maybeSingle();
  if (readError) return { ok: false, message: plainDbError(readError) };
  if (!data) return { ok: false, message: "Fact not found." };
  const current = z.object({ next_action: z.string().nullable(), due_date: z.string().nullable() }).parse(data);
  const { error } = await supabase.rpc("update_claim_triage", {
    p_claim_id: parsed.data.claimId,
    p_owner_user_id: user.id,
    p_next_action: current.next_action ?? undefined,
    p_due_date: current.due_date ?? undefined,
  });
  if (error) return { ok: false, message: plainDbError(error) };
  return done("Assigned to you.");
}

// --- One-click follow-up (To do inbox, P5b) ------------------------------------

const checkedSchema = z.object({ claimId: z.uuid() });

/** "Looks right ✓": owner = me, status Reviewed; next action and due date stay as they are. */
export async function markFactCheckedAction(input: z.input<typeof checkedSchema>): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = checkedSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const supabase = await createClient();
  const { data, error: readError } = await supabase
    .from("claim")
    .select("owner_user_id, next_action, due_date")
    .eq("id", parsed.data.claimId)
    .maybeSingle();
  if (readError) return { ok: false, message: plainDbError(readError) };
  if (!data) return { ok: false, message: "Fact not found." };
  const current = z
    .object({ owner_user_id: z.string().nullable(), next_action: z.string().nullable(), due_date: z.string().nullable() })
    .parse(data);
  const { error } = await supabase.rpc("update_claim_triage", {
    p_claim_id: parsed.data.claimId,
    p_owner_user_id: current.owner_user_id ?? user.id,
    p_next_action: current.next_action ?? undefined,
    p_due_date: current.due_date ?? undefined,
    p_status: "reviewed",
  });
  if (error) return { ok: false, message: plainDbError(error) };
  return done("Marked as checked.");
}

const notRelevantSchema = z.object({ claimId: z.uuid(), reason });

/** "Not relevant": archive the fact with a reason (kept in the audit log). */
export async function archiveFactAction(input: z.input<typeof notRelevantSchema>): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = notRelevantSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Say in a few words why it isn't relevant." };
  const supabase = await createClient();
  const { data, error: readError } = await supabase
    .from("claim")
    .select("owner_user_id, next_action, due_date")
    .eq("id", parsed.data.claimId)
    .maybeSingle();
  if (readError) return { ok: false, message: plainDbError(readError) };
  if (!data) return { ok: false, message: "Fact not found." };
  const current = z
    .object({ owner_user_id: z.string().nullable(), next_action: z.string().nullable(), due_date: z.string().nullable() })
    .parse(data);
  const { error } = await supabase.rpc("update_claim_triage", {
    p_claim_id: parsed.data.claimId,
    p_owner_user_id: current.owner_user_id ?? user.id,
    p_next_action: current.next_action ?? undefined,
    p_due_date: current.due_date ?? undefined,
    p_status: "archived",
    p_reason: parsed.data.reason,
  });
  if (error) return { ok: false, message: plainDbError(error) };
  await rescoreAgencies(refreshScuba, { claimIds: [parsed.data.claimId] });
  return done("Set aside as not relevant.");
}

// --- Merge (rule 9.4: suggested by the key, decided by a person) -----------------

const mergeSchema = z.object({ loserId: z.uuid(), winnerId: z.uuid(), reason });

export async function mergeClaimAction(input: z.input<typeof mergeSchema>): Promise<ActionResult> {
  await requireUser();
  const parsed = mergeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Give a reason (at least 5 characters)." };
  if (parsed.data.loserId === parsed.data.winnerId) return { ok: false, message: "A fact cannot be combined with itself." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("merge_claim", {
    p_loser: parsed.data.loserId,
    p_winner: parsed.data.winnerId,
    p_reason: parsed.data.reason,
  });
  if (error) return { ok: false, message: plainDbError(error) };
  await rescoreAgencies(refreshScuba, { claimIds: [parsed.data.winnerId] });
  return done("Combined. The proof moved to the fact you kept; the other one was set aside.", `/claims/${parsed.data.winnerId}`);
}
