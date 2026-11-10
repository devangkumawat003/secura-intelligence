# Denmark: official records (layer 3)

6 Nov 2026 · worker C · slugs `dk-c-ted`, `dk-c-udbud`, `dk-c-frame`, `dk-c-councils`, `dk-c-budgets`, `dk-c-permits`. Page ids are the first 8 characters of saved pages (`./scripts/research/sweep.sh show dk <id> "<words>"`). ⚠ = not confirmed on a saved page.

Finished 6 Nov 2026 (resumed by the parent session). Logs and query scripts: `$JOB/tmp/dk/c/`. Firecrawl ran out of credits during this layer (pof.dk failed: "no credits left"). The owner has since given a new key with limited credits.

## Added after the resume
- **State-flight agreement template for fire services** (Danske Beredskaber and Trafikstyrelsen, DOCX, Nov 2026) `c87774dd`:
  - "[X-beredskab] og Trafikstyrelsen indgår derfor efter dronebekendtgørelsens § 26, stk. 1, en aftale om, at [X-beredskab] kan flyve droner efter operationsmanualen"
  - "Aftalen træder i kraft den dato, den sidste part har underskrevet aftalen, og gælder i 3 år"
  - The service must keep a logbook of each use, and Trafikstyrelsen "fører tilsyn".
- **The shared operations manual**, "Beredskabernes operationsmanual ifm statsflyvning", version 1.1 (PDF, Nov 2026) `09464522`:
  - "Al flyvning tilstræbes inden for synsvidde VLOS. Det er tilladt at flyve uden for synsvidde (BVLOS), hvis dronen flyver om bag bygninger, røg, træer og lign., men kun så langt væk, at VLOS kan genoptages"
  - "BVLOS bør som udgangspunkt undgås"
  - Automatic flight (waypoints, return-to-home) is allowed, but "Fjernpiloten skal dog til enhver tid kunne gribe ind og overtage manuel kontrol"
  - No dock, hangar or remote-operation word in the manual.
  - **Sales read:** the national fire-service state-flight frame in force from Nov 2026 covers hand-flown VLOS work. A dock flying remote BVLOS missions is outside it, so it would need its own § 26 agreement or a BVLOS airspace reservation (⚠ our reading).
- `2225b084`: Danske Beredskaber "drone" tag archive. Already saved: `56843a39` (drone article), `4a2d2032` (Østjyllands Brandvæsen droneberedskab).
- **Not done** (left for a later wave):
  - the RBD plans of the other fire services
  - MSBR commission minutes
  - the finanslov § 11.23 drone line

## Summary so far
- **No dock of any vendor at a Danish public-safety body** on any record found (TED, udbud.dk, fire service pages, council papers). This agrees with Phase 0 ⚠.
- **udbud.dk: zero hits** for dronestation, dronehangar, droneboks, dronedok, "drone in a box", DJI and BVLOS. The public search API (POST `https://udbud.dk/soegning/public/soegeresultat`, `fritekstQuery`) was queried directly. Drone hits are Defence, insurance, surveying, Naviair and one port.
- **DJI in use (hand-flown, not docks):** Hovedstadens Beredskab: "Vi anvender modellen DJI Matrice 30T" `72539ede`. This is the strongest DJI fleet fact on an official public-safety page.
- **Rigspolitiet's 2021 drone tender was cancelled, not awarded.** The award notice says FMI "ønsket at træde ud af kontrakten", so the buyer "besluttet at annullere udbudsprocessen" `e0384096`. This corrects Phase 0, which took `d4c4307a` for an award with no winner.
- **The police now buy drones through DALO**: "UAV and Ground Control System for South Jutland Police", won by Guardian Solution ApS, a hybrid/VTOL lot, contract 12 May 2025, value "ikke offentliggjort" until 2031 `1900cae6`. This is the border fixed-wing drone from Phase 0 `4c569012`.
- **Fire services insure their drones** in their own EU tenders: Frederiksborg Brand og Redning ("Erhvervs- og produktansvarsforsikring inkl. droner") `fc583e79`; Brand & Redning Sønderjylland ("inkl. drone-") `b529552b`; Hovedstadens Beredskab insurance award `9cec2ad1`.
- **Port drone operations:** Esbjerg Havn is extending its control room with a workstation "for Drone Piloting/ Flight control activities", for "drone operations in collaboration with Esbjerg Airport" (udbud.dk national notice, 20 Jun 2025) `da6be5f0`. No dock word ⚠.

## Tenders and awards (TED and udbud.dk)
| Notice | Date | Buyer | Object | Winner | Value | Page |
| --- | --- | --- | --- | --- | --- | --- |
| TED 535740-2021 | 22 Oct 2021 | Rigspolitiet (with FMI) | Unmanned aerial vehicles | — | ⚠ | `b08554b7` |
| TED 661266-2021 | 24 Dec 2021 | Rigspolitiet | Result: cancelled, "Kontrakten/partiet er ikke blevet tildelt" | none | — | `d4c4307a`, PDF `e0384096` |
| TED 238795-2024 | 23 Apr 2024 | DALO for Beredskabsstyrelsen | "10 UAVs with EO/IR camera", "used by the Danish Emergency Agency" | Upteko ApS | 1123490 DKK | `229e56a0` |
| TED 287546-2024 | 15 May 2024 | DALO | 10 multicopter UAVs "for training, inspection and investigation" | Upteko ApS | 1371400 DKK | `6b8b4ed2` |
| TED 687765-2024 | 12 Nov 2024 | DALO (Danish Defence) | 10 "cyber secure unmanned aerial systems" with EO/IR and loudspeaker | Airolit AB | 423920 EUR | `289343e1` |
| TED 687276-2024 | 12 Nov 2024 | DALO (Danish Defence) | three fixed-wing UAVs "for the purpose of monitering wildfires or floodings" | Danish Aviation Systems ApS | 343020 EUR | `22bf82b1` |
| TED 403428-2025 | 24 Jun 2025 | DALO and Danish National Police | DPS for UAS, 24 M EUR estimate, third-country clause | — | — | `b462a90f` |
| TED 467577-2025 | 17 Jul 2025 | DALO for the Danish National Police | "UAV and Ground Control System for South Jutland Police" | Guardian Solution ApS | not published (until 2031) | `1900cae6` |
| TED 175084-2025 | 18 Mar 2025 | DALO | NATO Class 1 small UAS | Arcturus UAV, Inc. | 750000000 (currency ⚠) | `de9f25b6` |
| TED 478996-2026 | 10 Jul 2026 | Naviair | National drone platform (flight notification) | open | — | `e6259cc6` |
| TED 484223-2026 / 485937-2026 | 14 Jul 2026 | DALO | FPV / micro FPV training UAS | Upteko / AA Defence ApS | 470250 / 78875 EUR | `8e3efb58`, `b63fd5ee` |
| TED 580597-2026 | 21 Aug 2026 | DALO | Drone Remote ID (DRID) sensors | open | — | `46ff4bbc` |
| TED 216809-2026 | 30 Mar 2026 | DALO | Market dialogue: new vessel for Marinehjemmeværnet, must carry "fx droner og antidronesystemer" | — | — | `e60cf285` |
| TED 731527-2026 | 22 Oct 2026 | DALO | NATO Class 1 strike multirotor UAS | Renegade UxS ApS | 77260 | `272fa75a` |
| udbud.dk (national) | 20 Jun 2025 | Den Kommunale Selvstyrehavn Esbjerg Havn | Control room IT incl. a drone piloting workstation | — | — | `da6be5f0` |
| TED 182980-2024, 613319-2026, 8242-2026 | 2024–2026 | Frederiksborg B&R; BR Sønderjylland; HBR | Insurance incl. drones | Gjensidige (FBBR, HBR) | 5643255 / 45824213 DKK | `fc583e79`, `b529552b`, `9cec2ad1` |

Also saved, for context only (prisons detection, Defence military UAS, counter-drone, target drones): `eb3a594c`, `c450b167`, `ad7b63b6` (Kriminalforsorgen detection and surveillance 2018–19), `52c99205`, `41a1b062`, `1099150f`, `9b663f09`, `440384bd`, `0dd9d559` (FMI/DALO UAS 2020–23), `ff9dfacf` (area denial), `fa0848f1` (Droneguardian shotguns, counter-drone, not DFR), `2d2fb1a0`, `504396bf`, `a05a2c30`, `c55b26d8` (HCA Airport optical equipment, no drone text).

## Frameworks
- SKI agreement list `aa828bb6` and BRS framework page `862ffed9`: no drone or dock framework seen ⚠. SKI's list is a script app; the saved text may be partial.
- FMI anskaffelsesplan 2026 `ff486371` names a "Dronecenter" line, a Defence purchase. No civil dock line ⚠.
- Government purchases of more Defence drones and counter-drone systems (2026) `4b7ed1f6`, `6e63993a`. These are military.
- The only joint civil route seen is still the DALO and police UAS DPS `b462a90f`. There is no VIF or municipal drone framework ⚠.

## Council and board decisions, plans
- HBR, RBD 2025 (PDF) `4a77a453`. Grep for drone words when resumed.
- Trekantbrand, commission minutes of 11 Nov 2022 `f8588c26`: the search snippet shows "Ledelsesstøtte – Drone (Frivilligenhed)" ⚠ (check on the saved text).
- Trekantbrand and Sydvestjysk Brandvæsen joint drone training (thermal camera, superzoom) `7b8c75cc`.
- Already saved by others: Frederiksborg minutes, "Udskiftning af luftdrone" `666c1afc`; Østjyllands Brandvæsen drone team `4a2d2032`; BRS drone resources `a416dbe3`; Københavns Brandvæsen drones `b1524a67`; Danske Beredskaber `56843a39`.
- Regions: Region Nordjylland/Hovedstaden AED drone pages were queued (budgets slug). A BeredskabsInfo headline says the North Jutland AED drone has ended ("Slut med nordjysk hjertestarter-drone") ⚠ until saved.

## Budgets
- Akutpakke 2026 (220 mio. kr. to municipalities; 1.2 mia. kr. in total per the government's headline ⚠): pages queued. Phase 0 has `8e96990d`.
- Police: the 2026–2030 agreement names "dronekapacitet" without an amount (Phase 0 `eb7a3609`). No finanslov § 11.23 drone line found ⚠.

## Flight permits and state-flight rules
- **State-flight agreement template (Nov 2026, not yet saved, see next steps):** "Aftale med Beredskaberne om flyvning med droner efter Danske Beredskabers operationsmanual". It is made "efter dronebekendtgørelsens § 26, stk. 1" between a beredskab and Trafikstyrelsen. It requires a logbook ("Hvilken drone er anvendt", kept "mindst 5 år"), and Trafikstyrelsen "fører tilsyn". So fire services now fly state flights under a shared operations manual. No dock or BVLOS clause appears in the template ⚠.
- WeFly: the police border drone is a "historisk BVLOS-projekt" `222b691f`.
- DK-BER-2 operations handbook `46d26960`; DK-BER-1 standard scenario PDF `fa99f491`; BVLOS guidance 2025 `df49c7bf`; police small-drone order 2018/1133 `32b1380c`; electronic visibility hearing (Jun 2026) `41831bdc`; drone strategy `a42f9da9`; politi.dk drone crisis info `d7bb7fde`.

## Docks found
| Body | Dock | Vendor | Quote | Page |
| --- | --- | --- | --- | --- |
| — | none at a Danish public body | — | — | — |

DJI, hand-flown, not a dock: HBR, "Vi anvender modellen DJI Matrice 30T" `72539ede`. Competitor UAS at public bodies, not docks: Upteko (BRS `229e56a0`, DALO `6b8b4ed2`), Guardian Solution (police `1900cae6`), Airolit (Defence `289343e1`), Danish Aviation Systems (Defence wildfire/flood UAVs `22bf82b1`).

## Strongest accounts (records only)
1. Hovedstadens Beredskab: DJI M30T fleet, insures drones, RBD 2025 saved `72539ede`, `9cec2ad1`, `4a77a453`.
2. Beredskabsstyrelsen: 10 Upteko UAVs `229e56a0`.
3. Syd- og Sønderjyllands Politi / Rigspolitiet: DALO hybrid UAV, BVLOS in restriction areas `1900cae6`, `222b691f`.
4. Frederiksborg Brand & Redning: drone replaced, drone van, insures drones `666c1afc`, `fc583e79`.
5. Brand & Redning Sønderjylland: insures drones `b529552b`.
6. Esbjerg Havn: drone control workstation with Esbjerg Airport `da6be5f0` (account not yet imported; layer 1).

## Gaps
- No dock, DFR or BVLOS-from-base record at any Danish public body.
- RBD plans of most services and most commission minutes are not yet read.
- No finanslov drone line.
- No list of § 26 state-flight agreements (only the template).
- Google News with `--lang da` returned Norwegian items, so news is left to layer 5.

## Manual sources (could not read, or limits)
- udbud.dk detail pages are a script app. The public JSON endpoints (`/soegning/public/soegeresultat`, `/soegning/visning/<id>/<ver>`) work without a login. The robots.txt blocks only buyer and account paths.
- TED PDFs sometimes answer a bot check ("not a PDF"); retry later.
- Facebook posts (e.g. a Danish dealer's "Med DJI Dock 3 …" video, Trekantbrand and Beredskab Øst drone posts) are not collected (rule).
- ing.dk "Åbner fynsk dronehangar" is paywalled (Wayback only).
