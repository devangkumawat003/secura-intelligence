# Module: checks

**Purpose:** the nightly data checks (S-local-65, remediation plan Phase 2 item 1). Twenty questions that should have no answer (dock facts with no dock word, unmatched CRM customers, overdue watches, stuck AI runs …). A job runs them once a day; what each finds is listed in the Review queue › **Data quality** for a person to fix. Checks only read; they never change a record.

**Tables owned:** `data_check` (one row per check). **Rule:** `rule_version 'data_checks'` (sample size, thresholds, tender form-label patterns). **Job:** `data_checks` (switch in `job_switch`). Migrations `20261119010000_s_local_65_data_checks.sql`, `20261119011000_s_local_65_duplicate_by_month.sql`.

**RPCs:** `run_data_check(key, params)` (the 16 SQL checks; the SELECTs live in `data_check_sql(key)`), `record_data_check(key, count, sample, error)` (the 4 TS checks). Service role or `collector.manage`; each only takes its own kind of key; audited when the count changes or a check fails. A failing SQL check stores its error and returns null.

**One definition per list:** checks whose word list or rule lives only in TS run in the job (`rules/ts-checks.ts`): dock words = claims `dockWordsIn`; dock makers = `@/shared/dock-models` + claims `KNOWN_DOCK_VENDORS` (service companies flagged, Unknown allowed); future words = claims `futureIntentPhrases`; overdue watches = collectors `radarDueLists` (band and cadence from `rule_version 'radar'`). Test-data markers = `rules/test-data.ts`, also used by `scripts/dev/remove-test-data.ts`.

**Files:** `rules/catalog.ts` (the 20 keys, step, sql/ts; hit shape `{kind, id, account_id, label, detail}`, `hitHref`, `parseSample`, `takeSample`, params), `rules/ts-checks.ts`, `rules/test-data.ts`, `server/job.ts` (`runDataChecksJob(db)`), `server/queries.ts` (`listDataChecks`, `countDataCheckIssues`), `ui/data-quality.tsx` (`DataQualityTable`, drawer with up to 50 rows, each linked).

**Run:** radar worker lane `checks` (`scripts/radar/worker.mts`; once per 24 h; only on `job_begin` outcome `started`); by hand `npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/radar/run-data-checks.mts`.

**Words:** `DATA_CHECK_WORDS` (`src/shared/ui/words-checks.ts`, re-exported from `words.ts`). "Data quality" and "Issues" follow HubSpot's Data Quality tool; titles are the remediation plan's.

**Allowed imports:** `@/shared/*`, `@/modules/claims` (word rules), `@/modules/collectors/server` (`loadRadarParams`, `radarDueLists`). Others use `@/modules/checks` (catalog, pure rules, markers) or `@/modules/checks/server` (job, reads, `DataQualityTable`); the todo module's Review queue composes the tab.

**Adding a check:** a row in the migration's seed + CHECK on `node`, a branch in `data_check_sql` (or a TS rule + `record_data_check`), the catalog entry, its title and plain description in `DATA_CHECK_WORDS`. Each SQL check must finish well under 8 s on dev (`explain analyze`).

**Verify:** `npx vitest run src/modules/checks`; DB: `RUN_DB_TESTS=1 npx vitest run tests/db/s-local-65-data-checks.test.ts`.
