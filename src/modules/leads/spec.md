# leads — spec (from PRD v0.3.1)

> **Role names:** where the PRD text below says "lead" as a *role* (e.g. "a lead or admin"), read **approver**. Renamed by owner decision, 29 Oct 2026.

## Requirements (8.10)

| ID | Requirement |
| --- | --- |
| FR-LOOP-1 | Each lead stores its brief, champion and first signal claim, so outcomes trace back to sources. [V1] |
| FR-LOOP-4 | **Lead (replaces v0.2.2).** [V1] [v0.3] A lead is an agency that meets rule 9.12: a Confirmed DJI Dock claim and at least one approachable champion. The Leads page lists agencies that meet the rule as candidates; the owner qualifies or disqualifies each (with a reason). Only one open lead per account and program. [S-6 pending] |
| FR-LOOP-5 | **Lead progress.** [V1] [v0.3] A qualified lead moves forward only from activity: Qualified → Contacted → Interested (genuine reply) → Meeting → Pipeline entry, or Disqualified at any point with a reason. It never moves backwards. A pipeline entry is the marketing plan's outcome. [S-6 pending] |
| FR-LOOP-6 | **Lead re-check.** [V2] [v0.3] When the dock claim becomes Contradicted or the champion stops being approachable, an open lead is flagged for re-check. |

## Rule 9.12 Lead qualification [v0.3]

A lead is an agency that **has a DJI Dock and that we can approach**. Both parts are checked from data, then a person qualifies it.

| Part | Rule |
| --- | --- |
| **Has a DJI Dock** | At least one **Confirmed** `dock_deployment` claim at the agency itself with vendor DJI. A parent body's dock does not count; screens show it only as context ("DJI dock at parent") (S-local-30, owner decision 10 Nov 2026). Model (Dock 1, 2, 3) and count are recorded when the source states them [S-7 pending] |
| **The dock is in use and recent** (S-local-64, owner 18 Nov 2026) | The DJI dock fact is not only planned (at least one supporting quote without the stage words "will", "plans to"… in any language), the agency's Dock stage is Pilot, Deployed or Expanded (Intent, Procurement and Ended never count; no Dock stage yet → the dock fact's own words decide), and its newest proof page (publish date, else the fact's event date) is at most 24 months old; undated never counts. Params `rule_version 'lead'` (`dockMaxMonths`, `dockStages`, `futureIntentPhrases`). Missing parts `dji_dock_not_live`, `dji_dock_too_old` |
| **We can approach** | At least one champion at the agency with status Candidate or higher, a `person_email` with status valid, employment `last_verified_at` within 12 months, and neither the agency nor the email in `v_suppression_effective` |
| **Qualified by** | The owner, on the Leads page. Disqualifying takes a reason (wrong unit, dock decommissioned, champion unreachable, existing relationship, other) |

**Progress after qualification:** Qualified → Contacted → Interested → Meeting → Pipeline entry, set only from activity, never backwards; Disqualified at any point with a reason (FR-LOOP-5). A pipeline entry is what the marketing plan calls a lead.

**Why a DJI Dock:** the V1 seed (DJI partner case studies) produces exactly this evidence, and a dock in place means the agency already runs or tests docked operations. Agencies with other dock brands, or at Intent and Pilot without a dock, stay as prospects and are not leads. **[OPEN: confirm with the Director; see 19]**

## 15.1 The Secura funnel

| Stage | Counted as |
| --- | --- |
| Universe | Agencies in the universe |
| Dock confirmed [v0.3] | Agencies with a Confirmed DJI Dock claim |
| Champion found | Agencies with at least one Candidate |
| **Lead** [v0.3] | Agencies qualified under rule 9.12: DJI Dock plus an approachable champion |
| Briefed | Leads with a Ready brief |
| Contacted | Briefed champions emailed from a Secura campaign |
| Replied | Genuine replies (out-of-office, bounces and unsubscribes excluded) |
| Meeting | First held meeting per agency (one definition, section 17 gap 4) |
| **Pipeline entry** [v0.3] | Agency entered the left of the CRM pipeline (the marketing plan's "lead") |

Each count links to the list behind it. Definitions are versioned (NFR-13).

## Implementation notes and assumptions

- Status ladder and disqualify reasons follow v0.3 (S-6 pending; G.2 still lists `new/accepted/rejected`).
- Dock vendor is matched case-insensitively on the first word ("DJI Enterprise" = DJI). Vendor list from `rule_version.params`.
- A parent body's dock claim never counts for a unit (S-local-30); the caller passes only the agency's own dock claims.
- Employment with an end date on or before today is not approachable; a future end date still is.
- Skipping rungs is allowed (e.g. a held meeting with no logged reply moves Qualified → Meeting).
- `isOpenLead` = not Disqualified. A pipeline entry stays open and keeps suppressing the agency (9.9). Confirm with the owner.

## Acceptance (P2 rules)

- An agency with a Confirmed DJI dock claim (its own) and one approachable champion is a candidate; Likely/Unverified/Contradicted dock claims or other vendors are not.
- A Lost champion, a risky/bounced/suppressed email, employment verified 13 months ago, or a suppressed agency makes a champion not approachable, and the reason is reported.
- Disqualify without a reason, with an unknown reason, or with `other` and no note is refused; Pipeline entry and Disqualified can't be disqualified again.
- Activity moves a lead forward only; it never moves back and never moves a Disqualified lead.
- `npx vitest run src/modules/leads` passes.

## V7-4 (S-local-34): Leads list and board

- `/leads` (List) and `/leads?view=board` (Board): one page, a URL toggle. Quick views MQL / One step away / Candidates / Disqualified with counts; columns Account, SCUBA tier, Evidence, Missing, Next step, Owner; filters Country, Owner, SCUBA tier, Search; Scope country cookie; 50 a page.
- Board columns: Researching, Ready to contact, In outreach, Replied, Meeting booked, Handed to sales; Not now counted under the board. Read-only: every move comes from an audited RPC (qualify, disqualify, campaign) or the CRM sync.
- Data: view `v_lead_board`; rule `rules/board-column.ts`. Qualify / Disqualify: approver or admin only.
- Verify: `npx vitest run src/modules/leads`; `RUN_DB_TESTS=1 npx vitest run tests/db/s-local-34-lead-board.test.ts tests/db/p7-leads-briefs.test.ts`.

## S-local-64 (18 Nov 2026): the DJI dock's stage and age

- Owner decisions: newest supporting proof page ≤ 24 months (publish date; else `claim.event_date`; undated → does not count); only Dock stage Pilot, Deployed or Expanded counts; planned ("will install a DJI Dock") never counts.
- Missing-part keys (`LeadMissingPart`): `confirmed_dji_dock` | `dji_dock_not_live` | `dji_dock_too_old` | `approachable_champion` | `tier` (was `scuba_tier`). One dock key at most: no Verified DJI dock → `confirmed_dji_dock`; else the best dock's problem (a passing dock wins; too old before not live).
- Three copies agree: `rules/qualification.ts` (`dockLiveProblem`, `leadCandidate`), SQL `lead_dock_problem` used by `lead_gate` (hints `dji_dock_not_live`, `dji_dock_too_old`, `tier`) and `v_lead_board.missing`.
- Tests: table test in `rules/qualification.test.ts`; DB parity `tests/db/s-local-64-lead-dock-age.test.ts` (planned dock refused, 30-month-old dock refused, undated refused, Pilot accepted, Intent / Procurement refused, TS ↔ SQL on the same rows, the phrase list in `rule_version 'lead'` = `DEFAULT_FUTURE_INTENT_PHRASES`).

