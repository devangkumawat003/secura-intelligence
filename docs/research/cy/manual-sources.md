# Cyprus: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. gov.cy, police.gov.cy and drones.gov.cy answer plain requests with a `403`; their pages came through Firecrawl. The Treasury's award lists on data.gov.cy are CSV files, which the app cannot save; the drone rows of the 2025 and 2026 files were copied unchanged into the app as the publisher's text. The northern part of the island is outside government control and out of scope.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Police tender Δ.Ο 51/2026** (four drones and one "ΣΥΣΤΗΜΑΤΟΣ ΣΤΑΘΜΟΥ ΒΑΣΗΣ Μ.Ε.Α", awarded to RAR ALL DIGITAL LTD, 31,060 EUR) | Get the tender documents from eProcurement (may need a free supplier login) or ask the winner: is the base station a DJI Dock? It would be Cyprus's first public dock. |
| 2 | **Police tender 15/2025** (one drone system, 309,872 EUR, Σπυρος Χουτρης (Λευκονοιτζιάτης) και Υιοί Λτδ) | Which make and model? The TED notice does not say. |
| 3 | **Award CSVs on data.gov.cy** (Κατάλογος Δημοσίων Συμβάσεων που κατακυρώθηκαν, one file a year from 2022) | Add a CSV reader as a saved search for drone and dock words? It lists every winner and value. |
| 4 | **Greek word list for Cyprus** (country map, block H) | Approve the Cypriot forms (Μ.Ε.Α, ΣΜΕΑ, τετρακόπτερο) and `CY: "el"`? Today Cyprus is searched with the English words only. |
| 5 | **KTV Working Drone** | It says on social media that it is the first company with a DCA certificate of its kind and pairs a DJI Dock 3 with ground cameras. Worth a partner contact? Its saved web page has no dock words [`bcca331c`]. |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | parliament.cy (questions, committee reports) | `403` to plain fetch; robots.txt forbids ClaudeBot (recorded only); not tried through Firecrawl | Police and fire drone fleets, budgets, any line on DJI or Chinese drones |
| 2 | police.gov.cy (police drone unit pages, press releases) | `403` to plain fetch; not reached | Current name of the police drone unit, fleet, docks |
| 3 | fs.gov.cy (Fire Service) | robots.txt `Disallow: /` (recorded only); home page thin | Fire Service drone team, bases |
| 4 | eProcurement tender documents (Δ.Ο 51/2026, 15/2025, F.D 77/2026) | Documents behind the tender menu; negotiated procedures need a login [`5fe2b63e`] | Technical specifications: dock or base station, make |
| 5 | CyLaw schedule PDFs of ν. 52(Ι)/2022 (list of the 20 municipalities) | Links point to a local host that does not resolve | The official list of municipalities and their districts |
| 6 | DCA operator register CSV (data.gov.cy) | The app refused to store the address (too long); dataset page saved [`400f87e8`] | Licensed specific-category operators (dealers, universities, any public body) |
| 7 | moa.gov.cy Forestry Department announcement on drones (2022) | Only the title came through [`f3fadcfc`] | EU-funded forestry drones |
| 8 | Ambulance service, JRCC, Customs, Prisons, airports | Not reached | Drone use outside police and fire |
| 9 | Data protection commissioner (dataprotection.gov.cy) | Not reached | Rules for police drone video |
| 10 | DJI Cyprus Facebook post of 30 Apr 2026 (drone ban lifted) | Social media | Date the March 2026 civil drone ban ended |
| 11 | Job ads (police, fire service) | Not searched | Drone pilot and drone coordinator posts |

## Events research (18 Nov 2026)

| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 12 | Cyprus Civil Defence Facebook post on the European Civil Protection Forum, 3 to 6 Nov 2026 | Facebook | Which Civil Defence officers went to Brussels and whether they presented |
| 13 | Cyprus Police and Fire Service Facebook posts (UAV demonstration at the police and public event in Limassol; the Fire Service "Υπερσύγχρονα drones" video) | Facebook | Named drone officers and where the drones were shown |
| 14 | BATTLEFIELD ReDEFiNED 2026 speaker list (battlefieldredefined.com; b2match agenda) | The saved b2match agenda shows times and sessions without speaker names [`a6a197ad`]; the event site now shows the 2028 teaser | National Guard, Police and Fire Service speakers |
| 15 | DBDC conference "Cyprus National Guard Digital Transformation in the Age of Artificial Intelligence War" 2025 programme (dbdcgroup.com) | Not saved; the Ministry of Defence press release names no speakers [`cc10ff82`] | Ministry of Defence, National Guard, Police and Fire Service speakers on UAV and counter-drone |
| 16 | USPE European Police Sport Conference 2026 in Larnaca (Instagram) and the Europol mapping report press conference (26 Jun 2026, Facebook and Instagram) | Social media | Cyprus Police officers by name and role |
