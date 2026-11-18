# Moldova (MD): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 18 accounts imported (every batch row decided), parents linked at import, worklist written (18 ids, all new). Next step for the run: the sweep on `worklist.txt`. Open: the 32 raioane (see Gaps).

## Scope
Government-controlled territory only: Bender, Tiraspol and the left-bank units are left out.

## Before this run
- 5 MD accounts from `md-leads.json`: Ministerul Afacerilor Interne, IGP, IGPF, IGSU, Agenția „Moldsilva”.

## Sources (feed `md-full-uni`, tier primary)
No bulk register could be read: the open-data portals (date.gov.md, dataset.gov.md) answer "Resursa Inexistentă" to the API, and MTender's public API returned empty answers. Each national body is proven by its own official page; the municipii by the law.

| Page | What | Saved id |
| --- | --- | --- |
| carabinier.gov.md | Inspectoratul General de Carabinieri | `165d347d-214b-4a80-9b9b-46a83e1d04c9` |
| MTender notice (Phase 0) | Serviciul de Protecție și Pază de Stat as buyer | `9301dc42` |
| customs.gov.md | Serviciul Vamal al Republicii Moldova | `adb7aefc-f37d-4df6-a380-80880da078c0` |
| anp.gov.md | Administrația Națională a Penitenciarelor | `6c5cdd9e-616c-4211-b0ae-3a5b2afe331c` |
| ambulanta.md (Wayback Machine copy of 14 May 2026) | IMSP Centrul Național de Asistență Medicală Urgentă Prespitalicească | `4096573f-0df2-46d5-b704-5c20e34d8bb5` |
| ipm.gov.md | Inspectoratul pentru protecţia mediului | `a2c79c46-5298-4f98-a85d-0a6ed25551be` |
| airport.md | Aeroportul Internațional Chișinău | `a5ae034d-33aa-49f1-9d1a-b3f587b224ff` |
| Legea 764/2001 (Phase 0) | Art. 8: the 13 municipii | `ce6b11c0` |

No register numbers (IDNO) were on these pages; none given.

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `md-national.json` | 7 | `05bbe262-48f8-4457-a30b-f957a7a11e3a` | IGC (parent MAI), SPPS, Serviciul Vamal, ANP, CNAMUP, Inspectoratul pentru Protecția Mediului, Aeroportul Internațional Chișinău |
| `md-municipalities.json` | 11 | `8dd16300-99ed-4ea8-bea7-4b12c4c9625e` | Municipiul Chișinău, Bălți, Cahul, Ceadîr-Lunga, Comrat, Edineț, Hîncești, Orhei, Soroca, Strășeni, Ungheni |
| **Total** | **18** | | |

MD now has 23 accounts.

### Cuts and choices
- **Municipalities:** the 11 municipii under government control (art. 8); 1,600+ first-level units left out.
- **Carabinieri** typed `police_national` (S-local-27 keeps gendarmeries there).
- **Region:** blank.
- **Not included:** `scripts/seed/universe/eu/md-not-included.json` (6 entries).

## Look-alikes and exact matches
- No exact same-name match. Decided **New**: General Inspectorate of Carabinieri ~ General Police Inspectorate 0.488.
- **Left for the owner:** nothing.

## Parent fixes
- None needed.

## Gaps (to do)
- The 32 raioane (consilii raionale) and UTA Găgăuzia: annex 1 of Legea 764/2001 is not on a saved page.
- INSP (patrol police, inside IGP): no official page reached.
- No IDNO codes: a readable register or MTender extract would add them.
