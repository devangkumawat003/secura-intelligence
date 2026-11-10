import "server-only";
import { z } from "zod";
import { listAppUsers } from "@/modules/admin/server";
import { REGISTER_ADAPTERS, REGISTER_KINDS } from "@/modules/tenders";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { ocdsConfigSchema } from "../rules/ocds";
import { nextSyncAt, sourceStatus, type SourceStatus } from "../rules/source-status";
import { TED_COUNTRY, TED_CPV_UAV, TED_WORDS } from "../rules/ted";

// Settings › Data sources (S-local-20, owner decision 13): every register feed a
// person added, its terms review, its switch, its health and what it has recorded.

export type SyncRun = { status: string; startedAt: string; fetched: number | null; saved: number | null; stopReason: string | null; error: string | null };

export type RegisterView = {
  id: string;
  name: string;
  kind: (typeof REGISTER_KINDS)[number];
  adapter: (typeof REGISTER_ADAPTERS)[number];
  authority: string | null;
  country: string | null;
  url: string | null;
  config: Record<string, unknown>;
  cadenceDays: number;
  enabled: boolean;
  termsCheckedAt: string | null;
  termsCheckedBy: string | null;
  termsNote: string | null;
  lastRunAt: string | null;
  lastStatus: string | null;
  /** Only for a failed last run (successful runs may carry diagnostics that are not errors). */
  lastError: string | null;
  status: SourceStatus;
  nextSyncAt: string | null;
  records: number;
  recordsWeek: number;
  /** What the connector searches for: words and CPV codes. */
  searchWords: string[];
  searchCpv: string[];
  runs: SyncRun[];
};

export type CoverageGap = { country: string; accounts: number; onTed: boolean };

const row = z.object({
  id: z.uuid(),
  name: z.string(),
  register_kind: z.enum(REGISTER_KINDS),
  adapter: z.enum(REGISTER_ADAPTERS),
  authority: z.string().nullable(),
  country: z.string().nullable(),
  source_url: z.string().nullable(),
  config: z.record(z.string(), z.unknown()).catch({}),
  cadence_days: z.number().int(),
  enabled: z.boolean(),
  terms_checked_at: z.string().nullable(),
  terms_checked_by: z.uuid().nullable(),
  terms_note: z.string().nullable(),
  last_run_at: z.string().nullable(),
});
const runRow = z.object({
  feed_id: z.uuid().nullable(),
  status: z.string(),
  error: z.string().nullable(),
  started_at: z.string(),
  rows_in: z.number().int().nullable(),
  rows_out: z.number().int().nullable(),
  stop_reason: z.string().nullable(),
});

const RUNS_PER_SOURCE = 10;

function searchTerms(adapter: RegisterView["adapter"], config: Record<string, unknown>): { words: string[]; cpv: string[] } {
  if (adapter === "ted") return { words: [...new Set(TED_WORDS)], cpv: [TED_CPV_UAV] };
  if (adapter === "ocds") {
    const c = ocdsConfigSchema.safeParse(config);
    return c.success ? { words: c.data.words, cpv: c.data.cpv } : { words: [], cpv: [] };
  }
  return { words: [], cpv: [] };
}

export async function listRegisters(): Promise<{ registers: RegisterView[]; canManage: boolean }> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("feed")
    .select("id, name, register_kind, adapter, authority, country, source_url, config, cadence_days, enabled, terms_checked_at, terms_checked_by, terms_note, last_run_at")
    .eq("kind", "register")
    .not("adapter", "is", null)
    .order("country")
    .order("name")
    .limit(500);
  if (error) throw new Error(`registers: ${error.message}`);
  const feeds = z.array(row).parse(data ?? []);
  const weekAgo = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const [runsByFeed, counts, users] = await Promise.all([
    Promise.all(
      feeds.map(async (f) => {
        const r = await supabase
          .from("job_run")
          .select("feed_id, status, error, started_at, rows_in, rows_out, stop_reason")
          .eq("feed_id", f.id)
          .order("started_at", { ascending: false })
          .limit(RUNS_PER_SOURCE);
        if (r.error) throw new Error(`registers runs: ${r.error.message}`);
        return [f.id, z.array(runRow).parse(r.data ?? [])] as const;
      }),
    ),
    Promise.all(
      feeds.map(async (f) => {
        const [all, week] = await Promise.all([
          supabase.from("register_record").select("id", { count: "exact", head: true }).eq("feed_id", f.id),
          supabase.from("register_record").select("id", { count: "exact", head: true }).eq("feed_id", f.id).gte("created_at", weekAgo),
        ]);
        return [f.id, { all: all.count ?? 0, week: week.count ?? 0 }] as const;
      }),
    ),
    listAppUsers(),
  ]);
  const runs = new Map(runsByFeed);
  const recordCount = new Map(counts);
  const now = new Date();
  return {
    canManage: user.tokenRole === "approver" || user.tokenRole === "admin",
    registers: feeds.map((f) => {
      const history = runs.get(f.id) ?? [];
      const last = history[0] ?? null;
      const input = { termsReviewed: f.terms_checked_at !== null, enabled: f.enabled, lastRunStatus: last?.status ?? null, lastRunAt: f.last_run_at ?? last?.started_at ?? null, cadenceDays: f.cadence_days };
      const terms = searchTerms(f.adapter, f.config);
      return {
        id: f.id,
        name: f.name,
        kind: f.register_kind,
        adapter: f.adapter,
        authority: f.authority,
        country: f.country,
        url: f.source_url,
        config: f.config,
        cadenceDays: f.cadence_days,
        enabled: f.enabled,
        termsCheckedAt: f.terms_checked_at,
        termsCheckedBy: f.terms_checked_by ? (users.find((u) => u.id === f.terms_checked_by)?.display_name ?? users.find((u) => u.id === f.terms_checked_by)?.email ?? null) : null,
        termsNote: f.terms_note,
        lastRunAt: input.lastRunAt,
        lastStatus: last?.status ?? null,
        lastError: last?.status === "failed" ? last.error : null,
        status: sourceStatus(input, now),
        nextSyncAt: nextSyncAt(input)?.toISOString() ?? null,
        records: recordCount.get(f.id)?.all ?? 0,
        recordsWeek: recordCount.get(f.id)?.week ?? 0,
        searchWords: terms.words,
        searchCpv: terms.cpv,
        runs: history.map((r) => ({
          status: r.status,
          startedAt: r.started_at,
          fetched: r.rows_in,
          saved: r.rows_out,
          stopReason: r.stop_reason,
          error: r.status === "failed" ? r.error : null,
        })),
      };
    }),
  };
}

const ACCOUNT_PAGE = 1000;
const ACCOUNT_PAGES_MAX = 20;

/**
 * Countries with accounts but no data source: where tender notices are not
 * being collected. Reads account countries in pages of 1,000 (RLS applies).
 */
export async function getCoverageGaps(covered: readonly string[]): Promise<CoverageGap[]> {
  await requireUser();
  const supabase = await createClient();
  const perCountry = new Map<string, number>();
  for (let page = 0; page < ACCOUNT_PAGES_MAX; page++) {
    const { data, error } = await supabase
      .from("account")
      .select("country_code")
      .is("merged_into_id", null)
      .not("country_code", "is", null)
      .order("id")
      .range(page * ACCOUNT_PAGE, page * ACCOUNT_PAGE + ACCOUNT_PAGE - 1);
    if (error) throw new Error(`coverage: ${error.message}`);
    for (const r of data ?? []) if (r.country_code) perCountry.set(r.country_code, (perCountry.get(r.country_code) ?? 0) + 1);
    if ((data ?? []).length < ACCOUNT_PAGE) break;
  }
  const have = new Set(covered.map((c) => c.toUpperCase()));
  return [...perCountry.entries()]
    // "ZZ" (and other user-assigned codes) means "country unknown": not a coverage gap.
    .filter(([c]) => !have.has(c) && !/^(ZZ|X[A-Z]|Q[M-Z]|AA)$/.test(c))
    .map(([country, accounts]) => ({ country, accounts, onTed: country in TED_COUNTRY }))
    .sort((a, b) => b.accounts - a.accounts);
}
