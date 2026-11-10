# Iceland: Phase 1 status

6 Nov 2026. Method: `../method/country-playbook.md`; built on the Phase 0 map `country-map.md` (not edited). Page ids are the first 8 characters of saved pages.

## Layers
| # | Layer | Status | Notes |
| --- | --- | --- | --- |
| 1 | Accounts | **done** | 229 IS accounts in the app. 44 existed; 185 imported today through the app's universe import (files `scripts/seed/universe/eu/is-*.json`) |
| 2 | Buying process | **done** (from Phase 0 C/D/E) | `buying-process.md`, `buying-tracks.md`, `thresholds.json` (12 bands, all quotes found by code). Utilities and defence regulations still ⚠ |
| 3 | Official records | partly done | Akureyri council decision (press report) and NE police letter found; utbodsvefur.is 0 results; TED none (Phase 0); budgets and permits not re-searched. `records-findings.md` |
| 4 | Market and media | partly done | Capital-area and NE police dock stories, SAR drone pages, two DJI dealers. Alþingi, jobs, events, EU projects not reached. `records-findings.md` |
| 5 | Google News per account | partly done | Google News has **no Icelandic edition** (hl=is / gl=IS return nothing, tested). Ran the 10 police accounts on the US English edition: 14 results, 0 new pages. Not run for the other 219 (low yield expected) |
| 6 | Check | **done** for what exists | 12/12 threshold quotes and 8/8 dock and vendor quotes found on their saved pages (`quote-check.mts`) |
| 7 | Read and review | partly done | 12 new pages read (35 suggestions); 5 names linked; 6 suggestions accepted (4 claims); `evidence.md` written. ~73 Phase 0 pages never read by the AI reader |

## Counts
| Segment (agency type) | Accounts | File |
| --- | --- | --- |
| Police (1 national + 9 districts) | 10 | `is.json` (existing) |
| Civil protection (Almannavarnadeild + Neyðarlínan 112) | 2 | `is.json`, `is-civil-protection.json` (+1) |
| Fire | 31 | `is.json` (existing) |
| Search and rescue (LHG, Landsbjörg + its **93 björgunarsveitir** as children) | 95 | `is-search-rescue.json` (+93) |
| EMS (HVE, HVEST, HSN, HSA, HSU, Sjúkrahúsið á Akureyri, Rauði krossinn) | 7 | `is-ems.json` |
| Customs (Skatturinn) | 1 | `is-customs.json` |
| Prisons (Fangelsismálastofnun + 4 prisons as children) | 5 | `is-prisons.json` |
| Airports (Isavia ohf. + Innanlandsflugvellir child) | 2 | `is-ports-airports.json` |
| Ports (10 with their own register entry) | 10 | `is-ports-airports.json` |
| Municipalities (all 61, Hagstofa MAN10001) | 61 | `is-municipalities.json` |
| Environment (4) and forestry (Land og skógur) | 5 | `is-environment.json` |
| Military police | 0 | Iceland has no armed forces |
- Register numbers: Skatturinn fyrirtækjaskrá kennitala in every row's notes, except 26 rescue teams (no exact-name entry ⚠) and the 4 prisons (part of Fangelsismálastofnun).
- Region left **blank** on all new rows: no official municipality → landshluti table was saved (the existing 44 rows keep theirs).
- Feeds: 12 Phase 0 + 14 Phase 1 (`is-*`). Pages saved today: 27 (13 media/council/dealer, 7 account proofs, plus re-hits). Suggestions from today's reading: 35; accepted: 6 suggestions (NE police: DJI Dock 3, Intent ×2, Procurement; capital area: Deployed ×2), which became 4 claims in the database (1 dock, 3 stages).

## Top accounts and DJI docks
1. **Lögreglustjórinn á Norðurlandi eystra**: DJI Dock 3, accepted (Likely) `b3725c6c`; second origin `84390bf6` (Útvarp Saga, 21 Sep 2025) waiting; stage Procurement ("hefur þegar pantað sex dróna"). Co-funders: Akureyrarbær (bæjarráð approved 2,5 m kr. `e8180baa`), Dalvíkurbyggð.
2. **Lögreglustjórinn á höfuðborgarsvæðinu** (+ Ríkislögreglustjóri): Deployed dock drones, "Drónar sem fyrsta viðbragð", 5th dock in setup `0f3a2655`, `2356291f`, `327d74fe`. **Maker not named.**
3. **Almannavarnadeild ríkislögreglustjóra**: Grindavík / Svartsengi dock drones `2356291f` (DJI only on vendor pages `443cec24`).
4. Slysavarnafélagið Landsbjörg and its teams (Björgunarsveitin Strákar "Drónaflokkur" `169eb58f`), Landhelgisgæslan (EMSA drones).

## Gaps
- Capital-area dock maker; Útvarp Saga / Vísir publication date match (Útvarp Saga is dated 21 Sep 2025); the Akureyri and Dalvík fundargerðir themselves.
- Utilities and defence procurement regulations (thresholds) ⚠; rest of lög 120/2016 after 40. gr.
- utbodsvefur.is not read page by page; Fjársýslan frameworks; budgets; Alþingi questions 2023–2026; job ads; events beyond Björgun; EU projects.
- ~73 Phase 0 pages never read by the AI reader (`NEVER_READ=1 scripts/research/read-unread.mts is`).
- Small audit notes: two import decisions carry a slightly wrong look-alike text: "Rangárþing ytra" (look-alike was Rangárþing eystra, a sister municipality, not a fire service) and "Björgunarsveitin Þingey" (look-alike was the municipality Þingeyjarsveit, not a team). Both are correctly separate bodies.

## Owner decisions
1. Approve the Icelandic word list (country map H) and add `is` to the app's keywords. Today Icelandic pages are sorted as "noise" by the word sorter (every page saved today was), so the reader only runs when asked.
2. Accept the second DJI Dock 3 origin for Lögreglustjórinn á Norðurlandi eystra (`84390bf6`, second reader said "wrong") → Confirmed DJI dock → first IS lead candidate (needs a champion: Páley Borgþórsdóttir, lögreglustjóri; Bergur Jónsson, yfirlögregluþjónn `064de49a`).
3. People rows waiting (left for you): Ásgeir Þór Ásgeirsson (`0f3a2655`), Rafn Hilmar Guðmundsson (`2356291f`), Ólafur Jón Jónsson, umsjónarmaður dróna hjá Landsbjörg (`d06311bb`).
4. Region for Icelandic accounts: allow landshluti from the Hagstofa sveitarfélagsnúmer (first digit), or keep blank?
5. Rescue teams: 93 imported as children of Landsbjörg; keep all, or only those with drone units?

## Script changes (research scripts only)
- `scripts/research/gnews.mts`: `NATIVE_WORDS`, `NATIVE_LANG`, `NATIVE_NAME_SUB`, `NEWS_EDITION` (country fix for a language the app has no list for, and for Google News having no Icelandic edition).
- `scripts/research/import-universe.mts`: `decide-review <batch> new "<reason>"` (decides look-alike rows one at a time through the screen's action).
- `scripts/research/quote-check.mts`: reads `source_item_id` as well as `page_id` (Norway-format thresholds files).

## Retry when Firecrawl is back
- Nothing failed for "no credits" (the targeted searches ran after the new key). Firecrawl searches used today: 14.
