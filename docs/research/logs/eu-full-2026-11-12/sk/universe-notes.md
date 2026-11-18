# Slovakia (SK): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 159 accounts imported (every batch row decided), worklist written (160 ids: 159 new + HaZÚ Bratislava, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 6 SK accounts from `sk-leads.json`: Ministerstvo vnútra SR, Policajný zbor, Hasičský a záchranný zbor, HaZÚ hlavného mesta Bratislavy, Horská záchranná služba, Mesto Nitra.

## Sources (feed `sk-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| RPO register (Štatistický úrad SR, `api.statistics.sk/rpo/v1`), towns | 140 active "Mesto …" / "Hlavné mesto …" bodies with source-register code 18 (orgán verejnej moci), IČO, seat, RPO id | `41f666c5-c03c-4942-8d9c-69662533d533` (extract, pasted text) |
| RPO register, one record per body | Ministry of Defence, Finančné riaditeľstvo, EMS operations centre, 8 samosprávne kraje, 2 airports, Verejné prístavy, ŠOP SR, Správa TANAP, LESY SR | 17 pages, e.g. MO SR `d2c0e019`, BSK `04c99751`, LESY SR `d54c6483` |
| TED buyer names, buyer-country SVK | GR ZVJS, Bratislava and Košice airports (not found in RPO search) | `6e744e6a-92cb-45fb-bf1a-1aaf4639c2a7` |

How the town list was built: the Statistics Office site and DATAcube refuse this machine (`403` / no answer), and RPO's name search matches whole words only, so it cannot list "all towns". The 141 town names were taken from the Slovak Wikipedia list (used **only** as a list of names to look up, not as proof), and every one was checked in RPO: a row is kept only if RPO has an active body with exactly that name ("Mesto X") and source-register code 18. 140 of 141 passed; Šaštín-Stráže did not come up (gap). RPO answered `503` for long stretches, so the run went slowly.

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `sk-national.json` | 4 | `80156ebb-19ab-4f6f-8abb-e9b5755e96d2` | Ministerstvo obrany SR, Finančné riaditeľstvo SR (customs), Generálne riaditeľstvo ZVJS (prisons), Operačné stredisko ZZS SR (EMS) |
| `sk-regional.json` | 8 | `f058cece-a312-4376-b23b-4e82139f2c87` | The 8 samosprávne kraje |
| `sk-ports-airports.json` | 5 | `188dfdd3-add5-4844-80f9-a789bbc69a26` | Airports Bratislava, Košice, Poprad-Tatry, Žilina; Verejné prístavy, a. s. |
| `sk-environment.json` | 3 | `cd068e12-8a83-4794-a901-6c2172d5b2b5` | Štátna ochrana prírody SR, Správa TANAP, LESY SR |
| `sk-municipalities.json` | 139 | `75dca3a6-3ea2-4dfe-83d2-6b7c60ce4416` | 140 towns found in RPO minus Mesto Nitra (existing) |
| **Total** | **159** | | |

SK now has 165 accounts, 3 with a parent.

### Cuts and choices
- **Municipalities: towns (mestá), 141**, the status under § 22 zákona 369/1990; about 2,750 villages left out. Villages under 500 inhabitants need no volunteer fire brigade (§ 33 zákona 314/2001); towns can run municipal police (Nitra).
- **Police and fire regional directorates left out:** krajské / okresné riaditeľstvá PZ and HaZZ are units under the Ministry of the Interior, which is the buyer in every police and fire drone notice (map §B). They are not separate bodies in RPO.
- **Names** as RPO or TED write them ("LETISKO Žilina, a.s." kept in capitals). English names of towns are the place name, as for the existing "Mesto Nitra" rows elsewhere.
- **Region:** blank (RPO seat addresses give the town, not the kraj).
- **Not included:** `scripts/seed/universe/eu/sk-not-included.json` (9 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason: MO SR ~ MV SR 0.653; LESY SR ~ MV SR 0.469; 4 kraje that matched each other; Bratislava city ~ HaZÚ Bratislava 0.404; 1 town row.
- **Left for the owner:** nothing.

## Parent fixes
- None set. The ZZS operations centre, airports and kraje have no parent in this list.

## Gaps (to do)
- Mesto Šaštín-Stráže (RPO record not found by name).
- Vojenská polícia (not in RPO, not a TED buyer).
- EMS providers (private and public operators of the stations), mountain-rescue regional centres, Danube ports' own operators.
