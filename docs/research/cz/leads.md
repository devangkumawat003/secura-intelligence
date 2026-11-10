# Czechia: leads-first pass (7 Nov 2026)

Method: `LEADS-FIRST.md`.
- **Accounts:** taken from `country-map.md` and imported through the universe import (`scripts/seed/universe/eu/cz-leads.json`, batch `2e2ad0e5`, 8 accounts; IČO and kraj from ARES).
- **One more account:** found during the evidence search and imported in batch `8d24077d` (`cz-leads-2.json`).
- **Feeds:** `cz-leads`, `cz-leads-web`.

`read-unread.mts cz` read 66 pages. I accepted 6 facts as the delegated approver. I rejected nothing and left people rows for the owner.

**New: a public DJI dock user that Phase 0 did not have.** The Správa Národního parku České Švýcarsko (Bohemian Switzerland National Park, a state environment body) flies DJI Dock stations for wildfire watch: "Za sezónu 2025 dockované drony v NPČS nalétaly něco málo přes 100 hodin a provedly bezmála 450 letů" (in the 2025 season the docked drones flew just over 100 hours and made almost 450 flights).

In the app this dock is **Confirmed** from two pages. Caution: both pages (National Geographic CZ "doporučujeme" and PR Deník) are sponsored DJI texts with near-identical wording, so they are probably **one origin in substance**. The owner should treat it as Likely until the park's own page or the Ministry release is read for the dock words.

No police or fire dock was found.

## Ranked accounts

| # | Account | Best evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Správa Národního parku České Švýcarsko | "technologie DJI Dock, plně autonomní stanice"; about 450 dock flights in 2025. "Tři specializované drony". Donors fund "nových dokovacích stanic pro drony" (Environment Ministry, 1 Oct 2026) | dock_deployment **Confirmed** (DJI, "DJI Dock"; see caution above); deployed Confirmed (2025) | A web snippet (STABLECAM, LinkedIn, not collected) says "dvě autonomní stanice DJI Dock 2". Find the park's own page with the dock words. Champion not named on the pages. Environment agency: a DJI dock lead **only if the owner counts environment bodies** (decision 17 includes forestry/environment) |
| 2 | Vězeňská služba České republiky | SecuDrone demo at Věznice Pardubice: "dron Matrice 4TD monitoroval pohyb osob a vozidel" (10 Dec 2025) | nothing accepted (the second reader marked the pilot "wrong"; the other page is counter-drone) | SecuDrone partner with Telink (DJI distributor). Dock not named on the prison page |
| 3 | Městská policie Kladno | "Dronové centrum", four DJI drones (12,375,783.47 CZK award); drones used for searches and monitoring | deployed **Unverified** | Ředitel Michal Strieborný is quoted. A new control room will have a drone operator post. People are left for the owner |
| 4 | Statutární město Ústí nad Labem | 5G drone centre, four drones "za dvanáct milionů" (AgentFly) | nothing accepted (second reader: wrong) | Not DJI |
| 5 | Policie ČR, HZS ČR, HZS hl. m. Prahy, Ministerstvo vnitra, Statutární město Kladno | Fly DJI by hand ("využívají bezpilotní systémy DJI od roku 2017") | no waiting suggestions on these accounts | Full list later |

## Evidence with exact words
- `1c196aef` (nationalgeographic.cz): "Jedním z klíčových prvků je technologie DJI Dock, plně autonomní stanice, která dronům umožňuje samostatně vzlétnout, přistát a nabít se. Správa parku tak může provádět pravidelný dohled nad územím i mimo pracovní dobu." (A key element is DJI Dock, a fully autonomous station that lets drones take off, land and charge on their own. The park can watch the area outside working hours.)
- `3011a65d` (pr.denik.cz): "Velký krok vpřed přinesla technologie DJI Dock – plně autonomní stanice". Also: "V současnosti v parku operují tři specializované drony".
- `af2c9e44` (mzp.gov.cz, 1 Oct 2026): "Nadace ORLEN Unipetrol a Veolia Energie ČR, a. s., pak parku poskytují finanční prostředky na pořízení nových dokovacích stanic pro drony" (the foundations fund new drone docking stations for the park). This is an official page. The maker is not named here, and the reader's "vendor" was wrong, so it was left.
- `6bbe9309` (plzen.eu): the city of Plzeň's drone unit (Správa informačních technologií) has supported IZS for ten years, mostly with a "DJI Matrice 350". It also 3D-prints "dokovací stanice", which are its own mounts, not a DJI Dock. The Plzeň account is not imported yet.

## Gaps
- **Second independent origin for the park's dock.** Needed from the park's own site or an official page that names DJI.
- **SecuDrone project dock (Dukovany, `5249632b`).** Run by Telink; ČEZ is not a public-safety account.
- **Not imported yet:** Plzeň (SIT drone unit), Jablonec and Pardubice city police drone units, Záchranný útvar HZS ČR.
- **Unread pages:** about 50 Phase 0 pages are still unread by the AI.
