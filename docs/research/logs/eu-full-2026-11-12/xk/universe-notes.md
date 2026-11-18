# Kosovo (XK): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done for this pass. 40 accounts imported (every batch row decided), 1 parent set afterwards, worklist written (41 ids: 40 new + AME, already listed). Only official Kosovo bodies are used. Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 3 XK accounts from `xk-leads.json`: Policia e Kosovës, Agjencia e Menaxhimit të Emergjencave (AME), Agjencia Pyjore e Kosovës.

## Sources (feed `xk-full-uni`; all pages from Phase 0)
| Page | What | Saved id |
| --- | --- | --- |
| Ligji Nr. 03/L-041 për kufijtë administrativ të komunave (Gazeta Zyrtare, gzk.rks-gov.net) | The 38 komuna with their seats, neni 5 | `9e698e6f` |
| Ligji Nr. 04/L-049 për zjarrfikje dhe shpëtim (on ame.rks-gov.net) | "Ministria e Punëve të Brendshme (MPB)"; AME within the MPB | `62175a86` |
| Kosovo Police news on the drone unit training | Customs officer trained ("Doganat e Kosovës") | `c869e3e0` |

No register numbers on a saved page.

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `xk-national.json` | 2 | `a149e013-0e8e-4e1a-8362-28a282905e9f` | Ministria e Punëve të Brendshme, Dogana e Kosovës |
| `xk-municipalities.json` | 38 | `38dcd987-148b-40bd-898c-340df7f086ea` | All 38 komuna |
| **Total** | **40** | | |

XK now has 43 accounts, 1 with a parent.

### Cuts and choices
- **Municipalities: all 38, no cut** (map §A2). Native names exactly as the law writes them, including its forms without "e" ("Komuna Skënderajit", "Komuna Junik", "Komuna Kllokot"). English names use the seat, except Novobërdë (seat Bostan) and North / South Mitrovica.
- **Dogana e Kosovës:** the saved page writes the plural "Doganat e Kosovës" (⚠ in the note).
- **Only official Kosovo bodies:** the Serbian "privremeni organi" for Kosovo municipalities (in Serbia's KJS list) were left out of both countries.
- **Region:** blank (no regional tier).
- **Not included:** `scripts/seed/universe/eu/xk-not-included.json` (5 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (14 rows): komuna ~ each other on the English words (highest Zveçan ~ Deçan 0.731, South ~ North Mitrovica 0.722).
- **Left for the owner:** nothing.

## Parent fixes
| Account | Parent | Source |
| --- | --- | --- |
| Agjencia e Menaxhimit të Emergjencave | Ministria e Punëve të Brendshme | "agjenci ekzekutive në kuadër të MPB-së" (map §B, page 62175a86) |

## Gaps (to do)
- Regional police directorates (no saved list), Shërbimi Korrektues, ambulance, Prishtina airport, KMDK and other public companies.
