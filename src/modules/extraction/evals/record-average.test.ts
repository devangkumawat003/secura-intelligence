import { describe, expect, it } from "vitest";
import { EvalLogError, averageRuns, parseEvalLog, previousForRebaseline } from "./record-average";

const score = (p: number, r: number, over: number, gold = 3) => `
Score: {
  precision: ${p},
  recall: ${r},
  quotesFound: 1,
  overstated: ${over},
  inventedDates: 0,
  rejectedProposed: 0,
  cases: 120,
  scorer: 3,
  goldVersion: ${gold}
}`;

const modelLog = (dir: string, p = 0.437, r = 0.657, over = 2) =>
  `> tsx … src/modules/extraction/evals/run.ts --concurrency 3 --save-raw ${dir}\n\nEval: reader-v1 on 120 test-set pages with gpt-6-luna\n  Case|abcdefabcdef: expected 2, proposed 2, matched 2\n${score(p, r, over)}\nRe-baselined reader-v1 (scorer 3, test set 2).`;
const rawLog = (dir: string, p = 0.444, r = 0.618, over = 0, label = "reader-v1", gold = 3) =>
  `> tsx … src/modules/extraction/evals/run.ts --prompt *** --from-raw ${dir}\n\nEval: ${label} on 120 test-set pages with gpt-6-luna\n${score(p, r, over, gold)}\nScored saved outputs from ${dir}: nothing recorded.`;

describe("parseEvalLog", () => {
  it("reads a model run: score, label and where it saved its outputs", () => {
    const l = parseEvalLog(modelLog("/raw/v1-try1"), "a.log");
    expect(l.run).toMatchObject({ precision: 0.437, recall: 0.657, overstated: 2, cases: 120, scorer: 3, goldVersion: 3 });
    expect(l.label).toBe("reader-v1");
    expect(l.savedRaw).toBe("/raw/v1-try1");
    expect(l.fromRaw).toBeNull();
  });
  it("reads a re-score of saved outputs (--from-raw)", () => {
    const l = parseEvalLog(rawLog("/raw/v1-try2"), "b.log");
    expect(l.fromRaw).toBe("/raw/v1-try2");
    expect(l.savedRaw).toBeNull();
    expect(l.run.precision).toBe(0.444);
  });
  it("refuses a run with a failed page or no score", () => {
    expect(() => parseEvalLog(`${modelLog("/r")}\n  ! Case|x: fetch failed`, "c.log")).toThrow(EvalLogError);
    expect(() => parseEvalLog("Eval: reader-v1 on 120 test-set pages", "d.log")).toThrow(/no score/);
  });
});

describe("averageRuns", () => {
  it("averages three re-scored runs and records which saved outputs they came from", () => {
    const logs = ["/raw/t1", "/raw/t2", "/raw/t3"].map((d, i) => parseEvalLog(rawLog(d, [0.444, 0.42, 0.439][i], [0.618, 0.628, 0.622][i], [0, 1, 0][i]), d));
    const a = averageRuns(logs, { label: "reader-v1" });
    expect(a).toMatchObject({ precision: 0.434, recall: 0.623, overstated: 0.333, runs: 3, goldVersion: 3, fromRaw: ["/raw/t1", "/raw/t2", "/raw/t3"] });
    expect(a.runScores).toHaveLength(3);
  });
  it("leaves fromRaw out for fresh model runs", () => {
    const a = averageRuns([parseEvalLog(modelLog("/raw/a"), "a"), parseEvalLog(modelLog("/raw/b"), "b")]);
    expect(a.fromRaw).toBeUndefined();
    expect(a.runs).toBe(2);
  });
  it("refuses the same saved outputs counted twice (a model run and its own re-score included)", () => {
    expect(() => averageRuns([parseEvalLog(rawLog("/raw/t1"), "a"), parseEvalLog(rawLog("/raw/t1"), "b")])).toThrow(/counted twice/);
    expect(() => averageRuns([parseEvalLog(modelLog("/raw/t1"), "a"), parseEvalLog(rawLog("/raw/t1"), "b")])).toThrow(/counted twice/);
  });
  it("refuses another version's log and runs on another test set", () => {
    expect(() => averageRuns([parseEvalLog(rawLog("/raw/a", 0.4, 0.6, 0, "reader-v6"), "a")], { label: "reader-v1" })).toThrow(/names reader-v6/);
    expect(() => averageRuns([parseEvalLog(rawLog("/raw/a"), "a"), parseEvalLog(rawLog("/raw/b", 0.4, 0.6, 0, "reader-v1", 2), "b")])).toThrow(/different scorers or test sets/);
    expect(() => averageRuns([])).toThrow(/No runs/);
  });
});

describe("previousForRebaseline", () => {
  const next = { scorer: 3, goldVersion: 3, cases: 120 };
  it("keeps the stored score when it was on another test set (set 2 → 3)", () => {
    const stored = { precision: 0.429, scorer: 3, goldVersion: 2, cases: 120, previous: { precision: 0.32 } };
    expect(previousForRebaseline(stored, next)).toBe(stored);
  });
  it("keeps the older scale already held by a same-scale single-run re-baseline", () => {
    const stored = { precision: 0.44, scorer: 3, goldVersion: 3, cases: 120, previous: { precision: 0.429, goldVersion: 2 } };
    expect(previousForRebaseline(stored, next)).toEqual({ precision: 0.429, goldVersion: 2 });
  });
  it("keeps a score without scale fields (scorer 1, test set 1) and nothing when there was none", () => {
    expect(previousForRebaseline({ precision: 0.32 }, next)).toEqual({ precision: 0.32 });
    expect(previousForRebaseline(null, next)).toBeNull();
  });
});
