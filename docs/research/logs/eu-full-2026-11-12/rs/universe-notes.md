# Serbia (RS): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 238 accounts imported (every batch row decided), all parents linked at import, worklist written (241 ids: 238 new + PU za grad Beograd, Uprava carina and Grad Leskovac, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 5 RS accounts from `rs-leads.json`: MUP, Policijska uprava za grad Beograd, Sektor za vanredne situacije, Uprava carina, Grad Leskovac.

## Sources (feed `rs-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Uprava za trezor, "Списак корисника јавних средстава" (KJS), file of 31 Oct 2026 (10,390 rows) | Extract of 216 rows: the budgets of AP Vojvodina, 29 cities, 116 municipalities and 25 city municipalities (tip 0); 27 prisons; Uprava za izvršenje krivičnih sankcija, Ministarstvo odbrane, Belgrade's emergency secretariat, Agencija za upravljanje lukama, Aerodromi Srbije, Aerodrom Nikola Tesla, Srbijašume, Vojvodinašume, 2 nature institutes, 5 national parks. Each with JBKJS, matični broj, PIB | `661d44f8-b3d1-40b0-b01b-2aa7ff79b9cf` (extract, pasted text at the file address) |
| MUP list of police administrations with phone numbers (Phase 0, PDF) | 27 police administrations | `36c45b93` |

Register numbers: JBKJS, matični broj and PIB for every KJS row (in the notes).

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `rs-regional.json` | 1 | `b59b64dd-64f7-43e9-93a7-29e75d939784` | Autonomna Pokrajina Vojvodina |
| `rs-municipalities.json` | 144 | `4934c1c5-97cc-4925-bb53-0db9b811c975` | 28 cities (Leskovac existed) + 116 opštine |
| `rs-national.json` | 3 | `4689afbd-1d83-4b40-8c87-2cb099a2e3c1` | Ministarstvo odbrane, Uprava za izvršenje krivičnih sankcija, Belgrade Sekretarijat za poslove odbrane, vanrednih situacija i koordinaciju (parent Grad Beograd) |
| `rs-city-municipalities.json` | 25 | `4b53a7c2-b028-4d2e-a379-cbd56706f2f2` | 17 Belgrade, 5 Niš, Kostolac, Vranjska Banja, Sevojno gradske opštine (parent: the city) |
| `rs-police.json` | 26 | `d27033d2-cca0-4c55-bd3d-740abebf2c18` | 26 police administrations (Belgrade existed; parent MUP) |
| `rs-ports-airports.json` | 3 | `2730f6fc-d539-48f2-9d30-8833c6edd11b` | Agencija za upravljanje lukama, Aerodromi Srbije d.o.o. Niš, AD Aerodrom Nikola Tesla Beograd |
| `rs-prisons.json` | 27 | `6356b7e4-aa5e-4302-9d8d-48bdaa3ef8bc` | 13 kazneno-popravni zavodi + 14 okružni zatvori (parent Uprava za izvršenje krivičnih sankcija) |
| `rs-environment.json` | 9 | `25870bcd-c646-4e53-8a60-89a23c43d530` | Srbijašume, Vojvodinašume, Zavod za zaštitu prirode Srbije, Pokrajinski zavod za zaštitu prirode, NP Fruška gora, Đerdap, Tara, Kopaonik, Šar planina |
| **Total** | **238** | | |

RS now has 243 accounts, 81 with a parent.

### Cuts and choices
- **Municipalities: all 145 cities and municipalities in Serbia proper and Vojvodina** (map §A2: "174 jedinica lokalne samouprave" counts the units in Kosovo too) plus the 25 city municipalities, which have their own budgets (BIRN names Grocka and Lazarevac as drone buyers, page 72c1eba2).
- **Left out on purpose:** the 28 Serbian temporary bodies for municipalities in Kosovo and "Grad Priština sa privremenim sedištem u Gračanici" (Kosovo is its own country here, official Kosovo bodies only).
- **Native names in Serbian Latin script**, transliterated letter for letter from the KJS Cyrillic capitals, case fixed, "-БУЏЕТ" dropped; this matches the existing RS accounts (Grad Leskovac). Police administrations as the MUP writes them ("Policijska uprava u Boru").
- **Region:** blank (no regional register address used).
- **Not included:** `scripts/seed/universe/eu/rs-not-included.json` (7 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (107 rows): municipalities ~ each other (Bačka Topola ~ Topola 0.793, Doljevac ~ Boljevac 0.786, Žabalj ~ Žabari 0.769, Bačka Palanka ~ Bela Palanka 0.750); Novi Sad ~ Novi Pazar PU 0.750; prisons ~ each other up to 0.700; city municipalities ~ municipalities (Novi Beograd ~ Novi Bečej 0.639, Vranjska Banja ~ Vrnjačka Banja 0.625).
- **Left for the owner:** nothing.

## Parent fixes
- None needed: all parents linked at import.

## Gaps (to do)
- Zavodi za hitnu medicinsku pomoć (not in KJS), Gorska služba spasavanja Srbije, MUP emergency-situation regional units (inside MUP).
