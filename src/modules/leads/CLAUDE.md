# Module: leads

**Purpose:** rule 9.12 (which agencies are lead candidates), the Leads page where the owner qualifies or disqualifies them (later phase), and lead progress after qualification.

**FR / rules:** 9.12 (lead qualification), 9.9 (an open lead suppresses the agency), FR-LOOP-1, FR-LOOP-4 (lead), FR-LOOP-5 (progress), FR-LOOP-6 (re-check, V2), 15.1 (funnel rows Dock confirmed, Lead, Pipeline entry). Schema: S-6 (status ladder) and S-7 (`dock_deployment` value) are **pending**; G.2 still says `new/accepted/rejected`.

**Tables owned (PRD 14.4):** `lead` (P7 migration `20261031160000_p7_leads_briefs.sql`). RPCs: `lead_gate` (internal), `qualify_lead`, `disqualify_lead`.

**Allowed imports:** `@/shared/*` and other modules' `index.ts` (`@/modules/claims`, `@/modules/champions`, and in the V7 server layer `@/modules/accounts` (agency type labels), `@/modules/crm` (CRM status words), `@/modules/recommendations` (`nextBestAction`)), plus `@/modules/admin/server` (user names) in the server layer. Rules take plain inputs from champions, people, accounts and claims; they never import those modules' internals. Others use `@/modules/leads`.

**Rules:**
- `leadCandidate()` only says an agency **meets** 9.12. A lead is created only when a person (the owner) qualifies it. No job and no AI creates, qualifies, disqualifies or progresses a lead.
- Has a DJI Dock: a **Confirmed** `dock_deployment` claim at the agency itself, vendor DJI (first word, any case). A parent body's dock never counts (S-local-30, 10 Nov 2026; `v_dfr_account_profile.parent_dji_dock_proven` is context only). The claim is the anchor (`first_signal_claim_id`, FR-LOOP-1).
- Approachable: champion Candidate+ (not Lost), a valid unsuppressed email, employment not ended and verified ≤ 12 months, agency not suppressed.
- The dock is in use and recent (S-local-64, owner 18 Nov 2026): `dockLiveProblem` → `dji_dock_not_live` (every supporting quote is worded as a plan, or the agency's Dock stage is known and not Pilot / Deployed / Expanded) or `dji_dock_too_old` (newest proof page's publish date, else the fact's event date, older than 24 months or missing). No Dock stage yet → the dock fact's own words decide. `leadCandidate` picks a passing dock, else shows the closest failing one (`shownDockClaimId`) with its key.
- Scores well enough: the agency's effective tier (Fit + Intent, rule 9.7 v2) is in `qualifyingTiers` (1 or 2). Tier 3 or no score → `missing` has `tier` (was `scuba_tier` until S-local-64). The caller passes `v_dfr_account_profile.tier`.
- Disqualify needs a reason from `DISQUALIFY_REASONS`; `other` needs a note.
- Progress is set **only from activity** (`progressFromActivity`), forward only, skipping allowed; never backwards. Pipeline entry and Disqualified are terminal.
- One open lead per account + program. `isOpenLead` = not Disqualified (assumption: a pipeline entry stays open and keeps suppressing).
- Thresholds come from `rule_version.params`: `'lead'` (`dockMaxMonths`, `dockStages`, `futureIntentPhrases`, S-local-64) and `'recheck'.employmentMonths` (`verifiedWithinMonths`); `server/queries.ts` `loadLeadParams` reads the live rows, the defaults here fill gaps. `dockVendors` stays the code default (owner decision 2).

**Verify:** `npx vitest run src/modules/leads` and `npx eslint src/modules/leads`.

**Owner decisions (29 Oct 2026):**
- Scope ends at **Qualified**. `rules/progress.ts` (Contacted → Pipeline entry) is kept but **on hold**. Don't wire it into the schema, UI or jobs.
- **DJI Docks only.** `COMPETITOR_DOCK_VENDORS` (Skydio, Flock Safety, BRINC, Axon) never qualify. Their agencies stay prospects.

## P7: the Leads page and the lead record (31 Oct 2026)

- **Server** (`server/queries.ts`): `getLeadsPage()` loads Tier 1/2 profiles, Proven `dock_deployment` facts (the agency's own), champions (not lost) with their emails and current job, `v_suppression_effective` and open leads, runs `leadCandidate` per agency and sorts into Qualified · Ready to qualify · Almost there (with `missing` in plain words from `LEAD_WORDS`) · Disqualified. `getAccountLead(accountId)` gives the same standing for one agency (account page › Lead card). Actions: `qualifyLeadAction({ accountId, championId, dockClaimId, note })`, `disqualifyLeadAction({ leadId, reason, note })`, each → the RPC, plain error from the hint (`tier`, `dock_claim`, `not_dji`, `dji_dock_not_live`, `dji_dock_too_old`, `champion`, `suppressed`, `open_lead`).
- **Database twin of 9.12:** `lead_gate` checks tier (`coalesce(fit_override, tier)` in 1/2), a Proven DJI dock fact of the agency itself (S-local-30), champion at this agency and not lost, no effective suppression; `qualify_lead` adds one open lead per account + program and `qualified_on`. The TS rule also checks the champion's email and the job's verification date, which the brief re-checks at Ready. Only people call these (`lead.qualify`); jobs and AI never do.
- **UI** (`ui/leads-view.tsx`): `LeadsView` (sections, Qualify modal with champion + dock fact choice, Disqualify modal), `AccountLeadCard`. Words from `LEAD_WORDS` only; no rule numbers on screen. Qualified leads link to "Write the Champion Brief" (`/briefs?create=<leadId>`) or to the brief.
- **Test:** `tests/db/p7-leads-briefs.test.ts` (gate refusals by hint, one open lead, disqualify + audit, anon).

## P11b (2 Nov 2026): freshness in the gate, lead re-check

- `lead_gate` (migration `20261102120000_p11b_stale_priority.sql`) also refuses a champion whose job ended (`employment_ended`) or was not verified within `recheck.employmentMonths` (`not_verified_recently`), so the database agrees with `checkApproachable`. Plain messages in `server/actions.ts`. Parity test: `tests/db/p11b-stale-priority.test.ts`.
- FR-LOOP-6 (pulled into V1 by owner decision 14): `LeadView.recheck` lists why an open lead is **Flagged** (dock fact no longer Proven, champion lost, champion's job stale from `v_stale_records`); shown on the lead row (`LEAD_WORDS.flagged`, `LEAD_WORDS.recheck`). Nothing changes the lead by itself.

## V7-4 (11 Nov 2026): Leads list, MQL, board (S-local-34)

- **Words:** `lead.status='qualified'` (any open lead) reads **MQL**. Screen words in `V7_LEAD_WORDS` (`src/shared/ui/words.ts`), copied from boards V7_Leads / V7_LeadsBoard.
- **View `v_lead_board`** (migration `20261111090000_s_local_34_lead_board.sql`, security_invoker, authenticated only): one row per account that is MQL, disqualified, a candidate or one step away (Tier 1/2, exactly one of Verified DJI dock / approachable champion missing). Columns `lead_state`, `missing` (TS `LeadMissingPart` values), `board_column` (researching · ready_to_contact · in_outreach · replied · meeting_booked · handed_to_sales · not_now; precedence handed_to_sales > in_outreach > ready_to_contact > not_now > researching). Replied and Meeting booked stay empty until lemlist is connected. Handed to sales = open FlytForce/Argus deal in `crm_link` (read-only).
- **Pure twin:** `rules/board-column.ts` (`leadState`, `boardColumn`) + table test; DB parity `tests/db/s-local-34-lead-board.test.ts` (seeded on country ZZ).
- **Permissions:** `20261111091000_s_local_34_qualify_approver_only.sql` removes `lead.qualify` from member (V7 plan › Permissions). Qualify / Disqualify buttons show only for approver/admin (`canQualifyLeads`); the RPCs refuse a member (42501).
- **Route** `/leads` (`server/v7-panels.tsx` `LeadsV7Panel`): List (default) and Board (`?view=board`). Quick views `view=mql|one_step_away|candidate|disqualified`; no view = every row but disqualified; legacy `?show=all` = every row. Filters Country (when the Scope is All countries), Owner, SCUBA tier, Search; 50 a page, sorted by tier then score. Next step = `nextBestAction` (CODE, never marked AI); Handed to sales rows say sales owns the next step. Qualify modal lists in-scope candidates with the dock fact and approachable contact it will use (from `getLeadsPage`); Disqualify modal on MQL rows with the existing reasons. Queries in `server/board.ts`; form wrappers in `server/v7-actions.ts`; client leaves in `ui/v7-lead-actions.tsx`.
- The legacy Blade `ui/leads-view.tsx` stays only for `AccountLeadPanel` (account page card) until V7-11.

## V7-11a (10 Nov 2026)
- Deleted the unused legacy Blade `LeadsView`, `AccountLeadCard`, `LeadsPanel`, `AccountLeadPanel` (`/leads` is `LeadsV7Panel`).

## Owner decision 25 (17 Nov 2026): lead without email (S-local-55)
- `lead_gate` and `v_lead_board` no longer need a valid email; an opted-out email blocks (hint `suppressed_email`). TS twin `checkApproachable`: reason `email_opted_out` replaces `no_valid_email`. DB test `p7-leads-briefs` ("a contact with no valid work email still qualifies").

## Account Lead qualification card (18 Nov 2026, remediation plan Phase 1 item 4)
- `server/account-qualification.ts`: `getAccountSuppression(accountId)` (unexpired agency `suppression` rows; a `crm:<system>` row is joined to its live `crm_link` record for the name, open_deal → `open_deal`, customer → `live`) and `getAccountQualification(accountId)` (`getAccountLead` + suppression + `canQualify`). Reads `suppression` and `crm_link` directly (read-only, same reason as `queries.ts`).
- `server/account-lead-card.tsx`: `AccountLeadQualificationCard` (exported from `server.ts`, rendered on the account Overview). Groups `missing` keys into rows (dock: `confirmed_dji_dock`, `dji_dock_not_live`, `dji_dock_too_old`; contact: `approachable_champion`; tier: `scuba_tier` / `tier`); any other key gets its own Not met row with `ACCOUNT_LEAD_WORDS.missing[key]` or the generic `otherMissing`. Suppression is its own row, so `account_suppressed` is left out of the contact reasons. Tier 3 / unscored accounts are not checked by `loadStandings`: dock and contact say Not checked. An open lead shows its dock fact and champion (Flagged reasons from `recheck`) and Disqualify; Qualify only for a candidate. `QualifyButton` takes `triggerVariant` ("secondary" here).

## S-local-64 (18 Nov 2026): the DJI dock's stage and age (remediation plan Phase 1 item 3)
- Migration `20261119020000_s_local_64_lead_dock_age.sql`: `rule_version 'lead'` v1 (`dockMaxMonths` 24, `dockStages` pilot/deployed/expanded, `futureIntentPhrases` = `DEFAULT_FUTURE_INTENT_PHRASES`), `has_future_intent_words(text, text[])`, `lead_dock_problem(claim)`; `lead_gate` refuses with hint `dji_dock_not_live` / `dji_dock_too_old` (Tier hint now `tier`); `v_lead_board.missing` uses the same keys (columns unchanged; `dock_claim_id` is the best Verified DJI dock even when it fails).
- The Dock stage is the precomputed `v_dfr_account_profile.dock_stage` (refreshed about 30 s after a person's change) in SQL and TS alike.
- `loadStandings`: reads the dock facts' supporting quotes and page dates, the live `'lead'` / `'recheck'` params, and picks the contact's job like `lead_gate` (`currentJob`: own employment row, else ongoing first, then latest start). `getAccountLead` keeps its shape; `standing.missing` can now hold `dji_dock_not_live` / `dji_dock_too_old`, and `standing.dock` is then the failing dock.
- Words: `LEAD_WORDS.missing`, `V7_LEAD_WORDS.missing` / `needs`, `V7_DASHBOARD_WORDS.part`; plain errors in `server/actions.ts`. Next step for both keys: `find_dock` (recommendations).
- Not done: `LeadView.recheck` (FR-LOOP-6 flags on open leads) does not yet flag a lead whose dock became too old or not live; no open lead existed on dev on 18 Nov 2026.
- DB test: `tests/db/s-local-64-lead-dock-age.test.ts`.

## S-local-69: Disqualify any account (18 Nov 2026)

- RPCs `disqualify_account(account, reason, note)` (closes the open MQL, or records a disqualified `lead` row with no champion / dock fact / qualifier) and `undo_disqualify(lead, note)`; both `lead.qualify`, people only, audited. `qualify_lead` refuses the Auto-accept user (hint `disqualified`) while a disqualification is in force, so `auto_qualify` never re-qualifies a person-disqualified or undone account. `v_lead_board` ignores undone disqualifications.
- Actions `disqualifyAccountAction`, `undoDisqualifyAction` (`server/actions.ts`); form wrappers `disqualifyLeadFormAction` (posts `accountId` or `leadId`) and `undoDisqualifyFormAction`. `DisqualifyButton` takes `leadId` or `accountId`; `UndoDisqualifyButton` (hidden for reason `undone`).
- The account's Lead qualification card shows Disqualify to approvers/admins on any account without an open MQL, and Undo when it is disqualified by a person; the Leads list shows Disqualify on non-MQL rows and Undo on Disqualified rows. `loadLeads` skips undone rows; `LeadView.championId` / `championName` can be null.
- Test: `tests/db/s-local-69-disqualify-account.test.ts`.

## S-local-77 (19 Nov 2026): one lead standing, Tier 3 one step away (remediation plan Phase 5 item 3)
- View `v_lead_standing` (migration `20261119160000_s_local_77_lead_standing_happened_dates.sql`): v_lead_board's body for every account with any 9.12 part (Tier 1/2, a lead row, a Verified DJI dock of its own, a Champion / Decision maker); `lead_state` null when two or more parts are missing; an account not listed misses all three (`NOT_LISTED_MISSING`). `v_lead_board` = its rows with a state (columns unchanged).
- **One step away = exactly one part missing, any tier** (`leadState`): a Tier 3 or unscored account with a live Verified DJI dock and an approachable contact shows with missing `tier`. Dev on 19 Nov 2026 had none (every Verified DJI dock account is Tier 1/2).
- `server/standing.ts` (exported from `server.ts`): `readLeadStandings(db, ids?)` (person's or job client; all rows four pages at a time, or chunks of ids), `missingOf`, `leadsWithBrief`. Recommendations (Priority accounts, the Signals next step, `detect_changes`) read the parts only from here; the old `dji_dock_proven` / `candidate_count` shortcut is gone.
- `listLeadIds(scope, state)`: every account in a state (the Qualify modal no longer stops at 200); the modal has a Search box when it lists more than five choices (`V7_LEAD_WORDS.modal.search*`). `countOneStepParts` (rules, tested). `getAccountLead` checks one account whatever its tier (the Lead qualification card no longer says Not checked for Tier 3).
- Tests: `rules/board-column.test.ts`; DB `tests/db/s-local-34-lead-board.test.ts` (Tier 3, unscored, Tier 3 dock only, nothing; v_lead_standing parts).

## Remediation plan Phase 5 item 1 (19 Nov 2026)
- `getLeadSummary(scope)` (`server/board.ts`, exported from `server.ts`): the quick-view counts and the One step away rows (`LeadBoardRow`, tier then score) from one read of `v_lead_board`, in parallel with the with-sales ids. Same rows and counts as `listLeads`, without Evidence / Next step. Used by the Dashboard.

## S-local-95 (19 Nov 2026): page speed
- Quick-view counts (`stateCounts`, `getLeadSummary`) come from RPC `lead_state_counts(p_country, p_exclude)`; the accounts sales owns are still decided by `withSalesAccountIds` and passed in. The Dashboard reads only the One step away rows.
- `loadStandings` reads its chunks four at a time (was one after another) and chunks the `person_email` / `employment` reads; `readLeadStandings` (ids) and `leadsWithBrief` use `selectIn` / `inChunks`.

## Decision 30 (23 Nov 2026): one table pattern
- The Leads list reads like its Accounts row: Account (frozen) · Dock (`DockAtAccountCell`) · Tier · Champion or Decision maker (`getApproachableContacts`) · Missing (not on the MQL view) · Next step · MQL since. Evidence left the list. New import: `@/modules/accounts/server` (`DockAtAccountCell`, `getDockSummaries`, `getApproachableContacts`).
