# people — spec (verbatim from PRD v0.3.1)

> **Role names:** where the PRD text below says "lead" as a *role*, read **approver** (owner decision, 29 Oct 2026). Champion rows (FR-CHAMP-2..5) belong to the `champions` module; they are listed here because the person page shows them.

### 8.5 People and champions (CHAMP) [v0.2]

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

## P6a scope (built here)

- `/people/[id]`: masthead (name, native name, country, current jobs with level chip and "Last checked in role", warning when never checked or older than 12 months), Jobs timeline with actions (Still in this job → `verify_employment`; Set level → `set_employment_level` source `manual`; Job ended → `end_employment`; Moved to another organisation → `move_person` then `refreshEmploymentLevels`), Work emails (`add_person_email`, `set_email_status`; work emails only, NFR-4), Facts about this person, and the champions / events panels from their modules.
- Rank ladders (S-local-3) and automatic seniority levels (FR-CHAMP-7): `rules/` + `server/ladders/` (ladder work, P6a, separate owner).
- Not built here: creating people (only `create_person()` from a matched name), merging people, a people list page.
