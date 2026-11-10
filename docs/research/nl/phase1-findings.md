# Netherlands: Phase 1 findings, layers 3 and 4

6 Nov 2026. Builds on `country-map.md` (Phase 0); only new pages are listed here. Page ids are the first 8 characters of saved pages. ⚠ = not confirmed on a saved page. "DJI" means the drone maker; the prison service is Dienst Justitiële Inrichtingen.

## Layer 3: official records
### Tenders (feed `nl-tenders`)
- **TED API** (free), NL buyers, drone CPVs (34711200, 35613000, 34711100) since 2022: 36 notices; full-text "drone"/"drones" since 2024: 50 more. 52 new notices saved, the rest already known. Almost all are Defence (GUIDE, PRISM, CORUS, TITAN, counter-drone challenges) or utilities (TenneT, ProRail).
- **TenderNed API** (free, `/papi/tenderned-rs-tns/v2/publicaties?search=`): "drone" 61, "drones" 67, "onbemande" 157 hits; "dronebox", "dronedock", "dronestation", "dronehangar", "RPAS": 0. Ten public-safety notices saved as PDFs, among them:
  - Veiligheidsregio Twente, Video Management Systeem (2025–2026): a platform to receive images from "vaste (beveiligings-)camera's, bodycams, drones" `5b34f3de`, `f48a3270`.
  - Rijkswaterstaat, Marktconsultatie Drone2Go (2020): "een netwerk van basisstations waar vandaan drones op afstand" are flown for five first responders (RWS, fire, police, ILT, NVWA) `8d87c84f`.
  - NVWA multifunctional trailer for drones (2025) `f7ed9d…` ⚠ (parked under NVWA); ILT "Onbemande Luchtvaart ILT 2024-2028" `d4…` ⚠; Gezamenlijke Brandweer UGV award `e0918518`; Havenbedrijf Rotterdam U-space consultation (2022) `10a1776a`; Waternet drone control (2022) `54a6c672`.
- **No dock or DFR tender found** on TED or TenderNed. Docks so far come through pilots, permits and private networks, as Phase 0 found.

### Council and board papers (feed `nl-councils`, Open Raadsinformatie API, free)
- Query "drone* + (dronebox*/dock*/hangar/first responder)" since 2023: 334 documents; "drone* + (brandweer/politie/veiligheidsregio) + (box/dock/autonoom/automatisch)": 1,891. Nine saved (PDFs through `pdf-save.mts`); five notubiz.nl documents could not be fetched (host timed out) ⚠.
- **Veiligheidsregio Twente, Dekkingsplan Brandweer Twente 2026-2029** `18890d12`: "Een bijzonder technologisch hulpmiddel is de autonome drone. Deze drone is gestationeerd op het dak van de kazerne Glanerbrug. Na alarmering vertrekt de drone zelfstandig naar de opgegeven incidentlocatie". An official plan naming a docked autonomous drone in use; **vendor not stated**.
- Gemeente Enschede, Gemeentelijke Droneaanpak 2024 `8a55d34f` (Space53, municipal drone testing).
- Budgets naming drones (TDV, droneteam, experiments): VR Midden- en West-Brabant begroting 2027 `bf940868` ("ons droneteam ... tot een ‘Team Digitale Verkenning’"); VR Zaanstreek-Waterland jaarstukken 2025 `3c33436a` (TDV a joint pilot with Amsterdam-Amstelland); VR Haaglanden jaarbericht 2023 `df319726` ("de implementatie van het droneteam"); VR Twente begroting 2027 `b740c5f3`; VR Fryslân begroting 2027 `8c059899`.

### Permits (feed `nl-permits`, Staatscourant/Gemeenteblad SRU, free)
- Meppel: "het plaatsen van een dockingstation ten behoeve van een drone, Reggersweg 2" — application (Jul 2023) `96a593a6` and granted permit (Oct 2023) `d79783f0`. Applicant and vendor not on the notice ⚠.
- Gemeente Losser, "richtlijnen voor drone-inzet door de gemeente Losser 2026" `e4d17fb8`.
- Katwijk: drone radar on the reddingsbrigade building (2023) `ea0812b4` (detection, not DFR).
- ILT exemptions found in the Staatscourant since 2022 are commercial (Drone Capital, KNMI/NLR test flights) and provincial TUG exemptions; no police, fire or dock exemption published ⚠ (country map J.4 stands).

## Layer 4: market and media (feed `nl-media`, Google News `--engine news`, free)
24 Google News searches with the section H words; 32 pages saved. New on top of Phase 0:
- **Fire DFR:** Brandweer Twente's automatic drone flies ahead to fires (Dronewatch, Jul 2023); "landelijke primeur voor Glanerbrugse brandweer: inzet autonoom vliegende drone" (1Twente, Jan 2022); Veenendaal meldkamer test on VRU's own site; RTV Utrecht, Sep 2026: "Als dit slaagt, rollen we het uit".
- **Police DFR:** noodhulpdrone, temporary restricted airspace over Nijverdal (Gemeente Rijssen-Holten); Dronewatch Apr 2024 (BVLOS tests in Twente) and Dec 2025. Police drones as traffic cameras, first fines (Sep 2026, not DFR).
- **TDV (fire drone specialism):** NIPV, Brandweer Nederland (TDV "steeds vaker ingezet"), VRU (TDV operational from 1 Sep 2025), VR Groningen, Brandweer Harskamp drone team (Sep 2026). Brandweer used "DJI M30 en Avata 2" at a collapsed sports hall (Jan 2026): plain drones, not docks.
- **Rijkswaterstaat / Drone2Go:** Kustwacht and Douane joined Drone2Go (Jan 2024); Provincie Noord-Holland: the incident drone trial gets a follow-up (Nov 2025); "Automatische dronebox moet brandweer en Rijkswaterstaat gaan ondersteunen" (Dronewatch, Dec 2020).
- **Customs:** douane.nl drones page; drones against drug smuggling in the Wadden (2023).
- **SAR:** KNRM, KPN and TNO drone test (2021); reddingsbrigades Katwijk and Noordwijk fly rescue drones from summer 2026.
- **Ports:** Port of Rotterdam U-space airspace (2026).
- **Competitors:** Avy, new docking station for 24/7 VTOL drones (Jan 2026); Dronebotics on Veenendaal business parks (Nov 2025, Zwijndrecht May 2026).
- **Training and jobs:** six mbo schools start "Drone Operations Specialist" with DDA (Sep 2026); Dronewatch job and training overview (Jul 2026). No public-sector drone job ad found ⚠.
- Belgian results (Westkust, Sint-Truiden, Fluvia, Antwerp) were not saved here; they belong to BE.

## Docks found in Phase 1, by vendor
| Body | What | Vendor | Pages |
| --- | --- | --- | --- |
| Veiligheidsregio Twente | Autonomous drone on the Glanerbrug station roof, leaves on alarm (Dekkingsplan 2026-2029) | not stated | `18890d12` |
| Rijkswaterstaat (Drone2Go) | Network of base stations for remote drones (2020 consultation) | not stated | `8d87c84f` |
| Meppel (applicant not named) | Permit for a drone docking station, Reggersweg 2 (2023) | not stated | `96a593a6`, `d79783f0` |
| Avy | New docking station (competitor product) | Avy (competitor) | Dronewatch, Jan 2026 |

DJI docks stay as in Phase 0: Breda (DJI Dock 2, `55ec3582`) and Rijkswaterstaat Kooysluis (DJI Dock 2 per Dronewatch, `c3b9bcdc`).
