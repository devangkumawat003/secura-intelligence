# Germany: every way an agency can get a drone or dock, and how to track each

Germany · 6 Nov 2026 · Companion to `buying-process.md` (money bands, rules of each route; the route numbers match). Each track names the document it leaves, where that document is published, and the research source (`feed`, all `research:de:`) that watches it. Ids are saved pages (first 8 characters); ⚠ = not yet checked on an official saved page.

## Buying routes

| # | Route | Typical case | Paper trail | Where published | Research source |
| --- | --- | --- | --- | --- | --- |
| 1 | Direktauftrag (below the Land or federal limit: Bund 50,000; most Länder 100,000; NI 20,000; RP 10,000; HH 5,000) | One dock set or a few drones for a fire service; Essen's three-month Skyflow test "aus städtischen Haushaltsmitteln" `4b75e03f` | Budget line; invoice; price comparison; supplier rotation (§ 55 BHO) `7761ff8c` | Not published; council papers or budget only | `de-p1-rec-council`, `de-p1-rec-budget` |
| 2 | National procedure below the EU threshold (UVgO; restricted or negotiated) | Kreis Stormarn "Gerätewagen Drohne", award Feb 2026 `32205273` | Notice and award on the Land or federal platform | service.bund.de, evergabe-online.de, Land platforms ⚠ (documents behind a login) | manual ⚠ (no feed yet) |
| 3 | EU procedure (from 140,000 federal top bodies / 216,000 others) | Branddirektion München "Fernerkundungssystem mittels automatisiert gesteuerter Drohne" (Jul 2025) `a2d7bd72`; Berliner Feuerwehr URSA award to Globe UAV, 624,665 `802165f2`, `89290cbb`; LZPD NRW drone systems `f8878685` | TED contract notice, then award notice | TED | `de-p1-rec-ted`, `p0-b-ted-drones` |
| 4 | Utilities (airports, ports; SektVO, 432,000) | Airport operators as buyers (GWB § 102 (5)) `385d95b3` ⚠ no drone notice saved | TED notice; SektVO allows a free choice of procedure `76563600` | TED | `de-p1-rec-ted` |
| 5 | Defence and security (VSVgV, 432,000) | Hessen police naming DJI under § 15 VSVgV `10744958`; Bundespolizei via the Beschaffungsamt des BMI `80549e06` | TED notice, or none in listed cases (VSVgV § 12) `d3211549` | TED (when announced) | `de-p1-rec-ted` |
| 6 | Framework / central buyer | Polizei BW "Rahmenvertrag Drohnen" (DJI Matrice 4 TD, up to 150) `8598a8cf`; BeschA framework 0405/22/VV, up to 67 systems `0b9a399c`; Niedersachsen LZN for Land bodies `0fc45298` | Framework notice naming the buyers (VgV § 21) `da1a87dc`; call-offs not published | TED; call-offs in annual reports or Landtag answers | `de-p1-rec-ted`, `p0-c-parl` |
| 7 | Joint or in-house buying (GWB § 108) | Rescue unions (ZRF) buying for their Kreise `d3d07564` ⚠ no drone example | Cooperation agreement; Zweckverband papers | Kreistag and Zweckverband papers | `de-p1-rec-council` |
| 8 | Rental or drone as a service | Skyflow for Munich city and county, Wiesbaden, Essen `3fc2fbcb`, `7b3af95a`, `06b268b8`, `4b75e03f`; "Drohne und Dockingstation liefern und installieren wir", monthly fixed price `4f9a4e91` | Service contract valued over the term, up to 48 months (VgV § 3) `b0cc7980`; the operator needs its own flight permit `220f001c` | Council papers; TED above 216,000 | `de-p1-rec-docks`, `de-p1-rec-council` |
| 9 | Innovation partnership or pilot | Bonn "Drohnenport" `1ea885ae`; PD Lüneburg research project with DroneResponseNet `23f40710`; Interreg "Emergency Drone" `850c26ce` | Innovation-partnership notice (GWB § 119) `4cac3142`; project and grant pages | City procurement platform ⚠; Interreg pages | `de-p1-rec-docks`, `de-p1-mkt-media` |
| 10 | Grant or gift | BW fire drone specs under ZFeuVwV `3fb2526a`; Baden-Baden raising donations `d60d23d2`; council decides on gifts in BW (GemO § 78) `38dc21a1` | Grant decision; council decision on accepting a gift | Land grant lists ⚠; council papers | `de-p1-rec-council`, `p0-b-money` |
| 11 | Exception: compatible add-on or single supplier (VgV § 14) | Adding docks to an existing network `897e25e2` | Negotiated procedure without notice; voluntary ex-ante notice | TED when a notice is used | `de-p1-rec-ted` |

Complaints (GWB §§ 134, 135, 156, 171) are not a way to buy. They add the duty to notify bidders before signing `87f33b3a`.

## Traces that appear whatever the route

| Step | Trace | Where | Research source |
| --- | --- | --- | --- |
| Need | Drone unit or fire chief report; Berichtsvorlage | Council information systems (SessionNet, OParl) `ef923874` | `de-p1-rec-council` |
| Money | Haushaltssatzung and Haushaltsplan, adopted in public session `6b1088bb` | Council and Kreistag sites | `de-p1-rec-budget` |
| Decision | Beschlussvorlage with its Beratungsfolge `f085146b`; signing limits in the Hauptsatzung or Zuständigkeitsordnung (`aeace6fd`, `038bc4c7`, `ef6fd1b9`) | Council information systems | `de-p1-rec-council` |
| Permission | No public register; operator permit for contractors (LBA or Land aviation authority) `220f001c` | Not published | none |
| Use | Press releases, city pages, trade press | Agency sites, Google News | `de-gnews-*`, `de-p1-mkt-media` |
