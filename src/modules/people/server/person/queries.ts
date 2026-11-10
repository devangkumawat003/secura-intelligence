import "server-only";
import { cache } from "react";
import { z } from "zod";
import { CLAIM_TYPES, CONFIDENCE_LABELS, DFR_STAGES, factSentence, type ClaimType } from "@/modules/claims";
import { getActiveBlock } from "@/modules/blocking/server";
import type { ActiveBlock } from "@/modules/blocking";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { countryName, formatDate, jobCheck, jobCheckWarning, jobPeriod, sortJobs } from "./format";
import {
  EMAIL_STATUSES,
  LEVELS,
  LEVEL_SOURCES,
  type EmailView,
  type JobView,
  type PersonFactView,
  type PersonLookup,
} from "./types";

// Read-only queries for the person page (P6a). Each checks the session first
// and Zod-parses what the database returns. Lists are capped (≤ 200 rows).

const personRowSchema = z.object({
  id: z.uuid(),
  full_name: z.string(),
  native_name: z.string().nullable(),
  country_code: z.string().nullable(),
  merged_into_id: z.uuid().nullable(),
});

/** The person's masthead data; follows a merge to the surviving person. */
export const getPersonCore = cache(async (id: string): Promise<PersonLookup> => {
  await requireUser();
  if (!z.uuid().safeParse(id).success) return { status: "not_found" };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("person")
    .select("id, full_name, native_name, country_code, merged_into_id")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Could not load this person. Try again.");
  if (!data) return { status: "not_found" };
  const person = personRowSchema.parse(data);

  if (person.merged_into_id) {
    // Follow the merge chain to the surviving record; stop on a loop.
    let winner = person.merged_into_id;
    const seen = new Set([person.id]);
    for (let hop = 0; hop < 10 && !seen.has(winner); hop++) {
      seen.add(winner);
      const next = await supabase.from("person").select("merged_into_id").eq("id", winner).maybeSingle();
      if (next.error) throw new Error("Could not follow the merged record. Try again.");
      const nextId = z.object({ merged_into_id: z.uuid().nullable() }).nullable().parse(next.data)?.merged_into_id;
      if (!nextId) break;
      winner = nextId;
    }
    return { status: "merged", winnerId: winner };
  }

  return {
    status: "found",
    person: {
      id: person.id,
      name: person.full_name,
      nativeName: person.native_name,
      countryCode: person.country_code,
      countryName: countryName(person.country_code),
    },
  };
});

const jobRowSchema = z.object({
  id: z.uuid(),
  account_id: z.uuid(),
  title: z.string().nullable(),
  title_native: z.string().nullable(),
  unit: z.string().nullable(),
  start_date: z.string().nullable(),
  end_date: z.string().nullable(),
  last_verified_at: z.string().nullable(),
  seniority_level: z.enum(LEVELS).nullable().catch(null),
  seniority_source: z.enum(LEVEL_SOURCES).nullable().catch(null),
});

/** Account names by id (live or merged; a merged name still reads right in history). */
async function accountNames(ids: string[]): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  if (ids.length === 0) return names;
  const supabase = await createClient();
  const { data, error } = await supabase.from("account").select("id, canonical_name").in("id", ids);
  if (error) throw new Error("Could not load organisation names. Try again.");
  for (const a of z.array(z.object({ id: z.uuid(), canonical_name: z.string() })).parse(data)) {
    names.set(a.id, a.canonical_name);
  }
  return names;
}

/** Every job of the person, current first, newest first. */
export const getPersonJobs = cache(async (personId: string): Promise<JobView[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("employment")
    .select("id, account_id, title, title_native, unit, start_date, end_date, last_verified_at, seniority_level, seniority_source")
    .eq("person_id", personId)
    .limit(200);
  if (error) throw new Error("Could not load jobs. Try again.");
  const rows = z.array(jobRowSchema).parse(data);
  const names = await accountNames([...new Set(rows.map((r) => r.account_id))]);
  const now = new Date();

  const jobs = rows.map((r): JobView => {
    const isCurrent = r.end_date === null;
    const check = isCurrent ? jobCheck(r.last_verified_at, now) : "fresh";
    return {
      id: r.id,
      accountId: r.account_id,
      accountName: names.get(r.account_id) ?? "Unknown organisation",
      title: r.title,
      titleNative: r.title_native,
      unit: r.unit,
      startDate: r.start_date,
      endDate: r.end_date,
      period: jobPeriod(r.start_date, r.end_date),
      endedOn: formatDate(r.end_date),
      isCurrent,
      level: r.seniority_level,
      levelSource: r.seniority_level ? r.seniority_source : null,
      lastChecked: formatDate(r.last_verified_at),
      check,
      checkWarning: isCurrent ? jobCheckWarning(check) : null,
    };
  });
  return sortJobs(jobs);
});

/** Work emails, newest first. */
export const getPersonEmails = cache(async (personId: string): Promise<EmailView[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("person_email")
    .select("id, email, status, verified_at")
    .eq("person_id", personId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error("Could not load work emails. Try again.");
  return z
    .array(z.object({ id: z.uuid(), email: z.string(), status: z.enum(EMAIL_STATUSES), verified_at: z.string().nullable() }))
    .parse(data)
    .map((e) => ({ id: e.id, email: e.email, status: e.status, checkedOn: formatDate(e.verified_at) }));
});

const factRowSchema = z.object({
  id: z.uuid(),
  claim_type: z.string(),
  value: z.unknown(),
  stage: z.enum(DFR_STAGES).nullable().catch(null),
  event_date: z.string().nullable(),
  date_precision: z.enum(["day", "month", "year"]).nullable().catch(null),
  confidence: z.enum(CONFIDENCE_LABELS),
  confidence_override: z.enum(CONFIDENCE_LABELS).nullable(),
  disputed: z.boolean(),
  subject_account_id: z.uuid().nullable(),
});

const isClaimType = (t: string): t is ClaimType => (CLAIM_TYPES as readonly string[]).includes(t);

/** Live (not archived) facts about this person, newest event first, as plain sentences. */
export const getPersonFacts = cache(async (personId: string, personName: string): Promise<PersonFactView[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("claim")
    .select("id, claim_type, value, stage, event_date, date_precision, confidence, confidence_override, disputed, subject_account_id")
    .eq("subject_person_id", personId)
    .neq("status", "archived")
    .order("event_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error("Could not load facts about this person. Try again.");
  const rows = z.array(factRowSchema).parse(data);
  const names = await accountNames([
    ...new Set(rows.map((r) => r.subject_account_id).filter((x): x is string => x !== null)),
  ]);

  return rows.map((c) => {
    const accountName = c.subject_account_id ? (names.get(c.subject_account_id) ?? null) : null;
    const value = z.record(z.string(), z.unknown()).catch({}).parse(c.value ?? {});
    const sentence = isClaimType(c.claim_type)
      ? factSentence({
          claimType: c.claim_type,
          accountName: c.claim_type === "person_role" ? accountName : null,
          personName,
          stage: c.stage,
          eventDate: c.event_date,
          datePrecision: c.date_precision,
          value,
        })
      : `A fact about ${personName}.`;
    return {
      id: c.id,
      sentence,
      confidence: c.confidence_override ?? c.confidence,
      computed: c.confidence,
      isManual: c.confidence_override !== null,
      disputed: c.disputed,
      when: formatDate(c.event_date, c.date_precision),
    };
  });
});

/** The person's active block (Block or Never), or null; for the masthead chip (owner decision 6). */
export const getPersonBlock = cache(async (personId: string, name: string): Promise<ActiveBlock> =>
  getActiveBlock({ kind: "person", personId, label: name }),
);
