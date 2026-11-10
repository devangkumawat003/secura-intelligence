# Luxembourg: Phase 1 status

6 Nov 2026. Rules: `/Users/flytbasemacbookm5-1/.claude/jobs/e1bab5da/tmp/eu/COMMON.md`, `../method/country-playbook.md`. Built on Phase 0 (`country-map.md`, `manual-sources.md`, neither edited here). Page ids: first 8 characters; `./scripts/research/sweep.sh show LU <full id>`.

Coverage (`coverage.mts lu`, after the last pass): **never read by the AI reader: 0** · 79 pages · 30 with suggestions waiting · 10 with accepted facts.

| # | Layer | Status | Notes |
| --- | --- | --- | --- |
| 1 | Accounts | done | 131 imported through the app as the delegated approver; 17 children, all linked to their parents; 46 look-alikes (sister units and communes) added as New with a written reason; no exact same-name match |
| 2 | Buying process | done | `buying-process.md`, `buying-tracks.md`, `thresholds.json` (11 bands) |
| 3 | Official records | done for tenders | pmp.lu (keyword search by GET) and TED API; budgets and commune council papers not searched |
| 4 | Market and media | partly done | Google News fr/de/en searches, a Luxembourg DJI dealer, QP 4604 answer; events, job ads, CNPD not searched |
| 5 | Google News per account | done | `lu-gnews`: 131 accounts, 25 new pages, 64 suggestions (many wrong-entity, see gaps) |
| 6 | Check | done | `scripts/research/quote-check.mts`: 11/11 money bands and 22/22 dock, vendor and law quotes found on their saved pages (`thresholds.json`, `dock-quotes.json`) |
| 7 | Read and review | done | all pages read; 11 names linked (15 mentions); 11 facts accepted (7 after merging); `evidence.md` |

## Counts
- Accounts per segment: police 8 (Police grand-ducale + 4 regional directorates + SUPA, USP, UPA); fire, rescue and EMS 7 (CGDIS + 4 zones de secours + CSU-112 + GATO); civil protection and crisis 2 (HCPN, Ministère des Affaires intérieures); air rescue 1 (Luxembourg Air Rescue); military 2 (Direction de la défense, Armée); customs 1; prisons 4 (Administration pénitentiaire + CPL, CPG, CPU); airports and ports 3 (lux-Airport, ANA, Port de Mertert); forestry and environment 3 (ANF, AEV, AGE); communes 100. Not included, with reasons: `scripts/seed/universe/eu/lu-not-included.json` (no military police, no border or coast guard, CIS stations, DAC, syndicats de communes…).
- Feeds: 12 (7 Phase 0 + `lu-law`, `lu-tenders`, `lu-news`, `lu-market`, `lu-gnews`).
- Pages: 79 distinct (coverage); suggestions waiting: 53 across 6 accounts; accepted facts: 7 (stage).

## Top accounts
1. **CGDIS** `7f20cf54` and its drone group **GATO** `fe8f9954`: Deployed (DJI drones by hand since 2015/2016 `3fe3db67`; GATO 28 reconnaissance missions in the July 2021 floods `fc82fee2`). The board adopts budgets and multi-year investment plans; "La Direction des moyens logistiques" runs procurement `3589da99`.
2. **Police grand-ducale** `6833d468` / **SUPA** `32561203`: drones since 2024 `3ec3d4fb`; SUPA moves in 2026 to Luxembourg Air Rescue's hangar 3 at Findel with drone storage `b2c128fe`.
3. Armée / Direction de la défense: military UAS only (not DFR).

## Docks
- **No dock found, DJI or competitor, at any Luxembourg public body.** DJI: only plain drones (CGDIS) `3fe3db67`. Dock words appear only in a Belgian dealer's DJI Dock 3 marketing `81a90bf9`. New: a Luxembourg DJI dealer, Power Drone Luxembourg ("spécialisé dans les drones DJI", "sécurité publique") `1df68fbd`.

## Money bands (from saved law texts)
79 000 (no justification, RGD art. 151, raised from 60 000 on 11 Jun 2024) · 144 986,80 (three candidates, law art. 20 (3), indexed) · 140 000 central / 216 000 sub-central (EU, 2026–27) · 432 000 utilities · 5 404 000 works · lots < 80 000 · defence: 2012 law, amount not on a saved page ⚠.

## Gaps
- Defence-directive threshold for 2026–27 not on a saved Luxembourg page.
- State budget lines for Police and Army; CGDIS budget after 2023; CGDIS reports after 2023 and newer Honnertzwielef112 issues (GATO fleet).
- 100 commune council papers not searched (fire is national, so low value).
- Google News per account: accounts with generic English names (Environment Agency, Rescue Zone North, Ministry of Internal Affairs, Prison Administration) pulled foreign pages. Their suggestions wait; none accepted. A rerun with the native names (French) would be cleaner.
- Phase 0 correction: the Army micro-UAS award 396278-2023 shows 258 620,69 EUR as the total value and 218 124,00 EUR for the lot won by Tworx B.V. `a2689f60`.
- The legilux HTML copies `622e9bda`, `52bc2609` were saved cut short (about 5 700 characters); use the PDF `30de68cb`.

## Owner decisions
1. Phase 0's sales read stands: two national DFR buyers (CGDIS with GATO, Police with SUPA), no DJI dock lead today. Watch both through annual reports, Google News and pmp.lu/TED.
2. Approve the word list and keyword fixes from country map block H. Until then Luxembourg agencies are searched in English. This run added French and German words by hand (NATIVE_WORDS).
3. People waiting for review: Cédric Gantzer (CGDIS spokesman), général Steve Thull (Army). Names only.
4. The CGDIS "vendor DJI" suggestions are about plain drones. Reject them or leave them waiting?

## Retry when Firecrawl is back
(none: no save or search failed for lack of credits. Firecrawl was used for 2 web searches in `lu-market`)

## Do not cite
- `d46c731f`: Tageblatt address cut short, so its 404 page was saved. Use `cedb5fe8`.
- `f7501043` (Phase 0): holds another PDF's text. Use `60b60710`.
- `622e9bda`, `52bc2609`: cut-short law HTML. Use `30de68cb`.
