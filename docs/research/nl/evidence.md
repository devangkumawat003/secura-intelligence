# Netherlands: evidence (from the database)

6 Nov 2026 · Tables printed by `scripts/research/evidence-country.mts nl` after the Phase 1 review pass; nothing below is typed by hand except these notes.

**How to read it.** Accepted facts were accepted by the delegated test approver under `../method/review-rules.md` (48 accept calls, 0 rejections; people rows left for the owner). The three DJI Dock 2 facts are all "unverified": each rests on one trade-press or Strong page (Dronewatch for Breda; Dronewatch and a Dutch Drone Delta page for Kooysluis), and no Primary page names the maker. So **no Dutch account has a Confirmed DJI dock claim yet**, and no lead can be qualified (rule 9.12).

Dock vendor quotes and money-band quotes were checked by code (`quote-check.mts thresholds.json dock-quotes.json`): 42 of 42 found.

| Agency type | Accounts | With an accepted fact | With a drone stage | With a dock fact | Suggestions waiting |
| --- | --- | --- | --- | --- | --- |
| airport_operator | 6 | 0 | 0 | 0 | 0 |
| corrections | 33 | 1 | 1 | 0 | 1 |
| customs | 1 | 1 | 1 | 0 | 2 |
| emergency_management | 2 | 0 | 0 | 0 | 1 |
| ems | 20 | 0 | 0 | 0 | 0 |
| environment_agency | 22 | 2 | 2 | 1 | 17 |
| fire | 25 | 9 | 8 | 0 | 20 |
| forestry | 1 | 1 | 1 | 0 | 0 |
| ministry_of_defence | 2 | 0 | 0 | 0 | 4 |
| municipality | 342 | 3 | 3 | 1 | 6 |
| police_local | 10 | 0 | 0 | 0 | 0 |
| police_national | 6 | 1 | 1 | 0 | 35 |
| port_authority | 5 | 0 | 0 | 0 | 0 |
| regional_government | 12 | 1 | 0 | 1 | 4 |
| search_and_rescue | 3 | 0 | 0 | 0 | 1 |
| **Total** | 490 | 19 | 17 | 3 | 91 |

**Dock facts**

| Account | Vendor | Model | Count | Confidence |
| --- | --- | --- | --- | --- |
| Rijkswaterstaat (Directorate-General for Public Works and Water Management) | DJI | DJI Dock 2 |  | unverified |
| Province of Noord-Holland | DJI | DJI Dock 2 |  | unverified |
| Municipality of Breda | DJI | DJI Dock 2 | 1 | unverified |

**Accepted facts by type:** tender 5 · stage 27 · dock_deployment 3

**Accounts with accepted facts, most first**

- Netherlands Police (police_national): 5 facts · stages: intent · confirmed, pilot · confirmed, pilot · likely (2024-01), deployed · confirmed
- Rijkswaterstaat (Directorate-General for Public Works and Water Management) (environment_agency): 5 facts · stages: deployed · confirmed, pilot · confirmed (2025-12), pilot · likely (2017-01), intent · confirmed (2024-01)
- Safety Region Twente (fire): 2 facts
- Safety Region Utrecht (fire): 2 facts · stages: pilot · likely, deployed · likely
- Netherlands Customs (Directorate-General) (customs): 2 facts · stages: deployed · likely, intent · likely
- Custodial Institutions Agency (DJI) (corrections): 2 facts · stages: procurement · likely
- Safety Region Groningen (fire): 2 facts · stages: deployed · likely (2024-09), pilot · likely
- Water board Rijnland (environment_agency): 2 facts · stages: procurement · confirmed
- Municipality of Enschede (municipality): 2 facts · stages: pilot · likely, intent · likely (2025-01)
- Municipality of Breda (municipality): 2 facts · stages: pilot · unverified
- Province of Noord-Holland (regional_government): 1 facts
- Safety Region Zuid-Limburg (fire): 1 facts · stages: deployed · confirmed (2020-01)
- Safety Region Midden- en West-Brabant (fire): 1 facts · stages: deployed · likely
- Safety Region Limburg-Noord (fire): 1 facts · stages: deployed · likely
- Safety Region Drenthe (fire): 1 facts · stages: deployed · likely
- Safety Region Amsterdam-Amstelland (fire): 1 facts · stages: pilot · likely
- Safety Region Zaanstreek-Waterland (fire): 1 facts · stages: pilot · likely
- Staatsbosbeheer (State Forestry) (forestry): 1 facts · stages: deployed · likely
- Municipality of Losser (municipality): 1 facts · stages: deployed · confirmed

## Left for the owner (not accepted)
- **Politie, noodhulpdrone (competitor):** Dronewatch, 15 Apr 2024: "De drone waarmee de politie gaat vliegen, is de Aera 4 van de Nederlandse dronebouwer Avy" and "Het opstijgen gebeurt automatisch vanuit een docking station", from "het politiebureau in Nijverdal" (`2bc5f867`). The dock fact has no vendor in its own words, so it waits. This answers country map J.3: the police DFR trial uses Avy, a competitor.
- **Veiligheidsregio Twente:** Dekkingsplan 2026–2029: an autonomous drone "gestationeerd op het dak van de kazerne Glanerbrug" (`18890d12`); no vendor named; the reader proposed it under Gemeente Enschede's page set. Ask Twente which dock.
- **Gemeente Meppel:** permit for "een dockingstation ten behoeve van een drone" at Reggersweg 2 (`96a593a6`, `d79783f0`): the applicant is not named, so it is not a Meppel fact.
- Plain drones proposed as dock facts (DJI M30, M30T, Avata 2; Rijkswaterstaat's DJI drones; Defence remarks): left (rule 5).
- Stages the second reader marked wrong or not supported; counter-drone and hobby-drone incidents: left (rules 7, 9).
- Politie "Overdekt Drijvende Dokken" tender: boat docks, not drone docks; left.
