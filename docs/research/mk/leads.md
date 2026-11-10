# North Macedonia: leads-first pass (7 Nov 2026)

Fast pass on the Phase 0 map (`country-map.md`). Page ids are the first 8 characters (`./scripts/research/sweep.sh show mk <full id>`). Feeds `mk-leads`, `mk-leads-web`. Import batch `bd6bcdae` (3 rows). Seed file `scripts/seed/universe/eu/mk-leads.json` (drafted by batch B, rows checked against their pages).

1 fact accepted. The "DJI" dock row on the IT.mk page is a plain drone (rule 5) and waits; the Struga stage row waits (second reader: wrong, a donation is not use).

## Ranked accounts

| # | Account (native name) | Dock or drone evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Министерство за внатрешни работи | "Дронови произведени од DJI и помагаат на македонската полиција при детектирањето и гаснењето на пожари" (DJI-made drones help the police detect and fight fires) (IT.mk `f39cf070`); details are "класифицирани информации" (map); air unit warns drone users off its fire helicopters (`5bd27896`) | Deployed accepted (Weak, one news origin) | DJI fleet; the dealer OneDrone sells DJI Dock (`bcc77579`). Ask the air unit through the dealer |
| 2 | Град Скопје | Forms the capital's territorial fire unit (ТППЕ) by the law on firefighting (`debfb20a`); no drone page | None | |
| 3 | Општина Струга | Its fire unit got "дрон за рано детектираење на шумските пожари" from UNDP and SDC (`5e69f685`) | Stage waits (donation, not use) | Small; donor-led |

## People seen on pages
- None named on these pages.

## Gaps
- No dock. Google News gave 0 results for every Macedonian query ("дрон станица полиција", "МВР дронови", "DJI Dock Македонија", …); one web search hit a Firecrawl 502. The news lane is weak for Macedonian.
- The Protection and Rescue Directorate (ДЗС) was not imported: no saved own page.
