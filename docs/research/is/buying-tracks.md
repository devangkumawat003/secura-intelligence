# Iceland: every way an agency can get a drone or dock, and how to track each

Iceland · 6 Nov 2026 · Companion to `buying-process.md` (route numbers match). Each track names the document the route leaves, where it is published, and the research source (`feed`, `research:is:<slug>`) that watches it. Ids are saved pages; ⚠ = not yet checked.

## Buying routes

| # | Route | Typical case | Paper trail | Where published | Research source |
| --- | --- | --- | --- | --- | --- |
| 1 | Direct buy below the thresholds (state < 20.657.000, municipal < 31.871.000) | NE police: six DJI Dock 3 drones, "15 milljónir við kaup á búnaði" `b3725c6c`; one dock drone "kostar þrjár milljónir" `327d74fe` | Price comparison (24. gr.); municipal verðfyrirspurn; invoice | Not published; news may report it | `is-mkt-media`, `is-gnews-a` |
| 2 | National or EEA tender | LHG SAR helicopter lease via Fjársýslan, TED award 19 Mar 2025 `8e12dc7f` | Notice, award | utbodsvefur.is; TED (ISL) | `is-rec-tenders` |
| 3 | Fjársýslan framework / call-off (örútboð) | ⚠ no drone framework found | Framework notice; call-offs mostly not published | utbodsvefur.is; Fjársýslan contract list (script page ⚠) | `is-rec-tenders` |
| 4 | Dynamic purchasing system | ⚠ none found | DPS notice | utbodsvefur.is, TED | `is-rec-tenders` |
| 5 | Byggðasamlag (joint municipal body) buys for members | SHS, Brunavarnir Árnessýslu… `9b554689` | Byggðasamlag board minutes; budget | Byggðasamlag / municipal sites | `is-rec-councils` |
| 6 | Municipal grant to the state police | NE police asked six councils for 2,5 million kr. each `b3725c6c` | Police letter (bréf); council bókun | Municipal fundargerðir | `is-rec-councils` |
| 7 | Rental / service from an operator | EMSA flies Hermes 900 / Tekever AR5 for LHG `9cd207cd`, `eeae1f45` | EMSA service request; LHG news | emsa.europa.eu; lhg.is | `is-mkt-media` |
| 8 | Innovation partnership or research buy (38.–39. gr.) | "tilraunaverkefni til tveggja ára" `b3725c6c` | Notice (innovation) or none (research goods) | utbodsvefur.is / none | `is-rec-tenders`, `is-mkt-projects` |
| 9 | Add-on to an existing system (39. gr.) | More docks on an existing network (our reading) | Negotiated, no notice | Not published | `is-mkt-media` |
| 10 | EU money | ISF "EES búnaður", "Eurosur búnaður" `0f2bd76c` | Fund project list | stjornarradid.is | `is-mkt-projects` |
| 11 | Defence and security regulation | ⚠ none found | ⚠ | ⚠ | `is-rec-tenders` |

## Traces that appear whatever the route

| Step | Trace | Where | Research source |
| --- | --- | --- | --- |
| Plan | Brunavarnaáætlun (5 years, approved by HMS) `9b554689`, `7a12e73f` | Municipal / HMS sites | `is-rec-budgets` |
| Money (municipal) | Fjárhagsáætlun (by 15 Dec), viðauki `f738d8e7` | Municipal sites | `is-rec-budgets` |
| Money (state) | Fjárlög per embætti `787c39bb` ⚠ lines not saved | stjornarradid.is, althingi.is | `is-rec-budgets` |
| Co-funding decision | Council bókun on the police grant `b3725c6c` ⚠ minutes not saved | Municipal fundargerðir | `is-rec-councils` |
| Flight | Registration (flydrone.is) `cbbb2033`; BVLOS authorisation `dd13c58e`; police exemption 1360/2024 `1b6ac659`; temporary bans that exempt police drones `23647333` | Samgöngustofa; almannavarnir.is | `is-rec-permits` |
| Privacy | Mat á persónuáhrifum filed by the police `327d74fe`; Persónuvernd rulings `ca9e2f17` | Persónuvernd | `is-rec-permits` |
| Parliament | Questions and answers (2015 answer `2f3cecf2`) | althingi.is (bot check; Firecrawl) | `is-mkt-althingi` |

## Portals and their terms (recorded, not obeyed; owner 5 Nov 2026)
- **utbodsvefur.is:** national notice portal; robots.txt `Disallow: /` (recorded only) ⚠ not yet read.
- **TED:** EEA notices, buyer country ISL; free search API; no drone notice on 5 Nov 2026.
- **Fjársýslan (island.is/s/fjarsyslan):** contract list loads as a script blob ⚠.
- **Municipal fundargerðir:** each municipality's own site ⚠ not mapped.

## How to track one agency
1. Its municipality's fundargerðir (bæjarráð/byggðarráð) and fjárhagsáætlun (dróni, dróna, drónar, dokka).
2. utbodsvefur.is and TED (CPV 35613000).
3. Icelandic news (Google News, `is-gnews-a`).
4. Its own site and the brunavarnaáætlun (fire).
