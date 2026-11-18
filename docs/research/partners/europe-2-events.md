# Europe batch 2 partners: events 2024 to 2027 (18 Nov 2026)

Scope: the 31 partners in `docs/research/partners/batch-europe-2.tsv` (European drone resellers, integrators and service partners). Method: `docs/research/method/partner-events-research.md`. Worked example: `milestone-events.md`.

How this was done:
- Each partner's website was confirmed first (domain in the TSV, or found and checked against the company name), then its own news and events pages, then web searches for the name with trade fair, stand, booth, exhibitor, speaker or conference words, in its own language and in English.
- Every row comes from a page saved in the app (feed `research:<cc>:partner-events`, AUTO_READ=0). Pages whose text our normal fetch dropped (Droniq posts, Targi Kielce exhibitor pages, DRONExpo exhibitor page) were saved again as the page's own text with `save-pasted.mts`. The page id in the tables is the page whose text holds the words.
- Status "announced" means the only proof is a page written before the event; "held" means a recap or a page written after it.
- Loaded with `scripts/research/load-partner-events.mts` (dry run, fixes, then `--write`). Output: `europe-2-load.txt`. Work files: `docs/research/logs/partners-2026-11-18/europe-2/` (picks, save outputs, saved text in `text/<id>.txt`, dry runs, writes, overlap).

## Summary

- 8 of 31 partners have at least one event with proof: Securiton, Droniq, Sirius Insights, TPI, Wolf Avionic (in the app as "Wolf Avoinic"), Navigate, Topview, Zephyr UAS.
- 33 rows in the files; 32 partner editions loaded. That is 27 different editions, because Securiton and Droniq share XPONENTIAL Europe 2026, ILA Berlin 2026, EUDEX 2026 and Security Essen 2026, and Securiton and Sirius Insights share the World Border Security Congress 2026.
- Presences loaded: exhibitor 23, presenter 3, sponsor 2, organiser 1 (29).
- People: 7 new contacts at partners (Securiton 1, Droniq 4, Wolf Avionic 2). Appearances: speaker 9, panellist 4. One contact only (Jan-Eric Putze quoted on the XPONENTIAL Europe 2026 recap).
- Series: no fuzzy-match joins; every join is named in the file. Joined existing series: Security Essen, GPEC, POLSECURE, LocalDrone, Tecnosec DRONExpo. New series: Perimeter Protection, EUDEX, SicherheitsExpo, ILA Berlin, World Border Security Congress, XPONENTIAL Europe, Enforce Tac, AERODRONES, HUSUM WIND, Combined Naval Event, EURONAVAL, DSEI UK, DIMDEX, DJI Enterprise Roadshow, BALTEXPO, LAS-EXPO, EXPO-GAS, WETEX & Dubai Solar Show, Drontex. Every new series name equals the event name on its page, without the year.
- 23 partners: no event found with proof (what was checked is listed below).

## Events

Page ids are the first 8 characters of the `source_item` id; the JSON files have the full ids and second pages.

### Securiton (Securiton Deutschland, partner.securiton.de) · `securiton-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Enforce Tac | 2026 (23 to 25 Feb) | Nürnberg, DE | exhibitor | Hall 9, Stand 9-563 | none named | announced | `33efab9e` |
| XPONENTIAL Europe | 2026 (24 to 26 Mar) | Düsseldorf, DE | exhibitor | Hall 1, Stand A39 | none named | announced | `9d104567` |
| World Border Security Congress | 2026 (14 to 16 Apr) | Vienna, AT | speaker (no stand stated) | - | Christoph Süß, speaker: "Threats from the Third Dimension" (Technology Workshop) | announced | `471f3f7d` |
| GPEC | 2026 (20 to 22 May) | Leipzig, DE | exhibitor | - | none named | announced | `2a1a7c11` |
| ILA Berlin | 2026 (10 to 14 Jun) | Berlin, DE | exhibitor | Hall D, Stand 470 | none named | announced | `94077c86` |
| SicherheitsExpo | 2026 (1 to 2 Jul) | München, DE | exhibitor | Hall 2, Stand J03 | Christoph Süß (expert in drone detection and defence), speaker: "The Power of Integration – Drone Detection and Robotics in a Shared Situational Awareness Picture" | announced | `b46db2ce` |
| Security Essen | 2026 (22 to 25 Sep) | Essen, DE | exhibitor | Hall 7, Stand F12 | none named | announced | `d5db478d` |
| EUDEX | 2026 (22 to 25 Sep) | Essen, DE | exhibitor | 4B21 | none named | announced | `d5db478d` |
| Perimeter Protection | 2027 (19 to 21 Jan) | Nürnberg, DE | exhibitor | Hall 2, Stand 302 | none named | announced | `cb352d1e` |

### Droniq (Droniq GmbH, Frankfurt, DFS subsidiary) · `droniq-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AERODRONES 2024 | 2024 | Friedrichshafen, DE | exhibitor | Hall A2 | Jan-Eric Putze (CEO), speaker: BOS Radar App | held | `c21c6452` |
| AERO Drones | 2025 | Friedrichshafen, DE | exhibitor, presenter (seven Droniq talks and panels listed, no names) | hall B4, stand 400 | none named | announced | `89d45574` |
| Security Essen 2024 | 2024 (17 to 20 Sep) | Essen, DE | speaker | - | Alexander Tummes (expert for aviation law), speaker; Jan-Eric Putze (CEO of Droniq GmbH), speaker | held | `cd7c1e6d` |
| HUSUM WIND 2025 | 2025 (talk on 18 Sep) | Husum, DE | speaker | - | Alexander Tummes, speaker: "Alles (r)Recht einfach" | announced | `936cc344` |
| XPONENTIAL Europe | 2026 | Düsseldorf, DE | presenter (U-Space live demonstration, conference programme) | - | Ralph Schepp, panellist (with Vladimír Foltín, EASA); Jan-Eric Putze quoted (contact only) | held | `89b5ebc3` |
| ILA Berlin 2026 | 2026 | Berlin, DE | exhibitor (on the DFS booth) | DFS booth, Hall C / Booth 201 | Jan-Eric Putze (CEO, Droniq GmbH), speaker: "Airspace Sovereignty: An Integrated Approach to UTM and Drone Detection" | announced | `ad7a25d5` |
| EUDEX 2026 | 2026 (22 to 25 Sep) | Essen, DE | exhibitor (joint stand of the state of Hesse) | Hall 3, Booth 3A27 | none named | announced | `bf43fc02` |
| Security Essen 2026 | 2026 | Essen, DE | speaker | - | Alexander Tummes (Senior Aviation Manager), speaker at the II. Europäische Drohnen-Fachtagung; Thilo Vogt, panellist at the Blaulichtforum | announced | `a55b9e8b`, `bf43fc02` |

### Sirius Insights (Sirius Insight, siriusinsight.ai) · `sirius-insights-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Combined Naval Event 2024 | 2024 | - | exhibitor | - | none named | held | `262a9c06` |
| EURONAVAL | 2024 | - | exhibitor | - | none named | held | `140b93eb` |
| DSEI UK 2025 | 2025 | GB | exhibitor | Maritime Zone | none named | held | `ecdf09a1` |
| DIMDEX 2026 | 2026 | Doha, QA | exhibitor (UK Ministry of Defence Pavilion) | Hall 6, Stand H6-326 | none named | announced | `7c0206e5` |
| World Border Security Congress | 2026 | Vienna, AT | exhibitor | Stand 26 | none named | announced | `8b49c90d` |

### TPI (TPI Sp. z o.o., tpi.com.pl, DJI and Topcon dealer, Warsaw) · `tpi-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| POLSECURE | 2024 (23 to 25 Apr) | Kielce, PL | exhibitor (DJI Dock 2 and DJI Enterprise listed as its products) | - | none named | held | `23f673d6` |
| DJI Enterprise Roadshow 2024 | 2024 (21 to 28 May) | Gdańsk, Poznań, Wrocław, Kraków, Warszawa, PL | organiser | - | none named | announced | `27d7a916` |
| BALTEXPO 2025 | 2025 | Gdańsk, PL | exhibitor | A.13 | none named | announced | `2b3f416f` |
| LAS-EXPO | 2026 (13 to 15 Mar) | Kielce, PL | exhibitor | - | none named | held | `3e903147` |
| POLSECURE | 2026 (21 to 23 Apr) | Kielce, PL | exhibitor | - | none named | held | `9f082edd` |

### Wolf Avionic (Wolf/Avionic, Majadahonda; partner row name "Wolf Avoinic") · `wolf-avionic-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LocalDrone | 2026 (10 Jun) | Las Rozas, ES | sponsor | - | Miguel Ángel Burgos (CEO), panellist; Juan José González (jefe de operaciones UAS), panellist: "Los drones en emergencias" | held | `9ecbf89e`, `8224ff61` |
| DroneExpo 2026 (Tecnosec DRONExpo) | 2026 (session on 6 Nov) | Madrid, ES | presenter (with Policía Local de Sant Josep de sa Talaia) | - | Miguel Ángel Burgos (CEO), speaker: "El ecosistema de drones de Sant Josep" | announced | `bc948a80` |

### Navigate (NaviGate Sp. z o.o., navigate.pl, Kraków) · `navigate-events.json`

| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| EXPO-GAS (13th Gas engineering Fair) | 2025 (8 to 10 Apr) | Kielce, PL | exhibitor | - | none named | held | `9b710dba` |

### Topview (TopView srl, topview.it) · `topview-events.json`

| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| WETEX & Dubai Solar Show 2025 | 2025 (30 Sep to 2 Oct) | Dubai, AE | exhibitor (Italian Pavilion, Agenzia ICE) | Hall 6, Stand 6-F8 | none named | announced | `d1f83c82` |

### Zephyr UAS (Slovakia) · `zephyr-uas-events.json`

| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Drontex | 2024 | SK | sponsor ("golden partner of the Drontex2024 conference") | - | none named (the post's author presented; no name on the saved page) | held | `3d0106ba` |

## Partners with no event found

<!-- table -->
| Partner | Website confirmed | What was checked |
| --- | --- | --- |
| Profunk | profunk.eu (ProFunk electric Service GmbH, radio and BOS communications) | Firecrawl: name with Funktechnik and Drohne; WebSearch: PMRExpo exhibitor and stand. No page names ProFunk at an event. |
| RAWview | rawview.co.uk (RAWview Drone Systems Ltd, warehouse drone automation) | Own news page (3 posts, none about events); WebSearch: LogiMAT, IntraLogisteX, Multimodal. DroneExpos business directory listing only. |
| RawTech | raw-tech.lv (RAW, Riga: inspection, C-UAS, training) | Own site (no news or events page); WebSearch: Riga drone exhibitions, Drone Summit 2025 and 2026. Found only a site visit to RAW-Tech in the Latvian Dual Use Export Forum 2026 programme (a visit, not a presence) and an EDI Latvia post without an event name. |
| SARL ARSEL | not found | Firecrawl "SARL ARSEL drone": only ARSEL Defense (Turkey) and other namesakes. Website not confirmed, so nothing searched further. |
| Scandinavian Drones | scandinaviandrone.com (Scandinavian Drone, founded in Norway in 2016, now based in Halland, Sweden) | Own home page and blog (product news only); WebSearch: messe stand, International Drone Show Odense, Drone International Expo Stockholm. |
| Securitas Spain | securitas.es | Own press release "Securitas demuestra las aplicaciones en seguridad … con drones" (a Dock 2 demonstration at Fira de Barcelona Gran Via, Nov 2024; no named event, so not a row); WebSearch: SICUR 2026 stand. |
| Skeye | skeye.com (Dutch survey and drone-in-a-box operator, Terra Drone group) | Own news page (7 posts, none about events); WebSearch: Amsterdam Drone Week exhibitor, drone-in-a-box speaker. |
| SkyGrid | skygrid.ro (Survey Topo Solutions SA, Cluj, DJI Enterprise dealer) | Own site returned 403 to our fetch; WebSearch: DJI Dock event, conference, stand. Only YouTube and social posts found. |
| Skydata Finland | skydata.fi (Skydata Oy) | Own site (no news or events page); WebSearch: messut, osasto, drone events. Found only a 2026 TED notice where Skydata is a tenderer. |
| Technologic DOO | not confirmed (a "Technologic Industry d.o.o." drone technician job in Samobor was found) | Firecrawl: name with drone and Croatia; only Orqa and other Croatian makers came back. |
| UAVONIC | uavonic.com (Bratislava) | Own site returned 403; WebSearch: výstava, konferencia, Drontex. FlytBase's own Slovakia case study names UAVONIC (not an event page). |
| Aeronovus | aeronovus.lv (domain from the TSV) | Firecrawl and WebSearch: Latvian drone exhibitions, Drone Summit. No page names Aeronovus. |
| Dron.am | dron.am (industrial drone operator, Armenia) | Firecrawl: name with drone; no event pages. |
| DronPro | probably dronpro.cz (Czech drone shop) | Firecrawl: name with DJI; only a shop article. Not confirmed as the same company. |
| Dronshop Romania | dronshop.ro / djiromania.ro | Firecrawl: name with DJI; WebSearch: târg, expoziție, stand. Shop, courses and social pages only. |
| EMY | emy.lv (domain from the TSV) | Firecrawl "EMY Latvia drones emy.lv": no results. |
| Enterprise UAV | enterpriseuav.co.uk (UK DJI Enterprise dealer) | Firecrawl: name with DJI Europe; WebSearch: Emergency Services Show, DroneX. No page names Enterprise UAV as an exhibitor. |
| Industrial Drone Services | industrialdroneservices.gr (IDS, Athens) | Own news (last posts 2020 and 2021, one DJI and IDS webinar in 2021); WebSearch: DEFEA 2025 and Greek exhibitions. |
| MyActionCam | myactioncam.hu (MyActionCam Magyarország Kft., Hungary) | Firecrawl: name with DJI Enterprise; WebSearch: kiállítás, stand. A 2025 presentation PDF on hte.hu credits MyActionCam, but the file returned 404 and the event is not named on it. |
| Skyair KZ | not found | Firecrawl: name with Kazakhstan drone; no company page came back. |
| SkylineDrones Romania | skylinedrones.ro (Skyline Drones SRL, Timișoara) | Own home page and blog (no events); WebSearch: conferință, expoziție, stand. A 2024 exercise (DACIA/TOMIS/OPEX 24) is named only on a personal LinkedIn profile. |
| Solectric | solectric.de (Solectric GmbH, DJI distributor and service partner) | Own home page and news (no events); WebSearch: INTERSCHUTZ and Messe stand. A DJI Enterprise webinar lists Solectric as a partner, without a venue. |
| StartCampus | startcampus.pt (Start Campus, Sines data centre campus, Portugal) | Firecrawl and WebSearch: drones and security; a data centre operator, not a drone company. No event pages with Start Campus as exhibitor or speaker. |

## Overlap with our accounts

Events where a partner of this batch is present and our accounts are already at the same edition in the app (from `docs/research/*/events.md` and the app's presences and appearances after the writes):

<!-- table -->
| Edition | Partners present (all batches) | Our accounts at the same edition |
| --- | --- | --- |
| LocalDrone 2026 (Las Rozas) | Wolf Avionic (sponsor, 2 panellists) | 9: Community of Madrid, Alcobendas City Council, Madrid 112 Security and Emergencies Agency (ASEM), Las Rozas de Madrid City Council, Benalmádena City Council, Fire Service of the Community of Madrid, Civil Guard, Madrid City Council, Valencia Provincial Fire Consortium |
| POLSECURE 2026 (Kielce) | TPI (exhibitor) | 4: Police General Headquarters (exhibitor), Border Guard Headquarters (exhibitor), State Fire Service Headquarters (delegation), Polish Medical Air Rescue (LPR) (delegation) |
| GPEC 2026 (Leipzig) | Securiton (exhibitor) | 3: Federal Agency for Technical Relief (THW), Federal Office of Civil Protection and Disaster Assistance, Augsburg Fire Department (Berufsfeuerwehr) |
| Tecnosec DRONExpo 2026 (Madrid) | Wolf Avionic (presenter, CEO speaking with Sant Josep) | 3: Madrid City Council (exhibitor), Civil Guard, Sant Josep de sa Talaia Town Council (presenting with Wolf Avionic) |
| Security Essen 2026 (Essen) | Securiton (exhibitor), Droniq (2 people), Milestone Systems (exhibitor) | none of our accounts named yet on a saved page |
| POLSECURE 2024 (Kielce) | TPI (exhibitor), Inn Pro (exhibitor) | none |

Top events by number of our partners present: Security Essen 2026 (3: Securiton, Droniq, Milestone Systems); then 2 each: XPONENTIAL Europe 2026, ILA Berlin 2026 and EUDEX 2026 (Securiton and Droniq), World Border Security Congress 2026 (Securiton and Sirius Insights), POLSECURE 2024 (TPI and Inn Pro).

Top events by overlap with our accounts: LocalDrone 2026 (9 accounts), POLSECURE 2026 (4), GPEC 2026 (3), Tecnosec DRONExpo 2026 (3, and our account Sant Josep presents together with Wolf Avionic).

## Notes

- **Partner row name.** The app's partner row is "Wolf Avoinic" (spelling from the CRM). The company calls itself Wolf/Avionic or Wolf Avionic. The file uses the app's name so the loader finds the row.
- **Cleaner bug (`&lsaquo;`).** The Targi Kielce pages saved as pasted text keep the HTML entity `&lsaquo;` in the breadcrumb ("POLSECURE &lsaquo; List of exhibitors &lsaquo; TPI SPÓŁKA …"). Those breadcrumbs are the only words on the page that tie the company to the exhibitor list, so the presence words quote them exactly, entity included. No name failed because of it. `save-pasted.mts` decodes accented letters but not `&lsaquo;` / `&rsaquo;`.
- **Pages our fetch drops.** Droniq's posts saved only the site menu (1,648 characters, the same for each post); DRONExpo's exhibitor page and the Targi Kielce exhibitor pages saved only a cookie banner. The Droniq and Kielce pages were saved again with `save-pasted.mts` and read fine. The DRONExpo exhibitor page for Wolf/Avionic still saves without its content (JavaScript), so its stand at DRONExpo 2026 ("Stand C17", seen with a page fetch, not saved) is not loaded.
- **Left out, page too thin or not a stated role:**
  - Droniq at Enforce Tac 2026: "Our colleague Ariel Aronov was on site" (a visit, no presence), `e4da55bf`.
  - Droniq at AGRITECHNICA: 2023, outside 2024 to 2027.
  - Droniq's HUSUM WIND product listing: the page now returns "This page does not exist", `bf947479`.
  - Securiton at Security Essen 2024: only "As Security 2024 proved to be a real highlight trade fair", with no stand stated, `d5db478d`.
  - Securiton's Enforce Tac exhibitor page: 404, `2f657893`.
  - Sirius Insight at the Commonwealth Maritime Domain Awareness Summit, as sponsor (`5e11935a`) and in a panel (`91729bcc`): neither saved page states the year.
  - Sirius Insight's CEO at Business Question Time: the post body is not in the saved text, `2f7c2936`.
  - Sirius Insight at CHOGM 2026 (attended), the Indo-Pacific Defence Engagement Conference 2024 (attendance) and the NATO Digital Ocean Industry Symposium 2024 (participation): not saved, because these roles are notes, not rows.
  - Topview at the Roma Drone Conference 2024: "TopView" is named among the speaking companies (`5a92790a`), but the page gives neither the legal name nor the website, so it may be a namesake. Not loaded.
  - NaviGate at IDE World of Measurements: 2022, outside the window.
  - NaviGate at Drone World Expo 2026: a sponsored article names "navigate gis", which may not be NaviGate Sp. z o.o.
  - NaviGate at AGROTECH and LAS-EXPO 2024: the exhibitor pages now return 404, `28dfa651`.
  - TPI at AGROTECH 2026: page 404, `683f35fb`.
- **Resellers and competitors seen.** TPI showed DJI Dock 2 at POLSECURE 2024. TPI's DJI Enterprise Roadshow 2024 demonstrated DJI Dock 2 and named FlytBase among the flight management software. Inn Pro (DJI Enterprise distributor, another batch) exhibited at POLSECURE 2024. Droniq demonstrated a drone-in-a-box at AERODRONES 2024 and lectured on "BVLOS with the DJI Dock" at AERO Drones 2025. Securiton sells D-Fend counter-drone systems and its own SecuriDrone line. No Skydio, BRINC, Flock Safety or Axon presence was seen on these pages.
- **Dates.** No dates were changed on existing editions: DRONExpo 2026 and LocalDrone 2026 already had the dates the files give. The DRONExpo 2026 edition date in the app is 6 Nov, which is the day of the Sant Josep session; the fair's own exhibitor page (seen with a page fetch, not saved) says 5 to 6 Nov 2026.

## Manual sources

Social or JavaScript-only pages, for the owner to add by hand if wanted:
- DRONExpo 2026 exhibitor page for Wolf/Avionic, Stand C17: https://www.dronexpo.es/portfolio/wolf-avionic/ (content loads by JavaScript).
- SkyGrid.ro and UAVONIC websites (403 to our fetch); their Facebook and YouTube posts show DJI Dock demonstrations, without event names in the search results.
- MyActionCam presentation PDF credited at a 2025 Hungarian event: https://www.hte.hu/documents/10180/4569849/EIVOK-70-V%C3%B6r%C3%B6s_Fanni.pdf (404 to our fetch).
- RAW-tech.lv LinkedIn post from MilTech Latvia (LinkedIn, not collected).

## Searches run

- Firecrawl web search (`web-search.mts`): 39 queries. 31 to confirm websites (one per partner), then 8 event queries (6 `site:droniq.de`, plus starts of the Targi Kielce queries). The second batch was stopped because each query took about 90 seconds; the rest of the discovery used the session's WebSearch.
- WebSearch: about 40 queries (partner name with stand, booth, trade fair, exhibitor, speaker or conference, in Polish, German, Spanish, Italian, Slovak, Finnish, Hungarian, Romanian and English).
- Pages opened to check before saving: partners' own events and news pages (Securiton events list and its second page, Droniq events category and blog, Sirius Insight news, NaviGate news, TopView news, Skeye news, RAWview news, IDS news, Skyline Drones, Scandinavian Drone, RAW-tech).
- Pages saved: 49 new (`save-web-picks.mts` 39, `save-pasted.mts` 10, which re-save pages whose first save held only a menu or cookie banner) plus 3 already in the app.
