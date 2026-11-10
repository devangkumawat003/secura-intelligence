# Germany: Phase 1 status

Started 6 Nov 2026; paused for RAM and resumed the same day (one script at a time, no helpers). Method: `../method/country-playbook.md`; Phase 0 map: `country-map.md` (not edited here).

| # | Layer | Status | Notes |
| --- | --- | --- | --- |
| 1 | Accounts | done | 881 DE accounts (was 255); every segment except the gaps listed below |
| 2 | Buying process | done | `buying-process.md`, `buying-tracks.md`, `thresholds.json` (22 bands); gaps SN, TH, BE supplies, SL Land bodies |
| 3 | Official records | partly done | `records-findings.md`; TED full text 2023–Nov 2026 has no German dock-word notice |
| 4 | Market and media | partly done | `market-findings.md`; events with named speakers saved |
| 5 | Google News per account | **not done** | Google News answers HTTP 503 to this machine all afternoon (shared IP). Feed `de-gnews-a` and batches are ready (below) |
| 6 | Check (code) | done | money bands 22/22 found on their saved pages (`quote-check.mts`) |
| 7 | Read and review | partly done | 78 never-read drone pages read; 48 names linked; 17 facts accepted on 8 accounts; `evidence.md` written; 214 pages (mostly Phase 0 law pages) still never read by the AI |

## Counts (6 Nov 2026, from the database)
- Accounts 881: regional_government 294, fire 116, municipality 107, police_local 107, corrections 80, customs 50, police_national 36, airport_operator 27, search_and_rescue 23, emergency_management 12, border_guard 9, ems 7, forestry 7, military_police 4, coast_guard 1, port_authority 1.
- Feeds: 40 `research:de:*` (24 Phase 0 + 16 Phase 1). Pages: 370. Suggestions waiting: 245 on accounts. Accepted facts: 17 (stage 14, dock_deployment 2, tender 1) on 8 accounts.
- DJI docks: Polizei Hamburg "Dock 3" (pilot) `fed6f248`; Berufsfeuerwehr Kiel 2 × "DJI Dock 2" (Droniq blog `37e4b323`, Euronews `0846f406`).
- Top accounts: Polizei Hamburg; Berufsfeuerwehr Kiel; Feuerwehr München and Landkreis München (Skyflow docks); Feuerwehr Wiesbaden; Feuerwehr Essen; Feuerwehr Gladbeck (DJI Matrice 4TD on a roof, not an account); Berliner Feuerwehr (Globe UAV award); Bonn (Skyflow per Skyflow's site); Polizei BW and NRW (DJI drone frameworks).

## Layer 5: how to run it when Google News answers again
Batches in the scratchpad (`de/gn-A.ids` 176: Land police, fire, federal bodies; `gn-B.ids` 107 police units; `gn-C.ids` 401 districts and cities), one at a time:
`ONLY_IDS_FILE=<scratchpad>/de/gn-A.ids npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/gnews.mts de de-gnews-a > gn-A.log`, then B and C (SKIP_LOGS=gn-A.log to resume), then `NEVER_READ=1 read-unread.mts de` and another review pass.

## Layer 1: accounts (done 6 Nov 2026)
881 DE accounts in the database (was 255). All imported through the app's universe import as the delegated test approver; every look-alike decided New with a written reason (no exact same-name match came up); parents set with `set-parents.mts`.

| Segment (agency type) | Accounts | File | Batch |
| --- | --- | --- | --- |
| Districts (regional_government) | 294 | `de-districts.json` | 44b11758 |
| Kreisfreie Städte incl. Berlin, Hamburg, Bremen, Bremerhaven (municipality) | 107 | `de-districts.json` | 44b11758 |
| Police, Land (police_national) | 36 (31 before + Saarland, Thüringen, BPol Präsidium, BPOLD 11, Bundesbereitschaftspolizei) | `de.json`, `de-police-gaps.json`, `de-federal.json` | 7d864da0, f7511838 |
| Police units (police_local) | 107 (before) | `de-police-units.json` | |
| Fire, Berufsfeuerwehren (fire) | 116 (before) | `de.json` | |
| Border guard: Bundespolizeidirektionen | 9 | `de-federal.json` | f7511838 |
| Coast guard: Bundespolizei See | 1 | `de-federal.json` | f7511838 |
| Civil protection (emergency_management) | 12: THW, 8 THW-Landesverbände, BBK, Havariekommando, LfBK RP | `de-federal.json`, `de-civil-protection.json` | f7511838, 38175a44 |
| Customs: GZD, 41 HZA, 8 ZFA | 50 | `de-customs.json` | df8b2abb |
| Military police: Kommando Feldjäger + 3 regiments | 4 | `de-federal.json` | f7511838 |
| Search and rescue: DGzRS, DLRG + 18 LV, Bergwacht Bayern, Wasserwacht Bayern, Bergwacht Schwarzwald | 23 | `de-search-rescue.json` | 2bad929f |
| EMS: DRK, ASB, JUH, MHD, DRF, ADAC Luftrettung, ZRF Saar | 7 | `de-ems.json` | 37a8f670 |
| Prisons (BY 34, BE 8, HH 6, SH 8, SN 9, MV 4, ST 5, TH 5, HB 1) | 80 | `de-prisons.json` | 0cf0201d |
| Forestry (BaySF, NLF, HessenForst, ThüringenForst, LFB, Wald und Holz NRW, Landesforst MV) | 7 | `de-environment.json` | 53d79e4d |
| Airports (27 ADV international operators), ports (Niedersachsen Ports) | 28 | `de-ports-airports.json` | 4c1a20f3 |

**Choice for the large list:** the 401 Kreise and kreisfreie Städte (Destatis GV-ISys, Gebietsstand 30.09.2026) instead of the ~10,700 Gemeinden. They are the rescue-service carriers, lower disaster authorities and (NW) police authorities; Gemeinden with a Berufsfeuerwehr are already in as fire rows.

**Not yet in (see the `-not-included.json` files):** prisons in NW, BW, HE, NI, BB, RP, SL; BY's 26 ZRF and SN Rettungszweckverbände (no official list fetched); regional airports and the other seaports (HPA, bremenports, Kiel, Rostock, Lübeck, Duisport); ForstBW, Landesforsten RP, Sachsenforst, SH, Saar, ST forests; 16 national park administrations; NLBK (NI) and LPBK (MV). Region was left blank where no register address was read (airports, Feldjäger, BPOLD Hannover, two DLRG LV).

## Owner decisions
1. Kreise and kreisfreie Städte (401) instead of all ~10,700 Gemeinden: please confirm.
2. Feuerwehr Gladbeck (and Haltern, Reutlingen, Münsingen) are Gemeinde fire services, not accounts: add them as accounts? Gladbeck is the strongest new DJI lead.
3. Skyflow's dock maker: ask Skyflow or file a records request with Munich (TED 452385-2025); if DJI, München city and county, Wiesbaden, Essen, Bonn and Gladbeck become lead candidates.
4. Thüringen ThürVVöA (27 Mar 2025): official site is behind a CAPTCHA; add the text by hand.
5. Kiel: get the city's own words on the two DJI Dock 2.
6. Google News: wait for the 503 block to lift, or allow Firecrawl news search for layer 5 (credits).

## Gaps
- Accounts: prisons NW, BW, HE, NI, BB, RP, SL; BY's 26 ZRF and SN Rettungszweckverbände; regional airports and the other seaports; ForstBW, Landesforsten RP, Sachsenforst, SH, Saar, ST forests; national park administrations; NLBK (NI), LPBK (MV).
- Buying: SN Direktauftrag text; BE supplies band; SL Land bodies; who may call off from the Kaufhaus des Bundes and LZN frameworks.
- Records/market: Bonn innovation-partnership award; Berlin URSA hardware; budget lines; Behörden Spiegel, IdF NRW programme, dealer and competitor customer lists; Landtag papers not yet read for DJI counts.
- Review: 214 pages never read by the AI; 245 suggestions waiting (people rows always left for the owner).
