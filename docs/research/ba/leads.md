# Bosnia and Herzegovina: leads-first pass (7 Nov 2026)

Fast pass on the Phase 0 map (`country-map.md`). Page ids are the first 8 characters (`./scripts/research/sweep.sh show ba <full id>`). Feeds `ba-leads`, `ba-leads-web`. Import batch `62517aed` (7 rows; parent Ministarstvo sigurnosti BiH for the Border Police). Seed file `scripts/seed/universe/eu/ba-leads.json`.

4 facts accepted; people rows (Tuzla: Admir Ketanović, Said Begić, Elvir Mahmutović; ZDK: Aldina Ahmić) wait for the owner. Two grant rows (RS 3.000.000 KM; EU 1,4 miliona KM) could not be accepted: the app asks for a programme name the pages do not give.

## Ranked accounts

| # | Account (native name) | Dock or drone evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Ministarstvo unutrašnjih poslova Republike Srpske | "Vlada Republike Srpske usvojila je informaciju o potrebi nabavke dronova i antidron sistema za Ministarstvo unutrašnjih poslova"; "u budžetu za 2026. godinu ... 3.000.000 KM" (klix `86f070ff`, Nezavisne `48f7f244`) | Intent accepted (Strong news) | 2026 budget, no make chosen: the best timing in the country. Counter-drone part is not DFR |
| 2 | Ministarstvo unutrašnjih poslova Zeničko-dobojskog kantona | Special police unit "pomoću drona ... pronašli veći zasad indijske konoplje" (klix `a30348fc`) | Deployed accepted | |
| 3 | Federalna uprava civilne zaštite | "dronove je po prvi put koristila u majskim poplavama 2014. godine"; tender for thermal drones, "gotovo 180.000 KM" (Večernji `bf17db51`) | Deployed (2014) and procurement accepted | |
| 4 | Ministarstvo unutrašnjih poslova Tuzlanskog kantona | New "Odsjek za bespilotne letjelice i zračno osmatranje" (federalna.ba `c83bb234`) | Waiting (second reader marked the stage wrong) | People rows for the owner |
| 5 | Granična policija Bosne i Hercegovine | "25 dronova kratkog i srednjeg dometa" from the EU (own page `88439b44`) | Waiting | |
| 6 | Federalno ministarstvo unutrašnjih poslova | Proof page only (`43818c29`) | None | |
| 7 | Ministarstvo sigurnosti Bosne i Hercegovine | Proof page only (`b6d99bd3`) | None | |

## Gaps
- No dock in BiH; no local dock dealer found in Phase 0. Google News in Bosnian ("MUP RS dronovi nabavka", "dron stanica policija BiH", "DJI Dock Bosna") returned nothing.
- Sarajevo canton MUP ("nedavno nabavili dron") and its fire service not imported.
- RS, Tuzla, ZDK and FUCZ official pages not saved (proof pages are news ⚠).
