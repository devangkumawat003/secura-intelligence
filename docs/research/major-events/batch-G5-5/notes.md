# Major events batch G5-5, 23 Nov 2026

Series (already in the app, list.md group 5a): EXPÒL, Pelastustoimen tutkimuspäivät, Redningskonferansen, SPIK, Stati Generali della protezione civile, Aerial Cities. Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt` (editions, details, presences, appearances, sessions, agenda checks) and `app-before-pages.txt` (the pages behind them).

## In the app before this batch (read 23 Nov 2026)

- EXPÒL (IT, annual) `93902710`: 2026 only (7 to 8 Oct 2026, Padiglione 22 di Bologna Fiere, website iuspol.it/Home/Expol2026; 13 speaker appearances from the programme PDF `3b93dab7`). No presences, no sessions, no agenda check.
- Pelastustoimen tutkimuspäivät (FI, annual, Kuopio) `331e8403`: 2024 (5 to 6 Jun 2024, Pelastusopisto; 8 appearances), 2025 (11 to 12 Jun 2025; 10 appearances), 2026 (9 to 10 Jun 2026; 5 appearances; agenda "published, 0 drone"). No presences, no sessions.
- Redningskonferansen (NO, annual, Gardermoen) `f102b688`: 2024 (3 to 4 Sep 2024; 15 appearances), 2025 (1 to 2 Sep 2025, Thon Hotel Oslo Airport), 2026 (31 Aug to 1 Sep 2026; organiser Hovedredningssentralen; 7 appearances; agenda "published, 0 drone"). No presences, no sessions.
- SPIK (CH, annual, Bern) `6e066821`: 2024 (no dates; 7 appearances), 2025 (25 to 26 Mar 2025; SRZ presenter, 7 appearances, 1 DFR session), 2026 (16 to 17 Mar 2026; 8 appearances, 2 counter-drone sessions, agenda check), 2027 (15 to 16 Mar 2027; agenda "not published").
- Stati Generali della protezione civile (IT, Roma) `78a6161d`: 2025 only (4 to 6 Apr 2025, Confindustria; 15 appearances; agenda "published, 0 drone").
- Aerial Cities (no country) `a3ceb187`: 2025 (no dates; 8 appearances), 2026 (4 to 5 Nov 2026, Fuerteventura; 10 appearances, 3 drone sessions, agenda check).

## 1. EXPÒL (IUSPol S.r.l.s. inside Urban Tech, A151 Srl, BolognaFiere), series `93902710` (annual from 2026)

**First edition 2026: no 2024 or 2025 edition.** The organiser's partner A151 calls it "EXPÒL, la nuova area tematica" of Urban Tech 2026 (press release `ad27dd1a`, press-delivery copy `f9fe0b59`); IUSPol's own post after the show says "La prima edizione di EXPÒL" (Instagram, search-01.txt; not collected). Urban Tech itself was new in 2026 ("Debutta a BolognaFiere"). In 2027 EXPÒL is again "the thematic area within URBAN TECH 2027" (`d574001a`).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2026 (I, in app) | 7 to 8 Oct 2026 (Urban Tech ran 7 to 9 Oct) | Bologna (city added), Padiglione 22 di Bologna Fiere (in app) | IUSPol page `be72fef5`, programme PDF `3b93dab7`, press release `f9fe0b59`, Urban Tech release `ad27dd1a`, EXPOL exhibitor list (filtered, 2 pages) `535167b6`, `fbcdd50f` |
| 2027 (new) | year only. Urban Tech 2027 is "10-11 NOVEMBER 2027" (`975f3d57`), but the EXPÒL page gives no dates of its own | Bologna Exhibition Centre (not loaded as venue: Urban Tech page) | EXPÒL 2027 page `d574001a` (website and organiser IUSPol added) |

- The Urban Tech exhibitor list has an event filter; the EXPOL filter gives 46 stands in Hall 22 (sponsors G.A. Europa Azzaroni and MPM, partner IUSPol). The unfiltered list saves only A to B (`6cd0c704`, `61b5e1ac`: not used).

Our accounts (written kept):
- 2026: presenters Brindisi (municipality; "Antonio Orefice – Comandante PL Brindisi", speaker appearance already in the app) and Carabinieri ("Mirko Visani – Ufficiale P.G. Arma dei Carabinieri", three sessions on foreigners, juvenile offenders and drink driving; new contact and speaker appearance).
- Not loaded: Emilia-Romagna Region (Tier 1-2): the programme PDF carries "Regione Emilia-Romagna" as a header only (the patronage words are in a Facebook image, not collected). Bari (Michele Palumbo, the drone session): account, not Tier 1-2; his session speaker row links to the Bari account and contact. "Secom Srl" (stand F23) is an Italian company, not Secom plc or SECOM Co. (namesakes). Other speakers' cities (Milano, Firenze, Como, Monza, Ravenna, Benevento, Sulmona) are not Tier 1-2 accounts.
- No partner, priority partner or SSP account among the 46 EXPÒL exhibitors (Motorola Solutions D31, Leica Geosystems D23, Alma Sicurezza E23, Project Automation, Targa System and others are not our partners).

Agenda (sessions kept; checks set 2026 published, 2027 not published):
- 2026: drones, public_safety_drones, ai_video_analytics "LA CITTÀ INTELLIGENTE ALLA PROVA: IA, Droni, Videosorveglianza Evoluta e Big Data Operativi per la Polizia Locale" (7 Oct, Sala 1, SICUREZZA URBANA; Michele Palumbo, Comandante PL Bari); ai_video_analytics "SICUREZZA URBANA DATA-DRIVEN: Strumenti, dati e intelligenza artificiale a supporto della Polizia Locale" (7 Oct, Sala 4, VIDEOSORVEGLIANZA; Giuseppe Vecchio, PL Benevento) and "OCCHI SULLA CITTÀ: Sistemi di Videosorveglianza Urbana … CYBERSECURITY, PRIVACY E AI PER LA POLIZIA LOCALE" (8 Oct; Domenico Giannetta, PL Sulmona; Gianluca Sivieri, PL Buccinasco); perimeter_critical_infrastructure "PROGETTARE LA SICUREZZA DEGLI EVENTI: il Rischio Veicolare negli Spazi Urbani, Varchi controllati, sistemi HVMS e nuovo quadro tecnico UNI ISO 22343" (8 Oct, Sala 4; Michele Antonioli, UNICMI). The video sessions without AI words (impianto expansion, body cams) were not loaded.

Competitors: none (no Skydio, BRINC, Flock Safety, Axon or DJI reseller on the exhibitor list or programme).

Loader results: 1 new edition (2027, year only); 1 city (2026); 3 details; 2 presences; 1 new contact, 1 appearance; 4 sessions, 5 speakers; 2 agenda checks. 0 skips.

## 2. Pelastustoimen tutkimuspäivät (Pelastustoimen tutkimus- ja kehittämispäivät; Pelastusopisto with Palosuojelurahasto, Kuopio), series `331e8403` (annual)

Pelastusopisto's own page: "Järjestämme vuosittain Pelastustoimen tutkimus- ja kehittämispäivät yhteistyössä Palosuojelurahaston kanssa" (`1ca53c48`), with editions listed back to 2018 (none in 2020). **No 2027 edition is announced** (the page stops at 2026). The programme PDFs would not save through the normal fetch (the site serves an incomplete certificate chain); they were saved with `pdf-save.mts` after adding the issuing GEANT intermediate certificate (`NODE_EXTRA_CA_CERTS`), so the text is the organiser's file.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | 5 to 6 Jun 2024 | Pelastusopisto, Kuopio (in app); website set to the 2024 page | event page `9e63e0c5`, programme PDF `7cb3619f` (new), theme sessions PDF `86944768`, showcase list "2024 tapahtumassa esittelyssä" (Wayback) `653fdbcc` (new) |
| 2025 (in app) | 11 to 12 Jun 2025 | "Pelastusopistolla Kuopiossa" (venue and website added) | event page `124b793c`, programme PDF `b10c0621` (new), theme sessions `f127d8c0`, showcase list (Wayback) `034be28f` (new) |
| 2026 (in app) | 9 to 10 Jun 2026 | "Pelastusopisto, Auditorio" (venue and website added) | event page `7e7e820a`, programme PDF `52477fc3` (new), theme sessions `dd484f19` |

- Organiser not loaded: the detail checker needs the organiser's name in the words, and the page says only "Järjestämme" (we organise).
- Exhibitors: the showcase lists name projects and firms (Arctic Rescue, Arbonaut, AKConsulting, Anarky Labs, Deconta, Hanken, ExoPELA); none is a partner or SSP account. North Savo Rescue Department showed a water supply trailer in 2025 ("Sammutusvesihuoltokärry – Pohjois-Savon pelastuslaitos"): an account, but Tier 3, not loaded.

Our accounts (written kept, all presenters):
- 2024: Ministry of the Interior (FI) ("Jari Lepistö, sisäministeriö"), Finnish Border Guard ("Mika Kiiskinen, Rajavartiolaitos"), Pirkanmaa Rescue Department ("Matti Syrjä, Pirkanmaan pelastuslaitos"), Police University College ("Jari Taponen, Poliisiammattikorkeakoulu"). New contacts and speaker appearances: Jari Lepistö, Jari Taponen.
- 2025: Ministry of the Interior ("Taina Hanhikoski, sisäministeriö"; new contact and appearance), Pirkanmaa Rescue Department ("Oona Englund"), South Karelia Rescue Department ("Heidi Huuskonen, Etelä-Karjalan pelastuslaitos").
- 2026: Ministry of the Interior ("Arto Tissari, sisäministeriö", space resilience node study), Norwegian Directorate for Civil Protection (DSB) ("Jon Pedersen, The Norwegian Directorate for Civil Protection DSB"), Danish Emergency Management Agency ("Jan-Erik Rasmussen, Danish Emergency Agency"; the page's English name for Beredskabsstyrelsen), all Nordic Haga presentations on 10 Jun. New contacts and appearances: Arto Tissari, Jon Pedersen, Jan-Erik Rasmussen.
- Not loaded: Swedish Civil Defence and Resilience Agency (our Swedish Civil Defence Agency account is Tier 3); "Civil Defence" (IE) and "Civil Protection" (BE) hits were words inside other names (namesakes); Keski-Uusimaa, Kainuu, Kymenlaakso, North Karelia, North Savo rescue departments and Pelastusopisto itself (not Tier 1-2 or no account).
- No partner, priority partner or SSP account.
- **For the owner:** an existing 2024 appearance (Mika Kiiskinen) has the Drone Seminar agenda page `ea7c3d1e` (droneseminar.org, 14 Apr 2026) among the pages behind the edition; that page is another event. Left as is.

Agenda (sessions kept; checks set 2024, 2025 and 2026, the 2026 check replaced "published, 0"):
- 2024: drones, public_safety_drones "Miehittämätön ilmailu pelastustoimen tehtävillä" (showcase, 6 Jun; UAS flight demo with thermal camera and image sharing to the command unit; Kimmo Rytkönen, project planner); perimeter_critical_infrastructure "Digikaksonen kriittisen infran resilienssin parantamisessa" (Teema 2, 5 Jun; Jyri Rajamäki, Laurea). The Border Guard talk "Rautaa rajalle ja vähän tekoälyäkin" was not tagged: no fence, drone or video words in the title.
- 2025: drones "AirHUD ja AirSkill VR-droneohjelmistot" (showcase, 12 Jun; Anarky Labs Oy, BVLOS and drone pilot training; Sakari Salli, toimitusjohtaja).
- 2026: counter_drone, drones "Preparation of Volunteer Fire Departments for the Drone Threat – a DIY Drone Countermeasure Net Solution" (10 Jun; Juha Alander, National Defence University).

Competitors: none.

Loader results: 0 new editions (2027 not announced); 5 details; 10 presences; 6 new contacts, 6 appearances; 4 sessions, 4 speakers; 3 agenda checks. 1 skip (organiser, see above).

## 3. Redningskonferansen (Hovedredningssentralen, HRS), series `f102b688` (annual, Thon Hotel Oslo Airport, Gardermoen)

The programme lives on HRS's Shorthand page (hrstest.shorthandstories.com/redningskonferansen2023, reused every year; it now shows 2026) and in a PDF; HRS news posts announce each edition. **No 2027 edition is announced** (searches and HRS's news list stop at 2026).

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | 3 to 4 Sep 2024 | Thon Hotel Oslo Airport (venue added) | programme PDF `a6b4edef`; programme page (Wayback, 6 Apr 2025, still headed 2024) `c36ca2c2` (new) |
| 2025 (in app) | 1 to 2 Sep 2025 (evening 1 Sep, conference 2 Sep) | Thon Hotel Oslo Airport (in app); website added | announcement "Hold av datoen!" `4dc6a0ec` |
| 2026 (in app) | 31 Aug to 1 Sep 2026 | Thon Hotel Oslo Airport | HRS news `8a246409`, programme page `bb15c1ba` |

- The 2024 website detail was not loaded: the only copy is a Wayback address (`other_site`).
- **2025 programme not found:** no Wayback copy of the Shorthand page or a 2025 PDF exists between April 2025 and August 2026; only the announcement's four themes are saved.
- No exhibitor or sponsor lists (a conference without an exhibition).

Our accounts (written kept, all presenters):
- 2024: Agder Police District (Lindesnes search: "innsatsleder Patrick R. Vollen (begge fra Agder politidistrikt)"), Sør-Vest Police District (FAKS pilot, "Gunn Beate Stendal (begge fra Sør-Vest politidistrikt)"), Red Cross Rescue Corps ("Christian Mortensen (Røde Kors Hjelpekorps / …)"), Norwegian Armed Forces ("Trine Dalen, psykologspesialist og orlogskaptein i Forsvaret"), Norwegian Police Service ("Jørgen L. Ronge (politiet)", the drone air coordination panel). Speakers were already appearances.
- 2026: Agder Police District ("Glenn Sollid (Agder politidistrikt)"), Red Cross Rescue Corps ("Sondre Langenes (Røde Kors Hjelpekorps)"), Norwegian Coast Guard ("Med Bjørn Amundsen (Kystvakten)").
- Not loaded: Innlandet, Nordland police districts, Rogaland brann og redning IKS, Kongsberg kommune, Redningsselskapet, Norsk Folkehjelp, FORF, HRS (not Tier 1-2 accounts or no account); "Vest Police District" and "Danish Defence" were words inside other names; 330 skvadron (2024 and 2026) and Forsvarets Høgskole (2026) were not put on the Norwegian Armed Forces account because the page names only the unit; "Forsvaret" and "politiet" in the 2026 news are generic.
- No partner, priority partner or SSP account.

Agenda (session kept; checks set 2024 published with 1, 2025 published with themes only, 2026 unchanged at 0):
- 2024: drones, public_safety_drones "Luftkoordinering i redningstjenesten – samvirke i praksis?" (4 Sep 2024, 15.25; "Droner blir vanlig i søksaksjoner, både til lands og vanns"; panellists Pål Kullerud (330 skvadron), Jørgen L. Ronge (politiet, linked to Norwegian Police Service), Ralph Simonsen (Norsk Folkehjelp), Torgeir Espedal (HRS)). "Kunstig intelligens i redningaksjoner" (Tom Ryen) is AI without video words.
- 2026: no drone words (KI talk by Ola Manvik, DNB, is not video analytics).

Competitors: none.

Loader results: 0 new editions; 2 details; 8 presences; 1 session, 4 speakers; 2 agenda checks. 1 skip (2024 website, Wayback address).

## 4. SPIK (Schweizer Polizei Informatik Kongress; Verein Swiss Police ICT, Bern), series `6e066821` (annual, March)

From 2025 SPIK runs over two days (MSK half-day first, SPIK on the second); from 2026 it moved from Stadion Wankdorf to the Festhalle Bern (BERNEXPO). The organiser's 2025 recap also gives 2028 ("Mo/Di, 13./14. März"), not loaded (beyond the next edition).

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | 27 Mar 2024 (dates added; was undated) | Stadion Wankdorf, Bern (venue added) | recap "SPIK 2024 - ein voller Erfolg!" `8ee6ac81` (new), agenda 2024 (organiser page text) `a1760298`, exhibitor profile (Wayback, 27 Mar 2024) `ec108d14` (new) |
| 2025 (in app) | 25 to 26 Mar 2025 | Stadion Wankdorf (venue added) | "Der SPIK 2025 startet mit dem MSK-Halbtag!" `0ee55bf6` (new), recap `28e37910` (new), agenda 2025 `4a587d45` |
| 2026 (in app) | 16 to 17 Mar 2026 | Festhalle Bern (venue added) | recap `6a770e72` (new), overview `85d0dff8` (new), agenda 2026 `3ecb3fc4`, exhibitor profiles `19b3d5d8`, `1c4e1555`, `3dbdec71`, `21046ad7`, `daa52345` (new) |
| 2027 (in app) | 15 to 16 Mar 2027 | Festhalle Bern (venue added) | recap `6a770e72` |

- **Exhibitor lists:** "Ausstellende 2026" (`7e70509e`) shows 56 logos; the names are only in the links to each profile, so the text of the list saved without names. Profiles were saved for the candidates. The 2024 list (Wayback `f55bff34`) saved as an empty shell; the 2024 Hexagon profile was captured on the day of SPIK 2024. 2025 list not archived.

Our partners (written kept):
- Hexagon: 2024 exhibitor (profile "HxGN Schweiz AG", `ec108d14`) and presenter ("Fabian Zwimpfer (HxGN Schweiz AG)", "Nicht einfach eine ELS-Migration" with Schaffhauser Polizei); 2025 presenter ("Fabian Zwimpfer (HEXAGON Schweiz AG)", "Künstliche Intelligenz im Einsatzleitsystem - ein Praxisbeispiel" with Kantonspolizei St. Gallen); 2026 exhibitor (profile "Hexagon Schweiz AG", linked from the 2026 list) and presenter (Walliser Rettungsorganisation talk). Speaker appearances for Fabian Zwimpfer added for 2024 and 2025 (2026 was already in the app).
- Citymesh: 2025 presenter ("Hans Similon (Citymesh)", "First Responder Drones in Action for the Belgian Police and Fire Department"; his appearance was already in the app).
- Not loaded: Securiton AG (Swiss; 2024 and 2026 speaker and 2026 exhibitor): our partner row is the German Securiton GmbH, and the Swiss "Securitas Gruppe Schweiz" is not Securitas AB (both as in batches 3 and 8).

Our accounts (written kept, all presenters):
- 2024: Zurich Cantonal Police ("Philippe Mathis (Kantonspolizei Zürich)", weapons register), St. Gallen Cantonal Police ("Thomas Diem (Kapo St. Gallen)"), Zurich City Police ("Mathias Luginbühl (Stadtpolizei Zürich)").
- 2025: Zurich Cantonal Police (NEDIK ransomware), St. Gallen Cantonal Police ("Michael Köbeli"), Aargau Cantonal Police ("Florian Herzog"), Zurich City Police ("Martin Tanner"). Zurich Protection & Rescue (SRZ) was already in.
- 2026: Lucerne Police ("Adi Achermann", opening), Zurich Cantonal Police ("Robin Breu"), Zurich City Police ("Simon Lanz", Cryptomixer case), St. Gallen Cantonal Police (IFC1 Cybercrime), National Crime Agency (GB) ("Michael Kiernan National Cyber Crime Unit/National Crime Agency").
- Not loaded: Schaffhausen Police, Military Police Command, Zurich Building Insurance (GVZ), St. Gallen City Police, Kantonspolizei Tessin (Tier 3 or no account); matcher noise ("The Belgian", "Securitas").
- No SSP account; no priority partner (Genetec, Milestone and the rest are not on any SPIK page saved).

Agenda (sessions kept; checks 2024 published with 3, 2025 published with 1; 2026 unchanged at 2 drone sessions):
- 2024 (27 Mar): drones "Drohnen, Dashcams etc: Zuverlässige Verschlüsselung und Zugriffsschutz von Daten" (Hasan Dullaj, swissbit); drones, drone_autonomy, public_safety_drones "Autonome Einsatzdrohne" (Philipp Eder, Swisscom); counter_drone, perimeter_critical_infrastructure "Gefahr aus der Luft: Schutz von Bevölkerung und kritischer Infrastruktur vor unkooperativen Drohnen." (Hansjürg Inniger, Securiton AG).
- 2025 (26 Mar): ai_video_analytics "Videobeweise im Fokus: Effiziente Auswertung mit KI und Metadaten" (Jörg Rech, Axis Communications GmbH). The DFR session (Citymesh) was already in the app.
- 2026 (17 Mar): ai_video_analytics "KI-gestützte Bild- und Videoanalyse als Ermittlungswerkzeug der Zukunft" (Cube 2; Ayse Gashani, rola Security Solution GmbH) and "Verantwortungsvolle KI-gestützte Videoüberwachung: Technologische Ansätze und regulatorische Herausforderungen" (Alexandra Droz-Georget, Eviden AG). The two drone sessions were already in.
- **For the owner:** the existing 2024 appearance of Peter Huber has the topic "Gefahr aus der Luft …", but the agenda puts him on "Nicht einfach eine ELS-Migration" (with Hexagon); the drone talk is Hansjürg Inniger's. Left as is.

Competitors: Axon ("Axon Public Safety SE", 2026 exhibitor, profile `1c4e1555`: "In der Schweiz ist das Unternehmen durch die Partnerschaft mit Alpine Fox vertreten"). No Skydio, BRINC, Flock Safety or DJI reseller seen.

Loader results: 0 new editions; 1 date set (2024); 4 details; 12 account presences; 6 partner presences (Hexagon 5, Citymesh 1), 2 partner appearances; 6 sessions, 6 speakers; 2 agenda checks. 0 skips.

## 5. Stati Generali della protezione civile (Dipartimento della Protezione Civile with the Ministro per la Protezione civile e le Politiche del mare, Roma), series `78a6161d` (now biennial)

**2025 was the first edition and the second is April 2027.** The department's closing news: "Giunge al termine la prima edizione degli Stati Generali della Protezione Civile" (`25d4301c`); the minister: "Appuntamento all’aprile del 2027 con la seconda edizione degli Stati Generali della Protezione civile" (`a3a11835`). So there is no 2024 or 2026 edition; cadence set to biennial (from the editions 2025 and 2027; was annual).

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2025 (I, in app) | 4 to 6 Apr 2025 | Confindustria, Roma (in app) | programme `b2ab59cf`, day 2 news `ef96c379` (new), closing news `25d4301c` |
| 2027 (II, new) | year only ("aprile del 2027" gives no day) | **took the series' city Roma; the page does not name a city** | minister's news `a3a11835` (new) |

- A search hit (quirinale.it, "III edizione degli Stati Generali della Protezione civile") sits behind a bot check and was not read; it may be an older series of the same name. Not used.
- No exhibitors or sponsors (an institutional conference at Confindustria).

Our accounts (written kept, 2025 presenters): Civil Protection Department ("Fabio Ciciliano, Capo del Dipartimento della Protezione Civile"), Calabria Region ("Roberto Occhiuto, Presidente della Regione Calabria"), Emilia-Romagna Region ("Manuela Rontini, Sottosegretaria alla Presidenza della Regione Emilia-Romagna"), Liguria Region (Raul Giampedrone, "… Antincendio boschivo, Emergenze della Regione Liguria"), Piedmont Region ("Marco Gabusi, … Protezione civile della Regione Piemonte"). The speakers were already appearances.
- Not loaded: Lazio, Molise, Basilicata, Veneto regions, ANCI, UPI, UNCEM, the ministers (Interior and others) and DG ECHO: not Tier 1-2 accounts or no account (the matcher listed none of them). No partner, priority partner or SSP account.
- **For the owner:** one existing 2025 appearance (Matteo Piantedosi) has the FSP Firenze drone convegno page `ffaacf84` behind it, another event. Left as is.

Agenda (session kept; check replaced "published, 0" with 1; 2027 not published):
- 2025: drones, public_safety_drones "Tecnologie" (Tavoli di lavoro tematici, 5 Apr; the closing report says the table discussed telecommunications, cybersecurity, IT-alert "e all’utilizzo dei droni"; no speakers named).

Competitors: none.

Loader results: 1 new edition (2027, year only); 1 cadence; 5 presences; 1 session; 2 agenda checks. 1 skip in the dry run (the series name in capitals was not on the programme page; the closing news page was used instead).

## 6. Aerial Cities (DroneTalks, invitation-only; moves city every year), series `a3ceb187` (annual)

The organiser: "Following two successful editions in Bern and a landmark event in London in 2024, Aerial Cities 2025 …" and "The fourth edition of this exclusive gathering will be hosted at the iconic Dublin City Hall on 11-12 November 2025" (`e7de2054`). So the run is Bern (2022, 2023), London 2024, Dublin 2025, Fuerteventura 2026. The series has no country in the app (it moves); left so. **No 2027 edition is announced** on the organiser's site (a showsbee.com calendar entry is not proof). Not the same event as "Fuerteventura Drone Summit" (`af26aed3`, 8 Oct 2026, Auditorio Insular; batch G5-20).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 13 to 14 Nov 2024 | London ("LONDON, UNITED KINGDOM"; venue not named in the text) | post-event report PDF `41db34fb` (new), report page (Wayback) `211a96d8` |
| 2025 (in app, was undated) | 11 to 12 Nov 2025 (dates and city added) | Dublin, Dublin City Hall (venue added) | advisory board news (Wayback, 26 Mar 2025) `e7de2054` (new), 2025 speakers `dcd577ce`, 2025 conference schedule `78e6a630`, day 1 (Wayback) `e30264b3` (new), location (Wayback) `febe6408` (new) |
| 2026 (in app) | 4 to 5 Nov 2026 | Fuerteventura (Palacio de Formación y Congresos per the Cabildo, `99792b26`; not loaded as venue: host's page) | home `daa25a2a`, 2026 speakers `cb9cdce5`, schedule `708e6e16` |

- Sponsors: the 2024 report and the site show sponsor logos only. 2025 sponsors in words: "including NUAIR, Volatus Aerospace, Unisphere, DMD Solutions, BCN Drone Center, Gotonomi, ST Engineering, Moonrock Drone Ins…" (`e7de2054`).
- The 2024 speakers page and the 2025 day 2 page answered HTTP 403 (not saved); the report PDF lists the 2024 speakers.

Our partners (written kept):
- Volatus Aerospace: 2024 presenter ("Glen Lynch Volatus Aerospace"), 2025 sponsor and presenter ("Glen Lynch CEO at Volatus Airspace", the page's spelling; "Unlocking Revenue and Scaling Success in the Drone Industry"). Speaker appearances for Glen Lynch, 2024 and 2025.
- uAvionix: 2025 presenter ("Thomas Jimenez VP of Uncrewed Aerial Systems at uAvionix Corporation"; appearance on the urban infrastructure and drone integration panel) and 2026 presenter (his 2026 appearance was already in). In the 2024 report he is listed with Kongsberg Geospatial, so no uAvionix row for 2024.

Our accounts (written kept, all presenters):
- 2024: London Fire Brigade ("Lee Newman London Fire Brigade"; appearance added to the existing contact), Maritime and Coastguard Agency ("Phil Hanson"; new contact and appearance), Dublin City Council ("Tom Curran"), Madrid City Council ("José Javier Rodríguez Hernández"), Associated British Ports ("Connor Lyons").
- 2025: Dublin City Council, Dublin Fire Brigade ("Teresa Hudson", Station Officer), An Garda Síochána ("Sean McCarthy", Garda Inspector, Special Tactics and Operation Command), British Transport Police ("Simon Bachelor", Head of Drones Programme), Madrid City Council, Somerset Council ("Corinne Matthews"). Their appearances were already in the app.
- 2026: Civil Guard ("Captain Pascual Veiga"), National Police Air Service ("David Walters"), Dublin City Council ("Veronica Mariti Sesoko"), Madrid City Council, Somerset Council (appearances already in).
- Not loaded: National Police Chiefs' Council ("Taryn Evans", 2024): matched only "National Police" (FR, ES), and NPCC is not an account (the owner holds NPCC as a live customer); City of Gdańsk (2025, "Municipal Transport Authority, Gdańsk": a city unit, not named as the city); "Berlin Partner for Business and Technology" (not City of Berlin); Dublin Fire Brigade on the home page (a testimonial, not a 2026 speaker); civil aviation authorities (IAA, UK CAA, FOCA, AESA, EASA, ENAIRE) and Network Rail (not Tier 1-2 accounts); "First Response Holdings" hit was the words "FIRST RESPONSE EXPERTS".
- No SSP account; no priority partner.

Agenda (sessions kept; checks 2024 published with 3, 2025 published with 9; 2026 unchanged at 3):
- 2024 (14 Nov): drones "Enabling BVLOS operations at scale: How do we get the authorities on board?", "Conversation with drone service users: The needs of ports - Can we export their lessons to entire cities?", "Adoption of drone technology, BVLOS in focus" (no speakers per session in the report).
- 2025: drones "Urban Infrastructure and Drone Integration: Preparing Cities for the Future of Aerial Mobility" and "Global Supply Chains and Drone Manufacturing: Navigating Strategic Dependencies" (11 Nov); "Data-Driven Safety in Drone Operations", "End Users in Rural and Remote Environments: Unlocking the Potential of Delivery and Cargo Drones", "Unlocking Revenue and Scaling Success in the Drone Industry", "Building Societal Readiness Through Trust and Safe Integration" (12 Nov); drones, public_safety_drones "End User Perspectives: Shaping Public Perception and Adoption with Clear Business and Societal Benefits (Part 1)" (panellists Sean McCarthy, Garda; Teresa Hudson, Dublin Fire Brigade; Simon Bachelor, British Transport Police; Philipp Eder, Swisscom Broadcast; moderator Eszter Kovács) and "(Part 2)"; drones, drone_autonomy "Seamless Connectivity for Autonomous BVLOS Drone Operations".
- 2026: the three drone sessions already in the app; the SORA, vertiport and U-space titles have no drone words.

Competitors: Skydio (2025 "Jenn Player, Vice President of Global Aviation Regulatory Affairs at Skydio", drone manufacturing panel; 2026 "Jakee Stoltz, Senior Director of Aviation Regulatory Affairs at Skydio"). No BRINC, Flock Safety, Axon or DJI reseller seen.

Loader results: 1 new edition (2024) with dates; 1 date set (2025) with city; 2 details; 16 account presences; 5 partner presences (Volatus Aerospace 3, uAvionix 2), 3 partner appearances; 1 new contact, 2 appearances; 12 sessions, 5 speakers; 2 agenda checks. Dry-run skips fixed before writing (event pages without the series name, and the new 2024 edition addressed by id).

## Priority partners checked by name (all six series)

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none on any saved page of this batch (the matcher checks every partner, priority first, and 3-letter names; grep for DJI, Skydio, BRINC, Flock and Axon found only the Axon and Skydio rows above).

## Not proven (summary)

- EXPÒL: 2027 dates (the EXPÒL page names only Urban Tech 2027; Urban Tech itself is 10 to 11 Nov 2027); Emilia-Romagna Region patronage (Facebook image only).
- Pelastustoimen tutkimuspäivät: 2027 not announced; organiser detail (no name in the words).
- Redningskonferansen: 2025 programme (not archived); 2027 not announced; 2024 website (Wayback address).
- SPIK: 2025 exhibitor list (not archived); exhibitor names on the 2024 and 2026 lists (logos and links only; profiles saved for candidates).
- Stati Generali: 2027 day and city (April 2027 only).
- Aerial Cities: 2024 venue; 2027 not announced; 2024 speakers page and 2025 day 2 page (HTTP 403).

## Progress log

- Batch started; app state read.
- EXPÒL done.
- Pelastustoimen tutkimuspäivät done.
- Redningskonferansen done.
- SPIK done.
- Stati Generali della protezione civile done.
- Aerial Cities done; batch complete, QUEUE marked done.
