# Major events batch 10, 23 Nov 2026

Series: Critical Communications World (TCCA, run by MA Exhibitions), BAPCO (UK), PMRExpo (Koelnmesse with PMeV), Emergency Services Show (UK, NEC), The Emergency Tech Show (UK, NEC). Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Since 23 Nov the loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. The app state read before the batch is `app-before.txt`.

## In the app before this batch (read 23 Nov 2026)

- Critical Communications World (BE, annual) `40407de2`: 2025 only (17 to 19 Jun 2025, Brussels; organiser TCCA and ASTRID, venue Brussels Expo; partner ASTRID organiser; 1 appearance). No 2024, 2026 or 2027.
- BAPCO (GB, annual) `bc32e73c`: 2026 (25 to 26 Mar 2026, Coventry; partner Hexagon exhibitor F15; 17 appearances; 2 drone sessions; agenda published), 2027 (23 to 24 Mar 2027, Liverpool; agenda not published). No 2024 or 2025.
- Emergency Services Show (GB, annual) `7e147f10`: 2024 (undated; RNLI and Maritime and Coastguard Agency exhibitors), 2025 (17 to 18 Sep 2025; no rows), 2026 (16 to 17 Sep 2026, NEC; DJI and National Police Air Service presenters; about 45 appearances; 3 drone sessions), 2027 (6 to 7 Oct 2027; organiser Broden Media Ltd; agenda not published).
- The Emergency Tech Show (GB, annual) `2f288819`: 2024 (undated; 13 appearances), 2025 (17 to 18 Sep 2025; 18 appearances), 2026 (16 to 17 Sep 2026; about 45 appearances; 1 DFR session), 2027 (6 to 7 Oct 2027; agenda not published). No presences.
- PMRExpo: no series. Mission Critical Communications Expo (SE) is a different show.

(Progress notes below are written as the work goes.)

## 1. Critical Communications World (TCCA; run by MA Exhibitions, Mark Allen Group), series "Critical Communications World" (joined)

The show moves city each year; it stays one series. TCCA also runs Critical Communications Asia (Hong Kong, new; seen only on a LinkedIn page, not checked, not loaded).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 14 to 16 May 2024 | Dubai, Dubai World Trade Centre | `9ed4d9ed` (Wayback home, Feb 2024: "CCW returns 14th - 16th May 2024 at Dubai World Trade Centre"); programme `85055629` (page text of the Wayback copy of 23 Jun 2024) |
| 2025 (in app) | 17 to 19 Jun 2025 | Brussels, Brussels Expo | programme `f35be027` (page text of the Wayback copy of 13 Sep 2025); exhibitor profiles (Wayback) `ebe73411`, `60267ae9`, `230371d3`, `1441c906`, `faf822db` |
| 2026 (new) | 16 to 18 Jun 2026 | London, ExCeL London | `8c97cdab` (Wayback home, May 2026: "16th-18th June 2026 at the Excel London"), `0f2e2545`; exhibitor list `9b946f43` (229, page text read in Chrome from the organiser's LiveBuzz widget) |
| 2027 (new) | 11 to 13 May 2027 | Amsterdam, RAI Amsterdam | `7f28c4c6`, `3315a254` |

- Cadence annual ("Critical Communications World is the annual global gathering ...", `0f2e2545`). Details (venue, website) Pending review.
- Tooling: the live site (asp.events) loads its exhibitor list in a LiveBuzz widget (shadow DOM, Algolia); our plain and rendered saves hold only the frame (`c73ebf90`, `e2883353`, `2e352f34`, `86647fed`, `b1670e1c`, `0ecd974e` are not evidence). The 2026 list was read in Chrome (229 rows, all loaded on page 1) and saved with `save-pasted.mts` FEED_TEXT (`ccw26-exhibitors-feed.json`). The 2024 and 2025 programmes were saved the same way from the Wayback HTML, because the plain save dropped titles and names (`1f9f6d82`, `de603792`, `236508dd` are not evidence).

Our accounts and partners:
- 2024: partners ASTRID (presenter, "ASTRID's New 4G/5G Radio Network in 2027", Christophe Grégoire new contact, Daniël Haché linked) and Citymesh (Hans Similon, "General Manager - Citymesh Safetydrone", Future Technologies Discussion, linked). Account speakers: Fredrik Ryberg (Swedish Police Authority, new), John Black and Cate Walton (Home Office; Walton new), Ronny Harpe (Swedish Civil Defence Agency, then MSB), José Isidro Torreblanca (Ministry of the Interior, ES, new), Timo Vihervaara (National Police Board, FI, new). No exhibitor list for 2024 is archived; the 130 exhibitor addresses in the Wayback sitemap hold no account or partner of ours.
- 2025: partners ASTRID (exhibitor; organiser row was already in), Citymesh (exhibitor, `230371d3`), Hexagon (exhibitor, `1441c906`); ASTRID speakers Christophe Grégoire (panellist), Marc Jadoul, Jurgen Poels, Christian Mouraux, Nicolas Keukeleire (new contacts). Account speakers: Ruben Vansevenant (Police zone Gent), Fredrik Ryberg (Swedish Police Authority), David Högberg (SOS Alarm), Sofia Enlund, Anders Granath, Sara Olsson (Swedish Civil Defence Agency, as MSB; Granath and Olsson new), Geir Myhre (Norwegian Police Service, new), Hans Petter Naper, Eline Paxal, Geir Ellingsen (Norwegian Directorate for Civil Protection (DSB), new), John Black, Simon Lambert, Richard Badger (Home Office).
- 2026: partner ASTRID (F10); accounts Swedish Civil Defence Agency ("Swedish Civil Defence and Resilience Agency", F10), Police General Headquarters ("Policja Poland", F10), Royal Netherlands Marechaussee (F10); Home Office as host operator (organiser row: "The UK Home Office Emergency Services Network (ESN) are host operator").
- 2027: National Control Room Cooperation (LMS) as co-host (organiser row; "hosted in collaboration with ... de Landelijke Meldkamer Samenwerking"). The Ministry of Justice and Security (NL) is not an account we hold.
- Held, not loaded: "Securitas" 2025 (`faf822db`, French text describing Securitas Technology; Belgian company not named, so not linked to Securitas AB or Securitas Technology); "Federal Police" 2026 (country not stated); "DSB" 2026 (Norwegian DSB or not, not stated); Ministry of Internal Affairs of Serbia, Ministry of the Interior of Lithuania, Latvian MoI Information Centre (not accounts we hold); Janne Hartikainen (Ministry of Interior, Finland, 2024: no job title on the page); Nina Myren (DSB, 2024: country not on the page).

Agenda:
- 2024: published, read in full (Wayback); no session on the ten topics (agenda check 0).
- 2025: drones, public_safety_drones: "Uncrewed Aircraft System (UAS) in Action: Advancing Public Safety Through Technology" (track Future Innovation & How It Effects Critical Communications; chair Sara Olsson, MSB; speaker Terese Manley, NIST PSCR); "Case Study - Putting IoT & UAS Data into Responders Hands with ATAK" (IOT track; Mason Advisory, CritComms Insights, TAK, Mini workgroups). Days are not tied to sessions on the saved page, so no dates. Not loaded: "Managing Massive Amounts of Mission Critical Videos ..." (video services, not analytics or monitoring).
- 2026: programme lived in the event app and LiveBuzz; the speakers widget is now empty and criticalcommsmedia.com answers with a Cloudflare block. No agenda check set (not read).
- 2027: not published.

Competitors and others: no DJI, Skydio, BRINC, Flock Safety or Axon on the 2026 list or in the 2025 sitemap. Drone-related exhibitors 2026: Extreme Fliers (B46). Motorola Solutions (Avigilon's parent) exhibits every year (not a partner row).

Loader results: events 3 new editions (dates set), 13 people new, 5 linked, 18 account appearances, 5 account presences; partner presences 5 (ASTRID 3 incl. the 2024 presenter row, Citymesh 1, Hexagon 1), partner appearances 8; 2 sessions, 6 speakers; 6 details; cadence and 3 agenda checks. 0 skips on write.

## 2. BAPCO (British APCO; site run by MA Exhibitions), series "BAPCO" (joined)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 6 to 7 Mar 2024 | Coventry, Coventry Building Society Arena | programme `f13c7121` (page text of the Wayback copy of 26 Feb 2024: "WHEN Wednesday 6th March 2024 Thursday 7th March 2024"); home `287db24e` |
| 2025 (new) | 5 to 6 Mar 2025 | Coventry, Coventry Building Society Arena | programme `260fc0b3` (Wayback copy of 17 Feb 2025); home `0c1b058c` |
| 2026 (in app) | 25 to 26 Mar 2026 | Coventry | exhibitor list `5b3d2408` (all 11 pages, about 110 exhibitors, page text of the live list) |
| 2027 (in app) | 23 to 24 Mar 2027 | Liverpool Experience Campus | `958f274d`; `2b266e4f` ("2027 exhibitor list coming soon") |

- The live /exhibitors list is the 2026 list: the 2027 list page says "coming soon" and the Wayback copy of 16 Apr 2026 (after the March show) shows the same first page. The page itself names no year.
- 2024 and 2025 exhibitor lists: not proven. Only the first list page is archived; the archived exhibitor profiles (`bd0ff35c`, `dd1e5e42`, `66624f8c`, `cab7eef7`, `4eefbea9`, `fd7465b2`, `b8b37146`) hold only the page frame or the next edition's dates, so they are not evidence.
- Cadence was already annual; details (venue, website) Pending review.

Our accounts and partners:
- 2024: partner Hexagon (presenter: "Be ready for the Unknown Like Never Before With HxGN Connect With Embedded, Assistive AI"; Nick Chorley panellist on the control room panel, Luzius Ammann speaker; both new contacts). Account speakers: Maritime and Coastguard Agency (Matt Leat panellist, Jonathan Mustard, Cheryl Clifford), Humberside Fire and Rescue Service (Daniella Thorpe), Norfolk Constabulary (Simon Megicks, DCC and NPCC lead for Digital Public Contact), Humberside Police (Chris Philpott, 2 sessions), Home Office (John Black, Cate Walton).
- 2025: account speakers Maritime and Coastguard Agency (Cheryl Clifford, Heidi Clevett), Home Office (Cate Walton, John Black, Keith Donnelly, Simon Parr, Kenneth Low), Metropolitan Police Service (Chief Inspector Kennyth Harris, Notting Hill Carnival case study), National Police Chiefs' Council (David Jackson, Next Gen 999 panel), West Midlands Police (Marc Williams, Andi-ESRA AI), Royal National Lifeboat Institution (Sam Prodger, AI for the lifeguard service).
- 2026: Maritime and Coastguard Agency ("HM Coastguard") and National Police Chiefs' Council as exhibitors in the Public Safety User Zone (new rows). Already in the app: Hexagon F15, 17 speakers, 2 drone sessions.
- Not loaded: Matthew Sutcliffe (Humberside FRS, 2024): the app holds "Matt Sutcliffe" and the loader would make a second person; Lewis Lincoln Gordan (NPCC, 2025, no job title); Becca Jones (Home Office asylum programme; not public safety); Richard Evans ("CTO - Cinos & Police Scotland", a supplier's CTO); speakers from Leicestershire FRS, South Central Ambulance, Warwickshire Police, Lancashire Police, NFCC, Welsh Ambulance, Police Digital Service, NHS Ambulance Radio Programme (not Tier 1-2 accounts in the matcher). ESN appears as an exhibitor name only ("ESN Emergency Services Network"), not loaded on the Home Office.

Agenda:
- 2024: published, read; no session on the ten topics (agenda check 0). "Assuring the ESN Air Network" (Simon Peace, QinetiQ, uncrewed aviation engineer) is about the ESN air network.
- 2025: drones, public_safety_drones: "The Use of 5G Drones to Drones to Search Wide Areas and Stream Video/Infrared Footage Over The 5G Network" (Theatre B, Situational Awareness in Public Safety; chair Richard Russell, Affini; speaker Andy Crouch, JET Connectivity). Agenda check 1.
- 2026: already in the app (2 drone sessions). 2027: not published (already set).

Competitors and others: no DJI, Skydio, BRINC, Flock Safety or Axon on the 2026 list; DefendEye P.S.A. and Airbox Systems exhibit; Motorola Solutions is a sponsor.

Loader results: 2 new editions (dates set), 16 people (12 new, 4 linked), 19 appearances, 2 presences; Hexagon presenter 1, 2 new Hexagon contacts and appearances; 1 session, 2 speakers; 4 details; 2 agenda checks. 0 skips on write.

## 3. PMRExpo (Koelnmesse with PMeV), new series "PMRExpo"

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 26 to 28 Nov 2024 | Cologne, Koelnmesse | `c1686e11` (Wayback home, 7 Nov 2024: "The next PMRExpo takes place from 26 to 28 November 2024 in Cologne") |
| 2025 (new) | 25 to 27 Nov 2025 | Cologne | `b2daa90e` (organiser review: "268 Aussteller aus 29 Ländern präsentierten vom 25. bis 27. November auf der PMRExpo 2025"); programme grid `64485849` (page text of the Wayback copy of 9 Nov 2025, one day only) |
| 2026 (new) | 24 to 26 Nov 2026 (opens tomorrow) | Cologne; Summit in Congress-Center North | exhibitor list `8e78914c` (296, read in Chrome from the organiser's directory, all 30 result pages); sessions `cd6dac81`, `b84e1ec7`, `ea3b829b`, `bb5f0cb4`; speakers `0c5b75c0`, `489475cc` |
| 2027 (new) | year only | Cologne | `165e6397` ("Become exhibitor at PMRExpo 2027"; the 2027 registration page gives prices and the early bird date, no show dates) |

- Cadence annual (set when the series was made; not set again with words). Details (website, Summit venue) Pending review.
- Tooling: the new Koelnmesse site renders the exhibitor directory and programme in the browser; plain saves hold only frames (`c1515086`, `3a01e9d4`, `0777172c`, `209d4592` are not evidence). The 2026 list was read in Chrome and saved with `save-pasted.mts` FEED_TEXT (`pmr26-exhibitors-feed.json`, names and stands; country names left out). The 2024 exhibitor list is not archived (the Wayback copy of the 2024 directory is a September 2024 shell).

Our accounts and partners:
- 2026: no SSP, partner or Tier 1-2 account on the exhibitor list (matcher: 0 candidates; DJI, Genetec, Milestone, Hexagon not on it). Speakers from our accounts, all new contacts, verified now: Andre Bartnick (Police Headquarters Bonn, "Chief of the Duisdorf-Bornheim Police Station", tabletop exercise on civil-military cooperation, 25 Nov), Corinna Koch (Police Headquarters Mainz, "Chief of the Worms Police Department", 2 Symposium talks, 25 Nov), Martin Zeidler (Federal Office of Civil Protection and Disaster Assistance, the page's "Federal Office for Civil Protection and Disaster Relief (BBK)", Summit panel on critical infrastructure, 24 Nov).
- Not loaded: Albrecht Broemme ("Honorary President", THW: not a current role); speakers from the NRW Interior Ministry, Rega, DRK Kreisverband Rhein-Sieg, Graubünden Cantonal Police and the police union GdP (not accounts we hold or not checked); "Octave - HxGN Safety & Infrastructure GmbH" (D-020/E-021), now Octave, not our Hexagon partner row (as in the ISC pass).
- 2024 and 2025: no exhibitor or speaker list readable.

Agenda:
- 2026 (event list of 78 read in Chrome): drones, dfr, public_safety_drones "Company presentation: Skyflow Networks GmbH - Initial aerial reconnaissance: Live drone feed directly to the control center" (Connecting Area, 25 Nov 2026, Daniel Hoppe); drones, public_safety_drones "Amadeus Project (Self-sufficient, deployable, drone-based 5G network for first responders)" (Fraunhofer FOKUS); perimeter_critical_infrastructure "Resilience, Digital Sovereignty, and the Protection of Critical Infrastructure" (Summit, 24 Nov 2026; EUTC, 450 MHz Alliance, BBK).
- 2025 (one archived day): counter_drone, perimeter_critical_infrastructure "Passivradar im Einsatz – Drohnenerkennung an kritischen Infrastrukturen"; drones "Das veränderte Kriegsbild – Drohnen als Game Changer am Beispiel der Ukraine". Dates not tied on the saved grid.
- 2024: one archived page of 8 sessions only; no agenda check set. 2027: not published.

Competitors and others (2026 list): Axon Public Safety Germany SE (E-034); Skyflow Network GmbH (A-017, "automatisierte Ersterkundung per Drohne", a drone first-response provider); DroneS Control UG (D-011/D-019); BDBOS (G-031/G-035, not an account we hold). No DJI or DJI reseller.

Loader results: 1 new series, 4 editions (3 dated), 3 new contacts, 3 appearances; 5 sessions, 4 speakers (1 linked to BBK); 5 details; 3 agenda checks. The agenda file was written without a separate dry run (0 skips).

## 4. Emergency Services Show (Broden Media Ltd), series "Emergency Services Show", and 5. The Emergency Tech Show (Broden Media Ltd), series "The Emergency Tech Show"

The two shows are co-located at the NEC Birmingham on the same days and share exhibitors (ETS profile pages show some ESS exhibitors and the reverse). They stay two series, as in the app.

| Edition (both shows) | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 | 18 to 19 Sep 2024 (set now; were undated) | NEC Birmingham, Halls 4 & 5 | `2ab33d4d` (ESS), `c089466c` (ETS): Wayback homes of 4 and 5 Jul 2024, "When Wednesday 18 September 2024 ... Thursday 19 September 2024" |
| 2025 | 17 to 18 Sep 2025 (in app) | NEC Birmingham | exhibitor profiles below |
| 2026 | 16 to 17 Sep 2026 (in app) | NEC Birmingham | exhibitor profiles below |
| 2027 | 6 to 7 Oct 2027 (in app) | NEC Birmingham, Halls 17, 18, 19 | live sites |

- Exhibitor lists: the live lists are the 2027 lists being filled (ESS "100 Results" under a page still titled 2026; ETS "44 Results", titled 2027); the archived full lists exist only as their first page (ESS 2025 had 417 exhibitors, 2026 178 by April; ETS 2025 124). So the exhibitor profiles of each edition were found in the Wayback capture index (profiles captured May to mid September of the show year, before the show: ESS 548, 482, 239; ETS 435, 173, 148 addresses), screened by name, and the candidates saved as page text of the Wayback copy (`ess-ets-profiles-feed.json`, 32 pages; ids in `ess-ets-ids.txt`). Each saved profile names the edition in its page title (2025 and 2026 titles carry the year; 2024 titles are from the 2024 site window).

Our accounts at the Emergency Services Show (exhibitor rows, new, kept):
- 2024: Home Office ("Home Office Immigration Enforcement", 5/S250), West Midlands Fire Service (5/K150), East of England Ambulance Service NHS Trust (5/E240), North West Ambulance Service NHS Trust (5/T212), Mountain Rescue England and Wales (5/R220), South Western Ambulance Service NHS Foundation Trust (5/E229). Already in: RNLI, Maritime and Coastguard Agency.
- 2025: British Transport Police (5/CZ63), West Midlands Ambulance Service University NHS Foundation Trust (5/B190), West Midlands Fire Service (5/L150, 5/N165), West Midlands Police (5/N225, 5/P40), Mountain Rescue England and Wales (5/CZ83), Lowland Rescue ("Association of Lowland Search and Rescue", 5/CZ82).
- 2026: British Transport Police (CZ71), London Fire Brigade ("London Fire Brigade / Phoenix", CZ36), West Midlands Fire Service (W10), Lowland Rescue (CZ26). Already in: DJI presenter (Tech Talks) and National Police Air Service presenter.

Our accounts at The Emergency Tech Show (new, kept):
- 2024: Maritime and Coastguard Agency ("HM Coastguard", Hall 4 / F50, 5/Q226); Lowland Rescue as presenter and Emily Butt ("Head of Drone Search Department - Lowland Rescue", new contact) speaking with Sean McCarry on drones and sonar for missing-person searches.
- 2025: National Police Air Service (4/D35), Home Office ("ESN Home Office", 4/G47).
- 2026: Home Office ("ESN Home Office", K112).

Partners: none proven. "DJI Enterprise" has a stand at ETS 2025 (4/D20) and ESS 2026 (V90), but both profiles say "Distributed by Midwich" and give Midwich Limited's address in Diss, so the stand is the distributor's (Midwich is not a partner row); not loaded as DJI. The ESS 2026 DJI presenter row already in the app (Tech Talks session "brought to you by DJI") was left as it was. No other partner (Genetec, Milestone, Hexagon, Dedrone, Unitree, the dock makers, the priority partners) among the screened profile addresses.

Not loaded: "Safer Travel Partnership" (2024 address west-midlands-police: a partnership, not West Midlands Police); "Home Office Emergency Services Network" ETS 2024 profile (the Wayback copy returned HTTP 429 every time); RNLI 2025 (address not found in the 2025 window); ESS 2025 "Drone hour" session page (not archived).

Agenda (sessions kept):
- ETS 2024 (all session addresses read from the archived programme sitemap; agenda check 4): "Future gazing: what's next for drones in the blue lights?" (18 Sep, Tech Main Stage; Keith Bennett, College of Policing; Tim Murrell, National Fire Chiefs Council); "How to adopt emerging technology in the search for missing people" (18 Sep; Lowland Rescue, drones and sonar); "Drone-enhanced EMS — When every second counts" (18 Sep, Tech Hub; Everdrone and KSS air ambulance; drone_autonomy); "How the CAELUS digital twin is being used to explore drone-enabled emergency delivery of defibrillators" (19 Sep; University of Strathclyde, Scottish Ambulance Service).
- ETS 2025 (sitemap read; agenda check 1): "Beyond our sight and why drone innovations are vital for frontline response" (18 Sep 2025, Emergency Tech Leaders' Stage; Imperial College, Coventry University, Civil Aviation Authority).
- ETS 2026: 1 DFR session already in the app; not re-read, no check set. ESS 2024 and 2025: programme sitemaps read, but the only drone page (ESS 2025 "Drone hour") is not archived and the 2024 sitemap capture is a stub, so no ESS agenda check was set. ESS 2026: already set (3 drone sessions). 2027: not published (already set).

Competitors and others: Axon Public Safety (ESS and ETS 2024, Microsoft Partner Pavilion and 4/D94; Axon Public Safety UK 2025); Everdrone (drone-delivered medical supplies, ETS 2024 4/C105, 2025 4/D80; also seen on the ESS site 2024); Midwich as the DJI distributor (ETS 2025, ESS 2026); Flock Mobility (ETS 2025 Tech Launchpad, 4/A90; not Flock Safety); Norfolk Drone Training Academy, Drone Control, Drone Rules, iDroneImages (exhibitor addresses only, not saved). No Skydio or BRINC seen.

Loader results: 2024 dates set on both series; 20 exhibitor presences and 1 presenter presence; 1 new contact and appearance (Emily Butt); 5 sessions, 12 speakers (3 linked to our accounts, 2 to people); 2 agenda checks. 0 skips on write.

## Priority partners checked by name

On every saved list and programme (CCW 2026 list and 2024/2025 sitemaps and programmes, BAPCO 2026 list and 2024/2025 programmes, PMRExpo 2026 list and speakers, ESS/ETS profile indexes): Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none found. Citymesh and ASTRID (priority) are loaded at CCW. DJI checked by hand on every list: only the Midwich-run "DJI Enterprise" stands at ETS 2025 and ESS 2026.

## Pages saved that are not evidence

CCW frames `c73ebf90`, `e2883353`, `2e352f34`, `86647fed`, `b1670e1c`, `0ecd974e`, `1f9f6d82`, `de603792`, `236508dd`, `2146c977`, `60267ae9` (copy of `ebe73411`); BAPCO profile frames `bd0ff35c`, `dd1e5e42`, `66624f8c`, `cab7eef7`, `4eefbea9`, `fd7465b2`, `b8b37146`; PMRExpo frames `c1515086`, `3a01e9d4`, `0777172c`, `209d4592`, `7fc7148c` (replaced by the rendered `cd6dac81`), `8cffe3f8`, `d17a479d`.

## Searches and tools

Local Firecrawl web search: `search-01.txt` to `search-03.txt` (14 queries). No WebSearch or WebFetch. Wayback capture index used for critical-communications-world.com, bapco-show.co.uk, pmrexpo.com, emergencyuk.com and emergencytechshow.com. Chrome (read only, no login) used to read the CCW 2026 LiveBuzz exhibitor list, the PMRExpo 2026 exhibitor directory, event list and speaker list; every row loaded from them is on a saved page.
