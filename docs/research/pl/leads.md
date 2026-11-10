# Poland: leads-first pass (7 Nov 2026)

Method: `LEADS-FIRST.md`. Accounts from `country-map.md`, imported through the universe import (`scripts/seed/universe/eu/pl-leads.json`, batch `fbd0dca4`, 12 accounts). Region is blank on every row (no register address read). Feeds: `pl-leads`, `pl-leads-web`.

Coverage before: 106 pages never read by the AI reader. `read-unread.mts pl` read 41 of them. 38 facts accepted as the delegated approver. None rejected; people rows are left for the owner.

**Poland has three DJI dock users in the app.**
- **TOPR:** a six-month test of three DJI Dock 3 and one Dock 4. **Confirmed.**
- **OSP Bodzanowice:** owns a DJI Dock 3 with two Matrice 4TD. **Likely.**
- **Gmina Lipowa:** one set "wyposażono w stację dokującą DJI Dock 3". **Unverified.**

KW PSP Gdańsk trained on a DJI Dock 3, but no page says it owns one.

## Ranked accounts

| # | Account | Best evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Tatrzańskie Ochotnicze Pogotowie Ratunkowe (TOPR) | "trzech stacji dokujących DJI DOCK3, oraz jednej DJI DOCK4" for 6 months at Morskie Oko, Pięć Stawów and TOPR HQ (TOPR's own page). Drones since mid-2021. More sites planned "w przyszłym roku" | dock_deployment **Confirmed** (DJI, DOCK3, 3); pilot Confirmed; deployed (drones, 2021); intent | Champion candidate: Marcin Józefowicz, "Szef sekcji Cyber-Tech TOPR, Starszy Instruktor TOPR, Pilot BSP" (`bea5a677`), left for the owner. Watch the buy after the test: the stations were supplied for the test by INNPRO |
| 2 | Ochotnicza Straż Pożarna w Bodzanowicach | "dwa bezzałogowe statki powietrzne DJI Enterprise Matrice 4TD wraz ze stacją dokującą DJI Dock 3" (10 Jun 2026), 95% EU-funded | dock_deployment **Likely** (two pages, both Weak or Strong tier) | The town's own page (`8344053a`) sits in a Weak-tier Phase 0 feed. Owner: should a town page count as Primary? That would make it Confirmed. Champion: the OSP chief, not named on the pages |
| 3 | Gmina Lipowa | "Trzeci zestaw wyposażono w stację dokującą DJI Dock 3" | dock_deployment **Unverified** (one local news page); procurement accepted | TED 615950-2026 award (`e6152c18`) names a "bazą dokującą" but not DJI. Ask the gmina which OSP runs the set |
| 4 | Gmina Węgierska Górka | TED 615950-2026 buyer, drone "z bazą dokującą", SNH GROUP | nothing accepted (the only waiting fact belongs to Lipowa's project page) | Same project as Lipowa |
| 5 | Gmina Rajcza | Same set tendered (TED 398042-2026) | no suggestions | Award not found |
| 6 | Komenda Wojewódzka PSP w Gdańsku | Training on "stacji dokującej DJI Dock 3 wraz z dronem DJI Matrice 4TD" (24 Feb 2026) | nothing accepted (training does not prove a deployment) | Ask whether the dock was lent or bought |
| 7 | Komenda Główna PSP | "Państwowa Straż Pożarna wykorzystuje 160 bezzałogowych statków powietrznych"; drones standard on light rescue vehicles since Q1 2025; county drone groups planned | deployed **Confirmed**; intent | People named: nadbryg. Wojciech Kruczek, kpt. Marcin Klecz ("krajowym koordynatorem ds. systemów bezzałogowych statków powietrznych w PSP"), and others. All left for the owner |
| 8 | Komenda Główna Policji | Drone tenders; "W 2024 roku policyjni piloci wykonali blisko 6000 operacji z wykorzystaniem BSP" | procurement Confirmed; deployed Confirmed | No police dock seen |
| 9 | Komenda Główna Straży Granicznej | "zakup 32 kompletów wirnikowców"; two fixed-wing sets planned | procurement; intent | Hand-flown and fixed-wing |
| 10 | MSWiA, Komenda Stołeczna Policji, KM PSP m.st. Warszawy | Parents and capital bodies | — | Full list later |

## Evidence, with exact words
- **TOPR**
  - `bea5a677` (topr.pl, 19 Oct 2026): "systemu trzech stacji dokujących DJI DOCK3, oraz jednej DJI DOCK4 w Tatrach" (a system of three DJI DOCK3 stations and one DJI DOCK4 in the Tatras). Also: "System działał nieprzerwanie przez 6 miesięcy" and "Już od połowy 2021 roku TOPR korzysta z bezzałogowych statków powietrznych".
  - `48fe35a9` (ironsky.pl, dealer case study): "kompletny system DJI Dock 3 z dronem Matrice 4TD".
  - `0cdd274d` (Executive Magazine): "Po wdrożeniu rozwiązań DJI Enterprise, w tym DJI Dock 3, ratownicy rozpoczęli testy kolejnej generacji technologii".
  - `2d4265a8` (DJI release): "TOPR rozpoczął niedawno program pilotażowy z wykorzystaniem nowej stacji dokującej DJI Dock 4".
  - `de4ba1b8` (Portal Tatrzański): "TOPR we współpracy z firmą INNPRO podsumował półroczny test" (Pilot). Also: "TOPR planuje w przyszłym roku rozbudowę sieci o nowe lokalizacje" (Intent).
- **OSP Bodzanowice**
  - `8344053a` (olesno.pl) and `2b3ce19b` (OOL24): "dwa bezzałogowe statki powietrzne DJI Enterprise Matrice 4TD wraz ze stacją dokującą DJI Dock 3".
  - Funding: "111 459,80 zł (95,19%) stanowi dofinansowanie ze środków Funduszy Europejskich dla Opolskiego 2021–2027". Not accepted: the grant programme was not in the value field.
- **Gmina Lipowa**
  - `66c2b787` (SzczyrkInfo): "W ramach projektu do gminy trafiły trzy profesjonalne drony DJI Enterprise" and "Trzeci zestaw wyposażono w stację dokującą DJI Dock 3".
- **KW PSP Gdańsk**
  - `a1f5375e` (gov.pl) and `ae46bffb`: "Strażacy uczyli się pracy na stacji dokującej DJI Dock 3 wraz z dronem DJI Matrice 4TD oraz systemem zarządzania lotami DJI FlightHub 2".

## Gaps
- **Tier of town pages.** olesno.pl and gov.pl pages sit in Weak-tier Phase 0 feeds, so they cannot confirm. Owner decision: should a body's own page count as Primary?
- **TOPR purchase.** Whether TOPR bought or kept the stations after the test is not on any page.
- **Rajcza award.** Not found.
- Not imported: OSP Baszków (Matrice 4TD, no dock words), Dronehub (competitor), KAS, Straż Miejska Kraków.
- 65 Phase 0 pages are still never read by the AI.
