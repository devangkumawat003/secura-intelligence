# United Kingdom (GB): full sweep, 12 Nov 2026

**Where I stopped:** done (12 Nov 2026). Part 1, Google News for all 456 accounts, one Firecrawl web search for all 456 accounts, follow-up searches, the code scan of every saved page and `deep-candidates.tsv` are complete. Left for the main session: `read-unread.mts gb` (the web-loop saves ran with `AUTO_READ=0`, see Part 2).

Brief: `../BRIEF-sweep.md`. Worklist: 456 accounts (`worklist.csv`): 216 municipalities, 144 prisons, 35 fire, 14 regional, 11 EMS, 10 airports, 5 ports, 5 local police, 4 environment, 3 forestry, 3 military police, 3 SAR, 2 national police, 1 customs.
Builds on the 11 Nov dock pass (`../../gb-docks-2026-11-11/`), which covered police forces, Contracts Finder (70 words), Find a Tender OCDS (Jun 2025 to Nov 2026), PCS, Sell2Wales, eTendersNI, Parliament (1,469 questions), CAA and NATS. Not repeated here; this run re-checks with every alias and aims at the worklist's segments (fire, councils, ports, airports, prisons, EMS, environment).

Nothing was accepted, rejected, linked or created in the app.

## Part 1: official records (feed gb-full-rec)
46 Firecrawl searches (`site:` searches per §G row plus segment searches with every dock alias and the dock-only aircraft names), limit 15 each. Firecrawl answered 429 (shared per-minute limit) on six searches; they were re-run with a 30 s back-off. Raw results: scratchpad `rec-results.txt`; every query is in `docs/research/logs/gb-searches.jsonl`.

| §G row | Searched | Outcome |
| --- | --- | --- |
| 3 Tenders: Contracts Finder | `site:` with drone in a box / docking station / drone dock; DJI Dock / M4TD / Matrice 4TD / M3TD / Matrice 4D; drone + fire / council / ambulance / port | nothing new (0, 0, 1 search-results page). The 11 Nov pass already ran the Contracts Finder API with 70 words. |
| 3 Tenders: Find a Tender | `site:` with dock aliases; DJI Dock / M4TD / Matrice 4TD / 3TD; drone + fire; drone + council; drone + first responder / BVLOS | only the known Cambridgeshire "DJI M4TD drones" (`97a33fb7`, already saved) and Sussex Woods landscape survey (not public safety). Firecrawl does not index Find a Tender notice text well; the 11 Nov OCDS scan stays the record (Feb to May 2025 half done, see manual.md). |
| 3 Tenders: TED | `site:ted.europa.eu` drone United Kingdom | 1 hit, not UK public safety. Nothing. |
| 3 Tenders: Public Contracts Scotland | `site:` drone / unmanned aircraft / RPAS | 0 (the 11 Nov API rescan 2019 to 2026 found no dock). |
| 3 Tenders: Sell2Wales | `site:` drone / UAV | 15 hits; saved the public-safety ones (see below). No dock word in any title. |
| 3 Tenders: eTendersNI | `site:` drone / unmanned aerial | 15 hits, all European Dynamics CfT workspaces (title not in the result); the 11 Nov quickSearch read them: PSNI UAS only, no dock. Not re-saved. |
| 3 Frameworks: YPO | `site:ypo.co.uk` drone "docking stations" | 2 hits (DPS 1148 user guide, DPS 1148 page), saved. |
| 3 Frameworks: KCS, CCS, ESPO, BlueLight Commercial | `site:` drone / uncrewed | KCS 0, CCS 0, ESPO 2 (security framework, toy), BLC 9 (Drones Market Engagement, BLC Drones RFI, NPAS RFI saved). |
| 2 Decisions: fire authority minutes | "fire and rescue authority" minutes + dock aliases; "fire authority" drones BVLOS | noise (US and Australian pages, old council packs). Nothing about a UK fire dock. |
| 2 Decisions: council cabinet / committee | council cabinet report + dock aliases / DFR; committee drones BVLOS | noise (US); one Cleveland Police news page (not worklist). |
| 2 Decisions: `site:gov.uk` "drone in a box" | parish / council papers | **Antrim and Newtownabbey Borough Council** economic development committee papers (3), Cheshire PCC update in Broxton and Wincham parish papers, Milton Keynes parish papers (Stantonbury, Woughton), Coventry transport innovation page: all saved (see below). |
| 4 Budget and grants: UKRI / Innovate UK / Future Flight | `site:ukri.org` dock aliases; Innovate UK "drone in a box" + fire / council / ambulance / coastguard | Evolve Dynamics self-charging DIAB grant (gtr 10125839) saved; Future Flight reports (no body named). |
| 5 gov.uk | `site:gov.uk` "drone as first responder" | london.gov.uk Mayor's answers (DFR, DFR (2), MPS use of drones) saved for the Met (not worklist). |
| 6 Permits: CAA | `site:caa.co.uk` dock aliases; BVLOS + fire / ambulance / police / coastguard | 7 hits, none a UK public-safety dock; 0. |
| 6 Airspace: CAA airspace change portal | `site:airspacechange.caa.co.uk` drone / BVLOS / UAS | 15 hits; MCA urgent operational UAS ACP (3509) saved; NPAS ACPs already saved 11 Nov; the rest commercial. |
| 6 Airspace: NATS AIP | "Temporary Danger Area" BVLOS police / fire / first responder 2026 | SUP 119/2026 (Met DFR, already saved `915a0c2a`); SUP 093/2026 EGD174 London ("Emergency services operators of unmanned aircraft (not including Drone as First Responder") saved. |
| 8 Parliament (Westminster) | `site:questions-statements.parliament.uk`, `site:hansard.parliament.uk` DFR / drone in a box; drones + fire | 1 + 4 + 15 hits, budget speeches and old debates; no new DFR record (the 11 Nov API pass read 1,469 questions). |
| 8 Parliament (Scotland, Wales, NI) | `site:parliament.scot`, `site:senedd.wales`, `site:niassembly.gov.uk` drone + police / fire | Scotland 0, Wales 0, NI 15 (2018 UAS bill, scrambler debates; no police or fire drone use). Nothing. |
| 9 Training: NFCC | `site:nfcc.org.uk` drone | 0. |
| Segments | ports / harbours, airports, ambulance / NHS, prisons / HMPPS, Environment Agency / NRW / SEPA, Forestry England / FLS, Scottish Fire / Police Scotland, PSNI / NIFRS, competitors (Skydio, BRINC, Flock, Percepto, Nokia), dock-only aircraft (Matrice 4TD, M4TD, 3TD, DJI Dock 3) + UK council / fire / police | No UK public-safety dock outside the known police forces. Hits: FLS heavy-lift drone trial and Environment Agency flood drones (saved), BTP DJI Dock 3 award copies on aggregators (already known), vendor pages. |

### Part 1 pages saved (feed gb-full-rec)
| Page | Body (hint) | What it says |
| --- | --- | --- |
| `8da62691` (full PDF), `89af1d96` (first 15 pages), `a986adae` (full), `45eb6a74`, `7e92af9c` | Antrim and Newtownabbey Borough Council (worklist) | Economic Development Committee, 11 Nov 2025 agenda and 13 Jan 2026 minutes: Helix8 Ltd "Gateway Project" (5G Innovation Region, DSIT): "The project would use a drone-in-a-box system, IoT sensors, a private 5G-ready network"; council asked "To install a drone docking station on the roof of the Council-owned Gateway Centre"; "Dock Cover Opened: 1760×745×485 mm". Purpose: Lough Neagh blue-green algae monitoring; council is "facilitating partner and site host"; NIEA/DAERA validate the data. **Dock, maker not named** (the dimensions match DJI Dock 3's published size; my inference only). Not a public-safety use. |
| `19cc2ef2` | Cheshire Constabulary (not worklist) | Broxton Parish Council note of the Cheshire PCC meeting, 7 Oct 2025: "AI drones used for mapping eg. stashed drugs etc. Pilot drone in a box." |
| `f725e021` | Cheshire Constabulary | Wincham Parish Council appendices (Oct 2025): "Drone in a box technology"; "At present only 2 drones in Cheshire with 4 officers trained!" |
| `2af7f520` | Coventry City Council (not worklist) | "The city is hosting a National Police Air Service trial of a 'Drone-in-a-Box' based on the roof of the Transport Museum trialling flights of a Beyond Visual Line of Sight (BVLOS) drones". **NPAS dock trial (maker not named)**; NPAS is account `536e7bf0` (not worklist). |
| `b510c0fc` | Met (hint) | NATS AIP SUP 093/2026, TDA EGD174 London (Apian NHS delivery hub); exempts "Emergency services operators of unmanned aircraft (not including Drone as First Responder". |
| `272b3ca1` | none | dronedj 11 Nov 2026: shared airspace project, delivery and emergency drones. |
| `9753c940` | Maritime and Coastguard Agency (not worklist) | CAA ACP, MCA urgent operational UAS (Bristow, Caernarfon). No dock. |
| `0e29bad1` | MCA | Sell2Wales MAR602678 "HMCG Drone Trial Licensing and Hosting". No dock. |
| `f8549374` | Mid and West Wales FRS (not worklist) | Sell2Wales JAN357785 "Purchase and Servicing of UAV Equipment". No dock. |
| `f70256e0` | Natural Resources Wales (worklist) | Sell2Wales MAR594087 "Purchase of 6 x Drone platforms and ancillaries". No dock. |
| `77194e70` | Environment Agency (not worklist) | PwC case study, drones for flood response. No dock. |
| `cade6e1d` | Forestry and Land Scotland | already saved (heavy-lift drone trial). |
| `2f5b0e4e`, `97c7bfcf`, `2c2e39fe`, `d2fc83bc` | none | Sell2Wales: drone mapping system (Northumbria University), "Drone Live Transmission" (PCC for Sussex), YPO "Drones and Drone Services", Aberystwyth survey package. No dock words in the titles. |
| `f0ab036d`, `bff49f37` | none | YPO DPS 1148 user guide (new), YPO 1148 page (already saved). |
| `967d9fa7`, `5334ddaf`, `c8d95bed` | none | BlueLight Commercial: "Drones Market Engagement" (NPCC), "BLC Drones RFI", NPAS RFI. |
| `730225ea` | none | already saved (Evolve Dynamics DIAB grant). |
| `92b47674`/`2219c52c`, `6634d4ad`/`c65c25ba` | Thames Valley Police hint | Milton Keynes parish packs: no drone words in the extracted text (the search snippet must come from images or a later version). Noise. |
| already saved | Met | london.gov.uk DFR answers `0b06d4da`, `7dba6928`, `682fc7c9`. |

Part 1 count: 46 Firecrawl searches, 27 new pages (23 saves plus 4 full-PDF re-saves with pdf-save.mts), 6 already in the app, 0 failed.

## Part 2: per account

### Google News (feed gb-full-gn)
- All 456 accounts searched with `gnews.mts` (the app's watch queries, up to 3 per account, up to 4 saves; the reader ran on each save). Log: `gnews-1.log` (one line per account).
- Google News answered HTTP 503 three times (20:2x, 21:4x and 22:0x UTC on 11 Nov, and again at Devon County Council mid-run); those lines are in `gnews-503-first-try.log`. Every account was re-run after Google answered again, so none is missing. Doncaster MBC (timeout) was re-run; Isles of Scilly had one "fetch failed" on a save after 3 pages saved.
- Totals: 456 accounts, 9,166 results, 207 new pages, 269 AI suggestions.

### Firecrawl web search (feed gb-full-web)
- One search per account, `"<name>" (drone OR drones OR "drone in a box" OR dock OR DJI)`, limit 8, then saves of up to 3 results whose title or description has a drone or dock word (prisons: a drone word and a dock / DFR / BVLOS word, so contraband-drone news is skipped). No social media saved. Loop: scratchpad `web_loop.py`; log `web-1.tsv` (`id, name, results, saved`), save output `web-saves.log`.
- **Reader off for these saves** (`AUTO_READ=0`): ten agents share the local proxy and Firecrawl's per-minute limit, and the loop needed about a minute per account with reading on. These pages wait unread: run `read-unread.mts gb`.
- Totals: 456 accounts, 3,582 results, 801 new pages, 57 already in the app, 9 failed (Taylor & Francis 403, publicnow 403, Bridgend planning PDF, WhatDoTheyKnow 403, three Yelp pages, an ArcGIS JavaScript page, one drarp.org.uk save on a network error). 325 accounts got at least one page.
- The word "dock" pulled harbour pages for the five ports, so each port got a second search with drone / drone in a box / BVLOS only (no port dock found).
- Follow-up searches (10): Derbyshire DJI Dock claim, Derby MRT M4TD, Lincolnshire M4TD, the five ports, Stockton DFR with council CCTV, Isle of Wight SAR M4TD. Saved: WightSAR (3 pages).

### Code scan of every saved page
Scratchpad `scan.mts` read all 1,157 pages on the three feeds (1,190 feed hits) and pulled the first line per page with dock, dock-only aircraft, DFR / BVLOS, competitor, drone tender or drone unit words (`scan.tsv`, 308 rows). `deep-candidates.tsv` was built from it, by hand.

## Dock and drone accounts found
**No worklist police, fire, ambulance, rescue, prison, port or airport account has a dock on a saved page.** The docks found are at councils, and none is a public-safety use:

| Account | Dock | Maker as written | Status | Pages | Words (exact) |
| --- | --- | --- | --- | --- | --- |
| Durham County Council (worklist) | yes | **DJI** "Dock 2", "Dock 3 and M4TD" | trial (solar farm inspection, with Heliguy) | `d149dc71`, `6eb78635`, `a76fae80` | "Durham County Council describes DJI Dock 2 as a game-changer for solar panel inspections"; "Heliguy's Dock team recently inspected the Morrison Busty solar farm in Durham with the Dock 3 and M4TD, working alongside Durham County Council". Dealer and trade press only. |
| Solihull MBC (worklist) | yes (operator's) | **DJI** "Skyfarer's DJI Dock 2" | trial at the NEC (self-driving vehicle trials) | `670968c3` | "Autonomous vehicle trials tap Drone-in-a-Box tech". Skyfarer owns the dock; the council's role is only in a LinkedIn snippet. |
| Antrim and Newtownabbey BC (worklist) | yes (Helix8's, council site host) | not named | proposed (5G Innovation Region, Lough Neagh algae) | `8da62691`, `a986adae` | "The project would use a drone-in-a-box system"; "To install a drone docking station on the roof of the Council-owned Gateway Centre"; "Dock Cover Opened: 1760×745×485 mm" (matches DJI Dock 3's size; my inference, not on the page) |
| Milton Keynes City Council (worklist) | intent | not named | plan | `c65c25ba`, `2219c52c` | "Continue to explore the use of a 'drone in a box' solution" |

Outside the worklist (new pages this run):
- **National Police Air Service:** "The city is hosting a National Police Air Service trial of a 'Drone-in-a-Box' based on the roof of the Transport Museum trialling flights of a Beyond Visual Line of Sight (BVLOS) drones" (Coventry City Council page `2af7f520`). Maker not named.
- **Cheshire Constabulary:** "Pilot drone in a box" (`19cc2ef2`); "Drone in a box technology"; "At present only 2 drones in Cheshire with 4 officers trained!" (`f725e021`). Parish notes of PCC meetings (Oct 2025). Maker not named.
- **Met / Islington:** "an off the shelf variant of the DJI Matrice 4TD Thermal Drone and an accompanying Dock 3, which is situated onto the roof of Islington Police station" (`1d1d2dfd`, already in the app, saved under London Borough of Islington by Google News).

Dock-only aircraft (owner rule, 11 Nov: counts as a DJI dock):
- **WightSAR** (Isle of Wight search and rescue, no account): "The DJI Matrice 4TD, funded by a £12,000 grant from Island Roads' Isle of Wight Foundation" (`0156dfcf`, `c78ef032`, `314abd79`).
- **Lincolnshire Police** (not worklist): "Lincolnshire Police deployed the DJI Matrice 4TD (standalone) to support Lincolnshire Fire and Rescue": Facebook / LinkedIn only (manual.md #2).
- **Derby Mountain Rescue Team** (no account): "Our kit includes a DJI M4TD drone": LinkedIn only (manual.md #4).

Competitor docks: none for a UK public-safety body. Herotech8 "Automated Docking Station (ADS)" appears only as a product listing (`566fe53c`, saved under East of England Ambulance by the loop; no customer named). All Flock pages are about **Newport, Rhode Island** (`e8203c68`, `5ef4ea21`, `6db54ced`, wrongly hinted to Newport City Council, Wales); the Birmingham Skyfire DFR pages (`baf4ee6e`, `afef1b51`) are **Birmingham, Alabama**; the Plymouth drone purchase (`5f09d4bf`) is **Plymouth, Minnesota**. Do not accept anything from these.

Drone units, tenders and awards (no dock): see `deep-candidates.tsv`. In short: fire services with drone teams or buys (Mid and West Wales tender, Merseyside drone vehicle £25,761.15, Avon, Hertfordshire with the police, Cambridgeshire, Derbyshire, West Sussex, Surrey, Warwickshire, Tyne and Wear, West Yorkshire, Royal Berkshire, Suffolk, Essex); police drone units (Derbyshire 28 pilots / 16 drones, Hertfordshire, Humberside with Humberside FRS, NCA uncrewed systems programme); rescue (MREW, Lowland Rescue, Scottish Mountain Rescue); Natural Resources Wales (6 drone platforms); councils (Angus Mercury Drone Port BVLOS concession, West Sussex £20,850 drone, North Yorkshire drone funding, Bradford, Argyll and Bute); TfWM drone team. London Ambulance Service "first in UK to deploy underwater drones" (`7f005f30`) is an underwater drone, not aerial.

Other notes:
- Prisons: 144 searched; the only drone news is contraband and counter-drone (HMP Holme House BVLOS counter-drone story `010542b9`). No prison uses a dock.
- Airports and ports: drone permission pages and survey case studies only (ABP PwC/Aerodyne, ABP Future Flight BVLOS consortium `94b47a2e`, PD Ports staff-safety drones). No dock.
- Welsh Ambulance: medical BVLOS drone delivery network (`09e514dc`, `33f0e64d`), a delivery project, not DFR.

## Bodies with no account
- **WightSAR** (Isle of Wight search and rescue team): DJI Matrice 4TD, pages `c78ef032`, `314abd79`, `0156dfcf`.
- **Derby Mountain Rescue Team**: DJI M4TD (LinkedIn only); its site `derbymrt.org.uk` has a Snake Pass fire page `fef58418`.
- **Helix8 Ltd** is a company, not a buyer (Antrim dock).
- Lincolnshire Resilience Forum (Heliguy Facebook post only), a partnership, not a buyer (same choice as Phase 1).

## Firecrawl count
- Searches: Part 1 46 (plus 6 re-runs after 429); web loop 457 successful plus 339 attempts refused with 429 and retried; follow-ups 10. **About 513 successful searches, about 860 calls.**
- Saves: about 830 pages saved through `openAndSave` (our fetch first; Firecrawl only as fallback, count not logged per page).
- PDFs re-saved in full with `pdf-save.mts` (no Firecrawl): 4.
