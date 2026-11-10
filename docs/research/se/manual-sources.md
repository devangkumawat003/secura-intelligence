# Sweden: sources the tools could not fetch (for the owner)

Phase 0 · 5 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Sjöfartsverket framework** (TED 694869-2026: UAS, inspection ROV and "automatiserad dockningsstation", 6 MSEK) | Deadline for tenders is 6 Nov 2026. Bid or no bid, today? The tender documents sit in the buyer's procurement tool and were not read. |
| 2 | **Police dock maker** (Malmö, Helsingborg, Norrköping, Södertälje) | Official pages say "Drone in a box" and "drönarstationer" but name no maker; only heliguy (UK DJI dealer) says DJI Dock. Read the tender documents of the police UAS frameworks (TED 585424-2025 and 582323-2026) in the police supplier portal, or send a records request (begäran om allmän handling) to Polismyndigheten? |
| 3 | **Ds 2025:29** (third-country suppliers in public procurement) | It was on remiss until 14 Apr 2026. Should we check the Riksdag and regeringen.se for a bill before calling Swedish DJI leads safe? |
| 4 | **Swedish word list** (country map, block H) | Approve it; replace "drönarstation" with drönarstationer and "första insats" with "först på plats"; add "drönare först på plats", "drönare som första respondent", dockningsstation, drönarna, Drone in a box, DJI Dock, Polismyndigheten? |
| 5 | **Tender and parliament connectors for SE** | TED works through its API; the Riksdag open data API (data.riksdagen.se) gives laws, questions, answers and minutes as text. Should we add TED and Riksdag connectors for SE in Settings › Data sources? |
| 6 | **kriminalvarden.se** | Did not answer plain curl from this machine on 5 Nov 2026 (robots.txt included); Firecrawl saves came back as a 404 page or cookie text [`a869f538`, `e271b3e5`]. Spend more Firecrawl credits, or ask Kriminalvården for its site list? |
| 7 | **SvD and Ny Teknik paywall stories** | Ny Teknik (14 Jul 2021, "Polisen flyger med kritiserade Kina-drönare") and SvD (28 Feb 2023, 5 Sep 2024, 26 Oct 2025) on police DJI drones; only free retellings are saved. Add them by hand as pasted text (needs a subscription), or leave them out? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | Polisen supplier portal (documents for TED 585424-2025 and 582323-2026) | Supplier portal, not opened | Dock and country-of-origin requirements; the maker of the DFR docks |
| 2 | Sjöfartsverket tender documents (TED 694869-2026); sjofartsverket.se | Buyer's procurement tool not opened; sjofartsverket.se answered "Request Rejected" (firewall page) | Dock requirements, use (rescue or inspection), lots |
| 3 | kriminalvarden.se | No answer to plain curl; Firecrawl gave a 404 page and cookie text [`a869f538`, `e271b3e5`] | Counts of anstalter, häkten and frivårdskontor |
| 4 | tullverket.se | HTTP 403 to plain fetch | Customs structure and drone use |
| 5 | forsvarsmakten.se, ffk.se (Frivilliga flygkåren) | Refused plain fetch; ffk.se answers a site-unavailable page | Hemvärnet drone roll-out; FFK drone groups |
| 6 | sosalarm.se | Timeout | SOS Alarm drone projects with regions and rescue services |
| 7 | storstockholm.brand.se | Host name did not resolve | SSBF delegationsordning, direktion minutes, VP och budget 2026 |
| 8 | handlingar.nacka.se | Timeout | Södertörns brandförsvarsförbund förbundsordning |
| 9 | esv.se (Statsliggaren) | Connection refused | Regleringsbrev 2026 for Polismyndigheten and MCF |
| 10 | avropa.se and adda.se site search | HTTP 404 on search | Any state or municipal drone framework list |
| 11 | myndighetsregistret.scb.se download | Error page to a direct call; needs a browser click [`a062d664`] | The full agency register as Excel or text |
| 12 | gis-tjanster.mcf.se f=html view | HTTP 403 (the JSON views work and are saved) | None; use the JSON |
| 13 | mcf.mynewsdesk.com press release PDF | Served HTML, not the PDF | MCF money to kommuner (1.5 billion kr) |
| 14 | ulricehamn.se direct award rules PDF | Served HTML, not the PDF | A third municipal purchasing rule |
| 15 | regeringen.se policy pages (EU, NATO) | Timeout from a script (curl not tried) | Accession and NATO dates |
| 16 | Riksdag answer 2025/26:550 (defence supply security) | Read on data.riksdagen.se, not saved | The answer's words on supply security in materiel buying |
| 17 | Prop. 2019/20:176 (fire command reform) | Read through the API, not saved | The level names systemledning, insatsledning, uppgiftsledning |
| 18 | Polisen's drone camera decision lists (one page per region) | Not saved one by one | All police drone decisions per city |
| 19 | Transportstyrelsen state-flight permits ("särskilda villkor") | No public list found | Which bodies hold state-flight drone permits |
| 20 | MCF pages on part-time firefighters and fire stations (inspire.mcf.se shape file) | Seen, not saved | Station list if site lists are needed |
| 21 | Facebook and Instagram (Polisen Malmö, Polisen Norrköping, DJI Stockholm, Räddningstjänsten Gislaved-Gnosjö, Ljungby) | Platform pages, not fetched | Videos that may show the dock hardware |
| 22 | LinkedIn (Everdrone) | Not collected (NFR-6) | Everdrone customers and contracts |
| 23 | Everdrone contract terms with VGR and Region Stockholm | Not public on saved pages | Contract end dates (switching windows) |
| 24 | Hemvärnet drone roll-out (SVT, TV4) | News only, not saved | Hemvärnet drone systems and numbers |
| 25 | SvD, Ny Teknik | Paywall | Police DJI drone stories (see decision 7) |
| 26 | Swedavia airport list; Trafikverket's riksintresse port list | Not reached | Names of the ten Swedavia airports; the ports list |
| 27 | Skogsstyrelsen, Sveaskog, FMV pages | Not reached | Forestry accounts; FMV's buying role for Försvarsmakten |
| 28 | Job ads (polisen.se jobs, Arbetsförmedlingen, the associations' own sites) | Not searched | Drone pilot and drone coordinator posts |
