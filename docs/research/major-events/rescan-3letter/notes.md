# Three-letter names: rescan of the saved list pages (23 Nov 2026)

`match-event-lists.mts` used to skip names of three letters, so DJI (partner), ADT Inc. and ADT Fire and Security plc (SSP accounts) and MSS Security (priority partner) were never matched in batches 1 to 9 or the ISC pass. The fixed script scanned the saved list pages again; its 30 hits are in `hits.json`. Each hit was checked against the app (a read-only query of `event_presence`, `event_appearance` and `employment` for these five accounts and Everon) and on the page. Page ids are the first 8 characters.

## Result

- Loaded: 1 row. DJI presenter at Commercial UAV Expo 2026 (`partner-dji.json`, `partner-dji-dry.txt`, `partner-dji-write.txt`).
- Already loaded: 14 hits, from earlier batch loads.
- Dropped: 15 hits. These were distributors, a brand filter, a session title, ADT companies we don't hold, or ADT Commercial (now Everon).
- MSS Security: no hits. Its rows in the app are Security Exhibition & Conference 2025 and 2026 (sponsor), TEFMA conference 2024 (sponsor) and Gregory Neyland, speaker at AAA National Conference 2025.

## DJI

| Page | Event edition | Words on the page | Verdict |
| --- | --- | --- | --- |
| `5f78d4df` | Commercial UAV Expo 2026 (Las Vegas) | "2026 Speakers" list: "Sonoran Desert Institute / DJI Enterprise / Manna Air Delivery" | **Loaded**: DJI presenter, kept (edition `78e1b02f`; event name from the schedule `e8f385d2`). The page names the organisation only, not the speaker, so no person was added. The exhibitor and sponsor rows (`b8beacec`) were already there. |
| `e8f385d2` | Commercial UAV Expo 2026 | Workshop "DJI Enterprise Workflows: L3 LiDAR Data Processing & FlightHub 2 Dock Automation", Room 105, 1:00 PM to 5:00 PM | Dropped as a presence: the session names no presenter. Agenda candidate for docked_drones; batch 9 records this edition's agenda as "programme not saved". |
| `246b4235` | Securex 2026 (Poznań) | "DJI ENTERPRISE 8A 25" | Already loaded (batch 4, exhibitor). |
| `61b79249` | Danish Security Fair 2025 (Fredericia) | "DJI E-4118" | Already loaded (batch 4, exhibitor). |
| `8fdd9b52` | Security Exhibition & Conference 2026 (Sydney) | "DJI Enterprise STAND: H46 COUNTRY: China" | Already loaded (batch 6, exhibitor). |
| `1e5fd520` | IACP Conference 2025 (Denver) | "DJI Creative Studio, LLC" | Already loaded (batch 7, exhibitor, kept). Under this task's rule, "DJI Creative Studio, LLC" is not DJI Enterprise and is a note only, so this row conflicts with the rule. It was left alone for the owner to decide. Batch 7's FDIC 2026 exhibitor "DJI Creative Studio LLC" gives enterprise.dji.com as its website (`26863ef5`). |
| `e537a450` | IACP Conference 2025 | "Launching a Drone as First Responder Program with DJI Dock" | Dropped: a session title with no speakers or organisation. Batch 7 already recorded it as a docked_drones session. |
| `1907f30f` | Expoprotection 2026 (Paris) | "DJI Enterprise France - innov8 Power … INNOV8 Power est le master distributeur de DJI Entreprise" | Dropped: a distributor's stand (H015), not DJI's own. Already in batch 3 as a DJI reseller. |
| `9d1b1ff5` | Expoprotection 2026 | "En tant que distributeur certifié DJI" (EscaDrone, E005) | Dropped: a distributor. Already in batch 3 as a DJI reseller. |
| `457fecef` | APS 2025 (Paris) | FLYING EYE, "Marques Flying Eye, DJI Enterprise, Elistair, My Defence, Axon", stand D4 | Dropped: DJI is one of the brands on Flying Eye's stand, which makes Flying Eye a DJI reseller (also sells Axon). |
| `fd65599a` | Intersec 2027 (Dubai; batch 2 files this list on 2027) | "Aero Nex FZCO … AERONEX is the sales platform for DJI ENTERPRISE in the Middle East", 3 B12 | Dropped: a distributor. Batch 2 loaded Aeronex as our partner on 2027. |
| `5159bb54` | Intersec 2027 | "DJI DELIVERY / XDRON TRADING L.L.C … XDRON, the authorised DJI Distributor based in UAE" | Dropped: a distributor. Already in batch 2 as a DJI reseller. |
| `8adde8cb` | Expo Seguridad México (batch 6 says this is the 2023 directory, filed under 2024, and not evidence) | "DJI ENTERPRISE MÉXICO Stand: 2120 … marketing@djistoremexico.com" | Dropped: the page is not evidence for 2024, and the contact is a DJI store. |
| `7d443861` | Infopol Xpo 2024 (Kortrijk) | "Dell DJI DRYTECH" | Dropped: batch 3 found DJI only in the 2024 brand filter, not as an exhibitor. |

## ADT

Each ADT hit appears twice in `hits.json`, once for ADT Inc. and once for ADT Fire and Security plc. The verdict covers both.

| Page | Event edition | Words on the page | Verdict |
| --- | --- | --- | --- |
| `8cc8af1b` | TMA Annual Meeting 2025 (Rancho Mirage, US) | "Ritz-Carlton Ballroom Sponsored By: ADT" | Already loaded: ADT Inc. sponsor (batch 5). Not on ADT Fire and Security plc (a GB company; the event is in the US). |
| `ef48f5f4` | TMA Annual Meeting 2025 | "Holly Borgmann / Vice President, Government Affairs / ADT" | Already loaded: Holly Borgmann, ADT Inc., panellist. |
| `3978a62e` | TMA Annual Meeting 2026 (Cancún) | "Tiffany Galarza / VP Enterprise Digital & Technology Operations / ADT" | Already loaded: Tiffany Galarza, ADT Inc., speaker. ADT Inc. sponsor 2026 is also in (`2352e315`). |
| `f723bdf3` | Electronic Security Expo 2026 (US) | "Mike Picciola Vice President Monitoring and Customer Care – ADT" | Already loaded: Mike Picciola, ADT Inc., speaker. |
| `24475401` | Security Exhibition & Conference 2025 (Sydney) | "ADT Security Group Pty Ltd STAND: ADT Sponsor COUNTRY: Australia" | Dropped: an Australian ADT company, neither of our ADT accounts. |
| `e1347dee` | Security Exhibition & Conference 2025 | "Dennison Hambling Intelligent Monitoring Group Limited, The Parent Company Of ADT Security Australia Managing Director" | Dropped: ADT Security Australia is neither of our ADT accounts. |
| `a61292e3` | NRF Protect 2024 (Long Beach) | "ADT Commercial 1421" | Dropped: ADT Commercial is now Everon, and the page does not name ADT Inc. Everon has NRF Protect 2025 only; this 2024 stand was not put on Everon, because the page's name is ADT Commercial. For the owner. |
| `ff805a21` | GSX 2024 | "The next generation of ADT Commercial is here. Everon™ is a leading national integrator…" | Already loaded on Everon (batch 1). Nothing for ADT. |

## Competitors and resellers seen

DJI resellers that are not our partners: innov8 Power, EscaDrone and Flying Eye (France), XDRON Trading (UAE), and the DJI store behind "DJI ENTERPRISE MÉXICO". Axon is among the brands on Flying Eye's APS 2025 stand.
