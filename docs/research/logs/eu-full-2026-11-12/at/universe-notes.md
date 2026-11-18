# Austria (AT): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 65 accounts imported (every batch row decided), 3 parents set afterwards, worklist written (65 ids, all new; AT had no worklist before). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 10 AT accounts from `scripts/seed/universe/eu/at-leads.json` (7 Nov 2026): BMI, LPD Wien, ÖBFV, Berufsfeuerwehr Wien, OÖ Landes-Feuerwehrverband, Landesfeuerwehrverband Steiermark, FF Michelhausen, Bergrettungsdienst, Wiener Rotes Kreuz, Zollamt Österreich.

## Sources (feed `at-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Statistik Austria Gemeindeverzeichnis 2026 (`RegGemVz2026.ods`, sheet Gemeinden, Gebietsstand 1 Jan 2026) | Every Gemeinde: GKZ, name, status (SR / ST / M), Bezirk, Land, population 1 Jan 2026; Bundesländer list. Saved as the register's own columns (pasted text at the file address) | `f135c8bd-4bea-4cb3-84f0-1a7a77d1acf9` |
| Zivildienstserviceagentur contact list of the Landespolizeidirektionen | All 9 LPD names and addresses | `e69a8bb7` |
| ÖBFV "Über uns" | Member list: "Landesfeuerwehrverband <Land>" × 9 | `a52c97d4` |
| Imprints: bundesheer.at, justiz.gv.at, viennaairport.com, salzburg-airport.com, klagenfurt-airport.at, innsbruck-airport.com, bundesforste.at, umweltbundesamt.at | Legal names, Firmenbuch numbers where printed | `a8841a76`, `d5dac924`, `b7e6ac30`, `cab8fc0c`, `ec25cdab`, `b0a01e0d`, `c9e13d51`, `3e28aecd` |
| Phase 0 pages | Militärpolizei `7e3532c9`, Red Cross structure `30e69e6e`, ÖAMTC air rescue `7ed4a59c`, prisons `1df8a84c` | already saved |

Register numbers: Gemeindekennziffer for every Gemeinde; Firmenbuch number (FN) for Salzburg, Klagenfurt and Innsbruck airports, Bundesforste and Umweltbundesamt. No register number found for the Vienna airport, LPDs, Land fire associations or the Red Cross (ZVR lookups not done).

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `at-national.json` | 3 | `a8a8c30a-ff66-4f86-bda7-665084627244` | Bundesministerium für Landesverteidigung, Militärpolizei (parent BMLV), Bundesministerium für Justiz (prisons) |
| `at-regional.json` | 8 | `fea2cec8-e34e-40ca-915e-52d71b625353` | Land Burgenland … Land Vorarlberg (Wien is in municipalities) |
| `at-police.json` | 8 | `368c97bf-72eb-479d-b19a-107d9f367cc3` | The 8 Landespolizeidirektionen besides Wien (parent BMI) |
| `at-fire.json` | 7 | `ad21801a-ce08-450c-8c6e-131eb4559fd9` | Landesfeuerwehrverband Burgenland, Kärnten, Niederösterreich, Salzburg, Tirol, Vorarlberg, Wien |
| `at-ems.json` | 2 | `e7d2ecc9-4f41-445e-bf86-ed643e824bca` | Österreichisches Rotes Kreuz, Christophorus Flugrettungsverein |
| `at-ports-airports.json` | 4 | `736eec06-bef4-4097-9876-b5eb1ef7c69d` | Flughafen Wien AG, Salzburger Flughafen GmbH, Kärntner Flughafen Betriebs GesmbH, Tiroler Flughafenbetriebsgesellschaft m.b.H. |
| `at-environment.json` | 2 | `d8da487d-8056-4768-8ed2-8b44a7746cb0` | Österreichische Bundesforste AG, Umweltbundesamt GmbH |
| `at-municipalities.json` | 31 | `bd1dfc63-82f4-4780-8261-5cf2a2f819b1` | 15 Statutarstädte (incl. Stadt Wien) + 16 Gemeinden of 20,000 or more |
| **Total** | **65** | | |

AT now has 75 accounts, 12 with a parent.

### Cuts and choices
- **Municipalities: Statutarstädte + Gemeinden ≥ 20,000 inhabitants** (population 1 Jan 2026 from the register). The line is B-VG Art. 116 (3): a Gemeinde of at least 20,000 may become a Statutarstadt with its own district administration. All 15 Statutarstädte are kept whatever their size (Rust 1,918; Waidhofen an der Ybbs 11,053; Eisenstadt 16,396). 2,061 of 2,092 Gemeinden left out; below the line the Land fire association and the FF are the drone buyers (map §B–C).
- **Native names of Gemeinden:** the register status word + the register name: SR → "Stadt …", ST → "Stadtgemeinde …", M → "Marktgemeinde …" (said in each row). Official styles such as "Landeshauptstadt" are not used.
- **Länder:** "Land <Bundesland>" from the register's Bundesland list. Wien is one account, "Stadt Wien" (Land and Gemeinde).
- **Land fire associations:** names as the ÖBFV member list writes them. The associations' own styles differ (e.g. "NÖ Landesfeuerwehrverband", "Landes-Feuerwehrverband Tirol"); said in the notes.
- **Prisons:** the Bundesministerium für Justiz is the account (the prison directorate inside it is not on a saved page).
- **Region:** the Land from the register (Gemeinden, Länder) or from the body's name and address (LPDs, Land fire associations). Blank for national bodies.
- **Not included:** `scripts/seed/universe/eu/at-not-included.json` (12 entries).

## Look-alikes and exact matches
- No exact same-name match with an existing account. LPD Wien, LFV OÖ, LFV Steiermark were not re-added.
- Decided **New** with a written reason (all distinct bodies that share generic words):
  - BMLV ~ BMI 0.488
  - Land Oberösterreich ~ Land Niederösterreich 0.643
  - 8 LPDs ~ LPD Wien 0.571–0.683
  - 7 Land fire associations ~ Styria association or ÖBFV 0.591–0.78
- **Left for the owner:** "Oberösterreichischer Landes-Feuerwehrverband" (existing) is "Landesfeuerwehrverband Oberösterreich" on the ÖBFV list: alias?

## Parent fixes (set-parents.mts, as p3-test-approver)
| Account | Parent | Source |
| --- | --- | --- |
| Berufsfeuerwehr Wien | Stadt Wien | department of the Magistrat (MA 68); ÖBFV member list `a52c97d4` |
| Wiener Rotes Kreuz | Österreichisches Rotes Kreuz | Red Cross structure page `30e69e6e` |
| Militärpolizei | Bundesministerium für Landesverteidigung | bundesheer.at `7e3532c9` (parent row was approved after the upload, so it was set afterwards) |

The 8 new LPDs got parent BMI at import.

## Gaps (to do)
- Red Cross Landesverbände (8 besides Wien): the national page links to them by Land only; take each legal name and ZVR from its own imprint.
- Arbeiter-Samariter-Bund (site answers 403), Österreichische Wasserrettung (the imprint saved names only its Innsbruck branch), Bergrettung Land organisations.
- Flughafen Graz (certificate error) and Flughafen Linz (404) imprints; Danube ports.
- Freiwillige Feuerwehren (4,438) and Gemeinden under 20,000: left out by the cut; the Steiermark FFs are legal persons and could be added Land by Land if the owner wants.
