# Partner events, batch rest (18 Nov 2026)

Scope: the 46 partners in `batch-rest.tsv`, Secura's drone resellers, integrators and service partners in the Middle East, Africa and Asia-Pacific (plus a few with only a region). The question for each: where is it an exhibitor, sponsor, organiser, presenter or speaker, for editions 2024, 2025, 2026 and announced 2027. Method: `docs/research/method/partner-events-research.md`.

How this was done:
- Every loaded row comes from a page saved in the app (feed `research:<cc>:partner-events`, AUTO_READ=0; the LIMA 2025 exhibitor PDF too). Every event name, role quote, person name, title and topic was checked against the saved text by `docs/research/logs/partners-2026-11-18/rest/build-rest-json.py` (0 misses), then again by the loader's own quote check (0 skips).
- Before searching the web, the saved text of the 508 pages listed in the events runs and the earlier partner files was searched for all 46 names (`rest/scan.mts`, output `rest/scan-1.txt`). That found the three NestGen summit pages (2024, 2025, 2026) already saved by the Americas batch, which name 13 of our batch partners as speakers. Nothing else matched: the Intersec, ASIAL, World Police Summit and Middle East pages from the Milestone run do not name any batch partner in their saved text.
- Loader output: `rest-load.txt`. Work files: `docs/research/logs/partners-2026-11-18/rest/` (picks `*.tsv`, save outputs `*-save.txt`, saved text `text/<id>.txt`, `dry-1.txt`, `dry-2.txt`, `write-1.txt`, `editions.txt`).

## Summary

- 19 of 46 partners have at least one event with proof. 30 partner rows on 18 editions: 4 editions already in the app (NestGen 2024, 2025, 2026 and World Police Summit 2025) and 14 new editions in 13 new series (DronTech Asia has two editions).
- Presences: exhibitor 11, organiser 3, sponsor 1, presenter 2 (17 in all).
- People: 18 new contacts at partners, 16 speaker appearances, 4 contacts only (quoted spokespeople). No existing person was linked from outside the partner and none was held.
- Years: 2024: 6 rows, 2025: 17, 2026: 7. No 2027 edition with a batch partner named was found.
- The biggest single source is NestGen, FlytBase's own online summit: 13 batch partners spoke there between 2024 and 2026.
- 27 partners have no event found (list below).

## Events by partner

Page ids are the first 8 characters of the `source_item` id; the JSON files have the full ids.

<!-- table -->
| Partner | Event (page words) | Edition | City, country | Role | Booth | People named | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Advanced Media AMT | NestGen | 2024 (24 Feb, online) | - | speaker | - | Pejman Ghorbani: "Best Practices for Data Security in the Era of Drone Docks" | held | `8f607a64` |
| Advanced Media AMT | DJI MAVIC 4 PRO Product Launch | 2025 (22 May) | Abu Dhabi, AE | organiser ("Advanced Media would like to cordially invite you to the official launch") | - | none | announced | `39bc5964` |
| Aerodyne | NestGen | 2025 (25 Feb, online) | - | speaker | - | Azfar Helmi: "[Case-Study] Optimizing Warehouse Asset Monitoring with Docked Drones" | held | `7bfc2ac2` |
| Aerodyne | LANGKAWI INTERNATIONAL MARITIME AND AEROSPACE EXHIBITION (LIMA'25) | 2025 (20 to 24 May) | Langkawi, MY | exhibitor ("AERODYNE GROUP \| MALAYSIA \| C014") | C014 (shared with AMIC) | none | announced | `2b60a9de` |
| Aeronex | World Police Summit 2025 | 2025 (13 to 15 May) | Dubai, AE | exhibitor ("visited the booth of our partner AERONEX", a GNSS.AE recap) | - | none | held | `a71248ed` |
| AISC | NestGen | 2026 (29 Sep, online) | - | speaker | - | Arshad Bari: "Autonomous Drone-as-First-Responder (ADFR) for Public Safety: How NEOM Is Benefiting from ADFR" | held | `a004b046` |
| ASY Electronics | NestGen | 2025 | - | speaker | - | Alexander Yap: "Securing the Future by Addressing Complex Security Challenges" | held | `7bfc2ac2` |
| DroneHub | DroneTECX 2025 | 2025 (dates not on the page) | Lagos, NG | exhibitor and presenter ("As both an exhibitor and conference speaker, Dronehub Africa ...") | - | none | held | `0e515d79` |
| FS Systems | NestGen | 2026 | - | speaker | - | Robert Peacock: "Building a Proactive Mine Security Program at FQM Kansanshi with Autonomous Drones" | held | `a004b046` |
| HDRT | NestGen | 2025 | - | speaker | - | Wilmur Lubbe: "BVLOS-Approved Mobilization and Application of Perimeter Security in a Residential Estate" | held | `7bfc2ac2` |
| Hover UAV | NestGen | 2024 | - | speaker | - | Jackie Dujmovic: "Building Blocks of a Successful Drone -in-a-Box Trial Program" | held | `8f607a64` |
| Hover UAV | NestGen | 2025 | - | speaker | - | Dylan Bishop, Jackie Dujmovic: "Navigating BVLOS Compliance for Remote Operations Center (ROC)" | held | `7bfc2ac2` |
| Ibn Firnas Drone Center | NestGen | 2026 | - | speaker | - | Mohammed Kapadia: "Detecting Illegal Dumping and Encroachment Across OQGN's Gas Pipelines with AI Change Detection" | held | `a004b046` |
| Ibn Firnas Drone Center | Ibn Firnas Summit (first edition, DJI Matrice 400 regional launch) | 2025 (date not stated; reports of 18 Aug) | Muscat, OM | organiser ("Organised by Ibn Firnas Drone Center in partnership with Ministry of Housing and Urban Planning") | - | Mohammed bin Abdullah al Harthy (CEO), quoted | held | `e26a6a5b`, `595e38fc`, `c78f7424` |
| NineTenths | SADEX 2025 | 2025 (1 to 3 Sep) | Riyadh, SA | exhibitor ("Location: Stand B7", Emesent's page) | B7 | none | announced | `77d9d4a9`, `569f16d1` |
| Ripper Corp | NestGen | 2026 | - | speaker | - | Jason Young: "Running Automated Livestock and Water-Trough Monitoring Across Midfield's Farms with Docked Drones" | held | `a004b046` |
| Sensorem | NestGen | 2024 | - | speaker | - | Ed Boxall: "Building Blocks of a Successful Drone -in-a-Box Trial Program" | held | `8f607a64` |
| Sensorem | NestGen | 2025 | - | speaker | - | Cooper Smart, Ed Boxall: "AI-powered Industrial Site Operations with SensHub in Regional Australia" | held | `7bfc2ac2` |
| Sorabot | 震災と未来のこうべ博 | 2025 (26 to 27 Apr) | Kobe, JP | exhibitor (joint stand with RedDotDroneJapan) | - | none | announced | `a38b2299` |
| Sorabot | DJI Dock3デモ飛行会 in 千葉県君津市 | 2025 (9 May) | Kimitsu, JP | organiser ("主催 合同会社SORABOT、Dアカデミー株式会社") | - | none | announced | `a38b2299` |
| Sorabot | CSPI (joined to 国際 建設・測量展) | 2025 (18 to 21 Jun) | Chiba (Makuhari Messe), JP | exhibitor (joint stand with Atos) | - | none | announced | `a38b2299` |
| SSASS Holdings | NestGen | 2026 | - | speaker | - | Dean Polley: "How Siyanda Bakgatla Built First-of-Its-Kind Docked Drone Operations at a Platinum Mine" | held | `a004b046` |
| Systronics | DronTech Asia 2024 | 2024 (25 to 27 Nov) | Bangkok, TH | exhibitor ("DronTech Asia 2024 Exhibitors: ST Engineering, SYSTRONICS") | - | none | announced | `d4b6c1f6`, `1ee7ebb2` |
| Systronics | DronTech Asia 2026 | 2026 (11 to 13 Nov) | Bangkok, TH | presenter ("Indoor demonstrations will feature ... SYSTRONICS") | - | none | announced | `b6809411` |
| TerraDrone | LEAP | 2024 (4 to 7 Mar) | Riyadh, SA | exhibitor ("visit our booth at the startup zone H3.A148") | H3.A148 | Kota Kandori (CEO General Manager of Terra Drone Arabia), quoted | announced | `55821619` |
| TerraDrone | Future Minerals Forum 2025 | 2025 (14 to 16 Jan) | Riyadh, SA | exhibitor ("Exhibiting at the Hub of Excellence, Booth TB-02") | TB-02 | Mahmoud Attia (Technical & Business Director of Terra Drone Arabia), represented the company | held | `19abd096` |
| TerraDrone | 国際 建設・測量展 (CSPI-EXPO2025) | 2025 (18 to 21 Jun) | Chiba (Makuhari Messe), JP | exhibitor ("に出展します") | - | none | announced | `11f6dfc2` |
| TerraDrone | Highways Saudi Arabia 2025 | 2025 (19 to 20 Oct) | Riyadh, SA | sponsor ("Silver Sponsor") | - | Ryan Hadi (Country Manager of Terra Drone Arabia), quoted | held | `f56fd868`, `abc6cf06` |
| Yarra Drones | NestGen | 2026 | - | speaker | - | Ravi Murty: "How Latrobe City Council Built Australia's First OEM-Agnostic Drone Command Centre" (with Latrobe City Council) | held | `a004b046` |
| IoT squared | SCEWC (Smart City Expo World Congress) | 2025 (dates not on the page) | ES | exhibitor ("Stand D101 in Hall 3"); the page also calls it "GLOBAL PARTNER 2025" | Hall 3, D101 | none | announced | `149eba0c` |
<!-- /table -->

## Partners with no event found

| Partner | Website | What was checked |
| --- | --- | --- |
| AIGC (SA) | aigcom.com (CRM) | Web: SADEX, SAADEF, Saudi drone shows. No page names it. |
| Atinum (SA) | not confirmed | Web: Saudi drone exhibitions, WPS 2026. (The scan hit on "Atinum" was "Platinum".) |
| Basserah (SA) | basserah.com (CRM) | Web in English and Arabic (بصيرة): SADEX, WDS, Intersec Saudi Arabia. |
| ByteHeavy (ZA) | not confirmed | Web and Firecrawl: no page with the name. |
| ComStar (AE) | not confirmed | Web: Intersec, UAE security shows. |
| EE Group (AU) | eegroup.com.au | DJI Dock webinar "DJI Dock Insight by EEGroup Australia" (`a0624038`, online, hosted on FlytBase's Luma, no venue): not loaded. Web: Australian UAV shows. |
| FEDS Drone-powered Solutions (AE) | feds.ae | UMEX 2024: AgEagle "attended ... together with FEDS" (`65bb7650`), no booth or role stated. ISPRS Geospatial Week 2025 Dock 3 showcase was by The Drone Centre, "A FEDS Group Company" (`9863e5b2`), a different company name. NestGen 2024 lists FEDS on the advisory board; NestGen 2025 speaker Samruddh Ramesh is from The Drone Centre. All notes. |
| Glider-Aerial (SA) | glider-aerial.com (CRM) | Web: SADEX and Saudi shows. |
| GoUAV (ZA) | gouav.co.za | Site home; web: Securex, AAD, Electra Mining. |
| Halo Robotics (ID) | halorobotics.com | Indo Defence 2024 booth A 038 only on a profile our copy does not show (manual sources); 2026 Dock 4 and Matrice 5T launches have no named event. |
| Hennies DRT (ZA) | hdrt.co.za | Same company as HDRT (its CRM row), whose NestGen 2025 talk is loaded under HDRT, the name on the page. NestGen Retreat 2026 lists its GM as attending (attending is not a role). AI Expo Africa on Facebook only. |
| Hexafactory (KR) | not confirmed | Drone Show Korea 2023 booth (out of range); no 2024 to 2026 page. |
| Integrated Aerosystems (APAC) | integratedaerosystems.com (CRM) | Web and Firecrawl: no event page. |
| Neurosight Robotics (AU) | neurosightrobotics.com.au | Australian Energy Producers exhibitor entry, year not shown and not in our copy (manual sources). |
| Nesma (ME) | not confirmed | Web: no drone event for the name. |
| Ohio Drone Repair | not confirmed | Not searched beyond the name; listed without region in the CRM. |
| SCG (TH) | not confirmed | Web: Thai drone shows, FlytBase Thailand news. The short name could not be tied to a company site. |
| Saudi Sicli (SA) | saudisicli.com.sa | Intersec 2025 and Intersec Saudi Arabia 2025 exhibitor entries exist in search results, but both pages now redirect (manual sources). |
| Sirisoft (APAC) | sirisoft.co.th | Web: Defense & Security 2025, DronTech Asia. |
| Skyller (APAC) | skyller-website.vercel.app | Low Carbon Expo 2024 news page answers 404 (manual sources). |
| Solectric Asia (MY) | solectricasia.com | Site home; web: DronTech Asia 2025 KL, LIMA. |
| VHWare (IL) | vhware.co.il | Site home; web and Firecrawl. |
| Wisemate (ME) | not confirmed | Web: no page with the name. |
| D1 store (ANZ) | d1store.com.au | Store openings 2018 only (out of range). |
| DC Geomatics (Africa) | dcg-drone-technology site | Web: Africa drone conferences. |
| Dijital Drones | not confirmed | Web: no page with the name. |
| Fusion Integrated Solutions (ME) | not confirmed | Milipol Qatar 2024 exhibitor page now shows the 2028 shell (manual sources). |

## Not loaded on purpose (role not stated, or the wrong company name)

- NineTenths "participated" and showcased at Intersec Saudi Arabia 2024 (`bc130862`) and 2025 (`5db39722`), SADEEF 2024 (`2f9252fc`) and Smart Logistics 2024 (`f5bd4993`), each on its own site, but none of these pages says booth, stand or exhibitor. Intersec Saudi Arabia 2025 is already in the app from the Milestone run, so a person could add NineTenths there if "participated, showcasing" is enough. Its acting CEO attended the Riyadh International Industry Week 2026 (`295db6f6`), attending only. Its World Defense Show 2024 and LEAP 2024 pages now answer "not found" (`8618f810`, `41edc5f2`).
- Terra Drone at Conteq Expo 2024, Doha (`8c5b8812`): "made its debut ... in partnership with West Bay Petroleum", no stand.
- Aeronex's DJI Dock 3 day on 16 May 2025 (`b04e7bac`): the page gives no event name or place.
- Systronics' technical talk "New Era Drones Innovation" at DronTech Asia 2024 (`1ee7ebb2`) is a second presence on the same edition; the loader takes one role quote per edition, so only the exhibitor row was loaded. The page is attached as a second page.
- Hover UAV, Sensorem and Aerodyne were "supporters" of NestGen 24 on Hopin pages that need a sign-in (not tried).

## Overlap with our accounts

Our accounts are European, so the overlap is small, as expected:
- **World Police Summit 2025, Dubai** (Aeronex, exhibitor): 1 of our accounts, the Belgian Federal Police (Eric Snoeck, panellist; MoU with Dubai Police). The 2026 edition (16 to 18 Nov) also has Geneva Cantonal Police in the app, but no batch partner was found there yet.
- **NestGen 2026** (6 batch partners speaking): 1 of our accounts, Police zone Westkust (BE).
- Every other edition loaded here has no account of ours.
- SCEWC 2025 is in Barcelona, but no account of ours is loaded at it.

## Top events by number of batch partners present

| Event | Batch partners | Who |
| --- | --- | --- |
| NestGen 2026 (online) | 6 | AISC, FS Systems, Ibn Firnas Drone Center, Ripper Corp, SSASS Holdings, Yarra Drones |
| NestGen 2025 (online) | 5 | Aerodyne, ASY Electronics, HDRT, Hover UAV, Sensorem |
| NestGen 2024 (online) | 3 | Advanced Media AMT, Hover UAV, Sensorem |
| 国際 建設・測量展 / CSPI-EXPO 2025, Makuhari Messe | 2 | TerraDrone, Sorabot |
| All other editions | 1 each | |

Saudi Arabia is the busiest country for in-person shows (LEAP 2024, Future Minerals Forum 2025, SADEX 2025, Highways Saudi Arabia 2025), and Terra Drone Arabia is the most active exhibitor in the batch.

## Notes

- **Terra Drone:** every Saudi row is Terra Drone Arabia, the Saudi subsidiary; Terra Drone Corporation's own site (`abc6cf06`) says it took part "through its Saudi Arabian subsidiary". Loaded under the partner "TerraDrone", with the people's titles naming Terra Drone Arabia.
- **HDRT and Hennies DRT** are two partner rows for one company (Hennies Drone Repair and Training, hdrt.co.za). The owner may want to merge them.
- **Sorabot:** the dates on its page have no year; the page was published 17 Apr 2025, so they are read as 2025 (both weekdays match 2025). CSPI is the same show as 国際 建設・測量展 (CSPI-EXPO), joined with `joinSeries`, so its edition sits in the series named from Terra Drone's page.
- **NineTenths SADEX 2025:** Emesent puts NineTenths at Riyadh Front, Stand B7; NineTenths' own page gives an address at King Khalid International Airport. The stand page was used.
- **AMT** is Advanced Media Trading LLC (amt.tv); the Mavic 4 Pro launch is a product launch, not a public-safety event.
- **NestGen** is online; editions have no city, as loaded by the Americas batch.
- **Competitors seen:** none named next to batch partners on the saved pages (the Emesent Hovermap and FIFISH ROV lines NineTenths shows are not dock makers).

## Loader and tool notes (no app code changed)

1. The dry run counts one new series twice when a file has two editions of it (Systronics: "new series 2", one "DronTech Asia" series was made). Same as europe-1 note 4.
2. A `joinSeries` to a series that another file creates fails the dry run until that file is written (Sorabot had to wait for Terra Drone). The dry run could look in other planned files, or the note could say "load the other file first".
3. One `words` quote per edition: two roles quoted on two different pages (Systronics at DronTech Asia 2024: exhibitor on one page, presenter on another) cannot both load.
4. Several organiser exhibitor pages (Messe Frankfurt Intersec, WPS, Milipol Qatar) now redirect or show next year's shell, and the CABSAT, Big 5 and GITEX directory hosts no longer resolve, so last year's exhibitor entries cannot be saved.
5. `pdf-save.mts` stops with "Cannot read properties of null" when the research feed for that country does not exist yet; `save-web-picks.mts` creates the feed and also saved the LIMA PDF.
6. `v_event_accounts` includes partner accounts, so "our accounts" counts must leave partners out by hand.

## Searches run

- Saved-page search: the 46 names across the 508 pages listed in the events and partner JSON files (`rest/scan-1.txt`).
- Session web search (about 60 queries): each partner with booth, exhibitor, exhibition, expo, speaker, conference, plus the named shows (Intersec, GITEX, World Police Summit, UMEX, IDEX, LEAP, SADEX, SAADEF, WDS, Securex, AAD, DSA, LIMA, DronTech Asia, Defense & Security, Japan Drone, CSPI-EXPO, Drone Show Korea, Indo Defence, Australian Energy Producers, Milipol Qatar), Arabic for Basserah (بصيرة), Japanese for Sorabot, and NestGen for FlytBase's own summit.
- Firecrawl (`web-search.mts`, 16 queries, one run): Hover UAV, Sensorem, Ripper Group, EE Group, Halo Robotics, Hennies, GoUAV, Aerodyne, Solectric Asia, Sirisoft, Integrated Aerosystems, Hexafactory, VHWare, ByteHeavy, IoT squared, Saudi Sicli. Output: `rest/firecrawl-search-1.txt`. It added only the two Facebook posts in manual sources.
- Pages saved this pass: 44 (`*-save.txt`); 9 of them turned out to be redirects, 404s or shells and are not used as evidence.
