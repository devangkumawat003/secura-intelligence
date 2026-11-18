# Module: dashboard

**Purpose:** the V7 home page `/dashboard` (V7-9, owner decision 18, board V7_Dashboard; `/` redirects here). Read-only: it recommends and links; nothing here writes.

**Tables owned:** none. It reads through other modules' server entries: `@/modules/leads/server` (`listLeads`: MQL and one-step counts and rows), `@/modules/recommendations/server` (`getPrioritySignals`: reviewed Priority signals after the rule 9.15 cap, with the AI line from `signal_summary` and the next best action, in one batch; `getSignalsByWeek` for the chart), `@/modules/markets/server` (`getCountryMarket`), `@/modules/events/server` (`getUpcomingEditionsWithReach`), `@/modules/accounts/server` (`getKundliStatus`), `@/modules/todo/server` (`listProcessingErrors`), `@/shared/nav-counts`. Small direct reads: `v_pending_names` / `v_review_queue` counts in the scope country, newest `claim.created_at` and the last succeeded `account_scoring` `job_run` (line under the title, "Tiers updated": the nightly Fit + Intent scoring writes the tiers; it read `detect_changes` until 18 Nov 2026, remediation plan Phase 2).

**Allowed imports:** `@/shared/*`, the server entries above, `@/modules/leads` (types), `@/modules/markets` (Priority words).

**Rules (pure, `rules/headline.ts`, tested):** `dashboardHeadline` (the sentence under the title), `oneStepNote` (KPI note), `waitingLine` (Waiting for you), `spell` (0–10 in words).

**Never:** Pending review rows count in a KPI (Priority signals use `review = reviewed`; leads and countries are computed from accepted facts). Every widget shows ≤ 5 rows, links to its full list, honours the scope country, and sits in its own `<Suspense>` + `WidgetErrorBoundary`.

**Verify:** `npx vitest run src/modules/dashboard`; screenshot `/dashboard` at 1440 and 390 (`scripts/dev/v7-shot.ts`); `/dashboard` is in `npm run smoke:render`.
