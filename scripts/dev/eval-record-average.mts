/**
 * Averages several `npm run eval` runs of one reader prompt version and (unless --dry) records the average as that
 * version's score (remediation plan Phase 7, 19 Nov 2026: one run varies too much to gate on). Every run must be on
 * the same scorer and test set, with no failed page. The recorded score says `runs` and keeps each run under
 * `runScores`; for the live version the score it replaces is kept under `previous` (re-baselining).
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/eval-record-average.mts \
 *     <prompt version id> <eval log> <eval log> <eval log> [--dry]
 */
import fs from "node:fs";
import type { Json } from "../../src/shared/db/types";
import { loadEnv, serviceClient } from "../seed/lib";

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const [id, ...logs] = args.filter((a) => a !== "--dry");
if (!id || logs.length === 0) throw new Error("Usage: eval-record-average.mts <prompt version id> <eval log>… [--dry]");

const FIELDS = ["precision", "recall", "quotesFound", "overstated", "inventedDates", "rejectedProposed", "cases", "scorer", "goldVersion"] as const;
type Run = Record<(typeof FIELDS)[number], number>;

function readRun(file: string): Run {
  const text = fs.readFileSync(file, "utf8");
  if (/^ {2}! /m.test(text)) throw new Error(`${file}: a page failed in this run; do not average it.`);
  const block = text.slice(text.indexOf("\nScore:"));
  if (block.length < 10) throw new Error(`${file}: no score in this log.`);
  const run = {} as Run;
  for (const f of FIELDS) {
    const m = new RegExp(`\\b${f}: ([0-9.]+)`).exec(block);
    if (!m?.[1]) throw new Error(`${file}: no ${f} in the score.`);
    run[f] = Number(m[1]);
  }
  return run;
}

const runs = logs.map(readRun);
const first = runs[0] as Run;
for (const r of runs) {
  if (r.scorer !== first.scorer || r.goldVersion !== first.goldVersion || r.cases !== first.cases) throw new Error("The runs were made with different scorers or test sets.");
}
const avg = (f: (typeof FIELDS)[number]) => Math.round((runs.reduce((n, r) => n + r[f], 0) / runs.length) * 1000) / 1000;
const score = {
  precision: avg("precision"),
  recall: avg("recall"),
  quotesFound: avg("quotesFound"),
  overstated: avg("overstated"),
  inventedDates: avg("inventedDates"),
  rejectedProposed: avg("rejectedProposed"),
  cases: first.cases,
  scorer: first.scorer,
  goldVersion: first.goldVersion,
  runs: runs.length,
  runScores: runs,
};
console.log(JSON.stringify(score, null, 1));
if (dry) process.exit(0);

const db = serviceClient(loadEnv());
const { data: v, error } = await db.from("prompt_version").select("id, label, status, eval_score").eq("id", id).single();
if (error || !v) throw new Error(`Prompt version ${id}: ${error?.message ?? "not found"}`);
// Keep the score from before re-baselining (a single run's re-baseline already holds it under `previous`).
const old = (v.eval_score ?? null) as { previous?: Json; scorer?: number } | null;
const previous: Json = old && old.scorer === score.scorer && old.previous ? old.previous : (v.eval_score ?? null);
const payload: Json = { ...score, runScores: score.runScores as unknown as Json, ...(v.status === "live" ? { previous } : {}) };
const rec = await db.rpc("record_prompt_eval", { p_id: id, p_score: payload });
if (rec.error) throw new Error(`could not record: ${rec.error.message}`);
console.log(`Recorded the average of ${runs.length} runs on ${v.label} (${v.status}).`);
