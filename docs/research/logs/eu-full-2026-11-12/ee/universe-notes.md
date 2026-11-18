# Estonia (EE): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 90 accounts imported (every batch row decided), parents linked at import, worklist written (91 ids: 90 new + Häirekeskus, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 5 EE accounts from `ee-leads.json`: Siseministeerium, Politsei- ja Piirivalveamet, Päästeamet, Häirekeskus, Keskkonnaamet.

## Sources (feed `ee-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Äriregistri avaandmed (RIK), file `ettevotja_rekvisiidid__lihtandmed.csv` dated 11 Nov 2026, extract saved as pasted text at the download page address | 100 rows: every "Valla või linna ametiasutus" named "… Vallavalitsus" / "… Linnavalitsus" (76), Tallinna and Narva Linnakantselei, state bodies (MTA, Kaitseliit, Sisekaitseakadeemia, three vanglad, RMK and others), Tallinna Kiirabi, SA Tartu Kiirabi, AS Tallinna Sadam, AS Tallinna Lennujaam, Tallinna Munitsipaalpolitsei Amet. Each with registrikood, legal form and seat address | `1ef33e62-8d0a-4b9d-8321-2552c5465622` |
| TED notice search API v3, buyer-country EST, words Kiirabi, Vangla, Sadam, Lennujaam, Kaitseliit, Munitsipaalpolitsei, Haigla, Merepääste (34 buyer names) | Buyer names as written on notices, latest notice | `1c473957-ccfa-4113-829c-0412e872cc5b` |

Register number: every row's notes give its registrikood. Proof URL is the open-data page (the saved extract).

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `ee-municipalities.json` | 78 | `531b8027-fd57-44e6-9740-4728cf670853` | 64 vallad + 14 linnad incl. Tallinn (unit names, e.g. "Anija vald"; the register entry is the vallavalitsus) |
| `ee-national.json` | 3 | `7eb5ffc4-832f-477e-81c8-1760b95c36b5` | Maksu- ja Tolliamet, Kaitseliit, Sisekaitseakadeemia (parent Siseministeerium) |
| `ee-prisons.json` | 3 | `8972d78e-b2ed-428a-8d47-49fa2b8f3d1e` | Tallinna, Tartu, Viru Vangla |
| `ee-environment.json` | 1 | `56a90e10-ea15-4b98-b389-9809e9416803` | Riigimetsa Majandamise Keskus |
| `ee-ports-airports.json` | 2 | `5242f6e1-5b1a-423b-b3fb-675fc287cffe` | AS Tallinna Sadam, AS Tallinna Lennujaam |
| `ee-police.json` | 1 | `263b60db-8347-4984-85c0-0a90566ad53e` | Tallinna Munitsipaalpolitsei Amet (parent Tallinn) |
| `ee-ems.json` | 2 | `1096e033-8d9c-42ab-9d97-e7a9df9901c2` | Tallinna Kiirabi (parent Tallinn), SA Tartu Kiirabi |
| **Total** | **90** | | |

EE now has 95 accounts, 6 with a parent.

### Cuts and choices
- **Municipalities: all 78** local governments (map §B). Toila vald is gone (its addresses now read "Jõhvi vald"). Native name is the unit's name ("Anija vald", "Tallinn", "Narva linn"); the notes give the vallavalitsus / linnavalitsus entry and its registrikood. Tallinn and Narva have no "Linnavalitsus" entry; their Linnakantselei is cited.
- **Police and rescue:** PPA and Päästeamet buy centrally; prefektuurid and päästekomandod not split (map §B).
- **Kaitseliit** typed `ministry_of_defence` (closest type for a volunteer defence body under the defence ministry). Kaitsevägi, RKIK and Kaitseministeerium left out as military (map §B).
- **EMS:** only the two ambulance-only bodies. Hospitals that run ambulance crews left out.
- **Region:** the maakond from the register seat address; blank for national bodies.
- English name of Tallinna Vangla fixed to "Tallinn Prison" after import (update_account_fields).
- **Not included:** `scripts/seed/universe/eu/ee-not-included.json` (10 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (51 rows): 47 municipalities ~ each other (e.g. Saaremaa ~ Saarde 0.742, Vormsi ~ Viimsi 0.733, Rae ~ Raasiku 0.714, Narva ~ Narva-Jõesuu 0.611); Tax and Customs Board ~ Rescue Board 0.405; Tallinn Prison ~ Tallinn City 0.412; Port of Tallinn and Tallinn Airport ~ Tallinn City 0.5.
- **Left for the owner:** nothing.

## Parent fixes
- None needed: all parents linked at import.

## Gaps (to do)
- Volunteer sea rescue associations (about 30 MTÜ) and Päästeliit, if the owner wants them.
- Ambulance providers by region (hospitals) not mapped.
