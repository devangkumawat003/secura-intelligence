# Module: recommendations

**Purpose:** Priority accounts, Buying signals and Stale records (owner decision 14, P11b). The app **recommends**; a person clicks every action. Nothing here writes.

**FR / rules:** PRD principle 4 (every claim has an owner and a next action), 9.5 (freshness), 9.12 (qualification criteria), FR-CHAMP-6 / journey 6.4 (still in role), owner decision 7 (SCUBA tier), owner decision 14.

**Tables owned:** none. **Views (S-local-23b, migration `20261102120000_p11b_stale_priority.sql`):** `v_account_timeline` (one row per buying signal: accepted facts, AI suggestions pending review per page, tender notices, warm introductions, research runs, stale records; P9e adds events (origin `event`), P9d waivers (`waiver_record`, origin `integration`); `origin` says what counts as proof: only `fact`), `v_stale_records` (champion jobs not verified within `recheck.employmentMonths`, Deployed stages with no evidence newer than `recheck.stageMonths`). Rules `rule_version 'recheck'`, `'priority'`; helper `rule_param_int`.

**Allowed imports:** `@/shared/*`, `@/modules/claims` (fact sentences, vocab), `@/modules/leads` (`LeadMissingPart`), `@/modules/leads/server` (`getLeadsPage`, the 9.12 standings). Others import `@/modules/recommendations` (rules) or `@/modules/recommendations/server` (queries, panels).

**Rules (pure, tested in `rules/recommendations.test.ts`):**
- `priorityFor` (`rules/priority.ts`): High = Tier 1/2, ≤ 1 qualification criterion missing, a buying signal within `highSignalDays` (30); Medium = Tier 1/2 or a signal within `mediumSignalDays` (90); else Low. No new score. Recency counts facts (incl. `waiver`), pending AI suggestions, tender notices and Certificates of Waiver (`RECENCY_KINDS`); events, research runs, warm introductions and stale records show on the timeline but do not count.
- `nextBestAction` (`rules/next-action.ts`): first that applies: write the Champion Brief → Qualify → Bid/No-Bid decision → Review suggestions → Verify contact → Research: Find dock evidence → Research: Find who leads → Set the agency type. Each is an existing screen.

**Server** (`server/queries.ts`): `getPriorityAccounts(limit)` (Tier 1/2 accounts plus any with a signal in the medium window; criteria from the Leads page standings, else from the profile; Low not shown, counted), `getAccountTimeline(accountId, name)`, `getStaleRecords()`, `signalLine` (one plain line + link per signal). Panels (`ui/panels.tsx`): `PriorityAccountsSection` and `StaleRecordsSection` (Inbox), `AccountSignalsPanel` (account page). Words: `PRIORITY_WORDS`.

**Never:** a recommendation changes nothing by itself; pending suggestions and tender notices never count as proof; no job and no AI acts on a recommendation.

**Verify:** `npx vitest run src/modules/recommendations`; `RUN_DB_TESTS=1 npx vitest run tests/db/p11b-stale-priority.test.ts`.

**3 Nov 2026 (S-local-26):** `nextBestAction` gains `verify_vendor` ("Verify dock vendor") before `find_dock` when the account has no Proven DJI dock but has a live dock fact whose vendor is Unknown (`unknownVendorDock`, read from `claim` in `getPriorityAccounts`).
