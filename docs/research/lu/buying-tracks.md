# Luxembourg: every way an agency can get a drone or dock, and how to track each

Luxembourg · 6 Nov 2026 · Companion to `buying-process.md` (route numbers match). Each track names the document it leaves, where it is published, and the research source (`feed`) that watches it. Ids are saved pages; ⚠ = not yet checked.

## Buying routes

| # | Route | Typical case | Paper trail | Where published | Research source |
| --- | --- | --- | --- | --- | --- |
| 1 | Below 79 000, no justification (RGD art. 151) `c011a0fc` | A few hand-flown drones or a first dock for CGDIS GATO or police SUPA; CGDIS drones never appeared on TED (77 CGDIS notices since 2024, none for drones) | Order and invoice; CGDIS budget line | Not published; CGDIS annual report, board items `ae0aca63` | `p0-a-agencies` (annual reports), `lu-news` |
| 2 | 79 000 to 144 986,80 with three candidates (law art. 20 (3)) `30de68cb`, `ae5087af` | Several drones plus training | Consultation of ≥ 3 candidates; no notice | Not published | `lu-news`, annual reports |
| 3 | National open procedure (art. 10, 18) `30de68cb` | Sub-central buyer (CGDIS, commune) from 144 986,80 up to 216 000 | Notice "LU.OUV" and award on pmp.lu | pmp.lu `413cd057`, `b3880c9c` | `lu-tenders` |
| 4 | EU procedure (Book II): ≥ 140 000 central, ≥ 216 000 sub-central `e6af0b20` | Army micro UAS 2023 (award 258 620,69 EUR) `a2689f60`; Army micro UAS 2026 (TED 462816-2026) `4d2672f7` | TED notice + award notice; same on pmp.lu ("EU.OUV") | TED, pmp.lu | `lu-tenders` (TED API search: buyer-country=LUX, FT "drone", "UAS") |
| 5 | Framework or central purchasing (art. 22, 23) `30de68cb` | ⚠ No drone framework found. CGDIS runs its own frameworks (pagers, respiratory kit) on TED | Framework notice naming the buyers; call-offs not published | TED, pmp.lu | `lu-tenders` |
| 6 | Joint purchase (art. 24) `30de68cb` | Police/Army share the H145M helicopters (SUPA page `3ec3d4fb`); a shared drone or dock buy would follow the same path ⚠ | One notice naming both buyers | TED, pmp.lu | `lu-tenders` |
| 7 | Public-to-public, in-house (art. 8, 9) `30de68cb`; CGDIS acts for communes (CGDIS law art. 71) `3589da99` | Communes do not buy fire drones; CGDIS does | Conventions; CGDIS board items | CGDIS annual report | `p0-a-agencies` |
| 8 | Rental, service, leasing | Police helicopter missions by a private operator (bill 8653) `494cfbc4`; SUPA moves into rented space in LAR's hangar 3 with drone storage (police report 2025) `b2c128fe` | Service contract; bill files | chd.lu, pmp.lu | `p0-a-chd`, `lu-tenders` |
| 9 | Research or experimentation (art. 20 (1) c), gifts (CGDIS board, art. 18) `30de68cb`, `3589da99` | ⚠ none found | Board decision; project page | CGDIS report, EU project sites | `lu-news`, `lu-market` |
| 10 | Defence route (2012 law) `33262de0` | Army drones and counter-drone (jammers, 524 890,00 EUR, MC2 Technologies `e25ac1a3`; counter-drone, not DFR) | TED (defence notices); secret purchases unpublished (art. 60) | TED | `lu-tenders` |
| 11 | Exception: urgency, single supplier (art. 20 (1) e–f; art. 64) `30de68cb` | Adding docks to an existing network ⚠ | Reasoned decision (art. 21 "Obligation de motivation") | Not published below EU level | `lu-tenders` |

## Traces that appear whatever the route

| Step | Trace | Where | Research source |
| --- | --- | --- | --- |
| Need | CGDIS: "Bei enger Nofuerderung duerch … de COS" `60b60710`; police: SUPA mission list `3ec3d4fb` | Magazine Honnertzwielef112, police site | `p0-a-agencies` |
| Money | CGDIS board: annual budget and "plans pluriannuels d'investissement" (CGDIS law art. 18) `3589da99`; state budget for Police/Army ⚠ | CGDIS annual report `ae0aca63`; budget law ⚠ | `p0-a-agencies` |
| Tender | pmp.lu notice (national or EU); TED from 140 000 / 216 000 | pmp.lu, TED | `lu-tenders` |
| Flight approval | State aviation under DAC supervision (bill 7680) `7b2d0ad8`; operational authorisation for the SPÉCIFIQUE category `a4388b7f` | Not public | `p0-a-gov` |
| Location | SUPA moves to LAR hangar 3, Findel, in 2026, with drone storage `b2c128fe` | Police annual report | `p0-a-agencies` |
| In use | Annual reports, press (Tageblatt 2025 on police drones `cedb5fe8`; RTL Today Police Day 2025 `589e43d7`) | Police and CGDIS sites; press | `lu-news`, `lu-gnews` |
| Parliament | Questions and answers on drones (QP 4604 answer, 24 Sep 2026, counter-drone `4b110c65`) | wdocs-pub.chd.lu PDFs | `p0-a-chd` |

## Portals and their terms (6 Nov 2026)
- **pmp.lu** (redirects to pmp.b2g.etat.lu): the state's tender portal (Atexo). Keyword search works by plain GET (`?page=Entreprise.EntrepriseAdvancedSearch&AllCons&keyWord=<word>`); keywords are OR-ed, so "station d'accueil" returns 1 894 unrelated notices. robots.txt allows all (country map G).
- **TED**: search API, free. Luxembourg drone notices are only the Army's (2023, 2026). CPV 35613000 returns 0 for Luxembourg.
- **Legilux**: the site is JavaScript; the law texts come from `data.legilux.public.lu/filestore/…/fr/html/…` and the SPARQL endpoint `data.legilux.public.lu/sparqlendpoint` (consolidated versions are listed there).

## How to track one agency
1. pmp.lu keyword searches (drone, drones, UAS) and TED (buyer-country LUX, "drone", "UAS"), each run in `lu-tenders`.
2. Google News per account (`lu-gnews`), in French, German and English.
3. Its yearly report: police (`ra-2025.pdf` `b2c128fe`), CGDIS annual report and Honnertzwielef112.
4. Parliament answers on chd.lu.

The likely path to a first dock: a CGDIS GATO or police SUPA purchase below 79 000 (route 1), invisible until the annual report or the press reports it. Watch routes 1 and 4 together.
