# Major events batch G5-12, 23 Nov 2026

Series (already in the app, list.md group 5a): Robežu drošība un pārvaldība, Tecnosec DRONExpo, UAS i Civilt Försvar, V&VN Congres Ambulancezorg, jornada sobre el uso de drones en el sistema portuario, İHA Destekli Arama-Kurtarma Yarışması. Method: `docs/research/major-events/BRIEF.md` and `G5-BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The matcher ran with `--all` (every account, any tier). The loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists, search and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt` and `app-before-pages.txt`.

## 1. Robežu drošība un pārvaldība (Valsts robežsardzes koledža with RTU Rēzeknes akadēmija), series `e7a958fb` (biennial)

In the app before: 2024 (6 Nov 2024, Rēzekne; organiser and Ministry of the Interior delegation), 2026 (5 Nov 2026, Rēzekne, Latgales vēstniecība GORS; 6 presences, 1 appearance, agenda "not published").

The X conference was 2024 ("Jau desmito reizi", `ee921d9f`), the XI is 2026, so the run is every two years. **No 2025 edition:** the only 2025 event in search is a different, online student conference, "7. zinātniski praktiskā konference „Robežu drošība un iekšējā drošība”" (3 Jun 2025, search-lv-1.txt); not loaded. **No 2028 date announced.**

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (X, in app) | 6 Nov 2024 | Rēzekne (organiser "Valsts robežsardzes koledža" and website added) | recap `b8a02a2c`, announcement `ee921d9f` (new) |
| 2026 (XI, in app) | 5 Nov 2026 | Rēzekne, Latgales vēstniecība GORS | announcement `5c262036`, event page `2ca2e125`, recap `83f6bf1e` (new), LRTV report `3258e3e7` (new) |

- **For the owner:** the 2024 edition also holds a website detail pointing at the 2026 (XI) announcement; it was in the app before this batch. The correct 2024 page was added as a second website detail; the old one was not removed (no direct table edits).

Our accounts (written kept):
- 2024: presenter State Border Guard (LV) ("G.Pujāts (Valsts robežsardzes priekšnieks)" in the opening speeches; initials only on the page, so no contact).
- 2026: State Border Guard (LV) was already a delegation; added the contact Juris Martukāns ("ģenerālis Juris Martukāns Valsts robežsardzes priekšnieka vietnieks", LRTV report) as an attendee appearance, quoted on the conference.
- Not loaded: Frontex (no account), Lithuanian and Estonian border guard schools (education institutions, not the services we hold), MRU Public Security Academy (Danguole Seniutiene; no account). No partner, priority partner or SSP account.

Agenda: no programme published for either edition (2024 check added: announcement and recap only; the opening speeches named drones among border technologies, which is not a session).

Competitors: none.

Loader results: 1 presence; 1 new contact, 1 appearance; 2 details; 1 agenda check. 0 skips on write (a first write stopped at the person step on an account name typo; the rerun wrote everything once).

## 2. Tecnosec DRONExpo (APTIE), series `f7235568` (annual)

Two shows on one floor: TECNOSEC (police, security and intelligence technology) and DRONExpo (drones and counter-drone), organised by APTIE ("© Aptie" on both sites). The app series covers both. Cadence "Este evento anual" (`48ab9be6`). **No 2027 date announced** (tecnosec.es and dronexpo.es still show 5 to 6 Nov 2026 on 23 Nov 2026).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (III, new) | 8 to 9 May 2024 | Madrid, Pabellón de Cristal (venue, website dronexpo.es/d2024 and organiser added) | organiser news `e1f4fc1d` ("TECNOSEC DRONExpo 2024, que se celebró los días 8 y 9 de mayo en el Pabellón de Cristal"), d2024 page `5db2f3e5`, DRONExpo 2024 exhibitors (Wayback, 17 Sep 2024, as page text) `c2d7107a`, TECNOSEC exhibitors (Wayback, 17 Apr 2024, as page text) `df73645b`, agenda 2024 (Wayback) `3931c262` |
| 2025 (IV, in app) | 24 to 25 Sep 2025 | Madrid Arena (website dronexpo.es/d2025 and organiser added) | exhibitors preview `2b1b866e`, TECNOSEC exhibitors (Wayback, 22 Nov 2025, as page text; menu "Plano de la Exposición 2025") `7617403c`, agenda 2025 `87c0c0af`, Seguritecnia recap `cbb56833` |
| 2026 (V, in app) | 5 to 6 Nov 2026 (start date fixed; the edition had 6 Nov only) | Madrid Arena | dronexpo.es home `a4ac1e87`, live exhibitor lists `8ab79d8b` (DRONExpo) and `c8f18433` (TECNOSEC), latest exhibitors `50eb84d1`, agenda `19eb061d`, preview `48ab9be6` |

- The 2024 and 2025 exhibitor pages hold names only in headings; the plain save dropped them, so the Wayback copies were saved as the organiser's page text (`save-pasted.mts`). The live 2026 lists were rendered (`save-rendered-picks.mts`). The 2025 TECNOSEC copy was taken two months after the 2025 show and its menu says "Plano de la Exposición 2025"; its footer already showed the first 2026 date (23 to 24 Sep 2026, Pabellón de Cristal), later moved to 5 to 6 Nov 2026 at Madrid Arena.
- The live 2026 list is not year-labelled; it is the list on the 2026 site after the 2026 show and names the 2026 sponsors (Melilla, Himesa, Zebra) and 2026 newcomers (Brodit, Wolf/Avionic).

Our accounts (written kept):
- 2024: exhibitors Civil Guard, Madrid City Council ("Policía Municipal de Madrid"), National Police, Customs Surveillance Service ("Vigilancia Aduanera"); presenters National Police (David Chaparro Navarro, UAP) and Madrid City Council (Héctor Cuevas León, Sección de Apoyo Aéreo), both on the counter-drone panel. New contacts and appearances: Chaparro, Cuevas, María José Aparicio (Coordinadora General de Movilidad, UAM panel).
- 2025: exhibitors Civil Guard, Madrid City Council, National Police, Military Emergencies Unit ("UME"), Customs Surveillance Service (the five were already presenters from the recap); presenter Valencia Provincial Fire Consortium (Daniel Samper Sánchez, DANA drone operations). New contacts and appearances: Adrián Humanes Cuadrado (Guardia Civil, Servicio Aéreo), Miguel Ángel Martínez Herranz (Policía Municipal de Madrid, Sección de Apoyo Aéreo), Habib Abdelouareth Navarro (UME, Sección RPAS); appearances for the existing contacts Daniel Samper Sánchez and Eduardo Torres Pinilla.
- 2026: sponsor and exhibitor Autonomous City of Melilla ("junto con Octave, Himesa, Zebra y la Ciudad Autónoma de Melilla"); presenters Sant Josep de sa Talaia Town Council (police drone ecosystem with Wolf Avionic, `bc948a80`) and Civil Guard (Andrés Astolfi, C-UAS panel). National Police, Civil Guard, Customs, UME and Madrid City Council were already exhibitors.
- Not loaded: Agencia Tributaria / AEAT (exhibitor every year; no account under that name), CNI, ENAIRE, AESA, World UAV Federation, Comunidad de Madrid (visit only): no accounts. Matcher hits Como (IT), Martin (SK), Šaľa (SK), Judicial Police (PT, a Policia Judiciária speaker in 2025 named only in the trade press recap), Navigate (PL, the cookie text): namesakes or not loaded.

Partners (written kept):
- Hexagon (technology partner, dispatch CAD): exhibitor 2024 (TECNOSEC list) and 2025 ("También estará presente Hexagon con su plataforma para la gestión de incidentes y eventos").
- Dedrone (technology partner): exhibitor 2025 ("destaca la presencia del sistema Dedrone de Axon"; "Dedrone" on the 2025 list).
- Wolf Avoinic (integrator partner; listed as "Wolf/Avionic"): exhibitor 2026 (it was already a presenter with Sant Josep).
- DJI not loaded: the DJI stands are distributors, "DJI ARS Madrid" (2024) and "DJI Stock RC" (2025, 2026). The 2025 preview names "DJI" in a list of participants, but the 2025 exhibitor list has only DJI Stock RC.
- No SSP account and no priority partner on any page (checked by name).

Agenda (sessions kept, 18; checks set):
- 2024 (3): drones "U-Space: gestión del espacio aéreo e implicaciones en seguridad"; drones "Repercusión jurídico-práctica de la nueva normativa comunitaria – AEDAE"; counter_drone "Sistemas Antidrón en Seguridad y Eventos" (Policía Nacional, Policía Municipal de Madrid, System Drone España; moderator Indra).
- 2025 (6): drones "Estrategias de cumplimiento normativo para drones civiles y de defensa"; drones "Análisis del Régimen Sancionador y Responsabilidades en el ámbito de los UAS"; public_safety_drones "Experiencias y lecciones aprendidas de las operaciones con drones en la DANA …" (Consorcio Bomberos Provincia de Valencia); drones "Charla Taller: Retos del sector UAS …" (AESA); counter_drone "Sistemas Antidrón: detección, identificación y neutralización …" (Guardia Civil); public_safety_drones "Los drones como elemento clave en la respuesta a Emergencias" (Policía Municipal de Madrid, UME).
- 2026 (9): counter_drone, perimeter_critical_infrastructure "C-UAS: La amenaza invisible sobre el espacio aéreo civil" (Guardia Civil, Telefónica, Grupo ACRE); drones: Alter Technology certification, Singular Things flight controllers, the AEDAE drone law block, SAIL III, Globalyx dual-use intelligence, BVLOS; counter_drone, perimeter_critical_infrastructure "Drones y sistemas antidron: marco jurídico europeo … infraestructuras críticas" (Andersen); public_safety_drones "San José de Ibiza. Patrullas aéreas inteligentes …" (José Antonio Granados, Policía Local; the title has no drone word, the town's own release `bc948a80` says it is the drone patrol project).
- Not loaded: Advanced Air Mobility and Urban Air Mobility panels, the Low Altitude Economy talk (no drone or ten-topic words). The TECNOSEC room programmes (AI investigation, cybersecurity, command and control) were not saved as pages; the 2025 preview names Isid's "plataforma de analítica de vídeo diseñada para fuerzas de seguridad" as an exhibitor product, not a session.

Competitors:
- 2024: DJI ARS Madrid (DJI distributor).
- 2025: Axon (sponsor; "el sistema Dedrone de Axon"), DJI Stock RC (DJI distributor), Autel Robotics, Parrot, Motorola Solutions (sponsor).
- 2026: DJI Stock RC, Autel Robotics. No Skydio, BRINC or Flock Safety.

Loader results: 1 new edition (2024) with dates; 1 date fix (2026 start); 6 details; 16 account presences; 4 partner presences; 6 new contacts, 8 appearances; 18 sessions, 54 speakers (8 linked to our accounts); 3 agenda checks. 0 skips on write.

## 3. UAS i Civilt Försvar (Collaris 2, Högskolan i Skövde), series `cab304a7` (one-off)

In the app before: 2026 (6 to 7 May 2026, Skövde; organiser Collaris 2; 6 speaker appearances; no presences, no sessions, no agenda check).

**One-off:** the page announces one national conference ("Konferens 6-7 maj: UAS i Civilt Försvar") inside the Collaris 2 project (2025 to 2026); the network's other activities are webinars (15 Oct 2025, 2 Dec), not editions. No other edition was added.
- **For G5-14:** the queue lists a series "Collaris Network Sweden"; that is the network that ran this conference (same page `f9bed418`). Do not load this conference's speakers or sessions there again.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 6 to 7 May 2026 | Skövde, "Högskolan i Skövde, lokal Insikten i byggnad Portalen" (venue added) | Collaris Network Sweden page `f9bed418` |

Our accounts (written kept):
- Organisers: Södertörns brandförsvarsförbund (Kompetenscenter Obemannade Farkoster) and Södra Älvsborgs räddningstjänstförbund ("Konferensen arrangeras i samverkan mellan projektet Collaris 2 …").
- Sponsor: Swedish Civil Defence Agency ("med stöd av Myndigheten för civilt försvar").
- Presenters: Swedish Civil Defence Agency (Lynn Ranåker), Södertörns brandförsvarsförbund (Jonas Fröjmark), Södra Älvsborgs räddningstjänstförbund (Marcus Aronsson), Västra Götaland Region (Magnus Kristiansson), Swedish Voluntary Flying Corps (Lars-Göran Johansson), Swedish Police Authority (Tomas Brolin, new contact, "Polisen och Nationellt Forensiskt Centrum"; the webinar section spells a "Tomas Brodin, Polisen", which may be the same person), Storstockholms brandförsvar (Mikael Aspelin), State Emergency Service of Ukraine (UA; "Tre UAS experter från State Emergency Services of Ukraine").
- Not loaded: Storgöteborg and Medelpad rescue services (matcher hits from the October 2025 webinar, not the conference), Transportstyrelsen and Aerobotics7 (no accounts), Stod (CZ; the word "stöd"). No partner, priority partner or SSP account.

Agenda (9 sessions kept, all drones; check set: published, 9): the opening "UAS som operativ resurs i civilt försvar", "UAS i Ukrainas räddningstjänst", "Kompetenscenter Obemannade Farkoster", "Drönare – avgörande och självklar resurs" (defibrillator transport, early situational picture), "Frivillig till alla!", "UAS inom Polisen", "RUHB Planerade tester i Kiruna", the Collaris OXO detection webinar ("AI och sensorer för detektion av OXA"), and "Viktiga förutsättningar - Nationellt regelverk och ny utbildning". Public safety drones on six of them. No session dates (the page gives times, not days).

Competitors: none.

Loader results: 13 presences; 1 new contact, 1 appearance; 9 sessions, 9 speakers (7 linked); 1 detail; 1 agenda check. 0 skips.

## 4. V&VN Congres Ambulancezorg (V&VN Ambulancezorg, run by Excel Congresservice), series `490bb9de` (cadence set to irregular)

In the app before: 2026 (13 Apr 2026, Hilversum; 9 speaker appearances).

Editions: the first was 10 Oct 2023 ("voor het eerst", `cd10e088`, before scope), the second 7 Oct 2024, the third 13 Apr 2026 ("de derde editie", `ddda449b`; "Na het overweldigende succes van de editie in 2024", `7c894998`). **No 2025 edition; no 2027 date announced.** Cadence changed from annual to irregular (editions 2023, 2024, 2026).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 7 Oct 2024 | Hilversum ("We zien je graag op 7 oktober in Hilversum", `64ecd843`); organiser V&VN Ambulancezorg added | ExcelCS recap `2e938e60`, ExcelCS event page (Wayback, 25 Jun 2024) `df9a525c`, programme booklets `74d8c628`, `e391b6ff`, `3e20c6a9` |
| 2026 (in app) | 13 Apr 2026 | Hilversum, Gooiland Evenementen Locatie (venue, website ambulancezorgcongres.nl and organiser added) | home `ddda449b`, programme booklet `f9bfbd7e`, ExcelCS event page (Wayback, 13 Feb 2026) `2549e32d`, V&VN news `7c894998` |

- The 2024 venue (Gooiland) is only in search snippets and a LinkedIn post, not on a saved page; not loaded.

Our accounts (written kept):
- 2024: presenters Ambulance Amsterdam (Marleen van de Kerkhof, "Directeur - bestuurder", new contact), Regional Ambulance Service IJsselland (Rudolf Tolsma, existing contact), Regional Ambulance Service Brabant Midden-West-Noord (Ilja van Gastel, new contact). 3 appearances.
- 2026: presenters Regional Ambulance Service Hollands-Midden (Linda Hatzihristodulu), Ambulance Oost (Twente) (Chris Onink, new contact), Regional Ambulance Service Brabant Midden-West-Noord (Annemieke Heutinck, new contact), Regional Ambulance Service IJsselland (Rudolf Tolsma), Regional Ambulance Service Groningen (Jaap-Frank Ponstein, "Bestuurder Ambulancezorg Groningen"), Ambulance Amsterdam (Anna Visser), Rijkswaterstaat (Ingmar Verdam, Lars den Das; incident management), Safety Region Rotterdam-Rijnmond (Jeroen Seesink, "Medisch Adviseur KNRM en VR Rotterdam-Rijnmond", new contact). 3 new appearances.
- **For the owner:** Jaap-Frank Ponstein was already a contact at Safety Region Rotterdam-Rijnmond, from the home page's speaker grid, which repeats "VR – Rotterdam Rijnmond" under his name; the organiser's programme booklet says "Bestuurder Ambulancezorg Groningen". The Groningen job was added; the Rotterdam-Rijnmond job was left (no direct edits). Gerard Moerkerken's "VR – Rotterdam Rijnmond" on the same grid was not loaded as a presence for the same reason.
- Not loaded: "RAV Flevoland Gooi en Vechtstreek" (Chris Onink, Gaby Moons): one service, but the app holds Flevoland and Gooi en Vechtstreek as two accounts, so which one is not certain; Ambulance Regio Rotterdam (Marije Muller, Nathalie van Loon, Marthijn van Dorp "ARR"): no account; GGD Amsterdam, CityGIS, Bristow Group, KNRM: not accounts; Netherlands Police (matcher hit on "politie" in a workshop description). No partner, priority partner or SSP account.

Agenda (checks set): 2024 published, 0 sessions on the ten topics (mental health, crash investigation, femicide, chest pain triage); 2026 published, 0 (dispatch triage, CityGIS navigation, drowning, Rijkswaterstaat incident management, a Bristow search and rescue TED talk).

Exhibitors: "Expositie" and "Sponsors, Mede mogelijk gemaakt door:" show logos only. **Not proven.**

Competitors: none.

Loader results: 1 new edition (2024) with date; 4 details; 1 cadence; 11 presences; 5 new contacts, 1 job added, 6 appearances; 2 agenda checks. 0 skips.

## 5. jornada sobre el uso de drones en el sistema portuario (Puertos del Estado), series `3fa064e1` (one-off)

In the app before: 2025 (12 Nov 2025, Tarragona; organiser and venue details; 6 port authority presenters; 1 session).

**One-off:** "la primera jornada", held at the Port Authority of Tarragona within Puertos del Estado's working group on the port drone guide (`5e532e81`). No second jornada was found; the guide was later presented with the Port of Málaga (July 2026, search-es-2.txt), which is a guide launch, not an edition. No 2026 or 2027 edition added.

Our accounts (written kept): organiser Spanish State Ports ("Puertos del Estado ha organizado la primera jornada …"). The six presenting port authorities (Tarragona, A Coruña, Barcelona, Gijón, Vilagarcía de Arousa, Valencia) were already in the app; the "19 Autoridades Portuarias" that attended are not named. SENASA, INECO, Instituto Tecnológico de Galicia: no accounts. No partner or SSP account.

Agenda: no programme published (check set "not published"; the existing session from the recap stays). The Ineco panel (Manuel Piñeiro, UAS for security of strategic infrastructure, `5093d3fd`) has no title on the page and was not loaded.

Competitors: none.

Loader results: 1 presence; 1 agenda check. 0 skips.

## 6. İHA Destekli Arama-Kurtarma Yarışması (AFAD), series `573b0a9b` (annual)

In the app before: 2026 (17 to 19 Aug 2026, Samsun; organiser AFAD and three provincial directorates; 4 appearances).

**Renamed competition:** AFAD's national drone search competition was first held as "İnsansız Hava Aracı (Drone) ile Arazide Kayıp Arama Yarışması" in Kırşehir, 29 to 30 May 2025 (Kırşehir AFAD `202c776e`, Kırşehir Governorship `a8959e10`; "Türkiye'de ilk kez Kırşehir'de", `253d51c7`). Same organiser, the same 81 provincial teams and about 400 participants, the same forest, waterside and open-terrain search tasks. Muğla AFAD's own page (not saved, see manual-sources) calls the 2026 Samsun event the second of that competition. The 2025 edition was added to this series with its 2025 name noted here. **No 2024 edition** (2025 was the first); **no 2027 date announced.**

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (new) | 29 to 30 May 2025 | Kırşehir, Kırşehir Ahi Evren Gençlik Kampı (venue and organiser added) | Kırşehir AFAD (Wayback, as page text) `202c776e`, Kırşehir Governorship (Wayback, as page text) `a8959e10`, Son Dakika `253d51c7` |
| 2026 (in app) | 17 to 19 Aug 2026 | Samsun, 19 Mayıs district (organiser added) | Ministry of the Interior `0773822f`, İHA `eb3c1b15`, Habertürk `af5a9d96`, Hürriyet `761375b3` |

- The Muğla page gives "17-21 Ağustos 2026"; the news pages give three competition days ending 19 Aug. The app keeps 17 to 19 Aug.

Our accounts (written kept):
- 2026: presenter Samsun Governorship (governor Orhan Tavlı's speech), delegation Samsun Metropolitan Municipality (mayor Halit Doğan at the award ceremony). AFAD and the Samsun, Kırıkkale and Çankırı directorates were already in the app.
- **2025 presences not loaded** (AFAD organiser, Kırşehir AFAD directorate host, Kırşehir Governorship): the people loader finds an edition only by the series name, and the 2025 pages use the old name. For the owner (manual-sources).
- No partner or SSP account.

Agenda: a competition, not a conference; both checks set "not published" with the tasks noted.

Competitors: none named (no drone makers on the pages).

Loader results: 1 new edition (2025) with dates and city; 3 details; 2 presences; 2 agenda checks. 0 skips.

## Priority partners checked by name (all six series)

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none on any saved page of this batch. The partners found were Hexagon, Dedrone and Wolf Avoinic at Tecnosec DRONExpo. No SSP account on any page.

## Not proven (summary)

- Robežu drošība un pārvaldība: programmes (none published); the RTU calendar page (403).
- Tecnosec DRONExpo: TECNOSEC room programmes (not saved); 2027 date (not announced).
- V&VN Congres Ambulancezorg: exhibitors and sponsors (logos only); 2024 venue (not on a saved page).
- jornada portuaria: programme and the attending port authorities' names.
- İHA Destekli Arama-Kurtarma Yarışması: 2025 presences (loader limit); the Muğla AFAD page (certificate error).

## Progress log

- Batch started; app state read.
- Robežu drošība un pārvaldība done.
- Tecnosec DRONExpo done.
- UAS i Civilt Försvar done.
- V&VN Congres Ambulancezorg done.
- jornada sobre el uso de drones en el sistema portuario done.
- İHA Destekli Arama-Kurtarma Yarışması done; batch complete, QUEUE marked done.
