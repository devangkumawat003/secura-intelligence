# Greece: leads-first pass (7 Nov 2026)

## How this pass was run

- **Method:** `LEADS-FIRST.md`.
- **Accounts:** taken from `country-map.md` and imported with the universe import (`scripts/seed/universe/eu/gr-leads.json`, batch `a3ba8d65`, 10 accounts). Proof pages are the Diavgeia decisions where we have them. Region is blank.
- **Feeds:** `gr-leads`, `gr-leads-web`.
- **Reading:** `read-unread.mts gr` read 23 pages. The North Aegean tender PDF (`52caa4c1`) had never been read, so I read it with the app's reader action (`readPageWithAiAction`).
- **Review:** I accepted 13 facts as the delegated approver. I rejected nothing and left all people rows for the owner.

## Headline

**No dock is in service at a Greek public body.** DJI Dock 3 appears in two official documents:
- the Region of North Aegean's open tender, lot 4, "DJI Dock 3 (σταθμός/βάση + drone)";
- the Region of Central Macedonia's LEADER funding bid, "DJI Dock 3 + Matrice 4TD Drone σε σταθερή βάση".

Both are plans or tenders, not deployments, so I accepted no dock_deployment fact. Neither has an award.

## Ranked accounts

| # | Account | Best evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Περιφέρεια Βορείου Αιγαίου | Open EU tender for civil-protection equipment, total 1,557,100 EUR. Lot 4 holds 5 UAV systems with "DJI Dock 3 (σταθμός/βάση + drone)", 341,880.27 EUR before VAT. Bids were due 10 Sep 2026 (`52caa4c1`) | procurement **Confirmed** (one Primary page). The dock wording is in the tender, not accepted as a deployment | **Find the lot 4 award on Diavgeia/ΕΣΗΔΗΣ.** An award to a DJI dealer makes this the first Greek DJI dock lead. Champion: head of the Αυτοτελής Διεύθυνση Πολιτικής Προστασίας (not named on the page) |
| 2 | Περιφέρεια Κεντρικής Μακεδονίας | LEADER bid listing "DJI Dock 3 + Matrice 4TD Drone σε σταθερή βάση", 146,000 EUR with VAT (23 Jun 2026) | intent **Confirmed**. The dock fact was left: it is a bid, not a deployment | Watch for the funding result |
| 3 | Δήμος Παλαιού Φαλήρου | Council voted to prepare a droneport with "UAV / Drone-in-a-box λειτουργία" (Aug 2026) | intent **Confirmed** (council decision plus news) | The maker is not named. Watch the tender |
| 4 | Ελληνική Αστυνομία (and Υ.Μ.Ε.Α.) | The Υ.Μ.Ε.Α. fleet includes "Σειρά DJI Matrice 4D" (a dock aircraft). It buys DJI batteries by direct award | deployed **Confirmed**; procurement | The dock-aircraft fact was left (the page names no dock). Ask whether the Matrice 4D are docked |
| 5 | Πυροσβεστικό Σώμα | Drones "σε 24ωρη βάση" in all 13 regions. 40 drones in 2024, 80 in 2025. 25 drones over Attica | deployed **Confirmed**; expanded (2024) | Mostly not DJI (ALTUS, tethered) |
| 6 | Λιμενικό Σώμα, Περιφέρεια Θεσσαλίας, both ministries | Coast Guard 20 M EUR drone tender. Thessaly lent two Matrice 4TD to the police | various, not accepted here | — |

## Exact words (dock)
- `52caa4c1` (Diavgeia, North Aegean tender): "Διακήρυξη Ανοιχτής ηλεκτρονικής διαδικασίας άνω των ορίων μέσω ΕΣΗΔΗΣ για την προμήθεια εξοπλισμού και μέσων πολιτικής προστασίας" (open above-threshold tender for civil-protection equipment). The lot 4 line "DJI Dock 3 (σταθμός/βάση + drone)" is in country-map I.
- `193080b4` (Diavgeia, Central Macedonia): "DJI Dock 3 + Matrice 4TD Drone σε σταθερή βάση". Also: "Η δημόσια δαπάνη ανέρχεται σε 146.000,00 €".
- `36824ba3` / `d36d400b` (Palaio Faliro): the decision to prepare a "αεροδρομίου drone" with a control room.

## Gaps
- The North Aegean lot 4 award. Diavgeia's free-text API returned noise from this script; a person should search Diavgeia for the North Aegean ΑΔΑ with "κατακύρωση".
- Δήμος Καλαμάτας got a LEADER-funded drone for civil protection (`6d385c06`). Not imported; the maker is not checked.
- People named on pages are left for the owner.
