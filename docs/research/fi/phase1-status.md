# Finland: Phase 1 status

Started 6 Nov 2026, paused for laptop RAM, resumed the same day (one script at a time). Method: `../method/country-playbook.md`; Phase 0 map: `country-map.md` (the structure is reused, owner 6 Nov 2026). Page ids are the first 8 characters of saved pages (`./scripts/research/sweep.sh show FI <id>`). Helper scripts: `/Users/flytbasemacbookm5-1/.claude/jobs/e1bab5da/tmp/fi/` (`decide-many.mts`, `parents.mts`, `checkq.mts`, `bsearch.mts`, `count.mts`).

| # | Layer | Status | Notes |
| --- | --- | --- | --- |
| 1 | Accounts | done | 438 accounts (36 before + 402 new); parents set |
| 2 | Buying process | done | `buying-process.md`, `buying-tracks.md`, `thresholds.json` (16 bands, 16/16 quotes found by code) |
| 3 | Official records | done (on Phase 0 base) | `records-findings.md`; HILMA needs a key (owner) |
| 4 | Market and media | done (on Phase 0 base) | `market-findings.md` |
| 5 | Google News per account | partly done | feed `fi-gnews-a`: all 146 non-municipality accounts (889 results, 41 new pages); 292 municipalities not run (owner decision; `gnews.mts` has an `ONLY_IDS_FILE` setting) |
| 6 | Check | done | money bands 16/16 PASS; dock and vendor quotes 22/22 PASS (`checkq.mts`) |
| 7 | Read and review | done | every unread page read except the 28 register JSON pages (fi-a-register); 14 facts accepted (11 stages, 2 tenders, 1 dock); 91 suggestions left for the owner; `evidence.md` |

## Layer 1: accounts
| Segment (type) | Count | File |
| --- | --- | --- |
| Police (police_national 3, police_local 11) | 14 | fi.json, fi-police-extra.json (Polamk) |
| Fire / rescue services (fire) | 21 | fi.json; parent = the wellbeing county (Helsinki's = Helsinki) |
| Wellbeing services counties (regional_government) | 21 | fi-regional.json |
| Municipalities | 292 | fi-municipalities.json (Åland's 16 left out) |
| Civil protection (ministry_of_interior 1, emergency_management 3 incl. Hätäkeskuslaitos) | 4 | fi-civil-protection.json, fi.json |
| Search and rescue | 5 | fi-search-rescue.json (+ one existing row) |
| EMS | 2 | fi-ems.json |
| Border guard 5, coast guard 2 (+ Rajavartiolaitos) | 7 | fi-coast-border.json |
| Customs | 1 | fi-customs.json |
| Prisons (corrections) | 28 | fi-prisons.json |
| Defence (ministry_of_defence 3) and military police (1) | 4 | fi-military.json |
| Airports 20, ports 17 | 37 | fi-ports-airports.json |
| Forestry 1, environment 1 | 2 | fi-environment.json |

Look-alikes (sister units, place names shared by a municipality and a prison, airport or port) were added as New, each with a written reason. No exact same-name match came up. Parents: 90 accounts have one. Keski-Uudenmaan pelastuslaitos is left without one (owner decision).

## Counts (6 Nov 2026)
- Feeds: 22 research feeds before layer 5 (19 from Phase 0 plus fi-a-register, fi-a-airports, fi-a-state), plus fi-c-records, fi-d-media and fi-gnews-a.
- 25 research feeds; 273 page hits (feed hits) in total, of which about 120 are new in Phase 1.
- Suggestions: 105 proposed on FI accounts; 14 accepted, 91 waiting.

## Docks
- **DJI dock confirmed: none.** Dock fact accepted: Polamk, vendor Unknown (`9f474b13`). Kouvola police box, maker not stated: `d84afe1f`.
- Competitor (RumbleTools): Imatran kaupunki `aa823bf5`, `07ff0e97`; Port of Hanko `17e0b1a0`; university/SYKE fleet `5b9136d1`.
- DJI offer: Skydata Skybox (DJI Dock 3, FlytBase) `72521d49`.

## Owner decisions
- Åland left out (16 municipalities, Maarianhamina airport, Åland police and rescue).
- Poliisiammattikorkeakoulu added (runs the police dock trial), although `fi-not-included.json` called it a training body.
- Keski-Uudenmaan pelastuslaitos parent: Vantaa-Kerava (host) or Keski-Uusimaa?
- Kaartin jääkärirykmentti typed military_police.
- Not added: ~700 sopimuspalokuntaa, 54 Meripelastusseura associations, Lupa- ja valvontavirasto, elinvoimakeskukset.
- HILMA API key; the word list in country-map § H.
- Google News for the 292 municipalities (about 2 hours of run time).
- `fi.json` rows from 1 Nov carry regions that do not come from a register address; left unchanged.
- Link "Imatran kaupunki" (RumbleTools dock suggestions) and "Pyhtään kunta" in Match review: link-names found no pending name with those exact spellings.
