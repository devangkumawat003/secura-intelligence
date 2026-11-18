# Poland: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/pl-roster.json` (1,031 accounts, 3 current people at the start). Two passes on 18 Nov 2026, both through the app's own actions as the delegated approver; feed `research:pl:events`, pages saved with AUTO_READ=0. All files are in `docs/research/logs/events-2026-11-18/`.

- **First pass:** loader data `pl-events.json`; picks `pl-picks-1..6.tsv` with `pl-save-1..6.txt`; searches `pl-search-1..6.txt`.
- **Second pass** (Firecrawl search approved by the owner): loader data `pl-events-2.json`, `pl-events-3.json`, `pl-events-4.json`; picks `pl-picks-7..12.tsv` with `pl-save-7..12.txt`; searches `pl-search-7..13.txt`. Every dry run and write is appended to `pl-load.txt` (also `pl-load-dry-2..4.txt`, `pl-load-write-2..4.txt`).

**Totals loaded, both passes:** 39 event editions in 35 series; 98 people (96 created as new contacts, 2 contacts that already existed before the run); 136 appearances (49 speaker, 55 panellist, 22 attendee, 10 organiser); 27 account presences (14 first pass, 13 second pass); **52 of our accounts present** at one or more events.

| | First pass | Second pass |
| --- | --- | --- |
| Editions | 16 (16 new series) | 23 new editions (19 new series) and rows added to 4 editions loaded in the first pass |
| People | 41 (39 new) | 71 people: 57 new contacts and 14 contacts loaded in the first pass |
| Appearances | 47 (17 speaker, 18 panellist, 7 attendee, 5 organiser) | 89 (32 speaker, 37 panellist, 15 attendee, 5 organiser) |
| Presences | 14 | 13 (7 organiser, 4 delegation, 2 exhibitor) |
| Accounts present | 30 | 36, of which 22 not present in the first pass |
| Pages saved | 59 new, 3 known | 48 new, 4 known |

Nothing was skipped in any write. One event (Drone Security EXPO 2026) failed the dry run on the programme page because the name is not in the page body; it was loaded from a shorter news page that has it (`da9f0163`). After each write the saved series names were read back from the database: all match the names in the loader files (no junk names). KONGRES BEZPIECZEŃSTWO POLSKI 2025 joined the existing series Kongres Bezpieczeństwo Polski, as intended.

Polish police, fire and border guard pages report who attended by name and rank ("w konferencji uczestniczyli ..."). Those pages, the programmes published as PDF (IFRE EXPO 2025) and the organisers' plain HTML programmes (PROTEGA 2025, Drone Security EXPO 2026, Azyl EXPO 2026 speakers, KBP 2025 agenda) carry most of the rows. Programme pages that render speaker names by script still give few names (see Manual sources).

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Kongres Bezpieczeństwo Polski | KBP Rzeszów (with Smart City Forum) | Yearly, May or June | Rzeszów-Jasionka (ZEN.COM Expo) | Government, services, defence, industry | 2026 (25 to 26 May); 2025 seen (11 to 12 June), not loaded | `0cf07758` (event), `49459076` (SG recap), `f4ebe5e2` (agenda), `b0c228ef` (speakers) |
| Air Rescue Forum (I Ogólnopolska Air Rescue Forum) | KW PSP Olsztyn, project AIR RESCUE 2026 | First edition 2026, April | Olsztyn | PSP drone groups, services, ULC, PAŻP | 2026 (8 April) | `218049d1` |
| POLSECURE | Targi Kielce with Komenda Główna Policji | Every two years, April (next 25 to 27 April 2028) | Kielce | Police, SG, PSP, SOP, prison service, LPR | 2026 (21 to 23 April) | `b33e4bec`, `5f0f617b`, `6ce3454c`, `74630b91`, `3f91a623`, `917a65ef` |
| InfoSecurity24 Day | InfoSecurity24 / Defence24 (Defence24 Days, 6 to 7 May 2026) | Yearly, May | Not stated on the page | Services, internal security | 2026 | `05e44dab` |
| Carpathian Drone Summit | Podkarpackie region partners (organiser not named on saved pages) | First edition 2026, September | Jasionka and Stalowa Wola-Turbia | Drone industry, services, administration | 2026 (29 to 30 Sept) | `381592ac`, `8403d885`, `a94abfe9`, `b5c7ebad` |
| DroneTech World Meeting | Instytut Wspierania Nowych Technologii | Yearly, October | Toruń (CKK Jordanki) | Drone industry, uniformed services | 2025 (28 to 30 Oct, 10th edition) | `06d24ba2`, `50f93ff1` (programme), `819fce39`, `0da3d00b` |
| Fly to Rescue (XIII Droniada GZM) | Droniada GZM, cup of the Komendant Główny PSP | Yearly, June | Gliwice (EPGL) | Drone pilots from PSP, OSP, army, GOPR, TOPR, WOPR | 2026 (11 to 13 June, 4th tournament) | `9e933b7a` |
| Bezpieczeństwo Nowych Technologii (BNT) | CNBOP-PIB | Several a year | Katowice (2025); Józefów (2026) | PSP, fire safety, insurers | 2025 (25 Sept, 5th); 2026 (31 March to 1 April, 6th, second pass); 7th on 25 Sept 2026 seen, no names (`7a0530ee`, `cc48ebd9`) | `30c53b2e`, `bb8872ad` |
| Bezzałogowe Platformy w Służbach Mundurowych i Transporcie | Lotnicza Akademia Wojskowa, WAT, Akademia Pożarnicza | Yearly | Warsaw (2024), Dęblin (2025) | Uniformed services, drone experts | 2024 (24 April); 2025 (22 to 24 Oct) saved, no names (`a77b691f`) | `3afacffe` |
| międzynarodowe warsztaty dronowe (TOPR with ICAR) | TOPR | First edition 2025, May | Zakopane | Mountain rescue services of Europe, ULC | 2025 (23 to 25 May) | `1a12bded`, `1082681b`, `5c065fb7` |
| Konferencja Aqua Fortis | WOPR (Zarząd Główny, Kujawsko-Pomorski WOPR) | Yearly | Bydgoszcz | Water rescue, voivodeship crisis staff | 2025 (no date on the page) | `45a3fb62`, `7e3fe630` |
| Ogólnopolska Konferencja Ratownicza Solina | WOPR, Bieszczadzkie WOPR | 2025, October | Solina | WOPR regional boards | 2025 (3 to 5 Oct) | `ba9bbc76`, `ad40cd6b`, `fa08247d` |
| Azyl EXPO | Targi Azyl EXPO | 2026, October | Łódź | Civil protection, rescue | 2026 (19 to 20 Oct) | `4ec1717f` |
| How to Protect our Cultural Heritage (seminar at the 65th FEU Council) | Federation of European Fire Officers | Twice a year (FEU Council) | Amsterdam (NL) | European fire chiefs | 2026 (5 Nov) | `7a9f92d7` |
| odprawa służbowa dla wojewódzkich i szkolnych koordynatorów ds. BSP | Krajowe Centrum Koordynacji Ratownictwa KG PSP | Yearly service briefing | Tylna Góra (SP PSP Bydgoszcz) | PSP drone coordinators, KG SG, KGP, SOP, PAŻP, ULC | 2025 (4 to 6 Nov) | `9a629474` |
| Reakcja Policji na zagrożenia dronowe i działania dywersyjne | SPKP Radom and SPKP Lublin | First edition 2026, April | Not stated | Police counter-terrorism units, CBŚP, PSP chemical rescue | 2026 (13 to 17 April) | `43d1eb67` |
| Defence24 Days (with InfoSecurity24 Day) | Defence24 | Yearly, May | Warsaw (PGE Narodowy) | Government, defence, uniformed services | 2025 (6 to 7 May, 7th); 2026 (6 to 7 May); second pass | `1c1ba0e3`, `33656534`, `93444b98`, `f67ae60d`, `357593fb`, `ff0d3dc1` |
| Kongres Bezpieczeństwo Polski, 2025 edition | KBP Rzeszów with Smart City Forum | see above | Rzeszów-Jasionka | see above | 2025 (11 June, day I agenda); second pass | `ae057f9f` |
| Total Security (autumn edition of the Kongres Bezpieczeństwo Polski) | KBP / Smart City Forum | Yearly, October or November | Warsaw | Government, services, critical infrastructure | 2026 (21 to 22 Oct); 2025 (18 to 19 Nov) seen on YouTube only | `ad1283ad`, `7d123b3c` |
| InSec (Międzynarodowa Konferencja i Wystawa Bezpieczeństwa Wewnętrznego i Bezpieczeństwa Granic) | Not stated on the page | Yearly (28th in 2026) | Not stated | Border guard, police, Frontex | 2026 (Oct) | `8fa40027` |
| SAWO (Międzynarodowe Targi Ochrony Pracy, Pożarnictwa i Ratownictwa) | MTP Poznań; the 2024 technical conference with SITP and KW PSP Poznań | Every two years, April | Poznań | Fire protection, PSP | 2024 (conference 24 April); 2026 (14 to 16 April) seen, no names | `c39612ad` |
| Konferencja na temat wielowymiarowości współczesnego bezpieczeństwa | Marszałek Województwa Kujawsko-Pomorskiego, Kujawska Szkoła Wyższa | 2025, October | Włocławek | Police, local government; drones and counter-drone | 2025 | `d11d0bdd` |
| DRONE SECURITY EXPO | Targi w Krakowie, SKYSMART | First edition 2026, October; 2nd announced | Kraków (EXPO Kraków) | Drone and counter-drone industry, services | 2026 (7 to 8 Oct) | `ffb80c69` (programme), `da9f0163` |
| Kongres Obrony Cywilnej (KOC) | Zarząd Targów Warszawskich | Yearly, March | Warsaw | Government, voivodes, cities, services | 2025 (13 March, I); 2026 (12 March, II) | `b8ddf9c6`, `a994a8ff`, `734929c0`, `f58a1b57` |
| WILDFIRE CONFERENCE (Pożary lasów i terenów niezurbanizowanych) | KG PSP with Pau Costa Foundation | 2026, September | Poznań (MTP) | PSP, State Forests, IMGW | 2026 (8 to 9 Sept) | `cbbe7e39` |
| FEU Leadership Conference (at INTERSCHUTZ) | Federation of European Fire Officers | First edition 2026, June | Hannover (DE) | European fire chiefs | 2026 (3 to 4 June) | `207eb055` |
| MSPO (Międzynarodowy Salon Przemysłu Obronnego) | Targi Kielce | Yearly, September | Kielce | Defence; PSP, police, SG visitors | 2025 (33rd) | `ac80b2c7` |
| KIELCE IFRE EXPO (KG PSP conference at the fair) | Targi Kielce; conference by KG PSP | Every two years, June | Kielce | PSP, MSWiA, RCB, RARS, cities | 2025 (conference 12 June, 5th fair) | `e9cafcca` |
| Forum Obserwacji Ziemi | POLSA | Yearly, November | Warsaw | Space and Earth observation, services | 2024 (6 to 7 Nov) | `b28374f2` |
| Droniada Future Forum | Łukasiewicz ILOT, Fundacja Instytut Mikromakro | Yearly, May; online seminars before it | Warsaw | Drone industry, police, PSP, SAR | 2024 (24 May; online SAR seminar 16 April loaded under it) | `31f8f21f`, `e99da825` |
| PROTEGA (Targi i Kongres) | Safety Project | Yearly, November | Not stated on the page | Civil protection, voivodeship offices, PSP | 2025 (24 to 25 Nov) | `6f7d28a4` |
| OCHRONA PRZECIWPOŻAROWA – ZAKOPANE WIOSNA | SITP Oddział Śląski with KW PSP Katowice | Yearly, March | Zakopane | Fire engineers, PSP | 2024 (20 to 22 March) | `516c65d5` |
| Zarządzanie kryzysowe – Ochrona ludności – Ratownictwo (IV Międzynarodowa Konferencja Naukowa) | WAT, Uniwersytet WSB Merito Gdańsk | Yearly | Gdańsk (2025) | Crisis management, PSP, voivodeship offices | 2025 (3 to 5 June) | `e4e1b190` |
| Ochrona Ludności, Ratownictwo i Pomoc Humanitarna (III Międzynarodowa Konferencja) | Akademia Pożarnicza, Uniwersytet Warszawski; KG PSP co-organiser | Yearly, June | Warsaw | Civil protection, PSP | 2026 (9 June) | `8cfbe0d3` |
| On Duty | Lifeguard Gdynia | 2026, May | Gdynia | Water rescue, uniformed services | 2026 (May) | `36322f7c` |
| Wschodnie Targi Ochrony Granic "GRANICE" | Not stated on the page | Yearly (7th in 2024), June | Depułtycze Królewskie near Chełm | Border guard, customs | 2024 (18 to 19 June) | `62251c9e` |

## Our accounts at events

Moderators and chairs are loaded as panellist with topic "moderator: ...". Committee members are loaded as organiser. Verified means the page is dated within the last 12 months. Page ids are the first 8 characters of the `source_item` id.

### Kongres Bezpieczeństwo Polski 2026 (15 accounts)

The agenda page (`f4ebe5e2`) ends with "Prelegenci w trakcie potwierdzania"; the SG recap (`49459076`) confirms the border panel took place. The speaker list (`b0c228ef`) names the people below as 2026 speakers.

| Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- |
| Bieszczady Border Guard Division | Tomasz Zybiński | Komendant Bieszczadzkiego Oddziału Straży Granicznej | panellist: Bezpieczeństwo i technologia na granicach państwa polskiego | `49459076` |
| Border Guard Headquarters | Mariusz Kijowski | Dyrektor Biura Łączności i Informatyki | panellist: same panel | `49459076` |
| Rzeszów Regional Police HQ | Andrzej Patrzałek | Komendant Wojewódzki Policji w Rzeszowie | panellist: Współpraca służb, główne wyzwania | `f4ebe5e2` |
| Rzeszów Regional State Fire Service HQ | Grzegorz Oleniacz | Zastępca Podkarpackiego Komendanta PSP | panellist: Współpraca służb, główne wyzwania | `f4ebe5e2` |
| Rzeszów Regional State Fire Service HQ | Tomasz Baran | Podkarpacki Komendant Wojewódzki Państwowej Straży Pożarnej w Rzeszowie | speaker (speaker list) | `b0c228ef` |
| Central Cybercrime Bureau | Piotr Szymański | Naczelnik Zarządu w Rzeszowie CBZC | panellist: Współpraca służb, główne wyzwania | `f4ebe5e2` |
| State Fire Service Headquarters | Rafał Szczypta | Z-ca Dyrektora Biura Przeciwdziałania Zagrożeniom, KG PSP | panellist: Bezpieczeństwo cywilne | `f4ebe5e2` |
| Subcarpathian Voivodeship Office | Jan Ziobro | Zastępca Dyrektora Wydziału Bezpieczeństwa i Zarządzania Kryzysowego | panellist: Bezpieczeństwo cywilne | `f4ebe5e2` |
| Lower Silesian Voivodeship | Ryszard Piotrowski | Koordynator ds. Cyberbezpieczeństwa, Urząd Marszałkowski | panellist: Bezpieczeństwo cywilne | `f4ebe5e2` |
| Ministry of the Interior and Administration | Dariusz Nowak-Nova | Pełnomocnik Ministra SWiA ds. Bezpieczeństwa Cyberprzestrzeni | panellist: Komunikacja satelitarna i łączność krytyczna | `f4ebe5e2` |
| Polish Airports State Enterprise (PPL) | Adam Sanocki | Członek Zarządu ds. strategii i marketingu | panellist: aviation industry | `f4ebe5e2` |
| City of Rzeszów | Konrad Fijołek | Prezydent Miasta Rzeszowa | speaker: opening | `f4ebe5e2` |
| Subcarpathian Voivodeship | Władysław Ortyl | Marszałek Województwa Podkarpackiego | speaker: opening | `f4ebe5e2` |
| Subcarpathian Voivodeship | Małgorzata Jarosińska-Jedynak | Członek Zarządu Województwa Podkarpackiego | panellist: drone sector | `f4ebe5e2` |
| Podlaskie Voivodeship Office | Jacek Brzozowski | Wojewoda Podlaski | speaker (speaker list) | `b0c228ef` |
| City of Warsaw | Tomasz Mencina | Zastępca Prezydenta m.st. Warszawy | speaker (speaker list) | `b0c228ef` |
| City of Radom | Bartosz Bednarczyk | Zastępca Prezydenta Miasta Radomia | speaker (speaker list) | `b0c228ef` |

### Air Rescue Forum 2026 (5 accounts)

| Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- |
| Olsztyn Regional State Fire Service HQ | Michał Kamieniecki | Warmińsko-Mazurski Komendant Wojewódzki PSP | speaker: opening | `218049d1` |
| Olsztyn Regional State Fire Service HQ | (account) | project AIR RESCUE 2026 run by KW PSP Olsztyn | presenter (host) | `218049d1` |
| State Fire Service Headquarters | Marcin Klecz | Koordynator Krajowy SBSP w Państwowej Straży Pożarnej | attendee | `218049d1` |
| Warmian-Masurian Border Guard Division | Daniel Wojtaszkiewicz | Komendant Warmińsko-Mazurskiego Oddziału Straży Granicznej | attendee (invited guest) | `218049d1` |
| Olsztyn Regional Police HQ | Mirosław Elszkowski | Komendant Wojewódzki Policji w Olsztynie | attendee (invited guest) | `218049d1` |
| Warmian-Masurian Voivodeship Office | Radosław Król | Wojewoda Warmińsko-Mazurski | speaker: opening | `218049d1` |

### POLSECURE 2026 (4 accounts)

| Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- |
| Police General Headquarters | Rafał Kochańczyk | Zastępca Komendanta Głównego Policji | organiser: chair of the Programme Council | `b33e4bec` |
| Police General Headquarters | Michał Białęcki | dyrektor Biura Kryminalnego KGP | panellist: moderator, internal security panel | `3f91a623` |
| Police General Headquarters | (account) | KGP offices had stands | exhibitor | `5f0f617b` |
| Border Guard Headquarters | (account) | "Straż Graniczna prezentowała zarówno pojazdy" | exhibitor | `6ce3454c` |
| State Fire Service Headquarters | (account) | PSP takes part in the fair | delegation | `b33e4bec` |
| Polish Medical Air Rescue (LPR) | (account) | LPR takes part in the fair | delegation | `b33e4bec` |

### InfoSecurity24 Day 2026 (4 accounts)

Panel "Rola służb w budowaniu odpornego państwa"; drones discussed by the SG and prison service speakers.

| Account | Person | Title (page words) | Role | Page |
| --- | --- | --- | --- | --- |
| Border Guard Headquarters | Robert Bagan | komendant główny Straży Granicznej | panellist | `05e44dab` |
| Central Bureau of Investigation of the Police | Cezary Luba | komendant Centralnego Biura Śledczego Policji | panellist | `05e44dab` |
| Police General Headquarters | Michał Białęcki | dyrektor Biura Kryminalnego Komendy Głównej Policji | panellist | `05e44dab` |
| State Fire Service Headquarters | Marek Wnęk | Dyrektor Biura Ochrony Ludności KG PSP | panellist | `05e44dab` |

### Carpathian Drone Summit 2026 (2 accounts)

| Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- |
| Rzeszów Regional Police HQ | Piotr Stępka | Zastępca Komendanta Wojewódzkiego Policji w Rzeszowie | panellist: Pierwsze 30 minut kryzysu. Satelity, drony i AI; also signed the drone pilot letter of intent | `381592ac` |
| Rzeszów Regional Police HQ | Jacek Juwa | Zastępca Komendanta Wojewódzkiego Policji w Rzeszowie | attendee | `381592ac` |
| Rzeszów Regional Police HQ | (account) | "Komenda Wojewódzka Policji w Rzeszowie była jednym z wystawców" (drones and an underwater drone on the stand) | exhibitor | `381592ac` |
| Subcarpathian Voivodeship | Władysław Ortyl | marszałek województwa | speaker (announced) | `8403d885` |

### Other editions

| Event | Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- | --- |
| Konferencja Aqua Fortis 2025 | Volunteer Water Rescue Service (WOPR) | Paweł Błasiak | Prezes Zarządu Głównego WOPR | speaker: proposals from the Konwent Ratownictwa Wodnego | `45a3fb62` |
| Konferencja Aqua Fortis 2025 | Volunteer Water Rescue Service (WOPR) | Maciej Banachowski | Wiceprezes Zarządu Głównego WOPR | organiser: Komitet Organizacyjny | `7e3fe630` |
| Konferencja Aqua Fortis 2025 | Kuyavian-Pomeranian Voivodeship Office | Sławomir Szymański | Dyrektor Wydziału Bezpieczeństwa i Zarządzania Kryzysowego | speaker: civil defence law and water rescue | `45a3fb62` |
| Konferencja Aqua Fortis 2025 | State Water Holding Polish Waters | Piotr Kurnatowski | Dyrektor Regionalnego Zarządu Gospodarki Wodnej w Bydgoszczy | speaker: Zgoda wodnoprawna | `45a3fb62` |
| Ogólnopolska Konferencja Ratownicza Solina 2025 | Volunteer Water Rescue Service (WOPR) | Paweł Błasiak | prezes Zarządu Głównego WOPR | attendee (quoted) | `fa08247d` |
| międzynarodowe warsztaty dronowe 2025 | Tatra Volunteer Mountain Rescue | Marcin Józefowicz (existing), Krzysztof Gołąb, Łukasz Stempek, Adam Kaczmarek | ratownicy / ratownik TOPR | speaker; TOPR presence as presenter (host) | `1a12bded` |
| międzynarodowe warsztaty dronowe 2025 | Volunteer Mountain Rescue Service (GOPR) | (account) | representatives of GOPR | delegation | `1082681b` |
| DroneTech World Meeting 2025 | State Fire Service Headquarters | Marcin Klecz | Krajowy koordynator ds. systemów BSP, KG PSP | speaker: main stage | `50f93ff1` |
| Fly to Rescue 2026 | State Fire Service Headquarters | Marcin Klecz | kpt. PSP | organiser: Komisja Sędziowska | `9e933b7a` |
| Bezpieczeństwo Nowych Technologii 2025 | State Fire Service Headquarters | Wojciech Kruczek (existing) | nadbryg. | organiser: Komitet Naukowy | `30c53b2e` |
| Bezpieczeństwo Nowych Technologii 2025 | Police General Headquarters | Rafał Kochańczyk | nadinsp. dr | organiser: Komitet Naukowy | `30c53b2e` |
| Bezzałogowe Platformy w Służbach Mundurowych i Transporcie 2024 | Białystok Regional State Fire Service HQ | Stefan Ostrowski | Wojewódzki koordynator BSP | attendee | `3afacffe` |
| Azyl EXPO 2026 | Łódź Regional State Fire Service HQ | Mariusz Wojcieszko | Zastępca Łódzkiego Komendanta Wojewódzkiego PSP | panellist | `4ec1717f` |
| Azyl EXPO 2026 | Łódź Regional State Fire Service HQ | Marcin Dulas | Łódzki Komendant Wojewódzki PSP | attendee; KW PSP Łódź also exhibitor (decontamination stand) | `4ec1717f` |
| How to Protect our Cultural Heritage 2026 (FEU, Amsterdam) | State Fire Service Headquarters | (account) | PSP representatives | delegation | `7a9f92d7` |
| odprawa koordynatorów BSP 2025 | Border Guard Headquarters; Police General Headquarters | (accounts) | KG SG and KGP took part | delegation | `9a629474` |
| Reakcja Policji na zagrożenia dronowe 2026 | Radom Regional Police HQ; Central Bureau of Investigation of the Police | (accounts) | KWP Radom forensic laboratory; CBŚP | delegation | `43d1eb67` |

### Second pass: new editions and rows

Verified means the page is dated within the last 12 months (before 18 Nov 2026).

**Defence24 Days 2025** (`1c1ba0e3`, `33656534`, `93444b98`, `f67ae60d`; 5 accounts)

| Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- |
| Border Guard Headquarters | Tomasz Michalski | Zastępca Komendanta Głównego Straży Granicznej | panellist: Bezpieczna granica to bezpieczna Polska | `33656534` |
| Border Guard Headquarters | Sebastian Zwoliński | Dyrektor Biura Techniki i Zaopatrzenia Komendy Głównej Straży Granicznej | panellist: Skok technologiczny w służbach mundurowych | `33656534`, `f67ae60d` |
| Police General Headquarters | Roman Kuster | I zastępca Komendanta Głównego Policji | speaker: Bezpieczna granica to bezpieczna Polska | `1c1ba0e3` |
| Police General Headquarters | Rafał Kochańczyk (existing) | zastępca Komendanta Głównego Policji | panellist: Skok technologiczny w służbach mundurowych | `1c1ba0e3` |
| State Fire Service Headquarters | Grzegorz Szyszko | Zastępca Komendanta Głównego Państwowej Straży Pożarnej | panellist: Skok technologiczny w służbach mundurowych | `f67ae60d` |
| Central Board of the Prison Service | Bartłomiej Turbiarz | Zastępca Dyrektora Generalnego Służby Więziennej | panellist: Skok technologiczny w służbach mundurowych | `f67ae60d` |
| Ministry of the Interior and Administration | Maciej Duszczyk | Podsekretarz Stanu w MSWiA | attendee (border panel) | `33656534` |
| Ministry of the Interior and Administration | Dariusz Marczyński | dyrektor Departamentu Ochrony Ludności i Zarządzania Kryzysowego MSWiA | panellist: Gotowi na najgorszy scenariusz? | `93444b98` |

**Defence24 Days and InfoSecurity24 Day 2026** (`357593fb`, `ff0d3dc1`): Robert Bagan (Border Guard Headquarters, existing) panellist "Tarcza wschód – program dla obronności Polski"; Marek Boroń (Komendant Główny Policji) attendee at the opening; Czesław Mroczek (podsekretarz stanu w MSWiA) speaker at the opening. InfoSecurity24 Day 2026 now has 5 of our accounts with the first pass.

**Kongres Bezpieczeństwo Polski 2025** (`ae057f9f`; 5 accounts): Konrad Fijołek (City of Rzeszów) and Władysław Ortyl (Subcarpathian Voivodeship) opening speakers; panellists Teresa Kubas-Hul (Wojewoda Podkarpacki, Subcarpathian Voivodeship Office), Agata Wojda (Prezydentka Miasta Kielce, City of Kielce), Ryszard Piotrowski (Lower Silesian Voivodeship).

**Total Security 2026** (`ad1283ad`): Piotr Pogorzelski (Director of the Office of Communications and Information Technology, National Police Headquarters) speaker; Konrad Fijołek organiser (co-chairman of the KBP Program Council).

**DRONE SECURITY EXPO 2026** (`ffb80c69`): panellists Adrian Słowikowski (Naczelnik wydziału BSP, Komenda Główna Policji; Police General Headquarters), panel "Drony w cywilnej przestrzeni powietrznej"; Łukasz Strutyński (Prezes Zarządu Port Lotniczy Balice; Kraków Airport), panel "Dron jako zagrożenie – ochrona infrastruktury krytycznej".

**Azyl EXPO 2026** (speaker list `e3c88814`; 5 more accounts, 6 with the first pass): Łódź Voivodeship Office (Dorota Ryl, Wojewoda Łódzka; Błażej Krawczyk and Katarzyna Tomczak, Wydział Bezpieczeństwa i Zarządzania Kryzysowego; Marcin Szmaja, Dyrektor Generalny), City of Łódź (Adam Pustelnik, Adam Wieczorek, Małgorzata Moskwa-Wodnicka, deputy mayors; Bartosz Domaszewicz, chair of the city council; Karol Dziuda, Wydział Zarządzania Kryzysowego i Bezpieczeństwa; Patryk Polit, Komendant Straży Miejskiej), Łódź Voivodeship (Piotr Wojtysiak, Wicemarszałek), Łódzki wschodni County (Mateusz Karwowski, Starosta), Police General Headquarters (Adrian Słowikowski). All speakers.

**KIELCE IFRE EXPO 2025, KG PSP conference** (`e9cafcca`; 5 accounts): Wiesław Leśniakiewicz (MSWiA) and Wojciech Kruczek (Komendant Główny PSP, existing) opened it; panellists Dariusz Marczyński and Roman Jaworski (MSWiA), Arkadiusz Kuśmierski (Zastępca Opolskiego Komendanta Wojewódzkiego PSP), Tomasz Kołodziejczyk (Zastępca Dyrektora RCB; Government Centre for Security), Łukasz Syska (I Zastępca Prezydenta Kielc), and from KG PSP Jacek Bugaj (moderator), Michał Kłosiński (Biuro Informatyki i Łączności), Rafał Zimochocki (Dyrektor Biura Logistyki), Ernest Ziębaczewski (moderator), Rafał Szczypta (existing) and Ariadna Koniuch.

**PROTEGA 2025** (`6f7d28a4`, 24 to 25 Nov 2025, verified; 4 accounts): panellists Paweł Frysztak (Zastępca Komendanta Głównego PSP), Agata Sobczyk (Wojewoda Wielkopolska), Jacek Brzozowski (Wojewoda Podlaski, existing), Marcin Gołek (Zastępca Prezydenta Miasta Poznania), Dariusz Dymek and Waldemar Paternoga (Wielkopolski Urząd Wojewódzki, crisis management), Jacek Bugaj, Rafał Zimochocki, Marek Wnęk and Rafał Szczypta (KG PSP); workshop speakers Karol Kierzkowski (rzecznik prasowy Komendanta Głównego PSP) and Piotr Pałczyński (Dyrektor Gabinetu Wojewody Wielkopolskiego).

**Kongres Obrony Cywilnej 2025 and 2026** (`b8ddf9c6`, `a994a8ff`, `f58a1b57`; 5 accounts in 2025): Radosław Król (Wojewoda Warmińsko-Mazurski, existing) panellist "Infrastruktura Obrony Cywilnej i Inwestycje w System Ochrony Ludności"; attendees Tomasz Siemoniak and Wiesław Leśniakiewicz (MSWiA), Tomasz Mencina (City of Warsaw), Teresa Kubas-Hul (Subcarpathian Voivodeship Office), Jacek Brzozowski (Podlaskie Voivodeship Office). 2026: KG PSP sits on the Rada Programowa (organiser presence).

**Other second-pass editions**

| Event | Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- | --- |
| Carpathian Drone Summit 2026 | Bieszczady Border Guard Division | Marek Soliszewski | Zastępca Komendanta BiOSG | panellist: Pierwsze 30 minut kryzysu: Satelity, drony i AI; BiOSG also had a stand (exhibitor) | `1b1f6462` |
| InSec 2026 | Maritime Border Guard Division; Border Guard Headquarters; Vistula River Border Guard Division | (accounts) | Komendant Morskiego Oddziału SG; KGSG managers; NwOSG | delegation | `8fa40027` |
| Wschodnie Targi Ochrony Granic 2024 | Border Guard Headquarters; Bug River Border Guard Division | Sebastian Zwoliński; Jacek Szcząchor (Komendant Nadbużańskiego Oddziału SG) | see title | attendees; NOSG stand (exhibitor) | `62251c9e` |
| Droniada Future Forum 2024 (incl. online SAR seminar, 16 April 2024) | Police General Headquarters; Maritime Search and Rescue Service (SAR); State Fire Service Headquarters; Tatra Volunteer Mountain Rescue | Adrian Słowikowski; Maciej Dziubich ("z Morskiej Służby Poszukiwawczo-Ratowniczej"); Marcin Klecz; Marcin Józefowicz | koordynator krajowy ds. BSP w Policji; no title; ekspert ds. BSP w KG PSP; szef grupy Cyber Tech TOPR | speakers (announced) | `31f8f21f`, `e99da825` |
| Forum Obserwacji Ziemi 2024 | State Fire Service Headquarters | Marcin Klecz | Mł. kpt., Komenda Główna PSP | speaker: drones and satellites in forest fire protection | `b28374f2` |
| Zarządzanie kryzysowe – Ochrona ludności – Ratownictwo 2025 | Pomeranian Voivodeship Office; Olsztyn Regional State Fire Service HQ; State Fire Service Headquarters | Emil Rojek (I Wicewojewoda); Michał Kamieniecki; Marek Wnęk | see title | speaker; panellists | `e4e1b190` |
| Ochrona Ludności, Ratownictwo i Pomoc Humanitarna 2026 | State Fire Service Headquarters; Ministry of the Interior and Administration | Rafał Szczypta, Marek Wnęk (KG PSP); Marek Marzec (MSWiA) | (KG PSP), (MSWiA) | organiser: Komitet Naukowy; KG PSP co-organiser (presence) | `8cfbe0d3` |
| WILDFIRE CONFERENCE 2026 | State Fire Service Headquarters | (account) | KOMENDA GŁÓWNA PAŃSTWOWEJ STRAŻY POŻARNEJ | organiser | `cbbe7e39` |
| FEU Leadership Conference 2026 (Hannover) | State Fire Service Headquarters | (account) | delegacja KG PSP | delegation | `207eb055` |
| MSPO 2025 | State Fire Service Headquarters | Wojciech Kruczek | Komendant główny PSP | attendee | `ac80b2c7` |
| SAWO 2024 (technical conference) | State Fire Service Headquarters; Poznań Regional State Fire Service HQ; Ministry of the Interior and Administration | Józef Galica (Zastępca Komendanta Głównego PSP); Jacek Strużyński (Wielkopolski Komendant Wojewódzki PSP); Dariusz Marczyński | see title | attendees; KW PSP Poznań co-organiser (presence) | `c39612ad` |
| OCHRONA PRZECIWPOŻAROWA – ZAKOPANE WIOSNA 2024 | Katowice Regional State Fire Service HQ; State Fire Service Headquarters | Roman Klecha (Zastępca Śląskiego Komendanta Wojewódzkiego PSP); Rafał Szczypta | see title | speakers; KW PSP Katowice co-organiser (presence) | `516c65d5` |
| Bezpieczeństwo Nowych Technologii 2026 | Komenda Miejska Państwowej Straży Pożarnej w Krakowie | Arkadiusz Kielin | Komendant Miejski PSP w Krakowie | organiser: komitet naukowy; KM PSP Kraków co-organiser (presence) | `bb8872ad` |
| Konferencja na temat wielowymiarowości współczesnego bezpieczeństwa 2025 | Bydgoszcz Regional Police HQ; Kuyavian-Pomeranian Voivodeship | Jacek Witas | Zastępca Komendanta Wojewódzkiego Policji w Bydgoszczy | attendee; Marszałek organiser (presence) | `d11d0bdd` |
| Bezzałogowe Platformy w Służbach Mundurowych i Transporcie 2024 | Zakład Karny Czarne | Łukasz Treder; Paweł Kowalski | zastępca kierownika działu ochrony; młodszy inspektor działu ochrony (Oddział Zewnętrzny w Szczecinku) | speakers: Bezpieczna przestrzeń powietrzna nad jednostką penitencjarną | `96f23028` |
| On Duty 2026 | Pomeranian Voivodeship Office | Anna Olkowska-Jacyno | II wicewojewoda pomorska | attendee (opening) | `36322f7c` |

Top events by our accounts present, both passes: Kongres Bezpieczeństwo Polski 2026 (15 accounts); Azyl EXPO 2026 (6); Air Rescue Forum 2026, InfoSecurity24 Day 2026, Defence24 Days 2025, Kongres Bezpieczeństwo Polski 2025, Kongres Obrony Cywilnej 2025 and KIELCE IFRE EXPO 2025 (5 each); POLSECURE 2026, PROTEGA 2025 and Droniada Future Forum 2024 (4 each); Carpathian Drone Summit 2026, Konferencja Aqua Fortis 2025, SAWO 2024, InSec 2026 and the WAT crisis management conference 2025 (3 each).

People seen at the most events: Marcin Klecz (KG PSP national drone coordinator: DroneTech 2025, Air Rescue Forum 2026, Fly to Rescue 2026, Forum Obserwacji Ziemi 2024, Droniada Future Forum 2024), Adrian Słowikowski (KGP police drone lead: Droniada Future Forum 2024, Drone Security EXPO 2026, Azyl EXPO 2026), Rafał Szczypta and Marek Wnęk (KG PSP civil protection: IFRE 2025, PROTEGA 2025, Zakopane 2024, WAT 2025, APoż 2026), Wojciech Kruczek (MSPO 2025, IFRE 2025, BNT 2025), Rafał Kochańczyk (POLSECURE 2026, Defence24 Days 2025, BNT 2025), Jacek Brzozowski (KBP 2026, KOC 2025, PROTEGA 2025) and Sebastian Zwoliński (KGSG technology and procurement: Defence24 Days 2025, GRANICE 2024).

For drone work the most useful are the Air Rescue Forum (PSP drone groups, KG PSP national drone coordinator, police, SG, voivode), the Carpathian Drone Summit (KWP Rzeszów exhibited its drones and signed a drone pilot agreement with the region, fire service and ambulance service) and the PSP drone coordinators' briefing. Marcin Klecz (KG PSP national drone coordinator) shows up at three events: DroneTech 2025 (speaker), Air Rescue Forum 2026 and Fly to Rescue 2026 (judge). His unit, Krajowe Centrum Koordynacji Ratownictwa KG PSP, organised the 2025 coordinators' briefing, but the briefing page does not name him.

Drone facts seen on these pages (not loaded as facts; the reader proposes them from the saved pages): IRONSKY's TOPR write-up (`1a12bded`) says TOPR has used DJI Enterprise drones since 2021 and links a "Testy stacji dokującej DJI DOCK i drona DJI Matrice 30T z TOPR w Tatrach" test. KWP Rzeszów signed a letter of intent with the Podkarpackie region, PSP and the ambulance service on a pilot use of drones for emergency response (`381592ac`). Adrian Słowikowski (Wydział BSP Głównego Sztabu Policji KGP) wrote on police drone use (`f72d5def`); police drone pilots flew more than 6,600 operations in 2025. These are not event appearances.

## Not loaded, with the reason

- **Maciej Dziubich** at Aqua Fortis 2025 ("Drony w ratownictwie wodnym v7.0"): the page lists him under fly2rescue, so that row was not loaded under SAR (`7e3fe630`, `a7526c4e`). The second pass loaded him under Maritime Search and Rescue Service (SAR) from the Droniada Future Forum SAR seminar page, which names him "z Morskiej Służby Poszukiwawczo-Ratowniczej" (`e99da825`). Likely drone lead at SAR; no title on the page.
- **Mariusz Lenartowicz** (Dyrektor Biura Ochrony Ludności KG PSP) moderated or spoke at KBP 2025, Defence24 Days 2025 and IFRE 2025, but remiza.pl reports he has left the PSP, so he was not added as a current contact.
- **Mariusz Feltynowski** (former Komendant Główny PSP) at the CoSky conference (Feb 2025) and MSPO 2024: no longer in post; not added.
- **Mariusz Siejka** (Azyl EXPO 2026): his police title is only in a photo file name; see manual sources.
- **Kordian Kolbiarz** (Burmistrz Nysy, KBP 2025), **Marta Majewska** (burmistrz Hrubieszowa, Defence24 Days 2025) and **Marcin Gołębiowski** (Starachowice, IFRE 2025): the towns are not in the roster (only the counties).
- **CSSG Kętrzyn** (SG training centre) conference June 2026 and drone workshops Oct 2026 (`87d0ae25`), **Wojskowa Ochrona Przeciwpożarowa**, **RARS**, **Akademia Pożarnicza** rector at Defence24 Days 2025: not our accounts.
- **Dawid Żak** (Solina 2025 speaker): listed under Akademia Policji w Szczytnie and Bieszczadzkie WOPR, neither is our account.
- **Artur Szymański**, prezes bieszczadzkiego WOPR (Solina 2025): a regional WOPR, not the national account.
- **Dariusz Ruchała**, mł. bryg. PSP, spoke at the FEU seminar 2026 (`7a9f92d7`); the page does not name his unit, so only the PSP delegation was loaded.
- **Wojciech Kruczek** as honorary patron of the Air Rescue Forum 2026: patronage is not attendance.
- **Grzegorz Różański** (KW PSP Olsztyn, author of the recap) and other page authors: not appearances.
- **Warszawskie Targi Obronne 2026** (KSP drone stand, talks by Irmina Retmaniak and Robert Bojarski, `e9af16fe`): the event name appears only in the genitive on the page, so it fails the quote check. Listed in manual sources.
- **Europoltech**: the only KSP page found is from 2013 (`53b5a655`), outside 2024 to 2027.
- **OSS Straży Granicznej w Lubaniu at Warsaw Security & Defence Expo 2026** (`0d30b33d`): a SG training centre, not one of our accounts.
- **Carpathian Drone Summit 2026**: the voivodeship's organiser role is not stated on the saved pages; PSP and the ambulance service signed the drone letter of intent but are not named by unit.
- **Akademia Pożarnicza** delegation at DroneTech 2025 (Jakub Binio, Radosław Fellner, `0da3d00b`), **CNBOP-PIB** and **Akademia Policji**: not in the roster.
- **Kongres Bezpieczeństwo Polski 2026**: Lucjusz Nadbereżny (Prezydent Miasta Stalowej Woli) is a speaker; Stalowa Wola city is not in the roster.

## Not found

- Events checked, no account of ours named on a savable page: Drone World Expo / Warsaw Security & Defence Expo 2026 (`24263e50`, `e2ce701f`), MSPO 2026, Bezzałogowe Platformy 2025 (`a77b691f`), Krajowa Konferencja "Drony w służbach mundurowych i sytuacjach kryzysowych" Zielona Góra 2025 (`927bd5c9`), PAŻP at the Szczecin drone conference (`afe198a1`), Droniada Future Forum 2025 and 2026 (`7b6e795b`, `8a65b4c7`), EEC 2026 civil defence panel (`3ed42c86`), Kongres "Bądź Gotów" (`1027cbae`), Mazowieckie Forum Samorządowe 2026 (`dfc35229`), Europejski Kongres Samorządów 2026 (`bc09e0cd`; Roman Klecha is named there too, and is now loaded from Zakopane 2024), VI Warsztaty POLON CBRNE 2026 (`787b716f`), Rescue Bydgoszcz 2025 (`a7526c4e`), I Olsztyńskie Forum Bezpieczeństwa i Ochrony Ludności 2025 (`2502e239`, no names), Forum Bezpieczeństwa 360° 2026 (`6deee48c`, announcement only), VII BNT 2026 (`cc48ebd9`, no names), Aktualne Problemy Ochrony Lasu 2026 (`c2cf09ac`, State Forests research conference, no names), Dolina Dronowa page of the Podkarpackie region (`3e2a34e1`, same event as the Carpathian Drone Summit; organiser role not stated), DroneTech World Meeting 2026 (`0302a254`: 17 to 18 Nov 2026 at UMK Toruń after the organisers first called the 11th edition off; audience PSP drone coordinators, police and local government; no names yet), Impact'26 (Poznań; no public-safety speakers of ours in the results), Kongres 590, Forum Ekonomiczne Karpacz 2025 (police only on security duty), Milipol Paris 2025 (only Polish vendors), the Służba Więzienna counter-drone exercises (exercises, not events), Krajowa Rada Ratownictwa Medycznego and Kongres Ratowników Medycznych (no drone content, no account of ours), GOPR (competitions and training only; no conference page with names), Lasy Państwowe (no drone conference found), Kongres Obronności (no such event found; the search returned KBP and Total Security), Europoltech (no edition 2024 to 2027 found; europoltech.pl has no content).
- Out of range, seen but not loaded: POLSECURE 2023 SG conference (`9fd98e5a`), Szkoła Policji Katowice drone seminar 2019 (`4ebc713a`).
- Reverse searches (second pass): Marcin Klecz, Adrian Słowikowski, Michał Białęcki (police criminal conferences, not drone related; POLSECURE 2026 already loaded), Marek Wnęk, Rafał Szczypta, Piotr Stępka (Carpathian Drone Summit only, already loaded), Emil Kozłowski (articles only, no event), Maciej Dziubich, Paweł Błasiak (Nurt Bezpieczeństwa 2026: Facebook only; slaskiewopr.pl page now 404, saved as `4abd246a` and not used), Mariusz Lenartowicz, Rafał Zimochocki, Sebastian Zwoliński, Krzysztof Gołąb (HackYeah 2026 on Instagram only). In the first pass: Marcin Józefowicz, Wojciech Kruczek, Emil Kozłowski.
- Accounts: 52 of the 1,031 roster accounts are present at one or more events. The rest were covered by the event and segment searches (police, fire, border guard, prisons, customs, airports, ports, forestry, municipalities, voivodeships, mountain and water rescue, LPR) with no named presence found. Customs (KAS, 32 accounts), forestry (18), environment agencies (18), military police (12) and ports (3) have no presence on any saved page. LPR is present only at POLSECURE 2026 (first pass).
- International events: none of the Polish people found here are in `docs/research/eu/events.md` or `docs/research/de/events.md`. New abroad: FEU Council seminar 2026 (Amsterdam, first pass) and FEU Leadership Conference 2026 at INTERSCHUTZ (Hannover, second pass).

## Competitors and dealers exhibiting

- IRONSKY (DJI dealer and trainer) co-ran the TOPR drone workshops 2025; Mikołaj Mirski spoke (`1a12bded`).
- Dilectro Enterprise (DJI dealer) spoke at Aqua Fortis 2025 (Tomasz Kłoczewiak, `45a3fb62`) and is on the Drone Security EXPO 2026 exhibitor list (search result).
- TPI lists DJI Enterprise products on its POLSECURE 2026 exhibitor page (search result, not saved).
- Grupa WB, UMO, Allies (Ghost Robotics, TEAL drones) exhibited at POLSECURE 2026 (`6ce3454c`); SOP showed a tethered-drone vehicle.
- Dilectro Enterprise (Daniel Olszewski) spoke at Drone Security EXPO 2026 (`ffb80c69`) and announced a stand at MSPO 2026; Łukasz Grzelak (Dilectro) spoke at the Droniada Future Forum SAR seminar 2024 (`e99da825`). TRANSACTOR SECURITY showed the DJI M30T at POLSECURE (targikielce.pl, search result). Dronehub (drone-in-a-box) is named as a regional company on the Podkarpackie Dolina Dronowa page (`3e2a34e1`).

## Manual sources

Added to `docs/research/pl/manual-sources.md` rows 17 to 24 (first pass): Carpathian Drone Summit agenda (Gridaly app), DroneTech programme PDF and speaker cards, Defence24 Days agenda names, Drone Security EXPO exhibitors, Drone World Expo 2026 panels, Facebook posts (PSP drone coordinators' briefing, KW PSP Gdańsk, Akademia Pożarnicza, fly2rescue, TOPR, SG), the Zielona Góra 2025 conference speakers, and a page naming Warszawskie Targi Obronne. Rows 25 to 30 (second pass): Facebook posts on KOC 2026, MSPO 2024 and Nurt Bezpieczeństwa 2026; Instagram and LinkedIn (HackYeah 2026, CoSky, Airport Counter Drone Exchange); the CoSky and ULC briefing pages that name the event only in the genitive; Mariusz Siejka's title; WSF 2026 and CTIF agendas. The Drone Security EXPO programme (row 20) was found in plain HTML in the second pass and loaded.

## Searches run

29 Firecrawl web searches in Polish (`web-search.mts`, country `pl`) were run first, as the original brief allowed. The coordinator then withdrew Firecrawl search; a sixth Firecrawl batch was stopped part way and its output was not used. After that, 8 WebSearch queries (Polish) and 3 page reads. All 37 searches were in Polish; English pages came from the Polish searches (targikielce.pl). Pages saved: 59 new, 3 already in the app, 1 failed (pwste.edu.pl, 404). See `pl-searches.txt` for the full list.

Second pass: **56 Firecrawl web searches** in 7 batches (`pl-search-7.txt` to `pl-search-13.txt`): 54 in Polish, 2 in English (no country filter). 3 searches hit the per-minute limit (429) in batch 12 and were run again in batch 13; they are counted once each time. 13 of the 56 were reverse searches on people. No WebSearch or WebFetch was used. Pages saved: 48 new, 4 already in the app (all with AUTO_READ=0).
