# Spain (ES): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 599 accounts imported (all batch rows decided), 9 parents set on existing accounts, worklist written (602 ids: 599 new + the 3 already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 16 ES accounts from `scripts/seed/universe/eu/es-leads.json` (imported 7 Nov 2026).
- `worklist.*` already listed 3 of them (SGPCE, Cabildo de Gran Canaria, Ayuntamiento de Madrid). They are kept in the new worklist.

## Sources (feed `es-full-uni`, "Research ES · Spain full account list …", tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| DIR3 `Listado Unidades AGE.xlsx` (administracionelectronica.gob.es) | State units: ministries, agencies, Autoridades Portuarias, Aena, SASEMAR | `b3ac42fa-ecb3-4428-9484-c18195221050` |
| DIR3 `Listado Unidades CCAA.xlsx` | Units of the 17 communities, Ceuta and Melilla | `46ccb734-0511-43db-8b98-bfe11ed057c5` |
| DIR3 `Listado Unidades EELL.xlsx` | Local entities: ayuntamientos, diputaciones, cabildos/consells, consorcios | `56bf8198-c470-4199-9e7b-514f5cb08fbb` |
| INE Cifras oficiales del padrón, table 29005 (API `servicios.ine.es/wstempus/js/ES/DATOS_TABLA/29005?nult=1&tip=AM`) | Population 1 Jan 2025, used only for the 20,000 cut | API JSON (14 MB) not saved; the table's selector page `ae67bba6` holds names and codes only |
| BOE articles from the Phase 0 map | Exact names: SES `82785c5f`, DG Protección Civil `b2f521a5`, UME `1be35cf5`, SASEMAR `59c4fa84`, SVA `5a1bb4ec`, Policía Canaria `7f510e6c` | already saved |

Every row's notes give the DIR3 code, the register name, the DIR3 superior and principal unit, and the NIF where DIR3 has one. Region comes from the DIR3 province code (local entities) or the DIR3 community tree (regional units); state bodies and Autoridades Portuarias have no region. No websites were set (DIR3 has only contact emails).

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `es-national.json` | 11 | `60186733-1f0c-499e-b574-fa40a86137c8` | Ministerio del Interior, Secretaría de Estado de Seguridad, DG Protección Civil y Emergencias, SG Instituciones Penitenciarias, Ministerio de Defensa, UME, SASEMAR, Servicio de Vigilancia Aduanera, Puertos del Estado, Aena, OA Parques Nacionales |
| `es-regional.json` | 70 | `edcacd68-253c-449a-bea9-400e643e3e3f` | 17 communities + Ceuta + Melilla (DIR3 level 1), 41 diputaciones (38 provinciales + 3 forales), 10 cabildos/consells insulares (Gran Canaria already existed) |
| `es-police.json` | 1 | `532fdfbd-4fe8-4c75-aec8-aeffc40021e9` | Cuerpo General de la Policía Canaria |
| `es-fire.json` | 25 | `c04a3e10-3fae-413a-94b4-10b3616d61e8` | Bombers de la Generalitat (DG), Bomberos de Navarra, consorcios of Murcia and La Rioja, Bomberos Forales de Álava, 17 provincial/comarcal/insular consorcios or agencies (Almería ×2, Badajoz, Cádiz, Castellón, Ciudad Real, Córdoba, A Coruña, Granada, Huelva, Lugo, Málaga, Ourense, Pontevedra, Toledo, Valencia, Zamora), Lanzarote, Tenerife, Gran Canaria |
| `es-civil-protection.json` | 19 | `8bb3322e-2b82-45d7-8fe2-a0f7afaea923` | One regional emergency / civil-protection body per community (Navarra and Cataluña have two: Cataluña DG + 112 centre; Canarias DG + GSC) |
| `es-ems.json` | 8 | `14909097-01dd-4b7a-8e71-6f2e20d269ba` | 061 Aragón, 061 Illes Balears, Emergencias Sanitarias CyL, 061 CLM, SEM Cataluña, 061 Galicia, SUMMA 112, 061 Murcia |
| `es-prisons.json` | 1 | `a153b5fb-480f-461c-97dc-2c0138030508` | Generalitat's prison secretariat (state SGIP is in es-national) |
| `es-ports-airports.json` | 35 | `9f46491c-2012-4952-b4dd-f805848a256a` | 27 Autoridades Portuarias (Barcelona existed), 5 regional port bodies, 3 regional airport bodies |
| `es-environment.json` | 5 | `77b6578f-ada3-4b93-a065-011da7822e92` | Andalusia environment and water agency, Canary nature-protection agency, forest-fire DGs of CyL, Valencia, Extremadura |
| `es-municipalities.json` | 424 | `0ad5f30b-8633-4316-8d59-de24b7ef3071` | Every Ayuntamiento with ≥ 20,000 inhabitants (432) minus 6 existing and Ceuta/Melilla |
| **Total** | **599** | | |

### Cuts and choices
- **Municipalities: cut at 20,000 inhabitants** (LBRL art. 26.1.c: fire, civil protection and Policía Local compulsory above it; below it the Diputación/consorcio/community runs fire). 432 of 8,138 INE series; 7,706 under the line left out. Policía Local and municipal fire services are departments of the Ayuntamiento, so the City Council account is the buyer (DA 2ª LCSP).
- **Fire:** only bodies with their own DIR3 unit and legal entity (consorcios, agencies) or a named regional service. Diputación-internal fire services (Cáceres, Guadalajara, Cuenca, Huesca, León, Segovia, Teruel, Zaragoza, Alicante, Bizkaia) and the Mallorca/Menorca/Ibiza services are covered by the Diputación/Consell account.
- **Same-named DIR3 units:** for 19 regional units whose bare name is shared across communities (e.g. "Dirección General de Emergencias", "Departamento de Seguridad", the forest-fire DGs), the native name carries the owning government in brackets, e.g. "Departamento de Seguridad (Comunidad Autónoma de País Vasco)". Said in each row's notes.
- **Native names that differ from DIR3 text:** honorific "Excmo." dropped (La Palma); capitalisation fixed for Catalan names (DIR3 writes "D'Incendis I"); abbreviations expanded only where a BOE page gives the full name (SES, DG Protección Civil). DIR3 spelling slips kept as written ("Salvamiento", "Incencios", "Gestion"). Inverted municipality names kept as DIR3 writes them ("Ayuntamiento de Coruña, A"); the English name puts the article first.
- **Not included:** `scripts/seed/universe/eu/es-not-included.json` (23 entries, each with its reason).

## Look-alikes and exact matches
- No exact same-name match with an existing account came up.
- Every look-alike was decided **New** through the import screen action with a written reason. They were all distinct DIR3 units that shared words like "City Council", "Provincial Council", "Port Authority" or "Directorate-General":
  - national row 4: DG Protección Civil ~ SG Protección Civil, 0.657
  - CP rows 11, 14, 20: regional DGs ~ the state DG, 0.62–0.81
  - ports row 30: Ports de la Generalitat ~ Generalitat, 0.658
  - municipalities: 13 matched ≥ 0.6, e.g. Alcorcón ~ Alcoi 0.696, Las Rozas de Madrid ~ Madrid 0.613, Getxo ~ Getafe 0.682
  - every "review" row in each batch
- **Left for the owner:**
  - "Cabildo de Gran Canaria" (existing) is the DIR3 unit "Cabildo Insular de Gran Canaria". Not re-added. Alias or rename?
  - "Autoritat Portuària de Barcelona" (existing) = DIR3 "Autoridad Portuaria de Barcelona". Not re-added.
  - Existing Balearic and Valencian town accounts use the Catalan "Ajuntament de …". The DIR3 form is "Ayuntamiento de …".

## Parent fixes (set-parents.mts, as p3-test-approver)
| Account | Parent | Source |
| --- | --- | --- |
| Mossos d'Esquadra | Generalitat de Catalunya | DIR3 |
| Ertzaintza | Departamento de Seguridad (Comunidad Autónoma de País Vasco) | DIR3 |
| Policía Foral de Navarra | Comunidad Foral de Navarra | DIR3 |
| Cuerpo de Bomberos de la Comunidad de Madrid | Agencia de Seguridad y Emergencias Madrid 112 (ASEM) | DIR3 A13049454 |
| Cantabria Consejería de Presidencia… | Gobierno de Cantabria | DIR3 |
| Autoritat Portuària de Barcelona | Puertos del Estado | DIR3 |
| Secretaría General de Protección Civil y Emergencias | Ministerio del Interior | DIR3 |
| Policía Nacional | Secretaría de Estado de Seguridad | DIR3 |
| Guardia Civil | Secretaría de Estado de Seguridad | DIR3 |

ES now has 615 accounts, 106 with a parent. The Poniente Almeriense consorcio has no parent: DIR3 files it under the Ayuntamiento de Roquetas de Mar.

## Gaps (to do)
- **Fire consorcios not in DIR3, and own pages not reached** (Firecrawl answered 429): Alicante (Consorcio Provincial de Bomberos), Albacete (SEPEI), Fuerteventura, Sevilla, Jaén.
- **No dedicated EMS unit found in DIR3:** Andalucía (EPES 061), Asturias, Cantabria, País Vasco, Navarra, La Rioja, Valencia, Extremadura.
- **No prison unit found in DIR3:** País Vasco prison service.
- **Not reached in Phase 0:** Cruz Roja, volunteer civil-protection groups and mountain-rescue groups.
- **Not saved:** the INE population API JSON (14 MB).
