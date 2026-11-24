# Major events batch G5-8, 23 Nov 2026

Series (already in the app, list.md group 5a): Celostátní odborná konference ředitelů a zástupců městské a obecní policie, Konferencija o upravljanju rizicima od klizišta u Bosni i Hercegovini, LocalDrone, Counter UAS Homeland Security Europe, Security and Defence Day, UNVEX. Method: `docs/research/major-events/BRIEF.md` and `G5-BRIEF.md` (every one of our accounts present counts, any tier; matcher run with `--all`). Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`, searches in `search-*.txt`. App state before the batch: `app-before.txt` and `app-before-pages.txt`.

## In the app before this batch (read 23 Nov 2026)

- Celostátní odborná konference (CZ, annual) `6fa39a1a`: 2025 (1 to 2 Oct 2025, Černá Hora; 6 speaker appearances, no presences), 2026 (27 to 28 May 2026, Sladovna; Brno sponsor, 9 appearances, agenda check "published, 0 drone"). No 2024 edition.
- Konferencija o upravljanju rizicima od klizišta (BA, annual) `dc195b73`: 2025 only (13 to 14 Oct 2025, Sarajevo; organiser Ministry of Security, 7 presenters, 1 attendee).
- LocalDrone (ES, annual) `27b04e21`: 2026 only (10 Jun 2026, Las Rozas; organiser APTIE, sponsor Wolf Avionic, 14 appearances, 1 drone session).
- Counter UAS Homeland Security Europe (no country, annual) `79aee76f`: 2024 (9 to 10 Sep 2024, London; 4 speakers), 2026 (23 to 24 Sep 2026; 6 speakers; agenda not saved), 2027 (22 to 23 Sep 2027; themes only).
- Security and Defence Day (CZ, annual) `59785a87`: 2026 (24 Oct 2026, PVA EXPO PRAHA; 7 presenters), 2027 (2 to 3 Oct 2027; 2 presenters).
- UNVEX (ES, biennial) `c18ed632`: 2026 only (16 to 17 Sep 2026, San Javier; 6 sponsors, 13 appearances, 7 drone sessions).

## 1. Celostátní odborná konference ředitelů a zástupců městské a obecní policie (Magnus Regio, magnusregio.cz), series `6fa39a1a` (annual)

Magnus Regio's own pages number the editions: "jubilejní 10. ročník" (2024), "11. ročník" (2025), "12. ročník" (2026). The company's conference list says "Každoročně pořádáme největší konferenci v ČR pro MP a OP" (`b2a00006`). magnusregio.cz answers 403 to plain fetches; the 2024 and 2025 pages were saved from Wayback copies through the normal save path. The 2026 report (`reportaz-…-2026/`) could not be saved (403, Firecrawl empty, no Wayback copy); Magnus Regio's own magazine Moravské hospodářství carries the same report (`8c0b3895`, "Akci pořádala společnost Magnus Regio").

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new, 10th) | 2 to 3 Oct 2024 | Hotel Sladovna, Černá Hora (venue and organiser Magnus Regio added) | programme (Wayback) `af2c5e23`, report (Wayback) `a0a25d0a` |
| 2025 (in app, 11th) | 1 to 2 Oct 2025 | Sladovna (venue and organiser added) | programme (Wayback) `0e5b8145`, report (Wayback) `f6c26975`, SMO ČR programme PDF `7eb20bf3` |
| 2026 (in app, 12th) | 27 to 28 May 2026 | Sladovna (organiser added) | programme `a85ffbff`, report in Moravské hospodářství `8c0b3895` |
| next | not announced | | no 2027 page on magnusregio.cz or in searches (`search-cz-2.txt`) |

The 2026 edition moved from October to May; the next one is not announced, so no 2027 edition was added.

Our accounts (written kept):
- 2024: presenters Ministry of the Interior (CZ) (Michal Barbořík, Milena Bačkovská, Milan Fára), Police of the Czech Republic (František Habada, Policejní prezídium), Fire Rescue Service of the Czech Republic (Petr Ošlejšek), Brno (Petr Bořecký, Magistrát města Brna), and the municipal police chiefs of Zlín (Milan Kladníček), Český Těšín (Martin Látka), Třebíč (Lucie Šerková), Týn nad Vltavou (Robin Rangl), Opava (Jiří Klein), Mikulov (Jiří Hamerník), Uničov (Jiří Hübner); sponsors Brno ("za finanční podpory statutárního města Brna") and South Moravian Region (patronage, "hejtmana Jihomoravského kraje"). 13 speaker appearances (9 new contacts).
- 2025: presenters Police of the Czech Republic (Tomáš Lerch), Ministry of the Interior (Václav Havlíček), Ministry of Defence (CZ) (Jana Novotná, Sekce obranné politiky a strategie MO; new contact and appearance), Sokolov (Petr Kubis, starosta), Zlín (Milan Kladníček), Karlovy Vary (Marcel Vlasák, velitel MP); sponsors Brno and South Moravian Region. The other 2025 speakers were already appearances.
- 2026: presenters Fire Rescue Service of the Czech Republic (Martin Legner), Ministry of the Interior (Milan Fára), Police of the Czech Republic (Martin Vondrášek, policejní prezident), South Moravian Region Regional Police Directorate (Zdeňka Procházková, KŘ PČR JMK), Písek (Martin Macháček, velitel MP). Speakers were already appearances; Brno sponsor already there.
- **Priority partners:** Milestone Systems 2024: sponsor ("Hlavním partnerem byla i firma Milestone Systems", `a0a25d0a`) and presenter (Nikola Genchev, Distribution Channel Manager, "Propojené video technologie pro bezpečná města"; new contact and appearance). Genetec 2026: sponsor ("GENETEC, která byla také partnerem setkání", `8c0b3895`) and presenter (David Prachař, two talks; his appearance was already in the app).
- Not loaded: Hikvision (2024 partner): a vendor record in the app, not a DFR, SSP or partner account. Other partners and speakers (Fortinet, CAMEA, KOMCENTRA, DataFriends, BaGo Sport, Česká zbrojovka, GEMOS, Palo Alto Networks, Advantage Consulting, Alfavaria, Bezpečno, Mikov, ASSA ABLOY, Smart Informatics, DNS, Exclusive Networks, Recovera, C&K) are not accounts or partners. NÚKIB (Jakub Veselý) and Postoloprty (Zdeněk Pištora, SMO ČR) have no account. Vladimír Lukášek (ÚSKPV) and Jindřich Bulan (NPC SKPV ČR) are police units, but the page does not name the Police, so no presence. "Zlín Region" (Fára is consultant "pro … Zlínský kraj") and "Martin", "Milan", "Ås Municipality" hits are namesakes.

Agenda (checks set for 2024 and 2025; 2026 check unchanged):
- 2024: published, 0 sessions on the ten topics (Milestone's connected video talk has no AI or analytics words).
- 2025: published, 0.
- 2026: ai_video_analytics "Budoucnost práce se záznamy kamerových systémů" (27 May, David Prachař, GENETEC; session kept). The programme title has no AI word; the organiser's report says "Implementaci umělé inteligence následně umožňuje velmi rychlé a efektivní vyhledávání v hodinách záznamu" (`8c0b3895`). No drone session; the robot dog (Smart Informatics) is not a drone.

Competitors: none (no Skydio, BRINC, Flock Safety, Axon, DJI or drone reseller on any page).

Loader results: 1 new edition (2024) with dates; 5 details; 26 account presences, 4 partner presences; 11 new contacts, 15 appearances; 1 session, 1 speaker; 2 agenda checks. 0 skips (one dates dry run skipped the city "Černá Hora", written "v Černé Hoře" on the page; the edition keeps its city).

## 2. Konferencija o upravljanju rizicima od klizišta u Bosni i Hercegovini (Ministarstvo sigurnosti BiH, Platforma za smanjenje rizika od katastrofa), series `dc195b73`

**What the event is.** The app's series name is the landslide theme of one conference. The Ministry of Security calls the event "Konferencija o smanjenju rizika od katastrofa", held "u okviru rada Platforme za smanjenje rizika od katastrofa u Bosni i Hercegovini" (search-ba-1.txt); the Federal Geology Institute's report is titled "Konferencija Platforme za smanjenje rizika od katastrofa Bosne i Hercegovine" (`f02ec195`). The Platform's own site (platformabh.msb.gov.ba) shows the Platform conferences are not yearly: "Četvrta konferencija Platforme" was "23. novembra 2016" (Platform post dated 2 Sep 2025, read through the site's WordPress feed). **No 2024 edition was found.** **For the owner:** rename the series to "Konferencija Platforme za smanjenje rizika od katastrofa Bosne i Hercegovine" and set the cadence to irregular; not changed here.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (in app) | 13 to 14 Oct 2025 | Sarajevo, Hills (venue and organiser "Ministarstva sigurnosti BiH" added) | Federal Geology Institute report `f02ec195`, Centar municipality news on tvsa.ba `08daa1ca` |

- msb.gov.ba refuses connections from this network (timeout, ECONNREFUSED; no Wayback copy), so the Ministry's own 2025 announcement and report could not be saved. The Platform conference list page (`39496b55`) is empty.
- **2026, not loaded:** the Ministry hosted a conference for the International Day for Disaster Risk Reduction on 13 Oct 2026 in the Parliamentary Assembly ("Uloga obrazovanja u zaštiti i osnaživanju mladih za budućnost bez katastrofa"; and an international conference "Mreža znanja" with CEPS). Only Facebook, X and news sites show it (search-ba-2.txt, search-ba-3.txt); whether it is the same Platform conference is not stated. Flagged in `docs/research/partners/manual-sources.md`.
- The FBiH "Druga konferencija Platforme za smanjenje rizika od katastrofa FBiH" (13 May 2026, Federal Civil Protection Administration) is a different organiser's event, not joined.

Our accounts (written kept): 2025 delegation Municipality of Centar Sarajevo ("Pomoćnik načelnika iz Službe za civilnu zaštitu Općine Centar, Faruk Efendić, prisustvovao je konferenciji", `08daa1ca`). The organiser (Ministry of Security) and 7 presenters were already in the app. The Ministry of Defence BiH, the Parliamentary Assembly, Republički zavod za geološka istraživanja and the universities are not accounts. No partner, priority partner or SSP account; no exhibitors or sponsors besides the UN and the Swiss government ("pod pokroviteljstvom Ujedinjenih nacija u BiH i Vlade Švicarske"), which are not accounts.

Agenda (check set for 2025): published, 0 sessions on the ten topics (DRR strategy and funding, landslide and debris-flow risk, local communities, institutions, academia; read from the report, no programme page).

Competitors: none.

Loader results: 2 details; 1 presence; 1 agenda check. 0 skips on write (a venue value "hotel Hills" was refused in the dry run because the page writes "u hotelu Hills"; stored as "Hills").

## 3. LocalDrone (APTIE, DRONExpo and Las Rozas Innova), series `27b04e21`

"APTIE y DRONExpo, en colaboración con Las Rozas Innova, organizan esta jornada tecnológica" (`dc837e8a`). The APTIE pages, the DRONExpo report (`9ecbf89e`) and searches in Spanish (`search-es-1.txt`) show only the 10 Jun 2026 day in Las Rozas; no earlier edition and no next edition is announced. **One edition so far; no editions invented.** The series cadence "annual" in the app is not stated by the organiser.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 10 Jun 2026 | Las Rozas, Hub 232 (venue added) | APTIE agenda `8224ff61`, agenda PDF `08c1df14` (new), APTIE page `dc837e8a`, DRONExpo report `9ecbf89e`, Las Rozas press release PDF `81cdd152` |

Our accounts (written kept, 2026): presenters Las Rozas de Madrid City Council (Manuel López, Jefe Policía Local), Benalmádena City Council (José Martín Zaragoza, drone unit), Fire Service of the Community of Madrid (Jaime Gaiteiro Antón), Valencia Provincial Fire Consortium (Daniel Samper Sánchez, Jefe operaciones Aéreas DANA), Madrid City Council (Antonio Díaz, Policía Municipal de Madrid Sección de Apoyo Aéreo; Eduardo Torres Pinilla moderated), Alcobendas City Council (Fernando Martín San Martín), Madrid 112 Security and Emergencies Agency (ASEM) (Pedro Antonio Ruiz, closing), Community of Madrid (director general de Seguridad, closing). All 14 speakers were already appearances.
- Not loaded: "DJI Enterprise – MCR" (Iván Álvarez, Eduardo Vales): MCR is the distributor's stand carrying the DJI brand, not DJI (brief rule). Aeromedia (sponsor), Murzilli Consulting, System Drone España, Dronics Technology, Vig-Sec Drone, WASD Training and AEPORSE are not accounts or partners. No SSP account or priority partner.
- **For the owner:** the existing sponsor row is on an account named "Wolf Avoinic (ES)" (the page writes "Wolf Avionic", a drone company); the account name looks misspelt and it is a vendor, not an agency. Not changed.

Agenda (check set: published, 4 drone sessions; sessions kept):
- drones, public_safety_drones: "Implantación de un servicio municipal de drones: dificultades y evolución." (Juan José Sola, Murzilli Consulting); "El uso de drones en Seguridad: retos y servicios." (moderator Juan Antonio Villares, System Drone España; Manuel López, Las Rozas; José Martín Zaragoza, Benalmádena; Iván Álvarez, DJI Enterprise – MCR; José Martínez, Dronics Technology).
- drones: "Otros servicios EASA y No EASA para municipios: U-Space, logística, el dron como servicio, urbanismo, turismo ..." (moderator Eduardo Torres Pinilla, Madrid; Fernando Martín San Martín, Alcobendas; Antonio Díaz, Policía Municipal de Madrid; Héctor de Tomas, WASD Training; César Ortega, Aeromedia).
- Already in the app: the emergencies round table (drones, public_safety_drones).

Competitors: DJI reseller MCR ("DJI Enterprise – MCR") on the security panel. Drone service firms: Dronics Technology, Vig-Sec Drone, Wolf Avionic, Aeromedia, System Drone España.

Loader results: 1 detail; 8 presences; 3 sessions, 11 speakers (5 linked to our accounts and contacts); 1 agenda check. 0 skips on write (the first dry run skipped the event because "localDrone" is only in the APTIE page title; the DRONExpo report was used).

## 4. Counter UAS Homeland Security Europe (SAE Media Group, formerly SMi; smgconferences.com), series `79aee76f` (annual, London)

"SAE Media Group is proud to present the second annual Counter UAS Homeland Security Europe conference, taking place in London on 9 and 10 September 2024" and "the third annual …, taking place in London on 29 and 30 September 2025". The organiser keeps one address for the show; the 2024, 2025 and 2026 versions were saved from Wayback copies (7 Aug 2024, 2 Sep 2025, 6 Sep 2026), each twice: the normal save (agenda only: `d9c995ff`, `f59f80cf`, `d8d67c89`) and the full page text with `save-pasted.mts` (dates, speakers, sponsors and exhibitors: `2002a88f`, `b2ac4faf`, `4a392edd`). The venue is "disclosed after registration" every year.

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2024 (in app, 2nd) | 9 to 10 Sep 2024 | London (organiser SAE Media Group added) | `2002a88f`, `d9c995ff`, ASDNews release `12f6bc5f` |
| 2025 (new, 3rd) | 29 to 30 Sep 2025 | London (organiser added) | `b2ac4faf`, `f59f80cf` |
| 2026 (in app) | 23 to 24 Sep 2026 | London | `4a392edd`, `d8d67c89` |
| 2027 (in app) | 22 to 23 Sep 2027 | London | live page `ed83fca4` (themes only) |

**For the owner:** the series has no usual country; the show is in London every year (GB). Not changed (no loader sets it).

Our accounts (written kept; presenter unless noted):
- 2024: Ministry of Defence (GB) (Gary Darby, UK Joint C-UAS Office), Home Office (GB) (Shaun Hipgrave), National Police Chiefs' Council (GB) (Andy Harding; Simon Bachelor, panel) and NPCC **exhibitor** ("The National Police Chiefs Council (NPCC) Counter Drone Unit …"), Civil Nuclear Constabulary (GB) (Chief Constable Simon Chesterman), London Gatwick (GB) (Aaron Bassett), Air Transport Gendarmerie (FR) (Major Arnaud Gerard), National Police (ES) (Ángel Manuel Siles García), Ministry of the Interior (ES) (José Antonio Cebrián de Barrio, SIRDEE), German Federal Police (DE) (Dirk-Heinrich Bothe) and Helsinki Police Department (FI) (Daniel Breucha, CUAS Coordinator), the last two from the ASDNews release of the organiser's speaker list.
- 2025: Home Office (Tom Rutherford, Head of Borders and Aviation Security Unit), National Police Chiefs' Council (Andy Harding), London Gatwick (Aaron Bassett), German Federal Police (Bothe), Air Transport Gendarmerie (Gerard), National Gendarmerie (FR) (Major Benjamin Giordani, Paris air support unit), Norwegian Police Service (NO) (Jan Otto Johansen, Head of CUAS, "Norwegian National Police/EOD"), Ministry of the Interior (ES) (Cebrián), Estonian Academy of Security Sciences (EE) (Andrus Padar).
- 2026: National Police Chiefs' Council (Andy Harding; Martin McVeigh), HM Prison and Probation Service (GB) (Simon Thomson, Counter-Drones Taskforce), London Gatwick (Bassett), Ministry of the Interior of Estonia (Henry Timberg), Estonian Academy of Security Sciences (Padar).
- People: 7 new contacts (Chesterman, Gerard, Rutherford, Bothe, Giordani, Breucha; Bachelor and Johansen got a job added), 14 new appearances. Siles García and Cebrián are in the app as "Ángel Manuel Siles" and "José Cebrián" (UNVEX); the page writes longer names, so no appearance was added for them (it would have made a second person).
- NPCC is a live customer through its DFR trial forces (memory note); the NPCC rows are event presences only.
- Not loaded: the UK Joint C-UAS Office in 2025 and 2026 (the page does not name the MoD those years), Yorkshire and Humber ROCU, NLR, EUROCAE, DFS, INTERPOL, NATO, the European Commission and Parliament, US agencies, Transport Canada, Dubai CAA, FIFA, UEFA, CAF, ECB, Armed Forces of Ukraine, National Armed Forces of Latvia, German Federal Ministry of Defense, MIW (NL), ZITiS, Royal Military Academy of Belgium: no account with that name. SSP hits ("Corps", "CIS", "The Belgian", "Signal Security", "High Security") are words in bios, namesakes. No partner or priority partner.

Agenda (checks set: published; sessions kept, topic counter_drone, plus perimeter_critical_infrastructure where the title names infrastructure, airports or seaports; sponsor slots, breaks and chair's remarks left out):
- 2024: 22 sessions (4 also critical infrastructure), for example the UK Joint C-UAS Office, Home Office and NPCC keynotes, Gatwick, the French Gendarmerie's Paris 2024 airport C-UAS strategy, the Spanish Ministry of Interior's SIGLO-CD.
- 2025: 19 sessions (7 also critical infrastructure), including German Federal Police, Norwegian Police, Estonian Academy and the airports panel.
- 2026: 21 sessions (3 also critical infrastructure), including the UK C-UAS keynote panel (HMPPS, ROCU, NPCC), stadium security, NATO and the airports panel.
- 2027: themes only (check already in the app).

Competitors: none of Skydio, BRINC, Flock Safety, Axon or DJI. The sponsors and exhibitors are counter-drone vendors (2024: Aaronia, Advanced Protection Systems, Argus Interception, Echodyne, D-Fend, R2 Wireless, Robin Radar, CPM Elettronica, OSL, Silvus, CTPN; 2025: Echodyne, Robin Radar, Aaronia, D-Fend, Sentrycs, Elbit Systems UK, MyDefence; 2026: lead sponsor Sentrycs, Echodyne, Robin Radar, Aaronia, D-Fend, Netline, OSL, Skylock, ABBS, Arbe, DRS RADA, Insignito, KnitMesh, MyDefence).

Loader results: 1 new edition (2025) with dates; 2 details; 25 presences; 7 new contacts, 2 jobs added, 14 appearances; 62 sessions, 85 speakers (24 linked to our accounts); 3 agenda checks. 0 skips.

## 5. Security and Defence Day / Den bezpečnosti a obrany (Future Advanced Technologies Institute, future-forces-forum.org), series `59785a87`

The public day that follows the Future Forces Exhibition & Forum at PVA EXPO PRAHA Letňany. The organiser's event list (future-forces-forum.org/events) holds three pages for it: 2026 (`193`), 2027 (`212`) and 2028 (`215`, "Sat 21 and Sun 22 October 2028"). There is no Security and Defence Day in the organiser's 2024 or 2025 lists, so **2026 is the first edition; no 2024 or 2025 edition exists.** The 2028 edition was not added (the next edition, 2027, is already in the app); **for the owner:** add it when wanted.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 24 Oct 2026 | PVA EXPO PRAHA | `ffdeaf07` |
| 2027 (in app) | 2 to 3 Oct 2027 | PVA EXPO PRAHA (venue, organiser and website added) | `9aff1ae5` |

Our accounts (written kept):
- 2026: added presenter Ministry of the Interior (CZ) (Tereza Faladová's lecture on cyber-grooming and AI). The other 7 presenters were already in the app.
- 2027 ("key partner organizations"): added presenters City of Prague (capital and region) ("Prague Municipal Police"), Prague Emergency Medical Service, Ministry of Defence (CZ) ("Army of the Czech Republic"), Prison Service of the Czech Republic, General Directorate of Customs ("Customs Administration of the Czech Republic"). Fire Rescue Service and Police were already there.
- Not loaded: Czech Red Cross, VR Rescue, Czech Cyber Centre, Prague Labour Office, war veterans: not accounts. The "Event Partners" blocks are logos only (no names in the text): **sponsors not proven.** No partner, priority partner or SSP account.

Agenda: unchanged (2026 published with 0 drone items; 2027 main topics only). No session on the ten topics (cyber, prevention, dog and rescue demonstrations).

Competitors: none.

Loader results: 6 presences, 3 details. 0 skips.

## 6. UNVEX (Infodefensa / Grupo Metalia, unvex.es), series `c18ed632` (biennial)

The 2026 site says "La décima edición de UNVEX se celebró los días 16 y 17 de septiembre de 2026" (`5c47667e`), "organizado por Infodefensa" (`f5b02ed0`); the 2024 edition was the ninth, in Barcelona, announced on the organiser's own news site Infodefensa ("se llevará a cabo los días 4 y 5 de junio en el Hall 1 del Recinto de Montjuic de la Fira de Barcelona", `a2f2de60`). Earlier editions in the archive: 2021 and Sevilla 2022 (before scope). **No 2025 edition** (2024, then 2026) and **no next edition announced** on unvex.es (searched `search-unvex-1.txt`). The 2024 pages were saved from Wayback copies of unvex.es with `save-pasted.mts`.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new, 9th) | 4 to 5 Jun 2024 | Barcelona, Fira Montjuic (venue added) | Infodefensa notice `a2f2de60`, home (Wayback 26 May 2024) `b6323c0a`, conference programme (Wayback 1 Jun 2024, "Updated as of May 31 2024") `54ddd29c` |
| 2026 (in app, 10th) | 16 to 17 Sep 2026 | San Javier, antiguo Aeropuerto civil de San Javier (venue and organiser Infodefensa added) | home `5c47667e`, exhibitors `e68f9f96`, speakers `ece1cbdd` |

**For the owner:** the series' usual city is San Javier; the 2024 edition took Barcelona from the organiser's words. The demonstrations ran on 5 and 6 June 2024 ("will take place on June 5th", "June 6th", `b6323c0a`), so the show may have run to 6 June; the dates stored are the two conference days the organiser announced.

Our accounts (written kept):
- 2024 (presenters, from the programme): Ministry of Defence (ES) (María Amparo Valcarce, Secretary of State for Defence, opening), Government of Catalonia (Joan Ignasi Elena García, Conseller for Internal Affairs; ACCIÓ's Jennifer Ruiz in session 2.4), Mossos d'Esquadra (Pere Ferrer i Sastre, Director; Juan Pero Xiberta Pagès, Aveli García, Tomás Copete), Civil Guard (José Manuel Real Toboso, Andrés Benito Polo, Andrea Alba Ramajo, PEGASO), National Police (ES) (Ángel Manuel Siles García), Customs Surveillance Service (Javier Moreno García), Military Emergencies Unit (Joaquín Núñez Regodón, Pedro Vicente Gregori Such), Salvamento Marítimo (Néstor Perales, SASEMAR), Benidorm City Council (Juan Francisco Albero, Benidorm Local Police), Barcelona City Council (F. Xavier García Lora, Barcelona Local Police), Aena (César Nava Gaxiola), Madrid SUMMA 112 Emergency Medical Service.
- 2026 (exhibitors, from "Expositores 2026"): Civil Guard (Stand 33), National Police (Stand 29), Ministry of Defence (ES) ("EJÉRCITO DEL AIRE Y DEL ESPACIO", Stand Insignia F). Their sponsor rows were already in the app.
- No new contacts: the 2024 people are stored as session speakers (17 linked to our accounts), not as appearances.
- Not loaded: Spanish Army and Navy General Staff speakers (the page does not name the Ministry of Defence for them; the Ministry already presents), General Directorate for Local Police Coordination, Parets del Vallès, "Firefighters Ltc.", Xarxa Rescat, AESA, Spanish Civil Aviation Authority, EASA, EDA, OCCAR, European Commission: no account with that name or not clear which account. "Armada" (2026 exhibitor) and "CAETRA – ESA BIC Region of Murcia" are not the region's government. No partner, priority partner or SSP account.

Agenda (2024 check set: published, 10 sessions stored; sessions kept; 2026 unchanged with 7 sessions):
- public_safety_drones (with drones): "SESSION 2.3 – SECURITY. Police Forces", "SESSION 2.4 – SECURITY. Regional Police Forces and other Safety Agencies", "SESSION 2.5 – SECURITY. Local Police Forces", "SESSION 3.5 – Support to Emergencies", "SESSION 3.3 – Health and Medical Transport", "SESSION 4.3 – Emergencies", "SESSION 2.9 – SECURITY. Unmanned Systems in Civil Protection and Emergencies".
- counter_drone, security_drones: "SESSION 4.2 – Security – C-UAS", "SESSION 2.6 – SECURITY. Counter UAS".
- security_drones: "SESSION 4.9 – Security".
- The other sessions (mobility, defence, infrastructure inspection, HAPS, agriculture, fishing, training, start-ups) are drone sessions too but were not stored.

Competitors: DJI reseller "DJI Enterprise Heliboss Group" (Anibal Mendoza, speaker in the 2024 C-UAS session); "DJI ARS MADRID" on the undated "previous exhibitors" list (not proven for 2024). No Skydio, BRINC, Flock Safety or Axon.

Loader results: 1 new edition (2024) with dates and city; 3 details; 15 presences; 10 sessions, 40 speakers; 1 agenda check. 0 skips on write (dry runs: a website detail on a pasted-text address was dropped; the 2024 dates first quoted the article title, which is not in the saved text, then the body sentence).

## Priority partners checked by name (all six series)

Milestone Systems (Celostátní 2024, sponsor and speaker) and Genetec (Celostátní 2026, partner and speaker) were found and loaded. None of Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems or Fusion Integrated Solutions is on any saved page of this batch (matcher with `--all` on every page, plus grep).

## Not proven (summary)

- Celostátní: 2026 report on magnusregio.cz (blocked; the magazine copy was used); next edition not announced.
- Konferencija (BiH): 2024 edition (none found; Platform conferences are irregular); 2026 DRR Day conference (Facebook and news only; organiser site unreachable).
- LocalDrone: any edition besides 2026.
- Counter UAS: venue (disclosed only after registration).
- Security and Defence Day: sponsors (logos only).
- UNVEX: 2024 exhibitor and sponsor lists (archived lists are undated or from 2021); next edition.

## Progress log

- Batch started; app state read.
- Celostátní odborná konference done.
- Konferencija o upravljanju rizicima od klizišta done.
- LocalDrone done.
- Counter UAS Homeland Security Europe done.
- Security and Defence Day done.
- UNVEX done; batch complete, QUEUE marked done.
