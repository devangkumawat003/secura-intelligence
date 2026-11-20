# events — spec (verbatim from PRD v0.3.1)

> **Role names:** where the PRD text below says "lead" as a *role*, read **approver** (owner decision, 29 Oct 2026).

### 8.7 Events and communities (EVT)

| ID | Requirement |
| --- | --- |
| FR-EVT-1 | Record each **event series** (name, aliases, organiser, cadence, usual month, usual city, website, relevance tier) and each **edition** (series, year or label, start and end dates, date precision, city, country, status, URL). Dates live on the edition, never on the series. [V1] [v0.2] |
| FR-EVT-2 | A one-off event is a series with cadence "one_off" and one edition, so every appearance can be counted at series level. [V1] [v0.2] |
| FR-EVT-3 | Record each appearance as person × edition × role (speaker, panellist, attendee, exhibitor, organiser), with the topic and an evidence claim. [V1] |
| FR-EVT-4 | Event data enters as mentions (10.4) from agenda and speaker pages, speaker or exhibitor CSVs, and articles. The series is resolved by name and alias; the edition by series + year. A missing edition is created from its series with one click. [V1] [v0.2] |
| FR-EVT-5 | For each annual series, next year's edition can be created as "expected", with month precision copied from the series' usual month, so the event roadmap can plan before dates are announced. When the organiser publishes dates, the edition becomes "confirmed". [V2] [v0.2] |
| FR-EVT-6 | Record each community (name, type, platform) and each membership (person, role). [V1] |
| FR-EVT-7 | Rank event series and communities by the number of distinct Tier 1 champions linked to them across all editions, with the latest edition shown. [V2] |

*Acceptance:* the same speaker list imported for 2025 and 2026 creates one series, two editions and one person, with two appearances.

## P6a scope (built)

- Person page section "Events and communities": list a person's appearances (series + edition, city, date, role, topic, proof link or "No proof yet") and community memberships (community, kind, role, period, proof).
- Add event: pick an **existing** edition by search, role, topic, optional proof fact about this person → `add_appearance`. Editions are not created here (FR-EVT-4: they come from matching names on saved pages).
- Add community: pick an existing community, or create one (`create_community`) and then join (`add_membership`).
- Not built yet: series/edition pages, the event roadmap (FR-EVT-5, V2), ranking (FR-EVT-7, V2).

## V7-6 scope (built 10 Nov 2026, S-local-38)

- Events list (upcoming editions with Go/No-Go; series with plain counts), Series record (Add edition), Edition record with six tabs: Overview (Why go, Our participation), Programme (speakers, panellists, organisers from `event_appearance`), Exhibitors (`event_presence`; the previous edition's list when this one is not published), Attendees (every appearance; quick views All / Champions / Leads / Customers; Add attendees → `add_appearance`), Meetings (Add meeting, Mark held / Cancel meeting), Outcome (Event ROI).
- **Event ROI (`v_event_outcome`)**, shown only after the event and only when the Go/No-Go is Go with a way of taking part:
  - **Cost** = `event_participation.budget` + currency.
  - **Accounts met** = distinct accounts (merged → winner) of meetings with status Held.
  - **Activity since** = accepted facts (`claim`, status not archived) on those accounts created after the edition's end date (end date, else start date).
  - **Inbound requests** = `warm_path` rows (not gone) for those accounts first seen after the end date. The app has no inbound-request table, so this is the closest record of someone reaching us.
  - No end or start date → all counts 0.

## S-local-63 (18 Nov 2026): proof on each appearance, Pending review for research rows

- `event_appearance.source_item_id` + `words` (both or neither): the saved page and its words naming the person and showing the role. `add_appearance(..., p_source_item_id, p_words, p_review_status default 'kept')`; `add_event_presence(..., p_review_status default 'kept')`. Words are quote-checked in the app (`checkQuote`) before the call.
- `review_status` pending | kept | undone on both tables. Research loaders write pending; a person's own entry is kept. Pending rows list everywhere with "Pending review"; undone rows are in no list or count and are never re-added (the add RPCs return them unchanged).
- `keep_event_rows(p_appearance_ids, p_presence_ids)`, `undo_event_rows(p_appearance_ids, p_presence_ids, p_reason)`: evidence.write, only pending rows, final, audited (field `review_status`), never the Auto-accept user.
- `v_event_accounts.pending`, `v_event_reach.pending` (accounts known only from pending rows).
- Screens: edition Overview "Pending review" card (each row: who, role, words + Source link, Keep, Undo with a reason; Keep all for approvers and admins); "Pending review" marker in Accounts attending, Speakers, Exhibitors, Programme and Attendees; account record "Events" card (only when rows are pending); contact Events; partner page Events; Review queue › Events (editions with pending rows, most first).
- Acceptance: `tests/db/s-local-63-event-proof.test.ts`; `rules/proof.test.ts` (`wordsAroundName`).

## S-local-106 (20 Nov 2026): DFR / SSP tags from the accounts present
- A series is tagged **DFR** when a public-safety account (kind agency / parent_body, not a private security type) is at any of its editions, **SSP** when a private security company (kind enterprise, or a private security type) is; no such account → no tag. "At" = `v_event_accounts` (current employers of speakers and attendees, exhibitors; partners and undone rows out, pending rows in).
- A person's setting wins (`event_series.segments` not null, an empty array included) and shows "Set by hand by X on date"; **Reset** (`reset_series_segments`) returns to the accounts. Both audited.
- One definition: `rules/segments.ts` (TS) and `v_event_series_segments` (SQL); acceptance `rules/segments.test.ts`, `tests/db/s-local-106-event-segments.test.ts`.
