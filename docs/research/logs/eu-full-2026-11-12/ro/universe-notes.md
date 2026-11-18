# Romania (RO): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 374 accounts imported (every batch row decided), all parents linked at import, worklist written (377 ids: 374 new + Poliția Locală Cluj-Napoca, Municipiul Cluj-Napoca and Municipiul Suceava, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 12 RO accounts from `ro-leads.json`: MAI, IGPR, DGPMB, IGJR, IGPF, IGSU, ISU „Dealul Spirii” București-Ilfov, IGAv, Municipiul and Poliția Locală Cluj-Napoca, Municipiul and Poliția Locală Suceava.

## Sources (feed `ro-full-uni`, tier primary)
Most Romanian state hosts time out from this laptop (map, intro); Firecrawl reached igsu.ro, politiaromana.ro, anp.gov.ro and legislatie.just.ro. All list pages saved with `AUTO_READ=0`.

| Page | What | Saved id |
| --- | --- | --- |
| IGSU "Unități subordonate" (11 pages, `igsu.ro/unitati-subordonate?page=N`) | All 41 ISU with honorific name and seat address, plus USISU and support units | `769f38ed` (p1), `7bcc0ef3`, `e0ff3aaa`, `7ccdf9b7`, `2ac5836e`, `80348bb3`, `53d149f9`, `4926125e`, `be419aad`, `45b8515c`, `cf0cd57b` |
| Poliția Română "Unități teritoriale" list + 41 county pages | "Inspectoratul de poliție județean X" with seat address | list `1fbb54cb`; county pages one each (e.g. Alba `2d8f14c5`, Buzău `1539bd5e`, Timiș `1756e774`), cited in each row |
| Jandarmeria Română "Organizarea Jandarmeriei" (Wayback copy of 13 Mar 2022; the live site fails) | DGJMB, Brigada Specială de Intervenție, and "Inspectoratul de jandarmi judeţean ... corespunzătoare teritoriului unui judeţ" | `f145bc58` |
| Poliția de Frontieră "Structuri subordonate" (Wayback copy of 26 Oct 2026) | 5 inspectorate teritoriale + Garda de Coastă | `1e0bfeca` |
| ANP "Unități subordonate" and "Conducere ANP și Unități subordonate" | 34 penitenciare, 6 penitenciare-spital, 4 centres, ULACPP | `504005e5`, `0b8f0ac7` |
| Legea 2/1968 annex, consolidated (Portal Legislativ) | 41 județe and, per județ, "A. MUNICIPII" (102) + Municipiul București | `c3a2c21f` |
| TED notice search API v3, buyer-country ROU (172 buyer names: ambulance, airports, ports, Romsilva, GNM, ANANP, ARBDD, AVR, ANP, MApN, IJJ, IPJ, county councils) | The buyer's name as written on its EU notices, CUI, latest notice | `a7fe3da7-c3e4-4c98-a6d9-c33e136ba01b` (extract, pasted text at the API address) |

Register numbers: TED-based rows carry the CUI from their own notices in the notes. The official list pages give no CUI.

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `ro-national.json` | 3 | `1e285ee6-4b7a-4172-a1ec-fac8ef85ad2a` | Autoritatea Vamală Română, Ministerul Apărării Naționale, Administrația Națională a Penitenciarelor |
| `ro-regional.json` | 41 | `06aa3e97-372e-4da0-8c3a-b187e2621a68` | 41 județe ("Județul X", the legal person whose Consiliul Județean buys) |
| `ro-police.json` | 41 | `b635a0ee-51b9-4b87-9840-a2dac73cb1d6` | 41 Inspectoratul de Poliție Județean (parent IGPR; București = DGPMB, existing) |
| `ro-fire.json` | 41 | `a2f6aabd-7d01-453d-aa0f-8b25abb42760` | 40 county ISU (București-Ilfov existed) + Unitatea Specială de Intervenție în Situații de Urgență (parent IGSU) |
| `ro-gendarmerie.json` | 43 | `dbffd56d-19f8-466c-9fb2-e0de77413441` | DGJMB, Brigada Specială de Intervenție, 41 Inspectoratul de Jandarmi Județean (parent IGJR) |
| `ro-border.json` | 6 | `b9f8408d-3684-4888-a55d-8723f50cfe43` | ITPF Iași, Sighetu Marmației, Oradea, Timișoara, Giurgiu; Garda de Coastă (parent IGPF) |
| `ro-ems.json` | 40 | `c69bb3b1-6ce2-48e8-97cc-5e20cdefa1de` | 39 serviciile județene de ambulanță + SABIF (București-Ilfov) |
| `ro-prisons.json` | 34 | `379c3dbd-49a0-4639-82c3-9136330fa303` | 34 penitenciare (parent ANP) |
| `ro-ports-airports.json` | 20 | `ccaa9cb4-2964-43a3-8542-6f8314488e74` | CN APM Constanța, CN APDM (Galați), CN APDF Giurgiu, AFDJ Galați; CNAB + 15 regional airports |
| `ro-environment.json` | 4 | `a40a290c-4d85-473b-914d-e541cf285c1b` | Romsilva, Garda Națională de Mediu, ANANP, ARBDD |
| `ro-municipalities.json` | 101 | `149bf8eb-51a1-4736-bd17-ccf9a358bf61` | Municipiul București + the 102 county municipii minus Cluj-Napoca and Suceava (existing) |
| **Total** | **374** | | |

RO now has 386 accounts, 174 with a parent.

### Cuts and choices
- **Municipalities: the 103 municipii** (map §B: "local police of the 103 municipalities" are accounts; the municipiu is the buyer). 216 orașe and 2,862 comune left out. Bucharest's 6 sectors and the local police institutions not split out.
- **Gendarmerie county inspectorates:** the organisation page proves one IJJ per county (sediul in the county seat); the 41 counties come from the Legea 2/1968 annex. 21 of 41 also appear on TED under their own name (said in each row). Names written in the standard form "Inspectoratul de Jandarmi Județean X"; TED adds honorifics or unit numbers for some (e.g. "„Mircea cel Bătrân” Dâmbovița", "Cluj - UM 0701").
- **Prisons:** the 34 penitenciare are separate buyers with their own CUI on TED, so they are accounts under ANP. Prison hospitals, juvenile and detention centres, ULACPP (the central buyer) and the school left out.
- **Native names:** official list pages keep their words; capitals fixed (police "ALBA" → "Alba", ISU honorifics "UNIREA" → "Unirea"), county names written with comma-below diacritics. TED-based names (ambulance, airports, ports, environment, AVR, ANP) are TED's words with capitalisation and Romanian diacritics restored; each row's notes give TED's exact form.
- **Region:** the county (`Județul X`) from the seat address on the official list (police, ISU), from the Legea 2/1968 annex (județe, municipii), or the county the IJJ serves. Blank for TED-only rows.
- **Not included:** `scripts/seed/universe/eu/ro-not-included.json` (14 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (all distinct bodies): 40 ISU ~ IGSU or ISU București-Ilfov 0.50–0.63; 3 IPJ ~ IGPR 0.40–0.42; 41 IJJ ~ IGJR 0.40–0.47 or each other 0.62; DGJMB ~ DGPMB 0.418; 5 ITPF ~ IGPF 0.42–0.54; 99 municipii ~ Municipiul Suceava 0.40–0.56; Municipiul București ~ DGPMB 0.442; Mureș County ~ Maramureș County 0.667; 7 penitentiaries ~ each other 0.64–0.75; AFDJ ~ APDF 0.609; Craiova ~ Sibiu airport 0.611; ambulance services ~ each other.
- **Left for the owner:** nothing.

## Parent fixes
- None needed: all parents linked at import (IPJ → IGPR, ISU and USISU → IGSU, IJJ/DGJMB/BSIJ → IGJR, ITPF and Garda de Coastă → IGPF, penitenciare → ANP).

## Gaps (to do)
- Serviciul de Ambulanță Județean Harghita: no TED notice, ms.ro not readable.
- 40 Salvamont public services: no list with legal names; most are county-council departments.
- Local police institutions of the municipii (several tender on TED in their own name: DGPLC București, DGPL Sector 3 and 6, Pitești, Galați).
- Romsilva national park administrations with their own CUI (Piatra Craiului, Cheile Bicazului-Hășmaș).
