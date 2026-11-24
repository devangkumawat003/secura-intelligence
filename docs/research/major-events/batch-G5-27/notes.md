# Major events batch G5-27, 24 Nov 2026

Series (already in the app, list.md group 5b, in the app because a priority partner attends): GAMEIS Conference (US), GTC Berlin (DE), HEFMA Conference (ZA), IPMI Conference & Expo (US), InCabin.Sensing Europe (DE), NACCU Annual Conference (US). Method: `G5-BRIEF.md` and `BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept. The matcher ran with `--all` (every account, any tier).

Earlier work read first: `docs/research/partners/priority-*-2026-11-22-events.md` (only HEFMA 2024 and 2026, FS Systems) and `docs/research/logs/next-editions-2026-11-23/` (HEFMA listed, nothing loaded). The Genetec, Milestone and FS Systems rows already in the app were kept as they were.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`, organiser lists read from the page HTML in `feed-*.json` (saved with `save-pasted.mts` FEED_TEXT). App state before: `app-before.txt`, `app-before-pages.txt`; after: `app-after.txt`. Read-only helpers: `scripts/research/_tmp_g527_*.mts`.

Search: SearXNG returned nothing (engines suspended or timing out) and the local Firecrawl has no search, so pages were found with WebSearch, the organisers' own menus, eventPower widget links and the Wayback index, then saved through `save-web-picks.mts` or `save-pasted.mts`.

Matcher namesakes dropped on every page: Most (CZ), Navigate (PL), Martin (SK), City of Berlin, Ås Municipality, City of Westminster, Catanzaro, ASTRID (a speaker's first name), Lodge Service International (a hotel name), Milestone Systems (the word "milestone"), Triton Security (Triton Sensors), Signal Security (Signal-Tech), High Security (Medeco High Security Locks), Siemens (Siemens Energy speaker). Axis, Hanwha and Optex are vendor records, not accounts we sell to (same rule as G5-25); not loaded.

## 1. GAMEIS Conference, series `d333c3c4` (annual, Savannah; Georgia Association of Managers of Educational Information Systems, produced by Kinsley Meetings)

**Not a gaming-security show.** GAMEIS is Georgia's K-12 school technology conference ("Georgia's Premier K-12 Tech Conference", `d995d575`). The series name is right; nothing renamed.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 9 to 12 Jul 2024 | Savannah, Savannah Convention Center | sponsor list (Wayback, 14 Jun 2024) `f5cf735f`, sponsors widget `c031b1b0`, agenda `1dfd880b` |
| 2025 (new) | 8 to 11 Jul 2025 | Savannah, Savannah Convention Center | sponsor list (Wayback, 22 May 2025) `58f54189`, sponsors widget `a2baf800` |
| 2026 (in app) | 7 to 10 Jul 2026 | Savannah | sponsor list (Wayback, 20 May 2026) `06b3040b`, exhibitor list `5359c2a8`, full agenda `b42961f7` |
| 2027 (in app) | 6 to 9 Jul 2027 | Savannah (organiser added) | home `d995d575`, sponsors widget `4d51521c` |

- The sponsor and exhibitor lists and the agendas are eventPower widgets embedded in gameis.org. The 2024, 2025 and 2027 sponsor widgets saved normally; the 2026 exhibitor widget and both agendas (the agenda only answers with the gameis.org referrer) were saved as the organiser's page text (`feed-gameis.json`).

Partners (written kept):
- 2026: **Genetec** exhibitor ("Genetec Inc. https://www.genetec.com/ Booth: 607", `5359c2a8`).
- 2027: **Genetec** sponsor, Silver Sponsorship ("Genetec Inc. Booth: 346", `4d51521c`). The delegation row from Genetec's events page was already there.
- 2024 and 2025: Genetec is not on either sponsor list.
- No account of ours and no other partner (Axis Communications, Hanwha Vision, Verkada via Encore and OpenEye exhibit; vendors, not ours).

Agenda: 2024 published, 0; 2026 published, 0 (replaces "not checked"). K-12 IT topics; "Transforming K-12 Security: A Strategic Roadmap for AI-Enhanced Safety Systems" (CDW, 2026) has no video words. 2025: no agenda archived, no check set.

Competitors: none (no Skydio, BRINC, Flock Safety, Axon or DJI reseller).

Loader results: 2 new editions with dates; 7 details; 2 partner presences; 2 agenda checks. 0 skips.

## 2. GTC Berlin, series `da3e6253` (NVIDIA)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 20 to 22 Oct 2026 (in app) | Berlin, STATION-Berlin (venue added; keynote at the Tempodrom) | FAQ `61fce400`, home `40dde7ee` |

- **One edition only.** The FAQ calls it "NVIDIA's premier AI conference in Europe and part of the 2026 GTC event series". No GTC Berlin page exists for 2024 or 2025 (NVIDIA's 2025 European GTC was GTC Paris, a separately named show; not saved here), so no earlier edition was added. No next GTC Berlin is announced: the site header lists only "GTC Washington, D.C. November 30-December 3 | GTC 2027 March 15–18".
- Who was there: the sponsor and exhibitor list is a Rainfocus widget that our save cannot read, and the session catalog is the same. **Not proven.** Milestone Systems (Hafnia, presenter) was already in the app.
- Agenda: only the featured sessions on the home page could be read (AI factories, agentic AI, physical AI and robotics, open models); the full catalog was not read, so no agenda check was set.

Competitors: not checked (exhibitor list not readable).

Loader results: 1 detail. 0 skips.

## 3. HEFMA Conference, series `c89268ae` (annual; Higher Education Facilities Management Association of Southern Africa, moves host university)

The caller's note said "healthcare"; HEFMA is the higher-education facilities association (hefma.org: "a non-profit association with members from higher education institutions, primarily universities in Southern Africa"). hefma.org has no conference page; dates come from HEFMA's own newsletters and the host universities' pages.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | 14 to 17 Oct 2024 | University of Mpumalanga (venue and organiser added; the page names no city) | host announcement `7578537c` |
| 2025 (new) | 13 to 16 Oct 2025 | Potchefstroom, North-West University | HEFMA newsletter Oct 2025 `75f0996d`, Mar 2025 `b4930216`, NWU news `06009c32` |
| 2026 (in app) | 12 to 15 Oct 2026 | Gaborone, University of Botswana (venue added) | UB news `c5784370`, FS Systems `b045ac52` |
| next | not announced (hefma.org, 24 Nov 2026) | | |

- Our accounts and partners: FS Systems rows for 2024 and 2026 were already in the app. No FS Systems report for 2025 (its blog sitemap holds 2019, 2022, 2023, 2024 and 2026 HEFMA posts only). The 2025 sponsors are thanked in the March 2026 newsletter as logos only: **not proven.** No account of ours (we hold no university or TVET college accounts).
- Agenda checks set: 2024, 2025, 2026 not published (key topics or outline only).

Competitors: none.

Loader results: 1 new edition with dates and city; 6 details; 3 agenda checks. 0 skips.

## 4. IPMI Conference & Expo, series `53f1c241` (annual, moves city; International Parking & Mobility Institute)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 9 to 12 Jun 2024 | Columbus, Greater Columbus Convention Center | home `8793d0eb`, exhibitors `452731a5`, schedule `3992acb2` |
| 2025 (new) | 8 to 11 Jun 2025 | Louisville, Kentucky International Convention Center | home `8d43345f`, exhibitors `e1eda37b`, schedule `0c3b6249` |
| 2026 (in app) | 14 to 17 Jun 2026 | Milwaukee, Baird Center (venue and organiser added) | about `4310e8b1`, exhibitors `fe668238`, education `9d882dc2` |
| 2027 (in app) | 6 to 9 Jun 2027 | Orlando, Gaylord Palms Resort & Convention Center (venue added) | about `30b12688`, exhibitors `0e1388c0` |

- The schedule and education pages lost their session list in the plain save (`226ece9d`, `e62f31dc`, `7bce9b83` are not evidence); they were saved again as the organiser's page text (`feed-ipmi.json`).

Partners (written kept):
- **Genetec** exhibitor every year: 2024 booth 1424, 2025 booth 111, 2026 booth 1404, 2027 booth 1006.
- 2026: **Genetec** presenter, "Sponsored Learning Lab: Smarter Cities Start with Connected Parking" (14 Jun 2026), with Matthew Willenbrink, "Account Executive - Parking - North America, Genetec" (new contact at Genetec, speaker appearance).
- No account of ours and no other partner.

Agenda (sessions kept):
- 2026: drones "Uncovering Hidden Parking Patterns with Drone-Based Data Collection and Analytics" (15 Jun 2026; Justin Goodwin, City of Columbus; Thomas Brown, Nelson/Nygaard Consulting; Peter Richards, Parkalytics). ai_video_analytics "Sponsored Learning Lab: From Concept to Curbside" (15 Jun 2026; "AI-powered cameras"; gtechna, Pittsburgh Parking Authority, Sensen Networks).
- 2025: remote_monitoring "Municipal Tour: Innovative Parking Technology" (8 Jun 2025; PARC command center and patrol robot).
- 2024: none. LPR sessions without both AI and video words were not tagged.
- Agenda checks: 2024 published 0, 2025 published 0 drone, 2026 published 1. 2027 was already checked.

Competitors: **Flock Safety** exhibitor 2025 ("458 Flock Safety [New Exhibitor]", `e1eda37b`). Motorola Solutions exhibited in 2024 (booth 1004), not a listed competitor.

Loader results: 2 new editions with dates and cities; 7 details; 5 partner presences; 1 new contact, 1 appearance; 3 sessions, 6 speakers; 3 agenda checks. 0 skips.

## 5. InCabin.Sensing Europe, series `92bedd5d` (annual, Berlin; we.CONECT Global Leaders GmbH)

Not the same show as "InCabin Europe" (Sense Media, Barcelona). The we-conect.com event pages are a JavaScript app that neither our save nor the local Firecrawl could render (timed out after 4 minutes); the organiser's ticket pages on ti.to were saved instead (Wayback copies for 2024 to 2026, `feed-icse.json`; the plain saves `8d44715f`, `59fc5236`, `464ba103`, `05942dc4` dropped the dates and are not evidence).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 26 to 28 Jun 2024 | Berlin, TITANIC Chaussee Hotel Berlin (venue and organiser added) | ticket page (Wayback, 22 May 2024) `0554b232` |
| 2025 (new) | 15 to 17 Jun 2025 | Berlin | ticket page (Wayback, 8 Feb 2025) `5c216cbd` |
| 2026 (in app) | 22 to 23 Jun 2026 | Berlin (organiser added) | ticket page (Wayback, 7 Feb 2026) `f7a7e3d7` |
| 2027 (in app) | 24 to 25 Jun 2027 | Berlin, Titanic Chaussee Berlin (venue added) | ticket page `f2540507` |

- Who was there and agenda: speaker, partner and agenda pages are in the JavaScript app only. **Not proven**; no agenda check set. Milestone Systems (brighter AI exhibitor, Silvio Guidino speaker) for 2026 was already in the app.

Competitors: not checked (no readable list).

Loader results: 2 new editions with dates; 8 details. 0 skips.

## 6. NACCU Annual Conference, series `a1a29d3c` (annual, moves city; NACCU, campus card professionals)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 14 to 17 Apr 2024 | Covington | 2024 page `bc23eacb`, schedule `95faa88f` |
| 2025 (new) | 6 to 9 Apr 2025 | Henderson, NV | 2025 page `5f3bb908` |
| 2026 (in app) | 19 to 22 Apr 2026 | Covington, Northern Kentucky Convention Center (venue added) | 2026 page `23bc5447` |
| 2027 (in app) | 4 to 7 Apr 2027 | Chattanooga | in app |

- The 2025 venue (The Westin Lake Las Vegas Resort & Spa) is in the page header that our save dropped; not loaded.
- The 2024 schedule lost its sessions in the plain save (`ab28cfc0`); saved again as the organiser's page text (`feed-naccu.json`).

Partners (written kept): 2024 **Genetec** presenter, "Mobile Credential: Does it really replace all my cards?" (15 Apr 2024), with Bruce Canal, "Account Executive, Education Genetec" (new contact, speaker appearance). The 2027 delegation row was already there. Exhibitor lists are published only in the mobile app: **not proven** for any year.

Agenda checks: 2024 published, 0 (campus cards, mobile credentials, access control); 2025 not published (keynotes only); 2026 not published (sessions not on the page).

Competitors: none seen.

Loader results: 2 new editions with dates and cities; 6 details; 1 partner presence; 1 new contact, 1 appearance; 3 agenda checks. 0 skips.

## Priority partners checked by name (all six series)

Genetec found and loaded as above. Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems and Fusion Integrated Solutions: not on any page saved in this batch (rows already in the app stay).

## Could not be proven

- GTC Berlin 2026 exhibitors and sessions (Rainfocus widget).
- InCabin.Sensing Europe partners, speakers and agenda, all years (JavaScript app).
- NACCU exhibitors (mobile app only); 2025 and 2026 sessions; 2025 venue.
- HEFMA 2025 sponsors (logos only); 2024 city.
- GAMEIS 2025 agenda (not archived).

## Progress log

- Batch started; app state read.
- All six series researched and loaded; QUEUE marked done.
