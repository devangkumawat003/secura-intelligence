# Ireland: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/ie-roster.json` (175 accounts, 47 current people). Loader data: `ie-events.json`, `ie-events-2.json`; dry runs and write outputs of both batches in `ie-load.txt` (also split as `ie-load-dry.txt`, `ie-load-dry-b.txt`, `ie-load-write.txt`, `ie-load-dry-2.txt`, `ie-load-write-2.txt`); saved pages: `ie-picks-1.tsv` to `ie-picks-7.tsv` with `ie-save-1.txt` to `ie-save-7.txt`, and two council PDFs read in full through `pdf-save.mts` (`ie-save-pdf-1.txt`); searches: `ie-search-1.txt` to `ie-search-10.txt`, all in `docs/research/logs/events-2026-11-18/`. Feed: `research:ie:events`, pages saved with AUTO_READ=0. Northern Ireland belongs to the GB run and is left out here.

Totals loaded through the app: 14 event editions in 10 series, 31 people (28 new, 3 existing contacts linked: Marian Coakley, Dermot Brannigan, Sheila Broderick), 39 appearances (23 speaker, 11 panellist of which 9 moderators or session chairs, 3 organiser, 2 attendee), 5 account presences (4 delegation, 1 exhibitor), 25 of our accounts present. Nothing was skipped at write time. One CHECK came up in the dry run ("European EMS Congress 2027" would have joined "European Police Congress", score 0.64); it is a different event, so it was renamed to the page's other name, "EMS Europe Congress", and the next dry run was clean.

Already in the app from the international run (`docs/research/eu/events.md`): Aerial Cities 2025 in Dublin with Dublin Fire Brigade (Teresa Hudson), An Garda Síochána (Sean McCarthy) and Dublin City Council (Veronica Mariti Sesoko, Thomas Curran, Malachy Bradley), and Aerial Cities 2026 with Dublin City Council. The UK events loaded by the GB run (Emergency Services Show 2026, Emergency Tech Show 2024 to 2026, International Security Expo) name no Irish public body; the only "Ireland" hits there are company sales titles (HAIX, Marsh, Hexagon, Userful).

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Chief Fire Officers' Association (CFOA) Annual Conference and Fire Technology Exhibition | CFOA, hosted by one fire service each year (Meath 2024, Galway 2025, Sligo 2026) | Yearly, May | Trim 2024, Galway (Salthill) 2025, Sligo 2026 | Chief fire officers and senior fire officers of every local authority, NDFEM, councils; about 400 delegates and 150 exhibitors | 2024 (8 to 9 May), 2025 (7 to 8 May), 2026 (6 to 7 May) | `0d19289d`, `28f66293` (2024); `05fde422`, `b9fe9647`, `092e6f55`, `76c626ee`, `f8eefe9a`, `84e4398a` (2025); `bac9f5f8`, `c0b26eb5`, `63afb6ab`, `c403a9db` (2026); `4f744af5`, `6f5a5515` (list of conferences) |
| Civil Defence Officers Association (CDOA) annual conference and trade show | CDOA, hosted by one Civil Defence unit (Kilkenny 2024, Galway 2025, Meath 2026) | Yearly, November | Kilkenny 2024, Galway 2025, Trim 2026 | Civil Defence Officers, volunteers, Department of Defence; about 200 to 226 delegates and 33 traders (2024) | 2024 (5 to 7 Nov), 2025 (no date on the page), 2026 (4 to 5 Nov) | `6584225e`, `f613bf6c`, `41af66d1` (2024); `3fb13298` (2025); `18e0675a`, `76b6ab62` (2026); `87565e48` (2022, not loaded) |
| All Island Disaster Risk Reduction Conference | Office of Emergency Planning, Department of Defence, with the Shared Island unit | Yearly, spring or November | 2024 not stated; Dundalk 2026 | Strategic emergency managers north and south | 2024 (7 to 8 Nov), 2026 (29 to 30 Apr) | `8c2031cb`, `b1ad347d` (2024); `7cd616bf` (2026); `15f986ad` (2022, not loaded) |
| Elevated Thinking: Drones for a Changing Ireland | Drone Space | Yearly, October | IADT, Dún Laoghaire | Drone operators, public bodies, emergency services, state security | 2026 (9 Oct) | `e0e6add9`, `ef69240f` |
| POA Conference (78th Annual Delegate Conference) | Prison Officers Association | Yearly, May | Galway 2025 | Prison officers; Minister for Justice and Irish Prison Service leadership attend; drone drops into prisons were a main theme | 2025 (1 May) | `dc69abf1` |
| EMS Europe Congress | EMS Europe, hosted in partnership with the National Ambulance Service | Every second year | Killarney 2027 | Paramedics, EMS leaders, dispatch, HEMS | 2027 announced (13 to 15 Apr) | `d69e475c` |
| Aviation Convention (AvCon) | Irish Air Corps with TYHub.ie | Yearly, October | Casement Aerodrome, Baldonnel | Students and industry; seminars on drone operations | 2025 (2 Oct); 2026 held 8 Oct (not loaded) | `a1f42d77`, `5116f7be` |
| Cross Border Police Conference | An Garda Síochána with PSNI and the two justice departments | Yearly | Cavan 2026 | Police and customs north and south | 2026 (2 Mar) | `05fc5fff` |
| Strengthening Cross-Border Emergency Medical Services | Order of Malta Ireland | One-off (EU Presidency) | Dublin | EMS and humanitarian organisations in Europe | 2026 (2 Oct) | `09c5c42e` |

Saved but not loaded: SETU "Opportunities for Drones and UAV Industries in Modern Europe" (`310be109`, Carlow, "Wed 20 May", year not stated: only SETU, Radom University and IAA speakers), IAA drone stakeholder forums (`6381fbe5`, dates only), Dublin Tech Week "Drones in public service" workshop (`3d6bed6b`, 27 May 2026, invite only, Dublin City Council presents but no names), Smart Dublin drone webinar 2021 (`2eedc7fc`, too old), NISO Health & Safety Conference 2026 (`1215bb29`, no account of ours), PHECC research conference 2023 (`1e2d0eb5`, too old), Respond 2026 first responder conference (`b44dff7d`, `0a637a66`: NAS named as a speaker organisation but no person), Emergency Services Show 2026 preview (`6700b6d0`), EMSA air surveillance workshop Dublin 2026 (`8b17b08d`: delegates visit the Air Corps; no Irish speaker named; the gov.ie release `43d71c89` saved only its cookie banner), Order of Malta news list (`91806541`), Emergency Services & Military Expo 2026 speakers (`3db9403b`, names by script), Irish Coast Guard magazine article (`eeeb3b62`), Mountain Rescue Ireland conference (`c9f33439`, Irish Examiner 2012, newsletter text only), Louth CE report (`4f512790`, first 15 pages only, the Emergency Management Conference line is further in), NDFEM board report (`91b6b8be`: "The Major Emergency Management (MEM) conference this year will be on 22nd-23rd October" 2025, no programme), Defence Forces magazine (`8e75d076`, already saved), Phoenix STS and Oxygen Care exhibitor pages (`18e0675a` used for the 2026 CDOA edition; `5b2a5760` privacy text only), civildefence.ie news page 5 (`6a1bdd1c`, Civil Defence 75th anniversary event in Maynooth, 20 Sep 2025, no names), Aerial Cities speaker page (`191f3fcb`, Teresa Hudson, already loaded by the international run), Order of Malta fundraiser page (`cafd5199`, wrong page).

## Our accounts at events

Moderators and session chairs are loaded as panellist with topic "moderator: …". "Verified" means the page or the edition is from the last 12 months (CFOA 2026, DRR 2026, Elevated Thinking 2026, EMS Europe Congress 2027, Cross Border Police Conference 2026, Order of Malta 2026).

### CFOA Annual Conference 2026, Sligo (`63afb6ab`, `bac9f5f8`; 8 accounts)

| Account | Person | Title (page words) | Role, topic |
| --- | --- | --- | --- |
| County Sligo Fire Brigade | Marian Coakley (existing contact) | Chief Fire Officer, Sligo Fire Service; Conference Secretary | Organiser: introduction by Conference Secretary |
| Monaghan County Fire Service | Dermot Brannigan (existing contact) | Chief Fire Officer, Monaghan Fire & Civil Protection | Speaker: address by the Chairperson of the CFOA |
| Meath Fire & Rescue Service | Sheila Broderick (existing contact; the programme spells "Shelia") | Chief Fire Officer, Meath County Fire & Rescue Service | Moderator of Session 2; speaker: Women's Fire Service Network update |
| Galway Fire and Rescue Service | Gerry O'Malley | Chief Fire Officer, Galway Fire & Rescue Service | Moderator of Session 1 |
| Waterford Fire Service | Niall Curtin | Chief Fire Officer, Waterford Fire Service | Moderator of Session 3 |
| Clare Fire Service | Adrian Kelly | Chief Fire Officer, Clare County Fire & Rescue Service | Moderator of Session 4 |
| National Directorate for Fire and Emergency Management | Keith Leonard | National Director for Fire and Emergency Management | Speaker: Fire Services in Ireland, a National Directorate perspective |
| Sligo County Council | Dónal Gilroy; Martin Lydon | Cathaoirleach; Chief Executive | Speakers: welcome address; address by the Chief Executive |

### CFOA Annual Conference 2025, Galway (`f8eefe9a`, `05fde422`; 8 accounts)

| Account | Person | Title (page words) | Role, topic |
| --- | --- | --- | --- |
| Galway Fire and Rescue Service | Gerry O'Malley | CFOA Conference Secretary and Chief Fire Officer | Organiser (host fire service) |
| Dublin Fire Brigade | Dennis Keeley (one page spells "Keely") | Chief Fire Officer, Dublin Fire Brigade; CFOA Chairperson | Speaker: opened the conference |
| Clare Fire Service | Adrian Kelly | Chief Fire Officer | Moderator of Session 1 |
| County Sligo Fire Brigade | Marian Coakley (existing contact) | Chief Fire Officer, Sligo County Fire & Rescue Service | Moderator of Session 2 |
| Kilkenny Fire and Rescue Service | John Collins | Chief Fire Officer, Kilkenny County Council Fire & Rescue Service | Moderator of Sessions 3 and 4 |
| National Directorate for Fire and Emergency Management | Keith Leonard | Director, NDFEM | Speaker: national perspective on fire services |
| Galway City Council | Peter Keane; Leonard Cleary | Mayor of Galway City; Chief Executive | Speakers: welcome; address of chief executives |
| Galway County Council | Martina Kinane; Michael Owens | Cathaoirleach; Deputy Chief Executive | Speakers: welcome; address of chief executives |

The galwaycity.ie recap (`092e6f55`) names Uinsinn Finn as Galway County Council's Deputy Chief Executive on the day, where the programme lists Michael Owens; Michael Owens is loaded from the programme. Liam Carroll ("SEO Climate Change and Former A/CFO Carlow Fire and Rescue Service") spoke on climate resilience; his current agency is not stated, so he was left out.

### Other editions

| Event | Account | Person | Title (page words) | Role | Page |
| --- | --- | --- | --- | --- | --- |
| CFOA 2024, Trim | Meath County Council | Tommy Reilly; Kieran Kehoe | Cathaoirleach; Chief Executive | Speakers: opened the conference | `0d19289d` |
| CDOA 2024, Kilkenny | Department of Defence | Jacqui McCrum | Secretary General | Speaker: address at the CDOA dinner ("National Training Seminar") | `f613bf6c` |
| CDOA 2024 | Kilkenny County Council | Michael McCarthy; Lar Power | Cathaoirleach; Chief Executive | Speakers: welcome address | `6584225e` |
| CDOA 2024 | Donegal Civil Defence | (account) | "senior instructors from Donegal Civil Defence" | Delegation | `41af66d1` |
| CDOA 2025, Galway | Galway County Council | David Collins | An Cathaoirleach | Speaker: opened the conference | `3fb13298` |
| CDOA 2025 | Galway City Council | Alan Cheevers | Deputy Mayor | Attendee | `3fb13298` |
| All Island DRR Conference 2024 | Office of Emergency Planning | Margaret Stanley; Kealan McMoreland | Head of Office of Emergency Planning; Risk Management Lead | Speaker, chair of Workshop 4 and closing; panellist Workshop 3 | `8c2031cb` |
| All Island DRR Conference 2024 | National Directorate for Fire and Emergency Management | Keith Leonard | Head of National Directorate for Fire and Emergency Management | Moderator of Workshop 1 (flooding) | `8c2031cb` |
| All Island DRR Conference 2024 | Cork City Council | David Joyce | Director of Service | Panellist, Workshop 1 (flooding) | `8c2031cb` |
| All Island DRR Conference 2024 | Department of Defence | Jacqui McCrum | Secretary General | Speaker: opening address | `8c2031cb` |
| All Island DRR Conference 2026, Dundalk | Department of Defence; Office of Emergency Planning | Jacqui McCrum; Kealan McMoreland | Secretary General; Head of the Office of Emergency Planning | Speakers | `7cd616bf` |
| Elevated Thinking 2026, Dún Laoghaire | Defence Forces | Stephen Donovan | Capt., Irish Defence Forces (Advanced FPV Drone Operator) | Speaker: current threats, future threats and the battlefront | `ef69240f`, `e0e6add9` |
| POA Conference 2025, Galway | Irish Prison Service | Caron McCaffrey | Director General | Attendee, with "her officials from IPS" (delegation) | `dc69abf1` |
| EMS Europe Congress 2027, Killarney | National Ambulance Service | Cathal O'Donnell | Clinical Director | Organiser (welcome message; congress hosted with NAS) | `d69e475c` |
| AvCon 2025, Baldonnel | Air Corps | Rory O'Connor | General Officer Commanding the Irish Air Corps | Speaker: welcome; account exhibitor ("aircraft displays from the Irish Air Corps") | `5116f7be` |
| Cross Border Police Conference 2026, Cavan | An Garda Síochána | Justin Kelly | Garda Commissioner | Speaker: opened the conference; account delegation | `05fc5fff` |
| Cross Border Police Conference 2026 | Revenue Commissioners | (account) | "Irish Revenue Customs" | Delegation | `05fc5fff` |
| Strengthening Cross-Border Emergency Medical Services 2026, Dublin | Order of Malta Ireland | Brian Coote | National Director of the Order of Malta Ambulance Corp in Ireland | Moderator (led the discussions) | `09c5c42e` |

Top events by our accounts present: CFOA 2026 (8), CFOA 2025 (8), All Island DRR Conference 2024 (4), CDOA 2024 (3), CDOA 2025 (2), All Island DRR Conference 2026 (2), Cross Border Police Conference 2026 (2). Aerial Cities 2025 (3 Irish accounts) was loaded by the international run.

Drone people worth noting: Capt. Stephen Donovan (Defence Forces, FPV drone operator, Elevated Thinking 2026). The CFOA and CDOA conferences are where every chief fire officer and Civil Defence Officer meets once a year; drone vendors demo there (DroneControl with SquareOne.ie and DJI Enterprise kit at CDOA 2026, `76b6ab62`; Munster Drone Services on Facebook). The POA Conference 2025 address spent a full section on drone drops into prisons. For DFR, the strongest Irish rooms are CFOA (May) and CDOA (November), then Aerial Cities.

## Data notes

- CFOA editions sit in one series: the 2025 and 2024 names ("Chief Fire Officers' Association annual conference", "Annual Chief Fire Officers' Association Conference") were loaded with `"join": true` onto the 2026 name, because the pages name the same event in different words. CDOA (three names) and the DRR conference (two names) were joined the same way.
- The CFOA 2025 draft programme (`84e4398a`) lists Sheila Broderick as chair of Session 4; the final timetable (`f8eefe9a`) lists John Collins. The final one was loaded.
- Dennis Keeley: loaded as "Dennis Keeley" from the CFOA timetable; emergency-services.ie and clareherald.com spell "Keely".
- The CDOA 2025 date is not stated on the saved page (Galway County Council's December 2025 report). The CDOA 2024 dates differ between pages (5 to 7 Nov on civildefence.ie, 6 to 8 Nov in Donegal's annual report); the civildefence.ie dates were used.
- Organisers are not loaded as account presences (the loader has no organiser role for accounts): Galway Fire and Rescue Service hosted CFOA 2025, Sligo Fire Service CFOA 2026, Meath County Council CFOA 2024; Kilkenny Civil Defence hosted CDOA 2024, Meath Civil Defence CDOA 2026; the Office of Emergency Planning hosts the DRR conference; the National Ambulance Service co-hosts EMS Europe Congress 2027; Order of Malta Ireland hosted its 2026 conference.

## Not found

- Events checked with no account of ours named on a savable page: Emergency Management Conference Ireland 2025 (the NDFEM MEM conference, Trim, 22 to 23 Oct 2025: Facebook only), the Civil Defence Officers Association conference speakers 2025 and 2026 (Facebook only), Emergency Services & Military Expo 2026 (names load by script), SETU drone conference 2026, IAA drone stakeholder forums, Dublin Tech Week drone workshop 2026, National Search & Rescue Drone Conference (Waterford Marine SAR, Facebook only), Respond 2025 and 2026, PHECC research conferences, IAEM ASM 2025 and 2026 (emergency medicine), AILG and LAMA conferences (councillor training, no drone content found), Garda Representative Association and AGSI delegate conferences (only the minister's speech), EMSA air surveillance workshop 2026, Mountain Rescue Ireland conference (only a 2012 page), Irish Coast Guard events (Facebook and X only), Dublin Airport and port security events (none found), Irish Red Cross IHL conference 2025 (no drone or emergency content).
- Reverse searches (Firecrawl, 22 queries) for Teresa Hudson, Rob Howell, Greg Dwyer, Nicola Graham, Niall Ferns, Derek Flanagan, Imelda Bardon, Claire Grogan, Kay Kennington, Alan Smyth, Darren McGough, Shane Quinn, Tom Brosnan, Keith Harrison, Cathal Daly, Amanda Driscoll, Brian Fleming, Bernadette Scroope, Paul McMahon and David Spillett found no 2024 to 2026 event appearance with the agency on the page, beyond Aerial Cities 2025 (Teresa Hudson, already loaded). Most hits were LinkedIn, tenders or unit news. Of the 47 roster contacts, 3 were found at events (Coakley, Brannigan, Broderick, all at CFOA); the other chief fire officers in the roster attend CFOA as members, but the programmes name only the chairs and speakers.
- Accounts with no event found: the 21 Garda divisions and 5 regions (only the Commissioner and the force as a whole), Garda Air Support Unit, all 13 prisons except through the Irish Prison Service, all 9 airports and airport groups, all 7 ports, Irish Coast Guard, the mountain and cave rescue teams, Community Rescue Boats Ireland, Coillte, NPWS, Inland Fisheries Ireland, EPA, HSE, Irish Red Cross, Naval Service, Army, Military Police Corps, Garda National Immigration Bureau, and the Civil Defence units other than Donegal (CDOA delegates are not named on any savable page).

## Competitors and vendors

No Skydio, BRINC, Flock Safety or Axon exhibitor was found at an Irish event. Drone and tech vendors seen: DroneControl (CTO Ross Feehan) with SquareOne.ie and DJI Enterprise demos at CDOA 2026 (`76b6ab62`); Munster Drone Services (DJI dealer) at CDOA 2026 (Facebook only); Phoenix STS and Oxygen Care (rescue and medical kit) at CDOA 2026; FireServiceRota, S-GARD, Innovction Solutions, HAAS Alert, Higuard, Hunter Apparel and Gartan at CFOA 2025 and 2026 (tech talks on the programmes; FlexManager, Mallon Technology and Lindab also named themselves as CFOA exhibitors in search results, pages not saved); SLiNK-TECH, Aviotix, Veon Forestry, Farmhand and UspaceAero at Elevated Thinking 2026.

## Manual sources

Added to `docs/research/ie/manual-sources.md` rows 19 to 26: the CDOA 2025 and 2026 speaker lists (Facebook), the Emergency Management Conference Ireland 2025 programme (Facebook only), the National Search & Rescue Drone Conference (Facebook), DFB hosting a future CFOA conference (Facebook), Irish Coast Guard event posts (Facebook and X; the gov.ie EMSA release saved only a cookie banner), the Emergency Services & Military Expo 2026 speaker list (script), the CFOA 2024 programme link, and the Irish Times article of 9 Nov 2025 on emergency drones (paywall).

## Searches run

74 Firecrawl searches (`web-search.mts`, 10 batches, all in English: about 40 event searches, 22 person reverse searches, 12 agency reverse searches; one query, "Garda Síochána drone unit conference Dublin 2026 speaker", hung and returned nothing). No Irish-language searches: none of the event pages found uses Irish for the event name, and the agencies publish event news in English. No WebSearch or WebFetch. 57 page saves tried: 56 new pages saved (54 through `save-web-picks.mts`, 2 council PDFs read in full through `pdf-save.mts`), 1 already saved (Defence Forces magazine), none failed; 2 saved pages are empty shells (gov.ie cookie banner `43d71c89`, Oxygen Care privacy text `5b2a5760`).
