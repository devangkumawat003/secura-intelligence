# Major events batch G5-3, 23 Nov 2026

Series (already in the app, list.md group 5a): Civilna zaštita i sigurnost gradova, Kongres Bezpieczeństwo Polski, Congresul Primarilor și Administrației Locale din România, SeguCITY, Palopäällystöpäivät, Räddningstjänst Södertälje. Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt` (editions, details, presences, appearances, sessions, agenda checks) and `app-before-pages.txt` (the pages behind them).

## In the app before this batch (read 23 Nov 2026)

- Civilna zaštita i sigurnost gradova (HR, annual) `975c9065`: 2025 (3 to 4 Apr 2025, Osijek, Hotel Osijek; organiser časopis Zaštita; Ministry of the Interior sponsor, Civil Protection Directorate delegation, 2 speakers), 2026 (19 to 20 Mar 2026, Split, Le Méridien Lav; 3 sponsors, 25 appearances; agenda "not checked"), 2027 (18 to 19 Mar 2027, Vodice, hotel Olympia Sky; agenda "not published"). No 2024 edition, no sessions.
- Kongres Bezpieczeństwo Polski (PL, annual) `1078ec14`: 2025 (11 Jun 2025, Rzeszów-Jasionka; 5 appearances), 2026 (25 to 26 May 2026; 17 appearances, 4 drone sessions, agenda check), 2027 (17 to 18 May 2027; agenda "not published"). No 2024 edition, no presences.
- Congresul Primarilor și Administrației Locale din România (RO, annual) `ce7001df`: 2025 (10 Apr 2025, București; 6 appearances), 2026 (3 Mar 2026; 11 appearances), 2027 (23 Mar 2027; agenda "themes only", 0 drone). No presences, no sessions.
- SeguCITY (ES, annual) `0941a018`: 2025 only (4 to 6 Jun 2025, Valladolid; 19 appearances). No details, no presences, no sessions, no agenda check.
- Palopäällystöpäivät (FI, annual) `f62ea87f`: 2026 (14 to 16 Apr 2026, Tampere-talo; 16 appearances incl. "Uudet teknologiat kentällä: Drone-in-a-Box (DIB)"; no sessions, no agenda check), 2027 (13 to 15 Apr 2027; agenda "not published").
- Räddningstjänst Södertälje (SE, annual) `5dd94dce`: 2026 (22 to 23 Apr 2026, Södertälje; organiser Föreningen Sveriges Räddningstjänster; 20 appearances, 1 drone session, agenda check), 2027 (27 to 28 Apr 2027, Södertälje; agenda "not published").

## 1. Civilna zaštita i sigurnost gradova (SIGG; časopis Zaštita, zastita.info), series `975c9065` (annual, moves city)

The organiser's conference pages are per year (`sigg-<year>/o-konferenciji/`, `/program/`). zastita.info did not answer plain fetches from this network; the 2024 and 2025 pages were saved from Wayback copies through the normal save path. "Već 18. godinu zaredom" (2026) and "19. godinu zaredom" (2027) give a yearly run; the 2023 pages exist on the Wayback index but are before scope.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 21 to 22 Mar 2024 | Lovran, Hotel Excelsior (venue and organiser "časopisa Zaštita" added) | about (Wayback, 13 Apr 2024) `5eb1c1d7`; programme (Wayback, 26 May 2024) `e6a41fe4` |
| 2025 (in app) | 3 to 4 Apr 2025 | Osijek, Hotel Osijek | about `13d447c8`; preliminary programme (Wayback, 31 Mar 2025, new) `509f4150` |
| 2026 (in app) | 19 to 20 Mar 2026 | Split, Le Méridien Lav | about `49d62e8b`, programme `662e52c0` |
| 2027 (in app) | 18 to 19 Mar 2027 | Vodice, hotel Olympia Sky | about `c40f0ab4` (no programme yet) |

- The 2024 website detail was not loaded: the only copy is the Wayback address (`other_site`).
- No exhibitor or sponsor list is published on the saved pages ("obilazak štandova" only). Patrons ("pod pokroviteljstvom") were already in the app for 2025 and 2026.

Our accounts (written kept):
- 2024: presenters Civil Protection Directorate (Damir Trut, "Postignuća i smjernice civilne zaštite RH"), Croatian Mountain Rescue Service ("Marko Rakovac, HGSS"), City of Zagreb (Kristina Martinović, Zagreb earthquake risk project). Speaker appearances: Damir Trut and Kristina Martinović (new contacts, no title on the page), Marko Rakovac (existing contact).
- 2025: presenters Civil Protection Directorate (Dražen Štajduhar, new critical infrastructure law; delegation row already there), Croatian Mountain Rescue Service (Marko Rakovac; Josip Tomašić, Donja Jablanica search), City of Zagreb (Ivana Krišto, urban security strategy). Appearances: Marko Rakovac, Josip Tomašić and Ivana Krišto (new contacts).
- 2026: presenters Civil Protection Directorate, Croatian Firefighting Association (Slavko Tucaković / Siniša Petkoviček), Croatian Mountain Rescue Service, City of Zagreb (Hrvoje Lovrić; Josip Bacan), Dubrovnik-Neretva County (Mato Tomljanović, panel). The 2026 speakers were already in the app as appearances.
- Not loaded: "Neven Pijanović, Securitas Hrvatska" (2024 speaker): a Croatian company we do not hold; the Securitas AB group account is not used for a named country company (as in batch 14). Primorsko-goranska županija, Općina Lovran, PU Osječko-baranjska, JVP Grada Rijeke, Vukovar-Srijem and Varaždin counties: not Tier 1-2 accounts (the matcher did not list them).
- No partner, priority partner or SSP account on any SIGG page. Security vendors speaking: Axis Communications (2026), Dahua Technology (2024, 2025, 2026), Motorola Solutions (2026), KING ICT, Radio-Moto, Pro alarm, GDi, Girtab, Sokol Security, Lynx Security; none is our partner.

Agenda (sessions kept; checks set for 2024, 2025, 2026):
- 2024 (0 drone): perimeter_critical_infrastructure "Monitoring površinskih i podzemnih voda i kritične infrastrukture" (21 Mar, Kristijan Špehar, Markoja).
- 2025 (0 drone): perimeter_critical_infrastructure "Prijedlog novog Zakona o kritičnoj infrastrukturi" (3 Apr, Dražen Štajduhar, Ravnateljstvo CZ; linked to our account and contact).
- 2026 (1 drone): drones "Doktrinarni razlozi uvodena besposadnih sustava u sigurnost i obranu u RH" (20 Mar, Zvonko Orehovec, Sveučilište obrane i sigurnosti / DOK-ING; uncrewed systems, the page does not say aerial); perimeter_critical_infrastructure: Axis Communications "Inteligentni sustavi za urbanu sigurnost i kritičnu infrastrukturu" (Ivan Malović), Radio-Moto DAS fibre perimeter (Tomislav Majcen), Pro alarm "Tehnička zaštita kritične infrastrukture" (Robert Pažitka).
- Not loaded as ai_video_analytics: "Našice SmartEye - pametni videonadzor Grada" (2026) and Dahua "DSS Pro v.8.6 za sigurniji grad" (2025): smart video surveillance, but no AI or analytics words in the titles. Motorola Solutions' AI talk (2026) has no video words.
- 2027: programme not published (check already in the app).

Competitors: none (no Skydio, BRINC, Flock Safety, Axon or DJI reseller).

Loader results: 1 new edition (2024) with dates; 2 details; 11 presences; 4 new contacts, 6 appearances; 6 sessions, 6 speakers; 3 agenda checks. 0 skips on write (one sessions write was retried after a network error at sign-in; nothing had been written).

## 2. Kongres Bezpieczeństwo Polski (KBP Rzeszów; MMC Polska, bezpieczenstwopolskie.pl), series `1078ec14` (annual, spring)

**Two shows on one site.** The organiser numbers all its congresses together: "Agenda 1 edycji" is 21 to 22 Oct 2024 (`442d456a`; the October 2024 home page, Wayback, is titled "KONGRES BEZPIECZEŃSTWO POLSKI - TOTAL SECURITY"), the II edition is Rzeszów-Jasionka 11 to 12 Jun 2025 (`09ac466e`), and "IV Kongres Bezpieczeństwo Polski" is Rzeszów-Jasionka 25 to 26 May 2026 (`67b2448b`; "Po sukcesie wiosennej edycji w 2025 roku"). The site's menu says "Sprawdź jesienną edycję" (the autumn edition), which is the Warsaw "Total Security" congress, already its own series in the app ("Total Security" `4f00a66a`, 2026 only). So the October 2024 edition belongs to the autumn show, not to this Rzeszów series, and **no 2024 edition was added here. For the owner:** decide whether the autumn "Kongres Bezpieczeństwo Polski – Total Security" (2024, 2025, 2026) should be filled in the Total Security series; it was not researched in this batch.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (II) | 11 to 12 Jun 2025 (end date added; was 11 Jun only) | Rzeszów-Jasionka, ZEN.COM EXPO (venue added) | "Wstępna agenda" `09ac466e` (new), agenda with speakers `ae057f9f` (day 1 only; the page folds the rest), speakers `e157fdc0` (new) |
| 2026 (IV) | 25 to 26 May 2026 (in app) | Rzeszów-Jasionka, ZEN.COM Expo (venue and organiser "MMC Polska" added) | announcement `67b2448b`, Agenda 2026 `6ec4018d` (same text as `f4ebe5e2` in the app), speakers `b0c228ef`, partners (Wayback, 17 Jun 2026, "PARTNERZY POPRZEDNIEJ EDYCJI") `8bbf5ecb` |
| 2027 | 17 to 18 May 2027 (in app) | | programme not published |

- The live partners page `feedf2ef` has the same text as the 17 Jun 2026 Wayback copy; that copy was taken three weeks after the 2026 congress, so "previous edition" there is 2026. The 25 Jun 2025 copy `043b57ec` holds only the section headings (logos as images): the 2025 partner list is not proven.

Our accounts (written kept):
- 2025: presenter State Fire Service Headquarters (Mariusz Lenartowicz, "Dyrektor Biura Ochrony Ludności, Komenda Główna Państwowej Straży Pożarnej", panellist in the local government resilience debate; new contact).
- 2026: presenters State Fire Service Headquarters (Rafał Szczypta, "Bezpieczeństwo cywilne" panel), Bieszczady Border Guard Division (Tomasz Zybiński, border technology panel), Rzeszów Regional State Fire Service HQ (Grzegorz Oleniacz, "Zastępca Podkarpackiego Komendanta PSP"); sponsors (Patronat Honorowy) Rzeszów Regional State Fire Service HQ and City of Gdańsk ("Patronat Honorowy Miast … Prezydent Miasta Gdańsk"). The 2026 speakers were already appearances.
- Not loaded: Rzeszów Regional Police HQ (Andrzej Patrzałek 2026, Małgorzata Fąfara 2025) and City of Rzeszów (co-host city): accounts, but not Tier 1-2. Border Guard HQ ("KG Straż Graniczna", Mariusz Kijowski): no account. "Police General Headquarters" hit was the word "Policja" after the Rzeszów regional police (namesake). Impel (2026 critical infrastructure panel): not an SSP account we hold.
- No partner, priority partner or SSP account on the 2026 partner list or either programme.

Agenda (sessions kept; checks set for 2025 and 2026):
- 2025 (1): drones, perimeter_critical_infrastructure "INFRASTRUKTURA KRYTYCZNA JAKO IMPERATYW BEZPIECZEŃSTWA NARODOWEGO" (12 Jun, BLOK: USŁUGI KLUCZOWE – INFRASTRUKTURA KRYTYCZNA; "Inwestycje w systemy bezzałogowe jako innowacyjny system wspierający bezpieczeństwo"); no speakers on the saved page (the speaker agenda folds day 2).
- 2026: 4 drone sessions already in the app; added perimeter_critical_infrastructure "Bezpieczeństwo infrastruktury krytycznej" (26 May, 8 panellists and moderator Sławomir Golonka, Krajowa Izba Gospodarcza) and "Współczesne podejście do monitorowania infrastruktury krytycznej przy wykorzystaniu techniki światłowodowej" (26 May, Rafał Sieńko, Politechnika Krakowska).
- 2027: not published (check already in the app).

Competitors: none named (no Skydio, BRINC, Flock Safety, Axon or DJI reseller). Drone firms on the 2026 programme: VIA Drone Swarm / AIROTEC, Polish Drone Alliance (patron), Bezzałogowe Systemy Lotnicze, Advanced Protection Systems (counter-drone).

Loader results: 0 new editions; 1 date fix (2025 end); 3 details; 6 presences; 1 new contact, 1 appearance; 3 sessions, 10 speakers; 2 agenda checks. 0 skips.

## 3. Congresul Primarilor și Administrației Locale din România (Asociația Română pentru Smart City, ARSC), series `ce7001df` (annual)

The home page says "Ediția a III-a · 23 Martie 2027" (`427e38b9`) and the 2026 page "Ediția a II-a · 3 Martie 2026" (`e7a58828`), so 2025 was the first edition: **no 2024 edition exists.** Both past editions ran inside the Green Energy Expo / Romenvirotec fair at ROMEXPO.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2025 (I) | 10 Apr 2025 (in app) | ROMEXPO, București (venue added) | Ediția 2025 `7c98f95f` |
| 2026 (II) | 3 Mar 2026 (in app) | ROMEXPO - Pavilion B2 (venue and organiser ARSC added) | Ediția 2026 `e7a58828` |
| 2027 (III) | 23 Mar 2027 (in app) | ROMEXPO Pavilion B2 (venue added) | home `427e38b9`, `e7a58828` |

Our accounts and partners: none to load. The matcher's only hits were the word "poliție" (read as Netherlands Police); the two "Chestor de poliție" speakers are MAI directorates (population records, IT and communications), not an account we hold at Tier 1-2. Mayors and county councils on the programmes are already appearances in the app; none of their municipalities is a Tier 1-2 account. The partners page (`c5f1c4d0`, "Partenerii edițiilor trecute") shows logos only, no names in the text: **sponsors and exhibitors not proven.** Agenda and speakers pages (`a265d893`, `28043fc4`) are for 2027 (themes only, already checked).

Agenda (checks set for 2025 and 2026, both published with 0 sessions on the ten topics): green transition, energy, water and waste, EU digital session (European AI Office), funding, and "Inteligența Artificială - între hype și realitate" (2026; Dahua's Cristian Cojocaru on the panel, but no video or security words). The KING ICT case study (2026, "Integrated Security and Smart Systems Division") is about solutions for local government, no topic words.

Competitors: none.

Loader results: 4 details, 2 agenda checks. 0 skips.

## 4. SeguCITY (Encuentro Nacional de la Seguridad Local; Unijepol), series `0941a018` (now biennial)

SeguCITY is Unijepol's national meeting of local police chiefs ("Desde el año 2012"). The VII edition was 23 to 24 Mar 2023 in Albacete (search-02.txt; before scope, not loaded) and the VIII is Valladolid 2025. The organiser's own news after the 2025 edition: "que ahora se celebra cada dos años" and "volveremos dentro de dos años" (`84bba38b`). **So there is no 2024 or 2026 edition, and the 2027 edition has no date or city on any page yet** (searches for 2027 found nothing). Series cadence set to biennial from those words (was annual).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (VIII) | 4 to 6 Jun 2025 (in app) | Valladolid, Museo de la Ciencia (venue, organiser Unijepol and website added) | programme PDF `3171774b` (first 15 of 20 pages), organiser news `84bba38b` (new), FEMP listing `2584e5d1` (new), registration news `dc5cd0cb` |

- **Co-located show already in the app:** the "1º Congreso Nacional sobre Aeronáutica Policial y Gestión del Espacio Aéreo" ran "en un programa paralelo, conjuntamente con el VIII Encuentro Nacional de la Seguridad Local" (programme PDF). It is its own series `3f730cdd` (queued as batch G5-6) and already holds the 5 drone sessions, 10 appearances and the Gijón City Council delegation. Not merged here; **for G5-6:** its 2025 edition is the SeguCITY programme, so do not load those sessions again.

Our accounts (written kept): 2025 presenter Regional Government of Castile and León (Juan Carlos Suárez-Quiñones Fernández, "consejero de Medio Ambiente, Vivienda y Ordenación del Territorio de la Junta de Castilla y León", opening). Civil Guard and Mossos d'Esquadra speak only in the aeronautics congress panels (that series). Community of Madrid was "Unijepol Comunidad de Madrid" (the union's regional branch, a namesake). No partner, priority partner or SSP account.

- Exhibitors: the organiser says a commercial exhibition "ayudó a patrocinar el evento" but names no company; the programme PDF shows only police force logos. **Not proven.**

Agenda (check set for 2025: published, 0 sessions on SeguCITY itself; note points to the aeronautics congress series for the drone sessions). Road safety convention, the national awards, local police coordination and public-social cooperation; no session on the other topics.

Competitors: none named.

Loader results: 1 presence, 3 details, 1 cadence, 1 agenda check. 0 skips.

## 5. Palopäällystöpäivät (Suomen Palopäällystöliitto, SPPL), series `f62ea87f` (annual, moves city)

SPPL's page: "pelastusalan suurin ja tärkein vuosittainen tapahtuma"; the first Palopäällystöpäivät were at Levi in 2009 (`fecbc583`). The programme brochures are PDFs in SPPL's media library (found through the site's WordPress media list); the Wayback Machine was offline during this batch.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 9 to 11 Apr 2024 ("ohjelma 9.4.–11.4. 2024") | **city not on the organiser's pages** (organiser SPPL added) | programme brochure PDF `9ff3f692` |
| 2025 (new) | 8 to 10 Apr 2025 | Tampere, Tampere-talo (venue and website added) | sppl.fi/ppp `fecbc583` ("Tapahtuma pidettiin 8.–10.4.2025 Tampere-talolla"), programme brochure PDF `f3518f7f` |
| 2026 (in app) | 14 to 16 Apr 2026 | Tampere, Tampere-talo | brochure `088ae4b2`, speakers PDF `a01a2d16` |
| 2027 (in app) | 13 to 15 Apr 2027 | Tampere-talo | `fecbc583` |

- **For the owner:** the new 2024 edition took the series' city (Tampere). The 2024 brochure names no city; other sites (sply.fi recap, Millog's own news, Elektro-Arola) say Jyväskylä, Paviljonki. The loaders only set a city from the organiser's words, so it could not be corrected; please set Jyväskylä by hand if an SPPL page is found.
- Exhibitors: the brochures mention "tapahtumakumppanit" and a "tuote-esittelyalue" but list no companies. Millog and Senop announced their 2024 stand on their own site (search-03.txt); neither is an account or partner. **Exhibitor lists not proven.**

Our accounts (written kept; speaker words from the brochures and the 2026 speakers PDF):
- 2024: presenters Ministry of the Interior (FI) (Pauliina Eskola, kansainvälisten asioiden johtaja) and National Emergency Supply Agency (Tapio Tourula, varautumispäällikkö, Huoltovarmuuskeskus).
- 2025: presenters Ministry of the Interior (FI) (Kimmo Kohvakka, pelastusylijohtaja) and South Savo Rescue Department (Seppo Lokka, pelastusjohtaja).
- 2026: presenters Ministry of the Interior (FI), South Karelia Rescue Department (Heidi Huuskonen), Police University College (Timo Petman, UAS coordinator), Pirkanmaa Rescue Department (Samuli Ketola), Southwest Finland Rescue Department (Eemu Hyvönen), Helsinki City Rescue Department (Anne-Mari Nyman), Uppsala brandförsvar (SE; Johan Szymanski, brandchef och förvaltningsdirektör, speaker appearance added to the existing contact). The other 2026 appearances were already in the app.
- Not loaded: names whose organisation sits in the other column of the two-column PDF text (2024 Helsinki "pelastuskomentaja Jani Pitkänen", 2025 Pirkanmaa and Southwest Finland speakers), because the page words do not join name and organisation; Lapin pelastuslaitos and Pirkanmaan hyvinvointialue (not the Tier 1-2 rescue department account); "Dutch Ministry of Defense" in a bio (matched to Belgian Defence, a namesake).
- No partner, priority partner or SSP account on any page.

Agenda (sessions kept; checks set for 2024, 2025, 2026):
- 2024: 0 sessions on the ten topics.
- 2025: 0 (the command simulation exercises are recorded "tekoälyllä analysoitavaksi": AI review of exercises, not video analytics).
- 2026: drones, docked_drones, public_safety_drones "Uudet teknologiat kentällä: Drone-in-a-Box (DIB)" (15 Apr 2026, 16.35; Timo Petman, vanhempi konstaapeli, valtakunnallinen UAS-koordinaattori, Poliisiammattikorkeakoulu; linked to our account and contact). "Pelastustoimen digitalisaatio ja robotiikan hyödyt" and the AI sessions have no drone or video words.

Competitors: none named. Teknosafe Oy (fire equipment family company) is on the procurement panel, not the drone session.

Loader results: 2 new editions (2024, 2025) with dates; 3 details; 11 presences; 1 appearance; 1 session, 1 speaker; 3 agenda checks. 0 skips on write (one details dry run skipped a 2024 start date the date checker could not read; dates were set with set-edition-dates instead).

## 6. Räddningstjänst Södertälje (really "Räddningstjänst <year>"; Föreningen Sveriges Räddningstjänster, FSR), series `5dd94dce` (annual, moves city)

**Is this an event series or a fire service?** It is a real event series, but misnamed. The event is FSR's yearly conference "Räddningstjänst 2025", "Räddningstjänst 2026", "Räddningstjänst 2027" (one site per year, raddningstjanst<year>.se): "en konferens och mötesplats för räddningschefer, förbundsdirektörer, politiker och beslutsfattare inom räddningstjänsten i Sverige", "arrangeras av Föreningen Sveriges Räddningstjänster i samarbete med MSB [from 2027: Myndigheten för civilt försvar] och Föreningen Sveriges Brandbefäl". The series name joins the conference title with the 2026 and 2027 host city. No fire service is called "Räddningstjänst Södertälje" (Södertälje is served by Södertörns brandförsvarsförbund, an account we hold). **For the owner:** rename the series to "Räddningstjänst" (the conference title without the year); not renamed here. The first edition was 2025 ("FSR är en nystartad förening"; "föreningens första årsmöte"), so **there is no 2024 edition.**

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (new) | 14 to 15 May 2025 | Helsingborg, Sundspärlan (venue and organiser FSR added) | home (Wayback, 10 Nov 2025) `4b5d8330`, fakta (Wayback) `63e56fb0`, speakers (Wayback) `db360ab4`, speaker news (Wayback) `1eebba98`, exhibitors as page text (Wayback, 16 Jun 2025) `a01282c3` |
| 2026 (in app) | 22 to 23 Apr 2026 | Södertälje, Södertälje Stadsscen (venue added) | programme (Wayback) `198831cb`, home `9ddd0ea1`, exhibitors as page text (Wayback, 14 Mar 2026) `bb0fdf31`, fakta `9600db12`, speakers `1e47ef84` |
| 2027 (in app) | 27 to 28 Apr 2027 | Södertälje Stadsscen (venue added) | home `fa06c4cf`, programme `4228ee70` (and `966a3113`, the old 2026 address now serving the 2027 page), exhibition `df2b2814` |

- The exhibitor pages hold the company names only in headings, which the normal save dropped (`f15aa2f7`, `822f9d16` are descriptions without names); both Wayback copies were saved again as the organiser's page text with `save-pasted.mts`. The live exhibitor page (`73d9780a`, now titled 2027) still carries the April 2025 list, so it was not used for 2027.

**Loader mistake, fixed:** the people loader matched "Räddningstjänst 2025" and "Räddningstjänst 2026" to the other series "AI i räddningstjänsten" `733b7c35` by name, added a 2025 edition to it and put this batch's 2026 presences on its 12 Jan 2026 edition. `scripts/research/_tmp_g53_move.mts` (same pattern as `fix-loader-series.mts`) moved exactly this batch's 18 rows (2 mentions, 5 appearances, 11 presences, all created today from this batch's pages) onto the Räddningstjänst editions (`load/rtj-move-*.txt`). **For the owner:** the empty edition "AI i räddningstjänsten 2025" (`6c3d4f01`, Helsingborg) is left in place; nothing was deleted.

Our accounts (written kept):
- 2025: presenters Sörmland Coast Rescue Service (Sofia Martinsson, räddningschef; new contact), Skåne Nordväst Rescue Service (Jakob Jansson, säkerhetschef, "Vad kommunerna behöver göra för att utveckla beredskapen …"; new contact; Emma Nordwall, existing), Södertörns brandförsvarsförbund (Cecilia Uneram, programme group), Storstockholms brandförsvar (Peter Arnevall, förbundsdirektör samt räddningschef; job added to the existing contact). 5 speaker appearances. **SSP:** Securitas AB exhibitor ("Securitas Som en helhetsleverantör inom brand och räddning …").
- 2026: presenters Skåne Nordväst Rescue Service (Jonas Nylén), Södertörns brandförsvarsförbund (Cecilia Uneram), Storgöteborg Rescue Service (Robert Karlsson), Jämtland Rescue Service (Mats Sundbom), Södertälje Municipality (Emir Gazibegovic). **SSP:** Securitas AB exhibitor ("Securitas Tillsammans med omkring 100 000 kunder …"). The 2026 speakers were already appearances.
- Securitas is named only as "Securitas" on a Swedish site, so it stays on the group account Securitas AB (the brief's group-name rule); the page does not name Securitas Sverige AB.
- Not loaded: MSB / Myndigheten för civilt försvar (exhibitor both years, many speakers), Nerikes Brandkår, Räddningstjänsten Norrtälje, Skaraborg, Gotland, Mälardalen, Uppsala kommun: not Tier 1-2 accounts. Other 2026 exhibitors (Svenska Brandslangsfabriken, AddSecure, Modul-System, Northcom Solutions, Alecom, Learnifier, Skyskol, MAUS, European Fire Technology, Linder Aluminiumbåtar, T-kartor, SSR) and 2025 exhibitors (MSB, Werma, T-kartor, SSR) are not accounts or partners. No partner or priority partner.

Agenda (checks set): 2025 not published (no programme page archived; speaker topics read, none on the ten topics); 2026 unchanged (1 drone session already in the app: "Framtidens räddningstjänst – utmaningar och möjligheter", whose text names "AI, drönare och nya verksamhetssystem"); 2027 published with 0 (titles only; "AI i verklighet …" and "Teknikutveckling inom Myndigheten för civilt försvar" have no drone or video words).

Competitors: none.

Loader results: 1 new edition (2025) with dates and city; 4 details; 12 presences (2 SSP); 2 new contacts, 1 job added, 5 appearances; 2 agenda checks. 0 skips; 18 rows moved after the series mix-up.

## Priority partners checked by name (all six series)

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none on any saved page of this batch (the matcher checks every partner, priority first, and 3-letter names such as DJI and ADT; grep for Skydio, BRINC, Flock, Axon, DJI, Autel, Parrot found nothing).

## Not proven (summary)

- SIGG: no exhibitor or sponsor list published; 2024 website detail (Wayback address only).
- KBP: 2025 partner list (logos only in the June 2025 copy); 2025 day 2 speakers (the speaker agenda folds them).
- Congresul Primarilor: partners and sponsors (logos only).
- SeguCITY: exhibitors (not named); 2027 date and city (not announced).
- Palopäällystöpäivät: exhibitor lists; 2024 city (Jyväskylä on non-organiser pages only).
- Räddningstjänst: 2025 programme (not archived).

## Progress log

- Batch started; app state read.
- Civilna zaštita i sigurnost gradova done.
- Kongres Bezpieczeństwo Polski done.
- Congresul Primarilor done.
- SeguCITY done.
- Palopäällystöpäivät done.
- Räddningstjänst done; batch complete, QUEUE marked done.
