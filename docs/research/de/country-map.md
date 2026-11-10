# Germany: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 5 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show DE <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page.

Land codes used in tables (ISO 3166-2:DE): BW Baden-Württemberg, BY Bayern, BE Berlin, BB Brandenburg, HB Bremen, HH Hamburg, HE Hessen, MV Mecklenburg-Vorpommern, NI Niedersachsen, NW Nordrhein-Westfalen, RP Rheinland-Pfalz, SL Saarland, SN Sachsen, ST Sachsen-Anhalt, SH Schleswig-Holstein, TH Thüringen. Amounts are EUR net (ohne Umsatzsteuer) unless a line says otherwise.

## Summary
- **DJI docks, two found.** Hamburg police are testing two DJI "Dock 3" units on a trailer, flown beyond sight, May 2026 (one press source, welt.de) `fed6f248`. Kiel's career fire service runs two "DJI Dock 2" set up by Droniq (Droniq's own blog; Euronews repeats it "nach eigenen Angaben"; Kiel's own words not seen ⚠) `37e4b323`, `0846f406`.
- **Docks with an unknown maker.** Skyflow runs automated fire drones from docks for Munich city (two "Dockingstationen" since 3 Dec 2025), Landkreis München, Wiesbaden and Essen. No saved page names the dock hardware ⚠. Bonn has a "Drohnenport" since 25 Feb 2026, maker also unnamed `f6f9eac4`, `1365616c`, `6df23d00`, `f1a480f8`, `1ea885ae`.
- **No ban on Chinese drones, federal or Land.** BMI (2022): "keine Bedenken gegenüber der Nutzung der Drohnen aus China" `5cdf22d4`. Hessen police bought DJI only (Nov 2025) `4eaf535c`; NRW police keep a DJI "Ein-Hersteller-Strategie" `03701553`. The BW interior minister said "Wir brauchen keine China-Kracher" (27 Feb 2026) `fdfd8d58`, yet BW police signed a DJI Matrice 4 TD framework on 9 Mar 2026 `fe0da522`. Niedersachsen: a CDU demand only `69d70347`.
- **BOS exemption, but not for contractors.** Police, fire, rescue, THW, customs and disaster-protection bodies on official duty need no EU operating permit (§ 21k LuftVO, LBA) `b2b82fbe`, `220f001c`. A company flying for them on its own is "nicht von der Genehmigungspflicht befreit" `220f001c`. So every drone-as-a-service dock (the Skyflow model) needs the operator's own permit.
- **Thresholds from 1 Jan 2026:** EU notice from 216,000 for Länder and municipalities, 140,000 for top federal bodies, 432,000 for utilities and defence `b23d3b19`.
- **Direct award (Direktauftrag) limits:** Bund 50,000 since 1 Jul 2026 `5cd89cec`; BY, BW, HE 100,000 `99a45b78`, `a3f86fb5`, `1d1522a8`; NI 20,000 `3c92f6c9`; NRW municipalities have no Land limit at all since 1 Jan 2026 `f72bfeea`. One dock set fits under a direct award in BY, BW and HE.
- **Who buys police drones:** each Land through a central office (LZPD NRW, PTLS Pol BW, HPT Hessen, Polizei Berlin); the Bundespolizei through the Beschaffungsamt des BMI `80549e06`. Every police drone notice on TED so far is for hand-flown drones. The closest thing to a DFR network tender is Munich's fire service (Jul 2025, no award found) `a2d7bd72`.
- **Switching windows:** the Skyflow and Bonn trials ran three to six months from Dec 2025 to Sep 2026; no renewal decision was found ⚠ `3b6bc349`, `1365616c`, `9380c569`, `f1a480f8`, `1ea885ae`.

## A. Country basics
- **Languages:** German for every federal and Land body ⚠ (no saved page states the rule). Four recognised minorities, "die dänische Minderheit, die Lausitzer Sorben, die friesische Volksgruppe und die deutschen Sinti und Roma", plus Low German (Niederdeutsch) `98ee9694`.
  - Sorbian may be used with Land bodies in the Sorbian settlement area (Sächsisches Sorbengesetz, "Sorbische Sprache vor Behörden und Gerichten") `e19506c3`.
  - Frisian: the bill lets authorities in Kreis Nordfriesland and "auf der Insel Helgoland" answer in Frisian `0544efbe` (⚠ the bill, not the law in force).
  - ⚠ Danish use by authorities and Brandenburg's Sorbian/Wendish law not checked.
  - For search: German only, in practice ⚠ (judgement).
- **Levels** (Destatis, 30 Sep 2026) `2670dc73`:

  | Level | German word | Count | Own budget and buyer? |
  | --- | --- | --- | --- |
  | Federal state | Bund | 1 | Yes |
  | States | Länder (3 city states: BE, HH, HB) | 16 | Yes: police, prisons, forestry |
  | Government regions | Regierungsbezirke | 19 | No: Land middle tier, supervision `14005d64` |
  | Districts | Kreise: 294 Landkreise + 107 kreisfreie Städte | 401 | Yes: rescue service carriers, disaster protection, NW police authority of the Landrat |
  | Municipal associations | Gemeindeverbände (Ämter, Verbandsgemeinden, Samtgemeinden, Verwaltungsgemeinschaften) | 1,202 | Partly; often run the fire service ⚠ per Land |
  | Municipalities | Gemeinden (incl. 2,060 Städte) | 10,749 | Yes: every Gemeinde must keep a fire service `14005d64`; counts `2670dc73` |

  - Per Land (Kreise / kreisfreie Städte / Gemeinden): SH 15/4/1,104; HH 1/1/1; NI 45/8/941; HB 2/2/2; NW 53/22/396; HE 27/6/421; RP 36/12/2,300; BW 44/9/1,101; BY 96/25/2,056; SL 6/0/52; BE 1/1/1; BB 18/4/413; MV 8/2/724; SN 13/3/418; ST 14/3/218; TH 22/5/601 `2670dc73`.
  - The register (GV-ISys) holds each unit's address and keys (AGS, ARS) and can be downloaded as xlsx and GV100AD files `8a32e0d7`.
  - Zweckverbände (special-purpose unions, such as Bayern's rescue unions) are not in GV-ISys ⚠; each Land keeps its own.
- **Reforms in the last 5 years:**
  - New Bundespolizeigesetz of 22 Oct 2026, "am 28.10.2026 in Kraft getreten", replacing the 1994 law. Its § 39 covers counter-drone ("Abwehr unbemannter Fahrzeugsysteme"), not DFR `9d42ea57`. Authorities now in § 92 `50dfb071`.
  - Hanau became a kreisfreie Stadt "mit Wirkung zum 1. Januar 2026" `8ccc8fa1`: 400 Kreise (2021) `bc2fef4c` to 401 `2670dc73`. ⚠ Which tasks moved from the Main-Kinzig-Kreis not checked.
  - Gemeinden fell from 10,789 (31 Dec 2021) `bc2fef4c` to 10,749, mostly in TH (631 to 601) `2670dc73`.
  - Bayern changed its control-centre and rescue laws (GVBl. 2024 S. 636) `ac19dd80` ⚠ effect not read.
  - BW raised its regional police headquarters from 12 to 13 `818e9851`, applying from 1 Jan 2020 `e14f2435`.
  - RP set up a Land office for fire and disaster protection (LfBK, Koblenz) on 1 Jan 2025 `1a379453`, `53f01aa1`.
  - The Vergabebeschleunigungsgesetz changed procurement on 1 Jul 2026 (block E) `5cd89cec`, `037ad81f`.
- **EU member.** The procurement directives are transposed in GWB Part 4 (§ 106 ties the thresholds to them) `465a79de`. EU drone rules (2019/947) apply, with the state-flight carve-out in block F `220f001c`.

## B. The accounts, per segment
### National bodies
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Federal police | Bundespolizeipräsidium (Potsdam), 11 Bundespolizeidirektionen, Bundespolizeiakademie; about 49,000 staff | Authorities under § 92 BPolG `50dfb071`; buying runs through the Beschaffungsamt des BMI `80549e06` | `66219643` |
| Federal police at sea | Bundespolizei See, Neustadt in Holstein, under the Direktion Bad Bramstedt | Unit | `a0dd9892` |
| Federal criminal police | BKA (§ 1 BKAG) | One authority ⚠ sites not saved | `789aaed9` |
| Customs | Generalzolldirektion (Bonn); 41 Hauptzollämter, 8 Zollfahndungsämter, 154 Binnenzollämter, 90 Grenzzollämter | GZD buys through its central purchasing office (block C) | `716b3c21`, `56e742ae`, `90bb1be4` |
| Civil protection | BBK, under the BMI; "18 Zivilschutzhubschrauber des Bundes" | Yes | `e6ef8158` |
| Civil protection | THW: 8 Landesverbände, 66 Regionalstellen, "668+1 Ortsverbände", about 98% volunteers | THW is "eine nicht rechtsfähige Bundesanstalt"; Ortsverbände are units | `d08fef9d`, `08f1660f` |
| Coast guard | Küstenwache des Bundes: a network of Bundespolizei See, Zoll, WSV and fisheries protection ⚠ partner page not readable; Havariekommando since 2003 | No | `078cad62` |
| Border guard | Bundespolizei ("§ 2 Grenzschutz") | See above | `9d42ea57` |
| Military police | Feldjäger: Kommando in Hannover, regiment staffs in Berlin, Hilden, München; 3,096 posts (2019) | Bundeswehr buys (BAAINBw) ⚠ | `b083ac46` |
| Gendarmerie | None in Germany ⚠ | | |
| Sea rescue | DGzRS: "1.000 Seenotretter. 53 Stationen" | Private association, buys for itself | `1791ee7d` |
| Water rescue | DLRG: "Landesverbände mit eigener Rechtsfähigkeit" | Landesverbände yes; local groups ⚠ | `c04ec182` |
| Mountain and water rescue (BY) | The Wasserwacht and mountain rescue are Gemeinschaften of the Bayerisches Rotes Kreuz; "12.000 Bergretterinnen und -retter" in German mountains | BRK ⚠ | `a225548b` |
| Airports | ADV: 68 members (31 Dec 2025); 21 international and 7 regional airports on its map; operator per airport, e.g. "Flughafen München GmbH" | Each operator company (utility buyer, block E) | `90fa4105`, `b4014c90`, `b20f6a3d` |
| Seaports | NI ports run by the "landeseigene Niedersachsen Ports GmbH & Co. KG" ⚠ other port companies not saved; no national register found | Companies | `1d43ec97` |
| Parks | "alle 16 Nationalparke, alle 104 Naturparke", 18 biosphere reserves | Land bodies ⚠ | `7b62795d` |

### Fire and rescue
- Every Gemeinde must set up and keep a fire service under its Land fire law ("Feuerwehr einzurichten") `14005d64`. So the buyer is the Gemeinde, or a Gemeindeverband where the Land says so ⚠; a local fire unit is not a legal buyer ⚠ (our reading).
- Counts at 31 Dec 2022: 23,297 Freiwillige Feuerwehren, 116 Berufsfeuerwehren, 761 Werkfeuerwehren (company brigades, bought by the company) `af444505`. Career services exist in "Städten mit mehr als 100.000" inhabitants, as a rule `14005d64`.
- District level: in BY the Kreisbrandrat advises and inspects the fire services and appoints Kreisbrandinspektoren and Kreisbrandmeister (BayFwG Art. 19) `9e08773d`. Honorary roles, not buyers.
- No national register of fire services; the DFV publishes counts only `af444505`.

### Police per Land
| Land | Police authorities and main units | Proof |
| --- | --- | --- |
| BW | IM-Landespolizeipräsidium, 13 regional Polizeipräsidien, Polizeipräsidium Einsatz, LKA; Präsidium Technik, Logistik, Service buys (block C) | `6c36d14f`, `818e9851` |
| BY | LKA, Polizeiverwaltungsamt, Präsidium der Bereitschaftspolizei, "die zehn Landespolizeipräsidien mit Inspektionen oder Stationen" | `ed29c1de`, `d7f57792` |
| BE | One authority, Polizei Berlin: five local Direktionen, Direktion Einsatz/Verkehr, LKA, "Direktion Zentraler Service (Dir ZS)" for "Technik und Logistik" | `711d2fc4` |
| BB | One authority: "Polizeibehörde ist das Polizeipräsidium" (§ 78 BbgPolG); Polizeidirektionen Nord, Ost, Süd, West | `51b6930b`, `b9dfbbde`, `d2d787ac` |
| HB | Polizei Bremen, three Direktionen. ⚠ Bremerhaven's own city police not saved | `d57a4d4d` |
| HH | One authority, Polizei Hamburg ⚠ internal units not saved | `6d4c7bb1` |
| HE | 7 Polizeipräsidien, LKA, Hessisches Polizeipräsidium Einsatz, Hessisches Polizeipräsidium für Technik | `7f4a17fa` |
| MV | Polizeipräsidien Rostock and Neubrandenburg, LKA, the Land office for police technology and fire and disaster protection (LPBK) | `277fb499` |
| NI | "sechs Polizeidirektionen, das Landeskriminalamt, die Polizeiakademie und die Zentrale Polizeidirektion Niedersachsen" | `0ef7696c` |
| NW | 47 Kreispolizeibehörden (18 Polizeipräsidien, 29 Landräte as police authority), plus LAFP, LKA, LZPD | `69ae4f8b` |
| RP | Five Polizeipräsidien plus "das Polizeipräsidium Einsatz, Logistik, Technik, das Landeskriminalamt sowie die Hochschule der Polizei" | `eb966e44` |
| SL | One authority, the Landespolizeidirektion: LPD 1, LPD 2 (LKA), LPD 3 (services, equipment), "Insgesamt zwölf Polizeiinspektionen" ⚠ page dated 2019 | `fe3e9e5c` |
| SN | Five Polizeidirektionen, LKA, "Polizeipräsidium für Service und IT", Präsidium der Bereitschaftspolizei | `91bf57c6` |
| ST | LKA; Polizeiinspektionen Dessau-Roßlau, Halle (Saale), Magdeburg, Stendal; "Polizeiinspektion Zentrale Dienste Sachsen-Anhalt" | `2ecd5098` |
| SH | Landespolizeiamt, LKA, "sieben Polizeidirektionen" plus a Fachdirektion in Eutin | `e621226c` |
| TH | Landespolizeidirektion, seven Landespolizeiinspektionen, LKA, Bereitschaftspolizei | `33871ad3` |

- No national register of police bodies; each Land's own page is the proof ⚠.
- Single police buyer per Land: BB, BE, HH, SL, HB (plus Bremerhaven ⚠).

### Prisons per Land
| Land | Prisons | Proof |
| --- | --- | --- |
| BW, HE, NI | ⚠ not reached | |
| BY | "34 Justizvollzugsanstalten (22 selbständige und 12 angegliederte Anstalten)"; only the 22 are separate offices | `245703eb` |
| BE | 6 JVA plus Jugendstrafanstalt Berlin and Jugendarrestanstalt Berlin-Brandenburg | `22533155` |
| BB | "4 Justizvollzugsanstalten an 6 Standorten" | `499a2708` |
| HB | One JVA Bremen, "eine Landesbehörde", two sites | `2ade3650` |
| HH | 6: Billwerder, Fuhlsbüttel, Glasmoor, Hahnöfersand, Sozialtherapeutische Anstalt, Untersuchungshaftanstalt | `005b4756` |
| MV | 4: Bützow, Neustrelitz, Stralsund, Waldeck | `3a708147` |
| NW | "35 Justizvollzugsanstalten, fünf Jugendarrestanstalten und ein Justizvollzugskrankenhaus" | `b5aa21c5` |
| RP | 8 JVA, "Jugendstrafanstalten Schifferstadt und Wittlich", "Jugendarrestanstalt Worms" | `db795e9f` |
| SL | JVA Saarbrücken, JVA Ottweiler, JAA Lebach; women held in Zweibrücken (RP) | `d6341b72` |
| SN | 9 JVA plus the "Jugendstrafvollzugsanstalt Regis-Breitingen" (Vollstreckungsplan of 7 Jan 2026) | `21cfec88` |
| ST | "drei Justizvollzugsanstalten (JVA) in Burg, Halle (Saale) und Volkstedt", a Jugendanstalt, a Jugendarrestanstalt ⚠ page from Oct 2022 | `3e3ecc06` |
| SH | "fünf Justizvollzugsanstalten, eine Jugendanstalt, eine Jugendarrestanstalt und eine Abschiebungshafteinrichtung" | `0f122307` |
| TH | "vier Justizvollzugsanstalten (JVA) und eine Jugendstrafanstalt (JSA)" ⚠ flyer undated | `fac24645` |

### Rescue service carriers and control centres per Land
| Land | Carrier (Träger) | Control centres (Leitstellen) | Proof |
| --- | --- | --- | --- |
| BW | ⚠ | Integrierte Leitstellen take 112 calls; structure under review ⚠ count | `310bcdbb` |
| BY | Landkreise and kreisfreie Gemeinden, joined in a ZRF (Zweckverband für Rettungsdienst und Feuerwehralarmierung) | 26 ZRF, each with one Integrierte Leitstelle; the Red Cross runs 8 | `d3d07564`, `5df341b4` |
| BE | Berliner Feuerwehr, others "ergänzend beliehen" ⚠ from a bill | 1, "Integrierte Leitstelle der Berliner Feuerwehr" | `e70b86ba` |
| BB | "die Landkreise und kreisfreien Städte" (§ 6 BbgRettG) | 5 Regionalleitstellen | `ad50b2e0`, `bff08793` |
| HB | The Land for air rescue; Bremen and Bremerhaven for ground rescue | 2, at the career fire services | `70ec6105` |
| HH | ⚠ carrier not saved; Feuerwehr Hamburg staffs rescue in disasters | ⚠ | `cd742b3f` |
| HE, NI, NW | ⚠ not reached | ⚠ | |
| MV | Landkreise and kreisfreie Städte; the Land for air rescue | "insgesamt sechs integrierte Rettungsleitstellen" ⚠ sickness-fund page, not official | `4ca0e8ee` |
| RP | A Kreisverwaltung per rescue area ⚠ § 3 RettDG not on an official page | 7 Leitstelle sites (Landesrettungsdienstplan, April 2025) | `ece701e4` |
| SL | ZRF Saar, a "Körperschaft des öffentlichen Rechts", for 5 Landkreise and the Regionalverband | 1, "Integrierte Leitstelle des Saarlandes (ILS)" | `15d2fb7c`, `fd05e2fd` |
| SN | "die Rettungszweckverbände" or Kreise outside them | 5 Integrierte Regionalleitstellen | `aee9185f`, `666190d6` |
| ST | ⚠ not found | ⚠ | |
| SH | "Die elf Landkreise und vier kreisfreien Städte" | "sechs Rettungsleitstellen" | `b42fd2a9` |
| TH | ⚠ law not on an official page | "Über 12 zentrale Leitstellen" (2023 data) ⚠ reform to 9 is news only | `5a83ad1c` |

- Volunteer and private operators (DRK, ASB, Johanniter, Malteser) run stations under contract ⚠; the only saved case is the Red Cross running 8 of BY's 26 control centres `5df341b4`.
- No national register of Leitstellen ⚠.

### Civil protection authorities per Land
Main source: Bundestag research service paper WD 3 - 3000 - 112/22 (15 Aug 2022) `3be3d691`; newer saved laws win where they exist.

| Land | Lower / upper / top authority | Proof |
| --- | --- | --- |
| BW | Landratsämter and city districts / Regierungspräsidien / Innenministerium | `3be3d691` |
| BY | Kreisverwaltungsbehörden / Regierungen / Staatsministerium des Innern | `3be3d691` |
| BE | Senate departments and Bezirksämter; Inneres raises the alarm | `3be3d691` |
| BB | Landkreise and kreisfreie Städte / none / ministry (BbgBKG) | `bbd83f16` |
| HB | "Der Katastrophenschutz ist Aufgabe des Landes"; the Senator for Inneres und Sport | `70ec6105` |
| HH | The city state; a central disaster staff of the interior authority, with the Bezirksämter | `cd742b3f` |
| HE | Landrat or Oberbürgermeister / Regierungspräsidium / ministry | `3be3d691` |
| MV | Landräte and Oberbürgermeister / LPBK / Ministerium für Inneres | `3be3d691`, `277fb499` |
| NI | Landkreise, kreisfreie Städte, Cuxhaven and Hildesheim / Niedersächsisches Landesamt für Brand- und Katastrophenschutz / ministry | `3be3d691` |
| NW | Kreise and kreisfreie Städte; the Land for central tasks (BHKG) | `3be3d691` |
| RP | Landkreise and kreisfreie Städte / LfBK since 1 Jan 2025 / ministry | `3be3d691`, `1a379453` |
| SL | Landkreise and Saarbrücken / none / Ministerium für Inneres und Sport | `3be3d691` |
| SN | Landkreise and Kreisfreie Städte / Landesdirektion Sachsen / Staatsministerium des Innern (SächsBRKG) | `aee9185f` |
| ST | Landkreise and kreisfreie Städte / "das Landesverwaltungsamt" / ministry | `3be3d691` |
| SH | "die Landräte sowie die Bürgermeister der kreisfreien Städte" / none / "das Innenministerium" | `3be3d691` |
| TH | Landkreise and kreisfreie Städte / "das Landesverwaltungsamt" / ministry | `3be3d691` |

### Forestry (Land forest enterprises)
| Enterprise | Legal form | Proof |
| --- | --- | --- |
| Bayerische Staatsforsten | "Anstalt des öffentlichen Rechts (Sitz in Regensburg)" | `5628d6b1` |
| Niedersächsische Landesforsten | "eine Anstalt des Öffentlichen Rechts" | `8234e541` |
| HessenForst | "Landesbetrieb nach § 26 der hessischen Landeshaushaltsordnung" | `d5b71d3e` |
| ThüringenForst | "Anstalt öffentlichen Rechts" | `43949be0` |
| Landesbetrieb Forst Brandenburg | Landesbetrieb (name only) | `a10ba6d0` |
| Wald und Holz NRW, ForstBW, SH Landesforsten, Landesforst MV, Landesforsten RP, Sachsenforst, ST, SaarForst | ⚠ not confirmed | |

### Municipalities
- 10,749 Gemeinden, 401 Kreise, 1,202 Gemeindeverbände, each its own buyer; Zweckverbände buy for their members `2670dc73`, `d3d07564`. The GV-ISys download is the account list `8a32e0d7`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
**Fire (Gemeinde) and county disaster protection (Kreis):**
1. **Duty:** the Gemeinde equips its fire service; the Landkreis buys the "überörtlich erforderlichen Fahrzeuge, Geräte und Einrichtungen" (BY grant rules) `7f96dc1d`.
2. **The need:** the fire chief or the drone unit (Berlin has "vier Drohneneinheiten") `d0a03c53`. Counties buy for their own disaster staff: Kreis Stormarn tendered a "Gerätewagen Drohne" for its incident command, award Feb 2026 `32205273`, `bd27ebaa`.
3. **The case paper:** the Beschlussvorlage (decision paper) or Berichtsvorlage (report paper), with its "Beratungsfolge" (committee order): Landkreis Peine `f085146b`, Stadt Beckum `ef923874`. ⚠ No drone Beschlussvorlage saved yet.
4. **The budget:** the council adopts the Haushaltssatzung and Haushaltsplan "in öffentlicher Sitzung" and sends it to the Rechtsaufsichtsbehörde (BY GO Art. 65) `6b1088bb`. A budget may cover two years, and it splits operating from investment (GO Art. 63) `c03dc621`.
5. **Who signs:** the mayor signs "laufenden Angelegenheiten" (routine business) alone (BY GO Art. 37) `8a1cbe78`. The limits sit in the Hauptsatzung (BW) `86b2500b`, the Zuständigkeitsordnung (NW) `ef923874` or the Kreistag's Geschäftsordnung (BY) `65eb86b7`.
6. **Supervision:** the Rechtsaufsichtsbehörde receives the budget `6b1088bb`. ⚠ Audit offices not saved.

**Signing limits (sample):**

| Body | Land | Mayor or Landrat alone | Committee | Source |
| --- | --- | --- | --- | --- |
| Gemeinde Hermaringen | BW | up to 12,000 per case | ⚠ | `86b2500b` |
| Große Kreisstadt Weingarten | BW | up to 100,000 | 100,000 to 500,000 | `140ae26f` |
| Stadt Neckarsulm | BW | up to 125,000 | 125,000 to 500,000 | `5d1a58bb` |
| Landkreis Ludwigsburg | BW | below 350,000 | above 350,000 | `b1e6908d` |
| Landkreis Würzburg | BY | up to 100,000 (proposed raise from 50,000; ⚠ adoption) | ⚠ | `65eb86b7` |
| Stadt Beckum | NW | ⚠ | council told of awards above 100,000 | `ef923874` |

- Range: about 12,000 (village) to 125,000 (mid-size town) for a mayor; 350,000 for a BW Landrat. ⚠ NW, NI and HE cities need more samples.

**Police (Land):** each Land buys through a central office. Seen on TED for drones:
- NW: LZPD NRW, Duisburg. Its police air wing holds the "Kompetenzzentrum Drohnen der Polizei NRW (KDPol)", the state-wide central office for unmanned flight `776d6d16`, `daea306e`.
- BW: Präsidium Technik, Logistik, Service der Polizei (PTLS Pol), Stuttgart `8598a8cf`, `fe0da522`, `2a1130a0`.
- HE: Hessisches Polizeipräsidium für Technik (HPT), Wiesbaden `10744958`, `4eaf535c`.
- BE: Polizei Berlin `1a74a8e1`.
- BY: buying is decentral, by each unit from a model list kept by the KS ULS `09b50aca`. NI and the rest: no police drone notice on TED since 2023 ⚠.
- ⚠ Land budget chapter and Landtag vote not saved for any Land.

**Federal:** the Bundespolizei buys through the Beschaffungsamt des BMI (Bonn) `80549e06`, `b72d72e0`; customs through the Generalzolldirektion's central purchasing office (Offenbach) `fc473971`.

**Rescue service:** paid by health insurers through fees or contracts; insurers may refuse investment costs caused by tasks beyond rescue (SGB V § 133) `d51d1b2c`. A drone used mainly for fire tasks is hard to load into rescue fees ⚠ (our reading).

**Volunteers:** the DRK has a national drone working group ("DRK-Bundesarbeitsgemeinschaft Drohne (BAG)"); the Bergwacht Bayern is moving a 40 kg cargo drone towards real use `50d0ef84`. ⚠ Funding and signing not saved.

**National bodies' own drone plans:**
- **Bundespolizei:** 2024 tender for two drone variants, estimate 1,989,113 `80549e06`; 23 "UAS Autel Evo Max 4T BPol" bought from DP-DYNAMIC for 197,050.11 (Sep 2026) `b72d72e0`; 2026 tenders for a maritime UAS `6962d87b` and a tethered drone `165c3eb6`. No dock words.
- **Polizei NRW:** 7 DJI Matrice 350RTK from Droniq (Dec 2024) `03701553`; 50 mid-size systems plus 50 optional from Dronivo (Jun 2026) `f8878685`; large systems, estimate 870,000, from KR-Copter (Oct 2026) `99d3ade3`, `b41183f9`.
- **Polizei BW:** "Rahmenvertrag Drohnen" for DJI Matrice 4 TD, 37 at once, up to 150, with a hand remote and "Transportkoffer", so hand-flown; Copter-Expert, 9 Mar 2026 `8598a8cf`, `fe0da522`. The minister wants a police drone "in Deutschland gebaut und entwickelt" `fdfd8d58`.
- **Polizei Hessen:** "Drohnen-Sets", DJI only, from Dronivo (Nov 2025) `4eaf535c`.
- **Polizei Berlin:** 25 drones plus 10 optional, for "Abwehr von Gefahren aus dem Luftraum" (counter-drone, not DFR) `1a74a8e1`.
- **Branddirektion München:** "Fernerkundungssystem mittels automatisiert gesteuerter Drohne": a pilot site, then roll-out to its sites, control desks in the ILS, SORA and an LBA operations manual (Jul 2025). No dock word in the notice ⚠ `a2d7bd72`.
- Counter-drone centres (BW "D-KAZ BW") are not DFR `fdfd8d58`.

**Champions and where they speak:**
- Police: the head of a central drone office such as KDPol `776d6d16`. ⚠ Names not saved.
- Fire: heads of drone units (Berlin) `d0a03c53`; Munich's head of incident IT and communications speaks for the dock pilot `f6f9eac4`.
- Events: "7. Fachtagung Drohnen im Bevölkerungsschutz 2026" at the Landesfeuerwehrverband Bayern `32e1d4b8`; the DRK drone conference, Ingolstadt, Apr 2026 `50d0ef84`; BW's "Innovationskonferenz Drohnen" `fdfd8d58`. ⚠ IdF NRW "Fachtagung Drohnen" (Oct 2026) seen only on social media.

## D. How the money flows
- **Municipalities:** taxes, Land block grants, fees, loans; the budget splits operating and investment `c03dc621`. ⚠ Per-Land fiscal equalisation and the asset threshold for an investment line not saved.
- **Fire protection tax (Feuerschutzsteuer):** 22% on fire insurance premiums `62915dba`. Bayern pays its fire grants from it `7f96dc1d`. ⚠ How other Länder pass it on.
- **Land fire grants:**
  - BY: FwZR, 1 Jan 2025 to 31 Dec 2027. Fixed amounts for vehicles and equipment "soweit in Anlage 2 aufgeführt"; applicants are Gemeinden, Landkreise and Zweckverbände. No drone word in the main text; Anlage 2 could not be read, so **drone eligibility is ⚠** `7f96dc1d`.
  - BW: a "Technische Beschreibung" under the fire grant rule ZFeuVwV sets "Mindestanforderungen an Drohnen für die Feuerwehr" (as of 16 Dec 2024), so drones very likely count for BW grants `3fb2526a`. ⚠ The grant amount and the line that funds them are not saved.
  - NW: only the expired 2002 rule was saved `3a761ce8`. NI, HE: ⚠ not found.
- **Federal top-up:** the Bund adds to disaster-protection equipment in fire, CBRN, medical and care tasks (ZSKG § 13) `8f271083`. ⚠ Whether drones are included.
- **Rescue service:** health insurers (SGB V § 133) `d51d1b2c`.
- **Police:** Land budgets ⚠ (chapter and line not saved).
- **EU money:**
  - ISF, run in Germany by the BKA; authorities and organisations may apply `0415eeab`; programme approved "am 27.09.22" `421fe67a`. ⚠ Drone content not read.
  - Interreg "Emergency Drone" (DE-NL): 5,209,498.48, 1 Oct 2023 to 30 Sep 2027, with the Bocholt fire academy and DLRG `850c26ce`. "TriFire" (Upper Rhine wildfire, 3 million), no drone word `bbdde8b7`.
  - BMVI, UCPM, Horizon ⚠ not reached.
- **Grant recipients buy under stricter rules:** the 15,000 direct-award limit stays for them until 31 Dec 2027 at the latest `4816c955`. NW grant terms that point "dynamisch" to current rules let municipalities use the 2026 freedom `f72bfeea`.
- **Budget calendar:** the municipal budget goes to the supervisor at least one month before the year starts (BY) `6b1088bb`; two-year budgets are allowed `c03dc621`. ⚠ Land and federal calendars.
- **Vendor-funded models:** none found ⚠. Munich pays Skyflow from "städtischen Haushaltsmitteln", later possibly from Bavarian grants `337e11b5`. Donations through support clubs and savings banks appear in news only ⚠.

## E. Buying routes and money bands
- **The law:** GWB Part 4, VgV, SektVO (utilities), VSVgV (defence and security), UVgO (supplies below thresholds), VOB/A (works), on gesetze-im-internet.de.
- **Vergabebeschleunigungsgesetz** (BGBl. 2026 I Nr. 137), in force 1 Jul 2026 `5cd89cec`, `037ad81f`. It set the federal Direktauftrag at 50,000 (§ 55 BHO), raised the competition-register check to 50,000, and added a lots rule with new exceptions (§ 97a GWB) `5cd89cec`, `3918c657`.

**EU thresholds from 1 Jan 2026** `b23d3b19`:

| Buyer | Supplies and services | Works |
| --- | --- | --- |
| Top and upper federal authorities | 140,000 | 5,404,000 |
| All other buyers (Länder, municipalities, Land police) | 216,000 | 5,404,000 |
| Utilities (SektVO) and defence (VSVgV) | 432,000 | 5,404,000 |

**Below the EU threshold, supplies and services:**

| Buyer | Direktauftrag (no procedure) | Negotiated or restricted without call | In force | Source |
| --- | --- | --- | --- | --- |
| Bund | 50,000 | ⚠ | since 1 Jul 2026 | `5cd89cec`, `037ad81f` |
| Bund, grant recipients | 15,000 | ⚠ | to 31 Dec 2027 at latest | `4816c955` |
| NW municipalities | no Land limit (§ 75a GO NRW); only a council bylaw can restrict | same | since 1 Jan 2026 | `f72bfeea` |
| NW Land bodies (e.g. LZPD) | 50,000 | 100,000 | from 1 Feb 2026 | `fdf836ed`, `8929448f` |
| BY (state and municipal) | up to 100,000 | below 216,000 | 1 Jan 2025 to 31 Dec 2029 | `99a45b78` |
| BW | up to 100,000 | up to 216,000 | to 1 Oct 2027 | `a3f86fb5` ⚠ KOINNO sheet, not the Land's text |
| NI | 20,000 | up to 100,000 | as amended 27 May 2025 | `3c92f6c9` |
| HE | up to 100,000 | below the EU threshold, "mindestens drei Unternehmen" | 17 Jun 2026 | `1d1522a8`, `e6fb6345` |
| Other 11 Länder | ⚠ | ⚠ | | |

- Below the limit, economy, price comparison and rotating suppliers still apply ("Der Auftraggeber soll zwischen den beauftragten Unternehmen wechseln") `5cd89cec`.
- **Utilities:** airports and ports are sector activities (GWB § 102) `385d95b3`, threshold 432,000 `b23d3b19`.
- **Defence and security:** GWB § 104 covers classified non-military security contracts `40e59373`. Hessen police used VSVgV § 15 to name DJI `10744958`. This route allows naming a brand and publishes less.
- **Frameworks:** "höchstens vier Jahre"; call-offs only by the buyers named in the notice (VgV § 21) `da1a87dc`; value counts all planned call-offs (VgV § 3) `b0cc7980`. Central purchasing bodies are allowed (GWB § 120) `33c42874`.
  - Kaufhaus des Bundes: BeschA drone framework "0405/22/VV", up to 67 systems, extended in 2024 `0b9a399c`. ⚠ Whether Länder or municipalities may call off.
  - PTLS Pol BW framework: DJI Matrice 4 TD, up to 150, with lights and speakers; no dock or dock service; ⚠ end date and ceiling `8598a8cf`, `fe0da522`.
  - No police or fire framework covering docks found on TED ⚠.
- **Joint and in-house buying:** exempt (GWB § 108) `21c25e52`. ⚠ Named examples.
- **Rental and drone as a service:** a service with no total is valued over its term up to 48 months, or as 48 monthly payments (VgV § 3) `b0cc7980`. A contractor needs its own permit to fly (block F) `220f001c`. Munich bought "Systemservice" with its fire drone system `a2d7bd72`.
- **Innovation:** the Innovationspartnerschaft (GWB § 119) `4cac3142`; Bonn's Drohnenport runs under one `1ea885ae`. Munich starts with a pilot site `a2d7bd72`.
- **Urgency and single supplier:** a negotiated procedure without notice for "zusätzliche Lieferleistungen des ursprünglichen Auftragnehmers" where a change would cause "technische Unvereinbarkeit", usually up to "drei Jahre" (VgV § 14) `897e25e2`. This is the route for adding docks to an existing network.
- **Gifts:** in BW the council decides on accepting donations (GemO § 78) `38dc21a1`; at Reilingen "die Entscheidung kann nicht auf den Bürgermeister übertragen werden" `b0bbc71e`. ⚠ Other Länder.
- **Changes in the last 24 months:** BY limits 1 Jan 2025 `99a45b78`; NI 27 May 2025 `3c92f6c9`; EU thresholds and NW municipal freedom 1 Jan 2026 `b23d3b19`, `f72bfeea`; NW Land bodies 1 Feb 2026 `fdf836ed`; HE 17 Jun 2026 `1d1522a8`; federal law 1 Jul 2026 `5cd89cec`.
- **Pending:** one NW review chamber from 1 Jan 2027 `9ab83cb3`; BW limits end 1 Oct 2027 `a3f86fb5`; grant-recipient limit ends by 31 Dec 2027 `4816c955`. ⚠ The status of the wider Vergabetransformationspaket is not on a saved page.
- **Complaints:** the Vergabekammern des Bundes and of the Länder (GWB § 156) `376306a6`; appeal to the Oberlandesgericht (GWB § 171) `65329e0f`. The federal chambers sit at the Bundeskartellamt and publish decisions `db966d30`. ⚠ Other Länder' chambers.

## F. Permissions to fly drones and docks
1. **State flights.** The LBA: "Eine formale Betriebsgenehmigung nach der Durchführungsverordnung (EU) 2019/947 ist für BOS im hoheitlichen Einsatz nicht erforderlich", while "die Pflicht zur Gewährleistung eines gleichwertigen Sicherheitsniveaus bleibt jedoch bestehen" `220f001c`.
   - The BOS list: police of Bund and Länder, THW, customs, fire services, rescue services, disaster and civil protection bodies and their aid organisations `220f001c`.
   - § 21k LuftVO: under 25 kg, flights by such bodies need no permit, and the zone rules (§§ 21h, 21i) do not apply `b2b82fbe`. ⚠ Date of this version not on the page.
   - § 30 Abs. 1a LuftVG lets police depart from the air rules where their task needs it `02ef5e18`.
   - **Contractors are not exempt.** A firm flying on its own for a BOS is "nicht von der Genehmigungspflicht befreit" and stays within its own Betriebsgenehmigung; the Land aviation authority may grant a zone exemption `220f001c`.
   - Fire services read it as call-outs only; training needs a risk check; demos get no exemption (DFV-FE-88-2025, 14 Aug 2025) `ebcba551`.
2. **Registration:** operators register on dipul above 249 g or with a camera; one e-ID per operator `78733a5d`. ⚠ Whether BOS must register; no public register found.
3. **Operator approval and training:**
   - Fire: EGRED 2 (BBK, June 2024) and the STS-BOS standard scenarios, handed to the LBA in 2025; pilots need A1/A3 and A2 or similar internal training `ebcba551`.
   - Hessen fire school: "BOS-Drohnen sind der zuständigen Leitstelle anzuzeigen" `468e2449`.
   - NW: over 100 fire services have a drone `357d2a2a`.
   - BY police: pilots trained to a Bereitschaftspolizei concept, staged by take-off mass `09b50aca`.
   - HH police: about 150 trained pilots, about 40 drone systems `fed6f248`.
4. **BVLOS and docks:** no law names docks; the specific category with SORA is the route. Munich asks for a "Risikoanalyse nach SORA" and an LBA-style manual `a2d7bd72`. NW's official guide: service firms keep drones "abflugbereit in sog. Ports", flown over the mobile network, which needs BVLOS `357d2a2a`. Hamburg police: "Vollautonome Flüge seien rechtlich derzeit noch nicht im Regelbetrieb möglich" `fed6f248`.
5. **Airspace:** in a control zone a clearance from the tower ("Flugverkehrskontrollfreigabe") is needed; zones are on the dipul map; other requests go to the Land aviation authorities `b07eaf40`, `78577f7b`. § 21h LuftVO sets the zones (airports, prisons, police sites, federal roads and railways) `702da555`. Hamburg's dock trial waited "bis der Tower die Flüge freigibt" `fed6f248`; Munich agreed its flights with rescue and police helicopter operators `f6f9eac4`, `1365616c`.
6. **Camera and privacy:**

   | Land | Rule | Page |
   | --- | --- | --- |
   | BY | Art. 47 PAG "Einsatz von unbemannten Luftfahrtsystemen" | `6b2abbce`, `09b50aca` |
   | MV | § 34 SOG M-V | `56612d11` |
   | NI | No drone paragraph; the CDU draft § 32 b NPOG (17 Jun 2025) is a proposal only | `960a07de`, `69d70347` |
   | Other 13 | ⚠ not reached | |

   - Bremen's police DJI use was "mit der Landesbeauftragten für den Datenschutz abgestimmt" `0727def8`.
   - Fire projects cite the DSGVO and the BayFwG (Munich `337e11b5`) or the DSGVO (Bonn `1ea885ae`).
   - No municipal camera permission like Belgium's was found ⚠.
7. **Dock site permits:** ⚠ not found. Docks sit on fire station roofs (Wiesbaden `6df23d00`, Essen `f1a480f8`), a town hall roof (Taufkirchen `9380c569`) or a trailer (Hamburg `fed6f248`).
8. **Civil operators:** the LBA or the Land aviation authority issues the Betriebsgenehmigung `220f001c`. ⚠ The split by Land is from an unsaved LBA slide.
9. **Public records:** permits and registrations are not published ⚠. Tenders on TED and city pages are the trail.
10. **Time to permit:** ⚠ no figure. Droniq calls it "recht komplex und zeitaufwendig" `0846f406`. A move to docks adds BVLOS, SORA and a manual, and a contractor needs its own permit `220f001c`.
11. **Chinese drones:** no ban found.
    - BMI (Nov 2022): "keine Bedenken gegenüber der Nutzung der Drohnen aus China", for up to 67 DJI Matrice 300 for the THW `5cdf22d4`.
    - BMI spokesman (Mar 2023 ⚠ date from Google News): reviewing "mögliche Sicherheits- und Missbrauchsrisiken" `d4eb8adb`.
    - Bremen Senate (13 Feb 2024): "Es sind daher keine Alternativbeschaffungen geplant"; drones fly in "Local Data Mode" `0727def8`.
    - MV ministry (28 Oct 2025): buys what is legally allowed; the Greens object `4178ad57`.
    - NI (25 Jun 2025): a CDU demand to stop buying, not a decision `69d70347`.
    - HE police (Nov 2025): "Es werden lediglich Drohnen (verschiedene Modelle) des Herstellers DJI beschafft" `4eaf535c`.
    - NW police (Dec 2024): "Ein-Hersteller-Strategie" `03701553`.
    - HH police (May 2026): testing DJI Dock 3; images cannot flow "nach China" `fed6f248`.
    - BW minister (27 Feb 2026): "Wir brauchen keine China-Kracher" `fdfd8d58`.
    - ⚠ No Bundestag answer naming DJI found; Drucksache 21/8140 (counter-drone) was read, not saved.

## G. The source map: where each step leaves a trace
robots.txt was fetched on 5 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | GV-ISys, destatis.de | Destatis | Every Gemeinde, Kreis, Gemeindeverband with keys and address; quarterly | Free | Allows all but `/SiteGlobals/` | xlsx and GV100AD download | `2670dc73` (no drone) | Universe import | None |
| 1 | Accounts | Land police, prison, rescue pages and law portals (gesetze-bayern.de, revosax, bravors) | Länder | Structure, laws | Free | gesetze-bayern allows all; bravors and revosax no limits | None | `69ae4f8b` | Proof pages | None |
| 2 | Decision | Council information systems (SessionNet, OParl), e.g. Beckum | Municipalities and their IT providers | Beschlussvorlagen, minutes | Free | sessionnet-oparl.krz.de has none (404) | OParl interface on that host ⚠ not tried | ⚠ none yet; `ef923874` (signing powers) | Saved search; OParl could be a feed ⚠ | None |
| 3 | Tender, award | TED, ted.europa.eu | EU Publications Office | All above-threshold notices and awards | Free | Notice pages allowed; search results blocked | Open search API (`ted-save.mts`) | `a2d7bd72`, `fe0da522` | A TED tender connector for DE ⚠ not set up | None |
| 3 | Tender | service.bund.de, evergabe-online.de, Land platforms | Bund, Länder | Below-threshold notices | Free search; documents need a login | service.bund.de blocks its search paths; evergabe-online none | ⚠ none found | ⚠ none saved | Manual ⚠ | Logins for documents |
| 3 | Complaints | Vergabekammern des Bundes, bundeskartellamt.de | Bundeskartellamt | Review decisions | Free | Allows all but `/DE/Service/` | None | `db966d30` (page about them) | Saved search | None |
| 4 | Budget | Land budget plans (Haushaltspläne), e.g. RP Einzelplan 05 | Finance ministries | Chapters and lines | Free | varies | PDF | `db795e9f` (no drone line) ⚠ no police drone line found | Saved search | None |
| 4 | Budget | Municipal Haushaltssatzung | Councils | Budgets | Free | as family 2 | PDF | ⚠ none | Saved search | None |
| 5 | Grants | innerersicherheitsfonds.de (ISF); Interreg project pages; Land fire grant rules | BKA; Interreg; Länder | Calls, projects, rules | Free | ISF blocks only `/search` and login; Interreg allows | None | `850c26ce`, `3fb2526a` | Saved search | None |
| 6 | Permission | lba.de, dipul.de, dfs.de, gesetze-im-internet.de | LBA, BMV, DFS | BOS rules, zones, laws | Free | lba allows; **dipul.de forbids all**; dfs.de has none (404); gesetze-im-internet allows all | ⚠ not checked | `220f001c` | Saved search | None |
| 7 | Privacy, oversight | Land data protection authorities, BfDI | Länder, Bund | Opinions, reports | Free | bfdi allows but `/DE/Service/`; datenschutz.bremen.de empty | None | **not found** (no authority page saved; Bremen's use agreed with it `0727def8`) | Saved search | None |
| 8 | Parliament | Bundestag DIP; Landtag papers (bayern.landtag.de, landtag-niedersachsen.de, landtag-mv.de) | Parliaments | Questions, answers, bills | Free | bundestag.de allows most; dip.bundestag.de serves a page, not a robots file; bayern.landtag.de blocks its search; landtag-niedersachsen allows | DIP API (key) | `56612d11`, `09b50aca` | Saved search | DIP API key |
| 9 | Training | IdF NRW, HLFS Hessen, LFS BW, BY Bereitschaftspolizei | Länder | Guides, course units | Free | idf.nrw.de forbids `/eingebundene_dokumente/` (where its guide sits) | None | `357d2a2a`, `468e2449`, `09b50aca` | Saved search | None |
| 10 | Events | DFV, LFV Bayern, DRK, BDSW, GPEC, INTERSCHUTZ | Associations, fairs | Programmes, speakers | Free | DFV, LFV, DRK allow; gpec and interschutz partly | None | `32e1d4b8`, `50d0ef84`, `a55b9e8b` | Saved search; event pages | None |
| 11 | News | welt.de, heise.de, feuerwehrmagazin.de, ndr.de, euronews; Google News | Media | Articles | Free; some paywalls (Halterner Zeitung, shz.de) | heise and ndr forbid ClaudeBot by name; welt forbids a list of AI bots; feuerwehrmagazin allows | Google News; ⚠ RSS not checked | `fed6f248`, `3b6bc349` | Google News; newsroom feeds ⚠ | None |
| 12 | Dealers | droniq.de, droneparts.de, coptertec.de; awards to Dronivo, Copter-Expert, KR-Copter | Companies | Customers, products | Free | All three allow (admin paths only) | None | `37e4b323`, `1bb4e6e8`, `fe0da522` | Saved search | None |
| 13 | Competitors | Skyflow (flyskyflow.com), Dronus, Nokia, DroneResponseNet | Companies, projects | Customers | Free | flyskyflow allows all | None | `f6f9eac4` (Skyflow on a city page); own site has no facts | Saved search | Ask Skyflow or a records request |
| 14 | Job ads | **not found**: no job ad saved. Candidates: interamt.de, arbeitsagentur.de ⚠ not searched | | | Free | interamt blocks `/cms/`; arbeitsagentur allows all | ⚠ | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | robots.txt returned 404 | Wayback API | `db966d30` | Fallback in the collectors | None |

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** The app's German list today has drone: Drohne, Drohnen, UAV, unbemannte; dock: Drohnenstation, Dock, Ersthelfer, First Responder, Drohnenhangar. ⚠ None of Drohnenstation (singular), Drohnenhangar, Ersthelfer or First Responder was seen on a saved page.

1. **Drone:** Drohne, Drohnen, Drohnensystem(e) `03701553`; Einsatzdrohne `3b6bc349`; Mehrzweckdrohne `8598a8cf`; Drohnen-Sets `4eaf535c`; Drohneneinheit `ebcba551`; unbemannte Luftfahrtsysteme `09b50aca`; unbemannte Fluggeräte `b2b82fbe`; UAS `220f001c`; Luftfahrzeugfernführer `09b50aca`; Fernpilot `357d2a2a`.
2. **Dock:** Dockingstation(en) `f6f9eac4`; Drohnendock(s), kleine Hangars, autonome Drohnenstationen `fed6f248`; Stationen `37e4b323`; Drohnenport `1ea885ae`; Ports `357d2a2a`; Drone-in-a-Box `37e4b323`; Bodenstation `990a7514`; Drohnen-Docks `1bb4e6e8`; Drohnenstandorte `f6f9eac4`. ⚠ "Dockingstation" alone is mostly laptop docks on TED; pair it with Drohne.
3. **DFR:** automatisierte Drohnen `f6f9eac4`; automatisiert alarmierbare Drohne, Vorauserkundungsdrohne `6df23d00`; Vorausdrohne `9380c569`; Fernerkundungssystem mittels automatisiert gesteuerter Drohne `a2d7bd72`; "noch vor dem Eintreffen der ersten Einsatzkräfte" `1365616c`. ⚠ "Drohne als Ersthelfer" and "Drohne als First Responder": no hits.
4. **DJI as written:** DJI Matrice 350RTK `03701553`; DJI Matrice 4 TD `8598a8cf`; DJI Matrice 300 `5cdf22d4`; DJI Dock 2 `37e4b323`; DJI Dock 3 `436b8cd8`; "Dock 3", Matrice-Baureihe `fed6f248`; DJI FlightHub 2 `44aa43dc`. A Matrice 4 TD page is not a dock fact when it ships with a hand remote `8598a8cf`.
5. **Competitors and dock players:** Skyflow `f6f9eac4`; Droniq (DJI integrator) `990a7514`; DroneS Control `436b8cd8`; Coptertec FireDock `44aa43dc`; Dronus NEST `5d365b1e`; Nokia `990a7514`; DroneResponseNet `23f40710`; Rheinmetall (counter-drone) `fed6f248`.
6. **Agencies:** Polizeipräsidium, Kriminaldauerdienst `56612d11`; Polizeidirektion, Polizeiinspektion `23f40710`; Polizeifliegerstaffel `f8878685`; Luftkompetenzzentrum `fed6f248`; Branddirektion, Feuerwache `3b6bc349`; Berufsfeuerwehr `0846f406`; Freiwillige Feuerwehr `23f40710`; Feuer- und Rettungswache, Integrierte Leitstelle `6df23d00`; Rettungsdienst `1ea885ae`; Landkreis, Landrat `1365616c`; Katastrophenschutz `3be3d691`; Justizvollzugsanstalt `245703eb`; Hauptzollämter `716b3c21`; Blaulichtorganisationen `220f001c`.
7. **Procurement:** Rahmenvertrag `8598a8cf`; Rahmenvereinbarung `b68bc45e`; Sofortabnahmemenge, Höchstabnahmemenge `8598a8cf`; Offenes Verfahren `f8878685`; Zuschlag, Ein-Hersteller-Strategie `03701553`; produktneutrale Leistungsbeschreibung `4eaf535c`; Los `ccd88dfd`; Teststellung `a2d7bd72`; Direktauftrag `5cd89cec`; Verhandlungsvergabe `99a45b78`; Innovationspartnerschaft `4cac3142`; Markterkundung `09b50aca`.
8. **Decision and budget:** Beschlussvorlage `f085146b`; Berichtsvorlage, Zuständigkeitsordnung `ef923874`; Hauptsatzung `86b2500b`; Haushaltssatzung `6b1088bb`; Haushaltsmittel `09b50aca`; Kleine Anfrage `56612d11`; Schriftliche Anfrage `09b50aca`; Gesetzentwurf `960a07de`; Testphase `1365616c`.
9. **Permission:** Betriebsgenehmigung, Genehmigungspflicht, Betriebshandbuch, Landesluftfahrtbehörde, BVLOS `220f001c`; SORA, STS-BOS, EGRED 2 `ebcba551`; geografische Gebiete `702da555`; Flugverkehrskontrollfreigabe, Kontrollzone `b07eaf40`; Betreiberregistrierung `78733a5d`.
10. **Counter-drone (keep apart, not DFR):** Drohnenabwehr, Drohnenabwehrzentrum `fed6f248`; Abwehr von Drohnen `960a07de`; "Abwehr von Gefahren aus dem Luftraum" `1a74a8e1`; "Abwehr unbemannter Fahrzeugsysteme" `9d42ea57`.
11. **Events:** Fachtagung `a55b9e8b`; Fachmesse ⚠ (GPEC's page is in English `d3262e63`); Innovationskonferenz `fdfd8d58`.

## I. Market context
1. **Drone and dock users** (docks only where the page has dock words):

   | Body | What | Dock maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Polizei Hamburg | Two docks on a trailer, BVLOS pilot, May 2026 | **DJI** ("Dock 3") | Press, one source | `fed6f248` |
   | Berufsfeuerwehr Kiel | Two Drone-in-a-Box systems by Droniq, watched from the Leitstelle, also at the Kieler Woche | **DJI Dock 2** (Droniq's blog) | Vendor claim plus press echo; ⚠ Kiel itself not seen | `37e4b323`, `0846f406` |
   | Feuerwehr München | Two Dockingstationen (Feuerwache 4 and 5) since 3 Dec 2025, six-month trial | Skyflow operates; ⚠ hardware | City page | `f6f9eac4`, `3b6bc349` |
   | Landkreis München | Automated drones from Mar 2026; a second at Taufkirchen town hall (mid-May 2026) | Skyflow; ⚠ hardware | County pages | `1365616c`, `9380c569` |
   | Feuerwehr Wiesbaden | Roof drone at Wache 3 Igstadt | Skyflow; ⚠ no dock word on the copy | City page | `6df23d00` |
   | Feuerwehr Essen | Roof drone at the main station, three-month test | Skyflow; ⚠ no dock word | Trade press | `f1a480f8` |
   | Feuerwehr und Rettungsdienst Bonn | "Drohnenport" since 25 Feb 2026 | ⚠ not named | City page | `1ea885ae` |
   | PD Lüneburg (Harburg) | Automated drones from a temporary control room, research project | ⚠ | Press | `23f40710` |
   | Feuerwehr Haltern am See | Roof drone run by the DLRG, test ended | ⚠ body paywalled | Weak | `e6f2f677` |
   | DroneS Control (Eckernförde) | Demo of a DJI Dock 3 for BOS | DJI | Demo, not an agency | `436b8cd8` |

   **Plain drones (no dock):** LZPD NRW (DJI Matrice 350 RTK, mid-size and large systems) `03701553`, `f8878685`, `b41183f9`; Polizei BW (Matrice 4 TD kits) `fe0da522`; Hessen police (DJI sets) `4eaf535c`; MV police (17 DJI) `56612d11`; Bremen police (DJI) `0727def8`; BY police `09b50aca`; THW (DJI Matrice 300 sought, 2022) `5cdf22d4`; NW fire (over 100 services) `357d2a2a`.
2. **DJI dealers and integrators:**
   - Droniq: LZPD NRW (Dec 2024) `03701553`; Kiel docks `37e4b323`; DJI Dock with BVLOS work since 2023 `990a7514`.
   - Dronivo: HPT Hessen, DJI only (Nov 2025) `4eaf535c`; LZPD NRW (Jun 2026) `f8878685`; BAAINBw framework with droneparts.de `b68bc45e`.
   - Copter-Expert: Polizei BW framework `fe0da522`. KR-Copter: LZPD NRW large drones ⚠ maker not named `b41183f9`.
   - droneparts.de: its BOS page names "Drohnen-Docks" `1bb4e6e8`. BIT Informationssysteme: BOS drone lot at Saerbeck `ccd88dfd`. Coptertec: FireDock software on DJI Dock ⚠ no customer named `44aa43dc`.
3. **Competitors and dock networks:**
   - **Skyflow (Berlin):** runs Munich city and county, Wiesbaden and Essen, with its own pilots watching every flight `f6f9eac4`, `1365616c`, `6df23d00`, `f1a480f8`. ⚠ Hardware not named anywhere: the fact that decides a lead.
   - **Who pays:** Munich, from city funds `337e11b5`.
   - **Contract ends (switching windows):** Munich six months from 3 Dec 2025 `3b6bc349`; Landkreis München six months from Mar 2026 `1365616c`; Taufkirchen four months from mid-May 2026 `9380c569`; Essen three months from Sep 2026 `f1a480f8`; Bonn six months from 25 Feb 2026 `1ea885ae`. ⚠ No renewal decision found.
   - Munich's tender (Jul 2025) asked for a concept, manual, SORA, a pilot site, control-room fit-out and service `a2d7bd72`. ⚠ No award notice on TED.
   - DroneResponseNet: research with PD Lüneburg and the Zentrum für Telematik `23f40710`. Dronus (Italy, NEST) raised 15 million ⚠ no German customer `5d365b1e`. Nokia drone-in-a-box ⚠ no German customer `990a7514`.
4. **Bodies, events, media:**
   - Guidance: DFV (FE-88-2025) `ebcba551`; BBK and LBA `220f001c`; IdF NRW `357d2a2a`; HLFS Hessen `468e2449`; BDSW drone committee `a55b9e8b`.
   - Events: GPEC, 20 to 22 May 2026, Leipzig `d3262e63`; INTERSCHUTZ, Hannover, June 2026 `501f1995` (⚠ DJI Dock 3 shown there per a social post only); drone conference at Security Essen, 23 to 24 Sep 2026 `a55b9e8b`.
   - Media: Feuerwehr-Magazin `3b6bc349`, heise `990a7514`. ⚠ drohnen.de, Behörden Spiegel not saved.
   - Strategy: Hamburg has an Urban Air Mobility strategy `fed6f248`. ⚠ National drone strategy not checked.
5. **Parliament:** MV 8/1204 (17 DJI, 166,817.60 spent) `56612d11`; Bayern 19/8070 (decentral buying from a model list) `09b50aca`; Bremen Senate (13 Feb 2024) `0727def8`; NI 19/7488 (CDU draft) `960a07de`. ⚠ NW 17/9463 (2020, DJI table) and Bundestag 21/8140 not saved.
6. **Price benchmarks:**
   - MV police: 166,817.60 for 17 DJI drones and accessories (purchase; ⚠ net or gross not stated) `56612d11`.
   - Polizei Berlin: estimate 411,764.71 for 25 drones with training and upkeep (purchase, counter-drone) `1a74a8e1`.
   - Saerbeck: 233,600 for a command vehicle with all lots incl. the drone lot `ccd88dfd`.
   - Bundespolizei: 197,050.11 for 23 Autel Evo Max 4T `b72d72e0`.
   - DJI Matrice 300 "rund 10.000 Euro" (press, 2022) `5cdf22d4`; DJI Dock 3 systems "für rund 20.000 Euro aufwärts" (press, retail) `fed6f248`.
   - ⚠ No price for a dock award or a Skyflow-style service. The LZPD NRW award shows a 1.00 placeholder `03701553`.
7. **Dealer channel:** police buy DJI through dealers in open tenders, with brand-specific specs justified by fleet uniformity (§ 15 VSVgV, one-maker strategy) `4eaf535c`, `03701553`. BY buys from a central model list `09b50aca`.

## J. Gaps and owner decisions
1. **Skyflow's dock maker.** The most important open fact: if it is DJI, Munich city and county, Wiesbaden and Essen are lead candidates. Ask Skyflow, or file a records request with Munich for the award and tender papers (TED 452385-2025).
2. **Kiel confirmation.** Get Kiel's own words (city or fire service page, council paper) for the DJI Dock 2 claim; today it rests on Droniq and Euronews.
3. **Bundestag DIP API key**, to search federal questions for DJI.
4. **Land fire-grant drone eligibility:** BY FwZR Anlage 2 (table did not render), the current NW rule, NI and HE; for BW, the grant amount behind the drone specs.
5. **TED connector for DE** in Settings › Data sources ⚠ (not set up yet).
6. **Below-threshold platforms** (service.bund.de, evergabe-online, Land portals): logins for documents, and whether to add them as sources.
7. **Approve the German word list** in H, and remove "Ersthelfer", "First Responder" and "Drohnenhangar" from the dock list unless a page shows them.
8. **Not reached:** BW, HE, NI prisons; HE, NI, NW rescue carriers; 13 Länder' police camera rules; signing limits outside BW and BY; the other 11 Länder' procurement limits; police budget lines; Leitstellen in ST; seven Landesforsten legal forms.
9. **Bodies outside the account list for now:** Werkfeuerwehren (company brigades), aid organisations' local units, Zweckverbände (no national register).
10. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not usable or not used (do not cite):
- Cookie wall or notice only: `fa388bb3` bundeswehr.de Feldjäger; `60260280` msz-cuxhaven.de partners.
- Error, 404 or redirect: `76df49bc` bka.de; `6ce49fb2` BW mountain and water rescue; `17b670b6` ForstBW press release; `a43569f7` polizei.rlp.de organisation; `55065b80` polizei.mvnet.de; `32e7c8c3` and `fbf160e8` regierung-mv.de (portal home page).
- Lists dropped by the cleaner (replaced by a text save): `84ed1055` MV police, `1f4478a7` ST police, `dbcbba64` Hamburg prisons; `c4ae8bf6` polizei.bayern.de (news ticker only); `59198a42` BayKSG Art. 2 (navigation only); `0f7afc2f` Wald und Holz NRW imprint (legal-form line dropped).
- Empty or off-topic: `78f7fa80` recht.nrw.de search page; `d72b913d` school drone donation; `91bac0de` BAAINBw target drones (military).
- Saved TED notices not needed above: `1093cf00` (LZPD NRW, 2023), `d0cc8aca` and `66166595` (HPT Hessen, 2025).

## Full page ids
Every id cited above, in full (sorted):
```
005b4756-9b24-40d8-8882-93a3d567a44b 02ef5e18-fbc3-4028-95e8-4d762d0b1758
03701553-f48f-4966-b711-187fcf86637f 037ad81f-651d-45cf-9fe2-1f6304094cc0
0415eeab-b61c-42b7-8746-587c1047361e 0544efbe-6de3-48e4-b624-fbb4a30b55f0
0727def8-cc1d-46ae-ae23-7c02b2046940 078cad62-466f-46f1-920f-8e2f28b1cb02
0846f406-e71d-4027-b5ac-a2e51f9a9200 08f1660f-6c2c-40ff-b3df-4cd445067d0e
09b50aca-7c60-460b-9124-53278a3fd305 0b9a399c-457b-46f7-a649-c95de92343d8
0ef7696c-3cf1-461e-8a52-b72fe12c970d 0f122307-fad2-47b6-9ec8-204a2d16dbd5
0f7afc2f-3ca9-49a3-84a7-005b6d2fd6f3 10744958-7b16-4804-b9c2-9f44935c7de8
1093cf00-7e81-4a1e-ace4-8c774df2e9e2 1365616c-6a40-4434-be76-c9ea0165b020
14005d64-5524-4617-b844-21c5d166700a 140ae26f-c8b8-4775-9663-052cff0b2f3c
15d2fb7c-310b-4c86-9dfd-55dcd1c8eda0 165c3eb6-cf86-415c-bd11-35be6dac31fc
1791ee7d-46f9-4ddc-8183-de7698156efb 17b670b6-b2dc-4cc5-bb18-addf4499965b
1a379453-8a0d-41ee-82e0-1e15e74e6a4f 1a74a8e1-6ca5-46d4-b465-b0a4a65aed9f
1bb4e6e8-41d0-44f8-b6a2-d93c4f276b76 1d1522a8-90ca-4d04-b3e7-c8ad5fcf0783
1d43ec97-8643-48e2-8c4b-3c8d2db75405 1ea885ae-3dae-49bc-94ad-9c27982f89c6
1f4478a7-e9ab-4c09-bca7-79ec63144251 21c25e52-4450-496b-bb7c-0db5a5820d15
21cfec88-e38c-4037-8aaa-5a2f61bb649f 220f001c-1a7f-471a-bb92-a6a208a80c0b
22533155-5e8b-40ee-9525-4892f238808e 23f40710-e5bc-434f-84eb-4084d9c1cb24
245703eb-e72e-42f1-a34f-779de41c62de 2670dc73-fbc6-481f-89f8-afacc317edf8
277fb499-8341-48a4-af56-2fdd8a03bab7 2a1130a0-39c6-4a34-9462-b2c62036d6fa
2ade3650-a08e-42e1-b9bd-b336886a20c2 2ecd5098-c84f-449f-a244-097f56a61ee1
310bcdbb-3c20-4f83-b0da-1414fa3ca210 32205273-2a9d-4669-b0dd-6934047fd5be
32e1d4b8-1268-42c0-bb44-98ff8974e42e 32e7c8c3-68cd-4f5b-9041-d7cdbc70ea71
337e11b5-0309-4e07-a8dd-8dd788207650 33871ad3-c194-49f6-aae5-8f2eca9649ed
33c42874-d659-45da-adcc-5cf7020e4f97 357d2a2a-6b10-49ff-82a9-7ada870e8b67
376306a6-7694-4cbd-a5ea-0963b270893d 37e4b323-4f9e-45a5-8699-f410a9d32bf2
385d95b3-4b36-4096-ae95-a34c1e1df69b 38dc21a1-e55f-4d8d-82b7-f16419d6e682
3918c657-e81b-4f4a-a710-ff8772df59f8 3a708147-827c-4b05-9997-f55011b1d39a
3a761ce8-a395-439e-88b4-031fd11e8655 3b6bc349-1880-42c3-bc34-c603a3001666
3be3d691-8885-4544-84d0-477f1b3c0991 3c92f6c9-cbe0-4e10-8045-4da093986317
3e3ecc06-2e64-4a5b-b4a8-c73ca6509906 3fb2526a-879b-4027-abbb-e400bdea635a
40e59373-71a3-49fe-b8f9-2a2094742556 4178ad57-2d56-461e-a669-119faf25f28a
421fe67a-6c18-47b6-b3e7-0e67f9cce829 436b8cd8-f5b2-4e3a-95d2-6d07dedb96f5
43949be0-a281-471b-83f3-9eaf0fd89e2e 44aa43dc-6fc0-402b-ae07-a15d8ba7a9db
465a79de-aac9-46c7-8af5-19f9b32277f1 468e2449-5e1f-4d7f-84ab-d106fefc1c6b
4816c955-8912-4672-9de5-8f1c1d45138b 499a2708-2c9a-4f96-afc7-1db1c5e7e3f4
4ca0e8ee-35ab-4e3d-b57a-1a6c2672a994 4cac3142-32fb-48ac-bf81-85284c8bffa8
4eaf535c-f6f5-451d-ae0f-b6a5415c496b 501f1995-9ede-40df-baa5-659ef3dd8f12
50d0ef84-97b5-4c76-8797-e29555c721e9 50dfb071-5090-472a-b205-09f289573a82
51b6930b-3f1d-48ce-a6b9-58c10029c75e 53f01aa1-1baa-4c96-ae55-22f7dfe35c8f
55065b80-c09e-433b-a11f-fd2a66ba076d 5628d6b1-7217-4086-bf4a-9f984379e099
56612d11-51e4-4b03-823f-4a10f63a0987 56e742ae-378e-4489-bcc0-e4e944e9790e
59198a42-4d4b-44bd-bab2-4bc66d8268e8 5a83ad1c-bd89-4bb6-8652-9d45c2c8a000
5cd89cec-1f2e-4295-ad6d-4d862934862a 5cdf22d4-7531-4995-8da6-25a70b03df16
5d1a58bb-a025-4f96-9fe5-ba13fa742e47 5d365b1e-ee4e-49dd-96ac-854c35bdf9af
5df341b4-20e4-443a-acd3-d864bc3e04af 60260280-c070-4701-9b44-6c7481686d7a
62915dba-3ce1-4597-b446-0b2d3985d80a 65329e0f-1dc6-4c1c-a5c4-f3ba57312ab2
65eb86b7-3dbb-4431-839a-fbf51538c04f 66166595-a13e-40d1-803a-21565ac93cf6
66219643-85a8-4b37-944b-5267d13beb19 666190d6-9e86-4713-9d8d-60a08a028ddc
6962d87b-c85d-4480-97f6-81dec5b083cb 69ae4f8b-7e10-4e40-bd93-9f558cbb82ec
69d70347-e658-4b5d-b1a6-f4dc1e5da48b 6b1088bb-c7b8-4a01-bae8-34a6b06c88a8
6b2abbce-d447-4e88-b648-6db28d639232 6c36d14f-3611-45b7-923d-c2fec030cfee
6ce49fb2-9db7-46fc-bd42-effd5c8d4530 6d4c7bb1-a0c8-4a38-ac07-ec12541cafb1
6df23d00-7747-48ba-89f4-227c7b886151 702da555-7cf6-47ee-9ce0-dab2a4f6aeb5
70ec6105-7f15-4687-998b-5393aba1534d 711d2fc4-0ebb-49c3-8905-c1efe50bb3fc
716b3c21-2778-4924-b2eb-99f170877fca 76df49bc-1258-4555-84a2-733fdc116d33
776d6d16-35cb-4618-afa6-df20e465075b 78577f7b-0ee7-45ca-8e78-3568b9d3f284
78733a5d-3f72-43dc-a90d-9906a7f74fba 789aaed9-4663-4b20-9840-5fea00efde8f
78f7fa80-9806-4747-8c07-3ab1c9c8ad21 7b62795d-e5a4-4c62-ae20-8ac89513a64a
7f4a17fa-95c8-410d-8d69-cf9d94c32da0 7f96dc1d-14d7-4af7-a59d-4289924e81b9
80549e06-77da-4deb-b7a6-33885a4aa0c8 818e9851-d2f0-4eb2-bff7-6be79db503e4
8234e541-66a9-43b6-b5ba-1be68ec9acb4 84ed1055-4530-4b8a-878f-9d5dfc49db7a
850c26ce-6b93-4cb4-87ce-1d92851cba5e 8598a8cf-fdd9-4553-9aae-8989373ca014
86b2500b-1366-420b-aa02-20a42df3893d 8929448f-b031-4b4c-84ae-85c13d0bbc07
897e25e2-7199-407e-9798-0d9618f3178b 8a1cbe78-0cc3-4fd8-92c9-46536fac750e
8a32e0d7-79cc-4011-8c4a-d0e03b37bdff 8ccc8fa1-4986-4ab7-97d6-f8f94ba884cf
8f271083-3f6d-472a-a0fc-c5a740f6faff 90bb1be4-1174-4454-a389-db140472ba9a
90fa4105-497b-4701-8028-73843407fac6 91bac0de-b4fb-415a-b414-acfefaf0df45
91bf57c6-f26c-458c-a6fd-102c80b523b2 9380c569-eaed-4d73-8e71-62b64b8bff67
960a07de-5471-49b4-b191-ebdbb0b988e9 98ee9694-ddae-4856-ad82-349b3289ccee
990a7514-b8b4-48a3-b7a3-f8601e045908 99a45b78-6ce6-473c-9ef4-c7896c882f33
99d3ade3-28ea-4cdf-9676-8d2c7dc7bcef 9ab83cb3-897d-4b70-bc0e-8af76119a076
9d42ea57-dc1a-4417-a84d-fadd45233324 9e08773d-4592-418b-8acc-52ae6d293090
a0dd9892-85a8-4cbc-b7a1-1cb48940d751 a10ba6d0-24af-4930-912b-2089e3b42534
a225548b-ae82-4791-89a5-497fe1f7e0fe a2d7bd72-51ce-475e-a5c7-ec6dc4ac8722
a3f86fb5-61a1-4355-96b7-5fb3f5e96edc a43569f7-5512-45eb-bbe0-757a7afc5be6
a55b9e8b-a81c-40d8-8250-1820bdd96c30 ac19dd80-f29e-49fc-82b6-ba14bf039632
ad50b2e0-39b8-488a-87ee-84449fb23d4d aee9185f-bd03-4c02-ac0d-7c6a4b02adc4
af444505-73c7-4d4f-a5ce-f43ae2d16102 b07eaf40-9870-4009-beaa-403d17072dc8
b083ac46-be43-4ff2-a963-f1383be79bfb b0bbc71e-ae53-40ec-9cbf-03b232d8b519
b0cc7980-d581-4e13-9632-964b32a40f53 b1e6908d-7b12-4a7a-b25c-ba6e771b1b8c
b20f6a3d-71ac-4bf0-a252-3d5848a09960 b23d3b19-88bd-4861-840f-8587a43de4f2
b2b82fbe-32da-4d84-aaa3-7613fd06029d b4014c90-f90e-4de9-9da5-9d77b50d1056
b41183f9-8c12-4d1d-8a39-8170247090e1 b42fd2a9-7d4d-4889-9483-435aa36cf3ea
b5aa21c5-7b5e-44d1-86b8-337f61ef2494 b68bc45e-59af-45a7-9496-0b08c5b22591
b72d72e0-e0e6-4543-81a2-7c266d9c866f b9dfbbde-620c-4b1e-92d2-e6e24f669c7a
bbd83f16-8eec-472d-bb10-57a7b50347d1 bbdde8b7-f26a-41dc-b05e-e62803162eb3
bc2fef4c-7ddd-461a-aead-edb4e7667db3 bd27ebaa-94e5-49d9-b08d-501a23026c30
bff08793-a188-4db1-aaa1-415df66fbbc3 c03dc621-7a2e-4673-a04a-749e0f27956f
c04ec182-5d35-4343-85ce-df1c4c72d8c8 c4ae8bf6-d754-427d-9125-a8eda61ff954
ccd88dfd-de51-4ec3-9285-8dce7a5c36be cd742b3f-267d-4b7e-95ff-0e65f71edc40
d08fef9d-a513-4ac0-8081-3b217ca4444b d0a03c53-1078-479e-ae9b-9442c6150e44
d0cc8aca-493f-4847-9062-bc74991294fc d2d787ac-8d8c-4403-8fcf-bb3ee2ce7ce5
d3262e63-0fee-4326-a647-f71182c7bbe7 d3d07564-00e8-4999-bc3c-08bf9c297eea
d4eb8adb-ccfc-48e8-a196-8b18cdac2a56 d51d1b2c-b25c-49b0-a2f1-87cf927a0e51
d57a4d4d-ca53-4405-b825-6d2b27dde83d d5b71d3e-18ad-4141-9692-36dc8403e7a9
d6341b72-f8e7-4652-bbb8-cd41c5f0b015 d72b913d-47b3-48b9-ba75-8df46064c635
d7f57792-f173-4767-9fa1-805d75fe7103 da1a87dc-64ca-4b38-825a-cf2cb91717fc
daea306e-a29a-4cab-9e1d-0dff98df2f55 db795e9f-1ca6-4757-9d4c-3a859e7caf46
db966d30-61cf-4493-aee1-d23f32248d50 dbcbba64-884b-418b-bf52-9a32aca919f4
e14f2435-99ca-49e2-94fc-acc9eb1f2521 e19506c3-2c79-41c1-b9d8-66c43cd466cd
e621226c-4fde-48ff-9f39-64977b3eabfe e6ef8158-4abf-4b28-8a87-e8f216c2820e
e6f2f677-58f4-465d-be86-fa68a4c0aa21 e6fb6345-8920-4acc-a57d-03fd33f16e43
e70b86ba-bdd4-427e-a392-05c40f44b91b eb966e44-72f5-4979-94ca-ac465880f9f7
ebcba551-0b50-419c-aeb0-31366464d2ca ece701e4-a10c-4344-abd2-adf62a25551c
ed29c1de-8fdd-41b1-afb3-3ae383acfa15 ef923874-c751-434d-8c1f-2eda950a6367
f085146b-606f-421b-8f48-28f5c9559d60 f1a480f8-3566-42ca-9516-b6787373fc19
f6f9eac4-a758-4d70-a256-f448be1aa3f1 f72bfeea-5663-44b2-9abc-0f65a32db244
f8878685-d418-4eb6-8b6a-fb47afb8626c fa388bb3-a3f3-49bc-9a85-91b63774d9a3
fac24645-1831-4b8c-a378-4ebb6baa2714 fbf160e8-a00c-4fe1-a713-e1ed36715352
fc473971-ab4a-43ef-8675-dac74aa92272 fd05e2fd-f12b-4c18-a336-abfbebe246f9
fdf836ed-a088-4fba-867f-78e4351e1bae fdfd8d58-209e-4300-ab4e-676eec44e875
fe0da522-e0e8-450a-b772-92f03a2a9861 fe3e9e5c-eea2-406f-92cc-d2ce5ef75d5c
fed6f248-d567-4aea-a4d4-0a01357ef729
```
