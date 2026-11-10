# United Kingdom: evidence from the database (layer 7)

6 Nov 2026 · The tables are built by `scripts/research/evidence-country.mts gb`, straight from the database. Facts were accepted as the delegated test approver under `docs/research/method/review-rules.md`: only certain non-people facts, none rejected, and every people row left for the owner.

**Coverage** (`coverage.mts gb`, after the review):
- **AI reader:** 2 pages never read (they timed out). Before the reader run, the number was 142.
- **Pages:** 260 distinct pages saved; 155 have suggestions waiting; 18 have accepted facts.
- **Name matching:** 129 mentions were linked to accounts (`link-names.mts`, map in the scratch folder `name-map.json`). PCC and fire authority names were linked to their force or service, with an alias where the name is a real variant.

## By agency type

| Agency type | Accounts | With an accepted fact | With a drone stage | With a dock fact | Suggestions waiting |
| --- | --- | --- | --- | --- | --- |
| airport_operator | 10 | 0 | 0 | 0 | 0 |
| border_guard | 1 | 0 | 0 | 0 | 0 |
| coast_guard | 1 | 0 | 0 | 0 | 26 |
| corrections | 145 | 0 | 0 | 0 | 0 |
| customs | 1 | 0 | 0 | 0 | 0 |
| ems | 13 | 0 | 0 | 0 | 2 |
| environment_agency | 6 | 0 | 0 | 0 | 13 |
| fire | 48 | 0 | 0 | 0 | 53 |
| forestry | 5 | 0 | 0 | 0 | 5 |
| military_police | 3 | 0 | 0 | 0 | 0 |
| ministry_of_defence | 1 | 0 | 0 | 0 | 0 |
| ministry_of_interior | 1 | 0 | 0 | 0 | 63 |
| municipality | 218 | 0 | 0 | 0 | 7 |
| police_local | 43 | 6 | 6 | 1 | 220 |
| police_national | 8 | 1 | 1 | 1 | 139 |
| port_authority | 5 | 0 | 0 | 0 | 0 |
| regional_government | 15 | 0 | 0 | 0 | 5 |
| search_and_rescue | 4 | 0 | 0 | 0 | 2 |
| **Total** | 528 | 7 | 7 | 2 | 535 |

## Dock facts

| Account | Vendor | Model | Count | Confidence | Source |
| --- | --- | --- | --- | --- | --- |
| British Transport Police | DJI | Dock 3 | | likely | Contracts Finder OCDS record of Project Falcon `dfd80c2c` |
| Metropolitan Police Service | DJI | DJI Dock 3 | | unverified | Heliguy (dealer, weak) `86ca9826` |

**Why BTP is "likely", not Confirmed:** the same DJI Dock 3 fact is waiting on the Contracts Finder notice page `f3f1a85f` (BTP #5), with count "ten plus (10+)". I did not accept it, because the suggested count of 10 turns "10+" into an exact number (review rule 10). If the owner accepts it, or accepts it with the count removed, BTP gets a second origin and should become Confirmed. That would make BTP the first GB account with a Confirmed DJI dock.

**Accepted facts by type:** dock_deployment 2 · stage 14 · tender 1 (19 accepts; two attempts were refused by the app: the BTP tender needed a title that is not in the words of that record).

## Accounts with accepted facts

| Account | Facts | Stages (confidence, date where the words state it) | Pages |
| --- | --- | --- | --- |
| British Transport Police | 4 | deployed · likely; expanded; deployed (2026-02, Scotland) | `dfd80c2c`, `2729f806`, `e1f0fde9`, `5b9829a5` |
| Metropolitan Police Service | 4 | deployed (BBC: "three drone bases across London, with nine drones"); pilot; dock (dealer); tender "NPCC DFR Docks and Drones" £363,353.54 | `f3cd2ab9`, `18008378`, `86ca9826`, `ac4a3420` |
| Cleveland Police | 3 | expanded ("five sites covering the whole of Cleveland"); pilot · confirmed (2026-01, panel minutes); deployed · confirmed (NPCC) | `f5246f8c`, `40d3760e`, `967c1be3` |
| West Midlands Police | 2 | procurement · confirmed (2025-12-24, "drones in a box" DFR pilot, iRed); pilot | `9aa17233`, `202e9b77` |
| Norfolk Constabulary | 2 | pilot (five-week DFR trial, own page); procurement · confirmed (2026-02-20, Suffolk and Norfolk drones) | `b7fcad58`, `c765832b` |
| Hampshire Constabulary | 1 | pilot (2024, Isle of Wight Festival, NPCC) | `1b32624e` |
| Cambridgeshire Constabulary | 1 | procurement · confirmed (DJI M4TD drones; a plain-drone notice, so no dock fact) | `97a33fb7` |

## Left for the owner
- **People:** every people row, including Simon Bachelor (BTP, head of the drones programme), Taryn Evans (NPCC), Chris Turton (West Midlands), Paul Richardson (Cleveland), Adrian Hall (Thames Valley and Hampshire) and Lucy D'Orsi (BTP Chief Constable).
- **Facts I was not certain of:**
  - "seemingly utilises … Dock 3" (Met, The Aviationist)
  - dock counts given as sites, not docks
  - stages from pages that list many forces at once
  - second-reader "wrong" or "not supported"
  - plain-drone "dock" facts (Cambridgeshire M4TD)
- **Accounts not reviewed in this pass:** Home Office (63 waiting), NPCC (61), MCA (26), Thames Valley (17), Lancashire Police, Leicestershire, Hereford and Worcester FRS, Devon and Cornwall, Lincolnshire, Police Scotland, WMFS, Environment Agency and others. They are listed by `rev.sh list GB`.
