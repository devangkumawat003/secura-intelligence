# Switzerland: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show CH <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are CHF. Swiss pages write thousands with an apostrophe ("400'000 Franken" `e831b7c0`); this file writes them with commas. VAT is stated where the page says so. Canton codes are the official short names used in the federal commune register (ZH, BE, LU, UR, SZ, OW, NW, GL, ZG, FR, SO, BS, BL, SH, AR, AI, SG, GR, AG, TG, TI, VD, VS, NE, GE, JU) `fa66fba0`. Most pages read are German; French and Italian pages are few (block H). Federal law pages were saved from the fedlex XML/HTML filestore as pasted text, and simap notices from the simap publication API.

## Summary
- **Kantonspolizei Aargau has the only live dock tender found, and it points away from DJI.** The open tender "Unbemannte luftgestützte Einsatzunterstützung" (simap 30 Apr 2026, TED 302316-2026 published 4 May 2026, bids due 8 Jun 2026) wants a system that can "automatisierte Einsätze aus Drone-ports durchführen", flown "grundsätzlich automatisiert, jedoch unter Aufsicht eines Piloten in Command (PIC)", to follow "der geplanten Staatsluftverordnung"; work "ab Mitte 2027" `d086f7b1`, `2420b8a6`. The RFI before it (7 Jan 2026) looked at "autonomen Fixed-Wing-VTOL-Drohnen" with a "Droneport", "in welchem die Drohne gelagert, geladen und technisch bereitgehalten wird" `194b2985`. Fixed-wing VTOL is not a DJI Dock product ⚠ (our reading). A second Kapo AG tender buys a "Digitales Luftlage- und Kollisionswarnsystem" as SaaS for its drones (28 Aug 2026) `7d56d85f`. No award found ⚠.
- **The competitor network is Swisscom Broadcast with Nokia "Drone-in-a-Box".** Swisscom Broadcast builds "gemeinsam mit Nokia ein schweizweites Drohnennetzwerk" for inspections, "Polizei-Einsätze" and site protection, from autumn 2024 `c2a9afe5`, `3ce940de`. Its validation flights run from docking stations in Oberbipp, Härkingen and Zuchwil; the BAZL permit "läuft bis am 17.1.2027"; public references are BERNEXPO and Gemeinde Blatten `886973d6`. Swisscom Broadcast AG is also one of the two winners of Kapo Bern's multicopter frameworks (CHF 214,693.10, award 3 Mar 2025) `e57b4643`, `359f3a73`.
- **One DJI Dock 2 at an unnamed Kantonspolizei, dealer claim only (weak).** Dronesolutions wrote on 16 Aug 2024 that it put "ein weiteres hochmodernes DJI Dock 2 erfolgreich bei der Kantonspolizei in Betrieb", with the Matrice 3TD; the canton is not named `f5325e4b`. The only official page naming DJI is Schutz & Rettung Zürich's hand-flown "DJI Matrice 210 V2" (2020, no dock) `20563b7f`.
- **The only Chinese-drone line is the army's "Blue Label".** In its answer to 26.7188 "Die De-Risking-Strategie gegenüber sicherheitsrelevanter Technologie aus China stärken" (question of 11 Mar 2026; answer date not on the page ⚠), the Federal Council says that "Bei der laufenden Beschaffung von Minidrohnen" it looks at certifications, including the «Blue Label», "das ausweist, dass das betreffende System keine chinesischen Komponenten enthält" `e647fce8`. The answer is about "Beschaffungen für die Armee" `e647fce8`. No police or cantonal ban on DJI was found ⚠.
- **State drone flights rest on a BAZL exemption; the state aviation ordinance is still a draft.** "Solche Bestimmungen gibt es derzeit nicht"; the BAZL exempts police, customs, fire and rescue flights from civil aviation rules while the ordinance is drafted, and "Wann sie in Kraft treten wird, ist noch offen" `6b555316`. The draft StLFV treats BVLOS as raised risk, with a risk assessment and a safety management system `605081fb`.
- **Thresholds 2026/27 and signing limits.** Cantons and communes (IVöB): goods direct award under 150,000, invitation under 250,000, open from 250,000; GPA treaty area from 350,000; VAT not counted `28d6c264`, `47cb3e9d`, `21a51e57`. Sampled cantonal limits: ZG government may delegate "bis 500 000 Franken an die Direktionen" `334242bc`; BS government new spending to 300,000 `74847eda`; BE government "neue einmalige Ausgaben bis eine Million Franken" `5a6ac02a`; AG government commitment credits up to "Fr. 2 Mio." `00da3910`. A dock set fits inside a directorate or government limit in all four ⚠ (no dock price on a saved page).
- **Basel-Stadt has a police drone ordinance.** "Verordnung über den Einsatz von unbemannten Luftfahrzeugen bei der Kantonspolizei als Pilotversuch (Drohnenverordnung)", in force 15 May 2024 `df2fe377`, `79d5cac1`; on 14 Apr 2026 the government extended it "um drei Jahre" `4edfe2c3`, so the pilot now runs "bis zum 15. Mai 2029" `df2fe377`.
- **Recommendation: Switzerland is a competitor-held, mostly hand-flown market with one live dock tender to watch.** Police fly many plain drones (Kapo Zürich 80, Kapo Bern 60 new ones) `e831b7c0`, Swisscom Broadcast and Nokia hold the only dock network and a Kapo Bern framework `886973d6`, `e57b4643`, and the Aargau tender leans to fixed-wing VTOL `194b2985`. **What would make a DJI lead real:** an official page (cantonal minute, simap award, police press release) naming the canton that runs the DJI Dock 2 `f5325e4b`, or a Kapo AG award to a DJI-based offer ⚠.

## A. Country basics

### A1. Languages
- "Die Landessprachen sind Deutsch, Französisch, Italienisch und Rätoromanisch" (BV Art. 4) `7125be00`. Federal official languages are German, French and Italian, and Romansh with Romansh speakers (BV Art. 70) `7125be00`.
- "Die Kantone bestimmen ihre Amtssprachen" `7125be00`. The Confederation supports GR and TI for Romansh and Italian `7125be00`.
- Which canton uses which language: ⚠ not on a saved page (cantonal constitutions other than BE not saved). The bilingual cantons (BE, FR, VS) and trilingual GR are known from memory only ⚠.

### A2. Levels of government
| Level | Native word | Count (1 Nov 2026) | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| Confederation | Bund / Confédération | 1 | Yes; federal buyers listed in BöB Art. 4 | `676c19db` |
| Cantons | Kantone / cantons | 26 | Yes: cantonal police, civil protection; each canton sets its own budget | `fa66fba0`, `1e14b9a7`, `501405d1` |
| Districts | Bezirke / districts | 144 register rows, incl. cantons "ohne Bezirksunterteilung" | Mostly administrative ⚠ | `fa66fba0` |
| Communes | Gemeinden / communes / comuni | 2,110 ⚠ (our count of the register rows) | Yes: city police, fire services, civil protection with the canton | `fa66fba0`, `501405d1` |

- Communes per canton: AG 231, AI 5, AR 20, BE 334, BL 86, BS 3, FR 119, GE 45, GL 3, GR 82, JU 51, LU 51, NE 24, NW 11, OW 7, SG 75, SH 26, SO 104, SZ 30, TG 80, TI 100, UR 19, VD 300, VS 142, ZG 11, ZH 151 ⚠ (our count of the register rows, recounted 6 Nov 2026) `fa66fba0`.
- The register is a free CSV from the BFS (`agvchapp.bfs.admin.ch/api/communes/snapshot?date=`) with BFS codes and valid-from dates `fa66fba0`.
- Inter-municipal bodies (Zweckverbände, regional fire and civil protection bodies) are not in this register ⚠.

### A3. Reforms in the last 5 years
- **Communes fell from 2,172 (1 Jan 2021) to 2,110 (1 Nov 2026)** through mergers ⚠ (our count of the register rows) `b81d8044`, `fa66fba0`.
- **Moutier moved from BE to JU on 1 Jan 2026:** the register lists "Moutier" and the new "District de Moutier" in JU, valid from 01.01.2026; JU now has 4 districts `fa66fba0`.
- **Procurement law revised:** the federal BöB in force "1. Januar 2021" `676c19db`; the IVöB 2019, which each canton joins on its own `1d2a6e4f`, `47cb3e9d`. Which cantons have joined: ⚠ no accession list saved (the InöB member list names directors only) `f7f55611`.
- **Basel-Stadt police drone ordinance:** first in force 15 May 2024, extended to 15 May 2029 (RRB 14 Apr 2026) `df2fe377`, `4edfe2c3`.
- **State aviation ordinance (StLFV):** sent to consultation in June 2025, date of entry into force open `6b555316`, `605081fb` (block F).

### A4. EU, EEA or neither
- **Neither.** Switzerland is not in the EU or the EEA ⚠ (not stated on a saved page). Swiss procurement rests on the WTO GPA and the 1999 bilateral agreement with the EU on public procurement; both are the treaty basis of the thresholds `21a51e57`, `47cb3e9d`.
- **Schengen associate:** the BMVI agreement cites the "Assoziierungsabkommen" for the Schengen acquis `64fd9aff`.
- **Drone rules:** the draft StLFV requires the A2 remote pilot certificate under EU 2019/947 `605081fb`; the date Switzerland took over EU 2019/947 is not on a saved page ⚠.

## B. The accounts, per segment

### B1. National bodies
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Federal police | fedpol (Bundesamt für Polizei); structure not saved ⚠ | Federal office ⚠ | `1e14b9a7` |
| Customs and border | Bundesamt für Zoll und Grenzsicherheit BAZG, incl. "Sicherheitspolizei und Migration" and "Strafverfolgung" ⚠ (menu words) | Federal office; buys through BBL? ⚠ | `195ac5d0` |
| Civil protection | BABS sets rules and runs some systems; "Für die Organisation, Ausbildung, Bereitschaft und den Einsatz des Zivilschutzes sind grundsätzlich die Kantone verantwortlich" | Cantons, regions or communes ⚠ (who owns the equipment is not on the page) | `501405d1` |
| Military police | Kommando Militärpolizei (Armee) | Army; buys through armasuisse ⚠ | `e6d60727` |
| Army drones | armasuisse, MUAS framework (block E) | armasuisse | `b33619d7`, `1bd78805` |
| Air rescue | Rega ⚠ (home page not saved) | Private foundation ⚠ | ⚠ |
| Ambulance | IVR, the umbrella of rescue services and the SNZ 144 call centres; counts not on its page | Cantonal, hospital or private services ⚠ | `0972cdf1` |
| Ports, airports | ⚠ not saved | Utility buyers (block E) | ⚠ |
| Prisons, forestry | ⚠ not reached | Cantonal ⚠ | ⚠ |

### B2. Per canton
The KKPKS lists 26 cantonal corps plus "Stadtpolizei Zürich" `1e14b9a7`. Communes are our count of the register rows ⚠. Fire organisations from the FKS statistics at 31 Dec 2025 (AR and AI share one column) `9edf389e`. Police drone figures from SRF (3 Oct 2025) unless another id is given `e831b7c0`. Native French and Italian corps names are not on a saved page (the KKPKS German list writes "Kantonspolizei Genf", "Kantonspolizei Tessin") ⚠.

| Canton | Police corps (KKPKS) | Communes | Fire organisations (career) | Police drones and dock news | Proof |
| --- | --- | --- | --- | --- | --- |
| AG | Kantonspolizei Aargau | 231 | 130 (0) | "zehn Drohnen"; dock tender 2026; collision warning tender | `1e14b9a7`, `fa66fba0`, `9edf389e`, `e831b7c0`, `d086f7b1`, `7d56d85f` |
| AI | Kantonspolizei Appenzell Innerrhoden | 5 | 16 with AR (0) | ⚠ none found | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| AR | Kantonspolizei Appenzell Ausserrhoden | 20 | see AI | ⚠ none found | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| BE | Kantonspolizei Bern | 334 | 160 (2) | 852 operations in 2024; 60 new drones replace 45; 100 trained pilots; frameworks to Remote Vision and Swisscom Broadcast | `1e14b9a7`, `fa66fba0`, `9edf389e`, `e831b7c0`, `e57b4643` |
| BL | Kantonspolizei Basel-Landschaft | 86 | 46 (0) | ⚠ none found | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| BS | Kantonspolizei Basel-Stadt | 3 | 6 (3) | Drone pilot under its own ordinance, 15 May 2024 to 15 May 2029 | `1e14b9a7`, `fa66fba0`, `9edf389e`, `df2fe377` |
| FR | Kantonspolizei Freiburg | 119 | 5 (0) | "weniger als zehn Drohnen"; cantonal drone no-fly rules | `1e14b9a7`, `fa66fba0`, `9edf389e`, `e831b7c0`, `f3d11746` |
| GE | Kantonspolizei Genf | 45 | 43 (2) | Police unit for aerial safety on the Swiss Drone Portal (2026) | `1e14b9a7`, `fa66fba0`, `9edf389e`, `849c0691` |
| GL | Kantonspolizei Glarus | 3 | 3 (0) | ⚠ none found | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| GR | Kantonspolizei Graubünden | 82 | 53 (0) | About 600 operations a year; "spezialisierte Miliz-Drohnengruppe" | `1e14b9a7`, `fa66fba0`, `9edf389e`, `e831b7c0` |
| JU | Kantonspolizei Jura | 51 | 27 (0) | ⚠ none found | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| LU | Kantonspolizei Luzern | 51 | 61 (1) | ⚠ none found | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| NE | Kantonspolizei Neuenburg | 24 | 9 (2) | ⚠ none found | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| NW | Kantonspolizei Nidwalden | 11 | 10 (0) | ⚠ none found | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| OW | Kantonspolizei Obwalden | 7 | 7 (0) | ⚠ none found | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| SG | Kantonspolizei St.Gallen | 75 | 51 (1) | "über 300 Einsätze pro Jahr" | `1e14b9a7`, `fa66fba0`, `9edf389e`, `e831b7c0` |
| SH | Schaffhauser Polizei | 26 | 14 (0) | ⚠ none found | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| SO | Kantonspolizei Solothurn | 104 | 77 (0) | No own drones yet; "ebenso läuft der Beschaffungsprozess" | `1e14b9a7`, `fa66fba0`, `9edf389e`, `e831b7c0` |
| SZ | Kantonspolizei Schwyz | 30 | 31 (0) | ⚠ none found | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| TG | Kantonspolizei Thurgau | 80 | 58 (0) | Not counted centrally; drones used to catch speeders | `1e14b9a7`, `fa66fba0`, `9edf389e`, `e831b7c0` |
| TI | Kantonspolizei Tessin | 100 | 32 (1) | ⚠ none found (no ti.ch page saved) | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| UR | Kantonspolizei Uri | 19 | 31 (1) | ⚠ none found | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| VD | Kantonspolizei Waadt | 300 | 49 (1) | ⚠ none found | `1e14b9a7`, `fa66fba0`, `9edf389e` |
| VS | Kantonspolizei Wallis | 142 | 54 (1) | 8 operations in 2023, 18 in 2024; Swisscom docking station for Blatten | `1e14b9a7`, `fa66fba0`, `9edf389e`, `e831b7c0`, `349ac153` |
| ZG | Zuger Polizei | 11 | 11 (0) | Kantonsrat question on Swisscom Broadcast (Aug 2024) | `1e14b9a7`, `fa66fba0`, `9edf389e`, `f7880094` |
| ZH | Kantonspolizei Zürich; Stadtpolizei Zürich | 151 | 109 (2) | Kapo ZH 80 drones, 418 operations in 2024; Schutz & Rettung Zürich flies a DJI Matrice 210 V2 | `1e14b9a7`, `fa66fba0`, `9edf389e`, `e831b7c0`, `20563b7f` |

### B3. Police
- Four police concordats; "die Kantone Zürich und Tessin keinem Konkordat angeschlossen" `3f5be541`. Members per concordat on the KKPKS filter: Conférence latine 6, Ostschweizer 7, Nordwestschweiz 5, Zentralschweizer 6 `1e14b9a7`. Cantons help each other under the IKAPOL agreement `3f5be541`.
- City and communal police exist and form the SVSP, a KKPKS partner `bea5d23a`. No public member list (svsp.info has members only behind a login) ⚠. "Diverse Regionalpolizeien verfügen über eigene Drohnen" `e831b7c0`.
- Each cantonal corps tenders under its own name: Kapo BE and Kapo AG `359f3a73`, `d086f7b1`.

### B4. Fire and rescue
- **1,108 fire organisations** at 31 Dec 2025, incl. 15 in Liechtenstein; 17 career brigades, 145 company brigades; 76,255 members `9edf389e`. Per canton: see B2.
- Feuerwehr Koordination Schweiz (FKS) represents "alle 26 Kantone und das Fürstentum Liechtenstein" `5ba556b9`. The FKS statistics give counts only; no register of named brigades ⚠.
- **Cantonal building insurers:** "18 Kantonale Gebäudeversicherungen" work together in the VKG `47429911`; they support fire services with "jährlich CHF 260 Millionen" `b7668e64`. Which 8 cantons have none ⚠.
- **Rescue services and SNZ 144:** in March 2026 the IVR invited "sämtliche Luftrettungsanbieter sowie die Sanitätsnotrufzentralen SNZ 144" to comment `0972cdf1`. Number of services and centres ⚠.

### B5. Separate legal buyers and shared bodies
- The IVöB lets a body buy without tender from its "unselbständigen Organisationseinheiten" and controlled in-house companies (Art. 10 Abs. 2) `1d2a6e4f`. A cantonal police corps is a unit of its canton but tenders in its own name `d086f7b1`, `359f3a73`.
- Civil protection is organised per canton, region or commune `501405d1`. FR has only 5 fire organisations (regional bodies) `9edf389e`; their legal form ⚠.

## C. The buying hierarchy: how a drone gets asked for, approved and bought

### C1. Real chains for a drone (police)
1. **Kantonspolizei Bern, multicopters (hand-flown).** "Aktuell stehen bei der Kapo BE rund 45 Multikopter im Einsatz, welche am Ende ihrer Lebensdauer ersetzt werden müssen" `359f3a73`. Tender "Multikopter" (TED 743120-2024, published 5 Dec 2024, bids due 22 Jan 2025) `936b49eb`. Award 3 Mar 2025: two framework contracts "über die Dauer von 4 Jahren mit einer Verlängerungsoption von einem Jahr"; Remote Vision GmbH (CHF 195,703.00) and Swisscom Broadcast AG (CHF 214,693.10), price type "full" ⚠ (we read it as incl. VAT); "Sämtliche Anbieter haben die gleichen Modelle angeboten" `e57b4643`. TED total CHF 410,396.1 `359f3a73`. Model and maker not named ⚠.
2. **Kantonspolizei Aargau, docked system.** RFI "Autonomes Drohnensystem" (7 Jan 2026, answers by 28 Jan 2026) `194b2985` → open tender (simap 30 Apr 2026; TED 302316-2026) `d086f7b1`, `2420b8a6` → "Digitales Luftlage- und Kollisionswarnsystem" (simap 28 Aug 2026, bids due 2 Oct 2026) `7d56d85f`. Complaints go to the Verwaltungsgericht des Kantons Aargau within 20 days `d086f7b1`. The budget decision behind it ⚠ not found.
3. **Kantonspolizei Basel-Stadt, rules first.** Most corps fly drones "Auf Empfehlung der Arbeitsgruppe der Konferenz der Kantonalen Polizeikommandanten der Schweiz (KKPKS)" `79d5cac1`. The Regierungsrat issued the pilot ordinance (in force 15 May 2024) `df2fe377`, with explanations `dea737e1`, and extended it on 14 Apr 2026 `4edfe2c3`.

### C2. Who decides at which amount (sampled)
| Canton | Rule | Amount | Proof |
| --- | --- | --- | --- |
| BS | Regierungsrat new spending to 300,000; above that the Grosser Rat; optional referendum above 1.5 million; paper to the Grosser Rat is an "Ausgabenbericht" or a "Ratschlag" (FHG §§ 26, 29, 30) | 300,000 / 1.5 m | `74847eda` |
| BS | Departments (Finanzordnung 610.110 § 25): "neue einmalige oder neue wiederkehrende Ausgaben bis 200'000 Franken" and "gebundene einmalige Ausgaben bis 300'000 Franken" | 200,000 / 300,000 | `b6e352fe` |
| ZG | Regierungsrat "neue Ausgaben bis 500 000 Franken pro Einzelfall, maximal 1 Mio. Franken pro Rechnungsjahr"; may delegate "bis 500 000 Franken an die Direktionen" (FHG § 35) | 500,000 | `334242bc` |
| BE | Regierungsrat "neue einmalige Ausgaben bis eine Million Franken", recurring to 200,000 (KV Art. 89); Grosser Rat decisions above 2 million one-off are open to referendum (KV Art. 62) | 1 m / 2 m | `5a6ac02a` |
| AG | Commitment credit needed from 250,000; Regierungsrat up to "Fr. 2 Mio."; Grosser Rat above; own message from 5 million (GAF § 28) | 250,000 / 2 m | `00da3910` |

- **Range:** directorate level 500,000 (ZG, delegated) `334242bc`; cantonal government 300,000 (BS) to 2 million (AG) `74847eda`, `00da3910`. Below these lines a department or office signs within its budget ⚠ (department rules other than ZG not saved).
- **Cities:** the Stadt Zürich Gemeindeordnung could not be read (JavaScript page) ⚠; no city sampled.
- **Native names:** Regierungsrat (cantonal government), Grosser Rat (parliament), Ratschlag and Ausgabenbericht (BS papers) `74847eda`; Verpflichtungskredit (commitment credit) `00da3910`; Regierungsratsbeschluss `4edfe2c3`; Direktionen (ZG ministries) `334242bc`. French and Italian equivalents ⚠ not collected.
- **Who supervises after:** the BS Finanzkommission is told of government spending decisions (FHG § 31) `74847eda`; the BE Finanzkommission rules on some overruns (FHG Art. 11) `0771a9ba`.
- **National bodies' own drone plans:** armasuisse MUAS framework, award 26 Sep 2025, CHF 324,300,000, "mini tender procedures in competition among the framework agreement partners" `1bd78805`, `b33619d7`. An armasuisse RFI for a Swiss drone (Taskforce Drohnen) is a lead only, not saved ⚠. fedpol and BAZG drone plans ⚠ not found.
- **Champion:** Kapo Bern's spokesman Gian Petschen speaks for its drones; "Im ganzen Kanton seien 100 ausgebildete Drohnenpilotinnen und -piloten der Polizei verfügbar" `e831b7c0`. The usual title of a corps' drone lead ⚠ not on a saved page.

## D. How the money flows
- **Cantons:** BE: the Grosser Rat treats the budget "spätestens in der Wintersession des vorangehenden Jahres" (FHG Art. 7) `0771a9ba`; the Regierungsrat adopts the task and finance plan and the Voranschlag for the Grosser Rat (KV Art. 89) `5a6ac02a`. So the buying moment is autumn budget drafting and the winter session ⚠ (other cantons not checked).
- **Investment vs operating:** above 250,000 Aargau needs a commitment credit (GAF § 28) `00da3910`. In Basel-Stadt, movable goods ("Mobilien") are capitalised as an investment above "50'000 Franken" (Finanzordnung § 37) `b6e352fe`.
- **Civil protection:** "Die Kosten im Zivilschutz werden von der zuständigen Instanz in vollem Umfang getragen (Zuständigkeitsfinanzierung)" `501405d1`.
- **Fire:** the cantonal building insurers give fire services "jährlich CHF 260 Millionen", which "fliessen in die Ausbildung, die Fahrzeuge sowie Ausrüstungen und Materialien" `b7668e64`. Whether drones qualify ⚠ (Valais and Zug subsidy rules not readable).
- **Ambulance:** ⚠ funding not saved.
- **Grants and outside money:**
  - BMVI: Switzerland takes part through an agreement in force "am 1. August 2024" `64fd9aff`. Who may apply in CH ⚠.
  - Horizon Europe: Swiss bodies are associated "rückwirkend per 1. Januar 2025" `d24a117e`.
  - Interreg VI: Swiss participation is funded through the Neue Regionalpolitik; four Interreg A areas: Oberrhein (AG, BL, BS, JU, SO), Alpenrhein, Bodensee, Hochrhein (AG, AI, AR, GL, GR, SG, SH, TG, ZH), Italien and Schweiz (GR, TI, VS), Frankreich and Schweiz (BE, FR, GE, JU, NE, VD, VS) `21c3c543`.
  - UCPM, Innosuisse, foundations, lottery funds: ⚠ not checked.
- **Provider-funded models:** Swisscom Broadcast sells drone flights as a service from its own docks `c2a9afe5`, `886973d6`. Who pays in each public case ⚠.
- **Where published:** cantonal RRBs on cantonal sites `4edfe2c3`; tenders and awards on simap `e57b4643`.

## E. Buying routes and money bands
- **Laws:** federal BöB (SR 172.056.1, in force 1 Jan 2021) `676c19db` and VöB (SR 172.056.11) `06e87938` on fedlex. Cantons and communes: IVöB 2019, joined canton by canton, plus cantonal laws `1d2a6e4f`, `47cb3e9d`. The old IVöB 2001 still applies in cantons that have not joined `47cb3e9d`, `28d6c264`.
- **Federal bands (BöB Annex 4, 2026 and 2027)** `676c19db`:

  | Procedure | Goods and services | Works |
  | --- | --- | --- |
  | Freihändiges Verfahren (direct award) | under 150,000 | under 300,000 |
  | Einladungsverfahren (invitation, "wenn möglich mindestens drei Angebote") | from 150,000 | from 300,000 |
  | Open or selective, central federal buyers (Art. 4 Abs. 1) | from 230,000 | from 2,000,000 (8,700,000 in the treaty area) |
  | Open or selective, federal utilities and companies (Art. 4 Abs. 2) | from 700,000 | as above |
  | Open or selective, rail, gas, heat sectors | from 640,000 | from 8,000,000 in the treaty area |

  - Defence and security: invitation procedure "ohne Beachtung der Schwellenwerte" for war material and goods "für Verteidigungs- und Sicherheitszwecke unerlässlich" (BöB Art. 20) `676c19db`.
- **Cantonal and communal bands (IVöB, outside the treaty area)** `28d6c264`:

  | Procedure | Goods | Services | Works (finishing / main) |
  | --- | --- | --- | --- |
  | Freihändig | under 150,000 (IVöB 2019; 100,000 under IVöB 2001) | under 150,000 | under 150,000 / under 300,000 |
  | Einladung | under 250,000 | under 250,000 | under 250,000 / under 500,000 |
  | Open or selective | from 250,000 | from 250,000 | from 250,000 / from 500,000 |

  - Treaty area for cantons, communes and districts: goods and services 350,000 (200,000 SDR), works 8,700,000; utilities 700,000; under the EU agreement private sector utilities 700,000, rail, gas and heat 640,000 `21a51e57`, `47cb3e9d`.
  - VAT is not counted in the estimate (IVöB 2019 Art. 15 Abs. 3) `47cb3e9d`.
  - Open and selective tenders and awards go on the joint federal-cantonal platform (BöB Art. 48), simap.ch `676c19db`, `d086f7b1`.
- **Below the small-purchase line:** the body's own rules apply; cantonal "three quotes" rules ⚠ not found.
- **Frameworks:** at most five years (IVöB Art. 25) `1d2a6e4f`. Drone frameworks seen:
  - Kapo BE "Multikopter": two suppliers, 4 years plus a 1-year option from Mar 2025, CHF 410,396.1 total; hand-flown, no dock words `359f3a73`, `e57b4643`.
  - armasuisse MUAS: "Eight (8) framework agreement partners are sought", mini tenders; award CHF 324,300,000 to "Dronesperhour GmbH", "Dronivo GmbH", "FIELDWORK AG" (26 Sep 2025) `b33619d7`, `1bd78805`. Army only ⚠ (whether police may call off is not stated).
  - Central buyers (BBL, armasuisse) and police buying groups between cantons ⚠ not found.
- **In-house and between public bodies:** exempt (IVöB Art. 10 Abs. 2) `1d2a6e4f`.
- **Rental and drone-as-a-service:** Swisscom Broadcast flies for clients under its own BAZL permits and files "die Sora-Anträge" for them `c2a9afe5`, `886973d6`. How DaaS is counted ⚠.
- **Innovation and pilots:** direct award is allowed for "Erstanfertigungen (Prototypen) oder neuartige Leistungen" from a research or trial contract (IVöB Art. 21) `1d2a6e4f`. RFIs appear on simap `194b2985`.
- **Donations:** ⚠ not found.
- **Urgency and add-ons:** direct award when a change of supplier for "Ersetzung, Ergänzung oder Erweiterung bereits erbrachter Leistungen" is not possible (IVöB Art. 21) `1d2a6e4f`. This is the route for adding docks to an existing network.
- **Changes in the last 24 months:** thresholds unchanged for 2026/27 (BPUK circular, "Bern, 26. November 2025") `47cb3e9d`; BöB Annex 4 restated from 1 Jan 2026 `676c19db`. Pending bills ⚠ not checked.
- **Complaints:** to the cantonal administrative court from the invitation threshold (IVöB Art. 52) `1d2a6e4f`; the Kapo AG notice names the Verwaltungsgericht des Kantons Aargau, 20 days `d086f7b1`. Court registers ⚠ not saved.

## F. Permissions to fly drones and docks
1. **State flights: an exemption today, the ordinance is a draft.**
   - Civil state aviation covers "dringende Einsätze im öffentlichen Interesse, die von Blaulichtorganisationen (Polizei, Zollbehörden, Feuerwehr und Rettungsdiensten) oder in deren Auftrag durchgeführt werden", plus search and rescue and natural disasters `6b555316`.
   - The test is the purpose: it "hängt folglich nicht primär von der Betreiberin oder dem Betreiber ab, sondern vom Zweck"; a commune's survey flights stay civil `6b555316`.
   - "Solche Bestimmungen gibt es derzeit nicht"; while the ordinance is drafted the BAZL "nimmt ... die Flüge der betroffenen Betreiberinnen und Betreiber in diesem Bereich von den Vorschriften der Zivilluftfahrt aus" `6b555316`.
   - **Draft Staatsluftfahrtverordnung (StLFV):** in consultation since June 2025; "Wann sie in Kraft treten wird, ist noch offen" `6b555316`. It covers civil authorities "oder durch sie beauftragte private Flugbetriebsunternehmen oder Betreiber von unbemannten Luftfahrzeugsystemen" (Art. 1) `605081fb`.
   - Draft Art. 26: up to 25 kg, VLOS, 120 m; outside these "so gilt das Betriebsrisiko als erhöht", with a risk assessment (Art. 27) and a "Sicherheitsmanagementsystem" `605081fb`.
   - **Status: proposed, not in force** `6b555316`.
2. **Registration:** the operator registration duty stays for state flights `6b555316`. Draft Art. 33: register with the BAZL and switch on remote ID, which police or customs may switch off `605081fb`. No public register of police drones ⚠.
3. **Operator approval and training:** draft Art. 29: pilots need the A2 certificate plus mission training; Art. 31: operators declare operations to the BAZL `605081fb`. Kapo GR has a militia drone group; Kapo BE 100 pilots `e831b7c0`. Schutz & Rettung Zürich trained "neun Drohnenpiloten" `20563b7f`. No national police drone course found ⚠.
4. **BVLOS and docks:** civil flights outside the open category need a BAZL authorisation in the specific category; SORA where no STS or PDRA fits `62be7d31`. No federal rule names docks ⚠. Under the draft StLFV a state BVLOS flight is raised risk `605081fb`. Swisscom's validation flights run from docking stations "in Oberbipp, Härkingen und Zuchwil" on "zutrittskontrollierten Dächern"; they are a step to "eine offizielle Drohnenflugbewilligung"; the permit "läuft bis am 17.1.2027" `886973d6`.
5. **Airspace:** even exempt state flights need leave near aerodromes, in control zones and wildlife reserves, and must check NOTAMs in the DABS `6b555316`. Geneva put its cantonal police unit for aerial safety, prison office and nature office on the "Swiss Drone Portal" with Skyguide (2026) `849c0691`. Fribourg has cantonal no-fly zones and exemption requests `f3d11746`.
6. **Camera and privacy:**
   - **Basel-Stadt:** the drone ordinance rests on § 9a IDG; the cantonal data protection officer reviewed it in advance (Vorabkontrollbericht) `79d5cac1`, `dea737e1`. Footage not needed for prosecution is deleted "innerhalb von 96 Stunden" `e831b7c0`.
   - The BS Grosser Rat pushback: interpellation 24.5197.01 "Basler Polizei setzt sich mit Test von Drohnen über den Grossen Rat hinweg" (May 2024) `ed9434bf`.
   - "Als einziger Deutschschweizer Kanton hat Basel-Stadt eine Drohnenverordnung geschaffen"; elsewhere drones count as "technisches Mittel der Videoüberwachung" under the police law `e831b7c0`.
   - **Bern:** interpellation 284-2025 (11 Nov 2025) asks about the legal basis for drone video at demonstrations `8f8d34ae`. Answer ⚠ not saved.
   - **Zug:** interpellation 3782.1 (21 Aug 2024) asks about contracts with Swisscom Broadcast and data protection `f7880094`. Answer ⚠ not saved.
   - **Federal data protection:** Le Temps (20 Aug 2024), paywalled, headline and lead only `e1571f6f` ⚠.
   - No municipal camera permission found ⚠.
7. **Dock site permits:** Swisscom places its docking stations on access-controlled roofs `886973d6`. No building or placement rule found ⚠.
8. **Civil operators:** BAZL specific-category authorisations `62be7d31`.
9. **Public records:** BAZL authorisations are not published ⚠. Traces: municipal notices such as Härkingen's FAQ `886973d6`, cantonal ordinances `df2fe377`, simap tenders `d086f7b1`.
10. **Time to permit:** no figure ⚠. Swisscom announced its network for autumn 2024 `c2a9afe5` and still flies validation flights to 17 Jan 2027 `886973d6`. State operators need no BAZL permit today `6b555316`; under the draft, a move to docks adds BVLOS risk work `605081fb`.
11. **Chinese drones (DJI):**
    - Federal Council answer to 26.7188: no general rule; "Bei Beschaffungen für die Armee werden sicherheitsrelevante Risiken ... systematisch geprüft"; for the running mini-drone buy it looks at the «Blue Label», "das ausweist, dass das betreffende System keine chinesischen Komponenten enthält"; "eine lückenlose Überprüfung der Herkunft sämtlicher Technologien jedoch nur beschränkt möglich" `e647fce8`.
    - Curia Vista (searched 6 Nov 2026 through its OData service): no other business with "DJI" or "chinesische Drohnen" ⚠ (the search is not a page).
    - No cantonal paper naming DJI in the Basel, Bern, Zug, Zurich or Geneva papers read `ed9434bf`, `8f8d34ae`, `f7880094`, `58b07d2b`, `849c0691`.
    - **Reading:** the Blue Label is an army buying criterion, not a police ban; a public body flies a DJI Matrice 210 V2 `20563b7f`. No federal or cantonal ban on DJI for police was found ⚠.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "No robots file" means HTTP `404`; "no answer" means the host did not resolve or reply.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | agvchapp.bfs.admin.ch commune register | BFS | Cantons, districts, communes since 1848, with valid-from dates | Free | Crawl-delay 10, `Disallow: /api*` (the CSV is under /api) | CSV snapshot per date | `fa66fba0`, `b81d8044` (no drone) | Universe import | None |
| 1 | Accounts | kkpks.ch | KKPKS | 26 cantonal corps, Stadtpolizei Zürich, concordats, SVSP | Free | Blocks `/dist/`, `/assets/addons/`, `/_old/` | None | `1e14b9a7`, `3f5be541`, `bea5d23a` (no drone) | Universe import | None |
| 1 | Accounts | feukos.ch fire statistics; vkg.ch | FKS; VKG | Fire organisations per canton; building insurers | Free | feukos WordPress default; www.vkg.ch no robots file; cms.vkg.ch `Disallow: /documents/` | PDF | `9edf389e`, `5ba556b9`, `47429911`, `b7668e64` (no drone) | Proof pages | None |
| 1 | Accounts | babs.admin.ch; vtg.admin.ch; bazg.admin.ch; 144.ch | BABS; Armee; BAZG; IVR | Civil protection, military police, customs, rescue services | Free | admin.ch hosts allow all; 144.ch WordPress default | None | `501405d1`, `e6d60727`, `195ac5d0`, `0972cdf1` (no drone) | Proof pages | None |
| 2 | Decisions | bs.ch RRB and press; grosserrat.bs.ch | Kanton Basel-Stadt | Government resolutions, ordinances, interpellations | Free | bs.ch crawl-delay 10; grosserrat.bs.ch Joomla default, blocks CCBot and GPTBot | PDF per RRB | `4edfe2c3`, `dea737e1`, `79d5cac1`, `ed9434bf` | Saved search | None |
| 2 | Decisions | ogd.parl.apps.be.ch; kr-geschaefte.zug.ch; zh.ch RRB | Grosser Rat BE; Kantonsrat ZG; Regierungsrat ZH | Interpellations and answers | Free | ogd.parl.apps.be.ch no robots file; kr-geschaefte.zug.ch comments only, no rules; zh.ch sitemap line only | PDF | `8f8d34ae`, `f7880094`, `58b07d2b` | Saved search | ⚠ Answers to BE and ZG questions |
| 3 | Tenders | simap.ch | Verein simap.ch | Federal, cantonal and communal tenders, RFIs, awards | Free | Blocks admin, user-account, vendor-profile, templates and error pages; no rule for `/api/` | Publication API (JSON) | `d086f7b1`, `194b2985`, `7d56d85f`, `e57b4643` | Tender connector | ⚠ Decide a simap connector |
| 3 | Tenders | ted.europa.eu, buyer country CHE | EU Publications Office | Swiss treaty-area notices | Free | Blocks dashboard, login, `/web/`, `/documents/`, `/image/` | Search API | `2420b8a6`, `359f3a73`, `936b49eb`, `1bd78805`, `b33619d7` | Tender connector | None |
| 3 | Thresholds | bpuk.ch; fedlex.admin.ch | BPUK/InöB; Bundeskanzlei | IVöB, thresholds, BöB, VöB, BV | Free | bpuk.ch TYPO3 default; www.fedlex.admin.ch allows all but print views; fedlex.data.admin.ch `Disallow: /filestore/*` (where we read the XML and HTML) | PDF; fedlex filestore XML/HTML | `47cb3e9d`, `28d6c264`, `21a51e57`, `1d2a6e4f`, `676c19db`, `06e87938`, `7125be00` | Proof pages | None |
| 4 | Budget | Cantonal law collections (bs.lexwork.naz.ch, gesetzessammlungen.ag.ch, bgs.zg.ch, belex.sites.be.ch) | Cantons | Finance laws, signing limits | Free | bs.lexwork.naz.ch no robots file; the other three block quick search, systematic and chronology search | PDF per law | `74847eda`, `00da3910`, `334242bc`, `0771a9ba`, `5a6ac02a` (no drone) | Proof pages | ⚠ City Gemeindeordnungen |
| 5 | Grants | regiosuisse.ch; sbfi.admin.ch; fedlex BMVI agreement | regiosuisse; SBFI; Bundeskanzlei | Interreg, Horizon, BMVI | Free | regiosuisse Drupal default; sbfi allows all | None | `21c3c543`, `d24a117e`, `64fd9aff` (no drone) | Saved search | None |
| 6 | Permission | bazl.admin.ch | BAZL | State flights, specific category, StLFV draft | Free | Allows all | PDF | `6b555316`, `62be7d31`, `605081fb` | Saved search | ⚠ BAZL list of authorisations |
| 6 | Permission | ge.ch; fr.ch | Canton GE; Canton FR | Drone portal, no-fly rules | Free | Drupal default | None | `849c0691`, `f3d11746` | Saved search | None |
| 6 | Permission | haerkingen.ch | Gemeinde Härkingen | Swisscom FAQ on validation flights | Free | Blocks `/route/`; **ClaudeBot and anthropic-ai: `Disallow: /`** (also GPTBot, CCBot and others) | PDF | `886973d6` | Lead only | None |
| 7 | Privacy | letemps.ch | Le Temps | Swisscom network and the data protection officer | Paid (paywall) | **ClaudeBot, anthropic-ai and Claude-Web: `Disallow: /`**; `Content-Signal: ai-train=no` | RSS | `e1571f6f` (headline only) | Wayback only | ⚠ Paste the article |
| 8 | Parliament | ws.parlament.ch OData (Curia Vista); parlament.ch | Parliamentary Services | Federal questions and Federal Council answers | Free | ws.parlament.ch no robots file; www.parlament.ch blocks SharePoint system paths and `/publish/` | OData API (XML) | `e647fce8` | Saved search | None |
| 9 | Training | ⚠ not found (Schweizerisches Polizei-Institut not checked) | | | | | | none | ⚠ | ⚠ |
| 10 | Associations | kkpks.ch; svsp.info | KKPKS; SVSP | Police working groups; city police chiefs | Free; svsp members behind a login | svsp.info MODX default | None | `79d5cac1` (KKPKS working group) | Proof pages | ⚠ SVSP member list |
| 11 | News | srf.ch; Google News | SRF | Police drone counts per canton | Free | Blocks search, `/article/*` and login; **claudebot: `Disallow: /`** (also gptbot, ccbot and others) | Google News RSS ⚠ | `e831b7c0`, `349ac153` | Saved search; Google News | None |
| 11 | News | stadt-zuerich.ch media releases | Stadt Zürich | Schutz & Rettung Zürich news | Free | Allows `/`; blocks print, search, `/appl/`, `/apps/` | None | `20563b7f` | Newsroom feed ⚠ | None |
| 12 | Dealers | dronesolutions.ch | Dronesolutions | DJI Dock 2 police install (2024) | Free | WordPress default, crawl-delay 10 | None | `f5325e4b` | Lead only | None |
| 13 | Competitors | swisscom.ch | Swisscom | Drone network, BERNEXPO case | Free | Blocks `/etc/`, `/errors/`, `/mobile/`, beta business pages; no Claude group | None | `c2a9afe5`, `3ce940de`, `d4f1f334`, `b18c8276`, `d10ceb59` | Saved search | None |
| 14 | Job ads | **not searched** ⚠ (candidates: cantonal job portals, police pages) | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of paywalled pages (Le Temps) | Free | No robots file | Wayback API | none used | Fallback in the collectors | None |

Other hosts checked: ris.bern.ch and www.gl.ch gave no answer; www.armasuisse.ch has no robots file.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.**

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): `CH` maps to German (`CH: "de"`), so every Swiss agency is searched with the German list unless its name matches a French pattern. `languageForAgency` checks CH names for "police locale", "zone de police", "police fédérale", "pompiers", "protection civile" (French) and "polizei", "feuerwehr" (German) only. So "Police cantonale de Genève" or "Police cantonale vaudoise" fall back to German, and there is no Italian rule at all, so "Polizia cantonale" (Ticino) is searched in German ⚠ (our reading of the code). The German dock list (Drohnenstation, Dock, Ersthelfer, First Responder, Drohnenhangar) misses every dock word seen on Swiss pages below: Dockingstation, Droneport, Drone-in-a-Box, Drohnennetzwerk. "Drohnenstation" and "Drohnenhangar" were not seen on any Swiss saved page.

### German (de)
1. **Drone:** Drohne, Drohnen, Polizeidrohnen, Drohnenflüge, Drohneneinsätze `e831b7c0`; unbemannte Luftfahrzeuge `79d5cac1`; Multikopter `359f3a73`, `e57b4643`; Drohnenpikett, Wärmebildkamera `20563b7f`; UAS-Betreiber, Fernpilotenzertifikat `605081fb`; "Autonomes Drohnensystem", Fixed-Wing-VTOL-Drohnen `194b2985`; "Unbemannte luftgestützte Einsatzunterstützung" `d086f7b1`.
2. **Dock:** Dockingstation, Dockingstations `349ac153`, `886973d6`; Droneport `194b2985`; Drone-ports `d086f7b1`, `2420b8a6`; Drone-in-a-Box-Einheiten, Drohnennetzwerk `c2a9afe5`.
   - ⚠ Not seen on a Swiss saved page: Drohnendock, Drohnenstation, Drohnenhangar.
3. **DFR:** "automatisierte Einsätze aus Drone-ports" `d086f7b1`; vollautonom zum Einsatzort (vendor) `f5325e4b`. ⚠ No agency DFR phrase found.
4. **DJI as written:** "DJI Dock 2", "Matrice 3TD" (vendor) `f5325e4b`; "DJI Matrice 210 V2" `20563b7f`.
5. **Competitors and dock players:** Swisscom Broadcast, Nokia Drone Networks `c2a9afe5`; Operation Control Center `d10ceb59`; Remote Vision GmbH `e57b4643`; Dronesperhour, Dronivo, FIELDWORK (army framework) `1bd78805`.
6. **Agencies:** Kantonspolizei, Kapo, Regionalpolizeien `e831b7c0`; Blaulichtorganisationen, Zollbehörden, Feuerwehr, Rettungsdiensten `6b555316`; Einsatzleitzentrale `20563b7f`; Zivilschutz `501405d1`; Sanitätsnotrufzentralen `0972cdf1`; Gebäudeversicherungen `47429911`.
7. **Procurement:** Ausschreibung `d086f7b1`; Zuschlag, Rahmenverträge, Verlängerungsoption `e57b4643`; Freihändiges Verfahren, Einladungsverfahren `676c19db`; RFI `194b2985`; Staatsvertragsbereich `21a51e57`; Schwellenwerte `47cb3e9d`.
8. **Decision and budget:** Regierungsratsbeschluss, Teilrevision `4edfe2c3`; Pilotversuch `df2fe377`; Interpellation, Grosser Rat `ed9434bf`; Vorstoss `8f8d34ae`; Auszug aus dem Protokoll, Anfrage `58b07d2b`; Verpflichtungskredit `00da3910`; Ratschlag, Ausgabenbericht `74847eda`.
9. **Permission:** Staatsluftfahrt, Kontrollzonen, NOTAM, DABS `6b555316`; spezielle Kategorie, SORA, STS, PDRA `62be7d31`; Validierungsflüge, Drohnenflugbewilligung `886973d6`; Sicherheitsmanagementsystem `605081fb`; Ausnahmegesuche `f3d11746`; Staatsluftverordnung (Kapo AG spelling) `d086f7b1`.
10. **Counter-drone (keep apart, not DFR):** Drohnenabwehr, "Kritische Infrastruktur vor Drohnen schützen" `58b07d2b`; Drohnenabwehrmitteln `e647fce8`.
11. **Events:** ⚠ none found.

### French (fr)
1. **Drone:** drone, drones, pilotes de drone `849c0691`; vols de drones `d4f1f334`.
2. **Dock:** unités Drone-in-a-Box, réseau suisse de drones `d4f1f334`. ⚠ station d'accueil: not in any saved Swiss text.
3. **DFR:** ⚠ not found.
5. **Competitors:** Swisscom Broadcast, Nokia `d4f1f334`.
6. **Agencies:** police cantonale, brigade de sûreté du domaine aérien `849c0691`.
9. **Permission:** guichet numérique unique, Swiss Drone Portal `849c0691`.
- Privacy: préposé fédéral à la protection des données ⚠ (headline only) `e1571f6f`.

### Italian (it)
1. **Drone:** droni `b18c8276`.
2. **Dock:** unità Drone-in-a-Box, rete di droni `b18c8276`. ⚠ docking station: not in the saved Italian text.
6. **Agencies:** ⚠ no Ticino official page saved.
9. **Permission:** pratiche Sora `b18c8276`.

## I. Market context
1. **Drone and dock users.**

   | Body | What | Dock? | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | An unnamed Kantonspolizei | "ein weiteres hochmodernes DJI Dock 2" with Matrice 3TD (16 Aug 2024) | **Yes, DJI Dock 2; canton not named** | Vendor page only (weak) | `f5325e4b` |
   | Kantonspolizei Aargau | Tender for drones flown from "Drone-ports"; RFI on fixed-wing VTOL | **Planned; maker open** | Official (simap, TED) | `d086f7b1`, `194b2985`, `2420b8a6` |
   | Gemeinde Blatten (VS) | Swisscom drone guards the exclusion zone, "ferngesteuert aus Bern"; docking station in Wiler | **Yes, Swisscom Broadcast** (hardware ⚠) | Press plus Swisscom FAQ | `349ac153`, `886973d6` |
   | BERNEXPO (private) | Automated perimeter flights from Swisscom's Operation Control Center | Swisscom Broadcast (hardware ⚠) | Vendor page | `d10ceb59`, `886973d6` |
   | Swisscom test sites Oberbipp, Härkingen, Zuchwil | Validation flights from roof docking stations to 17 Jan 2027 | Swisscom with Nokia | Municipal notice | `886973d6`, `c2a9afe5` |
   | Kantonspolizei Bern | 60 new multicopters, 852 operations in 2024 | No | Official (TED, simap) plus SRF | `359f3a73`, `e57b4643`, `e831b7c0` |
   | Kantonspolizei Zürich; GR; SG; AG; FR; VS; TG | Plain drones (block B2) | No | Press (SRF) | `e831b7c0` |
   | Kantonspolizei Basel-Stadt | Pilot since 15 May 2024 under the ordinance | No | Official | `79d5cac1`, `df2fe377` |
   | Schutz & Rettung Zürich | "DJI Matrice 210 V2", hand-flown "in Sichtdistanz", about CHF 25,000 (2020) | No | Official (city) | `20563b7f` |
   | Armee (armasuisse) | MUAS framework | No ⚠ | Official (TED) | `1bd78805` |

2. **DJI dealers and integrators:** Dronesolutions (dock install at a Kantonspolizei) `f5325e4b`. Dronivo is an army framework partner `1bd78805`; whether it sells DJI ⚠. Kapo BE's suppliers Remote Vision and Swisscom Broadcast offered "die gleichen Modelle" `e57b4643`; the model ⚠.
3. **Competitors and dock networks:**
   - **Swisscom Broadcast with Nokia Drone Networks:** "Drone-in-a-Box-Einheiten", nationwide, incl. "Polizei-Einsätze" `c2a9afe5`, `3ce940de`; about 6,000 drone flights for customers in two years, most beyond sight; public references BERNEXPO and Gemeinde Blatten `886973d6`. The network's size and pricing are in syndicated press only ⚠.
   - **Kapo Bern framework (Swisscom Broadcast and Remote Vision):** from Mar 2025, 4 years plus 1; ends about Mar 2029, or 2030 with the option (our reading) `e57b4643`. This is the switching window.
   - Zug asked if the canton has contracts with Swisscom Broadcast "oder ähnlichen Unternehmen" (Aug 2024) `f7880094`. Answer ⚠.
   - Swiss makers (Wingtra, Flyability): ⚠ no public-safety customer on a saved page.
4. **Bodies, events, media:** KKPKS working group on police drones `79d5cac1`; Skyguide and the Swiss Drone Portal `849c0691`; SRF as the main source on police drone counts `e831b7c0`. ⚠ No events and no national drone strategy found.
5. **Parliament:** federal 26.7188 (Blue Label) `e647fce8`; BS 24.5197.01 `ed9434bf`; BE 284-2025 `8f8d34ae`; ZG 3782.1 `f7880094`; ZH RRB 470/2026 on protecting critical infrastructure from drones `58b07d2b`.
6. **Price benchmarks:**
   - Kapo BE: "400'000 Franken" for 60 drones per simap (SRF) `e831b7c0`; award CHF 195,703.00 and CHF 214,693.10, price type "full" ⚠ (VAT reading) `e57b4643`. Purchases.
   - Schutz & Rettung Zürich: "rund 25'000 Franken" for its drones (purchase, 2020; VAT not stated ⚠) `20563b7f`.
   - No dock price and no drone-as-a-service price found ⚠.
7. **Dealer channel:** ⚠ no DJI Enterprise dealer framework found. The Kapo BE award names suppliers but not the maker `e57b4643`.

## J. Gaps and owner decisions
1. **Kantonspolizei Aargau: bid/no-bid or partner.** Bids closed on 8 Jun 2026 `2420b8a6` and the collision warning tender on 2 Oct 2026 `7d56d85f`. Decide: record No bid, or watch simap for the award (Zuschlag) and approach the winner as a partner (FlytBase on DJI Dock only fits if a DJI offer is allowed; the RFI points to fixed-wing VTOL) `194b2985`.
2. **Which canton runs the DJI Dock 2?** Only Dronesolutions says "bei der Kantonspolizei" `f5325e4b`. Ask the dealer, or search cantonal police news and simap awards. Until an official page names the canton, it is not a Confirmed DJI dock.
3. **Kapo Bern's maker.** Read the simap award (project 334dbc12) documents or ask Kapo BE which model "Sämtliche Anbieter" offered `e57b4643`. If DJI, Kapo BE becomes a prospect for docks at the 2029 renewal.
4. **Approve the word list** (block H) and fix the Swiss language rules: add "police cantonale" to the French CH pattern, an Italian rule ("polizia", "polizia cantonale") for TI, and Dockingstation, Droneport, Drone-in-a-Box, Drohnennetzwerk to the German dock list ⚠ (code change for a person to make).
5. **Re-save the BS Finanzhaushaltverordnung 610.110** (`https://bs.lexwork.naz.ch/de/dta/610.110.pdf`): the saved copy holds Austrian law (see below).
6. **simap connector:** decide whether to add simap's publication API as a tender connector (robots.txt has no rule for `/api/`; recorded only).
7. **Gaps (not reached):** cantonal languages; cantons in the IVöB 2019; Rega, prisons, ports, airports, forestry; BE and ZG government answers; the EDÖB position (Le Temps, paywalled); the armasuisse Taskforce Drohnen RFI; city police and city signing limits (Stadt Zürich, Stadt Bern); fire subsidy rules (VS, ZG); UCPM and Innosuisse; Ticino pages; training bodies; job ads; events.
8. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not usable (do not cite):
- `faf43098` addressed to the BS Finanzhaushaltverordnung 610.110 (`bs.lexwork.naz.ch/de/dta/610.110.pdf`), but its text is the Austrian "Bundesvergabegesetz 2018" from ris.bka.gv.at: a page whose text does not match its address (the pdf-save temp-file clash of 5 and 6 Nov). Re-saved correctly on 6 Nov 2026 as `b6e352fe`, which the BS lines now cite.
- `4a4b222a` parlament.ch OData 26.7188 as JSON: umlauts stored as \u escapes; use `e647fce8`.
- `339b96ef` SRF police drone article: a second (pasted) copy of `e831b7c0`; use `e831b7c0`.
- `4b48341b` bs.ch press release on the Basel police drone pilot: a second (pasted) copy of `79d5cac1`; use `79d5cac1`.
- Thin or partial but cited: `e1571f6f` (Le Temps, paywall, headline and lead only); `58b07d2b` (Zurich RRB, text in fragments); `06e87938`, `676c19db`, `7125be00`, `64fd9aff` are titled "input-de" (fedlex HTML), content fine; `f5325e4b` is a vendor page; `f7f55611` names directors, not accessions.

## Full page ids
Every id cited above, in full (sorted):
```
00da3910-d7af-451e-9aec-bceb0ae1b11e 06e87938-f7f7-4159-9b61-a37db53e3e10
0771a9ba-6af2-4be5-a97d-d7901b0e5fe0 0972cdf1-3fdc-4231-88a4-3c21d1d02c1f
194b2985-a7d0-4cfd-b7f0-7f5aa52936ef 195ac5d0-b7cf-4f4f-8aac-130d13f427b0
1bd78805-cba7-4b04-b2fd-dd20d5c1b59e 1d2a6e4f-5eca-4ec7-92af-d858a54fb2fe
1e14b9a7-37f9-4719-823c-1a96ac94b218 20563b7f-2d63-4809-b0a1-951b54e842f5
21a51e57-ba35-49c4-9e1e-768febd18d36 21c3c543-d296-4ac1-a6bc-662ecbe2ce82
2420b8a6-1102-4782-8ac1-8861e92965c1 28d6c264-99d3-488a-b32d-fe4022aeddae
334242bc-2610-4edc-b00f-873931b71c9c 339b96ef-53b5-42e9-992e-12584505ea34
349ac153-edb9-4236-bae7-25834443205c 359f3a73-306e-44a1-8a3b-94ca85d69a28
3ce940de-5540-456a-a345-334c2f5ca96a 3f5be541-cac6-407e-9e4d-a8c441a5d13b
47429911-3a06-40c3-99dd-307339c7ad15 47cb3e9d-f428-47a3-a82e-e911f036cf3a
4a4b222a-de4b-4956-b64f-a61770b32d28 4b48341b-7225-44ea-8945-0b35be8d2355
4edfe2c3-e5f1-4da9-8c47-6d8683e35bb4 501405d1-1151-4f33-9700-ab6d20e205e6
58b07d2b-860a-48de-919b-9e650d55267c 5a6ac02a-be77-43f8-bb10-10dcc4a71e8d
5ba556b9-70c5-41f7-8065-2d94421d7134 605081fb-eca4-4e24-8fd9-6f30c0b189b0
62be7d31-aae1-46ed-81d4-029f3204c5c1 64fd9aff-29f3-45d5-9182-16a824a640f8
676c19db-beba-44e4-8da4-ebd3b5d4319b 6b555316-a93d-4041-be77-7a1eccd629c6
7125be00-12d1-4697-8cbb-77349256a68f 74847eda-608e-44d2-badf-f3bad2ca9bf6
79d5cac1-7fd5-40de-aec7-9125d8c88c8b 7d56d85f-3bcf-4755-8963-e663f9e63bae
849c0691-1bc5-401f-89a9-2b9aae087b69 886973d6-bbd2-445b-9fc1-5e4d576190c8
8f8d34ae-aa7d-46d6-a003-79eee2f67ff3 936b49eb-7c75-451e-8861-b45427ba907e
9edf389e-cfd1-4ccb-a8d5-ec43f141216f b18c8276-1ea3-40a0-b5b1-e59953c25605
b33619d7-4e31-4a4c-b922-4ad56b8f8aff b7668e64-8c1c-409a-ad68-983ed76cb3ae
b81d8044-6322-413e-afab-b0d9e76b8a32 bea5d23a-7ab8-4479-ab1f-43106f4c381f
c2a9afe5-a0e3-4d5e-a90f-501e43e64076 d086f7b1-5f69-444f-a61c-65255ac15ece
d10ceb59-1640-4e2f-b755-4b56b2f8e770 d24a117e-d297-4a9f-89b2-ee3c7ab7b0e8
d4f1f334-9c77-4328-a43e-8428396bc6c9 dea737e1-9312-443c-b216-81152d98e74b
df2fe377-2d95-4590-bedb-dbe1e3eb0338 e1571f6f-b49b-45c4-ac28-d3f49ea573eb
e57b4643-fb1f-432d-860f-d3e6d23649db e647fce8-87fe-45ee-96fb-f0b33413f07f
e6d60727-41e5-4dd9-8d30-20304328bed5 e831b7c0-39b1-42d4-b1d3-bedca32318d9
ed9434bf-d1be-4fd1-803f-86fc2dd4f425 f3d11746-243a-42a8-9aaa-a41715b4273c
f5325e4b-9c61-47c6-89d4-af08f57e88ac f7880094-5cfc-431e-8076-3adacf1b48b2
f7f55611-fed3-4e35-a779-0dab789f8e22 fa66fba0-d42c-414f-b5cf-50dff67ae652
faf43098-54f9-4223-9134-d2bc079b32a9 b6e352fe-96b2-49bd-a38a-021fa76ab5ed
```
