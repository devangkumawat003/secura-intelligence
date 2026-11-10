# Module: leads

**Purpose:** rule 9.12 (which agencies are lead candidates), the Leads page where the owner qualifies or disqualifies them (later phase), and lead progress after qualification.

**FR / rules:** 9.12 (lead qualification), 9.9 (an open lead suppresses the agency), FR-LOOP-1, FR-LOOP-4 (lead), FR-LOOP-5 (progress), FR-LOOP-6 (re-check, V2), 15.1 (funnel rows Dock confirmed, Lead, Pipeline entry). Schema: S-6 (status ladder) and S-7 (`dock_deployment` value) are **pending**; G.2 still says `new/accepted/rejected`.

**Tables owned (PRD 14.4):** `lead` (P7 migration `20261031160000_p7_leads_briefs.sql`). RPCs: `lead_gate` (internal), `qualify_lead`, `disqualify_lead`.

**Allowed imports:** `@/shared/*` and other modules' `index.ts` (today: `@/modules/claims` for `Confidence`), plus `@/modules/admin/server` (user names) in the server layer. Rules take plain inputs from champions, people, accounts and claims; they never import those modules' internals. Others use `@/modules/leads`.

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
