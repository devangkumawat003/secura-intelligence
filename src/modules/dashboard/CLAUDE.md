# Module: dashboard

**Purpose:** the V7 home page `/dashboard` (V7-9, owner decision 18, board V7_Dashboard; `/` redirects here). Read-only: it recommends and links; nothing here writes.

**Tables owned:** none. It reads through other modules' server entries: `@/modules/leads/server` (`listLeads`: MQL and one-step counts and rows), `@/modules/recommendations/server` (`getPrioritySignals`: reviewed Priority signals after the rule 9.15 cap, with the AI line from `signal_summary` and the next best action, in one batch; `getSignalsByWeek` for the chart), `@/modules/markets/server` (`getCountryMarket`), `@/modules/events/server` (`getUpcomingEditionsWithReach`), `@/modules/accounts/server` (`getKundliStatus`), `@/shared/review-counts` (`getReviewCounts`, S-local-80) and `listAutoAcceptAccounts` (accounts). Small direct reads: newest `claim.created_at` and the last succeeded `account_scoring` `job_run` (line under the title, "Tiers updated": the nightly Fit + Intent scoring writes the tiers; it read `detect_changes` until 18 Nov 2026, remediation plan Phase 2).

**Allowed imports:** `@/shared/*`, the server entries above, `@/modules/leads` (types), `@/modules/markets` (Priority words).

**Rules (pure, `rules/headline.ts`, tested):** `dashboardHeadline` (the sentence under the title), `oneStepNote` (KPI note), `spell` (0–10 in words).

**Never:** Pending review rows count in a KPI (Priority signals use `review = reviewed`; leads and countries are computed from accepted facts). Every widget shows ≤ 5 rows, links to its full list, honours the scope country, and sits in its own `<Suspense>` + `WidgetErrorBoundary`.

**Verify:** `npx vitest run src/modules/dashboard`; screenshot `/dashboard` at 1440 and 390 (`scripts/dev/v7-shot.ts`); `/dashboard` is in `npm run smoke:render`.

## Remediation plan Phase 5 item 1 (19 Nov 2026)
- The leads widget and KPIs read `getLeadSummary(scope)` (leads module: one read of `v_lead_board` beside the with-sales ids, no per-row columns) instead of `listLeads` (two reads of the live view, then per-row columns). The upcoming editions widget reads only the upcoming editions (events `upcomingOf`), not the whole series list with attendance.
- Every widget awaits its read through `readOrTimeout`; a statement timeout renders `TimeoutNotice` ("This took too long. Try again." + Retry) in that widget only.
- Dev timings, signed in, full stream: 5.6–10.3 s → 1.9–3.2 s (one 4.1 s run under radar load).

## Remediation plan Phase 5 item 5 (19 Nov 2026, S-local-80)
- The Pending review card reads `getWaitingWidget(scope)`: `getReviewCounts(scope)` (the same call as the sidebar badge, the bell and the Review queue tabs) and the first five accounts with items added automatically (`listAutoAcceptAccounts`, scoped, paged). Its line is `reviewCountSentence` ("117 accounts with AI suggestions, 301 names to match and 28 unreadable pages."); a failed count says "Could not count what is pending review. Try again.", never "Nothing to review". Links: All pending review → `/review?tab=auto`, Open Review queue. `waitingLine` is removed.
