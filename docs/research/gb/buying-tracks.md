# United Kingdom: every way an agency can get a drone or dock, and how to track each

United Kingdom · 6 Nov 2026 · Companion to `buying-process.md`, which covers who decides, the money bands and the rules of each route; the route numbers match. Each track names the document the route leaves, where it is published, and the research source (`feed`) that watches it. Ids are saved pages; ⚠ = not yet checked.

## Buying routes

| # | Route | Typical case | Paper trail | Where published | Research source |
| --- | --- | --- | --- | --- | --- |
| 1 | Small buy below the notice band (< £30,000 incl. VAT sub-central; < £12,000 central) | One or two drones; quotes under the force's CSOs | Quotes, purchase order; maybe a PCC decision record | Not published; FOI on request; sometimes a PCC decision log | `gb-c-decisions` |
| 2 | Below-threshold notice (£30,000 to £207,720 sub-central; £12,000 to £135,018 central) | Cambridgeshire PCC "2 x DJI M4TD drones for training team" `97a33fb7`; Suffolk and Norfolk drones `c765832b` | Below-threshold tender notice and/or contract details notice ("Below threshold - limited competition") | Find a Tender (since 24 Feb 2025), Contracts Finder (before) | `gb-c-fts`, `gb-c-cf`, `p0-c-proc` |
| 3 | Full Act procedure (≥ £207,720 sub-central, ≥ £135,018 central, incl. VAT) | Open or competitive flexible procedure for a fleet or service | Tender notice, assessment summaries, contract award notice, contract details notice | Find a Tender | `gb-c-fts` |
| 4 | Call-off from a framework | BTP Project Falcon DJI Dock 3 call-off from KCS Y23046 Lot 4 (iRed, £286,587) `f3f1a85f` | Contract details notice ("Call-off from a framework agreement") | Contracts Finder / Find a Tender | `gb-c-cf`, `gb-c-fts`, `gb-c-fw` |
| 5 | Call-off from a dynamic purchasing system (mini competition) | Met for the NPCC "NPCC DFR Docks and Drones", YPO DPS 1148, Colena, £363,353.54 `b50d597d` | Contract details notice ("Call-off from a dynamic purchasing system") | Contracts Finder / Find a Tender | `gb-c-cf`, `gb-c-fts`, `gb-c-fw` |
| 6 | National programme buy | NPCC Drones Programme: one force (the Met) buys for the programme; Home Office money `d00d0f15` | Award notice; Parliament written answers | Contracts Finder / Find a Tender; Parliament API | `gb-c-fts`, `gb-d-parl`, `p0-c-parl` |
| 7 | Joint buy between forces | Suffolk and Norfolk `c765832b` | One notice naming both PCCs | Find a Tender | `gb-c-fts` |
| 8 | Managed service or drone-as-a-service | BlueLight Commercial managed service for unmanned aircraft ⚠; Leicestershire Police drones under CPV "Financial leasing services" `363e4c76` | Award notice | Contracts Finder / Find a Tender | `gb-c-cf` |
| 9 | Pilot or trial with partners | Norfolk DFR trial with the NPCC, Home Office and UEA `0473df3e`; Premier League DFR pilot ⚠ | Press release; grant paper; sometimes a notice | NPCC newsroom; force sites; Find a Tender | `gb-d-media`, `gb-d-projects`, `gb-c-fts` |
| 10 | Third-party money | Network Rail pays for BTP's drone compound `6ede6d2c` | Partner press release | Network Rail media centre | `gb-d-media` |
| 11 | Gift, loan or sponsorship | Derbyshire: gifts above £10,000 go to the PCC `b6137ba6` | PCC decision | PCC decision log | `gb-c-decisions` |
| 12 | Scotland | SPA "Remotely Piloted Aircraft Systems" notices (2022) ⚠ | Contract notice and award | Public Contracts Scotland | `gb-c-pcs` |
| 13 | Wales | Welsh force or fire service notice | Notice | Sell2Wales and Find a Tender | `gb-c-s2w` |
| 14 | Northern Ireland | PSNI or NIFRS above £50,000 | eTendersNI competition | eTendersNI | `gb-c-etni` |

## Other traces to watch
| Trace | What it shows | Where | Research source |
| --- | --- | --- | --- |
| PCC decision records | Drone buys and DFR money per force (Northamptonshire decision 442 "Operational Drones with Colena-Heliguy" `f6141a91`; Lincolnshire 20-2024 `6ea2efc6`) | PCC websites | `gb-c-decisions` |
| Police and crime panel minutes | Questions on DFR (Cleveland, 3 Feb 2026 `40d3760e`) | Council committee sites | `gb-c-decisions` |
| Fire authority minutes | Fire drone plans | Fire authority sites | `gb-c-decisions` |
| Grant reports and budgets | Police grant, NPCC programme money | gov.uk; Parliament | `p0-a-budget`, `gb-d-parl` |
| Airspace notices | Temporary Danger Areas for DFR BVLOS (Met TDA `d48171a4`) | NATS AIS, CAA airspace change portal | `gb-c-permits` |
| Framework notices | Supplier lists and new frameworks (YPO 1356 ⚠) | Find a Tender | `gb-c-fw` |

## Portals
| Portal | Covers | Access | Notes |
| --- | --- | --- | --- |
| Find a Tender | All Act notices since 24 Feb 2025 (UK-wide) | OCDS API, about 12 requests per 2 minutes | Site search ignores the keyword without a browser; scan the API by date window |
| Contracts Finder | England notices up to Feb 2025, still read | Search API and OCDS JSON per notice | HTML answers 403 to some fetches; save the JSON |
| Public Contracts Scotland | Scottish notices | API (scanned Jan 2019 to Nov 2026) | Home page saved but unreadable |
| Sell2Wales | Welsh notices | No API | Firecrawl site search ⚠ |
| eTendersNI | NI competitions | Title search | "drone" found nothing |
