# Germany (DE): full sweep, 12 Nov 2026

**Where I stopped (PAUSED by the owner, 12 Nov 2026, ~07:49 UTC):** Part 1 done. Web loop: 711 of 837 accounts in `web-1.tsv` (last: Landkreis Vorpommern-Greifswald); I stopped my own loop (its exact PID) between accounts; no feed run left open on `de-full-rec`, `de-full-gn` or `de-full-web` (checked: 0 runs with status running). Google News: 449 of 837 in `gnews-1.log` (HTTP 503 since ~05:15 UTC; error lines kept in `gnews-errors.log`, not in `gnews-1.log`).
Resume, one at a time, from the repo root (S = this session's scratchpad `…/bb3ffde3-9d5e-42c4-92ac-f0ada646972a/scratchpad/de`):
1. `python3 -I $S/webloop.py 3300` (resumes from `web-1.tsv`; the remaining 126 are 20 districts and the 106 municipalities, which run last by design; saves use AUTO_READ=0).
2. When `curl -s -o /dev/null -w "%{http_code}" "https://news.google.com/rss/search?q=Feuerwehr+Drohne&hl=de&gl=DE&ceid=DE:de"` answers 200: `python3 -I $S/gwrap.py 9999` (runs gnews.mts with ONLY_IDS_FILE=worklist.txt and SKIP_LOGS=gnews-1.log; stops itself after 3 errors in a row).
3. Then `python3 -I $S/scan.py` (read-only dock-word scan of every page on the three feeds) and finish `deep-candidates.tsv`.

Brief: `../BRIEF-sweep.md`. Worklist: 837 accounts (`worklist.txt`). Scratchpad loop and logs: see Part 2.

## Firecrawl count
- Part 1: 66 Firecrawl web searches (plus 429 retries), 47 saves through openAndSave (Firecrawl fallback where our fetch failed); TED API (free) 4 queries, 29 notices saved

## Part 1: country records (§G rows)
| §G row | What I searched | Outcome |
| --- | --- | --- |
| 1 Accounts (GV-ISys, Land law portals) | not searched again | not applicable: account lists, no drone trace (universe already imported) |
| 2 Council information systems (SessionNet/OParl/RIS) | 6 searches: Beschlussvorlage/Sitzungsvorlage/Ratsinformationssystem/Kreistag/Stadtrat × Drohne, Drohnenstation, Dockingstation, DJI Dock, Drohnendock, Drohnen-Dock, Drone in a Box, Drohnenbox | found: Wuppertal RIS fire budget item `cf835868` (noise); Münster Brandschutzbedarfsplan (drone purchase plan) `22186100`; Krefeld council minutes (drone in a list, not saved); no council paper with a dock word |
| 3 Below-threshold tenders (service.bund.de, evergabe-online, vergabe.nrw, dtvp, aggregators) | site: searches for each; aggregator search for "Matrice 4TD"/"Matrice 3TD"/"DJI Dock 3/2"/Drohnenstation/Drohnendock | **found:** Landratsamt Freyung-Grafenau "Lieferung eines Drohnensystems des Herstellers DJI (DJI Matrice 4TD)" (Interreg BYCZ11-305, 2025) `68769945`; Landratsamt Mühldorf a. Inn "zwei MultiCoptern DJI Matrice 4TD" `04cd5af6`; Fraunhofer IVI Dresden "3 Stück DJI Dock 3" (research, no account) `a5a0785f`, `e3ce6e33`; Polizei Brandenburg "Drohnen mit Zubehör" (Sep 2026) `7ecf1e42` (noise read); BfS UAV `34b9c6a2` (not public safety). vergabe.nrw and dtvp: no hits (search pages only) |
| 3 Complaints (Vergabekammern) | "Vergabekammer Drohne Beschluss Polizei OR Feuerwehr" | nothing (no review decision on a drone buy) |
| 4 Budgets (Land and municipal) | 2 searches: Haushaltsplan 2026 × Drohne/Dockingstation/Drohnenstation; Haushalt Investition Drohne Berufsfeuerwehr | nothing new with a dock line (Stormarn, Wesermarsch, Mannheim, Unna budget PDFs listed, no dock word in the snippets; not saved) |
| 5 Grants (ISF, Land fire grants) | site:innerersicherheitsfonds.de Drohne; Förderrichtlinie Drohne Feuerwehr; Förderprogramm Drohnen Katastrophenschutz | ISF: 0 results. Grants: only the federal Rehkitzrettung (fawn rescue) programme, not public safety. Aurich/KRLO plan to apply for a second station (`8e905fc4`) |
| 6 Permits (LBA, dipul, DFS, Land aviation) | site:lba.de BOS Betriebsgenehmigung; BVLOS Feuerwehr LBA; Betriebsgenehmigung Polizei außerhalb Sichtweite | no public register of permits (as Phase 0). Droniq generic approval for DJI Dock 3 missions saved `b23abad7` |
| 7 Privacy (Land DPAs) | Tätigkeitsbericht Drohnen Polizei 2025 | TLfDI drone guidance `3485dbe6`; BayLfD 2025 report press page `3b4dadc4` (noise); nothing on docks |
| 8 Parliament (DIP, Landtage) | site:dip.bundestag.de Drohnen Bundespolizei DJI; Kleine Anfrage Drohnen Polizei DJI / Feuerwehr; Landtag Anfrage Drohnenstation/Drohnen-Dock/Dockingstation | DIP "Einsatzfähige Drohnen der Bundespolizei" `2218d768`; Sachsen police drone count (L-IZ) `efd00a55`; NI 19/10345 and BW 17/9591 already saved; "Dockingstation" in Landtag papers = bodycam/laptop docks only |
| 9 Training (Land fire schools) | Lehrgang Drohne Feuerwehr Landesfeuerwehrschule 2026 | course pages only (LFS SH, SFS Würzburg S27); no dock course; not saved |
| 10 Events | Fachtagung Drohnen Feuerwehr 2026 Programm Dock | BDSW (`a55b9e8b`) and DRK (`50d0ef84`) already saved; DLR drone challenge for Bevölkerungsschutz `5ec7e2af` |
| 11 News (dock and DFR words) | Feuerwehr "Dach der Feuerwache" automatisiert; Polizei Dockingstation/Drohnenstation Pilotprojekt; "Drone as First Responder" | **found:** Landkreis Reutlingen LUITA (roof of Feuerwache Reutlingen + Polizeirevier Münsingen) `ad61544d`; Munich fire results Mar 2026 `e0171925`, `a69a4c7b`; Gladbeck (RTL) already `a06d60ad` |
| 12 Dealers (Droniq, DroneS Control, Copterpro) | site:droniq.de Feuerwehr/Polizei Dock; DJI Dock Feuerwehr Händler Referenz | **found:** DroneS Control: KRLO (Kooperative Regionalleitstelle Ostfriesland) DJI Dock 3, Norddeich `47887ca6`; Droniq event, Enforce Tac pages `25f55088`, `3ce9178e` |
| 13 Competitors (Skyflow, Frequentis, Globe UAV, DroneResponseNet) | site:flyskyflow.com; Skyflow Feuerwehr Stadt 2026; Frequentis Branddirektion München; Globe UAV Berliner Feuerwehr; DroneResponseNet | Skyflow live maps for Wiesbaden `3ead2b50` and Essen `58abbfc0`; Frequentis 5G drone press `03440ecb`; Globe UAV site `17c87ea6`, Alamos integration `3dd9bb52`; Mercell copy of Berlin URSA `46905b93` (noise). **Munich award (TED 784758-2026, 11 Nov 2026): "Awarded to: Frequentis AG", contract concluded 6 Nov 2026** `e0f78704` (hardware still not named) |
| 14 Job ads (interamt, arbeitsagentur) | site:interamt.de Drohne; Stellenanzeige Drohnenpilot Feuerwehr/Polizei | nothing relevant (1 police admin post, job boards) |
| 15 Wayback | used as fallback inside every save | e.g. zeit.de Munich article came back as a Wayback copy `e0171925` |
| 3 TED (API full text, `ted.europa.eu` v3 search) | (a) every dock alias, dock-only aircraft and DFR word: Drohnenstation, Drohnendock, Drohnen-Dock, Drohnenhangar, Drohnenport, Drone(-)in(-)a(-)Box, DJI Dock, Matrice 4TD/3TD/4D/3D, M4TD, M3TD, Vorausdrohne, Erkundungsdrohne, Drohnenbox, Drohnenlandeplatz, Drone as First Responder, automatisierte/autonome Drohne; buyer DEU, 2023 to 12 Nov 2026. (b) CPV 35613000/35613100/34711200/35610000 or Drohne/Drohnen/UAS/unbemannte Luftfahrzeug, 2023 to now (147 + 212 notices), filtered to public-safety buyers | (a) 9 notices, none public safety (Stadtwerk Regensburg mobility hub, DB InfraGO, HSU, nexus ELEVATE). "Dockingstation"/"Dock 2/3" alone = laptop docks (482 hits), dropped. (b) **found:** saved 29 notices on `de-full-rec`; new: Munich award `e0f78704` (784758-2026), Polizei Berlin 25 drones award `929138c0` (771966-2026), NRW large drones `99d3ade3`, Hessen drone sets `10744958`, NRW mid drones `daea306e`, Bad Homburg ELW 1 with drone `1cc6baf9`/`b360e248`, LZPD 2023 surveillance `1093cf00`, Pol BW 2023 UAV `73ca2575`/`fb1330ee`, Rommerskirchen fire vehicle `398318a3`, LZPD M350 notice `776d6d16`; the rest were already saved (same page) |

## Part 2: per account
### Google News (`de-full-gn`)
### Web search (`de-full-web`)

## Dock and drone accounts found
### Key finding: Skyflow's hardware is named (answers country map §J 1)
Landkreis Reutlingen's own LUITA page `ad61544d` (published 5 Nov 2026): heading "Drohne DJI Dock 3 & Matrice 4TD" (drone: DJI Dock 3 and Matrice 4TD), then "Die beiden Drohnen der Skyflow Network GmbH werden mit roter und gelber Beklebung gekennzeichnet" (the two drones of Skyflow Network GmbH carry red and yellow markings) and "Das Dock erfasst Windgeschwindigkeit, Niederschlag …" (the dock measures wind, rain …). Since 14 Oct 2026, 12 months: one on the roof of Feuerwache Reutlingen (Hauffstraße 57), one at Polizeirevier Münsingen. This is the first saved page tying Skyflow to DJI Dock 3. ⚠ It proves DJI only for Reutlingen; Munich city and county, Wiesbaden, Essen, Bonn still need their own words (the deep pass should search "Skyflow" + "DJI" per city).

### Munich: award notice (not in the worklist; already researched)
TED 784758-2026 (11 Nov 2026) `e0f78704`: "Fernerkundungssystem mittels automatisiert gesteuerter Drohne für die Branddirektion München" (remote sensing system with an automatically controlled drone), "Awarded to: Frequentis AG", "Contract concluded: 2026-11-06". Hardware not named.

### DJI docks (dock words on the page)
| Account | Words (German) | English | Page |
| --- | --- | --- | --- |
| Landkreis Reutlingen; Berufsfeuerwehr Reutlingen | "Drohne DJI Dock 3 & Matrice 4TD"; "auf dem Dach der Feuerwache Reutlingen … stationiert" | DJI Dock 3 and Matrice 4TD; stationed on the roof of the Reutlingen fire station | `ad61544d` |
| Landkreis Aurich (KRLO region, with Leer and Wittmund) | "ein DJI-System bestehend aus der Dockingstation Dock 3 und der Hochleistungsdrohne Mavic 4 TD"; "über 20 Mal automatisiert aus ihrer Dockingstation gestartet" | a DJI system of the Dock 3 docking station and a Mavic 4 TD drone; launched automatically from its dock over 20 times | `8e905fc4`, `47887ca6` |

### DJI dock-only aircraft (Matrice 4TD), no dock word (11 Nov rule: counts as DJI dock)
| Account | Words | English | Page |
| --- | --- | --- | --- |
| Landkreis Freyung-Grafenau | "Lieferung eines Drohnensystems des Herstellers DJI (DJI Matrice 4TD)" | supply of a DJI drone system (DJI Matrice 4TD) | `68769945` |
| Landkreis Mühldorf a.Inn | "Lieferung von zwei MultiCoptern DJI Matrice 4TD" | supply of two DJI Matrice 4TD multicopters | `04cd5af6` |
| Berufsfeuerwehr Gera | "Multiplikatorenschulung an der neuen DJI Matrice 4TD" | train-the-trainer course on the new DJI Matrice 4TD | `604efa89` |
| Landkreis Saalfeld-Rudolstadt | "Bei dem Gerät handelt es sich um eine DJI Matrice 4TD. Es ist bereits das zweite Gerät dieser Art im Landkreis" | the device is a DJI Matrice 4TD, already the second of its kind in the county | `b2976253` |

### Docks or DFR, maker not named
| Account | Words | English | Page |
| --- | --- | --- | --- |
| Landkreis Cham | "Auf einer Wiese öffnet sich eine Drohnenstation"; "Die Drohnenstationen seien wetterfest" | a drone station opens on a meadow; the stations are weatherproof (CTRL-F wildfire research, NeuralDrones) | `76b5c966`, `f897113f` |
| Stadt Rostock (BF Rostock) | "testen Vodafone, Frequentis und die Berufsfeuerwehr Rostock nun erstmals automatisierte Drohneneinsätze direkt nach einem Notruf" | Vodafone, Frequentis and Rostock fire test automated drone missions straight after an emergency call (ADELE, DLR) | `c4fda1e2` |
| Zollernalbkreis | "bauen die Drohnenport-Infrastruktur auf" | build the drone-port infrastructure (LUITA, with Reutlingen) | `32bbd536`, `ad61544d` |
| Gladbeck (not an account) | "Das in Gladbeck eingesetzte System wird von dem Berliner Unternehmen Skyflow Network GmbH vertrieben" | the system used in Gladbeck is sold by Skyflow (with "DJI Matrice 4TD" on RTL `a06d60ad`) | `e8283485` |


## Bodies with no account (with proof page)
- Kooperative Regionalleitstelle Ostfriesland AöR (KRLO): DJI Dock 3 pilot with FLN FRISIA at Norden-Norddeich `8e905fc4`, `47887ca6`.
- FLN FRISIA-Luftverkehr GmbH Norddeich (operator, not an agency): same pages.
- Freiwillige Feuerwehr Norden (Gemeinde fire service): same pages.
- Fraunhofer IVI Dresden: buys "3 Stück DJI Dock 3" for a drone-swarm research system (not public safety) `a5a0785f`.
