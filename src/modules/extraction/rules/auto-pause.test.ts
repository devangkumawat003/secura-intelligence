import { describe, expect, it } from "vitest";
import { acceptanceByScope, decidePauses, type DecisionRow } from "./auto-pause";

const NOW = new Date("2026-11-02T12:00:00Z");
const PARAMS = { pauseBelowAcceptance: 0.7, pauseAfterDays: 14, pauseMinDecisions: 10 };
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 86_400_000).toISOString();

const rows = (n: number, status: DecisionRow["status"], over: Partial<DecisionRow> = {}): DecisionRow[] =>
  Array.from({ length: n }, () => ({ decidedAt: daysAgo(3), status, step: "reader", sourceId: "src-a", ...over }));

const decide = (r: DecisionRow[], off: string[] = []) => decidePauses(r, PARAMS, NOW, (s, k) => off.includes(`${s}:${k}`));
const find = (d: ReturnType<typeof decide>, id: string) => d.find((x) => `${x.scope}:${x.key}` === id);

describe("FR-AIC-10 auto-pause", () => {
  it.each([
    ["under 70% with enough decisions → pause", [...rows(6, "accepted"), ...rows(6, "rejected")], true],
    ["edited counts as approved", [...rows(5, "accepted"), ...rows(4, "edited"), ...rows(3, "rejected")], false],
    ["exactly 70% → keep", [...rows(7, "accepted"), ...rows(3, "rejected")], false],
    ["too few decisions → keep", [...rows(2, "accepted"), ...rows(7, "rejected")], false],
    ["decisions older than the window are ignored", [...rows(10, "rejected", { decidedAt: daysAgo(20) }), ...rows(10, "accepted")], false],
  ])("%s", (_name, r, pause) => {
    expect(find(decide(r), "source:src-a")?.pause).toBe(pause);
    expect(find(decide(r), "step:reader")?.pause).toBe(pause);
  });

  it("a scope already off is not paused again", () => {
    const d = decide(rows(12, "rejected"), ["source:src-a"]);
    expect(find(d, "source:src-a")).toMatchObject({ pause: false, why: "already off" });
    expect(find(d, "step:reader")?.pause).toBe(true);
  });

  it("pages with no source count for the step only", () => {
    const a = acceptanceByScope(rows(12, "rejected", { sourceId: null }), NOW, 14);
    expect(a.map((x) => `${x.scope}:${x.key}`)).toEqual(["step:reader"]);
  });

  it("the reason names the rate, the window and the threshold", () => {
    const d = find(decide(rows(12, "rejected")), "source:src-a");
    expect(d?.why).toBe("acceptance 0% over the last 14 days (0 of 12 approved), below 70%");
  });
});
