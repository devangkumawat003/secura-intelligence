# Albania (AL): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done for this pass. 88 accounts imported (every batch row decided), all parents linked at import, worklist written (89 ids: 88 new + Bashkia Mirditë, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 4 AL accounts from `al-leads.json`: Policia e Shtetit, AKMC, Bashkia Tiranë, Bashkia Mirditë.

## Sources (feed `al-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Ligji 115/2014 "Për ndarjen administrativo-territoriale" (Phase 0, PDF on qeverisjavendore.gov.al) | "bashki - 61", "qarqe - 12"; the annex tables name each qark and bashkia (every name checked against the saved text by code) | `5975d06a` |
| Ministria e Brendshme news "Prezantohen 12 drejtorët vendorë të Policisë së Shtetit" (Phase 0) | 12 Drejtori Vendore të Policisë, one per qark | `2c7a5a5e` |
| Ligji 152/2015 on MZSH (Phase 0) | Drejtoria e Përgjithshme e Mbrojtjes nga Zjarri dhe Shpëtimin | `be8dc201` |
| Own sites: Administrata Doganore Shqiptare, Ministria e Mbrojtjes, AKZM | Names | `67fc08c4-cf37-4b50-8406-5cdcf22e99fa`, `8d27e193-1223-4ba8-b9f6-fcb359329bb8`, `37cfdb56-6459-473f-b846-0d02a5e27bea` |
| News page (Phase 0) | Drejtoria e Përgjithshme e Burgjeve, "21 burgjet" | `e4f34a36` |

No register numbers (NIPT) on a saved page.

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `al-regional.json` | 12 | `01842061-4890-49c0-9802-f5ed76a09807` | 12 qarqe |
| `al-municipalities.json` | 59 | `e49e3277-652d-45e8-94df-e56e2d09ad23` | 61 bashki minus Tiranë and Mirditë (existing) |
| `al-police.json` | 12 | `e50f2708-fefc-4849-88d3-2575072619bf` | 12 Drejtori Vendore të Policisë (parent Policia e Shtetit) |
| `al-national.json` | 5 | `9e5ca413-6c3e-4fd6-a9d1-a507e3747425` | DPMZSH, Drejtoria e Përgjithshme e Burgjeve, Drejtoria e Përgjithshme e Doganave, Ministria e Mbrojtjes, AKZM |
| **Total** | **88** | | |

AL now has 92 accounts, 12 with a parent.

### Cuts and choices
- **Municipalities: all 61 bashki, no cut** (map §A2: own budget, own fire service and local civil protection).
- **Qarqe** in as regional accounts ("Qarku Berat", as the law's headings), small budgets (map ⚠).
- **Native names:** "Bashkia <name>" as the existing Bashkia Tiranë; "Vau i Dejës" is written "Vau-Dejës" in the law table (noted). The prison directorate's name comes from a news page (⚠ in its note).
- **No parent for bashki:** the qark is not a superior body of the bashkia.
- **Region:** blank.
- **Not included:** `scripts/seed/universe/eu/al-not-included.json` (6 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (70 rows): bashki ~ Mirditë/Tiranë or each other on the English word; police directorates ~ each other (highest Dibër ~ Berat 0.788); AKZM ~ AKMC 0.619.
- **Left for the owner:** nothing.

## Parent fixes
- None needed.

## Gaps (to do)
- Roja Bregdetare, QKUM (ambulance), Albcontrol, Durrës port authority, Tirana airport, the four civil protection centres in the qarqe, the 21 prisons by name.
