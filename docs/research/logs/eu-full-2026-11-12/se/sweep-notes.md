# Sweden (SE) full sweep, 12 Nov 2026

**Where I stopped (PAUSED by the owner, 12 Nov 2026 ~12:10 IST):** Part 1 done (searches + saves). Web loop stopped by its own PID after 441 of 472 rows in `web-1.tsv` (last done: Vänersborgs kommun; Vännäs kommun was searched but not saved or logged, so it reruns). No feed run left open on se-full-rec / se-full-gn / se-full-web.
Resume, from the repo root, one at a time:
1. Web loop (skips ids already in web-1.tsv; first delete the ERROR rows in web-1.tsv so they retry — 6 rows hit Firecrawl 429, incl. Frivilliga Flygkåren and Västra Sörmlands räddningstjänst):
   `node <scratchpad>/se-web-loop.mjs <scratchpad>/se-names.tsv 0 9999` (scratchpad = /private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/bb3ffde3-9d5e-42c4-92ac-f0ada646972a/scratchpad; se-names.tsv = worklist.csv + native names)
2. Google News, rows 0–51 done (stopped on HTTP 503 at Bromma Stockholm Airport / Bromölla Municipality; those two errored lines must not count as done):
   `grep -v ERROR gnews-1.log > gnews-skip.log` then `SKIP_LOGS=docs/research/logs/eu-full-2026-11-12/se/gnews-skip.log ONLY_IDS_FILE=docs/research/logs/eu-full-2026-11-12/se/worklist.txt npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/gnews.mts se se-full-gn 0 9999 2>&1 | tee -a docs/research/logs/eu-full-2026-11-12/se/gnews-1.log`
3. Retry Part 1 query "räddningstjänst protokoll beslut drönare inköp" (429), then run `scan.py` (scratchpad) over the saved pages and finish deep-candidates.tsv, manual.md and the final reply.

## Part 1: country records (§G rows)
All searches on feed `se-full-rec` (Firecrawl web search, Swedish). Raw results: `part1-search.log`; saves: `part1-save.log`. Firecrawl answered 429 (per-minute limit shared by ten agents) on many first tries; the script retried with back-off.

| §G row | What I searched | Outcome |
| --- | --- | --- |
| 1 Accounts (MCF GIS, SCB, laws) | not applicable: structure sources, no drone trace | n/a |
| 1 Agency sites | `site:` + drönare on kustbevakningen.se, swedavia.se, sjoraddning.se, kriminalvarden.se, tullverket.se, sosalarm.se, ffk.se, mcf.se, sjofartsverket.se | found: Kustbevakningen UAS page and UAV camera list; SSRS drone R&D page; SOS Alarm R&D (AED drones); FFK drone unit pages; Sjöfartsverket drone purchase news and SAR-UAS final report; MCF floating water-drone project. kriminalvarden.se: 1 hit (cost report, no drone use); tullverket.se: consultation answers and customs tariff pages only (nothing saved); swedavia.se: drone flying rules near airports only (not saved) |
| 2 Fire association minutes | "räddningstjänstförbund direktion protokoll drönare", "kommunstyrelsen protokoll drönare räddningstjänsten", "räddningstjänsten drönarstation OR dockningsstation OR \"drone in a box\"" | protocol index pages only (RSyd, RTMD, Karlstad, Rväst, Skaraborg, RTSO, Medelpad, SERF, Västra Blekinge, SDRF), no minutes with a drone item in the snippets; news hits saved (Hultsfred, Arvika, Attunda). "räddningstjänst protokoll beslut drönare inköp": blocked by Firecrawl 429 after 6 tries |
| 3 TED | TED API: Swedish buyers, FT drönare/drönaren/drönarna/drönarsystem/drönarstation(er)/dockningsstation/"drone in a box"/DJI/Matrice/obemannade luftfartyg/UAS/UAV/drone or CPV 35613000/34711200, since 2022 → 156 notices (`ted-search-2022-2026.txt`). 22 in-scope notices sent to `ted-save.mts` | see `part1-save.log`; no new dock notice beyond Sjöfartsverket 694869-2026 (already `a4afcc26`); "Dockningsstationer" hits are hospital food trolleys (Region Östergötland) and laptops |
| 3 Below-threshold portals | `site:` e-avrop.com, tendsign.com, opic.com, avropa.se, adda.se + drönare; "upphandling drönare räddningstjänst 2026"; "upphandling drönare kommun dockningsstation" | e-avrop: Umeå kommun award notice 14803 (saved); TendSign: 0; Opic: Ystad comms DIS (not drones); Avropa/Adda: security-services frameworks only (drones as a service line, Kammarkollegiet already `bca31183`) |
| 3 Complaints, guidance | `site:konkurrensverket.se drönare`, `site:upphandlingsmyndigheten.se drönare` | consultation answers; Upphandlingsmyndigheten pre-commercial counter-drone call (counter-drone, not DFR, not saved) |
| 4 Budget | `site:regeringen.se drönare räddningstjänst OR polisen`, `site:esv.se drönare` | regeringen: civil-defence drone inquiry press release (saved); consultation answers. esv.se: FOI regleringsbrev only |
| 5 Grants | `site:vinnova.se drönare räddningstjänst OR polis OR blåljus`, `site:polisen.se ISF drönare` | Vinnova projects saved (high-capacity firefighting drone, avalanche search, TYRA); polisen budget documents (no ISF drone call) |
| 6 Permission | `site:transportstyrelsen.se "drone in a box" OR drönarstation OR dockningsstation OR "utom synhåll"`, `site:lfv.se drönare …` | Norrköping BVLOS approval (already `f97ec986`); LFV LARC projects (UTM, not agency use) |
| 7 Privacy | `site:imy.se drönare räddningstjänst …`, `site:polisen.se beslut kamerabevakning drönare 2026` | IMY guidance only; police camera-drone decisions 2026 for regions Mitt, Bergslagen, Nord saved (plain drones, no dock words in snippets) |
| 8 Parliament | Riksdag open data API: drönarstation(er), dockningsstation, "drone in a box", "DJI Dock", "drönare räddningstjänst", "drönare först på plats"; motions/questions 2024– | HD0971, HD10302, HD11396 already saved; dockningsstation hits are body-camera docks (HD01JuU16) and war drones (HD11550); new: motion 2025/26:1770 "Polisens användning av drönare" (HD021770, saved) |
| 9 Training | `site:his.se drönare räddningstjänst` | HiS 2026 conference and "drönaren kan rädda liv" (saved) |
| 10 Events | "UAS Forum Sweden 2026 …", `site:transportforetagen.se …` | programme pages; nothing new on agency drones |
| 11 News | "drönarstation räddningstjänst 2026", "\"DJI Dock\" Sverige …", "\"Matrice 4TD\" OR \"Matrice 3TD\" Sverige", "\"drönare först på plats\" 2026" | drönarstation = Drönarstation AB (forestry company, not a dock); police roof drones (Sveriges Radio), Sahlgrenska "drönare först på plats", Green Flyway "Drone in a Box" tests (saved); Matrice 4TD/3TD: shop pages only |
| 12 Dealers | `site:dronarbutiken.se dock`, `site:swedron.se dock`, `site:heliguy.com Sweden dock`, dronesweden.se | shop pages; Swedron "Drönare för räddningstjänst" and DJI Dock 3 demo day (saved); no named Swedish public buyer |
| 13 Competitors | `site:everdrone.com …`, "Everdrone drönarbas 2026", "Skydio OR \"Flock Safety\" OR BRINC Sverige …" | Everdrone: VGR contract extension, Mölndal, Borås base, Region Stockholm (saved); no Skydio/Flock/BRINC in Sweden |
| 14 Job ads | `site:arbetsformedlingen.se drönarpilot räddningstjänst OR polis` | 0 results |
| 15 Wayback | fallback only | n/a |

## Part 2: per account
(in progress)

## Firecrawl count
- searches: 0 · saves via Firecrawl fallback: counted from logs at the end
