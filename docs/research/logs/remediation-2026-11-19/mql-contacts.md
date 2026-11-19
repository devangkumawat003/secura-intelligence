# MQL contacts, drone-talk proofs and qualification (19 Nov 2026)

Owner-approved actions A, B and C from 19 Nov 2026. Every write went through the app's own audited RPCs, signed in as the DB-test approver (`p3-test-approver@flytbase.com`):

- contacts: `add_contact`
- facts: `createFactFromProofWith` (create_claim → add_evidence → set_claim_date)
- `set_confidence_override`, `keep_event_rows`, `verify_employment`, `qualify_lead`

No table was written directly and no app code changed. The temp scripts are deleted.

**MQL count (v_lead_board, lead_state 'mql'): 0 before, 7 after.**

## How it went

- **Contact status:** each status was set with the reason "Owner 19 Nov 2026: <title>, from <fact/page>".
- **Job checks** follow S-local-61. Each check takes the date of the newest dated person_role or appearance fact at that account, never today. A fact older than 12 months was not stamped.
- **Automatic stamp:** `add_contact` stamps the job on its own from the contact's Verified proof fact, which is why some rows already had a date. `verify_employment` then moved the date forward to the newest dated fact. It never moves backwards.
- **Appearance facts (B):** each one quotes the organiser or event page saved on the appearance row. The quote passed `checkQuote` on the saved snapshot and names the person, the event and its drone topic.
  - Where the page tier made the fact only Likely, it was set to Verified by hand. The reason was "Owner rule 18 Nov 2026: a drone talk on the organiser's own programme within 24 months is the proof (thought leadership)", plus a note about which page it is.
  - Each appearance row (Pending review) was kept with `keep_event_rows`.

## A. Contact statuses

| Account | Contact | Status set | Proof used | Job check (page date) | Qualified |
| --- | --- | --- | --- | --- | --- |
| British Transport Police | Lucy D'Orsi | Decision maker | person_role 7b4fec1d (Verified, "BTP Chief Constable", suasnews 20 Aug 2026) | 2026-08-20 | Yes, with Simon Bachelor (see below) |
| British Transport Police | Simon Bachelor | Champion | Verified person_role b4e374bd (Head of Drones Programme); job from person_role 35d3384f (E&T, 21 Sep 2026, Likely) | 2026-09-21 | **Yes**: lead 5b57be59, champion Simon Bachelor, dock b0923dfa |
| Metropolitan Police Service | Taryn Evans | Champion | Verified person_role 648ed263 at the Met; job from person_role 3f5e5349 ("Met Police T/Superintendent", Emergency Services Times, 25 Jun 2026, Likely) | 2026-06-25 | **Yes**: lead eb8684e4, champion Taryn Evans, dock 3e549dbb |
| Metropolitan Police Service | Mark Rowley | Decision maker | person_role 080db00f (Verified, "Met Commissioner", Standard/BBC 24 Jun 2026) | 2026-06-24 | (account qualified with Taryn Evans) |
| Kristiansandsregionen brann og redning IKS | Jan Røilid | Decision maker | person_role 8b5d1e57 ("brann- og redningssjef", NRK 24 Jul 2026, Likely) | 2026-07-24 | **Yes**: lead 3aceecfc, decision maker Jan Røilid, dock 1da8e920 |
| Sant Josep de sa Talaia Town Council | Vicente Roig | Decision maker | No person_role or appearance fact about him at the account | 2026-11-18 (already there, not changed; see note) | (account qualified with José Antonio Granados) |
| Port Authority of Barcelona | Bernat Baró | Decision maker | person_role d39dc73e (Diario del Puerto, 2 Oct 2025, Likely) | **Not stamped**: the only dated fact is 13.5 months old | **No**: open FlytForce deal (suppressed, `open_deal` until 2027-02-16), and the job is not verified within 12 months |

**Vicente Roig:** his job row was created on 18 Nov 2026 at 03:52 with `last_verified_at` already set. The audit row is the employment creation. It has no reason and no saved page, and `verified_by_claim_id` is empty. So the 18 Nov date is the day the row was created, not a check dated from his 6 Nov talk.

- It is within 12 months, so it would pass the gate.
- Under S-local-61 it is a "today" stamp. It cannot be moved back to the talk's date (5 Nov 2026 page), because job checks never move backwards.
- To date it from the talk, an appearance fact for him from the eldistrito.es page is needed. That was not in the approved list, so I did not create one.
- Sant Josep qualified through Granados, so this does not affect the lead.

## B. Drone talks → appearance facts → Champion

| Account | Speaker | Event and words | Edition date (≤ 24 months) | Appearance fact | Verified how | Job check | Qualified |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sant Josep de sa Talaia Town Council | José Antonio Granados | DroneExpo 2026, "El ecosistema de drones de Sant Josep". Quote: "Evento: DroneExpo 2026 … Intervienen: … ● José Antonio Granados, jefe de la Policía Local de Sant Josep de sa Talaia." (eldistrito.es, 5 Nov 2026) | 6 Nov 2026 | 5a000a78 | Likely → **Verified by hand** (owner rule; note: the page is eldistrito.es's announcement of the session) | 2026-11-05 (from the appearance fact) | **Yes**: lead 28ddbb0f, champion Granados, dock 6199e00b |
| Rijkswaterstaat | Huib Kling | Intertraffic Amsterdam programme page (pasted text of the organiser's page): "Friday, March 13 2026 … NL Drone Dag - Breakout ronde 2 - Drone2Go … Huib Kling / RPAS System Manager / Rijkswaterstaat". Fact date set from the words "Friday, March 13 2026" | 13 Mar 2026 | e18eed2d | Likely → **Verified by hand** (owner rule) | 2026-03-13 (from the appearance fact's stated date; the page has no publish date) | **Yes**: lead 177360d8, champion Kling, dock 915c14bd |
| Tatra Volunteer Mountain Rescue | Marcin Józefowicz | TOPR international drone workshops (drones in mountain rescue), Zakopane. Quote: "Organizator całego eventu – TOPR – przygotował liczne prezentacje. Prelegentami byli ratownicy Krzysztof Gołąb, Marcin Józefowicz i Łukasz Stempek." | 23–25 May 2025 | 0146112b | Likely → **Verified by hand** (owner rule; note: the page is IRONSKY's report of the TOPR-organised workshops, and no organiser programme page is saved) | 2026-03-20, from person_role dc664ced (IRONSKY DJI Dock 3 case study, Likely). The talk page (7 Jul 2025) is older than 12 months, so it was not used | **Yes**: lead 413534ce, champion Józefowicz, dock 50030e7f |
| Croatian Mountain Rescue Service | Filip Biočić | EU MODEX Denmark 2026 (RRTUAS drone team certification exercise), HGSS's own page. Quote: the full article, ending "rekao je Filip Biočić, voditelj hrvatskog RRTUAS tima i voditelj Odjela za bespilotne sustave Hrvatske gorske službe spašavanja." | 23–26 Jan 2026 | 2b5a4063 | **Verified on its own**: the page is the agency's own, Primary tier (rule 9.1), so no hand override was needed | 2026-01-27 (from the appearance fact) | **Yes**: lead eb8a38ad, champion Biočić, dock 54ea37a8 |
| Norwegian Police Service | Jørgen Lunde Ronge | Redningskonferansen 2024, panel "Luftkoordinering i redningstjenesten" | **3–4 Sep 2024: 26.5 months ago, outside 24 months** | **Skipped** | — | — | **No**: no approachable contact |

**Notes for the owner:**

- **Granados and Józefowicz:** neither saved page is the organiser's own programme. One is a news announcement (eldistrito.es); the other is a DJI dealer's write-up (IRONSKY). They were set Verified by hand because the owner named these talks on 19 Nov, and each override reason records which page it is. If you want the strict "organiser's own programme" reading, undo these two overrides (claims 5a000a78 and 0146112b).
- **Biočić:** his appearance row has the role "attendee", not speaker. It was an exercise, not a talk. The fact is Verified because the agency's own page states his role, not because of the thought-leadership rule.
- **Ronge:** the brief said "Sep 2024, within 24 months", but 3 Sep 2024 is more than 24 months before 19 Nov 2026. He was skipped and nothing was written. His person_role facts (2020–2021) are too old for a job check as well.

## C. Qualification (qualify_lead as the approver)

Note on every qualification: "Champion / Decision maker confirmed from facts and event talks, owner 19 Nov 2026".

| Account | Tier | Contact used | Dock fact | Result |
| --- | --- | --- | --- | --- |
| British Transport Police | 1 | Simon Bachelor (Champion) | b0923dfa | MQL, lead 5b57be59 |
| Metropolitan Police Service | 1 | Taryn Evans (Champion) | 3e549dbb | MQL, lead eb8684e4 |
| Kristiansandsregionen brann og redning IKS | 2 | Jan Røilid (Decision maker) | 1da8e920 | MQL, lead 3aceecfc |
| Sant Josep de sa Talaia Town Council | 1 | José Antonio Granados (Champion) | 6199e00b | MQL, lead 28ddbb0f |
| Rijkswaterstaat | 1 | Huib Kling (Champion) | 915c14bd | MQL, lead 177360d8 |
| Tatra Volunteer Mountain Rescue | 1 | Marcin Józefowicz (Champion) | 50030e7f | MQL, lead 413534ce |
| Croatian Mountain Rescue Service | 1 | Filip Biočić (Champion) | 54ea37a8 | MQL, lead eb8a38ad |
| Port Authority of Barcelona | 2 | Bernat Baró (Decision maker) | ff45f58f | **Not tried.** It is with sales in FlytForce (open deal "Port de Barcelona"), and the app's qualify action refuses that. The gate would refuse it on `not_verified_recently` (no job check within 12 months) and then on `suppressed` (open_deal). |
| Norwegian Police Service | 1 | none | c92b1e88 | **Not tried.** There is no approachable contact (Ronge was skipped). The board still shows `approachable_champion` missing. |

Every dock fact used passed `lead_dock_problem` (live and at most 24 months old) before qualifying.

## Contact ids

| Contact | Account | Champion id |
| --- | --- | --- |
| Lucy D'Orsi | British Transport Police | 1380ad3c-d2e8-465d-8835-c69964d26af4 |
| Simon Bachelor | British Transport Police | c7c59c03-04f9-48a4-8d7e-868dfd6ef895 |
| Taryn Evans | Metropolitan Police Service | dcd0f9ce-f309-4c0d-8de9-a5531bc13dd6 |
| Mark Rowley | Metropolitan Police Service | 57d6eed9-0695-41df-a353-49fb0c6f4671 |
| Jan Røilid | Kristiansandsregionen | 0d22c4ce-7638-4f40-9009-884ff572ef78 |
| Vicente Roig | Sant Josep | 901b95a6-0255-4fc7-bf9b-2b9c7a758e2f |
| Bernat Baró | Port of Barcelona | a4c1a1e1-c61b-4fd7-a847-63e683cc7ea3 |
| José Antonio Granados | Sant Josep | adb1182b-ba3b-49d8-aa78-2e784c26ccd6 |
| Huib Kling | Rijkswaterstaat | d424c273-f24c-4563-871b-a41ccc9b7d87 |
| Marcin Józefowicz | Tatra Volunteer Mountain Rescue | aa13253d-0829-4f03-bee5-99f795183410 |
| Filip Biočić | Croatian Mountain Rescue Service | ea3e454c-bacc-495a-901f-e4ec039eb7be |

Appearance rows kept:

| Contact | Appearance row |
| --- | --- |
| Granados | b286b4f2 |
| Kling | 84a14061 |
| Józefowicz | be37fd1f |
| Biočić | e1206433 |
