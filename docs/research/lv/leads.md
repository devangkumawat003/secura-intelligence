# Latvia: leads-first pass (7 Nov 2026)

Fast pass on the Phase 0 map (`country-map.md`). Page ids are the first 8 characters (`./scripts/research/sweep.sh show lv <full id>`). Feeds `lv-leads`, `lv-leads-web`. Import batches `1f2e3f15` (6 rows), `e79639f1` (Rīga city, added as New: the look-alike was Jelgava), `bd159569` (Rīga municipal police, added as New under the city: the look-alike was the city itself). Seed files `scripts/seed/universe/eu/lv-leads.json`, `lv-leads-2.json`, `lv-leads-3.json`.

26 facts accepted; people rows, plain-drone "dock" rows and second-reader "wrong" rows wait.

## Ranked accounts

| # | Account (native name) | Dock or drone evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Rīgas valstspilsētas pašvaldības policija (parent Rīgas valstspilsētas pašvaldība) | EU CEF project 5G4LIVES (Riga lead, with Turin): "pašvaldības policijas darbā ieviest automatizētus dronu lidojumus" (automated drone flights in municipal police work) and "iegādāties četrus dronus automatizētiem lidojumiem ar termo un infrasarkano staru kamerām" (buy four drones for automated flights) (NRA `a3f8e5c0`, TVNET `132ec5c7`); partner VEFRESH: "Using docked drones (drone-boxes) and live video/thermal feeds" at Vecāķi Beach and Ķīšezers (`a2e67a9e`); CAA-agreed drone zones at Ķīšezers and Vecāķi (`4298202a`). Already "jau šobrīd operatīvajā darbā izmanto dronus" (uses drones in operations today) | **Dock, maker not named** (the VEFRESH words name docks but no vendor; no dock fact was proposed, so none in the app yet). Pilot, Deployed (2), Intent (2) accepted | Find the 5G4LIVES dock supplier: DBOX (Lithuanian, competitor) is named only in a LinkedIn post snippet (not collected) ⚠. Ask Riga Digital Agency for the procurement; if DBOX, this is a competitor renewal window |
| 2 | Rīgas valstspilsētas pašvaldība | 5G4LIVES "is testing connected drones for public safety" (`22c05916`); "EU funding for Riga Municipality: EUR 691 500" (`0a79b7fa`); city cost "vairāk nekā 900 tūkstošus eiro" (LSM `b0b58dac`) | Pilot, Intent (2) accepted; grant left (programme not in the words) | The buyer of the Riga docks |
| 3 | Valsts policija | "Dronu iegāde" awarded to A-GEO and Baltic Drone Group, contract 2025-06-27 (`c66cd7f5`), A-GEO 2025-08-25 (`6411a5aa`); "Valsts policija ceļu satiksmes kontrolei periodiski izmanto dronus" (uses drones for traffic control) (`3b2ee307`); "Droni ... kļūst par neatņemamu policijas ikdienas sastāvdaļu" (`adbdbca3`) | Procurement (2, dated), tender (2), Deployed (2) accepted | Makers delivered are not named; read the EIS tender files |
| 4 | Valsts ugunsdzēsības un glābšanas dienests | 43 drones under Interreg LLI-267, "kopējā VUGD budžeta daļa projektā ir 322 833.00 EUR" (`412232ee`, `e1211e91`) | Procurement, Intent (2), grant accepted | National fire service incl. Riga |
| 5 | Valsts robežsardze | Drones from BELSS, contract 2024-05-28 (`156c1ca7`, `06344978`) | Procurement (2), tender accepted | Counter-drone focus (`6f1d0c30`) |
| 6 | Jelgavas valstspilsētas pašvaldība | City police drone "DJI Matrice 4T" (`04f02f3b`), Baltic Drone Group, 4,375.00 EUR, contract 2026-08-04 (`b949e378`) | Procurement (3), Intent accepted. The DJI Matrice 4T was filed as a dock fact; left (plain drone) | DJI buyer; small town |
| 7 | Latvijas valsts meži | Drones from Baltic Drone Group, contract 2026-03-09 (`88cb15cf`) | Procurement accepted | |
| 8 | Nodrošinājuma valsts aģentūra | Proof page only (`dbcd4620`) | None | Interior buyer |

## People seen on pages (owner reviews)
- Andrejs Aronovs, "Rīgas pašvaldības policijas priekšnieka vietnieks" (`a3f8e5c0`, `b0b58dac`) — speaks for the automated-drone project.
- Stanislavs Seiko, "Head of Strategic Planning at Riga City Municipal Police" (`2a1d6c4f`).
- Laine Celma, Director of Riga Digital Agency; Viesturs Kleinbergs, Mayor of Riga (`22c05916`).
- Andris Zellis, Deputy Chief of the State Police; Māris Vitkovskis, Head of the Technical Support Management Division (`abd02e2d`); Paula Liepa, Jelgava police spokesperson (`04f02f3b`).

## Gaps
- No DJI dock at a Latvian public body. The Riga drone-boxes have no vendor on a saved page.
- Searches "dronu doks OR dokstacija policija OR VUGD", "DJI Dock Latvija": no news results.
