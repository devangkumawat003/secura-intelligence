# Partners at the events of the later country runs (18 Nov 2026)

The partner batches scanned the saved pages up to the Portugal run. This check scans the saved pages of every country events run since then for the 175 partners in the app (`partner` joined to `account`: canonical name, aliases, domain; FlytBase left out). Page ids came from every id in `docs/research/logs/events-2026-11-18/<cc>-*` plus the items of the `research:<cc>:events` feed. Short or all-caps names were matched case-sensitively, the rest case-insensitively, on word boundaries. Every hit was read in the saved text; only a role the page states became a row. No web search, no new pages saved.

## Summary

- 17 countries scanned in full (BG, GR, RO, PT, TR, HR, CZ, SI, RS, BA, SK, UA, HU, LV, EE, LT, AL), then MK and XK, then the small countries as far as their runs have saved pages (AT 43 pages, ME 4, the rest none yet).
- 9 rows loaded (Pending review) from 4 partners: Genetec 3 editions, Zephyr UAS 2, Coptrz 1, Drone2B 1.
- 3 Securiton rows for Austria are ready in a file but **not written**: the AT events run has not loaded its events yet.
- Most raw hits were false: the words "navigate" and "milestone", the phrase "tactical drones", and DJI product names.

## Hits per country

<!-- table -->
| Country | Pages scanned | True partner hits | Rows loaded |
| --- | --- | --- | --- |
| BG | 80 | Milestone Systems (already loaded), Dedrone (product), DJI (reseller) | 0 |
| GR | 43 | none ("navigate" twice) | 0 |
| RO | 59 | Genetec, SkyGrid | 1 |
| PT | 62 | none | 0 |
| TR | 62 | none | 0 |
| HR | 57 | DJI (reseller talk, product, partnership news) | 0 |
| CZ | 69 | Genetec (2 events), Coptrz, Avigilon (2023), Dedrone (2017) | 3 |
| SI | 45 | none | 0 |
| RS | 48 | DJI (product) | 0 |
| BA | 50 | none ("milestone") | 0 |
| SK | 54 | Zephyr UAS (Drontex 2024, 2025, 2026), DJI (product) | 2 |
| UA | 36 | none | 0 |
| HU | 35 | Drone2B, MyActionCam (2 events), DJI (product) | 1 |
| LV | 63 | ASTRID (EENA 2026), DJI (product) | 0 |
| EE | 40 | ASTRID (same EENA 2026 page) | 0 |
| LT | 39 | none ("tactical drones" in a session title) | 0 |
| AL | 40 | none | 0 |
| MK | 39 | none ("milestone", "navigate") | 0 |
| XK | 23 | none | 0 |
| AT | 43 (run not finished) | Securiton (3 events), DJI (product) | 0, 3 ready |
| ME | 4 (run not finished) | none | 0 |
| MT, CY, MD, LI, SM, AD, MC, VA | 0 (no pages saved yet) | not scanned | 0 |

## Rows loaded

All written Pending review through `load-partner-events.mts --write`. Every joined series kept its name (Black Sea Defense and Aerospace, Celostátní odborná konference ředitelů a zástupců městské a obecní policie, Drontex, Dronedge, BELÜGYI INNOVÁCIÓS KÉPESSÉGEK SZAKMAI BEMUTATÓ). No dates were set on joined editions.

<!-- table -->
| Partner | Edition | City, country | Role | People | Page |
| --- | --- | --- | --- | --- | --- |
| Genetec | Black Sea Defense and Aerospace 2026 (joined) | București, RO | exhibitor, stand B1529 ("Genetec * B1529", Canada section of the BSDA 2026 exhibitor list) | none | a1892df7 |
| Genetec | Celostátní odborná konference ředitelů a zástupců městské a obecní policie 2026 (joined) | Černá Hora, CZ | speaker | David Prachař, Account Executive, East and Central Europe, CZ/SK/HU (new contact): "Budoucnost práce se záznamy kamerových systémů" and "Bezpečná obec v praxi" | a85ffbff |
| Genetec | North America/Europe Airport Issues Conference 2026 (new series; not loaded by the CZ run) | Praha, CZ | panellist | Aksam Aboasali, "expert přes civilní letectví" (new contact): panel "Hybrid Threats & Aviation Security: Protecting Airports in a New Risk Environment" | 04c96e45 |
| Zephyr UAS | Drontex 2024 (joined) | SK | speaker | Štefan Dusza (new contact): BVLOS operations | c6a09a51 |
| Zephyr UAS | Drontex 2025 (joined) | Piešťany, SK | speaker | Štefan Dusza (linked): autonomous systems and AI | 72731d99 |
| Coptrz | Dronedge 2026 (joined) | Praha, CZ | presenter (programme slot "14:30 COPTRZ", no person named) | none | ebdfac9e |
| Drone2B | BELÜGYI INNOVÁCIÓS KÉPESSÉGEK SZAKMAI BEMUTATÓ 2025 (joined) | Remeteszőlős, HU | exhibitor (exhibitor list of the programme) | none | 6e8feac6 |

Files: `country-scan-genetec-events.json`, `country-scan-zephyr-uas-events.json`, `country-scan-coptrz-events.json`, `country-scan-drone2b-events.json`; write logs `country-scan-<partner>-load.txt`. The loader takes one partner per file, so there is one file per partner instead of a single `country-scan-events.json`.

### Ready, not written: Securiton in Austria

`country-scan-securiton-at-events.json` (dry run clean, 3 new series):

- DroneVation & Defence 2025, Wien, 23 Sep 2025: exhibitor ("Auf der Ausstellungsfläche zeigten … Schiebel, Securiton"), page 3bff5ee0.
- Drohnenforum Österreich 2025, 23 Jan 2025: exhibitor ("Aussteller … SCHIEBEL SECURITON"), page 7461ee9d.
- Dronevation & Defence 2026, Wien: Christoph Süß (existing contact at Securiton) under "Program & Speakers", page c541e596.

Once the AT run has loaded these events, add `joinSeries` with the AT run's exact series names (the 2025 and 2026 pages spell it "DroneVation" and "Dronevation", so both must point at one series), dry run, then `--write`.

## Mentions left as notes

- **SkyGrid** (skygrid.ro, Cluj): "Organizat de La Înălțime Drone Academy, în parteneriat cu Universitatea Babeș-Bolyai și SkyGrid" for the first Cluj Drone Industry Forum (6 June 2026), page ed100eab. The page says "in partnership with", not organiser or sponsor, and the RO run did not load the event. For the owner to decide.
- **ASTRID** at EENA Conference 2026 (Riga): the programme PDF (f9949d8c) shows an "ASTRID, Belgium" speaker, probably Christophe Grégoire, Chief Operating Officer, but the PDF's columns are interleaved. No continuous words name the person with ASTRID, so nothing was loaded. A clean programme page would settle it.
- **Zephyr UAS** at Drontex 2026: the speakers page (5b6ddb6c) has "Speaker ZEPHYR UAS, APROP" and a biography of "Štefan", but no full name. Not loaded.
- **MyActionCam**: Damak Ferenc, ügyvezető, MyActionCam Magyarország Kft., DJI Dock talk at the III. Drónkonferencia (15 to 16 May 2023, page e6009f3b), outside 2024 to 2027. Pataki András, MyActionCam Magyarország, talk at the HTE drón szakmai nap (e728b81f): the page states no year and the event is not in the app.
- **Avigilon**: Petr Prokeš and Lukáš Senohrábek, Avigilon, talk at Konference "Bezpečné město" (26 to 27 Oct 2023, page 29266cc6), outside the range.
- **Dedrone**: "Vystoupí mimo jiné zástupci firem DeDrone" at the UAVA conference in Plzeň (2017, page e73d2281), outside the range. In BG the police academy demo neutralised a drone "чрез устройството Dedrone" (c4c13dfe): a product in use, not a role.
- **DJI**: only through resellers or products. COPTER.BG, "домът на DJI Enterprise в България", on the Inter Drone Expo home page (d8c070ae); AVITEH's "DJI Dock 3 i FlightHub2" talk (Mario Jertec) and a DJI prize draw at Osijek Drone Expo (7cc4aead); HGSS's partnership news with DJI (Dock 4 prototype testing, ed7839d2) is not an event. Product names elsewhere: DJI FlyCart 30 at ITAPA (SK), DJI Mavic 3T at the Bratislava city police conference (SK), DJI M300 (CZ), DJI Phantom 4 Pro at Drone Day Niš (RS), DJI Mavic 3 (LV), DJI Matrice 300 (EE), DJI M350 RTK (AT).
- **Milestone Systems**: Andrew Burnett at the Bulgarian Security Summit 2026 is already loaded from `milestone-events.json`. Adria Security Summit 2025 (award winner) stays a note there.
- False hits: "navigate" (GR, RS, SK, MK), "milestone" (RO, HR, RS, BA, LV, MK, AT), "tactical drones" (BG Frontex page, LT session title).

## Events where partners and our accounts meet

From the app after the writes: partners from presences and partner people's appearances; our accounts from `v_event_accounts` (which leaves partners out). Editions in the countries of this check.

<!-- table -->
| Edition | Partners present | Our accounts at the same edition |
| --- | --- | --- |
| Celostátní odborná konference ředitelů a zástupců městské a obecní policie 2026 (Černá Hora) | Genetec (David Prachař, speaker) | 6: Fire Rescue Service of the Czech Republic; Police of the Czech Republic; Ministry of the Interior; Písek; South Moravian Region Regional Police Directorate; Brno |
| Black Sea Defense and Aerospace 2026 (București) | Genetec (exhibitor) | 5: General Inspectorate for Emergency Situations; General Inspectorate of Romanian Police; General Inspectorate of the Romanian Gendarmerie; Ministry of Internal Affairs; Ministry of National Defence |
| BELÜGYI INNOVÁCIÓS KÉPESSÉGEK SZAKMAI BEMUTATÓ 2025 (Remeteszőlős) | Drone2B (exhibitor) | 5: Hungarian National Police Headquarters; Ministry of the Interior; Hungarian Prison Service Headquarters; National Ambulance Service; National Directorate General for Disaster Management |
| Dronedge 2026 (Praha) | Coptrz (presenter) | 4: Ministry of Defence; Moravské Budějovice; Plzeň; Ústí nad Labem |
| Drontex 2025 (Piešťany) | Zephyr UAS (Štefan Dusza, speaker) | 1: Trnava Self-Governing Region |

Partners present with none of our accounts yet: Bulgarian Security Summit 2026 (Milestone Systems), MILESTONE TECHNOLOGY DAY ROMANIA 2025 (Milestone Systems, organiser), Drontex 2024 (Zephyr UAS, sponsor and speaker), North America/Europe Airport Issues Conference 2026 (Genetec), Unmanned Aircraft Systems and the Evolving Regulatory Environment 2025 (Drone2B), World Border Security Congress 2026 in Vienna (Sirius Insights, Securiton).
