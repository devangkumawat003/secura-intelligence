# Major events batch G5-14, 23 Nov 2026

Series (already in the app, list.md group 5a): Collaris Network Sweden, Congreso Nacional de Bomberos, Defence24 Days, Droni e aeromobilità: ENEA Brasimone come infrastruttura per affrontare le sfide tecnologiche, regolamentari e operative, Drony ve službách integrovaného záchranného systému, Erdőtüzek elleni védekezés a Kiskunságon konferencia. Method: `docs/research/major-events/G5-BRIEF.md` and `BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept. The matcher ran with `--all` on every list page.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists, search and save logs at the top level, matcher output in `match-*.txt|json`, the Defence24 partner lists in `d24-partners-feed.json`. App state before the batch: `app-before.txt` and `app-before-pages.txt`; after: `app-after.txt`.

## In the app before this batch (read 23 Nov 2026)

- Collaris Network Sweden (SE) `748ae95c`: 2025 (15 Oct 2025, the network's first webinar; 5 speaker appearances). No presences, sessions or agenda check.
- Congreso Nacional de Bomberos (ES) `18217d36`: 2025 (no dates, status expected; Marbella, venue and website; 6 speakers from the programme PDF `370d6d66`).
- Defence24 Days (PL) `f71633f7`: 2025 (6 to 7 May 2025; 8 appearances, 1 drone session), 2026 (6 to 7 May 2026; 9 appearances, 3 drone and counter-drone sessions), 2027 (28 to 29 Apr 2027, PGE Narodowy; agenda "not published"). No 2024 edition, no presences.
- Droni e aeromobilità (IT) `edaede75`: 2026 (2 Oct 2026, ENEA Brasimone; Sardinia Region and CFVA delegations; 6 appearances). No sessions or agenda check.
- Drony ve službách IZS (CZ) `c789f542`: 2025 (16 May 2025, Praha; 5 presenters from the ČVUT gallery page `baa61f8a`).
- Erdőtüzek elleni védekezés a Kiskunságon konferencia (HU) `7fb64547`: 2025 (18 Nov 2025, Baja; 3 presences, 6 appearances from the programme PDF `217460bd`).

## 1. Collaris Network Sweden (Högskolan i Skövde, project Collaris 2), series `748ae95c`

A project network, not a yearly show: "Den första aktiviteten genomfördes den 15 oktober 2025 i form av ett webbinarium", then "återkommande webbinarier" (`f9bed418`). Cadence set to **irregular** with those words.

| Edition | Dates | Pages |
| --- | --- | --- |
| 2025 (in app) | 15 Oct 2025, webinar | network page `f9bed418` |

- **No 2024 or 2026 edition added.** The network's 6 to 7 May 2026 conference "UAS i Civilt Försvar" (Skövde) is already its own series in the app (`cab304a7`, loaded in batch G5-12 with presences and 9 sessions), so it was not duplicated here. Collaris 1 (2023 to 2024) is the separate EU series "COLLARIS’ Second Plenary Meeting". "Webbinarium 2, Tid: 2 december" has no year on the page, so it was not added.
- Our accounts 2025 (presenters, written kept): Storgöteborg Rescue Service (Christian Carlsson), Medelpad Rescue Service (Fredrik Edlund), Västra Götaland Region (Magnus Kristiansson), Swedish Police Authority (Tomas Brodin), Södra Älvsborgs räddningstjänstförbund (Marcus Aronsson), Södertörns brandförsvarsförbund (Jonas Fröjmark).
- Agenda 2025 (check set, 5 drone sessions): dfr + public_safety_drones: Carlsson "first responder-drönare för tidig lägesbild"; Kristiansson "first responder-drönare som levererar livevideo ... hjärtstartare"; public_safety_drones: Brodin (police drone use), Aronsson (drones in hazardous environments), Fröjmark (MSB project tests with drones and robots). Edlund's forest-fire "flygande resurser" talk not counted (no drone words).
- Not loaded: "Tomas Brodin" (2025) and "Tomas Brolin" (2026 conference, same role at Polisen) are probably one person, spelled two ways; no appearance was added for Brodin so no duplicate contact is made. The speaker row on the session carries the account only.
- No partner, SSP account or competitor named.

## 2. Congreso Nacional de Bomberos (ASELF), series `18217d36`

ASELF numbers its congresses: 28º in Ávila ("29, 30 de noviembre y 1 de diciembre", year not on the saved pages; the LinkedIn post for it dates from late 2023), 29º in Marbella in Nov 2025, 30º in Andorra in May 2027 ("Os esperamos en Andorra los días 6, 7 y 8 de mayo de 2027", `c46dc536`). **No 2024 or 2026 edition exists.** Cadence set to **irregular** (editions 2025, 2027).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (29º, in app) | 12 to 14 Nov 2025 (dates added; status was expected) | Marbella, Centro Cultural Trapiche de Guadaiza (in app); organiser ASELF added | programme v5 `370d6d66`, v2 `1a47c2f4`, registration `9235fcb6`, "Todo listo" `2f0dfa40`, closing report `33d7304c` |
| 2027 (30º, new) | 6 to 8 May 2027 | Andorra; organiser ASELF, website aself.org | `c46dc536` |

Our accounts (written kept):
- 2025: organiser and presenter Marbella City Council ("en colaboración el Ayuntamiento de Marbella y su Servicio Municipal de Bomberos"; Medardo Tudela, Jefe del Cuerpo de Bomberos de Marbella); presenters Fire Service of the Community of Madrid (José Ramón Peribáñez), Madrid City Council ("SEIS Ayuntamiento de Madrid"), Provincial Council of Cáceres ("SEPEI Diputación de Cáceres", Adrián Pastor), Region of Murcia Fire and Rescue Consortium ("Sargento CEIS Murcia", workshop), Jaén City Council ("Cuerpo de Bomberos de Jaén", workshop); delegation Andorra Fire Service ("los Bomberos de Andorra que estaban presentes").
- 2027: organiser (host) Andorra Fire Service ("gracias al ofrecimiento realizado por el Cuerpo de Bomberos de Andorra").
- Agenda 2025 (check set, 1 drone session): drones, public_safety_drones "Tecnología aplicada a bomberos: drones, exoesqueletos" (14 Nov, Bloque V, speaker "Pendiente de confirmación").
- Sponsors and exhibitors (none ours, no partner or SSP account): Dräger, SEGANOSA, Allison Transmission, SOSFY / Trevenque, UROVESA, Mercedes-Benz Trucks, NEXO Emergencias, XTART; exhibitors also Audiosistemas y Proyectos, Cristanini, DRON GLOBAL, MSA, Prohesol, TIPSA.
- Not loaded: "COP INFOCA Málaga" (Eduardo Herrera): Plan INFOCA belongs to the Andalusian government, but the page does not say which of our Andalusia accounts; "Ministerio de Defensa" is a talk topic given by ASELF's vice-president, not a ministry speaker.
- Competitors: DRON GLOBAL (drone dealer; the page does not say which brands).

## 3. Defence24 Days (Defence24 Group), series `f71633f7`

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (VI, new) | 6 to 7 May 2024 | Warszawa, PGE Narodowy (venue, website added) | Defence24.pl "Rusza szósta edycja" `111d6f8c`, "Już za tydzień" `9443e7ce`; partners (Wayback 13 Feb 2025, logo list saved as page text) `e961911f` |
| 2025 (VII, in app) | 6 to 7 May 2025 | PGE Narodowy (venue added) | Gazeta Policyjna `1c1ba0e3`, Straż Graniczna `33656534`, APoż `93444b98`, panel page `f67ae60d`, agenda `52b50347`, partners (Wayback 4 Aug 2025) `9f8ef9e1` |
| 2026 (VIII, in app) | 6 to 7 May 2026 | | panelists `d22b6b52`, agenda `31a5f4a8`, Straż Graniczna `357593fb`, partners (Wayback 4 May 2026) `6796a463` |
| 2027 (in app) | 28 to 29 Apr 2027 | PGE Narodowy | `d41f4bb3`, `5bfba6c4` |

- **For the owner (dates conflict):** the organiser's site was rebuilt (Gridaly). Saved today, it says "IX Edition ... November 25–26, 2026 ... AirPort Okęcie Hotel, Warsaw" (`f04dbb94`, also the redirected copies `a34e2571`, `5fc95b6b`), while the earlier copies of the same site (`d41f4bb3`, `5bfba6c4`) say the 9th edition is "Warszawa / PGE Narodowy / 28-29 kwietnia 2027". The IX edition seems to have moved to Nov 2026. It was not loaded: the loaders find editions by year, and 2026 already holds the May VIII edition. The 2027 row may need to be retired or redated by hand.
- The partner pages are logo walls: saved as the organiser page's text from Wayback HTML (`save-pasted.mts` FEED_TEXT, `d24-partners-feed.json`: section heading, then the logo's alt text, link and image file name as given).

Our accounts (written kept):
- 2024: sponsor (honorary patron) Ministry of the Interior and Administration ("Patronat Honorowy ... Ministerstwo Spraw Wewnętrznych i Administracji").
- 2025: sponsor (honorary patron, "MSWiA" logo) and presenter (Dariusz Marczyński, civil protection panel) Ministry of the Interior and Administration; presenters Border Guard Headquarters (Tomasz Michalski, Sebastian Zwoliński), Police General Headquarters (Marek Boroń, Roman Kuster, Rafał Kochańczyk), State Fire Service Headquarters (Grzegorz Szyszko; Mariusz Lenartowicz), Central Board of the Prison Service (Bartłomiej Turbiarz). New appearances: Boroń (hybrid threats panel), Lenartowicz (civil defence panel).
- 2026: sponsor (honorary patron, gov.pl/web/mswia logo) and presenter (Robert Klonowski) Ministry of the Interior and Administration; presenters Border Guard Headquarters (Robert Bagan), State Fire Service Headquarters (Wojciech Kruczek), Police General Headquarters (Marek Boroń), Government Centre for Security (Zbigniew Muszyński), Polish Airports State Enterprise (PPL) (Łukasz Chaberski, "Polskie Porty Lotnicze S.A."), City of Chełm (Jakub Banaszek, mayor), City of Warsaw (Maciej Fijałkowski, city secretary), Masovian Voivodeship Office (Mariusz Frankowski, voivode), Central Board of the Prison Service (Turbiarz). Appearances: Muszyński, Turbiarz (existing contacts), Chaberski, Banaszek, Fijałkowski, Frankowski (4 new contacts, titles in the page's words).
- Agenda (sessions kept; checks set for 2025 with 1 drone session and 2026 with 3): perimeter_critical_infrastructure 2025 "Security and resilience of critical infrastructure in the context of contemporary threats" (Room 2, plenary) and "A European revolution in critical infrastructure protection – the implementation of the CER Directive" (Room 7); 2026 "Energy security and critical infrastructure – protection priorities" (Room 5). Not counted: unmanned ground vehicle and land-platform panels (not aerial), the cyberdefence panel. 2024: the programme was loaded by script from the old site's data feed and is gone; not checked.
- Not loaded: TPI (2025 exhibitor logo, linked to quantum-systems.com) is not our partner TPI (a Slovak reseller on Secura's partners page): namesake. Hexagon (2025 exhibitor logo "hexagon_Novatel") is Hexagon's NovAtel positioning brand, not the dispatch software our partner record covers; and "Hexagon Ammunition" (2026 panelist) is a different company. MON (Ministry of National Defence, PL) is not an account we hold. The matcher's other hits were words in titles (Lockheed Martin, Corps, Army, Civil Protection) or ministries of other countries.
- Competitors: DroneShield (2025 exhibitor, counter-drone). No Skydio, BRINC, Flock Safety, Axon or DJI reseller.

## 4. Droni e aeromobilità: ENEA Brasimone (ENEA, Assorpas, BolognaFiere Water&Energy), series `edaede75`

The Dronitaly special day at the ENEA Brasimone centre. The 2026 page says "Dronitaly è tornato al Centro Ricerche ENEA del Brasimone" (`8770a46c`), so the 16 Sep 2025 day is its previous edition. **For the owner:** that 2025 day is already in the app as its own series, "DRONI, RICERCA AVANZATA E IMPRESE: L’INNOVAZIONE AL SERVIZIO DELLA PUBBLICA AMMINISTRAZIONE" (`eb494119`, edition `ab4229bc`, with Emilia-Romagna Region and DroneBase presences). The two series should be merged; no 2025 edition was added here, so nothing is doubled. No next Brasimone day is announced ("Brasimone was the first stop on the roadshow towards Dronitaly 2027", `eabf67e7`); cadence not set.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 2 Oct 2026 | ENEA Brasimone Research Centre (in app); organiser "ENEA, Assorpas e BolognaFiere Water&Energy (BFWE)" added | programme `8770a46c`, figures `eabf67e7`, Sardinia report `9606fe34` |

- Our accounts 2026 (written kept): sponsor (patrocinio) and presenter Emilia-Romagna Region (Luca Catti, Stefano Boncompagni); presenters Tuscany Region (Luca Bonuccelli), Veneto Region (Daniele Piccolo), Autonomous Region of Sardinia (Emanuele Argiolas; the delegation row was already there).
- Agenda 2026 (check set, 9 drone sessions): drones: national AAM plan and sandboxes (ENAC), sandboxes as enablers (ENAV), "È possibile una Sandbox in Appennino?" (Catti), ExaDrone sandbox services, round tables on environmental monitoring, logistics, agriculture; drones + public_safety_drones: "La collaborazione tra Regioni per lo sviluppo del settore UAS" (Sardinia civil protection UAS lead, Tuscany, Emilia-Romagna, Veneto); drones + security_drones: "Sicurezza – Tavola Rotonda". 18 speakers, 6 linked to our accounts and contacts.
- Not loaded: ExaDrone Academy (Italy) is not the priority partner ExoDrone (Canada): namesake. ENAC and ENAV are not accounts we hold. Companies present (ABzero, Bureau Veritas Nexta, Cardtech, Dronemat, Galeeleo, Kiwi Drone, Metaprojects, SkyEU, UrbanV): none ours, no partner or SSP account.
- Competitors: none.

## 5. Drony ve službách integrovaného záchranného systému (ČVUT, Fakulta dopravní and FBMI), series `c789f542`

A one-off workshop as far as the organiser's pages show: only the 16 May 2025 edition exists (gallery `baa61f8a`, invitation `b3fd3ba3`, which saved as a footer only). No 2024 or 2026 edition was found on the faculty sites or in Czech searches. Cadence left as it was (not proven).

- Added: venue "Fakulty dopravní ČVUT v Praze" and organiser "Fakulty dopravní a Fakulty biomedicínského inženýrství" (2025).
- Our accounts 2025: the 5 presenters were already in the app (Police of the Czech Republic air service, Fire Rescue Service, Ministry of Defence 533rd UAS battalion, Prague EMS, Plzeň). Řízení letového provozu ČR (opening talk) is not an account we hold.
- Agenda: no programme saved (the report lists the organisations, no talk titles); not checked. The faculty PDF "Drony ve službách IZS .pdf" (2026-03 upload, a 2025 presentation) could not be saved.
- Competitors: none.

## 6. Erdőtüzek elleni védekezés a Kiskunságon konferencia (Katasztrófavédelmi Tudományos Tanács, Bács-Kiskun katasztrófavédelem, NKE), series `7fb64547`

One edition only (18 Nov 2025, Baja). No 2024 or 2026 edition in Hungarian searches; nothing says it repeats. Cadence left as it was (not proven).

- Added: venue "Nemzeti Közszolgálati Egyetem (NKE) Víztudományi Kar" and organiser "Katasztrófavédelmi Tudományos Tanács" (`78290122`).
- Our accounts 2025 (written kept): presenters Bács-Kiskun County Disaster Management Directorate (Tóth Imre; it was already organiser) and National Directorate General for Disaster Management (Barta-Vámos László, "BM Országos Katasztrófavédelmi Főigazgatóság"). NÉBIH, KEFAG and NKE are not accounts we hold.
- Agenda 2025 (check set): published, 0 drone sessions; the technology block (wildfire detection and tracking, technical tools) names no drones.
- Competitors: none.

## Loader results

- Editions added: Congreso Nacional de Bomberos 2027, Defence24 Days 2024. Dates set: Congreso 2025 and 2027; Defence24 2024.
- Presences: 40 written kept (Collaris 6, Congreso 9, Defence24 18, Brasimone 5, Erdőtüzek 2). Appearances: 8 (Defence24), 4 new contacts. Sessions: 18 (Collaris 5, Congreso 1, Defence24 3, Brasimone 9), with 23 session speakers (Collaris 5, Brasimone 18). Agenda checks: 6. Cadence: 2 (Collaris irregular, Congreso irregular). Details: 11.
- Skips on write: 0. Every "event" row found its own edition (checked in `app-after.txt`).
