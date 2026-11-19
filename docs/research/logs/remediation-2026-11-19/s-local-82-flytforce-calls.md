# S-local-82: FlytForce calls and notes as sources (19 Nov 2026; Primary since S-local-85)

> **Update, S-local-85 (owner, 19 Nov 2026):** "one FlytForce record is enough, it makes a fact verified": calls and notes are **Primary** (never the agency's own page). The 7 items saved Strong below were re-tiered by `correct_crm_record_tiers` (dry run then write, 7 audit rows). No fact cited them yet, so **no label changed**: no DJI dock, lead board or `lead_gate` change. Section 5 below.

Owner decision 19 Nov 2026: FlytForce call transcripts, meeting notes, call interactions (`get_account_meetings`) and deal notes / interaction logs (`list_notes`) are Strong sources the page reader may read, for agency facts and job roles only. Emails are never read (`get_account_emails` is never called). Schema entry: `docs/schema-changes.md` › S-local-82.

## 1. What FlytForce returns (read-only discovery, nothing saved)

| Tool | Fields | Types seen |
| --- | --- | --- |
| `get_account_meetings {company_id, limit}` | `id, subject, content, direction, interaction_type, occurred_at, deal_id, source` | `meeting` / source `circleback` (294 rows: Markdown meeting notes written from the call, "#### Overview" bullets, median 6,066 characters, max 10,133); `note` / source `cbn-signal` (196: "[Signal] … " AI call summaries and marketing insights, all cut at 6,606 characters); `note` / source `mcp` (23: hand notes, e.g. "Handover context") |
| `list_notes {deal_id, limit}` | `type, id, deal_id, content, created_at`, sometimes `subject`, `deal_name`, `user_id` | `interaction_email` 698 of 851 (never saved), `interaction_meeting` 81 (75 are the same ids as meetings), `deal_note` 66 (the deal's notes field; id = deal id), `deal_comment` 6 |

- No speaker list or attendee fields; `direction` is always `unknown`. Speaker first names appear inside the Circleback text (ours and theirs).
- Of the 228 FlytForce companies linked to an account, 88 have meetings; only **5 are agency accounts**: NPCC (10 "[Signal]" notes), Guardia Civil (1 meeting, Spanish), Riga (1 meeting), North Yorkshire Police (1 signal), NOKIA (1; typed agency, probably wrong). The rest are vendors, integrators and others (Hextronics, Adesco, UVT…), which the sync does not read (scope: agency facts).
- **PZ Westkust, PZ CARMA and Police of Cyprus have no meetings**, only deal notes and comments. One CARMA deal note is an "Auto-created from genuine Lemlist reply (DR outbound reporting backfill)" note with a contact's e-mail and "Qualification: DJI Dock verified": our own Dock Radar finding, so machine-made notes are never saved (it would come back as proof of itself).
- Inbound-lead deal notes ("Auto-created from inbound lead. Form: contact-sales …") are machine-made too and dropped.

## 2. Sync run (19 Nov 2026, `scripts/dev/crm-calls.mts`)

Run for the three discovery accounts (both PZ Westkust company rows, PZ CARMA, Police of Cyprus):

`4 agencies, 4/4 deals read: 0 meetings/calls, 5 notes; 5 saved (5 new), 0 unchanged, 0 emails skipped`

| Item | Account | Type | Date | Text |
| --- | --- | --- | --- | --- |
| `3e5d55c8-…` (`secura://crm-note/16561bca-…`) | Police zone Westkust (5461) | Note (deal note) | 2026-11-02 | "Currently in POC." |
| `43725ed3-…` | Police zone Westkust (5461) | Note (deal comment) | 2026-08-12 | "12 Aug status (Yashash): Belgium police budget expected to be allocated in Oct, with more info coming in Nov." |
| `a4ec7be3-…` (`secura://crm-note/7c3574b0-…`) | Cyprus Police | Note (deal note) | 2026-10-27 | "1. Need to convice CAA for DFR … Sold M4E & M4TD: 10 / Special Camera: 14,000 euros" |
| `69d6a437-…` | Police zone CARMA (5909) | Note (deal comment) | 2026-08-12 | "12 Aug status (Yashash): Currently on hold." |
| `680fae9a-…` | Police zone CARMA (5909) | Note (deal comment) | 2026-08-12 | the same budget sentence as Westkust |

All Strong, `crm_note`, publisher FlytForce, publish date = the note's date. Each text starts with a short heading (`Note · <day>`, `Account: <our account name>`, `Subject:` when there is one).

Second run (cursor): 0 deals read, nothing written. Run with `--full`: 5 notes read, **5 unchanged, 0 written** (idempotent).

A call, to read with the AI: Riga (company `7aacbb99-…`, linked to our account **Riga City Municipality**): 1 meeting saved, `secura://crm-call/9bf28638-…` "Riga Police <> FlytBase | Technical Workshop", 2026-07-28, Meeting notes. After adding Markdown-bold stripping to the scrub, the next sync saved it again as a **new version** (`ed5dc413-…`, supersedes and has the same origin as `174b6f7f-…`), as designed.

## 3. Reader run on the Riga call (reader + second reader, the worker's path; local proxy, gpt-6-luna)

First version (with `**2**` Markdown in the text): 5 suggestions, all marked Not supported by the second reader ("combines wording from separate sentences"). That led to the bold-stripping fix.

Second version (`ed5dc413-…`, plain text): **6 suggestions, 1 refused**, all parked under the pending name **"Riga Police"** (LV), because our account is "Riga City Municipality" and no account is named Riga Police; a person links the name in Match review.

| Suggestion | Words | Second reader |
| --- | --- | --- |
| dock vendor DJI | "Riga Police has 2 DJI Dock stations, primarily for beach monitoring — …" | ok |
| dock count 2 | same | ok |
| dock site beach | same | ok |
| stage deployed | "Riga Police has 2 DJI Dock stations" | ok |
| people proofType named_in_case_study (Juliana, waits for her name) | "Juliana's key operational need is precise location sharing …" | Not supported |
| people championRole running (Juliana) | same | Not supported |

Refused: tender deadline "October 2026" (the reader: the words do not state the date with a year; the second reader's missed rows were refused because they named no listed agency). No contact status was proposed, so the scope filter dropped nothing on this page (its unit tests cover it).

Left as they are: the first version's 5 parked suggestions (Not supported) still wait under "Riga Police" next to the 6 new ones; reject them in review, or ignore them.

## 4. Notes for the owner

- **The job is on** (`job_switch crm_calls`, radar lane `crmcalls`, every 24 h). The dev runs above count as successes, so the first full run (every agency-linked company, all deals) comes about 24 h after 02:44 UTC on 19 Nov, once the radar worker is restarted with this code. To run it now: `npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/crm-calls.mts`.
- Only companies linked to **agency** accounts are read (5 with meetings today). Vendors, integrators and partners are not.
- Each record is its own origin: two notes of one deal can make a fact Verified (Strong from 2 origins, rule 9.1). An edited record is one origin. A "[Signal]" summary of a call we saved is dropped. Decide if all of FlytForce should count as one origin.
- Our staff's first names appear in the notes ("Yashash") and calls ("Rohan"); the scope filter refuses people rows that name FlytBase / Secura / NestGen, but a FlytBase person named only by first name could still be proposed as the agency's person (a person reviews it).
- The heading line `Account: <our account name>` is our own data (the account the CRM company is linked to), added so the reader sees which agency the record is about; the Riga call shows the CRM link can point at a parent body (Riga City Municipality) while the call is with Riga Police.
- Review queue › Pages (`todo/ui/review-queue.tsx`, not changed) has no word for the new kinds.

## 5. S-local-85: Primary (19 Nov 2026)

- Migration `20261119235000_s_local_85_crm_records_primary.sql` (applied to dev): CHECK → `source_item_crm_record_primary`, `add_source_item` v9 (crm branch Primary; every other branch as v8 / S-local-81), `source_tier_decide_many` v4 (crm_call / crm_note → primary, reason `crm_record`, same as the TS twin), `correct_crm_record_tiers`.
- Correction (`scripts/dev/crm-records-primary.mts`): dry run 7 items Strong → Primary, 0 facts; write 7 items, 7 audit rows, 0 facts recomputed, 0 label changes. The CHECK was validated by the write (no Strong row left).
- What it means from now on: a single FlytForce record makes its fact Verified once a suggestion from it is accepted (by a person or by the Auto-accept job, with Undo). Example waiting today: the Riga call's 4 dock suggestions (DJI, 2 docks, beach, deployed; second reader ok) parked under "Riga Police". Once a person links that name to an account and the dock fact is accepted, that account has a **Verified DJI dock from one call**, which is one of the 9.12 lead parts (it still needs a Champion or Decision maker and Tier 1/2).
- Not changed: CRM carrier items (`crm`) stay Weak; emails are never read.

