# Remediation plan Phase 6: guardrails so the same bugs don't come back (19 Nov 2026)

Five patterns from the audit, each now caught by a lint rule, a shared helper or a database test.
Schema changes: S-local-83, S-local-84, S-local-87 (applied to dev, `db:types` run). Nothing committed.

## Lint rules (`eslint-rules/secura.mjs`, wired in `eslint.config.mjs` for `src/**` and `scripts/**`, tests excluded)

| Rule | Pattern | Found when switched on | Fixed | Frozen in baseline |
| --- | --- | --- | --- | --- |
| `secura/no-limit-over-max-rows` | P1 `.limit(n)`, n > 1000 (PostgREST cuts at 1000 in silence) | 35 (22 src, 13 scripts) | 22 (all of src) | 13 (scripts/research only) |
| `secura/in-list-chunked` | P1 `.in(col, <run-time list>)` outside `selectIn` / `inChunks` / an explicit chunk | 197 | 10 | 187 (126 src, 61 scripts) |
| `secura/select-all-ordered` | P1 `selectAll` / `selectIn` not ordered, or last order not a unique key | 10 | 10 | 0 |
| `secura/db-error-checked` | P2 awaited `.from()` / `.rpc()` whose `error` is never read | 491 | 30 (in code the refactors rewrote) | 461 (227 src, 234 scripts) |
| `secura/no-swallowed-db-error` | P2 `.catch(() => null/[]/{})` on a DB read; Zod `.catch(value)` in a row schema (snake_case keys) | 42 (5 were AI / file reads, dropped by narrowing the rule) | 0 by the rule (getAccountScore's swallow fixed, see P2) | 37 (34 src, 3 scripts) |
| `secura/job-begin-via-with-job` | P4 `rpc("job_begin" / "job_finish")` outside `src/shared/jobs.ts` | 25 (9 callers) | 22 (8 callers) | 0; allow-listed `crm/server/sync.ts` (CRM work in progress, TODO in the config) |

**Baseline:** `eslint-suppressions.json` (ESLint bulk suppressions, 182 files). New code fails; a frozen site may only get
better. `npm run lint` passes `--pass-on-unpruned-suppressions` so other sessions fixing a site are not blocked;
`npm run lint:prune` drops fixed entries. Biggest baselined files: db-error `collectors/server/research.ts` 19,
`briefs/server/queries.ts` 15, `collectors/server/runner.ts` 10, `save.ts` 10; in-list `scripts/seed/lib.ts` 33,
`search/server/indexer.ts` 10. Why baseline rather than fix: 650 sites, most in read paths where a fix means
choosing per site between throw and an explicit empty state; doing that blind across 140 files that other sessions
are editing today would have been riskier than the bug.

Rule tests: `tests/scripts/eslint-guardrails.test.ts` (41 cases, RuleTester).

## P1: one paging helper (`src/shared/paging.ts`)

- `selectAll` refuses (throws) a query builder with no `order` on its first page; the lint rule checks the last order is a key.
- New `selectIn(values, (chunk, from, to) => query)` (chunks of 150, each paged) and `inChunks`; `chunks`. The local
  `inChunks` copies in leads and auto-accept queries and events' `readAll` now use the shared ones (`readAll` used to stop at 10,000 in silence; now fails loudly past it).
- **Real truncation bugs fixed** (each was capped at 1,000 rows without a word): scoring inputs (facts and contacts of 200
  accounts per batch: accounts with many facts were scored on part of them), the account list's Evidence / Top contact
  columns, account Sources' matched names, country places, pending Auto-accept items, the Auto-accept account picker
  (oldest 1,000 suggestions only), undo-rate pause input (quality job and Settings card, now two counts), signals' proof
  rows, research runs' suggestion counts and parked names, people-at-account candidates, verifier aliases. Reads that
  only ever sample (text translations, reader v1/v2 hint, register backfill) now say `.limit(1000)` with an order.
- Ties fixed: reports (4), accounts parent-candidates, lead suppression read, radar summary (2).

## P2: unchecked DB errors

Rules above. Removed swallow: `getAccountScore` no longer turns a bad / missing scoring row into defaults (the Score
card's error boundary shows it). New error checks where the refactor touched the code (ai_enabled, ai_switch,
detect_changes last run, register records, job_switch).

## P3: one loader per rule (`src/shared/rule-params.ts`)

`loadRuleParams(db, rule, schema, { defaults, missing })`: reads the live row (fails on a read error), deep-merges it
over the defaults, parses with the FULL schema and throws `RuleParamsError` (rule, version, fields) on a bad row.
`missing`: defaults (default) · `null` (rule off until its row exists) · `throw`.

Switched: `radar`, `pre_read`, `freshness`, `scoring` (new `scoringParamsSchema`; the shallow merge that gave NaN is
gone), `ai_budget` (schema moved to `extraction/rules/ai-budget.ts`; the quality job's second ai_budget read is gone:
`pauseAboveUndoRate` is in the schema), `media`, `priority` (one schema in `recommendations/rules/priority.ts`, used by
Priority accounts and detect_changes), `signal_priority`, `operator_classes`. The radar worker alerts (Slack) and naps
when its due list cannot be built, instead of crashing a lane. Live-row test: `tests/db/rule-params-live.test.ts`
(every switched rule's live dev row parses: 9/9).

Not switched (field-level fallbacks or deliberately "never throws"): `claim_key` (`parseFactJoinParams`, folds words),
`proof_quote` (reader path, documented never-throws), `country_priority` (per-field), `search`, `keywords`,
`source_tiers` (TS twin, parity-tested), the Settings card's undo-rate read.

**Rules coded in TS and SQL, and their parity tests:** confidence 9.1/9.2 (`confidence-parity`), stage v2 9.3
(`s-local-45-stage-v2`), claim key 9.4 (`s-local-67-fact-join`), freshness 9.5 (`v7-accounts`), Fit + Intent 9.7
(`s-local-56-fit-intent`), lead 9.12 incl. dock age and future-intent words (`p7-leads-briefs`, `s-local-34-lead-board`,
`s-local-64-lead-dock-age`, new `s-local-87-lead-dock-speed`), country priority 9.14 (`v7-markets`), signal priority
9.15 (`s-local-35-36-signals`), stale records (`p11b-stale-priority`), blocking (`p6b-blocking`), source tiers 9.1 v2
(`s-local-72`, `s-local-81`, `s-local-82`), feed cursor (`s-local-73`), job checks (`s-local-61`), outreach
(`s-local-37-39`), fact clean-up (`s-local-74`). **Added:** `tests/db/origin-parity.test.ts` (validateOriginLink = the
G.4 trigger; the "root with copies" case is SQL-only, the TS rule cannot see other rows). **Still without a DB parity
test:** `checkQuote` vs `add_evidence` (the SQL side normalises only; would need a saved snapshot in the test),
proof-quote boilerplate (TS vs migration list is checked in `proof-quote.test.ts`, not against the live row).

## P4: jobs start and finish in one place; the worker closes its runs (S-local-83)

- `job_run.heartbeat_at`, `job_heartbeat()`, `job_begin(p_job, p_stale_minutes, p_dead_minutes default 5)`: a run that
  beat and went silent for 5 minutes is failed as stale; rows that never beat keep the 60-minute rule.
- `src/shared/jobs.ts`: `beginJob` / `withJob` / `runAsJob` beat every minute (never past the stale limit) and register
  the run; `finishActiveRuns(reason)` closes them and aborts `jobsStopping`; `trackRun` for runners with their own RPC
  (feed runs). Long loops (reader, AI text, translations) stop between pages when `jobsStopping` is aborted.
- Migrated: reader (`runExtractJob`), AI text, Auto-accept, AI quality, drift, translations, detect_changes, search
  indexer, `run-data-checks.mts`; feed runs tracked. Allow-listed: CRM sync.
- `scripts/radar/worker.mts`: SIGTERM (launchd), a second Ctrl-C, an uncaught error / rejection → close every open run
  ("stopped: the radar worker got SIGTERM …"), exit. First Ctrl-C still finishes the current runs. The worker compiles
  (`tsc`); it picks the change up at its next launchd restart.

## P5: merge and Undo cover every table (S-local-84)

`merge_account` / `merge_person` / `merge_claim` v3 (list in `docs/schema-changes.md`). `merge_coverage()` +
`tests/db/merge-coverage.test.ts`: lists every FK to account / person / claim and every `accept_batch_id` table and fails
on any not handled and not exempted with a reason. Exempt: `account_derived_snapshot` (change detection's state of that
record), `claim_evidence_archive` (history). First run caught `crm_record_item` (S-local-82, added today by the CRM
session) → fixed in part 2. Behavioural: `merge-v2.test.ts` adds lead + Kundli version clash.

## Also

- **search_chunk → source_item FK index (S-local-72):** present; DB test cleanup ran without timeouts
  (`s-local-11-capture` + `p6d-research`, 23 s, 15 tests).
- **lead_dock_problem (S-local-87):** one regex per call instead of one per phrase per quote: 18 Verified DJI docks
  265 ms → 47 ms; `v_lead_standing` 25 ms. Same answers on every live dock / stage proof (parity test).

## Verification (19 Nov 2026)

- `npx tsc --noEmit`: clean except another session's `docs/research/logs/remediation-2026-11-19/phase7-eval/capture.mts`.
- `npm run lint`: my rules pass; 3 `no-explicit-any` errors remain in another session's `docs/research/logs/partners-2026-11-18/rest/*.mts`.
- `npx vitest run`: 176 files, 4,133 tests passed.
- DB (`RUN_DB_TESTS=1`): merge-coverage 4/4, merge-v2 7/7, rule-params-live 9/9, s-local-87 8/8, s-local-64 12/12,
  origin-parity 5/5, s-local-66, rls-sweep, rls-anon, p11a, s-local-11, p6d-research pass. `p9b-feeds` has 1 failure that
  is not from this work: it expects the news lane switched off by default, and `feed_news` is on in dev (owner decision 16).
