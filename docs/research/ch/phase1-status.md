# Switzerland: Phase 1 status

6 Nov 2026 · This follows `docs/research/method/country-playbook.md` and the shared rules. Phase 0 is in `country-map.md`, which was not edited here. It was paused once for RAM and then resumed, running one script at a time with no helper agents. Page `faf43098` was not used.

| # | Layer | Status | Output |
| --- | --- | --- | --- |
| 1 | Accounts | **done** | 149 accounts imported through the app's own import (12 files `scripts/seed/universe/eu/ch-*.json` + 5 `-not-included`). Every parent was checked in the database. |
| 2 | Buying process | **done** | `buying-process.md`, `buying-tracks.md`, `thresholds.json` (37 bands and rules, from Phase 0's law pages plus the re-saved BS Finanzordnung `b6e352fe`) |
| 3 | Official records | **done** | `records-findings.md`: simap API (16 words) and TED (CPV 34711200 + drone words); 11 notices saved |
| 4 | Market and media | **partly done** | `market-findings.md`: 20 media pages in DE, FR and IT. Training bodies, job ads and event speakers are still thin. |
| 5 | Google News per account | **done** | 71 accounts, 800 results, 56 new pages, 121 suggestions; Google News did not answer 503. Cantons, cities, civil-protection offices and building insurers were skipped (generic names). |
| 6 | Check | **done** | Money bands 37/37 found; dock and vendor quotes 17/17 found (`dock-quotes.json`). Logs are in `docs/research/logs/ch-tools/`. |
| 7 | Read and review | **done** | 92 pages that had never been read were read; 34 names linked (`link-map-1.json`); 57 suggestions accepted, which merged into 33 facts on 18 accounts; nothing rejected; people left for the owner. The tables are in `evidence.md`. |

## Counts
- **Accounts:**
  - 26 cantons and 9 cities
  - police: 32 cantonal and city corps, plus fedpol and EJPD
  - fire: 33 (19 cantonal building insurers, 13 career brigades, plus Genève Aéroport SSLIA)
  - 24 civil-protection bodies (BABS plus 23 cantonal offices)
  - 7 search and rescue bodies, IVR (ambulance), BAZG (customs)
  - military: VBS, armasuisse, Military Police Command
  - 5 prisons, 4 airports, the Rhine ports, BAFU
- **Register:** UID numbers come from the federal UID register. The region is the UID address canton, otherwise blank (16 rows).
- **Feeds:** 9 Phase 0 feeds, plus `ch-a-accounts`, `ch-c-simap`, `ch-c-ted`, `ch-d-media`, `ch-g-gnews`.
- **Pages:** 165+ in the CH feeds.
- **Suggestions:** 163 still waiting (mostly people, counter-drone, and drone counts misread as docks).
- **Accepted:** 33 facts (28 stage, 5 tender).

## Top accounts
1. **Kantonspolizei Zürich:**
   - open framework tender "Drohnen" (simap 47056-01, 6 Nov 2026). Three lots (drones and accessories / maintenance / training), 3 years plus up to 2. Bids due **18 Dec 2026**; documents only after an NDA. `ba46a30f`
   - 80 drones, 418 operations in 2024 `e831b7c0`
2. **Kantonspolizei Aargau:**
   - dock tender "aus Drone-ports" `d086f7b1`
   - field test of a Dutch fixed-wing VTOL `39c11bf0`
   - collision warning system `7d56d85f`
   - counter-drone RFI `9e636e07`
3. **Kantonspolizei Bern:** over 1,000 operations in 2025; Swisscom Broadcast / Remote Vision framework to about 2029/30 `e57b4643`; wants "ein einheitliches Drohnensystem" `44b68aab`.
4. **Kantonspolizei Thurgau:** flies a DJI Matrice 300 against speeders (the strongest DJI user signal) `7a52c63a`.
5. **Kantonspolizei St.Gallen:** drones for traffic checks, about 300 operations a year; its legal basis is questioned in the cantonal parliament `e098b021`.

## Docks
- **DJI:** only a dealer claim of a DJI Dock 2 at an unnamed Kantonspolizei, 2024 (`f5325e4b`, weak). **No Confirmed DJI dock, so no lead yet.**
- **Competitor:** Swisscom Broadcast with Nokia docking stations in Härkingen, Oberbipp, Zuchwil and Blatten `886973d6`, `26434d1b`, `c2a9afe5`.
- **Vendor not stated:** the Kapo AG "Drone-ports" tender `d086f7b1`.

## Gaps
- Ambulance services and 144 centres: no public list.
- Cantonal forest offices: no list.
- Prisons: a selection only.
- City police other than those six: the SVSP list is behind a login.
- Civil-protection offices: three cantons (BL, BS, VS) are listed only as departments.
- Native-name duplicates across cantons (e.g. three "Amt für Militär und Zivilschutz"): link by account id, not by name.
- Google News per account was in German only (the app maps CH to "de"); French and Italian agencies need a rerun with `QUERY_LANG`.
- Layer 4: training bodies, job ads, event speakers.
- The app's language rules for CH (country map J4) are unchanged.

## Owner decisions
1. **Kapo ZH "Drohnen" tender: Bid/No-Bid** before 18 Dec 2026 (questions by 23 Nov). Sign the NDA directly or through a DJI dealer partner.
2. Kapo AG: watch simap for the award (it leans to a non-DJI fixed-wing VTOL).
3. Ask Dronesolutions which canton runs the DJI Dock 2.
4. Is the municipality scope right (26 cantons plus 9 cities with their own police or career fire service)?
5. Is a prison selection rather than the full list acceptable?
6. Are the 19 cantonal building insurers right as agency type `fire`? They fund fire-service equipment.
7. People rows (Patrik Fahrni, Christian Brenzikofer, Philipp Sennhauser, Milo Frey, Gian Petschen and others) are waiting for review.
8. Approve the CH word list (country map H) and the French/Italian language rules.
