# Partner events, batch americas (18 Nov 2026)

Scope: the 46 partners in `batch-americas.tsv` (US, Canada and Latin America resellers, integrators, security and service partners). Where each one is an exhibitor, sponsor, organiser, presenter, delegation or speaker, editions 2024, 2025, 2026 and announced 2027. Method: `docs/research/method/partner-events-research.md`; worked examples `milestone-events.md` and `europe-1-events.md`.

How this was done:
- Every loaded row comes from a page saved in the app (feeds `research:xx|us|ca:partner-events`, AUTO_READ=0). Every name, title words, role words and event name was checked against the saved text by `docs/research/logs/partners-2026-11-18/americas/build-americas-json.py` (0 misses), then by the loader's own quote check (0 skips on write).
- Before searching the web, the saved text of 1,021 pages (the 891 pages from the events runs plus the Milestone and europe-1 partner pages) was searched for all 46 names. That found nothing usable: "Aeroindustrial Iberia" (a Spanish namesake), "Sarah Seiler" (a person, not the company) and "tactical drones" (a common phrase). The saved pages for XPONENTIAL 2025 and 2026 speakers, Commercial UAV Expo schedule, DRONERESPONDERS summit and IACP 2025 agenda were also checked: no batch partner named.
- Loader output: `americas-load.txt`. Work files: `docs/research/logs/partners-2026-11-18/americas/` (picks `*.tsv`, save outputs `*-save.txt`, saved text `text/<id>.txt`, `dry-1.txt`, `dry-2-seiler.txt`, `write-1.txt`, `firecrawl-search-1.txt`).

## Summary

- 14 of 46 partners have at least one event with proof.
- 18 editions loaded: 1 already in the app (NestGen 2026) and 17 new editions. Three of the new editions sit in series already in the app (NestGen 2024, NestGen 2025, IACP 2026); the other 14 are in 14 new series.
- Presences: exhibitor 9, organiser 5, delegation 1 (15 in all). No sponsor or presenter row.
- People: 20 new contacts at partners, 26 appearances (speaker 23, panellist 3). No existing person was linked and none was held.
- Years: 2024: 4 editions, 2025: 4, 2026: 10. No 2027 edition with a batch partner named was found.
- 32 partners have no event found (list below).

## Events by partner

Page ids are the first 8 characters of the `source_item` id; the JSON files have the full ids.

<!-- table -->
| Partner | Event (page words) | Edition | City, country | Role | Booth | People named | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Drone Nerds | National Sheriffs Association's Winter Conference (NSA Winter Expo) | 2024 (3 to 6 Feb) | Washington DC, US | exhibitor | 27 | none | announced | `bf9bb048` |
| Drone Nerds | NestGen | 2025 (25 Feb, online) | - | speaker | - | Jeremy Schneiderman, panellist: "AI-Powered Skies and the Future of Autonomous Drones" | held | `7bfc2ac2` |
| Drone Nerds | ElevateUAV Summit | 2025 (21 to 22 Oct) | Miami, US | organiser ("hosted by Drone Nerds") | - | none | announced | `e69be541` |
| Drone Nerds | Commercial UAV Expo | 2026 (1 to 3 Sep) | Las Vegas, US | exhibitor | 831 | none | announced | `252c7fd6` |
| Drone Nerds | ElevateUAV Summit | 2026 (17 to 18 Nov) | Hallandale Beach, US | organiser | - | none | announced | `83a94b17` |
| Multicopter Warehouse | GeoWeek | 2026 (16 to 18 Feb) | Denver, US | exhibitor | 1011 | none | announced | `4931311d` |
| Multicopter Warehouse | Energy Drone and Robotics Summit | 2026 (dates conflict on the page) | Houston, US | exhibitor, with FlytBase | 407 | none | announced | `ecdaac22` |
| Multicopter Warehouse | 2026 Texas Society of Professional Surveyors Conference | 2026 (7 to 10 Oct) | US | exhibitor, with GeoShack | 301 | none | announced | `0080165b` |
| Multicopter Warehouse | International Association of Chiefs of Police (IACP) Conference | 2026 (24 to 27 Oct) | US | exhibitor | 1489 | none | announced | `70401daa`, `516320d2` |
| Multicopter Warehouse | RE+ 2026 | 2026 (17 to 19 Nov) | US | exhibitor | West Hall, W16110 | none | announced | `c00fa49d` |
| Volatus Aerospace | NestGen | 2024 (24 Feb, online) | - | speaker | - | Glen Lynch (Volatus Aerospace Corp.), panellist: "CxO Panel Drone Autonomy Vision 2030"; Reno Mathews, speaker: "Mapping Out the US Regulatory Landscape" | held | `8f607a64` |
| Volatus Aerospace | Maritime & Arctic Security & Safety (MASS) Conference | 2026 (13 to 16 Jul) | St. John's, CA | exhibitor | 3 | none | announced | `254c2e08` |
| Volatus Aerospace | Farnborough International Airshow | 2026 (20 to 24 Jul) | Farnborough, GB | delegation ("part of the Team Canada delegation") | Canadian Pavilion | none | announced | `2600ca96` |
| UVT | NestGen | 2024 | - | speaker | - | Chris Fink: "Best Practices for Data Security in the Era of Drone Docks" | held | `8f607a64` |
| UVT | Michigan Remote Operations Demonstration | 2024 (6 May) | Fenton, US | organiser | - | none | announced | `72244e0c` |
| UVT | NestGen | 2025 | - | speaker | - | Christopher Baker, Matt Rybar, Chris Fink (two sessions) | held | `7bfc2ac2` |
| UVT | FotoKite & DJI Dock 3 Demonstration | 2025 (19 May) | Michigan, US | organiser | - | none | announced | `66cbd848` |
| UVT | NestGen | 2026 (29 Sep, online) | - | speaker | - | Christopher Baker: "Enabling Drone as a First Responder for High-Value Residential Communities" | held | `a004b046` |
| Titan Protection | NestGen | 2025 | - | speaker | - | Ryan Smith (two sessions) | held | `7bfc2ac2` |
| Titan Protection | NestGen | 2026 | - | speaker | - | Ryan Smith: "Blending Human Patrols & Autonomous Drones for 24/7 Perimeter Security" | held | `a004b046` |
| Akaki Kunchulia Consulting | NestGen | 2025 | - | speaker | - | Akaki Kunchulia: "Understanding the FAA Regulatory Framework for Docked BVLOS Operations" | held | `7bfc2ac2` |
| UAVLatam | NestGen | 2025 | - | speaker | - | Juan Bergelund ("UAV Latam"): "AI-Powered Detection with Docked Drones in High-Stakes Environments" | held | `7bfc2ac2` |
| DSLR Pros | NestGen | 2026 | - | speaker | - | Shanear Chiquette ("DSLRPros"): "Turnkey Autonomy in the Wild: Mobile Docking, BVLOS, and Managed Field Ops" | held | `a004b046` |
| Walross Tech | NestGen | 2026 | - | speaker | - | Rodrigo Mendoza ("Walross Tech & Innovation") | held | `a004b046` |
| Martin Fablet | NestGen | 2026 | - | speaker | - | Federico De Hoyos ("Martín Fablet y Cía."): "From a Gunshot Alert to a Drone Overhead in Minutes Across Montevideo, Uruguay" | held | `a004b046` |
| C.P Galassi Ltda | NestGen | 2026 | - | speaker | - | Carlos Galassi ("OCA Drones"), with the Civil Police of Bahia, on the Salvador carnival | held | `a004b046` |
| ExoDrone | NestGen | 2026 | - | speaker | - | Jean-Francois Pominville ("Exo Drone"): "How GardaWorld Runs Drone-Powered Security from Exo Drone's Centralized Command Center" | held | `a004b046` |
| Seiler | Seiler 2nd Annual Tech Day | 2026 (27 Jan) | Noblesville, US | organiser | - | none | announced | `215302cf` |
| Seiler | ISPLS Conference | 2026 (dates not on the page) | Noblesville, US | exhibitor | 101-104 and 121 | none | announced | `215302cf` |
| FlytBase | NestGen | 2024, 2025, 2026 | - | speaker | - | 2024: Achal Negi, Dhiraj Dhule, Nitin Gupta (panellist), Neel Sharma, Jeet Sigalkar; 2025: Havish Bychapur, Dhiraj Dhule, Nitin Gupta; 2026: Dhiraj Dhule | held | `8f607a64`, `7bfc2ac2`, `a004b046` |
<!-- /table -->

## Partners with no event found

"Saved pages" means the scan of 1,021 saved pages; "NestGen" means the NestGen 2024, 2025 and 2026 speaker lists. Where the check was light, it says so.

| Partner | Website | What was checked |
| --- | --- | --- |
| Advexure (US) | advexure.com | Site home, about, government pages (Firecrawl); web: FDIC, Commercial UAV Expo, XPONENTIAL, IACP, "booth"; saved pages; NestGen. A February 2025 MatrixSpace partnership, no event. |
| Aerial Prospex (US) | aerialprospex.com | CONEXPO-CON/AGG 2026 exhibitor entry saved, but the saved text has no event name or booth (manual sources). |
| Aeroindustrial (MX) | aeroindustrial.com | Web: Expo Seguridad México 2025 and 2026, DJI Mexico events; saved pages ("Aeroindustrial Iberia" is a Spanish namesake). |
| Aurora Data (BR) | not confirmed | Saved pages and NestGen only. Light check: no dedicated web search. |
| C.P Galassi Ltda | carlosgalassi.com | Loaded (see above). |
| Chopper4 (US) | chopper4.com | Firecrawl search (most hits are NBC's news helicopter "Chopper4", a namesake); saved pages; NestGen. |
| Dots & Hawks (CA) | not confirmed | Web search; saved pages; NestGen. |
| Drone Nerds LATAM (CO) | not confirmed | Web: ESS+, Expo Seguridad, Colombia drone fairs; saved pages; NestGen. |
| Drones Made Easy (US) | dronesmadeeasy.com | Firecrawl search (shop and Map Pilot support pages, a DJI store opening without a year); saved pages. |
| Drones Plus (US) | not confirmed | Firecrawl search (Drones Plus Dallas, Drones Plus Robotics: two different names, neither tied to the partner); saved pages. |
| Dronestore Chile (CL) | not confirmed | Web: FIDAE 2026, Seguridad Expo 2025 (Santiago), Chilean drone fairs; only a store opening found. |
| Falcon Unmanned Systems (US) | not confirmed | Web: XPONENTIAL 2026, Commercial UAV Expo; only namesakes (Falcon Propeller, Falcon UAV, Falcon Drones). |
| FlytBase (US) | flytbase.com | Loaded (NestGen speakers). Its events page (`6ac2c539`) lists 2026 shows (Commercial UAV Expo, XPONENTIAL 2026, Energy, Drone & Robotics Summit, Milipol Qatar, ADIPEC, SPRINT Robotics) without a role, so they are not loaded. |
| GEOINN (CR) | not confirmed | SPH Engineering "Demo Days 2026", San José, 14 to 16 Sep 2026 (`a76b3923`): "Together with our Partner GEOINN, we are opening a test site". The page does not say host, exhibitor or organiser; note only. |
| ICQ Tech (US/PA) | icqtech.com | Firecrawl search (Panama IT and drone integrator site, no events); saved pages. |
| LinkedAll, LinkedAll Aerial Solutions (US) | not confirmed | Firecrawl search (no usable result); saved pages; NestGen. Light check. |
| MFE Inspection (US) | mfe-is.com | Firecrawl search: Energy Drone & Robotics Summit 2023 sponsor booth 601A (out of range), other booths only on LinkedIn or without a year (manual sources). |
| Nine Ten Drones (US) | 910drones.com | Its webinar and events page (saved, `3b2a6e29`): webinars from 2020 only. A quote from Paul Rossi in the Commercial UAV Expo 2024 post-show report (a testimonial, not a role). |
| Owl Radius (US) | not confirmed | Firecrawl search (only the FlytBase partner page); saved pages; NestGen. |
| Prodar (MX) | not confirmed | Web: Expo Seguridad México exhibitors; saved pages; NestGen. Light check. |
| RMUS Canada, Remote Robotic (CA) | not confirmed | Web: AEAC Drone Conference 2026 (sponsor on a third-party list only, manual sources); an Eventbrite page for "RedTeam Hackathon Grand Final, Ottawa" (21 Nov 2026) under Remote Robotic Systems ("Formerly RMUS Canada"), not saved because the page does not state a role. |
| Runco (AR) | not confirmed | Web: Expoagro 2026 exhibitor guide lists "RUNCO S.A." under precision agriculture; the PDF answered 404 to our fetch (manual sources). |
| SkySense (US) | skysense.ag | Firecrawl search (charging pads, bird control, a DJI Dock 2 shop page); saved pages; NestGen. |
| Tactical Drones (MX) | not confirmed | VOTIX blog: "at Expo Seguridad México in CDMX, with our partner Tactical Drones", dated 27 June 2022 (out of range). |
| Traf Signal (PA) | not confirmed | Saved pages and NestGen only. Light check. |
| American Security Force | americansecurityforce.com | Firecrawl search: service pages and a company news page, no events. |
| BigDipper (AR) | bigdipper.com.ar | Saved pages and NestGen only. Light check. |
| Connect and Protect (CA) | connectandprotect.ca | Firecrawl search: service pages only. |
| Datacont | not confirmed | Saved pages and NestGen only. Light check. |
| Quetalcompra | quetalcompra.com | Saved pages and NestGen only. Light check. |
| Reflex UAS (US) | reflexuas.com | Firecrawl search: presentations to Georgia trauma bodies (no event page). |
| Terabase Energy (US) | terabase.energy | Firecrawl search: product and job pages, a Fast Company list, no events. |

## Overlap with our accounts

Our accounts are mostly European, and this batch is in the Americas, so there is very little overlap.

| Event | Batch partners there | Our accounts there | Where in the app |
| --- | --- | --- | --- |
| NestGen 2026 (online, 29 Sep) | 8: DSLR Pros, Titan Protection, Walross Tech, UVT, FlytBase, Martin Fablet, C.P Galassi Ltda, ExoDrone | 1: Police zone Westkust (Christiaan De Ridder, speaker) | Loaded by the Belgium events run (`docs/research/be/events.md`) |
| IACP Conference (series) | Multicopter Warehouse, exhibitor 2026 | none at 2025 or 2026 (Milestone exhibited at 2025) | `docs/research/eu/events.md` |

No other edition loaded here has one of our accounts. The NestGen 2026 page also names the Civil Police of Bahia (Pompílio José Barbosa Jr, with Carlos Galassi), Latrobe City Council and Denver Water; these were not checked against our accounts and nothing was loaded for them.

Top events by number of batch partners present:
1. NestGen 2026: 8 partners.
2. NestGen 2025: 6 partners (Titan Protection, UVT, FlytBase, Akaki Kunchulia Consulting, UAVLatam, Drone Nerds).
3. NestGen 2024: 3 partners (Volatus Aerospace, UVT, FlytBase).
4. Every other edition has one batch partner. Commercial UAV Expo 2026 is the one trade show with two batch partners seen (Drone Nerds loaded; DSLR Pros only on Instagram), and FlytBase lists it too.

NestGen is Secura's own (FlytBase) summit, so these clusters show which Americas partners speak for us, not which outside shows they pick.

## Notes

- **Not loaded on purpose:**
  - UVT at Fire-Rescue International 2025, Booth 1365 (`c22f845a`): the event name is only in the page title, not in the saved text.
  - Aerial Prospex at CONEXPO-CON/AGG 2026 (`35660540`): same problem.
  - Volatus Aerospace at CANSEC 2026, Ottawa (`92672cd0`): the release says Volatus introduced its V-Cortex product "at CANSEC 2026" but states no booth or role.
  - Volatus Aerospace on the NestGen '24 advisory board (`8f607a64`): not a presence role.
  - Seiler, WLIA sponsor page (`6e1a7a93`): booth named, but no event name or year.
  - Multicopter Warehouse at Commercial UAV Expo 2025 (`3aa8cf55`): its event page is now a 404.
  - Exo Drone's Jean-Francois Pominville on the 2026 CIO Peer Forum page: "No sessions scheduled yet".
  - Drone Nerds at XPONENTIAL (booth 2407) and the Police Security Expo: press releases from 2022, out of range.
  - DSLR Pros at XPONENTIAL 2023 (booth 3437 with DJI): out of range.
- **Right company calls:**
  - C.P Galassi Ltda: the partner's website, carlosgalassi.com, presents Carlos Galassi as "CEO & Fundador da OCA Drones". The NestGen 2026 page names "Carlos Galassi, OCA Drones". Loaded under C.P Galassi Ltda on that website match; the legal link between C.P Galassi Ltda and OCA Drones is not on a saved page.
  - ExoDrone: "Exo Drone" on the page. A Quebec transport ministry list names "9090436 Canada Inc. sous Exo Drone", website exodrone.com (search result only). EXO Tactik is a different Quebec company.
  - Seiler: the pages are Seiler Geospatial (seilergeo.com), part of Seiler Instrument (seilerinst.com, the partner's domain).
  - UVT is Unmanned Vehicle Technologies; the NestGen pages use both names.
- **Dates:** the Energy Drone and Robotics Summit page gives "June 22 ... June 24" in its header and "June 16–18" in its text, so no dates were set. Multicopter Warehouse's IACP 2026, RE+ and TSPS pages do not name the city, so none was set (other pages say Orlando, Las Vegas and Frisco).
- **Not public safety:** several Multicopter Warehouse shows (GeoWeek, RE+, TSPS) and Seiler's are survey and energy shows. They are loaded because the owner asked where partners go, not only to public-safety shows.
- **Competitors and others seen:** at Commercial UAV Expo 2026, BRINC (Booth 845). ElevateUAV 2026 exhibitors named: ABZ Innovation, Vantage Robotics, Sentera, Votix, Inspired Flight, Autel. Drone Nerds' parent is XTI Aerospace.
- Manual sources for this batch: `manual-sources.md`, block "Batch americas".

## Loader and tool notes (no app code changed)

1. The known limit still applies: `fullName` is both the case-sensitive page quote and the stored name. No name in this batch was in capitals.
2. A dry run and a write both count one new series twice when a file has two editions of it ("new series 4" for Drone Nerds; ElevateUAV Summit is one series, so there are 3). The check after the write shows one series each.
3. `COUNTRY=XX` worked for the NestGen pages.
4. The Seiler "ISPLS Conference" scored 0.62 against "Conférence iSSUE", a different event; `"newSeries": true` was used.
5. A shell note, not a bug: in zsh, `page-text.mts $ids` with an unquoted variable passes all ids as one argument and the script fails on `"0".repeat(-916)`. Pass the ids as separate words.

## Searches run

- Firecrawl (`web-search.mts`, 21 queries, one run, output `firecrawl-search-1.txt`): Advexure, DSLRPros, Nine Ten Drones, Seiler, UVT, Titan Protection, Owl Radius, SkySense, Multicopter Warehouse, Drones Plus, MFE Inspection, Chopper4, Aerial Prospex, LinkedAll, Reflex UAS, Terabase Energy, American Security Force, Connect and Protect, Drones Made Easy, ICQ Tech, Akaki Kunchulia, each with "booth", "drone" or "drone security".
- Session web search (about 35 queries): Drone Nerds, Advexure, DSLR Pros, Volatus Aerospace, Nine Ten Drones, Falcon Unmanned, UVT, Titan Protection, RMUS, ExoDrone, Dots & Hawks, GEOINN with booth, exhibitor, conference, speaker, ISC West, GSX, IACP, FDIC, XPONENTIAL, Commercial UAV Expo, CANSEC, Farnborough; in Spanish and English for Dronestore (feria, stand), Runco (Expoagro), Aeroindustrial, Prodar, Walross, Tactical Drones (Expo Seguridad México), Drone Nerds LATAM (ESS+, Colombia), UAVLatam, Martín Fablet; in Portuguese and English for OCA Drones / Carlos Galassi (DroneShow, MundoGEO).
- Page opens (about 15): the NestGen 2024, 2025 and 2026 summit pages, Multicopter Warehouse's events list, UVT's events, SPH Engineering Demo Days, carlosgalassi.com, flytbase.com events, the CIO Peer Forum speaker page; seilergeo.com events, uvt.us events and the FRI 2025 page answered HTTP 403 to the session's fetch.
- Saved-page search: the 46 names across 1,021 saved pages.
