# Major events batch G5-24, 24 Nov 2026

Series (already in the app, list.md group 5b, there because a priority partner attends): AAAE Annual Conference (US), ACA Winter Conference (US), AI in Critical Infrastructure (GB), APCO Canada (CA, renamed APCO Canada Annual Conference), AfricaCom (ZA), Annual CITE Conference (US, renamed CITE Annual Conference). Method: `G5-BRIEF.md` and `BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders wrote presences, appearances, sessions and details kept. The matcher ran with `--all`.

Files: loader inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before: `app-before.txt`, `app-before-pages.txt`; after: `app-after.txt`. Read-only helpers: `scripts/research/_tmp_g524_*.mts`.

Search: the self-hosted Firecrawl search was not used (it returns empty results); SearXNG answered with no results (engines suspended). Pages were found with WebSearch, the organisers' own sites, Wayback CDX listings and the cld.bz flipbook shelf, then saved through `save-web-picks.mts`, `save-rendered-picks.mts` (JavaScript pages) or `save-pasted.mts` (pages whose headings or tables Readability drops).

Account scope: the app holds 76 US accounts (all SSP or vendor rows, no US agency), 6 Canadian and 4 South African rows. So the Canadian 9-1-1 centres and police services on the APCO Canada programme, the US airports on the AAAE programmes and the state corrections departments on the ACA programmes are not our accounts. Vendor records the matcher flags as `[dfr]` (Axis, Bosch, Hanwha, Honeywell, Siemens) were not loaded, as in G5-23.

## 1. AAAE Annual Conference, series `c9059a39` (annual)

The American Association of Airport Executives' yearly conference and exposition; it moves city.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024, 96th (new) | 28 Apr to 1 May 2024 ("April 28 - May 1, 2024") | Nashville | aaae.org/aaaebna `6ed9a7b4`, its page text `40fa5797`; exhibitor list `aa490fb3` |
| 2025, 97th (new) | 8 to 10 Jun 2025 | Atlanta, "Georgia World Congress Center" | aaae.org/aaaeatl `8d3adbb8`, page text `6963b543`; exhibitor list `38a5bc00` |
| 2026, 98th (in app) | 3 to 5 May 2026 | Los Angeles, "Los Angeles Convention Center" (added) | `6dfd9921`; exhibitor list `16d31f7a`, sponsor list `8efe3d26` |
| 2027, 99th (in app) | 16 to 18 May 2027 | Phoenix | live events `05379018`; exhibitor list so far `31d373a3` |

Exhibitor lists are the organiser's eShow pages (s2.goeshow.com/aaae/annual/<year>/exhibit_list.cfm).

Partners and accounts (kept):

- Genetec (priority partner), exhibitor: 2024 booth 313, 2025 booth 521, 2026 booth 800, 2027 booth 1132 (2027 also keeps the delegation row from Genetec's events page).
- Dedrone (partner), exhibitor: 2024 booth 231 ("Dedrone"), 2025 booth 214 ("Dedrone by Axon").
- Hexagon (partner), exhibitor 2025 booth 248.
- M.C. Dean (US, SSP), sponsor 2026: "Networking Break with Exhibitors 3:15 - 4 p.m. Sponsored by CDM Smith Inc.; M.C. Dean, Inc."
- Not loaded: ISS North America (2026 booth 248). We hold ISS A/S (DK) and ISS Facility Services Limited (GB), not the US company. Hanwha Vision, Honeywell, Siemens: vendor records. No US airport is our account.

Agenda (sessions kept):

- 2024: counter_drone "Trend Talks Studio: Case Study: Countering Drones at Chicago's Airports" (3:20 to 3:40 p.m.; the page gives no day next to it, so no date). Agenda check: published, 1.
- 2025: no session on the ten topics. Agenda check: published, 0.
- 2026: the D-Fend Solutions counter-drone theatre talk already in the app. Agenda check changed from "not published" to published, 1 (the schedule is on the saved page text `6dfd9921`).

Competitors and counter-drone vendors (notes only): Dedrone by Axon (2025; Axon owns Dedrone, which is also our partner row), D-Fend Solutions (2025 booth 539, 2026 booth 852 and the 2026 talk). No Skydio, BRINC or Flock Safety on the lists.

## 2. ACA Winter Conference, series `6028339c` (annual)

The American Correctional Association's winter conference; it moves city. Source: the ACA program books on the association's own cld.bz shelf (`5b5031d2`, linked from aca.org's Program Book Archive). All pages of the 2024 (202), 2025 (178) and 2026 (155) books were read; the pages that hold our names, the sponsors, the drone sessions and the venues were saved one by one.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 4 to 7 Jan 2024 | National Harbor, "Gaylord National Resort & Convention Center" | shelf `5b5031d2`; book pages `129f9cc4`, `cddb6c68`, `b2954f12`, `02fb57e6`, `a82debb4` |
| 2025 (new) | 10 to 14 Jan 2025 | Orlando, "Orange County Convention Center" | shelf; `e1fd5ec9`, `28ab1044`, `9fe82279`, `62cd6bde`, `c4079856` |
| 2026 (in app) | 5 to 8 Feb 2026 | Long Beach, "Long Beach Convention & Entertainment Center" (added) | `9dba057b`, `8e047b80`, `aba3ab6b`, `2bae5b58` |
| 2027 (in app) | 7 to 10 Jan 2027 | Phoenix | aca.org `9319635c` |

Partners and accounts (kept):

- Allied Universal (US, SSP) as "Allied Universal® Electronic Monitoring" (web address aus.com; "formerly known as Attenti" in 2024): exhibitor and grand prize sponsor in 2024 (booth 803), 2025 (booth 702) and 2026 (booth 1106).
- Securitas Technology (US, SSP), exhibitor 2026 (addendum, booth 237).
- Dedrone (partner), exhibitor 2024 (booth 813).
- Hexagon (partner), exhibitor 2026 (addendum, booth 456).
- Genetec 2027 (booth 1312) was already in the app. Genetec is not in the 2024 to 2026 books.

Agenda (sessions kept):

- 2024: contraband cellphone and mail workshops only. Agenda check: published, 0.
- 2025: the Drone Detection and Deterrence Symposium with Drone Simulation Arena (Saturday 11 January 2025, Room Tangerine 4), loaded as the symposium plus its five parts, all counter_drone: "Counter-UAS System Overview: Understanding the Capabilities and Legal Implications of UAS"; "Operation Skyhawk - How cellphones and Drones are plaguing correctional systems and what you can do to fight back." (Tyrone Oliver, Georgia Dept of Corrections); "Sponsors Presentations/Information Sharing" (Robert Tabbera, Airsight; Bruce Carpenter, Skycope; Yaniv Mendelson, Echodyne); "Drone Simulation Demonstration in a live Flight Arena with Q&A." (also drones); "Detection and Mitigation Technologies" (Jeff Newell, Glenn Davis, Paragon Analysis LLC). 6 sessions, 6 speakers; none of them is our account. Agenda check: published, 6.
- 2026: the counter-drone Special Expert Forum already in the app (Glenn Davis and Jeff Newell, Paragon Analysis). Agenda check changed to published, 1.

Competitors (notes only): Skydio was Gold Partner Sponsor and Creative Kickoff sponsor in 2026 (booth 762). Axon exhibited in 2024 ("Axon Corrections", booth 413) and 2025 ("Axon Enterprise, Inc.", booth 1107). Counter-drone vendors: AirSight (2024 booth 614, 2025 booth 815, 2026 booth 1012), Echodyne and Skycope (2025 symposium sponsors), DroneShield (2026 booth 332), TGR (2025).

## 3. AI in Critical Infrastructure, series `ad9c4f3e`

An Informa event "from the creators of London Tech Week" (LTW365) for energy, water and data-centre leaders. 2026 is the first edition: the organiser's site names only 2026, and no 2024 or 2025 edition was found (London Tech Week 2025 had no event by this name). No next edition is announced. The series stays annual in the app; the owner may want it marked one-off if no 2027 edition appears.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 24 Nov 2026 | "240 Blackfriars Road", London (added); organiser "London Tech Week" (added) | `a8a74f47`, Hafnia `7f3dab00`, speakers `dca13746`, agenda `0d833b9a`, sponsors `b51fd418` |

- Milestone Systems (priority partner): the presenter row was already in the app; added speaker Roland Harwood ("Community & Partnerships", Milestone Systems), linked to his existing contact.
- No other account or partner among the speakers (EDF UK, UK Power Networks, Thames Water, techUK, RTE and others). Sponsor: digiLab.
- Agenda: published, 0 (AI for grids, water and data centres; no drone, video or perimeter session).
- Competitors: none.

## 4. APCO Canada Annual Conference (was "APCO Canada"), series `3b544023` (annual)

Renamed through `rename_event_series`: "APCO Canada" is the association; its event list names the conference "2026 - APCO Canada Annual Conference (Halifax, NS)" (`91e82f02`). The old name is kept as an alias.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 4 to 7 Nov 2024 | Toronto, "Delta Hotels Toronto Airport & Conference Centre" | Wayback copy of apco.ca event 1623535, page text `25469474` |
| 2025 (new) | 10 to 13 Nov 2025 | Niagara Falls, "Sheraton Fallsview Hotel" | Wayback copy of evoque.swoogo.com/apco2025, page text `d44c683f` |
| 2026 (in app) | 16 to 19 Nov 2026 | Halifax, "The Sutton Place Hotel" (added) | `91e82f02`, programme `b68c0906` |
| 2027 (in app) | 15 to 19 Nov 2027 | Vancouver, "Fairmont Hotel Vancouver" (added) | `cfbb0a22` |

- 2025 dates: a January 2024 copy of apco.ca said 25 to 28 Oct 2025; the organiser's 2025 conference site (Nov 2025 copy) says "November 10-13, 2025". The later page was used.
- Partners and accounts: Genetec 2026 (booth 601) was already in the app. Sponsors and exhibitors are logos only (see manual-sources). No Canadian agency on the 2026 programme is our account (Calgary 9-1-1, Niagara Regional Police Service, Regina Police Service, Hamilton Police, Toronto Police, Toronto Paramedic Services, Barrie Fire, E-Comm 911, Nova Scotia Department of Emergency Management).
- Agenda: 2026 published, 0 (9-1-1, NG9-1-1, cybersecurity and wellness). 2024 and 2025 programmes were not saved (the 2025 site now shows 2026), so no agenda check for them.
- Competitors (notes only): Axon speaks twice in 2026 (John Park, "PSAP of the Future: A Connected Vision for Emergency Communications"; Andy Horn, "The AI-Assisted Emergency Communications Center: Beyond the Call"). Motorola Solutions gives four talks.

## 5. AfricaCom, series `8ff4ef90` (annual)

AfricaCom is one of the four anchor events of Informa's Africa Tech Festival at the CTICC ("all four of the festival's anchor events, namely AfricaCom, AfricaTech, AfricaIgnite, and the AI Summit Cape Town", `dde2085f`). The 2027 edition that the 23 Nov work added under the Africa Tech Festival name is on this series (not duplicated). The series keeps the name AfricaCom: the organiser still names AfricaCom as an event, and FS Systems' 2024 presence is at "AfricaCom 2024".

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | 12 to 14 Nov 2024 | "Cape Town International Convention Centre" (added) | FS Systems post `dd317569`; Wayback 2024 list `d57ab8ee` |
| 2025 (new) | 11 to 13 Nov 2025 | Cape Town International Convention Centre | organiser article `dde2085f` |
| 2026 (new) | 17 to 19 Nov 2026 | Cape Town International Convention Centre | sponsors page `d7995003`, Wayback home `79fda84d` |
| 2027 (in app) | 16 to 18 Nov 2027 | CTICC | `80a29af1` |

- Partners and accounts: FS Systems 2024 was already in the app. The 2026 sponsors page names none of ours (telecom, cloud and finance firms). The 2025 list could not be saved (see manual-sources).
- Agenda: not checked. The AfricaCom agenda is a Swapcard planning app; nothing was saved, so no agenda check was set.
- Competitors: none seen.

## 6. CITE Annual Conference (was "Annual CITE Conference"), series `870ad731` (annual)

California IT in Education's yearly conference for K-12 IT staff; not a public-safety show. Renamed to the organiser's own wording ("CITE Annual Conference 2026 | Anaheim", `f4cc88b7`); the old name is kept as an alias.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 19 to 21 Nov 2024 (pre-conference 18 Nov) | San Diego, "Manchester Grand Hyatt & San Diego Convention Center" | Wayback copy of cite.org/annual-conference, `2534c3d4` |
| 2025 (new) | 18 to 20 Nov 2025 (pre-conference 17 Nov) | Sacramento, "Sacramento Convention Center" | Wayback copy `176ae87e`; exhibitor list `26b60616` |
| 2026 (in app) | 17 to 19 Nov 2026 (in app) | Anaheim, "Anaheim Convention Center" (added) | `f4cc88b7`, exhibitor list `3daf9191`, schedule `53574b16` |
| 2027 (in app) | 16 to 17 Nov 2027 | Sacramento | `ad22bb66`, 2027 list so far `13da95d3` |

- The 2024 and 2025 dates were set with `set-edition-dates.mts`: the page gives the year as a heading above "November 19 - 21", which the date checker does not read.
- 2026 dates: the organiser's site says both "November 17‐20, 2026" (footer) and pre-conference Monday 16 November with days to Thursday 19 November; the app's 17 to 19 November was left as is.

Partners and accounts (kept):

- Genetec (priority partner): 2025 exhibitor ("Genetec Inc.- 315"); 2026 (booth 826) was already in the app.
- Milestone Systems (priority partner): exhibitor 2025 (booth 216) and 2026 (booth 486).
- Convergint Technologies (US, SSP): 2025 exhibitor ("Convergint- 926").
- Everon (US, SSP): 2026 exhibitor ("485 Everon Solutions").
- Not loaded: Axis, Bosch, Hanwha Vision, LenelS2 by Honeywell (vendor records). The 2024 list page says it lists the 2023 exhibitors, so it was not used.

Agenda: 2026 published, 0 (K-12 IT, cybersecurity and AI; no drone, camera or video session). 2024 and 2025 programmes were not read.

Competitors (notes only): Verkada exhibited in 2025 (booth 524); Motorola Solutions in 2025 (733) and 2026. No drone company.

## Loader results

- Edition details: 36 rows written kept; 10 new editions (AAAE 2024, 2025; ACA 2024, 2025; APCO 2024, 2025; AfricaCom 2025, 2026; CITE 2024, 2025); 7 editions dated by the details loader. 0 skips.
- Dates and cities (`set-edition-dates.mts`): 8 set (Nashville, Atlanta, National Harbor, Orlando, Toronto, Niagara Falls, San Diego, Sacramento). 0 skips.
- Account presences: 10 (M.C. Dean 1, Allied Universal 6, Securitas Technology 1, Convergint Technologies 1, Everon 1). 0 skips.
- Partner presences: 12 (Genetec 5, Milestone Systems 2, Dedrone 3, Hexagon 2) plus 1 Milestone speaker appearance. 0 skips.
- Sessions: 7 added (AAAE 2024: 1; ACA 2025: 6), 6 speakers. 0 skips.
- Agenda checks: 9 set. 0 skips, 0 count differences.
- Renames: 2 (APCO Canada, Annual CITE Conference).
- Every edition id was checked after the writes (`app-after.txt`): all rows sit on the six series; no new series was made.
