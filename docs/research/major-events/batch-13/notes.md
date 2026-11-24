# Major events batch 13, 23 Nov 2026

Series: Intersec Buenos Aires (Messe Frankfurt Argentina), Intersec Shanghai (Messe Frankfurt (HK) with CCPIT Shanghai; exact show name to check), Secutech India (Messe Frankfurt India), Secutech Vietnam and Secutech Thailand (Messe Frankfurt New Era Business Media). Outside our main countries; the owner chose to keep them (23 Nov 2026). Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Since 23 Nov the loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt`.

## In the app before this batch (read 23 Nov 2026)

- No series for Intersec Buenos Aires, Intersec Shanghai, Secutech India, Secutech Vietnam or Secutech Thailand. Related series already there: Intersec (AE), Intersec Saudi Arabia, Intersec Europe, Secutech (TW, batch 6), DronTech Asia (TH).

## 1. Intersec Buenos Aires (Messe Frankfurt Argentina with CASEL and CAS), new series "Intersec Buenos Aires" `de3465ff` (AR)

Biennial ("The biennial exhibition that connects industry leaders with innovative solutions", `2d976643`; cadence set from these words). No 2025 or 2027 edition.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 | 4 to 6 Sep 2024 | La Rural Trade Center (Blue Pavilion) | `88168a8a` ("will be held from September 4 to 6, 2024"), recap `1dfde63e`, stand calendar PDF `06a3f650`, Wayback home with 2024 sponsors `a173b1b2` |
| 2026 | 2 to 4 Sep 2026 | La Rural Trade Center | home `2d976643`, final report `b568496e`; exhibitor search rendered `10988ac7` + `a18f8753` (118 exhibitors); activities schedule `5d88df34` (day 1 only) |
| 2028 | year only ("The next edition will take place in 2028.") | not stated | `b568496e` |

- Note: the organiser's English 2024 release in the search snippet said "From August 24 to 26"; the saved page says 4 to 6 September, which was loaded.
- Partners: Runco ("Runco S.A.", stand 1, J-11, 2026 exhibitor; CRM partner, AR, same name and country). Martin Fablet and Walross Tech: not on any saved page.
- Accounts: none. Dropped: Citymesh (Deitres S.A.'s Argentine "Citymesh" mesh IoT line, not Citymesh BE), "Argentine Federal Police" (matched Belgian Federal Police by words), DJI (HDT NewForce is a dealer).
- Agenda: 2026 drones, dfr, docked_drones, drone_autonomy, public_safety_drones: "Drones como Primera Respuesta" (HDT NewForce with Héctor Calvente, secretario de Seguridad de San Miguel; DJI Dock 3; from the iProfesional recap `48fab5a9`, not the organiser's schedule). Day 1 of the 2026 schedule has no drone session; 2024 exhibitor conference schedule not archived (not checked). 2028 not published.
- Competitors and resellers: HDT NewForce ("dealer oficial de DJI Enterprise", Córdoba; DJI Dock 3, Matrice 4TD; not our partner). Motorola Solutions S.A. exhibited 2026. No Skydio, BRINC, Flock or Axon.
- Not proven: 2024 exhibitor list (script catalogue, not archived); days 2 and 3 of the 2026 schedule. The exhibitor search's own data service was not used (the session's permission check refused the call), so the list is the rendered pages.

## 2. Intersec Shanghai (Messe Frankfurt (HK) Ltd and CCPIT Shanghai), new series "Intersec Shanghai" `6ff6d80c` (CN)

Exact show name "Intersec Shanghai"; Chinese 国际安全科技与应用展览会; the exhibitor list image calls it "International Trade Fair for Safety Technology And Applications". Held with EDRR (Yangtze River Delta emergency expo) and, in 2026, Sea Safety. First edition 2025, so no 2024.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2025 | 13 to 15 May 2025 | National Exhibition and Convention Center | `b8e60012` ("Scheduled for 13 – 15 May 2025"), `8a00d117`, `cfda444f` |
| 2026 | 7 to 9 May 2026 (set with set-edition-dates: "7 May 2026 ... opens today ... the three-day fair") | NECC, Shanghai | `43ac9093` (rendered), `c2bf50f4`, `ac53649f`, `6b540d08` |
| 2027 | 11 to 13 May 2027 | not stated | home `61366c02` |

- Dates conflict: the 2026 final report (`c2bf50f4`, 26 May 2026) says "The next edition will be held 12 – 14 May 2027"; the live home and exhibitor page say 11 – 13 May 2027, which was loaded.
- Accounts and partners: none (matcher 0 on 15 pages; the 2026 exhibitor list image read by eye).
- Agenda: 2025 drones, ai_video_analytics: "Digitalisation Applications in the Security Industry Summit" (Sun Chao, Deputy Director, Key Laboratory of Big Data and AI of Shanghai Emergency Management: "robots and drones"). 2026 perimeter_critical_infrastructure: "Space-Ground Integrated Safety Application Innovation Forum" (7 May 2026). 2027 not published.
- Competitors: Chinese drone makers on the 2026 list (Shanghai Kunge UAV, Nanjing Kaitianyan UAV, Taxiu (Pingtan) UAV, Zhonghu Low Altitude Economy). No DJI.

## 3. Secutech India: not loaded

- Messe Frankfurt's sector page still links Secutech India to secutechexpo.com, which shows "16 – 17 – 18 SEPTEMBER 2021" (Wayback copies Dec 2023 to Nov 2025: `84b75b27`, `a7cfb04e`, `9344bebd`, `db8e0541`; live `08dc6f23`, now carrying unrelated blog posts). Messe Frankfurt India's page gives 19 to 21 May 2022, registration closed (WebFetch; saved `8dd6d68f` holds the title only). Messe Frankfurt India's events page no longer lists it.
- No 2024, 2025 or 2026 edition and no next edition on any organiser page; calendar sites only. No series created. (IFSEC India is a different show, done in batch 1.)

## 4. Secutech Vietnam (Messe Frankfurt (HK) Ltd, Taiwan Branch), new series "Secutech Vietnam" `6f4d1e12` (VN)

Alternates Ho Chi Minh City and Hanoi (same show, one series). The home now says "Secutech+ Vietnam" for 2026 and 2027; the releases say "Secutech Vietnam 2026". Cadence annual by editions ("the 19th edition", `28ada84a`).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 | 14 to 16 Aug 2024 | HCMC, SECC | `bb78ee4d` (rendered opening release), `f26b6d80` |
| 2025 | 14 to 16 Aug 2025 | HCMC, SECC | `52a17382`, `6836c69f` |
| 2026 | 9 to 12 Sep 2026 | Hanoi, Friendship Cultural Palace | `28ada84a`, `65cfe46d`; exhibitor list `586a51c6` (248) |
| 2027 | 18 to 20 Aug 2027 | HCMC, SECC | `dd9cdfb9`, `dcd116fb` |

- Accounts and partners: none. Dropped: SECURITON AG (Switzerland, A718, 2026; the Swiss parent, not our partner Securiton GmbH).
- Agenda: 2024 perimeter_critical_infrastructure "AI-Powered Solutions: from Critical Sites to Smart Homes / Offices" (Innovation Stage, 15 Aug). 2025 drones, public_safety_drones "PPE / Disaster Prevention Session" (Tech Stage; Beijing Topsky, high-endurance UAVs); ai_video_analytics, perimeter_critical_infrastructure "Security Session" (Tech Stage). 2026 ai_video_analytics "Transforming Video into Actionable Intelligence" (Mai Xuan Cuong, Silver Sea JSC, 9 Sep). 2027 not published.
- Competitors: none by name; 2025 release names "unmanned aerial vehicles (UAV) and robotics for disaster prevention" among exhibits.

## 5. Secutech Thailand (Messe Frankfurt (HK) Ltd, Taiwan Branch), new series "Secutech Thailand" `2bd13204` (TH)

Annual by editions. No 2027 edition announced on the organiser's pages (23 Nov 2026), so none loaded.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 | 30 Oct to 1 Nov 2024 | BITEC, Bangkok | `6c12bdf1`, `f2457b71`, `c5d3b7c2` |
| 2025 | 5 to 7 Nov 2025 | QSNCC | `49e53597`, `d1969fdf`, `d1be62b9` |
| 2026 | 18 to 20 Nov 2026 | QSNCC | `11602bee`, `1f3d7f30`, seminar timetable `933c9b32`, exhibitor list `d43f0a54` (45, organiser's list) |

- Partners: Systronics 2024 exhibitor ("demonstrates drones for disaster management", `f2457b71`); DJI 2026: "DJI Enterprise" talk on the Tech Stage, speaker Peerada Lertjullajitt (new contact at DJI, no title on the page; the loader stores no "presenter" partner presence, so DJI shows through the speaker appearance and the session). Systronics was already at DronTech Asia in the app.
- Accounts: none held. "Securitas Thailand" (Freddie Eriksson, Country President, Tech Stage 18 Nov 2026) is not an account we hold: manual-sources. SECOM (2024 press conference supporter, no role) dropped.
- Agenda: 2024 drones, security_drones, counter_drone "Safety Drone Conference"; ai_video_analytics, remote_monitoring "IP Surveillance & AI" (Innovation TECH Stage). 2025 drones, security_drones "Safe and Smart Use of Drones in Security and Smart City Applications" (Kasitbhat Intuyos, CAAT). 2026: docked_drones, drone_autonomy, security_drones "Smarter Security Patrol: Automated Monitoring with DJI Dock 4" (18 Nov); public_safety_drones "Smarter Public Safety: Advanced Drone Operations with DJI Matrice Series" (19 Nov); drones "Thailand's Regulatory Framework for Unmanned Aircraft Systems" (Naphat Lorwongpaiboon, CAAT, 20 Nov); public_safety_drones "Digital Twin และ Drone เพื่อการจัดการภัยพิบัติ" (depa, 20 Nov); ai_video_analytics: Seagate VIA, i-PRO (Phusit Anuchitthananun), "Trusted CCTV for Smart Cities".
- Competitors: none of Skydio, BRINC, Flock or Axon. 2025 release names "anti-drone solutions" in a zone.

## Priority partners checked by name

On every saved list and programme: Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none found.

## Loader results (every dry run clean before writing; 0 skips at write)

- New series 4 (Intersec Buenos Aires, Intersec Shanghai, Secutech Vietnam, Secutech Thailand); 13 editions; Intersec Shanghai 2026 dated with set-edition-dates.
- Details 20 (Pending review); cadence 4; agenda checks 12.
- Partner presences 2 (Runco, Systronics); 1 new contact (Peerada Lertjullajitt, DJI) with 1 speaker appearance; account presences 0.
- Sessions 17 with 7 speakers.
- Not loaded: Secutech India (no edition since 2022 on organiser pages); Secutech Thailand 2027 (no date announced); DJI "presenter" partner presence (role not stored).

## Searches

Local Firecrawl: `search-01` to `search-04` (17 queries). WebSearch 1. Wayback capture index for archived lists.

## Progress log


- Batch started; app state read.
- Intersec Buenos Aires: pages saved and read (organiser site, press releases, 2026 exhibitor search rendered `10988ac7` + `a18f8753`, 118 exhibitors; 2026 activities schedule rendered `5d88df34`, day 1 only; Wayback 2024 home `a173b1b2`). Matcher: Runco (partner, AR) "Runco S.A." stand 1, J-11 (2026). Dropped: Citymesh (Deitres S.A.'s Argentine "Citymesh" mesh product, not Citymesh BE), "Argentine Federal Police" (matched Belgian Federal Police by words), DJI (HDT NewForce is a DJI Enterprise dealer). Exhibitor search API call was refused by the session's permission check, so the list comes from the rendered pages.
- Intersec Shanghai: show name "Intersec Shanghai" (Chinese 国际安全科技与应用展览会; English on the exhibitor list image "International Trade Fair for Safety Technology And Applications"), with EDRR and Sea Safety. Organiser pages saved (`ad14e432`, `d0b31dd0`, rendered home `61366c02`, 7 press releases, Themes & Events `6b540d08`). Matcher: 0 candidates on 15 pages. The 2026 exhibitor list is only an image (`ISSH26_ExhList0408.jpg`, updated 2 Apr 2026, about 300 Chinese firms): read by eye, none of our accounts or partners (no DJI, Genetec, Milestone); Chinese drone makers on it: Shanghai Kunge Unmanned Aerial Vehicle Technology, Nanjing Kaitianyan Unmanned Aerial Vehicle Technology, Taxiu (Pingtan) Unmanned Aerial Vehicle Technology, Zhonghu Low Altitude Economy Development (Hebei). Not loadable (no page text).
- Secutech Vietnam: alternates Ho Chi Minh City (SECC) and Hanoi; one series. Home now brands it "Secutech+ Vietnam" (2026, 2027); press releases say "Secutech Vietnam 2026". Editions from rendered opening releases: 2024 14 to 16 Aug, SECC (`bb78ee4d`); 2025 14 to 16 Aug, SECC (`52a17382`); 2026 9 to 12 Sep, Friendship Cultural Palace, Hanoi (`28ada84a`); 2027 18 to 20 Aug 2027, SECC (`dd9cdfb9`, `65cfe46d`). 2026 exhibitor list (248 exhibitors, 25 pages of the organiser's own secutechvietnam.com list, paged through its form, saved as page text `586a51c6`). Matcher: Securiton AG (Switzerland, A718; the Swiss parent, not our partner Securiton GmbH, dropped), ministry and "churches"/"high-security" noise. No account or partner present. 2024 and 2025 full lists not archived (Wayback holds page 1 only).
- Secutech Thailand: editions from rendered releases: 2024 30 Oct to 1 Nov, BITEC (`6c12bdf1`, `c5d3b7c2`); 2025 5 to 7 Nov, QSNCC (`49e53597`, `d1be62b9`); 2026 18 to 20 Nov, QSNCC (`11602bee`, seminar page `933c9b32`). No 2027 date announced on the organiser's pages (23 Nov 2026). 2026 exhibitor list (organiser's secutechthailand.com list, 5 pages, 45 exhibitors) saved as page text `d43f0a54`. Matcher: DJI ("DJI Enterprise", Tech Stage presenter 18 and 19 Nov 2026), Systronics (partner, TH; 2024 "demonstrates drones for disaster management"), Securitas AB family ("Securitas Thailand", Freddie Eriksson, Country President, Tech Stage 18 Nov 2026: Securitas Thailand is not an account we hold; not loaded), SECOM (2024 press conference "expressed their extensive support": not a role; dropped), Securiton AG (Swiss parent; dropped), Navigate (word noise).
