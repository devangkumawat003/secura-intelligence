# Major events batch G5-23, 24 Nov 2026

Series (already in the app, list.md group 5b): Vnitřní bezpečnost a odolnost státu (CZ), XCity Balkans (BG), congrès national des sapeurs-pompiers (FR), Červený kohout (CZ), семинар за тактическо наблюдение на границата чрез използване на безпилотни летателни системи (BG), AAA National Conference (AU). Method: `G5-BRIEF.md` and `BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept. The matcher ran with `--all` (every account, any tier). It matches English account names and aliases, so Czech, Bulgarian and French organisation names were also checked by hand against the country's account list.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt` and `app-before-pages.txt`; after: `app-after.txt`. Read-only helpers: `scripts/research/_tmp_g523_*.mts`.

Search: the self-hosted Firecrawl search returned nothing and SearXNG answered with no results (every engine "Suspended: too many requests" or timeout). Pages were found with WebSearch, WebFetch and the organisers' own event lists, and saved through `save-web-picks.mts` (local Firecrawl fetch).

## 1. Vnitřní bezpečnost a odolnost státu (VBOS), series `f8dac7cc` (annual)

A conference series of the Future Forces Forum platform, under the patronage of the chair of the Chamber of Deputies' security committee (Pavel Žáček). The organiser's event list (`945b3702`) names five parts: I (2023), II and III (2024), IV (2025), V (2026). No 2027 part is announced yet. The app holds one edition per series per year, so II and III are both the 2024 edition.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | II: 27 May 2024 (in app); III: "čtvrtek 17. října 2024, 14.00", PVA EXPO Praha, hala 5CD (noted only: one edition per year) | "Poslanecká sněmovna Parlamentu ČR" (added) | II `acc7993a`, III `3f1d4162` (new) |
| 2025 (new) | 8 Sep 2025 ("DATUM: 8. září 2025") | "Poslanecká sněmovna Parlamentu ČR" | IV `4ecfa4cd` (new) |
| 2026 (new) | 22 Oct 2026 ("DATUM: čtvrtek 22. října 2026"), part of Future Forces Exhibition & Forum 2026 | "PVA EXPO PRAHA" | V `e48ff917` (new) |

Our accounts (presenter presences, written kept; people as appearances):

- 2024 (II): Police of the Czech Republic (Martin Vondrášek, police president), Fire Rescue Service of the Czech Republic (Vladimír Vlček, director general), Ministry of the Interior (CZ) (Radek Kaňa, deputy minister), Ministry of Defence (CZ) (Jan Jireš). Their people were already in the app as appearances.
- 2024 (III, flood panel): Prague Emergency Medical Service (Petr Kolouch, director), South Bohemian Region (Marta Spálenková, head of crisis management), plus Miroslav Lukeš (Fire Rescue Service of the Czech Republic, new contact). 3 appearances.
- 2025 (IV): Police of the Czech Republic (Tomáš Kubík, "Policejní prezidium"), Fire Rescue Service of the Czech Republic (Petr Ošlejšek), Ministry of the Interior (Jan Paďourek and Pavla Novotná, new contacts), Ministry of Defence (Miroslav Hofírek, Petr Šnajdárek). 6 appearances.
- 2026 (V): none of ours. Speakers are from the Czech Army Territorial Forces, FRONTEX, Rafael, KPMG, CEVRO, ELNET and others; we hold no account for them.
- Not loaded: Army of the Czech Republic speakers (Karel Řehka, Václav Vlček (TBC), Radek Haratek): we hold no Army account and the page does not say Ministerstvo obrany for them. Policejní akademie ČR, NCOZ, NÚKIB, Ředitelství silnic a dálnic, Český červený kříž: no accounts. No partner, priority partner or SSP account on any page.

Agenda (sessions kept):

- 2024: drones "Panelová diskuze POVODNĚ 2024 – Krizové řízení a spolupráce integrovaných složek" (17 Oct 2024; the panel topics include "využití dronů"; Prague EMS, Fire Rescue Service and South Bohemian Region panellists). Agenda check: published, 1.
- 2025: four panels, no drone words. Agenda check: published, 0.
- 2026: perimeter_critical_infrastructure "Vysokoenergetické lasery pro ochranu kritické infrastruktury státu" (Ari Sacher, Rafael) and "Panelová diskuse: Odolnost komunit a ochrana kritické infrastruktury" (Alex Fink, Swarmer, with ICAR Collective and Naiskodukaitse). "Využití UAV k průzkumu, narušování, sabotáži nebo útoku" is a theme of the first block, not a session. Agenda check: published, 0 drone sessions.

Competitors: none of Skydio, BRINC, Flock Safety, Axon or a DJI reseller. Swarmer (drone swarm software) and Rafael (defence) speak in 2026; neither is ours.

For the owner: two 2024 appearances (Vladimír Vlček, Karel Řehka) take their title words from the 2026 "Aktuální bezpečnostní hrozby 5" page (`f559db4b`), a different Future Forces Forum conference; both are also named on the 2024 programme (`acc7993a`). Not changed here.

Loader results: 9 details (2 new editions, dated); 10 presences; 3 new contacts, 9 appearances; 3 sessions, 8 speakers; 3 agenda checks. 0 skips.

## 2. XCity Balkans, series `54d8f14b` (annual)

A smart-city conference for Balkan municipalities and business (organiser logos: Digital4Bulgaria, Municipality of Samokov, Enterprise magazine; logos only, not in the page text). Not a drone or public-safety show.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (not added) | year only | Plovdiv | xcity.bg `e15254ef` / `3887c49f`: "XCity 2024 launched the idea of smart and sustainable Balkan cities, bringing together leaders, experts and innovators in the city of Plovdiv" |
| 2026 (in app) | 28 to 29 May 2026 (in app) | Хотел Рила, Боровец (in app) | xcity.bg `e15254ef`, English page `3887c49f` (new) |

- **2024 not added, for the owner:** the organiser's own page gives the year and the city only. The 2024 PDF (`xcity.bg/wp-content/uploads/2026/02/xcity-2024.pdf`) is a scanned image with no text (pdf-save: "no text"), and no other page gave dates. The edition loader (`load-edition-details.mts`) would give a new 2024 edition the series' usual city (Боровец), which is false, and `set-edition-dates.mts` needs a start date to set the city. Adding it needs a city-only edition row.
- **No 2025 edition:** the page says XCity 2024 "was the starting point of a mission that turned into XCity Balkans 2026". **2027:** only "Official closing and announcement of XCity Balkans 2027" on the 2026 programme; no date, so not added.

Our accounts (2026, presenter presences, kept): Blagoevgrad Municipality (Metodi Baykushev, mayor), City of Niš (RS) (Boban Mančev, new contact), Kecskemét (HU) (József Gaál, deputy mayor, new contact), Troyan Municipality (Donka Mihaylova; Nikolay Raykovski), Stara Zagora Municipality (Svetoslav Kolev). Samokov Municipality was already the organiser. 2 new appearances (Mančev, Gaál); the others were already in the app.

- Not loaded: Szlava Kurenkov ("Municipality, Kecskemet", no job title); Индустриален и логистичен парк Бургас, Национална компания индустриални зони, Тракия Икономическа Зона, AIKB, NAMB (not our accounts). No partner, priority partner or SSP account among the speakers. Sponsors are logos only (Soriko, Acronis, PMI, JTI and others); none are ours.

Agenda: the two-day programme (English page) has no session on our ten topics ("Security and Cyber Protection of the City" is a theme on the page, with no session). Agenda check 2026: published, 0.

Competitors: none.

Loader results: 5 presences; 2 new contacts, 2 appearances; 1 agenda check. 0 skips. 1 page could not be saved (the scanned 2024 PDF).

## 3. congrès national des sapeurs-pompiers, series `b9267636` (annual)

The yearly congress and trade show of the Fédération Nationale des Sapeurs-Pompiers de France (FNSPF), hosted by a different département each year: congress (CNSPF), trade show (SINAPSS) and public village. From 2026 it is branded "Mondial Secours et Protection" (2026: "the 1st World Rescue and Protection Congress ... combines the 132nd National Congress of the French Fire Service"). Same show moving city, so one series; the series name is kept (the organiser's pages still call the congress part "Congrès National des Sapeurs-Pompiers de France").

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024, 130th (in app) | 25 to 28 Sep 2024 (in app) | Mâcon; "Parc des expositions & Centre de congrès de Mâcon" (added) | Wayback copies of congres2024.pompiers.fr: home `0be95aa0`, programme « IN » `22807263` (new) |
| 2025, 131st (in app) | 8 to 11 Oct 2025 (in app) | Le Mans; "Parc Expo du Mans" (added); website congres2025.pompiers.fr (added) | home `d53cf846`, programme `8f844889` (new) |
| 2026, 132nd (in app) | 30 Sep to 3 Oct 2026 (in app) | La Roche-sur-Foron and Annecy; organiser "National Federation of French Firefighters" (added) | mondialsp2026 `916955ad`, exhibitor list `3a30375f` (new), programme `e91e4266` |
| 2027 (in app) | 13 to 16 Oct 2027 (in app) | Bordeaux, Parc des Expositions de Bordeaux Lac (in app); organiser FNSPF (added) | mondialsp2027 `9493b09a` |

Exhibitor lists:

- 2026: the organiser's list shows 356 exhibitors, but the card names are headings our reader drops. The 356 cards (name, hall, stand, sector, city, activity) were read from the organiser page's own HTML and saved at its address as the publisher's words (`save-pasted.mts` FEED_TEXT, `feed-msp-2026-exhibitors.json`, page `3a30375f`).
- 2025 and 2024: no exhibitor list on the organiser sites (2025 "participer" page `35ac7e38` holds only sign-up text; the 2024 site is offline and the Wayback Machine holds no exhibitor page). The 2024 official programme PDF (`Programme_officiel_CNSPF_MACON_2024.pdf`) is offline and its Wayback copy is truncated (pdftotext could not read it). The "MONDIAL_Catalogue_Exposants-2025_VF.pdf" (`4edab27f`) is the 2026 exhibitor sales brochure, not a list.

Our accounts (written kept):

- 2026: exhibitors Directorate General for Civil Security and Crisis Management (FR) ("DGSCGC | HALL B2 | Stand J06") and Haute-Savoie Departmental Council ("DEPARTEMENT DE LA HAUTE-SAVOIE | HALL B1 | Stand M10").
- 2025: DGSCGC (exhibitor) and Sarthe Fire and Rescue Service (host) were already in the app.
- Not loaded: Hikvision and Siemens (vendor records in the app, not DFR, SSP or partner accounts); ACMOSS (attached to the Ministry of the Interior, not the ministry); Brigade des pompiers de l'Air, IFRASEC, Sapeurs-Pompiers de France (FNSPF), COGIR 2027, URSPRA (no account). Matcher hits Aura, Brescia, Civil Protection (BE), Évry-Courcouronnes, Martin: namesakes in company names or addresses. No partner, priority partner or SSP account on the 2026 list.

Agenda (sessions kept):

- 2024: the programme « IN » (federation conferences, the IA grand débat, NexSIS and RRF) has no session on our ten topics. Agenda check: published, 0.
- 2025: drones, public_safety_drones "Ses solutions complètes basées sur des drones pour la lutte contre les incendies" (DJI, partner conference, Salle Maison Blanche, 12h00 to 13h00); ai_video_analytics, remote_monitoring "L’ère des mégas feux : France et Brésil unissent leurs forces en combinant caméras en points hauts , satellite et capteurs IA pour une détection renforcée" (MOUNTAIN). The page gives no day for the cards, so no session date. The session titles are in card headings our reader drops, so the programme cards were read from the organiser page's HTML and saved as its text (`feed-cnsp-2025-programme.json`, page `8f844889`). Agenda check: published, 1.
- 2026: the programme page (`e91e4266`) holds demonstrations and ceremonies only; the agenda check already in the app (official PDF read, 0 drone sessions) was left as is.
- Not tagged: "Accélérer la détection des feux avec l’IA : Retex de l’Indre-et-Loire" (AXIONE) and "L’IA au service des SDIS 27 et 72 : RETEX" (TERRIAGEN): the titles do not say cameras or video.

Competitors and drone sellers (notes only): 2025 DJI gave a partner conference (DJI itself, not a reseller). 2026 exhibitors: ESCADRONE ("Distributeur spécialisé Drone, ROV et Robotique", stand P41; the list does not name DJI), FLYING EYE ("Drones professionnels pour les opérations", P30), HEXADRONE (drone maker, C01), FIREBLAST (heavy-lift fire drone, 1803). No Skydio, BRINC, Flock Safety or Axon.

Loader results: 5 details; 2 presences; 2 sessions; 2 agenda checks. 0 skips (2 sessions first skipped for a track name not on the page, then loaded without a track).

## 4. Červený kohout, series `9995c847` (annual)

**What it is:** not a film or media festival. It is the "konference požární ochrany s mezinárodní účastí" (fire-protection conference with international participation) held every spring in České Budějovice, run by Dům techniky České Budějovice spol. s r. o. with the Fire Rescue Service of the South Bohemian Region (HZS Jihočeského kraje), under the patronage of the HZS ČR deputy director general and the mayor of České Budějovice. Its subject is fire prevention and building fire safety; about 370 attendees (2025: 96 from HZS ČR, 34 from the Slovak HaZZ). No film festival of this name was found. The series name is right; no rename.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024, 27th (new) | 9 to 10 Apr 2024 ("ve dnech 9. a 10. dubna 2024") | "Clarion Congress Hotelu České Budějovice"; organiser Dům techniky; website dumtechnikycb.cz | 2024 brochure `c8a40b81` (new), Wayback copy of the organiser page `ab37f279` (new) |
| 2025, 28th (in app) | 1 to 2 Apr 2025 (in app) | (in app) | report `6eb3a0fe`, HaZZ news `2da90029` |
| 2026, 29th (in app) | 24 to 25 Mar 2026 (in app); city České Budějovice set from "24. – 25. 3. 2026 Clarion Congress hotel České Budějovice" | "Clarion Congress hotel České Budějovice" (added) | timetable `31f485e3`, 2026 invitation `5616c602` (new) |
| 2027, 30th (in app) | 16 to 17 Mar 2027 (in app) | (in app) | organiser page `4b6f9c9f` |

Our accounts (written kept):

- 2024: presenters South Bohemian Region Fire Rescue Service (Zuzana Gottwaldová, new contact), Fire Rescue Service of the Czech Republic (Daniel Miklós; Jan Karl), České Budějovice (Lubomír Bureš, "Statutární město České Budějovice", new contact), Pardubice Region Fire Rescue Service (Miloslav Vašák, new contact), Fire and Rescue Corps (SK) (Janka Nemcová, "Krajské riaditelstvo HaZZ v Košiciach", new contact). 6 appearances.
- 2025: organiser South Bohemian Region Fire Rescue Service ("ve spolupráci s Hasičským záchranným sborem Jihočeského kraje"); presenters Fire Rescue Service of the Czech Republic (Daniel Miklós, Petr Ošlejšek) and Moravian-Silesian Region Fire Rescue Service (Filip Nos, new contact). Fire and Rescue Corps (SK) was already in the app. 3 appearances.
- 2026: presenters Fire Rescue Service of the Czech Republic (Michal Valouch, Jan Štecher), Plzeň Region Fire Rescue Service (Michal Pathy), Fire and Rescue Unit of the Capital Bratislava (Jozef Húšek, new contact). South Bohemian Region Fire Rescue Service was already in the app. 1 appearance.
- Not loaded: Siemens (vendor record), VŠB-TU Ostrava, Univerzita Pardubice, Západočeská univerzita, Severočeské doly, Tatra Trucks, Kingspan and other firms (not ours). Matcher hits Martin, Milan, Ostrava, Aš, Hranice, Prostějov, Žďár nad Sázavou, Banská Štiavnica: namesakes. No partner, priority partner or SSP account.

Agenda (sessions kept):

- 2024: programme in the brochure, no session on our ten topics. Agenda check: published, 0.
- 2025: the programme was not found (the HZS brochure link `archiv.hzscr.gov.cz/soubor/brozura-2025-pdf.aspx` timed out); the report names 15 talks and a demonstration of the Colossus firefighting robot (3MON Rescue Partner), no drone talk. No agenda check set.
- 2026: drones, public_safety_drones "HZS Jihočeského kraje – využití dronů při zásahu" (24 Mar, company demonstrations block); drones, remote_monitoring "Využití pokročilých technologií v prevenci požárů strojních zařízení – bezpilotní termovizní monitoring" (25 Mar, Jiří Kučera, Severočeské doly). Agenda check: published, 2.

Competitors: none.

Loader results: 6 details (1 new edition, dated); 2 cities set; 11 presences; 7 new contacts, 10 appearances; 2 sessions, 1 speaker; 2 agenda checks. 0 skips.

## 5. семинар за тактическо наблюдение на границата чрез използване на безпилотни летателни системи, series `ee69d391` (now one-off)

A one-off seminar held in Burgas on 4 to 5 June 2025 inside the Frontex and Bulgarian Border Police (ГДГП) tactical drone pilot project (launched 26 May 2025, 60 days), with a live demonstration near Sozopol. Frontex: "On 4 and 5 June 2025, Burgas, Bulgaria will host a live demonstration and conference" (`47c6f47c`). No later edition was found. **Cadence set to one_off** (was annual) from "в Бургас продължава специализиран семинар ... организиран в рамките на пилотния проект" (`1574f7bd`). No editions invented.

- 2025 (in app): 4 to 5 Jun 2025, Бургас. Organiser General Directorate Border Police, delegations Border Police Regional Directorate Elhovo and Ministry of Defence (BG), 2 appearances: all already in the app.
- Added: presenter Ministry of Interior of Bulgaria (deputy minister Любомир Йосифов opened the conference: "заяви при откриването на конференцията заместник-министърът на вътрешните работи Любомир Йосифов", `19b1b25f`).
- Agenda: no programme published. The seminar itself is about drone border surveillance, so it is recorded as one session: drones, public_safety_drones "специализиран семинар за тактическо наблюдение на границата чрез използване на безпилотни летателни системи" (5 Jun 2025; speaker Пламен Стамболиев, head of border surveillance, ГДГП, linked). Agenda check: not published (note says the whole seminar is on drones).
- Not loaded: Академия на МВР (no account); Frontex (no account).
- Competitors and drone suppliers (notes only): Frontex contracted Global SAT, Shield AI and DAT CON to fly the drones (company-owned, company-operated). None are ours; none are DJI resellers named as such.

Loader results: 1 cadence; 1 presence; 1 session, 1 speaker; 1 agenda check. 0 skips.

## 6. AAA National Conference (Australian Airports Association), series `9d0f4bb2` (annual)

The Australian Airports Association's yearly National Conference and Industry Expo, with an Aviation Security Stream, a Knowledge Lab on the expo floor and the Women in Airports Forum before it. The city moves each year (same series).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 19 to 21 Nov 2024 ("to be held in Brisbane from Tuesday 19 to Thursday 21 November 2024"; set with `set-edition-dates.mts`, the detail loader did not read this range) | Brisbane; "Brisbane Convention & Exhibition Centre"; website airports.asn.au | registration handbook and programme `bd16a7b5` and its reading-order copy `d6328891` (new) |
| 2025 (in app) | 1 to 4 Dec 2025 (in app) | Gold Coast; "Gold Coast Convention and Exhibition Centre" (added); organiser Australian Airports Association (added) | final programme `94f09157`, reading-order copy `6570cb93` (new) |
| 2026 (in app) | 30 Nov to 3 Dec 2026 (in app) | Melbourne Convention and Exhibition Centre (in app); organiser added | conference page `2c321787`, pre-event programme v2 `cedcbd74`, exhibitor list `5204cd51`, partners `dbb686ed`, speakers `a15f4613` (new) |

The 2025 and 2024 programme PDFs are laid out in two columns, so the first text copy mixes the columns. Each was saved a second time in reading order (`pdf-save.mts` with PDF_RAW=1) so that session titles are on the page in one piece.

Our accounts and partners:

- **MSS Security (priority partner):** 2025 presenter presence added (kept). Gregory Neyland ("Head of Aviation and Emerging Technologies, MSS Security") was already in the app as a speaker. MSS Security is not on the 2024 programme or on the 2026 programme, speakers page, exhibitor list or partner page.
- **Our airport accounts:** we hold no Australian airport accounts (the app's AU accounts are MSS Security, EE Group, Hover UAV, Neurosight Robotics, Ripper Corp and Sensorem). Adelaide, Brisbane, Sydney, Melbourne (2026 host airport), Avalon, Canberra, Gold Coast and the other airports on the programmes are not loaded. Fraport Australia and Heathrow (named in a case study) are not our Fraport or Heathrow accounts.
- **ISS:** "ISS Facility Services" (Phil Brezzo, Aviation Security Stream partner welcome, 2024) and ISS ("au.issworld.com", Aviation Security Stream partner 2026, and the 2025 programme advert) are ISS's Australian company. We hold ISS A/S (group, DK) and ISS Facility Services Limited (GB), not the Australian company, so nothing was loaded (the group account is not used for a named country company, as in batch G5-2 for Securitas Türkiye). Flagged for the owner: ISS Australia could be added as an SSP account; it sponsors the aviation security stream.
- Not loaded: Securitas (named only in a speaker's past career), Smiths Detection, Rapiscan, CEIA, SITA, ADB Safegate and the other exhibitors and partners (not ours). Matcher hits Most, Navigate, Nokia, Avigilon (named inside a Mastercom advert), Border Force (GB), Federal Police (BE), Civil Defence (IE), Army (IE), City of London, Head of Security, High Security, Churches: namesakes. Other priority partners checked by name on every saved page: none.

Agenda (sessions kept):

- 2024: drones "Drone Delivery in our Cities: Australia (still) Leading the Way" (21 Nov, Technical Stream; Jesse Suskin, Wing). Agenda check: published, 1.
- 2025: drones, security_drones, perimeter_critical_infrastructure "Securing the airport perimeter using drone technology" (2 Dec, Aviation Security Stream 1; Gregory Neyland, MSS Security, linked); drones, counter_drone "Ensuring Safety & Security in the age of Drones: Insights and Innovation from Department 13" (3 Dec, Knowledge Lab; Sarah Carroll); ai_video_analytics "Landing Sydney Airport’s Data and AI Strategy" (2 Dec, Knowledge Lab; Rodney Agassi, BI3 Technologies); perimeter_critical_infrastructure "Private 5G. Transforming airport operations and safety" (3 Dec, Knowledge Lab; Hamish Duff, Mastercom; "intelligent perimeter detection"). Agenda check: published, 2 drone sessions.
- 2026: the pre-event programme has no session on our topics; Ryan McMahon (Head of Drone Training, Aviation Australia) sits on the Advanced Air Mobility panel, not tagged. Agenda check: published, 0.
- Not tagged (2025): the panel "New and emerging security technology" (Brisbane Airport, Smiths Detection, Optic Security Group): the title does not name our topics.

Competitors and drone sellers (notes only): counter-drone vendors Department 13 (2025 bronze partner and exhibitor) and an unnamed "DETECT. TRACK. DISRUPT." counter-drone advert (2025 programme); Wing (drone delivery, 2024 speaker). No Skydio, BRINC, Flock Safety, Axon or DJI reseller.

Loader results: 6 details (1 new edition); 1 date and city row; 1 partner presence; 5 sessions, 5 speakers; 3 agenda checks. Skips: 1 detail (the 2024 start date; the checker did not read "from Tuesday 19 to Thursday 21 November 2024"), then set from the same words with `set-edition-dates.mts`.

## Progress log

- Batch started; app state read.
- VBOS done.
- XCity Balkans done (2024 edition not added, see section 2).
- Congrès national des sapeurs-pompiers done.
- Červený kohout done.
- Border drone seminar (BG) done; cadence set to one_off.
- AAA National Conference done.
- App state after: `app-after.txt`. Batch marked done in `QUEUE.md`.
