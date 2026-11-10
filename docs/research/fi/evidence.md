# Finland: evidence (from the database)

6 Nov 2026 · Tables from `scripts/research/evidence-country.mts fi` (read-only, straight from the database) after the Phase 1 read and delegated review. Accepted means accepted by the delegated test approver under `../method/review-rules.md` (only certain non-people facts; nothing rejected; people rows left for the owner). Page ids are saved pages.

## Per agency type

| Agency type | Accounts | With an accepted fact | With a drone stage | With a dock fact | Suggestions waiting |
| --- | --- | --- | --- | --- | --- |
| airport_operator | 20 | 0 | 0 | 0 | 1 |
| border_guard | 5 | 1 | 1 | 0 | 0 |
| coast_guard | 2 | 0 | 0 | 0 | 3 |
| corrections | 28 | 0 | 0 | 0 | 0 |
| customs | 1 | 0 | 0 | 0 | 3 |
| emergency_management | 3 | 0 | 0 | 0 | 0 |
| ems | 2 | 0 | 0 | 0 | 0 |
| environment_agency | 1 | 0 | 0 | 0 | 8 |
| fire | 21 | 2 | 2 | 0 | 5 |
| forestry | 1 | 0 | 0 | 0 | 0 |
| military_police | 1 | 0 | 0 | 0 | 0 |
| ministry_of_defence | 3 | 0 | 0 | 0 | 15 |
| ministry_of_interior | 1 | 0 | 0 | 0 | 0 |
| municipality | 292 | 0 | 0 | 0 | 0 |
| police_local | 11 | 2 | 2 | 0 | 8 |
| police_national | 3 | 2 | 2 | 1 | 22 |
| port_authority | 17 | 0 | 0 | 0 | 0 |
| regional_government | 21 | 1 | 1 | 0 | 0 |
| search_and_rescue | 5 | 1 | 1 | 0 | 26 |
| **Total** | 438 | 9 | 9 | 1 | 91 |

Rajavartiolaitos was typed search_and_rescue when it was imported on 1 Nov; its units are typed border_guard and coast_guard.

## Dock facts

| Account | Vendor | Model | Count | Confidence | Page |
| --- | --- | --- | --- | --- | --- |
| Poliisiammattikorkeakoulu | Unknown | | | confirmed | `9f474b13` ("sääsuojattu telakointiasema" on the Polamk roof) |

**No DJI dock is confirmed in Finland.** Docks seen on saved pages that are not yet facts:
- Kouvola police box (maker not stated) `d84afe1f`.
- Competitor RumbleTools: Imatra city `aa823bf5`, `07ff0e97` (its suggestions are parked under "Imatran kaupunki"; the link failed, so this goes to the owner's Match review); Port of Hanko `17e0b1a0`; the university and SYKE fleet `5b9136d1`.
- DJI Dock 3 offer: Skydata Skybox `72521d49`.

## Accepted facts (11 stages, 2 tenders, 1 dock)

| Account | Fact | Confidence | Page |
| --- | --- | --- | --- |
| Rajavartiolaitos | stage procurement (UAS, contract concluded 2025-12-18) | confirmed | `110d8508` |
| Rajavartiolaitos | stage deployed (UAS in maritime operations, sailing season 2020) | likely | see the review screen |
| Rajavartiolaitos | tender "UAS I1-järjestelmän hankinta" (TED 384124-2025) | | TED |
| Poliisihallitus | stage procurement (UAS framework, contract concluded 2026-06-01) | confirmed | `cfbc58ab` |
| Poliisihallitus | tender "UAS- laitteet puitejärjestely" (TED 182662-2026) | | `7dfb20ba` |
| Poliisiammattikorkeakoulu | dock (vendor Unknown, site: Polamk roof) | confirmed | `9f474b13` |
| Poliisiammattikorkeakoulu | stage pilot ("pilottikokeilu") | likely | `d84afe1f` |
| Kaakkois-Suomen poliisilaitos | stage intent (DIB study partner) | confirmed | `9f474b13` |
| Sisä-Suomen poliisilaitos | stage intent (DIB study partner) | confirmed | `9f474b13` |
| Lapin pelastuslaitos | stage deployed (drones "vuoden 2020 alkupuolelta lähtien") | likely | `615d7082` |
| Lapin pelastuslaitos | stage procurement (three new drones) | likely | `615d7082` |
| Helsingin kaupungin pelastuslaitos | stage deployed (since 2020) | confirmed | `bf14280c` |
| Kainuun rajavartiosto | stage deployed (drones at all five border stations) | likely | see the review screen |
| Varsinais-Suomen hyvinvointialue | stage pilot (AED drone exercise) | likely | `d9ccd595` |

## Left for the owner (91 suggestions waiting)
- People rows (rule 8).
- Counter-drone at Poliisihallitus, Rajavartiolaitos and Suomenlahden merivartiosto (rule 9).
- Rows the second reader marked wrong or not supported (rule 7): Tulli, Finavia, Etelä-Karjala, Kymenlaakso, SPR, Vapepa.
- Puolustusvoimat FPV and military drones (not DFR).
- SYKE "Aerial drone fleet with docking station": the lead buyer is the University of Turku, so these may not be SYKE's (rule 1).
- Intent rows already covered by a newer pilot or procurement.
