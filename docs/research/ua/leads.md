# Ukraine: leads-first pass (7 Nov 2026)

Fast pass on the Phase 0 map (`country-map.md`). Civil public-safety bodies only (ДСНС, Національна поліція, ДПСУ, municipal guards and towns); military units, the police assault brigade and FPV buys "для потреб ЗСУ" are out of scope. Page ids are the first 8 characters (`./scripts/research/sweep.sh show ua <full id>`). Feeds `ua-leads`, `ua-leads-web`. Import batch `4d0d1740` (10 rows; Novovolynsk added as New with a reason, the import saw it ~ Kovel, 0.66). Every buyer row carries its ЄДРПОУ code (from Prozorro) in the seed notes: `scripts/seed/universe/eu/ua-leads.json`.

4 facts accepted; about 50 waiting (DJI Matrice 4T rows offered as "dock" facts are plain drones under rule 5; tender values without a title).

## Ranked accounts

| # | Account (native name) | Drone evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Державна служба України з надзвичайних ситуацій (ДСНС) | Own page: unmanned and robotic systems used "понад 12 тисяч разів" since early 2025; a drone directorate `8dbb44f8` | Nothing accepted yet (one row waiting) | The drone directorate (Ігор Гетало in Phase 0) is the champion to check; no dock |
| 2 | ГУ ДСНС у Чернігівській області | "Квадрокоптер DJI Matrice 4T", contract 171 000,00 UAH (Prozorro `871541bf`) | Procurement accepted (Primary) | Plain drone |
| 3 | 1 ДПРЗ ГУ ДСНС у Житомирській області | Four DJI Matrice 4T, contract 708 000,00 UAH (`312b4d9f`) | Procurement accepted | Plain drone |
| 4 | ГУ Національної поліції в Київській області | 30 × DJI Matrice 4T, 5 490 000,00 UAH, bids to 6 Nov 2026 (`82494bcb`); Autel EVO Max 4T (`1ce57488`) | Procurement accepted | Watch the award; Autel = competitor drone |
| 5 | Державна прикордонна служба України | 100 × DJI Matrice 4T, 18 230 000,00 UAH estimated (`177e7d2f`; buyer is військова частина 1496) | Deployed accepted ("ДПСУ також використовують і вітчизняні комплекси") | Border units are military units; treat as civil only where the page says so |
| 6 | Департамент патрульної поліції | "Безпілотні літальні апарати" (`55bc3a29`) | Waiting | |
| 7 | КП "Муніципальна варта" Херсонської міської ради | DJI Mavic 3 Pro (`df048dab`) | Waiting | |
| 8 | Виконавчий комітет Ковельської міської ради | DJI Matrice 4T (`b8ab846b`) | Waiting | |
| 9 | Виконавчий комітет Нововолинської міської ради | DJI Matrice 4T, DJI Mavic 3T (`17b178cf`) | Waiting | |
| 10 | Національна поліція України | 30+ new UAVs (Defense Express `9f6deb89`) | Waiting | |

## Gaps
- No dock at any Ukrainian civil body. The only DJI Dock on Prozorro is a vocational college's "DJI Dock 2 Combo" (`f07ae7ef`, Phase 0), not a public-safety account.
- Kyiv city's ДСНС directorate (capital fire service) not imported: no saved page names it.
- Google News for "ДСНС дрон станція", "DJI Dock поліція", "дрон-у-коробці": only war news.
