# Major events batch G5-26, 24 Nov 2026

Series (already in the app, list.md group 5b, in the app because a priority partner attends): Client & Supplier Event (ZA), Criminaliteit in transport en logistiek (NL), EIT Urban Mobility North Summit, ENERGIA.TEC (GR), FETC (US). Method: `G5-BRIEF.md` and `BRIEF.md`; matcher run with `--all` on every saved page. Every row below is from a page saved in the app; page ids are the first 8 characters. Loaders wrote quote-checked rows kept.

**Canasa West: skipped, already done.** Renamed "Security Canada West" and fully researched on 24 Nov 2026 (`docs/research/major-events/canada-2026-11-24/notes.md`).

Read first: `docs/research/partners/priority-mea-2026-11-22-events.md` (FS Systems, Client & Supplier Event 2024 and 2025), `priority-europe-2026-11-22-events.md` (LUGN Security at Criminaliteit; Adesco at ENERGIA.TEC 2026), `tech-events.md` (Genetec at FETC 2027) and `docs/research/logs/next-editions-2026-11-23/` (ENERGIA.TEC 2028). Only the gaps were filled.

Files: `app-before.txt`, `app-before-pages.txt` (state before), `app-after.txt` (state after), pick lists `picks-*.tsv` and save logs `save-*.txt`, matcher output `match-*.txt|json`, page texts in `text/`, loader inputs and logs in `load/` (`g526-details`, `g526-details-2`, `g526-dates`, `g526-events`, `g526-sessions`, `g526-agenda`, `g526-rename`, `partner-*`, each with `-dry.txt` and `-write.txt`). Read-only helpers: `scripts/research/_tmp_g526_*.mts` (`_tmp_g526_rename.mts` is the one-row copy of `rename-series-batch.mts`).

Search: the self-hosted Firecrawl search was not used. Pages were found with SearXNG, WebSearch, the organisers' own sitemaps and the Wayback Machine index (CDX), then saved with `save-web-picks.mts` (local Firecrawl fetch, Wayback copies) or `save-rendered-picks.mts` (FETC session pages, whose titles the plain save dropped).

Loader totals: 5 new editions (EIT North Summit 2024 and 2025, ENERGIA.TEC 2024, FETC 2024 and 2025), 21 details, 4 date sets (2 with city), 12 account presences, 5 partner presences, 8 new contacts and 1 linked, 9 speaker appearances, 11 sessions with 10 speakers, 7 agenda checks, 2 cadence changes, 1 series rename. 0 skips on write after the fixes below. Every new edition is on its own series (checked in `app-after.txt`); no new series.

## In the app before this batch (read 24 Nov 2026)

- Client & Supplier Event `afe63ec0` (ZA, annual): 2024 and 2025, organiser FS Systems only; no dates, no details.
- Criminaliteit in transport en logistiek `e0aab489` (NL): 2026 (30 Jun 2026, Born), organiser LUGN Security.
- EIT Urban Mobility North Summit `58b80dac`: 2026 only (9 to 10 Sep 2026, Oslo; Milestone Systems presenter, 2 appearances; agenda check 0).
- ENERGIA.TEC `9bbdcfbf` (GR, annual): 2026 (Adesco exhibitor) and 2028 (dates, venue MEC, website).
- FETC Conference `f9d74c66` (US): 2026 (dates; agenda "not checked") and 2027 (dates; Genetec exhibitor booth 2750).

## 1. Client & Supplier Event (FS Systems' own customer event), series `afe63ec0`

FS Systems has held it every year since at least 2015 ("FS Systems 8th Annual Client & Supplier Event", Wayback index of fs-systems.co.za/post/), in Cape Town and a week later in Johannesburg. One edition per year stays loaded (city Cape Town), as in the 22 Nov pass.

- 2024: venue "Kapstadt Brauhaus V&A Waterfront" added (`be2faec6`). **Partner:** Avigilon sponsor ("A special thank you to our sponsors for making this event a success: Avigilon - a Motorola Solutions Company", `be2faec6`; also on the Johannesburg post `48be4721`). The other named sponsors (Gallagher Security, Kenai, Sera4, Ajax, TOA, Technoswitch, Brigit Systems, Turnstar Systems, Compass Security, Carrier, Oculus Innovations) are not accounts or partners.
- 2025: no sponsor names on either post ("a special thank you to our suppliers").
- 2026: no post yet on fs-systems.co.za/news (read 24 Nov 2026); not added.
- No dates on any post ("this year's", "recent"); not set.
- Agenda: 2024 and 2025 set "not published" (a customer evening). Both 2024 posts describe a live demonstration of FS Systems' own DJI Drone Dock 2 solution, flown from its Cape Town demo site. That is the partner's dock on its stand, so DJI is not recorded as present.
- No account of ours on the posts. Competitors: none.

## 2. Criminaliteit in transport en logistiek (one-off), series `e0aab489`

A single "veiligheidsochtend" on 30 Jun 2026 at Barge Terminal Born, run with Platform Veilig Ondernemen (PVO) Limburg and LUGN Security, on Compound Group's site (`11ba1c37`) and LUGN's site (`110fca70`). No earlier or later edition was found (SearXNG in Dutch); cadence set to one-off. No editions were invented.

- Details: venue Barge Terminal Born, website (Compound Group event page).
- **Partner:** LUGN Security presenter added ("Dronebeveiliging in de praktijk - LUGN Security"); its organiser row was already there. No speaker names on either page.
- Sessions (kept): "Dronebeveiliging in de praktijk - LUGN Security" and "Live demonstratie" (drones, security_drones; 30 Jun 2026). Agenda check: published, 2.
- Not loaded: Province of Limburg (the matcher hit the domain in "info@pvo-limburg.nl", a namesake); PVO Limburg and Compound Group are not accounts.
- Competitors: none.

## 3. EIT Urban Mobility North Summit, series `58b80dac` (annual, moves city)

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2024 (new, first) | 4 to 5 Jun 2024 | Helsinki and Espoo (city Helsinki; organiser EIT Urban Mobility) | eiturbanmobility.eu event page (Wayback, published 20 Mar 2024) `d97bf22f`, eit.europa.eu `92f2e905` |
| 2025 (new, "second edition") | 16 to 17 Sep 2025 | Stockholm (organiser, website) | eiturbanmobility.eu `fad581c0` |
| 2026 (in app, "third edition") | 9 to 10 Sep 2026 | Oslo (organiser added) | `7772f96f` |

- 2027: not announced (search found nothing). The 2024 website detail was not set (only a Wayback address is saved).
- Our accounts (written kept):
  - 2024: Helsinki (City of Helsinki) as organiser ("co-hosted by EIT Urban Mobility, Aalto University, City of Helsinki and Forum Virium Helsinki") and presenter (Leena-Maija Kimari and Niko Setälä, Project Managers; new contacts, speaker appearances).
  - 2025: Stockholm Municipality presenter (Lars Strömgren, Vice Mayor for Transport and Urban Environment; Karin Ekdahl Wästberg, Director of Innovation; new contacts, appearances).
  - 2026: Oslo Municipality organiser ("co-hosted by EIT Urban Mobility, City of Oslo and Ruter") and presenter (Marit Vea, Vice Mayor for Environment and Transport; Aslak Celius, Senior Adviser); Bærum Municipality (Emil Rensvala), Vilnius City Municipality (Dalius Kazlauskas, CTO, existing contact linked), Turku (Stella Aaltonen): presenters with appearances.
- Not loaded: ID Vilnius (Kazlauskas speaks as CTO of the city; he is only a board member there); "Tartu City Transport" (a transport company, not the Tartu City account); Espoo (host city of day 2, not a participant on the page); Forum Virium Helsinki, Ruter, SL, HSL, KTH, Aalto University (not accounts).
- Session (kept): 2026 "Powering cities with responsible AI: Video analytics for optimising traffic, safety and sustainability" (ai_video_analytics; 9 Sep 2026, Session 1; Roland Harwood and Anna Kazarian, Milestone Systems, linked to the partner and the existing contacts).
- Agenda checks: 2024 and 2025 published, 0; 2026 left as it was (published, 0 drone sessions; the loader keeps an unchanged check, so its note does not mention the AI video session).
- Competitors: none.

## 4. ENERGIA.TEC (T-Press / Technoekdotiki), series `9bbdcfbf` (biennial)

The organiser says the exhibitors meet "true to their biennial appointment" (`ea45f3b5`): 5th edition 2024, 6th 2026, 7th 2028. Cadence changed from annual to biennial; there is no 2025 or 2027 edition.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new, 5th) | 11 to 13 Oct 2024 | MEC, Paiania | announcement `bf6ad78a`, `ea45f3b5`; exhibitor list 2024 `5ceb2cf0`; Forum 2024 programme PDF `7a13f442` |
| 2026 (in app, 6th) | 9 to 11 Oct 2026 | MEC (venue and organiser "Technoekdotiki / T-Press" added) | recap `0b6f84e6`, exhibitor list `1c2f894d`, news `bc85a131` |
| 2028 (in app, 7th) | 6 to 8 Oct 2028 | MEC | home `7872397d` |

- The date checker did not read "October 11th to October 13th, 2024"; the dates were set with `set-edition-dates.mts` from those words.
- **SSP:** Johnson Controls International plc sponsor 2026 ("JOHNSON CONTROLS (SPONSOR ONLY)", the group name on the list). Adesco (2026) was already in the app; Adesco is not on the 2024 list.
- Agenda: 2024 Forum programme read, 0 sessions on the ten topics (lighting, EV charging, fire detection, certification, cybersecurity of radio equipment). 2026: the programme PDF (`e07e450b`) has a scrambled text layer, so no check was set.
- Other security exhibitors (Novatron Security Distribution, Alpha Aspis Security, Ark Security, Artion Security Systems, Guard Station, Leguard Monitoring, Microlink, S4S Shop4Security): not accounts or partners. Competitors: none.

## 5. FETC (Future of Education Technology Conference; ETC), series `f9d74c66`, renamed

**Renamed "FETC Conference" to "FETC"** with `rename_event_series` (page `785680c0`: "FETC 2025"; the organiser calls each edition "FETC <year>"; the old name stays as an alias). Without it the loaders matched "FETC 2025" to the series at score 0.31 and would have made a second series.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 23 to 26 Jan 2024 | Orlando | home page (Wayback, Jan 2024, rendered) `0cf229b8`; exhibitors (Wayback, Jul 2024) `618752ab` |
| 2025 (new) | 14 to 17 Jan 2025 | Orange County Convention Center (venue, organiser ETC) | press release `785680c0`, summit release `26d81910`, floor map (Wayback, Feb 2025) `8988237c`, summit page `ef968b29` |
| 2026 (in app) | 11 to 14 Jan 2026 | Orange County Convention Center (venue added) | release `ea155f9a`, floor map `6a247f91`, session pages |
| 2027 (in app) | 26 to 29 Jan 2027 | Orange County Convention Center (venue added) | release `ea155f9a`, floor map `b83c3cd1` |

Presences (written kept):
- **Partners:** Genetec exhibitor 2026 (booth 314); Milestone Systems exhibitor 2026 (booth 309) and 2027 (booth 2741). Genetec 2027 (booth 2750) was already in the app. Neither is on the 2024 or 2025 floor lists.
- **SSP:** Johnson Controls International plc exhibitor 2024 ("Johnson Controls Security Products 3515", a JCI business, kept on the group); Convergint Technologies exhibitor 2025 (booth 1531) and 2026 (booth 300).
- Not loaded: "Neptune Navigate" (not our partner Navigate, PL); Navigate360 (2026, not an account); "Peace Corps" (matched Corps Security, a namesake); vendor accounts Axis, Bosch, Hanwha (Hanwha Vision), Omnilert and ZeroEyes are in the app as vendors, not as DFR, SSP or partner accounts, so they were left out. Motorola Solutions, Verkada, Allegion, Raptor Technologies, Centegix and NAPCO are not accounts.

Sessions (kept, 2026, topic drones): FETC DRONE SHOW (St. Vrain Valley Schools Drone Performance Team, 12 Jan); "From Code to Sky" (13 Jan); Poster 4 "Bridging the Coding Gap ... Using Drones" (Suzanne Banas); Poster 1 "Code, Create, Fly" (Ben Sondgeroth); "Elevating STEAM ... CoDrone Innovation" (Anabel Basualdo); "Esports & Drone Soccer in Wichita Schools" (Rob Dickson); "Soaring into Learning" (Brandon Turk, Rocket Drones; Jen Sauter); Poster 9 "Take Learning to New Heights" (Ashlee Hightower; Brandi Peace). All are classroom and STEM drone sessions, none on public safety drones. The four St. Vrain speakers are high school students and were not loaded as speakers. Agenda check 2026: published, 8.
- School safety sessions (Safety and Security Technologies Summit 2025 and 2026, "AI and School Safety", "The 4 Pillars of School Safety", VERA lab safety round table) were read: no video, drone, perimeter or critical infrastructure words, so none was loaded.
- 2024, 2025: programmes not read session by session; no agenda checks set. 2027: not checked.
- Competitors: none named (no Skydio, BRINC, Flock Safety, Axon or DJI reseller on the floor lists). AI weapons-detection vendors ZeroEyes (2024, 2025, 2026) and Omnilert (2025, 2026) exhibit; noted only.

## Priority partners checked by name

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: found only as listed above (FS Systems organiser, LUGN Security organiser and presenter, Adesco exhibitor, Milestone Systems presenter and exhibitor, Genetec exhibitor).

## For the owner

- FETC series renamed to "FETC" (reason above).
- FETC 2026 sessions are school STEM drone sessions under the "drones" topic; drop them if the owner wants public safety drones only.

## Not proven (details in `docs/research/partners/manual-sources.md`)

- Client & Supplier Event: dates of every edition, the 2026 edition, 2025 sponsors.
- EIT Urban Mobility North Summit 2027.
- ENERGIA.TEC Forum 2026 programme (unreadable PDF).
- FETC 2024 and 2025 programmes; the "Dance of Drones" 2026 session (no title in the saved text).

## Progress log

- App state read; earlier partner notes read.
- Client & Supplier Event, Criminaliteit, EIT North Summit, ENERGIA.TEC, FETC done; QUEUE marked done.
