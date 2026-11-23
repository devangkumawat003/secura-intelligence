# Major events batch 1, 23 Nov 2026

Series: GSX and the ASIS regional shows, IFSEC (Informa), International Security Expo (Nineteen Group), The Security Event (Nineteen Group). Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Presences and appearances are written Pending review; sessions are kept.

Files: inputs and logs are in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. `gsx26-exhibitor-prescreen.txt` is the GSX 2026 exhibitor directory used only to pick which exhibitor pages to save (not evidence).

## 1. GSX (ASIS International), series "GSX"

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 | 23 to 25 Sep 2024 | Orlando, Orange County Convention Center | `7e60a9f4` (Wayback gsx.org); dates and city were missing before |
| 2025 | 29 Sep to 1 Oct 2025 (already in app) | New Orleans, Ernest N. Morial Convention Center | `9ea79c2e` |
| 2026 | 14 to 16 Sep 2026 (already in app) | Atlanta | `5b7e71a3`, `dd4985bf` |
| 2027 | 20 to 22 Sep 2027 (already in app) | Orlando, Orange County Convention Center | `530efbed` |

Our accounts and partners (exhibitor pages on Map Your Show; booth numbers are not on the saved pages):

- 2024: Allied Universal `d680a863`, Johnson Controls International plc `ad7eb9f8`, GardaWorld (CA group; booths 1259, 1300, 1460) `ab367180`, Prosegur Security (US) `14bcf3dd`, Protos Security `5092c428`, Everon `ff805a21`; partner Genetec `cb3cf619`.
- 2025: GardaWorld `09d39cb7`, Protos Security `67b780e9`, Arrow Security `28f88436`; partner Genetec `663d7011`.
- 2026: Allied Universal `743ddd06`, Arrow Security `f8e04e3a`, Asylon `95563c60`, CBX Solutions `ed8c5fde`, Constellis `c940e4b4`, Convergint Technologies `82166e73`, Everon `3b7ee12f`, GardaWorld `07924f8e`, Johnson Controls `aa10e9da`, LandSkyAI `59d5cbcc`, Prosegur Security `3061bc02`, Protos Security `14c06519`, Securitas Technology `5106e8fb`, Sunstates Security `67491b8a`; partners Genetec `f1fc1612`, Milestone Systems `5278fba4`, Avigilon `f608da4d`.
- Speakers from our accounts: Jake Shild, CEO & Founder, LandSkyAI (2026, drone session) `05274884`; Youssouf Camara, GardaWorld (2026, WorkAxle session) `057a2ff4`.
- Dropped: "Securitas Security Services USA" (not an account we hold; not Securitas Technology), "Cochrane USA ... High Security Perimeter Barriers" (namesake of High Security BE), "Triton Sensors", "Cargo Signal".

Agenda sessions (2026, Map Your Show; about the first 100 of roughly 500 sessions read):
- drones, security_drones, drone_autonomy, remote_monitoring: "How Fully Managed Drone Operations Perform in the Field" (Site Security; Jake Shild, LandSkyAI) `05274884`.
- remote_monitoring: "What Defines a High-Performing SOC? ..." (Threat Intelligence Zone; Larry Gloss, Bold Group & SIS) `7dc26a45`.
- perimeter_critical_infrastructure: "Securing the Perimeter to Protect Students" (School Security Zone) `fa1abb23`.
- ai_video_analytics: "One Platform, Five Departments, Million-Dollar ROI: Enterprise Video Intelligence" (Site Security; OpenEye, Banfield, Meta) `de742dd1`.
- Agenda check set for 2026 (the app holds 6 drone-topic sessions for this edition). 2024 and 2025 catalogues not readable.

Competitors: Skydio `6f653273`, Flock `795129ee`, Axon Enterprise `c4256d77` exhibited at GSX 2026; Axon also had a GSX 2025 exhibitor page (empty shell `f7debbb0`). Others seen: Knightscope (2026 session), SkySafe (2025 exhibitor page title).

## 2. ASIS regional shows (from asisonline.org Global Events, `5b7e71a3`, `d3a30192`, `e6981811`)

| Series | Edition | Dates | City | Pages |
| --- | --- | --- | --- | --- |
| ASIS Europe (new) | 2024 | 20 to 22 Mar 2024 | Vienna | `9680c980` |
| | 2025 | 4 to 6 Mar 2025 | Dublin | `24f716a3` |
| | 2026 | 23 to 25 Mar 2026 | Antwerp | `82c45f6f`, `c5214461` |
| | 2027 | 3 to 5 Mar 2027 | Liverpool | `5b7e71a3` |
| Sub-Saharan Africa Regional Conference (SASCON) (new) | 2025, 2026 | 22 to 23 Jul 2025; 21 to 22 Jul 2026 | Lagos; Cape Town | `d3a30192`, `5b7e71a3` |
| Latin America Caribbean Regional Conference (new) | 2025, 2026 | 25 to 26 Aug 2025; 5 to 6 May 2026 | Mexico City; Sao Paolo | `d3a30192`, `e6981811` (2026 named "ASIS Latin America and Caribbean Integrated Security Congress"; joined) |
| ASIS Asia Pacific Conference (new) | 2026 | 15 to 16 Oct 2026 | not stated | `5b7e71a3` |

- ASIS Europe 2025: Securitas AB sponsor ("headline sponsors ... Securitas, Genetec") `ab4ff963` and exhibitor `36a8ddb2`; partner Genetec sponsor `ab4ff963`, exhibitor `36a8ddb2` and networking-break sponsor on the programme `7557af31`.
- ASIS Europe 2026: Erwin Verstraelen, Vice President Innovation, Port of Antwerp-Bruges (DFR account), opening keynote `82c45f6f`.
- Agenda: ASIS Europe 2025, drones, counter_drone: "The Explosive Drone Threat: A Physical Security Paradigm Shift?" (16:40 to 17:25) `7557af31`.
- Not proven: 2024 editions of SASCON, LAC and Asia Pacific; any ASIS Europe 2024 or 2026 exhibitor list. Security LeadHER, CSO Center and the virtual Insight to Impact are not regional shows and were left out.
- Merge: the loader made "SASCON" and "ASIS Latin America and Caribbean Integrated Security Congress" separate series; both were merged into the 2025 series (`load/merge-write.txt`).

## 3. IFSEC (Informa)

- **IFSEC International:** no edition from 2024. The last IFSEC International was 2023 (the March 2024 site shows "2023 Highlights", `820ae7d9`, `0195f783`). In 2024 IFSEC, FIREX, Safety & Health Expo and Facilities Show became **Anticipate London**, 2 to 4 Dec 2024 (`9c9288cf`), loaded as its own series. Informa retired Anticipate in February 2025 (`14c62908`); a 2025 edition was announced as "not available just yet" (`3718b784`) and never held. ifsecglobal.com now redirects to the retirement notice.
- **IFSEC India** (new, Informa Markets): 2024 year only (`fd525b4a`, "participated in IFSEC India 2024"), 11 to 13 Dec 2025 Bharat Mandapam New Delhi (`93b64a90`), 3 to 5 Dec 2026 Bharat Mandapam (`fd525b4a`). No account of ours on the 2026 exhibitor list (`ba7dbf57`) or the 2025 speakers (`f2916e28`).
  - Agenda 2026 (`a1c16780`): "BPR&D Workshop: Drones for Policing and Public Safety" (drones, public_safety_drones); "Panel Discussion: The Future of National Security: Drones, Defence Technology and Integrated Surveillance" (drones, counter_drone); "Panel Discussion: Eyes in the Sky 2.0: Drones and Counter-Drone Security" (drones, counter_drone, perimeter_critical_infrastructure; it says a 2025 "Eyes in the Sky" session ran, not loaded without its own page); "Panel Discussion: Securing Industrial Infrastructure & Ensuring the Cyber-Physical Trust" (ai_video_analytics, perimeter_critical_infrastructure). Speakers not named on the agenda.
- **IFSEC Bangladesh** (new): 12 to 14 Sep 2024, ICCB Dhaka (`93b64a90`). No later edition found.
- IFSEC Kuala Lumpur and IFSEC Philippines are listed on IFSEC India's site but ifsec.events answers HTTP 530 and no edition from 2024 was found; not loaded. Counter Terror Expo is also listed there as a co-located show; counterterrorexpo.com now redirects to ctinsight.net, so no edition from 2024.

## 4. International Security Expo (Nineteen Group), series "International Security Expo"

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 24 to 25 Sep 2024 | Olympia, London | `9477fd60`; exhibitor list `88d98d1b` (222 stands) |
| 2025 (new) | 30 Sep to 1 Oct 2025 | Olympia, London | `10c87ec8`; list `8025cafd` (225) |
| 2026 | 29 to 30 Sep 2026 (already in app) | Olympia | `21e8921f`; list `660a54ac` ("Exhibitor List 2026", 221) |
| 2027 | 24 to 25 Nov 2027 (already in app, confirmed by the live site) | The Grand Hall, Olympia | `0adf4278` |

- 2024: Mitie Group plc (C30), Constellis (A70/8, SCEG Pavilion), GardaWorld (A70/5, SCEG Pavilion), Orbis Protect Limited (B22), British Transport Police (DFR; Government Zone, A80, A61); partners Hexagon (E8), Dedrone (F50).
- 2025: Mitie (C30), GardaWorld (A70/6), British Transport Police (A90); partner Hexagon (E10).
- 2026: GardaWorld (SCEG Pavilion), British Transport Police (A81, Government Zone).
- Speakers from our accounts: 2024 John Unsworth, Director of Crime & Intelligence, Mitie Security (summit) `040576ba`; Andy Edwards, VP of Strategic Development, GardaWorld (SCEG panel) and Gemma Quirke, COO, Wilson James Ltd (Women in Security panel) `2da346c0`. 2026 Rob Dawson, Director, GardaWorld (SCEG panel) `1d9a53ef`; Bella Humphreys, Corps Security and Peter Harrison, Managing Director, FGH Security `28d8c3eb`.
- Agenda: 2024 "PANEL | Diverse Drone Threats & Effective C-UAS Strategies and Technologies" (Global Counter Terror & Security Summit; Unmanned Airspace, OSL, D-Fend Solutions) drones, counter_drone, perimeter_critical_infrastructure `040576ba`. 2026 "AI-Powered Security: Turning Data into Actionable Intelligence" (Hammer, Seagate) ai_video_analytics `1d9a53ef`. Agenda checks set for 2024 and 2026; 2025 programme not readable. The show has a "Drone & Counter UAV Zone/Trail" and a "Perimeter Protection Zone" every year.
- Organiser's other shows: International Cyber Expo (co-located, cyber only) and International Disaster Response Expo are noted, not loaded. Emergency Services Show (Nineteen Group, NEC) is already in the app. Counter Terror Expo was a Clarion show, not this one's history.
- Competitors: Axon Public Safety Limited 2024 (E62), 2025 (E50), 2026 (E20). Drone and counter-drone exhibitors: DroneShield (2025 C107, 2026 C61), idroneimages (2024, 2025), DRONE BAND (2025, 2026), Star Robotics.
- Dropped: Orbis Operations LLC (not Orbis Protect), Premier Security (menu text).

## 5. The Security Event (Nineteen Group), new series "The Security Event"

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 | 30 Apr to 2 May 2024 | NEC Birmingham | `f7e418b6`; list `3f04a513` (250) |
| 2025 | 8 to 10 Apr 2025 | NEC | `c8d5fe26`; list `6005de08` (250) |
| 2026 | 28 to 30 Apr 2026 | NEC | `93f9c7b3`; list `d7c893c8` (250) |
| 2027 | 27 to 29 Apr 2027 | NEC | `23ffe3ef` (renamed "The Security Event Europe"; kept in this series) |

- 2024: Convergint (5/G20), Orbis Protect (5/N90), British Transport Police (5/Q112); partners Genetec (5/H45), Milestone Systems (5/P75, 5/P80).
- 2025: Johnson Controls (5/P91), Convergint (5/F40), Orbis Protect (5/E90), British Transport Police (5/O117); partners Genetec (5/F40), Milestone (5/H20).
- 2026: Johnson Controls (5/E65), Convergint (5/F40), British Transport Police (5/D142, 5/E145); partner Genetec (5/J10).
- Convergint and Johnson Controls are named without a UK company, so they sit on the group accounts.
- Agenda: the education-programme pages are theatre overviews; the session agendas are on a separate page and were not read. The 2027 page lists a theme "Emerging threats, technology & autonomous security" (drones, counter-UAS); not a session.
- Competitors: Axon Public Safety UK 2024 (5/N110), 2025 (5/J100), 2026 (5/K10).

## Priority partners

Checked by name on every saved list: Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none found. Genetec and Milestone Systems are loaded above. No DJI reseller seen on any list.

## Loader results

All dry runs were clean; every write loaded with 0 skips: events (4 files), 45 account presences, 15 partner presences, 9 people (8 new, 1 linked) with 9 appearances, 56 edition details, 2 date sets, 11 sessions with 12 speakers, 5 agenda checks. Only skips seen in dry runs were fixed before writing: Wayback pages refused as a website source (websites taken only from live pages) and the ASIS Europe 2026 dates, set with `set-edition-dates.mts`.
