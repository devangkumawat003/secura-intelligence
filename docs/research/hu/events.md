# Hungary: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/hu-roster.json` (100 accounts, no current people at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:hu:events`, pages saved with AUTO_READ=0. Files in `docs/research/logs/events-2026-11-18/`: loader data `hu-events.json`; picks `hu-picks-1..2.tsv` with `hu-save-1..2.txt`; searches `hu-search-1..2.txt`; dry run and write in `hu-load.txt` (also `hu-load-dry.txt`, `hu-load-write.txt`).

**Totals loaded:** 9 event editions in 8 series (8 in Hungary, plus one Slovak conference where the National Ambulance Service spoke); 31 people (all new contacts created from the event pages); 39 appearances (27 speaker, 10 attendee, 2 panellist); 33 account presences (18 delegation, 6 exhibitor, 5 sponsor, 4 organiser); **24 of our accounts present** at one or more events.

The dry run had no SKIP and no CHECK, and the write had no failure. After the write the saved series names were read back: all 9 editions sit under series whose names equal the loader file's event names; "20 rokov s vami" 2025 joined the edition loaded in the Slovak pass. **One split series:** the NKE disaster reduction day conference is stored as "Nemzetközi Tudományos Konferencia a Katasztrófák Csökkentésének Világnapja alkalmából" (2025) and "Nemzetközi Katasztrófavédelmi Tudományos Konferencia" (2026), because no saved 2026 page writes the long name in its text and no 2025 page writes the short one. It is the same yearly conference; the owner may merge the two.

Hungarian pages put the family name first ("Vaskó László"), and names are stored that way. Hungarian also inflects event names ("Belügyi Drón Kupát"); the loader needs the base form, so each edition is tied to a page that writes the name in the nominative.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Belügyi Drón Kupa | Belügyi Tudományos Tanács with Cloud for Intelligent Airspace Zrt., Széchenyi István Egyetem, Edutus Egyetem | Yearly since 2024, September or October | Remeteszőlős (police training academy) | Drone teams of the interior sector: police HQs, Készenléti Rendőrség, BM OKF, prisons, NAV, NVSZ, TEK; 28 teams in 2025 and 2026 | 2025 (17 Sept), 2026 (15 to 16 Sept); 2024 seen | `6e8feac6`, `e18f222e`, `9980de8c`, `caea9e22`, `f36ec5e2`; 2024 `c17b3ed9` |
| BELÜGYI INNOVÁCIÓS KÉPESSÉGEK SZAKMAI BEMUTATÓ | Belügyminisztérium | 2025, the day before the Drone Cup final | Remeteszőlős | Police, prisons, disaster management, health, public administration | 2025 (16 Sept) | `6e8feac6` |
| Nemzetközi Tudományos Konferencia a Katasztrófák Csökkentésének Világnapja alkalmából (2026 stored as "Nemzetközi Katasztrófavédelmi Tudományos Konferencia") | NKE RTK Katasztrófavédelmi Intézet with MPVSZ, MHTT, KTT; BM OKF patron | Yearly, November | Budapest (NKE) | Disaster management, civil protection, academia; 53 to 64 talks | 2025 (25 Nov), 2026 (6 Nov); 2024 seen | `fb33d888`, `4414490e`, `22769a7d`, `e91eb8e9`, `b589f3bc`, `068dee77`; 2024 `30d5b193` |
| Erdőtüzek elleni védekezés a Kiskunságon konferencia | Katasztrófavédelmi Tudományos Tanács, Bács-Kiskun VMKI, NKE, KEFAG, Kiskunsági Nemzeti Park and others | 2025 | Baja | Fire service, foresters, county | 2025 (18 Nov) | `217460bd` |
| Szélsőséges időjárási események hatásai (LOCALIENCE workshop) | Vas Vármegyei Katasztrófavédelmi Igazgatóság | 2024 | Bükfürdő | Disaster management, ministry project partners | 2024 (4 Dec) | `9ce49f22` |
| Életmentő készségek fejlesztése (project launch conference) | Országos Mentőszolgálat with the Swiss-Hungarian Cooperation Programme | 2025 | Budapest | EMS, first aid trainers | 2025 (20 Mar) | `fb71ab5d` |
| 20 rokov s vami (Slovak EMS dispatch conference) | Operačné stredisko ZZS SR | 2025 | Žilina, SK | EMS dispatch | 2025 (joined the Slovak pass) | `5540baf9` |

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| National Directorate General for Disaster Management (BM OKF) | Varga Ferenc | a BM OKF főigazgatója (tű. dandártábornok) | NKE conference 2026 | speaker (opening, patron) | `e91eb8e9` |
| National Directorate General for Disaster Management | Jackovics Péter | a BM OKF veszélyhelyzet-kezelési főosztály vezetője | NKE conference 2025 | speaker (plenary, HUNOR) | `4414490e` |
| National Directorate General for Disaster Management | Barta-Vámos László | főosztályvezető BM Országos Katasztrófavédelmi Főigazgatóság (Tűzvédelmi Főosztály) | Vas workshop 2024; Baja conference 2025 | speaker | `9ce49f22`, `217460bd` |
| National Directorate General for Disaster Management | Kása Zsolt; Szabó Tibor | Informatikai Főosztály, Távközlési Osztály; Biztonsági Főosztály, főosztályvezető | Innovation day 2025 | speaker | `6e8feac6` |
| National Directorate General for Disaster Management | Kontra Szabolcs, András Attila, Mutnyánszki Tibor, Kása Miklós, Egyed László, Bodó Bence | tű. őrnagy / tű. alezredes / tű. százados | Belügyi Drón Kupa 2025 | attendee (competitors: team leaders and drone pilots; Alpha team 4th of 28) | `e18f222e` |
| National Directorate General for Disaster Management | Olasz András, Szapanidisz Arisz, Mutnyánszki Tibor, Majoros Zsolt | tű. százados / tű. főhadnagy / tű. alezredes | Belügyi Drón Kupa 2026 | attendee (competitors: Tűzoltó 1 team 9th, Tűzoltó 2 team 15th of 28) | `caea9e22` |
| National Directorate General for Disaster Management | (account) | | Drone Cup 2025 and 2026; NKE conference 2025 and 2026 | exhibitor and delegation (2025); delegation (2026); sponsor (patron, both years) | `6e8feac6`, `e18f222e`, `f36ec5e2`, `fb33d888`, `e91eb8e9` |
| Vas County Disaster Management Directorate | Bognár Balázs | a Vas Vármegyei Katasztrófavédelmi Igazgatóság igazgatója (also chair of the Katasztrófavédelmi Tudományos Tanács) | Vas workshop 2024; Baja conference 2025; NKE conference 2026 | speaker (all three) | `9ce49f22`, `217460bd`, `b589f3bc` |
| Vas County Disaster Management Directorate | Lakatár Gábor; Dénes Károly | igazgatóhelyettes; a Körmendi Katasztrófavédelmi Kirendeltség kirendeltségvezetője | Vas workshop 2024 | speaker | `9ce49f22` |
| Vas County Disaster Management Directorate | (account) | | Vas workshop 2024 | organiser | `9ce49f22` |
| Bács-Kiskun County Disaster Management Directorate | Gyapjas János; Tóth Imre | igazgatóhelyettes; tűzoltásági főelügyelő | Baja conference 2025 | moderator and speaker; speaker | `217460bd` |
| Bács-Kiskun County Disaster Management Directorate | (account) | | Baja conference 2025 | organiser | `217460bd` |
| Bács-Kiskun County Government | Vedelek Norbert | a Bács-Kiskun Vármegyei Önkormányzat Közgyűlésének elnöke | Baja conference 2025 | speaker (opening; patron) and sponsor | `217460bd` |
| Kiskunsági National Park Directorate | (account) | | Baja conference 2025 | organiser | `217460bd` |
| National Ambulance Service | Csató Gábor | Országos Mentőszolgálat, főigazgató | Életmentő készségek fejlesztése 2025; Innovation day 2025; 20 rokov s vami 2025 (SK) | speaker (all three) | `fb71ab5d`, `6e8feac6`, `5540baf9` |
| National Ambulance Service | (account) | | Életmentő készségek fejlesztése 2025 | organiser | `fb71ab5d` |
| Hungarian National Police Headquarters (ORFK) | Bakó Hajnalka; Czukor Gergely; Láng Imre; Gombkötő Zsolt; Juhász Gyöngyike | Csapatszolgálati Osztály; Határrendészeti Főosztály, főosztályvezető; Idegenrendészeti Osztály; Ügyeleti Főosztály; Bűnügyi Elemző-Értékelő Főosztály | Innovation day 2025 | speaker | `6e8feac6` |
| Hungarian Prison Service Headquarters | Jusztin Sándor | Szállítási osztályvezető, Büntetés-végrehajtás Országos Parancsnokság | Innovation day 2025 | speaker | `6e8feac6` |
| Hungarian Prison Service Headquarters | (account) | | Drone Cup 2025 and 2026 | exhibitor; delegation (BVOP Biztonsági Szolgálat, finalist) | `6e8feac6`, `f36ec5e2` |
| Ministry of the Interior | Fülöp Attila; Berki Antal; Kovácsné Dr. Szekér Enikő; Janza Frigyes | államtitkár; nemzetbiztonsági helyettes államtitkár; személyügyi helyettes államtitkár; oktatási főszemlélő | Drone Cup 2025 (opening); Drone Cup 2026 (greeting, prizes); Innovation day 2025 (opening; moderator); NKE conference 2025 (greeting) | speaker; panellist (Janza as moderator) | `6e8feac6`, `caea9e22`, `4414490e` |
| Ministry of the Interior | (account) | | Drone Cup 2026; NKE conference 2025 | sponsor (patrons) | `caea9e22`, `fb33d888` |
| Hungarian Riot Police (Készenléti Rendőrség) | (account) | | Drone Cup 2025 and 2026 | exhibitor; delegation (three teams in 2026; XXII. Bevetési Osztály Nyírbátor 2nd) | `6e8feac6`, `f36ec5e2` |
| Budapest Police Headquarters (BRFK) | (account) | | Drone Cup 2025 and 2026 | exhibitor; delegation (two teams) | `6e8feac6`, `f36ec5e2` |
| National Tax and Customs Administration; National Protective Service | (accounts) | | Drone Cup 2025 and 2026 | exhibitor; delegation (both finalists in 2026) | `6e8feac6`, `f36ec5e2` |
| Counter Terrorism Centre (TEK) | (account) | | Drone Cup 2026 | delegation (finalist) | `f36ec5e2` |
| County police HQs: Bács-Kiskun, Baranya, Békés, Fejér, Győr-Moson-Sopron, Hajdú-Bihar, Pest, Somogy, Szabolcs-Szatmár-Bereg, Tolna | (accounts) | | Drone Cup 2026 | delegation (Békés 1st, Somogy 3rd; Bács-Kiskun, Fejér, Tolna also finalists) | `f36ec5e2`, `9980de8c` |

Top events by our accounts present: Belügyi Drón Kupa 2026 (18: BM OKF, the ministry, ten county police HQs, BRFK, Készenléti Rendőrség, prisons, NAV, NVSZ, TEK), Belügyi Drón Kupa 2025 (7), the innovation day 2025 (5: ORFK, prisons, BM OKF, ambulance service, ministry), the Baja conference 2025 (5: BM OKF, Bács-Kiskun directorate and county, Kiskunsági Nemzeti Park, Vas directorate through Bognár Balázs).

### Drone people

| Person | Title | Agency | Event | Page's words |
| --- | --- | --- | --- | --- |
| András Attila; Kása Miklós; Bodó Bence | drone pilots ("a pilóta"), tű. őrnagy / tű. százados | National Directorate General for Disaster Management | Belügyi Drón Kupa 2025 | "a pilóta András Attila tű. őrnagy" (`e18f222e`) |
| Szapanidisz Arisz; Majoros Zsolt | drone pilots, tű. főhadnagy / tű. alezredes | National Directorate General for Disaster Management | Belügyi Drón Kupa 2026 | "a pilóta Szapanidisz Arisz tű. főhadnagy" (`caea9e22`) |
| Mutnyánszki Tibor; Kontra Szabolcs; Egyed László; Olasz András | drone team leaders | National Directorate General for Disaster Management | Belügyi Drón Kupa 2025 and 2026 | "A „Tűzoltó 2” csapatot Mutnyánszki Tibor tű. alezredes irányítota" (`caea9e22`) |
| Vaskó László (not loaded, see manual sources row 14) | tűzoltó alezredes | Szabolcs-Szatmár-Bereg County Disaster Management Directorate | Belügyi Drón Kupa 2024 | "a legjobb drónpilóta Vaskó László tűzoltó alezredes" (`c17b3ed9`) |

Notes:
- The Drone Cup is the one Hungarian event where every police, prison and disaster management body sends drone teams; the 2026 page lists the teams but no police pilot names, only the disaster management ones (`caea9e22`).
- Bognár Balázs is director of the Vas directorate (Dec 2024 page) and chair of the Katasztrófavédelmi Tudományos Tanács (2025 and 2026 pages); he is stored at the Vas directorate.
- The innovation day 2025 had no organiser statement on the page, so no presence was loaded for the ministry there.
- The Slovak OS ZZS conference page names Csató Gábor only through his talk title "Maďarská národná záchranná služba (OMSZ)"; his title comes from the Hungarian programme `6e8feac6`.
- Hungarian border and customs bodies took part in the EUAM border conference in Zakarpattia, October 2026 (Ukraine file, `cb596879`), without names.

## Not found

- **Accounts searched, no event found:** all 26 towns (Baja hosted the Baja conference but was not named as a participant), 17 of the 19 county disaster management directorates (Vas and Bács-Kiskun found; the Szabolcs-Szatmár-Bereg pilot is 2024 only), 9 of the 19 county police HQs, the Airport Police Directorate, 11 of the 12 county governments, 7 of the 8 national park directorates, the three airports and the Ministry of Defence (its Drone Day 2023 is outside the window, `a69f0696`).
- **Events checked with no account of ours named, or outside the window:** the BM municipal drone conference "Drónok szerepe az önkormányzati feladatellátásban" (24 Mar 2023, `8c009f5b`), HM Drone Day (Feb 2023), Nógrád police life-protection conferences (2015, 2017, 2019; `ac894103`, `d1247b5c`, `c499dfb8`), the Nógrád national forest fire conference (no year on the page, `c90df730`), NKE DRONE International Conference 2025 (academic and industry speakers, `bf3e4ee9`), HTE Drone Professional Day, Drone Forum Hungary and DJI distributor drone conferences (`e728b81f`, `99772898`, `e6009f3b`), SecuriForum 2025 (`ae36b561`), the TEK terrorism day at NKE 2025 (no names, `95df346e`), the police science council conference (`fcc3316d`), TMKE 2026 and Szilvay Kornél 2025 fire conferences (no agency speaker in the saved text), the MTSZ conference at Balatonföldvár (`02a9f060`), GLOBSEC 2025 and 2026 (no Hungarian interior speaker; Gergely Németh of VIKI spoke at DRONTEX 2025 in Slovakia, a defence institute, not an account).
- **Events abroad:** no Hungarian agency appears in `docs/research/eu/events.md`, `pl/events.md` or the other countries' events files, and no Hungarian delegation page was found for Interschutz 2026.

## Competitors exhibiting

- Drone Cup 2025 exhibitors include Drone2B, Rotors and Cams Zrt., 4iG Űr és Védelmi Zrt. and Neumann János Nonprofit Kft. (`6e8feac6`); the cup's drones were supplied by Edutus and Széchenyi István Egyetem (`caea9e22`). No Skydio, BRINC or Flock found. Note only.

## Manual sources

Added to `docs/research/hu/manual-sources.md` (rows 14 to 19): the 2024 Drone Cup page (name only in the accusative), the Sopron forest fire conference 2025 (name not in the text), the NKE drone conference summary, police team rosters for the Drone Cup, social media of BM OKF, and the TMKE and Szilvay programmes.

## Searches run

Firecrawl `web-search.mts`: 16 queries in 2 batches (`hu-search-1..2.txt`), 15 in Hungarian and 1 in English. WebSearch: 15 queries (14 Hungarian, 1 English). Pages saved: 32 new, 2 already known, 0 failed (34 picks in `hu-picks-1..2.tsv`); 3 more pages from the country map were read (`c17b3ed9`, `8c009f5b`, `a69f0696`).
