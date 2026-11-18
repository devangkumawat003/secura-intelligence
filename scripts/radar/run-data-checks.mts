/**
 * Runs the nightly data checks now (S-local-65), under the same job lock and switch as the radar's 'checks' lane.
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/radar/run-data-checks.mts
 *
 * Prints each check's count; results show in the Review queue › Data quality.
 */
import { jobDb } from "@/modules/collectors/server/db";
import { DATA_CHECKS_JOB, runDataChecksJob } from "@/modules/checks/server";

const db = jobDb();
const begin = await db.rpc("job_begin", { p_job: DATA_CHECKS_JOB, p_stale_minutes: 60 });
const row = begin.data?.[0];
if (row?.outcome !== "started" || !row.run_id) {
  console.log(`not started (${row?.outcome ?? begin.error?.message ?? "no run"})`);
  process.exit(row?.outcome === "disabled" ? 0 : 1);
}
try {
  const r = await runDataChecksJob(db);
  for (const [key, n] of Object.entries(r.counts)) console.log(`${key.padEnd(26)} ${n === null ? "FAILED" : n}`);
  const found = Object.values(r.counts).reduce<number>((n, c) => n + (c ?? 0), 0);
  await db.rpc("job_finish", { p_run_id: row.run_id, p_status: r.failed > 0 && r.failed === r.checked ? "failed" : "succeeded", p_rows_in: r.checked, p_rows_out: found, p_error: `${r.checked} checks, ${r.failed} failed${r.failures.length ? ` (${r.failures.join(" | ")})` : ""}` });
  console.log(`${r.checked} checks, ${found} rows found, ${r.failed} failed`);
} catch (err) {
  const msg = err instanceof Error ? err.message : String(err);
  await db.rpc("job_finish", { p_run_id: row.run_id, p_status: "failed", p_error: msg });
  throw err;
}
