"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { AGENCY_TYPES } from "@/modules/accounts";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { PEOPLE_DONE_WORDS } from "@/shared/ui/words";
import { ladderDraftSchema } from "../../rules";
import { refreshEmploymentLevels } from "./refresh";
import type { LadderActionResult } from "./types";

const PATH = "/settings/rank-lists";
const NOT_ALLOWED = "Only an approver or admin can approve a rank list.";

type DbError = { code?: string; message: string };

function plainError(error: DbError, fallback: string): string {
  if (error.code === "42501") return "You don't have permission to do this.";
  if (error.code === "P0002") return "This rank list no longer exists. Reload the page.";
  if (/at least one rank/i.test(error.message)) return "Add at least one rank.";
  if (/only a draft/i.test(error.message)) return "Only a draft can be approved. Reload the page.";
  if (error.code === "23505") return "There is already an approved rank list for this country and agency type.";
  return fallback;
}

function jobsWord(n: number): string {
  return n === 1 ? "1 job" : `${n} jobs`;
}

/** Levels re-checked after a change; never fails the action that triggered it. */
async function refreshCountry(countryCode: string): Promise<string> {
  try {
    const { updated } = await refreshEmploymentLevels({ countryCode });
    return updated === 0 ? "No job levels changed." : `${jobsWord(updated)} got a new level.`;
  } catch (err) {
    unstable_rethrow(err);
    console.error("refreshEmploymentLevels failed", err);
    return "Levels could not be re-checked just now. Use “Re-check all levels” to try again.";
  }
}

/** Save the editor's rank list as a draft (an approved one becomes a new draft). */
export async function saveLadder(input: unknown): Promise<LadderActionResult> {
  await requireUser();
  const parsed = ladderDraftSchema
    .refine((d) => d.agencyType === null || (AGENCY_TYPES as readonly string[]).includes(d.agencyType), {
      message: "Pick an agency type from the list.",
      path: ["agencyType"],
    })
    .safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".");
      if (!(key in fieldErrors)) fieldErrors[key] = issue.message;
    }
    return { ok: false, message: "Some fields need fixing before you can save.", fieldErrors };
  }
  const d = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("save_rank_ladder", {
    // The RPC takes null for "new list" and "all agency types"; generated arg types omit null.
    p_ladder_id: d.id as string,
    p_country_code: d.countryCode,
    p_agency_type: d.agencyType as string,
    p_name: d.name,
    p_steps: d.steps.map((s) => ({
      rank_title: s.rankTitle,
      rank_title_en: s.rankTitleEn,
      aliases: s.aliases,
      level: s.level,
    })),
    p_sources: d.sources,
    ...(d.notes ? { p_notes: d.notes } : {}),
  });
  if (error) return { ok: false, message: plainError(error, "The rank list could not be saved. Try again.") };
  const newId = z.uuid().parse(data);

  revalidatePath(PATH);
  const madeNewDraft = d.id !== null && newId !== d.id;
  return {
    ok: true,
    ladderId: newId,
    message: madeNewDraft
      ? "Saved as a new draft. The approved rank list stays in use until this draft is approved."
      : PEOPLE_DONE_WORDS.ladderSaved,
  };
}

const idSchema = z.uuid();

async function ladderCountry(id: string): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("rank_ladder").select("country_code").eq("id", id).maybeSingle();
  if (error) {
    console.error("ladderCountry failed", error);
    return null;
  }
  return data?.country_code ?? null;
}

/** Approver/admin: approve a draft (retires the old approved one), then re-check levels in that country. */
export async function approveLadder(ladderId: unknown): Promise<LadderActionResult> {
  await requireUser();
  const id = idSchema.safeParse(ladderId);
  if (!id.success) return { ok: false, message: "This rank list could not be found." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("approve_rank_ladder", { p_ladder_id: id.data });
  if (error) {
    return { ok: false, message: error.code === "42501" ? NOT_ALLOWED : plainError(error, "The rank list could not be approved. Try again.") };
  }
  revalidatePath(PATH);

  const country = await ladderCountry(id.data);
  const levels = country ? await refreshCountry(country) : "";
  return { ok: true, message: `Rank list approved. ${levels}`.trim() };
}

/** Approver/admin: stop using a rank list. Levels fall back to title patterns. */
export async function retireLadder(ladderId: unknown, reason: unknown): Promise<LadderActionResult> {
  await requireUser();
  const id = idSchema.safeParse(ladderId);
  if (!id.success) return { ok: false, message: "This rank list could not be found." };
  const why = z.string().trim().min(5).max(500).safeParse(reason);
  if (!why.success) return { ok: false, message: "Give a reason of at least 5 characters." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("retire_rank_ladder", { p_ladder_id: id.data, p_reason: why.data });
  if (error) {
    return {
      ok: false,
      message:
        error.code === "42501"
          ? "Only an approver or admin can retire a rank list."
          : plainError(error, "The rank list could not be retired. Try again."),
    };
  }
  revalidatePath(PATH);

  const country = await ladderCountry(id.data);
  const levels = country ? await refreshCountry(country) : "";
  return { ok: true, message: `Rank list retired. ${levels}`.trim() };
}

const countrySchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{2}$/);

/** Re-derive every automatic level for current jobs in a country. Hand-set levels stay. */
export async function recheckCountryLevels(countryCode: unknown): Promise<LadderActionResult> {
  await requireUser();
  const country = countrySchema.safeParse(countryCode);
  if (!country.success) return { ok: false, message: "Pick a country first." };
  try {
    const { updated } = await refreshEmploymentLevels({ countryCode: country.data });
    revalidatePath(PATH);
    return {
      ok: true,
      message:
        updated === 0
          ? "Levels re-checked. Nothing changed."
          : `Levels re-checked. ${jobsWord(updated)} got a new level. Levels set by hand were left alone.`,
    };
  } catch (err) {
    unstable_rethrow(err);
    console.error("recheckCountryLevels failed", err);
    return { ok: false, message: "Levels could not be re-checked just now. Try again." };
  }
}
