# Finland (FI): full sweep, 12 Nov 2026

**Where I stopped:** Part 1 and Part 2 web are **done** (401/401 accounts in `web-1.tsv`) and the saved pages are read (`deep-candidates.tsv`). **Not done: Google News** (`fi-full-gn`): news.google.com answered HTTP 503 to every request (app and plain curl, also the US edition) from 02:1x until the end (last check 07:12 IST); 0 accounts searched. To finish: `ONLY_IDS_FILE=docs/research/logs/eu-full-2026-11-12/fi/worklist.txt npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/gnews.mts fi fi-full-gn 0 100` (then 100 200, …) into `gnews-1.log`; do NOT pass `gnews-0-503.log` to SKIP_LOGS (its lines are failures). Also pending: the 8 national Google News queries of Part 1 (row 11). Pages saved from the 6th account on were saved with AUTO_READ=0: run `read-unread fi`. If a run is killed, close its dangling feed run with scratchpad `unstick.mts <slug>`.

Brief: `../BRIEF-sweep.md`. Worklist: 401 accounts (287 municipalities, 28 prisons, 19 airports, 19 wellbeing counties, 16 ports, 14 rescue services, 5 police departments, 5 border/coast guard, 2 EMS, 2 SAR + 1 SPEK, 1 military police, 1 defence logistics, 1 forestry).
Feeds: `fi-full-rec` (primary) 6eac9f02, `fi-full-gn` (strong) da392d3e, `fi-full-web` (strong) 3d25779f.
Native names for the worklist: scratchpad `names.tsv` (from the account table).

## Part 1: country records (§G)

| §G row | What I searched | Outcome |
| --- | --- | --- |
| 3 TED | TED search API, buyer-country=FIN, one word at a time (OR inside FT returns 0): drooni, droonit, drooneja, drone, UAV, miehittämätön, kuvauskopteri, multikopteri, lennokki, kopteri, telakointiasema, telakointi, "docking station", "drone in a box", dockningsstation, drönare, Matrice, DJI, dock; CPV 35613000/34711200/34711110/35613100 | Only known dock notice: University of Turku "Aerial drone fleet with docking station" (RumbleTools, already saved). telakointi* = ship docking or laptop docking stations. "drone" FT hits on Kokkola, HaminaKotka, Kaupunkitilat, Imatra notices have no drone word in the XML (false matches). DJI: 0. Drone notices of police, border guard, defence logistics, Finavia, HVK saved (see below). |
| 3 TED (saves) | `ted-save.mts` to fi-full-rec, 32 notices | New pages: police 103253-2017 `c2e59a3e`, 170518-2021 `bbacc534`, 373002-2021 `d3dcd234`, 530568-2023 `0f61cbae`, 558015-2023 `8b8b9e4c`; border guard 193108-2021 `055c2655`, 528629-2022 `0eeac1ef`, 136802-2023 `b78ed079`, 695934-2023 `238bf07a`, 730928-2023 `d1ced1e3`, 214436-2024 `a77e7b5c`, 356814-2024 `8702c684`, 384124-2025 `4e34f78e`, 742148-2025 `9f271e01`; defence logistics 500604-2018 `0ce3c75d`, 216287-2020 `d2b95a4e`, 194359-2022 `c5c3b863`, 221087-2022 `840db338`, 364006-2022 `281dcd4d`, 726964-2022 `b31e6bc6`, 4373-2023 `4c2595cf`, 212268-2025 `9c4c6a44`, 103562-2024 `be18d7c2`; HVK 763892-2026 `4f377d3f`. Already saved: `cf3b7fdb`, `110d8508`, `2d0a1f08`, `a91218d3`, `3bebe928`, `6f0c4879`, `13a792c4`, `2865862f`. No dock in any. |
| 3 HILMA (hankintailmoitukset.fi) | Firecrawl `site:` drooni / "drone" / "miehittämätön ilma-alus" / kuvauskopteri | Only TED-mirrored notices (Univ. of Turku, GTK, police lot 1 `d3cf993a`). API still needs the key (owner). Below-threshold buys not reachable by search. |
| 3 Tendium | `site:tenders.tendium.com` drooni / "drone in a box" | nothing |
| 3 Hansel frameworks | `site:hansel.fi` drooni OR droonit OR kuvauskopteri | nothing |
| 2 County and council decisions (oncloudos, cloudnc, Dynasty) | `site:oncloudos.com drooni`, `site:cloudnc.fi drooni`, "drooni viranhaltijapäätös pelastuslaitos", "drooni pöytäkirja aluehallitus hyvinvointialue", "drooni pöytäkirja kaupunginhallitus hankinta", "droonin hankinta" kaupunki OR kunta OR pelastuslaitos, "telakointiasema drooni hankinta" | **Found:** Vantaa-Kerava county decision 21.05.2026 § 16, drones for Keski-Uudenmaan pelastuslaitos, Mikkelin Valokuvausliike Oy, ~34 000 € `dbc473ce`; Ähtäri technical board 2020 "droonin hankinta" `1dabeb25`; Kuopio KH 2.9.2025 § 269 (drone traffic preparedness) `d3d76ca2`; Espoo KH 25.3.2024 § 72 `c223c5a2`; Heinola `4749ced0`, Lohja `7c201a14`, Mikkeli `158be2a0`, Virrat `198fdf8a` (minutes, drone word in passing, sorted noise/maybe). No dock in any decision. viranhaltija.fi search page: blocked (403 + Firecrawl failed). |
| 4 Budget | "talousarvio drooni pelastuslaitos investointi" | Itä-Uusimaa rescue budget 2026 `a620cc8a` (noise), Keski-Uusimaa rescue 2027 budget release `6c36706a` (noise). lvv.fi Satakunta rescue assessment PDF: blocked (403, Firecrawl failed). budjetti.vm.fi still bot-checked (not re-tried; manual-sources #7). |
| 5 Grants | `site:palosuojelurahasto.fi` drooni OR miehittämätön; `site:businessfinland.fi` "drone in a box" OR drooniasema; `site:interreg-baltic.eu` drone Finland rescue | Palosuojelurahasto: Pelastusopisto UAS project `5b39633d`. Business Finland: nothing. Interreg CITYAM "Drones to Cities" `197f…` (Forum Virium Helsinki; not a worklist account). |
| 6 Traficom permits | `site:traficom.fi` drooni valtion ilmailu BVLOS pelastus; `site:traficom.fi` "drone in a box" OR telakointiasema OR "automaattinen lento" | nothing (0 results both) |
| 7 Privacy (tietosuoja.fi) | not searched again | bot check (manual-sources #20) |
| 8 Parliament | `site:eduskunta.fi` drooni pelastuslaitos OR poliisi; `site:eduskunta.fi` DJI droonit | only counter-drone and Ukraine debates (KK 412/2026, PTK 52/2026); DJI: 0. Not saved (not DFR). |
| 9 Training | `site:polamk.fi` "drone in a box" OR telakointiasema; `site:pelastusopisto.fi` drooni OR miehittämätön | Polamk DIB pages already saved (`7f49585a`); poliisi.fi release saved as Wayback copy `566e24ea`. Pelastusopisto MiPeVi project `0b94c02e`, blogs `092eed50`, `4c824992`, findings `003ac298`. No maker named. |
| 10 Events, associations | `site:sppl.fi`; `site:spek.fi`; `site:meripelastus.fi`; `site:vapepa.fi` drooni | SPPL programme already saved `088ae4b2`; SPEK, Meripelastusseura: 0; Vapepa: diving/search pages only (no drone hit in snippets), not saved. |
| 11 News (trade) | `site:pelastustieto.fi drooni`; `site:lentoposti.fi` drooni pelastuslaitos OR poliisi; "räddningsverk drönare dockningsstation" | Pelastustieto drooni tag `550a3358`; **Pirkanmaan pelastuslaitos drone near-miss with an Air Force Learjet (Valkeakoski)** `1d148994`; Österbottens räddningsverk page `6a27b0aa` (noise). |
| 11 News (Google News, national) | 8 queries (telakointiasema drooni, "drone in a box" Suomi, droonit pelastuslaitos, drooni poliisi, "Matrice 4TD", drooni kaupunki valvonta, drönare räddningsverket, lennokki pelastuslaitos) | **blocked: Google News HTTP 503** on every try (4 tries each, 40 s apart). To re-run. |
| 12 Dealers | `site:skydata.fi` Skybox OR "DJI Dock"; Skydata Skybox pelastuslaitos OR kaupunki OR poliisi; "DJI Dock" Suomi; "Matrice 4TD" OR "Matrice 3TD" Suomi; "Matrice 4D" OR "Matrice 3D" drooni; droonilaatikko OR droonitelakka OR drooniasema; "drone-in-a-box" Suomi … | Skydata DJI Dock blog `90be6c80`, DIB blog `a3a98bb8`, Skybox blog `b3e93561`, DJI Dock 2 `adff5ede`; Messukeskus Skybox release `9aeac2e6`; Karera–Skydata `9d913a05`; **Lidarite Oy: DJI Enterprise dealer and "DJI Dock 3 -sertifioitu kumppani"** `19024be2` (new dealer; also on the police UAS framework). Dock-only aircraft names: only shop pages, no public body. Insplan droonitelakka posts are utility (LinkedIn/Instagram/Facebook, not collected). |
| 13 Competitors | RumbleTools Skynest kaupunki OR satama | RumbleTools investment release `edd54c62`, Certego cooperation `914667d9`, Port of Hanko known. **Nestua** (Finnish "drone in a box" maker) `15c9b7e4`; Loihde security drones `18c65eb0`. |
| 14 Job ads | `site:kuntarekry.fi drooni`; `site:valtiolle.fi` drooni OR droonit; `site:tyomarkkinatori.fi` drooni pelastuslaitos OR poliisi | nothing (0 each) |
| 15 Wayback | fallback inside `save` | used for poliisi.fi `566e24ea` |
| 1 Accounts (stat.fi, pelastustoimi.fi, …) | not applicable | account lists, no drone records |

## Part 2: per account

- **Web (Firecrawl), feed `fi-full-web`:** 401 of 401 accounts searched, one query each: `"<native name>" (drooni OR droonit OR drone OR lennokki OR telakointiasema OR DJI)`; municipalities `"<name>" (drooni OR droonit OR telakointiasema OR "drone in a box")`; `--lang fi`, 8 results. 3 125 results, 4 accounts with 0 results. Opened only results whose title or snippet has a drone/dock word; from the 49th account on, titles about bans, sightings, counter-drone or war were skipped (logged as skip-noise) and at most 2 pages per account were opened. **694 new pages saved, 89 already saved.** Search and save rows: `docs/research/logs/fi-searches.jsonl` (feed fi-full-web); per account: `web-1.tsv`.
- The first 5 accounts were saved with the page reader on; the rest with AUTO_READ=0 (the reader at 1–2 min per page would have taken ~9 h). Main session: `read-unread fi`.
- **Google News, feed `fi-full-gn`:** not run (HTTP 503 all session). 21 attempts in `gnews-0-503.log` (failed runs, 0 results).
- Failures: Firecrawl 429 (plan per-minute limit, shared by 10 agents) on many searches, retried after 45 s, none lost; 1 page fetch failed.
- Most saved pages are noise for DFR: drone sightings and counter-drone guidance (spring 2026 drone alerts), drone bans at ports and airports, prisons fighting contraband drones, agriculture and delivery drones. None of these are deep candidates.

## Dock and drone accounts found

**No dock (any maker) at a worklist account.** No DJI dock, no dock-only aircraft (Matrice 3D/3TD/4D/4TD) and no competitor dock at any of the 401 accounts. Known docks stay where Phase 1 left them (Polamk / Sisä-Suomi and Kaakkois-Suomi police, maker not named; RumbleTools at Imatra, Hanko, Univ. of Turku), none of them in this worklist.

| Account | What | Pages | Native words → English |
| --- | --- | --- | --- |
| Keski-Uudenmaan pelastuslaitos + Vantaan ja Keravan hyvinvointialue | drone tender | `dbc473ce` | "Miehittämättömien ilma-alusten hankinta Keski-Uudenmaan pelastuslaitokselle" … "Pos 1 lämpökameradrooni" … "Mikkelin Valokuvausliike Oy … noin 34 000 € (alv % 0)" → purchase of drones (thermal drone) for the Central Uusimaa rescue service, ~34,000 EUR excl. VAT, 21 May 2026 |
| Vantaan ja Keravan hyvinvointialue | drone tender | `698a5334` | "päätöksen 7.1.2026 … hankkii Fotonordic Oy:ltä sanotut ilma-alukset (droonit)" + group video service, 16 860,80 € / 48 months → drones bought from Fotonordic, video streaming from Erillisverkot |
| Lapin hyvinvointialue | drone tender (planned) | `c6bcc72e` | "UAS Droonit 4-5kpl, Pela … aktiivinen Q2/2026"; "UAS Droonit DPS … valmistelussa Q4/2026" → 4–5 rescue drones; a drone DPS being prepared |
| Ähtäri | drone tender (municipal) | `1dabeb25` | "- droonin hankinta." (technical board, 11.8.2020) → purchase of a drone |
| Mikkeli | drone unit (municipal) | `94c267ba` | "Mikkelin kaupunki on hankkinut DJI Matrice 350 RTK -droonin" → the city bought a DJI M350 RTK (not a dock aircraft) |
| Joensuu | drone unit (municipal) | `f4d6a7ee` | "Kaupungin droonilla kuvauksia tehdään arkipäivisin" → the city's own drone |
| Pirkanmaan pelastuslaitos | drone unit | `1d148994`, `f3e5d9dd` | "kuusi kaupallisesti saatavilla olevaa DJI:n Phantom 4 -kuvauskopteria" → six DJI Phantom 4 |
| Pohjanmaan, Etelä-Savon pelastuslaitos; Kymenlaakson hyvinvointialue | drone unit | `912cc99d`; `532d29a8`, `d0a63816`; `4ed5f660` | water search "ilmasta käsin Dronella"; oil spill "Drooni ja lämpökamera"; "pelastuslaitoksella käytössä olevat … drone" |
| Oulun, Hämeen, Lounais-Suomen poliisilaitos | drone unit | `2ee4fd19`; `16142bd2`; `96bb898b` | suspect caught "dronen avulla"; "käyttää drooneja etsintöjen lisäksi …"; "uusi superdrone" |
| Lapin rajavartiosto | drone unit | `1c0a6bec` | "partio sai dronella näköyhteyden henkilöön" → border patrol found a lost person by drone |
| Suomen Lentopelastusseura | drone unit (volunteer SAR) | `0fb16127`, `8514d03d` | Suomen Dronepelastajat ry (SuDPe), member association; UAS 501 Tampere alarm group got 20 000 € for a thermal drone |
| Puolustusvoimien logistiikkalaitos | drone tender (military, not DFR) | `466eb587`, `bf219ae9` + 9 TED notices | NSPA / Boston Group lennokit; Insta Group FPV systems |

Dealers and market (not accounts): **Lidarite Oy** "virallinen DJI Enterprise -jälleenmyyjä ja DJI Dock 3 -sertifioitu kumppani" `19024be2` (also on the police UAS framework `cfbc58ab`); Skydata DJI Dock / Skybox blogs `90be6c80`, `a3a98bb8`, `b3e93561`, `adff5ede`, Messukeskus `9aeac2e6`; Nestua (Finnish drone-in-a-box maker) `15c9b7e4`; Nokia Drone Networks DIB pages `35bb3ae6`, `0765d59c`; SK Drones DIB `51d8514b`; Percepto `a2fd26aa`.

## Bodies with no account

- **Kainuun rajavartiosto** (Kainuu Border Guard District): "Droonit ovat käytössä jokaisella Kainuun rajavartioston viidellä rajavartioasemalla" `9d6faec4` (2019; saved under Kuusamo). Not in the worklist; check whether it has an account (it may have been merged into Lapin / Pohjois-Karjalan rajavartiosto).
- **Suomen Dronepelastajat ry (SuDPe)** and **UAS 501 Tampere** alarm group: volunteer drone SAR bodies under Suomen Lentopelastusseura `0fb16127`, `8514d03d`. No account of their own.
- **Järvenpään VPP** (volunteer fire brigade with a drone) `ed470374`. Volunteer brigades were left out at Phase 1 (owner decision).
- **Forum Virium Helsinki** (Helsinki city innovation company; CITYAM drone project) `197f…`, `3864c11f`. Not a public-safety account.
- **Fotonordic Oy** (drone supplier to Vantaa-Kerava rescue) `698a5334`: a dealer, not an account.

## Firecrawl count
- Part 1: 46 Firecrawl searches answered (27 more hit 429 first and were retried), 40 save calls (32 saved, 6 already saved, 2 failed).
- Part 2: 401 Firecrawl searches (plus retries after 429), 783 page saves (694 new, 89 already saved). Page fetches try our own fetch first; Firecrawl scrape only as fallback (not counted separately).
- Total: **447 Firecrawl searches**, ~820 save calls.
- TED: TED's own search API (no Firecrawl), 32 notices saved via `ted-save.mts`.
