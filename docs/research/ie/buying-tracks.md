# Ireland: every way an agency can get a drone or dock, and how to track each

Ireland · 6 Nov 2026 · Companion to `buying-process.md` (who decides, money bands, the rules). Each track names the document it leaves, where that document is published, and the research source (`feed`) that watches it. Ids are saved pages; ⚠ = not yet checked.

## Buying routes

| # | Route | Typical case | Paper trail | Where published | Research source |
| --- | --- | --- | --- | --- | --- |
| 1 | Small buy (< €5,000) | A hand-flown drone for a Civil Defence unit or fire station | Verbal or written quote; invoice `4ab92de2` | Nowhere; maybe council budget papers | `ie-c-records` (council papers) |
| 2 | Quotes band (€5,000–€50,000) | Clare Civil Defence all-weather drone, "approximately €30,000", on a business case to the Civil Defence Branch `5fee8ee3` | Three written quotes or an eRFQ on eTenders `4ab92de2`; the council meeting where councillors back it `5fee8ee3` | eTenders eRFQ (not public); council minutes; local news | `ie-c-records`, `ie-d-media` |
| 3 | National notice (€50,000 to the EU threshold) | A fire service buying a dock plus service ⚠ (no example found) | eTenders contract notice; award information over €25,000 `4ab92de2` | eTenders (list free; documents behind a login) | `ie-c-tenders` ⚠ (eTenders list) |
| 4 | EU tender (≥ €140,000 central government, ≥ €216,000 local, ≥ €432,000 utilities) | Inland Fisheries Ireland drone RFT, three lots, €190,000 `e73fcf63`; Department of Transport UAV award 2022 `8ba708d7` | eTenders notice forwarded to TED; Contract Award Notice `4ab92de2`, `7a4ea16e` | eTenders + TED | `ie-c-tenders` (TED search, buyer country IRL) |
| 5 | Defence and security procedure (S.I. 62/2012) | Army UAS replacement: Prior Information Notice, March 2025, "Restricted Procedure" `bc3cb3f3`; 2024 "Unmanned Aerial Systems", 600000 EUR `db2267ed` | PIN, contract notice, PQQ, award on TED | TED (when announced); nothing for secret buys (Garda counter-drone `853e3a8c`) | `ie-c-tenders`, `p0-a-oireachtas` |
| 6 | Central framework (OGP or a sector partner: Education, Health, Defence, Local Government) | ⚠ No drone framework found. Circular 05/2023 s. 4 asks bodies to use central arrangements `4ab92de2` | Framework notice naming who may call off (S.I. 284/2016 reg. 33(4)) `ccc8ae3f`; call-offs over €25,000 reported on eTenders `4ab92de2` | eTenders + TED | `ie-c-tenders` |
| 7 | Research project, pilot or grant | Drone Innovation Partnership: Maynooth, Dublin City Council and the IAA, funded through Lero ("Grant 13/RC/2094_P2") `989ce8c5`; "backed by €600,000 in funding" `48f886a5`; Phase 2 to Sep 2027 with a dock at Tara Street `1dd83041`; DPER Public Service Innovation Fund `389e6a02` | Project pages, grant letters, council reports | Project site, dublincity.ie, research funders | `ie-d-eu`, `ie-d-media` |
| 8 | Service from an operator (drones flown by a contractor) | The 2025 DFB trial flown by "GeoAerospace personnel" `0e81c29c`; "36% of local government have procured external" drone services `be4b496d` | Service contract (eTenders above €50,000) | eTenders; case studies | `ie-c-tenders`, `ie-d-dealers` |
| 9 | Department grant to a council (Civil Defence, fire capital) | Civil Defence Branch funding on a "business case" `5fee8ee3`; Fire Services Capital Programme, €328.5 million 2026–2030 `b0166402` | Business case; grant letter; council budget line | Council minutes and budgets; press releases (gov.ie answers 403) | `ie-c-records`, `ie-d-media` |

## Traces that appear whatever the route

| Step | Trace | Where | Research source |
| --- | --- | --- | --- |
| Money in the budget | Council draft budget (LGA 2001 s. 102) `c12b1384` | Council websites, meeting papers | `ie-c-records` |
| Flight permit (civil: fire, Civil Defence, Coast Guard, councils) | UAS operator registration with the IAA `f9b67c80`, `c21ea384`; controlled-airspace form UF101 `c21ea384` | Not public; news may report it `f9b67c80` | `ie-d-rules` |
| State flights (Garda, Defence Forces, Revenue) | Outside the civil order (S.I. 24/2023 art. 5) `0098ecfa`; Garda aerial-platform code from 1 Jul 2026 `c185e82a` | Irish Statute Book; garda.ie | `ie-d-rules` |
| Privacy | Data Protection Impact Assessment (Dublin trial) `0e81c29c` | Project leaflet; DPC ⚠ | `ie-d-rules` |
| Parliament | Dáil questions and answers on drones `62647b72`, `2903904f`, `8a4a4e90` | Oireachtas API and XML (web pages behind a bot check) | `p0-a-oireachtas` |

## Portals and their terms (from country-map G)
- **eTenders** (etenders.gov.ie, OGP): national notices, eRFQs, awards over €25,000. The list is free; documents sit behind a login ⚠ (owner decision).
- **TED**: Irish EU notices, searchable by buyer country IRL; already used (`8ba708d7`, `92c35951`, `db2267ed`, `bc3cb3f3`).
- **ie.openprocurements.com**: a private copy of Irish notices, used as a lead only `e73fcf63`.
- **Oireachtas API**: Dáil answers since 2023; 278 drone questions listed in Phase 0 (country-map J4).
