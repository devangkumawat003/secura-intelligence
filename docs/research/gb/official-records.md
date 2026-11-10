# United Kingdom: official records (layer 3)

6 Nov 2026 · Builds on `country-map.md` (sections E, G, I). Ids are `source_item` ids; the first 8 characters are given unless the full id is needed. Read a page with `./scripts/research/sweep.sh show GB <full id>`. ⚠ = not confirmed on a saved page.

Saved searches: `gb-c-cf` (Contracts Finder), `gb-c-fts` (Find a Tender), `gb-c-pcs` (Public Contracts Scotland), `gb-c-s2w` (Sell2Wales), `gb-c-etni` (eTendersNI), `gb-c-fw` (frameworks), `gb-c-decisions` (PCC decision records, panel and fire authority minutes), `gb-c-budget`, `gb-c-permits`, plus the Phase 0 `p0-c-proc` and `p0-a-tenders`.

## How the portals were searched
- **Contracts Finder:** search API with 36 dock and drone words (drone in a box, DIAB, DJI Dock, Dock 2/3, Matrice 4TD, M4TD, M3TD, drone as first responder, DFR, docking station, BVLOS, remotely piloted, RPAS, UAV, UAS, uncrewed, unmanned aircraft, drone…). 470 distinct notices came back; 45 in-scope public-safety notices were saved.
- **Find a Tender:** OCDS release API, scanned by date window. The API allows about 12 requests per 2 minutes, so the scan is incomplete: 16 Aug to 6 Nov 2026 is mostly done, the earlier windows only partly ⚠. Seven notices were saved, plus their notice pages.
- **Public Contracts Scotland:** API, Jan 2019 to Nov 2026. Hits were listed (below) but not saved ⚠.
- **Sell2Wales:** no API; not searched ⚠.
- **eTendersNI:** title search "drone" found nothing.

## Dock records (sorted by vendor)

### DJI (vendor named on an official record)
| Buyer | Record | Words | Value, dates | Page |
| --- | --- | --- | --- | --- |
| British Transport Police | "Project Falcon DJI Drone In a Box (DIAB) Hardware and Associated Support", call-off from KCS Y23046 Lot 4 | "DJI Dock 3 + M4TD", "supply of ten plus (10+) Drones in a Box (DIAB)" | £286,587; 3 Sep 2025 to 2 Sep 2028; supplier iRed Limited | `f3f1a85f`, `dfd80c2c` (Phase 0) |
| UK Research and Innovation (not public safety) | "UKRI-4540 DJI Dock_BAS" | "Supply of DJI Dock drone unit, servicing and spares" | £28,707.92, Dec 2024; Colena | `a77ed2e0` (Phase 0) |

BTP's own news confirms the rollout: "British Transport Police (BTP) has completed the first phase of its pioneering ‘Drone in a Box’ (DIAB) project with seven operational sites now live" (19 Aug 2026) `e1f0fde9-dd2b-4b29-820c-ee3a25a8f2f3`. The first launch was 2 May 2025: "BTP has launched its groundbreaking new remote 'drone in a box' capability, becoming the first police force to operationalise this advanced drone technology" `2729f806-46a2-4ef3-b507-8b28ca19430f`.

### Vendor not stated (a dock on the record, no maker)
| Buyer | Record | Words | Value, dates | Page |
| --- | --- | --- | --- | --- |
| Metropolitan Police Service (for the NPCC) | "NPCC DFR Docks and Drones", call-off from YPO DPS 1148 | "drone and dock bundles for the NPCC Drone as First Responder Programme" | £363,353.54; 1 Apr 2026 to 31 Mar 2028; Colena Ltd (Heliguy) | `b50d597d`, `ac4a3420` (Phase 0) |
| Police and Crime Commissioner for West Midlands | "Drones for purposes of pilot for use of DFR in Premier League football matches in West Midlands", "Below threshold - without competition" | "Order of drones in a box (plus associated equipment )" | £59,306 excl. VAT, £71,167.44 incl. VAT; signed 24 December 2025; 25 Dec 2025 to 25 Mar 2026; supplier IRED LIMITED (Companies House 04260219) | `9aa17233-0f84-4ba2-a409-fb927a83340d`, `d548613f-9da4-47df-8a9f-3d809589974e` |
| Police and Crime Commissioner for Cheshire | "Drone as First Responder Programme" (reference C21158), "procured as a call off" | from the Contract Finder Pro aggregator only (22/09/2026); not found on Find a Tender or Contracts Finder in this pass ⚠ | ⚠ | search result only, no page saved ⚠ |

iRed and Colena are DJI dealers: iRed won the BTP DJI Dock 3 call-off `f3f1a85f`, and Colena sold UKRI a DJI Dock `a77ed2e0`. A dealer as supplier does not prove the maker of a dock, so these stay "vendor not stated".

### Competitor
None on an official record for a UK public-safety body. One trade-press lead, not an official record: "Coptrz has been named the exclusive UK partner for Avy in the emergency services and defence sectors" (Emergency Services Times, 13 April 2026) `006d5774-cfde-4a47-bd4c-1e8acd345ac0` (see `market-media.md`). The MoD's "Acquisition of SKYDIO X10D Uncrewed Air System" (Find a Tender ocds-h6vhtk-078829) is a military drone, not a dock and not public safety.

### Dock-only aircraft (implies a dock; no dock word)
- Cambridgeshire PCC: "2 x DJI M4TD drones for training team" `97a33fb7` (Phase 0).

## Frameworks
| Framework | Record | What the page says | Page |
| --- | --- | --- | --- |
| YPO Drone and Drone Services (1356), new tender | Find a Tender tender notice | "Lot 1. Supply of Drones with Associated Products and Services" with "Associated hardware such as docking stations, charging solutions"; "Lot 2. Drone Services"; "£500,000,000 excluding VAT", "£600,000,000 including VAT" (estimated total) | `63c4f389-14ea-49c2-a157-8c15ddfe7a58`; earlier notice `cb86544d-c6e5-4447-90b0-5eb462665c51`; procurement page `795dbd8a-ddf6-44c2-9208-db0be3148033` |
| YPO DPS 1148 Drones and Associated Services | DPS page and notice | open to all public sector bodies; used for the Met NPCC docks | `bff49f37`, `63564b65`, `9128c723` |
| YPO 000992 (2020, emergency-services drones) | framework notice | predecessor | `9d2302ed` |
| KCS Y23046 Lot 4 Drones and Thermal Imaging | award notice | supplier list incl. iRed, Aetha | `38acaafe-ac97-4477-b982-d89617bf153a`, `dd69a2e3`, `47d42175` |
| BlueLight Commercial with West Yorkshire Combined Authority: "The Provision of Uncrewed Aircraft Systems (UAS) Managed Service" | tender and award | managed service for police aviation ⚠ (supplier not quoted here) | `8f757141`, award page in `gb-c-cf` |
| Countess of Chester Hospital: national "Drone Services" framework for the NHS and wider public sector (2023) | tender | ambulance-relevant route ⚠ | Contracts Finder 7d8cec39 (not saved ⚠) |

## Other drone buys (hand-flown drones; not docks)
Saved on `gb-c-cf` unless said:
- **Police:**
  - South West Police Procurement Department "Supply of Unmanned Aerial System (UAS)" `a4887301`
  - Norfolk "Unmanned Aerial Aircraft" `b851a0b9`
  - Leicestershire "Drones" `b67abf23`, `8bf4aad0`
  - Hampshire and Thames Valley "Supply of Drones and provision of service and maintenance" (`gb-c-cf`)
  - Sussex and Surrey "Provision of Drones" `33286059` and "Drone Live Transmission Solution" `2ad73b75`
  - Lancashire "Drones" `0cfb4485` and "Drone Equipment Conversion" `6099ac43`
  - Lincolnshire PCC "Procurement of Drones" `68a6e5b1`
  - Devon and Cornwall "Supply of Fixed Wing Drone" `f9a207fa`; Devon and Cornwall and Gloucestershire "643 Drones Vehicle Conversions" `dbb170b9`
  - BTP "Purchase of Drones" `bf8bc3e3`, "Drones Insurance" `0104b94a`, "Drones and Accessories" `fb9b757c`
  - Cheshire PCC "Tethered Drone System" (£44,451 excl. VAT) `c6b777c9-1744-4375-bc8e-dbea7651b551`
  - NPAS "RFI - Airborne EO/ IR Imaging Systems … for UAV/Drones" (`gb-c-cf`)
- **Fire:**
  - Bedfordshire Fire and Rescue Authority with Bedfordshire Police "Unmanned Aerial Vehicle (Drone)" `d649b78e`
  - Hereford & Worcester `e1aacce0`, `68544a8e`, `4ea22ef8`
  - Humberside "Drones and Care Package" `dedb7a6a`
  - Lancashire Combined Fire Authority "Supply of Heavy Lift Uncrewed Aircraft Systems (UAS) Drones" (Colena) `b5a4c86d-01a0-4c55-98ce-d14cc466e1b9`
  - Kent and Medway Fire Authority "C24101 Drones - Replacement of existing operational drone fleet" (£37,156, Contracts Finder 10 Sep 2026; Phase 0 `dec46c70`)
  - West Midlands Fire Service "Purchase of Drones" (£39,600, iRed; Phase 0 `8bfe574a`)
  - Nottinghamshire "Underwater Drones" (planning) `274fb2d3`
- **Ambulance:** West Midlands Ambulance Service "HART Incident Ground Technology" `6138154b`.
- **Central government:**
  - Home Office "FW UAS Managed Service" `0bf46b32`, "Drone Services 2022" `cc5664e2`, "UAV Managed Service 2022" `7b0f613d`, "Tactical Remotely Piloted Aircraft System Managed Service" `f715d898`, "Police use of Drones - expert external resource" `9808ad85`
  - MCA "Drone Demonstration and Development Project" `85f7c2d2`, `732712af`, `632e9067`; "HMCG DRONE TECHNOLOGY TRIAL - PART 1" (£23,000, Coptrz, 2023) `33c835d3`
  - Ministry of Justice "SkyDroid Drones Proof of Concept" `46989b60`
  - ESMCP "Drone Services for the Emergency Services Network" (`gb-c-cf`)
  - DVSA "Supply of Drones and Associated Training" (£84,060, iRed, Jun 2026; not saved ⚠)
- **Environment and forestry:**
  - Environment Agency "Incident Management Drones" `e5023627` (Defra portal: £1,750,000, RUAS, 2021), "24/7 guaranteed response Drone UAV service" `ee1b8fc8`, "Drone Imagery Processing Software" `47fcf47e`
  - Forestry Commission (four notices, `gb-c-cf`)
  - Natural England "Deer Drone surveying" `e7136730`

## Decisions, minutes and budgets
- Northamptonshire PFCC Decision Record 442, "Operational Drones with Colena-Heliguy" `f6141a91-958d-4e44-93b0-fda9a73bcf95`
- Lincolnshire PCC decision 20-2024 Drones (PDF) `6ea2efc6-30e9-48dd-a25c-a1077a572ddc`
- Hampshire PCC community drone pilot (gb-c-decisions; 16 suggestions)
- Cleveland Police and Crime Panel minutes, 3 Feb 2026 `40d3760e-917d-4218-902a-6e6c0dadb8d2`
- Lancashire Combined Fire Authority minutes: "the ‘drone in a box’ concept which negated the need for a human operator" (concept, not a buy) `64dbb1c0-e228-41f5-b54a-c04129938467`
- Budgets naming docks: none saved ⚠

## Scotland (Public Contracts Scotland API hits, not saved ⚠)
- Scottish Police Authority: "Remotely Piloted Aircraft Systems" (Aug and Dec 2022); further drone notices in Dec 2025, Jan 2026 and Mar 2026
- Forestry and Land Scotland: drone and BVLOS notices (2019, 2021, 2023, 2026)
- Scottish Government (2019, 2025)
- Glasgow City Council: "matrice" (Feb 2025)
- Fife Council (Aug 2024)

## Flight permits
No public register of police state-operator approvals or dock permits (country map F) ⚠. The Met's Islington Temporary Danger Area is quoted in the press `d48171a4` (Phase 0). The CAA airspace change portal and NATS notices were not searched in this pass ⚠.

## Gaps ⚠
- The Find a Tender scan is incomplete (rate limit).
- Cheshire DFR call-off (C21158): no official notice found yet.
- The SPA and Forestry and Land Scotland notices are not saved; Sell2Wales was not searched.
- Bad page to ignore: `2466aee3-7840-476a-afc7-f35b7f30e676` ("Page not found", from a broken first run).
