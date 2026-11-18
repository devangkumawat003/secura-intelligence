# North Macedonia (MK): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done for this pass. 85 accounts imported (every batch row decided), all parents linked at import, worklist written (86 ids: 85 new + Град Скопје, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 3 MK accounts from `mk-leads.json`: МВР, Град Скопје, Општина Струга.

## Sources (feed `mk-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Министерство за локална самоуправа, "Општини во Република Северна Македонија" | The 80 municipalities and Скопје | `6aee8fb0-efa9-4cdc-b02a-642d31db6742` |
| Own sites: Царинска управа, Управа за извршување на санкции, Министерство за одбрана | Names | `24413e0c-08a5-4d99-a8e3-1d1b189c0886`, `3789bafc-5b36-4367-b8f2-f83f3e46ebeb`, `57ab2047-b480-472e-a9b1-4ae1cffae651` |
| Phase 0 pages: ДЗС `2b531e83`, ЦУК `273abd45`, Закон за пожарникарството `debfb20a`, ЈП Национални шуми (news) `1e7e8190` | | already saved |

No register numbers on a saved page (the state statistics office did not answer).

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `mk-municipalities.json` | 79 | `da2aa6e8-fe82-4f08-b8c7-6818364b025c` | 80 municipalities minus Струга (existing); the 10 in the City of Skopje have Град Скопје as parent |
| `mk-national.json` | 6 | `065a9da6-9da3-47b1-8bb5-ba94803c3b91` | ДЗС, ЦУК, Царинска управа, Управа за извршување на санкции, Министерство за одбрана, ЈП Национални шуми |
| **Total** | **85** | | |

MK now has 88 accounts, 10 with a parent.

### Cuts and choices
- **Municipalities: all 80, no cut** (map §A2: "Општината има свој буџет"; 34 of them run the territorial fire units, which sit inside the municipality).
- **Native names:** "Општина <name>" with the name as the ministry lists it; bodies as on their own sites. English names transliterate the Macedonian (Shtip, Chair).
- **ЈП Национални шуми** comes from a news page (faktor.mk), not a register: marked ⚠ in its note.
- **Region:** blank (no self-government regions).
- **Not included:** `scripts/seed/universe/eu/mk-not-included.json` (5 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (80 rows): municipalities ~ Municipality of Struga or each other on the English words (highest Strumica ~ Struga 0.714).
- **Left for the owner:** nothing.

## Parent fixes
- None needed: the 10 Skopje municipalities → Град Скопје linked at import.

## Gaps (to do)
- СВР (police sectors): the saved MVR page shows only СВР Велес.
- Prisons (12 units of the УИС), army, airports, national parks, ambulance.
