# Austria: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. ris.bka.gv.at answers plain requests with a "Security Check" page (HTTP `503`); we never solve it, so every law in the country map was found through RIS's documented open data API (data.bka.gv.at) and saved as the official PDF from ogd.ris.bka.gv.at. Nothing on this list needs Firecrawl to be decided; most items need a login, a person or a fresh try.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **BBG framework 2801.04711, Los 2 "Drohnen-Hangar-Systeme für automatisierte Flugeinsätze"** | The award notice names four winners (BLADESCAPE Airborne Services, Globe Flight, Immotech OP, Skyability) but not who holds Los 2 or which dock it offers. Get the tender documents from bbg.vergabeportal.at (ANKÖ; may need a login) or a look at the BBG e-Shop (e-shop.gv.at, needs a public buyer's login), for example through a fire federation contact? Also wanted: the end date and ceiling per lot. |
| 2 | **The four framework winners** | Ask each which lot it holds and which dock it offers (DJI or a competitor), and whether any is a FlytBase partner? Immotech OP owns Dronetech, ASFINAG's BVLOS partner. Who makes the contact? |
| 3 | **National Drohnenschutz-Strategie** (Nationalrat resolution of 20 Nov 2025, due in 2026) | Watch for its publication; it is the one place a rule on drone origin (DJI) could appear. Set a reminder or a saved search? |
| 4 | **FF Michelhausen, DJI Matrice 4TD** (austria.com, 28 Jul 2026) | The app counts the M4TD as dock-only, but the page has no dock words and the price (about 10,000 EUR) fits a drone alone. Count it as a dock signal, or ask the fire brigade? |
| 5 | **Austrian word list** (country map, block H) | Approve it, and add the Austrian dock words (Drohnen-Hangar, Drohnengarage, Andockstation, "automatisierte Flugeinsätze") to the German list? None of the app's five German dock words appears on a saved Austrian page. |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | bbg.vergabeportal.at (ANKÖ notice 216379, BBG tender 2801.04711) | JavaScript app; tender documents may need a login | Lot holder per lot, dock makes, ceiling, end date |
| 2 | e-shop.gv.at (BBG e-Shop, tender 40250) | JavaScript app; login for public buyers | DJI and dock products, contract partners, prices |
| 3 | ris.bka.gv.at HTML pages | "Security Check" page (HTTP `503`); the open data PDFs replace them [RIS HTML copies cut by our cleaner: `f3186473`, `26d844df` and 19 more, listed in the country map] | None; laws are saved as RIS PDFs |
| 4 | dronespace.at and austrocontrol.at (Drohnen Competence Center, Dronespace app, permit pages) | Answer `REQUEST-BLOCKED` (HTTP `599`) to curl; only the LBTH 67 PDF was saved | Specific category steps, BVLOS and dock permits, any public permit list |
| 5 | militaeraktuell.at (Dronevation pages; Bundesheer DJI training drone article) | HTTP `403` | Bundesheer drones and any DJI rule; event dates and exhibitors |
| 6 | tips.at (OÖ drone bases, Rohrbach and Vöcklabruck) | HTTP `403` | District drone bases, models |
| 7 | derstandard.at, 14 Oct 2020, interior ministry DJI drones and data transfer | Consent wall; Wayback copy not tried | The ministry's words on DJI and data |
| 8 | bergrettung.at | No answer (connection timed out) | Landesorganisationen and Ortsstellen counts; drone use; who buys |
| 9 | samariterbund.net | HTTP `403` to our fetch | Structure, ambulance areas, drones |
| 10 | ffg.at (KIRAS programme pages and project bank) | HTTP `403` | Drone and DFR research projects with police or fire end users |
| 11 | wasserrettung.at | Saved home page has no structure text [`61d2531d`] | Land organisations, drones |
| 12 | Dronetech Austria Facebook post (20 Apr 2026, BBG "im Los 4") | Facebook, not collected | Which lot Dronetech (Immotech OP) holds |
| 13 | parlament.gv.at: AB 4176/XXVI (2019) and the Rechnungshof reports III-82 and III-83 | Not saved (search budget ran out) | Older police and army drone fleets and costs |
| 14 | Statistik Austria Gemeinden list (HTML) | Saved HTML dropped the counts [`ec812356`]; pasted copy `b5bc138b` is cited | The open data download of all 2,092 Gemeinden for the universe |
| 15 | LPD OÖ organigramm (HTML) | Saved HTML dropped the units [`66ef5a12`]; pasted copy `87e7fcfd` is cited | Organigramme of the other eight LPD |
| 16 | Land disaster and rescue laws (Oö. Katastrophenschutzgesetz, Steiermark, Burgenland, Kärnten; NÖ, Tirol, Kärnten rescue laws); Oö. FWG 2015 §§ 29 and 32; Kärntner Feuerwehrgesetz 2021 | Titles seen in the RIS data feed only, not saved | Who buys fire and rescue equipment in each Land |
| 17 | BVergG Verteidigung und Sicherheit 2012; BVergG §§ 35 to 37, 50, 59 | Seen in the RIS data feed, not saved | Defence buying rules; urgency and single-supplier grounds |
| 18 | Datenschutzbehörde (dsb.gv.at) drone guidance | Not searched (search budget ran out) | Privacy rules for police and fire drones |
| 19 | DJI Enterprise dealers in Austria; FlytBase partners in Austria | Not searched (search budget ran out) | Which dealer sells to public bodies, and at what prices |
| 20 | Graz, Tirol and Salzburg fire drones; Berufsfeuerwehr Graz | Not searched | More fire drone users; any dock pilot |
| 21 | Airports (Wien, Graz, Linz, Salzburg, Innsbruck, Klagenfurt), Danube ports, Österreichische Bundesforste | Not reached | Utilities accounts and drone use |
| 22 | Job ads (karriere.gv.at, police and fire association pages) | Not searched | Drone pilot and drone coordinator posts |
