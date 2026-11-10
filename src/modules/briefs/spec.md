# briefs — spec (from PRD v0.3.1)

> **Role names:** where the PRD text below says "lead" as a *role* (e.g. "a lead or admin"), read **approver**. Renamed by owner decision, 29 Oct 2026.

## Briefs and outreach (8.8)

| ID | Requirement |
| --- | --- |
| FR-BRIEF-1 | A brief answers the five questions in 9.10. The database refuses any status other than Draft while an answer is blank. [V1] [v0.2] |
| FR-BRIEF-2 | Every brief has an owner, a next action and a due date. [V1] |
| FR-BRIEF-3 | The angle ties to the champion's own words, the DFR stage and Secura positioning. [V1] |
| FR-BRIEF-4 | A Ready brief pushes the champion's verified email to a Secura Lemlist campaign. Each send is an `outreach` row. [V1] |
| FR-BRIEF-5 | AI drafts an email from the brief; a person edits before sending. [V2] |
| FR-BRIEF-6 | A brief has two separate fields. `status` (Draft, Ready, Archived) is set by people. `outcome_stage` (None, Sent, Replied, Meeting, Lead) is set only from activity, counts genuine replies only, and never moves backwards. A webhook can never change `status`. [V1] [v0.2.2] |

## 9.10 Brief readiness (the five questions)

1. **Who is the account, and why them?**
2. **What is the trigger, and what does it mean** (stage and timing)?
3. **Who is the champion** (role, kundali)?
4. **What is the angle**, tied to something they said or did?
5. **What is the path in:** warm intro, shared event, partner or cold?

Any blank answer keeps the brief in Draft. **DB** (CHECK constraint)

Also required for Ready: not suppressed (9.9, `v_suppression_effective`) and champion employment `last_verified_at` within 12 months (FR-CHAMP-6, threshold OPEN), both checked in `set_brief_ready()` (G.4).

## Appendix A: Champion brief template

```markdown
# Champion brief: <Name>, <Title>, <Agency>
Owner: <BD owner> · Next action: <action> · Due: <date> · Status: Draft

1. Account and why them
   <Agency, parent body, type, size, tier and score>
2. Trigger and what it means
   <Claim, event date, DFR stage, confidence, source link + quote>
3. Champion
   <Champion role, buying role, proof of involvement, kundali highlights>
4. Angle
   <Tie to their own words + Secura positioning>
5. Path in
   <Warm intro / shared event / partner / cold, with names>
```

## Database (G.2, G.4)

- `brief`: CHECK (status = 'draft' OR all five answers non-empty); Ready set only by `set_brief_ready()`, which also checks `v_suppression_effective` and still-in-role; `status` CHECK (draft, ready, archived), set by people; `outcome_stage` CHECK (none, sent, replied, meeting, lead), set only by the activity RPC and never moved backwards; `program` copied from the champion.
- G.4: "Brief outcome only moves forward" — `record_outcome()` compares stage order before writing.

## Acceptance

- A brief with any blank answer cannot be Ready (DB refuses it).
- A brief for a suppressed agency or email, or a champion not verified within 12 months, cannot be Ready.
- A webhook never changes `status`; an out-of-office reply never moves `outcome_stage`; the outcome never moves backwards.

## Open

- `outcome_stage = lead` rename: S-local-2 (not drafted).
- Who may move Ready → Draft and Archive is not stated in the PRD; assumed approver/admin and any member respectively.
