# Netherlands: Phase 1 status

Last update 6 Nov 2026 (resumed after the memory pause; one script at a time). Phase 0 (`country-map.md`) was reused, not redone.

## Layers
| # | Layer | Status |
| --- | --- | --- |
| 1 | Accounts | **Done.** 449 rows imported through the app (10 files); 188 look-alikes added as New with a reason; no exact same-name match. Parents: Politie 14, Dienst Justitiële Inrichtingen 32, Royal Schiphol Group 3, Defensie 3 (COMMIT by import; KMar and Kustwacht set with `setParentAction`). Proof pages saved: 24 Staatscourant RAV designations, KNRM and Reddingsbrigade contact pages, 10 TED buyer notices |
| 2 | Buying process | **Done.** `buying-process.md`, `buying-tracks.md`, `thresholds.json` (31 bands and rules) from country map C/D/E |
| 3 | Official records | **Done (first pass).** TED API and TenderNed API (free): 62 tender pages; Open Raadsinformatie: 8 board and budget papers; Staatscourant/Gemeenteblad SRU: 4 permit notices. See `phase1-findings.md` |
| 4 | Market and media | **Done (first pass).** 24 Google News searches with the section H words; 32 pages. Rules, privacy, parliament, events and dealers were already covered in Phase 0 |
| 5 | Google News per account | **Partly done.** `gnews.mts nl nl-gnews-a` over the 136 non-municipal accounts: 9 searched, then Google News answered HTTP 503 for the rest (shared limit). The 342 municipalities not started |
| 6 | Check | **Done.** `quote-check.mts thresholds.json dock-quotes.json`: 42 of 42 quotes found on their saved pages |
| 7 | Read and review | **Done (first pass).** 119 pages read by the AI reader (`NEVER_READ=1`, relevant feeds); 48 accepts (35 accepted facts), 0 rejections; `evidence.md` written from the database |

## Counts
- **Accounts:** 490 NL accounts (fire 25, police national 6, police regional units 10, military 2, customs 1, crisis 2, prisons 33, EMS 20, SAR 3 incl. Kustwacht, ports 5, airports 6, environment 22, forestry 1, provinces 12, municipalities 342).
- **Feeds:** 24 research feeds (18 from Phase 0 + `nl-acc`, `nl-tenders`, `nl-councils`, `nl-permits`, `nl-media`, `nl-gnews-a`).
- **Pages:** 303 distinct pages in the research feeds at the last coverage run, before the reader pass.
- **Suggestions waiting:** 91. **Accepted facts:** 35 (stage 27, tender 5, dock 3).

## Top accounts
1. **Rijkswaterstaat** (with Provincie Noord-Holland): DJI Dock 2 at the Kooy Sluis, Den Helder; trial since Dec 2025 (accepted, unverified) `c3b9bcdc`; Drone2Go lead body.
2. **Gemeente Breda (Bredata)**: one DJI Dock 2 at Hazeldonk, BVLOS pilot (accepted, unverified) `55ec3582`.
3. **Veiligheidsregio Utrecht**: Veenendaal DFR pilot on Dronebotics' dock network (Dronebotics says it works with DJI Docks; the pilot pages name no hardware) `5c812d8b`, `757c1618`.
4. **Veiligheidsregio Twente**: autonomous drone on the Glanerbrug station roof (Dekkingsplan 2026–2029) `18890d12`; vendor not stated.
5. **Politie (Oost-Nederland, Nijverdal)**: noodhulpdrone trial with the **Avy Aera 4 from a docking station** (competitor) `2bc5f867`.

## DJI docks found
- DJI Dock 2, Breda: `55ec3582` (Dronewatch).
- DJI Dock 2, Rijkswaterstaat / Provincie Noord-Holland, Kooysluis: `c3b9bcdc`; the RWS page itself says only "base station" `c9c32fef`.
- In both cases the hardware rests on trade press, so the claims are "unverified", not Confirmed. **No lead yet.**
- Competitor: Avy (Politie Nijverdal). Vendor not stated: VR Twente (Glanerbrug), Meppel docking-station permit, Drone2Go base stations.

## Gaps
- Google News per account: 127 of 136 non-municipal accounts and all 342 municipalities still to run. Resume with `SKIP_LOGS=<scratch>/gnews-a-ok.log ONLY_IDS_FILE=<non-municipal ids>` when Google News answers again.
- api.notubiz.nl timed out: 5 council documents not saved (VRNHN Meerjarenontwikkelplan, VNOG Beleidsplan, VRZ jaarstukken, Waalwijk Q&A on drone-in-a-box, Den Haag RIS307519).
- 117 pages in law, account and basics feeds were not AI-read (no facts expected).
- Phase 0 gaps stand: ILT exemption records (Woo), ROABL decision, RAV legal forms, police signing limits.

## Owner decisions
1. Caribbean Netherlands left out (KPCN, KMar CN, PI CN, BES islands).
2. Prisons: youth institutions and forensic clinics left out; local reddingsbrigades left out (national body only). Add them?
3. RAV names follow the latest Staatscourant designation; trading names may differ (e.g. Connexxion, Ambulance Oost).
4. Ask Dronebotics / VRU which dock the Veenendaal pilot uses, and VR Twente which dock is at Glanerbrug. Either could make a DJI lead.
5. A Primary source for Breda's and Kooysluis's DJI Dock 2 (council paper, RWS or province page, Woo) would turn "unverified" into Confirmed.
6. The noodhulpdrone dock fact (Avy) waits: accept it as a competitor fact?
7. New helper scripts: `scripts/research/decide-lookalikes.mts` and `scripts/research/set-parents.mts` (generic, `COUNTRY` setting).
