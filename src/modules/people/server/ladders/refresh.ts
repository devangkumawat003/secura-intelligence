import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { deriveLevel, LEVEL_SOURCES, pickLadder, SENIORITY_LEVELS, type LadderStepInput } from "../../rules";

/** PostgREST page size (lists are paged at ≤ 1,000 rows). */
const PAGE = 1000;
/** Ids per `.in()` filter, to keep request URLs short. */
const ID_CHUNK = 200;

const jobRowSchema = z.object({
  id: z.uuid(),
  title: z.string().nullable(),
  title_native: z.string().nullable(),
  seniority_level: z.enum(SENIORITY_LEVELS).nullable(),
  seniority_source: z.enum(LEVEL_SOURCES).nullable(),
  ladder_step_id: z.uuid().nullable(),
  account: z.object({
    country_code: z.string().nullable(),
    account_dfr_profile: z
      .union([z.object({ agency_type: z.string().nullable() }), z.array(z.object({ agency_type: z.string().nullable() }))])
      .nullable(),
  }),
});
type JobRow = z.infer<typeof jobRowSchema>;

const ladderRowSchema = z.object({
  id: z.uuid(),
  country_code: z.string(),
  agency_type: z.string().nullable(),
  status: z.string(),
  rank_ladder_step: z.array(
    z.object({
      id: z.uuid(),
      sort_order: z.number(),
      rank_title: z.string(),
      rank_title_en: z.string().nullable(),
      aliases: z.array(z.string()),
      level: z.enum(SENIORITY_LEVELS),
    }),
  ),
});

const JOB_COLUMNS =
  "id, title, title_native, seniority_level, seniority_source, ladder_step_id, account!inner(country_code, account_dfr_profile(agency_type))";

const scopeSchema = z
  .object({
    employmentIds: z.array(z.uuid()).max(10_000).optional(),
    countryCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{2}$/)
      .optional(),
  })
  .refine((s) => s.employmentIds !== undefined || s.countryCode !== undefined, "Give job ids or a country.");

type Supabase = Awaited<ReturnType<typeof createClient>>;

function chunks<T>(list: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

async function loadJobs(supabase: Supabase, scope: { employmentIds?: string[]; countryCode?: string }): Promise<JobRow[]> {
  const rows: unknown[] = [];
  if (scope.employmentIds !== undefined) {
    for (const ids of chunks(scope.employmentIds, ID_CHUNK)) {
      let query = supabase.from("employment").select(JOB_COLUMNS).in("id", ids).is("end_date", null);
      if (scope.countryCode) query = query.eq("account.country_code", scope.countryCode);
      const { data, error } = await query;
      if (error) throw new Error(`Could not load jobs: ${error.message}`);
      rows.push(...data);
    }
  } else if (scope.countryCode) {
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await supabase
        .from("employment")
        .select(JOB_COLUMNS)
        .is("end_date", null)
        .eq("account.country_code", scope.countryCode)
        .order("id")
        .range(from, from + PAGE - 1);
      if (error) throw new Error(`Could not load jobs: ${error.message}`);
      rows.push(...data);
      if (data.length < PAGE) break;
    }
  }
  return z.array(jobRowSchema).parse(rows);
}

async function loadApprovedLadders(supabase: Supabase, countries: string[]) {
  if (countries.length === 0) return [];
  const { data, error } = await supabase
    .from("rank_ladder")
    .select("id, country_code, agency_type, status, rank_ladder_step(id, sort_order, rank_title, rank_title_en, aliases, level)")
    .eq("status", "approved")
    .in("country_code", countries);
  if (error) throw new Error(`Could not load rank lists: ${error.message}`);
  return z
    .array(ladderRowSchema)
    .parse(data)
    .map((l) => ({
      id: l.id,
      countryCode: l.country_code,
      agencyType: l.agency_type,
      status: l.status,
      steps: [...l.rank_ladder_step]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map<LadderStepInput>((s) => ({
          id: s.id,
          rankTitle: s.rank_title,
          rankTitleEn: s.rank_title_en,
          aliases: s.aliases,
          level: s.level,
        })),
    }));
}

function agencyTypeOf(job: JobRow): string | null {
  const p = job.account.account_dfr_profile;
  if (p === null) return null;
  return Array.isArray(p) ? (p[0]?.agency_type ?? null) : p.agency_type;
}

/**
 * Re-derive seniority levels for current jobs (approved rank list for the
 * agency's country and type first, then title patterns). Calls
 * `set_employment_level` only when the level, source or rank changes. Never
 * touches a level set by hand (skipped here, and the RPC refuses too).
 * Runs as the signed-in user (RLS + audited RPC), never with the service role.
 */
export async function refreshEmploymentLevels(scope: {
  employmentIds?: string[];
  countryCode?: string;
}): Promise<{ updated: number }> {
  const parsed = scopeSchema.parse(scope);
  if (parsed.employmentIds !== undefined && parsed.employmentIds.length === 0) return { updated: 0 };
  await requireUser();
  const supabase = await createClient();

  const jobs = (await loadJobs(supabase, parsed)).filter((j) => j.seniority_source !== "manual");
  const countries = [...new Set(jobs.map((j) => j.account.country_code).filter((c): c is string => !!c))];
  const ladders = await loadApprovedLadders(supabase, countries);

  let updated = 0;
  for (const job of jobs) {
    const ladder = pickLadder(ladders, job.account.country_code, agencyTypeOf(job));
    const derived = deriveLevel({ title: job.title, titleNative: job.title_native, ladderSteps: ladder?.steps });

    const next = derived
      ? { level: derived.level, source: derived.source, stepId: derived.stepId }
      : { level: null, source: job.seniority_source ?? "title_pattern", stepId: null };
    const unchanged =
      job.seniority_level === next.level &&
      (next.level === null || job.seniority_source === next.source) &&
      (job.ladder_step_id ?? null) === next.stepId;
    if (unchanged) continue;

    const { data, error } = await supabase.rpc("set_employment_level", {
      p_employment_id: job.id,
      // The RPC accepts null to clear an automatic level; generated arg types omit null.
      p_level: next.level as string,
      p_source: next.source,
      ...(next.stepId ? { p_ladder_step_id: next.stepId } : {}),
    });
    if (error) throw new Error(`Could not set a job's level: ${error.message}`);
    if (data === true) updated += 1;
  }
  return { updated };
}
