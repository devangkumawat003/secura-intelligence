# Major events batch 8, 23 Nov 2026

Series: GPEC (with GPEC digital), INTERSCHUTZ, Eurosatory, Enforce Tac, Security & Policing. Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Since 23 Nov the loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt`.

## In the app before this batch (read 23 Nov 2026)

- GPEC (DE, biennial) `dff1401c`: 2026 (20 to 22 May 2026, Leipzig; THW presenter, Milestone Systems and Securiton exhibitors, 3 speakers), 2028 (Leipzig, no dates). No 2024 edition. No GPEC digital series.
- INTERSCHUTZ (DE, irregular) `2752fd44`: 2026 (1 to 6 Jun 2026, Hannover; 12 presences, 24 appearances, 1 drone session), 2030 (20 to 25 May 2030).
- Eurosatory (FR, biennial) `fa237c5b`: 2024 (17 to 21 Jun 2024; 4 presences, 2 appearances), 2026 (15 to 19 Jun 2026; 3 presences, 7 appearances), 2028 (19 to 23 Jun 2028).
- Enforce Tac (DE, annual) `00d10083`: 2026 (23 to 25 Feb 2026; Securiton exhibitor and presenter, 1 speaker, 1 session), 2027 (1 to 3 Mar 2027; 2 sessions). No 2024 or 2025 edition.
- Security & Policing: not in the app.


## Tooling notes

- The Wayback Machine was offline ("Temporarily Offline") for much of the session; CDX lookups failed often.
- `securityandpolicing.co.uk` exhibitor directory pages are plain HTML, but our reader drops the list: every page was saved again as the organiser page's text (`save-pasted.mts`). The plain saves in `save-sp-1.txt` (for example `0f6bde26`) hold only the footer and are not evidence.
- The organiser's WordPress media feed (`/wp-json/wp/v2/media?mime_type=application/pdf`) lists the speaker programme PDFs for 2024 and 2025; the 2026 programme was found from the Wayback copy of the programme page (`Speaker-Programme-1302.pdf`) and the same address pattern (`Speaker-Programme-1003.pdf`, the 10 March 2026 version).

## 5. Security & Policing (Home Office JSaRC, with ADS Group), new series "Security & Policing" `d19ed0d8`

Annual (the app set it from the editions). Entry is by Home Office approval only ("Attendance is strictly by Home Office approval, with no general public admission", home page `73a1f793`); everything below is from public pages, nothing behind the visitor portal or the Security & Policing+ app.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 | 12 to 14 Mar 2024 | Farnborough International Exhibition and Conference Centre | `4ad15977`, `d060bc5f` (organiser news); programme PDFs `5f376263`, `3cd1724c`, `a932f76f` |
| 2025 | 11 to 13 Mar 2025 | same | `16997d40` (organiser news), `0d86aadc` (gov.uk invitees); programme PDF `1c32fcfc` |
| 2026 | 10 to 12 Mar 2026 | Farnborough International Exhibition & Conference Centre | `0c757b8b` (gov.uk invitees), `73f3b30f`, `9e93b18d`; exhibitor list, 18 pages as page text (`sp26-list-ids.txt`, `e5c108bf` … `ecfea365`); programme PDF `fea469e4` |
| 2027 | 16 to 18 Mar 2027 | same | home `73a1f793`; exhibitor list so far, 10 pages (`sp27-list-ids.txt`) |

- Details: venue, website and organiser (Home Office, linked to our account), 11 rows, Pending review.
- Exhibitor detail pages saved as page text: Counter-Drones stand `f62636a9`, Convergint `9d3b9a71` (website convergint.com, our account's domain), Mitie Intelligence Services `970c178a`.
- 2024 and 2025 exhibitor lists: not on the organiser's site any more; the 2025 floor plan PDF has stand numbers only. Not proven.

Our accounts and partners (all written kept):
- 2024: Home Office organiser. Speakers: Scott Chilton, Chief Constable, Hampshire Constabulary (chair, Fusion Forum Live Industry Challenge; existing contact); Gavin Stephens, Chair of the NPCC (keynote, UK Police Industry Charter; existing contact); Neil Odin, Chief Fire Officer, "Hampshire Fire & Rescue Service" (loaded on Hampshire & Isle of Wight Fire & Rescue Service; new contact).
- 2025: Home Office organiser. Speakers: Glen Mayhew, ACC, Devon & Cornwall Police; Sami Goldbrom, Group Commander, London Fire Brigade; Alex Murray, NCA (AI and policing keynote); Roman Butko, National Police of Ukraine; Capitaine Cyril Piotrowicz, French Gendarmerie (loaded on National Gendarmerie); Nav Malik, NPCC; Neil Odin (Fire Industry Charter launch).
- 2026: exhibitors Home Office (Innovation Zone and Government Zone stands), National Police Chiefs' Council ("Counter-Drones: Home Office and National Police Chiefs’ Council", Government Zone; run by the Home Office Counter-Drones Unit and the NPCC Counter Drones Unit), National Crime Agency (Science & Technology, Innovation Zone), Convergint Technologies (B112), Mitie Group plc ("Mitie Intelligence Services", D67; group account); partners Genetec (D108), Volatus Aerospace (B171). Speakers: Matt Jukes, Deputy Commissioner, Metropolitan Police Service (keynote; new, verified); Alex Murray (NCA keynote); Martin Mcveigh, Head of Unit, NPCC Counter UAS Team (existing contact); Nav Malik (LEDS panel).
- 2027: Home Office organiser; partner Genetec (B96). No SSP account on the list yet.
- Not loaded: matcher noise ("First Response" category word, "National Police (ES/FR)" inside "National Police Chiefs' Council"); College of Policing, Police Digital Service, Border Force (not accounts we hold, or Tier 3); other Home Office officials (the host's own staff); Alex Woodman, "Chief Fire Officer Alex Woodman (Hertfordshire)" (no service named); Kate Fisher-Stevens, NPCC (name split across a line in the PDF text); ISS Global. The gov.uk invitee lists give countries only.

Agenda (sessions kept; checks set for all four editions):
- 2024: published, read in full, nothing on the ten topics.
- 2025: ai_video_analytics "Criminal Analysis in the Context of War: Development and Application of Video Monitoring and Video Analytics to Combat Crime" (Spotlight Stage, 12 Mar; Roman Butko, National Police of Ukraine). No drone session.
- 2026: counter_drone, drones "An overview of policing’s operational requirement for Counter UAS activity" (Spotlight Stage, 11 Mar; Martin Mcveigh, NPCC); perimeter_critical_infrastructure "From Risk to Resilience: A Whole of Society Approach to State Threats and Critical National Infrastructure" (10 Mar; host Michelle Haslem, Home Office; Serco, ADS, National Preparedness Commission); ai_video_analytics "FuseMambaVD for Safer Streets - violence detection in videos …" (Innovation Zone Stage, 10 Mar; Queen Mary University of London).
- 2027: not published.

Competitors: 2026 Skydio (E64, with "Marlborough Communications Limited / Skydio"), Axon Public Safety UK (D56); 2027 Axon Public Safety UK (D55). Drone and counter-drone firms on the 2026 list: Dronecloud (A97), D-Fend Solutions (D34); 2027 SkyPorts (D114). No DJI, BRINC or Flock Safety.

Loader results: 4 editions (new series); 11 people (8 new, 3 linked), 14 appearances, 8 presences; partners 3 presences; 4 sessions, 6 speakers; 11 details; 4 agenda checks. One dry-run skip fixed (`&` in words: the PDF text keeps `&amp;`).

## 4. Enforce Tac (NürnbergMesse), series "Enforce Tac" `00d10083` (annual, already in the app; 2024 and 2025 added)

Restricted entry ("eine streng zulassungsbeschränkte Fachmesse", organiser's home page). Public pages only.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 26 to 28 Feb 2024 | Exhibition Centre Nuremberg | `8fb791f6` (organiser release), closing report `78a95fcc` |
| 2025 (new) | 24 to 26 Feb 2025 | Exhibition Centre Nuremberg | `1bc1e445` (organiser release), closing report `43bbbe0e`; 6 session pages |
| 2026 | 23 to 25 Feb 2026 (in app) | Messezentrum Nürnberg | closing report `29acac97`; 13 session pages |
| 2027 | 1 to 3 Mar 2027 (in app) | Nürnberg | Securiton exhibitor page `968eb3d7`; 2 session pages |

- Method: the organiser's sitemap (`enforcetac.com/sitemap.xml`) lists every programme page (2023: 42, 2025: 53, 2026: 118, 2027: 42; no 2024 programme) and the 1,178 exhibitor profiles of the current (2027) directory. All 2025 to 2027 session pages were read; the topic pages were saved as the organiser page's text (`save-pasted.mts`, `et-id-url.txt`). Wayback exhibitor profiles carry the edition's dates in their header ("26 - 28 February 2024", "24 - 26 February 2025"), so they prove the edition.
- Details: venue and organiser for 2024 and 2025 (Pending review). Website rows dropped: page-text saves carry a `secura://` address, so the website check refuses them (the series already holds the website).

Our accounts and partners (written kept):
- 2024: partner Securiton ("Securiton Deutschland", Wayback profile of 24 Sep 2023 headed "26 - 28 February 2024", `0bce2628`).
- 2025: partner Securiton (Wayback profile of 4 Oct 2024 headed "24 - 26 February 2025", `fef1f736`; Henry Weinert spoke, see agenda); Bavarian Police delegation ("Bavarian Police Chief Schwald and many VIPs … were also impressed", closing report `43bbbe0e`).
- 2026: already in the app (Securiton exhibitor and presenter). Weinert spoke again.
- 2027: partner Securiton (Hall 7 / Booth 7-109, `968eb3d7`).
- Henry Weinert (Securiton Deutschland) was not made a contact: the pages give no job title. He is a session speaker linked to the Securiton account.
- 2027 directory slugs checked against our partners and SSP accounts: only Securiton. No Tier 1-2 DFR account exhibits (the "International Police Association" and police unions GdP and DPolG are not accounts we hold). No 2024 to 2026 exhibitor list beyond Wayback profiles; profiles for Genetec, Milestone, DJI, Dedrone were not among the captured profile addresses.

Agenda (19 sessions kept; checks set for 2025, 2026, 2027):
- 2025 (6): drones, drone_autonomy "AI-Driven Perception for Drones in GPS-Denied Environments" (24 Feb; Spleenlab); counter_drone "Air traffic safety through effective drone detection and mitigation" (25 Feb); counter_drone, perimeter_critical_infrastructure "Threat from the third dimension" (25 Feb; Henry Weinert, Securiton); drones "Next-generation drones and their possibilities and limitations in the NATO sector" (Stephan G. Humer); **drones, docked_drones, drone_autonomy, ai_video_analytics "AI-based image analysis with edge AI drones in the Mesh network"** (24 Feb; Thomas Zügel; "autonomous drone hangar systems that manage up to six drones per hangar"); counter_drone "Real-Life Counter-Drone Technology" (Sentrycs).
- 2026 (12 added; the app already had the Q&A session and Markus Reisner): counter_drone talks by Rohde & Schwarz (2), Regulus, Securiton (Weinert, "The Power of Integration – Drone Detection and Robotics in Joint Situation Awareness"), Decisive Point Europe panel "Countering Drones", European Defense Tech Hub; drones "Keynote: Modern Drone Warfare" (Colonel Markus Reisner, Austrian Armed Forces), Emqopter (reliable AI for UAVs), Universität der Bundeswehr München panel with Quantum-Systems and Sagio, "DroneVation & Defense" (Shield AI, dForce Technologies); perimeter_critical_infrastructure "KRITIS law – Physical protection" (Verband für Sicherheitstechnik). The app counts 11 drone sessions.
- 2027 (2 added to the 2 already there): "Off the Joystick, On the Trigger" (PYRRHUS; drones in "tactical police teams"); "Persistent Multi-Sensor Surveillance for Critical Infrastructure Protection" (THE MALAMUTE).
- 2024: programme not found (not in the sitemap; Wayback offline). No agenda check set.
- The programme is defence-heavy: no police or fire speaker from our Tier 1-2 accounts on any read page.

Competitors: Axon (2025 Wayback profile "24 - 26 February 2025"; 2027 "Axon Public Safety Germany SE"), Skydio (2025 Wayback profile), DroneShield (2026 profile); drone makers Quantum-Systems (2026, 2027), DroneControl with reseller Beyond Robotics (2025, their own page), Sentrycs, Regulus. No BRINC, Flock or DJI reseller found.

Loader results: 2 editions; 1 account presence (Bavarian Police); 3 partner presences (Securiton 2024, 2025, 2027); 19 sessions, 27 speakers (2 linked to Securiton); 4 details; 3 agenda checks. Skips fixed: website rows on page-text saves (dropped).

## 1. GPEC (EMW Exhibition & Media Wehrstedt), series "GPEC" `dff1401c` (biennial, even years) and new series "GPEC® digital" `7954ef64` (biennial, odd years)

Closed event for authorities only ("Europas größte geschlossene Fachmesse"). GPEC® digital has its own site (gpecdigital.com) and its own exhibitor list, so it is its own series. Cadence of GPEC® digital set biennial from "Die GPEC® digital wird separat jeweils in den ungeraden Zwischenjahren veranstaltet" (`f8ff21be`); the app had guessed annual.

| Series | Edition | Dates | Venue | Pages |
| --- | --- | --- | --- | --- |
| GPEC | 2024 (new) | 6 to 8 May 2024 | Leipziger Messe | `a9f6a726` (Wayback gpec.de, 28 Feb 2024); exhibitor list `2efd4e8b` (470); drone forum `3ddb1eeb` (Wayback gpec.de/drohnen) |
| GPEC | 2026 (in app) | 20 to 22 May 2026 | Leipzig | exhibitor list `52de1612` (about 430); drone forum `1c0def0b`; closing report `9b610953` |
| GPEC | 2028 (in app) | 9 to 11 May 2028 (gpec.de `89426674`; not set, the app has the year only) | Leipzig | |
| GPEC® digital | 2025 (new) | 2 to 3 Apr 2025 | CCL der Leipziger Messe | closing report `f8ff21be`; exhibitor list `31d54147` (169) |
| GPEC® digital | 2027 (new) | 14 to 15 Apr 2027 | CCL, Congress Center der Leipziger Messe | `507c21ab`; exhibitor list so far `4578eb60` |

- The exhibitor lists come from the organiser's own catalogue (fairdesigner.de, linked from gpec.de and gpecdigital.com; event ids GPEC2024, GPEC2026, GPE252025, GPE272027), saved as page text with 500 rows per page (`gpec-list-urls.txt`). The event id is in each saved address.
- Details: venue (4), website (GPEC® digital 2025), organiser (GPEC 2024), Pending review.

Our accounts and partners (written kept):
- GPEC 2024: exhibitors Saxony-Anhalt Police (B70), German Federal Police ("Bundespolizeiakademie", A56), Hesse Police ("Hessisches Polizeipräsidium für Technik (HPT)", J18), THW Regional Association Sachsen, Thüringen (B60); partners DJI ("DJI GmbH", B42), Dedrone ("Dedrone GmbH", FG06), Securiton ("Securiton Deutschland", A02). Speakers: Daniel Hünnekens (Truppführer UL) and Olaf Oettel (Sachbearbeiter Einsatz), THW LV Sachsen/Thüringen, "Drohnen im THW"; Georg Schweizer, Senior Expert MOS, Securiton (new partner contact).
- GPEC 2026: exhibitors German Federal Police ("Bundespolizei", B40 + FG001; the closing report calls it the largest exhibitor, with an underwater drone), Saxony Police ("Polizeiverwaltungsamt | Polizei Sachsen", B86), Saxony-Anhalt Police ("Polizeiinspektion Zentrale Dienste Sachsen-Anhalt", H06), Hesse Police (HPT, D41), Rhineland-Palatinate Police ("Projekt KISPER | Polizei Rheinland-Pfalz", C70), THW (A68). Speaker: Thomas Meyn, Kriminaldirektor, Lower Saxony Police ("DRONE Response Net"; new contact, verified). Already in the app: THW presenter, Milestone Systems and Securiton exhibitors, 3 THW and other speakers.
- GPEC® digital 2025: exhibitors Saxony-Anhalt Police (E01), Hesse Police (HPT / INNOVATION HUB 110, 091), North Rhine-Westphalia Police ("Landesamt für Zentrale Polizeiliche Dienste NRW", 090); partner Securiton (051). Keynote: Marco Tripodi, Attaché, Oberst, Guardia di Finanza (Financial Guard; new contact).
- GPEC® digital 2027: partner Securiton (list still filling).
- Not loaded: Alexander Mois, Polizei Bayern (2024 drone forum speaker; the page gives no job title, so he is a session speaker linked to Bavarian Police, not a contact); Silke Burkhardt, Polizei Berlin (2026 Leitstellenkongress; no title, and the closing report text keeps HTML quote marks); "BriefCam by Milestone" (2026, 2027; a brand of Milestone, not its legal name; Milestone 2026 was already in the app); "Polizeiverwaltungsamt" (2024, no state named); LKA Mecklenburg-Vorpommern project openRISE (not an account we hold); Korean National Police Agency (not an account we hold); police unions and IPA. No SSP account on any list.

Agenda (17 sessions kept; checks set):
- GPEC 2024 Fachforum Drohnen, 7 May 2024 (9): BVLOS for BOS (HHLA Sky); "Welche Anforderungen müssen Drohnen-Systeme für sicherheitsbehördliche Aufgaben (Schwerpunkt Polizei) erfüllen?" (Alexander Mois, Polizei Bayern); LBA on BVLOS; Drohnen im THW (THW LV Sachsen/Thüringen); counter_drone: Riitail, Securiton (Schweizer), ESG, Regulus Cyber, Messer (Third Eye).
- GPEC 2026 Fachforum Drohnen, 20 May 2026 (6): information security for BOS drone use (UAV DACH, SerNet); "Projekt BOSDRA - Drohnen im Polizeieinsatz" (UAV DACH); counter_drone, perimeter_critical_infrastructure HENSOLDT ("Drohnenabwehr für Behörden und KRITIS"); counter_drone DLR; "DRONE Response Net" (Lower Saxony Police); HHLA Sky.
- GPEC® digital 2025 (2, from the closing report): "Drohnen (UAS): BOS-Flugbetrieb mit Drohnen - Detektion und Abwehr fremder und feindlicher UAS"; ai_video_analytics "Foto und Video Intelligence und Sicherung". No session agenda pages read.
- GPEC 2028, GPEC® digital 2027: not published.

Competitors: Axon Public Safety Germany SE (2024 FG06, the same stand as Dedrone; 2026 C35; digital 2025, 007), Skydio, Inc. (2026, H03), DroneShield (2026, digital 2025), Autel Robotics (2024, K31), Quantum-Systems (2026), Motorola Solutions (all). No BRINC, Flock or DJI reseller.

Loader results: 3 editions (GPEC 2024, GPEC® digital 2025 and 2027; 1 new series); 13 account presences; 4 new contacts, 4 appearances; partner presences DJI 1, Dedrone 1, Securiton 3, 1 new partner contact; 17 sessions, 17 speakers; 5 details; cadence 1; 3 agenda checks. Skips fixed: GPEC® digital name (the report writes "GPEC® digital"), partner rows needing the event's own page as second page, one organiser row dropped (words not in the PDF text).

## 2. INTERSCHUTZ (Deutsche Messe), series "INTERSCHUTZ" `2752fd44` (irregular; 2026 and 2030 in the app)

No 2024 or 2025 edition: the fair ran in 2022 and 2026, the next is 20 to 25 May 2030 (both in the app with dates; nothing to add). Deutsche Messe also lists "INTERSCHUTZ Events Worldwide" (AFAC powered by INTERSCHUTZ, REAS powered by INTERSCHUTZ, CIEME China, ADPR Expo Thailand): separately named shows, not loaded here (REAS is queued in G5-1).

- Method: the organiser's exhibitor index (`interschutz.de/en/expo/exhibitor-index/?letter=…`, 1,785 profile addresses, the 2026 list) was checked by name against our partners and accounts; the candidates' profile pages ("INTERSCHUTZ Exhibitor 2026: …", with hall and stand) were saved as page text (`is-urls.txt`). The event search (`/en/adesso-auslieferung/event-search/?search=drone`, `UAV`) gave the drone sessions; each was saved as page text (`is-event-urls.txt`).
- 2026 accounts, new exhibitor rows (kept): Johanniter Accident Assistance ("Johanniter-Unfall-Hilfe", Hall 26 B29 and C29), National Fire Corps ("Italian National Fire & Rescue", Hall 17 B60; Tier 2), Hannover Fire Department (Hall 12 B48, open-air V90), Dortmund Fire Department ("Stadt Dortmund - Feuerwehr", Hall 17 C06), Reutlingen Fire Department (open-air site). Already in the app: Berlin Fire Department, THW, BBK, Malteser, DRK, DLRG, Zurich Protection & Rescue, delegations from Romania, Ukraine and Slovenia.
- 2026 partners: Unitree ("Unitree Robotics", Hall 17 E09; new); DJI was already in the app. No Genetec, Milestone or other partner on the index. No SSP account (Securitas Fire Safety is not an account we hold).
- Agenda 2026 (7 sessions added to the 1 already there; check set, 8 drone sessions): "Air Ops 2.0: From Helicopters to Drones" (Ben Macht, @Fire; Bosch open-air stage, 2 Jun); "Air Operations & UAV in Australia" (INTERSCHUTZ Forum, 3 Jun); drones, ai_video_analytics "Automated Drone Image Analysis and Processing for Civil Protection" (DLR and THW project ADRET; Lucas Angermann, DLR; 5 Jun); "Results of the UAG Training Program" (Command Post, 5 Jun); "Situation Overview in 5 Minutes: How Data Fusion Works in Live Operations" (IMBOS, 2 Jun); "The next era of operational command …" (Eurocommand, 1 Jun); "When Robots Took Action: A Real-World Incident Where Autonomous Systems Made the Difference" (Futurised, 5 Jun). The full daily programme was not read session by session (searched by drone words only).
- Competitors and drone firms on the 2026 index: Motorola Solutions Germany, drone-flight, Drones Control, FireDrone, Lumos Drohnen. No Skydio, BRINC, Flock or Axon on the index.
- Loader results: 5 account presences, 1 partner presence, 7 sessions with 6 speakers, 1 agenda check; 1 dry-run skip fixed (a track not on the page).

## 3. Eurosatory (COGES Events), series "Eurosatory" `fa237c5b` (biennial; 2024, 2026, 2028 in the app)

- Editions, dates and venue (Paris Nord Villepinte) were already in the app for 2024 (17 to 21 Jun), 2026 (15 to 19 Jun) and 2028 (19 to 23 Jun); 2024 and 2026 already hold French state presences (Ministry of the Interior, National Police, National Gendarmerie, Gendarmerie Air Forces Command, GIGN, DGSCGC) and 9 appearances. No edition added.
- Not proven this batch: the 2026 exhibitor catalogue and the conference programme are script apps (catalogue at `eurosatory.finderr.cloud`, event ESY26); our plain fetch saves only the frame and the local Firecrawl render shows only the first 25 exhibitors (no paging without clicks). The 2024 directory found (`eurosatory2024.smallworldlabs.com`) is the USA pavilion only. Flagged in `docs/research/partners/manual-sources.md`. No agenda check set (programmes not read).
- Competitors: AeroVironment in the 2024 USA pavilion (not saved; noted only).

## Priority partners

Checked by name on every saved list and programme, the INTERSCHUTZ index (1,785 profiles) and the Enforce Tac 2027 directory (1,178 profiles): Genetec (Security & Policing 2026 and 2027, loaded) and Milestone Systems (only as "BriefCam by Milestone" at GPEC 2026 and GPEC® digital 2027; not loaded) are the only ones found. Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none. DJI checked by hand (the matcher skips it on some lists): GPEC 2024 (loaded), INTERSCHUTZ 2026 (already in the app).

## Pages saved that are not evidence

- Security & Policing plain saves of the directory pages (ids in `save-sp-1.txt`, for example `0f6bde26`): footer only.
- Eurosatory: nothing saved (script apps).

## Searches

Local Firecrawl web search: `search-01.txt` to `search-06.txt`, 32 queries. No WebSearch. Organiser data used directly: the Security & Policing WordPress feeds (posts, pages, PDF media), the Enforce Tac sitemap, the GPEC fairdesigner catalogue, the INTERSCHUTZ exhibitor index and event search, the Wayback Machine availability API (often offline).

## Loader totals (all dry runs clean before writing; 0 skips on write)

- Editions: 9 new (Security & Policing 2024 to 2027, new series; Enforce Tac 2024, 2025; GPEC 2024; GPEC® digital 2025, 2027, new series).
- Account presences: 27 (Security & Policing 8, Enforce Tac 1, GPEC and GPEC® digital 13, INTERSCHUTZ 5; Tier 1-2 DFR: Home Office, NPCC, NCA, Saxony-Anhalt, Saxony, Hesse, NRW, German Federal Police, Johanniter, National Fire Corps (IT), Bavarian Police; SSP: Convergint Technologies, Mitie Group plc).
- Partner presences: 12 (Genetec 2, Volatus Aerospace 1, Securiton 6, DJI 1, Dedrone 1, Unitree 1); 1 new partner contact (Georg Schweizer, Securiton).
- People: 12 new account contacts, 3 linked; 19 appearances (kept).
- Sessions: 47 with 56 speakers (Security & Policing 4, Enforce Tac 19, GPEC and GPEC® digital 17, INTERSCHUTZ 7).
- Details: 20 (Pending review). Cadence: 1 (GPEC® digital biennial). Agenda checks: 11.
