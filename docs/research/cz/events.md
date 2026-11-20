# Czechia: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/cz-roster.json` (282 accounts, 1 current person at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:cz:events`, pages saved with AUTO_READ=0. All files are in `docs/research/logs/events-2026-11-18/`: loader data `cz-events.json`, `cz-events-2.json`, `cz-events-3.json`; picks `cz-picks-1..5.tsv` with `cz-save-1..5.txt`; searches `cz-search-1..5.txt`; dry runs and writes in `cz-load.txt` (also `cz-load-dry*.txt`, `cz-load-write*.txt`).

**Totals loaded:** 29 event editions in 22 series; 228 people (all new contacts created from the event pages, except Daniel Miklós, linked again for the 2024 file); 254 appearances (195 attendee, 35 speaker, 17 panellist, 7 organiser); 37 account presences (24 presenter, 8 exhibitor, 3 organiser, 1 sponsor, 1 delegation); **93 of our accounts present** at one or more events (33 without Future Forces Forum).

What failed: one event was skipped by the series guard. "Mezinárodní konference obecních policií" (Olomouc, March 2026, organiser FT Technologies) scored 0.68 against "Mezinárodní konference městských policií" (Český Těšín). They are two different events, so it was not joined and not loaded, with its three presences (Olomouc Region, Olomouc and Policie ČR as supporters) and Tomáš Lerch's award. It needs a series made by hand. The 2024 edition of Ochrana obyvatelstva was loaded in a second file with the conference's own page as the name source (the 2024 report only has the case form "konference ochrany obyvatelstva"); its five speakers come from that report. The saved series names were read back from the database after each write: all 22 match the loader files, and "DRONECON" 2026 sits under the series "DroneCon" as intended.

The Future Forces Forum guest list is the big find. The organiser publishes every official guest by country with name, title and agency: 181 people from 87 of our accounts for October 2026, from the police president and all 14 regional police directors to the HZS regional directors, the ZZS directors and their crisis-readiness heads, 13 regional governors and 25 mayors.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Future Forces Forum (with Future Forces Exhibition) | Future Advanced Technologies Institute | Every two years, October (21 to 23 Oct 2026) | Praha, PVA EXPO Letňany | Defence, police, fire, EMS, customs, prisons, regions, cities | 2026 | `594a44c2` (Czech guest list), `178d7c7f` (emergency guests), `409ab566`, `37dba708`, `6e117002` (2024 civil security programme) |
| Security and Defence Day | Future Advanced Technologies Institute (public day of FFF) | With FFF | Praha | Public, schools | 2026 (24 Oct) | `ffdeaf07` |
| Aktuální bezpečnostní hrozby | FFF with the Chamber of Deputies | Yearly, May | Praha, Poslanecká sněmovna | Heads of police, army, HZS, intelligence | 2026 (25 May) | `f559db4b` |
| Vnitřní bezpečnost a odolnost státu | FFF with the Chamber of Deputies | Series of conferences | Praha | Ministries, police, HZS, army | 2024 (27 May) | `acc7993a` |
| IDET (with PYROS and ISET) | Veletrhy Brno | Every two years, May | Brno | Defence, fire, police, security | 2025 (28 to 30 May) | `bf6c9c54`, `82a73bef` |
| Dronedge | Aliance pro bezpilotní letecký průmysl (UAVA) | Yearly, October | Praha, Fantova budova | Drone industry, regulators, HZS, airport, army, cities | 2025 (1 to 2 Oct), 2026 (7 to 8 Oct) | `34d0da76`, `ebdfac9e`, `e6058556`, `eb5c5c3b` |
| DroneCon | Magazín EURO (New Look Media) | Yearly, March or April | Praha, Martinický palác | Drone decision makers, army, airport | 2024, 2026 (25 Mar), 2027 (7 Apr, announced) | `5334d7bb`, `201b138d`, `ccb54f74`, `e19dc8d2` |
| Drony ve službách integrovaného záchranného systému (workshop) | ČVUT Fakulta dopravní and FBMI | One-off | Praha | Police, HZS, ZZS, army drone units | 2025 (16 May) | `baa61f8a` |
| Ochrana obyvatelstva | SPBI, VŠB-TUO, MV-GŘ HZS ČR | Yearly, February | Ostrava | Civil protection, crisis management, HZS, regions | 2024, 2025 (5 to 6 Feb), 2027 (3 to 4 Feb, announced) | `f2f8066e`, `1109f5d2`, `edd3cb20`, `8b695278` |
| Požární ochrana | SPBI, VŠB-TUO, Česká asociace hasičských důstojníků | Yearly, September | Ostrava | Fire prevention and response, HZS | 2025 (10 to 11 Sep), 2026 (9 to 10 Sep) | `10a75994`, `703dd6c6`, `1fdc8891`, `58ebefb5`, `e048b754` |
| Červený kohout | Červený kohout (fire protection conference) | Yearly, March | not stated | Fire prevention, HZS | 2026 (24 to 25 Mar) | `31f485e3` |
| kongres krizového řízení | ZZS Jihomoravského kraje with SYMMA | Yearly, autumn | Lednice | IZS, hospitals, crisis staff of regions and towns | 2025 (2 to 3 Oct), 2026 (23 to 25 Sep) | `4e07b3c7`, `065276fc`, `ad538839`, `f3388f7b` |
| Brněnské dny urgentní medicíny | ZZS Jihomoravského kraje | Yearly, April | Mikulov | EMS | 2027 (14 to 16 Apr, announced) | `962e7a15` |
| Rallye Rejvíz | Rallye Rejvíz (EMS contest) | Yearly, May | Kouty nad Desnou | EMS crews, dispatchers, police first-response patrols | 2025 (20 to 25 May) | `adf46835`, `2e38ab01` |
| Konference Emergency | UJEP Fakulta zdravotnických studií and Krajská zdravotní | Yearly | Ústí nad Labem | EMS | 2026 | `64dc2bc2` |
| Celostátní odborná konference ředitelů a zástupců městské a obecní policie | Magnus Regio, under SMO ČR | Yearly (May in 2026, October in 2025) | Černá Hora, Hotel Sladovna | City police directors, mayors, Policie ČR, MV | 2025 (1 to 2 Oct), 2026 (27 to 28 May) | `7eb20bf3`, `adba5d13`, `a85ffbff` |
| Mezinárodní konference městských policií | Městská policie Český Těšín | Yearly, September | Český Těšín | City police CZ, PL, SK | 2025 (10 to 12 Sep) | `bcee3910`, `03c6c1f7`, `4f00e1b8`, `886dc5c5` |
| Inovujeme NEXT LEVEL (Security Forum) | City of Plzeň and SITMP | Yearly, June | Plzeň | City security, drones, police | 2026 (9 to 10 Jun) | `c4d1ab4a` |
| Dny NATO v Ostravě | Jagello 2000 with the army | Yearly, September | Mošnov, Letiště Ostrava | Public; police, HZS, army displays | 2026 | `52d5d4d4`, `aefdf3f2` |
| Bezpečné a moderní vězeňství | Vězeňská služba ČR | One-off, closed | not stated | Prison service, justice | 2026 (3 Sep) | `b35156b0`, `5496ffe9` |
| Fórum pro města | not stated on the page | 2026 | Ústí nad Labem | Cities, 5G, city police | 2026 | `c31a2cc3` |

Events found and saved with no account of ours named, or outside the window: Mezinárodní konference obecních policií, Olomouc 2026 and 2024 (blocked by the series guard, see above; `52acbf50`, `2ec35518`), CrisCon 2025 at FLKŘ Uherské Hradiště (speaker named without agency, `d1816554`), Defence Tech Innovation 2026, Ostrava (no names, `c831a372`), Interschutz 2026 (Czech firms only, `9e1a3f74`, `93fda41e`), Urbis Smart Cities 2025 in Brno (`8150a433`), Smart Cities Symposium Prague 2025 (`f5218c63`), North America/Europe Airport Issues Conference 2026 in Praha (only a former Letiště Praha director, `04c96e45`), Dostálovy dny urgentní medicíny 2026 (no names, `162280cb`), the April 2026 conference of capital-city EMS in Praha (no names, `b4fbe978`), Den lesů nové generace 2026 of Lesy ČR (public day, `246f9869`), Bezpečné město 2023 (outside the window, `29266cc6`, `ef7ebefd`), the army UAV conference of 2016 (`15de8cfc`).

## Our accounts at events

Future Forces Forum 2026, official guests (`594a44c2`, plus `178d7c7f` for the emergency group). Every name below is loaded as attendee with the title in the page's words; the full list is in `cz-events.json`.

| Group | Accounts and number of named guests |
| --- | --- |
| Police (15 accounts, 50 people) | Police of the Czech Republic (6: police president Martin Vondrášek, first deputy Tomáš Lerch, deputy for SKPV Tomáš Kubík, Petr Koutný, Jan Koníř of the Ochranná služba, Karel Čadil of the Pyrotechnická služba); Prague Regional Police Directorate (6, director Petr Matějček); every regional directorate with its director and deputies, for example Leoš Tržil (Jihomoravský), Tomáš Kužel (Moravskoslezský), Petr Macháček (Plzeňský), Ondřej Smotlacha (Středočeský), Miloš Trojánek (Vysočina) |
| Fire (16 accounts, 29 people) | Fire Rescue Service of the Czech Republic (7: Petr Ošlejšek, Daniel Miklós, Zdeněk Borovička, Dušan Uhlík, Pavel Nepovím, Radek Stránský, Ondřej Suchý); Rescue Unit (David Kareš, Jiří Černý); the regional HZS directors of 13 regions and Prague, plus crisis-management heads |
| EMS (13 accounts, 23 people) | Directors of ZZS hl. m. Prahy (Petr Kolouch) and of 11 regional ZZS, plus the heads of crisis readiness of several (Plzeň, Vysočina, Hradec Králové, Karlovy Vary, Prague) |
| Regions (14 accounts, 35 people) | 13 regional governors (hejtman) and the mayor of Prague, plus crisis-management and security-council staff |
| Municipalities (25 accounts, 27 people) | Mayors (primátor) of Brno, Ostrava, Plzeň, Olomouc, Liberec, Ústí nad Labem, Hradec Králové, Pardubice, České Budějovice, Zlín, Jihlava, Karlovy Vary, Kladno and 12 more; Plzeň's crisis-management head |
| Customs, prisons, military police (4 accounts, 17 people) | General Directorate of Customs (8, director general Pavel Kotraba); Prison Service (6, director general Tomáš Hůlka); Military Police (2, chief Jiří Roček); Ministry of Defence (Petr Šnajdárek) |

Other events:

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Zlín Region Fire Rescue Service | Jakub Holomek | kolega a dronař (HZS Zlínského kraje) | Požární ochrana 2026 | speaker, drones in incident command | `1fdc8891` |
| Fire Rescue Service of the Czech Republic | Ondřej Suchý | Ředitel Technického ústavu požární ochrany | Požární ochrana 2025 | organiser (organising committee, section chair) | `703dd6c6`, `10a75994` |
| Fire Rescue Service of the Czech Republic | Jan Karl | MV-GŘ HZS ČR, Technický ústav požární ochrany | Červený kohout 2026; Požární ochrana 2026 | speaker; organiser (section chair) | `31f485e3`, `58ebefb5` |
| Fire Rescue Service of the Czech Republic | Michal Valouch, Jan Štecher | MV-GŘ HZS ČR | Červený kohout 2026 | speaker | `31f485e3` |
| Plzeň Region Fire Rescue Service | Michal Pathy | HZS Plzeňského kraje | Červený kohout 2026 | speaker, smart suits | `31f485e3` |
| South Bohemian Region Fire Rescue Service | (account) | | Červený kohout 2026 | presenter, "využití dronů při zásahu" | `31f485e3` |
| Fire Rescue Service of the Czech Republic | Daniel Miklós, Barbora Šindlerová, Eleonóra Tilcerová | MV-GŘ HZS ČR | Ochrana obyvatelstva 2024 | speaker | `1109f5d2` |
| Moravian-Silesian Region Fire Rescue Service | Marek Gašparín | představitel HZS MSK | Ochrana obyvatelstva 2024 | speaker | `1109f5d2` |
| Moravian-Silesian Region | Jan Krkoška; Josef Bělica | hejtman Moravskoslezského kraje | Ochrana obyvatelstva 2024; 2025 | speaker (welcome) | `1109f5d2`, `edd3cb20` |
| Hradec Králové Region | (account) | | Ochrana obyvatelstva 2025 | delegation (crisis-management staff) | `edd3cb20` |
| Fire Rescue Service of the Czech Republic | (account) | | Dronedge 2025; IDET 2025; Drony ve službách IZS 2025; Security and Defence Day 2026 | presenter; exhibitor | `34d0da76`, `bf6c9c54`, `baa61f8a`, `ffdeaf07` |
| Prague Airport | (account); Martin Kučera | člen představenstva Letiště Praha, zodpovědný za letecký provoz a bezpečnost | Dronedge 2025; DroneCon 2026 | presenter; panellist | `34d0da76`, `201b138d` |
| Ministry of Defence | Petr Šnajdárek | ředitel SKIS MO | DroneCon 2026; Dronedge 2026 | panellist; speaker | `201b138d`, `ebdfac9e` |
| Ministry of Defence | Michal Peterek, Jakub Řehulka; Roman Hyťha | MO ČR; ředitel Sekce zpravodajského zabezpečení Armády ČR | Dronedge 2026 (Peterek also DroneCon 2027, announced); DroneCon 2024 | speaker; panellist | `ebdfac9e`, `e19dc8d2`, `5334d7bb` |
| Plzeň, Ústí nad Labem, Moravské Budějovice | (accounts) | SIT města Plzeň; city drone centre | Dronedge 2026 | presenter | `ebdfac9e` |
| Police of the Czech Republic, Prague Emergency Medical Service, Plzeň (SITMP), Ministry of Defence | (accounts) | Letecká služba PČR; ZZS hl. m. Prahy; 533. prapor bezpilotních systémů | Drony ve službách IZS 2025 | presenter | `baa61f8a` |
| Fire Rescue Service of the Czech Republic | Vladimír Vlček | generální ředitel | Aktuální bezpečnostní hrozby 2026; Vnitřní bezpečnost a odolnost státu 2024 | panellist | `f559db4b`, `acc7993a` |
| Police of the Czech Republic | Tomáš Kubík; Dalimil Sypták; Martin Vondrášek | náměstek policejního prezidenta; ředitel ÚDV SKPV; policejní prezident | Aktuální bezpečnostní hrozby 2026; Vnitřní bezpečnost a odolnost státu 2024 | panellist | `f559db4b`, `acc7993a` |
| Ministry of Defence | Karel Řehka; Jan Jireš; Miroslav Hofírek | náčelník Generálního štábu; vrchní ředitel; ředitel Ředitelství speciálních sil | the same two | panellist | `f559db4b`, `acc7993a` |
| Ministry of the Interior | Radek Kaňa | náměstek ministra vnitra | Vnitřní bezpečnost a odolnost státu 2024 | panellist | `acc7993a` |
| Police, City of Prague (city police), FRS CR, Prague EMS, Prison Service, Customs, Ministry of Defence | (accounts); Tereza Faladová (Ministry of the Interior) | | Security and Defence Day 2026 | presenter; speaker | `ffdeaf07` |
| FRS CR, Police, Customs, Prison Service, Brno (Městská policie Brno), Ministry of Defence | (accounts) | | IDET 2025 (pavilon F) | exhibitor | `bf6c9c54` |
| Police of the Czech Republic | Tomáš Lerch; Martin Vondrášek | první náměstek; policejní prezident | Celostátní konference ředitelů MP 2025; 2026 | speaker | `7eb20bf3`, `a85ffbff` |
| Zlín, Karlovy Vary, Písek | Milan Kladníček; Marcel Vlasák; Martin Macháček | ředitel MP Zlín; velitel MP Karlovy Vary; předseda SOMP ČR a velitel MP Písek | Celostátní konference ředitelů MP 2025, 2026 | speaker | `7eb20bf3`, `a85ffbff` |
| Karlovy Vary Region | Petr Kubis | (spoke as starosta města Sokolov) | Celostátní konference ředitelů MP 2025 | speaker | `7eb20bf3` |
| Fire Rescue Service of the Czech Republic | Martin Legner | ředitel odboru IZS a jednotek PO | Celostátní konference ředitelů MP 2026 | speaker | `a85ffbff` |
| South Moravian Region Regional Police Directorate | Zdeňka Procházková | komisař – metodik | Celostátní konference ředitelů MP 2026 | speaker | `a85ffbff` |
| Ministry of the Interior | Tereza Faladová, Václav Havlíček, Ivo Chauer, Milan Fára | odbor prevence kriminality; odbor bezpečnostní politiky | Celostátní konference ředitelů MP 2025, 2026 | speaker (Faladová also panellist) | `7eb20bf3`, `a85ffbff` |
| Brno | (account) | | Celostátní konference ředitelů MP 2026 | sponsor | `a85ffbff` |
| Český Těšín | (account); Martin Látka; Karel Kula | ředitel MP Český Těšín; starosta města | Mezinárodní konference městských policií 2025 | organiser; organiser; attendee | `bcee3910`, `03c6c1f7` |
| Moravian-Silesian EMS and FRS, Police of the Czech Republic | (accounts) | | Mezinárodní konference městských policií 2025 (public programme) | presenter | `03c6c1f7` |
| Plzeň; Plzeň Region Regional Police Directorate | Roman Zarzycký, Luděk Šantora; Petr Macháček | primátor; ředitel SITMP; krajský policejní ředitel | Inovujeme NEXT LEVEL 2026 | panellist; speaker | `c4d1ab4a` |
| Moravian-Silesian Region; Police; Moravian-Silesian police | Josef Bělica; Martin Vondrášek, Tomáš Kužel; (accounts) | | Dny NATO v Ostravě 2026 | attendee (oath ceremony guests); exhibitor (incl. Letecká služba PČR) | `aefdf3f2` |
| South Moravian Region Emergency Medical Service | Vojtěch Nečas, Roman Dvořák, Lukáš Dvořáček; (account) | programový výbor | kongres krizového řízení 2025, 2026; Brněnské dny urgentní medicíny 2027 | organiser | `4e07b3c7`, `f3388f7b`, `962e7a15` |
| South Bohemian police, South Moravian, Central Bohemian and South Bohemian EMS | Pavel Pour, Marek Matějka, Josef Pícha; Jaroslav Hradečný, Vojtěch Outlý, Rudolf Hudec; Tereza Pevná; Sára Zelinková, David Bláha, Honza Křenek | OOP Strakonice a OOP Vodňany; RZP Mix; RZP Nové Strašecí; Strakonice crew | Rallye Rejvíz 2025 | attendee (winning and placed crews) | `adf46835`, `2e38ab01` |
| Prison Service of the Czech Republic | Tomáš Hůlka, Jaroslav Myšička, Tomáš Kubín, Pavel Holubec; Jiří Princ | GŘ VS ČR | Bezpečné a moderní vězeňství 2026 | speaker; panellist | `5496ffe9` |
| Ústí nad Labem Region Emergency Medical Service | Petr Bureš; (account) | Ředitel ZZS Ústeckého kraje | Konference Emergency 2026 | speaker; presenter | `64dc2bc2` |
| Ústí nad Labem | (account) | Městská policie Ústí nad Labem, Dronové centrum | Fórum pro města 2026 | presenter | `c31a2cc3` |

Top events by our accounts present: Future Forces Forum 2026 (87 accounts), Security and Defence Day 2026 (8), Celostátní konference ředitelů MP 2026 (6), IDET 2025 (6), Celostátní konference ředitelů MP 2025 (5), Drony ve službách IZS 2025 (5).

Drone people worth noting: Jakub Holomek (HZS Zlínského kraje, "dronař", spoke on drones in incident command at Požární ochrana 2026); the police air unit (Letecká služba PČR) presents at drone workshops and Dny NATO; Plzeň's SITMP runs the city drone unit for IZS (140 call-outs in 2025) and presents at Dronedge and the ČVUT workshop; Ústí nad Labem's Dronové centrum works with the city police. For DFR the strongest Czech rooms are Future Forces Forum (every police, fire and EMS leader in one list), Dronedge (October) and the two city police conferences.

## Not found

- **Accounts searched, no event found:** Mountain Rescue Service (Horská služba) and Forests of the Czech Republic (drone news only), the national park administrations and the Nature Conservation Agency, Kladno City Police (drone news only, no conference), Brno, Ostrava and Karlovy Vary airports, 255 municipalities outside the lists above. Tomáš Salov (Bohemian Switzerland National Park, the one roster person): no event appearance found.
- **Events checked with no account of ours named:** see the list under Events.
- **Events abroad:** no Czech person or agency appears in `docs/research/eu/events.md`, `de/events.md` or the other countries' events files; the partner event files have none for Czechia. DRONTEX (Piešťany, Slovakia) and Interschutz 2026 were checked: no Czech agency named on the pages found.

## Competitors exhibiting

- Pramacom presented "Skydio, Parrot a Lockheed Martin drony" at Dronedge 2025 (`34d0da76`). COPTRZ presented at Dronedge 2026 (`ebdfac9e`). Note only.

## Manual sources

Added to `docs/research/cz/manual-sources.md` (events section): the Český Těšín 2025 programme page (timed out), a DroneCon page (timed out), the FT Technologies programme of the Olomouc conference, Facebook posts of HZS ČR, ZÚ HZS ČR, HZS MSK, Celní správa and FFF, the LinkedIn post on the ČVUT drone workshop, the SPBI programme PDFs, the Prague EMS conference, the urgent-medicine programmes and the FFF 2024 and 2025 guest lists.

## Searches run

Firecrawl `web-search.mts`: 41 queries in 5 batches (`cz-search-1..5.txt`), 38 in Czech and 3 in English or mixed; one query hit the per-minute limit (HTTP 429). WebSearch: 6 (5 Czech, 1 English). Pages saved: 69 new, 2 failed (both timeouts).
