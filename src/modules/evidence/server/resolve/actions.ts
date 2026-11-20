"use server";

import { refresh, revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { refreshEmploymentLevels } from "@/modules/people/server";
import { isTrackedAccountKind } from "@/shared/tracked-kinds";
import { ACCOUNT_KINDS, AGENCY_TYPES } from "@/modules/accounts";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { plainErrorText } from "@/shared/db-errors";
import { isStrongMatch, plainDbError } from "./errors";
import {
  EVENT_CADENCES,
  EVENT_TYPES,
  type AccountOption,
  type CreateEventInput,
  type CreateOrganisationInput,
  type CreatePersonInput,
  type EventSeriesOption,
  type PersonOption,
  type ResolveActionResult,
} from "./types";

// Server actions for /resolve (PRD 6.6 steps 3–5, 10.4). Each one checks the
// session, Zod-parses its input and calls the audited RPCs. Errors come back
// as plain words, never raw DB errors.

const INVALID: ResolveActionResult = { ok: false, code: "invalid", message: "Some fields are missing or invalid." };

const optText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));
const optCountry = z
  .string()
  .trim()
  .toUpperCase()
  .optional()
  .transform((v) => (v ? v : undefined))
  .pipe(z.string().regex(/^[A-Z]{2}$/).optional());

function done(message: string): ResolveActionResult {
  revalidatePath("/pages/[id]", "page");
  refresh(); // re-render the page the person is on (To do), so the card leaves
  return { ok: true, message };
}

// ---------------------------------------------------------------------------
// Link / dismiss
// ---------------------------------------------------------------------------

const linkSchema = z.object({ mentionId: z.uuid(), targetId: z.uuid(), addAlias: z.boolean().default(true) });

/** Confirm a match (link_mention). For organisations the text as written becomes an alias when asked. */
export async function linkMentionAction(input: z.input<typeof linkSchema>): Promise<ResolveActionResult> {
  await requireUser();
  const parsed = linkSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const supabase = await createClient();
  const { error } = await supabase.rpc("link_mention", {
    p_mention_id: parsed.data.mentionId,
    p_target_id: parsed.data.targetId,
    p_add_alias: parsed.data.addAlias,
  });
  if (error) return { ok: false, message: plainDbError(error) };
  return done("Matched.");
}

const dismissSchema = z.object({ mentionId: z.uuid(), reason: z.string().trim().min(3).max(500) });

/** Dismiss a mention with a reason (dismiss_mention; the reason is audited). */
export async function dismissMentionAction(input: z.input<typeof dismissSchema>): Promise<ResolveActionResult> {
  await requireUser();
  const parsed = dismissSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid", message: "Say in a few words why it is not relevant." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("dismiss_mention", {
    p_mention_id: parsed.data.mentionId,
    p_reason: parsed.data.reason,
  });
  if (error) return { ok: false, message: plainDbError(error) };
  return done("Marked as not relevant.");
}

// ---------------------------------------------------------------------------
// Create organisation (FR-ACCT-7/9)
// ---------------------------------------------------------------------------

const organisationSchema = z.object({
  mentionId: z.uuid(),
  kind: z.enum(ACCOUNT_KINDS),
  canonicalName: z.string().trim().min(1).max(300),
  nativeName: optText(300),
  country: optCountry,
  domain: optText(253),
  parentId: z.uuid().optional(),
  agencyType: z.enum(AGENCY_TYPES).optional(),
  reason: optText(500),
});

/**
 * create_account from the mention, then set_dfr_profile for agencies and
 * parent bodies. A strong existing match (> 0.6) without a reason comes back
 * as code "strong_match" so the UI can ask for one.
 */
export async function createOrganisationAction(input: CreateOrganisationInput): Promise<ResolveActionResult> {
  await requireUser();
  const parsed = organisationSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const d = parsed.data;
  const supabase = await createClient();
  const { data: accountId, error } = await supabase.rpc("create_account", {
    p_kind: d.kind,
    p_canonical_name: d.canonicalName,
    p_native_name: d.nativeName,
    p_country_code: d.country,
    p_domain: d.domain,
    p_parent_account_id: d.parentId,
    p_mention_id: d.mentionId,
    p_reason: d.reason,
  });
  if (error) {
    if (isStrongMatch(error)) return { ok: false, code: "strong_match", message: plainDbError(error) };
    return { ok: false, message: plainDbError(error) };
  }

  if (d.agencyType && isTrackedAccountKind(d.kind)) {
    const { error: profileError } = await supabase.rpc("set_dfr_profile", {
      p_account_id: accountId,
      p_agency_type: d.agencyType,
    });
    if (profileError) {
      refresh();
      return {
        ok: false,
        message: `Added “${d.canonicalName}”, but its agency type was not saved: ${plainDbError(profileError)} Set it on the account page.`,
      };
    }
  }
  return done(`Added “${d.canonicalName}” as a new organisation.`);
}

// ---------------------------------------------------------------------------
// Create person (FR-CHAMP-1) + employment
// ---------------------------------------------------------------------------

const personSchema = z.object({
  mentionId: z.uuid(),
  fullName: z.string().trim().min(1).max(300),
  nativeName: optText(300),
  country: optCountry,
  linkedinUrl: optText(500).pipe(z.url().optional()),
  reason: optText(500),
  employment: z
    .object({
      accountId: z.uuid(),
      title: optText(300),
      titleNative: optText(300),
      unit: optText(300),
      verifiedNow: z.boolean(),
    })
    .optional(),
});

/** create_person from the mention, then add_employment when an organisation is given. */
export async function createPersonAction(input: CreatePersonInput): Promise<ResolveActionResult> {
  await requireUser();
  const parsed = personSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const d = parsed.data;
  const supabase = await createClient();
  const { data: personId, error } = await supabase.rpc("create_person", {
    p_full_name: d.fullName,
    p_native_name: d.nativeName,
    p_country_code: d.country,
    p_linkedin_url: d.linkedinUrl,
    p_mention_id: d.mentionId,
    p_reason: d.reason,
  });
  if (error) return { ok: false, message: plainDbError(error) };

  if (d.employment) {
    const e = d.employment;
    const { data: jobId, error: jobError } = await supabase.rpc("add_employment", {
      p_person_id: personId,
      p_account_id: e.accountId,
      p_title: e.title,
      p_title_native: e.titleNative,
      p_unit: e.unit,
      p_last_verified_at: e.verifiedNow ? new Date().toISOString() : undefined,
    });
    if (jobError) {
      refresh();
      return {
        ok: false,
        message: `Added “${d.fullName}”, but where they work was not saved: ${plainDbError(jobError)}`,
      };
    }
    // Their seniority level from the country's rank list or the title (never overwrites one set by hand).
    try {
      await refreshEmploymentLevels({ employmentIds: [jobId] });
    } catch (err) {
      unstable_rethrow(err);
      console.error("createPersonAction: level not set", err);
    }
  }
  return done(`Added “${d.fullName}” as a new person.`);
}

// ---------------------------------------------------------------------------
// Create event series / edition (FR-EVT-1/2/4)
// ---------------------------------------------------------------------------

const isoDate = z.iso.date().optional().or(z.literal("").transform(() => undefined));

const eventSchema = z.object({
  mentionId: z.uuid(),
  series: z.discriminatedUnion("mode", [
    z.object({ mode: z.literal("existing"), seriesId: z.uuid() }),
    z.object({
      mode: z.literal("new"),
      name: z.string().trim().min(1).max(300),
      cadence: z.enum(EVENT_CADENCES),
      eventType: z.enum(EVENT_TYPES).optional(),
      usualMonth: z.number().int().min(1).max(12).optional(),
      usualCity: optText(200),
      usualCountry: optCountry,
    }),
  ]),
  editionLabel: z.string().trim().min(1).max(100),
  year: z.number().int().min(1990).max(2100).optional(),
  startDate: isoDate,
  endDate: isoDate,
  city: optText(200),
  country: optCountry,
});

/**
 * Pick or create the series, then create the edition from the mention. If the
 * series already has an edition for that label or year, link to it instead.
 */
export async function createEventAction(input: CreateEventInput): Promise<ResolveActionResult> {
  await requireUser();
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const d = parsed.data;
  if (d.startDate && d.endDate && d.endDate < d.startDate) {
    return { ok: false, code: "invalid", message: "The end date is before the start date." };
  }
  const supabase = await createClient();

  let seriesId: string;
  if (d.series.mode === "existing") {
    seriesId = d.series.seriesId;
    let q = supabase.from("event_edition").select("id, edition_label").eq("series_id", seriesId);
    q = d.year ? q.or(`year.eq.${d.year},edition_label.eq.${d.year}`) : q.eq("edition_label", d.editionLabel);
    const { data: existing, error: findError } = await q.limit(1);
    if (findError) return { ok: false, message: plainDbError(findError) };
    const hit = z.array(z.object({ id: z.uuid(), edition_label: z.string() })).parse(existing)[0];
    if (hit) {
      const { error } = await supabase.rpc("link_mention", { p_mention_id: d.mentionId, p_target_id: hit.id });
      if (error) return { ok: false, message: plainDbError(error) };
      return done(`The ${hit.edition_label} event already exists, so the name was matched to it.`);
    }
  } else {
    const s = d.series;
    const { data, error } = await supabase.rpc("create_event_series", {
      p_name: s.name,
      p_cadence: s.cadence,
      p_event_type: s.eventType,
      p_usual_month: s.usualMonth,
      p_usual_city: s.usualCity,
      p_usual_country_code: s.usualCountry,
    });
    if (error) return { ok: false, message: plainDbError(error) };
    seriesId = data;
  }

  const { error } = await supabase.rpc("create_edition", {
    p_series_id: seriesId,
    p_edition_label: d.editionLabel,
    p_year: d.year,
    p_start_date: d.startDate,
    p_end_date: d.endDate,
    p_city: d.city,
    p_country_code: d.country,
    p_mention_id: d.mentionId,
  });
  if (error) {
    const msg = plainDbError(error);
    return {
      ok: false,
      message: d.series.mode === "new" ? `The event was added, but not this year's date: ${msg}` : msg,
    };
  }
  return done(`Added the ${d.editionLabel} event.`);
}

// ---------------------------------------------------------------------------
// Pick another: search records
// ---------------------------------------------------------------------------

/** Characters that break PostgREST `or=(…)` / `ilike` syntax. */
const sanitize = (q: string) => q.replace(/[%_,()*\\:"'.]/g, " ").replace(/\s+/g, " ").trim();
const searchSchema = z.object({ q: z.string().max(100) });

/** Accounts by canonical name, native name or any alias. */
export async function searchAccountsAction(input: { q: string }): Promise<AccountOption[]> {
  await requireUser();
  const q = sanitize(searchSchema.parse(input).q);
  if (q.length < 2) return [];
  const supabase = await createClient();
  const { data: aliasRows, error: aliasError } = await supabase
    .from("account_alias")
    .select("account_id")
    .ilike("alias", `%${q}%`)
    .limit(100);
  if (aliasError) throw new Error(plainDbError(aliasError));
  const ids = [...new Set(z.array(z.object({ account_id: z.uuid() })).parse(aliasRows).map((r) => r.account_id))];
  const ors = [`canonical_name.ilike.%${q}%`, `native_name.ilike.%${q}%`];
  if (ids.length > 0) ors.push(`id.in.(${ids.join(",")})`);
  const { data, error } = await supabase
    .from("account")
    .select("id, canonical_name, native_name, country_code, kind")
    .is("merged_into_id", null)
    .or(ors.join(","))
    .order("canonical_name")
    .limit(20);
  if (error) throw new Error(plainDbError(error));
  return z
    .array(
      z.object({
        id: z.uuid(),
        canonical_name: z.string(),
        native_name: z.string().nullable(),
        country_code: z.string().nullable(),
        kind: z.string(),
      }),
    )
    .parse(data)
    .map((a) => ({
      id: a.id,
      name: a.canonical_name,
      detail: [a.native_name, a.country_code, a.kind.replace("_", " ")].filter(Boolean).join(" · ") || null,
    }));
}

/** People by full or native name, with their current job. */
export async function searchPeopleAction(input: { q: string }): Promise<PersonOption[]> {
  await requireUser();
  const q = sanitize(searchSchema.parse(input).q);
  if (q.length < 2) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("person")
    .select("id, full_name, country_code")
    .is("merged_into_id", null)
    .or(`full_name.ilike.%${q}%,native_name.ilike.%${q}%`)
    .order("full_name")
    .limit(20);
  if (error) throw new Error(plainDbError(error));
  const people = z
    .array(z.object({ id: z.uuid(), full_name: z.string(), country_code: z.string().nullable() }))
    .parse(data);
  if (people.length === 0) return [];

  const { data: jobs, error: jobError } = await supabase
    .from("employment")
    .select("person_id, title, account_id")
    .in(
      "person_id",
      people.map((p) => p.id),
    )
    .is("end_date", null);
  if (jobError) throw new Error(plainDbError(jobError));
  const jobRows = z.array(z.object({ person_id: z.uuid(), title: z.string().nullable(), account_id: z.uuid() })).parse(jobs);
  const accountIds = [...new Set(jobRows.map((j) => j.account_id))];
  const names = new Map<string, string>();
  if (accountIds.length > 0) {
    const { data: accounts, error: accError } = await supabase
      .from("account")
      .select("id, canonical_name")
      .in("id", accountIds);
    if (accError) throw new Error(plainDbError(accError));
    for (const a of z.array(z.object({ id: z.uuid(), canonical_name: z.string() })).parse(accounts)) {
      names.set(a.id, a.canonical_name);
    }
  }
  return people.map((p) => {
    const job = jobRows.find((j) => j.person_id === p.id);
    const jobText = job ? [job.title, names.get(job.account_id)].filter(Boolean).join(" at ") : "";
    return { id: p.id, name: p.full_name, detail: [jobText, p.country_code].filter(Boolean).join(" · ") || null };
  });
}

/** Event series by name, with their editions (newest first). */
export async function searchEventsAction(input: { q: string }): Promise<EventSeriesOption[]> {
  await requireUser();
  const q = sanitize(searchSchema.parse(input).q);
  if (q.length < 2) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_series")
    .select("id, name, usual_city, usual_country_code")
    .ilike("name", `%${q}%`)
    .order("name")
    .limit(10);
  if (error) throw new Error(plainDbError(error));
  const series = z
    .array(
      z.object({
        id: z.uuid(),
        name: z.string(),
        usual_city: z.string().nullable(),
        usual_country_code: z.string().nullable(),
      }),
    )
    .parse(data);
  if (series.length === 0) return [];
  const { data: eds, error: edError } = await supabase
    .from("event_edition")
    .select("id, series_id, edition_label, year")
    .in(
      "series_id",
      series.map((s) => s.id),
    )
    .order("year", { ascending: false, nullsFirst: false })
    .limit(200);
  if (edError) throw new Error(plainDbError(edError));
  const editions = z
    .array(z.object({ id: z.uuid(), series_id: z.uuid(), edition_label: z.string(), year: z.number().nullable() }))
    .parse(eds);
  return series.map((s) => ({
    id: s.id,
    name: s.name,
    detail: [s.usual_city, s.usual_country_code].filter(Boolean).join(", ") || null,
    editions: editions
      .filter((e) => e.series_id === s.id)
      .map((e) => ({ id: e.id, label: e.edition_label, year: e.year })),
  }));
}

// ---------------------------------------------------------------------------
// Inbox › Match review (P10c, S-local-16): bulk creation from the pending names on screen
// (explicit, FR-AIC-4); strong matches are held back ("needs a look"); a name's parked
// suggestions follow the account. "Not relevant" dismisses every mention of the name.
// ---------------------------------------------------------------------------
const bulkSchema = z.object({
  rows: z.array(z.object({ mentionIds: z.array(z.uuid()).min(1), agencyType: z.enum(AGENCY_TYPES).nullable() })).min(1).max(200),
  reason: z.string().trim().max(300).optional(),
});
export type BulkCreateResult = { ok: true; created: number; needsReview: string[]; failed: string[]; message: string } | { ok: false; message: string };

export async function createAccountsFromPendingNamesAction(input: z.input<typeof bulkSchema>): Promise<BulkCreateResult> {
  try {
    await requireUser();
    const parsed = bulkSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Nothing to add." };
    const supabase = await createClient();
    // One create per name: the first mention; the others follow through adopt_pending_mentions in the database.
    const rows = parsed.data.rows.map((r) => ({ mention_id: r.mentionIds[0], agency_type: r.agencyType }));
    const { data, error } = await supabase.rpc("create_accounts_from_mentions", { p_rows: rows, p_reason: parsed.data.reason || undefined });
    if (error) return { ok: false, message: plainDbError(error, "Could not add the accounts.") };
    const out = (data ?? []) as { mention_id: string; outcome: string; account_id: string | null; detail: string | null }[];
    const created = out.filter((o) => o.outcome === "created").length;
    const needsReview = out.filter((o) => o.outcome === "needs_review").map((o) => o.detail ?? "a strong match");
    const failed = out.filter((o) => o.outcome === "failed").map((o) => plainErrorText(o.detail, "Could not be added."));
    // Every row failed: say so, never "0 accounts added" as a success.
    if (created === 0 && needsReview.length === 0 && failed.length > 0)
      return { ok: false, message: `No account was added. ${failed.length} not done: ${failed[0]}` };
    refresh();
    revalidatePath("/inbox");
    revalidatePath("/todo");
    revalidatePath("/accounts");
    return {
      ok: true,
      created,
      needsReview,
      failed,
      message: `${created} account${created === 1 ? "" : "s"} added${needsReview.length ? `; ${needsReview.length} held back for a look (a close match exists)` : ""}${failed.length ? `; ${failed.length} failed` : ""}.`,
    };
  } catch (err) {
    unstable_rethrow(err);
    console.error("createAccountsFromPendingNamesAction failed", err);
    return { ok: false, message: "Could not add the accounts. Try again." };
  }
}

const linkNameSchema = z.object({ mentionIds: z.array(z.uuid()).min(1).max(200), accountId: z.uuid() });
export type LinkNameResult = { ok: true; linked: number; message: string } | { ok: false; message: string };

/**
 * Link every mention of one pending name to an account a person chose (link_mention per mention, audited).
 * Each link moves that mention's parked suggestions to the account; the first keeps the spelling as an alias
 * so the next page with this name links by itself. A person's decision (precedence rule 3), never automatic.
 */
export async function linkPendingNameAction(input: z.input<typeof linkNameSchema>): Promise<LinkNameResult> {
  try {
    await requireUser();
    const parsed = linkNameSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Nothing to link." };
    const supabase = await createClient();
    let linked = 0;
    let lastError: string | null = null;
    for (const [i, id] of parsed.data.mentionIds.entries()) {
      const { error } = await supabase.rpc("link_mention", { p_mention_id: id, p_target_id: parsed.data.accountId, p_add_alias: i === 0 });
      if (error) lastError = plainDbError(error);
      else linked++;
    }
    if (linked === 0) return { ok: false, message: lastError ?? "Could not link the name." };
    refresh();
    revalidatePath("/inbox");
    revalidatePath("/accounts/[id]", "page");
    return { ok: true, linked, message: `Linked. Its AI suggestions are now on this account, waiting for review.${lastError ? ` (${parsed.data.mentionIds.length - linked} could not be linked: ${lastError})` : ""}` };
  } catch (err) {
    unstable_rethrow(err);
    console.error("linkPendingNameAction failed", err);
    return { ok: false, message: "Could not link the name. Try again." };
  }
}

const dismissNameSchema = z.object({ mentionIds: z.array(z.uuid()).min(1).max(200), reason: z.string().trim().min(3).max(300) });
export async function dismissPendingNameAction(input: z.input<typeof dismissNameSchema>): Promise<BulkCreateResult> {
  try {
    await requireUser();
    const parsed = dismissNameSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Say why (at least 3 characters)." };
    const supabase = await createClient();
    let n = 0;
    const failed: string[] = [];
    for (const id of parsed.data.mentionIds) {
      const { error } = await supabase.rpc("dismiss_mention", { p_mention_id: id, p_reason: parsed.data.reason });
      if (error) failed.push(plainDbError(error));
      else n++;
    }
    const total = parsed.data.mentionIds.length;
    // Nothing dismissed is a failure, never "Dismissed (0 mentions)": the name is still there.
    if (n === 0) return { ok: false, message: `The name was not dismissed. ${failed[0] ?? "Try again."}` };
    refresh();
    revalidatePath("/inbox");
    if (failed.length)
      return { ok: true, created: 0, needsReview: [], failed, message: `${n} of ${total} mentions dismissed. ${failed.length} not done: ${failed[0]}` };
    return { ok: true, created: 0, needsReview: [], failed: [], message: `Dismissed (${n} mention${n === 1 ? "" : "s"}); its suggestions were rejected and the name will not come back.` };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, message: "Could not dismiss the name. Try again." };
  }
}
