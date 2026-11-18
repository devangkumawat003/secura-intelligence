"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { WITH_SALES_COLUMNS, withSalesAccountIds } from "@/shared/with-sales";
import { DISQUALIFY_REASONS } from "../rules/vocab";
import type { LeadActionResult } from "./types";

// Server Actions of the leads module (P7, rule 9.12). A lead exists only
// because a person qualified it; the database re-checks the parts of 9.12
// it can see (lead_gate) and one open lead per agency.

type DbError = { code?: string | null; message?: string | null; hint?: string | null };
function plain(e: DbError, fallback: string): string {
  if (e.code === "42501") return "You don't have permission to do this.";
  switch (e.hint) {
    case "tier":
      return "Only a Tier 1 or Tier 2 agency can become a lead. Check the score first.";
    case "dock_claim":
      return "The dock fact must be a Proven dock fact of this agency. A parent body's dock does not count.";
    case "not_dji":
      return "Only a DJI dock makes a lead. Other dock makers stay prospects.";
    case "dji_dock_not_live":
      return "This DJI dock is planned or not in use: the agency's Dock stage must be Pilot, Deployed or Expanded, and the proof must not say it is only planned.";
    case "dji_dock_too_old":
      return "This DJI dock's newest proof is more than 24 months old or has no date. Add a newer page first.";
    case "champion":
      return "Pick a contact at this agency with status Champion or Decision maker.";
    case "suppressed_email":
      return "This contact has opted out of email.";
    case "not_verified_recently":
      return "This champion's job was not verified in the last 12 months. Verify it on their page first.";
    case "employment_ended":
      return "This champion has no current job at this agency.";
    case "suppressed":
      return "This agency is suppressed: a customer, an open deal, in another CRM, or do not contact.";
    case "open_lead":
      return "This agency already has an open lead.";
    case "disqualified":
      return "A person disqualified this agency. Undo the disqualification or qualify it by hand.";
    case "reason":
      return "Pick a reason.";
    case "note":
      return "Say why (at least 3 characters) when the reason is Other.";
    case "merged":
      return "This account was merged into another. Open that account instead.";
    case "not_agency":
      return "Only an agency can be disqualified.";
    case "not_disqualified":
      return "This agency is not disqualified.";
    case "undone_batch":
      return "This MQL was undone after it was qualified automatically. That stays final; qualify it by hand instead.";
  }
  if (e.code === "P0002") return "It was not found. Reload the page.";
  return fallback;
}

const failed = (err: unknown, what: string): LeadActionResult => {
  unstable_rethrow(err);
  console.error(`leads: ${what} failed`, err);
  return { ok: false, message: `Could not ${what}. Try again.` };
};

function revalidate() {
  revalidatePath("/leads");
  revalidatePath("/briefs");
  revalidatePath("/accounts/[id]", "page");
}

const qualifySchema = z.object({ accountId: z.uuid(), championId: z.uuid(), dockClaimId: z.uuid(), note: z.string().trim().max(500).optional() });

/** Qualify: the owner's decision on an agency that meets rule 9.12. */
export async function qualifyLeadAction(input: z.input<typeof qualifySchema>): Promise<LeadActionResult> {
  try {
    await requireUser();
    const parsed = qualifySchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Pick the champion and the dock fact first." };
    const supabase = await createClient();
    // With sales (owner, 18 Nov 2026): an open FlytForce deal or a live FlytForce customer is never an MQL.
    const crm = await supabase.from("crm_link").select(WITH_SALES_COLUMNS).eq("account_id", parsed.data.accountId).eq("crm_system", "flytforce").is("gone_at", null);
    if (crm.error) return { ok: false, message: "Could not check FlytForce for this agency. Try again." };
    if (withSalesAccountIds(crm.data ?? []).size) return { ok: false, message: "This agency is with sales in FlytForce (open deal or customer), so it cannot be an MQL." };
    const { data, error } = await supabase.rpc("qualify_lead", {
      p_account_id: parsed.data.accountId,
      p_champion_id: parsed.data.championId,
      p_dock_claim_id: parsed.data.dockClaimId,
      p_note: parsed.data.note ?? undefined,
    });
    if (error) return { ok: false, message: plain(error, "Could not qualify this agency. Try again.") };
    revalidate();
    return { ok: true, message: "Qualified. Now write its Champion Brief.", leadId: data ?? undefined };
  } catch (err) {
    return failed(err, "qualify this agency");
  }
}

const disqualifySchema = z
  .object({ leadId: z.uuid(), reason: z.enum(DISQUALIFY_REASONS), note: z.string().trim().max(500).optional() })
  .refine((v) => v.reason !== "other" || (v.note && v.note.length >= 3), { message: "Say why (at least 3 characters) when the reason is Other." });

/** Disqualify with a reason; the agency can be qualified again later. */
export async function disqualifyLeadAction(input: z.input<typeof disqualifySchema>): Promise<LeadActionResult> {
  try {
    await requireUser();
    const parsed = disqualifySchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Pick a reason." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("disqualify_lead", { p_lead_id: parsed.data.leadId, p_reason: parsed.data.reason, p_note: parsed.data.note ?? undefined });
    if (error) return { ok: false, message: plain(error, "Could not disqualify this lead. Try again.") };
    revalidate();
    return { ok: true, message: "Disqualified." };
  } catch (err) {
    return failed(err, "disqualify this lead");
  }
}

const disqualifyAccountSchema = z
  .object({ accountId: z.uuid(), reason: z.enum(DISQUALIFY_REASONS), note: z.string().trim().max(500).optional() })
  .refine((v) => v.reason !== "other" || (v.note && v.note.length >= 3), { message: "Say why (at least 3 characters) when the reason is Other." });

/**
 * Disqualify an account, MQL or not (S-local-69): the RPC closes the open MQL, or records a disqualified row when the
 * account was never an MQL. Approver/admin only (the RPC refuses a member). Undo lifts it; Qualify still works.
 */
export async function disqualifyAccountAction(input: z.input<typeof disqualifyAccountSchema>): Promise<LeadActionResult> {
  try {
    await requireUser();
    const parsed = disqualifyAccountSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Pick a reason." };
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("disqualify_account", { p_account_id: parsed.data.accountId, p_reason: parsed.data.reason, p_note: parsed.data.note ?? undefined });
    if (error) return { ok: false, message: plain(error, "Could not disqualify this agency. Try again.") };
    revalidate();
    return { ok: true, message: "Disqualified.", leadId: data ?? undefined };
  } catch (err) {
    return failed(err, "disqualify this agency");
  }
}

const undoDisqualifySchema = z.object({ leadId: z.uuid(), note: z.string().trim().max(500).optional() });

/** Undo a person's disqualification (S-local-69): the account goes back to its standing under rule 9.12. */
export async function undoDisqualifyAction(input: z.input<typeof undoDisqualifySchema>): Promise<LeadActionResult> {
  try {
    await requireUser();
    const parsed = undoDisqualifySchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Reload the page and try again." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("undo_disqualify", { p_lead_id: parsed.data.leadId, p_note: parsed.data.note ?? undefined });
    if (error) return { ok: false, message: plain(error, "Could not undo the disqualification. Try again.") };
    revalidate();
    return { ok: true, message: "Disqualification undone." };
  } catch (err) {
    return failed(err, "undo the disqualification");
  }
}
