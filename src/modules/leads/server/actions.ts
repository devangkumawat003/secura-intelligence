"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { DISQUALIFY_REASONS } from "../rules/vocab";
import type { LeadActionResult } from "./types";

// Server Actions of the leads module (P7, rule 9.12). A lead exists only
// because a person qualified it; the database re-checks the parts of 9.12
// it can see (lead_gate) and one open lead per agency.

type DbError = { code?: string | null; message?: string | null; hint?: string | null };
function plain(e: DbError, fallback: string): string {
  if (e.code === "42501") return "You don't have permission to do this.";
  switch (e.hint) {
    case "scuba_tier":
      return "Only a Tier 1 or Tier 2 agency can become a lead. Check the score first.";
    case "dock_claim":
      return "The dock fact must be a Proven dock fact of this agency. A parent body's dock does not count.";
    case "not_dji":
      return "Only a DJI dock makes a lead. Other dock makers stay prospects.";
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
