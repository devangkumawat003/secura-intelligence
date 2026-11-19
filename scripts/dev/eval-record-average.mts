/**
 * Averages several `npm run eval` runs of one reader prompt version and (unless --dry) records the average as that
 * version's score (remediation plan Phase 7, 19 Nov 2026: one run varies too much to gate on). Every run must be on
 * the same scorer and test set, with no failed page. The recorded score says `runs` and keeps each run under
 * `runScores`; for the live version the score it replaces is kept under `previous` (re-baselining).
 * Logs of `npm run eval -- --from-raw <dir>` (saved outputs re-scored, no model call) are accepted: the recorded score
 * then lists those folders under `fromRaw`. Every log must name this version, and the same saved outputs never count
 * twice (19 Nov 2026, test set 3; reading and averaging: `src/modules/extraction/evals/record-average.ts`).
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/eval-record-average.mts \
 *     <prompt version id> <eval log> <eval log> <eval log> [--dry]
 */
import fs from "node:fs";
import type { Json } from "../../src/shared/db/types";
import { averageRuns, parseEvalLog, previousForRebaseline } from "../../src/modules/extraction/evals/record-average";
import { loadEnv, serviceClient } from "../seed/lib";

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const [id, ...logs] = args.filter((a) => a !== "--dry");
if (!id || logs.length === 0) throw new Error("Usage: eval-record-average.mts <prompt version id> <eval log>… [--dry]");

const parsed = logs.map((file) => parseEvalLog(fs.readFileSync(file, "utf8"), file));
const db = serviceClient(loadEnv());
const { data: v, error } = await db.from("prompt_version").select("id, label, status, eval_score").eq("id", id).single();
if (error || !v) throw new Error(`Prompt version ${id}: ${error?.message ?? "not found"}`);
// Every log must name this version (a re-score of saved outputs names the --prompt it was run with).
const score = averageRuns(parsed, { label: v.label ?? undefined });
console.log(JSON.stringify(score, null, 1));
if (dry) process.exit(0);
// Keep the score from before re-baselining (a single run's re-baseline on the same scale already holds it under
// `previous`; a score on another scorer or test set is itself the previous baseline).
const previous = previousForRebaseline(v.eval_score ?? null, score) as Json;
const payload: Json = { ...score, runScores: score.runScores as unknown as Json, ...(v.status === "live" ? { previous } : {}) };
const rec = await db.rpc("record_prompt_eval", { p_id: id, p_score: payload });
if (rec.error) throw new Error(`could not record: ${rec.error.message}`);
console.log(`Recorded the average of ${score.runs} runs on ${v.label} (${v.status}).`);
