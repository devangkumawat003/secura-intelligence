# Croatia (HR): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 319 accounts imported (every batch row decided), all parents linked at import, worklist written (320 ids: 319 new + JVP Grada Zagreba, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 8 HR accounts from `hr-leads.json`: MUP, Ravnateljstvo policije, Ravnateljstvo civilne zaštite, HVZ, JVP Grada Zagreba, HGSS, DVD Trnje, JVP Grada Osijeka.

## Sources (feed `hr-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Registar proračunskih i izvanproračunskih korisnika (Ministarstvo financija), open data on data.gov.hr: Tablica 1 (state budget users) and Tablica 2 (JLP(R)S budget users), both modified 27 Jul 2026 | Extract of 296 rows used: 20 županije, 128 gradovi, 74 vatrogasne postrojbe, 21 zavodi za hitnu medicinu, 10 state lučke uprave, 8 national parks + 11 nature parks, 21 prisons, MORH, Carinska uprava, HZHM. Each with RKP, OIB, matični broj, seat address | `9ed09eb1-528b-4f08-a55b-238ce82fee1c` (extract, pasted text at the dataset address) |
| Ravnateljstvo policije "Policijske uprave" (Phase 0) | The 20 policijske uprave by county | `16e55840` |
| TED notice search API v3, buyer-country HRV (62 buyer names) | Airports, Hrvatske šume, PU names as "MUP RH Policijska uprava …", prisons, port authorities | `129c5e4b-5549-4837-8b16-15c5b4f9182c` (extract, pasted text at the API address) |

Register numbers: every register row has its RKP, OIB and matični broj in the notes. Airports and Hrvatske šume: OIB from their own TED notices. The 20 PU have no OIB of their own (they buy under the MUP's 36162371878).

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `hr-regional.json` | 20 | `27075850-3fa9-4e77-a10e-c7f7ed202be2` | 20 županije |
| `hr-municipalities.json` | 128 | `9c87cbfa-7398-4515-9e31-f6e328753d55` | 127 gradovi + Grad Zagreb (town with county status, one account) |
| `hr-national.json` | 3 | `b819c89d-a200-458d-871f-1f00886179b9` | Ministarstvo obrane, Carinska uprava, Hrvatski zavod za hitnu medicinu |
| `hr-police.json` | 20 | `f4866e9d-1645-4969-8766-7486f545b750` | 20 policijske uprave (parent Ravnateljstvo policije) |
| `hr-fire.json` | 72 | `8121f046-4ae7-4f2b-961f-10bd2416f6ca` | 74 public fire brigades in the register minus JVP Zagreb and JVP Osijek (existing); 40 "… Grada X" linked to their town |
| `hr-ems.json` | 21 | `bb864bb6-d18e-4ca6-8f27-28755e032502` | 20 county zavodi za hitnu medicinu (parent: the county) + Nastavni zavod Grada Zagreba (parent Grad Zagreb) |
| `hr-ports-airports.json` | 15 | `9e9bc5a5-c575-43b0-96ab-12b43231e7bf` | 10 state lučke uprave; Zračna luka Split, Dubrovnik, Zadar, Pula, Osijek |
| `hr-prisons.json` | 20 | `b5e6ec11-18c7-4b5c-9b14-4b9f5b62854f` | 14 zatvori + 6 kaznionice (each its own budget user) |
| `hr-environment.json` | 20 | `9c11e524-e283-4f7a-8581-8697bfaba687` | 8 national parks, 11 nature parks, Hrvatske šume d.o.o. |
| **Total** | **319** | | |

HR now has 327 accounts, 83 with a parent.

### Cuts and choices
- **Municipalities: the 128 gradovi** (incl. Grad Zagreb). 428 općine left out (they rarely run their own JVP; 5 brigades founded by općine are in as fire accounts).
- **Fire: every public fire brigade in the register (74)**, which matches the "75 javnih vatrogasnih postrojbi" count (page 8b1c6d2d). About 1,768 DVDs left out (volunteer associations, not budget users).
- **Police at the PU level**, the MUP buys centrally (map §C); police stations not split.
- **Native names:** the register writes most names in capitals. Capitalisation fixed by Croatian rules, words unchanged ("Javna vatrogasna postrojba Grada Samobora", "Splitsko-dalmatinska županija"); stray spaces in "Sisačko - Moslavačke" and "Ivanić- Grada" closed; quotes around park names dropped. "CARINSKA UPRAVA, SREDIŠNJI URED" imported as "Carinska uprava" (the central office is the body's register entry). PU names in the full form "Policijska uprava zagrebačka" as on TED.
- **Parents:** PU → Ravnateljstvo policije; EMS → the county in its name; JVP "… Grada X" → Grad X (a JVP is founded by its town, Zakon o vatrogastvu čl. 31., page 25093b2a). Other JVPs (no town in the name) have no parent.
- **Region:** blank everywhere. The register gives the seat town only, not the county.
- **Not included:** `scripts/seed/universe/eu/hr-not-included.json` (10 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (113 rows): 7 towns ~ each other (Vrbovsko ~ Vrbovec 0.65, Knin ~ Nin 0.667, Sinj ~ Senj 0.625 and others); fire brigades ~ JVP Osijek / Zagreb on "Public Fire Brigade" (highest Zagorje ~ Zagreb 0.719); PU ~ their county or Customs Administration; EMS institutes ~ their county; port authorities, airports, prisons and parks ~ each other.
- **Left for the owner:** nothing.

## Parent fixes
- None needed: all parents linked at import.

## Gaps (to do)
- Airports not on TED under their names: Međunarodna zračna luka Zagreb, Rijeka, Brač, Mali Lošinj.
- Vojna policija and Obalna straža: units of MORH, no register entry.
- County port authorities (about 25 on TED) and county nature bodies.
- 428 općine, if the owner wants them.
