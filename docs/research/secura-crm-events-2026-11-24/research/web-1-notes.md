# Secura CRM accounts at events, web list 1 (24 Nov 2026)

Owner, 24 Nov 2026: track our FlytForce accounts tagged Secura at events, "find what events they go to and appear at". List: `web-1.json` (49 accounts). Picks, load file and write log: `web-1/` (`picks/*.tsv`, `load/web-1-a.json`, `load/web-1-a-write.txt`).

## How it was done

- Per account: the account's own site (news, events, insights pages), WebSearch in English and the country's language, then the organiser's exhibitor page or trade press for each candidate.
- The local Firecrawl search (`web-search.mts`, `event-radar-search.mts`) returned no hits or broken result links today, so WebSearch found the candidates. Pages were saved with `save-rendered-picks.mts` (local Firecrawl render, FEED=events, no AI read) and read with `page-text.mts`.
- Only the company name went into searches. No CRM data, no LinkedIn, no logins.
- Rows were loaded with `load-events-people.mts` (dry run, then `--write`). Every row is written kept.

## Rows added (4 presences, 2 new events)

| Account | Event, edition | Role | Proof page | Words |
| --- | --- | --- | --- | --- |
| 24/7 Drone Force (ZA) | Securex South Africa 2026, Midrand, 2 to 4 June 2026 (**new series and edition**) | exhibitor | `8e813dc6-1fe3-4023-851d-517e32e59455` (organiser's exhibitor page, Wayback copy of 24 Jan 2026) | "**Stand**: G1, C3" |
| Norfolk Constabulary (GB) | The Emergency Tech Show 2026 (existing edition) | exhibitor | `dfddfb7d-39ca-4a65-bee8-134fd9325648` (organiser's exhibitor page, Wayback copy of 19 Jan 2026) | "Norfolk Drone Training Academy ... Stand: B1" |
| Saudi Sicli (SA) | Intersec Saudi Arabia 2026 (existing edition) | exhibitor (announced) | `98c4f5c0-b3f4-4aad-9202-e3a871dbbf3a` (Zawya, organiser's press release, 11 May 2026) | "more than 500 exhibitors, including Bristol, Naffco, Axis, Genetic, Saudi Sicli, Al Alamya and Elm" |
| Port of Martinique (FR) | Seatrade Cruise Global 2025, Miami (**new series and edition**) | delegation | `425d17b4-1cc2-4446-948b-206be89d02f4` (Riches Karayib, trade press) | "Through the voice of the Grand Port Maritime, the Comité Martiniquais du Tourisme, ..." |

- **Securex South Africa** is a different show from the Poznań "Securex" already in the app. The edition was created from `371ff46e-b98d-4ef6-91c8-efdd49206eb8` (Mining Weekly, 27 Mar 2026: "Taking place from June 2 to 4 at the Gallagher Convention Centre in Midrand"); the organiser's own exhibitor page (`8e813dc6`) states "2-4 June - Gallagher Convention Centre".
- **Norfolk Constabulary:** the stand is the force's Norfolk Drone Training Academy. The academy's brochure in the show's own ETS2025 exhibitor library (`2181b504-70b7-4f51-ba03-14966ba06d89`) says "Norfolk Constabulary conduct over 1900 deployments a year". The exhibitor page names only the academy. Undo the row if the owner wants the academy kept apart from the force.
- **Port of Martinique:** the article gives no stand; it says the island's presence was voiced by the port, and quotes Bruno Mencé, Chairman of the Board of the Grand Port Maritime de la Martinique, at the show. Recorded as delegation. No dates set (only the trade press states 8 to 11 April 2025).
- Seatrade Cruise Global 2025 and Securex South Africa 2026 are new series; no other editions were added.

## Found but not loaded (open questions)

- **BauWatch Group: Intersolar Europe 2024** (Munich, 19 to 21 June 2024, Hall C4, Stand 674), page `fbafc363-5ba8-4199-850c-0880abe0f8d0` (BauWatch's own news post). Not loaded: the app's event matcher scores "Intersolar Europe" 0.62 against the existing series "Intersec Europe" and would have put a 2024 edition under that series. A person needs to create the Intersolar Europe series by hand (or the matcher needs a "new series" option), then this presence can load.
- **24/7 Drone Force: Securex South Africa 2027** (1 to 3 June 2027). The live exhibitor page `5963e015-5daa-4d07-b02a-69ab44a42ba3` shows "Hall: 2 Stand: B13a" on the 2027 site, but the saved text does not state the year, so it may still be the 2026 stand. Not loaded.
- **Securitas Inc (US): GSX 2026, Booth 1905** (securitasinc.com press release, 26 Aug 2026, not saved). There is no Securitas US guarding account; the only US Securitas account is Securitas Technology, a different company. Held: owner to say whether the group account Securitas AB should take it.
- **Heliguy: heliguy and DroneControl Live Action Demo, 2 July 2025** (organiser), page `044ae1b9-caf8-48ff-96ef-31530ed6c02a`. Not loaded: the saved text names it only as "a Live Action Demo", too generic for the event matcher.
- **Halo Robotics: Indo Defence 2024, Booth A 038** (seen in a Sourcehere search snippet). The saved directory pages (`b7b44678-15d9-49da-800c-4dc238004d37`) do not show the booth line. Not loaded.
- **Saudi Sicli: Intersec (Dubai) 2025** exhibitor listing (Messe Frankfurt). The address now redirects to the 2026 list page and the saved copy (`a75dcf20-2326-4b99-8950-76cedfc5dcbc`) is an empty shell. Not loaded.
- **Per Mar Security Services: AB Show 2024** (Athletic Business buyers guide). The page answers HTTP 403 to our fetch and Firecrawl. Not loaded.
- **APM Terminals Callao: AAPA Latam 2025** (Lima, 24 to 27 June 2025). The press only lists a technical visit to the terminal, which is not a presence role. Not loaded.

## Already in the app before this pass (not changed)

Adesco, Cyprus Police, Droneland, Falcon Unmanned Systems, GeoAerospace, Heliguy, Inn Pro, Martin Fablet, Ministry of Defence (NL), MSS Security, Navigate, Ohio Drone Repair, Port Authority of Valencia, Prosegur, Securitas AB, Securitas Oy, Securitas Technology BV, Seiler, Autonomous Region of Sardinia, Ministry of the Interior (ES), Sirius Insights. These were checked for new editions where time allowed; nothing new could be proven.

## Nothing found (about 10 minutes each)

Ambos Security (own site has no news or events page; only a partnership press release with Security Robotics), Brandweer Glanerbrug, City of Bedford Heights, Drone Security (NL), DSLR Pros (only XPONENTIAL 2023, before the window), Eurocash1, Karakitsos Security, La Plata County, Police zone Westkust (5461), Royal Thai Police, Security Vision Networks, SOS Alarmtech Security, Technologic DOO, Thurgau Cantonal Police, Trigion (trigion.nl now redirects to Facilicom), Varel Security, RawTech, Connect and Protect (organisation not identified).

## Skipped

- **FlytBase:** ours, never recorded.
- **Siemens:** no country or domain in the CRM row, and the group exhibits at hundreds of events; without knowing which Siemens company is meant, nothing was recorded.

## Competitors seen

None on the pages used.
