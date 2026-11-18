"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { PEOPLE_DONE_WORDS } from "@/shared/ui/words";
import { refreshEmploymentLevels } from "../ladders";
import { plainPersonError } from "./errors";
import { EMAIL_STATUSES, LEVELS, type OrganisationOption, type PersonActionResult } from "./types";

// Server actions for the person page (P6a). Each checks the session,
// Zod-parses its input and calls an audited RPC with the user's client.
// Database errors come back as plain sentences.

const INVALID: PersonActionResult = { ok: false, message: "Some fields are missing or invalid." };
const isoDay = z.iso.date();
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : undefined));

function done(message: string): PersonActionResult {
  revalidatePath("/people/[id]", "page");
  revalidatePath("/accounts/[id]", "page");
  return { ok: true, message };
}

// --- Jobs ---------------------------------------------------------------------

const jobSchema = z
  .object({
    employmentId: z.uuid(),
    claimId: z.uuid().optional(),
    note: z.string().trim().max(500).optional(),
  })
  .refine((v) => (v.claimId ? !v.note : (v.note?.length ?? 0) >= 3), { message: "Pick a fact, or say where you checked the job." });

/**
 * Verify job (S-local-61): from a fact (dated by its page) or checked today with a note on
 * where. The RPC refuses an undated fact, a fact about someone else, and a check with neither.
 */
export async function verifyJobAction(input: z.input<typeof jobSchema>): Promise<PersonActionResult> {
  await requireUser();
  const parsed = jobSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? INVALID.message };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_employment", {
    p_employment_id: parsed.data.employmentId,
    p_claim_id: parsed.data.claimId,
    p_reason: parsed.data.note,
  });
  if (error) return { ok: false, message: plainPersonError(error) };
  revalidatePath("/contacts/[id]", "layout");
  return done(PEOPLE_DONE_WORDS.jobVerified(data ? data.slice(0, 10) : null));
}

const levelSchema = z.object({ employmentId: z.uuid(), level: z.enum(LEVELS) });

/** "Set level": a level set by hand, never overwritten by automation. */
export async function setJobLevelAction(input: z.input<typeof levelSchema>): Promise<PersonActionResult> {
  await requireUser();
  const parsed = levelSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Pick a level." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_employment_level", {
    p_employment_id: parsed.data.employmentId,
    p_level: parsed.data.level,
    p_source: "manual",
  });
  if (error) return { ok: false, message: plainPersonError(error) };
  return done(PEOPLE_DONE_WORDS.levelSet);
}

const endSchema = z.object({ employmentId: z.uuid(), endDate: isoDay, reason: optionalText(500) });

/** "Job ended": closes the job; their champion record at that agency closes too. */
export async function endJobAction(input: z.input<typeof endSchema>): Promise<PersonActionResult> {
  await requireUser();
  const parsed = endSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Pick the date the job ended." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("end_employment", {
    p_employment_id: parsed.data.employmentId,
    p_end_date: parsed.data.endDate,
    p_reason: parsed.data.reason,
  });
  if (error) return { ok: false, message: plainPersonError(error) };
  return done(PEOPLE_DONE_WORDS.jobEnded);
}

const moveSchema = z.object({
  employmentId: z.uuid(),
  endDate: isoDay,
  newAccountId: z.uuid(),
  title: z.string().trim().min(1).max(300),
  titleNative: optionalText(300),
  unit: optionalText(300),
  startDate: isoDay.nullish().transform((v) => v ?? undefined),
});

/**
 * "Moved to another organisation": ends the old job (old champion record
 * closes) and opens the new one in one transaction, then works out the new
 * job's level. The organisation must already exist (made by matching a name).
 */
export async function movePersonAction(input: z.input<typeof moveSchema>): Promise<PersonActionResult> {
  await requireUser();
  const parsed = moveSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Pick the new organisation, the new job title and the date they moved." };
  const d = parsed.data;
  const supabase = await createClient();

  const { data: org, error: orgError } = await supabase
    .from("account")
    .select("canonical_name, merged_into_id")
    .eq("id", d.newAccountId)
    .maybeSingle();
  if (orgError) return { ok: false, message: plainPersonError(orgError) };
  const target = z.object({ canonical_name: z.string(), merged_into_id: z.uuid().nullable() }).nullable().parse(org);
  if (!target || target.merged_into_id) return { ok: false, message: "That organisation no longer exists. Search again." };

  const { data: newId, error } = await supabase.rpc("move_person", {
    p_from_employment_id: d.employmentId,
    p_end_date: d.endDate,
    p_new_account_id: d.newAccountId,
    p_title: d.title,
    p_title_native: d.titleNative,
    p_unit: d.unit,
    p_start_date: d.startDate,
  });
  if (error) return { ok: false, message: plainPersonError(error) };

  // The new job's level comes from the rank list or title. A failure here
  // never undoes the move; the level can be set by hand.
  const parsedId = z.uuid().safeParse(newId);
  if (parsedId.success) {
    try {
      await refreshEmploymentLevels({ employmentIds: [parsedId.data] });
    } catch (err) {
      unstable_rethrow(err);
      console.error("people: could not work out the level of the new job", err);
    }
  }
  return done(PEOPLE_DONE_WORDS.moved(target.canonical_name));
}

/** Characters that break PostgREST `or=(…)` / `ilike` syntax. */
const sanitize = (q: string) => q.replace(/[%_,()*\\:"'.]/g, " ").replace(/\s+/g, " ").trim();
const searchSchema = z.object({ q: z.string().max(100) });

/** Existing organisations by name, native name or any other name (≤ 20). */
export async function searchOrganisationsAction(input: z.input<typeof searchSchema>): Promise<OrganisationOption[]> {
  await requireUser();
  const parsed = searchSchema.safeParse(input);
  if (!parsed.success) return [];
  const q = sanitize(parsed.data.q);
  if (q.length < 2) return [];
  const supabase = await createClient();
  const { data: aliasRows, error: aliasError } = await supabase
    .from("account_alias")
    .select("account_id")
    .ilike("alias", `%${q}%`)
    .limit(100);
  if (aliasError) throw new Error("The search did not work. Try again.");
  const ids = [...new Set(z.array(z.object({ account_id: z.uuid() })).parse(aliasRows).map((r) => r.account_id))];
  const ors = [`canonical_name.ilike.%${q}%`, `native_name.ilike.%${q}%`];
  if (ids.length > 0) ors.push(`id.in.(${ids.join(",")})`);
  const { data, error } = await supabase
    .from("account")
    .select("id, canonical_name, native_name, country_code")
    .is("merged_into_id", null)
    .or(ors.join(","))
    .order("canonical_name")
    .limit(20);
  if (error) throw new Error("The search did not work. Try again.");
  return z
    .array(z.object({ id: z.uuid(), canonical_name: z.string(), native_name: z.string().nullable(), country_code: z.string().nullable() }))
    .parse(data)
    .map((a) => ({
      id: a.id,
      name: a.canonical_name,
      detail: [a.native_name !== a.canonical_name ? a.native_name : null, a.country_code].filter(Boolean).join(" · ") || null,
    }));
}

// --- Work emails (work emails only) ------------------------------------------------

const addEmailSchema = z.object({
  personId: z.uuid(),
  email: z.email().trim().toLowerCase().max(320),
  status: z.enum(EMAIL_STATUSES).default("risky"),
});

export async function addEmailAction(input: z.input<typeof addEmailSchema>): Promise<PersonActionResult> {
  await requireUser();
  const parsed = addEmailSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Enter a valid work email, like name@agency.gov." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("add_person_email", {
    p_person_id: parsed.data.personId,
    p_email: parsed.data.email,
    p_status: parsed.data.status,
  });
  if (error) return { ok: false, message: plainPersonError(error) };
  return done(PEOPLE_DONE_WORDS.emailAdded);
}

const emailStatusSchema = z.object({ emailId: z.uuid(), status: z.enum(EMAIL_STATUSES) });

export async function setEmailStatusAction(input: z.input<typeof emailStatusSchema>): Promise<PersonActionResult> {
  await requireUser();
  const parsed = emailStatusSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_email_status", {
    p_email_id: parsed.data.emailId,
    p_status: parsed.data.status,
  });
  if (error) return { ok: false, message: plainPersonError(error) };
  return done("Email status saved.");
}
