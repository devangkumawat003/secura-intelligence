# V1 release checklist (P12)

PRD § 8 acceptance lines and the § 18 "V1 live" gate, each with what checks it today. **Covered** = an automated test proves it. **Dogfood** = a person checks it with the phase's dogfood list. **Open** = not covered yet. **N/A** = depends on something on hold. Updated 2 Nov 2026.

## How to run the whole release check

```bash
npm run check                  # typecheck + lint + unit tests (incl. NFR-9 client-import guard, job auth) + build
RUN_DB_TESTS=1 npx vitest run tests/db --no-file-parallelism   # RLS sweep, RPCs, rules ↔ SQL parity (one file at a time: the dev DB times out under parallel load)
npm run smoke:render           # every page renders, no sideways scroll, at 1440 and 390 px (dev server running)
npm run test:e2e               # AI-off end to end: saved page → facts → champion → lead → Ready brief, screens in a browser
npm run eval:gate              # the live reader prompt vs its recorded test-set score (needs the AI provider)
```

## PRD § 8 acceptance

| Area | Acceptance (PRD) | Status | Checked by |
| --- | --- | --- | --- |
| UNIV | The same agency imported in its native name and in English → one organisation, two aliases | Covered | `tests/db/p6d-universe-import.test.ts`, `p4-mentions-resolve.test.ts` (alias on match) |
| SRC | Ten copies of one press release → ten items, one shared origin, one independent source | Covered | `tests/db/confidence-parity.test.ts`, `p5-claims-signals.test.ts` (origin counted once) |
| SRC | A collector that hits its budget stops with `stopped: budget` | Covered | `tests/db/p9b-feeds.test.ts` (stop reasons) |
| SIG | No Confirmed claim without an evidence row with a quote | Covered | `tests/db/p5-claims-signals.test.ts`, `confidence-parity.test.ts` |
| SIG | An AI quote not on the saved page never reaches review | Covered | `extraction/rules/answer-check.test.ts`, `quote-check.test.ts` |
| SIG | An AI proposal cannot change confidence until a person accepts it | Covered | `tests/db/p6d-research.test.ts` (proposals are `research_answer`, not claims) |
| ACCT | Every account has `created_from_item_id` / `created_from_import_row_id`, or an admin with an audited reason | Covered | `tests/db/rpc-behaviour.test.ts` |
| CHAMP | A person with only a job title and no Confirmed claim cannot be a Candidate | Covered | `tests/db/p6a-people-champions.test.ts` |
| EVT | The same speaker list for 2025 and 2026 → one series, two editions, one person, two appearances | Covered | `tests/db/p9e-events.test.ts` |
| AIC | With all AI off, one case study goes from paste to a Ready brief | Covered (automated part) + Dogfood | `npm run test:e2e` (AI off, through the same RPCs as the screens, then the screens in a browser). Pasting the page and marking names by hand stays a dogfood step. |
| AIC | A prompt that scores lower on the test set fails the build | Covered locally | `npm run eval:gate`; `set_prompt_live` refuses (`tests/db/p11a-ai-quality.test.ts` for Kundli). No CI yet: the folder is not a git repo. |
| AIC | No AI proposal changes a confidence, status or lead until a person accepts it | Covered | P10a/P10b DB tests; the Researcher's write tools have no execute (`researcher/rules/write-tools.ts`) |

## PRD § 18 "V1 live" gate

| Gate item | Status | Note |
| --- | --- | --- |
| All V1 acceptance tests pass | Covered | The table above. |
| RLS policy tests pass | Covered | `tests/db/rls-sweep.test.ts` reads every table and view from the catalog (`rls_report`, S-local-24): RLS on, no anon/public policy, no anon privilege, anon reads nothing. 83 relations clean on 2 Nov 2026. |
| First briefs sent from the app | **N/A** | Outreach is on hold (owner decision 1). |
| Outcomes update automatically | **N/A** | Lead progress after Qualified is on hold (owner decision 1). |
| AI acceptance rate measured on live sources | Covered | Settings › AI › Monitoring (`v_ai_acceptance`, P11a). Needs real reviewing to have numbers. |
| Every collector under budget | Covered | Per-run and monthly budgets on feeds (P9b) and AI (`ai_budget`); Reports › AI and collectors shows cost. |
| The AI-off end-to-end test passes | Covered | `npm run test:e2e`. |
| Every live prompt passed the go-live gate | **Open** | reader-v1 scored lower on 2 Nov than on 31 Oct (drift: 9 overstated stages, 6 invented dates). A reader-v2 has to pass `eval:gate` before V1 live. The test set is 17 pages / 6 agencies, short of the 30 audited agencies CLAUDE.md asks for: owner audit work. |

## NFR-9 security checklist

| Item | Status | Checked by |
| --- | --- | --- |
| Auth on every page | Covered | `src/proxy.ts` sends signed-out requests to sign-in; every query calls `requireUser()`; RLS (sweep test) |
| Job routes need the secret, compared in constant time | Covered | `src/shared/job-auth.ts` on all 7 `/api/jobs/*` routes; `src/shared/job-auth.test.ts` |
| Webhook secret | N/A | No webhook: Lemlist is on hold |
| Service role and server env never in a client bundle | Covered | `tests/security/client-imports.test.ts` (every `"use client"` file) |
| Lists paged, never silently cut at 1000 rows (NFR-12) | Covered where it could exceed 1000 | `src/shared/paging.ts` `selectAll` in leads, collectors, CRM, accounts grouping, priority, reports (`paging.test.ts`) |

## Known open items at P12

- **Speed:** `v_account_timeline` over 90 days takes about 2 s on dev (mostly `v_tender_list`), and `match_crm_links` hits the statement timeout on the dev data (2 P6c DB tests fail on it). Neither blocks a screen, but both need a look before production volumes.
- **Dev state:** the `feed_news` and `feed_agency_site` switches were turned on in dev on 31 Oct 2026 (one P9b DB test assumes they are off). CLAUDE.md says they stay off until the owner records the fetching direction (NFR-6).
- **Accessibility:** no automated axe pass (the package is not installed); the smoke checks overflow and the e2e checks for browser errors only.
