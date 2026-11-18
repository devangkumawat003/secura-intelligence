# Latvia (LV): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 95 accounts imported (every batch row decided), parents linked (two fixed after import), worklist written (96 ids: 95 new + Nodrošinājuma valsts aģentūra, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 8 LV accounts from `lv-leads*.json`: Valsts policija, VUGD, Valsts robežsardze, Nodrošinājuma valsts aģentūra, Jelgavas valstspilsētas pašvaldība, Rīgas valstspilsētas pašvaldība, Rīgas valstspilsētas pašvaldības policija, AS "Latvijas valsts meži".

## Sources (feed `lv-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Publisko personu un iestāžu saraksts (data.gov.lv open data, `ppi_public_persons_institutions.csv`, downloaded 12 Nov 2026), extract saved as pasted text at the dataset address | 112 REGISTERED rows: all 42 "… pašvaldība", every "… pašvaldības policija" (38), port authorities, planning regions, named state bodies. Each with reģistrācijas Nr., authority type, address and higher authority | `3a0f7060-f2cf-4d3a-9efe-435337e97498` |
| TED notice search API v3, buyer-country LVA, words lidosta, Jūras administrācija, gaisa satiksme, brīvosta, Neatliekamās, Ieslodzījuma, Liepāja (62 buyer names) | Airports (Rīga, Liepāja, Ventspils) and buyer names as on notices | `203ba119-5aee-4f80-9b82-1d51161835b9` |

Register numbers: every register row's notes give its reģistrācijas Nr.; TED rows give the identifier on their notices (Rīga airport 40003028055).

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `lv-municipalities.json` | 40 | `371e0564-f50f-40b6-a1c1-3b6d9b97d4e4` | 42 pašvaldības minus Rīga and Jelgava city (existing): 34 novadi + 6 valstspilsētas |
| `lv-national.json` | 9 | `405b6431-22f0-423e-bf1c-af13ffe146ef` | Iekšlietu ministrija, VID, Nodokļu un muitas policija, Ieslodzījuma vietu pārvalde, NMPD, NBS Militārā policija, Valsts policijas koledža, Valsts robežsardzes koledža, Ugunsdrošības un civilās aizsardzības koledža |
| `lv-environment.json` | 3 | `b2d09a87-5bbf-441e-bc0d-1bae56bea602` | Valsts meža dienests, Dabas aizsardzības pārvalde, Valsts vides dienests |
| `lv-ports-airports.json` | 6 | `fe6af1c4-449d-4af7-85b5-8a37b5fabf77` | Rīgas and Ventspils brīvostas pārvalde, Liepājas SEZ pārvalde; airports Rīga, Liepāja, Ventspils |
| `lv-police.json` | 37 | `b78e198b-0396-4b44-989e-cc7cf86e3e78` | Every municipal police institution in the register except Rīga (existing); parent = the register's higher authority |
| **Total** | **95** | | |

LV now has 103 accounts, 45 with a parent.

### Cuts and choices
- **Municipalities: all 42** (map §B). Varakļāni is a unit of Madonas novads in the register ("Madonas novada Varakļānu apvienības pārvalde").
- **Municipal police:** all 38 in the register are separate institutions (Par policiju art. 19), so each is an account under its municipality. Names wrapped as `… pašvaldības iestāde "X"` are imported as the quoted name X; all-caps "ALŪKSNES NOVADA PAŠVALDĪBAS POLICIJA" with capitals fixed. Pļaviņu novada pašvaldības policija has no parent (its higher authority is the Pļaviņu apvienības pārvalde, a unit of Aizkraukles novads, not an account).
- **Parents:** municipal police → municipality; Valsts policija, VUGD, Valsts robežsardze, NVA (existing) and Nodokļu un muitas policija → Iekšlietu ministrija (the register's higher authority); colleges → their service.
- **Region:** blank everywhere. The register gives street addresses only.
- **Not included:** `scripts/seed/universe/eu/lv-not-included.json` (8 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason: 19 municipal police ~ their municipality or Riga Municipal Police (0.60–0.66); 5 city police ~ their city 0.42–0.47; Jelgava Municipality ~ Jelgava City Municipality 0.875; Rēzekne City Municipality ~ Riga City Municipality 0.607; State Police College ~ State Police 0.619; State Border Guard College ~ State Border Guard 0.704; State Forest Service and State Revenue Service ~ other state services 0.46–0.47; other municipalities ~ each other.
- **Left for the owner:** nothing.

## Parent fixes (set-parents.mts)
- Valsts policija, VUGD, Valsts robežsardze, Nodrošinājuma valsts aģentūra → Latvijas Republikas Iekšlietu ministrija.
- Jelgavas novada Pašvaldības policija → Jelgavas novada pašvaldība; Rēzeknes valstspilsētas Pašvaldības policija → Rēzeknes valstspilsētas pašvaldība (their parents were decided after the police batch).

## Gaps (to do)
- Krasta apsardzes dienests / MRCC Rīga sit in Jūras spēki (military), left out.
- Seven small municipal port authorities left out.
