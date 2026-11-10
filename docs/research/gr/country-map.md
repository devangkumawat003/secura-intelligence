# Greece: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show GR <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are EUR as printed. Greek pages write thousands with dots (341.880,27 €) and decimals with a comma; this file writes 341,880.27 EUR. VAT (ΦΠΑ) is stated only where the page states it; the North Aegean islands use 17% VAT, the mainland 24%. Most public decisions were saved as the official PDF from Diavgeia (diavgeia.gov.gr, the national register where every public body must post its decisions), found through its open-data search API. Many .gov.gr sites (gov.gr, ypes.gr, civilprotection.gov.gr, astynomia.gr, hellenicparliament.gr, hcaa.gov.gr, mindigital.gr) answer plain requests with an Akamai `403`; those pages came through the app's Firecrawl fallback. et.gr (the Government Gazette, ΦΕΚ) is a JavaScript search app; the one ΦΕΚ used here (ν. 5314/2026) is the signed gazette PDF hosted by KEDE, the union of municipalities.

## Summary
- **The strongest DJI dock lead is a live regional tender.** The Region of North Aegean (Αυτοτελής Διεύθυνση Πολιτικής Προστασίας) tendered "Πολλαπλά Συστήματα UAV (5 συστήματα)" specified as "DJI Dock 3 (σταθμός/βάση + drone)", in lot 4 with one VTOL system, 341,880.27 EUR before 17% VAT, bids due 10/09/2026, paid from the «Βόρειο Αιγαίο» 2021-2027 programme (ΕΤΠΑ) `52caa4c1`. The award is not on a saved page ⚠. No dock is in service at any public body on a saved page ⚠.
- **Two more dock plans, both at the proposal stage.** The Region of Central Macedonia's regional committee approved a LEADER funding bid for a local risk centre that lists "DJI Dock 3 + Matrice 4TD Drone σε σταθερή βάση", 146,000 EUR with VAT for the whole package (23 Jun 2026) `193080b4`. The Municipality of Palaio Faliro voted to prepare a droneport and control room with "UAV / Drone-in-a-box λειτουργία" and future "VLOS/BVLOS" flights, maker not named (Aug 2026) `36824ba3`.
- **The Hellenic Police drone unit flies DJI, including a dock aircraft.** The Υπηρεσία Μη Επανδρωμένων Αεροσκαφών (Υ.Μ.Ε.Α.) lists "Σειρά DJI Matrice 4D", "DJI Matrice 300 RTK και 350 RTK" and "Σειρά DJI Mavic" in its fleet `eefe7adf`. Matrice 4D is a dock-only aircraft, but the page names no dock ⚠. In 2026 it bought DJI batteries for "Matrice 4TD" from Tree Company by direct award `d89845d6` and accepted a donated "DJI Matrice 4TD" `fb255407`; the Region of Thessaly lent it two Matrice 4TD with "RC Plus 2" controllers, which are hand-flown `bb9fe04b`.
- **The Fire Service and the Coast Guard buy big, mostly not DJI and not docks.** Fire Service drones come through the civil protection ministry: an RRF project of 2,378,900 EUR (tethered drones, 71 mini multicopters) `0f7b9e05`, a fixed-wing system won by the Greek maker ALTUS LSA for 8,495,075 EUR `f3c08939`. The Coast Guard drone tender is 20,000,000 EUR, run by the state holding company and 75% paid by the EU border fund `b5f5d0d6`.
- **Small buys go by direct award up to 30,000 EUR.** A body may award "με απευθείας ανάθεση" up to "όριο των τριάντα χιλιάδων (30.000) ευρώ" after market research, and since 1 Oct 2025 the ΕΣΗΔΗΣ platform is no longer required for it `79086baf`. A DJI Dock 3 with Matrice 4D lists at 17,200 EUR before VAT (21,328 EUR with VAT) `dae5482a`, so one dock fits under the limit. A region split its drone surveillance service into five lots of 29,820 EUR each `093b4540`.
- **No policy against Chinese drones was found** ⚠. The police contract states the batteries are of "προέλευση και κατασκευή ΚΙΝΑ" and buys them anyway (Aug 2026) `d89845d6`. The national drone strategy draft (March 2025) was saved for its first 15 of 26 pages and has no origin rule in them `bdce39ff`.
- **Every public decision is on Diavgeia, which has a full-text API.** A search for "DJI Dock" in decision texts found the North Aegean tender and the Central Macedonia bid `52caa4c1`, `193080b4`. This is the best saved search for Greece.
- **Recommendation: treat the regions' civil protection directorates and the Hellenic Police Υ.Μ.Ε.Α. as the first accounts, and watch Diavgeia for "DJI Dock" and "Matrice 4TD".** The regions are the only bodies writing DJI Dock 3 into tenders and funding bids `52caa4c1`, `193080b4`, they pass drones to the police `bb9fe04b`, and the police unit already flies DJI and a dock aircraft `eefe7adf`. Ask who won North Aegean lot 4 ⚠.

## A. Country basics
### A1. Languages
- Greek. The saved laws, decisions and tenders are all in Greek `e1add7d6`, `52caa4c1`. The constitution's language rule was not saved ⚠.
- For search: Greek, plus English product names ("DJI Dock 3", "drone-in-a-box") that Greek pages keep in Latin letters `52caa4c1`, `36824ba3`.

### A2. Levels of government
The new Local Government Code, ν. 5314/2026 «Κώδικας Τοπικής Αυτοδιοίκησης» (ΦΕΚ Α 103, 29 Ιουνίου 2026), sets the division of the country (άρθρο 3): "Αποκεντρωμένες διοικήσεις", περιφέρειες, περιφερειακές ενότητες, δήμοι, δημοτικές ενότητες and δημοτικές κοινότητες `e1add7d6`.

| Level | Greek word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | Υπουργεία; police, fire service, coast guard are state bodies | 1 | Yes | `eefe7adf`, `f3c08939`, `b5f5d0d6` |
| Decentralised administrations | Αποκεντρωμένες διοικήσεις | count ⚠ | State offices ⚠ | `e1add7d6` |
| Regions | περιφέρειες: "Οι περιφέρειες αποτελούν τους Ο.Τ.Α. β’ βαθμού" | 13 | Yes: regional committee runs tenders (άρθρο 138) | `e1add7d6`, `fac45921`, `e2b9c332` |
| Regional units | περιφερειακές ενότητες (the old νομοί) | count ⚠ | Parts of the region | `e1add7d6` |
| Municipalities | δήμοι: "Οι δήμοι αποτελούν τους Ο.Τ.Α. α’ βαθμού" | 332 | Yes: municipal committee runs tenders (άρθρο 138) | `e1add7d6`, `e2b9c332` |

- "Η Ελλάδα διαιρείται σε 13 Περιφέρειες" `fac45921`. The Interior Ministry's population table ends "Σύνολο | 332" municipalities (2021 census) `e2b9c332`.
- The official list of every region, unit and municipality is ministerial decision "60292/14.11.2025" (ΦΕΚ Β 6293), named in άρθρο 4 of the code `e1add7d6`; the decision itself was not saved ⚠.

### A3. Reforms in the last 5 years (since Nov 2021)
- **Local government:** ν. 5314/2026 «Κώδικας Τοπικής Αυτοδιοίκησης» (29 Jun 2026) brings the local government laws into one code `e1add7d6`. Decisions from Aug 2026 already cite it and are taken by the "ΔΗΜΟΤΙΚΗ ΕΠΙΤΡΟΠΗ" `36824ba3`.
- **Police:** "ν. 5187/2025 (Α’ - 48)" reorganised the structure of the Hellenic Police `fb255407`; under its άρθρο 62 the drone unit is a Υποδιεύθυνση of the Διεύθυνση Εναερίων Μέσων (Δ.Ε.Μ.Ε.Α.) `eefe7adf`.
- **Surveillance and drones:** π.δ. 56/2026 (ΦΕΚ Α’/146/22-9-2026) amends π.δ. 75/2020 on cameras and drones in public places (law-firm news, lead only) `0bf2e8f8`. The official text was not saved ⚠.
- **Direct awards:** since 1 Oct 2025 the ΕΣΗΔΗΣ platform is optional for direct awards `79086baf`.
- **Wildfire bill:** the bill «Ενεργή μάχη» amends ν. 4662/2020 (civil protection) and adds ΣμηΕΑ data to risk mapping `99c73c82`. Whether it has passed: not found ⚠.

### A4. EU, EEA or neither, and which EU rules apply
- EU member. Tenders "άνω των ορίων" (above the EU thresholds) follow ν. 4412/2016 and go to TED `52caa4c1`, `44d2fe63`. The EU drone rules (open and specific categories) apply through the Civil Aviation Authority (ΑΠΑ) `81029697`. The 2026 to 2027 EU threshold amounts were not saved from a Greek page ⚠.
- **Out of scope:** Mount Athos (Άγιον Όρος) is self-governing under άρθρο 105 of the constitution `e1add7d6`, `e2b9c332`.

## B. The accounts, per segment
| Segment | Bodies | Count | Separate buyer? | Proof |
| --- | --- | --- | --- | --- |
| Police | Ελληνική Αστυνομία: Αρχηγείο; ΓΕ.Π.Α.Δ. (regional general directorates); Διευθύνσεις Αστυνομίας. Drone unit: Υ.Μ.Ε.Α. under the Δ.Ε.Μ.Ε.Α., with regional "Γραφεία Μη Επανδρωμένων Αεροσκαφών" | 1 force; ΓΕ.Π.Α.Δ. count ⚠ | The Υ.Μ.Ε.Α. and the Αρχηγείο's Διεύθυνση Οικονομικής Υποστήριξης sign drone contracts | `eefe7adf`, `1eb474b9`, `fb255407` |
| Fire and rescue | Πυροσβεστικό Σώμα (Ministry of Climate Crisis and Civil Protection); regional directorates ΠΕ.ΠΥ.Δ. that buy drone equipment | 1; ΠΕ.ΠΥ.Δ. count ⚠ | Big buys by the ministry's Γενική Γραμματεία Πολιτικής Προστασίας; small buys by each ΠΕ.ΠΥ.Δ. | `f3c08939`, `a98b0dd8` |
| Civil protection | Γενική Γραμματεία Πολιτικής Προστασίας (ministry); each region's Αυτοτελής Διεύθυνση Πολιτικής Προστασίας; municipal civil protection offices | 1 + 13 + municipalities | Yes, each | `39c56ec4`, `52caa4c1`, `bb9fe04b` |
| Coast guard | Λιμενικό Σώμα - Ελληνική Ακτοφυλακή | 1 | The 2026 drone tender is run by the Ελληνική Εταιρεία Συμμετοχών και Περιουσίας (state holding company) | `b5f5d0d6` |
| Border surveillance | Police and coast guard, EU border fund projects | | Police (Υπουργείο Προστασίας του Πολίτη) | `72c0e6b3` |
| Forestry | Δασικές Υπηρεσίες, e.g. Δασαρχείο Χαλκίδας (Ministry of Environment and Energy) | count ⚠ | Funded by the ministry's Green Fund allocations | `d8cf0214` |
| Environment | Οργανισμός Φυσικού Περιβάλλοντος και Κλιματικής Αλλαγής (Natura areas) | 1 | Yes | `4d4dbc20` |
| Regions | 13 περιφέρειες | 13 | Yes | `fac45921` |
| Municipalities | 332 δήμοι | 332 | Yes | `e2b9c332` |
| Ambulance, EMS | ΕΚΑΒ ⚠ | not reached ⚠ | | |
| Customs, prisons | ΑΑΔΕ customs; prisons (Ministry of Citizen Protection) ⚠ | not reached ⚠ | | |
| Ports, airports | Port authorities (Οργανισμοί Λιμένος); airports ⚠ | not reached ⚠ | | |
| Volunteers, donors | Ελληνικός Ερυθρός Σταυρός trained on regional drones; private donors fund drones | | Not buyers | `dc155a58`, `75f9eaa8` |

### What counts as an account
- **Regions** (their civil protection directorates) are real buyers and the only bodies on saved pages writing DJI Dock 3 into a tender or a funding bid `52caa4c1`, `193080b4`. They also lend drones to the police `bb9fe04b` and to security forces `dc155a58`.
- **The Hellenic Police Υ.Μ.Ε.Α.** buys for itself by direct award `1eb474b9`, `d89845d6`.
- **The Fire Service** buys through the ministry (GSCP) for large lots `f3c08939`, `44d2fe63`; ΠΕ.ΠΥ.Δ. directorates buy parts `a98b0dd8`.
- **Municipalities** buy drones and control rooms for civil protection `36824ba3`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Regions (example: North Aegean, Thessaly, Central Macedonia)
1. **Need:** the region's Αυτοτελής Διεύθυνση Πολιτικής Προστασίας `52caa4c1`, `bb9fe04b`.
2. **Case and money:** a funding bid to a programme, approved by the regional committee: Central Macedonia's "Απόφαση 922/2026" approved the LEADER bid `193080b4`; North Aegean's operation was included in the «Βόρειο Αιγαίο» 2021-2027 programme by an "Απόφαση Ένταξης" `52caa4c1`.
3. **Tender:** the regional committee "αποφασίζουν για την κατάρτιση των όρων, τη σύνταξη των διακηρύξεων, τη διεξαγωγή και κατακύρωση κάθε μορφής δημοπρασιών και διαγωνισμών" (άρθρο 138 ν. 5314/2026) `e1add7d6`. North Aegean ran an "Ανοιχτής ηλεκτρονικής διαδικασίας άνω των ορίων μέσω ΕΣΗΔΗΣ" `52caa4c1`.
4. **Passing drones on:** the regional council approved a "Δωρεάν παραχώρηση χρήσης, για χρονικό διάστημα δέκα (10) ετών" of three drones to the police (Thessaly) `bb9fe04b`.

### Hellenic Police
- The Υ.Μ.Ε.Α. buys small items by direct award: two multicopter drones for 19,032 EUR before VAT (9,516 EUR each) `1eb474b9`; DJI batteries for 8,693.60 EUR before VAT `d89845d6`, both from Tree Company.
- Donations are accepted by the Αρχηγείο's "ΔΙΕΥΘΥΝΣΗ ΟΙΚΟΝΟΜΙΚΗΣ ΥΠΟΣΤΗΡΙΞΗΣ" `fb255407`.
- EU border money: the ministry included a project for "Unmanned Aerial System- UAS" and ground vehicles "για την επιτήρηση των εξωτερικών συνόρων" in the EU border fund programme `72c0e6b3`.

### Fire Service and civil protection ministry
- The Γενική Γραμματεία Πολιτικής Προστασίας's procurement directorate runs the international tenders `f3c08939`, `39c56ec4`, `09d0f490`. Regional fire directorates (ΠΕ.ΠΥ.Δ.) buy drone parts by direct award, e.g. 15,094.52 EUR in Western Macedonia `a98b0dd8`.

### Municipalities
- The municipal committee (Δημοτική Επιτροπή) decides tenders under άρθρο 138 `e1add7d6`; Palaio Faliro's committee voted the droneport plan `36824ba3`.

### Signing limits (C9)
- The national limit for a direct award is 30,000 EUR `79086baf`. Internal delegation limits of individual bodies were not sampled ⚠.

### National drone plans (C10)
- **Police:** a drone unit since 2017, a Υποδιεύθυνση since 2023, with regional drone offices and a counter-drone section `eefe7adf`.
- **Fire Service:** the RRF project «Προμήθεια μη επανδρωμένων εναέριων οχημάτων (UAV - Drones) για εναέρια επιτήρηση», 2,378,900 EUR, 18 Jun 2024 to 21 Jul 2025 `0f7b9e05`.
- **Attica:** "25 υπερσύγχρονα drones" watch the mountains day and night, with "επτά δωρητές" and "επτά δημάρχους" (minister, 18 Jun 2024) `ee1db3a8`; the donors include the Ελληνική Ένωση Τραπεζών and Helleniq Energy (news) `75f9eaa8`. No dock is named ⚠.
- **National strategy:** the Ministry of Digital Governance's draft «Στρατηγική για τα Μη-Επανδρωμένα Οχήματα (ΜΕΟ)», consultation of March 2025 `bdce39ff`.

### Champions and where they speak (C11)
- Police: the head of the Υ.Μ.Ε.Α. and the regional drone offices `eefe7adf`. Regions: the heads of the Αυτοτελής Διεύθυνση Πολιτικής Προστασίας `52caa4c1`. Names not collected ⚠. Events (DEFEA, seen in search results only) ⚠.

## D. How the money flows
1. **EU regional programmes 2021 to 2027:** North Aegean's civil protection kit, docks included, is paid by the EU (ΕΤΠΑ) and national public investment (ΠΔΕ) `52caa4c1`.
2. **LEADER (rural development):** Central Macedonia bid 146,000 EUR for a risk centre with a DJI Dock 3 `193080b4`.
3. **Recovery fund (Ταμείο Ανάκαμψης και Ανθεκτικότητας, «Ελλάδα 2.0»):** Fire Service drones, 2,378,900 EUR `0f7b9e05`; listed in a ministry answer to parliament question 5628/05.07.2024 `8aa00170`.
4. **EU border fund (ΜΧΣ ΔΣΘ / BMVI):** Coast Guard drones "κατά 75%" `b5f5d0d6`; police border UAS `72c0e6b3`.
5. **Green Fund (Πράσινο Ταμείο):** forest offices, e.g. a thermal drone for the Δασαρχείο Χαλκίδας, 9,032.80 EUR `d8cf0214`.
6. **Donations and loans:** a motorway company gave the police a Matrice 4TD `fb255407`; seven donors paid for Attica's 25 drones `ee1db3a8`; regions lend drones to police and volunteers `bb9fe04b`, `dc155a58`.
7. **Budget calendar:** not saved ⚠.

## E. Buying routes and money bands
1. **Law:** ν. 4412/2016 (public contracts), cited in every saved tender `52caa4c1`, `1eb474b9`. The consolidated text was not saved from an official host ⚠.
2. **Floor:** "απευθείας ανάθεση και με εκτιμώμενη αξία ίση ή κατώτερη από όριο των τριάντα χιλιάδων (30.000) ευρώ ... κατόπιν έρευνας αγοράς"; for social services and some ICT work the limit is "εξήντα χιλιάδες (60.000) ευρώ" `79086baf`.
3. **Bands:**

| Band | Supplies, services | Proof |
| --- | --- | --- |
| Direct award (απευθείας ανάθεση) | up to 30,000 EUR (60,000 EUR for social services and some ICT) | `79086baf` |
| Summary tender (συνοπτικός διαγωνισμός) | band amounts not saved ⚠ | ⚠ |
| Open tender below the EU thresholds | through ΕΣΗΔΗΣ ⚠ | ⚠ |
| Above the EU thresholds (άνω των ορίων) | international open tender through ΕΣΗΔΗΣ, published on TED | `52caa4c1`, `44d2fe63` |

4. **Utilities and defence:** not researched ⚠.
5. **Frameworks and central buying:** the Coast Guard drone tender is run by the Ελληνική Εταιρεία Συμμετοχών και Περιουσίας `b5f5d0d6`. No drone framework found ⚠.
6. **Joint buying:** not researched ⚠.
7. **Drone services:** East Macedonia and Thrace tendered "Υπηρεσίες επιτήρησης-δασοπροστασίας μέσω συστήματος μη επανδρωμένων αεροσκαφών", 149,100 EUR before VAT, five lots of 29,820 EUR, and planned "επιπλέον πέντε (5) βάσεων επιτήρησης με drones" `093b4540`. The fixed-wing contract includes a flight service of 1,000,000 EUR `f3c08939`.
8. **Innovation and pilots:** Palaio Faliro's droneport plan `36824ba3`. No innovation procurement found ⚠.
9. **Gifts:** the police accept donations by a decision of the Αρχηγείο `fb255407`; a regional council can grant free use of drones for ten years `bb9fe04b`.
10. **Urgency and single supplier:** not researched ⚠.
11. **Changes in the last 24 months:** ΕΣΗΔΗΣ optional for direct awards since 1 Oct 2025 `79086baf`; new local code 29 Jun 2026 `e1add7d6`.
12. **Complaints:** ΑΕΠΠ (complaints authority) not researched ⚠.

## F. Permissions to fly drones and docks
1. **State aircraft:** no saved rule says whether police, fire or coast guard drones are state aircraft outside the EU rules ⚠.
2. **Registration:** operators register with the civil aviation authority and get "αριθμός εγγραφής εκμεταλλευομένου" `81029697`.
3. **Pilots:** police drone pilots are uniformed staff picked by competition `eefe7adf`.
4. **BVLOS and docks (civil):** the specific category needs a risk assessment such as "SORA (Specific Operation Risk Assessment)" `81029697`. No rule names a dock ⚠. Palaio Faliro's plan waits for "εγκρίσεις και η σχετική αδειοδότηση" for VLOS/BVLOS `36824ba3`.
5. **Airspace:** flights must respect "τη γεωγραφική ζώνη που δημοσιεύθηκε από την ΑΠΑ" `81029697`.
6. **Camera and privacy:** π.δ. 75/2020, amended by π.δ. 56/2026, covers cameras and drones in public places; controllers are the police, the coast guard and the fire service by purpose (law-firm summary, lead only) `0bf2e8f8`. Official text not saved ⚠.
7. **Dock site permits:** not researched ⚠.
8. **Civil operators:** the civil aviation authority, ΑΠΑ on its own pages `81029697`.
9. **Public records:** every drone purchase, donation and loan is a Diavgeia decision `fb255407`, `bb9fe04b`, `1eb474b9`.
10. **Dock permit time:** not found ⚠.
11. **Chinese drones:** no law, guidance or decision found ⚠. Police contracts name "SZ DJI TECHNOLOGY CO., LTD" and "προέλευση και κατασκευή ΚΙΝΑ" `d89845d6`.
12. **Counter-drone (kept apart):** the police drone unit has a section "Αντιμετώπισης Απειλών από ΣμηΕΑ" `eefe7adf`; π.δ. 56/2026 adds "Απειλές από drones (ΣμηΕΑ)" as a purpose (lead only) `0bf2e8f8`.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | gov.gr, ypes.gr | Interior Ministry | Regions, municipality counts | Free | Both answer `403` (Akamai) to plain curl | PDF | `fac45921`, `e2b9c332` | Universe import | None |
| 1 | Laws | et.gr (ΦΕΚ); kede.gr copy | National Printing Office; KEDE | Laws as published | Free | et.gr: `Disallow:` empty; kede.gr blocks a few paths | et.gr API redirects to a bare IP; PDF copies | `e1add7d6` | Proof pages | None |
| 2 | Decisions, tenders, awards, donations | diavgeia.gov.gr | Ministry of Digital Governance | Every public decision with PDF, since 2010 ⚠ | Free | Blocks `/doc/*`, `/decision/view`, `/luminapi/api/decisions/*` | **Open-data API with full-text search** (`/opendata/search/advanced.json?q=content:"DJI Dock"`) | `52caa4c1`, `193080b4`, `fb255407` | Saved search (best source) | None |
| 2 | Procedures | mitos.gov.gr | National register of procedures | Procurement rules | Free | No `*` or Claude group | None | `79086baf` | Proof page | None |
| 3 | Tenders | TED, buyer country GRC | EU Publications Office | EU notices and awards | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `f3c08939`, `44d2fe63` | Tender connector | None |
| 3 | Tenders | ΕΣΗΔΗΣ (promitheus.gov.gr); ΚΗΜΔΗΣ (cerpp.eprocurement.gov.gr) | Ministry of Digital Governance | National tenders and contract register | Free ⚠ | No `*` or Claude group | ΚΗΜΔΗΣ open data ⚠ | none saved | Tender connector ⚠ | ⚠ |
| 4 | Budget, plans | civilprotection.gov.gr; greece20.gov.gr | Climate Crisis and Civil Protection Ministry; RRF office | Press releases, RRF projects | Free | civilprotection: `403`; greece20 blocks `/wp-admin/` | None | `ee1db3a8`, `0f7b9e05` | Newsroom feed ⚠ | None |
| 6 | Permission | hcaa.gov.gr (ΑΠΑ) | Civil Aviation Authority | Drone rules, FAQ, zones | Free | `403` | uas.hcaa.gov.gr ⚠ | `81029697` | Proof page | None |
| 7 | Police | astynomia.gr | Hellenic Police | Units, drone unit, surveillance notices | Free | `403` | None | `eefe7adf` | Newsroom feed ⚠ | None |
| 7 | Fire | fireservice.gr | Fire Service | News, drone schools | Free | **`Disallow: *`, crawl-delay 10** | None | two pages answered `404` | Manual | None |
| 8 | Parliament | hellenicparliament.gr | Hellenic Parliament | Questions, answers, bills | Free | `403` | PDFs | `8aa00170`, `99c73c82` | Saved search ⚠ | None |
| 9 | Strategy | mindigital.gr | Ministry of Digital Governance | Drone strategy draft | Free | `403` | PDF | `bdce39ff` | Proof page | None |
| 11 | News | ertnews.gr, protothema.gr, kathimerini.gr, lawspot.gr, Google News | ERT; private | Drone stories | Free | ertnews blocks a few paths; protothema allows `/llms.txt` only in its group; **kathimerini forbids Anthropic-ai, ClaudeBot, Claude-Web**; lawspot empty `*` group | RSS ⚠ | `dc155a58`, `75f9eaa8`, `0bf2e8f8` | Saved search | None |
| 12 | Dealers | treecomp.gr, e-geosense.gr, copters.gr, skyframe.gr | Tree Company, Geosense, Copters, Skyframe | DJI Dock offers and prices | Free | treecomp blocks old year paths; e-geosense no answer; copters `403`; skyframe allows all | None | `53412261`, `dae5482a`, `f49b6257`, `8d04ec5d` | Lead only | None |
| 13 | Competitors | adesco.gr | ADESCO | Hextronics drone-in-a-box | Free | `Disallow:` empty | None | `b114c6e1` | Lead only | None |
| 14 | Job ads | not searched ⚠ | | | | | | | | |
| 15 | Wayback | web.archive.org | Internet Archive | Copy of greece20.gov.gr | Free | Not checked | Wayback API | `0f7b9e05` | Fallback | None |

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Greek pages only.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Greek list (`el`) and `GR` is not in `COUNTRY_LANGUAGE`, so Greece is searched with the English words. "DJI Dock 3" and "drone-in-a-box" appear on Greek pages in Latin letters `52caa4c1`, `36824ba3`, so the English dock words catch some pages, but the Greek drone words below catch most. A Greek list (`el`) and `GR: "el"` are needed.

1. **Drone:** ΣμηΕΑ (Συστήματα μη Επανδρωμένων Αεροσκαφών) `eefe7adf`, `bb9fe04b`; μη επανδρωμένα αεροσκάφη `eefe7adf`; "μη επανδρωμένων εναέριων οχημάτων" `0f7b9e05`; "ΜΗ ΣΤΕΛΕΧΩΜΕΝΩΝ ΜΕΣΩΝ (DRONES)" `b5f5d0d6`; drone, drones `ee1db3a8`; UAV `52caa4c1`; πολυκόπτερο `eefe7adf`.
2. **Dock:** "σταθμός/βάση + drone" `52caa4c1`; "σε σταθερή βάση" `193080b4`; "Drone-in-a-box" `36824ba3`, `b114c6e1`; droneport `36824ba3`; "Σταθμός που φιλοξενεί, φορτίζει και απογειώνει μόνος του το drone" `8d04ec5d`; "σταθμού σύνδεσης" `b114c6e1`. Dock-only aircraft as written: "Matrice 4TD" `193080b4`, `d89845d6`; "Σειρά DJI Matrice 4D" `eefe7adf`; "Matrice 4D" `dae5482a`.
3. **DFR:** no Greek phrase found ⚠.
4. **DJI as written:** "DJI Dock 3" `52caa4c1`; "DJI Matrice 4TD (RC Plus 2)", "DJI Matrice 30T" `bb9fe04b`; "DJI Matrice 300 RTK και 350 RTK" `eefe7adf`; "SZ DJI TECHNOLOGY CO., LTD" `d89845d6`.
5. **Competitors and other makers:** Hextronics `b114c6e1`; ALTUS LSA (Greek fixed-wing maker) `f3c08939`; "EDOMON UAS", "ATLAS 204", OCTOPUS (police fleet) `eefe7adf`.
6. **Agencies:** Ελληνική Αστυνομία, Υπηρεσία Μη Επανδρωμένων Αεροσκαφών `eefe7adf`; ΓΕ.Π.Α.Δ. `fb255407`; Πυροσβεστικό Σώμα `39c56ec4`; ΠΕ.ΠΥ.Δ. `a98b0dd8`; Λιμενικό Σώμα `b5f5d0d6`; Γενική Γραμματεία Πολιτικής Προστασίας `f3c08939`; Αυτοτελής Διεύθυνση Πολιτικής Προστασίας `52caa4c1`; Δασαρχείο `d8cf0214`; δήμος, περιφέρεια `e1add7d6`.
7. **Procurement:** απευθείας ανάθεση, έρευνα αγοράς, ΕΣΗΔΗΣ `79086baf`; διακήρυξη, "άνω των ορίων", ανοικτή διαδικασία `52caa4c1`; κατακύρωση `e1add7d6`; σύμβαση `1eb474b9`.
8. **Decision and budget:** Δημοτική Επιτροπή `36824ba3`; Περιφερειακή Επιτροπή `193080b4`; "Απόφαση Ένταξης" `52caa4c1`; "αποδοχή δωρεάς" `fb255407`; "Δωρεάν παραχώρηση χρήσης" `bb9fe04b`; Ταμείο Ανάκαμψης και Ανθεκτικότητας `0f7b9e05`; Πράσινο Ταμείο `d8cf0214`.
9. **Permission:** ειδική κατηγορία, SORA, γεωγραφική ζώνη `81029697`; "VLOS/BVLOS", αδειοδότηση `36824ba3`.
10. **Counter-drone (keep apart, not DFR):** "Αντιμετώπισης Απειλών από ΣμηΕΑ" `eefe7adf`; "Απειλές από drones" `0bf2e8f8`.
11. **Events:** DEFEA (search results only) ⚠.

Suggested Greek list: drone: ΣμηΕΑ, drone, drones, "μη επανδρωμένα αεροσκάφη", "μη επανδρωμένου αεροσκάφους", "μη στελεχωμένα"; dock: "DJI Dock", "σταθμός/βάση", "σε σταθερή βάση", "drone-in-a-box", droneport, "Matrice 4TD", "Matrice 4D" (owner to approve).

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Region of North Aegean | Tender: VTOL system and 5 drone systems of "DJI Dock 3" type, lot 4, 341,880.27 EUR before VAT (Aug 2026) | **DJI Dock 3, tender** | Official (tender) | `52caa4c1` |
   | Region of Central Macedonia | LEADER bid: "DJI Dock 3 + Matrice 4TD", package 146,000 EUR with VAT (Jun 2026) | **DJI Dock 3, proposal** | Official (decision) | `193080b4` |
   | Municipality of Palaio Faliro | Droneport and control room, "Drone-in-a-box λειτουργία" planned (Aug 2026) | Dock planned, maker not named | Official (decision) | `36824ba3` |
   | Hellenic Police Υ.Μ.Ε.Α. | Fleet: DJI Matrice 4D series, M300 and M350 RTK, Mavic; EDOMON, ATLAS 204, OCTOPUS | Dock aircraft named, no dock word ⚠ | Official | `eefe7adf` |
   | Hellenic Police, Thessaly | Donated DJI Matrice 4TD (Jul 2026); two Matrice 4TD and an M30T lent by the region for ten years (Nov 2026) | No dock (RC Plus 2) | Official | `fb255407`, `bb9fe04b` |
   | Fire Service | RRF drones: tethered systems, octocopter, 79 mini multicopters; fixed-wing system (ALTUS LSA) | No dock | Official, TED | `0f7b9e05`, `44d2fe63`, `f3c08939` |
   | Coast Guard | Drone tender, 20,000,000 EUR, EU border fund 75% (Jul 2026) | No dock found ⚠ | Official (tender) | `b5f5d0d6` |
   | Region of East Macedonia and Thrace | Drone surveillance service, five lots (Jul 2026) | Contractor-flown | Official (tender) | `093b4540` |
   | Attica (ministry, seven towns) | 25 drones day and night (Jun 2024) | No dock named ⚠ | Official, news | `ee1db3a8`, `75f9eaa8` |
   | Region of Western Greece | 12 drones lent to security forces and Red Cross (2023) | No dock | News | `dc155a58` |
   | Δασαρχείο Χαλκίδας | Thermal drone, 9,032.80 EUR (Oct 2026) | No dock | Official | `d8cf0214` |

2. **DJI dealers who sell to public bodies:** Tree Company (treecomp.gr) sells to the police drone unit `1eb474b9`, `d89845d6` and offers the DJI Dock 3 `53412261`. Geosense lists a Dock 3 with Matrice 4D `dae5482a`. Copters.gr lists the Dock 3 and Matrice 4D/4TD `f49b6257`. Skyframe rents a "DJI Dock 3" `8d04ec5d`. Metrica, JGC and Attex also sell the Dock 3 (search results only) ⚠.
3. **Competitors and dock networks:** ADESCO offers a "Drone-in-a-Box (DiaB)" service on Hextronics stations; no public customer named `b114c6e1`. ALTUS LSA wins Fire Service fixed-wing and octocopter lots `f3c08939`, `09d0f490`. OTE (COSMOTE) won a 1,365,369 EUR civil protection ICT contract whose CPV codes include drones `39c56ec4`. No Skydio, Nokia or other dock network found ⚠.
4. **Training, events, media:** the national strategy draft `bdce39ff`; trade media and events not mapped ⚠.
5. **Parliament:** an RRF answer to question 5628/05.07.2024 lists the Fire Service drone project `8aa00170`; the «Ενεργή μάχη» wildfire bill `99c73c82`. No question on DJI or Chinese drones found ⚠.
6. **Price benchmarks:**
   - DJI Dock 3 + Matrice 4D: 17,200 EUR before VAT, 21,328 EUR with VAT (dealer list price) `dae5482a`.
   - DJI Dock 3 alone 13,288 EUR; Dock 3 + Matrice 4TD 20,555 EUR (dealer list, VAT not stated ⚠) `f49b6257`.
   - North Aegean lot 4 (one VTOL system and five Dock 3 type systems): 341,880.27 EUR before VAT, VAT (17%) 58,119.66 EUR (estimate) `52caa4c1`.
   - Police multicopter drone: 9,516 EUR each before VAT (purchase) `1eb474b9`.
   - Thessaly's three drones (two Matrice 4TD, one M30T): 25,980 EUR before VAT `bb9fe04b`.
   - Drone surveillance service: 29,820 EUR before VAT per regional unit per season ⚠ (season length not read) `093b4540`.
7. **Dealer channel:** Tree Company is the police's direct-award supplier `1eb474b9`, `d89845d6`. No framework found ⚠.

## J. Gaps and owner decisions
1. **Who won North Aegean lot 4** (five DJI Dock 3 type systems, bids due 10/09/2026)? Search Diavgeia for the award decision ⚠ `52caa4c1`.
2. **Does the police Υ.Μ.Ε.Α. run any DJI Dock?** Its fleet lists the Matrice 4D series `eefe7adf`. Ask Tree Company or the unit.
3. **Approve a Greek word list** and `GR: "el"` (block H).
4. **Add a Diavgeia connector** (full-text API) as a saved search for "DJI Dock", "Matrice 4TD", "drone-in-a-box", "ΣμηΕΑ" (block G).
5. **State aircraft rule** for police, fire and coast guard drones: not found ⚠.
6. **Gaps (not reached):** ΕΚΑΒ, customs, prisons, ports, airports; the ministerial list 60292/2025; the official text of π.δ. 56/2026; the 2026 to 2027 EU thresholds and summary-tender bands in Greek law; ΚΗΜΔΗΣ contract register; budget calendar; complaints authority; job ads.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not cited (do not cite):
- `d3e2e03f` civilprotection.gov.gr tender page «Προμήθεια μη επανδρωμένων εναέριων οχημάτων για εναέρια επιτήρηση»: the saved text is the site footer only.
- `6e94fa57` astynomia.gr "Φορητά Συστήματα επιτήρησης": the saved text is the contact footer only.
- Every GR page's title was checked against its address: apart from the two footers above, no mix-up found.

## Full page ids
Every id in this file, in full (sorted):
```
093b4540-c76c-4d35-bf69-c24194ae86c4 09d0f490-47b6-41ba-91d7-6bc8d48de964
0bf2e8f8-77bf-40ac-a079-4dda37dd5d5f 0f7b9e05-b7fd-4c49-a614-b6bd97d31574
193080b4-533e-4ba3-a3b8-d5eec540e235 1eb474b9-f6d9-43ac-b02c-11d95e406b17
36824ba3-4060-45f5-a16f-2725b5f16172 39c56ec4-d341-4194-a106-d3c95a5a5f46
44d2fe63-7ace-4bf5-909e-9827be751a0f 4d4dbc20-7dad-4af3-8e5c-dafa695ac491
52caa4c1-bb7a-4cbf-b8a7-0c7dccc52328 53412261-74d2-4c3f-ab45-e43c05eae5be
6e94fa57-fc74-46f9-a11e-9ceb9440a447 72c0e6b3-8feb-4ef0-9d3f-f60ccecf05b9
75f9eaa8-935c-453a-92d5-a158f91e35b5 79086baf-126c-43f0-86b4-9ed25191c9ef
81029697-8f71-4fff-a3f5-6d1b4a52cd69 8aa00170-b94c-46b6-bf62-c0c24bfea77f
8d04ec5d-8220-4287-879c-cf265d313426 99c73c82-b4cf-4a49-9d94-88c28bbf64bc
a98b0dd8-ca0a-49d7-a449-9643bf605a48 b114c6e1-4b76-4489-ad44-def3059e7307
b5f5d0d6-7f18-4258-9201-137e3f578b5d bb9fe04b-232b-4ecb-a1bd-a56ae9c16377
bdce39ff-e14f-4ad7-b194-5c0f63ad020b d3e2e03f-1fd3-4b3c-818d-70e1c145f130
d89845d6-0c2f-4ebe-9293-aeceabc40353 d8cf0214-909c-4270-b19b-d791a04f47c3
dae5482a-cdcc-4275-83ea-3d0b9db534a1 dc155a58-97ba-47a5-a317-1e9614709318
e1add7d6-14cb-4f7d-9aa9-f32e1b09bdb3 e2b9c332-3c7d-4283-9607-81eea4fb370d
ee1db3a8-1d09-43fa-b882-ecfbc6cc39a3 eefe7adf-3609-4a3b-948f-6616a908150e
f3c08939-d522-4685-ab00-f5a07308d02f f49b6257-e7f8-478c-977c-6db9d137765b
fac45921-358d-4628-86ca-67a80f10e5a9 fb255407-41d6-44af-a597-3440d94f6c67
```
