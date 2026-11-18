import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/shared/db/types";
import { selectAll } from "@/shared/paging";
import { loadRadarParams, radarDueLists } from "@/modules/collectors/server";
import {
  dockFactsWithUnknownMaker,
  dockFactsWithoutDockWord,
  factsProvenOnlyByFutureWords,
  overdueWatches,
  type FactRow,
} from "../rules/ts-checks";
import { DATA_CHECKS, parseDataCheckParams, takeSample, type DataCheckHit, type DataCheckKey } from "../rules/catalog";
import { TEST_DATA_MARKERS } from "../rules/test-data";

type Db = SupabaseClient<Database>;

export const DATA_CHECKS_JOB = "data_checks";

export type DataCheckRunResult = {
  checked: number;
  failed: number;
  /** Rows found per check (null = the check failed). */
  counts: Partial<Record<DataCheckKey, number | null>>;
  failures: string[];
};

async function loadParams(db: Db) {
  const now = new Date().toISOString();
  const { data } = await db
    .from("rule_version")
    .select("params")
    .eq("rule", "data_checks")
    .eq("program", "dfr")
    .lte("valid_from", now)
    .or(`valid_to.is.null,valid_to.gt.${now}`)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  return parseDataCheckParams(data?.params);
}

/** Live dock facts and Deployed / Expanded facts with their supporting quotes. */
async function loadFacts(db: Db): Promise<FactRow[]> {
  const rows = await selectAll(
    (from, to) =>
      db
        .from("claim")
        .select("id, claim_type, stage, value, subject_account_id, account:subject_account_id(canonical_name), claim_evidence(quote, stance)")
        .neq("status", "archived")
        .or("claim_type.eq.dock_deployment,stage.in.(deployed,expanded)")
        .order("id")
        .range(from, to),
    { what: "dock and live-stage facts" },
  );
  return rows.map((r) => {
    const value = r.value && typeof r.value === "object" && !Array.isArray(r.value) ? (r.value as Record<string, unknown>) : {};
    const account = Array.isArray(r.account) ? r.account[0] : r.account;
    return {
      id: r.id,
      claimType: r.claim_type,
      stage: r.stage,
      vendor: typeof value.vendor === "string" ? value.vendor : null,
      accountId: r.subject_account_id,
      accountName: account?.canonical_name ?? null,
      quotes: (r.claim_evidence ?? []).filter((e) => e.stance === "supports").map((e) => e.quote),
    };
  });
}

async function record(db: Db, key: DataCheckKey, hits: DataCheckHit[], sampleRows: number): Promise<void> {
  const { error } = await db.rpc("record_data_check", { p_key: key, p_row_count: hits.length, p_sample: takeSample(hits, sampleRows) as unknown as Json });
  if (error) throw new Error(`record_data_check ${key}: ${error.message}`);
}

async function recordFailure(db: Db, key: DataCheckKey, message: string): Promise<void> {
  await db.rpc("record_data_check", { p_key: key, p_row_count: 0, p_sample: [], p_error: message });
}

/**
 * Runs every data check once (S-local-65) as the job client. SQL checks one RPC each (each well under the request
 * timeout); TS checks read their rows and store the result. A failing check is recorded on its row and the rest go on.
 * The caller owns job_begin / job_finish (the worker's 'checks' lane).
 */
export async function runDataChecksJob(db: Db): Promise<DataCheckRunResult> {
  const params = await loadParams(db);
  const out: DataCheckRunResult = { checked: 0, failed: 0, counts: {}, failures: [] };
  const fail = (key: DataCheckKey, msg: string) => {
    out.failed += 1;
    out.counts[key] = null;
    out.failures.push(`${key}: ${msg}`);
  };

  for (const c of DATA_CHECKS.filter((d) => d.computedIn === "sql")) {
    const { data, error } = await db.rpc("run_data_check", { p_key: c.key, p_params: { testData: TEST_DATA_MARKERS } });
    out.checked += 1;
    if (error) fail(c.key, error.message);
    else if (data === null) fail(c.key, "the check failed (see its error)");
    else out.counts[c.key] = data;
  }

  // TS checks: their word lists and rules live only in TS.
  const ts: Array<[DataCheckKey, () => Promise<DataCheckHit[]>]> = [];
  let facts: Promise<FactRow[]> | null = null;
  const getFacts = () => (facts ??= loadFacts(db));
  ts.push(["dock_no_dock_word", async () => dockFactsWithoutDockWord(await getFacts())]);
  ts.push(["dock_maker_unknown", async () => dockFactsWithUnknownMaker(await getFacts())]);
  ts.push(["future_words_only", async () => factsProvenOnlyByFutureWords(await getFacts())]);
  ts.push([
    "watch_overdue",
    async () => {
      const due = await radarDueLists(await loadRadarParams(db), {}, db);
      const watches = [...due.news, ...due.web].map((f) => ({ id: f.id, name: f.name, accountId: f.accountId ?? null, lastRunAt: f.lastRunAt, createdAt: f.createdAt ?? null, cadenceDays: f.cadenceDays ?? 1 }));
      return overdueWatches(watches, new Date(), params);
    },
  ]);
  for (const [key, run] of ts) {
    out.checked += 1;
    try {
      const hits = await run();
      await record(db, key, hits, params.sampleRows);
      out.counts[key] = hits.length;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      fail(key, msg);
      await recordFailure(db, key, msg).catch(() => undefined);
    }
  }
  return out;
}
