# Slovenia (SI): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 262 accounts imported (every batch row decided), all parents linked at import, worklist written (265 ids: 262 new + Gasilska brigada Ljubljana, URSZR and Ministrstvo za obrambo, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 8 SI accounts from `si-leads.json`: MNZ, Policija, Ministrstvo za obrambo, URSZR, Gasilska zveza Slovenije, Gasilska brigada Ljubljana, Luka Koper, GRZS.

## Sources (feed `si-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Register proračunskih uporabnikov (UJP), "Seznam neposrednih in posrednih proračunskih uporabnikov" text file of 12 Nov 2026 (dataset on podatki.gov.si) | Extract of 238 rows: all 212 občine (podskupina 2.1.), all 14 public fire and rescue institutes (3.11.), FURS, URSIKS, Uprava RS za pomorstvo, ZGS, ZRSVN, TNP, 5 regional/landscape parks, Zdravstveno reševalni center Koroške. Each with šifra PU, matična and davčna številka, seat | `9c48bbb0-8cbd-4cba-b434-9b4add4cd95e` (extract, pasted text at the file address) |
| Policija "Policijske uprave" | The 8 policijske uprave | `dba2eed7-c2ec-4bb0-99c9-568c15a1083d` |
| TED notice search API v3, buyer-country SVN (20 buyer names) | Fraport Slovenija, Aerodrom Portorož, Slovenski državni gozdovi, 14 gasilske zveze, Uprava RS za pomorstvo | `567f0625-131e-45c6-af31-83636102acee` (extract, pasted text at the API address) |

Register numbers: matična and davčna številka for every register row; matična številka from TED for the TED rows where the notice names the buyer alone.

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `si-national.json` | 2 | `919b886b-d5a7-4fe0-b6b5-2ebdad3c462d` | Finančna uprava RS (customs), URSIKS (prisons) |
| `si-municipalities.json` | 212 | `28a8141e-0539-46fa-b8e9-c87f8785aefd` | All 212 občine (12 mestne občine) |
| `si-police.json` | 8 | `830d0b1c-ccc1-4b3b-a17a-08a52a509034` | 8 policijske uprave (parent Policija) |
| `si-fire.json` | 27 | `90e5ec86-fbe6-462e-a792-f9904660355d` | 13 professional fire units (GB Ljubljana existed) + 14 gasilske zveze seen on TED (parent Gasilska zveza Slovenije) |
| `si-ems.json` | 1 | `6a30b373-0fa2-44fd-af1b-f7cdd1c1e1eb` | Zdravstveno reševalni center Koroške |
| `si-ports-airports.json` | 3 | `d47f805e-b992-4437-8c05-80020d03e3ef` | Uprava RS za pomorstvo, Fraport Slovenija (Ljubljana), Aerodrom Portorož |
| `si-environment.json` | 9 | `ee0911ef-5575-4b9b-8572-a7c87c2d7a81` | Zavod za gozdove Slovenije, Slovenski državni gozdovi, ZRSVN, Triglavski narodni park, Notranjski regijski park, Krajinski park Kolpa, Strunjan, Ljubljansko barje, Goričko |
| **Total** | **262** | | |

SI now has 270 accounts, 24 with a parent.

### Cuts and choices
- **Municipalities: all 212 občine, no cut** (map §B: "212 občin"; fire is a municipal public service, and Tolmin bought its own drone). Krajevne skupnosti left out.
- **Fire:** all 14 public fire institutes in the register, plus the gasilske zveze that buy on TED (14 of about 120; the map notes Gasilska zveza Črnomelj tendering). Volunteer societies left out.
- **No regional level:** Slovenia has no regional self-government.
- **Native names:** register capitals fixed by Slovenian rules ("Občina Cerklje na Gorenjskem", "Mestna občina Novo mesto", "Občina Trnovska vas"), words unchanged. "MINISTRSTVO ZA FINANCE FINANČNA UPRAVA …" and similar entries imported under the body's own name without the ministry prefix (noted per row).
- **Region:** blank everywhere (no regions; the register gives the seat občina).
- **Not included:** `scripts/seed/universe/eu/si-not-included.json` (9 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (119 rows): občine ~ each other (highest Mirna ~ Mirna Peč 0.840, Žirovnica ~ Borovnica 0.724, Bloke ~ Bled 0.720); fire bodies ~ each other or GB Ljubljana (highest 0.704); URSIKS ~ URSZR 0.714; PU ~ each other 0.613; Uprava za pomorstvo ~ an existing body 0.404.
- **Left for the owner:** nothing.

## Parent fixes
- None needed: PU → Policija and gasilske zveze → Gasilska zveza Slovenije linked at import.

## Gaps (to do)
- NMP: the emergency units inside about 60 zdravstveni domovi.
- Aerodrom Maribor (no TED notice found).
- Prisons are units of URSIKS; Vojaška policija is inside MO.
