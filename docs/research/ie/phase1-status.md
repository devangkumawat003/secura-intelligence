# Ireland: Phase 1 status

6 Nov 2026. Resumed 6 Nov 2026 (one script at a time, no helper agents). **All seven layers worked; layer 5 skipped (Google News HTTP 503).**

## Layers
| # | Layer | Status |
| --- | --- | --- |
| 1 | Accounts | **Done**: 175 accounts in 12 files, imported through the app as p3-test-approver; look-alikes added as New with reasons (none with the exact same name); all parent links checked |
| 2 | Buying process | **Done**: buying-process.md, buying-tracks.md, thresholds.json (13 bands; code check 13/13 found). Utilities S.I. 286/2016 `b176565b` and defence S.I. 62/2012 `ebda5407` saved (the prompt's 60/2012 is 62/2012) |
| 3 | Official records | **Done** (`records-findings.md`): TED search (0 dock notices; 8 new drone notices saved), 11 new Dáil answers, DCC Drone Unit page. eTenders and council minutes not reached |
| 4 | Market and media | **Done** (`market-findings.md`): 17 civildefence.ie posts and pages, dealer (GeoAerospace sells DJI Dock 4), Garda Drone Unit, expo. Google News 503, so no news lane |
| 5 | Google News per account | **Skipped**: Google News answered HTTP 503 on 6 Nov 2026 (coordinator rule 4). Rerun `gnews.mts ie ie-gnews 0 175` later |
| 6 | Code check | **Done**: thresholds 13/13 quotes found; buying-process, buying-tracks, records and market findings 72/72 quotes found on cited pages |
| 7 | Read and review | **Done**: every content page read (74 pages); 19 accepted claims on 9 accounts; 122 suggestions left waiting with reasons; `evidence.md` built from the database |

## Accounts imported (layer 1)
| File | Segment | Rows |
| --- | --- | --- |
| ie-military | Department of Defence, Defence Forces, Army, Naval Service, Air Corps, Military Police Corps | 6 |
| ie-municipalities | 31 county and city councils | 31 |
| ie-fire | 27 fire services (children of councils; Dublin Fire Brigade under Dublin City Council) | 27 |
| ie-civil-protection | Civil Defence HQ, Office of Emergency Planning, NDFEM, 28 Civil Defence units (children of councils) | 31 |
| ie-police | Department of Justice, An Garda Síochána, 4 regions, 21 divisions, Operational Support Services, Garda Air Support Unit, GNIB (border_guard) | 30 |
| ie-prisons | Irish Prison Service + 13 prisons | 14 |
| ie-coast-border | Irish Coast Guard | 1 |
| ie-customs | Revenue Commissioners | 1 |
| ie-search-rescue | Mountain Rescue Ireland + 8 teams, Irish Cave Rescue Organisation, Community Rescue Boats Ireland | 11 |
| ie-ems | HSE, National Ambulance Service, Irish Red Cross, Order of Malta Ireland | 4 |
| ie-ports-airports | 7 ports; daa, Dublin Airport, Cork Airport, Shannon Airport Group, Shannon Airport, Ireland West, Kerry, Donegal airports | 15 |
| ie-environment | NPWS, EPA, Inland Fisheries Ireland, Coillte | 4 |
| **Total** | | **175** |

- Name check against saved proof pages: 29/31 councils found (Carlow and DLR cite Schedule 5 instead); fire names are logo captions (in the HTML, not the saved text); Garda division names come from the PDF text layer because the app's saved PDF text is OCR-garbled; the rest were found or are noted in the row notes.
- Register numbers: none for public bodies; CRO company numbers (daa, port companies, Coillte, Shannon Airport Group, regional airports) not recorded, because core.cro.ie is behind a Cloudflare bot check and the API needs a key (not solved; noted per row).

## Counts (6 Nov 2026, from the database)
- Accounts: 175 (see the table above).
- Feeds: 5 from Phase 0, plus 9 in Phase 1:
  - ie-a-accounts, ie-a-proofs
  - ie-b-law
  - ie-c-tenders, ie-c-pq, ie-c-records
  - ie-d-media
- Pages: 199 saved for IE. 103 never read by the AI: these are account lists, proof pages and law texts, left out on purpose. Content feeds: 0 never read.
- Suggestions: 122 waiting. Accepted claims: 19 (stage 15, dock 1, grant 1, tender 2) on 9 accounts.

## Top accounts
1. **Dublin Fire Brigade / Dublin City Council.**
   - The DJI Dock 2 DFR trial (2025), flown by GeoAerospace with "DJI FlightHub 2 + Flytbase" `9975d0f6`. The dock fact was accepted as **Unverified** (one vendor page).
   - Phase 2 (Jul 2026 to Sep 2027) has a dock at DFB HQ, Tara Street `1dd83041` (vendor not stated).
   - DCC has a Drone Unit, has used drones since 2017, and has four IAA-registered sections, DFB among them `20e3f490`.
2. **Irish Coast Guard.** Drones "strategically deployed across 18 Coast Guard stations", with "UAS with increased operating parameters" (Dáil, 12 May 2026) `848d5698`. Deployed, Confirmed.
3. **An Garda Síochána / Garda Air Support Unit.**
   - 21 drones; a new Garda Drone Unit (2026) `01550a75`, `1c4bb3a7`.
   - The aerial-platform code is in force from 1 Jul 2026 `c185e82a`.
   - The Commissioner buys `62647b72`.
4. **Defence Forces / Department of Defence.** The Army UAS replacement is at market research (PINs 156349-2025 and 165170-2025) `bc3cb3f3`, `cb3d0248`; the Naval Service uses UAS daily `9accd4d8`.
5. **Civil Defence (28 county units).** "extensive remotely piloted aircraft systems (drone) capability" `2af9e69d`. Laois has used drones since 2013 `d8f25354`. All hand-flown.

## DJI docks found
- DJI Dock 2 at Dublin Fire Brigade (trial, contractor-run): `9975d0f6`, `0e81c29c`.
- DJI docks on sale in Ireland: GeoAerospace (DJI Dock 4) `f5c799b4`; Midwich (DJI Dock 2) `1b08888f`.
- Competitor docks: none found. No Irish TED notice names a dock.

## Gaps
- **Layer 5 (Google News per account):** HTTP 503. Rerun `npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/gnews.mts ie ie-gnews 0 175` after creating feed `ie-gnews`.
- **CRO numbers:** daa, the port companies, Coillte, the Shannon Airport Group and the regional airports have none (CRO behind a bot check; the API needs a key).
- **Missing bodies:**
  - St John Ambulance (site certificate expired)
  - SARDA (site does not resolve)
  - the three regional fire communications centres
  - Garda national bureaux beyond the Air Support Unit and GNIB
  - smaller harbours
  - AirNav Ireland
- **Defence threshold:** the 2026–2027 defence and security figure is not on a saved page (S.I. 62/2012 as made: €412,000).
- **Not read:** eTenders documents (login); council minutes; council delegation orders; whether voluntary rescue bodies count as public buyers.
- **Market layer:** no event with named drone speakers; no public-body drone job ad; training bodies not reached.
- **Name check:** fire service names are logo captions on fireireland.ie (HTML, not the saved text); Garda division names come from the PDF text layer (the saved PDF text is OCR-garbled).

## Owner decisions
1. **Dublin:** approach DFB, the DCC Drone Unit and Maynooth University about who buys the Tara Street dock after the trial. Would an official DCC or DFB page, notice or award make the DJI dock claim Confirmed?
2. **CRO:** supply a CRO API key, or keep the company accounts without register numbers.
3. **RNLI:** add an IE account for this UK charity, or not (left out for now).
4. **Fire services:** 27 separate accounts under their councils. Keep them?
5. **Google News:** rerun layer 5 when the 503 clears.
6. **eTenders:** a login for documents, or list only.
7. **People:** every people suggestion is left for the owner.

## Tools used (scratchpad, not app code)
- `/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/e1bab5da-a1ca-4dbf-8470-3fa04a88abfb/scratchpad/ie/`:
  - `gen/gen1.py`, `gen/gen2.py`: build the universe JSON files
  - `flow.mts`, `dec.mts`: upload, approve and decide look-alikes through the app's import actions
  - `names.mts`: name check
  - `qcheck.py`, `doccheck.py`: quote checks
  - `dump.mts`, `grep.mts`, `q.sh`: reading saved pages and the database
