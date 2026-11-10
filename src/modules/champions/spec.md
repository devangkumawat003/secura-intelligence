# champions — spec (from PRD v0.3.1)

> **Role names:** where the PRD text below says "lead" as a *role* (e.g. "a lead or admin"), read **approver**. Renamed by owner decision, 29 Oct 2026.

## People and champions (8.5)

| ID | Requirement |
| --- | --- |
| FR-CHAMP-1 | A person exists once. Emails are separate rows with verification status and source. Jobs are `employment` rows with start date, end date, title (and native title) and `last_verified_at`. [V1] |
| FR-CHAMP-2 | A champion record is person × agency, linked to the employment row that places the person there (or, for an outside influencer, to their own employer). It holds champion role, buying role, status, program and evidence claim. [V1] |
| FR-CHAMP-3 | Status ladder: Candidate → Engaged → Champion → Lost. Only a Confirmed claim creates a Candidate. A genuine reply sets Engaged automatically. [V1] |
| FR-CHAMP-4 | Proof of involvement types: quoted in an article, named in a case study, speaking, filmed, posting, signing a document. [V1] |
| FR-CHAMP-5 | Track people outside the agency who influence it: SI staff, DSP staff, consultants, association leaders. [V1] |
| FR-CHAMP-6 | Before a brief is Ready, the champion's employment must have `last_verified_at` within 12 months. [V1, threshold OPEN] |
| FR-CHAMP-7 | Job titles in any language map to a seniority tier, which is never required for champion status. [V1] |
| FR-CHAMP-8 | When a person moves, close the old employment row, mark the old champion Lost, and open a new employment row (journey 6.4). [V1 by hand, V2 detected] |

*Acceptance:* a person with only a job title and no Confirmed claim cannot be saved as a Candidate.

## Kundali (8.6)

| ID | Requirement |
| --- | --- |
| FR-KUND-1 | A kundali covers: current role and program, tenure, past drone work, team, public statements, speaking history, communities, network paths. [V1] |
| FR-KUND-2 | Each kundali field is a claim (`kundali.*`) or comes from an event appearance or community membership, so it carries its source link and date. The kundali is the view `v_kundali` (built as `v_champion_profile`, shown as the **Champion profile**, owner decision 3). Speaking and community facts are stored only as appearance and membership rows (each backed by an `appearance` or `membership` claim), never also as `kundali.*` claims. The `kundali.*` types are statement, past_work, team and network_path. [V1] [v0.2.2] |
| FR-KUND-3 | Required for Tier 1 agencies; optional otherwise. [V1] |
| FR-KUND-4 | Pull company-level context from Voyager's Kundli dossier where one exists. [Voyager build only] |
| FR-KUND-5 | AI drafts kundali claims from collected sources; they enter the Review queue and a person verifies each. [V1] [v0.3] |

## 9.6 Buying roles

| Role | What they do |
| --- | --- |
| Champion | Influences the decision and pushes for Secura |
| Coach | Gives inside information but will not push |
| Influencer | Shapes opinion: technical advisor, consultant, SI, association leader |
| Economic buyer | Signs off on the money |
| User | Flies the drones; may have no say in buying |

## 9.8 Champion promotion

1. **Candidate:** at least one Confirmed proof-of-involvement claim. **DB**
2. **Engaged:** a genuine reply or a held meeting (from activity). Set automatically.
3. **Champion:** has influence, a personal win, and has acted for Secura internally, as judged by the BD owner (lead or admin only).
4. **Lost:** left the role (employment closed) or said no.

## Database (G.2, G.4)

- `champion`: UNIQUE (person_id, agency_account_id, program); no `last_verified_at` (read from `employment`); `status` changed only by its RPCs; `evidence_claim_id` NOT NULL and Confirmed when created.
- G.4: Candidate only from a Confirmed claim — `create_champion()` RPC.

## Open / proposed

- Still-in-role threshold: 12 months, OPEN (`rule_version` param `months`).
- Seniority: moved to the `people` module as five levels from approved country rank lists (S-local-3) + title patterns.
- Engaged from replies: ON HOLD (owner decision 1).
