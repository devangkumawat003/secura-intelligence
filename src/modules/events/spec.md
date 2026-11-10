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
