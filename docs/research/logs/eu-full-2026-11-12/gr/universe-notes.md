# Greece (GR): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 391 accounts imported (every batch row decided), all parents linked at import, worklist written (393 ids: 391 new + Υπηρεσία Μη Επανδρωμένων Αεροσκαφών and Υπουργείο Προστασίας του Πολίτη, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 10 GR accounts from `gr-leads.json`: Ελληνική Αστυνομία, Υ.Μ.Ε.Α., Πυροσβεστικό Σώμα, Λιμενικό Σώμα, Υπουργείο Προστασίας του Πολίτη, Υπουργείο Κλιματικής Κρίσης και Πολιτικής Προστασίας, Περιφέρειες Κεντρικής Μακεδονίας, Βορείου Αιγαίου, Θεσσαλίας, Δήμος Παλαιού Φαλήρου.

## Sources (feed `gr-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Διαύγεια open data `organizations.json?status=active` (5,435 bodies with label, ΑΦΜ, category, supervisor, website) | Extract: 332 δήμοι (336 active minus 4 pre-2019 entries sharing their ΑΦΜ with a successor), 13 περιφέρειες, 7 αποκεντρωμένες διοικήσεις, 12 Οργανισμοί Λιμένος, ΕΚΑΒ, ΑΑΔΕ, ΟΦΥΠΕΚΑ, Υπουργείο Εθνικής Άμυνας | `3acfd0d0-c89f-4459-9133-3ac9fb03bd28` (extract, pasted text at the API address) |
| Ελληνική Αστυνομία "Γενικές Περιφερειακές Αστυνομικές Διευθύνσεις" | 12 ΓΕ.Π.Α.Δ. (page text; the plain save `5b004e74` kept only the title) | `e4bd5009` |
| Ελληνική Αστυνομία, Γ.Α.Δ. Αττικής and Θεσσαλονίκης pages | Γενική Αστυνομική Διεύθυνση Αττικής / Θεσσαλονίκης | `d9285046`, `d25592b8` |
| ν. 4662/2020 άρθρο 79 (TaxHeaven law text) | The 13 Περιφερειακές Πυροσβεστικές Διοικήσεις by name | `8181f16c` |
| Πυροσβεστικό Σώμα "Περιφερειακές Υπηρεσίες" | "Οι Περιφερειακές Πυροσβεστικές Διοικήσεις (ΠΕ.ΠΥ.Δ.)" | `d39c4b2c` |

Register numbers: every Διαύγεια row has its ΑΦΜ and Διαύγεια uid in the notes, and a website domain where the register gives a valid one.

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `gr-national.json` | 4 | `1b2dd10e-b88a-48fb-a51b-30b74c6025b4` | Υπουργείο Εθνικής Άμυνας, ΑΑΔΕ (customs), ΕΚΑΒ, ΟΦΥΠΕΚΑ |
| `gr-regional.json` | 17 | `6e146f4f-b0e0-4a29-98da-1a3afab5d833` | 10 περιφέρειες (3 existed) + 7 αποκεντρωμένες διοικήσεις |
| `gr-police.json` | 14 | `386a6fc0-cd46-45ba-bc57-e4e3d4658fa5` | 12 ΓΕ.Π.Α.Δ. + Γ.Α.Δ. Αττικής + Γ.Α.Δ. Θεσσαλονίκης (parent Ελληνική Αστυνομία) |
| `gr-fire.json` | 13 | `387f88e8-8843-432c-aae9-4872a6330fd8` | 13 ΠΕ.ΠΥ.Δ. (parent Πυροσβεστικό Σώμα) |
| `gr-ports.json` | 12 | `8447307f-710c-4333-aea8-5d029a5a9ebe` | 12 Οργανισμοί Λιμένος Α.Ε. (Πειραιώς, Θεσσαλονίκης, Πατρών, Λαυρίου, Αλεξανδρούπολης, Βόλου, Ηρακλείου, Καβάλας, Κέρκυρας, Ελευσίνος, Ηγουμενίτσας, Ραφήνας) |
| `gr-municipalities.json` | 331 | `82440ae4-f71b-4146-9661-cff22bd104cb` | All 332 δήμοι minus Δήμος Παλαιού Φαλήρου (existing) |
| **Total** | **391** | | |

GR now has 401 accounts, 30 with a parent.

### Cuts and choices
- **Municipalities: all 332 δήμοι, no cut** (map §B: δήμοι buy drones and control rooms for civil protection). Δημοτικές ενότητες and κοινότητες left out. Mount Athos is out of scope (map §A4).
- **Police at the regional general directorate level** (ΓΕ.Π.Α.Δ. and the two Γ.Α.Δ.); the ~60 Διευθύνσεις Αστυνομίας below them are not split.
- **Native names:** δήμοι keep the register's capitals ("ΔΗΜΟΣ ΑΒΔΗΡΩΝ"): Greek capitals carry no accents, so lower-casing would need accents the register does not give. One label had a Latin "A" ("ΔΗΜΟΣ AΓΙΟΥ ΝΙΚΟΛΑΟΥ"), written with the Greek letter. Regions, decentralised administrations, port authorities and national bodies are written in lower case with their accents (a few dozen well-known names). Police and fire names are the official pages' and the law's own words.
- **English names:** δήμοι use an ELOT 743 transliteration of the register name ("Municipality of Chalandriou"), the form of the existing "Municipality of Palaio Faliro" account type; the Διαύγεια latinName field is a username, not a name.
- **Region:** left blank. The register's supervisor field mixes regions, ministries and decentralised administrations, so it is not a reliable address.
- **Not included:** `scripts/seed/universe/eu/gr-not-included.json` (11 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason: 257 δήμοι ~ Δήμος Παλαιού Φαλήρου; new regions ~ the 3 existing regions; ΓΕ.Π.Α.Δ., ΠΕ.ΠΥ.Δ., decentralised administrations and δήμοι that matched each other on shared words (highest: ΓΕ.Π.Α.Δ. Κεντρικής ~ Δυτικής Ελλάδας 0.754; Δήμος Ανατολικής Σάμου ~ Ανατολικής Μάνης 0.730); ΠΕ.ΠΥ.Δ. Κεντρικής Μακεδονίας ~ Περιφέρεια Κεντρικής Μακεδονίας 0.643.
- **Left for the owner:** nothing.

## Parent fixes
- None needed: ΓΕ.Π.Α.Δ./Γ.Α.Δ. → Ελληνική Αστυνομία and ΠΕ.ΠΥ.Δ. → Πυροσβεστικό Σώμα were linked at import.

## Gaps (to do)
- Airports (Διεθνής Αερολιμένας Αθηνών, Fraport Greece, ΥΠΑ airports): not in the register under these words.
- Prisons: Καταστήματα Κράτησης are not separate legal persons; no account below the ministry.
- Accented native names for the δήμοι (an accented official list, e.g. the ΥΠΕΣ table, was not saved in full).
- Region for the δήμοι.
