# Partner events, batch europe-1 (18 Nov 2026)

Scope: the 31 European resellers, integrators and service partners in `batch-europe-1.tsv`. Where each one is an exhibitor, sponsor, organiser, presenter or speaker, editions 2024, 2025, 2026 and announced 2027. Method: `docs/research/method/partner-events-research.md`; worked example `milestone-events.md`.

How this was done:
- Every loaded row comes from a page saved in the app (feed `research:<cc>:partner-events`, AUTO_READ=0). Pages whose dates or host names our normal fetch drops (Cork Chamber, Luma, heliguy, Targi Kielce) were also saved as the page's own text (`save-pasted.mts`).
- Every name, title, role quote and event name was checked against the saved text by `docs/research/logs/partners-2026-11-18/europe-1/build-europe-1-json.py` (0 misses), then by the loader's own quote check (0 skips).
- Before searching the web, the saved text of all 891 pages from the events runs (`docs/research/*/events.md`, Milestone) was searched for the 31 partner names. That found 7 of the rows below, all at editions already in the app.
- Loader output: `europe-1-load.txt`. Work files: `docs/research/logs/partners-2026-11-18/europe-1/` (picks `*.tsv`, save outputs `*-save.txt`, saved text `text/<id>.txt`, `dry-1.txt`, `write-1.txt`).

## Summary

- 11 of 31 partners have at least one event with proof. 17 editions loaded: 7 editions already in the app and 10 new editions. Two of the new editions belong to series already in the app (Dronitaly 2024, POLSECURE 2024); the other 8 are in 7 new series.
- Presences: exhibitor 6, sponsor 2, organiser 3, presenter 2 (13 in all).
- People: 7 new contacts at partners, 7 speaker appearances. No existing person was linked and none was held.
- Years: 2024: 5, 2025: 5, 2026: 7. No 2027 edition with a batch partner named was found.
- 20 partners have no event found (list below).

## Events by partner

Page ids are the first 8 characters of the `source_item` id; the JSON files have the full ids.

<!-- table -->
| Partner | Event (page words) | Edition | City, country | Role | Booth | People named | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AI View Group | Dronitaly | 2024 (9 to 11 Oct) | Bologna, IT | sponsor ("Gold Sponsors: Abzero, Aiviewgroup") | - | none | held | `1a92eee9` |
| AI View Group | REAS | 2026 (8 to 10 Oct) | Montichiari, IT | speaker | - | Alberto DE VITIS (sales director di Aiviewgroup), speaker: "Droni e Protezione Civile: dalla prevenzione al coordinamento dell'emergenza" | announced | `47ac88a1` |
| AMKVO | Sweden Air Mobility | 2026 (21 to 22 Oct) | Stockholm, SE | speaker | - | Alexander Paulusson ("Grundare och VD för AMKVO AB"), speaker | announced | `fc7f8387` |
| AMKVO | Totalförsvarsmässan (with SKYDD) | 2026 (20 to 22 Oct) | Stockholm, SE | exhibitor ("Vi finns i monter A39:34") | A39:34 | none | announced | `84a52650`, dates `127d5b82` |
| Citymesh | SPIK | 2025 (25 to 26 Mar) | Bern, CH | speaker | - | Hans Similon (Citymesh), speaker: "First Responder Drones in Action for the Belgian Police and Fire Department", with Swisscom Broadcast | announced | `4a587d45` |
| Citymesh | BEDEX | 2026 (dates not on the page) | Brussels, BE | exhibitor ("present at two strategic locations in Hall 7. At Stand 100") | Hall 7, Stand 100; also on the DronePort stand | none (Theo Francken visited the stand) | held | `7d67b48f` |
| DroneBase | DRONI, RICERCA AVANZATA E IMPRESE: L'INNOVAZIONE AL SERVIZIO DELLA PUBBLICA AMMINISTRAZIONE (Dronitaly at ENEA Brasimone) | 2025 (16 Sep) | Brasimone, IT | presenter (company presentations with flight tests) | - | Fabio De Matteis (CEO Dronebase), speaker | announced | `0444d1b7`, `1bb97670` |
| Drone2B | Unmanned Aircraft Systems and the Evolving Regulatory Environment (Ludovika University conference, flight show) | 2025 (12 Sep) | Orczy Square (city not on the page), HU | presenter ("The show featured ... the Hungarian firm Drone2B") | - | none | held | `5cd55d20` |
| EuroUSC Italia | ROMA DRONE CONFERENCE | 2024 (17 Oct) | Roma, IT | sponsor ("sponsor EuroUSC Italia"), speaker | - | Marco DUCCI (CEO), speaker: "Processi di certificazione a supporto della IAM" | held | `5f9a5cc4`, sponsor `468330ae` |
| EuroUSC Italia | The Impact of Drone Technology on Society: benefits and challenge | 2025 (16 to 17 Oct) | Firenze, IT | speaker | - | Filippo Tomasello (Senior Partner), Sara Molinari (Technical Manager at EuroUSC), speakers: "Drones for Medical Logistics – Issues and Perspectives" | announced | `c7d2377f` |
| GeoAerospace | Xperience Day \| GeoAerospace x FlytBase | 2026 (6 May) | Maynooth, IE | organiser ("Hosted By FlytBase, Inc. GeoAerospace Ltd") | - | none | held | `f105f347`, date `6ac2c539` |
| Heliguy | DJI Dock 2 Demo Day | 2024 (10 Jun) | Birtley, GB | organiser ("staged the UK's first public demonstration of the DJI Dock 2") | - | none | held | `89c17af3` |
| Heliguy | Emergency Robotics Summit (UKERRO) | 2025 (26 to 27 Apr) | Greater Manchester Fire & Rescue Training & Safety Centre, GB | exhibitor | - | none | held | `51ada16b` |
| Heliguy | Emergency Robotics Summit (UKERRO) | 2026 (dates not on the page) | Bury, GB | exhibitor | - | Accountable Manager and Head of Training spoke; no names | held | `ec5bf8a4` |
| Inn Pro | POLSECURE | 2024 (23 to 25 Apr) | Kielce, PL | exhibitor (entry "DJI ENTERPRISE Reprezentowane przez INNPRO ROBERT BŁĘDOWSKI SP. Z O.O.") | F-12 | none | announced | `41056619` |
| LUGN Security | FireSafety & Security Event | 2026 (15 to 16 Apr) | Den Bosch, NL | exhibitor (Explicate's CEO points visitors to "the stands of some of our other partners ... and LUGN Security") | - | none | held | `796bc71d` |
| Munster Drone | Elios 3 Ultrasonic Testing Sensor Demo | 2024 (23 May) | Millstreet, IE | organiser ("our in-person demo hosted by Munster Drone Services") | - | none | announced | `109ed6b4` |
<!-- /table -->

## Partners with no event found

| Partner | Website | What was checked |
| --- | --- | --- |
| Abot (FR) | abot.fr | Site home and news ("Démonstrations produits", no dated show); web: Milipol, Salon des maires, sapeurs-pompiers, UAV Show; the saved event pages. Only an agri listing on Vinitech-SIFEL (no year, no stand). |
| Addonxpert (FR) | addonxpert.com | Site home ("Our latest news" empty); web: APS, Expoprotection, Milipol, Genetec events; saved event pages. |
| Adesco (GR) | adesco.gr | Site home (no news or events); web: DEFEA 2025, Greek drone shows. |
| Aerial Solutions (IT) | not confirmed | Web: Italian DJI Enterprise dealers, Dronitaly, KEY Rimini. The name is too generic to tie a page to this partner. |
| Agro Drones (LV) | not confirmed | Web: Latvian agri drone shows, Riga Drone Summit, Baltic Security. |
| Ambos Security (DE) | ambos-security.com (CRM) | Web: Security Essen, Drohnenkongress, Fraunhofer "AMBOS" (a namesake research project, not this company). |
| Coptrz (GB) | coptrz.com | Events page (empty, loaded by script), blog page 1; web: Emergency Services Show, Security & Policing, Geo Business, Commercial UAV Show. Its own Commercial Drone Exhibition was in 2022 (out of range). An "ESS" exhibitor page is the Environmental Services & Solutions Expo, not the Emergency Services Show. |
| Cybrid Thrust (BE) | cybridthrust.com | Web: Eurosatory, XPONENTIAL Europe, International Drone Show. Delegation page and CIPRE 2026 post could not be saved (manual sources). |
| Dlos.ai (ES) | dlos.ai | Site ("Coming soon", no news); web: UNVEX, SICUR. |
| Dokstacija.lv (LV) | dokstacija.lv | Baltic Security & Safety Conference exhibitor link is a 404 (manual sources). |
| Drone Architect (BE) | drone-architect.be | Site (cases and training, no dated events); web: Belgian BVLOS conferences, EU Drone Summit. |
| Drone Flight Academy (NL) | not confirmed | Web: Dutch trade fairs, DJI UTC news (training partner, no event). |
| DroneStars (NL) | not confirmed | Web; FlytBase lists "Xperience Day - DroneStars", 1 May 2026, role not stated (note). |
| Droneland (NL) | droneland.nl | Site showroom and business pages; web: Amsterdam Drone Week, NL Drone Dag. |
| Droprise (BE) | droprise.be | Web; Xperience Day Droprise x FlytBase, 5 May 2026, Oostende: the page names a host person, not the company (note). |
| Geodirect (NL) | geodirect.nl | Web; Xperience Day Geodirect SKYLAB x FlytBase, 13 May 2026, Kamerik: host Timothy Wattimena, the company's role is not stated (note); MATEXPO 2025 "Geodirect Belux" page HTTP 500. |
| Groupe Protec (FR) | not confirmed | Web: APS, Milipol, UAV Show; "Protec Groupe" at the Paris Air Show is a namesake (surface treatment). FlytBase lists "Xperience Day - Groupe Protec", 24 Apr 2026, Paris, role not stated (note). |
| IDS (GR) | not confirmed | Web: DEFEA, Greek DJI dealers. The short name could not be tied to a company site. |
| LUGN (NL, CRM row) | lugnsecurity.com | Same company as LUGN Security; its event is loaded under "LUGN Security", the website partner row. |
| Megadron Poland (PL) | megadron.pl | Web: Polish drone fairs (Drone World Expo, DRONETECH, MSPO, POLSECURE, IFRE). Only the shop catalogue appears. |

## Overlap with our accounts

Editions where a batch partner is present and our accounts are already loaded (from the `docs/research/*/events.md` runs), sorted by how many of our accounts are there.

| Event | Partner and role | Our accounts there | Where in the app |
| --- | --- | --- | --- |
| REAS 2026, Montichiari | AI View Group, speaker (Alberto DE VITIS) | 8: Civil Protection Department, State Police, Financial Guard, ARES 118 Lazio, AREU Lombardy, CFVA Sardinia, Sicilian Region, Cosenza Provincial Fire Command | `docs/research/it/events.md` |
| SPIK 2025, Bern | Citymesh, speaker (Hans Similon) | 5: FOCP, St. Gallen Cantonal Police, Aargau Cantonal Police, Zurich City Police, Zurich Protection & Rescue | `docs/research/ch/events.md` |
| POLSECURE (series), Kielce | Inn Pro, exhibitor 2024 | 4 at the 2026 edition; none loaded at 2024. Same series, different edition | `docs/research/pl/events.md` |
| Sweden Air Mobility 2026, Stockholm | AMKVO, speaker (Alexander Paulusson) | 3: Swedish Police Authority, Swedish Sea Rescue Society, Region Gävleborg | `docs/research/se/events.md` |
| Dronitaly at ENEA Brasimone 2025 | DroneBase, presenter (Fabio De Matteis) | 2: Emilia-Romagna Region, ISPRA | `docs/research/it/events.md` |
| ROMA DRONE CONFERENCE 2024 | EuroUSC Italia, sponsor and speaker (Marco DUCCI) | 1: State Police | `docs/research/it/events.md` |
| The Impact of Drone Technology on Society 2025, Firenze | EuroUSC Italia, speakers (Filippo Tomasello, Sara Molinari) | 1: Metropolitan City of Florence | `docs/research/it/events.md` |
| Dronitaly (series), Bologna | AI View Group, Gold Sponsor 2024 | 21 at the 2026 edition; none loaded at 2024 | `docs/research/it/events.md` |
| Totalförsvarsmässan 2026 (with SKYDD), Stockholm | AMKVO, exhibitor | none loaded yet | `docs/research/se/events.md` (checked, no programme) |

Not found for any batch partner on the saved pages of INFOPOL / XPO112 2026, Security Essen, INTERSCHUTZ, Milipol, GPEC, Amsterdam Drone Week, the Emergency Services Show, Dronitaly 2026, SICUR or UNVEX.

Top events by number of batch partners present: every loaded edition has one batch partner. The only cluster is the FlytBase Xperience Days of April and May 2026: five batch partners are named in those event titles (GeoAerospace loaded as organiser; Droprise, Geodirect, DroneStars and Groupe Protec as notes because the role is not stated).

## Notes

- **Not loaded on purpose (role not stated, or no date):**
  - FlytBase Xperience Days with Droprise (5 May 2026, Oostende), Geodirect (13 May 2026, Kamerik), DroneStars (1 May 2026) and Groupe Protec (24 Apr 2026, Paris). Each is on `flytbase.com/events` (`6ac2c539`). The Luma pages for Droprise and Geodirect name a host person (Kristof Beirnaert; Timothy Wattimena), not the company.
  - DroneBase X FlytBase Launch Day (`da3b9e43`): no date or place.
  - Munster Drone Services' DJI Dock 2 demo, 26 Sep 2024, Millstreet (`439c9412`): it is held at their site and booked through them, but the page never says "hosted by".
  - KIELCE IFRE EXPO 2025 (`36dd2b32`): the exhibitor entry is "DJI ENTERPRISE" and only says the brand "is represented by an Authorized Distributor - INNPRO". Our accounts at that edition: 5 (State Fire Service HQ, Opole Regional Fire HQ, Ministry of the Interior and Administration, Government Centre for Security, City of Kielce).
  - LUGN Security at the Twente Airport security workshop, 30 Oct 2025 (`03649d4d`): named as a partner of Twente Airport/Space53, without a stated role.
- **Names in capitals:** the page writes "Alberto DE VITIS" and "Marco DUCCI". The partner loader checks the full name exactly as the page spells it and stores that spelling, so both contacts are saved in capitals (see loader notes).
- **EuroUSC:** the Firenze page says "EuroUSC, Rome, Italy", not "EuroUSC Italia". It was loaded under EuroUSC Italia. Web sources say Unifly has since bought EuroUSC Italia and renamed it Unifly Consulting.
- **AI View Group** is now majority owned by ENAV (the REAS page says "Aiviewgroup (gruppo ENAV)").
- **Inn Pro** appears on Targi Kielce as "INNPRO Robert Błędowski Sp. z o.o.", DJI Enterprise's authorised distributor in Poland. The 2024 page says booth F-12; a search snippet said G-23. The saved page wins.
- **Competitors and others seen:** heliguy showed DJI Dock 3, M400, Matrice 4TD and Elistair at ERS 2026, and shared its ERS 2025 stand with DroneControl and AirHUD. At the Ludovika show, High Lander and the Rapid Response Police also flew.
- Manual sources for this batch: `manual-sources.md`, block "Batch europe-1".

## Loader and tool notes (no app code changed)

1. `load-partner-events.mts` has no field for the spelling on the page. `fullName` is both the quote-checked name (case sensitive) and the stored name, so a name printed in capitals is stored in capitals. The events loader keeps `name` (page) and `fullName` (stored) apart; the partner loader could do the same.
2. "presenter" is not accepted as a role token. A company presentation loads only as `role: "speaker"` with `"partnerPresents": true` (used for DroneBase and Drone2B).
3. `save-web-picks.mts` with `COUNTRY=XX`, which the method allows, passes "XX" to Firecrawl as a location, and Firecrawl answers HTTP 400 "Invalid country code". This is why the NestGen pioneers page did not save.
4. A dry run counts the same new series twice when one file has two editions of it ("new series 3" for heliguy; there are 2).
5. Our normal fetch drops dates and host names on Luma and Cork Chamber pages. `save-pasted.mts` keeps the hosts and the Cork Chamber dates; Luma dates sit only in the page's JSON, so they come from `flytbase.com/events`.

## Searches run

- Firecrawl (`web-search.mts`, 16 queries, one run): the partner name with "drone" plus its country or language, for website confirmation: AI View Group, AMKVO, Abot, Addonxpert, Adesco, Aerial Solutions, Agro Drones, Ambos Security, Citymesh, Coptrz, Cybrid Thrust, Dlos.ai, Dokstacija.lv, Drone Architect, Drone Flight Academy, Drone2B. Output: `docs/research/logs/partners-2026-11-18/europe-1/firecrawl-search-1.txt`. Firecrawl was slow while other agents were searching (about 30 s a query), so the rest of the discovery used the session's web search.
- Session web search (about 45 queries): each partner with stand, booth, exhibitor, beurs, salon, fiera, targi, mässa, kiállítás, speaker, conference, plus the named events (Emergency Services Show, Security & Policing, INFOPOL, Milipol, DEFEA, UNVEX, SICUR, Dronitaly, PolSecure, Skydd, Baltic Security), and "Xperience Day" for the FlytBase partner days. Every row above was then saved and read from the app's own copy.
- Saved-page search: the 31 names across the 891 pages saved by the events runs.
