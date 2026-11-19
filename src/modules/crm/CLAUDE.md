# Module: crm

**Purpose:** warm paths from Secura's own CRM (Argus), read-only: who already trusts Secura and is provably linked to a target agency or one of its people. Suggestions only; a person clicks **Use as way in** or **Not useful**. Owner decision 8 (30 Oct 2026), S-local-10, phase P6c. Full design and the (provisional) field map: [docs/design/crm-sync.md](../../../docs/design/crm-sync.md).

**FR / rules:** 9.9 (live customers / open deals suppressed), 9.10 Q5 (`path_in`), FR-ACCT-7/8 (no record created by a job), FR-CHAMP-6 (checked ≤ 12 months), NFR-4 (work fields only), NFR-6 (no LinkedIn), PRD 12 / G.7 (job rules).

**Tables owned:** `crm_link`, `warm_path`, `crm_system` (S-local-15: per-CRM lead policy + hide by default; `set_crm_policy`). **Writes through accounts-owned RPCs:** `set_reference_ok` (`account_dfr_profile.reference_ok`), `use_warm_path` (`account_dfr_profile.path_in`), `sync_crm_suppression` (`suppression`, source `crm:argus`). **Uses admin-owned:** `job_switch` (`set_job_switch`), `job_begin` / `job_finish` (`job_run`). Migration `20261030190000_p6c_crm_warm_paths.sql`.

**Allowed imports:** `@/shared/*`, `@/modules/admin/server` (`listAppUsers` for names). Others use `@/modules/crm` (client-safe: vocab, words, the rule, the Argus map, `WayInChip`) or `@/modules/crm/server` (queries, actions, panels, `runCrmSync`, `refreshAllWarmPaths`).

**Hard rules (never break):**
- Automation never sets `path_in`; only `use_warm_path`, clicked by a person, does.
- The way in never adds SCUBA points.
- CRM data never goes into an AI prompt.
- No LinkedIn connections. Only work fields (name, work email, title, company, domain, country, region, manager).
- The sync never creates an account or person, and **CRM names never go to To do** (owner, 31 Oct 2026): `match_crm_links` links by exact website or exact name/alias; a similar name is a *candidate* confirmed on the account page (`confirm_crm_link` / `reject_crm_link`, final for automation); contacts link only by exact work email. The P6c `secura://crm` + `add_mention` path is retired (columns kept).
- **Two CRMs** (`CRM_SYSTEMS`): Argus (`ARGUS_*`) and FlytForce (`FLYTFORCE_*`), each with its own job (`jobFor`), suppression source (`suppressionSourceFor`), switch and policy row. FlytForce's vendor key has write tools; production uses a `vendor_readonly` token.
- **Lead policy** (`rules/suppression-policy.ts`, tested): `won_and_open` / `deals_and_leads` / `all` → suppression reason customer / open_deal / `other_crm`. Partners and contacts never suppress.
- **Hide in every list:** `hiddenCrmSystems()` / `listHiddenCrmAccountIds()` (server) + `HiddenCrmLine` (client) are used by the accounts list (`v_dfr_account_profile.crm_systems`), the champions list (`agency_account_id not in …`) and To do › Agencies with changes (`v_review_queue.crm_systems`); `?showCrm=1` shows them, `?crm=` filters the accounts list. `CrmChips` marks "In FlytForce".
- `ARGUS_API_KEY` lives only in server env. The sync refuses nothing else; with no key/URL (and no fixture) the mode is `off` and the app works as before.

## Layout

- `rules/vocab.ts`: `LINK_TYPES`, `PATH_STRENGTHS`, `WARM_PATH_STATUSES`, `CRM_KINDS`, `CRM_STATUSES`, `WAY_INS`; `warmPathParamsSchema` + `DEFAULT_WARM_PATH_PARAMS` (rule_version `warm_path_weights`); words on screen (`WAY_IN_WORDS`, `LINK_TYPE_WORDS`, `STRENGTH_WORDS`, …).
- `rules/warm-paths.ts` (pure, `warm-paths.test.ts` table-driven): `suggestWarmPaths(input, params, today)`; `checkedRecently`; `bestStrength`. Gates: live customer **and** `referenceOk` for customer-based links; live partner for `partner_selling`; a person's current job checked within `verifiedMonths`; nearby = same country and region, no references gate.
- `rules/flytforce-map.ts` (pure, tested): `companyFromFlytForce(raw, dealFacts)`, `partnerFromFlytForce`, `inboundCompanyFromLead` (company fields only), `contactFromFlytForce` (live rows only), `dealFromFlytForce`, `statusFromDeals` + `FLYTFORCE_STAGE_MAP`.
- `rules/argus-map.ts` (pure, tested): `companyFromArgus`, `contactFromArgus`, `ARGUS_KIND_MAP`, `ARGUS_STATUS_MAP`, `normaliseDomain`, `normaliseCountry`, `crmFixtureSchema`. **Provisional until step 0 is done.**
- `server/mcp-client.ts`: `McpClient` (JSON-RPC over HTTP; SSE or JSON answers; `callAll` paging), `rowsOfToolResult` (also prose-prefixed JSON), `withRetry`.
- `server/systems.ts`: `crmSystemConfig(system)` / `listCrmSystems()` from env (fixture wins, then API, else off).
- `server/flytforce-client.ts`: `flytforceSource` (companies + partners + inbound leads, status from deals; contacts).
- `server/argus-client.ts`: `CrmSource` (Argus MCP or fixture), `McpClient` (JSON-RPC over HTTP, SSE or JSON answers, `mcp-session-id`), `crmSourceFromEnv`, `crmSyncMode`, `withRetry` (3×, backoff; no retry on 4xx except 429). **Step 0 finding (30 Oct 2026):** the Argus MCP has 27 support/feature-request tools and no account or contact listing; the sync needs `list_accounts` / `list_contacts` from the Argus owner and fails with a clear message until then. Dogfood on the fixture.
- `server/sync.ts`: `runCrmSync({ system, trigger })` → `{ system, outcome: off | disabled | already_running | succeeded | failed }`, `runAllCrmSyncs(trigger)`. Steps in docs/design/crm-sync.md.
- `server/warm-paths.ts`: `loadWarmPathRule`, `computeAllWarmPaths` (loads accounts, profiles, links, jobs, relationships, memberships, appearances once; runs the rule per agency), `refreshAllWarmPaths(db)` (five `refresh_warm_paths` calls in parallel; works with the service role or a user's client).
- `server/queries.ts`: `getWaysIn(accountId)` (paths, CRM rows `links`, `candidates`, `reference`, `hasProfile`), `getIntroducers(personId)`, `getCrmSyncStatus()` (one per CRM), `hiddenCrmSystems()`, `listHiddenCrmAccountIds()`.
- `server/actions.ts`: `applyWarmPathAction`, `dismissWarmPathAction` (reason ≥ 3), `setReferenceOkAction`, `syncNowAction` + `setCrmSyncSwitchAction` (approver/admin only; the RPC checks `collector.manage` too), `recheckWarmPathsAction`. Plain errors; the client calls `router.refresh()`.
- `ui/`: `WayInChip`, `CrmChips`, `HiddenCrmLine` (client-safe, exported from the index), `WaysInCard` (+ CRM lines, candidates, `WarmPathRow`), `IntroducersView`, `CrmSyncSettingsView` (Settings › Integrations › CRM, `/settings/integrations`: one card per CRM with Read-only badge, Sync enabled switch, Last synced, Sync now, Synced records and Matching key figures, Exclude from leads select, Hide from lists switch; "How CRM sync works" collapsed; Recalculate warm introductions), `panels.tsx`.
- Route: `src/app/api/jobs/crm-sync/route.ts` (POST, `Authorization: Bearer $JOB_SECRET`, optional `?system=`).

## Where it shows

Account page masthead chip + **Ways in** card (accounts `panels.tsx`); person page **Who can introduce them** (people `panels.tsx`); accounts list **Way in** column + filter (`v_dfr_account_profile.way_in`); Settings › **CRM sync**.

**Verify:** `npx vitest run src/modules/crm`; DB: `RUN_DB_TESTS=1 npx vitest run tests/db/p6c-crm.test.ts`. Dogfood: Argus on `ARGUS_FIXTURE_FILE=scripts/seed/crm-fixture.example.json`, FlytForce live (`FLYTFORCE_MCP_URL` + key in `.env.local`), then Settings › CRM sync › Sync now. Migrations `20261030190000` (P6c), `20261031100000` (S-local-15), `20261031110000`–`20261031130000` (`match_crm_links`: no cap, incremental via `matched_at`, inlined similarity because `top_account_matches` checks `authorize()` and is empty for the service role).

## V7-11a (10 Nov 2026)
- Deleted unused Blade UI: `WaysInCard`/`WaysInPanel`, `IntroducersView`/`IntroducersPanel`, `WayInChip`, `CrmChips`. `HiddenCrmLine` and Settings › Integrations (`CrmSyncSettingsView`) are in the kit.

## S-local-82 (19 Nov 2026, owner decision): FlytForce calls and notes as sources (Primary since S-local-85)
S-local-85 (owner, 19 Nov 2026): "one FlytForce record is enough, it makes a fact verified": the items are **Primary** (never the agency's own page). Items saved Strong before were re-tiered by `correct_crm_record_tiers` (`scripts/dev/crm-records-primary.mts`).
Exception to "CRM data never goes into an AI prompt": the words of FlytForce **calls, meetings and deal notes** (never emails) are saved as sources (Primary, S-local-85) and the page reader reads them, for agency facts and job roles only. CRM status, deal stage, suppression and warm-path data still never reach a prompt.
- **Allowed imports** add `@/modules/evidence/server` (`saveCrmRecordSource`, `crmRecordHash`; loaded with a dynamic import in `server/crm-records.ts`, no cycle at module load).
- **Table owned:** `crm_record_item` (which record a saved item is, and the account hint = the account its company is linked to). RPC `save_crm_record` (service role only).
- `rules/crm-records.ts` (pure, `crm-records.test.ts`): the FlytForce shapes (`get_account_meetings`, `list_notes`), kinds `call` / `note` and types (`CRM_RECORD_TYPES`, words `CRM_RECORD_TYPE_WORDS`: Call transcript, Meeting notes, Call, Note); **emails dropped** (`isEmailRecord`), machine-made "Auto-created from …" notes dropped, a "[Signal]" summary within a day of a saved call dropped (`companyRecords`), `scrubContactDetails` / `hasContactDetails`, `crmRecordText`, `crmRecordAddress`, `dealNeedsFetch` (cursor), `recordNeedsSave`.
- `server/crm-records.ts` › `runCrmRecordsSync({ trigger, companyIds?, full?, db? })`: job `crm_calls` (`withJob`: switch, lock, job_run; note starts "all agencies" for a full run, the only kind of run that is a cursor). Companies linked to **agency** accounts (not gone); `list_deals` once; per company `get_account_meetings` and `list_notes` for deals with activity since the cursor; ~200 ms between calls; never `get_account_emails`. The suppress policy is for leads only and never stops reading.
- Radar lane `crmcalls` (24 h, after the job's last success); dev `scripts/dev/crm-calls.mts [--company <id> …] [--full]`.
