# Cyprus: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show CY <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are EUR as printed. Cypriot pages write thousands with dots (€140.000) or, in open data, no separator (309872); this file writes 140,000 EUR. VAT (ΦΠΑ) is stated only where the page states it. Laws were read on CyLaw (cylaw.org, run for the Cyprus Bar Association; the consolidated texts carry each amending law). The award lists come from the Treasury's open-data file of awarded contracts on data.gov.cy: the drone rows were copied unchanged into the app as the publisher's own text, because the app cannot save a CSV file. gov.cy, police.gov.cy and drones.gov.cy answer plain requests with a `403`; those pages came through the app's Firecrawl fallback. eprocurement.gov.cy tender pages load with plain fetch.

**Scope:** the northern part of the island is under "de facto κατοχή του βορείου τμήματος της Κύπρου από την Τουρκία" `26123e50`; the Republic's government has no control there. Its 9 occupied municipalities and 137 occupied communities exist only on paper `26123e50`, `6cadb002`. Everything in this map is about the government-controlled areas; the north is out of scope.

## Summary
- **No dock found at any public body in Cyprus** ⚠. The closest lead is a police tender for "ΤΕΣΣΑΡΩΝ (4) ΜΗ ΕΠΑΝΔΡΩΜΕΝΩΝ ΑΕΡΟΣΚΑΦΩΝ (Μ.Ε.Α) ΚΑΙ ΕΝΟΣ (1) ΣΥΣΤΗΜΑΤΟΣ ΣΤΑΘΜΟΥ ΒΑΣΗΣ Μ.Ε.Α" (four drones and one drone base station system), estimated 43,000 EUR `006d71ad`, awarded to RAR ALL DIGITAL LTD for 31,060 EUR (Sep 2026) `d872df5d`. Whether the base station is a dock is not on a saved page ⚠. No competitor dock found ⚠.
- **The police is the main drone buyer and buys mostly DJI-class kit through small procedures.** It has flown drones since 2021 with "9 χειριστές" `3dff849f`, received a "τετρακόπτερο DJI Matrice RTK 300" as a gift (Feb 2022) `04089144`, and buys quadcopters from S M Photo Shine Ltd (57,000 EUR in 2025) and A.F.I.T PRO BUSINESS SOLUTIONS `343ae2fd`. One larger drone system (tender 15/2025) went to Σπυρος Χουτρης (Λευκονοιτζιάτης) και Υιοί Λτδ for 309,872 EUR `e35dd4bc`.
- **A 20,000,000 EUR police tender for two border surveillance drones** (Oct 2026) `dc499953` is long-endurance border work ("περισσότερες από δέκα ώρες") `6c524687`, not DFR; keep it apart.
- **The Fire Service is now its own service** ("λειτουργεί ως αυτόνομη υπηρεσία υπό τον Αρχιπύραρχο", ν. 100(I)/2021) `8b132246` and flies donated drones (2021, "ξεπερνά τα 40 χιλιάδες ευρώ") `f9652ac8`, insured each year `343ae2fd`.
- **Small buys need no tender up to 7,000 EUR.** Article 90 of ν. 73(I)/2016: direct award up to "€7.000", offers from a few firms up to "€25.000", and up to "€80.000" invitations to at least four firms without a notice `53ebc425`. A DJI Dock 3 lists at €13,288.00 at the DJI Cyprus store (VAT not stated) `a24443d7`.
- **No policy against Chinese drones was found** ⚠. The state keeps buying drones from DJI resellers `343ae2fd`. In March 2026 the transport minister banned all civil drone flights "λόγω των υφιστάμενων συνθηκών ασφάλειας" `d61cbe53`; that ban covers civil drones only.
- **Local government was merged on 1 Jul 2024:** 20 municipalities in the free areas from "30 πρώην Δήμων και 63 Κοινοτήτων" `26123e50`, 286 community councils `6cadb002`, and five district self-government bodies (proposal page) `581bcbab`.
- **Recommendation: treat Cyprus as a small market with one real buyer, the Cyprus Police, and watch its eProcurement notices.** The police buys drones every year `343ae2fd`, `d872df5d` and tendered a "ΣΤΑΘΜΟΥ ΒΑΣΗΣ" system in 2026 `006d71ad`; ask RAR ALL DIGITAL what it delivered ⚠. A dock fits in the 25,000 to 80,000 EUR invitation band `53ebc425`, `a24443d7`.

## A. Country basics
### A1. Languages
- "Αι επίσημοι γλώσσαι της Δημοκρατίας είναι η ελληνική και η τουρκική" (Constitution, άρθρο 3) `91b4b8db`. In practice the state's pages and tenders are in Greek `006d71ad`, and many notices are in English, for example the police's "F.D 77/2026" on TED `dc499953`.
- For search: Greek and English. Turkish-language pages from the government-controlled areas were not found ⚠.

### A2. Levels of government
| Level | Greek word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | Υπουργεία, Τμήματα; police, fire service are state bodies | 1 | Yes | `8b132246`, `dc499953` |
| District self-government bodies | Επαρχιακοί Οργανισμοί Τοπικής Αυτοδιοίκησης | 5 (proposal page) | ⚠ | `581bcbab` |
| Municipalities | Δήμοι (ν. 52(Ι)/2022) | 20 in the free areas; 9 occupied | Yes; the annual budget "εγκρίνεται από τον Υπουργό Εσωτερικών" | `26123e50` |
| Communities | Κοινοτικά Συμβούλια (ν. 86(Ι)/1999), grouped in service clusters | 286 free; 137 occupied | Yes, small | `6cadb002` |

- The state pays municipalities a yearly grant "€117 εκ." (άρθρο 94(1) of the municipalities law) `26123e50`.
- The six districts (επαρχίες) have state district offices (Επαρχιακές Διοικήσεις) `581bcbab`.

### A3. Reforms in the last 5 years (since Nov 2021)
- **Local government:** from 1 Jul 2024, "συνολικά 29 Δήμοι, 20 στις ελεύθερες περιοχές" `26123e50`; community clusters and five district bodies `581bcbab`, `6cadb002`.
- **Fire Service:** ν. 100(I)/2021 made it an autonomous security service beside the police, under the "Υπουργό Δικαιοσύνης και Δημοσίας Τάξεως" `8b132246`. The exact start date was not read ⚠.
- **Drone rules:** EASA rules since "01/01/2021" `8a760452`; new no-fly zones "Από την 1η Ιουνίου 2024" under "ΚΔΠ190/2024" `6fc5ca95`; a civil drone flight ban from 04/03/26 `d61cbe53`, lifted later per a dealer post (not saved) ⚠.

### A4. EU, EEA or neither, and which EU rules apply
- EU member. EU thresholds for 1 Jan 2026 to 31 Dec 2027, VAT excluded, are in the Treasury circular ΓΛ / ΑΑΔΣ 101: €140.000 (central government), €216.000 (other buyers), €432.000 (utilities), €5.404.000 (works) `38548281`. EU drone rules 2019/945 and 2019/947 apply through the Department of Civil Aviation `8a760452`.

## B. The accounts, per segment
| Segment | Bodies | Count | Separate buyer? | Proof |
| --- | --- | --- | --- | --- |
| Police | Αστυνομία Κύπρου; drones run by the HQ's Τμήμα Τεχνολογικής Ανάπτυξης (2021) | 1 force | Yes: "Αστυνομία Κύπρου" is the buyer on its drone tenders | `3dff849f`, `006d71ad`, `e35dd4bc` |
| Fire and rescue | Πυροσβεστική Υπηρεσία Κύπρου, autonomous since ν. 100(I)/2021 | 1 | Yes | `8b132246`, `343ae2fd` |
| Civil protection | Πολιτική Άμυνα (Civil Defence) | 1 | ⚠ | `a15ad327` |
| Forestry | Τμήμα Δασών (Ministry of Agriculture) | 1 | Received donated drones | `9d046826` |
| Fisheries, marine | Τμήμα Αλιείας και Θαλασσίων Ερευνών | 1 | Bought three drones (2025) | `343ae2fd` |
| Ports | Αρχή Λιμένων Κύπρου (rules for drones in Limassol, Larnaca, Vasiliko ports) | 1 | ⚠ | `fffab7f7` |
| Municipalities | 20 Δήμοι | 20 | Yes | `26123e50` |
| Communities | 286 Κοινοτικά Συμβούλια | 286 | Yes, small | `6cadb002` |
| Ambulance, JRCC, customs, prisons, airports | Ambulance service, Joint Rescue Coordination Centre, Τμήμα Τελωνείων, Τμήμα Φυλακών, airports ⚠ | not reached ⚠ | | |
| Military (kept apart) | Υπουργείο Άμυνας; research centres (ΕΡΑΤΟΣΘΕΝΗΣ) | | | `d872df5d` |

### What counts as an account
- The **Cyprus Police** is the buyer that matters: it tenders and buys drones itself every year `343ae2fd`, `d872df5d`, `e35dd4bc`.
- The **Fire Service** and **Forestry Department** fly drones, mostly donated `f9652ac8`, `9d046826`.
- **Municipalities** buy little: Limassol's only drone line is a video service, 1,200 EUR `343ae2fd`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police
1. **Need and unit:** the HQ's technology development department ran the drone team in 2021 `3dff849f`; the current unit name was not found ⚠.
2. **Buying:** the police tenders on eProcurement under ν. 73(I)/2016, e.g. "Δ.Ο 51/2026" (open procedure, below the EU threshold) `006d71ad`, and runs small procedures ("Συνοπτική Διαδικασία") for quadcopters `343ae2fd`.
3. **Gifts:** a petrol company gave the DJI Matrice 300 RTK `04089144`.
4. **Large border drones:** "F.D 77/2026", 20,000,000 EUR, two UAS `dc499953`.

### Fire Service and Forestry
- Fire Service drones were a gift of Ελληνικά Πετρέλαια Κύπρου, "ξεπερνά τα 40 χιλιάδες ευρώ" including pilot training (2021) `f9652ac8`. The Fire Service insures its drone systems by negotiated procedure every year `343ae2fd`, `d872df5d`.
- Forestry: Exness and the Cyprus Institute gave drones and pay "τρεις πιλότους" for "δύο ετών" (Nov 2023) `9d046826`.

### Municipalities
- The municipal council approves the budget, which then needs the Interior Minister's approval with the Finance Minister's consent `26123e50`. Internal signing limits not sampled ⚠.

### Signing limits (C9)
- The law's bands (E2) are the limits; internal delegation rules of the police or ministries were not saved ⚠.

### National drone plans (C10)
- Police: border surveillance drones for land and sea `6c524687`, `dc499953`; a drone protection system for its own needs (counter-drone, kept apart) `00fa9427`. No dock or DFR plan found ⚠.

### Champions and where they speak (C11)
- Police: the drone team leader and the technology development director (2021) `3dff849f`. Names not collected ⚠.

## D. How the money flows
1. **State budget:** police, fire, forestry buy from their ministry votes ⚠ (budget law not saved).
2. **EU funds:** the 15/2025 police drone tender is marked EU-funded ("Ναι") in the award list `d872df5d`. Fund name not saved ⚠.
3. **Municipalities:** the yearly state grant of €117 εκ. and their own revenue; EU loan funding for projects `26123e50`.
4. **Donations:** police (Petrolina) `04089144`, fire (Ελληνικά Πετρέλαια Κύπρου) `f9652ac8`, forestry (Exness with pilots paid for two years) `9d046826`.
5. **Budget calendar:** not saved ⚠.

## E. Buying routes and money bands
1. **Law:** ν. 73(I)/2016 «Ο περί της Ρύθμισης των Διαδικασιών Σύναψης Δημοσίων Συμβάσεων και για Συναφή Θέματα Νόμος»; the "Αρμόδια Αρχή Δημοσίων Συμβάσεων" is the Treasury: it "σημαίνει το Γενικό Λογιστήριο της Δημοκρατίας" `53ebc425`.
2. **Summary procedures (άρθρο 90), estimated value without VAT:**

| Band | Rule | Proof |
| --- | --- | --- |
| up to 7,000 EUR | "η αναθέτουσα αρχή δύναται να αναθέτει απευθείας τη σύμβαση σε οικονομικό φορέα της αιτιολογημένης επιλογής της" | `53ebc425` |
| up to 25,000 EUR | offers from a limited number of chosen firms | `53ebc425` |
| up to 80,000 EUR (supplies and services; the article also names 850,000 EUR for works meant for needs outside the Republic) | documents sent "σε τουλάχιστον τέσσερις (4) οικονομικούς φορείς", no notice | `53ebc425` |
| above, up to the EU thresholds | national open procedure on eProcurement ("Κάτω" the threshold) | `006d71ad` |
| from 140,000 EUR (central) or 216,000 EUR (others) | EU procedure, TED | `38548281`, `d5b568db` |

3. **Utilities and defence:** utilities from 432,000 EUR (ν. 140(I)/2016) `38548281`; defence rules (ν. 173(I)/2011) exist, amounts not read ⚠.
4. **Frameworks and central buying:** not found for drones ⚠.
5. **Joint buying:** not researched ⚠.
6. **Drone services:** the forestry donation pays pilots for two years `9d046826`. No drone-as-a-service contract found ⚠.
7. **Innovation and pilots:** not found ⚠.
8. **Gifts:** accepted by police, fire and forestry `04089144`, `f9652ac8`, `9d046826`; the decision rule was not saved ⚠.
9. **Urgency and single supplier:** the Fire Service buys drone insurance by "Διαπραγμάτευση χωρίς προηγούμενη δημοσίευση" `343ae2fd`; the police upgraded its EDOMON drone the same way from ALTUS LSA (16,500 EUR) `343ae2fd`.
10. **Changes in the last 24 months:** new EU thresholds from 1 Jan 2026 `38548281`. Article 90 amounts unchanged on the saved consolidated text ⚠.
11. **Complaints:** Αναθεωρητική Αρχή Προσφορών not researched ⚠.

## F. Permissions to fly drones and docks
1. **State aircraft:** no saved rule exempts police or fire drones from the civil rules ⚠. In 2021 the police said its flights follow "τους κανονισμούς της πολιτικής αεροπορίας" and that a drone law was being drafted `3dff849f`.
2. **Registration:** operators register with the Department of Civil Aviation (Τμήμα Πολιτικής Αεροπορίας) at drones.gov.cy `8a760452`; the civil aviation law is "Ν213(Ι)2002/2015" `6f230b19`.
3. **Categories:** "«Ανοικτή», «Ειδική» και «Πιστοποιημένη»" `8a760452`.
4. **BVLOS and docks:** a specific-category licence ("Άδεια Πτητικής Λειτουργίας") from the DCA; the DCA keeps a register of licensed specific-category operators on data.gov.cy `400f87e8`. No rule names a dock ⚠.
5. **Airspace:** geographic zones under ΚΔΠ190/2024, including Larnaca and Paphos airports `6fc5ca95`.
6. **Camera and privacy:** police flights follow data protection rules (2021 statement) `3dff849f`. The Commissioner's line on drones was not saved ⚠.
7. **Dock site permits:** in ports, a flight needs notice to the Αρχή Λιμένων Κύπρου at least "2 (δύο) εργάσιμες ημέρες" before `fffab7f7`.
8. **Civil operators:** DCA `8a760452`.
9. **Public records:** the DCA's operator register `400f87e8`; the Treasury's award lists `d872df5d`, `343ae2fd`.
10. **Dock permit time:** not found ⚠.
11. **Chinese drones:** no law, guidance or decision found ⚠. The 4 Mar 2026 ban covers all civil drones for security reasons, not any make `d61cbe53`.
12. **Counter-drone (kept apart):** police tender "Δ.Ο 5/2026" for a "ΣΥΣΤΗΜΑΤΟΣ ΠΡΟΣΤΑΣΙΑΣ ΑΠΟ ΜΗ ΕΠΑΝΔΡΩΜΕΝΑ ΑΕΡΟΣΚΑΦΗ", estimated 81,760 EUR `00fa9427`; the 2021 police plan for "συστημάτων καθήλωσης drones" `3dff849f`.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | gov.cy (Interior Ministry pages) | Υπουργείο Εσωτερικών | Municipality and community counts | Free | `403` to plain curl | None | `26123e50`, `6cadb002` | Universe import | None |
| 1 | Laws | cylaw.org | Cyprus Bar Association | Consolidated laws | Free | Blocks `/apofaseis/`, `/apofaseised/`, `/clr/`, `/cgi-bin/` | HTML; schedule PDFs point to a broken local host | `53ebc425`, `8b132246`, `91b4b8db` | Proof pages | None |
| 3 | Tenders | eprocurement.gov.cy | Treasury | Every national tender | Free (negotiated procedures need a login) | No `*` or Claude group | None seen | `006d71ad`, `00fa9427` | Tender connector ⚠ | ⚠ |
| 3 | Awards | data.gov.cy «Κατάλογος Δημοσίων Συμβάσεων που κατακυρώθηκαν» | Treasury | Every award with winner and value, from 2022 | Free | Not checked | **CSV per year** | `d872df5d`, `343ae2fd` | Saved search (CSV reader needed) | None |
| 3 | Tenders | TED, buyer country CYP | EU Publications Office | EU notices | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `dc499953`, `e35dd4bc` | Tender connector | None |
| 3 | Rules | publicprocurement.gov.cy; Treasury user guides | Treasury | Circulars, thresholds | Free | Blocks `/admin/` only; guides `Disallow:` empty | PDF | `38548281` | Proof pages | None |
| 6 | Permission | drones.gov.cy; mcw.gov.cy (DCA) | Τμήμα Πολιτικής Αεροπορίας | Drone rules, registration, zones | Free | drones.gov.cy `403`; **mcw.gov.cy `Disallow: /`** | Operator register on data.gov.cy | `8a760452`, `6f230b19`, `400f87e8` | Proof pages | None |
| 6 | Ports | cpa.gov.cy | Αρχή Λιμένων Κύπρου | Port drone rules | Free | Not checked | None | `fffab7f7` | Proof page | None |
| 7 | Police, fire | police.gov.cy; fs.gov.cy | Police; Fire Service | News | Free | police `403`; **fs.gov.cy `Disallow: /`** | None | none saved | Newsroom feed ⚠ | None |
| 8 | Parliament | parliament.cy | Βουλή των Αντιπροσώπων | Questions, bills | Free | **Forbids ClaudeBot, anthropic-ai, Claude-Web**; `403` | ⚠ | none saved | Manual | None |
| 11 | News | ink.com, sigmalive.com, politis.com.cy, cypruspolicenews.com, cyprus-mail.com, philenews.com | private | Drone stories | Free | **ink.com forbids ClaudeBot, anthropic-ai, Claude-Web** (allows Claude-User); others allow all or block admin paths | RSS ⚠ | `6c524687`, `3dff849f`, `f9652ac8` | Saved search | None |
| 12 | Dealers | store.djicyprus.com | DJI Cyprus | DJI Dock offers and prices | Free | **Forbids ClaudeBot, anthropic-ai, Claude-Web** | None | `a24443d7` | Lead only | None |
| 13 | Competitors | none found ⚠ | | | | | | | | |
| 14 | Job ads | not searched ⚠ | | | | | | | | |

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Greek pages from Cyprus; English is used on many notices.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Greek list (`el`) and `CY` is not in `COUNTRY_LANGUAGE`, so Cyprus is searched with the English words. Police and DCA notices are partly in English ("Unmanned Aircraft Systems (UAS)") `dc499953`, so English catches some; the Greek words below catch the rest. The Greek list proposed for Greece (`../gr/country-map.md`, block H) fits Cyprus too, plus the Cypriot forms below; `CY: "el"` is needed.

1. **Drone:** drone, drones `9d046826`; "μη επανδρωμένα αεροσκάφη" `a15ad327`; Μ.Ε.Α `006d71ad`; ΜΕΑ `3dff849f`; ΣΜΕΑ, Σ.Μ.Ε.Α `343ae2fd`, `e35dd4bc`; ΣμηΕΑ `fffab7f7`; τετρακόπτερο `04089144`.
2. **Dock:** "ΣΤΑΘΜΟΥ ΒΑΣΗΣ Μ.Ε.Α" (meaning not confirmed) `006d71ad` ⚠; "DJI Dock 3" `a24443d7`. No Cypriot public page with dock words found ⚠.
3. **DFR:** no phrase found ⚠.
4. **DJI as written:** "DJI Matrice RTK 300" `04089144`; "DJI Dock 3" `a24443d7`.
5. **Competitors and other makers:** EDOMON, ALTUS LSA `343ae2fd`; Threod (bidder) `d872df5d`.
6. **Agencies:** Αστυνομία Κύπρου `006d71ad`; Πυροσβεστική Υπηρεσία Κύπρου `343ae2fd`; Πολιτική Άμυνα `a15ad327`; Τμήμα Δασών `9d046826`; Αρχή Λιμένων Κύπρου `fffab7f7`; Δήμοι, Κοινοτικά Συμβούλια `26123e50`, `6cadb002`.
7. **Procurement:** Συνοπτική Διαδικασία, "Διαπραγμάτευση χωρίς προηγούμενη δημοσίευση" `343ae2fd`; Ανοικτή `006d71ad`; Αρμόδια Αρχή Δημοσίων Συμβάσεων `53ebc425`; κατώτατα όρια `38548281`.
8. **Decision and budget:** Προϋπολογισμός, κρατική χορηγία `26123e50`; δωρεά `04089144`.
9. **Permission:** "«Ανοικτή», «Ειδική» και «Πιστοποιημένη»" `8a760452`; Άδεια Πτητικής Λειτουργίας `400f87e8`; ΚΔΠ190/2024, Γεωγραφικών Ζωνών `6fc5ca95`.
10. **Counter-drone (keep apart, not DFR):** "ΣΥΣΤΗΜΑΤΟΣ ΠΡΟΣΤΑΣΙΑΣ ΑΠΟ ΜΗ ΕΠΑΝΔΡΩΜΕΝΑ ΑΕΡΟΣΚΑΦΗ" `00fa9427`; "συστημάτων καθήλωσης drones" `3dff849f`.
11. **Events:** not found ⚠.

Suggested additions to the Greek list for Cyprus: Μ.Ε.Α, ΜΕΑ, ΣΜΕΑ, Σ.Μ.Ε.Α, τετρακόπτερο; dock: "σταθμού βάσης" only with a drone word ⚠ (owner to approve).

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Cyprus Police | Four drones and one "ΣΤΑΘΜΟΥ ΒΑΣΗΣ Μ.Ε.Α" system, awarded to RAR ALL DIGITAL LTD, 31,060 EUR (Sep 2026) | Base station, dock not confirmed ⚠ | Official (tender, award list) | `006d71ad`, `d872df5d` |
   | Cyprus Police | One drone system with training, tender 15/2025, 309,872 EUR (Jun 2026) | No dock; maker not on the notice ⚠ | TED | `d5b568db`, `e35dd4bc` |
   | Cyprus Police | Quadcopters: S M Photo Shine Ltd 57,000 EUR and 8,900 EUR, A.F.I.T 21,343 EUR (2025); EDOMON upgrade | No dock | Official (award list) | `343ae2fd` |
   | Cyprus Police | DJI Matrice 300 RTK, gift (Feb 2022); drone team of 9 pilots (2021) | No dock; DJI | Company page, news | `04089144`, `3dff849f` |
   | Cyprus Police | Two border surveillance UAS, 20,000,000 EUR (Oct 2026) | Not DFR | TED, news | `dc499953`, `6c524687` |
   | Fire Service | Two donated drones, "ξεπερνά τα 40 χιλιάδες ευρώ" (2021); insurance of its drone systems | No dock | News, award list | `f9652ac8`, `343ae2fd` |
   | Civil Defence with police and University of Cyprus | Search and rescue exercise with five drones (Jul 2022) | No dock | Police news site | `a15ad327` |
   | Forestry Department | Donated drones with three pilots for two years (Nov 2023) | No dock | Official | `9d046826` |
   | Τμήμα Αλιείας και Θαλασσίων Ερευνών | Three drone systems, S M Photo Shine Ltd, 20,422 EUR (2025) | No dock | Official (award list) | `343ae2fd` |

2. **DJI dealers who sell to public bodies:** S M Photo Shine Ltd wins police, fisheries and university drone buys `343ae2fd`, `d872df5d`; it is listed with the DJI Cyprus web shop in the DCA operator register (CSV not saved) ⚠. The DJI Cyprus store sells the Dock 3 `a24443d7`. Other winners: Haldera Trading LTD, RAR ALL DIGITAL LTD, A.F.I.T PRO BUSINESS SOLUTIONS `d872df5d`, `343ae2fd`; Tree Company (Greece) and JGC (Greece) sell to universities `d872df5d`, `343ae2fd`.
3. **Competitors and dock networks:** none found ⚠. ALTUS LSA (Greek fixed-wing maker) services the police EDOMON drone `343ae2fd`.
4. **Training, events, media:** not mapped ⚠.
5. **Parliament:** not reached (parliament.cy blocked) ⚠.
6. **Price benchmarks:**
   - DJI Dock 3: €13,288.00 (dealer list price, VAT not stated ⚠) `a24443d7`.
   - Police four drones plus base station: 43,000 EUR estimate, 31,060 EUR awarded (purchase) `006d71ad`, `d872df5d`.
   - Police drone system with training: 360,505 EUR estimate, 309,872 EUR awarded `d5b568db`, `e35dd4bc`.
   - Border UAS: 20,000,000 EUR without VAT (estimate) `dc499953`, `6c524687`.
7. **Dealer channel:** summary procedures with S M Photo Shine Ltd and Haldera Trading LTD `343ae2fd`, `d872df5d`. No framework found ⚠.

## J. Gaps and owner decisions
1. **What is the police "ΣΥΣΤΗΜΑΤΟΣ ΣΤΑΘΜΟΥ ΒΑΣΗΣ Μ.Ε.Α"** (Δ.Ο 51/2026, RAR ALL DIGITAL LTD)? Read the tender documents on eProcurement or ask the winner; if it is a DJI Dock, Cyprus has its first public dock `006d71ad`, `d872df5d`.
2. **Who won what in 15/2025** (one drone system, 309,872 EUR, bidders Threod and Choutris)? The make is not on the notice `e35dd4bc`, `d872df5d`.
3. **Approve the Greek word list** with the Cypriot forms and `CY: "el"` (block H).
4. **Add a reader for the Treasury's award CSVs** on data.gov.cy (block G).
5. **Gaps (not reached):** ambulance, JRCC, customs, prisons, airports; parliament.cy; state-aircraft status of police drones; the data protection commissioner; the police drone unit's current name; the budget calendar; complaints authority; job ads; KTV Working Drone's DCA certificate and its DJI Dock 3 offer (social media only).
6. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not cited (do not cite):
- `5fe2b63e` eProcurement Fire Service tender 21/2026: the saved text is the login page (negotiated procedures are not public).
- `f3fadcfc` Forestry Department announcement on drones (moa.gov.cy): only the title came through (118 characters).
- `bcca331c` KTV Working Drone inspection page: the saved text has no dock words, unlike its search snippet.
- `61c3fc99` TED 476848-2025, ΕΡΑΤΟΣΘΕΝΗΣ drone swarm: research, not public safety.
- `5d1cd7a4` eProcurement page of police tender 15/2025: the same facts as the TED notices.
- Every CY page's title was checked against its address: one mismatch, `5fe2b63e` (login page under a tender address).

## Full page ids
Every id in this file, in full (sorted):
```
006d71ad-a238-46a6-b586-2e34cae7b5a3 00fa9427-f1be-4a7b-bbc9-23325161dccc
04089144-0352-4d42-9d9f-5b88a1ac68b1 26123e50-4121-4c98-9ba1-1e793debc323
343ae2fd-0d26-4d4b-96e8-a56a7cecd3d3 38548281-b277-47b5-bd17-a9eabd442a42
3dff849f-2549-406b-800e-24224da114ad 400f87e8-6dbf-4bf4-bc16-6e92a0fcac7b
53ebc425-67c5-4e48-ba8f-c8dc4ffbc3e4 581bcbab-d22b-4afc-8499-7395e0277f9f
5d1cd7a4-5bc5-408a-8adb-3d114a476cb6 5fe2b63e-3c40-4d08-a8bf-1ed15f735c0e
61c3fc99-3612-4243-80bb-ca30198c76c6 6c524687-bd2c-430a-a263-095fd0477562
6cadb002-532a-4638-ab46-dd3afb4c5379 6f230b19-f9d8-46c5-adb8-4403f8f499a2
6fc5ca95-6946-4a69-aac5-f1039e7bb1ef 8a760452-e0cf-4f0d-906b-5792d8fa4d1f
8b132246-2e3e-43e6-97c7-1a1772b4a360 91b4b8db-ff32-4123-8ccc-ad39335f76b7
9d046826-80f0-4eec-89a7-afb37389adb3 a15ad327-468a-4102-93fa-724f9648c995
a24443d7-04fe-40e7-96e8-64403a53f677 bcca331c-151b-4a06-9dc8-c8f4e7b9ade5
d5b568db-fd4a-406c-a49b-9a9e946534a3 d61cbe53-9ac3-451b-9405-dc586e32d9d3
d872df5d-a0ca-49b1-be7f-86e124d46ec8 dc499953-5de7-4786-9009-a76e845006e2
e35dd4bc-fd52-4f37-9ee0-7b0c542d61fe f3fadcfc-b634-40fc-be4f-3683b1dc07b7
f9652ac8-6742-411e-a0b4-b55b0c5edc5d fffab7f7-c814-4890-bb1e-f015583e73d3
```
