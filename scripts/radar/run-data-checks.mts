/**
 * Runs the nightly data checks now (S-local-65), under the same job lock and switch as the radar's 'checks' lane.
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/radar/run-data-checks.mts
 *
 * Prints each check's count; results show in the Review queue › Data quality.
 */
import { jobDb } from "@/modules/collectors/server/db";
import { DATA_CHECKS_JOB, runDataChecksJob } from "@/modules/checks/server";
import { withJob } from "@/shared/jobs";

const db = jobDb();
// withJob (remediation plan Phase 6): the lock, the switch, the heartbeat and job_finish on every path.
const r = await withJob(db, DATA_CHECKS_JOB, () => runDataChecksJob(db), {
  staleMinutes: 60,
  summary: (v) => {
    const found = Object.values(v.counts).reduce<number>((n, c) => n + (c ?? 0), 0);
    return { rowsIn: v.checked, rowsOut: found, failed: v.failed > 0 && v.failed === v.checked, note: `${v.checked} checks, ${v.failed} failed${v.failures.length ? ` (${v.failures.join(" | ")})` : ""}` };
  },
});
if (!("value" in r) || !r.value) {
  console.log(`not started or failed (${r.outcome}: ${r.message})`);
  process.exit(r.outcome === "disabled" ? 0 : 1);
}
for (const [key, n] of Object.entries(r.value.counts)) console.log(`${key.padEnd(26)} ${n === null ? "FAILED" : n}`);
const found = Object.values(r.value.counts).reduce<number>((n, c) => n + (c ?? 0), 0);
console.log(`${r.value.checked} checks, ${found} rows found, ${r.value.failed} failed`);
