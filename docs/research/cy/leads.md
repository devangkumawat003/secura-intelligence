# Cyprus: leads-first pass (7 Nov 2026)

Fast pass on the Phase 0 map (`country-map.md`). Page ids are the first 8 characters (`./scripts/research/sweep.sh show cy <full id>`). Feeds `cy-leads`, `cy-leads-web`. Import batch `8153f1b8` (5 rows, no parents). Seed file `scripts/seed/universe/eu/cy-leads.json`.

The 32 Phase 0 pages had never been read by the AI reader; the 8 key ones were read in this pass (`006d71ad`, `d872df5d`, `343ae2fd`, `3dff849f`, `04089144`, `f9652ac8`, `9d046826`, `a15ad327`), plus 3 new pages. Names linked in Match review: "Αστυνομία" → Αστυνομία Κύπρου, "Πυροσβεστική Υπηρεσία" → Πυροσβεστική Υπηρεσία Κύπρου, "Δύναμη της Πολιτικής Άμυνας" → Πολιτική Άμυνα.

10 facts accepted. People rows, second-reader "wrong" rows, counter-drone rows and insurance tenders wait.

## Ranked accounts

| # | Account (native name) | Dock or drone evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Αστυνομία Κύπρου (Cyprus Police) | Tender "Δ.Ο 51/2026 Η ΠΡΟΜΗΘΕΙΑ ΤΕΣΣΑΡΩΝ (4) ΜΗ ΕΠΑΝΔΡΩΜΕΝΩΝ ΑΕΡΟΣΚΑΦΩΝ (Μ.Ε.Α) ΚΑΙ ΕΝΟΣ (1) ΣΥΣΤΗΜΑΤΟΣ ΣΤΑΘΜΟΥ ΒΑΣΗΣ Μ.Ε.Α" (four drones and one drone base station system), "Εκτιμώμενη Αξία (EUR): 43.000" (eProcurement `006d71ad`; award list `d872df5d`, awarded 29-09-2026 to RAR ALL DIGITAL LTD). 2025 drone buys: "ΣΥΝ.ΔΙΑΔ.138/2025 ΑΓΟΡΑ ΤΕΣΣΑΡΩΝ ΤΕΤΡΑΚΟΠΤΕΡΩΝ" (four quadcopters, A.F.I.T, 21,343), "Τ.Τ.Α02/2025(Α) ΠΡΟΜΗΘΕΙΑ ΜΗ ΕΠΑΝΔΡΩΜΕΝΩΝ ΑΕΡΟΣΚΑΦΩΝ" (S M Photo Shine, 57,000), "Κ.Δ.Σ. 51/2025" (8,900), EDOMON upgrade (ALTUS LSA) (`343ae2fd`) | Procurement stage (1, dated), tenders (6) accepted; Primary (eProcurement, Treasury data) | Find out what the "ΣΤΑΘΜΟΥ ΒΑΣΗΣ" is (tender documents or RAR ALL DIGITAL). If it is a DJI Dock, it is the first dock in Cyprus |
| 2 | Πυροσβεστική Υπηρεσία Κύπρου (Fire Service; national, so it also covers Nicosia) | "η Πυροσβεστική Υπηρεσία πραγματοποιεί συνεχώς κάθε μέρα περιπολίες και κάνει χρήση των drones" (the Fire Service patrols every day and uses drones) (`8dbdb648`, Aug 2026); "ολοήμερες περιπολίες ... με τα μη επανδρωμένα αεροσκάφη που διαθέτει η Υπηρεσία" (all-day patrols with the service's own drones) (`6cae460f`, 2024); insures its drone systems each year (`343ae2fd`, `d872df5d`) | Deployed (2) accepted, Strong news | All-day fire-watch patrols suit a dock; reach the ΣμηΕΑ team |
| 3 | Τμήμα Δασών (Department of Forests) | Two donated drones (Exness) and "άλλα τέσσερα μη επανδρωμένα αεροσκάφη" (four more drones) under a contract with the Cyprus Institute (`9d046826`) | None accepted (reader filed the donor as a dock vendor; left, rule 5) | Wildfire watch; check who flies them after the two-year donated pilots end |
| 4 | Πολιτική Άμυνα (Civil Defence) | Joint SAR exercise with drones, 27 July (`a15ad327`); fire patrols (`8dbdb648`, no drone words for the Civil Defence) | None (second reader "wrong") | |
| 5 | Αρχή Λιμένων Κύπρου (Ports Authority) | Drone flight rules in its ports (`fffab7f7`) | None | |

## Dock evidence
- **No dock word on any Cypriot public page.** The police "ΣΥΣΤΗΜΑΤΟΣ ΣΤΑΘΜΟΥ ΒΑΣΗΣ Μ.Ε.Α" may be a ground control station; not a dock until a page says so. RAR ALL DIGITAL LTD calls itself "a wholesale distributor of photographic items and consumer electronics" (web search snippet, rousoscy.com, not saved).
- DJI Cyprus sells the Dock 3 at €13,288.00 (`a24443d7`), inside the 25,000 EUR quote band.
- News searches "Αστυνομία drones σταθμός βάσης", "Αστυνομία Κύπρου drone", "Πυροσβεστική Υπηρεσία Κύπρου drones", "DJI Dock Κύπρος", "Cyprus police drone": no dock at a public body. New page: Blue Heart Foundation gave the police a drone (`c4b8d1c7`, Nov 2024; reader parked it under "Αστυνομία Κύπρου", nothing accepted).

## People seen on pages (owner reviews)
- None named on the pages read.

## Gaps
- 24 Phase 0 pages are still never read by the AI (laws, rules, border UAS).
- Counter-drone tender Δ.Ο 5/2026 (81,760 EUR) and the 20,000,000 EUR border UAS are not DFR; left out.
- Ambulance, customs, prisons, airports and Nicosia municipality not imported in this pass.
