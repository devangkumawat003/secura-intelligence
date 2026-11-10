# Germany: evidence (from the database)

Built 6 Nov 2026 with `scripts/research/evidence-country.mts de` (read-only). Every number below comes from the database. Nothing here is a fact unless a person accepted it; accepted rows were accepted by the delegated test approver under `../method/review-rules.md` (only certain non-people facts). Coverage at the time: 370 saved pages in `research:de:*`, **214 never read by the AI reader** (mostly Phase 0 law and structure pages), 111 with suggestions still waiting.

## What the accepted facts say
- **DJI docks (2):** Polizei Hamburg tests a DJI "Dock 3" (pilot; welt.de `fed6f248`); Berufsfeuerwehr Kiel has two "DJI Dock 2" set up by Droniq (Droniq blog `37e4b323`; Kiel's own words still missing, so confidence stays unverified).
- **Dock networks run by Skyflow, hardware not named:** Feuerwehr München (pilot since 3 Dec 2025), Landkreis München (pilot, six months), Feuerwehr Wiesbaden (pilot from June 2026), Feuerwehr Essen (pilot from 16 Sep 2026). Skyflow's own site lists Wiesbaden, Bonn, Landkreis München, Gladbeck and Essen as "im Einsatz" `4f9a4e91`. Gladbeck's drone is a "DJI Matrice 4TD … auf dem Dach der Feuerwache stationiert" `7ccd69a0` (not a dock fact: no dock word saved); Feuerwehr Gladbeck is not an account (Gemeinde in Kreis Recklinghausen, owner decision).
- **Police (plain drones, no dock):** Polizei BW framework for DJI Matrice 4 TD (procurement, TED 810158-2025); Polizei NRW 13 drones at Lützerath (deployed).
- **Left for the owner:** every people row; counter-drone tenders (Polizei Berlin 25 drones "zur Abwehr von Gefahren aus dem Luftraum"); dock site/count rows whose words lack the vendor; second-reader "wrong"/"not supported" rows; Landkreis Spree-Neiße (22 money/stage suggestions, not reviewed).

| Agency type | Accounts | With an accepted fact | With a drone stage | With a dock fact | Suggestions waiting |
| --- | --- | --- | --- | --- | --- |
| airport_operator | 27 | 0 | 0 | 0 | 3 |
| border_guard | 9 | 0 | 0 | 0 | 0 |
| coast_guard | 1 | 0 | 0 | 0 | 0 |
| corrections | 80 | 0 | 0 | 0 | 0 |
| customs | 50 | 0 | 0 | 0 | 0 |
| emergency_management | 12 | 0 | 0 | 0 | 1 |
| ems | 7 | 0 | 0 | 0 | 0 |
| fire | 116 | 4 | 4 | 1 | 139 |
| forestry | 7 | 0 | 0 | 0 | 0 |
| military_police | 4 | 0 | 0 | 0 | 0 |
| municipality | 107 | 0 | 0 | 0 | 0 |
| police_local | 107 | 0 | 0 | 0 | 5 |
| police_national | 36 | 3 | 3 | 1 | 52 |
| port_authority | 1 | 0 | 0 | 0 | 0 |
| regional_government | 294 | 1 | 1 | 0 | 40 |
| search_and_rescue | 23 | 0 | 0 | 0 | 5 |
| **Total** | 881 | 8 | 8 | 2 | 245 |

**Dock facts**

| Account | Vendor | Model | Count | Confidence |
| --- | --- | --- | --- | --- |
| Hamburg Police | DJI | Dock 3 |  | likely |
| Kiel Fire Department (Berufsfeuerwehr) | DJI | DJI Dock 2 | 2 | unverified |

**Accepted facts by type:** stage 14 · dock_deployment 2 · tender 1

**Accounts with accepted facts, most first**

- Baden-Württemberg Police (police_national): 3 facts · stages: intent · likely, procurement · confirmed
- Hamburg Police (police_national): 3 facts · stages: pilot · likely, deployed · likely
- Wiesbaden Fire Department (Berufsfeuerwehr) (fire): 2 facts · stages: deployed · unverified, pilot · confirmed (2026-06)
- Essen Fire Department (Berufsfeuerwehr) (fire): 2 facts · stages: pilot · likely (2026-09), deployed · likely
- Kiel Fire Department (Berufsfeuerwehr) (fire): 2 facts · stages: deployed · likely
- München Fire Department (Berufsfeuerwehr) (fire): 2 facts · stages: pilot · likely (2025-12), deployed · likely
- München District (regional_government): 2 facts · stages: pilot · confirmed, deployed · unverified
- North Rhine-Westphalia Police (police_national): 1 facts · stages: deployed · likely
