# Ireland: official records (layer 3)

6 Nov 2026. Builds on `country-map.md` (G, H, J). Page ids are the first 8 characters of saved pages. Feeds: `ie-c-tenders` (TED), `ie-c-pq` (Dáil answers), `ie-c-records` (council and project pages).

## Tenders and awards (TED, buyer country IRL, searched 6 Nov 2026)
- **Search:**
  - TED search API, full text "drone": 60 notices.
  - CPV 35613000, 34711200 and 35612100: 34 notices.
  - "docking station", "drone in a box": **0 notices**.
- **No Irish TED notice names a dock, a DJI Dock, a Matrice 4TD/3TD or drone-in-a-box.**
- Most hits are survey and photography work for the OPW, Irish Rail, ESB and universities.

| Notice | Buyer | What | Page |
| --- | --- | --- | --- |
| 280784-2017 | Defence Forces Ireland | "Unmanned aerial vehicles" (contract notice; title only on TED) | `3f8aa56f` |
| 114600-2019 | Defence Forces Ireland | UAV award (Phase 0) | `b6556437` |
| 397670-2022, 676032-2022 | Department of Transport | "Unmanned aerial vehicles" notice and award (Phase 0; for the Coast Guard is our reading ⚠) | `c2ee950b`, `8ba708d7` |
| 481229-2024, 487556-2024 | Irish Defence Forces | "Unmanned Aerial Systems", estimated 600000 EUR (Phase 0) | `db2267ed`, `b04e40b1` |
| 156349-2025, 165170-2025 | Department of Defence | Prior information notices, "Restricted Procedure": "a preliminary market engagement exercise to outline a planned procurement of UAS" | `bc3cb3f3`, `cb3d0248` |
| 781337-2025 | Inland Fisheries Ireland | "RFT for the provision of Unmanned Aerial Vehicles (Drones)" (Phase 0, €190,000, 3 lots) | `92c35951`, `e73fcf63` |
| 403658-2024 | Clare County Council | Multi-supplier framework for photography and video (drone imagery) | `1c234359` |
| 334501-2024, 258372-2026 | Department of Housing (NPWS) | Bird surveys; water-lily mapping in Killarney National Park (drone survey work) | `e8d0fa8f`, `9a1b208c` |
| 818988-2025 | Cork County Council | Temporary traffic management system (drone mentioned in text) | `b60efaa6` |
| 349765-2025 | Munster Drone Services Ltd (as buyer, grant-funded) | Collision-tolerant drone for confined-space inspection | `09bb5e92` |
| 145724-2026 | Office of Public Works | "Drone Surveying Services" | `834d6861` |

- **eTenders:** not read. The list needs JavaScript, and documents sit behind a login (owner decision, `manual-sources.md`).
- **Frameworks:** no OGP or local-government drone framework was found. Clare's photography framework is the only council framework with drone work.

## Dáil written answers (Oireachtas XML; 11 new, plus 14 from Phase 0)
- **Coast Guard (12 May 2026):**
  - "The Irish Coast Guard (IRCG) utilises Unmanned Aircraft Systems (UAS) in support of search and rescue operations, maritime casualty and pollution response services. UAS assets are strategically deployed across 18 Coast Guard stations"
  - "IRCG UAS are not currently employed for payload transport"
  - `848d5698` (2026-05-12, pq 344). **Strong buying signal**: a 44-unit service, drones at 18 stations, "UAS with increased operating parameters".
- **Garda (23 Jan 2024)** `fb49bb67`:
  - "10 members attached to the Garda Air Support Unit (GASU) have received formal training in Drone Operations"
  - "an internal working group tasked with examining the wider potential and scope to use drones ... chaired by Superintendent, Operational Support Services"
- **Garda (27 Jan 2026)** `9abdbd16`: the legal basis is Part 2 of the Recording Devices Act 2023; the Commissioner must draft a Code of Practice ("work is ongoing"). That code started on 1 Jul 2026 (`c185e82a`).
- **Garda training by division:** answers of 1 Oct 2024 (Carlow-Kilkenny) `7601f4b9`, 22 Jan 2025 (Tipperary) `2755fba1` and 29 Apr 2025 (DMR) `105812ce` are saved.
- **Defence (8 May and 16 Dec 2025)** `71cea2f3`, `9accd4d8` (also 6 Nov 2025 `21aedfef`):
  - "the Army's existing UAS capability is reaching its end of life"; the replacement is at "market research stage"
  - "The Naval Service utilise UAS capabilities daily in the maritime domain for specific operations such as search and rescue, fishery inspections"
  - "The Air Corps utilise UAS capabilities for operator training, photography and videography"
  - "These assets have no lethal offensive capabilities"
- **Emergency flights (7 May 2026)** `53259981`: "The legislation does not provide for any special conditions for the operation of drones by emergency services"; emergency services "liaise with the relevant air traffic control".

## Council and board decisions, budgets, projects
- **Dublin City Council, Drone Unit overview** (`20e3f490`):
  - "Dublin City Council has been using drones since 2017."
  - "The current DCC drone operations structure has four sections registered with the IAA, including Dublin Fire Brigade, Survey & Mapping with the new corporate Drone Unit, National Building Control Office and Dublin Civil Defence."
  - Fleet: "DJI Mini 3, DJI Mini 4 and DJI mini 5 drones" (open category) and "DJI Mavic 3E" (specific category under SORA). **Plain drones, not docks.**
  - DFB "firefighters use drones for real-time aerial insights".
- **Drone Innovation Partnership:**
  - The DFB exercise page `1d2e32b3`: "supported with the financial support of the Research Ireland grant 13/RC/2094_P2 through the Lero Centre ... co-funded by both Dublin City Council and Irish Aviation Authority".
  - The Phase 2 dock at Tara Street `1dd83041` (maker not named).
- **Garda Air Support Unit money:** "Government investment of €21.5m in a new helicopter and fixed-wing plane" `7caa7b88` (manned aircraft, not drones).
- **Budgets:** the Fire Services Capital Programme, €328.5 million for 2026–2030 `b0166402` (Phase 0). No council budget line for a dock was found.
- **Flight permits:** the IAA operator register is not public (country-map F). DCC's four IAA-registered sections `20e3f490` are the only permit fact on a saved page.

## Dock mentions, sorted
| Kind | Mention | Page |
| --- | --- | --- |
| **DJI** | DFB 2025 DFR trial: "DFB operator launches the DJI M3TD from a Dock 2", contractor-run (GeoAerospace), research-funded | `9975d0f6`, `0e81c29c` |
| Vendor not stated | Tara Street dock on DFB HQ, Phase 2 (Jul 2026 to Sep 2027) | `1dd83041` |
| Competitor | none found | — |

## Gaps
- eTenders (login).
- Council minutes for Civil Defence drones and any dock decision (not reached).
- The 2022 Department of Transport award does not name its winner.
- The Garda Drone Unit's fleet and maker.
