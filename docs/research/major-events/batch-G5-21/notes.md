# Major events batch G5-21, 24 Nov 2026

Series (already in the app, list.md group 5b): Odborná konferencia mestských a obecných polícií Slovenskej republiky (SK), POLSECURE (PL), Pelastustoimen ajankohtaispäivät (FI), Rallye Rejvíz (CZ), Razvoj operativnih sposobnosti za velike nesreće i katastrofe (HR), Salon des maires (FR). Method: `G5-BRIEF.md` and `BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept. The matcher ran with `--all` (every account, any tier).

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt` and `app-before-pages.txt`; after: `app-after.txt`.

Search: the self-hosted Firecrawl search and SearXNG returned no results this session (SearXNG: every engine "Suspended: too many requests"), and the Wayback Machine answered "Temporarily Offline". Pages were found with WebSearch, WebFetch and the organisers' own link lists, and saved through `save-web-picks.mts` (local Firecrawl fetch).

## In the app before this batch (read 24 Nov 2026)

- Odborná konferencia mestských a obecných polícií SR (SK, annual) `1213e0eb`: 2025 (2 Oct 2025, Bratislava; organiser presence Bratislava (capital); agenda "not saved"), 2026 (18 to 20 Nov 2026; 7 appearances, 2 drone sessions from the preliminary programme, agenda check).
- POLSECURE (PL, biennial) `cfd6d443`: 2024 (23 to 25 Apr 2024; exhibitors Inn Pro, TPI), 2026 (21 to 23 Apr 2026; 5 presences, 2 appearances; agenda "no programme saved").
- Pelastustoimen ajankohtaispäivät (FI, annual) `00204785`: 2025 (17 to 18 Sep 2025, Mikkeli; website detail is the 2026 page), 2026 (26 to 27 Aug 2026, Pori; organiser, venue, 7 appearances).
- Rallye Rejvíz (CZ, annual) `5291447a`: 2025 only (20 to 25 May 2025; venue, 10 attendee appearances).
- Razvoj operativnih sposobnosti za velike nesreće i katastrofe (HR, one_off) `d8b435e5`: 2026 (21 May 2026, Jastrebarsko; 6 appearances).
- Salon des maires (FR, annual) `8b66b000`: 2024 (no dates; Gendarmerie exhibitor), 2025 (18 to 20 Nov 2025; 4 presences), 2026 (24 to 26 Nov 2026; 4 presences). Separate series in the app: Congrès des maires `1e74958e` (AMF's congress, same dates and venue).

## 1. Odborná konferencia mestských a obecných polícií Slovenskej republiky (Mestská polícia Bratislava), series `1213e0eb` (annual)

The conference of Slovak city and municipal police, run by the Bratislava City Police. The I. edition was 2 Oct 2025 ("1. Odbornú konferenciu", Sereď Online `a3a1f8bb`; ZNOMPS invitation `72777b85`), the II. edition 18 to 20 Nov 2026 (msp.bratislava.sk/konferencia `b6b6e588`: "Podujatie nadväzuje na prvý ročník konferencie, ktorý v roku 2025 ..."). **No 2024 edition** (the series starts in 2025) and **no 2027 edition announced** yet.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2025 (I., in app) | 2 Oct 2025 (in app) | "Zrkadlovej sieni Primaciálneho paláca" (added; organiser Mestská polícia Bratislava added) | ZNOMPS invitation `72777b85`, Sereď Online report `a3a1f8bb` |
| 2026 (II., in app) | 18 to 20 Nov 2026 (in app) | "Primaciálnom paláci v Bratislave" (added; organiser added) | organiser page `b6b6e588`, final programme PDF `fd160fca` (new), preliminary programme PDF `31a5c37b` |

- **For the owner:** the 2025 edition's website detail and its Miroslav Antal appearance cite the **2026** programme PDF (`31a5c37b`); the 2025 programme was never found (the organiser page now shows 2026, the Wayback Machine was offline). Not changed here.
- The final programme (`fd160fca`) differs from the preliminary one already in the app: Miroslav Antal gives the Slovak state-of-play talk and Ivan Ranuša (Trnava) replaced him on the panel; Slavomír Pavelčák (Košice) is no longer on it. His appearance from the preliminary PDF stays; Košice was not loaded as present.

Our accounts (2026, written kept, presenters): Trnava (Ivan Ranuša, "Náčelník mestskej polície Trnava"; new contact), Zlín (CZ) (Milan Kladníček, "Riaditeľ Mestskej polície Zlín"; existing contact), Plzeň (CZ) (Michal Rybáček, Mestská polícia Plzeň; new contact), Liptovský Hrádok (Branislav Tréger, primátor). City police chiefs go on their city account, as in batch G5-20. Bratislava (capital) was already the organiser. 3 appearances.

- Not loaded: Nitra (Marcel Lenčéš, Mestská polícia Nitra: no Nitra account in the app), Ružinov (Martin Chren; no account), Fakultná nemocnica Ostrava (a hospital, not the City of Ostrava), Akadémia Policajného zboru, Národný bezpečnostný úrad, Metropolitný inštitút Bratislavy, PAMOS, IPčko (no accounts). No partner, priority partner or SSP account. Perseus Solutions (drone talk) is not one of ours.

Agenda (2026, kept): the 2 drone sessions were already in the app; added remote_monitoring "Využitie moderných technológií pri dohľade nad verejným poriadkom" (19 Nov 2026, Michal Rybáček, Plzeň city camera system and operations centre). Agenda check re-set from the final programme (published, 2 drone sessions). 2025: programme not found.

Competitors: none named. DJI is named only as the Nitra city police's own DJI Mavic 3T (a user, not a stand).

Loader results: 4 details; 4 presences; 2 new contacts, 3 appearances; 1 session, 1 speaker; 1 agenda check. 0 skips.

## 2. POLSECURE (Międzynarodowe Targi Policji i Bezpieczeństwa Publicznego; Targi Kielce), series `cfd6d443` (biennial)

Targi Kielce's police and public safety fair. "Trzecia edycja" was 2024 ("III Międzynarodowe Targi POLSECURE, 23-25.04.2024", `78fd6b64`) and the IV edition was 21 to 23 Apr 2026 (programme `1ee39192`). Every two years, so **there is no 2025 edition**, and **no 2028 date is on the organiser's site** yet (home page and calendar read 24 Nov 2026).

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2024 (III, in app) | 23 to 25 Apr 2024 (in app) | Kielce | 2024 recap `78fd6b64` (new), programme `612cf54a` (new), exhibitor list `61d06769` (new) |
| 2026 (IV, in app) | 21 to 23 Apr 2026 (in app) | Kielce | programme as page text `1ee39192` (new; the normal save `5fc2198c` kept only one tab), exhibitor list `798d6c1e` (new) |

- **Exhibitor lists:** the organiser's list is a JavaScript table fed from its own search API (`/api/modules/exhibitors-list/search/...`). Both years were read from that feed letter by letter, with the brands each stand represents, and saved as the publisher's own words at the list addresses with `save-pasted.mts` (FEED_TEXT, the landespolizei.li pattern): 2024 141 rows, 2026 230 rows (`feed-polsecure-lists.json`).

Our accounts (written kept, exhibitors from the lists):
- 2024: Police General Headquarters (F-1, F-2, F-6, ZF-11, ZF-16), Border Guard Headquarters (F-41), Military Gendarmerie Headquarters (G-40, ZF-25), State Fire Service Headquarters ("Państwowa Straż Pożarna", G-69).
- 2026: Military Gendarmerie Headquarters (3-A11), State Fire Service Headquarters (5-A08; the delegation row was already there), Polish Medical Air Rescue (LPR) (3Z-02; delegation row already there). Police General Headquarters and Border Guard Headquarters were already exhibitors.

Partners (written kept): Genetec (priority partner) exhibitor both years ("Genetec | Francja | G-59" in 2024, "Genetec | Polska | 5-C08" in 2026); Hexagon 2024 ("HEXAGON", G-28; the stand page gives leica-geosystems.pl, Hexagon's Geosystems division, so it stays on the group account); Navigate 2026 ("NAVIGATE SP. Z O.O.", Kraków, navigate.pl, 5-D04). TPI and Inn Pro (both DJI Enterprise distributors) were already loaded for 2024, TPI also for 2026.

- **Milestone Systems not loaded:** it appears only as a brand "Reprezentowane przez" ELMARK AUTOMATYKA (2024, 2026) and "Uniforce" (2026). A distributor's stand that carries the brand is the distributor's, as with DJI.
- Not loaded: Komenda Główna Straży Ochrony Kolei, Wojska Obrony Terytorialnej, Akademia Pożarnicza, Służba Więzienna (no accounts); City of Gdańsk, Radom and Tarnów hits are company names (SPRINT S.A. O/Gdańsk, Łucznik Radom, ZM Tarnów); "Axis" is a brand on the Uniforce stand. No SSP account on either list.

Agenda (sessions kept; checks set):
- 2024 (published, 1 drone session): drones "System Informacji Przestrzennej Województwa Świętokrzyskiego jako platforma do współpracy, wykorzystanie "małych dronów" w kategorii otwartej w Lasach Państwowych." (24 Apr 2024; Piotr Czarnecki, Urząd Marszałkowski Województwa Świętokrzyskiego; Daniel Sahajdak, RDLP Radom). The CLKP AI and deepfakes conference has no video analytics words; SHIELD4CROWD is crowd management in public spaces.
- 2026 (published, 0 drone sessions): perimeter_critical_infrastructure, PZL Defence panel "Od zagrożenia do bezpieczeństwa: innowacje w zarządzaniu kryzysowym, ochronie ludności i ciągłości działania infrastruktury krytycznej" (22 Apr 2026).

Competitors: 2026 **Skydio** ("Skydio Reprezentowane przez: "Uniforce"", stand 5-B05), with Fotokite, Orqa FPV and Reconeyez on the same Uniforce stand. DJI Enterprise was represented by our partners TPI (G-23) and Inn Pro (F-12) in 2024; no DJI stand in 2026. Chasing underwater drones (Focus Nordic) both years.

Loader results: 7 presences; 4 partner presences; 2 sessions, 2 speakers; 2 agenda checks. 0 skips.

## 3. Pelastustoimen ajankohtaispäivät (sisäministeriö with the host rescue department), series `00204785` (annual, moves city)

The Ministry of the Interior's yearly rescue services days, co-organised with a regional rescue department ("Tilaisuuden järjestävät yhteistyössä sisäministeriö ja Satakunnan pelastuslaitos", 2026 page `23488437`). The Fire Protection Fund's innovation awards are announced there each year, and the ministry's award press releases (valtioneuvosto.fi, saved as Wayback copies because the live site answers 403) give the place: "Palkinnon saajat julkistettiin 27.8.2024 pelastustoimen ajankohtaispäivillä Helsingissä" (`f324c533`) and "Palkinnon saajat julkistettiin 17.9.2025 Pelastustoimen ajankohtaispäivillä Mikkelissä" (`00751ee7`).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | **year only**: the page gives the award day (27 Aug 2024), not the event's dates | Helsinki | ministry press release (Wayback copy) `f324c533` |
| 2025 (in app) | 17 to 18 Sep 2025 (in app) | Mikkeli | ministry press release (Wayback copy) `00751ee7` (new), Mikkeli mayor's speech PDF `e81c7fd1` (new) |
| 2026 (in app) | 26 to 27 Aug 2026 | Pori, Porin Promenadikeskus (in app) | event page `23488437`, programme PDF `1e5b0549` |
| 2027 | not found | | the 2026 programme ends with "Vuoden 2027 ajankohtaispäivien julkistaminen"; no page names the 2027 host yet |

- **For the owner:** the new 2024 edition's label is the page's inflected words ("pelastustoimen ajankohtaispäivillä 2024"), as the loader takes the mention text; and the 2025 edition's website detail is the **2026** Satakunta page. Neither is changed here. No 2024 or 2025 programme was found (the host rescue departments' pages on pelastustoimi.fi answer 403; Wayback offline).

Our accounts (written kept):
- 2025: presenters Ministry of the Interior (FI) ("Palkinnon jakoivat sisäministeriön pelastusylijohtaja Kimmo Kohvakka") and Mikkeli (host city, "Kaupunginjohtajan puhe pelastustoimen ajankohtaispäivillä 17.9.2025").
- 2026: organisers Ministry of the Interior (FI) and Satakunta Rescue Department; presenters North Ostrobothnia Rescue Department (Petteri Jokelainen), South Karelia Rescue Department (Heidi Huuskonen), National Emergency Supply Agency (Jaakko Pekki; new contact), Finnish Defence Forces Logistics Command (Timo Heiskanen), Pori (Lauri Inna, kaupunginjohtaja; new contact). 2 new appearances; the other 7 were in the app.
- Not loaded: "Ostrobothnia Rescue Department" (the word inside "Pohjois-Pohjanmaan pelastuslaitos"), SM and VM staff already on the ministry account or not accounts (VM, LVV PEVA), Capful, Taso Research, SCEEUS, Fortum, UPM, OP, SOK (not accounts we hold). No partner, priority partner or SSP account.

Agenda: 2026 published, 0 sessions on the ten topics ("Digitalisaatio ja tekoäly pelastustoimessa" has no drone or video words). 2024 and 2025: programme not found, no check set.

Competitors: none.

Loader results: 1 new edition (2024, Helsinki); 9 presences; 2 new contacts, 2 appearances; 1 agenda check. 0 skips.

## 4. Rallye Rejvíz (RALLYE REJVÍZ z.s.), series `5291447a` (annual, since 1997)

"Mezinárodní odborné zaměstnání a soutěž pro posádky zdravotnických záchranných služeb", held at Hotel Dlouhé Stráně, Kouty nad Desnou (Loučná nad Desnou) since 2009 (`6b7c715c`). It is a crew competition with a medical students' contest (MUC.RR), a dispatchers' contest (Zlaté sluchátko) and the Czech police first-response patrol contest (SH PČR). **There is no congress or conference programme**: the programme is the competition timetable (`b23f8121`).

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (27th, new) | 22 to 26 May 2024 ("22. - 26. květen 2024") | Hotel Dlouhé Stráně, Kouty nad Desnou | history page `cbaad1c9`, national start lists and results `e4893fb1`, international results `046aaf04`, police contest `510171a8` |
| 2025 (28th, in app) | 20 to 25 May 2025 (in app) | Hotel Dlouhé Stráně (in app) | history page `adf46835`, national `7af26673`, international `75925b1e`, police `36173d67` |
| 2026 (29th, new) | 27 to 31 May 2026 | Hotel Dlouhé Stráně, Kouty nad Desnou | history page `90ea77dd`, national `3b0d39df`, international `0f54358c`, police `52e8f353` |
| 2027 (30th, new) | 26 to 30 May 2027 ("26. 5.–30. 5. 2027") | Hotel Dlouhé Stráně (organiser RALLYE REJVÍZ z.s. added) | home `39cdda1e`, programme as page text `b23f8121` (the normal save `8cde5e09` dropped the organisers block) |

Our accounts (written kept; a crew on the organiser's start list is loaded as a delegation, which is the role the loaders have for an agency that sends its people):
- 2024: Prague Emergency Medical Service, South Bohemian Region EMS (RZP Tábor, Jindřichův Hradec, České Budějovice), Hradec Králové Region EMS, Fire and Rescue Unit of the Capital Bratislava ("Hasičský a záchranný útvar hl. m. SR Bratislavy"), Police of the Czech Republic ("15 prvosledových hlídek policie z České republiky"), National Ambulance Service (HU) ("OMSZ EGER", "OMSZ Fehérvár"), Austrian Red Cross ("Austrian Red Cross Medizinercorps"), Ambulance Amsterdam (2 crews).
- 2025: Prague EMS, South Bohemian Region EMS (OS Strakonice), Hradec Králové Region EMS (2 crews), Fire Rescue Service of the Czech Republic (own crew), Police of the Czech Republic (17 patrols), National Ambulance Service (HU) (OMSZ Eger, Mezőkövesd), Austrian Red Cross, Ambulance Amsterdam.
- 2026: Prague EMS (4 crews), South Bohemian Region EMS, Hradec Králové Region EMS, Pardubice Region EMS (3 crews), Police of the Czech Republic (17 patrols), Police Force (SK) (international police contest winner, "Policajný zbor SR (SK) PMJ Košice"), National Ambulance Service (HU), Ambulance Amsterdam (2 crews).
- 2027 (organisers, "Spolupořadatelé"): Olomouc Region Fire Rescue Service, Olomouc Region Regional Police Directorate ("Policie ČR, KŘP Olomouckého kraje"), South Bohemian Region EMS.
- Not loaded: the regional EMS services of Central Bohemia, South Moravia, Olomouc, Zlín, Moravia-Silesia, Plzeň, Liberec, Vysočina and Karlovy Vary (no accounts in the app); Záchranná služba Košice, ZZS Bratislava, Life Star Emergency, RZP a.s. (Slovak private EMS, no accounts); "Hasiči Bratislava" 2026 (same three firefighters as the 2024 HZÚ crew, but the page does not name the unit); Hungarian Police Győr (no account); "EMS Zurich" (not tied to Zurich Protection & Rescue on the page); town names inside crew and police unit names (Brno, Košice, Trenčín and many more; namesakes). The tradition list on the "O Rallye Rejvíz" page has no year, so it was not used. No partner, priority partner or SSP account; sponsors show as logos only.

Agenda: 2027 programme published with 0 sessions (competition timetable only). 2024 to 2026: no programme pages, only task and result files; no check set.

Competitors: none.

Loader results: 3 new editions (2024, 2026, 2027) with dates; 7 details; 27 presences; 1 agenda check. 0 skips on write (the 2027 website row was moved from the pasted programme to the home page after the dry run).

## 5. Razvoj operativnih sposobnosti za velike nesreće i katastrofe (Ravnateljstvo civilne zaštite), series `d8b435e5` (one_off in the app)

The name is that of an EU-funded project of the Civil Protection Directorate (Programme Konkurentnost i kohezija 2021-2027, €21.2M; equipment, vehicles and boats for the operational forces). The event is "prva konferencija u sklopu projekta", held in Jastrebarsko on 21 May 2026 (`75dcd692`). It is the **first** project conference, so more may follow, but no second conference was found on civilna-zastita.gov.hr or by search (24 Nov 2026). No 2024 or 2025 edition: the project conferences start in 2026. Not renamed: the directorate's page names the event only as the project's conference.

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 21 May 2026 (in app) | Jastrebarsko (no venue on the page) | directorate news `75dcd692` |

Our accounts (written kept, presenters): Civil Protection Directorate (Marijana Klanac, opening; Tomislav Marević, project presentation), Croatian Firefighting Association (Ana Sanković), Croatian Mountain Rescue Service (Yumiko Yasue), Croatian Institute of Emergency Medicine (Ivana Marelja Cindrić), all panellists already in the app as appearances.

- Not loaded: Hrvatski Crveni križ (Silvana Radovanović) and Državna intervencijska postrojba civilne zaštite (Irena Komadina): no accounts. Ministry of the Interior (HR) was matched only on the photo credit "Foto: MUP".
- **For the owner:** the existing Marijana Klanac appearance on this edition cites a different event's page (`0801b587`, the "Vatrodojava i zaštita od požara" conference in Zagreb, 29 Sep 2026). Not changed here.

Agenda: no programme published (check set: not published). The report names the opening, the project presentation and the panel "Inspirativne žene operativnih snaga sustava civilne zaštite"; none on the ten topics.

Competitors: none. No partner or SSP account.

Loader results: 4 presences; 1 agenda check. 0 skips.

## 6. Salon des maires (Salon des Maires et des Collectivités Locales, SMCL; Infopro Digital with the AMF), series `8b66b000` (annual)

"Organisé par Infopro Digital et l'AMF" (`70fdab14`), every November at Paris Expo Porte de Versailles alongside the AMF's Congrès des maires, which is its own series in the app (`1e74958e`, not touched). About 1,400 exhibitors a year.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app, had no dates) | 19 to 21 Nov 2024 ("revient du 19 au 21 novembre 2024"; organiser Infopro Digital added) | (in app: website only) | announcement `70fdab14`, the same as page text `3dc17c3d` (the date is only in the title, which the normal save drops), security sector news `b2a7a958`, 2024 recap `3af23e04` |
| 2025 (in app) | 18 to 20 Nov 2025 (in app) | Parc des expositions de la Porte de Versailles (in app) | 2025 recap `c22502b1` (new) |
| 2026 (in app, runs today) | 24 to 26 Nov 2026 (in app) | Paris Expo Porte de Versailles (in app) | exhibitor list `87a36d27` (new copy; `fbf13d24` in app), conference list `6a11e7d6` |
| 2027 | not announced on salondesmaires.com (read 24 Nov 2026) | | |

- **2025 exhibitor list not proven:** salondesmaires.com/liste-des-exposants-2025/ now redirects (301) to the 2026 list, and the 2025 conference list (/programme-2025/) serves the 2026 one; the Wayback Machine was offline. The 2025 presences already in the app come from the Ministry of the Interior and Gendarmerie pages.

Our accounts (2026, written kept, exhibitors; 1,507 entries on the list): French Biodiversity Agency (OFB), National Forests Office (ONF), Coastal Conservatory ("Conservatoire du littoral"), all on the "Opérateurs de politiques publiques environnementales" stand (7.2 J21). Ministry of the Interior (F29), National Police, National Gendarmerie and DGSCGC were already exhibitors.

- Not loaded: Hikvision (7.2 B33; in the app as a vendor, not a prospect), Garde nationale (A15), Ministère des Armées (F23), Sapeurs-Pompiers de France (F15), La Croix-Rouge française (7.1 B18), DIJOP: no accounts. "Ås Municipality" and "Martin (SK)" were the words "Kommune" and "MARTIN CALAIS" (namesakes).
- No partner, priority partner or SSP account on the list (checked by the matcher and by name: Genetec, Milestone, Groupe Protec, Martin Fablet and the rest; Securitas, Seris, Fiducial, Onet, Samsic and Prosegur are not on it).
- Security and remote-monitoring exhibitors (not ours): IMA Protect and HOMIRIS (télésurveillance), Bolloré Protection, CITEOS, INEO, SPIE CityNetworks, SNEF, Vizzia, Neuronalys, Survision, Macq, Vitronic, Parifex, IDEMIA Road Safety, Deltatech France, Rockatz Defence, Telegrafia, Cordia, Aiphone, AD.EL, Kelio and others in "Technologies avancées de sécurité & Systèmes de supervision".

Agenda (session kept; check set): 2026 conference list published (447 talks), 0 drone sessions; remote_monitoring "Télésurveillance HOMIRIS, protection des habitations et des locaux de votre commune" (HOMIRIS stand, 24 Nov 2026 15:00, repeated 26 Nov 11:00). Crisis, risk and AI talks have no drone or video words. 2024 and 2025: programme not available, no check set.

Competitors: **Axon** exhibitor 2026 ("AXON", 7.2 C24, Sécurité publique & Tranquillité urbaine). Drone firms on the 2026 list: DRONOTEC (7.2 A30, security and supervision) and SKY CONTROL (same stand A30), DROTEK, and drone light shows (Allumée, Drone de Ciel, Sky Confetti by Dronisos). No DJI stand.

Loader results: 1 date fix (2024 dates); 1 detail; 3 presences; 1 session; 1 agenda check. 0 skips on write (the event row was moved to the conference list page, which names "Salon des Maires").

## Priority partners checked by name (all six series)

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: only **Genetec** is present (POLSECURE 2024 and 2026, loaded). Milestone appears only as a brand on distributors' stands at POLSECURE (not loaded).

## Not proven (summary)

- Slovak city police conference: 2025 programme (organiser page now shows 2026; Wayback offline).
- POLSECURE: 2028 dates (not announced).
- Pelastustoimen ajankohtaispäivät: 2024 dates (award day only), 2024 and 2025 programmes, 2027 host and dates.
- Rallye Rejvíz: sponsors (logos only).
- Razvoj operativnih sposobnosti: any further project conference.
- Salon des maires: 2025 exhibitor list and programme (redirected to 2026), 2027 dates.

## Progress log

- Batch started; app state read.
- Slovak city police conference done.
- POLSECURE done.
- Pelastustoimen ajankohtaispäivät done.
- Rallye Rejvíz done.
- Razvoj operativnih sposobnosti done.
- Salon des maires done; app state after the batch in `app-after.txt`; unproven sightings in `docs/research/partners/manual-sources.md` (batch G5-21); QUEUE marked done.
- Read-only helper scripts for this batch: `scripts/research/_tmp_g521_{q,items,series,partner,tm}.mts`.
