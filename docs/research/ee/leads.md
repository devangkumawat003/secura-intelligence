# Estonia: leads-first pass (7 Nov 2026)

Fast pass on the Phase 0 map (`country-map.md`). Page ids are the first 8 characters (`./scripts/research/sweep.sh show ee <full id>`). Feeds `ee-leads`, `ee-leads-web`. Import batch `2b1ff27c` (5 rows; parent Siseministeerium). Seed file `scripts/seed/universe/eu/ee-leads.json`.

11 facts accepted; people rows, plain-drone "dock" rows and second-reader "wrong" rows wait.

## Ranked accounts

| # | Account (native name) | Dock or drone evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Päästeamet (parent Siseministeerium; runs every state station, incl. Tallinn's) | Needs-based drone contract "mehitamata õhusõidukite ehk droonide ... vajaduspõhine ostmine" (needs-based buying of drones), estimate "600000.00 EUR", "Contract concluded: 2026-01-07" (`aa93e7fb`, `242354e5`); drones from "Osaühing Meridein" (DJI dealer, Droon.ee), contract 2023-08-29 (`6f3881b6`); Aravete station "sai enda kasutusse veidi üle 7000 euro maksva drooni" (got a drone of just over 7,000 EUR) (`593ba547`) | Procurement (3, with dates), tender title (1), Deployed (1) accepted | Ask which makes the Market Group framework delivers and whether a dock can be called off under it |
| 2 | Politsei- ja Piirivalveamet (parent Siseministeerium) | "Kaheksa drooni ostmine (vette maanduv ja veest õhku tõusev)" (eight water-landing drones, TED `2de2f911`); "Alates käesoleva aasta keskpaigast on Rapla politseinikel inimeste otsimiseks droonivõimekus" (since mid-year Rapla police can search for people by drone) (`b4e2a6aa`); drone with loudspeakers guided a lost man (`604dc4f3`); traffic drones expected "juba sel aastal" (`c199682c`) | Procurement, tender title, Deployed (2), Intent (1) accepted | PPA also leads counter-drone work; check the Chinese-drone stance before a DJI dock pitch |
| 3 | Keskkonnaamet | "drooniparki, kuhu kuulub ligi 50 drooni" (fleet of nearly 50 drones); "Kasutatavad droonid on peamiselt DJI tooted" (mainly DJI) incl. "Matrice 4 E ja T" (`2a6351ed`) | Deployed accepted. The reader filed the DJI models as dock facts; left (plain drones, rule 5) | Large DJI fleet; a dock for nature watch is the pitch |
| 4 | Häirekeskus (parent Siseministeerium) | Proof page only (`c26f1c79`) | None | |
| 5 | Siseministeerium | Proof page only (`367eb5cd`, counter-drone) | None | |

## Dock evidence
- **No dock at any Estonian public body.** Only an op-ed (ERR, 30 Jun 2026) asks for a "pesadroonid" pilot for police and rescue (`de4626e6`, not linked to an account). Dealers sell DJI Dock 2/3 (droon.ee `30e0fde9`, `3383b63c`; aeromarket.ee, airtechnologies.eu in web search only).
- News searches "pesadroon", "droonijaam politsei OR päästeamet", "DJI Dock Eesti": nothing new on a public body.

## People seen on pages (owner reviews)
- Lauri Ilves, "Aravete päästekomando juht" (`593ba547`).

## Gaps
- Kaitseliit (DJI buyer from Meridein, `507f6211`) left out: defence, not a decision-17 segment.
- Tallinn city, customs (MTA) and prisons not imported in this pass.
