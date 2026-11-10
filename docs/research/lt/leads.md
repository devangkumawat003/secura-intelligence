# Lithuania: leads-first pass (7 Nov 2026)

Fast pass on the Phase 0 map (`country-map.md`). Page ids are the first 8 characters (`./scripts/research/sweep.sh show lt <full id>`). Feeds `lt-leads`, `lt-leads-web`. Import batch `1c44e35c` (6 rows; the fire department came back as a look-alike of the police department, 0.646, and was added as New with a reason). Seed file `scripts/seed/universe/eu/lt-leads.json`.

22 facts accepted. The ID Vilnius dock count (12 base stations) waits: the app needs a dock vendor and the notice names none. People rows wait for the owner.

## Ranked accounts

| # | Account (native name) | Dock or drone evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | UAB "ID Vilnius" (parent Vilniaus miesto savivaldybė) | Rental of "fiksuotą 12 bepiločių orlaivių (BO) bazinių stočių su BO ir valdymo sistemos" (12 drone base stations with drones and control system), plus "papildomomis bazinėmis stotimis su BO (24 vnt.)" (24 more) (TED `2bd103ea`); awarded to IT logika, 1,899,956.16 EUR (`fa489f5b`); drones since 2021 (`98a5ebd7`) | **Dock (12 base stations) proposed, waiting: the app needs a vendor and the notice names none.** Intent, Deployed (2021), tender (2) accepted | **Competitor:** DBOX's own page says "In Vilnius, Lithuanian Police, together with city authorities and DBOX, have deployed an autonomous drone-in-a-box network" (`76874538`). Watch the contract term (years 1–3) as a renewal window |
| 2 | Policijos departamentas prie Lietuvos Respublikos vidaus reikalų ministerijos | DFR pilot: "Šiuo metu Vilniuje startavo pilotinis projektas. Kartu su savivaldybe ieškome galimybės į tam tikrus įvykius reaguoti dronais" (a pilot started in Vilnius; with the city we look at answering some calls with drones) (`6039c7a6`, `40a9d50a`, `7cbfd391`, `a2f14472`); DBOX drone-in-a-box "deployed" (maker's page `76874538`); drone kit from UAB Promaksa (DJI dealer), contract 2026-08-03 (`bd6156f5`); Interreg LT-PL "Specializuoti bepiločiai orlaiviai" tender, deadline 2026-11-25 (`dc100dce`) | Pilot (4), Deployed (DBOX page, Weak), Intent (2), procurement (2), tender (2), grant programme accepted | Lithuania's untrusted-country rule (VPĮ art. 37 (9)) makes a DJI dock unlikely here; Secura's DJI-only lead rule means this is competitor evidence. Track the Interreg award |
| 3 | Vilniaus miesto savivaldybė | "Vilniaus savivaldybė jau nuo 2023 m. lapkričio naudoja dronus stebėti šaligatvių būklę" (drones for pavement checks since Nov 2023) (`3a523db3`) | Deployed, Intent accepted | Owner of ID Vilnius |
| 4 | Priešgaisrinės apsaugos ir gelbėjimo departamentas prie VRM | "įsigyti 10 įvairios paskirties dronų" under LLI-267, its share "265 395,12 Eur" (`23223bb6`) | Procurement, Intent, grant accepted | |
| 5 | Valstybės sienos apsaugos tarnyba prie VRM | Drone systems from Edge Autonomy Riga, 1,918,000 EUR (`423d8b1f`) | Procurement, tender accepted | Non-Chinese buyer |
| 6 | Viešojo saugumo tarnyba prie VRM | Drones from UAB Deftools, contract 2024-06-26 (`4dad831c`) | Procurement accepted | |

## People seen on pages (owner reviews)
- Arūnas Paulauskas, "policijos generalinis komisaras" (`6039c7a6`) — announced the Vilnius drone pilot.

## Gaps
- No DJI dock. The DBOX docks are a competitor; DJI is barred for many Lithuanian public buyers (map summary, `db0d9be4`, `57986690`).
- Search "DJI Dock Lietuva": no news results. The 15min article on the Lithuanian autonomous drone station (`cebfa05b`) names ID Vilnius and IT logika; not linked yet.
