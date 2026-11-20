# Bulgaria: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. mvr.bg, lex.bg and burgas.bg answer plain requests with `403`; the app saved mvr.bg and burgas.bg pages through its Firecrawl fallback. lex.bg was not used (the procurement law was read from the АОП PDF instead). cpc.bg and customs.bg did not answer.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Makes of the Border Police and fire service drones** (ГДГП 30 VTOL systems, 34 drones, tethered systems; ГДПБЗН 29 thermal drones) | The notices give specifications only. Ask ГДГП or ГДПБЗН, or read the tender documents on ЦАИС ЕОП? This decides whether DJI is already in use. |
| 2 | **Draft decree on state drone flights** (strategy.bg consultation, closed 14.08.2026) | Watch for its adoption in the State Gazette, and add strategy.bg consultations on drones as a saved search? |
| 3 | **ЦАИС ЕОП (app.eop.bg)** | A script application; our save held 10 characters [`912c84b7`]. Read national notices through another route (its open data, by hand), or rely on TED? |
| 4 | **Bulgarian word list** (country map, block H) | Approve it, and add a Bulgarian (`bg`) list and `BG: "bg"`? Today Bulgarian pages sort as noise. |
| 5 | **TED connector for BG** | TED holds about 150 Bulgarian drone notices since 2016 (buyer country BGR). Add a TED connector for Bulgaria? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | app.eop.bg buyer profiles and procedures (ГДПБЗН buyer 2526, ГДГП) | Script application [`912c84b7`] | Tender documents with drone makes; direct awards under 25,564.59 EUR |
| 2 | mvr.bg structure pages (ОДМВР, РДПБЗН lists) | `403` to plain requests; not found through search | The 28 regional police and fire directorates as accounts |
| 3 | lex.bg (consolidated laws) | `403` to plain requests | Not needed for ЗОП (АОП PDF used); the Civil Aviation Act and the МВР Act in consolidated form |
| 4 | ЗОП beyond page 30 and ППЗОП | The PDF save was capped at 30 pages [`ba0fba3f` holds the start] | Central purchasing (ЦОП) articles, framework and urgency rules, internal rules |
| 5 | cpc.bg (КЗК) decisions | No answer to curl; the saved page holds only its frame [`6db7bafd`] | Complaints on drone tenders |
| 6 | caa.bg ordinance Н-6, full text | The saved page holds the start only [`386efab8`] | Specific category, BVLOS, geographic zones |
| 7 | parliament.bg parliamentary control | Search found no written question on drone fleets | МВР and ГДПБЗН drone counts and makes; any line on Chinese drones |
| 8 | bta.bg article body | Subscription wall after the first lines [`ad6c6950` holds the opening] | Full Border Police release |
| 9 | ГДИН (prisons), Военна полиция, Bulgarian Ports Infrastructure Company, Sofia airport | Not reached | Account lists and drone or counter-drone use |
| 10 | Изпълнителна агенция по горите (iag.bg) | Only an undated plans article was saved [`f1415ebe`] | Forest service drones |
| 11 | КЗЛД (data protection commission) | Not tried | Rules on police drone footage |
| 12 | Public finance law (budget calendar), municipal budgets | Not saved | When municipalities and МВР plan drone money |
| 13 | DJI dealers' public-sector references (drones.bg, store.dji.bg) | drones.bg answers `418`; references not on saved pages | Which dealer sells to МВР, ГДПБЗН or municipalities |
| 14 | Job ads (МВР, municipalities) | Not searched | Drone pilot and drone coordinator posts |

## Events research (18 Nov 2026)
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | Bulgarian Security Summit 2026 full programme (bulgariansecuritysummit.com/agenda, run.events app) | Sessions open in script pop-ups; the app is behind a sign-in | Day 2 fire safety and critical infrastructure panels: speakers from ГДПБЗН, СДПБЗН or municipalities |
| 2 | Facebook posts of ГДПБЗН, МВР, Академия на МВР, Inter Expo Center | Facebook needs a login | Named staff at conferences (e.g. ГДПБЗН conference 9 to 10 Feb 2026 in Sofia, Седмица на пожарната безопасност 2026) |
| 3 | customs.bg news item on a Bulgarian delegation (Гинка Конярска) | customs.bg did not answer | Customs Agency staff at international conferences |
| 4 | csd.eu event "Противодействие на контрабандата на цигари на Балканите" | HTTP 4xx | Customs Agency speakers |
| 5 | coe.int CDPPS 2024 "List of participants" and speakers' CVs (PDF links on `b366a611`) | Not opened in this pass | Other ГДИН staff at CDPPS 2024 |
| 6 | Inter Drone Expo exhibitor list 2025 and 2026 | Company names are images or script; the saved copy holds addresses only (`face1231`) | Competitor and DJI dealer stands |
| 7 | Седмица на пожарната безопасност 2025 regional PDF programmes (on `059cfe9b`) | 28 PDFs, not opened | Regional РДПБЗН open days; not conference speakers |
| 8 | Bulgarian Security Summit 2026 full programme (bulgariansecuritysummit.com/agenda/, run.events widget) | Session list loads in the run.events event app widget; only the highlights are page text | Session titles and speakers, any drone or counter-drone session (event audit p1, 20 Nov 2026) |
