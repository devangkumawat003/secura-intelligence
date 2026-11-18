# Italy (IT): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 573 accounts imported in 13 batches, all parents linked (IT now 587 accounts, 385 with a parent), worklist written (579 rows: the 573 new accounts plus the 6 rows of the earlier worklist). Nothing left to resume.

## Existing accounts (before this run)
14 accounts from the leads-first pass (batch `2800ed16`): Ministero dell'Interno, Polizia di Stato, Corpo nazionale dei vigili del fuoco, Comando provinciale dei vigili del fuoco di Roma, Ministero della Difesa, Arma dei Carabinieri, Guardia di Finanza, Dipartimento della Protezione Civile, Regione Calabria, Comune di Monfalcone, Comune della Spezia, Polizia Locale della Spezia, SMA Campania S.p.A., ARPAE Emilia-Romagna. None of them was re-imported.

## Register and proof pages
Register: **IndicePA** (AgID) open data, indicepa.gov.it/ipa-dati, downloaded 12 Nov 2026.
- `Enti` (23,772 bodies) gives the codice IPA, the codice fiscale and the ISTAT comune of the seat.
- `Aree organizzative omogenee` (39,440 rows) gives the AOO code, the codice univoco AOO and the office address.

Prefetture, questure, VVF comandi and directorates, the DAP offices and the Coast Guard HQ have no codice fiscale of their own. They are AOOs of their ministry or corps, so their register number is the AOO code under the parent's codice IPA.

**Region** is the ISTAT region of the register address (the comune ISTAT code), and nothing else. Rows with no register address have a blank region. Sardinia's new province codes (111–119) are not in the ISTAT file of 21 Feb 2026, so they are mapped to Sardegna by province code.

Every register lookup was saved as a page: a `datastore_search` query on the IndicePA CKAN API, filtered to exactly the codes imported. Feed `it-full-uni`, tier primary.

| Page | What it proves |
| --- | --- |
| `6a3a465e` | Enti: 21 regions/autonomous provinces + 15 città metropolitane |
| `f2d3c3f3` | Enti: 48 agencies (ARPA, ISPRA, forestry, civil protection, EMS, CNSAS, ADM, airport operators, ADR) |
| `8c1b959c` | Enti: the 109 comuni capoluogo |
| `c884649b` | Enti: category L11, port authorities (17) |
| `4ada4f72` | AOO: 103 prefetture + 2 Commissariati del Governo + Aosta |
| `e642b692` | AOO: 106 questure |
| `08fb926f` | AOO: 102 VVF comandi (COM-xx) + 18 directorates (DIR-xxx) |
| `e63b11dd` | AOO: DAP + 12 provveditorati + Coast Guard HQ |

List pages saved in this run:
- `ff389d5e` prefettura.it: 103 "Prefettura - Ufficio Territoriale del Governo di …" and 2 "Commissariato del Governo per la Provincia di …". The exact native names come from here.
- vigilfuoco.it 'Comandi provinciali', 103 entries over 11 pages: `bf356038` (Phase 0), `62db6b4d`, `6806ade6`, `692279a0`, `1fe80860`, `f04b0b7c`, `e18c986e`, `77a2bdb5`, `ccba7e01`, `5db4709f`, `28c8cc4d`.
- vigilfuoco.it 'Direzioni regionali', 19 entries: `d21ee2fa`, `7f3ab2bc`.
- `5738cdfd` carabinieri.it (CUFA).
- Regional forestry corps:
  - `7d082ad0` Sicilia
  - `db68913d` FVG
  - `9f8e8ab7` Sardegna
  - `cf27a1fd` Valle d'Aosta
- `299d28c7` cri.it 'Chi siamo'.
- `e16b02b0` Assaeroporti 'Società associate'.
- `ec79b2ef` ENAC 'Aeroporti in Italia' (38 airports of national interest).
- `b66d073b` guardiacostiera.gov.it 'Organizzazione'.

Phase 0 pages reused:
- `32273762` 'Le Questure sul web' (106 names);
- `cbec51b2` ISTAT list of comuni;
- law pages cited in the notes (`40762b3e`, `006755e3`, `fdf3859a`, `f6db137f`, `3e3835b8`, `12c7dd45`, `4bca0a10`).

### Name choices
- **Native names are copied from the list page or the register.** Three exceptions:
  - IndicePA writes accents as apostrophes ("Citta'", "Autorita'", "Forli'"), uses "Suedtirol", and title-cases small words ("per La"). These were turned back into "Città", "Autorità", "Forlì", "Südtirol" and "per la".
  - VVF comandi: vigilfuoco.it prints "Comando VV.F. di X". The rows use "Comando provinciale dei vigili del fuoco di X", the form of the existing Rome row and of the register ("COMANDO PROVINCIALE X").
  - Generic register names were kept exactly and given a parent: "Agenzia per la protezione civile" (Bolzano), "Agenzia Regionale Emergenza Urgenza" (AREU Lombardia) and "Corpo forestale regionale" (FVG).
- **English names:** a short descriptive form, with exonyms only for Rome, Milan, Naples, Turin, Florence, Venice, Genoa, Padua, Mantua and Syracuse.

## Per segment

| Segment | File | Source list | Imported | Batch | Left out (and why) |
| --- | --- | --- | --- | --- | --- |
| Regions, autonomous provinces, città metropolitane | `it-regional` | IndicePA L4 + L45 | 36 (19 regions + Trentino-Alto Adige region + 2 autonomous provinces + 15 città metropolitane, incl. the new CM di Sassari) | `a6ea1842` | Regione Calabria (exists); 86 province (not the buying level); regional councils |
| Fire | `it-fire` | vigilfuoco.it + IndicePA AOO | 121 (18 VVF directorates; Aosta regional fire directorate; 102 comandi provinciali) | `c92afc57` | Rome comando (exists, parent moved to Lazio directorate); Trento and Bolzano provincial fire corps (no page reached); distaccamenti; central directorates |
| Police (State) | `it-police` | 'Le Questure sul web' + IndicePA AOO | 106 questure | `1292d98a` | commissariati; Carabinieri and GdF provincial commands (central buying); Polizia Locale rows (see owner decisions); border police directorate (no page) |
| Prefectures | `it-prefectures` | prefettura.it + IndicePA AOO | 105 (103 prefetture + Commissariati del Governo Trento, Bolzano) | `d8071242` | Aosta (the Region holds prefecture functions) |
| Civil protection | `it-civil-protection` | IndicePA | 3 (Emilia-Romagna agency, Abruzzo agency, Bolzano agency) | `6a98da02` | other regions: department of the Regione, no own register entry; volunteer groups |
| Search and rescue | `it-search-rescue` | IndicePA | 1 (CNSAS) | `debe6458` | 21 CNSAS regional services (no page with exact names); SAGF |
| EMS | `it-ems` | IndicePA + cri.it | 5 (AREU Lombardia, ARES 118 Lazio, AREUS Sardegna, SEUS 118 Sicilia, Associazione della Croce Rossa Italiana) | `9b3f899c` | ASL-run 118 centres (not read); Azienda Zero bodies (118 role not proven); Ente strumentale CRI |
| Coast guard | `it-coast-guard` | IndicePA AOO + guardiacostiera.gov.it | 1 (Comando Generale) | `c8146c7b` | 15 Direzioni marittime, 55 Capitanerie, 51 Uffici circondariali (central buying; the list page is JavaScript-only) |
| Customs | `it-customs` | IndicePA | 1 (Agenzia delle Dogane e dei Monopoli) | `e6e70e35` | 14 Direzioni territoriali (central buying) |
| Prisons | `it-prisons` | IndicePA AOO | 13 (DAP + 12 provveditorati regionali) | `9d8e19be` | about 190 prisons (do not buy); UEPE, juvenile justice |
| Environment and forestry | `it-environment` | IndicePA + carabinieri.it + regional pages | 29: 18 ARPA + ISPRA; 5 regional forestry agencies (ERSAF, AFOR Umbria, Forestas, ARIF Puglia, Calabria Verde); CUFA Carabinieri; forestry corps of Sicilia, FVG, Sardegna (CFVA), Valle d'Aosta | `6c475453` | ARPAE (exists); APPA Trento/Bolzano, Trento and Bolzano forestry (no register entry or page); parks and forestry consortia; A.FO.R. (in liquidation) |
| Ports and airports | `it-ports-airports` | IndicePA L11 + Assaeroporti + ENAC | 44: 16 Autorità di Sistema Portuale + Autorità Portuale Regionale (Toscana); 26 airport operators from Assaeroporti + Aeroporti di Roma | `790eb857` | SAVE, Aeroporti di Puglia, Catullo (not on Assaeroporti, sites answered 403), Pantelleria; subsidiaries; Frosinone (in liquidation) |
| Municipalities | `it-municipalities` | ISTAT flag capoluogo + IndicePA | 108 capoluoghi (109 minus La Spezia) | `d40078c8` | 7,785 other comuni and about 500 unioni (cut at capoluoghi) |

**Total imported: 573.** Each segment also has a `-not-included.json` file with every body left out and why.

By type:

| Type | Accounts |
| --- | --- |
| regional_government | 36 |
| fire | 121 |
| police_national | 106 |
| ministry_of_interior | 105 |
| emergency_management | 3 |
| search_and_rescue | 1 |
| ems | 5 |
| coast_guard | 1 |
| customs | 1 |
| corrections | 13 |
| environment_agency | 19 |
| forestry | 10 |
| port_authority | 17 |
| airport_operator | 27 |
| municipality | 108 |

## Look-alikes (all added as New, with a written reason)
No row was an exact same-name match to an existing account, so nothing is left for the owner on that count.

Every look-alike shared only generic words with its match:
- Rome Provincial Fire Command vs the 101 other comandi;
- "X Region" vs "Calabria Region";
- one questura or prefettura vs another;
- the ARPA agencies vs each other;
- AREU vs the Lombardy Region;
- the PRAP offices vs the fire directorates;
- a comune vs the questura or prefettura of its own city.

These rows were decided one by one through the screen's own action (`decideImportRowAction`), with the reason recorded:
- rows marked `matched` (score above 0.6, about 160) through `docs/research/logs/eu-full-2026-11-12/it/decide-rows.mts`, a small temporary helper like `import-universe.mts decide-review`;
- rows marked `review` through `decide-review` or the same helper.

## Parent fixes
- Every parent named in the files was linked by the import: 380 new child rows.
- Fire commands (comandi) hang under their regional or interregional directorate. Veneto and Trentino go under the interregional one.
- Monza has no IndicePA AOO and its directorate is not stated on a saved page, so its parent is the Corpo nazionale.
- `Comando provinciale dei vigili del fuoco di Roma` was moved from Corpo nazionale to `Direzione Regionale VV.F. Lazio`.
- Coast guard HQ → Ministero della Difesa (art. 132 d.lgs. 66/2010, page `006755e3`).
- CUFA → Arma dei Carabinieri.
- Regional agencies and corps → their Regione.
- The DAP has no parent: the Ministero della Giustizia was not imported because no agency type fits it.

## Owner decisions
1. **Polizia Locale.** The 108 capoluoghi are imported as Comuni (type municipality), the legal buyer under art. 1 L. 65/1986. La Spezia also has a separate "Polizia Locale della Spezia" child row. Should every capoluogo get a Polizia Locale child row (police_local)? Their exact names vary by city ("Polizia Locale", "Polizia Municipale", "Corpo di Polizia Locale di Roma Capitale").
2. **Prefetture typed `ministry_of_interior`.** They are territorial offices of the Interior. They could instead be typed `emergency_management`.
3. **Gaps to fill with a proof page:**
   - 21 CNSAS regional services;
   - Trento and Bolzano fire and forestry corps;
   - the SAVE, Aeroporti di Puglia and Catullo airport operators;
   - Guardia Costiera direzioni marittime;
   - the border police directorate;
   - 118 run by ASLs.
4. **Provinces (86)** were left out. Add them on request.

## Worklist
`worklist.txt` / `worklist.csv` hold 579 rows: the 573 new accounts plus the 6 rows already in the earlier worklist.

They are sorted in this order:
1. police (questure, prefetture, ministries)
2. fire
3. civil protection and SAR
4. coast guard and customs
5. ports and airports
6. EMS
7. prisons
8. environment and forestry
9. regional
10. municipalities
