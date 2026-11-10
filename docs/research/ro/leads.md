# Romania: leads-first pass (7 Nov 2026)

## How this pass was run

- **Method:** `LEADS-FIRST.md`.
- **Accounts:** taken from `country-map.md` and imported through the universe import (`scripts/seed/universe/eu/ro-leads.json`, batch `09cebb31`, 12 accounts). Region is blank (no register address read). Border Police and Gendarmerie looked like the IGPR, so I added them as New with a reason.
- **Feeds:** `ro-leads`, `ro-leads-web`.
- **Reading:** `read-unread.mts ro` read 50 pages.
- **Review:** I accepted 16 facts as the delegated approver. Nothing was rejected; people rows are left for the owner.

## Result

**No dock of any vendor at a Romanian public body.**

The nearest lead is Poliția Locală Suceava. In Aug 2026 it asked the council for "un sistem integrat de monitorizare aeriană automatizată cu stație server de procesare date și platformă de andocare" (an automated aerial monitoring system with a data server and a docking platform), 250,000 lei.
- The maker is not named.
- The vote result was not found.
- In the app this is an **Intent** only.

## Ranked accounts

| # | Account | Best evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Poliția Locală Suceava (Municipiul Suceava) | Dock platform line, 250,000 lei, council vote due 28 Aug 2026 (`0c57c6b0`); Primăria allocates 225,000 lei for "drone profesionale și a unui sistem de monitorizare aeriană cu stație server" (`30438e24`) | intent **Likely** | Find the council decision (HCL) of 28 Aug 2026 and the purchase notice on SEAP; the maker. DJI dealer Dibalcris rents DJI Dock 3 to public bodies (`22e83812`) |
| 2 | Inspectoratul General pentru Situații de Urgență (IGSU) | CBRN drone framework (TED 106507-2026), contract concluded 23 Sep 2026, 12,600,000 EUR estimate | procurement **Confirmed**; tender | Not a dock. ISU county units fly DJI Matrice 30T |
| 3 | ISU „Dealul Spirii” București-Ilfov | Handover of a "dronei DJI Matrice 30T" | procurement **Likely** | Capital fire service, hand-flown DJI |
| 4 | Inspectoratul General de Aviație | Central buyer of MAI drones; "operează sisteme de aeronave fără pilot la bord" | deployed **Likely** | Framework holder for MAI. A future dock framework would come from here |
| 5 | Inspectoratul General al Poliției Române | "Sisteme de supraveghere video aeriană" tenders (2019, 2023 cancelled) | procurement; tender | — |
| 6 | Inspectoratul General al Jandarmeriei Române | Framework for 15 UAV sets (TED 479943-2024), 1,250,000 lei per contract | procurement **Confirmed**; tender | — |
| 7 | Inspectoratul General al Poliției de Frontieră | UAS fleet; 240 UAS planned (Readiness 2030) | deployed | Plan left (second reader: wrong) |
| 8 | MAI, DGPMB, Poliția Locală Cluj-Napoca, Municipiul Cluj-Napoca | Parents and local police | — | — |

## Gaps
- **Suceava council decision.** We have news only; the council's own HCL page was not found. Poliția Locală Suceava has its own site, politialocalasuceava.ro.
- **Dealer offer.** Dibalcris's "Drone as First Responder" DJI Dock 3 rental offer (`22e83812`) is the only DJI dock offer to public bodies seen.
- **New BVLOS service firm.** Economica.net reports a new local BVLOS service company (`be9ccd94`). The reader proposed nothing.
- **Not imported yet:** ISU Harghita (DJI M30T), Salvamont services (DJI Mavic 3T), IJJ Bihor, Ocolul Silvic Gheorghieni.
