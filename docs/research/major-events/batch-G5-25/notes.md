# Major events batch G5-25, 24 Nov 2026

Series (already in the app, list.md group 5b, in the app because a priority partner attends): Autonomous Vehicle Tech Expo (DE), Brightlands Symposium (NL), CAMPROSA (ZA), CIN Leadership Forum (GB). Method: `G5-BRIEF.md` and `BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept. The matcher ran with `--all` (every account, any tier).

**Canasa Central and Canasa East: done, nothing else here.** Both were renamed "Security Canada Central" and "Security Canada East" and fully researched on 24 Nov 2026 (`docs/research/major-events/canada-2026-11-24/notes.md`).

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`, organiser cards read from page HTML in `feed-*.json`. App state before the batch: `app-before.txt` and `app-before-pages.txt`; after: `app-after.txt`. Read-only helpers: `scripts/research/_tmp_g525_*.mts`.

Search: the self-hosted Firecrawl search and SearXNG returned nothing (SearXNG: every engine "Suspended: too many requests" or timeout). Pages were found with WebSearch, the organisers' own sitemaps and WordPress page lists, and saved through `save-web-picks.mts` (local Firecrawl fetch) or `save-pasted.mts`.

## 1. Autonomous Vehicle Tech Expo, series `40886c2c` (annual, Messe Stuttgart; UKi Media & Events)

**Renamed by the organiser, for the owner:** the organiser's site (`1949752e`) says "Welcome to Intelligent Vehicle, formerly Autonomous Vehicle Tech Expo" and, from 2027, it is part of Vehicle Tech Week Europe. Other organiser pages title it "ADAS & Autonomous Vehicle Technology Expo" and "Intelligent Vehicle Europe". The 2024 to 2026 editions ran under the old name, so the series was **not renamed**; the new name is noted here (the brief's rule for a renamed show).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (not added) | 4 to 6 Jun 2024 (calendar sites only) | Messe Stuttgart | no organiser page could be saved: the Wayback copies of autonomousvehicletechnologyexpo.com are bot-check pages and the 2024 programme PDF copy is truncated |
| 2025 (not added) | 20 to 22 May 2025 (calendar sites only) | Messe Stuttgart | same; the organiser's magazine (autonomousvehicleinternational.com) answers 403 |
| 2026 (in app) | 23 to 25 Jun 2026 (in app) | Stuttgart | 2026 Conference Program `aff4f38b` (new, session cards read from the organiser page's HTML and saved as its text; the plain save `605fac88` dropped the titles) |
| 2027 (in app) | 2 to 3 Jun 2027 (in app) | "Messe Stuttgart" (venue added) | opening times `5d328869` (new), home `1949752e` |

Our accounts and partners: Milestone Systems (brighter AI, booth A214) in 2026 was already in the app. The organiser's exhibitor list (32 cards, saved as page text `b5b61264` from `9abdfaad`) carries "brighter AI | Stand: A214", the 2026 stand, on the 2027 site, so its year is not certain; the matcher found no account, partner or SSP account on it (only the namesake "Most"). Teledyne FLIR OEM (A252) is not a partner.

Agenda: 2026 conference programme (ADAS, software-defined vehicles, simulation, safe autonomous deployment) has no session on our ten topics. Agenda check 2026: published, 0 (replaces "not checked"). 2027 was already checked.

Competitors: none (automotive show).

Not checked: the organiser's US show "ADAS & Autonomous Vehicle Technology Expo California" is a separate series and not in the app.

Loader results: 1 detail; 1 agenda check. 0 skips.

## 2. Brightlands Symposium, series `ad791185` (annual; Brightlands campuses, Limburg)

The organiser's pages name it the Brightlands Symposium: 2024 "De titel van het Brightlands Symposium tijdens de jaarlijkse kunstbeurs TEFAF" (`604e0cef`), 2025 "het elfde Brightlands Symposium" held "in het hart van TEFAF Maastricht" (`84e916b7`, the full page text; the plain save `4578bdc7` dropped the opening paragraph), 2026 at VDL Nedcar in Born with the Ministry of Defence (`83ff1da5`). Same symposium, moving venue: one series. Until 2025 it was titled "Brightlands TEFAF Symposium".

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | year only (report dated 28 Mar 2024; no date on the page) | Maastricht, during TEFAF | report `604e0cef` |
| 2025 (new) | year only (report dated 27 Mar 2025) | Maastricht, "in het hart van TEFAF Maastricht" | report `84e916b7` |
| 2026 (in app) | "donderdag 24 september 2026" (dates added as details) | "VDL in Born" (venue and website added) | organiser page `83ff1da5`, LUGN report `3310278d` |
| next | not announced (checked again 24 Nov 2026: the organiser's sitemap and event list hold no 2027 page) | | |

- **For the owner:** the 2024 page names TEFAF but not the city; Maastricht was set from the 2025 page's "TEFAF Maastricht". Both new editions show as "expected" because they have no dates; no page gives the symposium's day.

Our accounts (written kept):

- 2026: presenters Netherlands Police (Bart Gosen, "Directeur strategie en innovatie, Politie, Staf Korpsleiding Den Haag", new contact) and Ministry of Defence (NL) (Derk Boswijk, Staatssecretaris van Defensie, keynote, new contact); organisers Ministry of Defence (NL) and Province of Limburg (LUGN's report: "Het symposium werd georganiseerd in samenwerking met het Ministerie van Defensie, LIOF en de Provincie Limburg"). LUGN Security (priority partner, presenter) was already in the app. 2 appearances.
- 2025: presenter Province of Limburg (Stephan Satijn, Gedeputeerde, closing words, new contact). 1 appearance.
- 2024: none of ours (speakers from Brightlands, Maastricht University, the Ministry of Economic Affairs and Climate, Roger Cox).
- Not loaded: Intergarde B.V., Securitas Technology and Siemens are named on LUGN's page as LUGN's partners, not as present. VDL Groep, LIOF, Clingendael, Avient, CIN-ergy / i-Med Technology, Maastricht University, CHILL, TNO, Einstein Telescope: not our accounts. Matcher hits ASTRID, Milan, Belgian Defence: namesakes.

Agenda (sessions kept): 2026 drones, security_drones "LUGN Mobile Unit" (24 Sep 2026; LUGN's report: "LUGN demonstreerde haar LUGN Mobile Unit, de volledige stand-a-lone mobiele drone control eenheid"). Agenda check 2026: published, 1. 2024 and 2025: only reports, no programme; no agenda check set.

Competitors: none.

Loader results: 2 new editions (year only); 4 details; 5 presences; 3 new contacts, 3 appearances; 1 session; 1 agenda check. 0 skips on write (one dry run skipped the 2025 event because the plain save lacked the name; fixed with the full page text).

## 3. CAMPROSA, series `88f07a71` (annual; Campus Protection Society of Southern Africa, moves city)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | "6 – 9th October 2024" (end date added) | Bloemfontein, "The President Hotel" (venue and website added) | conference page `ae669741`, draft programme `7b49de1f` (new) |
| 2025 (in app) | 5 to 9 Oct 2025 (in app) | George, Western Cape; organiser added | programme `7aa8f068`, home page `2151bb22` |
| 2026 (in app) | 4 to 7 Oct 2026 (in app) | Rustenburg, Anew Hunters Rest (in app) | registration `019e9079`; programme PDF image-only (below) |
| next | not announced (home page, 24 Nov 2026) | | |

Partners (written kept):

- 2025: **Genetec** (priority partner) sponsor ("Gala dinner to start at 18h30: Sponsored by Genetec") and presenter ("Sponsor Presentation - Genetec – “Smarter, Safer Campus”"). FS Systems sponsor and presenter were already in the app.
- 2024: **Avigilon** (partner) exhibitor, from FS Systems' report: "Avigilon & Gallagher Security showcased the latest technologies and features in Video Surveillance and Access Control in the higher education space." FS Systems exhibitor was already in the app.
- 2026: the programme (`CAMPROSA-2026-Annual-Conference-Programme.pdf`) is five scanned images with no text layer, so it was not saved or used (same rule as G5-9 and G5-23). Read by eye: no FS Systems or Genetec slot; presenters include SAPS Head Office (Major General Mathonsi), Afrisec Strategic Solutions, Raid Risk Management, Procurex, Pro Events; the gala dinner is "Sponsored by Gallagher". No 2026 agenda check was set.
- Not loaded: Axis, HID, Gallagher, ASSA ABLOY / Impro, AFRISEC, Pro-Events, CRI, Oculus Innovations (vendor records or not ours). SAPS, PSIRA, DHET, the Special Investigations Unit and the universities: no accounts (we hold four ZA accounts, none of them here). The DJI Dock 2 in 2024 was on FS Systems' stand (a distributor's stand is the distributor, not DJI).

Agenda (sessions kept):

- 2024: draft programme, no session on our ten topics. Agenda check: published, 0.
- 2025 (theme "Artificial Intelligence: The Interconnection and Unlocking its Potential at Institutions of Higher Learning"): ai_video_analytics "Panel Discussion" ("Artificial Intelligence is transforming campus protection through advanced surveillance, predictive analytics, and real-time threat detection"). The page's day order is mixed up, so no date. Agenda check: published, 0 drone sessions. Not tagged: FS Systems "Smart Campuses, Safer Students: Real-World AI in Action", AXIS "Future-ready Campuses", AFRISEC "Real time Fire Panel Monitoring & Diagnostics" (no video or remote-monitoring words).

Competitors: none of Skydio, BRINC, Flock Safety, Axon or a DJI reseller other than FS Systems (our partner).

Loader results: 1 date range; 3 details; 3 partner presences; 1 session; 2 agenda checks. 0 skips on write (one dry-run detail skipped for words taken from the page title; fixed).

## 4. CIN Leadership Forum, series `04042c05` (irregular; Cities Today Institute)

The Cities Today Institute's invite-only forum of the City Innovation Network (CIN). Cities Today lists the London meeting as "CIN Leadership Forum – Europe" (`2b2772af`, "the fourth in-person meeting of the City Innovation Network"); its address is the old "european-city-leadership-forum" event. The first CIN meeting was the "European City Leadership Forum" in Dublin, 25 to 26 Mar 2026 (organiser page `7959d9a1`, titled "CIN City Leadership Forum - Dublin"; the dates and the name are in the page's opening paragraph, which the save dropped).

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 7 to 8 Oct 2026 (in app) | London | `7740c424`, `2b2772af` (new), Hafnia `5f269ef1` |

- **For the owner:** Dublin (March 2026) is the same European forum under its earlier name, but the app holds one edition per series per year, so it was not added. The Institute's earlier topic forums (Munich, Dec 2025, "City Leadership Forum on Mobility"; New Orleans and Washington, 2025, digitalisation) carry other names and were not joined. No later CIN forum in Europe is announced on the Cities Today calendar (to Feb 2027).
- Who was there: the forum is private ("a maximum of 20 European members"); no list of cities or partners is published. Milestone Systems (presenter, Hafnia and brighter AI) was already in the app. CIN's committee includes Dublin City Council and the Municipality of Rotterdam (our accounts), but membership is not presence, so nothing was loaded.
- Agenda: not published (already recorded).

Competitors: none.

Loader results: nothing loaded (pages saved only).

## Could not be proven

- Autonomous Vehicle Tech Expo 2024 and 2025 editions: no saveable organiser page (bot-check Wayback copies, truncated PDF, 403 on the organiser's magazine).
- Brightlands Symposium 2024 and 2025 days; 2024 city taken from the 2025 page.
- CAMPROSA 2026 programme (image-only PDF).
- CIN Leadership Forum attendees (private forum).

## Progress log

- Batch started; app state read.
- All four series researched and loaded; Canasa Central and Canasa East marked done (researched on 24 Nov 2026 in the Canada pass).
