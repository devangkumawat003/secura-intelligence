# Module: leads

**Purpose:** rule 9.12 (which agencies are lead candidates), the Leads page where the owner qualifies or disqualifies them (later phase), and lead progress after qualification.

**FR / rules:** 9.12 (lead qualification), 9.9 (an open lead suppresses the agency), FR-LOOP-1, FR-LOOP-4 (lead), FR-LOOP-5 (progress), FR-LOOP-6 (re-check, V2), 15.1 (funnel rows Dock confirmed, Lead, Pipeline entry). Schema: S-6 (status ladder) and S-7 (`dock_deployment` value) are **pending**; G.2 still says `new/accepted/rejected`.

**Tables owned (PRD 14.4):** `lead` (P7 migration `20261031160000_p7_leads_briefs.sql`). RPCs: `lead_gate` (internal), `qualify_lead`, `disqualify_lead`.

**Allowed imports:** `@/shared/*` and other modules' `index.ts` (`@/modules/claims`, `@/modules/champions`, and in the V7 server layer `@/modules/accounts` (agency type labels), `@/modules/crm` (CRM status words), `@/modules/recommendations` (`nextBestAction`)), plus `@/modules/admin/server` (user names) in the server layer. Rules take plain inputs from champions, people, accounts and claims; they never import those modules' internals. Others use `@/modules/leads`.

**Rules:**
- `leadCandidate()` only says an agency **meets** 9.12. A lead is created only when a person (the owner) qualifies it. No job and no AI creates, qualifies, disqualifies or progresses a lead.
- Has a DJI Dock: a **Confirmed** `dock_deployment` claim at the agency itself, vendor DJI (first word, any case). A parent body's dock never counts (S-local-30, 10 Nov 2026; `v_dfr_account_profile.parent_dji_dock_proven` is context only). The claim is the anchor (`first_signal_claim_id`, FR-LOOP-1).
- Approachable: champion Candidate+ (not Lost), a valid unsuppressed email, employment not ended and verified ≤ 12 months, agency not suppressed.
- Scores well enough: the agency's effective SCUBA tier is in `qualifyingTiers` (1 or 2, owner decision 7, 30 Oct 2026). Tier 3 or no score → `missing` has `scuba_tier`. The caller passes `v_dfr_account_profile.tier`.
- Disqualify needs a reason from `DISQUALIFY_REASONS`; `other` needs a note.
- Progress is set **only from activity** (`progressFromActivity`), forward only, skipping allowed; never backwards. Pipeline entry and Disqualified are terminal.
- One open lead per account + program. `isOpenLead` = not Disqualified (assumption: a pipeline entry stays open and keeps suppressing).
- Thresholds (`verifiedWithinMonths`, `dockVendors`) come from `rule_version.params`; the defaults here are the starter values.

**Verify:** `npx vitest run src/modules/leads` and `npx eslint src/modules/leads`.

**Owner decisions (29 Oct 2026):**
- Scope ends at **Qualified**. `rules/progress.ts` (Contacted → Pipeline entry) is kept but **on hold**. Don't wire it into the schema, UI or jobs.
- **DJI Docks only.** `COMPETITOR_DOCK_VENDORS` (Skydio, Flock Safety, BRINC, Axon) never qualify. Their agencies stay prospects.

## P7: the Leads page and the lead record (31 Oct 2026)

- **Server** (`server/queries.ts`): `getLeadsPage()` loads Tier 1/2 profiles, Proven `dock_deployment` facts (the agency's own), champions (not lost) with their emails and current job, `v_suppression_effective` and open leads, runs `leadCandidate` per agency and sorts into Qualified · Ready to qualify · Almost there (with `missing` in plain words from `LEAD_WORDS`) · Disqualified. `getAccountLead(accountId)` gives the same standing for one agency (account page › Lead card). Actions: `qualifyLeadAction({ accountId, championId, dockClaimId, note })`, `disqualifyLeadAction({ leadId, reason, note })`, each → the RPC, plain error from the hint (`scuba_tier`, `dock_claim`, `not_dji`, `champion`, `suppressed`, `open_lead`).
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
