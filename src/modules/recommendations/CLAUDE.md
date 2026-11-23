# Module: recommendations

**Purpose:** Priority accounts, Buying signals and Stale records (owner decision 14, P11b). The app **recommends**; a person clicks every action. Nothing here writes.

**FR / rules:** PRD principle 4 (every claim has an owner and a next action), 9.5 (freshness), 9.12 (qualification criteria), FR-CHAMP-6 / journey 6.4 (still in role), owner decision 7 (SCUBA tier), owner decision 14.

**Tables owned:** none. **Views (S-local-23b, migration `20261102120000_p11b_stale_priority.sql`):** `v_account_timeline` (one row per buying signal: accepted facts, AI suggestions pending review per page, tender notices, warm introductions, research runs, stale records; P9e adds events (origin `event`), P9d waivers (`waiver_record`, origin `integration`), S-local-38 meetings at events (`event_meeting`, origin `meeting`, status planned/held/cancelled, a person's own record: never pending review); `origin` says what counts as proof: only `fact`), `v_stale_records` (champion jobs not verified within `recheck.employmentMonths`, Deployed stages with no evidence newer than `recheck.stageMonths`). Rules `rule_version 'recheck'`, `'priority'`; helper `rule_param_int`.

**Allowed imports:** `@/shared/*`, `@/modules/claims` (fact sentences, vocab), `@/modules/leads` (`LeadMissingPart`), `@/modules/leads/server` (`getLeadsPage`, `getAccountLead`, the 9.12 standings), `@/modules/accounts` (agency type words), `@/modules/bids` (Bid/No-Bid actions in the Signals tender drawer), `@/modules/admin/server` (user names), `@/modules/crm/server` (`listHiddenCrmAccountIds`: CRM hide-by-default applies to signals, QA 11 Nov 2026), `@/modules/extraction` + `/server` (`QuoteTranslate`, `WriteNowButton` in the drawer). Others import `@/modules/recommendations` (rules) or `@/modules/recommendations/server` (queries, panels).

**Rules (pure, tested in `rules/recommendations.test.ts`):**
- `priorityFor` (`rules/priority.ts`): High = Tier 1/2, ≤ 1 qualification criterion missing, a buying signal within `highSignalDays` (30); Medium = Tier 1/2 or a signal within `mediumSignalDays` (90); else Low. No new score. Recency counts facts (incl. `waiver`), pending AI suggestions, tender notices and Certificates of Waiver (`RECENCY_KINDS`); events, research runs, warm introductions and stale records show on the timeline but do not count.
- `nextBestAction` (`rules/next-action.ts`): first that applies: write the Champion Brief → Qualify → Bid/No-Bid decision → Review suggestions → Verify contact → Research: Find dock evidence → Research: Find who leads → Set the agency type. Each is an existing screen.

**Server** (`server/queries.ts`): `getPriorityAccounts(limit)` (Tier 1/2 accounts plus any with a signal in the medium window; criteria from the Leads page standings, else from the profile; Low not shown, counted), `getAccountTimeline(accountId, name)`, `getStaleRecords()`, `signalLine` (one plain line + link per signal). Panels (`ui/panels.tsx`): `PriorityAccountsSection` and `StaleRecordsSection` (Inbox), `AccountSignalsPanel` (account page). Words: `PRIORITY_WORDS`.

**Never:** a recommendation changes nothing by itself; pending suggestions and tender notices never count as proof; no job and no AI acts on a recommendation.

**Verify:** `npx vitest run src/modules/recommendations`; `RUN_DB_TESTS=1 npx vitest run tests/db/p11b-stale-priority.test.ts`.

**3 Nov 2026 (S-local-26):** `nextBestAction` gains `verify_vendor` ("Verify dock vendor") before `find_dock` when the account has no Proven DJI dock but has a live dock fact whose vendor is Unknown (`unknownVendorDock`, read from `claim` in `getPriorityAccounts`).

**V7-3 Signals (10 Nov 2026, S-local-35, rule 9.15).** Tables owned: `account_change`, `account_derived_snapshot`, `signal_summary` (AI line, empty until V7-10). View `v_signal` (one row per signal: facts via `v_account_timeline` → New dock / Competitor / Money / Waiver / Check needed (sources disagree); tender and waiver records matched or "(not matched)" = Pending review; stage moves from `account_change`; Champion / Decision maker joins and leaves; events and meetings). Priority columns `priority_rule` / `priority` = `rules/signal-priority.ts` (`signalPriority`, `capPriority`; params `rule_version 'signal_priority'` recentDays 30, tenderDays 30, waiverDays 90, cap 10). Server: `getSignalsPage`, `getSignal` (drawer, next best action), `signalsCsv`, `listAccountChanges(accountId)` (account History tab). UI `ui/signals-view.tsx` (`SignalsView`: quick views, filters, table, drawer `?signal=<key>`, tender drawer with `ui/bid-decision.tsx` on `create_bid` / `advance_bid`). Route `/signals`, export `/signals/export`. Nightly job `server/detect-changes.ts` → `POST /api/jobs/detect-changes` (JOB_SECRET, `job_begin` lock + switch `detect_changes`, retries): account priority (profile-based 9.12 criteria) → `detect_account_changes` → `write_notifications` (S-local-36). Schedule it nightly with the Railway cron like the other job routes. (The only pg_cron job is the pure-SQL `read-model` refresh, S-local-48.)
**Verify (V7-3):** `npx vitest run src/modules/recommendations`; `RUN_DB_TESTS=1 npx vitest run tests/db/s-local-35-36-signals.test.ts` (parity on every v_signal row + QS scenario).

## V7-11a (10 Nov 2026)
- `PriorityAccountsList` / `StaleRecordsList` in the kit; the unused `BuyingSignalsList` and `AccountSignalsPanel` are deleted.

## S-local-48 read model (12 Nov 2026)
- **`v_signal` and `v_account_timeline` are precomputed.** They read `private.mv_signal` / `private.mv_account_timeline`, rebuilt by `refresh_read_model()`. pg_cron `read-model` runs every 20 s and rebuilds when due: a person's change after max(30 s, 2 × last build), other changes after max(3 min, 4 × last build), always after 10 min. `nav_counts()` reads `private.mv_nav_counts` the same way.
- **To change the logic, edit `v_signal_live` / `v_account_timeline_live` / `nav_counts_live()`, never the gated views**, and end the migration with `select public.refresh_read_model(true);`.
- **Freshness:** a person's own change shows within about 30–60 s. `detect-changes.ts` forces a refresh before it reads and before `write_notifications`; a forced refresh waits for a running one.
- **Dashboard:** `getPrioritySignals(scope, limit)` reads only Priority rows (rule 9.15's cap looks only at those) and builds the drawer details in one batch (`buildDetails`, `nextForMany`); `getSignal` uses the same builder.
- **Verify:** `npm run perf:queries`; `RUN_DB_TESTS=1 npx vitest run tests/db/s-local-48-read-model.test.ts`.

## Scheduled (18 Nov 2026, remediation plan Phase 2, S-local-66)
- `runDetectChangesJob` now runs in the radar worker's `changes` lane: right after each `account_scoring` run that is newer than its last success, else every `rule_version 'radar'.jobCadenceHours.detectChanges` (24) h; its switch `detect_changes` is read before `job_begin`. Before this nothing called `POST /api/jobs/detect-changes` (last run 10 Nov). First lane run on dev 18 Nov 2026: 6,211 changes, 25 notifications.

## S-local-77 (19 Nov 2026): when it happened, not when we saved it (remediation plan Phase 5 items 3 and 4)
- **Account priority:** `server/priority-inputs.ts` `accountPriorities(db, params, now)` is the one computation for Priority accounts and the `detect_changes` job: 9.12 parts from `v_lead_standing` (`readLeadStandings`), newest buying signal by `latestSignalOn` (rules/priority.ts: a fact's `detail.happenedOn` = stated event date, else first proof page's publish date; a tender notice's `publishedOn`; a waiver's `issuedOn`). **AI suggestions pending review never count**; undated rows and dates after today never count (`daysSince` returns null for the future). Every source is read in full pages (no 10,000 / 1,000 row cut); signal lines are read only for the rows shown.
- **Signal priority (9.15):** `v_signal_live` dates `gainedAt` (new dock, expansion) by the happened date, never `claim.created_at`; `openedOn` = the notice's `published_on` only (the drawer's Published shows Not stated otherwise); every window ends today. TS twin `signalPriority` (`withinDays`), parity `tests/db/s-local-35-36-signals.test.ts` (adds a DJI dock accepted today but dated two years ago: not Priority).
- `v_account_timeline_live`: a fact's `occurred_at` is the happened date (save day only as a display fallback), so the Buying signals list and Signals sort by it.
- Not changed: Stage moved up still uses `account_change.at` (the day the derived Dock stage changed).

## S-local-95 (19 Nov 2026): page speed
- `loadRows` reads the hidden-CRM ids at the same time as the signal pages (was after them). Filtering, rule 9.15 `capPriority` and counts stay in TS.
- Dashboard chart: `getSignalsByWeek` reads RPC `signals_by_day(p_country, p_since, p_hidden_crm)` (reviewed signals per UTC day, hidden-CRM agencies left out) and buckets the weeks here, instead of reading the whole 15-month window.

## Decision 30 (23 Nov 2026): one table pattern
- Signals list: Account (frozen) · Date · Type · Description · Dock (`DockAtAccountCell` + `getDockSummaries` from `@/modules/accounts/server`) · Evidence.
