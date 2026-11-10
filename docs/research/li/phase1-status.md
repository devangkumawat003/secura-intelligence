# Liechtenstein: Phase 1 status

6 Nov 2026 · Built on the Phase 0 map (`country-map.md`). Page ids are the first 8 characters; read one with `./scripts/research/sweep.sh show LI <id> ["<words>"]`. ⚠ = not confirmed on a saved page.

## Layers
| # | Layer | Status | Output |
| --- | --- | --- | --- |
| 1 | Accounts | **Done** | 35 accounts imported through the app (`import-universe.mts`), 12 with a parent. Files `scripts/seed/universe/eu/li-*.json` + `li-not-included.json`. Every native name was checked by code on its proof page: 35 of 35 found (`COUNTRY=li quote-check.mts names`). |
| 2 | Buying process | **Done** | `buying-process.md`, `buying-tracks.md`, `thresholds.json` (18 bands, 9 rules). Every quote was checked by code: 27 of 27 found (`quote-check.mts thresholds`). |
| 3 | Official records | **Done** | TED: all 1,099 notices with buyer country LIE were pulled from the TED API. A full-text search for Drohne, Drohnen, UAV, Multikopter, DJI, Drohnenstation, Dock and unbemannt found 0. 5 public-safety notices were saved (`li-ted`). 7 Landespolizei press releases that name the police drone group were saved (`li-rec`). |
| 4 | Market and media | **Partly done** | 13 Google News searches and 6 pages saved (`li-media`); the fire brigade and rescue sites were checked for drone words. Not done: dealers, competitors, job ads, EU projects (see Gaps). |
| 5 | Google News per account | **Done, 2 to retry** | `gnews.mts li li-gnews` with `QUERY_LANG=de` (new setting) ran for 33 of 35 accounts. 1 page was saved: the Vaduz drone race (hobby, not DFR). The script opens only headlines with a drone word *and* the place name. The LI drone news was already saved by hand in `li-media`. Vaduz State Prison and Vaduz Volunteer Fire Brigade answered "already_running": the Vaduz Municipality run lost its network connection ("fetch failed") before it could close, and the feed stays locked until the 60-minute stale limit. To retry after about 03:45 IST: `ONLY="Vaduz State Prison" QUERY_LANG=de …gnews.mts li li-gnews 0 40`, then the same with `ONLY="Vaduz Volunteer Fire Brigade"`. |
| 6 | Check | **Done** | Money bands 27/27 and names 35/35 found by code. No dock-vendor quote exists to check (no dock found). |
| 7 | Read and review | **Done** | Coverage at the start: 94 of 100 pages never read by the AI. At the end: **0 never read**, 4 still in To do (read, nothing found). 9 waiting names were linked (Landespolizei ×7, AP3 Luftrettung, Liechtensteiner Bergrettung); "Alpinpolizei" and "Stiftung AP3 Luftrettung" are left for the owner. **2 facts accepted, 0 rejected**, the rest left waiting with their rule (see `evidence.md`). `evidence.md` is built from `evidence-country.mts li`. |

## Counts
- **Accounts per segment:**
  - municipality 11
  - fire 11 (children of their Gemeinde)
  - police_national 1
  - ministry_of_interior 1
  - corrections 1 (child of the Landespolizei)
  - emergency_management 2
  - search_and_rescue 3
  - ems 3
  - forestry 1
  - environment_agency 1
  
  None in customs, border, coast guard, military, ports or airports: these segments don't exist in Liechtenstein, or are Swiss (`li-not-included.json`).
- **Feeds:** 9 research feeds. Phase 0 made 3 (`p0-a-law`, `p0-a-gov`, `p0-a-news`). Phase 1 made 6: `li-acc`, `li-law`, `li-ted`, `li-rec`, `li-media`, `li-gnews`.
- **Pages:** 100 distinct pages, all read by the AI reader (coverage.mts).
- **Suggestions:** 13 rows waiting on 9 pages.
- **Accepted facts:** 2. Both are the Landespolizei drone stage, Deployed, and its confidence is Confirmed.

## Top accounts
1. **Landespolizei des Fürstentums Liechtenstein** (`8b9fcdf7`). It runs a police drone group:
   - "Die Landespolizei unterhält seit einiger Zeit eine Drohnengruppe im Milizsystem" (press release of 20 Sep 2026) `98f23add`. The same words were reprinted by polizeiticker.ch `fbdd09e0`.
   - Used in searches, manhunts and incidents: `72ff445b` (exercise, 8 Jun 2024), `a07f588b`, `3942510b`, `bd8c5730`, `98f23add`, `f5a6ac86`.
   - Vendor not stated, and these are plain drones, not a dock.
   
   Liechtenstein's only drone user found, and the only DFR-shaped buyer.
2. **Feuerwehr Vaduz** (`5438a787`), the Stützpunktfeuerwehr for the whole country, paid by the Land `5bd1a9ce`. A new fire depot was built in Vaduz in 2024–25 (TED `0cf87cbe`). No drone found on its site.
3. **Amt für Bevölkerungsschutz** (`2afe3c3b`) and the **Landesführungsstab** (`842a76bc`): crisis lead, chaired by a Regierungsrat, with the police chief as deputy `6da7126e`.
4. **Bergrettung Liechtenstein** and **Rettungshunde Liechtenstein**: they search together with the police drone group `98f23add`, `72ff445b`.

## Dock facts
**None.** No DJI dock, no competitor dock and no dock of an unstated vendor was found in Liechtenstein. Sources checked:
- TED: 0 notices with drone or dock words out of 1,099 for LIE.
- Google News with dock words: 0 results for "Drohnenstation OR Drohnenhangar Liechtenstein".
- All 11 fire brigade sites, the rescue sites and the Landespolizei press feed (1,538 releases, of which 7 have drone words and none has a dock word).

## Gaps
- **Landespolizei drone fleet:** the vendor, the number of drones and the start date are not on any saved page ("seit einiger Zeit"). The 2024 and 2025 annual reports have no drone words (country map) `300ea30f`, `466d007e`.
- **Internal signing limits** in the Landesverwaltung (Finanzhaushaltsgesetz not saved) and each Gemeinde's Gemeindeordnung cap, which lies between CHF 100 000 and 300 000.
- **ÖAWSG small-buy limits** were not read; no account is a utility.
- **Not researched:** DJI dealers, competitors, job ads and EU projects. Phase 0 found no LI dealers; the market is likely served from Switzerland and Austria ⚠.
- **Handelsregister:** our scripted search was answered with "WAF Block", so no register number is given for the rescue associations or the LRK. Public bodies have none.
- **landtag.li search** is JavaScript-only. Only the Phase 0 question `eb34bd0b` is saved.
- **Gemeinde council minutes:** not mapped.

## Retry when Firecrawl is back
- Firecrawl web search "Kundmachung Schwellenwerte Vergabe Aufträge Bereich der Sektoren 2026 Liechtenstein" failed with "no credits left". **Not needed any more:** the page was found by guessing its gesetze.li address (LGBl. 2026 Nr. 106, saved `8cf43958`).
- Nothing else failed for lack of credits.

## Owner decisions
1. **The page reader and the app's word list:** add `LI: "de"` to `COUNTRY_LANGUAGE` in `src/modules/collectors/rules/keywords.ts`, plus "Multikopter" (country map H). Until then, `gnews.mts` needs `QUERY_LANG=de`.
2. **Landespolizei drone group:** is it worth asking the police which drones it flies? It is Liechtenstein's only drone user. It is not a lead: it has no dock, and the vendor is not stated.
3. **Look-alike decisions made with a reason** (all different bodies from the same official lists):
   - Triesenberg ~ Triesen
   - 9 sister fire brigades
   - Wasserrettung and Rettungshunde ~ Bergrettung
   
   No exact same-name match came up.
4. **`thresholds.json`:** Phase 0 had no thresholds file in `docs/research/li/` when this pass started ⚠. As far as we can tell, the file was written fresh, not over a Phase 0 copy. If a Phase 0 copy existed elsewhere, compare the two.

## Scripts changed (country settings only)
- `scripts/research/quote-check.mts` (new, read-only): the layer 6 check by code for names, thresholds and quotes. Takes `COUNTRY`.
- `scripts/research/gnews.mts`: new `QUERY_LANG` setting.
- `scripts/research/save-pasted.mts`: new `FEED_TEXT` setting, which saves a publisher's own data-feed text when the page is a JavaScript template.
