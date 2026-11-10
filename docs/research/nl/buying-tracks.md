# Netherlands: every way an agency can get a drone or dock, and how to track each

Netherlands · 6 Nov 2026 · Companion to `buying-process.md` (route numbers match). Each track names the document it leaves, where it is published, and the research source (`feed`, `research:nl:<slug>`) that watches it. Ids are saved pages; ⚠ = not yet checked.

## Buying routes
| # | Route | Typical case | Paper trail | Where published | Research source |
| --- | --- | --- | --- | --- | --- |
| 1 | Small buy below the single-quote limit (usually 50,000) | One drone for a fire team; vendor-paid pilot | Order, invoice; inkoopstartformulier above 30,000 at some buyers `8854fa6e` | Not published; Woo request; annual accounts | `nl-budgets`, `nl-councils` |
| 2 | Several quotes (50,000 to the EU threshold) | A dock plus a year of service for a veiligheidsregio | Invitation to 3–5 firms `aa5169f7` | Not published; sometimes a TenderNed "onderhandse" notice ⚠ | `nl-tenders` |
| 3 | National notice | Rijk works from 1.5M `44314a71` | TenderNed notice and award | TenderNed | `nl-tenders` |
| 4 | EU tender (≥ 140,000 Rijk, ≥ 216,000 others, ≥ 432,000 utilities) | Politie drone framework, Dutch Drone Group B.V., 1.5M `e6bd5ddb`; DV&O UAS, COBBS, 1M `9ae65f77` | TenderNed notice forwarded to TED; award notice | TenderNed + TED | `nl-tenders`, `p0-b-ted` |
| 5 | Framework / central buyer | Rijk drone framework for Douane, FIOD, BCN, NVWA, ILT, RWS (IUC Belastingdienst, 4.8M, from 1 Aug 2023) `a1fddf77` | Framework notice naming the buyers; call-offs not published | TenderNed + TED; annual reports | `nl-frameworks` |
| 6 | Joint buy | Veiligheidsregio's are joint bodies of municipalities `b1933f32`; Drone2Go partners `04d27ca2` | Cooperation agreement; board papers | Blad gemeenschappelijke regeling; open.rijkswaterstaat.nl | `nl-councils` |
| 7 | Rental, lease or service | Veenendaal fire DFR pilot on Dronebotics' dock network `757c1618`; DJI Dock 3 trailer rental `b004c40c` | Service contract; press release | Region and vendor pages; trade press | `nl-market`, `nl-media` |
| 8 | Innovation procurement or POC | Drone2Go POC4 (police BVLOS for 112 calls) `9cf42920` | Programme report; innovation-partnership notice | open.rijkswaterstaat.nl; TenderNed | `nl-tenders`, `p0-c-agency` |
| 9 | Pilot, research project, grant or gift | Interreg "Emergency Drone" with Veiligheidsregio Twente `6a941179`; BDuR `e8c33032`; gifts `33f19a88` | Project page; grant decision; board decision on a gift | Interreg site; Staatscourant; board papers | `nl-funding`, `nl-councils` |
| 10 | Defence route (ADV) | COMMIT UAS under 2009/81/EC `21191328`; single-source drone teams `34b9ad88` | TED notice when published; nothing when classified | TED | `nl-tenders` |
| 11 | Exception: single supplier or add-on | Adding docks to a network (art. 2.32–2.33) `e4f3f8ff` | Negotiated procedure; VEAT notice (Havenbedrijf Rotterdam DronePort) `a6dab033` | TED | `nl-tenders` |

## Traces that appear whatever the route
| Step | Trace | Where | Research source |
| --- | --- | --- | --- |
| Money in the budget | Kaderbrief (by 30 Apr), ontwerpbegroting, zienswijze (Wgr art. 34–35) `c9343be4` | Region sites, council papers (Open Raadsinformatie, iBabs, Notubiz) | `nl-budgets`, `nl-councils` |
| Board decision | Algemeen/dagelijks bestuur decisions; mandaatbesluiten `fe3179e1` | Blad gemeenschappelijke regeling (officielebekendmakingen.nl) | `nl-councils` |
| Flight permit | ILT exemption (BVLOS), ROABL route `98d1c0cf`; older exemptions in the Staatscourant `43ade320`, `6ddacc62` | Staatscourant; Woo request for unpublished ones (country map J.4) | `nl-permits` |
| Airspace | GoDrone mission plan in a CTR `3cd20530`, `fe80360b` | Not public | — |
| Privacy | GEB (DPIA) before a drone buy `f28de2ff` | Rarely public; Woo | `nl-parl` |
| Parliament | Kamervragen and answers, motions `5accad05` | tweedekamer.nl, officielebekendmakingen.nl | `nl-parl` |
| Press | Region and police news, Dronewatch, Securitymanagement | Sites, Google News | `nl-media`, Google News per account |
| Job ads | Drone pilot or coordinator posts ⚠ none found in Phase 0 | werkenbijdepolitie.nl, werkenvoornederland.nl | `nl-market` |
