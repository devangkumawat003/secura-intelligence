# Champion and buying roles: one meaning each (proposal, 2 Nov 2026)

**Status:** proposal, waiting for owner sign-off. Nothing here is built. The schema part is drafted as **S-local-25** in [schema-changes.md](../schema-changes.md).

## Problem

"Champion" means four different things in the app today, and the buying-role words come from sales methods marketers don't use.

| # | Today | Where | What it really means |
| --- | --- | --- | --- |
| 1 | `champion` record, status `candidate` | Rule 9.8 step 1, Champions page, `words.ts` "Champion identified", lead rule 9.12 ("Candidate or higher") | Anyone with proof of working on the agency's drone program |
| 2 | `champion.status = 'champion'` | Rule 9.8 step 3, SCUBA Authority ("confirmed champion") | An approver-confirmed internal advocate who has acted for Secura. This can't be reached while outreach is on hold |
| 3 | `buying_role = 'champion'` (shown as "Internal advocate") | Rule 9.6 | The same idea as 2, stored in a second field |
| 4 | `champion_role`: researching / evaluating / running | Rule 9.3, glossary | The person's relation to the program. It has nothing to do with supporting us |

Problems this causes:
- "With a champion" can mean "someone works on the drone program" (1) or "someone pushes for us" (2/3).
- MEDDIC words ("Economic buyer", "Coach", "User") are not clear to marketers.

## Proposal

### Buying roles (replace rule 9.6)
These follow HubSpot's standard **Buying Role** contact property, the marketing-tool convention.

| Buying role | Meaning (ⓘ text) | Example at a police agency | Replaces |
| --- | --- | --- | --- |
| **Decision maker** | Makes the final call on buying. | Chief of Police, Fire Chief, Commissioner | new |
| **Budget holder** | Controls or approves the money. | City council, finance director, ministry budget office | `economic_buyer` |
| **Influencer** | Shapes the decision without making it. | Head of Drone Unit, procurement manager, IT lead | `influencer` |
| **End user** | Uses the drones day to day. | Drone pilots, patrol officers | `user` |

Dropped values:
- **Coach** ("gives inside information") and **Blocker** both need a conversation first, and outreach is on hold.
- **Champion** stops being a buying role.

### Champion (replaces rule 9.8)
> **A champion is a Decision maker or Influencer who works at the account now, is involved in its drone program, and speaks about it publicly.**

| # | Criterion | Data |
| --- | --- | --- |
| 1 | Works there now | `employment`, `last_verified_at` within 12 months |
| 2 | Involved in the drone program | A Confirmed `person_role` claim (proof: quoted, case study, speaking, filmed, posting, signing) |
| 3 | Has influence over the buying decision | Buying role is Decision maker or Influencer |
| 4 | Public voice | At least one speaking, quote or appearance claim in 12 months |

- **Status: Suggested → Confirmed → Former.**
  - The app **suggests** a contact when all four criteria are met. A person **confirms** it (FR-SIG-9: AI and jobs only propose).
  - **Former** applies when the job ends or the role is no longer verified.
- **Budget holders and End users are never champions.**
- Everyone else is a **contact** with a buying role.
- The **program role** (Researching / Evaluating / Running) is the renamed `champion_role`, shown on the contact.

### Industry influencers (optional, no new data)
Contacts whose organisation is not a target account, such as association leaders, consultants and panel moderators, show under a Contacts filter called **Industry influencers** (the B2B marketing term "key opinion leader"). They are not account champions.

### Lead rule 9.12
"Approachable champion" becomes a champion with status **Confirmed** (new definition) + a valid work email + job verified within 12 months + not suppressed. That is stricter than today's "Candidate or higher", but marketing can reach it from public sources alone.

### SCUBA Authority
Authority reads "a confirmed champion, or a known Decision maker" (wording for the owner to confirm).

## Words on screen (`words.ts`, glossary)

| Term | ⓘ text |
| --- | --- |
| Contact | A person at an account or in the industry, named on a public source we saved. |
| Buying role | The part a contact plays when their agency buys: Decision maker, Budget holder, Influencer or End user. |
| Champion | A Decision maker or Influencer who works there now, is involved in the drone program and speaks about it publicly. Suggested by the app, confirmed by a person. |
| Program role | How involved the contact is in the drone program: Researching, Evaluating or Running. |
| Lead | An account with a verified DJI Dock, a confirmed champion we can reach, and Tier 1 or 2. |

**Every term on screen must have an ⓘ icon** with its definition (Salesforce field-help pattern). This is required. A list of all definitions can sit in Settings later; there is no separate Glossary page (owner, 2 Nov 2026).

## Migration of existing rows (sketch)

| From | To |
| --- | --- |
| `buying_role` `economic_buyer` | `budget_holder` |
| `buying_role` `user` | `end_user` |
| `buying_role` `influencer` | `influencer` |
| `buying_role` `coach` / `champion` | Cleared, with an audit note listing the old value |
| `status` `champion` | `confirmed` |
| `status` `candidate` / `engaged` | `suggested` if the four criteria are met, otherwise no champion status (the contact stays) |
| `status` `lost` | `former` |
| `champion_role` | Kept, shown as Program role (no DDL) |

## Decisions assumed (change any)
1. Budget holders can't be champions.
2. Decision maker and Budget holder stay separate.
3. ⓘ icons are required on every term; no Glossary page (owner, 2 Nov 2026).
