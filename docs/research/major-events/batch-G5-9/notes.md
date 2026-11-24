# Major events batch G5-9, 23 Nov 2026

Series (already in the app, list.md group 5a): jesenski stručni skup Hrvatske vatrogasne zajednice, Azyl EXPO, EENA Conference & Exhibition, EMS Europe Congress, Löggæsla og samfélagið, Mission Critical Communications Expo. Method: `docs/research/major-events/BRIEF.md` and `G5-BRIEF.md` (every account of ours present counts, any tier; matcher run with `--all`). Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`, searches in `search-*.txt`. App state before the batch: `app-before.txt` and `app-before-pages.txt` (the pages behind each edition's rows).

## In the app before this batch (read 23 Nov 2026)

- jesenski stručni skup HVZ (HR, annual) `7ed953c9`: 2025 (16 to 18 Oct 2025, Vučevica; organiser HVZ; 2 appearances; no sessions, no agenda check), 2026 (22 to 24 Oct 2026; 4 presences, 7 appearances, 3 drone sessions, agenda check). No 2024 edition.
- Azyl EXPO (PL, one_off) `67d3b8b2`: 2026 only (19 to 20 Oct 2026, Hala Expo Łódź; 1 exhibitor presence, 16 appearances, 1 drone session; agenda "programme not saved").
- EENA Conference & Exhibition (FI, annual) `51c47944`: 2025 Helsinki (2 presences, 3 appearances), 2026 Riga (7 appearances), 2027 Malmö (call for presentations; agenda "not published"). No 2024 edition, no sessions, no exhibitor or sponsor rows.
- EMS Europe Congress (IE, biennial) `b2d24d94`: 2025 Stockholm (organiser Region Stockholm; 10 faculty appearances; agenda published, 0 drone), 2027 Killarney (details; 1 appearance; agenda published, 0 drone).
- Löggæsla og samfélagið (IS, annual) `08ea3173`: 2024, 2025, 2026 Akureyri (many appearances; 2026 agenda published, 0 drone). No presences, no sessions, no agenda check for 2024 and 2025.
- Mission Critical Communications Expo (SE, annual) `a1e7cfe3`: 2026 only (17 Nov 2026; 4 presences, 14 appearances, 2 drone sessions, agenda check).

## 1. jesenski stručni skup Hrvatske vatrogasne zajednice (Croatian Firefighting Association, HVZ), series `7ed953c9` (annual, Vučevica)

HVZ's own news pages give each edition: the 14th (25 to 27 Oct 2024), the 15th (16 to 18 Oct 2025) and the "16. međunarodni" (22 to 24 Oct 2026), all at the fire training centre in Vučevica near Split. The 2026 closing news says "Vidimo se na 17. međunarodnom jesenskom stručnom skupu u listopadu 2027." The programmes are HVZ's own files: the activity schedules (xlsx, 2024 and 2025), the 2024 workshop sheets (docx) and the 2026 programme booklet (PDF). The 2024 "Program 14. JSS.pdf" is an image-only file and the 2026 "Detalji o temama i predavačima" PDF has no text layer; neither was used.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (14th, new) | 25 to 27 Oct 2024 | Vučevica, Vatrogasni centar za edukaciju i tehnološki razvoj Split-Vučevica (venue and organiser HVZ added) | news `31937de8`, call PDF `c07a0de6`, schedule xlsx `0f574df4`, workshop sheets `b339d20d` (drones), `7749f0d1` (video monitoring), State Fire School recap `a352dcfb` |
| 2025 (15th, in app) | 16 to 18 Oct 2025 | Vučevica (venue added) | news `70f3b23f`, schedule xlsx `5de670f2` (new), day 3 news `3683d769` |
| 2026 (16th, in app) | 22 to 24 Oct 2026 | Vučevica, VACETRAS (venue added) | news `cf350e1a`, programme booklet `c48cec2a` (new), closing news `f4efdd84` (new) |
| 2027 (17th, new) | month only: "u listopadu 2027" (no day, so no date set) | **took the series' city Vučevica; the page names no city** | closing news `f4efdd84` |

Our accounts (written kept):
- 2024: organiser Croatian Firefighting Association; organiser Firefighting Association of Slovenia ("u partnerstvu s Vatrogasnom zajednicom Slovenije"); presenters Firefighting Association of Slovenia and Administration for Civil Protection and Disaster Relief (SI) (chainsaw demonstration, "Gasilska zveza Slovenije (GZS) i Uprava Republike Slovenije za zaščito in reševanje (URSZR)"), Croatian Firefighting Association (Siniša Petkoviček), Zagreb Public Fire Brigade (Petar Kecman, "državni koordinator UAS"), Split Public Fire Brigade (Zoran Radunić, "regionalni i županijski koordinator UAS"), Croatian Forests (Jasna Molc, video monitoring workshop); delegation Split-Dalmatia County (župan Blaženko Boban at the opening). Appearances: Petkoviček, Kecman (existing contacts), Radunić and Molc (new contacts).
- 2025: presenters Split Public Fire Brigade ("HVZ, JVP Split", forest fire demonstration with aerial forces) and Karlovac Public Fire Brigade ("Mateo Tropp- JVP Karlovac", CTIF rescue committee; new contact, no title on the page). The organiser row was already there.
- 2026: organisers Split-Dalmatia County ("Skup je održan u organizaciji Hrvatske vatrogasne zajednice, Splitsko-dalmatinske županije") and Austrian Fire Brigades Association (the year's partner, "Österreichischer Bundesfeuerwehrverband (ÖBFV)"); presenters Croatian Mountain Rescue Service ("Organizacija potrage za nestalim osobama u HGSS-u") and Trogir Public Fire Brigade ("suradnje JVP Trogir i Muzeja grada Trogira").
- Not loaded: Croatian Armed Forces (aircraft in the demonstrations, officers in the 2024 opening and a 2026 lecture): the pages name the armed forces, not the Ministry of Defence account. Maja Grba Bujević (2026 lecture): no organisation on the booklet. DVD Hvar (a volunteer fire society, not the City of Hvar), Intervencijska vatrogasna postrojba Split (a state unit, not Split Public Fire Brigade), the Baden-Württemberg fire association (2025 partner) and the Valabre fire school: no account. Matcher hits "Martin", "Milan" and "Radom" were first names and a word, namesakes.
- No partner, priority partner or SSP account. Exhibitors are invited ("dobavljači i proizvođači vatrogasne opreme i tehnike") but no list is published.

Agenda (sessions kept; checks set for 2024, 2025, 2027):
- 2024 (1 drone): drones, public_safety_drones "Dronovi u vatrogastvu" (26 Oct 2024; Siniša Petkoviček HVZ, Petar Kecman JVP Grada Zagreba, Zoran Radunić JVP Grada Split, Cvjetko Mazalin DVD Hvar, Bruno Kekez BSKS; three linked to our accounts); remote_monitoring "Razvoj sustava video nadzora: FIRESTOP, videonadzor i rano otkrivanje šumskih požara" (26 Oct 2024; Jasna Molc, Hrvatske šume; Ljiljana Šerić, FESB; Stipe Pletikosić, Odašiljači i veze).
- 2025 (1 drone): drones, public_safety_drones "Primjena dronova u vatrogastvu" (18 Oct 2025, HVZ programme sector; no speaker named).
- 2026: 3 drone sessions already in the app, check unchanged.
- 2027: not published.

Competitors: none (no Skydio, BRINC, Flock Safety, Axon or DJI reseller on any page).

Loader results: 2 new editions (2024, 2027), 1 date set (2024); 4 details; 15 presences; 3 new contacts, 5 appearances; 3 sessions, 8 speakers; 3 agenda checks. 0 skips on write (one sessions dry run skipped a track name not on the drone sheet; the track was removed).

## 2. Azyl EXPO (Targi i Kongres Ochrony Ludności, Obrony Cywilnej, Bezpieczeństwa i Ratownictwa Medycznego; Expo Łódź), series `67d3b8b2` (one-off so far)

**One edition only.** 2026 is the first Azyl EXPO; the organiser says it "kontynuuje w nowym formacie tradycję" of its Targi Logistyki Służb Mundurowych, a different show whose last editions were years before 2024 (search-02.txt), so no earlier edition was joined. No 2027 edition is announced on the organiser's pages or in search. Cadence left as one_off.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 19 to 20 Oct 2026 | Łódź, Hala Expo Łódź | home `71b32b6e`, exhibitors `c6c96539` (new), forum programme `a465d782`, speakers `e3c88814`, recap `5f5997ca` (new, "ponad 70 wystawców"), news `8341e71c` (new), local government panel `a4dc0521` (new) |

Our accounts (written kept, all 2026):
- Organiser: City of Łódź ("WSPÓŁORGANIZATORZY EXPO Łódź Miasto Łódź").
- Exhibitors: City of Łódź, Komenda Miejska Państwowej Straży Pożarnej w Łodzi, Łódź Voivodeship Office ("Łódzki Urząd Wojewódzki w Łodzi"), Łódź Voivodeship ("WOJEWÓDZTWO ŁÓDZKIE"). The Łódź Regional State Fire Service HQ exhibitor row was already there.
- Presenters (forum panels): Łódź Voivodeship Office (Błażej Krawczyk), Łódź Voivodeship (Piotr Wojtysiak), Łódzki wschodni County (Mateusz Karwowski), Łódź Regional Police HQ (Mariusz Siejka; new contact and appearance), Łódź Regional State Fire Service HQ (Mariusz Wojcieszko), and on the drone panel Poznań Regional State Fire Service HQ (Piotr Gładysz, "koordynator Komendy Wojewódzkiej PSP w Poznaniu ds. dronów") and Police General Headquarters (Adrian Słowikowski).
- Sponsors (honorary patrons and content partners): Łódź Voivodeship Office ("Wojewoda Łódzki Dorota Ryl"), Ministry of the Interior and Administration ("MSWiA"), Government Centre for Security ("RCB", partner merytoryczny).
- Not loaded: KOMENDA MIEJSKA POLICJI W ŁODZI, Straż Miejska w Łodzi, Wojewódzka Stacja Ratownictwa Medycznego w Łodzi, 9 Łódzka Brygada Obrony Terytorialnej, Wojskowa Akademia Techniczna: no account we hold. "Policja" and "Powiatowa Straż Pożarna" in the patron list: too general to tie to one account. The matcher's City of Kraków and City of Radom hits were company names (CHEMOBUDOWA – KRAKÓW, Fabryka Broni ŁUCZNIK – Radom).
- No partner, priority partner or SSP account. Atos Ochrona (strategic partner) is a Polish security company we do not hold.

Agenda (check set): 2026 published, read: 1 drone session already in the app ("Drony jako element podwyższenia bezpieczeństwa i ochrony", with counter-drone). The local government, culture and expert-meeting programmes have no session on the ten topics. The expert-meeting page saved as a stub (`48f13571`) and was not used.

Competitors: none of Skydio, BRINC, Flock Safety, Axon or a DJI reseller. Counter-drone exhibitors: MAD COMPANY ("systemy antydronowe") and NAVITEC SERVICES (SkySentry C-UAS platform), not our partners.

Loader results: 15 presences; 1 new contact, 1 appearance; 1 agenda check. 0 skips.

## 3. EENA Conference & Exhibition (European Emergency Number Association, Brussels), series `51c47944` (annual, moves city)

EENA's own "past conferences" pages and programme PDFs give each edition. The sponsor and floor-plan pages list the exhibitors; the 2024 floor plan and the 2025 sponsor page were saved from Wayback copies (6 Aug 2024 and 17 Feb 2025, the latest readable copies; the 2025 copy is from before the show). On the 2025 and 2026 sponsor pages the company names sit in headings the save dropped; only the description text names them.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 24 to 26 Apr 2024 | Valencia, Palacio de Congresos (website, venue, organiser EENA added) | EENA 2024 page `334eab28`, programme `a0c325f4`, floor plan (Wayback) `9504cdb2` |
| 2025 (in app) | 9 to 11 Apr 2025 | Helsinki (organiser added) | EENA 2025 page `b0bdac04`, programme `210919ad`, sponsors (Wayback) `f629ae6c` |
| 2026 (in app) | 15 to 17 Apr 2026 | Riga, Radisson Blu Latvija Conference & Spa Hotel (venue added) | EENA 2026 page `e5e44f62`, programme `f9949d8c`, sponsors `15675aff` |
| 2027 (in app) | 7 to 9 Apr 2027 | Malmö, Slagthuset (venue added) | venue page `dbfa0976`, programme page `26241356` ("first draft ... January 2027") |

Our accounts (written kept; the programme PDFs run in columns, so the words are the short pieces that stay together):
- 2024: presenters Brussels Fire Brigade ("Brussels Fire and Rescue"), Netherlands Police (Erica in’t Veld, 112 Advisor; new contact), Valencian Regional Government, SOS Alarm (Björn Skoglund), Madrid 112 Security and Emergencies Agency (ASEM) ("Security and Emergency Agency, Madrid"), Catalonia Directorate-General for Civil Protection, Galician Emergency Agency (AXEGA), Military Emergencies Unit (Amador Alcalde Vaquero, Commander; new contact), Piedmont Region ("Saluzzo, Piedmont Region, Italy"), Ministry of the Interior (ES), London Ambulance Service NHS Trust ("EOC Newham - London Ambulance Service").
- 2025: presenters Emergency Response Centre Agency (FI) (Taito Vainio), Ministry of the Interior (FI) (Kimmo Kohvakka), SOS Alarm (Björn Skoglund), Valais Cantonal Police ("Police Cantonale Valaisanne"), Austrian Red Cross ("Regional Branch Upper Austria"), Greater Copenhagen Fire Department, Emergency Line (112 Iceland) ("Neyðarlínan ohf - 112"), Ministry of the Interior of Estonia, London Ambulance Service NHS Trust. The ERC Agency exhibitor row (hosting partner, stand 28) was already there.
- 2026: presenters Ministry of the Interior of Latvia (Dimitrijs Trofimovs), State Fire and Rescue Service (LV), SOS Alarm, Netherlands Police, Norwegian Directorate for Civil Protection (DSB) (Trond Helland, Kristine Utheim; new contacts), Ministry of the Interior of Estonia (Katerina Mudarissova). **SSP:** Verisure Group Topholding AB, presenter ("Cooperation between PSAPs and Third-Party Services / Organised with Verisure", pre-conference workshop 14 Apr 2026; the page says only "Verisure", so it stays on the group account).
- Partners (written kept): **Hexagon** exhibitor 2024 (stand 30) and 2025 (stand 5), presenter 2025 (Martin Holleufer-Sorensen, Consultant; new contact); **EMY** exhibitor 2026 (Emy Solutions, stand 16); **ASTRID** presenter 2026 ("ASTRID, Belgium").
- Not loaded: 2026 "Octave (formerly Hexagon’s Safety, Infrastructure & Geospatial division)" stand 6: a new company name, not proven to be the Hexagon partner account. **For the owner:** decide whether Octave is the same partner. "112 Valencia" (2024 stand 7): the page does not say which body runs it. "Verisure Romania" (2025 speaker): a country company we do not hold. Integrierte Leitstelle Mannheim, Notruf Niederösterreich, ComReg, Magen David Adom, New Zealand Police, Dubai Police, Lithuania's Emergency Response Centre, the Czech fire service and Marche's health agency: no account, or the words do not name the account. Matcher hits High Security, Signal Security, "Most", "Axis" (Z-axis), "Milan", "Martin", Trento and the generic "Civil Protection" and "Ministry of the Interior" rows: namesakes or wrong country.
- **For the owner:** the existing 2025 appearance of Kimmo Kohvakka has the Palopäällystöpäivät 2026 brochure (`088ae4b2`) behind it, another event. Left as is; the 2025 presence above uses the EENA programme.

Agenda (sessions kept; checks set for 2024, 2025, 2026):
- 2024 (1): drones, public_safety_drones "Use of drones by emergency services" (25 Apr 2024; AXEGA drone unit and the UME; speaker Amador Alcalde Vaquero linked to our account and contact; Marcos Araújo of AXEGA is named only across two columns, not loaded as a speaker).
- 2025 (1): drones, public_safety_drones "Airborne Rescue" (10 Apr 2025; includes "Drones in Emergency Services", Chris Carnahan, South Metro Fire Rescue, Colorado).
- 2026 (0): 112, NG112, public warning and AI in PSAPs; no session on the ten topics.
- 2027: programme not published (check already in the app).

Competitors: none of Skydio, BRINC, Flock Safety, Axon or a DJI reseller. Everdrone AB (Swedish drone company) was in the 2024 start-up corner.

Loader results: 1 new edition (2024) with dates; 6 details; 27 account presences (1 SSP), 4 partner presences; 6 new contacts, 8 appearances; 2 sessions, 2 speakers; 3 agenda checks. 0 skips on write (dry runs skipped words with hyphenated line breaks and one partner page without the event name; both fixed).

## 4. EMS Europe Congress (European EMS Congress; EMS Europe), series `b2d24d94` (biennial)

**No 2024 or 2026 edition.** EMS Europe's own report on the 2025 congress says "Last held in 2022, the 2025 event was a collaboration between EMS Europe and Region Stockholm" (`6cb81ad4`), and the next congress is 13 to 15 Apr 2027 at the Gleneagle Arena, Killarney (moved from an earlier date, `f6653961`). Both editions and their details were already in the app; cadence stays biennial. The organiser also announces a separate "European EMS Leadership Forum" (a different event, not researched here).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (in app) | 2 to 4 Jun 2025 | Stockholm | report `6cb81ad4`, exhibitors (Wayback, 25 May 2025, saved as the page's text) `956ead53` (new), sponsors `a5f725d6` (new), championship `5d8d69cf` (new), faculty `92229109`, `af7d6706` |
| 2027 (in app) | 13 to 15 Apr 2027 | Killarney, Gleneagle Arena | 2027 site `d69e475c`, change of date `f6653961` |

- The live 2025 exhibitor list now returns a hosting block page; the Wayback copy's table was dropped by the normal save, so it was saved again as the page's visible text (`save-pasted.mts`). The normal save `2ea9524b` holds no names and was not used.
- **For the owner:** the 2025 edition carries two website details, the 2025 site and the 2027 site (`d69e475c`). The 2027 one belongs to the 2027 edition; left as is (no direct table edits).

Our accounts (written kept):
- 2025: exhibitor Norwegian Air Ambulance Foundation ("Stiftelsen Norsk Luftambulanse"); presenters (faculty) Norwegian Air Ambulance Foundation (Thomas Nordgaard Dahle), Region Stockholm (Patrik Söderberg), Capital Region Emergency Medical Services (Fredrik Folke), Scottish Ambulance Service (James Ward), Welsh Ambulance Services University NHS Trust (Jason Killens), Swiss Air-Rescue (Rega), Oslo University Hospital (Karianne Larsen), Madrid City Council ("career civil servant for the City Council of Madrid"), Berlin Fire Department (Henok Woubayehu); delegation Capital Region Emergency Medical Services ("The EMS Capital Region DK Team (Denmark)", championship finalist). Region Stockholm's organiser row and the faculty appearances were already there.
- 2027: organiser National Ambulance Service (IE) ("hosted by EMS Europe in local partnership with the National Ambulance Service of Ireland").
- Not loaded: Falck A/S (gold sponsor; no account we hold), Kommunalförbundet Svenskt Ambulansflyg (exhibitor; no account), AISAB, HLR Rådet and FLISA (supporters; no account), Ambulancezorg Nederland (faculty; no account), "Team Ijsselland (Netherlands)" (the page does not say it is the Regional Ambulance Service IJsselland), KAGes & Med Uni Graz. Matcher hits Ward Security, Corps Security, ASTRID (Astrid Lindgren Children's Hospital), Ambulance Amsterdam, "Most", "Martin", Bologna and the Hungarian National Ambulance Service: namesakes.
- No partner, priority partner or SSP account.

Agenda: unchanged. 2025 published with 0 drone sessions (check already in the app); a faculty bio (Fredrik Folke) mentions research on "the use of drones as first responders providing AEDs", which is a biography, not a session. 2027 draft programme, 0 (check already in the app).

Competitors: none.

Loader results: 12 presences. 0 skips.

## 5. Löggæsla og samfélagið (Rannsóknasetur í lögreglufræði, University of Akureyri), series `08ea3173` (annual, Akureyri)

The university's event pages give each edition with its full programme: the seventh ("í sjöunda sinn") on 2 to 3 Oct 2024 (community policing), the eighth on 1 to 2 Oct 2025 (de-escalation), the ninth on 30 Sep to 1 Oct 2026 (youth crime). All three editions and their dates were already in the app. No 2027 edition is announced (search-03.txt).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (7th, in app) | 2 to 3 Oct 2024 | Akureyri, Háskólinn á Akureyri (website and organiser added) | event page `534ca981` |
| 2025 (8th, in app) | 1 to 2 Oct 2025 | Akureyri (website and organiser added) | event page `e841c0e5` |
| 2026 (9th, in app) | 30 Sep to 1 Oct 2026 | Akureyri (organiser added) | event page `8b22fe89` |

- **For the owner:** the 2024 and 2025 editions carried the 2026 page as their website; each now also has its own page as a website detail, but the old rows are still there. Several existing appearances on all three editions have the Almannavarnadeild conference news (`c35cbb4b`, "árleg ráðstefna Almannavarnadeildar ríkislögreglustjóra á Hilton Reykjavík Nordica", 16 Oct 2025) behind them: that is a different event (the civil protection department's own annual conference, not in the app as a series). Left as is.

Our accounts (written kept, presenters from the programmes; the speakers were already appearances):
- 2024: National Commissioner of the Icelandic Police ("Ríkislögreglustjóri"), Police Commissioner for the Capital Region ("Lögreglan á höfuðborgarsvæðinu"), Police Commissioner for Northwest Iceland (Birgir Jónasson, opening), Police Commissioner for the Westman Islands, Icelandic Coast Guard ("Landhelgisgæsla Íslands"), Swedish Police Authority ("John Franco, Sænska lögreglan", keynote), Leicestershire Police ("Lögreglan í Leicestershire").
- 2025: National Commissioner of the Icelandic Police, Police Commissioner for the Capital Region, Police Commissioner for Suðurnes, Icelandic Coast Guard, Prison and Probation Administration ("Fangelsismálastofnun").
- 2026: National Commissioner of the Icelandic Police ("Embætti ríkislögreglustjóra"), Police Commissioner for the Capital Region, Police Commissioner for Northwest Iceland, Police Commissioner for Northeast Iceland, Police Commissioner for Suðurnes, Icelandic Coast Guard, Prison and Probation Administration.
- Not loaded: Norski lögregluháskólinn (Norwegian Police University College; no account), the universities and research bodies. No partner, priority partner or SSP account; no exhibitors (an academic conference).

Agenda (checks set for 2024 and 2025; 2026 already checked):
- 2024: published, 0 on the ten topics.
- 2025: published, 0. "Eyes on the Street, Stability in the Encounter? Exploring the De-Escalation Value of CCTV in Public Policing" and a body-worn camera talk are about cameras in policing, with no analytics or remote monitoring words; not loaded as sessions.
- 2026: 0 (check already in the app).

Competitors: none.

Loader results: 19 presences; 5 details; 2 agenda checks. 0 skips.

## 6. Mission Critical Communications Expo (Dagen för samhällsviktiga kommunikationstjänster; MSB, now Myndigheten för civilt försvar), series `a1e7cfe3` (annual, Stockholm)

**The same expo under its Swedish name.** The organiser's exhibitor site (run by its conference service Reachem AB "on behalf of the Swedish Civil Defense and Resilience Agency") says "Mässan har arrangerats sedan 2010 ... År 2022 utvidgades därför konferensen som tidigare hette Rakeldagen till det som nu har utvecklats till Dagen för samhällsviktiga kommunikationstjänster" (`5cf2026b`); the English name is "Mission Critical Communications Expo" (`870dd486`, and MSB's own "Evaluation Mission Critical Communications Expo 2024", `2911da5d`). MSB was renamed Myndigheten för civilt försvar on 1 Jan 2026 ("Den 1 januari byter Myndigheten för samhällsskydd och beredskap namn till Myndigheten för civilt försvar", `62240974`), so all three editions are loaded on the account Swedish Civil Defence Agency. **For the owner:** add "Dagen för samhällsviktiga kommunikationstjänster" (and the old name "Rakeldagen") as aliases of the series; there is no alias loader.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 19 Nov 2024 (the page gives "Den 19 november"; the edition year comes from the page title) | **no city on the organiser's pages** (organiser MSB added) | MSB calendar page (Wayback, 15 Jun 2024) `cf99608a`, programme brochure `3c040d09`, MSB evaluation `2911da5d` |
| 2025 (new) | 11 Nov 2025 | Stockholm (organiser MSB added) | Reachem expo page (Wayback, 25 Jul 2025) `870dd486`, MSB calendar page with programme and exhibitors (Wayback, 9 Nov 2025) `62240974` |
| 2026 (in app) | 17 Nov 2026 | not named on the saved pages (organiser added) | MCF page `bf8ac737`, Swedish page `9197ea73` (new), Reachem FAQ `5cf2026b` (new) |

- The 2024 brochure is the file that reachem.se/s/Broshyr_DFSK_uppslag.pdf pointed to in July 2025 (the Wayback copy redirects to the same Squarespace address); it was saved at that address. The website details for 2024 and 2025 were not loaded: their only copies are Wayback addresses (`other_site`). The 2025 floor plan (`Planskiss_DFSKT_1.0.pdf`) is an image only. No 2027 date is published yet.

Our accounts (written kept):
- 2024: organiser Swedish Civil Defence Agency ("Christer Fernström, Event Manager, MSB"); exhibitors SOS Alarm (B:15), Swedish Armed Forces ("Försvarsmakten/Flygstaben B:02"), and in the Nordic Village Danish National Police, Norwegian Directorate for Civil Protection (DSB) ("DSB Nødnett NO"), Emergency Line (112 Iceland) ("Neydarlinan ohf. IS"); presenters SOS Alarm (David Högberg), Västra Götaland Region (Christian Bohlin), Swedish Armed Forces (Johan Nyström, space conflicts plenary), County Administrative Board, Jönköpings län (Henrik Lundqvist, BrandGIS), DSB (Nordic Village), Emergency Line (112 Iceland) (Magnús Hauksson), Norwegian Customs, Swedish Customs, Swedish Police Authority (Fredrik Ryberg, Rakel G2).
- 2025: organiser Swedish Civil Defence Agency ("MSB arranges a main program and 12 in-depth seminars"); exhibitors SOS Alarm, Swedish Police Authority ("Polismyndigheten"), DSB; presenters Swedish Police Authority (Julia von Heijne, Fredrik Ryberg), Swedish Coast Guard ("Kustbevakningen"), Swedish Armed Forces (Magnus Brodén), Västra Götaland Region, SOS Alarm, DSB (Jostein Hesthammer).
- 2026: organiser Swedish Civil Defence Agency ("Vem är arrangör för mässan? Myndigheten för civilt försvar."); exhibitors DSB, Emergency Line (112 Iceland); presenters Emergency Line (112 Iceland) (Jón Svanberg Hjartarson), Region Norrbotten (Daniel Nylund, air ambulance), Västra Götaland Region, Swedish Armed Forces (Carl Lundqvist). The DEMA, SOS Alarm and Swedish Armed Forces exhibitor rows and the Region Stockholm presenter row were already there.
- Partner (written kept): **Hexagon** exhibitor 2024 (B:39) and 2025 ("Hexagon / HxGN Safety & Infrstructure GmbH"). Not on the 2026 list.
- Not loaded: Trafikverket and Luftfartsverket (LFV) (exhibitors and speakers; no account we hold), Suomen Erillisverkot (no account), Finnish Police Authority (2024 panellist; no account matched), FRA, PTS, Digg, SKR, Kammarkollegiet (no account). Matcher hits Danish Defence and Norwegian Armed Forces ("forsvaret" inside "civilt försvar"), "Stod", "Massa", "Most", "Martin", Kosovo's Emergency Management Agency and the generic "Civil Protection" rows: namesakes.
- No SSP account or priority partner.

Agenda (checks set for 2024 and 2025; 2026 unchanged with 2 drone sessions already in the app):
- 2024: published, 0 on the ten topics (4G/5G, SGSI, space, information security, Nordic Village).
- 2025: published, 0 (SWEN launch, MCX, SGSI, space, Rescue Borealis exercise).

Competitors: none (no Skydio, BRINC, Flock Safety, Axon or DJI reseller on the exhibitor lists).

Loader results: 2 new editions (2024, 2025) with dates (and city for 2025); 3 details; 32 account presences, 2 partner presences; 2 agenda checks. 0 skips on write (2 website details skipped in the dry run as Wayback addresses and left out).

## Priority partners checked by name (all six series)

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none on any saved page of this batch (grep and the matcher). Partners found: Hexagon (EENA 2024, 2025; MCC Expo 2024, 2025), EMY (EENA 2026), ASTRID (EENA 2026). SSP: Verisure Group Topholding AB (EENA 2026 workshop).

## Not proven (summary)

- HVZ autumn conference: exhibitor lists (not published); 2027 day and city (month only); the 2024 image-only programme PDF and the 2026 speaker-details PDF (no text layer).
- Azyl EXPO: any edition other than 2026 (one-off so far).
- EENA: 2025 and 2026 exhibitor names (in headings the save drops; only descriptions name them); Octave as the Hexagon partner; "112 Valencia"; Marcos Araújo as a 2024 drone speaker (name split across columns).
- EMS Europe Congress: no 2024 or 2026 edition (none held); 2025 venue (not in the saved text).
- Löggæsla og samfélagið: 2027 edition (not announced).
- MCC Expo: 2024 city and venue; 2025 floor plan (image); 2026 city; 2027 date.

## Progress log

- Batch started; app state read (`app-before.txt`, `app-before-pages.txt`).
- jesenski stručni skup HVZ done.
- Azyl EXPO done.
- EENA Conference & Exhibition done.
- EMS Europe Congress done.
- Löggæsla og samfélagið done.
- Mission Critical Communications Expo done; batch complete, QUEUE marked done.
