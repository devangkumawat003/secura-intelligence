# United Kingdom (GB): Phase 1 status

6 Nov 2026. The run was paused for RAM and then resumed; since the resume I ran one script at a time, with no forks. Rules: `/Users/flytbasemacbookm5-1/.claude/jobs/e1bab5da/tmp/eu/COMMON.md` and `docs/research/method/country-playbook.md`. This builds on Phase 0 (`country-map.md`, `manual-sources.md`, not edited here). Scratch files: `/Users/flytbasemacbookm5-1/.claude/jobs/e1bab5da/tmp/gb/`.

| # | Layer | Status | Output |
| --- | --- | --- | --- |
| 1 | Accounts | done | 528 accounts, 147 linked to a parent; 9 `gb-*.json` files plus not-included files |
| 2 | Buying process | done | `buying-process.md`, `buying-tracks.md`, `thresholds.json` (31 bands) |
| 3 | Official records | done; the Find a Tender scan is partial | `official-records.md` |
| 4 | Market and media | done | `market-media.md` |
| 5 | Google News per account | **skipped** | Google News answered HTTP 503 on 6 Nov 2026. Rerun later: `gnews.mts gb gb-gnews-a <from> <to>` (the feed exists) |
| 6 | Check (code) | done | `quote-check.mts`: **47/47 found** (31 money bands + 16 dock and vendor quotes); 0 ⚠ |
| 7 | Read and review | done (first pass) | `evidence.md`. 129 names linked; 19 facts accepted; people left for the owner |

## Counts
- **Accounts (528):** police_local 43, police_national 8, ministry_of_interior 1, ministry_of_defence 1, military_police 3, fire 48, ems 13, coast_guard 1, border_guard 1, customs 1, corrections 145, environment_agency 6, forestry 5, municipality 218, regional_government 15, search_and_rescue 4, airport_operator 10, port_authority 5.
- **Feeds:** 14 Phase 0 feeds, plus the gb-b-*, gb-c-*, gb-d-*, gb-a2-lists and gb-gnews-a feeds (41 GB feeds in coverage).
- **Pages:** 260 saved; 2 never read by the AI reader.
- **Suggestions:** 535 waiting.
- **Accepted facts:** 19 (dock 2, stage 14, tender 1, plus dates); 7 accounts now have an accepted fact.

## Layer 1 files and batches
| File | Rows | Batch |
| --- | --- | --- |
| `gb-police.json` | 56 | 899aea5f |
| `gb-fire.json` | 48 | da0a6684 |
| `gb-ems.json` | 13 | 5f3d8196 |
| `gb-coast-border.json` | 3 | b490a9f6 |
| `gb-prisons.json` | 145 | f30568ad |
| `gb-environment.json` | 11 | f31a1ad7 |
| `gb-municipalities.json` | 233 | 8086c533 |
| `gb-search-rescue.json` | 4 | 532c46c5 |
| `gb-ports-airports.json` | 15 | 2ee8b35c |

- **Look-alikes:** every one was decided as New with a written reason, using the new `scripts/research/decide-rows.mts`. Exact same-name matches are left for the owner; there were none.
- **Wrong automatic matches corrected:** NIAS, NIPS and Forest Service NI had been matched to PSNI or NIFRS; all three were decided as New.
- **Parents set afterwards:** SPS and NIPS establishments, with `set-parents.mts`.
- **Regions** come only from ONS lookups, from the register postcode via the ONS Postcode Directory, or from the nation of the statutory area.

## Top accounts and dock facts
- **British Transport Police:** DJI Dock 3 + M4TD from an official award (Project Falcon, iRed, £286,587), `f3f1a85f` / `dfd80c2c`. Seven DIAB sites are live (`e1f0fde9`). The accepted dock fact is "likely"; it becomes Confirmed once the owner accepts the second origin (see `evidence.md`).
- **Metropolitan Police Service:** "NPCC DFR Docks and Drones" (Colena, £363,353.54), `b50d597d`. The vendor is not stated on the notice; a dealer page says DJI Dock 3 (`86ca9826`, accepted, unverified). The BBC reports "three drone bases across London" (`f3cd2ab9`).
- **West Midlands Police:** the PCC's "drones in a box" DFR pilot (iRed, £59,306 excl. VAT, signed 24 Dec 2025), `9aa17233`. The vendor is not stated.
- **Cleveland Police:** DFR expanded to five sites (`f5246f8c`); the pilot started in Jan 2026 (`40d3760e`).
- **Norfolk:** DFR trials (Norfolk `b7fcad58`). **Hampshire and Thames Valley:** DFR trials (`2c0e754f`, `1b32624e`). **Cheshire:** a "Drone as First Responder Programme" call-off (C21158), seen on an aggregator only ⚠.
- **Competitor:** Avy through Coptrz (trade press, `006d5774`); no UK public-safety customer found.
- **Framework:** YPO "Drone and Drone Services (1356)", £600m incl. VAT, with "docking stations" in Lot 1 (`63c4f389`).

## Owner decisions
1. **BTP DJI dock:** accept the second Project Falcon origin (`f3f1a85f`, count "10+") so BTP becomes Confirmed.
2. **People rows:** review the named DFR leads (Bachelor, Evans, Turton, Richardson, Hall).
3. **Universe choices to confirm:**
   - PCCs and fire authorities are matched to their force or service, not made accounts.
   - Councils are taken at county and unitary level; the 164 shire districts are left out.
   - There are no civil protection accounts (resilience forums are partnerships, not buyers).
   - Airports with over 1m passengers and the UKMPG ports plus Dover only.
   - The GLA is left out (name not proven).
4. **Phase 0 decisions still open** (`manual-sources.md`): NPCC security review, Met dock maker, legislation.gov.uk access, Find a Tender connector, word list.

## Gaps
- **Layer 5:** not run (Google News 503).
- **Accounts not yet added:**
  - 13 ports and airports whose sites have bot checks
  - mountain rescue and lowland rescue member teams (JavaScript lists)
  - Isles of Scilly fire
- **Official records:**
  - The Find a Tender scan is incomplete (rate limit).
  - The Cheshire DFR notice was not found on an official portal.
  - Public Contracts Scotland notices (SPA RPAS, FLS) are listed but not saved.
  - Sell2Wales was not searched; CAA airspace change proposals were not checked.
- **Market and media:** event speaker lists, College of Policing APP and NFCC pages were not saved. Three media pages failed (403).
- **Review:** the Home Office, NPCC, MCA, Thames Valley and about 35 other accounts with waiting suggestions are not reviewed yet.
