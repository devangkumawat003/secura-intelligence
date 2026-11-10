/**
 * Auto-pause (FR-AIC-10, NFR-14), pure. A source or an AI step whose
 * suggestions people keep rejecting is switched off by the daily job, with
 * an alert; an approver resumes it in Settings › AI. Rule:
 *  - only decisions within the last `pauseAfterDays` days count;
 *  - a scope needs at least `pauseMinDecisions` of them (a few rejections
 *    are not a trend);
 *  - acceptance = (approved + edited) / decided; pause when it is below
 *    `pauseBelowAcceptance`;
 *  - a scope already switched off is not paused again.
 * No clock: the caller passes `now`.
 */
export type PauseScope = "source" | "step";

export type DecisionRow = {
  decidedAt: string;
  status: "accepted" | "edited" | "rejected";
  step: string;
  sourceId: string | null;
};

export type PauseParams = { pauseBelowAcceptance: number; pauseAfterDays: number; pauseMinDecisions: number };

export type ScopeAcceptance = { scope: PauseScope; key: string; decided: number; approved: number; rate: number };

export type PauseDecision = ScopeAcceptance & { pause: boolean; why: string };

const DAY_MS = 86_400_000;

export function acceptanceByScope(rows: readonly DecisionRow[], now: Date, days: number): ScopeAcceptance[] {
  const since = now.getTime() - days * DAY_MS;
  const tally = new Map<string, { scope: PauseScope; key: string; decided: number; approved: number }>();
  const add = (scope: PauseScope, key: string, approved: boolean) => {
    const id = `${scope}:${key}`;
    const t = tally.get(id) ?? { scope, key, decided: 0, approved: 0 };
    t.decided += 1;
    if (approved) t.approved += 1;
    tally.set(id, t);
  };
  for (const r of rows) {
    const at = Date.parse(r.decidedAt);
    if (!Number.isFinite(at) || at < since || at > now.getTime()) continue;
    const approved = r.status !== "rejected";
    add("step", r.step, approved);
    if (r.sourceId) add("source", r.sourceId, approved);
  }
  return [...tally.values()]
    .map((t) => ({ ...t, rate: t.decided ? Math.round((t.approved / t.decided) * 1000) / 1000 : 1 }))
    .sort((a, b) => a.scope.localeCompare(b.scope) || a.key.localeCompare(b.key));
}

export function decidePauses(
  rows: readonly DecisionRow[],
  params: PauseParams,
  now: Date,
  isOff: (scope: PauseScope, key: string) => boolean,
): PauseDecision[] {
  return acceptanceByScope(rows, now, params.pauseAfterDays).map((a) => {
    const pct = `${Math.round(a.rate * 100)}%`;
    const limit = `${Math.round(params.pauseBelowAcceptance * 100)}%`;
    if (isOff(a.scope, a.key)) return { ...a, pause: false, why: "already off" };
    if (a.decided < params.pauseMinDecisions) return { ...a, pause: false, why: `${a.decided} decisions in ${params.pauseAfterDays} days (needs ${params.pauseMinDecisions})` };
    if (a.rate >= params.pauseBelowAcceptance) return { ...a, pause: false, why: `acceptance ${pct} (threshold ${limit})` };
    return { ...a, pause: true, why: `acceptance ${pct} over the last ${params.pauseAfterDays} days (${a.approved} of ${a.decided} approved), below ${limit}` };
  });
}
