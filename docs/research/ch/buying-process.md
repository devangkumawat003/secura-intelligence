# How a Swiss public-safety body buys a drone or a dock (process map)

Switzerland · 6 Nov 2026 · Built on the Phase 0 map (`country-map.md` blocks B–E) and its saved law pages. Every money band is in `thresholds.json` with its quote, and code checked it against the saved page (`scripts/research/quote-check.mts`): **37/37 found**. Ids are saved pages; ⚠ = not confirmed on a saved page. Amounts are CHF without VAT ("Die Mehrwertsteuer wird bei der Schätzung des Auftragswertes weiterhin nicht berücksichtigt" `47cb3e9d`).

## The organisations in one picture
- **Confederation (Bund).** Federal buyers fall under the BöB (SR 172.056.1, in force "1. Januar 2021") `676c19db`. The public-safety ones in the app are fedpol (under EJPD), BAZG (customs and border), BABS (civil protection, under VBS), armasuisse (the VBS procurement office) and the army's Kommando Militärpolizei.
- **26 cantons.** Each canton runs its own police corps, civil protection office and, in 19 cantons, a cantonal building insurer. Cantons and communes buy under the IVöB 2019, which each canton joins on its own. Cantons that have not joined still use the IVöB 2001 `1d2a6e4f`, `47cb3e9d`. Which cantons have joined is ⚠ (no accession list saved).
- **Cities and communes.** Communes run local fire brigades, and some run city police (Zürich, Winterthur, St. Gallen, Lausanne, Genève, Lugano) and career brigades (17 nationwide, of which 14 are public) `79c67d53`.
- **Cantonal building insurers (Gebäudeversicherungen).** They are public-law bodies. "In jenen Kantonen mit Gebäudeversicherungen sind die entsprechenden Aufgaben diesen übertragen", and they finance "Fahrzeugen, Materialien, Ausrüstungen" `7cf17310`. Together they give fire services "jährlich CHF 260 Millionen" `b7668e64`. **For fire-service equipment, the insurer is the funder to know.**
- **Rescue bodies.** Rega and Alpine Rettung Schweiz are foundations. REDOG and SLRG are associations, and Air Zermatt and Air-Glaciers are companies. They are public buyers only where an object is "zu mehr als 50 Prozent der Gesamtkosten mit öffentlichen Geldern subventioniert" (IVöB Art. 4 Abs. 4 b) `1d2a6e4f`.

## The money bands (in force 6 Nov 2026)
**Cantons and communes (IVöB, outside the treaty area)** `28d6c264`, unchanged for 2026/27 `47cb3e9d`:

| Procedure | Goods | Services | Works (finishing / main) |
| --- | --- | --- | --- |
| Freihändige Vergabe (direct award) | under 150,000 (IVöB 2019); under 100,000 (IVöB 2001) | under 150,000 | under 150,000 / under 300,000 |
| Einladungsverfahren (invitation) | under 250,000 | under 250,000 | under 250,000 / under 500,000 |
| Offenes / selektives Verfahren (open or selective) | from 250,000 | from 250,000 | from 250,000 / from 500,000 |

Treaty area (WTO GPA) for cantons, communes and districts: goods and services 350,000; works 8,700,000. Utilities: 700,000 `21a51e57`.

**Federal buyers (BöB Annex 4, values "für die Jahre 2026 und 2027")** `676c19db`:

| Procedure | Goods and services | Works |
| --- | --- | --- |
| Freihändiges Verfahren | under 150,000 | under 300,000 |
| Einladungsverfahren ("wenn möglich mindestens drei Angebote") | from 150,000 | from 300,000 |
| Open or selective, central federal buyers (Art. 4 Abs. 1: fedpol, BAZG, BABS, armasuisse) | from 230,000 | from 2,000,000 (8,700,000 in the treaty area) |
| Open or selective, federal utilities and companies (Art. 4 Abs. 2 a–e) | from 700,000 | 8,700,000 in the treaty area |
| Open or selective, rail, gas and heat (Art. 4 Abs. 2 f–h) | from 640,000 | 8,000,000 in the treaty area |

### What changed in the last 24 months
- Cantonal thresholds: "bleiben für die Jahre 2026/2027 unverändert" (INöB circular, Bern, 26 Nov 2025) `47cb3e9d`.
- Federal Annex 4: restated "in Kraft seit 1. Jan. 2026" with the same values `676c19db`.
- Proposed only: the state aviation ordinance (StLFV) for drone flights, in consultation since June 2025 with no date set `6b555316`, `605081fb`. It is not a procurement change.
- Pending procurement bills: ⚠ not checked.

## Every way to buy
1. **Small buy, direct award (under 150,000 goods).** One or a few drones, for example Schutz & Rettung Zürich's drones for "rund 25'000 Franken" (2020) `20563b7f`. These leave no public notice: only a budget line, an invoice and maybe a government or department decision. Below this band, the canton's or commune's own finance rules apply (see Internal rules). A cantonal "three quotes" rule is ⚠ not found.
2. **Invitation (150,000–250,000 in cantons).** At least three offers where possible. There is no public notice, but complaints are allowed from this value: "mindestens ab dem für das Einladungsverfahren massgebenden Auftragswert die Beschwerde an das kantonale Verwaltungsgericht" (IVöB Art. 52) `1d2a6e4f`. A small dock deployment likely falls here ⚠ (no dock price on a saved page).
3. **Open or selective tender (from 250,000 in cantons, 230,000 for central federal buyers).** It is published on simap.ch, the "gemeinsam von Bund und Kantonen betriebenen Internetplattform" (BöB Art. 48) `676c19db`. Above the treaty threshold it also goes to TED. Examples:
   - Kantonspolizei Aargau "Unbemannte luftgestützte Einsatzunterstützung", flights "aus Drone-ports" (simap 30 Apr 2026; TED 302316-2026) `d086f7b1`, `2420b8a6`, after an RFI `194b2985`.
   - Kapo Bern "Multikopter" (TED 743120-2024) `936b49eb`.
4. **Framework agreements (Rahmenverträge).** At most five years: "Die Laufzeit eines Rahmenvertrags beträgt höchstens fünf Jahre. Eine automatische Verlängerung ist nicht möglich" (BöB Art. 25, IVöB Art. 25) `676c19db`, `1d2a6e4f`.
   - Kapo BE framework: two suppliers (Remote Vision GmbH, Swisscom Broadcast AG), 4 years plus a 1-year option, awarded 3 Mar 2025 `e57b4643`.
   - armasuisse MUAS framework: CHF 324,300,000, mini tenders among the partners, army only ⚠ `1bd78805`, `b33619d7`.
   - Central buyers (BBL) and police buying groups between cantons: ⚠ none found. Who may call off a framework is set in each framework notice. The Kapo BE and MUAS notices name only their own buyer.
5. **Joint buying between cantons.** The four police concordats and the IKAPOL agreement are for mutual help `3f5be541`. A joint drone tender is ⚠ not found. If several buyers join under different thresholds, those of the buyer with the largest share apply (BöB Art. 16) `676c19db`.
6. **In-house.** No tender is needed "bei unselbständigen Organisationseinheiten des Auftraggebers" (IVöB Art. 10 Abs. 2 c) `1d2a6e4f`, or from controlled in-house companies.
7. **Rental and drone-as-a-service.** Swisscom Broadcast flies for clients from its own docks, under its own BAZL permits, and files "die Sora-Anträge" `c2a9afe5`, `886973d6`. Whether DaaS is bought as a service under the same bands is ⚠ (no saved ruling). Services use the same values as goods.
8. **Innovation and pilots.** Direct award for "Erstanfertigungen (Prototypen) oder neuartige Leistungen" from a research or trial contract (IVöB Art. 21 Abs. 2 f) `1d2a6e4f`. RFIs appear on simap `194b2985`. Basel-Stadt ran its police drones as a "Pilotversuch" under its own ordinance `df2fe377`.
9. **Grants.** BMVI (in force for CH "am 1. August 2024") `64fd9aff`; Horizon Europe from 1 Jan 2025 `d24a117e`; Interreg VI areas `21c3c543`. Who may apply in CH is ⚠. Donations: ⚠ not found.
10. **Defence and security.**
    - Federal: "Für die Beschaffung von Waffen, Munition, Kriegsmaterial oder, sofern sie für Verteidigungs- und Sicherheitszwecke unerlässlich sind, sonstigen Lieferungen … steht das Einladungsverfahren ohne Beachtung der Schwellenwerte zur Verfügung" (BöB Art. 20 Abs. 3) `676c19db`.
    - Both laws carve out buys needed "für den Schutz und die Aufrechterhaltung der äusseren oder inneren Sicherheit oder der öffentlichen Ordnung" (BöB Art. 10 Abs. 4 a; IVöB Art. 10 Abs. 3 a) `676c19db`, `1d2a6e4f`. A police dock buy *could* be argued under this. Kapo AG and Kapo BE still tendered openly `d086f7b1`, `936b49eb`.
    - The army checks the «Blue Label» ("keine chinesischen Komponenten") for mini-drone buys `e647fce8`. **A DJI dock would not pass a Blue Label requirement.** For police there is no such rule on a saved page ⚠.
11. **Exceptions and add-ons.** Direct award when "ein Wechsel des Anbieters für Leistungen zur Ersetzung, Ergänzung oder Erweiterung" is not possible (IVöB Art. 21 Abs. 2 e) `1d2a6e4f`. This is the route for adding docks to an existing network, and it works for the incumbent.
12. **Complaints and control.** Complaints go to the cantonal administrative court from the invitation band. The Kapo AG notice names the Verwaltungsgericht des Kantons Aargau, 20 days `d086f7b1`. Court registers: ⚠ not saved.

## Internal rules: who signs at which amount (sampled cantons)
| Canton | Rule | Amount | Page |
| --- | --- | --- | --- |
| BS | Department ("Die Departemente bewilligen") new spending | 200,000 | `b6e352fe` |
| BS | Regierungsrat new spending; above it the Grosser Rat (Ratschlag / Ausgabenbericht) | 300,000 | `74847eda` |
| BS | Grosser Rat decisions open to referendum | over 1.5 m | `74847eda` |
| BS | Movable goods capitalised (investment account) | over 50,000 | `b6e352fe` |
| ZG | Regierungsrat new spending per case (1 m a year); delegable "bis 500 000 Franken an die Direktionen" | 500,000 | `334242bc` |
| BE | Regierungsrat "neue einmalige Ausgaben bis eine Million Franken" | 1 m | `5a6ac02a` |
| AG | Commitment credit (Verpflichtungskredit) needed | from 250,000 | `00da3910` |
| AG | Regierungsrat commitment credits | up to 2 m | `00da3910` |

Reading: a police dock buy below about CHF 200,000–500,000 stays inside a department's or the government's own power in all four sampled cantons ⚠ (no dock price saved). Larger multi-site networks go to the government (AG, BE), or to parliament in BS above 300,000. City limits (Stadt Zürich, Stadt Bern) are ⚠ not saved.

## Money flow and timing
- **Budget calendar:** in Bern, the Grosser Rat treats the budget "spätestens in der Wintersession des vorangehenden Jahres" `0771a9ba`. So a request must be in the department's draft in spring and summer for the next year ⚠ (other cantons not checked).
- **Civil protection:** "Zuständigkeitsfinanzierung": the competent level pays in full `501405d1`.
- **Fire:** equipment money comes largely from the cantonal building insurer `7cf17310`, `b7668e64`. Whether drones qualify for insurer subsidies is ⚠ (VS and ZG rules not readable).
- **Ambulance:** ⚠ funding not saved.

## Police, fire, rescue: the step-by-step path to a dock
1. A cantonal police corps (or city police, or career brigade) proposes it in its department's budget or task plan.
2. The canton approves the spending at department, government or parliament level by amount (table above).
3. The buyer chooses the procedure by value: direct award, invitation, then open tender on simap.
4. Flight permission: police, customs, fire and rescue flights are exempt from civil aviation rules while the StLFV is drafted ("nimmt … von den Vorschriften der Zivilluftfahrt aus"). They still need leave near aerodromes and in control zones `6b555316`.
5. Privacy: Basel-Stadt needed a legal basis (§ 9a IDG) and a prior check by its data protection officer `79d5cac1`. Elsewhere drones count as "technisches Mittel der Videoüberwachung" under the police law `e831b7c0`.

## Volunteer and private rescue bodies
Rega, Alpine Rettung Schweiz, REDOG, SLRG, Air Zermatt, Air-Glaciers: no procurement law, unless an object is over 50 % publicly subsidised (IVöB Art. 4 Abs. 4 b) `1d2a6e4f`. They buy on their own rules ⚠.

## Airports and ports
Genève Aéroport (a public-law institution `6e88af5c`), Flughafen Zürich AG, Flughafen Bern AG, Airport Altenrhein AG and the Schweizerische Rheinhäfen fall under IVöB Art. 4 Abs. 2 d–e only for their sector work ("Versorgung von Beförderungsunternehmen im Luftverkehr mit Flughäfen") `1d2a6e4f`. Their utility treaty threshold is 700,000 `21a51e57`.
