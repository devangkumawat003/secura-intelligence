# Major events batch G5-28, 24 Nov 2026

Series (already in the app, list.md group 5b, in the app because a priority partner attends): National Intercollegiate Athletics Safety and Security Forum (US), National Sports Safety and Security Conference & Exhibition (US), Open Dag van Securitas Technology (NL), PDAC Convention (CA), Police Summit : A 360° View on the Future of Policing (BE), RILA Retail Asset Protection Conference (US). Method: `G5-BRIEF.md` and `BRIEF.md`; matcher run with `--all` on every saved page. Every row below is from a page saved in the app; page ids are the first 8 characters. Loaders wrote quote-checked rows kept.

Read first: `docs/research/partners/priority-americas-2026-11-22-events.md` (ExoDrone at PDAC 2025), `priority-europe-2026-11-22-events.md` (LUGN Security at the Open Dag 2026), `tech-events.md` (Genetec event list rows) and `docs/research/logs/next-editions-2026-11-23/` (PDAC 2027 dates and venue). Only the gaps were filled.

Files: `app-before.txt`, `app-before-pages.txt` (state before), `app-after.txt` (state after), pick lists `picks-*.tsv` and save logs `save-*.txt`, Wayback indexes `cdx-*.txt`, matcher output `match-*.txt|json`, page texts in `text/`, loader inputs and logs in `load/`. Read-only helpers: `scripts/research/_tmp_g528_*.mts`.

Search: the self-hosted Firecrawl search was not used and SearXNG answered with every engine suspended. Pages were found with WebSearch, the organisers' sites and the Wayback Machine index (CDX), then saved with `save-web-picks.mts`, `save-rendered-picks.mts` or `save-pasted.mts` (the RILA 2027 exhibitor list, from the organiser's own MapYourShow data feed).

## In the app before this batch (read 24 Nov 2026)

- National Intercollegiate Athletics Safety and Security Forum `51088192` (biennial): 2025 (28 to 29 Jan 2025, Durham, Duke University; agenda "not checked"), 2027 (28 to 29 Jan 2027, New Orleans; Genetec delegation from its events list; agenda "not published").
- National Sports Safety and Security Conference & Exhibition `82f12bec` (annual): 2026 (23 to 25 Jun 2026, Palm Desert; agenda "programme not found"), 2027 (22 to 24 Jun 2027, Miami; website; Genetec delegation; agenda "not published").
- Open Dag van Securitas Technology `edbfe4e1` (annual): 2026 (18 Jun 2026, Dordrecht; LUGN Security presenter, Alex Hermans speaker).
- PDAC Convention `bd478fbe` (annual): 2025 (no dates; ExoDrone exhibitor on Abitibi Géophysique's stand), 2027 (7 to 10 Mar 2027, Metro Toronto Convention Centre).
- Police Summit : A 360° View on the Future of Policing `4ad4fd35` (irregular): 2025 (17 Sep 2025, Brussels; website; Milestone Systems organiser, Senhive and Police zone Antwerpen presenters, 5 speaker appearances; no sessions, no agenda check).
- RILA Retail Asset Protection Conference `78c324d5` (annual): 2026 (19 to 22 Apr 2026, Phoenix), 2027 (4 to 7 May 2027, Louisville; website; Genetec delegation; agenda "not published").

Loader totals: 6 new editions (National Sports Safety and Security Conference 2024 and 2025, PDAC Convention 2024 and 2026, RILA 2024 and 2025), 24 details, 5 date sets with city, 4 SSP presences, 1 partner presence, 12 sessions with 16 speakers, 8 agenda checks, 1 cadence basis. 0 skips on write. Every new edition is on its own series (checked in `app-after.txt`); no new series, no rename.

## 1. National Intercollegiate Athletics Safety and Security Forum (NCS4, University of Southern Mississippi), series `51088192` (biennial)

The organiser's pages show 2023 (17 to 18 Jan 2023, Texas A&M Hotel and Conference Center, `fd024c13`, before scope), 2025 and 2027. **No 2024 or 2026 edition exists**; in those years NCS4 ran its other forums (professional sports, interscholastic, marathon), which are other series.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2025 (in app) | 28 to 29 Jan 2025 | Duke University, Durham (organiser NCS4 added) | announcement `1b11d4c6`, recap `a6f1f687` (new) |
| 2027 (in app) | 28 to 29 Jan 2027 | JW Marriott New Orleans (venue and organiser added) | `52209950` (new) |

- Our accounts and partners: none to load. 2025 partners named on the recap: Assa Abloy, BEST Crowd Management, CSA360 Software, Guidepost Solutions, Accredit Solutions, AeroDefense, AirSight, CEIA USA, Concentric Security, SafeZone by CriticalArc, Flying Aces, Hanwha Vision, MCA, Meridian Rapid Defense Group, North American Rescue, Rave Mobile Safety, SkySafe, Veoci. None is a partner or SSP account (Hanwha Vision is a vendor account, left out as in G5-26). University of Kentucky police (quoted, not a speaker) is not an account.
- Session (kept): 2025 "Perimeter Security and Access Control" (perimeter_critical_infrastructure; a best-practice discussion topic, no speakers). Agenda check 2025: published (topics only), 0 drone. 2027 unchanged (not published).
- Website detail for 2027 not set: the only address is an NCS4 news post (loader note).
- Competitors: none. Drone detection firms AeroDefense, AirSight and SkySafe sponsored 2025 (noted only).

## 2. National Sports Safety and Security Conference & Exhibition (NCS4), series `82f12bec` (annual, moves city)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new, 15th) | 9 to 11 Jul 2024 | Phoenix, JW Marriott Phoenix Desert Ridge (organiser NCS4) | USM recap `dcf90577` |
| 2025 (new, 16th) | 30 Jun to 2 Jul 2025 | San Antonio, JW Marriott San Antonio Hill Country Resort & Spa | agenda release `cd89df86`, recap `87278277`, announcement `95ea19f6` |
| 2026 (in app, 17th) | 23 to 25 Jun 2026 | Palm Desert, JW Marriott Desert Springs Resort & Spa (venue, organiser added) | announcement `576ae99f`, recap `33064a5e` |
| 2027 (in app, 18th) | 22 to 24 Jun 2027 | Miami, JW Marriott Miami Turnberry Resort and Spa (venue added) | `fbb666aa`, Cvent `6e162b88` |

- New editions first took the series' city (Miami); `set-edition-dates.mts` set Phoenix and San Antonio from the pages' words.
- Our accounts and partners: none named. Only title and luncheon sponsors are on the pages (inOrbit, CSA360 Software, ASSA ABLOY with HID, Evolv Technology). **Exhibitor lists not proven** (none published; past Cvent sites gone). Genetec 2027 delegation (its events list) unchanged.
- Sessions (kept): 2024 "drone threats at sporting events" (drones, counter_drone; general session topic in the recap, no title or speakers); 2025 "Perimeter Protective Design" (perimeter_critical_infrastructure; topic list). Agenda checks: 2024 published 1, 2025 published 0, 2026 published 0 (topics only, none on the ten). "Generative AI" (2025) and the AI keynote have no video words; not loaded.
- Competitors: none named.

## 3. Open Dag van Securitas Technology (Securitas Technology Nederland, Dordrecht), series `edbfe4e1` (annual)

Securitas Technology's own recap (`1096b2e8`, 15 Jul 2026): "De tweede editie bouwde voort op het succes van vorig jaar" (150 visitors, 30 partners, ten partner companies, fourteen sessions). So it is annual from 2025, not a one-off; cadence basis set from those words.

- 2026 (in app, 18 Jun 2026, Dordrecht): website detail added (`1096b2e8`). LUGN Security presenter and Alex Hermans were already in the app (`3e8d6d0c`).
- **2025 (first edition) not added**: no page names its date or place, and securitastechnology.com now answers with a bot check. 2027 not announced.
- The organiser is the Dutch company Securitas Technology B.V., which we do not hold (we hold the US and BE companies); no organiser row, as in earlier batches.
- Agenda check 2026: not published (session titles not given; LUGN flew its drone-in-a-dock live).
- Competitors: none named.

## 4. PDAC Convention (Prospectors & Developers Association of Canada), series `bd478fbe` (annual, Toronto)

pdac.ca answers with a bot check; all PDAC pages are Wayback copies saved through the normal path.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 3 to 6 Mar 2024 | Metro Toronto Convention Centre (MTCC) and Fairmont Royal York Hotel | convention home (Wayback, 1 Feb 2024) `4a4e1bff` |
| 2025 (in app, dates added) | 2 to 5 Mar 2025 | | convention-2025 (Wayback, 5 Nov 2024) `ca7c321f` |
| 2026 (new) | 1 to 4 Mar 2026 | | convention-2026 (Wayback, 16 May 2025) `70691099` |
| 2027 (in app) | 7 to 10 Mar 2027 | MTCC | `dc46ded4` |

- Partners: ExoDrone 2025 (on Abitibi Géophysique's stand) was already in the app; no ExoDrone page for 2024 or 2026 found. No other partner or account on the saved pages.
- Sessions (kept, 2025, Exhibitor Spotlight, Northern Lights Learning Hub): "Abitibi Geophysics: advancing exploration with drone magnetic, gravity, and real-time IP solutions" (drones; Nadine Veillette) and "Exyn Technologies: tackling challenges of dust and distance for 3D mapping in mining" (drones, drone_autonomy; Raffi Jabrayan). Both are drone operations in mining; the saved text has no session date. Agenda check 2025: published, 2 (programme not read session by session). 2024 and 2026 not checked.
- **Exhibitor directory not checked** against our accounts (paged; Wayback holds single entries only). PDAC publishes the full lists and the schedule as PDFs (`PDAC-2026-Exhibitor-Listings-and-Floor-Plans.pdf` on cdn7.pdac.ca), but they answer 403 to every fetch and are not archived; flagged for the owner to add as files. ExoDrone: no 2024 or 2026 page found (search 24 Nov).
- Competitors: none seen.

## 5. Police Summit : A 360° View on the Future of Policing (Milestone Systems with 802 Networks), series `4ad4fd35` (irregular)

Only the 2025 edition exists (Milestone's page; searches found no 2024 or 2026 Police Summit). Venue Atomium added.

- Sessions (kept, 17 Sep 2025): "SENID+ in Action: Enhancing Airspace Safety for Police Zones" (counter_drone, drones, public_safety_drones; Bjorn Geuns, Senhive, linked), "Senhive Demo" (counter_drone, drones; Yannick Wyn, 802 Networks), "Instant insights, immediate impact with video analytics" (ai_video_analytics; Florian Leibovici, Milestone Systems, linked), "From Camera to Control Room" (remote_monitoring; Wim Simons, 802 Networks). Agenda check: published, 2 drone sessions.
- Not loaded: "Next Gen AI in Security" and "Milestone Xprotect: Benefits for Policing" (no video or drone words); "CAMeleonx Antwerp" (mobile cameras, no topic word); Marc Knoop, Dutch Police (highlights only, not on the agenda; see manual sources). Presences were already complete.
- Competitors: none.

## 6. RILA Retail Asset Protection Conference (Retail Industry Leaders Association), series `78c324d5` (annual, moves city)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 14 to 17 Apr 2024 | Dallas, Gaylord Texan Resort & Convention Center (organiser RILA) | conference home (Wayback, Feb 2024, saved as the organiser's page text) `8e85e684`; Travel Dallas (Wayback, Sep 2023) `afe35d7b` |
| 2025 (new) | 27 to 30 Apr 2025 | Washington, Gaylord National Resort & Convention Center | schedule at a glance (Wayback, page text) `7f033781`, hotel (Wayback) `1bf7718b` |
| 2026 (in app) | 19 to 22 Apr 2026 | Phoenix Convention Center (venue added) | venue page (Wayback) `f853c71b`, agenda `9eb1286d`, Protos page `f71b783b` |
| 2027 (in app) | 4 to 7 May 2027 | Louisville | exhibitor list `0c4cc618` |

- The 2024 and 2025 dates sit in the page headers, which the plain save drops, so those two pages were saved again as the organiser's page text with `save-pasted.mts`. "April 14 − 17, 2024" was set with `set-edition-dates.mts`.
- The 2027 exhibitor list came from the organiser's MapYourShow data feed (32 exhibitors, booths) and was saved with `save-pasted.mts` FEED_TEXT (`feed-rila-2027-exhibitors.json`).

Presences (written kept):
- 2026: **SSP** Protos Security exhibitor, booth 609 (its own event page).
- 2027: **priority partner** Genetec exhibitor, booth 809 (the delegation row from its events list stays); **SSP** Everon exhibitor booth 919, Protos Security booth 1112, Vector Security booth 818 ("Vector Security Networks", Vector Security's commercial business; kept on the Vector Security account).
- Not loaded: "CIS Security Solutions, Inc." (not CIS Security Ltd, GB; namesake), "Premier Protective Security" (not Premier Security), Loomis (not an account), Axis Communications (vendor). Gainesville, Anchorage, Philadelphia and Campbell police departments speak on the 2026 agenda but are not accounts.

Sessions (kept, 2026, Breakout Session): "Advancing Asset Protection: Training and Structuring Teams for Modern Technology" (remote_monitoring; Costco, DICK'S Sporting Goods, Dollar General, NJB Protection), "The Strategic Security Director: How GenAI Transforms Your Cost Center into a Revenue-Generating Goldmine" (ai_video_analytics, from "Vision Language Models"; OpenEye, Sprouts Farmers Market, First Citizens Bank), "Asset Protection of the Future: Building a Virtual Command Center for Real Time Crime Management" (remote_monitoring; NRTCCA / Axon contractor, Campbell California Police Department, IKEA). Agenda check 2026: published, 0 drone (Captain Ian White's bio names a Drone as First Responder programme, but the session is about command centres). 2024 and 2025 programmes not saved.

Competitors: Axon and Flock Safety are 2026 Platinum sponsors (logos only, not in the saved text); Jared Kosina speaks as an Axon contractor (2026). No Skydio, BRINC or DJI reseller seen.

## Priority partners checked by name (all six series)

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: found only as listed above (Genetec RILA 2027 exhibitor; Milestone Systems Police Summit organiser and speakers; ExoDrone PDAC 2025 and LUGN Security Open Dag 2026, already in the app). The matcher's other hits were namesakes ("most", "Emergency Management Agency", "navigate", "army", "Home Office").

## Not proven (details in `docs/research/partners/manual-sources.md`)

- NCS4 conference exhibitor lists (2024 to 2026); 2027 Intercollegiate Forum website (news post only).
- Open Dag 2025 (first edition) date and place; partner and session names.
- PDAC exhibitor directory (bot check, paged); 2024 and 2026 programmes.
- RILA 2024 to 2026 exhibitor lists (except Protos 2026); 2026 sponsors other than Auror (logos only); 2024 and 2025 programmes.

## Progress log

- App state read; earlier partner and next-edition notes read.
- All six series researched, saved, matched (`--all`) and loaded; `app-after.txt` checked; QUEUE marked done.
