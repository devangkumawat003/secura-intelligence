/**
 * Reading `npm run eval` logs and averaging several runs of one reader prompt version (remediation plan Phase 7,
 * 19 Nov 2026: one run varies too much to gate on). Pure; used by `scripts/dev/eval-record-average.mts`.
 *
 * A log is either a run with the model (`--save-raw <dir>` optional) or a re-score of saved raw outputs
 * (`--from-raw <dir>`, no model call; e.g. after the test set changed). Both print the same score block. The average
 * records which saved outputs were re-scored (`fromRaw`), so a stored score says it was not a fresh model run.
 */

export const RUN_FIELDS = ["precision", "recall", "quotesFound", "overstated", "inventedDates", "rejectedProposed", "cases", "scorer", "goldVersion"] as const;
export type RunField = (typeof RUN_FIELDS)[number];
export type EvalRun = Record<RunField, number>;

export type EvalLog = {
  run: EvalRun;
  /** The prompt version label the log names ("Eval: reader-v1 on 120 test-set pages …"); null when the line is missing. */
  label: string | null;
  /** The saved raw outputs this log re-scored (`--from-raw <dir>`), else null. */
  fromRaw: string | null;
  /** Where this run saved its raw outputs (`--save-raw <dir>`), else null. */
  savedRaw: string | null;
};

export class EvalLogError extends Error {}

/** One eval log → its score, the version label and the raw-output folder it used. Throws when it cannot be averaged. */
export function parseEvalLog(text: string, file: string): EvalLog {
  if (/^ {2}! /m.test(text)) throw new EvalLogError(`${file}: a page failed in this run; do not average it.`);
  const at = text.indexOf("\nScore:");
  if (at < 0) throw new EvalLogError(`${file}: no score in this log.`);
  const block = text.slice(at);
  const run = {} as EvalRun;
  for (const f of RUN_FIELDS) {
    const m = new RegExp(`\\b${f}: ([0-9.]+)`).exec(block);
    if (!m?.[1]) throw new EvalLogError(`${file}: no ${f} in the score.`);
    run[f] = Number(m[1]);
  }
  const label = /^Eval: (\S+) on /m.exec(text)?.[1] ?? null;
  const fromRaw = /--from-raw (\S+)/.exec(text)?.[1] ?? null;
  const savedRaw = fromRaw ? null : (/--save-raw (\S+)/.exec(text)?.[1] ?? null);
  return { run, label, fromRaw, savedRaw };
}

const round3 = (n: number) => Math.round(n * 1000) / 1000;

export type AverageScore = {
  precision: number;
  recall: number;
  quotesFound: number;
  overstated: number;
  inventedDates: number;
  rejectedProposed: number;
  cases: number;
  scorer: number;
  goldVersion: number;
  runs: number;
  runScores: EvalRun[];
  /** The saved raw outputs re-scored for these runs (`--from-raw`), when any were; absent for fresh model runs. */
  fromRaw?: string[];
};

/**
 * The average of several runs of one version. Refuses: no runs; runs on another scorer, test set or number of pages;
 * a log that names another version than `label` (when given); the same saved outputs counted twice (one run is not
 * three).
 */
export function averageRuns(logs: readonly EvalLog[], opts: { label?: string } = {}): AverageScore {
  const first = logs[0];
  if (!first) throw new EvalLogError("No runs to average.");
  for (const l of logs) {
    if (l.run.scorer !== first.run.scorer || l.run.goldVersion !== first.run.goldVersion || l.run.cases !== first.run.cases) {
      throw new EvalLogError("The runs were made with different scorers or test sets.");
    }
    if (opts.label && l.label !== opts.label) throw new EvalLogError(`A log names ${l.label ?? "no version"}, not ${opts.label}.`);
  }
  const outputs = logs.map((l) => l.fromRaw ?? l.savedRaw).filter((d): d is string => d !== null);
  const twice = outputs.find((d, i) => outputs.indexOf(d) !== i);
  if (twice) throw new EvalLogError(`The same saved outputs are counted twice: ${twice}.`);
  const avg = (f: RunField) => round3(logs.reduce((n, l) => n + l.run[f], 0) / logs.length);
  const fromRaw = logs.map((l) => l.fromRaw).filter((d): d is string => d !== null);
  return {
    precision: avg("precision"),
    recall: avg("recall"),
    quotesFound: avg("quotesFound"),
    overstated: avg("overstated"),
    inventedDates: avg("inventedDates"),
    rejectedProposed: avg("rejectedProposed"),
    cases: first.run.cases,
    scorer: first.run.scorer,
    goldVersion: first.run.goldVersion,
    runs: logs.length,
    runScores: logs.map((l) => l.run),
    ...(fromRaw.length ? { fromRaw } : {}),
  };
}

/**
 * The score to keep under `previous` when an average replaces a live version's score. When the stored score is on
 * the same scale as the new one (same scorer, test set and pages: a single run's re-baseline, which already holds
 * the older scale under its own `previous`), keep that `previous`; otherwise the stored score itself is the
 * previous baseline (e.g. test set 2 → 3 keeps the set-2 average).
 */
export function previousForRebaseline(stored: unknown, next: { scorer: number; goldVersion: number; cases: number }): unknown {
  if (stored === null || typeof stored !== "object") return stored ?? null;
  const s = stored as { scorer?: number; goldVersion?: number; cases?: number; previous?: unknown };
  const sameScale = (s.scorer ?? 1) === next.scorer && (s.goldVersion ?? 1) === next.goldVersion && (s.cases === undefined || s.cases === next.cases);
  return sameScale && s.previous !== undefined ? s.previous : stored;
}
