# Major events batch 9, 23 Nov 2026

Series: XPONENTIAL (AUVSI), XPONENTIAL Europe (Messe Düsseldorf with AUVSI), Commercial UAV Expo (Diversified Communications), Amsterdam Drone Week (RAI Amsterdam; past editions only), DRONERESPONDERS NACON. Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Since 23 Nov the loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. The app state read before the batch is `app-before.txt`.

## In the app before this batch (read 23 Nov 2026)

- AUVSI Xponential (US, annual) `8f73461b`:
  - 2024 (22 to 25 Apr 2024, San Diego; venue, organiser, website): partner Aloft (exhibitor); 1 appearance.
  - 2025 (19 to 22 May 2025, Houston; organiser, website): partners Aloft, uAvionix, Titan Protection (exhibitor, "2605 Titan Protection & Consulting [New Exhibitor]").
  - 2026 (11 to 14 May 2026, Detroit): partners uAvionix, Hollyway, Hextronics, Starling, Hexagon (exhibitors); 3 appearances; 45 sessions; agenda check "programme not saved".
  - 2027 (17 to 20 May 2027, Miami Beach Convention Center): partners Hextronics, Hollyway, Starling, uAvionix (exhibitors); agenda "not published".
- XPONENTIAL Europe (DE, annual) `266e07ad`: 2025 (undated, expected), 2026 (24 to 26 Mar 2026; partners Securiton exhibitor, Droniq presenter; 1 appearance; agenda "programme page 404"), 2027 (16 to 18 Mar 2027, call for speakers).
- Commercial UAV Expo (US, annual) `ad109bd4`: 2024 (undated; Aloft presenter), 2025 (2 to 4 Sep 2025; ExoDrone delegation), 2026 (1 to 3 Sep 2026; Drone Nerds, DJI exhibitors, DJI sponsor; agenda "programme not saved"), 2027 (7 to 9 Sep 2027; 1 session, DRONERESPONDERS Public Safety Summit).
- Amsterdam Drone Week (NL, annual) `a5f810f0`: 2026 (10 to 13 Mar 2026; 1 attendee row Pending review). No 2024 or 2025.
- No series for DRONERESPONDERS NACON.

(Progress notes below are written as the work goes.)

## 1. XPONENTIAL (AUVSI), series "AUVSI Xponential" `8f73461b` (in the app)

The show moves city each year (San Diego, Houston, Detroit, Miami). All four editions were already in the app with dates; nothing new to add on editions.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | 22 to 25 Apr 2024 | San Diego Convention Center | exhibitor list (Wayback event map, 16 Apr 2024, "560 Exhibitors") `9e12ca3a`; conference schedule (Wayback, 25 Apr 2024, "311 Sessions", page text) `2ed4cee3`; speaker list (Wayback) `6fbcce1f` |
| 2025 (in app; venue added) | 19 to 22 May 2025 | Houston, George R. Brown Convention Center (`952ba02e`, Wayback home 14 Mar 2025, page text) | exhibitor list `e03ce92d` (already saved), `c60b5fbf`; Full Conference Program `51ec1328` (page text, 248 sessions) |
| 2026 (in app; venue and organiser added) | 11 to 14 May 2026 | Detroit, Huntington Place (`d55cf4dd`, Wayback home 3 Mar 2026, page text) | exhibitor list `b537d312`, programme `5393e7aa` (both already saved) |
| 2027 (in app) | 17 to 20 May 2027 | Miami Beach Convention Center | exhibitor list `6b178674` (still filling) |

The 2024 site ran on a2z (xponential.org/xponential2024/Public/...); the live 2024 addresses are gone (404), so the Wayback copies were used.

Our accounts and partners (matcher on every list, programme and speaker list; `match-xpo-lists.*`, `match-xpo-2.*`, `match-progs.*`):
- 2024 (new, exhibitors, `9e12ca3a`): Airdata ("AirData UAV 4522"), Hexagon (3944), uAvionix ("uAvionix Corporation 4845"), Unitree ("Unitree Robotics 4417"), Volatus Aerospace ("Volatus Aerospace Corp. 4907"), Drone Nerds (4321). Aloft ("Aloft.ai 3637") was already in the app.
- 2025 (new, exhibitors, `e03ce92d`): Airdata (2608), Hexagon (2715), Hextronics (3405), Involi (3613), MFE Inspection ("MFE Inspection Solutions", 4121), Starling ("Starling Inc", 3305), Volatus Aerospace (MR1). Already in the app: Titan Protection (2605, "Titan Protection & Consulting [New Exhibitor]"), Aloft, uAvionix.
- 2026 and 2027: every partner on the lists was already in the app (2026 uAvionix, Hollyway, Hextronics, Starling, Hexagon; 2027 Hextronics, Hollyway, Starling, uAvionix).
- No SSP account and no Tier 1-2 DFR account on any XPONENTIAL list or programme (the matcher's "State Police", "Ministry of Defence", "Corps" and "Signal" hits are words in other names). The speakers come from US agencies we do not hold (Florida Highway Patrol, Texas DPS, Arlington and Pearland Police, FDNY, Austin Fire).
- Held, not loaded: "Seiler 4402" (2024): the list gives the name only, so it cannot be tied to our partner Seiler (seilerinst.com).
- Priority partners checked by name on all four lists: only Titan Protection (2025, already in the app). Titan is not on the 2024, 2026 or 2027 lists ("Titan Batteries" on 2027 is another company).

Agenda (loaded with load-event-sessions; agenda checks set for 2024, 2025, 2026):
- 2024 (31 sessions, titles and rooms only; the schedule names no speakers): dfr "DRONERESPONDERS Drone as a First Responder (DFR) Workshop" (22 Apr), "Advancing Drone as a First Responder (DFR) Programs ..." and "DFR Programs: Getting the Bang for Your Buck" (23 Apr); docked_drones "Deployment of Drone-In-A-Box Systems for Infrastructure Inspections" (24 Apr); public_safety_drones (Public Safety Town Hall with the FAA, CAL FIRE, disaster response, law enforcement de-escalation, grants and more); counter_drone (8 sessions, including SLTT counter-UAS and the White House C-UAS action plan); drone_autonomy (BVLOS economics, standards, regulation, multiple automated UAS).
- 2025 (38 sessions with 61 speakers): the DRONERESPONDERS track in room 352 D (17 sessions: "Implementing Drone as a First Responder (DFR) ..." with Pearland Police and the FAA, "From DJI to Domestic: Florida's Transition ...", fire and SAR with FDNY and Austin Fire, C-UAS for SLTT agencies, crowd management, TAK); dfr "From Concept to Command: Designing Effective Interfaces for DFR Operations" (Skydio); docked_drones "No Margin for Error: The team that made docked drones reliable and dependable" (Skydio); security_drones "Fully Integrating Small UAS into Event Security"; counter_drone (Dedrone's "Cities of the Future ...", Galaxy Unmanned, University of Arkansas); ai_video_analytics (AI object detection for emergency response; flying for AI in public safety); drone_autonomy (Percepto's remote inspections, Part 108 and BVLOS sessions, Skydio and Dominion Energy). Two FlytBase sessions on docks are left out (ours).
- 2026: 5 added to the sessions already in the app: dfr "UTM as the Foundation for Scaling Drone-as-First-Responder and Urban Delivery Operations" (Oakland County Sheriff deputy), counter_drone and perimeter_critical_infrastructure "From Capitol to Base: Airspace Protection for Critical Infrastructure" and "Securing the Skies: A Risk-Based Playbook for Critical Infrastructure and Section 2209", "UAS Risk Management for Critical Infrastructure" (CISA), drone_autonomy "From Observer to Operator: How AI-Driven Drone Autonomy ...". The agenda check now reads published, 46 drone sessions held for the edition.

Competitors (exhibitor lists): 2024 Skydio (5337), BRINC (4414), Draganfly (3818), Skyfish (4350); 2025 BRINC (2514), Draganfly (2800), Skyfish (3812), plus Skydio and Percepto as speakers; 2026 DroneSense by Versaterm, Motorola Solutions, Ondas Inc., Red Cat, Skyfish, Sunflower Labs Inc.. Flock Safety and Axon (Axon Enterprise) on no list ("Axon Cable Inc" is another company). DJI is on no XPONENTIAL list.

Loader results: 13 partner presences (kept), 74 sessions with 106 speakers, 3 details (Pending review), 3 agenda checks. 0 skips.

## 2. Commercial UAV Expo (Diversified Communications, presented by Commercial UAV News), series "Commercial UAV Expo" `ad109bd4` (in the app)

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (dated now) | 3 to 5 Sep 2024 | Caesars Forum, Las Vegas | organiser recap `32ebd4b4` ("held September 3-5, 2024, at Caesars Forum in Las Vegas", set with set-edition-dates); exhibitor directory, 6 pages of 40 (`ec458df6`, `74ce24a5`, `5839628f`, `7767b28f`, `e42d8fb5`, `8a62097f`; 225 exhibitors, names only, from expouav2024.smallworldlabs.com with `?offset=`) |
| 2025 (in app) | 2 to 4 Sep 2025 | Caesars Forum | exhibitor list with booths `ede07638` (a2z "Commercial UAV Expo 2025: Exhibitors", page text) |
| 2026 (in app) | 1 to 3 Sep 2026 | Caesars Forum | exhibitor list `579fc093` (a2z, page text); event schedule `e8f385d2` (82 sessions); speakers `5f78d4df` |
| 2027 (in app) | 7 to 9 Sep 2027 | Caesars Forum | exhibitor directory `fed87cce` (first exhibitors, with booths) |

Our accounts and partners (matcher `match-cuav.*`, `match-progs.*`):
- 2024 (exhibitors, new): Airdata ("AirData UAV, Inc"), DJI, Drone Nerds ("Drone Nerds Inc"), EuroUSC Italia ("EuroUSC Italia & Flowdron", a shared stand), Hextronics, Multicopter Warehouse, uAvionix ("uAvionix Corporation"), Unitree ("Unitree Robotics"), Volatus Aerospace ("Volatus Aerospace Corp."). Aloft (presenter) was already in the app.
- 2025 (exhibitors, new): Airdata (1117), DJI (401), Drone Nerds (433), Hextronics (1112), Hollyway ("Hollyway Group Pet.,Ltd.", 509), Multicopter Warehouse (632), uAvionix (843). ExoDrone (delegation, from its own blog) was already in the app; ExoDrone is on no saved exhibitor list.
- 2026: Airdata (914) and Hextronics (1527) exhibitors (new); presenters (new; the schedule lists each session's organisations under it, without names): Falcon Unmanned Systems with DJI Enterprise on "1 to Many: Scaling Remote Dock Operations", Nine Ten Drones on the SMS roundtable, Airdata ("Airdata UAV") on the regulatory roundtable. DJI (903, Silver sponsor) and Drone Nerds (831) were already in the app.
- 2027: Airdata (2308) and Drone Nerds (2141), exhibitors (new).
- Held, not loaded: "Seiler GeoDrones" (2024, 2025 booth 1143, 2026): not the name of our partner row "Seiler" (seilerinst.com), and seilerinst.com and seilergeodrones.com refuse our fetch (403), so the link could not be shown. "Drones Plus Robotics" (2024): not the exact name of our partner "Drones Plus".
- No SSP account and no Tier 1-2 DFR account on any list or the 2026 speaker list (the speakers' agencies, such as Alameda County Sheriff's Office, Frederick, Phoenix and Las Vegas Metro police, Sacramento Metropolitan Fire District, are not accounts we hold).
- Priority partners by name: ExoDrone only (2025, already in the app). Titan Protection is not on any list ("Titan Batteries" is another company).

Agenda (24 sessions loaded; agenda check set for 2026):
- 2026 (event schedule read in full, 17 loaded; no days or speaker names on the page): dfr "Scaling the Next Generation of DFR" (Fort Wayne Police Department (ret.), Elk Grove Police Department, Las Vegas Metro Police Department, Menlo Park Fire); docked_drones "1 to Many: Scaling Remote Dock Operations" and "DJI Enterprise Workflows: L3 LiDAR Data Processing & FlightHub 2 Dock Automation"; public_safety_drones (DRONERESPONDERS Program Management Course days 1 and 2, "The State of Public Safety UAS Operations", "Fire Service Drone Operations Across the Country", the Venezuelan earthquake response, "Drones on Demand vs. Drones in Emergencies", "Shared Skies Ahead: Public Safety UAS Training and Standards ..."); counter_drone ("Lessons Learned from FIFA World Cup cUAS Response" parts 1 and 2, Section 2209 statewide CUAS strategy); drone_autonomy (swarms and fleets, BVLOS and UTM, the FAA and EASA keynote). FlytBase's AI session is left out (ours).
- 2025: three DRONERESPONDERS Public Safety Summit sessions named by the organiser's Commercial UAV News (`7598be37`): "Shared Skies: How Public Safety DOTs Are Advancing UAS Integration", "Drones in Disasters—Lessons from the Front Lines", "Airspace Evolution: AAM and the Future of Emergency Response". The full 2025 programme is a script page (conference-program on Wayback holds no sessions; the a2z session pages need a login), so no agenda check was set.
- 2024: the four keynotes named in the organiser's recap (`32ebd4b4`), topic drones. No programme saved, no agenda check.
- 2027: already in the app (DRONERESPONDERS Public Safety Summit).

Competitors (exhibitor lists): 2024 BRINC, Skydio, Teal Drones, Red Cat Holdings, Motorola Solutions; 2025 BRINC, DroneSense, Inc., Red Cat Holdings, Motorola Solutions; 2026 BRINC, Red Cat, TEAL Communications, Inc., Motorola Solutions; DroneSense by Versaterm is named on a 2026 session (UTM and emergency flights); Skydio is on the 2024 list only. DJI resellers that are not our partners: Frontier Precision Unmanned (2024 to 2027; sponsor of the 2024 outdoor demonstrations). No Flock Safety or Axon on any list.

Loader results: 2024 dated; 25 partner presences (22 exhibitor, 3 presenter, kept); 24 sessions; 1 agenda check. 0 skips.

## 3. XPONENTIAL Europe (Messe Düsseldorf with AUVSI), series "XPONENTIAL Europe" `266e07ad` (in the app)

First edition 2025 ("the debut in 2025", `bc1b0ac5`); no 2024 edition.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2025 (dated now) | 18 to 20 Feb 2025 | Düsseldorf | Wayback home 17 Jan 2025, page text `11d11206` ("From February 18-20, 2025, in Düsseldorf"); final press release (DE, Wayback PDF) `85340d80`; exhibitor and visitor quotes (DE, Wayback PDF) `1a1b2ece`; exhibitor index 2025, 10 of 26 letters (C, F, I, L, N, P, Q, T, U, W; Wayback April 2025, page text) `f5923e94` `9866e82a` `45161280` `3910cc7b` `62dc7093` `a6ed9dda` `14171680` `0775f8df` `49125e3f` `29b7a9d6` |
| 2026 (in app; venue and organiser added) | 24 to 26 Mar 2026 | Düsseldorf Exhibition Centre, Hall 1 | security and defence programme release (EN, Wayback PDF) `33836de1`; final report `bc1b0ac5` (already saved; "360 exhibitors from 43 countries") |
| 2027 (in app) | 16 to 18 Mar 2027 | Düsseldorf | exhibitor index 2027 (already saved, first profiles per letter only) |

- The city of Düsseldorf's page (`bfd7e9cc`) gave the same 2025 dates when the fair was announced. The app had cadence "annual"; 2025, 2026 and 2027 run every year, so it was left.
- Details loaded Pending review: 2025 organiser "Messe Düsseldorf GmbH" (`85340d80`), 2026 venue "Düsseldorf Exhibition Centre" (`33836de1`) and organiser (`bc1b0ac5`).

Our accounts and partners (matcher `match-xpe.*`, 40 pages):
- None found on the saved 2025 index letters, the 2026 releases or the 2027 index. Already in the app for 2026: Securiton (stand A39, Hall 1, from Securiton's own page) and Droniq (presenter, page text). The exhibitor index is a script page: the 2026 index on Wayback holds no names, and only 10 letters of the 2025 index were archived, so partners under the other letters (for example D, H, S) cannot be checked for 2025 or 2026.
- No SSP account and no Tier 1-2 DFR account named (the matcher's "City of Berlin" and "Ministry of Defence" hits are company addresses and the British MoD).
- Priority partners: none on the saved pages (the "Milestone" hit is the word milestone).

Agenda (2 sessions loaded):
- 2025: drones, public_safety_drones "DRONERESPONDERS European Public Safety and Emergency Response Forum" (18 to 20 Feb 2025; public safety and police operations, fire service, emergency management; DRONERESPONDERS' own event page `c919b4da`). The final press release also names the European Drone Forum, the XPONENTIAL Europe Conference and the Standards Forum. The 2025 programme overview is a script page (the Wayback copies hold the menu only), so no agenda check was set.
- 2026: drones "Operational and Innovative Security and Defence Perspectives of an Unmanned Environment" (Bundeswehr conference, 25 Mar 2026, Defense Theater, Hall 1). The app's agenda check stays "programme page 404": the full 2026 programme was not read.
- 2027: the conference page names a "Civil Protection and Emergency Response" track ("New for 2027, the track expands significantly into counter-UxS for civil environments", `649da3a7`). Not loaded: the track name is not in the saved page text (only in its address).

Competitors: none of Skydio, BRINC, Flock Safety or Axon on the saved pages. Quantum-Systems GmbH (drone maker) is on the 2025 index; the 2025 quotes PDF names Globe Flight GmbH ("der erste europäische Händler für DJI-Drohnen"), a DJI reseller that is not our partner, as a visitor.

Loader results: 2025 dated; 3 details (Pending review); 2 sessions. 0 skips at write (one 2027 track row dropped in the dry run).

## 4. Amsterdam Drone Week (RAI Amsterdam), series "Amsterdam Drone Week" `a5f810f0` (in the app)

ADW is no longer organised ("While ADW will no longer take place", `5087192a`). Past editions only:

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 16 to 18 Apr 2024 | RAI Amsterdam | Wayback home 26 Feb 2024 (page text, "ADW 16 - 18 APRIL 2024") `7f218679`; organiser recap (Wayback, page text) `0c672d65` ("The sixth edition of Amsterdam Drone Week (ADW), held from April 16 to 18 at RAI Amsterdam") |
| 2025 | not held | | adwworld.com in September 2025 (`57bfd1fc`) gives "ADW 2026 \| 10 - 13 MARCH 2026" as "The next edition" and links the "Recap of ADW 2024"; trade press (drones-magazin.de, search only) says "ADW 2025 postponed to 2026". The 8 to 10 Apr 2025 dates were announced in Sep 2024 (Wayback home) but no 2025 edition took place. Not loaded. |
| 2026 (in app) | 10 to 13 Mar 2026 | RAI Amsterdam | **Needs the owner:** in February 2026 the organiser wrote "ADW has changed course! Join ADW at Intertraffic Amsterdam 2026! ADW is now fully incorporated in Intertraffic Amsterdam" (`1ce22b00`). The 10 to 13 March dates are Intertraffic Amsterdam's. The app's 2026 ADW edition (with one Pending review attendee row from the Noord-Holland executive's agenda, which also says "De Amsterdam Drone Week is geïntegreerd in Intertraffic Amsterdam") is in fact Intertraffic Amsterdam 2026, which is batch G5-15. No loader can remove an edition, so it was left as it is. |

Our accounts and partners:
- 2024: Police Regional Unit Amsterdam, presenter ("The Amsterdam police introduced a specialized drone team during ADW 2024, a first in the Netherlands", `0c672d65`). ADW's own news story on the team (`fe85eef8`) names Adeline van den Berg, "an operational specialist with the Amsterdam police", but does not say she spoke at ADW, so no appearance was loaded.
- No partner, SSP account or other Tier 1-2 DFR account on the saved pages. ADW 2024's exhibitor list and floor plan are script pages (Wayback holds the menus only); the programme's speaker pages on Wayback are single profiles. Not proven.

Agenda 2024 (3 sessions, topic drones, from the recap): "Global Air Mobility Conference" (first edition, with ICAO, EASA, the FAA, the European Commission and the Dutch ministry), and GUTMA's "Making the market function – the small print of data exchange and governance" and "The cyber wall: a cyber-proof UTM industry". The full programme was not saved, so no agenda check was set.

Competitors: none named on the saved pages (the recap names EHANG, Volocopter, Wing For Aid and KPN).

Loader results: 1 new edition (2024, dated), 1 account presence (kept), 2 details (Pending review), 3 sessions. 0 skips.

## 5. DRONERESPONDERS National Public Safety UAS Conference (NACON) (DRONERESPONDERS, a program of AIRT), new series `569fe204` (US)

The organiser's own pages name it "DRONERESPONDERS National Public Safety UAS Conference" (NACON); the 2026 registration post says "National Conference on Public Safety UAS (NACON)" and the 2027 events site "National Leadership Conference". One series under the organiser's main name. The app set the cadence to "annual" on creation (editions 2024 to 2027 each year).

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 12 to 13 Mar 2024 | Busch Gardens, Williamsburg, VA | organiser post `e17bb7a0` ("will be held on March 12 & 13, 2024 at Busch Gardens in Williamsburg VA"); gallery post `c545bd75` (18 Mar 2024, held) |
| 2025 (new) | 11 to 12 Mar 2025 | Busch Gardens Williamsburg (Festhaus) | AIRT event page (Wayback 20 Dec 2024, page text) `62adbe68` ("Tuesday, March 11, 2025", "Wednesday, March 12, 2025") |
| 2026 (new) | 10 to 11 Mar 2026 | Busch Gardens, Williamsburg | organiser event page `eade4f01` ("Mar 10, 2026, 8:00 AM – Mar 11, 2026, 4:00 PM", set with set-edition-dates); registration post `08de39c8`; Wayback droneresponders.org/nacon 25 Jan 2026 `8fc60f7f` |
| 2027 (new) | 16 to 17 Mar 2027 | Main Street Station, Richmond, VA | organiser release on EIN Presswire `fa5a805a` ("will be held March 16-17, 2027"); events page `06723426` |

Details loaded Pending review: venues for all four editions, the 2026 website (https://www.droneresponders.org/nacon) and the 2027 organiser.

Our accounts and partners:
- 2026: Flying Lion (SSP account), delegation ("This year, our team had the opportunity to participate in the DRONERESPONDERS National Public Safety UAS Conference (NACON)", Flying Lion's own page `3b1dd7f4`).
- No partner, Tier 1-2 DFR account or other SSP account on the saved pages. The exhibitor and sponsor lists live on events.droneresponders.org, which saves as an empty page; not proven (manual-sources).

Agenda: not proven. The 2026 registration post gives the outline only ("The conference will be split to cover enabling public safety drones on Day 1 and Counter UAS, detection and grants"); Flying Lion's page lists the discussion themes (DFR programs, drones in real-time crime centers, UTM, standards and training). No session titles with speakers were saved, so no sessions and no agenda check were loaded.

Competitors: none named on the saved pages.

Loader results: new series, 4 editions (all dated), 1 account presence (kept), 6 details (Pending review). 0 skips at write (the 2026 event row moved to `3b1dd7f4` in the dry run because `eade4f01` carries the name only in its title).

## Priority partners checked by name (all series)

Titan Protection: XPONENTIAL 2025 only (2605, already in the app). ExoDrone: Commercial UAV Expo 2025 only (delegation, already in the app). Genetec, Milestone Systems, Walross Tech, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: on none of the saved lists or programmes ("Composite Drone Division (CDD)" at XPONENTIAL 2025 is another company).

## Competitors seen (notes only)

- Skydio: XPONENTIAL 2024 exhibitor (5337); XPONENTIAL 2025 speaker on DFR interfaces and docked drones; Commercial UAV Expo 2024 exhibitor.
- BRINC: XPONENTIAL 2024 (4414) and 2025 (2514); Commercial UAV Expo 2024, 2025 and 2026.
- Flock Safety and Axon: on no saved list or programme.
- Other dock makers and drone firms: Percepto (XPONENTIAL 2025 speaker), Sunflower Labs Inc. and Ondas Inc. (XPONENTIAL 2026), Draganfly, Skyfish, Red Cat, Teal, DroneSense by Versaterm, Motorola Solutions, Quantum-Systems (XPONENTIAL Europe 2025).
- DJI resellers that are not our partners: Frontier Precision Unmanned (Commercial UAV Expo 2024 to 2027), Globe Flight GmbH (XPONENTIAL Europe 2025 visitor).

## Loader results (all dry runs clean before writing)

- New series: DRONERESPONDERS National Public Safety UAS Conference. New editions: Amsterdam Drone Week 2024; NACON 2024 to 2027 (5). Dated: Commercial UAV Expo 2024, XPONENTIAL Europe 2025, NACON 2026.
- Partner presences (kept): 38 (XPONENTIAL 13; Commercial UAV Expo 25, of which 3 presenter).
- Account presences (kept): 2 (Police Regional Unit Amsterdam at ADW 2024, presenter; Flying Lion at NACON 2026, delegation).
- Sessions: 103 with 106 speakers (XPONENTIAL 74, Commercial UAV Expo 24, XPONENTIAL Europe 2, ADW 3). No speaker linked to an account of ours.
- Details: 14 (Pending review). Agenda checks: 4 (XPONENTIAL 2024, 2025, 2026; Commercial UAV Expo 2026).
- Dry-run fixes: XPONENTIAL partner rows needed a second page naming the event (`2ed4cee3`, `952ba02e`); one XPONENTIAL Europe 2027 track row dropped (name not in the saved text); NACON 2026 event row moved to a page with the name in its text.
- Not evidence (saved, do not use): `685e0e6a` (2024 XPONENTIAL schedule, reader save without the list; replaced by `2ed4cee3`), `a696fdeb` and `169ef0b3` (XPONENTIAL Wayback homes, reader saves without the header; replaced by `952ba02e`, `d55cf4dd`), `68213b0c` and `eb4c791d` (CUAV a2z lists, reader saves without names; replaced by `ede07638`, `579fc093`), `6018ce6c` and 9 more XPONENTIAL Europe directory reader saves of 101 characters (replaced by the page-text saves), `f1e7b5c2` and `67023f50` (empty DRONERESPONDERS pages).
- Searches: local Firecrawl 5 files (`search-01` to `search-05`, 13 queries); no WebSearch. The Wayback capture index was used to find the archived XPONENTIAL 2024, XPONENTIAL Europe 2025, ADW and NACON pages.
