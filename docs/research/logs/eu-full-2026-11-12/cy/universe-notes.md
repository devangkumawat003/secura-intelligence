# Cyprus (CY): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 34 accounts imported (every batch row decided), 1 parent set on an existing account, worklist written (35 ids: 34 new + Αρχή Λιμένων Κύπρου, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 5 CY accounts from `cy-leads.json`: Αστυνομία Κύπρου, Πυροσβεστική Υπηρεσία Κύπρου, Πολιτική Άμυνα, Αρχή Λιμένων Κύπρου, Τμήμα Δασών.

## Sources (feed `cy-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Υπουργείο Εσωτερικών "20 Νέοι Δήμοι" (gov.cy) | The 20 municipalities in the free areas, by district | `1af50a25-94d6-4432-bbfd-a6127b492e04` |
| Υπουργείο Εσωτερικών "Ο περί Επαρχιακών Οργανισμών Αυτοδιοίκησης Νόμος του 2022" | The 5 district self-government organisations | `e1a968d7-63f7-4988-bf71-7526569f9a36` |
| Τμήμα Τελωνείων site | Customs | `eb496c1f` |
| Υπουργείο Δικαιοσύνης και Δημοσίας Τάξεως site (Wayback copy of 5 Dec 2023) | Ministry | `eb47120c` |
| TED notice search API v3, buyer-country CYP (39 buyer names) | Υπουργείο Εσωτερικών, Υπουργείο Άμυνας, Τμήμα Φυλακών, ΟΚΥπΥ, Τμήμα Αλιείας και Θαλασσίων Ερευνών, Τμήμα Περιβάλλοντος, Hermes Airports | `2dbfcdff-c801-4686-8f0b-1179b9924697` (extract, pasted text at the API address) |

Register numbers: TED buyer identifiers are in the notes (Hermes Airports HE152453; the others are TED's own organisation numbers).

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `cy-national.json` | 9 | `a9490e02-deb9-4812-91ea-f588c2dac570` | Υπουργείο Δικαιοσύνης και Δημοσίας Τάξεως, Υπουργείο Εσωτερικών, Υπουργείο Άμυνας, Τμήμα Τελωνείων, Τμήμα Φυλακών (parent ΥΔΔΤ), ΟΚΥπΥ (ambulance service), Τμήμα Αλιείας και Θαλασσίων Ερευνών, Τμήμα Περιβάλλοντος, Hermes Airports Ltd |
| `cy-regional.json` | 5 | `ce980b46-716d-4041-b0ba-9a7dfafa53a0` | 5 Επαρχιακοί Οργανισμοί Αυτοδιοίκησης |
| `cy-municipalities.json` | 20 | `12674e60-36e6-4fc9-9bf6-6e9935890d39` | The 20 municipalities in the free areas |
| **Total** | **34** | | |

CY now has 39 accounts, 2 with a parent.

### Cuts and choices
- **Municipalities: all 20** in the free areas (since 1 Jul 2024). 286 community councils left out (small buyers, map §B). The 9 municipalities of the occupied areas left out. Pre-2024 municipalities that still appear on TED are merged ones, not accounts.
- **Ambulance:** the Υπηρεσία Ασθενοφόρων is part of ΟΚΥπΥ, so ΟΚΥπΥ is the account.
- **Region:** "Επαρχία X" from the ministry's list for municipalities and district organisations; blank for national bodies.
- **Not included:** `scripts/seed/universe/eu/cy-not-included.json` (8 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason: Τμήμα Περιβάλλοντος ~ Τμήμα Δασών 0.452; four district organisations ~ each other; four municipalities ~ each other (East/West Limassol, South Nicosia-Idalion, East Paphos).
- **Left for the owner:** nothing.

## Parent fixes
| Account | Parent | Source |
| --- | --- | --- |
| Πυροσβεστική Υπηρεσία Κύπρου (existing) | Υπουργείο Δικαιοσύνης και Δημοσίας Τάξεως | ν. 100(I)/2021 (page 8b132246) |

Τμήμα Φυλακών → ΥΔΔΤ was named in the import file and is set. Αστυνομία Κύπρου and Πολιτική Άμυνα have no parent yet: no saved page names their ministry.

## Gaps (to do)
- Joint Rescue Coordination Centre Larnaca (site certificate expired).
- Parents for Αστυνομία Κύπρου (ΥΔΔΤ) and Πολιτική Άμυνα (Υπουργείο Εσωτερικών) once a page is saved.
