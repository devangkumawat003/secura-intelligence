# imports — spec

Source: owner decision 10 (30 Oct 2026) in `CLAUDE.md`, PRD FR-SRC-8, 10.4, FR-ACCT-7/9, data rules "Mentions before records" and matching, owner decision 6 (blocking).

| ID | Requirement |
| --- | --- |
| IMP-1 | `/imports/universe` takes one CSV (UTF-8, ≤ 5 MB, ≤ 5,000 rows) with columns `name`, `country` (two-letter code), and optional `agency_type` (closed list), `native_name`, `domain`, `region`, `source_list`. Header names are matched loosely (case, spaces, dashes). |
| IMP-2 | The file is read with a strict CSV reader (quotes, commas and line breaks inside quotes, BOM). Every row is checked; problems are shown per row in plain words. Repeated agencies (same name and country) are invalid. |
| IMP-3 | The upload is stored as one `import_batch` (kind `agency_list`) and one `import_row` per line, raw cells untouched, invalid rows included. |
| IMP-4 | Each valid row is matched: exact website, then exact name / native name / alias in the country, then similarity. ≥ 0.6 → Matches <agency> (n% alike or "same name/website"); 0.4–0.6 → Needs a decision; < 0.4 → New. Never-blocked names are skipped; Block-ed names need a decision. |
| IMP-5 | Preview: counts (New, Matches, Needs a decision, Invalid, Done), filter, search, 100 per page, in file order. |
| IMP-6 | Approve all, or a ticked selection: New rows become agencies through `create_account(p_import_row_id)` (+ agency type), Matches rows link to the agency we have (name kept as another spelling). Rows that need a decision are never approved in bulk. |
| IMP-7 | One row: Match / New (reason required when it looks like one we have) / Skip. |
| IMP-8 | A decided row is never decided again; one import row makes at most one account (DB unique index). |
| IMP-9 | Done-in-place summary: "Added 280 agencies, matched 20 existing, skipped 3." |
| IMP-10 | Every batch, rows added, check, decision and discard is written to `audit_log`; reasons are kept. |
| IMP-11 | An import can be thrown away; agencies already added stay. |

*Acceptance:* `rules/csv.test.ts`, `rules/universe-row.test.ts`, `rules/vocab.test.ts`, and `tests/db/p6d-universe-import.test.ts` (RLS, check states, approve creates/links, reason needed, duplicate approve refused, discard, audit, cleanup).
