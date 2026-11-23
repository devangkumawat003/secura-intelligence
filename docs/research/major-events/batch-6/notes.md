# Major events batch 6, 23 Nov 2026

Series: SICUR (IFEMA MADRID), SICUREZZA (Fiera Milano), Expo Seguridad México (RX, with Expo Seguridad Monterrey), Security Exhibition & Conference (Diversified Communications Australia), Secutech (Messe Frankfurt New Era Business Media, Taipei). Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Since 23 Nov the loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`.

## In the app before this batch (read 23 Nov 2026)

- SICUR (ES, cadence "annual" in the app) `76c9e6ec`: 2026 (24 to 27 Feb 2026, Madrid; website, venue Ifema Madrid; 3 appearances).
- Expo Seguridad México (MX, annual) `39b42374`: 2025 (24 to 26 Jun 2025, 1 presence), 2026 (undated, expected), 2027 (22 to 24 Jun 2027, website, call for speakers).
- Security Exhibition & Conference (AU, annual) `466767eb`: 2025 (undated, 2 presences), 2026 (2 to 4 Sep 2026, Sydney, 2 presences), 2027 (25 to 27 Aug 2027, Sydney, website).
- No series for SICUREZZA, Secutech or Expo Seguridad Monterrey.

(Progress notes below are written as the work goes.)

## 1. SICUR (IFEMA MADRID), series "SICUR" `76c9e6ec` (in the app)

Cadence set to biennial from the organiser's words "Cada dos años, reúne en Madrid a empresas, asociaciones, profesionales y usuarios de la seguridad global" (`21c0cbce`); the app had "annual". No 2025 or 2027 edition.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 27 Feb to 1 Mar 2024 | IFEMA MADRID | `635f0552` (organiser's "edición anterior": "SICUR 2024,organizado por IFEMA MADRID del 27 de febrero al 1 de marzo"), `9cb24531` (opening news); exhibitor list `2283187f` (664), programme `a939e3a5` (74 activities) |
| 2026 (in app) | 24 to 27 Feb 2026 | IFEMA MADRID | `6a50534d` (FAQ), `833b5bec` (security forces news), `9f6474f3`; exhibitor list `b9dfeeda` (671), programme `41bf9ae4` (60 activities) |
| 2028 | not loaded | | Only Turismo Madrid (`3afc165b`, "febrero de 2028 (fecha pendiente de confirmación)") and calendar sites give 2028; IFEMA's own pages do not yet. |

- The exhibitor catalogue and the programme are IFEMA LiveConnect widgets. Both were saved from the organiser's own data feed (`lc-events-web-public.ifema.es`, the address in the catalogue page's `data-base-url`) as page text (`save-pasted.mts` with FEED_TEXT, `sicur-feed.json`): name, stand, hall, website and "Coexpositor de" per exhibitor; title, time, room and description per activity; nothing added, emails left out. The 2024 edition id comes from the Wayback copy of the catalogue (25 Feb 2024); the 2024 pages are filed at their Wayback addresses.

Our accounts and partners:
- 2024 (exhibitors, `2283187f`): Civil Guard (10B26), National Police (10B20), Mossos d'Esquadra (10A28), Ertzaintza (10A22), Military Emergencies Unit ("UME", 8F34; also presenter of the UDRUME drone unit session), Madrid 112 Security and Emergencies Agency ("ASEM112", 8E28), Madrid City Council (Policía Municipal, SAMUR-Protección Civil and Bomberos stands, `9cb24531`), Johnson Controls (8B12; group account); partners Genetec (10E15, "Coexpositor de BOSCH SECURITY AND SAFETY SYSTEMS") and Securitas Spain ("Securitas", 8D02, www.securitas.es).
- 2026 (exhibitors, `b9dfeeda`): Civil Guard (Z10B20), National Police (EXT03, Z10B18; also presenter of the VIDOC session), Mossos d'Esquadra (Z10A30), Ertzaintza (Z10A28), Military Emergencies Unit (Z8F28), ASEM 112 (8E22), Madrid City Council ("BOMBEROS, SAMUR Y PROTECCIÓN CIVIL_AYTO.MADRID"), Johnson Controls (8B28). Partner Securitas Spain: Juan Antonio Madurga Zurita, "Gerente Nacional de Seguridad y Salud en Securitas España", panellist in the PRL round table (new contact). Securitas had no stand in 2026.
- People (new contacts, panellists on the NIS 2 and CER round table, 24 Feb 2026): Julio Camino (National Police), Antonio Suárez (Civil Guard, "Coronel jefe del SEPROSE"), Leandro Gobierno López (Ministry of the Interior).
- The security forces news (`833b5bec`) says the National Police, Civil Guard, UME (UDRUME drone unit), Madrid Municipal Police (Air Support Section) and Ertzaintza showed drones on their stands; their stands are loaded from the list.
- Dropped: "FICHET ATOCHA" (not Fichet Security Solutions France), "g+m elektronik ag … Coexpositor de Securiton AG" (Swiss parent, not our partner Securiton GmbH), "Community of Madrid" (ASEM 112 is its own account), Iberdrola, FCC, Grupo EULEN, APROSER (not accounts we hold).

Agenda (both programmes read in full; agenda checks set):
- 2024: drones, public_safety_drones "UDRUME, la unidad de drones de la UME" (1 Mar 2024, Auditorio pabellón 10); perimeter_critical_infrastructure "CONGRESO S2R-2024" (Philippe Quevauviller, DG HOME, European Commission, on security and resilience of critical infrastructures).
- 2026: drones "CEUSS: LA VOZ DEL USUARIO DE SEGURIDAD" (Feedback Grupo de Drones, Jorge Machado, Iberdrola); perimeter_critical_infrastructure "MESA: HORIZONTE NORMATIVO: SEGURIDAD PRIVADA EN TRASPOSICIONES NIS 2 Y CER" (CNPIC, Ministerio del Interior, Policía Nacional, Guardia Civil, APROSER; moderator Fundación Borredá) and "AES, DESDE 1981 …" (Eduardo Cobas, CoESS, critical infrastructures); remote_monitoring "LOS SERVICIOS DE CENTRAL RECEPTORA DE INCENDIOS (CRI)" (remote management of fire panels; Tecnifuego, Aescra).
- Not loaded: "PANEL: IA COMO NUEVO GUARDIÁN CORPORATIVO" (BauWatch, AEINSE; AI threat detection, but the text names no video or cameras) and the camera and access control panel "ESQUEMA DE SEGURIDAD NACIONAL" (cyber certification, no AI).

Competitors: Axon (2024 10G24, 2026 10E04). No drone maker, DJI reseller, Skydio, BRINC or Flock on either list. CITIC HIC Europe (emergency robots, 2026) and STAR ROBOTICS (2024) exhibited.

Loader results: 1 new edition (2024), 18 presences (kept), 3 new people and 3 appearances, 2 partner presences and 1 partner person, 6 sessions with 13 speakers, 4 details (Pending review), cadence and 2 agenda checks. 0 skips.

## 2. SICUREZZA (Fiera Milano), progress

- sicurezza.it sits behind an Incapsula bot check (our fetch and the local Firecrawl both get "Request unsuccessful"); many Wayback copies are the block page too. Usable Wayback copies: home 10 Nov 2025 (`e29334a7`, page text: "SICUREZZA, 19-21 novembre 2025, Rho Fiera Milano", "SEGRETERIA ORGANIZZATIVA Fiera Milano S.p.A.") and the events calendar 12 Sep 2025 (`86cd9aa4`, 6 sessions). The session detail pages on Wayback are empty (`571e9fd1` and 9 more saved; not evidence). Exhibitor list: only the organiser's PDF "aggiornato al 14/02/2025" (`2913073c`, Wayback 29 Apr 2025, about 200 names).
- Fiera Milano's exhibitor platform (dp-sicurezza.fieramilano.it) lists exhibitors with halls (for example "ARMA DEI CARABINIERI Hall 5 | V11 Z14", "AERONAUTICA MILITARE", "AERMATICA3D SRL") but states no year and loads more names only on scroll; not used as evidence.
- Loaded: new series "SICUREZZA" `4ce9f51a` (IT), edition 2025 (19 to 21 Nov 2025, Rho, from `e29334a7`); venue "Fiera Milano" and organiser "Fiera Milano S.p.A." (Pending review; the website row was refused because the page is a Wayback copy); cadence biennial by editions ("RIVIVI SICUREZZA 2023" on the 2025 home; the app had set "annual" on creation).
- 2027 (17 to 19 Nov 2027): not loaded. Every 2026 copy of sicurezza.it on Wayback is the Incapsula block page, and fieramilano.it is blocked the same way; the dates are only on calendar sites and trade press (git-sicherheit.de, 16 Jul 2026). For the owner (manual-sources).
- Our accounts and partners: none on the February 2025 list (`2913073c`). Dropped: SECURITON AG (Swiss parent). Not provable: ARMA DEI CARABINIERI and AERONAUTICA MILITARE on Fiera Milano's platform (no year on the page).
- Agenda 2025 (calendar copy of 12 Sep 2025, 6 of the later sessions): perimeter_critical_infrastructure "Direttiva CER e NIS2: verso una sicurezza integrata e resiliente delle infrastrutture critiche" (19 Nov 2025, Cyber Day) and "Governare il rischio nei trasporti: il ruolo chiave del Security Manager" (20 Nov 2025; physical protection of critical transport assets). Speakers are on the session pages, which Wayback holds blank. Later titles seen only in Wayback addresses (perimeter protection and supply chain; 5G networks and video analytics; FLIR smart fire prevention): not loaded. No agenda check set (programme not read in full).
- Competitors and others: Aermatica3D SRL (DJI Enterprise reseller, "le soluzioni DJI Enterprise", own news page; on Fiera Milano's platform, Hall 7 V20); Ajax, Hikvision, Dahua, Hanwha Vision on the February list. No Skydio, BRINC, Flock or Axon seen.

## 3. Expo Seguridad México (RX México), series `39b42374` (in the app), and Expo Seguridad Monterrey (new series `713ea84f`)

| Series | Edition | Dates | Venue | Pages |
| --- | --- | --- | --- | --- |
| Expo Seguridad México | 2024 (new) | 16 to 18 Apr 2024 | Centro Citibanamex | `d2f38463` (Wayback home, 17 Apr 2024: "16 de abril, 2024 … 17 y 18 de abril, 2024"); closing release `53554992` ("del 16 al 18 de abril") |
| Expo Seguridad México | 2025 (in app) | 24 to 26 Jun 2025 | | already dated |
| Expo Seguridad México | 2026 (dates added) | 2 to 4 Jun 2026 | Centro Banamex (única sede) | `1f7e9905` (Wayback home, 11 May 2026, page text) |
| Expo Seguridad México | 2027 (in app) | 22 to 24 Jun 2027 | Centro Banamex | live home (`fceced3e`) |
| Expo Seguridad Monterrey | 2027 (new, first edition) | 6 to 7 Oct 2027 | Cintermex, Monterrey | `830a19e0`, `429b9335` |

- Expo Seguridad Monterrey is a separately named regional show ("La plataforma líder en seguridad en México se expande a Monterrey"), so it is its own series. The app set its cadence to "annual" on creation; no page states a cadence yet.
- Exhibitors: RX's exhibitor list is an Algolia widget and the site now shows only the 2027 sales page, so no full list was saved. 2026: RX's invitation pages (`exposeguridadmx26.nvytes.co`, "X is exhibiting at Expo Seguridad México 2026! … booth #N") were scanned from 1 to 300 (`invitation-scans/cip-esm26.json`, 237 exhibitors) and compared with every SSP account and partner. 2024 and 2025: no invitation host exists; the PDF filed as "2024/docs/ESM_Directorio.pdf" (`8adde8cb`) turned out to be the 2023 directory ("confirmados al 09 de marzo, 2023", agenda "MARTES 18 DE ABRIL 2023"), so it was not used.
- Our accounts and partners: 2026 partner Milestone Systems ("Milestone Systems Mexico", booth 826, `9dea2547`) and Johnson Controls ("Johnson Controls North America Products LLC", booth 326, `085f2b98`; group account). 2025: Milestone was already in the app. Walross Tech (priority partner for Mexico): not on the 2026 invitations; "WALROSS Stand: 1541" is in the 2023 directory only, and a LinkedIn post by Rodrigo Mendoza (Walross Tech & Innovation) says the company was at Expo Seguridad México 2024 (LinkedIn, not collected; manual-sources).
- Agenda: not proven. The RX session pages on Wayback (2024, 2025) are script shells with no text, and the 2024 programme releases (`eb147b36`, `ea48560d`) give themes only. Session titles seen in Wayback addresses only (2025): "Cómo las tecnologías emergentes han cambiado las reglas del juego de la intrusión perimetral", "IA y seguridad pública: el modelo de Montevideo"; 2024: "El futuro de la seguridad física: 5 pasos para capitalizar la potencia de la inteligencia artificial". Not loaded; no agenda check set.
- Competitors and others (2026 invitations): TECNO DRON (booth 1727), Motorola Solutions de México (514), Honeywell (1404). No DJI reseller, Skydio, BRINC, Flock or Axon on the invitations. 2023 directory only: DJI ENTERPRISE MÉXICO (DJI distributor, djistoremexico.com).
- Loader results: 2 new editions (ESM 2024, Monterrey 2027), 2026 dated, 1 account presence (kept), 1 partner presence, 4 details (Pending review). 0 skips at write (one venue row moved to `429b9335` in the dry run).

## 4. Security Exhibition & Conference (Diversified Communications Australia, with ASIAL), series `466767eb` (in the app)

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 21 to 23 Aug 2024 | ICC Sydney | `e6424182` (Wayback home, 13 Mar 2024, page text: "returns from 21 - 23 August 2024") |
| 2025 (dated now) | 27 to 29 Aug 2025 | ICC Sydney | `1e6c61f3` (Wayback home, 18 Jul 2025); exhibitor directory first page only (`24475401`, "2025 Exhibitor Directory", 115) |
| 2026 (in app) | 2 to 4 Sep 2026 | ICC Sydney | directory `8aabf5ae` `8fdd9b52` `401b31e4` `8fecf29f` `7d0730ab` `dae1b1d5` `de4fbf6c` `33d4a347` ("2026 Exhibitor Directory", 113); agenda `7c18b5dc` (page text); speakers `2a4d4038` |
| 2027 (in app) | 25 to 27 Aug 2027 | Hall 6 & 7, Level 4, ICC Sydney | `7c18b5dc` footer, live home `6bf66d44` |

Our accounts and partners:
- 2026 (exhibitors): Convergint ("Convergint", B38; group account Convergint Technologies), partners Genetec (B38a), DJI ("DJI Enterprise", H46, country China). Milestone Systems (B28) and MSS Security (sponsor) were already in the app for 2026, as were Milestone and MSS for 2025.
- 2024: no exhibitor list survives (Wayback holds the category menu only). 2025: only the first 16 of 115 names were archived; ADT Security Group Pty Ltd (sponsor; not an account we hold) is one of them.
- 2025 speakers page (`e1347dee`) has names and organisations but no session titles: Colin Green (NSW Police Force; not an account we hold), John Gellel (Kastle Systems, General Manager; the page does not say which Kastle company, so not put on Kastle Systems International), Dennison Hambling (Intelligent Monitoring Group Limited, the parent company of ADT Security Australia).
- No AU SSP accounts or DFR accounts are held; AU partners EE Group, Hover UAV, Sensorem, Ripper Corp and Neurosight Robotics are on none of the saved lists.

Agenda 2026 (read in full; agenda check set, 2 drone sessions):
- drones, security_drones: "The Convergence Point: How AI, Body Cameras and Drones are Reshaping Physical Security" (3 Sep; Mark Richards, Auror).
- drones, public_safety_drones, ai_video_analytics: "Technology enabled Crowd Management, from CCTV to Predictive Analytics: Case Study Notting Hill Carnival, London 2026" (3 Sep; Dr Andrew Tatrai, ACESGroup and Dynamic Crowd Measurement; Nazli Hocaoglu). The Metropolitan Police Service is named only as a user in the case study, so no row for that account.
- perimeter_critical_infrastructure: "Security Assurance on Critical Infrastructure: What SFAIRP Really Demands" (Chris Nunn, Sener), "Agentic AI for the SOCI Act …" (Dr Maher Magrabi, Lote Consulting), "Balancing Data Centre Physical Security Controls with Construction Speed" (Kevin Byrne, AWS; perimeter fencing), "Beyond IT/OT: Closing the Physical Intelligence Gap in Critical Infrastructure Security" (Jonathon Tindale, CRIMP).
- 2025 and 2024 agendas: the archived agenda pages hold no session text; not read, no check set.

Competitors: Axon (2026, G32). DJI is our partner (loaded). Motorola Solutions exhibited in 2026; icetana AI & SoftBank Robotics (2026).

Loader results: 1 new edition (2024), 2025 dated, 1 account presence (kept), 2 partner presences, 6 sessions with 7 speakers, 5 details (Pending review), 1 agenda check. 0 skips.

## 5. Secutech (Messe Frankfurt (HK) Ltd, Taiwan Branch), new series "Secutech" `35300e56` (TW)

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 | 24 to 26 Apr 2024 (25th edition) | Taipei Nangang Exhibition Centre | `47199977` (organiser release, 2 Nov 2023, page text), `eb53e178` (opening release) |
| 2025 | 7 to 9 May 2025 | Taipei Nangang Exhibition Centre | `8a62b422` (release of 2 Dec 2024) |
| 2026 | 22 to 24 Apr 2026 (27th edition) | Taipei Nangang Exhibition Center | `c899b25a` (press release list: "from 22 – 24 April 2026"), `d9331f1a` (opening release) |
| 2027 | 21 to 23 Apr 2027 | Taipei Nangang Exhibition Center, Hall 1 | `a400a3df` (home) |

- Cadence annual, by editions (2024 to 2027; "The 27th edition of Secutech opens today", `d9331f1a`). Details (venue, organiser, website) loaded Pending review.
- The organiser's other Secutech shows (India, Vietnam, Thailand) are batch 13; not loaded here.
- Exhibitors: the Messe Frankfurt exhibitor search points to secutech.com's own list, which now shows only the 2027 edition (first page, Taiwanese firms, `0f21eb1f`); the 2024 to 2026 lists are not archived. The matcher found none of our accounts or partners on the saved Secutech pages; no presence rows.
- Agenda: not proven. The releases describe themes and zones only ("Critical Infrastructure Security Applications" zone in 2026; "Drone implementation, IOT deployment, AI image recognition" as market background in 2024); no session titles with speakers were saved. No agenda check set.
- Competitors: none seen on the saved pages (no drone maker named).
- Loader results: new series, 4 editions, 7 details, cadence. 0 skips.

## Priority partners checked by name

On every saved list, programme and the 2026 Expo Seguridad invitations: Genetec (SICUR 2024, Security Exhibition & Conference 2026) and Milestone Systems (Expo Seguridad México 2026) loaded; MSS Security (Security Exhibition & Conference 2025 and 2026 sponsor) was already in the app; Walross Tech not provable (see Expo Seguridad and manual-sources). Titan Protection, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, FS Systems, Fusion Integrated Solutions: none found. DJI loaded at Security Exhibition & Conference 2026.

## Competitors seen (notes only)

- Axon: SICUR 2024 (10G24) and 2026 (10E04); Security Exhibition & Conference 2026 (G32).
- DJI resellers that are not our partners: Aermatica3D (SICUREZZA 2025, "le soluzioni DJI Enterprise"); DJI ENTERPRISE MÉXICO (djistoremexico.com, Expo Seguridad 2023 directory only).
- Other drone firms: TECNO DRON (Expo Seguridad México 2026, booth 1727). No Skydio, BRINC or Flock Safety on any saved list.

## Loader results (all dry runs clean before writing)

- New series: SICUREZZA, Expo Seguridad Monterrey, Secutech. New editions: SICUR 2024, SICUREZZA 2025, Expo Seguridad México 2024, Expo Seguridad Monterrey 2027, Security Exhibition & Conference 2024, Secutech 2024 to 2027 (10). Dated: Expo Seguridad México 2026, Security Exhibition & Conference 2025.
- Account presences (kept): 20 (SICUR 18; Expo Seguridad México 2026 1; Security Exhibition & Conference 2026 1).
- Partner presences: 5 (Genetec 2, Securitas Spain 1, Milestone Systems 1, DJI 1). People: 4 new contacts (3 at Spanish DFR accounts, 1 at Securitas Spain), 4 appearances.
- Sessions: 14 with 20 speakers (SICUR 6, SICUREZZA 2, Security Exhibition & Conference 6). Details: 22 Pending review. Cadence: 3 (SICUR, SICUREZZA, Secutech). Agenda checks: 3 (SICUR 2024, 2026; Security Exhibition & Conference 2026).
- Skips fixed in dry runs: SICUREZZA website row on a Wayback page (dropped), Monterrey venue row (moved to `429b9335`). No skips at write.
- Not evidence (saved, do not use): 10 blank SICUREZZA session pages (`571e9fd1`, `e1feebd2`, `44a5be23`, `f945c8dc`, `99e6e190`, `f6c45edc`, `a42041fc`, `d6b48ce7`, `1364c2e1`, `1070d449`) and their reader saves; `8adde8cb` (2023 Expo Seguridad directory filed under 2024); reader saves that dropped their lists (`dffe9a5f`, `689f7532`, `b6027e59`, `4a74114d`, `9ca98af5`, `1479c60c`, `93ad7037`); `a8b84a1b`, `ea39e03a` (replaced by page-text saves).
- Searches: local Firecrawl, 7 files (`search-01` to `search-07`, about 30 queries); WebSearch 3.
