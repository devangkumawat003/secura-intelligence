# Austria: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show AT <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are EUR as printed. Austrian pages write thousands with dots (320.000 Euro) or spaces (140 000 Euro) and decimals with a comma; this file writes 320,000 EUR. VAT (USt) is stated only where the page states it. Laws are cited from the official consolidated PDFs of RIS (ogd.ris.bka.gv.at, "Bundesrecht konsolidiert" / "Landesrecht konsolidiert"), found through RIS's documented open data API (data.bka.gv.at/ris/api/v2.6). ris.bka.gv.at itself answers plain requests with a "Security Check" page (HTTP `503`); we never touched it. The RIS HTML copies and the jusline.at copies saved first are listed under "Saved but not cited".

## Summary
- **A national framework has a dock lot that any Austrian public buyer can call off.** The Bundesbeschaffung GmbH (BBG, the federal central purchasing company) framework "2801.04711 - Drohnen & -dienstleistungen" `386cf3b8` has four lots; **Los 2 is "Drohnen-Hangar-Systeme für automatisierte Flugeinsätze"** (drone hangar systems for automated flights). Estimated value 40,000,000 EUR for all four lots, tender deadline 21 Jul 2025 `be5751c0`. Concluded 26 Aug 2025 and awarded to BLADESCAPE Airborne Services GmbH, Globe Flight GmbH, Immotech OP GmbH and Skyability GmbH `386cf3b8`. The buyers are "die Republik Österreich (Bund), die Bundesbeschaffung GmbH sowie alle weiteren Auftraggeber im Sinne der §§ 4, 166 bis 168 BVergG 2018 im Bundesgebiet" `386cf3b8`. Which winner holds Los 2, which dock makes it offers and when the framework ends are not on a saved page ⚠.
- **No dock is in use at a police, fire or rescue body** (no DJI Dock, no competitor dock) ⚠. The only dock-type use found is civil: ÖBB-Infrastruktur's "Drohnengaragen" with Frequentis (28 Nov 2023), hardware not named `da604309`. FF Michelhausen (NÖ) gets a "DJI Matrice 4TD" for "rund 10.000 Euro" (28 Jul 2026) `e7f84b7d`. The app counts a Matrice 4TD as a dock-only aircraft, but the page has no dock words and Oberösterreich's fire guideline lists the "DJI Matrice 4TD" as an example class C2 drone for hand flying `7ce1a0c4`, so we read it as hand-flown ⚠ (our reading; owner to decide, block J).
- **Public bodies buy DJI openly.** Oberösterreich's fire federation "hat sich bei seiner Auswahl für Produkte der Fa. DJI entschieden, welche über die BBG angeboten werden und österreichweit bei den verschiedensten Einsatzorganisationen Anwendung finden" `7ce1a0c4`. The interior ministry has "265 Drohnen" and more than 600 trained UAS operators (BMI magazine, Nov 2025) `33c76f87`; a 2026 BMI magazine report gives about 300 drones and 600 operators, used in about 6,000 cases a year `d488654a`. Vienna police flew the "DJI Phantom 4 Pro+" (2019) `99e1b360`. **No policy against Chinese drones was found** (no law, ministry guidance or parliament decision); the national "Drohnenschutz-Strategie" (counter-drone) is due "im Laufe des Jahres 2026" `41465351`.
- **Fire, rescue and customs fly under the EU drone rules; police and army fly under national law.** Austria applies the EU rules to drones "für den Such- und Rettungsdienst, im Dienste der Brandbekämpfung und der Katastrophenhilfe sowie für Tätigkeiten oder Dienste für das Zollamt Österreich und das Amt für Betrugsbekämpfung" (§ 24j LFG, version in force 1 Oct 2026 to 30 Mar 2027) `bb739142`; Austro Control concludes that police and military drones stay under "die nationalen Regelungen" `c60ff33f`. From 1 Sep 2026, § 145 LFG exempts federal call-out flights (Sicherheitsverwaltung, Kriminalpolizei, Zivil- und Katastrophenschutz, SAR, Bundesfinanzverwaltung) from controlled airspace, airspace restrictions, UAS geographic zones and the air rules where the mission needs it `af687cd2`. No Austrian rule names docks ⚠.
- **Direct award below 140,000 EUR since 1 Mar 2026.** Supplies and services may be awarded directly below the § 12 (1) Z 1 amount, which is 140,000 EUR from 1 Jan 2026; above 50,000 EUR the buyer must try for "zumindest drei Angeboten oder unverbindlichen Preisauskünften" `869540d2`, `6e0cd6d8`. The WKO summary gives the same 140,000 EUR (lead only) `0308162f`. One dock set fits under a direct award.
- **Municipal signing limits are a share of the budget:** Oberösterreich mayor up to 0.05% of operating receipts (at least 2,000 EUR) `c48d29dc`, Gemeindevorstand up to 1% `f2d553d9`; Niederösterreich Gemeindevorstand up to 0.5% of revenue, at most 100,000 EUR `3c235cd6`; Steiermark Gemeindevorstand from 1% up to 3% if the Gemeinderat delegates `f0d508e4`.
- **Fire money has fixed sources.** 8.89% of the Katastrophenfonds goes "zur Beschaffung von Einsatzgeräten der Feuerwehren durch die Länder" `d2477bbc`; the Feuerschutzsteuer (8% of fire insurance premiums) `4eebf8a3` goes to the Länder by a fixed key `9fcc8849` and in Tirol feeds the Landes-Feuerwehrfonds `0af7acbf`. Oberösterreich's drone bases cost 320,000 EUR (2022) `e8f070dd`; Steiermark plans "17 weitere Drohnen" (2024) `f8e97690`.
- **Recommendation: Austria already has a national framework with a dock lot that every public buyer can call off, so the first question is which winner holds Los 2 and what dock it offers.** If the Los 2 holder offers a DJI Dock, a police, fire or rescue body can buy one without its own tender `386cf3b8`, `be5751c0`, and DJI is already the default drone brand of the fire services `7ce1a0c4`. One winner, Immotech OP GmbH, owns Dronetech, ASFINAG's BVLOS partner `ceed22c9`. Whether a DJI lead is real therefore depends on the Los 2 holder's dock make, and no saved page names it ⚠. No body flies a dock yet, so today there is no Confirmed DJI dock lead in Austria.

## A. Country basics
### A1. Languages
- German is the state language, "unbeschadet der den sprachlichen Minderheiten bundesgesetzlich eingeräumten Rechte" (Art. 8 (1) B-VG); Austrian Sign Language is recognised (Art. 8 (3)) `5a3ec6e7`.
- Croatian, Slovenian or Hungarian may be used "zusätzlich zur deutschen Sprache als Amtssprache" with the bodies listed in Annex 2 of the Volksgruppengesetz (§ 13) `5b618293`. Which bodies (Burgenland, Kärnten, parts of Wien) is in the annex, not read ⚠.
- For search: German only, in practice ⚠ (our judgement).

### A2. Levels of government
| Level | German word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| Federal state | Bund | 1 | Yes: federal police, army, customs, prisons | `aac60346`, `56ed7aff` |
| States | Länder: Burgenland, Kärnten, Niederösterreich, Oberösterreich, Salzburg, Steiermark, Tirol, Vorarlberg, Wien | 9 | Yes: fire, rescue and disaster law and funds | `aac60346` |
| Districts | Bezirke (Statutarstädte and politische Bezirke) | 94 | The Bezirkshauptmannschaft is a Land office, not a buyer of its own ⚠; a Statutarstadt also runs district administration (Art. 116 (3)) | `b5bc138b`, `eb109dc1` |
| Municipalities | Gemeinden | 2,092 | Yes: "selbständiger Wirtschaftskörper" with its own budget (Art. 116 (2)) | `b5bc138b`, `eb109dc1` |
| Municipal associations | Gemeindeverbände | ⚠ count not found | Yes, by agreement approved by the supervising authority (Art. 116a) | `0d9dbad6` |

- Statistik Austria counts: "Anzahl der Gemeinden 2 092", "Anzahl der Bezirke 94" `b5bc138b`. The split into politische Bezirke and Statutarstädte is not on the saved page ⚠.
- Statistik Austria offers open data downloads of the Gemeinden and politische Bezirke lists `b5bc138b`.

### A3. Reforms in the last 5 years (since Nov 2021)
- Customs: one office, the "Zollamt Österreich", seated in Graz `95867579`. The merger date (1 Jan 2021) is from a search snippet ⚠.
- Crisis law: the Bundes-Krisensicherheitsgesetz covers "Feststellung einer Krise", coordination and crisis preparation (§ 1) `86297ee5`; in force 1 Jan 2024 `60aef906`.
- Police drones moved into one unit: "Mit 1. Juli 2022 wurde schließlich die Abteilung II/DSE/4-Flugpolizei offiziell" in charge of drone matters; the Referat II/DSE/4.3 "Unbemannter Flugbetrieb" was set up in 2025 `33c76f87`.
- Procurement: the Vergaberechtsgesetz 2026 (BGBl. I Nr. 8/2026) wrote the direct-award limits into the BVergG from 1 Mar 2026 `869540d2`, `0308162f`. New EU thresholds from 1 Jan 2026 `6e0cd6d8`.
- Drone law: § 145 LFG (call-out flights) in a new version from 1 Sep 2026 `af687cd2`; § 24f and § 24j LFG in new versions from 1 Oct 2026 (BGBl. I Nr. 80/2026) `302d3d75`, `bb739142`.
- Kärnten has a new fire law, "Kärntner Feuerwehrgesetz 2021" ⚠ (title from the RIS data feed only, not saved).
- Police: no change to the Landespolizeidirektion structure found in the last 5 years ⚠.

### A4. EU, EEA or neither, and which EU rules apply
- EU member: members of the European Parliament are elected in Austria (Art. 23a B-VG) `542e9d42`. EU thresholds apply through § 12 BVergG `6e0cd6d8`; TED carries Austrian notices `be5751c0`.
- EU drone rules (VO (EU) 2019/947) apply to fire, rescue, disaster relief and customs drones by Austria's own choice under Art. 2 Abs. 6 VO (EU) 2018/1139 (§ 24j LFG) `bb739142`; police and military drones stay national `c60ff33f` (block F).

## B. The accounts, per segment
### National bodies
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | Bundesminister für Inneres is "Oberste Sicherheitsbehörde"; under him the Landespolizeidirektionen, then the Bezirksverwaltungsbehörden (§ 4 SPG) | BMI and LPD buy ⚠; federal units must call off BBG contracts (block E) | `56ed7aff`, `c9135aff` |
| Police per Land | "Für jedes Bundesland besteht eine Landespolizeidirektion" with its seat in the Land capital (§ 7 SPG): 9 LPD | Each LPD has a budget office and a "Logistikabteilung (LA)" for vehicles, weapons, IT and buildings (LPD OÖ) | `97ca2a51`, `87e7fcfd` |
| Police locally | Bezirks- and Stadtpolizeikommanden over the Polizeiinspektionen; the LPD is also first-instance authority in named cities (e.g. Graz, Innsbruck, Linz) | Units, not buyers ⚠ | `87e7fcfd`, `a1cd0264`, `cb81c7ce` |
| Municipal police | Gemeindewachkörper (§ 9 SPG) | Bought by the Gemeinde ⚠; count not found ⚠ | `cb81c7ce` |
| Police air and drones | Flugpolizei, Abteilung II/DSE/4 in the Direktion für Spezialeinheiten; runs helicopters, trains the "behördlichen Drohnenpilot" nationwide; Referat II/DSE/4.3 "Unbemannter Flugbetrieb" steers BMI drones | Inside BMI | `1b58ff08`, `33c76f87` |
| Border guard | No separate force; border and aliens policing is an LPD department ("Fremden- und Grenzpolizeiliche Abteilung") | See police | `87e7fcfd` |
| Coast guard | None (landlocked) ⚠; lake and river police not checked ⚠ | | |
| Customs | Zollamt Österreich, Conrad von Hötzendorf-Straße 14-18, 8010 Graz | One office under the BMF ⚠ | `95867579` |
| Prisons | "29 Justizanstalten samt deren 12 Außenstellen", on average 8,800 people held | Under the Justice ministry ⚠ (who buys not read) | `1df8a84c` |
| Military police | Militärpolizei, "ein Spezialverband des Bundesheeres", for all of Austria | Bundesheer buys ⚠ | `7e3532c9` |
| Gendarmerie | None today ⚠ (merged into the police in 2005; not on a saved page) | | |
| Army | Bundesheer; drone buys reviewed by the Rechnungshof (block I) | Defence ministry | `64ba6e8a` |
| Civil protection | Bund: crisis coordination under the B-KSG `86297ee5`; Länder: own disaster laws ⚠ (titles from the data feed, not saved) | | `86297ee5` |
| Air rescue | Christophorus Flugrettungsverein (ÖAMTC), "auf achtzehn Standorten Notarzthubschrauber" | Private association | `7ed4a59c` |
| Airports, ports | ⚠ not reached (Wien, Graz, Linz, Salzburg, Innsbruck, Klagenfurt airports; Danube ports) | Utilities buyers (block E) | |
| Forests | Österreichische Bundesforste ⚠ (site reachable, not saved) | | |

### Fire and rescue
- Counts for 2025 (ÖBFV with the Land associations): "4.438 Freiwillige Feuerwehren", 6 Berufsfeuerwehren, 308 Betriebsfeuerwehren, 4,752 in all `e741e491`.
  - Per Land: Niederösterreich 1,676; Oberösterreich 905; Steiermark 767; Kärnten 427; Tirol 356; Burgenland 314; Vorarlberg 143; Salzburg 124; Wien 40 `e741e491`.
  - Career services: Wien, Linz, Innsbruck, Salzburg, Klagenfurt, Graz `e741e491`.
  - About 99% of members serve as volunteers `e741e491`.
- **Who is the legal buyer.** It differs by Land:
  - Steiermark: a newly formed Freiwillige Feuerwehr gets "die Rechtspersönlichkeit einer Körperschaft öffentlichen Rechts" (§ 5 StFWG), so each FF is its own legal person `96e15d4b`.
  - Tirol: the Gemeinde buys and keeps the equipment of the fire services and bears the costs (§ 26 LFG 2001) `a8d96a1d`.
  - Oberösterreich: Betriebsfeuerwehren are public corporations under the Gemeinde's supervision (§ 32 Oö. FWG 2015) ⚠ (read through the data feed, not saved); FF status not read ⚠. Drones of the OÖ base system are "übernommen und als Stützpunkt betrieben", and the Stützpunktfeuerwehr pays the running costs `7ce1a0c4`.
- **Land fire associations** are public corporations: NÖ Landesfeuerwehrverband, "eine Körperschaft öffentlichen Rechtes", with service supervision over the fire services (§ 50 NÖ FG 2015) `5a457b9a`; Landesfeuerwehrverband Steiermark, a Körperschaft öffentlichen Rechts (§ 18 StFWG) `047fb21a`. They run the drone base systems in OÖ and Steiermark `e8f070dd`, `f8e97690`.
- National: the ÖBFV has a working group for "BOS-Einsatzdrohnen" and publishes forms and a FAQ "Fragen zur Entscheidungsfindung Drohnenankauf" `1e89e4ff`.
- **Ambulance and EMS.** The Austrian Red Cross has "9 Landesverbänden" and "133 Bezirksstellen"; the Landesverbände have "eigener Rechtspersönlichkeit und Finanzhoheit" `30e69e6e`. So the Land Red Cross is the buyer, not the Bezirksstelle ⚠ (our reading).
  - Land rescue laws (Kärnten, NÖ, Tirol) ⚠ titles only; Samariterbund: site blocked our fetch (HTTP `403`) ⚠; Wien's municipal ambulance service ⚠ not reached.
- **Mountain and water rescue.** Bergrettung: "mehr als 13.000 engagierten Freiwilligen" (DJI press release) `ce1bc8ea`; bergrettung.at did not answer ⚠. Wasserrettung: saved page has no structure text ⚠.
- **No national register** of fire services, rescue stations or police stations was found; counts come from the associations `e741e491`, `30e69e6e` ⚠.

### What counts as an account
- The BMI (Flugpolizei, Referat Unbemannter Flugbetrieb) and the 9 LPD `33c76f87`, `97ca2a51`.
- The 9 Land fire associations as drone programme owners `5a457b9a`, `047fb21a`, `e8f070dd`.
- Each Freiwillige Feuerwehr where it is a legal person (Steiermark) `96e15d4b`; the Gemeinde where it buys fire equipment (Tirol) `a8d96a1d`; 2,092 Gemeinden in all `b5bc138b`. Other Länder ⚠ to check one by one.
- The 6 Berufsfeuerwehren `e741e491`.
- The 9 Red Cross Landesverbände `30e69e6e`; the Bergrettung `ce1bc8ea`.
- Zollamt Österreich `95867579`; Bundesheer and Militärpolizei `7e3532c9`; Justice ministry for prisons `1df8a84c`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police (federal)
1. Need: since 2018 trials in Wien and other LPD; "Nach einer Evaluation im Jahr 2020 folgte 2021 die großflächige Beschaffung moderner Drohnensysteme" `33c76f87`.
2. Owner of the drone matter: Abteilung II/DSE/4 Flugpolizei since 1 Jul 2022; the Referat "Unbemannter Flugbetrieb" since 2025 handles "zentrale Steuerung, Koordination und strategische Führung des BMI-Drohnenwesens" `33c76f87`.
3. Budget: federal budget adopted by the Nationalrat; the draft is due "spätestens zehn Wochen vor Beginn" of the financial year (Art. 51 (3) B-VG) `ce7c8efd`. Each LPD has a budget office and an investment planning unit `87e7fcfd`.
4. Signing: BMI or LPD ⚠ (internal delegation not found). Federal units must buy what BBG contracts offer (§ 4 (2) BB-GmbH-Gesetz) `c9135aff`.
5. Every police drone needs a "Betriebsbewilligung, die von der Austro-Control auf Antrag mittels Bescheids erteilt wird"; every flight is approved internally and reported to Austro Control `33c76f87`.
6. Own plans: counter-drone (Cobra), not DFR `41465351`, `33c76f87`. No police dock plan found ⚠.

### Fire (Land and Gemeinde)
1. Need: the fire service command; in OÖ the Land fire association drives the drone programme `e8f070dd`.
2. Decision: the Gemeinderat. OÖ fire association grants need "ein Auszug des Protokolls des diesbezüglichen Gemeinderatsbeschlusses" (for vehicles) `5f91fb2d`. Michelhausen's Gemeinderat voted its 4,000 EUR share for a drone "einstimmig" `e7f84b7d`.
3. Budget: the Gemeinde Voranschlag. NÖ: the mayor drafts it "spätestens sechs Wochen vor Beginn des Finanzjahres", it is on public view for two weeks, and the Gemeinderat adopts it with the medium-term plan (§ 73 NÖ GO) `8e14f6a3`.
4. Signing limits (three Länder):

   | Land | Mayor | Gemeindevorstand | Gemeinderat | Proof |
   | --- | --- | --- | --- | --- |
   | Oberösterreich | Awards up to 0.05% of "Einzahlungen der laufenden Geschäftstätigkeit", at least 2,000 EUR | Between 0.05% and at most 1% | Above | `c48d29dc`, `f2d553d9` |
   | Niederösterreich | ⚠ not read | Within the budget up to 0.5% of the "Erträge des Ergebnisvoranschlages", at most 100,000 EUR | Above that limit (§ 35) | `3c235cd6`, `0036e982` |
   | Steiermark | ⚠ § 45 not read | Only if the Gemeinderat delegates by ordinance: awards from 1% up to 3% of revenue | Otherwise | `f0d508e4` |

   - So in a typical small Gemeinde a 10,000 to 30,000 EUR drone goes to the Gemeindevorstand or Gemeinderat, not the mayor alone ⚠ (our reading; depends on budget size).
5. Supervision: the Land as Gemeindeaufsicht ⚠; the Tirol Gemeinderat checks the use of fire funds (§ 26 LFG 2001) `a8d96a1d`; the NÖ Landesfeuerwehrverband supervises the fire services (§ 50) `5a457b9a`.
6. Shared bodies: the Land fire association buys for bases. OÖ: Land and association put 320,000 EUR into drones; "Jeder Bezirk erhält als Grundausstattung eine kleine Drohne" `e8f070dd`. Steiermark: 17 more drones in the association's base system `f8e97690`.
7. Native names: Gemeinderat (council), Gemeindevorstand (executive board), Bürgermeister (mayor), Voranschlag (budget), Gemeinderatsbeschluss (council decision), Landesfeuerwehrverband (Land fire association), Stützpunktfeuerwehr (base fire service) `c48d29dc`, `3c235cd6`, `5f91fb2d`, `5a457b9a`, `7ce1a0c4`.
8. Real example: FF Michelhausen, DJI Matrice 4TD, about 10,000 EUR, 4,000 EUR from the Gemeinde by council vote, July 2026 (news) `e7f84b7d`.
9. Typical limit: see the table; NÖ caps the board at 100,000 EUR `3c235cd6`.

### Rescue, mountain rescue, prisons, customs, army
- ⚠ No buying chain read. Red Cross drones follow the ÖRK rule (block F) `7483e3a6`; the Bergrettung's DJI drones come from a DJI press release, buyer not named `ce1bc8ea`.

### National drone plans (C10)
- National "Drohnenschutz-Strategie" (Nationalrat resolution of 20 Nov 2025), due in 2026; counter-drone, not DFR `41465351`. No national fire or police dock plan found ⚠.

### Champions and where they speak (C11)
- Titles only (no names kept here): head of the Referat "Unbemannter Flugbetrieb" in the DSE `33c76f87`; Landes-Feuerwehrkommandant and Landesbranddirektor in OÖ `e8f070dd`; the ÖBFV working group on BOS drones `1e89e4ff`; Abteilungsleiterin of the Vienna police drone unit `ba8b721c`.
- Where they speak: the BMI "Drohnensymposium" with EKO Cobra and Frequentis on the panel (2026) `d488654a`; Wiener Sicherheitsfest (Oct 2025) `e6df3bd7`.

## D. How the money flows
1. **Sources.**
   - Gemeinden: own taxes; the Feuerschutzsteuer and others are "Ausschließliche Landes(Gemeinde)abgaben" (§ 16 FAG 2024) `8548c4e6`. Shares of federal taxes under the FAG 2024 ⚠ (not read in detail).
   - Fire: the Feuerschutzsteuer is 8% ("8 vH") of fire insurance premiums `4eebf8a3`, split among the Länder by a fixed key (e.g. Burgenland 3.156%) and paid quarterly (§ 20 FAG 2024) `9fcc8849`. Tirol puts it into the Landes-Feuerwehrfonds, run by the Land government, for grants to Gemeinden, the fire association and equipment (§ 29) `0af7acbf`.
   - Katastrophenfonds: 8.89% "zur Beschaffung von Einsatzgeräten der Feuerwehren durch die Länder", by population (§ 3 KatFG) `d2477bbc`; also up to 3,634,000 EUR a year for the warning and alarm system `d2477bbc`. OÖ's 2022 base programme, all equipment incl. drones, had "über 3,8 Millionen Euro" from the Katastrophenschutz-Fonds `b903c62f`.
   - Police, army, customs, prisons: federal budget `ce7c8efd`.
   - Red Cross Landesverbände: own budgets ("Finanzhoheit") `30e69e6e`; Land and Gemeinde rescue payments ⚠.
2. **Budget calendar.** Bund: draft at the latest ten weeks before the year (Art. 51 (3) B-VG), so by about 22 October ⚠ (our arithmetic) `ce7c8efd`. Gemeinden (NÖ): draft six weeks before the year, adopted by the Gemeinderat (§ 73) `8e14f6a3`. Land budgets ⚠ not read. Buying moments: autumn budget sessions, then grant calls.
3. **Budget line.** Gemeinde: investments shown with the budget; loan and leasing totals are adopted with it (§ 73 NÖ GO) `8e14f6a3`. So a dock can be financed by leasing if the council adopts it ⚠ (our reading).
4. **Grants.**
   - NÖ Land guideline of 6 Aug 2024 (§ 42 NÖ FG 2015): grants for vehicles, "Geräten und Ausrüstungsgegenständen" for FF within the Land budget; for vehicles the Gemeinde carries at least 50% `4837f6be`. Whether drones count ⚠.
   - OÖ fire association guideline (FF): percentage grants per item, e.g. "Grundförderung im Ausmaß von 10% der Normkosten", at most 50% of cost `5f91fb2d`. No drone line found ⚠.
   - Steiermark: 25 million EUR over five years for the Land fire association, including 17 drones (21 Jun 2024) `f8e97690`.
   - KIRAS (federal security research programme, at the BMF): projects need end users such as police, fire services, military `744c124b`. A route for a DFR pilot ⚠.
   - EU funds (ISF, BMVI, UCPM, Interreg, Horizon): not checked ⚠.
5. **Free or provider-funded models.** BBG Los 4 buys "Drohnen-Dienstleistungen" (drone services) `be5751c0`; the calling-off body pays ⚠. No vendor-funded network found ⚠.
6. **Where published.** Federal budget and RIS laws `ce7c8efd`; Gemeinde budgets go on public view (§ 73) `8e14f6a3`; grant rules on noe.gv.at and ooelfv.at `4837f6be`, `5f91fb2d`; transparenzportal.gv.at holds grant rules ⚠ (search result only).

## E. Buying routes and money bands
1. **Law.** Bundesvergabegesetz 2018 (BVergG 2018), BGBl. I Nr. 65/2018, last changed by BGBl. I Nr. 8/2026 `869540d2`. Defence and security: BVergG Verteidigung und Sicherheit 2012 ⚠ (data feed only, not read). BBG: BB-GmbH-Gesetz and its goods ordinance `206ec09c`, `7a3d180d`.
2. **Small-purchase limit (Direktvergabe, § 46, in force 1 Mar 2026).**
   - Works below 200,000 EUR; supplies and services below the § 12 (1) Z 1 amount `869540d2`, which is 140,000 EUR from 1 Jan 2026 `6e0cd6d8`, `0308162f`.
   - Above 50,000 EUR the buyer "hat sich ... um die Einholung von zumindest drei Angeboten oder unverbindlichen Preisauskünften zu bemühen" `869540d2`.
   - This replaced the temporary Schwellenwerteverordnung, whose contents "finden sich nun direkt im Bundesvergabegesetz" `0308162f`. Its earlier 100,000 EUR limit is not on a saved page ⚠.
   - Municipal signing rules sit on top (block C) `c48d29dc`, `3c235cd6`.
3. **Bands above.**

   | Band (supplies, services) | Procedure | Publication | Proof |
   | --- | --- | --- | --- |
   | Below 140,000 | Direktvergabe | None needed; federal buyers publish awards from 50,000 EUR (§ 66) | `869540d2`, `6e0cd6d8`, `94259d01` |
   | Below 140,000 | Direktvergabe mit vorheriger Bekanntmachung (§ 47) | Austrian notice as open data (§ 64) | `7e566f5e`, `6e0cd6d8`, `722ba04f` |
   | Below the EU threshold | Verhandlungsverfahren mit vorheriger Bekanntmachung; without notice only for a bargain (§ 44) | § 64 | `4be9117b`, `722ba04f` |
   | EU thresholds from 1 Jan 2026 | Open, restricted, negotiated (EU) | TED | `6e0cd6d8` |

   - EU thresholds 2026: 140,000 EUR for central bodies, 216,000 EUR for all other public buyers, 5,404,000 EUR for works `6e0cd6d8`.
   - Works without notice: up to 2,000,000 EUR (§ 43) `4fa5a054`.
4. **Utilities and defence.** Utilities (Sektorenauftraggeber: airports, energy): EU threshold for supplies and services 432,000 EUR from 1 Jan 2026 `3a821e20`; utilities direct award with prior notice (§ 214) `82cbf7ba`; plain utilities direct award (§ 213) `3d28dd7e` ⚠ amounts not checked. Defence: BVergGVS 2012 ⚠; the BBG duty does not cover defence goods or buys needing "besondere Sicherheitsmaßnahmen" (§ 3 (1) BB-GmbH-Gesetz) `206ec09c`.
5. **Frameworks and central purchasing.**
   - BBG buys for the Bund and "ist berechtigt, auch im Namen und auf Rechnung von Ländern, Gemeinden und Gemeindeverbänden" to run procedures (§ 3 (3)) `206ec09c`. Federal units must use BBG contracts unless urgent, cheaper elsewhere or at least 50% privately funded (§ 4 (2)) `c9135aff`.
   - **BBG drone framework 2801.04711** `be5751c0`, `386cf3b8`:
     - Los 1: drones up to 25 kg with all services.
     - Los 2: "Drohnen-Hangar-Systeme für automatisierte Flugeinsätze" (docks), with consulting, planning, installation, maintenance and repair.
     - Los 3: heavy-lift drones above 25 kg.
     - Los 4: drone services.
     - Estimated value 40,000,000 EUR; tender deadline 21 Jul 2025; concluded 26 Aug 2025; winners BLADESCAPE Airborne Services, Globe Flight, Immotech OP, Skyability.
     - Lot per winner, ceiling per lot, end date: ⚠ not on saved pages. Call-offs run through the BBG e-Shop (e-shop.gv.at) ⚠ (a JavaScript app, not saved).
   - Earlier BBG drone framework ("Non-piloted aircraft", CPV 34711200): notice 17 Mar 2021, award 9 Jul 2021 `fde43765`, `df7d4465`. Its GZ (2801.03708, from a search result), lots and winners are not in the saved TED fields ⚠.
   - Dronetech Austria says on Facebook (20 Apr 2026) it holds the BBG framework "im Los 4" ⚠ (not saved). Dronetech is "a company of Immotech OP GmbH" `ceed22c9`, one of the four winners `386cf3b8`.
6. **Joint buying.** Gemeindeverbände by agreement (Art. 116a B-VG) `0d9dbad6`; Land fire associations buying for bases `e8f070dd`, `f8e97690`; BBG buying for Länder and Gemeinden `206ec09c`.
7. **Rental, leasing, drone as a service.** BBG Los 4 covers drone services `be5751c0`. NÖ Gemeinden adopt leasing totals with the budget `8e14f6a3`.
8. **Innovation procurement.** Innovationspartnerschaft (§ 118 ff. BVergG) `8293fcfd`; KIRAS research projects with end users `744c124b`. No drone innovation partnership found ⚠.
9. **Gifts and donations.** For federal bodies, buys at least 50% funded by private money, or made to meet the conditions of a gift, are exempt from the BBG duty (§ 4 (2)) `c9135aff`. Gemeinde gift rules ⚠ not read.
10. **Urgency and single supplier.** BBG duty lifted for urgent needs from unforeseeable events (§ 4 (2)) `c9135aff`. BVergG urgency and single-supplier grounds (§§ 35 to 37) ⚠ not read.
11. **Changes in the last 24 months.** Vergaberechtsgesetz 2026, most of it in force 1 Mar 2026 `0308162f`, § 46 in force 1 Mar 2026 `869540d2`; new EU thresholds 1 Jan 2026 `6e0cd6d8`; §§ 64 and 66 in new versions from 1 Oct 2026 `722ba04f`, `94259d01`. Pending bills ⚠ not checked.
12. **Complaints.** The Bundesverwaltungsgericht reviews federal awards (§ 334) `72a55eea`; the Landesverwaltungsgerichte for Land and Gemeinde buyers ⚠ (Land review laws not read).

## F. Permissions to fly drones and docks
1. **State aircraft: police yes, fire and rescue no.**
   - The EU basic regulation leaves out military, customs, police, SAR and firefighting drones (Art. 2 (3) (a) VO (EU) 2018/1139) ⚠ (EU text not saved). "Gemäß Art. 2 Abs. 6 der Verordnung ... (EU) 2018/1139" Austria applies the EU drone rules "insoweit die unbemannten Luftfahrzeugsysteme für den Such- und Rettungsdienst, im Dienste der Brandbekämpfung und der Katastrophenhilfe sowie für Tätigkeiten oder Dienste für das Zollamt Österreich und das Amt für Betrugsbekämpfung eingesetzt werden" (§ 24j LFG, in force 1 Oct 2026, out of force 30 Mar 2027) `bb739142`. What replaces it on 31 Mar 2027 ⚠.
   - Austro Control's guidance: "Somit fallen uLFZ für Tätigkeiten oder Dienste für das Militär und die Polizei nicht unter das europäische Regulativ für uLFZ und es sind weiterhin die nationalen Regelungen anwendbar" (LBTH Nr. 67, Rev. 5) `c60ff33f`.
   - The fire services' model rule dates the opt-in to "Novelle BGBl. I Nr. 135/2020 zum Luftfahrtgesetz" (ÖBFV Info E-35, version 2.0, 10.03.2025) `aee98f85`.
   - **So:** fire brigades, Red Cross and customs fly under EU 2019/947 (Open, Specific) `aee98f85`, `bb739142`; so does the Bergrettung ⚠ (our reading: it is a Such- und Rettungsdienst). Police (and the Bundesheer) fly under national LFG rules: a Klasse 1 drone needs a "Bewilligung der Austro Control GmbH" (§ 24f (2) LFG; § 24f (1) leaves out drones "im Militärdienst") `302d3d75`.
   - **Call-out flights (Einsatzflüge), § 145 (1) LFG:** "unbemannte Luftfahrzeuge, die im Dienste des Bundes im Bereich der Sicherheitsverwaltung, der Kriminalpolizei, des Zivil- und Katastrophenschutzes, der Verkehrsbeobachtung, des Such- und Rettungsdienstes (SAR) sowie der Bundesfinanzverwaltung" are exempt from §§ 3, 4, 24j (2) and 124 where the mission needs it; flights are reported "unverzüglich der nächstgelegenen Flugsicherungsstelle" (Abs. 3); in force 1 Sep 2026 `af687cd2`. ⚠ Only federal bodies ("des Bundes") are named; whether Land or municipal fire brigades fall under it is not stated.
2. **Registration:** fire drones must be registered, marked and insured ("Registrierungs-, Kennzeichnungs- und Versicherungspflicht") `aee98f85`. The registration authority gives register data on request to "Organen des Bundes, der Länder und der Gemeinden" (§ 24j (8) LFG) `bb739142`. The register is not public ⚠.
3. **Operator approval and training:**
   - Fire: pilots aged 18 or over with ÖBFV training, the ÖBFV "BOS-UAS" standard, EASA A1/A3 and A2, Land approval, base training and three flights in the last 90 days `aee98f85`. Oberösterreich's guideline ("Beschlossen am 30.06.2026 Gültig ab 01.07.2026", 2nd edition) sets the same frame `7ce1a0c4`.
   - ÖBFV offers a model approval (Muster-Zulassung) in the Specific category, agreed with Austro Control `aee98f85`. Red Cross: its own rule ("Version 1.0 vom 20.10.2022") `7483e3a6`.
   - Police: more than 600 trained UAS operators `33c76f87`; training "in mehreren Modulen" `41465351`; in Vienna 26 pilots `ba8b721c`.
4. **BVLOS and docks:**
   - Fire: "Jeglicher Betrieb außerhalb der Sichtweite bedarf einer äußerst sorgfältigen Bewertung der bestehenden Risiken" and an approval in the Specific category `aee98f85`. Red Cross: BVLOS sits in Specific `7483e3a6`.
   - No Austrian rule names docks, drone-in-a-box or hangars ⚠. The only dock-type approval found is civil: ÖBB-Infrastruktur flies "ohne direkten Sichtkontakt" from "Drohnengaragen", with Frequentis, "mit Unterstützung von Austro Control" (28 Nov 2023) `da604309`. ASFINAG flew BVLOS from the Ried im Innkreis motorway depot after "a necessary and very comprehensive special SORA risk analysis" (25 May 2023, fixed-wing, no dock) `ceed22c9`.
   - Police BVLOS: no rule or permit seen ⚠.
5. **Airspace:** "Polizeiliche Drohnenflüge werden der ACG GmbH durch Anmeldung im UTM (Unmanned Traffic-Management) bekannt gegeben" `41465351`. Vienna police: "Jeder Flug muss jedoch intern genehmigt und dann zuvor der Austro Control gemeldet werden"; they hold an "Ausnahmegenehmigung" for the city `ba8b721c`. The Dronespace app was not saved ⚠.
6. **Camera and privacy:** police drones fly on the Sicherheitspolizeigesetz or the Strafprozessordnung ("§ 2 SPG, § 18 StPO") `33c76f87`. § 54 (4) to (5) SPG sets when "Bild- und Tonaufzeichnungsgeräten" may be used, e.g. at a "Zusammenkunft zahlreicher Menschen" `28b1bf75`. There is no drone-specific police law; epicenter.works criticised this in 2019 ("Anstatt durch ein Gesetz zur Verwendung von Drohnen ermächtigt zu werden") `2dfeee45`. § 24l LFG ("Persönlichkeitsrechte und Datenschutz"): a drone permit does not free operators from protecting third parties' rights under the GDPR `05907916`. Datenschutzbehörde guidance not found ⚠. No municipal camera permission found ⚠.
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** Austro Control approves Klasse 1 and Specific flights `302d3d75`, `c60ff33f`. Examples: ÖBB `da604309`, ASFINAG `ceed22c9`.
9. **Public records:** parliamentary answers `41465351`, `e95faa75`; Rechnungshof reports `64ba6e8a`. No public permit list from Austro Control found ⚠.
10. **Dock permit time in practice:** unknown ⚠. ÖBB presented its permit on 28 Nov 2023 `da604309`; when it applied is not on the page ⚠.
11. **Policy on Chinese drones (DJI): none found.**
    - No law, ministry guidance or political decision against DJI was found. The interior ministry's answer of 17 Apr 2026 on the drone strategy names no maker and no origin rule `41465351`. The 2026 "Drohnenschutz-Strategie" may bring one; it is about counter-drone work `41465351`.
    - Public bodies buy DJI: Oberösterreich's fire federation chose "Produkte der Fa. DJI ... welche über die BBG angeboten werden" `7ce1a0c4`; Vienna police flew the "DJI Phantom 4 Pro+" (2019) `99e1b360`; the Bergrettung uses the "DJI Matrice 4T" (DJI's own release) `ce1bc8ea`.
    - Not saved: a derstandard.at article of 14 Oct 2020 whose search snippet says the interior ministry's DJI drones send no data abroad (consent wall) ⚠; Bundesheer and defence ministry DJI rules ⚠.
    - **So a DJI lead is possible in Austria today.** Recheck when the 2026 strategy is published.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "Security Check" means the robots.txt call itself got a bot check page (HTTP `503`); we never solve it.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | ogd.ris.bka.gv.at PDFs via data.bka.gv.at API (B-VG, SPG, fire laws, Gemeindeordnungen) | Bundeskanzleramt (RIS) | Federal and Land law, consolidated, with in-force dates | Free | ogd and www.ris: Security Check (`503`); data.bka.gv.at: `Disallow: /` for all | Documented open data API v2.6; PDF per section | `bb739142`, `af687cd2`, `96e15d4b` | Proof pages | None |
| 1 | Accounts | statistik.at | Statistik Austria | Gemeinden and Bezirke counts, lists | Free | Blocks search only | Open data downloads | `b5bc138b` (no drone) | Universe import | None |
| 1 | Accounts | bundesfeuerwehrverband.at; roteskreuz.at; polizei.gv.at; bundesheer.at; justiz.gv.at; bmf.gv.at; oeamtc.at | ÖBFV; ÖRK; BMI; BMLV; BMJ; BMF; ÖAMTC | Fire counts, Red Cross structure, LPD units, Militärpolizei, prisons, customs, air rescue | Free | ÖBFV WordPress default plus `/uploads/*.pdf$`; roteskreuz allows all but intranet; **polizei.gv.at forbids Anthropic-ai and Claude-Web** (others: admin, api, search); bundesheer and justiz allow all; bmf blocks search and portal paths; oeamtc allows all | PDF statistics | `e741e491`, `30e69e6e`, `87e7fcfd`, `7e3532c9`, `1df8a84c`, `95867579`, `7ed4a59c` | Universe import; proof pages | None |
| 2 | Decisions | Gemeinderat minutes; municipal news | Gemeinden | Council votes on fire drones | Free ⚠ | Not checked ⚠ | ⚠ | `e7f84b7d` (news on a vote) | Saved search ⚠ | None |
| 3 | Tenders | TED (ted.europa.eu), buyer country AUT | EU Publications Office | EU notices; BBG drone frameworks 2021 and 2025 | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `be5751c0`, `386cf3b8`, `fde43765`, `df7d4465` | Tender connector | None |
| 3 | Tenders | bbg.vergabeportal.at (ANKÖ platform); ankoe.at; auftrag.at | BBG; ANKÖ; auftrag.at | BBG tender documents and lot holders; Austrian notices | Free ⚠ (documents may need a login) | **bbg.vergabeportal.at and ankoe.at forbid anthropic-ai, ClaudeBot, Claude-Web**, crawl-delay 5, `Content-Signal: ai-train=no, search=yes, ai-input=no`; auftrag.at allows all | None seen ⚠ | none saved (JavaScript app) | Manual | ⚠ Login for tender documents |
| 3 | Call-offs | e-shop.gv.at (BBG e-Shop); bbg.gv.at | BBG | Framework catalogue, contract partners, prices | Login | e-shop: no robots file (`404`); bbg.gv.at TYPO3 default, tender list and search blocked | None | none saved | Manual | **Login** (a public buyer's account) |
| 3 | Complaints | Bundesverwaltungsgericht decisions in RIS (Judikatur) | RIS | Award reviews | Free | As row 1 | RIS API | none searched ⚠ | Saved search ⚠ | None |
| 4 | Budget | RIS (B-VG Art. 51, Gemeindeordnungen); Gemeinde budgets | Bund; Gemeinden | Budget rules; Voranschläge on public view | Free | As row 1 | API | `ce7c8efd`, `8e14f6a3` | Proof pages | ⚠ Budget line items |
| 5 | Grants | noe.gv.at; ooelfv.at; news.steiermark.at; land-oberoesterreich.gv.at; bmf.gv.at (KIRAS); ffg.at | Länder; fire associations; BMF; FFG | Fire grant rules, drone base funding, security research | Free | noe.gv.at sitemap line only; ooelfv.at blocks `/typo3/` and forms; news.steiermark blocks some named bots and app paths; land-oberoesterreich allows all; **ffg.at forbids ClaudeBot, anthropic-ai, Claude-Web** (`Content-Signal: search=yes,ai-train=no,use=reference`) | PDF | `4837f6be`, `5f91fb2d`, `f8e97690`, `e8f070dd`, `744c124b` | Saved search | None |
| 6 | Permission | RIS (LFG); dronespace.at; austrocontrol.at | BKA; Austro Control | Drone law, LBTH 67, Dronespace map | Free | RIS as row 1; **dronespace.at and austrocontrol.at answer `REQUEST-BLOCKED`** (HTTP `599`) to curl | PDF | `bb739142`, `af687cd2`, `302d3d75`, `c60ff33f` | Proof pages | None |
| 6 | Permission | Fire and rescue drone rules: bundesfeuerwehrverband.at; ooelfv.at; roteskreuz.at | ÖBFV; OÖ LFV; ÖRK | Model rules, Land guideline, Red Cross rule | Free | As rows 1 and 5 | PDF | `aee98f85`, `7ce1a0c4`, `7483e3a6` | Proof pages | None |
| 7 | Privacy | RIS (SPG § 54, LFG § 24l); dsb.gv.at; epicenter.works | BKA; Datenschutzbehörde | Police camera rules; privacy rulings | Free | dsb.gv.at blocks privacy subpages only | RIS API | `28b1bf75`, `05907916`, `2dfeee45` | Saved search ⚠ | None |
| 8 | Parliament | parlament.gv.at (Anfragebeantwortungen) | Parlament | Questions and answers, PDFs | Free | Blocks a long list of named documents only | PDF per answer | `41465351`, `e95faa75` | Saved search | None |
| 8 | Audit | rechnungshof.gv.at | Rechnungshof | Audit reports (Bundesheer drones 2020) | Free | No robots file (`404`) | PDF | `64ba6e8a` | Saved search | None |
| 9 | Training | bundesfeuerwehrverband.at; ooelfv.at; bmi.gv.at (Flugpolizei) | ÖBFV; OÖ LFV; BMI | BOS-UAS standard, pilot training | Free | **bmi.gv.at forbids Anthropic-ai and Claude-Web**; others as rows 1 and 5 | PDF | `aee98f85`, `bbfce7bc`, `1b58ff08` | Proof pages | None |
| 10 | Events | bmi.gv.at magazine; aviation.direct; militaeraktuell.at | BMI; trade press | Drohnensymposium, Wiener Sicherheitsfest, Dronevation fair | Free | bmi as row 9; aviation.direct blocks named SEO bots only; **militaeraktuell.at forbids ClaudeBot, anthropic-ai, Claude-Web** | PDF magazine | `d488654a`, `e6df3bd7` | Event pages | None |
| 11 | News | wien.orf.at; vienna.at; salzburg24.at; austria.com; wko.at; derstandard.at; tips.at; Google News | ORF; Russmedia; Salzburg24; WKO; Der Standard | Police, fire and rescue drone stories | Free | **wien.orf.at forbids anthropic-ai, Claude-Web, ClaudeBot**; **vienna.at and salzburg24.at forbid ClaudeBot**; austria.com allows all incl. ClaudeBot; wko.at blocks sitemap paths; **derstandard.at forbids anthropic-ai, ClaudeBot, Claude-Web**; tips.at `403` to curl; **news.google.com forbids anthropic-ai, ClaudeBot, Claude-Web** | Google News RSS | `76714efb`, `99e1b360`, `ba8b721c`, `2dfeee45`, `e7f84b7d`, `d52d2073` | Saved search; Google News | None |
| 11 | News | bmi.gv.at magazine; land-oberoesterreich.gv.at; news.steiermark.at | BMI; Länder | Official news on police and fire drones | Free | As rows 5 and 9 | ⚠ RSS not checked | `33c76f87`, `e8f070dd`, `f8e97690` | Newsroom feed ⚠ | None |
| 12 | Dealers | BBG framework winners (BLADESCAPE, Globe Flight, Immotech OP, Skyability); DJI dealer sites | Companies | DJI sales to public bodies | Free ⚠ | Not checked ⚠ | ⚠ | `386cf3b8` (names only) | Saved search ⚠ | ⚠ |
| 13 | Competitors | frequentis.com; unmannedairspace.info; prnewswire.com | Frequentis; trade press; DJI release | ÖBB drone garages; ASFINAG BVLOS; Bergrettung DJI | Free | frequentis Drupal default; unmannedairspace WordPress default; prnewswire blocks template paths | None | `da604309`, `ceed22c9`, `ce1bc8ea` | Lead only | None |
| 14 | Job ads | **not searched** ⚠ (candidates: karriere.gv.at, police and fire association pages) | | | Free | ⚠ | ⚠ | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages (derstandard, tips.at) | Free | No answer to curl in 30 s | Wayback API | none used | Fallback in the collectors | None |

Other hosts checked: jusline.at allows all (copies of law text, not cited); bergrettung.at gave no answer; samariterbund.net allows only a positive list (`*` gets `Disallow: /`; Claude-SearchBot and Claude-User allowed, ClaudeBot forbidden); wasserrettung.at Joomla default; transparenzportal.gv.at and e-shop.gv.at have no robots file (`404`); usp.gv.at blocks login and search paths.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** German, Austrian pages only.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): `AT` maps to the German list (drone: Drohne, Drohnen, UAV, unbemannte; dock: Drohnenstation, Dock, Ersthelfer, First Responder, Drohnenhangar). Drohne and Drohnen appear on many AT pages `33c76f87`, `e8f070dd`. **None of the five German dock words appears on any saved Austrian page** (searched across every saved AT page). The Austrian dock words are different: Drohnen-Hangar-Systeme (BBG), Drohnengaragen (ÖBB), Drohnen-Andockstationen (Bergrettung), below. Matrice 4TD is already in `VENDOR_WORDS`.

1. **Drone:** Drohne, Drohnen `ba8b721c`; Einsatzdrohne `e7f84b7d`; Feuerwehrdrohnen `e8f070dd`; Polizeidrohnen `33c76f87`; UAV `e95faa75`; UAS, BOS-UAS `aee98f85`; UAS-Operatoren `33c76f87`; uLFZ, unbemannte Luftfahrzeuge der Klasse 1 `c60ff33f`; unbemannte Luftfahrzeugsysteme `bb739142`; Drohnenpilot `76714efb`; Drohnenstaffel `e6df3bd7`; Drohnenstützpunkt `b903c62f`.
2. **Dock:** Drohnen-Hangar-Systeme, "automatisierte Flugeinsätze" `be5751c0`, `386cf3b8`; Drohnengaragen, "hangarbasierten Drohnenflüge" `da604309`; Drohnen-Andockstationen `ce1bc8ea`. ⚠ Not seen on AT pages: Drohnenstation, Dockingstation, Drohnenhangar, Drohnenbox, Drone-in-a-Box, Drohnenport, Dock.
3. **DFR:** no Austrian phrase found ⚠.
4. **DJI as written:** "DJI Phantom 4 Pro+" `99e1b360`; "DJI Matrice M300 RTK", "DJI Mavic 2 Enterprise Advanced" `b903c62f`; "DJI MATRICE 30 RTK" `bbfce7bc`; "DJI Matrice 4TD", "DJI Matrice 30T", "DJI Matrice 400", "Fa. DJI" `7ce1a0c4`; "DJI Matrice 4TD" `e7f84b7d`; "DJI Matrice 4T" `ce1bc8ea`. ⚠ No Dock 2, 3 or 4 and no M3TD or M5TD on any AT page.
5. **Competitors and dock players:** Frequentis (ÖBB drone garages) `da604309`; Dronetech (Immotech OP GmbH) `ceed22c9`; BBG winners BLADESCAPE Airborne Services GmbH, Globe Flight GmbH, Immotech OP GmbH, Skyability GmbH `386cf3b8`. ⚠ No Skydio, Nokia, Citymesh, Skyflow or Everdrone seen in AT.
6. **Agencies:** Landespolizeidirektion `97ca2a51`; Landesleitzentrale `41465351`; Einsatzkommando Cobra, Bundeskriminalamt, Flugpolizei `e95faa75`; Sicherheitsverwaltung, Kriminalpolizei, Verkehrsbeobachtung, Bundesfinanzverwaltung `af687cd2`; Zollamt Österreich, Amt für Betrugsbekämpfung `bb739142`; Berufsfeuerwehr `76714efb`; Freiwillige Feuerwehr `96e15d4b`; Landes-Feuerwehrverband, Landes-Feuerwehrkommando `b903c62f`; Stützpunktfeuerwehr `7ce1a0c4`; Einsatzorganisationen `7ce1a0c4`; Blaulichtorganisationen `41465351`; Österreichischer Bergrettungsdienst `ce1bc8ea`; Wiener Rotes Kreuz `e6df3bd7`; Landesverbände, Bezirksstellen `30e69e6e`; Gemeinde, Gemeinderat `e7f84b7d`; Justizanstalten `1df8a84c`; Militärpolizei `7e3532c9`.
7. **Procurement:** Rahmenvereinbarung, Los, Leistungsverzeichnis `be5751c0`; Direktvergabe `869540d2`; "Direktvergabe mit vorheriger Bekanntmachung" `7e566f5e`; Bekanntmachung `4be9117b`; Zuschlag `722ba04f`; Innovationspartnerschaft `8293fcfd`; Beschaffung `33c76f87`; "über die BBG angeboten" `7ce1a0c4`; angeschafft `2dfeee45`; Pilotprojekt `2dfeee45`.
8. **Decision and budget:** Gemeinderatsbeschluss `5f91fb2d`; "einstimmig beschlossen" `e7f84b7d`; Voranschlag `8e14f6a3`; Gemeindevorstand `3c235cd6`; "schriftliche parlamentarische Anfrage", "Entschließung des Nationalrates" `41465351`; Investitionssumme `b903c62f`; budgetierte `64ba6e8a`.
9. **Permission:** Bewilligung `302d3d75`; Betriebsbewilligung, Bescheid `33c76f87`; Ausnahmegenehmigung `ba8b721c`; Einsatzflüge `af687cd2`; Muster-Zulassung, Specific, "Betrieb außerhalb der Sichtweite" `aee98f85`; BVLOS `7483e3a6`; "Anmeldung im UTM" `41465351`; SORA `ceed22c9` (page in English).
10. **Counter-drone (keep apart, not DFR):** Drohnenabwehr, "sicherheitspolizeilichen Drohnenabwehr", Drohnenschutz-Strategie `41465351`; Drohnenabwehr `d488654a`.
11. **Events:** Fachmesse, Drohnensymposium `d488654a`; Wiener Sicherheitsfest `e6df3bd7`.

Suggested additions to the German list for AT: dock: Drohnen-Hangar, Hangar-Systeme, Drohnengarage, Andockstation, "automatisierte Flugeinsätze"; drone: Einsatzdrohne, Feuerwehrdrohne, Polizeidrohne ⚠ (owner to approve).

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Polizei (BMI), nationwide | "rund 265 Drohnen", more than 600 UAS operators; in 2024 "mehr als 10.000 Flugstunden bei 7.538 Einsatzflügen" (Nov 2025). About 300 drones and 600 operators, about 6,000 uses a year (2026) | No dock; maker not named | Official (BMI magazine, two issues) | `33c76f87`, `d488654a` |
   | Polizei (BMI), 2020 | 18 at the LPDs, 2 at the BK, 25 at Cobra/DSE, 3 at the Flugpolizei for training | No dock | Official (AB 1872) | `e95faa75` |
   | Polizei pilot, 2018 to 2019 | 76 drones for 280,000 EUR | ⚠ maker | Press | `2dfeee45` |
   | LPD Wien | About 350 flights a year, 26 pilots (Nov 2024) | No dock | Press (vienna.at) | `ba8b721c` |
   | LPD Wien, 2019 | Two "DJI Phantom 4 Pro+" | DJI, no dock | Press (ORF) | `99e1b360` |
   | LPD Steiermark | 14 drones | No dock; maker ⚠ | WKO article (⚠ undated) | `d52d2073` |
   | OÖ Landes-Feuerwehrverband | One drone per Bezirk plus larger ones; 6 Matrice 300 and 6 Mavic 2 Enterprise Advanced in use (Jan 2023); M30 for more districts | DJI, no dock | Official (Land OÖ, OÖ LFV) | `e8f070dd`, `b903c62f`, `bbfce7bc`, `7ce1a0c4` |
   | Steiermark Landesfeuerwehrverband | 17 more drones in the base system (2024); planned twelve 10 kg drones | ⚠ maker | Official (Land), WKO article | `f8e97690`, `d52d2073` |
   | FF Michelhausen (NÖ) | One "DJI Matrice 4TD", about 10,000 EUR, Gemeinde pays 4,000 (Jul 2026) | DJI; **dock-only aircraft by the app's rule, but no dock words** ⚠ | Press (austria.com) | `e7f84b7d` |
   | Berufsfeuerwehr Wien | Trial since Aug 2022, 40 pilots (Dec 2023) | No dock; maker ⚠ | Press (ORF) | `76714efb` |
   | Wiener Rotes Kreuz | Drone squadron presented Oct 2025, on call "rund um die Uhr" from 2026 | No dock; maker ⚠ | Trade press | `e6df3bd7` |
   | Österreichischer Bergrettungsdienst | DJI Matrice 4T; sees "Potenzial in Drohnen-Andockstationen" | DJI; dock only as an idea | DJI press release (vendor) | `ce1bc8ea` |
   | ÖBB-Infrastruktur AG (rail, civil) | "Drohnengaragen", BVLOS permit, Nov 2023 | **Dock (garage)**; Frequentis solution; hardware not named ⚠ | Company release | `da604309` |
   | ASFINAG (motorways, civil) | BVLOS from the Ried depot, 25 May 2023, partner Dronetech | Fixed-wing, no dock | Trade press | `ceed22c9` |
   | Bundesheer | Six "Tracker" systems (French maker, not named) | Not DJI, no dock | Official (Rechnungshof) | `64ba6e8a` |

   **No public-safety dock was found in Austria** ⚠.
2. **DJI dealers and integrators:** DJI products "über die BBG angeboten" and used across emergency services `7ce1a0c4`. Which BBG partner sells DJI, and at what prices, is not on a saved page ⚠. The four 2025 framework winners are the first names to check `386cf3b8`.
3. **Competitors and dock networks:** Frequentis (Vienna) runs the ÖBB drone-garage solution and sat on the BMI symposium panel; no public-safety dock customer seen `da604309`, `d488654a`. No Nokia, Skydio, Skyflow or Citymesh customer seen in AT ⚠. Contract end dates: the BBG framework end date is the switching window and is not known ⚠.
4. **Bodies, events, media:**
   - Guidance: ÖBFV Info E-35 `aee98f85`; OÖ LFV guideline `7ce1a0c4`; ÖRK rule `7483e3a6`; Austro Control LBTH 67 `c60ff33f`.
   - Events: BMI "Drohnensymposium" and the "Dronevation & Defence" Fachmesse, counter-drone focus (2026) `d488654a` (date ⚠); Wiener Sicherheitsfest, 25 to 26 Oct 2025 `e6df3bd7`. No Austrian fire or rescue drone conference found ⚠.
   - Media: ORF Wien `76714efb`, vienna.at `ba8b721c`, aviation.direct `e6df3bd7`, BMI magazine `33c76f87`.
   - Strategy: national Drohnenschutz-Strategie (counter-drone) due in 2026 `41465351`.
5. **Parliament:** AB 4417/XXVIII (17 Apr 2026, drone strategy, UTM, Cobra in charge of counter-drone) `41465351`; AB 1872/XXVII (3 Jul 2020, police fleet and flight hours) `e95faa75`. Other answers ⚠ not saved.
6. **Price benchmarks** (purchases; VAT not stated on any of these pages ⚠):
   - Police pilot: 76 drones for "insgesamt 280.000 Euro", "ein Fluggerät kostete somit knapp 3.700 Euro" (2019) `2dfeee45`.
   - LPD Wien: "Eine Drohne koste insgesamt 3.500 bis 4.000 Euro" (DJI Phantom 4 Pro+, 2019) `99e1b360`.
   - OÖ LFV: DJI M30, about 17,000 EUR each (Jan 2023) `bbfce7bc`.
   - FF Michelhausen: DJI Matrice 4TD, "rund 10.000 Euro" (Jul 2026) `e7f84b7d`.
   - Steiermark: "Kostenpunkt pro Drohne: 35.000 Euro" for a 10 kg model with thermal camera and radar (planned) `d52d2073`.
   - Bundesheer: 3.28 million EUR budgeted, 4.42 million spent on six Tracker systems, 18,200 EUR per flight hour (Rechnungshof, 24 Jan 2020) `64ba6e8a`.
   - No dock price, rental or drone-service price found in Austria ⚠.
7. **Dealer channel:** emergency services buy DJI through the BBG `7ce1a0c4`; the 2025 framework has four winners `386cf3b8`. Which one holds which lot, its term and prices: not found ⚠. This is the main open channel question.

## J. Gaps and owner decisions
1. **Find the Los 2 holder and its dock makes.** The BBG framework 2801.04711 names four winners but not who won Los 2 (docks) `386cf3b8`. Options: the tender documents on bbg.vergabeportal.at (ANKÖ, may need a login ⚠), the BBG e-Shop (needs a public buyer's login), or a fire federation contact who can see the catalogue. Also get the framework's end date and ceiling per lot.
2. **Ask the four winners** (BLADESCAPE Airborne Services, Globe Flight, Immotech OP / Dronetech, Skyability) which lot each holds and which dock they offer, and whether any is a FlytBase partner ⚠. Decide who makes the contact.
3. **Watch the national Drohnenschutz-Strategie** (due 2026) for any rule on drone origin `41465351`. Until then no Chinese-drone policy stands in the way ⚠.
4. **FF Michelhausen's DJI Matrice 4TD** `e7f84b7d`: the app counts the M4TD as dock-only, the page has no dock words and the price fits a drone alone. Count it as a dock signal or not? Ask the fire brigade?
5. **Approve the word list** in H. Today AT is searched with the German list, and none of its five dock words appears on an Austrian page; add the Austrian dock words (Drohnen-Hangar, Drohnengarage, Andockstation, "automatisierte Flugeinsätze").
6. **Gaps (not reached):** which bodies have called off from the BBG drone lots; whether § 145 LFG covers Land and municipal fire brigades; ÖBB's drone-garage hardware (Frequentis); any police or fire dock pilot (BMI, Berufsfeuerwehr Wien or Graz, Landesfeuerwehrverbände); the 2021 BBG framework's lots and winners; Bergrettung and Samariterbund structure; Wasserrettung; airports and ports; Bundesforste; Land disaster and rescue laws; BVergGVS 2012; Datenschutzbehörde guidance; Dronespace and Austro Control pages; DJI Enterprise dealers; job ads; EU funds; Graz, Tirol and Salzburg fire drones.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not cited (do not cite):
- RIS HTML copies, text cut by our cleaner (the RIS PDFs above replace them): `f3186473`, `e3a79f3f`, `26d844df`, `dfd42ad8`, `e6a12319`, `36b69888`, `6abac3d4`, `bb7ec198`, `1eb77d0e`, `68afb17c`, `99361e9d`, `a706afe3`, `c899963d`, `37058196`, `58f68081`, `2ffbd35b`, `5f574000`, `50b0505a`, `5e3cc524`, `41f7207c`, `1fe19630`.
- jusline.at copies of the law, replaced by the official RIS PDFs saved on 6 Nov 2026: `311b8d27` (§ 24j LFG, use `bb739142`), `7fad5654` (§ 145 LFG, use `af687cd2`), `75f21f87` (§ 24f LFG, use `302d3d75`), `4c18b75c` (§ 54 SPG, use `28b1bf75`).
- `ec812356` Statistik Austria HTML, counts dropped (use `b5bc138b`).
- `66ef5a12` LPD OÖ organigramm HTML, units dropped (use `87e7fcfd`).
- `61d2531d` wasserrettung.at home page (Innsbruck station), no structure text.
- Every AT page's text was checked against its address (opening, document number, closing): **no mix-up from the pdf-save temp-file clash was found.**

## Full page ids
Every id in this file, in full (sorted):
```
0036e982-63cd-479d-a6d4-83a56f025bb4 0308162f-1dd5-4b04-aca4-be5525d6f94f
047fb21a-a70a-4639-a1ae-be03caa5745d 05907916-ce18-4bca-aa61-f4d6ea8e9296
0af7acbf-b5e6-4d56-b494-0c542e311d34 0d9dbad6-b066-43b9-85f4-a04c19405f50
1b58ff08-9eac-4329-a905-a3fc4b2869db 1df8a84c-8670-4a26-ba55-0d19d4fab998
1e89e4ff-6071-48c5-82ae-098b8dbefcae 1eb77d0e-1817-4684-a7dc-b80900c22b60
1fe19630-2f68-43f9-a475-813fc5fb428c 206ec09c-6807-401e-a011-60681212e8ba
26d844df-8943-48c2-97bc-02a5acc5b807 28b1bf75-7770-4fc1-9942-faed7cb3e787
2dfeee45-f377-4b30-8832-9ab83ae0b3e1 2ffbd35b-4728-403a-8af6-349a86bec591
302d3d75-1ae7-4e9f-8d8e-1dfeb57500a4 30e69e6e-9b1b-4e0a-ac63-250f829dee10
311b8d27-04e1-4869-8aaf-1b3ae9a196a4 33c76f87-cae7-4e9a-9df5-b982350131f1
36b69888-2a43-41ea-b9cc-ffa02130ca5c 37058196-f179-4bc8-9997-9f8a87c7d62f
386cf3b8-1dfa-4c5c-a025-41027e6a736f 3a821e20-687b-477b-9f3c-4eaee145c2f8
3c235cd6-bcce-4e5d-b32b-166b8af7f72d 3d28dd7e-723c-46bf-88de-0e3134bd9b32
41465351-0292-473d-bcca-bf483aa58496 41f7207c-36bb-4f3c-a6a7-ec8c3f4f7867
4837f6be-88b2-450d-825c-557c77c67f89 4be9117b-c32f-4868-8a47-23b635f7498e
4c18b75c-9451-412d-b95b-0ce79929beea 4eebf8a3-ce92-4f4f-9b65-c2e69a4a34b3
4fa5a054-bbbb-445a-943c-6dbcf5d46fc6 50b0505a-6f7f-4f82-a827-710564046551
542e9d42-d39e-4593-8916-735b8a06e3b2 56ed7aff-2a28-429b-800a-2573b943f501
58f68081-daa5-49a5-b05c-b3ba1504cf78 5a3ec6e7-9838-4639-ae3f-0932e2dc90a4
5a457b9a-8332-4436-aa5e-774833da036c 5b618293-5302-4db3-8e0a-ab5fd32747d6
5e3cc524-60ee-4e58-ac0d-203241357b73 5f574000-8a1f-4455-8cd2-05a872acbad1
5f91fb2d-3a58-4a66-b895-af38d6d2ad65 60aef906-9fac-4736-9189-8e30d640d93b
61d2531d-4f0f-4d3f-be1e-50c7c4a3c9e2 64ba6e8a-6127-43a1-83e3-958291579f50
66ef5a12-5d9d-436f-9115-f585eabdfd8e 68afb17c-9ec3-4a24-b876-3296f09b5181
6abac3d4-0daf-4032-806f-c0536ad688d1 6e0cd6d8-58b3-4d43-a08d-7cf50cb9ae05
722ba04f-3f24-4b2c-9a09-96e105ecdb8d 72a55eea-9bc1-4d01-af4c-5417aa7c6c9e
744c124b-cd64-41e6-bafd-52388bccac49 7483e3a6-f1f1-4dcc-aaf5-d658a77c0dbe
75f21f87-28c9-4768-bb9a-a2414b175a50 76714efb-32ff-4513-bf39-e5bf955ae012
7a3d180d-3b00-45af-87a7-2435ba3c19ba 7ce1a0c4-9668-433b-bba2-06acfc690088
7e3532c9-1606-444b-a835-b6e67fc8d1a5 7e566f5e-4040-4866-8641-b805121fbee2
7ed4a59c-e8a4-4304-aa9d-9756229903df 7fad5654-0a5f-407d-90ad-a07e2bccf888
8293fcfd-70c9-468c-923b-a17a351ccaf2 82cbf7ba-491c-4211-b9d8-b7d91a8aa11c
8548c4e6-61ed-4b64-b7a1-192851b6d045 86297ee5-e410-4e6f-a22c-ade387cf9bb5
869540d2-ea2e-4b71-85a6-70f2b7b06f79 87e7fcfd-fc2b-4431-af2d-81b1020c974d
8e14f6a3-95f8-4f4b-871b-a3325c13b718 94259d01-03d9-4587-95ea-4b5a72f42bb3
95867579-bd59-45e9-b7c7-cc2345f500bb 96e15d4b-a694-4b58-a9fc-a9e92426fde3
97ca2a51-cdd5-4dc9-89b2-259de49fda0d 99361e9d-80f3-48eb-9ff9-96e4ba3d464e
99e1b360-0952-4ea5-a762-6f0762461de3 9fcc8849-e746-4fbc-90b1-164e2d570775
a1cd0264-2330-4010-9916-b5f2b53f4ff1 a706afe3-be2a-44ca-88a3-5e156492bc12
a8d96a1d-2805-46d6-b7c6-5e2d278e49fc aac60346-a11a-4e62-b713-ec4e84262a73
aee98f85-758a-44c9-b60f-1a252d3caffd af687cd2-6c42-4551-bfb8-eedef5f02337
b5bc138b-a1b9-4cf1-9e78-7e5e561fefa8 b903c62f-27a5-42c5-9e02-86fbca095b1e
ba8b721c-2b1b-4cde-b1d0-5064af341e7c bb739142-626f-4cf4-afb7-4ae1681d24d3
bb7ec198-58af-4732-a3b1-ec29602375c4 bbfce7bc-d232-40c8-9902-4acf25f4f68c
be5751c0-f146-4a50-9a56-2c011ee6baf2 c48d29dc-e97d-4747-b1e7-9eb36953c055
c60ff33f-4884-4b13-a2ed-ede43d0e6275 c899963d-5bef-474f-bf91-06adc8973211
c9135aff-6862-4e41-8a68-77f2cfdb8b2d cb81c7ce-44e0-43e5-aba5-097ef0699974
ce1bc8ea-10cc-4c6d-9d8f-25dafb1916f3 ce7c8efd-3cdd-45ba-be9e-844bd227ac34
ceed22c9-ea8d-45f7-b4bd-a3ca32ff8571 d2477bbc-7ddd-4dec-ae07-f7a3a7c6b884
d488654a-faac-470f-86b3-94fe65929771 d52d2073-f78d-4b8d-9e9a-763df55ad043
da604309-8bf2-4ed3-a09e-ba643a92129e df7d4465-c352-447a-b6f2-a9e6315aee49
dfd42ad8-4bad-42c6-a5ab-23d29b802e32 e3a79f3f-75f3-4f22-8457-d820e26c3342
e6a12319-61ab-4101-b91d-32c3b263ecde e6df3bd7-480c-43e9-9e60-9b0aeefcf055
e741e491-e387-4425-a367-f2d7eacd5f82 e7f84b7d-c62d-4f7c-afb1-6857763e4086
e8f070dd-1438-4bf5-81f6-c904e3b8b2bf e95faa75-292d-471a-a60a-6c984c77fed9
eb109dc1-5824-4fc5-802b-99281abf3d08 ec812356-6559-4e71-9a86-0c91264cc638
f0d508e4-ed6a-40bc-ab59-300d079c6a44 f2d553d9-6a43-4545-ae81-92540c3e119d
f3186473-d663-415b-9b96-f3eff23989e7 f8e97690-4c7f-4ec3-bd24-1b561f90bebf
fde43765-db73-473e-b5f4-110117d49431
```
