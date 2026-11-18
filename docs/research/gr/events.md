# Greece: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/gr-roster.json` (401 accounts, 0 current people at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:gr:events`, pages saved with AUTO_READ=0. All files are in `docs/research/logs/events-2026-11-18/`: loader data `gr-events.json` and `gr-events-2.json`; picks `gr-picks-1..3.tsv` with `gr-save-1..3.txt`; searches `gr-search-1..3.txt`; dry runs and writes in `gr-load.txt` (also `gr-load-dry.txt`, `gr-load-write.txt`, `gr-load-dry-2.txt`, `gr-load-write-2.txt`).

**Totals loaded:** 9 event editions in 7 series; 51 people (all new contacts, created from the event pages; Χάρης Δούκας was linked again for the second file); 66 appearances (39 speaker, 25 panellist, 1 exhibitor, 1 attendee); 4 account presences (all exhibitor); **47 of our accounts present** at one or more events (37 municipalities, 4 regions, 3 ministries, the Hellenic Police, its Unmanned Aircraft Service and the Hellenic Fire Service).

Nothing was skipped in the writes. One presence failed the first dry run (the 2025 ΔΕΘ words sat in the page title, not the body) and was fixed with the body's words. Two editions were loaded with `"join": true` because their page has only a case form or a lower-case form of the name: "Διεθνή Έκθεση Θεσσαλονίκης" 2025 joined "Διεθνής Έκθεση Θεσσαλονίκης", and "ετήσιο τακτικό συνέδριο της ΚΕΔΕ" 2025 joined "ΕΤΗΣΙΟ ΤΑΚΤΙΚΟ ΣΥΝΕΔΡΙΟ Κ.Ε.Δ.Ε.". The saved series names were read back from the database after each write: all seven match the loader files, with both 2025 editions under the intended series.

The Greek municipal union (ΚΕΔΕ) publishes full programmes with every mayor's name and office in the nominative, so its two conferences carry most of the rows. Police and fire pages describe stands and units, rarely named officers.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| ΕΤΗΣΙΟ ΤΑΚΤΙΚΟ ΣΥΝΕΔΡΙΟ Κ.Ε.Δ.Ε. (KEDE annual congress) | Κεντρική Ένωση Δήμων Ελλάδας | Yearly, November | Kalamata (2026), Alexandroupolis (2025) | All mayors, ministers, regions | 2025 (6 to 8 Nov), 2026 (5 to 7 Nov) | `d434aef8` (2026 programme), `59e7f81f`, `55b24b48`, `1a3f0cfb`, `d7fd3dbb` |
| Κλιματική Κρίση και Πολιτική Προστασία (KEDE thematic conference) | ΚΕΔΕ, inside the Verde.Tec exhibition | One-off thematic conference | Paiania (MEC) | Mayors, deputy mayors for civil protection, ministry | 2026 (27 to 28 Feb) | `a68b6692`, `28f2b571`, `cd6fbd49`, `5849eac7`, `d6c88ac9` |
| Athens Defence Summit | Athens Defence Summit (ADS) | Yearly (first edition 2026) | Athens | Ministers, defence, security | 2026 | `91632e2c`, `955833ad`, `c9861ca3` |
| SafeHeraklion (11th SafeGreece conference) | SafeGreece and ΕΛΜΕΠΑ | Yearly, city changes | Heraklion (2025) | Civil protection, municipalities, regions, academia | 2025 (22 to 24 Oct) | `1aa73920`, `f237cee3`, `8575ec65`, `35d6014a` |
| Διεθνής Έκθεση Θεσσαλονίκης (ΔΕΘ) | Helexpo | Yearly, September | Thessaloniki | Public; Hellenic Police information centre with drones | 2025 (89th), 2026 (90th, 5 to 13 Sept) | `0dfb606e`, `47111627`, `60150c84`, `2882dc6c`, `0e3c8781` |
| DEFEA (Defence Exhibition Athens) | DEFEA, under the Ministry of National Defence | Every two years, May (next 18 to 20 May 2027) | Athens (Metropolitan Expo) | Defence and security | 2025 (6 to 8 May) | `ec0f0862`, `ad877a00`, `cc004104` |
| Ασφάλεια και Ανάπτυξη στις Ελληνικές Θάλασσες | Greek tug, salvage and offshore support owners' union | First edition 2025 | Piraeus (ΟΛΠ Stone Warehouse) | Shipping, ministries | 2025 (23 June) | `bf05a627` |

Events found and saved with no account of ours named: Διεθνές Συνέδριο Χειρισμού Κρίσεων «ΑΘΗΝΑ 2025» (ΓΕΕΘΑ, 22 to 23 May 2025; speakers not named, `9e3be7fb`), Athens Defence Conference 2026 (Delphi forum, 29 to 30 June 2026; speaker pages are scripts, `59527e4d`), DISMANTLE final transnational conference (Hellenic Police, 22 April 2026; on discrimination, not drones; officers named in case forms only, `228fb731`), PRESERVE drone-threat project plenary (KEMEA, 5 to 6 March 2025; Hellenic Police presented, no names, `7d7a68d8`), Region of Epirus drone information day (6 Nov 2026, Ioannina; invitation only, `8daa4dba`, `c83c00e8`), Hellenic Police one-day seminars (`08da85ab`, `146ab2e1`), the ΟΛΠ SAURON port security conference (2018, outside the window, `147935ea`).

## Our accounts at events

KEDE annual congress 2026 (`d434aef8`, programme, Kalamata):

| Account | Person | Title (page's words) | Role |
| --- | --- | --- | --- |
| Ministry of Climate Crisis and Civil Protection | Κώστας Κατσαφάδος | Υφυπουργός Κλιματικής Κρίσης & Πολιτικής Προστασίας | speaker, Πολιτική Προστασία & Διαχείριση Κρίσεων |
| Ministry of Citizen Protection | Σπύρος Παπαγεωργίου | Γενικός Γραμματέας Προστασίας Κρίσιμων Οντοτήτων | speaker, same session |
| Hellenic Fire Service | Θεόδωρος Βάγιας | Αρχηγός Πυροσβεστικού Σώματος | speaker, same session |
| Region of Peloponnese | Δημήτρης Πτωχός | Περιφερειάρχης Πελοποννήσου | speaker, welcome |
| Region of the South Aegean | Γιώργος Χατζημάρκος | Περιφερειάρχης Νοτίου Αιγαίου (Πρόεδρος ΕΝ.Π.Ε.) | speaker, greeting |
| Municipality of Agriniou | Γιώργος Παπαναστασίου | Δήμαρχος Αγρινίου | panellist (moderator: civil protection session, local finance session) |
| Municipalities of Paianias, Kifisias, Ellinikou - Argyroupolis | Ισίδωρος Μάδης, Βασίλης Ξυπολυτάς, Γιάννης Κωνσταντάτος | Δήμαρχος of each | panellist, civil protection session |
| Municipality of Abelokipon - Menemenis | Λάζαρος Κυρίζογλου | Πρόεδρος Κ.Ε.Δ.Ε., Δήμαρχος Αμπελοκήπων – Μενεμένης | speaker, welcome and opening |
| Municipality of Kalamatas | Θανάσης Βασιλόπουλος | Δήμαρχος Καλαμάτας | speaker, welcome |
| Municipalities of Athinaion, Patreon | Χάρης Δούκας, Κώστας Πελετίδης | Δήμαρχος Αθηναίων, Δήμαρχος Πατρέων | speaker |
| Municipality of Varis - Voulas - Vouliagmenis | Γρηγόρης Κωνσταντέλλος | Δήμαρχος Βάρης-Βούλας-Βουλιαγμένης | panellist (moderator, two sessions) |
| Municipality of Pangaiou | Φίλιππος Αναστασιάδης | Δήμαρχος Παγγαίου | panellist (moderator, culture session) |
| 16 more municipalities | Mayors of Karystou, Archanon - Asterousion, Rethymnis, Chanion, Agias, Kamenon Vourlon, Kalamarias, Larisaion, Papagou - Cholargou, Thermou, Lagkada, Chiou, Kythiron, Anogeion, Oraiokastrou, Sikyonion (names in `gr-events.json`) | Δήμαρχος of each | speaker (εισηγητής) |

KEDE thematic conference "Κλιματική Κρίση και Πολιτική Προστασία" 2026 (`a68b6692`, `28f2b571`, Paiania):

| Account | Person | Title (page's words) | Role |
| --- | --- | --- | --- |
| Ministry of Climate Crisis and Civil Protection | Ιωάννης Κεφαλογιάννης | Υπουργός Κλιματικής Κρίσης και Πολιτικής Προστασίας | speaker, greeting |
| Ministry of Climate Crisis and Civil Protection | Κωνσταντίνος Κατσαφάδος (loaded as Κώστας Κατσαφάδος) | Υφυπουργός | speaker, greeting |
| Ministry of Climate Crisis and Civil Protection | Νικόλαος Παπαευσταθίου | Γενικός Γραμματέας Πολιτικής Προστασίας | panellist, session III |
| Ministry of Climate Crisis and Civil Protection | Πέτρος Καμπούρης | Γενικός Γραμματέας Αποκατάστασης Φυσικών Καταστροφών και Κρατικής Αρωγής | panellist, session III |
| Municipality of Abelokipon - Menemenis | Λάζαρος Κυρίζογλου | Πρόεδρος ΚΕΔΕ | speaker, opening |
| Municipality of Varis - Voulas - Vouliagmenis | Γρηγόρης Κωνσταντέλλος | Α' Αντιπρόεδρος ΚΕΔΕ | speaker, session I and closing |
| Municipality of Agriniou | Γιώργος Παπαναστασίου | Β' Αντιπρόεδρος ΚΕΔΕ | speaker, session II |
| Municipalities of Papagou - Cholargou, Anogeion | Ηλίας Αποστολόπουλος, Σωκράτης Κεφαλογιάννης | Δήμαρχος of each | panellist (moderators, sessions III and IV) |
| Municipalities of Kifisias, Paianias, Ellinikou - Argyroupolis, Meteoron | Ξυπολυτάς, Μάδης, Κωνσταντάτος, Ελευθέριος Αβραμόπουλος | Δήμαρχος of each | panellist, session I |
| Municipalities of Amarousiou, Nikaias - Agiou I. Renti | Ιωάννης Ιωαννίδης (Αντιδήμαρχος Περιβάλλοντος και Πολιτικής Προστασίας), Κωνσταντίνος Μαραγκάκης (Δήμαρχος) | as shown | panellist, session II |
| Municipalities of Kythiron, Chiou, Samis, Dirfyon - Messapion, Souliou, Peramatos | Χαρχαλάκης, Μαλαφής, Σπύρος Σπαθής (Αντιδήμαρχος), Αντώνης Σπυρόπουλος, Αθανάσιος Ντάνης, Ιωάννης Λαγουδάκος | as shown | panellist, session IV (islands and mountains) |
| Municipalities of Monemvasias, Kalamatas, Neapolis - Sykeon | Κωνσταντίνος Μαυρομιχάλης, Παντελής Δρούγας (Αντιδήμαρχος Πολιτικής Προστασίας), Παρή Γενίτσαρη | Αντιδήμαρχος of each | panellist, good practices panel |

Other events:

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Ministry of National Defence | Nikos Dendias | Minister of National Defence of the Hellenic Republic | Athens Defence Summit 2026 | speaker (opening keynote) | `91632e2c` |
| Ministry of Citizen Protection | Michalis Chrisochoidis | Minister of Citizen Protection, Hellenic Republic | Athens Defence Summit 2026 | speaker (in conversation) | `91632e2c` |
| Region of Attica | Nikos Hardalias | Governor of the Region of Attica | Athens Defence Summit 2026 | speaker (welcome) | `91632e2c` |
| Municipality of Athinaion | Χάρης Δούκας | Mayor of the City of Athens | Athens Defence Summit 2026 | speaker (welcome) | `91632e2c` |
| Municipality of Irakleiou | Αλέξης Καλοκαιρινός | Δήμαρχος Ηρακλείου | SafeHeraklion 2025 | speaker (opening session) | `f237cee3` |
| Region of Crete | Γιώργος Τσαπάκος | αντιπεριφερειάρχης Πολιτικής Προστασίας Κρήτης | SafeHeraklion 2025 | speaker (greeting for the regional governor) | `8575ec65` |
| Hellenic Police Unmanned Aircraft Service | Ελισάβετ Μπέλλου | αστυνόμος Α', διοικήτρια of the unit (the page misspells the unit name) | ΔΕΘ 2026 | exhibitor (drone stand) | `47111627` |
| Hellenic Police Unmanned Aircraft Service | (account) | | ΔΕΘ 2026 | exhibitor | `0dfb606e` |
| Hellenic Police | (account) | | ΔΕΘ 2025, ΔΕΘ 2026, DEFEA 2025 (hall 4, stand C24) | exhibitor | `2882dc6c`, `0dfb606e`, `ad877a00` |
| Ministry of Climate Crisis and Civil Protection | Ιωάννης Κεφαλογιάννης | Υπουργός (announced greeting) | Ασφάλεια και Ανάπτυξη στις Ελληνικές Θάλασσες 2025 | speaker | `bf05a627` |
| Municipality of Artaion | Χριστόφορος Σιαφάκας | Δήμαρχος Αρταίων | KEDE annual congress 2025 | attendee | `1a3f0cfb` |
| Municipalities of Kamenon Vourlon, Larisaion | Ηλίας Κυρμανίδης, Θανάσης Μαμάκος | Δήμαρχος of each | KEDE annual congress 2025 | speaker | `55b24b48` |

Top events by our accounts present: KEDE annual congress 2026 (31 accounts), KEDE thematic conference on climate crisis and civil protection 2026 (21), Athens Defence Summit 2026 (4), KEDE annual congress 2025 (3), SafeHeraklion 2025 (2), ΔΕΘ 2026 (2).

Not loaded, noted: names in Greek case forms only (for example "Μιχάλη Λώλη" at DISMANTLE, "Μανόλη Χαιρέτη" at SafeHeraklion, "Κωνσταντίνου Κουγιουμτζίδη" of Θέρμη at the KEDE thematic conference) fail the exact-word check and were left out. Παναγιώτης Μανούρης, Δήμαρχος Νέας Ιωνίας, spoke at the KEDE thematic conference, but two Greek municipalities carry that name and the roster row has no region, so he was not linked. KEDE committee members who are only municipal councillors were left out (they speak for KEDE, not their municipality).

## Not found

- **Accounts searched, no event found:** Hellenic Coast Guard (Posidonia 2026 and Coast Guard ceremonies found, no conference role), the 13 Regional Fire Commands and 14 regional police directorates, the 12 port authorities (ΟΛΠ, ΟΛΗ pages found, no events in the window with names), ΕΚΑΒ (only a 2021 disaster medicine exercise, `02e621bd`), ΑΑΔΕ customs, the Natural Environment and Climate Change Agency, the decentralised administrations, 295 municipalities beyond the 37 above.
- **Events checked with no account of ours named:** see the list under Events. DEFEA 2025: the Fire Service took part (search result and its own news page), but the page did not open, so no row was loaded.
- **Events abroad:** no Greek person or agency appears in `docs/research/eu/events.md` or the other countries' events files; the partner event files have none for Greece.

## Competitors exhibiting

- None found on saved pages. JGC (a Greek drone dealer) exhibited with Flyability and Cygnus at Posidonia 2026, stand 569 (search result only, page not saved). Note only.

## Manual sources

Added to `docs/research/gr/manual-sources.md`: the Fire Service DEFEA news page, X posts of the Hellenic Police and Fire Service, the SafeHeraklion 2025 programme, the KEDE civil protection invitation PDF, the Athens Defence Summit and Athens Defence Conference speaker pages, the Posidonia 2026 programme, the Region of Epirus drone day programme.

## Searches run

Firecrawl `web-search.mts`: 24 queries in 3 batches (`gr-search-1..3.txt`), 20 in Greek and 4 in English. WebSearch: 2 (1 Greek, 1 English). Pages saved: 42 new, 1 already known, 2 failed (the Fire Service DEFEA page, twice).
