# Major events batch 2, 23 Nov 2026

Series: Intersec (Dubai), Intersec Saudi Arabia, Intersec Europe (Messe Frankfurt), Security Essen (Messe Essen), Perimeter Protection (NürnbergMesse). Method: `docs/research/major-events/BRIEF.md`. Page ids are the first 8 characters. Presences and appearances are written Pending review; sessions are kept.

Files: loader inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`.

## In the app before this batch (read 23 Nov 2026)

- Intersec (AE): 2024 (no dates; Milestone presence), 2026 (12 to 14 Jan 2026, Dubai; Milestone, Avigilon, Genetec), 2027 (12 to 14 Jan 2027). No 2025 edition.
- Intersec Saudi Arabia (SA): 2025 (no dates; Milestone), 2026 (16 to 18 Nov 2026, Riyadh; one delegation row), 2027 (no dates).
- Security Essen (DE): 2024 (17 to 20 Sep 2024; 2 drone speakers), 2026 (22 to 25 Sep 2026; 3 partner presences, 2 speakers, 1 session), 2028 (19 to 22 Sep 2028).
- Perimeter Protection (DE): 2025 (14 to 16 Jan 2025), 2027 (19 to 21 Jan 2027; Hexagon (Qognify), Solectric and one more partner). The edition url is a baulinks.de press page, not the organiser's.
- Intersec Europe: not in the app.


## Tooling note

Messe Frankfurt's exhibitor search is a script page: our plain fetch saves a readable shell (title only), so `save-web-picks.mts` never reaches its Firecrawl fallback. `scripts/research/save-rendered-picks.mts` (new, research script; same picks format) renders the page with the local Firecrawl and a script wait, then saves it through the same `saveRenderedWebSource` path openAndSave uses. Messe Frankfurt's exhibitor API is not in the Wayback Machine for Intersec, so past exhibitor lists cannot be read; only the live list is.

## 1. Intersec (Messe Frankfurt Middle East), series "Intersec" (renamed "Intersec Global" for 2027; kept in this series)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 | 16 to 18 Jan 2024 (set now; was undated) | Dubai World Trade Centre | `77ec4872`, `90ef9b36`, `46722d36` (organiser press releases) |
| 2025 (new) | 14 to 16 Jan 2025 | Dubai World Trade Centre | `b914f504` ("The 2025 edition takes place from 14-16 January", set with set-edition-dates), `96a62147` |
| 2026 | 12 to 14 Jan 2026 (already in app) | Dubai World Trade Centre | `10ffc733` |
| 2027 | 12 to 14 Jan 2027 (already in app) | Dubai World Trade Centre | `b4056614`, `fc34814d` |

- The live exhibitor search (`fd65599a` … `0f3ae56d`, 7 pages of 90, about 560 companies) is headed "Exhibitors & products at Intersec 2026", but every exhibitor detail page is titled "Exhibitor Intersec Global 2027", the image paths carry the 2027 event number and the product groups are the 2027 five domains. It is the 2027 list; presences from it are on 2027.
- Accounts: Johnson Controls International plc (group; the exhibitor is "Johnson Controls-Thorn Security Ltd", UK): 2024 sponsor ("Johnson Controls Limited and Motorola Solutions UK Ltd (Commercial Security)", `90ef9b36`); 2025 presenter (fire suppression presentations 14 to 16 January, `13f64253`, JCI's own page); 2026 exhibitor, stand S1, C19 (`e75bde28`, Security On Screen interview, Wayback); 2027 exhibitor, S2 C24 (`91f89376`).
- Partners: Genetec 2024 (opening tour visited its stand, `46722d36`) and 2027 (`9f1467e7`, 2 booths, numbers not shown); Milestone Systems 2027 ("Milestone Systems Middle East", 2 C24, `4c2d30ac`); Aeronex 2027 (Aero Nex FZCO, "the sales platform for DJI ENTERPRISE in the Middle East", 3 B12, `8e6eaea5`). Already in the app before: Milestone 2024 and 2026, Genetec 2026, Avigilon 2026.
- Speakers from our accounts (Intersec Policing Conference 2025, `e3108e09`): Scott Chilton, Chief Constable, Hampshire & Isle of Wight Constabulary (Hampshire Constabulary); Mike Lattanzio, Chief Digital and Information Officer, Thames Valley Police; Olav Skard, Head of National Cyber Crime Centre, Kripos (Norwegian Police Service). All new contacts, not verified (page older than 12 months).
- Agenda:
  - 2024 drones, counter_drone: "Counter Drone Workshop" at the Drone & Anti Drone Zone (Ido Bar Oz, workshop leader) `77ec4872`, `6eea8524`.
  - 2025 drones, dfr, public_safety_drones, drone_autonomy: "Panel: Drones and safe communities …" 16 Jan 2025 (Richard Boden, Murzilli Consulting; Royal Malaysia Police; City of Madison Police Department; HIDTA) `e3108e09`.
  - 2025 perimeter_critical_infrastructure: "Panel Discussion: Defending Critical Infrastructure from Hybrid Threats …" 14 Jan 2025 `7201f9d3`.
  - 2026 remote_monitoring: "Panel Discussion: Smarter Surveillance, Safer Outcomes" and "Presentation: Unifying the Operations Landscape …" (Control Room Innovation Theatre, 13 Jan 2026) `f215b9e5`. The 2026 Fire & Rescue agenda had no drone session.
  - 2027: conference names only, no agenda yet. Agenda checks set for all four editions.
- Competitors and resellers (2027 list): XDRON Trading L.L.C ("the authorised DJI Distributor based in UAE"), a DJI reseller that is not our partner. No Skydio, BRINC, Flock or Axon on the list. D-Fend Solutions (counter-drone) named as a 2024 exhibitor in `90ef9b36`.
- Not loaded: Securiton AG (Swiss, "belongs to the Swiss Securitas Group"): not Securitas AB, and not our partner row "Securiton" (DE), a different company of the group; Motorola Solutions UK Ltd (Avigilon brand; not a partner row of its own); Dubai Civil Defence (matched "Civil Defence (IE)" by name only); 2024 to 2026 exhibitor lists (script pages, not archived).

## 2. Intersec Saudi Arabia (Messe Frankfurt Saudi Arabia, with 1st Arabia), series "Intersec Saudi Arabia"

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 1 to 3 Oct 2024 | Riyadh International Convention and Exhibition Centre (RICEC) | `00d5ba1c`, `63674c6d`, `9e611d55` (organiser press releases, Wayback copies: the live site fails the certificate check) |
| 2025 | 29 Sep to 1 Oct 2025 (set now; set-edition-dates, "from 29 September to 1 October") | RICEC | `d38c927f`, `c04ba920` |
| 2026 | **postponed**: "originally planned for 16-18 November 2026" | was Riyadh Front Exhibition & Conference Center | `df20f258` (19 Oct 2026 release), `98d95e90` |
| 2027 | "Our next show will be in October 2027. Dates will be announced shortly." Year only | Riyadh Front | `3088fd17` |

- **Needs the owner:** the app's 2026 edition still shows 16 to 18 Nov 2026 with status "past" and one delegation row (pending review). The show did not take place. No loader or RPC sets an edition to "cancelled", so it was left as is.
- The 2024 recap (`508c9f70`) announced 2025 as "30 September until 2 October 2025"; the later 2025 pages give 29 September to 1 October, which is what was loaded.
- Partners: Genetec 2024, Hall 1, Stand E-12 (`b1b682aa`, Genetec's release on Zawya). Milestone 2025 was already in the app. The 2026 announcement names "Genetic" and Saudi Sicli (partner) among expected exhibitors (`98d95e90`); not loaded: the edition was postponed and "Genetic" is not Genetec's name.
- Accounts: Matt Sutcliffe, Assistant Chief Fire Officer, Humberside Fire and Rescue Service, spoke at the 2025 Fire Protection Summit (`c04ba920`; existing contact, appearance added).
- Agenda: 2024 drones, security_drones: "Drones: The Vanguard of Modern Security" (Scott Henderson, The Drone Centre) `9e611d55`. No agenda page is archived; the press releases name sessions. 2025: no drone session named. 2027: not published. Agenda checks set for 2024, 2025, 2027.
- Not proven: any exhibitor list for 2024 or 2025 (the old exhibitor directory at exhibitor.intersec-ksa.com shows 2022; the post-show report PDF failed the certificate check and Firecrawl). No competitors seen on the saved pages.

## 3. Intersec Europe (Messe Frankfurt), new series "Intersec Europe"

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2027 (first edition, new) | 14 to 16 Sep 2027 | Frankfurt am Main, Frankfurt exhibition grounds (Hall 8) | `5e58d44d` (home), `a3fed2ff` (launch release, 14 Oct 2026), `bf56b5ad` (exhibitor information), `5db5650e` (profile) |

- The Phase 1 list gave "6-8 April 2027"; the organiser's site and launch release now say 14 to 16 September 2027. Only the September dates were loaded.
- No 2024 to 2026 editions: it is a new show.
- Who: no exhibitor list yet. Launch exhibitors named: Abus, Assa Abloy, Axis Communications, Dormakaba, ECO Schulte, GEZE, Hodapp, NSC, Salto, Winkhaus. None is an account or partner of ours; no competitor named.
- Agenda: a conference is announced, no programme yet (agenda check set "not published"). The product areas include "Perimeter protection" and "Video surveillance and analytics".

## 4. Security Essen (Messe Essen), series "Security Essen" (biennial)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 | 17 to 20 Sep 2024 (already in app; venue added) | Essen, Messe Essen | `07962277` ("Security Essen will be held at Messe Essen from September 17 to 20, 2024") |
| 2026 | 22 to 25 Sep 2026 (already in app) | Essen, Messe Essen | `d609ac2f`, `a4513ec3`, `7afa53a1` |
| 2028 | 19 to 22 Sep 2028 (already in app) | Messe Essen | `55a4167f` |

No 2025 or 2027 edition: the fair is every two years.

- 2026 exhibitor list: all 26 pages of "Exhibitor list 2026" saved rendered (`se26-list-ids.txt`, about 520 exhibitors; plain saves of the same pages were empty shells and are not evidence). Matched:
  - Accounts: Johnson Controls International plc (group; "Johnson Controls", Hall 6, Stand 6B36, `90baafa4`); Johanniter Accident Assistance ("Johanniter-Unfall-Hilfe e.V. Landesverband NRW", main stand Hall 5, Stand 5F29, and Hall FG2, Stand FG-02, `90baafa4`).
  - Partners already in the app for 2026: Genetec (Hall 8, 8C13), Milestone Systems ("Milestone Systems Germany GmbH", Hall 5, 5A17), Securiton ("Securiton GmbH", Hall 7, 7F12). Nothing new to add.
  - Dropped: "MSS Security GmbH" (German, not our priority partner MSS Security of Australia); "Securitas Technology GmbH" (German company, not our US or BE Securitas Technology accounts); "Verisure Deutschland GmbH" (not one of our Verisure accounts); "City of Berlin" and "Civil Defence"/"Civil Protection" (menu words).
- 2024 exhibitors: the live list is 2026; the Wayback Machine holds 2024 exhibitor profile pages from the same "Ausstellerliste" (captured March to September 2024, before the September show; the pages give no year or stand). Saved and loaded as 2024 exhibitors: Genetec `4759d8ab`, Milestone Systems ("Milestone Systems Germany GmbH") `3ef83022`, Hexagon ("HEXAGON HxGN Safety & Infrastructure GmbH") `47d7b4cb`, Dedrone ("Dedrone GmbH") `c1b42f1e`, Securiton ("Securiton Deutschland") `0189d8c4`. About 600 profile addresses were checked by name; no SSP account of ours among them.
- Speakers from partners: Gerd Kupferer, Bereichsleiter, Securiton Deutschland GmbH (chair of BDSW's drone committee): 2024 ("Gefahr erkannt. Gefahr gebannt! Bedrohungen aus der dritten Dimension", `67c8e964`) and 2026 ("The Power of Integration - Drohnendetektion und Robotik im gemeinsamen Lagebild", `3bcdf599`); new contact at Securiton. Droniq's Jan-Eric Putze (2024) and Alexander Tummes (2024, 2026) were already in the app; their sessions now link to them.
- Agenda (European Drone Conference, run by BDSW's drone committee with Messe Essen):
  - 2024 (1. Europäische Drohnen-Fachtagung, 19 to 20 Sep, Forum Hall 7, `67c8e964`): drones, security_drones "Der Einsatz von Drohnen-Technologie in Deutschland" (Cornelius Toussaint, CONDOR Gruppe); drones "Planung von BVLOS-Flügen" (Dr. Klaus Scho, Germandrones); counter_drone "Drohnenabwehr als Teil von Sicherheitsdienstleistungen Perspektiven der EU-Ebene"; counter_drone "A Standard for C-UAS – DIN 5452-9 …" (Torsten Kretschmann); drones "Drohnen und Luftraum, eine perfekte Symbiose?" (Jan-Eric Putze, Droniq). Talks whose titles are split in the PDF (U-ROB's automated drone solutions for plant security, DB Sicherheit's UAV use, Kupferer's talk, Maslaton, GS-Foundation) were not loaded as sessions.
  - 2026 (II. Europäische Drohnen-Fachtagung, 23 to 24 Sep, Forum Hall 5, `3bcdf599`): 10 sessions. drones, drone_autonomy, security_drones, perimeter_critical_infrastructure "Automatisierte Drohnenlösungen für den effizienten Perimeterschutz …" (Jörg Renter, "Leitung Dock & Detektion", U-ROB GmbH); drones, security_drones, perimeter_critical_infrastructure "Einsatz von UAS zum Schutz der kritischen Infrastruktur"; counter_drone talks by Securiton (Kupferer), kretsch.norm (Kretschmann), German Business Protection (André Danner) and the European Commission (Valerio Liberatori, "EU Action Plan on Drone and Counter-Drone Security"); drones talks by BDSW/CONDOR (Toussaint), Droniq (Tummes), CoESS (Alexander Frank), Germandrones (Scho). The Blaulichtforum drone panel was already in the app. The new KRITIS-Forum (25 Sep 2026) programme was not read.
  - 2028: not published. Agenda checks set for 2024, 2026, 2028.
- Competitors and drone companies: U-ROB GmbH (dock-based security drones; speaker 2024 and 2026; not an account or partner of ours), 2026 exhibitors DEEP Robotics, Drone Flight GmbH, Security Robotics Development & Solutions GmbH; 2024 profiles Drone Flight Company, Globe UAV GmbH. No Skydio, BRINC, Flock, Axon or DJI reseller seen.
- Not loaded: Thomas Stieff (Bundeskriminalamt, 2024 "Tag der Banken und Sparkassen"): the page gives no job title, so no contact was made.

## 5. Perimeter Protection (NürnbergMesse), series "Perimeter Protection" (every two years)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 | 14 to 16 Jan 2025 (already in app) | Nürnberg, Exhibition Centre Nuremberg | session pages `c4455238` and others (dates on each session) |
| 2027 | 19 to 21 Jan 2027 (already in app) | Nürnberg | `6ad5b03a` (home) |

No 2024 or 2026 edition: the fair runs in odd years. The 2025 edition still carries a baulinks.de press page as its address; its website detail is the organiser's site (kept).

- 2025 exhibitors (organiser's exhibitor profiles in the Wayback Machine, captured August 2024 to January 2025, rendered; 262 profile addresses checked by name):
  - Partners: Genetec ("Genetec Deutschland GmbH", Halle 1 / 1-523, `54426c28`); Hexagon ("Hexagon (Qognify GmbH)", Halle 2 / 2-104, `31088e93`); Securiton ("Securiton GmbH Alarm- und Sicherheitssysteme", Halle 2 / 2-302, `922adb86`); Solectric ("Solectric GmbH", Halle 2 / 2-712, `9ca092e2`).
  - Speaker from a partner: Patrick Sielski, Vertrieb Sicherheits Speziallösungen, Securiton Deutschland ("Bedrohung aus der dritten Dimension", 15 Jan 2025, `77c58012`); new contact at Securiton.
  - No SSP or Tier 1-2 DFR account of ours among the 2025 exhibitors or speakers.
- 2027: the app already holds Hexagon (Qognify) 2-104, Solectric 2-114 (from a pasted list) and Securiton stand 302 (Securiton's own page). Hexagon and Securiton have the same stands as in 2025; Solectric's differs. The live 2027 exhibitor search (176 exhibitors) shows 10 at a time and cannot be paged by address, so it was not read in full.
- Agenda (Fachforum 2025, Halle 2 / 2-622; 44 session pages, 23 loaded, all with date, speaker and organisation):
  - Drones and security drones: "Automatische Perimeterüberwachung mit Drohnen" (TRD Solutions); "Einsatzmöglichkeiten der automatisch fliegenden Drohne …" and "Kamera am Seil - Vorteile von kabelgebundenen Drohnen" (GFT Sicherheit); "Perimeter-Inspektion neu definiert …" (HHLA Sky); "Drohnen aus der Ferne steuern - Überwachung aus der Zentrale" (Globe UAV; also remote_monitoring); "Drohneneinsatz an sensibler Infrastruktur" (TenneT); "Werkschutz in der dritten Dimension …" (UAV DACH); "Rechtliche Rahmenbedingungen für den Betrieb von UAS im Werksschutz"; panel "Perimeterschutz: Herausforderungen und Chancen durch Drohnentechnologie" (esc Aerospace, Carl-Cranz-Gesellschaft, UAV DACH); "Sind Drohnen ein neues Risiko …" (VZM).
  - docked_drones, drone_autonomy, public_safety_drones: "RescueBee: Autonomes Drohnenhangarsystem für Perimeterschutz und BOS-Einsätze" (MINITMASTERS GmbH, Björn Steiger Stiftung), 14 Jan 2025.
  - counter_drone: Securiton (Sielski), Telespazio (DIDIT), Hensoldt (ELYSION), Walaris, BDEW (450detect), Freistaat Bayern (legal), Henry J. Bauer (legal), Verband für Sicherheitstechnik (airspace below 300 m).
  - ai_video_analytics, perimeter_critical_infrastructure: "KI in der Perimetersicherung" (plan e), "Video-Revolution am Perimeter …" (Dallmeier); perimeter_critical_infrastructure: "Geländesicherheit 2.0 …" (Axis), "Das Kritis-Dachgesetz …" (NBS / VfS).
  - 2027: no session list yet. Agenda checks set for 2025 (19 drone sessions) and 2027 (not published).
- Competitors and drone companies at 2025: U-ROB GmbH (exhibitor, Halle 2 / 2-305, `756b3f9a`), Ascento AG (security robots), Nimo Drone Security BV, Globe UAV, HHLA Sky, MINITMASTERS (RescueBee hangar), Hensoldt, Walaris, Telespazio. No Skydio, BRINC, Flock, Axon or DJI reseller seen.

## Priority partners

Checked by name on every saved list and programme: Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security (only the German namesake "MSS Security GmbH" at Security Essen 2026), FS Systems, Fusion Integrated Solutions: none found. Genetec and Milestone Systems are loaded above.

## Pages saved that are not evidence

- `0e5d70e5` (Intersec exhibitor search, plain save: title only).
- The 26 plain saves of the Security Essen 2026 exhibitor list (119 characters each); the rendered saves in `se26-list-ids.txt` replace them.
- The 28 plain saves of the Perimeter Protection 2025 session and profile pages in `save-de-pp25.txt` (menu text, no title or speaker); the rendered saves in `pp25-all-ids.txt` replace them.
- `4b2024ba` (Johnson Controls' Intersec 2026 page: menu only), `ddcc331c` (Johnson Controls' Intersec page with no year).

## Loader results

Every dry run was fixed before writing; every write had 0 skips.

- Events: Intersec 2025 (new edition), Intersec Saudi Arabia 2024 (new edition), Intersec Europe (new series) 2027.
- Account presences (kept): 6 (Johnson Controls at Intersec 2024 sponsor, 2025 presenter, 2026 and 2027 exhibitor and at Security Essen 2026; Johanniter Accident Assistance at Security Essen 2026).
- Partner presences (kept): 14 (Intersec: Genetec 2024 and 2027, Milestone 2027, Aeronex 2027; Intersec Saudi Arabia: Genetec 2024; Security Essen 2024: Genetec, Milestone, Hexagon, Dedrone, Securiton; Perimeter Protection 2025: Genetec, Hexagon, Securiton, Solectric).
- People: 5 new contacts (Scott Chilton, Mike Lattanzio, Olav Skard, Gerd Kupferer, Patrick Sielski), 1 linked (Matt Sutcliffe); 7 appearances.
- Sessions: 44 with 56 speakers (Intersec 5, Intersec Saudi Arabia 1, Security Essen 15, Perimeter Protection 23); all topics accepted, including the three S-local-110 topics.
- Edition details: 14 (Pending review); dates set: Intersec 2024 and 2025, Intersec Saudi Arabia 2024 and 2025, Intersec Europe 2027.
- Agenda checks: 13.
- Dry-run skips fixed: Intersec session titles and tracks not in the saved text (used the press release and no track); a website detail on a Wayback page (dropped); an agenda row before its sessions (loaded after); Thomas Stieff (BKA) dropped because the page gives no job title.

## Searches

Local Firecrawl web search: `search-01.txt` to `search-05.txt`, 27 queries. No WebSearch. The Wayback Machine's capture index was used to find archived exhibitor and session pages.
