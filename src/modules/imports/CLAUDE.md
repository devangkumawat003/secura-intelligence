# Module: imports

**Purpose:** the universe of agencies (owner decision 10, 30 Oct 2026; PRD FR-SRC-8, 10.4). A person uploads a CSV of agencies; every row is stored raw, checked, matched against the agencies we have, and only becomes an agency when a person approves it. New agencies start as "Not researched yet" (`account.research_status` default).

**Tables owned:** `import_batch`, `import_row` (P3 migration `20261029140200_p3_3_ingestion_events.sql`), plus columns `import_row.parsed / match_account_id / match_score / match_kind / blocked_by_id / account_id / decided_by / decided_at / decision_reason`, views `v_import_row` (with `preview_state`) and `v_import_batch` (counts), and the unique index `account_one_per_import_row` (migration `20261030170000_p6d_universe_import.sql`).

**Flow:** upload (`create_import_batch` → `add_import_rows` in chunks of 500, invalid rows kept with their problem) → check (`check_import_rows`, 250 rows a call, until none left) → preview (100 per page, filters) → approve (`approve_import_rows` for New + Matches, all or a ticked selection; `decide_import_row` for one row: Match / New with a reason / Skip).

**Matching (in SQL, `import_match_row`):** exact website → exact name, native name or alias in the country → `top_account_matches`: ≥ 0.6 Matches, 0.4–0.6 Needs a decision, < 0.4 New. A Never-blocked name is skipped silently (counted); a Block-ed name needs a decision. Nothing is linked or created without a person.

**RPCs (writes, all `security definer`, `require_permission('evidence.write')`, audited, revoked from anon):**
- `create_import_batch(file_name, import_kind='agency_list', column_map)` → batch id
- `add_import_rows(batch_id, rows jsonb)` → rows added (only while `uploaded`; max 5,000 per batch)
- `check_import_rows(batch_id, limit=250)` → rows still unchecked (batch → `previewed` when 0)
- `decide_import_row(row_id, 'new'|'match'|'skip', account_id?, reason?)` → account id. New = `create_account(p_import_row_id => row)` + `set_dfr_profile` when an agency type is given; Match = alias(es) added (as written, native); a decided row raises hint `already_decided`; New on a Matches / Needs-a-decision row needs a reason (hint `reason_needed`); `create_account`'s `strong_match` still applies.
- `approve_import_rows(batch_id, row_ids?, limit=200)` → `(added, matched, to_review, remaining)`; a row that fails moves to Needs a decision.
- `discard_import_batch(batch_id, reason?)`.
- Internal (no client grant): `import_match_row`, `import_finish_batch` (batch → `approved` when every valid row is decided).

**Code:**
- `rules/csv.ts`: `parseCsv` (RFC 4180, BOM, quotes, CRLF; plain-words errors). `rules/universe-row.ts`: columns, `checkUniverseRow` (Zod, plain words), `checkUniverseFile` (size, header, ≤ 5,000 rows, duplicates in the file). `rules/vocab.ts`: preview states/filters, `matchWords` ("92% alike"), `summaryWords` ("Added 280 agencies, matched 20 existing, skipped 3.").
- `server/queries.ts`: `listUniverseImports`, `getUniverseImport`, `listImportRows` (100 per page), `parseImportRowParams` (`?show=&q=&page=`).
- `server/actions.ts` (`"use server"`): `uploadUniverseAction(FormData)`, `checkImportRowsAction`, `approveImportRowsAction`, `decideImportRowAction`, `discardImportAction`. Zod, plain errors, typed results; the client refreshes.
- `server/panels.tsx`: `UniverseImportPanel` (`/imports/universe`), `UniverseBatchPanel` (`/imports/universe/[batchId]`), `ImportsSkeleton`.
- `ui/upload-view.tsx`, `ui/batch-view.tsx`, `ui/settings-link.tsx` (`ImportsSettingsList`: Settings › Imports, `/settings/imports`, one row per import with its button; both import pages link back to it).

**Seed:** `scripts/seed/make-universe-csv.ts` writes `scripts/seed/universe-303.csv` from the owner's dashboard data (read-only). The owner uploads it; nothing is written to the database by the script.

**Entries:** `@/modules/imports` (client-safe rules and types), `@/modules/imports/server` (queries, actions, panels, `ImportsSettingsList`).

**Allowed imports:** `@/shared/*`, `@/modules/accounts` (`AGENCY_TYPES`, `AGENCY_TYPE_LABELS`), `@/modules/extraction` (the answer format and checker, P9a), `@/modules/evidence/server` (`saveWebSource`, `addMention`, P9a).

**Words:** kept in `rules/vocab.ts` for now (move to `src/shared/ui/words.ts` when that file is next edited). Never show ids, scores as decimals, or rule numbers.

**Verify:** `npx vitest run src/modules/imports`, then `RUN_DB_TESTS=1 npx vitest run tests/db/p6d-universe-import.test.ts`.

**Known gaps:** `create_account(p_import_row_id => …)` called directly does not check that the row was approved here (the unique index still allows only one account per row). Import mentions are not created (rows are matched directly), so imported names never flood To do › Match names.

## Research import (P9a, owner decision 10 step 2)

`/imports/research` (Settings › Import research). A JSON file in the **answer format** (`@/modules/extraction` › `answerFileSchema`: one set, a list, or `{ sets }`; schema at `/imports/research/schema`) → `importResearchAction(FormData)` (`server/research-actions.ts`), per set:
1. every page the set refers to is saved through `saveWebSource` (publisher from `pages[]`, default weak); a page that cannot be fetched is reported, its answers refused as "its page could not be saved or read";
2. `checkAnswerSet` runs the grounding checks against the saved text (words on the page, value inside the words, stage wording, dates with a year, people named); refused rows carry `ANSWER_REJECT_WORDS` and are never stored;
3. the agency's `nameWords` are marked on its page once (`addMention`, reused if already marked): an existing agency links by exact website or name; otherwise the set is "Agency not matched yet" and waits in To do › New agencies — **nothing is created**;
4. people are matched by exact name (`top_person_matches` ≥ 0.99 at the agency), else marked on their page and left for Match names; their rows are refused "the person is not matched yet" until then;
5. passing rows → `propose_answer` (origin import, group key `import:<account>:<group>`); the same row twice is one proposal.
Result: `ResearchImportResult` (`server/research-types.ts`), shown in place by `ui/research-view.tsx` (`ResearchUploadCard`, `ResearchFormatCard`, `ResearchImportHeader`). No table of its own: `research_answer` rows (origin import) and `audit_log` are the trail.

**Seed ↔ import:** `scripts/seed/real/to-answer-sets.ts` turns `real-data.json` into answer sets; the six audited agencies import with zero refusals, a doctored file (a city not in the words, words not on the page, a wrong date) is refused row by row.

**Verify:** `npx vitest run src/modules/extraction/rules/answer-check.test.ts`; `npm run smoke:render` covers `/imports/research`.

**Decision 30 (23 Nov 2026):** the import batch table (`ui/batch-view.tsx`) is a kit `DataTable`; the tick (44 px), Line (72 px) and Agency columns are frozen; native name and details as `CellSub`. Select all, Match / New / Skip unchanged.
