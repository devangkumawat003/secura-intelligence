# Norway: drone and dock evidence per account (wave 2, 3–5 Nov 2026)

Built from the database (`scripts/research/evidence-country.mts no`, read-only). Every fact comes from a page saved in the app and accepted on the account's Review page by the delegated test approver (`../method/review-rules.md`). Suggestions still waiting are not facts. Confidence follows rule 9.1: Confirmed means one Primary source, or Strong proof from two different sources.

## Coverage
- **Accounts:** 766 in all segments (owner decision 17).
  - **Researched (581):** every fire service, 110 centre, municipality and county, after its own site, plans, budgets and news were searched.
  - **Being researched (185):** police units, prisons, ports, airports, health trusts and the other state bodies, searched country-wide and by Google News but not yet site by site.
- **Sources:** 43 saved searches, 916 pages, 1,705 AI suggestions.
  - **Accepted:** 534 answers, merged into 151 facts. Repeats from several pages count as one fact with several proofs.
  - **Waiting:** 804 on accounts (people rows and everything not certain, left for the owner), and 357 parked under names not matched yet.
- **People:** 0, waiting for the owner's Apollo decision (`people-roles.md`).

| Agency type | Accounts | With an accepted fact | With a drone stage | With a dock fact | Suggestions waiting |
| --- | --- | --- | --- | --- | --- |
| airport_operator | 46 | 1 | 1 | 0 | 41 |
| coast_guard | 1 | 1 | 1 | 0 | 21 |
| corrections | 36 | 1 | 1 | 0 | 11 |
| customs | 1 | 1 | 1 | 0 | 3 |
| emergency_management | 21 | 1 | 1 | 0 | 4 |
| ems | 25 | 6 | 6 | 0 | 26 |
| environment_agency | 3 | 1 | 1 | 0 | 26 |
| fire | 200 | 22 | 22 | 1 | 105 |
| forestry | 1 | 1 | 1 | 0 | 1 |
| military_police | 1 | 0 | 0 | 0 | 0 |
| ministry_of_defence | 3 | 3 | 3 | 0 | 76 |
| municipality | 357 | 15 | 15 | 0 | 137 |
| police_local | 12 | 7 | 7 | 0 | 25 |
| police_national | 9 | 4 | 4 | 1 | 215 |
| port_authority | 16 | 1 | 1 | 0 | 68 |
| regional_government | 24 | 3 | 3 | 0 | 43 |
| search_and_rescue | 10 | 0 | 0 | 0 | 2 |
| **Total** | 766 | 68 | 68 | 2 | 804 |


## Docks in Norway
**Dock facts**

| Account | Vendor | Model | Count | Confidence |
| --- | --- | --- | --- | --- |
| Norwegian Police Service | DJI | Dock 3 |  | confirmed |
| Kristiansandsregionen brann og redning IKS | DJI | Dock 2 |  | likely |

- **Politiet:** the police's own page confirms "droner er plassert i automatiserte hangarer på utvalgte bygg", about 23% population coverage and a pilot running to 2028 [7ca4cb8a].
  - The vendor comes from two Dronemagasinet articles: "Dronestasjonene politiet nå kjøper inn er DJIs Dock 3" [4e1afd9b] and "Innkjøpene som skjer nå av dronestasjoner er DJIs Dock 3" [237579b9].
  - ⚠ The second article partly cites the first. eInnsyn now shows the Police Directorate's case "Drone som første respons" with district replies and steering-group minutes; the documents need an access request.
- **KBR:** DJI Dock 2, from DJI Enterprise's own video [21a68e0c]; "tre drone-i-boks utplassert" [fea6885e]; in daily use since June 2023 [3280704a].
- **Finnmark fylkeskommune (new, 5 Nov):** its own page says "Dronene er stasjonert på byggeplass i oppvarmede, fjernstyrte garasjer – såkalte «drone-in-a-box»-løsninger", run by Nordic Unmanned, "I dag er dronene i drift" [3d715557].
  - Its tender asked for "DJI Dock 3 … eller annen med tilsvarende" [79e0018e] [e2e7b8c8].
  - The in-use stage and the DIGI2030 funding are accepted. **The dock fact waits for the owner:** the reader did not propose it from the drone-in-a-box sentence, and the delivered dock maker is not named on a saved page. If it is a DJI dock, Finnmark fylkeskommune becomes a lead.
- **Midt-Norge 110-sentral IKS:**
  - Its own deck lists "DJI Dock 3 – fjernoperert drone-i-boks for beredskap" [17860cc9]; the name match "110 sentralen" waits for the owner.
  - Accepted: Intent "skal teste dronehangar".
  - The SINTEF hangar project over Røros, with Forskningsrådet funding [3bb07bc0].
- **Røros:** "Vi jobber med å få 5 DJI dock 3" (intent) [17860cc9]; the «drone i boks» test.
- **Haugaland brann og redning:** a proposal for fixed automated drone bases was turned down [8205bebc].
- **Competitors:**
  - The police framework Lot 3 (DFR, NOK 150M) was won by Equipnor, ELEFUN and Nokia [f6c80c10].
  - Nordic Unmanned runs Finnmark's drone-in-a-box and won the 2021 police framework [90e1a009].
  - Aviant does health and home-care delivery (Trysil, Nordre Land, Aero Aid).

## Other findings (5 Nov round)
- **Fire services with their own drone service:**
  - Follo (DJI Matrice 300 RTK, "Droneberedskap 24/7")
  - Grenland (3 drones, day and night)
  - Skien / IUA Telemark (12 pilots since 2019; "Drone 250 000")
  - Nedre Romerike (DJI M210 since 2018)
  - Rana ("Etablert dronetjeneste")
  - Vågan (hires out a drone with pilot, about NOK 1,400 an hour)
  - also Fredrikstad, Bergen, Sarpsborg, Stord, Nordkapp, Tana (NOK 400,000 thermal drone in the 2026 draft budget), Hammerfest (NOK 187,000 preparedness drone)
- **Frameworks and tenders:**
  - Forsvaret's drone DPS, NOK 600M
  - Forsvarsmateriell's small tactical UAS framework, up to NOK 1bn (2026)
  - Kystverket's RPAS frameworks; Innlandet fylkeskommune's drone framework, NOK 8M
  - 68 Doffin notices in all; KOFA has 6 drone cases
- **Grants:** county governors' project grants (Ringebu NOK 900,000; Skien 50,000); SR-Bank and Sparebankstiftelsen DNB drone grants, mostly to Red Cross and Norsk Folkehjelp branches; 13 Forskningsrådet projects.
- **Police:** 40 new tender suggestions sit on Politiet but name PFT as buyer. They wait for the owner, to be rejected as "wrong entity" or moved.
- **Statens vegvesen** (roads) is buying "dronestasjon og drone". It is not an account segment yet; owner decision.

## Accounts with accepted facts
- Norwegian Police Service (police_national): 11 facts · stages: pilot · confirmed, deployed · confirmed, intent · confirmed, procurement · confirmed, deployed · confirmed (2022-01), pilot · confirmed (2019-01), procurement · confirmed (2019-10), pilot · likely (2019-01), deployed · confirmed (2019-01), pilot · confirmed (2020-01)
- Norwegian Coastal Administration (port_authority): 8 facts · stages: procurement · likely (2018-09), intent · confirmed, procurement · confirmed, procurement · confirmed (2018-04), deployed · confirmed
- Norwegian Defence Materiel Agency (ministry_of_defence): 8 facts · stages: procurement · confirmed (2025-10), procurement · confirmed (2026-07), procurement · confirmed, procurement · confirmed (2020-11), intent · confirmed, procurement · confirmed (2018-01)
- Norwegian Armed Forces (ministry_of_defence): 6 facts · stages: procurement · confirmed (2022-02), procurement · confirmed (2021-09), deployed · confirmed
- Bergen brannvesen (fire): 5 facts · stages: deployed · confirmed (2015-01), procurement · confirmed
- Norwegian Coast Guard (coast_guard): 5 facts · stages: procurement · confirmed, deployed · confirmed, intent · confirmed, pilot · likely
- Alver Municipality (municipality): 5 facts · stages: deployed · likely, procurement · confirmed, intent · confirmed, pilot · confirmed (2020-01)
- Kristiansandsregionen brann og redning IKS (fire): 4 facts · stages: deployed · confirmed (2023-06), intent · likely, pilot · likely
- Fredrikstad brann- og redningskorps (fire): 4 facts · stages: intent · confirmed, pilot · likely, procurement · confirmed (2021-12), deployed · likely
- Finnmark County Municipality (regional_government): 4 facts · stages: deployed · likely, procurement · confirmed
- Norwegian Police Security Service (PST) (police_national): 4 facts · stages: deployed · confirmed, procurement · confirmed, procurement · confirmed (2025-10)
- Troms Police District (police_local): 3 facts · stages: deployed · confirmed, pilot · likely, intent · confirmed
- Norwegian Customs (customs): 3 facts · stages: procurement · confirmed (2021-04), procurement · confirmed
- Innlandet County Municipality (regional_government): 3 facts · stages: procurement · confirmed (2025-10)
- Trysil Municipality (municipality): 3 facts · stages: intent · confirmed, pilot · confirmed
- Bodø Municipality (municipality): 3 facts · stages: deployed · likely (2026-07), intent · confirmed
- Nordkapp brannvesen (fire): 2 facts · stages: deployed · confirmed, procurement · likely
- Midt-Gudbrandsdal brannvesen (fire): 2 facts · stages: deployed · likely, intent · likely
- Levanger Municipality (municipality): 2 facts · stages: procurement · confirmed
- Norwegian Police Directorate (POD) (police_national): 2 facts · stages: pilot · confirmed, procurement · confirmed
- Oslo Police District (police_local): 2 facts · stages: pilot · confirmed, intent · likely
- Vestre Viken Hospital Trust (ems): 2 facts · stages: pilot · likely (2022-01)
- Norwegian Directorate of Correctional Service (KDI) (corrections): 2 facts · stages: procurement · confirmed
- Hospital Procurement Trust (ems): 2 facts · stages: intent · confirmed
- Norwegian Home Guard (ministry_of_defence): 2 facts · stages: intent · confirmed, procurement · likely (2020-11)
- Norwegian Police Shared Services (PFT) (police_national): 2 facts · stages: procurement · confirmed
- Helgeland Hospital Trust (ems): 2 facts · stages: intent · likely
- Sørlandet Hospital Trust (ems): 2 facts · stages: intent · confirmed
- Førde Health Trust (ems): 2 facts · stages: intent · confirmed
- Ringsaker Municipality (municipality): 2 facts · stages: procurement · confirmed
- Indre Østfold Municipality (municipality): 2 facts · stages: deployed · confirmed, pilot · likely
- Øst Police District (police_local): 2 facts · stages: pilot · confirmed, pilot · unverified (2026-06)
- Trøndelag Police District (police_local): 2 facts · stages: pilot · confirmed, deployed · likely
- Ringebu Municipality (municipality): 2 facts · stages: intent · confirmed, deployed · confirmed
- Midt-Norge 110 Emergency Centre (fire): 2 facts · stages: intent · confirmed (2026-01), deployed · likely
- Norwegian Directorate for Civil Protection (DSB) (emergency_management): 2 facts · stages: procurement · confirmed (2021-04)
- Grenland brann og redning IKS (fire): 1 facts · stages: deployed · likely
- Haugesund brannvesen (fire): 1 facts · stages: deployed · likely
- Levanger brann og redning (fire): 1 facts · stages: deployed · likely
- Sarpsborg brann- og feievesen (fire): 1 facts · stages: deployed · likely
- Jevnaker brann- og redning (fire): 1 facts · stages: deployed · likely
- Salten Brann IKS (fire): 1 facts · stages: pilot · likely
- Nordre Land Municipality (municipality): 1 facts · stages: pilot · likely
- Nome og Midt-Telemark brann og redning (fire): 1 facts · stages: deployed · likely
- Notodden brannvesen (fire): 1 facts · stages: intent · likely
- Skien Municipality (municipality): 1 facts · stages: deployed · likely
- Nordmøre og Romsdal brann og redning IKS (fire): 1 facts · stages: deployed · likely
- Glåmdal brannvesen IKS (fire): 1 facts · stages: intent · likely
- Hadsel brann og redning (fire): 1 facts · stages: deployed · confirmed (2017-11)
- Tromsø brann og redning KF (fire): 1 facts · stages: deployed · likely
- Agder Police District (police_local): 1 facts · stages: pilot · confirmed
- Norwegian Nature Inspectorate (SNO) (environment_agency): 1 facts · stages: deployed · likely
- Ofoten brann og redning IKS (fire): 1 facts · stages: intent · likely
- Sør-Vest Police District (police_local): 1 facts · stages: deployed · likely
- Stord brann og redning (fire): 1 facts · stages: deployed · likely
- Statskog (forestry): 1 facts · stages: intent · likely
- Innlandet Hospital Trust (ems): 1 facts · stages: intent · likely
- Sør-Øst Police District (police_local): 1 facts · stages: intent · likely
- Avinor (airport_operator): 1 facts · stages: pilot · likely (2019-01)
- Ringerike Municipality (municipality): 1 facts · stages: deployed · likely
- Bærum Municipality (municipality): 1 facts · stages: intent · likely
- Fredrikstad Municipality (municipality): 1 facts · stages: pilot · likely
- Vestland County Municipality (regional_government): 1 facts · stages: deployed · likely
- Nedre Romerike brann- og redningsvesen IKS (fire): 1 facts · stages: deployed · confirmed
- Os Municipality (municipality): 1 facts · stages: intent · likely
- Follo brannvesen IKS (fire): 1 facts · stages: deployed · likely
- Nes Municipality (municipality): 1 facts · stages: deployed · likely (2021-01)
- Rana Municipality (municipality): 1 facts · stages: deployed · likely
