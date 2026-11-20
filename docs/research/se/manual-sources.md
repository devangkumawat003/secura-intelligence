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
| 29 | Mötesplats civilt försvar, 3 to 4 Dec 2026, Göteborg (Länsstyrelsen Västra Götaland calendar, saved `bddaa67f`) | Event name only in the page title, so the loader skips it | Speakers to add by hand: Mikael Frisell (MCF), Ulrika Strandroth Frid (VGR), Eva Hessman (Göteborgs Stad), Lillemor Berglund Andreasson (Marks kommun), Jörgen Peters and Andreas Arvidsson (Länsstyrelsen), Patrik Edentoft and David Bergman (Försvarsmakten) |
| 30 | Green Flyway "Drone in a box – workshop 27 maj" (`193cb7d5`) | The page states no year | Johan Dahlén (Polismyndigheten region Syd) as speaker on drones and Drone in a Box; add once the year is confirmed |
| 31 | SäkerhetsArenan, Almedalen 2025 (Stiftelsen Tryggare Sverige press release on mynewsdesk) | Names Petra Lundh and Charlotte von Essen by title only, without the agency | Confirm and add by hand if wanted |
| 32 | UAS Forum Sweden programme (uasforumsweden.se/program) and 2024, 2025 speaker lists | Programme page says "Information släpps löpande"; earlier years not online | Speakers from police and rescue services, if any |
| 33 | Totalförsvarsmässan / SKYDD 2026 programme, Stockholmsmässan 20 to 22 Oct 2026 | No programme found online | Seminar speakers from our agencies |
| 34 | Skogsbrand 2024, Frösön (SVT `f6889435`) | Saved text keeps only the intro; Johan Wickenberg and Håkan Modigh (Räddningstjänsten Jämtland) are named in the full article | Re-save or paste the full article, then add as speakers |
| 35 | Collaris webinar, 15 Oct 2025 and UAS i Civilt Försvar 2026 (`f9bed418`) | The police speaker is spelled "Tomas Brolin" in the programme and "Tomas Brodin" in the webinar notes | Confirm the name, then add him at Swedish Police Authority |
| 36 | SAM 2026 speaker list (`fc7f8387`) | Lists "Mikael Aspelin, Flygsystemansvarig" with no agency | Our contact at Storstockholms brandförsvar; a person can add the appearance |
| 37 | UAS konferens 2026, Ågesta, 8 Oct 2026, hosted by Storstockholms brandförsvar | Only on LinkedIn (Mikael Aspelin's and Bliksund's posts); no public event page found | Programme and speakers; Mikael Aspelin as organiser |
| 38 | UNC2027 speakers, Oslo, 16 to 17 Feb 2027 (events.uasnorway.no, saved `5283c45f`) | Speaker list renders by script; the saved text has none | Search result names Rickard Henningsson and Johan Dahlén (Swedish Police Authority), "Lessons from Swedish police operations"; add by hand to Unmanned Nordic Conference 2027 |
| 39 | UNC2025, Oslo, 28 to 29 Jan 2025 (uasnorway.no/unc2025, saved `3c169bec`) | The page names the event only as "UNC2025", which would make a separate series | Fredrik Falkman (Head of Innovation, Swedish Sea Rescue Society), speaker on drones in maritime SAR; add a 2025 edition to Unmanned Nordic Conference by hand |
| 40 | UAS Norway Security Summit 2027 (saved `f5c08765`) | Saved text has the themes only | Search result says the Swedish Police share Øresund drone and counter-drone experience; add once the programme is published |
| 41 | Trygg & Säker 2025, Göteborg, 3 to 4 Dec 2025 | The site now shows 2026; recap only on the Polisen Helsingborg Facebook page | 2025 speakers from our accounts |
| 42 | EENA Conference 2026 programme PDF (saved `f9949d8c`) | The PDF's columns split "Fredrik Jonsson, Chief Medical Officer, SOS Alarm" across lines | Add Fredrik Jonsson (SOS Alarm) as speaker by hand |
| 43 | CFOA Ireland Annual Conference 2026, Sligo | Peter Arnevall (Storstockholms brandförsvar) named only in a LinkedIn post | Speaker row to add if confirmed |
| 44 | "Drönare – från forskning till innovation och tillämpning för samhällsnytta", Helsingborg, 20 Oct 2026 (sam.lu.se) | Jonas Nylén is listed under "Räddningstjänsten" with no agency name | Our contact at Skåne Nordväst Rescue Service; confirm and add |
| 45 | "Räddningstjänst under höjd beredskap", Göteborg (Länsstyrelsen VG, saved `2db318ee`) | No date or year in the page text (the address says 2026-11-26) | MCF and Länsstyrelsen VG as presenters |
| 46 | "Framtidens teknik inom räddningstjänsten" webinar (Informationsbolaget, saved `11b451f2`) | Year not stated ("19 februari", replay from September 2024) | Christian Carlsson, Fredrik Laanemets (Storgöteborg), Mikael Aspelin (Storstockholm), Jonas Nylén (Skåne Nordväst) as speakers |
| 47 | Räddningstjänst 2025 speaker posts (raddningstjanst2026.se category page, saved `d40b405d`) | Posts dated April 2025 with no edition named | Cecilia Uneram (Södertörn) and Emma Nordwall (Skåne Nordväst) at the 2025 edition |
| 48 | Names on saved pages without an agency name | Loader rule: no agency, no row | Jim Lundström "Räddningstjänsten Piteå" (Skogsbrand 2026; our account is Räddningstjänsten Piteå-Älvsbyn); Linda Staaf, polismästare (SäkerhetsDagen 2026); Michael Claesson, överbefälhavare, and Carin Jämtin, landshövding (Almedalen 2026); Charlotte Petri Gornitzka, landshövding i Gotlands län (Almedalen 2025); Peter Arnewall and others at RRB-konferens 2026; Fredrik Jonsson at FLISA 2026 |
| 49 | Green Flyway workshop on Drone In a Box (saved `4cca00d4`) | No event name or date on the page | Johan Dahlén (Polismyndigheten Region Syd) as speaker; Räddningstjänsten, Polisen, Länsstyrelsen, Region JH and Östersunds kommun took part |
| 50 | Totalförsvarsmässan 2026 scenprogram (totalforsvarsmassan.se/program) and exhibitor list (exhibitors.stockholmsmassan.se) | The programme was taken down after the fair (no Wayback copy); the exhibitor list loads by script | Speakers and stands of Polisen, Kustbevakningen, räddningstjänster, MCF and FMV at the 2026 fair (packet-b, 19 Nov 2026) |
| 51 | Trygg & Säker 2026 partners and exhibitors (tryggochsaker.se/partners-och-utstallare) | Logos only, no names in text (Kustbevakningen, Genetec, Milestone logos shown) | Whether Kustbevakningen has a stand, and the full exhibitor list (packet-b, 19 Nov 2026) |
| 52 | EMS2025 Stockholm scientific programme (emscongress2025.org/program/scientific-program) | Site now blocked by the host (Loopia); only the faculty pages were saved from the Wayback Machine | Session titles and chairs for the SOS Alarm, Region Stockholm and AISAB faculty (packet-b, 19 Nov 2026) |
