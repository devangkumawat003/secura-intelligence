"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { refreshScore } from "@/modules/accounts/server";
import { requireUser } from "@/shared/auth/session";
import { rescoreAgencies } from "@/shared/rescore";
import { createClient } from "@/shared/supabase/server";
import { BUYING_ROLES, CHAMPION_ROLES } from "../rules/vocab";
import { plainChampionError } from "./errors";
import type { ActionResult } from "./types";

// Server actions for champion records (P6a). Each checks the session,
// Zod-parses its input and calls an audited RPC with the user's client.
// DB errors come back as plain words.

const INVALID: ActionResult = { ok: false, message: "Some fields are missing or invalid." };
const reason = z.string().trim().min(5).max(500);

function done(message: string): ActionResult {
  revalidatePath("/champions");
  revalidatePath("/people/[id]", "page");
  revalidatePath("/accounts/[id]", "page");
  return { ok: true, message };
}

// --- Make a possible champion (Candidate only from a proven fact) -------------

const createSchema = z.object({
  personId: z.uuid(),
  claimId: z.uuid(),
  championRole: z.enum(CHAMPION_ROLES).nullable(),
  buyingRole: z.enum(BUYING_ROLES).nullable(),
});

export async function createChampionAction(input: z.input<typeof createSchema>): Promise<ActionResult> {
  await requireUser();
  const parsed = createSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const d = parsed.data;
  const supabase = await createClient();

  // The agency comes from the proof fact itself, never from the browser.
  const { data, error: readError } = await supabase
    .from("claim")
    .select("subject_account_id, subject_person_id")
    .eq("id", d.claimId)
    .maybeSingle();
  if (readError) return { ok: false, message: plainChampionError(readError) };
  const claim = z.object({ subject_account_id: z.uuid().nullable(), subject_person_id: z.uuid().nullable() }).nullable().parse(data);
  if (!claim) return { ok: false, message: "That fact no longer exists. Reload the page and try again." };
  if (claim.subject_person_id !== d.personId) return { ok: false, message: "That fact is about someone else." };
  if (!claim.subject_account_id) return { ok: false, message: "That fact does not name an agency. Add the agency to the fact first." };

  const { error } = await supabase.rpc("create_champion", {
    p_person_id: d.personId,
    p_agency_account_id: claim.subject_account_id,
    p_evidence_claim_id: d.claimId,
    p_champion_role: d.championRole ?? undefined,
    p_buying_role: d.buyingRole ?? undefined,
  });
  if (error) return { ok: false, message: plainChampionError(error) };
  await rescoreAgencies(refreshScore, { accountIds: [claim.subject_account_id] });
  return done("Saved as a possible champion.");
}

// --- Roles ---------------------------------------------------------------------

const rolesSchema = z.object({
  championId: z.uuid(),
  championRole: z.enum(CHAMPION_ROLES).nullable(),
  buyingRole: z.enum(BUYING_ROLES).nullable(),
});

export async function setChampionRolesAction(input: z.input<typeof rolesSchema>): Promise<ActionResult> {
  await requireUser();
  const parsed = rolesSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_champion_roles", {
    p_champion_id: parsed.data.championId,
    // null clears a role; the generated types mark the args as text, but the SQL function accepts null.
    p_champion_role: parsed.data.championRole as string,
    p_buying_role: parsed.data.buyingRole as string,
  });
  if (error) return { ok: false, message: plainChampionError(error) };
  await rescoreAgencies(refreshScore, { championIds: [parsed.data.championId] });
  return done("Roles saved.");
}

// --- Champion / Lost (approver or admin, enforced in the DB) ---------------------

const decideSchema = z.object({ championId: z.uuid(), reason });

export async function promoteChampionAction(input: z.input<typeof decideSchema>): Promise<ActionResult> {
  await requireUser();
  const parsed = decideSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Say why (at least 5 characters)." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("promote_champion", {
    p_champion_id: parsed.data.championId,
    p_reason: parsed.data.reason,
  });
  if (error) return { ok: false, message: plainChampionError(error, { approverOnly: true }) };
  await rescoreAgencies(refreshScore, { championIds: [parsed.data.championId] });
  return done("Confirmed as a champion.");
}

export async function markChampionLostAction(input: z.input<typeof decideSchema>): Promise<ActionResult> {
  await requireUser();
  const parsed = decideSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Say why (at least 5 characters)." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_champion_lost", {
    p_champion_id: parsed.data.championId,
    p_reason: parsed.data.reason,
  });
  if (error) return { ok: false, message: plainChampionError(error, { approverOnly: true }) };
  await rescoreAgencies(refreshScore, { championIds: [parsed.data.championId] });
  return done("Marked as no longer a champion.");
}
