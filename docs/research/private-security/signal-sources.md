# Private security companies in Europe: sources to watch for drones, docks and software

Date: 20 Nov 2026.

What this is: a list of sources we can keep watching that show, for a European private security company:
- (a) which dock and drone it runs (maker and model);
- (b) which software runs the docks (DJI FlightHub 2 or DJI's own apps, FlytBase, or a competitor);
- (c) which clients it runs drone-in-a-box or drone patrol services for;
- (d) how its drones connect to its security software (VMS, PSIM, alarm receiving centre).

It builds on `source-map.md` (registers and associations), which is not repeated here. This is research only: nothing was written to the database and no code changed.

How it was checked: WebSearch, WebFetch and curl with a browser User-Agent, 19 and 20 Nov 2026. Every source in the tables was opened unless marked "not checked". robots.txt is recorded, not obeyed (owner, 5 Nov 2026). No logins, paywalls, bot-check solving or LinkedIn. Sources we could not fetch are added to `manual-sources.md`. Quotes are copied from the opened page; translations are not given where the original is clear.

Two cautions:
- **NestGen** is FlytBase's own conference, and FlytBase is us. Its YouTube talks are a strong source for which security firms run docked drones, but they show our own event's speakers. Treat them as leads, not as independent proof.
- Many vendor and dealer pages describe what a product can do for "private security" without naming a firm. Only rows with a named firm count as examples.

## Summary

| Source | Family | Reveals | Feed or list URL | Fetch | Example |
| --- | --- | --- | --- | --- | --- |
| TED Search API (EU tenders and awards) | 8 Tenders | a (sometimes), c | POST https://api.ted.europa.eu/v3/notices/search ; notice XML https://ted.europa.eu/en/notice/<id>/xml | plain OK, no key | Securitas Sverige won Lunds kommun guarding with drone call-off: https://ted.europa.eu/en/notice/693418-2022/xml |
| BOAMP open data API (FR) | 8 Tenders | c | https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records | plain OK, no key | EAMUS CORK SECURITY won port drone surveillance at Dunkerque (notice 25-13160) |
| UK Contracts Finder API | 8 Tenders | c | POST https://www.contractsfinder.service.gov.uk/api/rest/2/search_notices/json | plain OK, no key | 228 drone notices, none with a security firm as supplier |
| TenderNed API (NL) | 8 Tenders | c | https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties?search=drone | plain OK, no key | 61 drone notices, none for guarding |
| Doffin front-end API (NO) | 8 Tenders | c | POST https://api.doffin.no/webclient/api/v2/search-api/search | API plain OK; site is JS | none for guarding |
| DJI FlightHub Case Planet | 1 Vendor | a, b, c | https://fh.dji.com/user-manual/promo-toolkit/case-planet/index.html?lang=en (already a feed in the app) | plain OK (one 15 MB page) | Mondialpol (IT): "Dock 3 + FlightHub 2" |
| DJI Enterprise public-safety case studies | 1 Vendor | a, b, c | https://enterprise-insights.dji.com/public-safety-case-studies (list page) | plain OK | Mondialpol with DJI Dock 3 and FlightHub 2 |
| DJI Enterprise Insights blog and user stories | 1 Vendor | a, b, c | https://enterprise-insights.dji.com/blog/rss.xml ; https://enterprise-insights.dji.com/user-stories/rss.xml | plain OK | none naming a security firm yet |
| Securitas group press releases (Cision) | 6 Company | a, c | https://news.cision.com/securitas/ListItems?format=rss | plain OK | group releases are financial; no drone item in the 24 items read |
| Securitas country sites (sitemaps) | 6 Company | a, b, c, d | https://www.securitas.es/sitemap.xml ; https://www.securitas.nl/sitemap.xml ; https://www.securitas.de/sitemap.xml (one per country) | plain OK | Securitas Spain: "La prueba se ha basado en la plataforma Dock 2 de DJI" |
| Trigion news (Facilicom site) | 6 Company | c | https://www.facilicom.nl/sitemap.xml (list) | plain OK | Trigion pilots at Vaanpark Barendrecht and solar park De Griene Greide |
| Corps Security drone PDFs | 6 Company | a, c, d | https://www.corpssecurity.co.uk/sitemap_index.xml | plain OK | "the M3TD drone system deployed with the DJI Dock 2 drone hanger" |
| LUGN Security site | 6 Company | a, c, d | https://lugnsecurity.com/feed/ (only a "Hello world!" post); pages plain | plain OK | holds BVLOS permit NLD-OAT-067/03G |
| Drone Flight Company (NL dock integrator) | 6 / 1 | a, c | https://droneflightcompany.com/feed/ (10 items) | plain OK | supports Trigion and BauWatch dronebox pilots; sells DJI Dock 2 |
| NestGen YouTube channel (FlytBase's event) | 5 Events | a, b, c, d | https://www.youtube.com/feeds/videos.xml?channel_id=UC-dq3npgQbAQSloVoyLQRRg (last 15 only) | plain OK | "How Ambos Security Turns Milestone VMS Alarms into Autonomous Drone Missions" |
| Company YouTube channels | 6 Company | a, b | https://www.youtube.com/feeds/videos.xml?channel_id=<id> | plain OK | Trigion: "Trigion Drones - profiteren van een helikopterview" |
| Arbetsförmedlingen JobTech API (SE) | 7 Hiring | a, b | https://jobsearch.api.jobtechdev.se/search?q=… ; https://historical.api.jobtechdev.se/search?q=… | plain OK, no key | Srs Security AB / XO Drone hiring UAS pilots |
| Skydio Integrations Catalog | 2 Partners | d | https://www.skydio.com/integrations-catalog (49 entries) | plain OK | Genetec and Milestone listings; no firm named |
| FH2 Integration Hub (partner use) | 2 Partners | d | https://fh2-integration-hub.pages.dev/ | plain OK | FlightHub 2 to Milestone XProtect connector; no firm named |
| Dronehub field notes | 1 Vendor | a, c | https://dronehub.ai/feed.xml (100 items) | plain OK | RCS Engineering property security deal |
| Percepto news | 1 Vendor | a, c | https://percepto.com/feed/ | plain OK | none naming a European security firm |
| Azur Drones stories | 1 Vendor | a, c | https://azurdrones.com/wp-sitemap-posts-azd_story-1.xml | plain OK | none on the current site (older: G4S, Eamus Cork) |
| Coptrz journal (UK DJI dealer) | 1 Vendor | a, b, c | https://shop.coptrz.com/blogs/news.atom | plain OK | none naming a security firm |
| Ondas / Airobotics press releases | 1 Vendor | a, c | https://ir.ondas.com/rss | plain OK | none (European items are defence) |
| Milestone Technology Partner Finder | 2 Partners | d | https://www.milestonesys.com/technology-partner-finder/ | JS needed | not read |
| Genetec Partner Integration Hub | 2 Partners | d | https://www.genetec.com/partners/partner-integration-hub | JS needed | not read |
| Ireland IAA operational authorisation list | 3 Regulators | operator names only | https://www.iaa.ie/general-aviation/drones/operational-authorisation | WebFetch OK; curl gets an error page | 33 opt-in rows, no security firm |

| Dronewatch (NL) | 4 Press | a, c, d | https://www.dronewatch.nl/feed/ ; search feed https://www.dronewatch.nl/?s=Trigion&feed=rss2 | plain OK | Trigion runs eight drone boxes with DJI Matrice 4TD for SBBF Flevoland |
| BDSW member press releases (DE) | 4 Press | a, b, d | https://www.bdsw.de/presse/mitglieder-pressemitteilungen?format=feed&type=rss | plain OK | CONDOR Gruppe takes over HHLA Sky |
| Unmanned Airspace | 4 Press | a, c | https://www.unmannedairspace.info/feed/ (full text) | plain OK | Securitas Germany BVLOS approval, hangars, U-ROB support |
| DroneLife | 4 Press | b, c | https://dronelife.com/feed/ ; search feed `?s=<term>&feed=rss2` | plain OK | AirHub software used by Prosegur and Securitas |
| Security Journal UK | 4 Press | a, c | https://securityjournaluk.com/feed/ (full text) | plain OK | Corps Security drone-in-box |
| Drones Magazin (DE) | 4 Press | a, d | https://www.drones-magazin.de/feed/ (full text) | plain OK | CONDOR drone live stream into its VdS alarm centre |
| GIT Sicherheit | 4 Press | a, b, d | https://www.git-sicherheit.de/en/rss/type/news/ | plain OK | CONDOR with Nightingale Blackbird and a Honeywell SDK |
| Google News RSS with `site:` | 4 Press | a, c | https://news.google.com/rss/search?q=site:securityworldmarket.com+drone | plain OK | the way round Cloudflare-blocked security press |
| The Security Event exhibitor list (UK) | 5 Events | a | https://www.thesecurityevent.co.uk/exhibitor-list (Drones category filter) | plain OK | FGH Security listed under Drones |
| BDSW drone conference programme (Security Essen) | 5 Events | a, c | https://www.bdsw.de/images/veranstaltungen/2026/Programm_Drohnen-Fachtagung_2026_0827.pdf | plain OK (PDF) | DB Sicherheit, U-ROB and CONDOR speakers |

## 1. Vendor case studies, customer stories and news

Most vendor sites describe security use without naming a European security firm. Only DJI names one today (Mondialpol, Italy).

| Source | URL | Reveals | Feed or list | Fetch | robots.txt | Example |
| --- | --- | --- | --- | --- | --- | --- |
| DJI FlightHub Case Planet | https://fh.dji.com/user-manual/promo-toolkit/case-planet/index.html?lang=en | a, b, c | already a feed in the app; one static page with the cases as JSON | plain OK (200) | robots.txt answers 403 | case-it-mondialpol: "Mondialpol (security services provider) · Dock 3 + FlightHub 2 · Proactive patrol + reactive response dual workflow". Mondialpol is the only private security company among the 38 international cases. Site-owner security cases also appear (Port of Barcelona, Morina Quarry CZ). |
| DJI Enterprise public-safety case studies | https://enterprise-insights.dji.com/public-safety-case-studies | a, b, c | stable list page | plain OK | only /sample-* disallowed | "Italian security company Mondialpol combines proactive aerial patrols with alarm response using DJI Dock 3 and FlightHub 2." |
| DJI Enterprise Insights blog | https://enterprise-insights.dji.com/blog | a, b | https://enterprise-insights.dji.com/blog/rss.xml (10 items) | plain OK | only /sample-* disallowed | security posts name no firm |
| DJI Enterprise Insights user stories | https://enterprise-insights.dji.com/user-stories | a, b, c | https://enterprise-insights.dji.com/user-stories/rss.xml (10 items) | plain OK | only /sample-* disallowed | none naming a security firm |
| DJI Enterprise news | https://enterprise.dji.com/news | a | no feed; https://enterprise.dji.com/sitemap.xml lists 319 news pages | list drawn by script; sitemap plain OK | allow all | product launches only |
| DJI Enterprise private security page | https://enterprise.dji.com/public-safety/private-security | a, b | none | plain OK, case block drawn by script | allow all | no firm in the HTML |
| Azur Drones case studies | https://azurdrones.com/case-studies/?lang=en | a, b, c | https://azurdrones.com/wp-sitemap-posts-azd_story-1.xml (feed is empty) | plain OK | /wp-admin/ disallowed | current stories: BASF, Paris rescue, NILU; no security firm |
| Percepto news | https://percepto.com/news/ | a, b, c | https://percepto.com/feed/ | plain OK | Crawl-delay 10 | none |
| Skydio blog | https://www.skydio.com/blog | a, b, c | https://www.skydio.com/sitemap-0.xml | plain OK | /modals/ disallowed | none in Europe |
| Dronehub field notes | https://dronehub.ai/ | a, c | https://dronehub.ai/feed.xml (100 items) | plain OK | /admin, /api/ disallowed | item "An innovative property security system based on drone technology is coming" (RCS Engineering) |
| Ondas / Airobotics press releases | https://ir.ondas.com/press-releases | a, c | https://ir.ondas.com/rss (20 items) | plain OK | robots.txt 404 | none (European items are counter-drone and defence) |
| Heisha news | https://heishatech.com/news/ | a | https://heishatech.com/feed/ (10 items) | plain OK | empty | none |
| Sunflower Labs | https://sunflower-labs.com/ | a | https://sunflower-labs.com/sitemap.xml | plain OK | allow all | none |
| Asylon news | https://asylonrobotics.com/company/news/ | a, c | robots.txt lists sitemap.rss; ?feed=rss2 returns HTML | plain OK | /wp-admin/ disallowed | none |
| Hextronics | https://hextronics.com/ | a | https://hextronics.com/sitemap.xml | plain OK | allow all | none |
| Nightingale Security | https://www.nightingalesecurity.com/ | a | none (/news is 404) | plain OK | not checked | none |
| Flock Safety blog (Aerodome) | https://www.flocksafety.com/blog | a, b | none found | plain OK | some paths disallowed | none |
| Versaterm news (DroneSense) | https://www.versaterm.com/news/ | b | https://www.versaterm.com/feed/ | plain OK | /wp-admin/ disallowed | none |
| Aloft blog | https://www.aloft.ai/blog/ | b | https://www.aloft.ai/feed/ (48 items) | plain OK | Crawl-delay 10 | none |
| AirData blog | https://airdata.com/blog | b | none found | plain OK | allow all | none |
| SPH Engineering / UgCS news | https://www.sphengineering.com/news | b | none found | plain OK | some paths disallowed | none |
| DroneDeploy partners and blog | https://www.dronedeploy.com/partners ; https://www.dronedeploy.com/blog | b, d | none found (/customers is 404) | plain OK | /api/, /tools/ disallowed | none |
| FlytBase customer stories (us) | https://flytbase.com/case-studies | a, b, c, d | stable list, 24 stories | plain OK | /api/, /_next/ disallowed | no European private security firm (security cases are US, Australia, South Africa) |
| Nokia Drone Networks | https://www.nokia.com/industrial-and-government/drone-networks/ | a | none | redirects to the Nokia home page; newsroom timed out | allow all | not checked |
| Avisight | https://avisight.com/ | — | /feed/ exists | page says "Coming Soon" | not checked | not checked |
| Coptrz journal (UK DJI dealer) | https://shop.coptrz.com/blogs/news | a, b, c | https://shop.coptrz.com/blogs/news.atom (30 entries) | plain OK | allow all | Dock posts are police (Guardia Civil, San Fermín) |
| heliguy security page (UK DJI dealer) | https://www.heliguy.com/drones-security-and-surveillance/ | a, b | no feed (/blogs/posts.atom 404) | plain OK | /admin, /cart disallowed | "perfect for private security firms and organisations needing rapid access to advanced drone solutions" (no firm named) |
| Drone Parts Center (BE DJI dealer) | https://drone-parts-center.com/en/ | a, b | https://drone-parts-center.com/en/feed/ (10 items) | plain OK | allows AI bots | none naming a firm |
| OneDrone (CZ DJI dealer) | https://onedrone.com/industries/security-protection/ | a, b | https://onedrone.com/feed/ | plain OK | /wp-admin/ disallowed | none naming a firm |
| Drone Flight Company (NL dock integrator) | https://droneflightcompany.com/beveiliging/ | a, c | https://droneflightcompany.com/feed/ (10 items); https://droneflightcompany.com/sitemap_index.xml | plain OK | allow all | https://droneflightcompany.com/drone-flight-company-ondersteunt-trigion-bij-dronebewaking-in-barendrecht/ : "Drone Flight Company levert de technologie achter de pilot met collectieve dronebewaking die Trigion deze maand is gestart op bedrijventerrein Vaanpark in Barendrecht." |

## 2. Partner and integration directories

The directories show which drone and dock products connect to Milestone, Genetec and FlightHub 2. None of them names a security firm as a user.

| Source | URL | Reveals | Feed or list | Fetch | robots.txt | Example |
| --- | --- | --- | --- | --- | --- | --- |
| Skydio Integrations Catalog | https://www.skydio.com/integrations-catalog | d | stable list, 49 entries (/integrations-catalog/<slug>) | plain OK | Allow / | "Stream drone footage into the Genetec Security Center"; "Stream drone footage into XProtect video management software" |
| FH2 Integration Hub (footer: "DJI Enterprise Internal & Partner Use"; not an official DJI listing) | https://fh2-integration-hub.pages.dev/ | d | stable list of 8 connectors | plain OK | not checked | https://fh2-integration-hub.pages.dev/connector/milestone-vms-bridge : "Enables integration between DJI FlightHub 2 and Milestone XProtect, allowing mission events, dock status, and video stream metadata to flow into Milestone's event server." Also /connector/genetec-vms-connector. |
| Milestone article on drone security in XProtect | https://www.milestonesys.com/articles/drone-security-xprotect/ | d | none | plain OK | /episerver/, /my-milestone/ disallowed | "organizations using autonomous drone-in-a-box systems, an integration like FlytBase can support that operational model" |
| Milestone Technology Partner Finder | https://www.milestonesys.com/technology-partner-finder/ | d | none | JS needed; the old Azur Drones Skeyetech listing now returns not found | as above | not read |
| Genetec Partner Integration Hub | https://www.genetec.com/partners/partner-integration-hub | d | none | JS needed; search results show listings for addonxpert drone-dispatch-framework, Skydio and Azur Drones | /pt, /preview/, /portal/ disallowed | not read |
| evalink talos integrations (documentation) | https://documentation.evalink.io/talos/admin/work-with-integrations/integrations-overview/ | d | stable doc page | plain OK | some paths disallowed; GPTBot disallowed | no drone integration listed |
| DJI Enterprise dealer locator | https://www.dji.com/global/where-to-buy/enterprise-dealers | dealers | none | JS needed (no dealers in the HTML) | /cache/, /wp-admin/ disallowed | not read |
| DJI Ecosystem products | https://enterprise.dji.com/ecosystem | b, d | none | JS needed | allow all | not read |
| Skydio partner locator | https://www.skydio.com/partners | — | — | /partners and /find-a-partner return 404 | — | no locator found |
| DroneDeploy strategic partners | https://www.dronedeploy.com/partners | b, d | none | plain OK | as above | none |

## 3. Aviation regulators: operational authorisation, BVLOS and LUC holders

Regulators are a weak source for names. Almost none publish who holds an authorisation. Security firms' approvals surface through their own sites and the press instead (Securitas Germany BVLOS 2024; LUGN's Dutch permit number on its own page).

| Regulator | URL | Publishes operator names? | Fetch | Example |
| --- | --- | --- | --- | --- |
| IAA (Ireland) | https://www.iaa.ie/general-aviation/drones/operational-authorisation | yes, an opt-in HTML table of 33 rows (Operator Name, Registration Number, County, Website, Email, Phone, Type of OA Held); "not an all-inclusive list" | WebFetch OK; curl gets an IAA 500 page | no security firm; rows like "Cyberhawk Innovations Ltd." |
| Transport Malta, Approved LUC Holders | https://www.transport.gov.mt/Aviation/Drones/Light-UAS-Operator-Certificate-LUC-5640 | says it lists LUC holders (search snippet) | blocked (403 to curl and WebFetch) | not checked |
| Austro Control (dronespace.at) | https://www.dronespace.at/specific/light_uas_operator_certificate | no holder list found on the opened pages | plain OK | none |
| Transportstyrelsen (SE) | https://www.transportstyrelsen.se/globalassets/global/luftfart/dronare/transportstyrelsen-operativa-auktorisationer_pbl.pdf | no; the PDF is a 2023 seminar deck | plain OK | none |
| UK CAA, NL ILT, BE DGLV, DK Trafikstyrelsen, NO Luftfartstilsynet, DE LBA, FR DGAC, ES AESA, FI Traficom, CH FOCA/BAZL, EASA | — | no public holder list found (searches only; no list page opened); BAZL keeps a register that is not public; Belgian LUC applications go by e-mail to uas@mobilit.fgov.be | not checked | — |

Where permit numbers do appear:
- LUGN Security (NL) on its own page, https://lugnsecurity.com/over-lugn/ : "Wij beschikken over een generieke BVLOS-exploitatievergunning: NLD-OAT-067/03G."
- Securitas Germany, reported by Unmanned Airspace (8 Jul 2024), https://www.unmannedairspace.info/latest-news-and-information/germany-grants-bvlos-approval-to-securitas-for-critical-infrastructure-protection-by-drone : "Security specialist Securitas has received approval from the national civil aviation authority for fully automated drone operations and beyond visual line of sight (BVLOS) flights in Germany."
- Securitas Spain on its own page (28 Nov 2024): "Securitas ya ha solicitado a la Agencia Estatal de Seguridad Aérea (AESA) la autorización operacional para este tipo de operaciones automáticas".

## 4. Trade press

The drone press and the smaller security titles have WordPress feeds that work with a plain fetch. A search feed (`https://<site>/?s=<term>&feed=rss2`) gives one watch per firm (Securitas, Trigion, CONDOR…) and works on Dronewatch, Unmanned Airspace, DroneLife, DroneDJ, sUAS News, Drones Magazin, drohnen.de, Security Journal UK and a&s Adria. It returns 0 items on DroneXL. The large security titles (IFSEC Insider, SecurityWorldMarket/Detektor, SourceSecurity, Professional Security, asmag) block us through Cloudflare. For those, a Google News RSS `site:` query (plain fetch) or the Wayback copy of their feed still works.

| Source | URL | Reveals | Feed | Fetch | robots.txt | Example |
| --- | --- | --- | --- | --- | --- | --- |
| Dronewatch (NL) | https://www.dronewatch.nl/ | a, c, d | https://www.dronewatch.nl/feed/ (15 items, summaries); search feed works | plain OK | /wp-admin/ only | https://www.dronewatch.nl/2026/02/11/flevoland-krijgt-acht-droneboxen-voor-beveiliging-bedrijventerreinen/ : "Vanuit een meldkamer van beveiligingsbedrijf Trigion in Rotterdam kunnen de toestellen direct worden ingezet zodra er een melding binnenkomt, bijvoorbeeld van brand of inbraak." Its job listings also carry "Remote Drone Operator (RDO)" roles (family 7). |
| Unmanned Airspace | https://www.unmannedairspace.info/ | a, c | https://www.unmannedairspace.info/feed/ (10 items, full text); search feed works | plain OK | /wp-admin/ | https://www.unmannedairspace.info/uncategorized/germany-grants-bvlos-approval-to-securitas-for-critical-infrastructure-protection-by-drone/ : "U-ROB GmbH has provided technical support to Securitas for the project." |
| DroneLife | https://dronelife.com/ | b, c | https://dronelife.com/feed/ (10 items, excerpts); search feed works | plain OK | WordPress paths only | https://dronelife.com/2026/04/08/drone-operations-software-company-airhub-closes-e4-4m-series-a/ : "Organizations including Dubai Police, the Belgian Federal Police, Dutch Customs, Shell, Boskalis, ProRail, Prosegur, Securitas, and Portuguese Bombeiros already use the drone operations software." |
| DroneDJ | https://dronedj.com/ | a, c | https://dronedj.com/feed/ (25 items, excerpts); search feed works | plain OK | no blanket disallow | https://dronedj.com/2022/01/28/azur-drones-gets-8-9-million-infusion-to-expand-use-of-its-docked-uav-monitoring-tech/ : "The company plans to increase that global reach in 2022 through a 24-country distribution deal it signed in October with security specialist G4S." |
| sUAS News | https://www.suasnews.com/ | a | https://www.suasnews.com/feed/ (10 items, short); search feed works | plain OK | /?s=*, /?q=*, /wp-admin/ disallowed | feed title (article not opened): "G4S in EMEA Selects Dedrone to Bring Airspace Security to Customers Across 50 Countries" (counter-drone, not a dock) |
| DroneXL | https://dronexl.co/ | a | https://dronexl.co/feed/ (30 items, full text); search feed returns 0 | plain OK | blocks named AI agents | none with a European security firm |
| Drones Magazin (DE) | https://www.drones-magazin.de/ | a, d | https://www.drones-magazin.de/feed/ (10 items, full text); search feed works | plain OK | no blanket disallow | https://www.drones-magazin.de/presse/condor-schutz-und-sicherheit-aus-der-luft/ : "Die CONDOR Gruppe hat bereits unter Beweis gestellt, wie Live-Stream-Signale aus der Kamera einer Drohne in einer ihrer zwei vom VdS zertifizierten Notruf- und Serviceleistellen empfangen und bearbeitet werden können." |
| drohnen.de | https://www.drohnen.de/ | a | https://www.drohnen.de/feed/ (10 items, full text); search feed works | plain OK | /wp-admin/ | DJI Dock stories only; no security firm |
| Security Journal UK | https://securityjournaluk.com/ | a, c | https://securityjournaluk.com/feed/ (10 items, full text); `?s=drone&feed=rss2` works | plain OK | /wp-admin/, /search/, /?s= disallowed | https://securityjournaluk.com/corps-security-uk-drones/ (24 Feb 2026): "The company has been developing its capability to provide autonomous drone-in-box security solutions, integrating advanced aerial surveillance, AI-driven detection and real-time intelligence into traditional guarding and monitoring devices." |
| a&s Adria | https://www.asadria.com/ | a | https://www.asadria.com/feed/ (10 items, full text); search feed works | plain OK | /wp-admin/ | https://www.asadria.com/buducnost-hitnog-odgovora-iz-zraka/ : "Temelj rješenja je DJI Dock 3, autonomna stanica koja omogućuje automatsko polijetanje i povratak drona te njegovo upravljanje na daljinu." (DJI and its distributor ALSO, not a security firm) |
| PROTECTOR (DE) | https://www.protector.de/ | a | https://www.protector.de/rss.xml (30 items, teasers) | plain OK | /core/, /profiles/ | https://www.protector.de/drohneneinsatz-ohne-mensch : Exabotix "Droneport" (a dock maker, not a security firm) |
| GIT Sicherheit | https://www.git-sicherheit.de/ | a, b, d | https://www.git-sicherheit.de/en/rss/type/news/ (English, 25 items); no German feed found | plain OK | no disallow | https://www.git-sicherheit.de/news/sicherheit-aus-der-dritten-dimension-wie-eine-drohne-beim-perimeterschutz-hilft : "Der Typ Unmanned Aerial System (UAS) Blackbird, Marke Nightingale Security, einsetzbar bei Condor-Sicherheitslösungen" |
| BDSW member press releases (DE) | https://www.bdsw.de/presse/mitglieder-pressemitteilungen | a, b, d | https://www.bdsw.de/presse/mitglieder-pressemitteilungen?format=feed&type=rss (5 newest; Atom also) | plain OK | empty | https://www.bdsw.de/presse/mitglieder-pressemitteilungen/condor-gruppe-hhla-sky-wird-zu-condor-sky (12 Nov 2026): "Die CONDOR Gruppe aus Essen übernimmt die Hamburger Plattform für automatisierten Drohnenbetrieb HHLA Sky und weitet damit ihre Kompetenz im Drohnen-Regelbetrieb aus." |
| Security-Insider.de | https://www.security-insider.de/ | none (IT security) | https://www.security-insider.de/rss/news.xml (40 items) | plain OK | */preview/* | low value for drones |
| IFSEC Insider | https://www.ifsecglobal.com/ | a | Wayback copy of the feed: http://web.archive.org/web/20260503062429/https://www.ifsecglobal.com/feed/ | blocked (Cloudflare 403) | WordPress paths | only an Azur Drones article (2019) opened, no European security firm |
| Professional Security Magazine | https://professionalsecurity.co.uk/ | a | Wayback copy of the feed: http://web.archive.org/web/20261006230438/https://professionalsecurity.co.uk/feed/ ; Google News `site:` query works | blocked (Cloudflare challenge 403) | WooCommerce paths | http://web.archive.org/web/20251215054707/https://professionalsecurity.co.uk/news/case-studies/drone-monitoring-in-oxford/ (2014): "Unipart Security Solutions , part of Unipart Group, is now offering customers a drone that can, the company says, deliver significant advantages over fixed point cameras; and reduce costs of monitoring and surveillance." |
| SecurityWorldMarket (also Detektor Scandinavia) | https://www.securityworldmarket.com/ | a | https://news.google.com/rss/search?q=site:securityworldmarket.com+drone (about 50 items) | blocked (Cloudflare 403) | /email/ disallowed | no article opened; detektor.se is a parked domain, the magazine is at https://www.detektor.com/scandinavia/en/index.asp (plain OK, no feed) |
| SourceSecurity.com | https://www.sourcesecurity.com/ | a | Google News `site:` query; Wayback copy of /news.html | blocked (Cloudflare 403) | not readable (403) | none found |
| Protection Sécurité Magazine (FR) | https://www.protectionsecurite-magazine.fr/ | not known | no feed (/feed and /rss 404); HTML lists under /actualite/<rubrique>/ | plain OK | *skip-mobile*, /shopping | no drone example found |
| Security Management NL | https://www.securitymanagement.nl/ | a, c | not read | blocked (JS bot check "Checking your browser") | not read | search results show articles on Securitas Moerdijk and LUGN; not opened |
| Beveiliging.nl | https://www.beveiliging.nl/ | — | — | TLS certificate does not match | — | not checked |
| Commercial Drone Professional | https://www.commercialdroneprofessional.com/ | none | /feed/ returns HTML or an empty RSS | plain OK, but the site now carries spam | /visit/, /login/ | treat as dead |
| Inside Unmanned Systems | https://insideunmannedsystems.com/ | not checked | /feed/ returns HTTP 500 | plain OK | blocks Amazonbot | not usable as a feed |

## 5. Events

Two big shows are gone: IFSEC International (Informa: "February 2025: We've taken the decision to retire Anticipate.") and Amsterdam Drone Week, which also ends Commercial UAV Expo Europe (https://www.intertraffic.com/amsterdam/adw : "Amsterdam Drone Week is no longer being organised"). securex.co.uk is a domain for sale; the live UK show is The Security Event (NEC Birmingham, 27–29 Apr 2027). Most exhibitor lists are drawn by script. The best event sources for this goal are speaker programmes and recorded talks.

| Event | URL | Reveals | List | Fetch | Example |
| --- | --- | --- | --- | --- | --- |
| NestGen (FlytBase's own event; YouTube) | https://www.youtube.com/feeds/videos.xml?channel_id=UC-dq3npgQbAQSloVoyLQRRg | a, b, c, d | channel feed (last 15); YouTube search page for older talks | plain OK | https://www.youtube.com/watch?v=UCNQMsDDZAc "How Ambos Security Turns Milestone VMS Alarms into Autonomous Drone Missions" (28 Oct 2026). Other security talks: G4S with DroneDivision, Trigion with Drone Flight Company, Groupe Protec for Chanel, Zero Gravity Drone and TMA at the Port of Amsterdam, AI View Group on Italian railway sites. |
| BDSW "II. Europäische Drohnen-Fachtagung" at Security Essen (23–24 Sep 2026) | https://www.bdsw.de/images/veranstaltungen/2026/Programm_Drohnen-Fachtagung_2026_0827.pdf | a, c | PDF speaker programme | plain OK | "Marcus Schermann CTO (Security), Leiter mobile Technik, Betriebsleiter UAV / UAS, DB Sicherheit GmbH"; also "Jörg Renter Leitung Dock & Detektion, U-ROB GmbH" and Cornelius Toussaint (CONDOR) |
| The Security Event (UK) | https://www.thesecurityevent.co.uk/exhibitor-list | a | stable paged HTML; Drones category https://www.thesecurityevent.co.uk/exhibitor-list?categories=BF4BC059-ED81-B9A3-AE398854A2B793B6 (2 exhibitors) | plain OK; robots Allow / | https://www.thesecurityevent.co.uk/exhibitors/fgh-security : "FGH Security Stand: 5/K130 … Drones Intruder Alarms & Detection Mobile Patrols … Security Personnel (Officers, Guarding" (category tags) |
| SECUREX Poland (Poznań) | http://securex.pl/pl/dla-zwiedzajacych/wazne-informacje/katalog-wystawcow/ | a | stable HTML list (name, hall, stand) | plain OK | "DJI ENTERPRISE 8A 25" |
| Adria Security Summit 2026 (report on a&s Adria) | https://www.asadria.com/adria-security-summit-2026-rekordno-izdanje-okupilo-gotovo-3-000-posjetilaca/ | c (weak) | event report only | plain OK | "…razgovarali su Lario Lovrić iz Pittacus Global Networka, Siniša Pšeničnik iz Securitasa Hrvatska…" |
| Security Essen exhibitor directory | https://www.security-essen.de/ | not checked | none found | 503 maintenance page on 19 Nov | not checked |
| SICUR (Madrid) | https://www.ifema.es/sicur/expositores/catalogo | not read | drawn by script from an IFEMA API; endpoint not found | JS needed | not read |
| Expoprotection (Paris; next edition 7–9 Nov 2028) | https://www.expoprotection.com/fr-fr/qui-participe/liste-exposants.html | not read | drawn by script; speakers page empty in the HTML | JS needed | not read |
| XPONENTIAL Europe (Düsseldorf; includes the European Drone Forum) | https://www.xponential-europe.com/vis/v1/en/catalogue | not read | index drawn by script; 2027 list not filled yet; robots.txt disallows /vis/ | JS needed | not read |
| Milipol Paris | https://www.milipol.com/ | not checked | — | blocked (403) | not checked |
| DRONTEX (Piešťany, SK), Counter UAS Technology Europe (London) | — | not checked | — | not checked | seen only in search results |

## 6. Company-owned sources

The groups' own country sites are the best single source for (a) and (c). Sitemaps are the most reliable way to find their drone pages, because most newsrooms have no feed. Searching each sitemap for drone words (drone, drohne, dron, droon, drönare) found drone pages on Securitas ES, NL, DE, FR, AT, DK and IE, on Trigion (Facilicom), Kötter, Mitie (an inspection case) and Dussmann (building inspection).

| Source | URL | Reveals | Feed or list | Fetch | robots.txt | Example |
| --- | --- | --- | --- | --- | --- | --- |
| Securitas group press releases | https://www.securitas.com/en/newsroom/ | a, c | https://news.cision.com/securitas/ListItems?format=rss (24 items) | plain OK | securitas.com: /Static/, /controllers/, /helpers/ disallowed; cision: allow all | releases are financial; the Q3 2026 call transcript (https://www.securitas.com/globalassets/com/files/interim-reports/2026/q3/transcript_interim_report-q3-2026.pdf) says: "we have been at some sites in Germany, for example, operating drones for quite a number of years." |
| Securitas Spain (press releases) | https://www.securitas.es/noticias-perspectivas/notas-de-prensa/ | a, c, d | https://www.securitas.es/sitemap.xml (8 drone pages) | plain OK | as securitas.com | https://www.securitas.es/noticias-perspectivas/notas-de-prensa/securitas-demuestra-las-aplicaciones-en-seguridad-y-proteccion-de-las-operaciones-automatizadas-con-drones/ (28 Nov 2024): "La prueba se ha basado en la plataforma Dock 2 de DJI, que facilita este tipo de operaciones automatizadas." |
| Securitas Netherlands | https://www.securitas.nl/producten-en-diensten/beveiligingstechnologie/dronebeveiliging/ | a, d | https://www.securitas.nl/sitemap.xml (4 drone pages) | plain OK | as securitas.com | "De drones van Securitas brengen situaties direct in beeld — live gekoppeld aan onze alarmcentrale, waar centralisten realtime kunnen meekijken en beoordelen." |
| Securitas Ireland | https://www.securitas.ie/products-and-services/electronic-security/drone-solutions/ | a | https://www.securitas.ie/sitemap.xml | plain OK | as securitas.com | "Securitas offers drone-in-a-box systems that automatically deploy in response to security triggers." |
| Securitas Germany, France, Austria, Denmark | https://www.securitas.de/news/blog/drohnenerkennung-sichtbarkeit-luecke-schliessen/ (and sitemaps of .fr, .at, .dk) | mostly drone detection and glossary | country sitemaps | plain OK | as securitas.com | no dock or client named on these pages |
| Trigion (Facilicom) | https://www.facilicom.nl/trigion-beveiliging/oplossingen/alarmcentrale/drone-beveiliging | a, c | https://www.facilicom.nl/sitemap.xml (7 drone pages) | plain OK | robots.txt carries Cloudflare content signals and Disallow: / for named bots | https://www.facilicom.nl/trigion-beveiliging/nieuws/trigion-test-dronebewaking-opdracht-van-stichting-cbbb : "De proef maakt onderdeel uit van het nieuwe contract dat de Stichting Collectieve Bedrijventerreinbeveiliging Barendrecht met Trigion heeft afgesloten." |
| Corps Security (UK) | https://www.corpssecurity.co.uk/wp-content/uploads/2025/06/Drone-Security-Case-Study-Enhancing-a-major-high-street-retailers-surveillance-3.pdf | a, c, d | https://www.corpssecurity.co.uk/sitemap_index.xml | plain OK (PDF) | allow all | "a proof of concept trial was conducted utilising the M3TD drone system deployed with the DJI Dock 2 drone hanger" |
| Kötter Security (DE) | https://www.koetter.de/en/services/security/security-technology/drones-ground-robotics | a, d | https://www.koetter.de/sitemap.xml | plain OK | query-string and /suche paths disallowed | "Monitoring of your site with professionally operated drones – optionally remotely via our KÖTTER control center or directly on your premises." |
| LUGN Security (NL) | https://lugnsecurity.com/voor-beveiligingsbedrijven/ | a, c, d | https://lugnsecurity.com/feed/ (only "Hello world!"); pages plain | plain OK | /wp-admin/ disallowed | "24/7 drone-inzet EU drone platform met docking station op uw site" |
| DroneSecurity.nl (NL) | https://dronesecurity.nl/gecertificeerde-drone-meldkamer/ | a, b, d | https://dronesecurity.nl/feed/ (no posts); https://dronesecurity.nl/sitemap_index.xml | plain OK | allow all | "Dock-systemen : DJI Dock 3 en Skydio Dock/Remote Ops (voor remote en routinematige missies)" |
| autosecure (DE) | https://autosecure.net/en/drone-surveillance/ | a, d | https://autosecure.net/en/feed/ (no items) | plain OK | allow all | "The drones are centrally controlled via the autosecure control center. They take off and land autonomously in the hangar" |
| Securify AB (SE, distributor) | https://www.securify.se/azur-drones | a | https://www.securify.se/sitemap.xml | plain OK | not checked | "The Denmark Civil Aviation Administration has just authorized the use of Skeyetech autonomous drones in the Copenhagen area" (19 Feb 2021) |
| Seris group news | https://seris.com/ | a, c | https://seris.com/rss.xml (10 items, newest from 2023) | plain OK | Crawl-delay 10 | no drone item; the feed looks stale |
| Bidvest Noonan news | https://bidvestnoonan.com/ | a, c | https://bidvestnoonan.com/feed/ (15 items) | plain OK | Crawl-delay 10 | no drone page in the sitemap |
| OCS news | https://ocs.com/ | a, c | https://ocs.com/feed/ (10 items) | plain OK | allow all | no drone page in the UK sitemap |
| Mitie insights and news | https://www.mitie.com/insights-news/ | a, c | https://www.mitie.com/feed/ (0 items); https://www.mitie.com/sitemap_index.xml | plain OK | Crawl-delay 10 | only drone page is a runway inspection case at RAF Mildenhall |
| Avarn Security news | https://www.avarnsecurity.com/news/ | a, c | https://www.avarnsecurity.com/sitemap.xml (no drone pages) | plain OK | allow all | none |
| Prosegur media | https://www.prosegur.com/en/media/press | a, c | none; list drawn by script | JS needed | query strings disallowed | not read |
| G4S country pages | https://www.g4s.com/en-gb/what-we-do/security-solutions/commercial-security-systems/cctv-systems-and-software/drone-surveillance-and-security | a | — | blocked (HTTP 247 to curl; WebFetch got no text) | not read | not read |
| Securitas annual report 2025 | https://www.securitas.com/globalassets/com/files/annual-reports/eng/securitas_annual_report_2025_en.pdf | trend only | — | plain OK (PDF) | as securitas.com | only "use of drones and anti-drones" as a market trend; annual reports are low yield |

YouTube channels. A channel feed (https://www.youtube.com/feeds/videos.xml?channel_id=<id>) gives the last 15 videos, plain fetch, no key. robots.txt on youtube.com disallows /feeds/videos.xml (recorded, not obeyed). Video frames can show the dock model and the software screen.

| Channel | Channel id | Feed entries | Example |
| --- | --- | --- | --- |
| NestGen (FlytBase's event) | UC-dq3npgQbAQSloVoyLQRRg | 15 | see family 5 |
| Securitas Group | UCDfQp7a3pjGIuK_T0aHifrA | 15 | no drone title in the last 15 |
| Securitas Nederland | UCkZV6ARfKS220HigwNwTPug | 15 | no drone title in the last 15 |
| Prosegur | UCvb9eHgqgGE_8GN_inzO4iA | 15 | no drone title in the last 15 |
| Trigion (the @trigion handle) | UC3EBFUDM3FsLwfsvAtFUc4Q | 0 | the drone video sits on a third channel, UCBCWPvgg8EBccNiHLl3bbmQ: https://www.youtube.com/watch?v=nOEqNYMNTNM "Trigion Drones - profiteren van een helikopterview" (4 Aug 2025): "Dat doen we vanuit de lucht, met onze eigen drones en dronepiloten." |
| LUGN Security | UCiX0qLTMteQh5kP-saiArSQ | 0 | — |
| Avarn Security | UCpUtH-f63iXhtzaDy7rRY8g | 0 | — |
| Airvis (UK operator) | UCgtn9F96JrBNZdb8uUREFfw | not read | https://www.youtube.com/watch?v=9al0fibqWBE "DJI Dock 3 BVLOS Autonomous Security Patrols  Real World UK Demonstration" (no client named) |

YouTube search results pages (https://www.youtube.com/results?search_query=…) are readable without login and carry the video list as JSON in the page.

## 7. Hiring signals

No job ad we opened names FlightHub 2, DJI Dock, DroneDeploy, UgCS or FlytBase. Ads show drone pilot roles and strategy roles, which tell us a firm is building a drone service but not which software.

| Board | URL | Readable without login? | Feed or API | Example |
| --- | --- | --- | --- | --- |
| Arbetsförmedlingen JobTech API (SE) | https://jobsearch.api.jobtechdev.se/search?q=… ; https://historical.api.jobtechdev.se/search?q=… | yes | open API, no key, current and historical ads | https://arbetsformedlingen.se/platsbanken/annonser/d0488446e53678a13df26685b4a2c93bfda58d69 : "XO Drone är en del av SRS Group, vi levererar operativa tjänster och bedriver utbildningar inom UAS, nationellt och internationellt." Second: https://arbetsformedlingen.se/platsbanken/annonser/46107f777c3fa095e073dc3676ea8ffc367e36ab (Securitas Technology Sverige AB, 16 Sep 2026): "Du ansvarar även för att utvärdera hur drönare kan användas inom exempelvis rondering, perimeterövervakning och brandskydd." |
| NAV arbeidsplassen (NO) | https://arbeidsplassen.nav.no/stillinger?q=drone | yes (server-rendered HTML) | API needs a token (not tested) | no security employer in the current "drone" hits |
| Bundesagentur Jobbörse (DE) | https://www.arbeitsagentur.de/jobsuche/suche?was=Drohnenpilot | yes (HTML) | REST API returned 403 with the public key | "Drohne Sicherheitsdienst" gives 0 jobs |
| France Travail | https://candidat.francetravail.fr/offres/recherche?motsCles=t%C3%A9l%C3%A9pilote+drone | yes (HTML) | official API needs OAuth registration | 8 "télépilote drone" offers, none from a security firm |
| FINN jobb (NO) | https://www.finn.no/job/fulltime/search.html?q=drone | yes (HTML) | none | not checked for security employers |
| Jobindex (DK) | https://www.jobindex.dk/jobsoegning?q=drone | page loads, results not in the HTML | none | not checked |
| StepStone DE, Indeed | https://www.stepstone.de/jobs/drohnenpilot ; https://de.indeed.com/jobs?q=Drohnenpilot+Sicherheitsdienst | no (403) | — | — |
| werk.nl | https://www.werk.nl/vacatures/?zoekterm=drone | no (redirect to login or consent) | — | — |
| Company careers pages | https://www.securitas.be/jobs/vacatures/744000084629086 ; https://lugnsecurity.com/vacatures/ | yes | none | no drone words in 4 Securitas BE vacancies; LUGN's careers page is nearly empty |

## 8. Tenders

Tenders are the strongest family for (c): an award names the client and the winning security firm. The free TED API (no login) finds them with a query such as `classification-cpv IN (79710000 79713000 79714000) AND FT~(drone OR drones OR drönare)`. Phrase search in quotes and `winner-name~` returned 0 for us, so filter on our side.

| Notice | URL | Reveals | Example |
| --- | --- | --- | --- |
| Lunds kommun security services (SE, 2022) | https://ted.europa.eu/en/notice/693418-2022/xml | c | winner Securitas Sverige Aktiebolag; "Beställaren har under avtalstiden rätt att avropa bevakning med drönare." |
| Kammarkollegiet framework "Bevakning- och larmcentralstjänster 2027" (SE) | https://ted.europa.eu/en/notice/746626-2026/xml (contract notice 326008-2026) | c | one service area is "Drönare och fjärrpilot". Winners (award 28 Oct 2026): Rapid Säkerhet AB, Avarn Security AB, Addici Security AB, Community Security Group Sweden AB, Q Security AB, Securitas Sverige Aktiebolag, Tempest Security Sverige AB, GdR Security Group AB, Securus Säkerhet i Sverige AB. The notice does not say which winner offers drones. |
| Grand Port Maritime de Dunkerque (FR) | https://ted.europa.eu/en/notice/82822-2025/xml (contract notice 428743-2024) | c | "Prestations de surveillance de zones portuaires par drone et patrouille terrestre ... notifié au titulaire EAMUS CORK SECURITY le 30/01/2025" (max €1.45 M) |
| STASY, Athens metro (GR) | https://ted.europa.eu/en/notice/247853-2025/xml (also 517798-2024, 265663-2026) | c | "Παροχή υπηρεσιών φύλαξης με τη χρήση πτητικών μέσων (Drones) των εγκαταστάσεων της ΣΤΑΣΥ"; winner INTERSTAR Security Services and Technology |
| OSE, Hellenic Railways (GR) | https://ted.europa.eu/en/notice/523266-2024/xml | c | "«Παροχή υπηρεσιών Φύλαξης Σιδηροδρομικών Εγκαταστάσεων με τη χρήση Drones»"; winner ΙΝΤΕΡ ΣΤΑΡ (INTERSTAR) |
| Municipality of Pylaia-Chortiatis (GR) | https://ted.europa.eu/en/notice/352045-2025/xml | c | drone surveillance "για συνολικά 12.480 ώρες πτήσης"; winner a consortium of INTRACOM and Vanguard Security (ΒΑΝΓΚΑΡΝΤ ΣΕΚΙΟΥΡΙΤΙ) |
| SPF Justice prisons Drone-in-a-Box (BE) | https://ted.europa.eu/en/notice/629245-2025/xml | a, c | "Le présent marché porte sur les services relatif à la mise à disposition de la technologie Drone-in-a-Box pour une durée d'un an"; no award on TED yet |
| Pro-M Zrt. security services (HU) | https://ted.europa.eu/en/notice/12857-2023/xml (newer: 453478-2026, 714841-2026) | c | requires "legalább 1 fő, drónpilóta igazolvánnyal rendelkező UAS (drón) irányító pilótával"; winner not read |
| EMT Madrid security services (ES) | https://ted.europa.eu/en/notice/765549-2025/xml (also 551864-2026) | c | award criteria include "Lote 1 vigilancia mediante drones"; winner not read |

National portals:

| Portal | URL | Feed or API | Fetch | Result |
| --- | --- | --- | --- | --- |
| BOAMP (FR) | https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records | open data API with a `titulaire` field | plain OK, no key; boamp.fr disallows only /login, /logout | notice 25-13160: titulaire "EAMUS CORK SECURITY"; open notice 25-127082 "Location de drones de surveillance et de détection rondiers" (Service Interarmées des Munitions, Nov 2025) |
| UK Contracts Finder | https://www.contractsfinder.service.gov.uk/api/rest/2/search_notices/json | open API with `awardedSupplier` | plain OK, no key | MoD: "The Ministry of Defence is intending to introduce the deployment of drone technology for use as a security enhancement across all Logistic Support Operating Centre (LSOC) sites in the UK." No security firm as supplier in 228 drone notices. |
| UK Find a Tender | https://www.find-tender.service.gov.uk/Search/Results | OCDS API exists (not tested) | HTML search needs the form | none found |
| TenderNed (NL) | https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties?search=drone&size=50 | open API | plain OK, no key | 61 drone notices, none for guarding (e.g. "Drone Dienstverlening | TenneT TSO") |
| Doffin (NO) | https://api.doffin.no/webclient/api/v2/search-api/search (POST) | front-end API, no key | site is a JS shell; API plain OK; robots allow all | 140 "drone" hits, none for guarding |
| Hilma (FI) | https://www.hankintailmoitukset.fi/fi/search?q=drooni | none tested | JS shell | not checked; TED shows HaminaKotka Satama 389665-2021 "Guard services" with drone text |
| udbud.dk (DK) | https://udbud.dk/ | none | JS shell | not checked |
| PLACSP (ES) | https://contrataciondelestado.es/wps/portal/plataforma | ATOM syndication exists (not tested) | no answer (timeout) | not checked; Spanish notices reachable through TED |
| eTenders (IE) | https://www.etenders.gov.ie/epps/quickSearchAction.do?searchType=cftFTS&latest=true | none | plain OK | not checked for drone content |
| e-Avrop (SE) | https://www.e-avrop.com/ | none | plain OK; search not tested | not checked |
| Mercell | https://www.mercell.com/ | none | blocked (403) | not checked |
| evergabe-online (DE) | https://www.evergabe-online.de/search.html?3 | none | 400 to a direct search URL | not checked |

## Firms seen with docks, software or clients

Each row has the page where we saw it and the words on that page. "Not named" means the page does not say.

| Firm | Country | Dock / drone | Software | Client | Security software link | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Mondialpol | IT | DJI Dock 3 | DJI FlightHub 2 | not named | alarm-triggered launch with live video to the control center | https://fh.dji.com/user-manual/promo-toolkit/case-planet/index.html?lang=en (case-it-mondialpol): "Mondialpol deployed Dock 3 with FlightHub 2 and standardized two workflows: proactive patrols fly preset routes on schedule, while alarm-triggered response launches quickly and streams live video to the control center, with staff sent only when needed." |
| Securitas Seguridad España | ES | DJI Dock 2 (drone supplied by DJI Ars Madrid) | not named | Fira de Barcelona (demonstration, Nov 2024); SOGAMA and Consorcio Zona Franca de Vigo (drone surveillance services) | Securitas Operation Center (SOC) | https://www.securitas.es/noticias-perspectivas/notas-de-prensa/securitas-demuestra-las-aplicaciones-en-seguridad-y-proteccion-de-las-operaciones-automatizadas-con-drones/ : "La prueba se ha basado en la plataforma Dock 2 de DJI"; https://www.securitas.es/noticias-perspectivas/notas-de-prensa/zona-franca-drones/ (2 Feb 2023): "Zona Franca de Vigo contará con un dron para la vigilancia de los distintos recintos del Consorcio, tras un acuerdo con Securitas Seguridad España"; https://www.securitas.es/noticias-perspectivas/notas-de-prensa/securitas-despliega-su-primer-servicio-nacional-de-videovigilancia-con-drones-en-la-planta-de-reciclaje-de-sogama/ : "ha desarrollado un servicio de vigilancia basado en drones para la Sociedade Galega do Medio Ambiente (SOGAMA)" |
| Securitas GmbH ("Securitas Air Control") | DE | drones in hangars (model not named); technical support from U-ROB GmbH | not named | critical infrastructure (not named) | remote operator in another city | https://www.unmannedairspace.info/latest-news-and-information/germany-grants-bvlos-approval-to-securitas-for-critical-infrastructure-protection-by-drone : "take off and land autonomously from drone hangars, which also serve as maintenance and charging stations." |
| Securitas Nederland | NL | not named | not named | Stichting Beveiliging Industrieterrein Moerdijk (SBIM) and Havenbedrijf Moerdijk (pilot, page dated 18 Feb 2026) | alarm centre | https://www.securitas.nl/nieuws/blog/inzet-drones-voor-nog-veiliger-haven--en-industrieterrein-moerdijk/ : "De Stichting Beveiliging Industrieterrein Moerdijk (SBIM) en het Havenbedrijf Moerdijk zetten samen met Securitas een nieuwe, innovatieve stap op weg naar nog meer veiligheid."; https://www.securitas.nl/producten-en-diensten/beveiligingstechnologie/dronebeveiliging/ : "De drones van Securitas brengen situaties direct in beeld — live gekoppeld aan onze alarmcentrale" |
| Securitas Ireland | IE | drone-in-a-box (model not named) | not named | not named | not named | https://www.securitas.ie/products-and-services/electronic-security/drone-solutions/ : "Securitas offers drone-in-a-box systems that automatically deploy in response to security triggers." |
| Securitas Sverige AB | SE | drone guarding on call-off | not named | Lunds kommun (2022); Kammarkollegiet framework 2027 | alarm centre in the same contract | https://ted.europa.eu/en/notice/693418-2022/xml : "Beställaren har under avtalstiden rätt att avropa bevakning med drönare." |
| Securitas Technology Sverige AB | SE | building a drone guarding offer | not named | — | — | https://arbetsformedlingen.se/platsbanken/annonser/46107f777c3fa095e073dc3676ea8ffc367e36ab : "Du ansvarar även för att utvärdera hur drönare kan användas inom exempelvis rondering, perimeterövervakning och brandskydd." |
| Corps Security, with Security Drone Group (SDG) | GB | DJI Dock 2 with Matrice 3TD (trial); Matrice 4TD with a roof dock (second trial) | not named | "a major high street retailer" (about 300 acres, East Midlands); "a global retail sports brand" distribution site | "direct relay capabilities to the control room" | https://www.corpssecurity.co.uk/wp-content/uploads/2025/06/Drone-Security-Case-Study-Enhancing-a-major-high-street-retailers-surveillance-3.pdf : "a proof of concept trial was conducted utilising the M3TD drone system deployed with the DJI Dock 2 drone hanger"; https://www.corpssecurity.co.uk/wp-content/uploads/2025/06/Drone-Security-Case-Study-Elevating-security-for-a-global-retail-sports-brand-3.pdf : "In partnership with Security Drone Group (SDG), Corps Security conducted a comprehensive 24-hour trial" |
| Trigion (Facilicom) | NL | DJI Matrice 4TD in drone boxes (eight for SBBF Flevoland, per Dronewatch); Barendrecht dronebox from Drone Flight Company | not named | Stichting Collectieve Bedrijventerreinbeveiliging Barendrecht (Vaanpark, Oct 2025); solar park De Griene Greide, Garyp (Nov 2025); Stichting Beveiliging Bedrijventerreinen Flevoland | control room in Rotterdam ("centrale uitkijkcentrum") | https://www.dronewatch.nl/2026/02/11/flevoland-krijgt-acht-droneboxen-voor-beveiliging-bedrijventerreinen/ : "De drones van het type DJI Matrice 4TD zijn uitgerust met onder meer warmtebeeldcamera's…"; https://www.facilicom.nl/trigion-beveiliging/nieuws/trigion-breidt-dronebewaking-uit-naar-zonnepark-friesland-0 : "Trigion zet autonome drones in die dagelijks tot 20 surveillancerondes uitvoeren."; https://droneflightcompany.com/drone-flight-company-ondersteunt-trigion-bij-dronebewaking-in-barendrecht/ : "Drone Flight Company levert de technologie achter de pilot met collectieve dronebewaking die Trigion deze maand is gestart op bedrijventerrein Vaanpark in Barendrecht." NestGen talk: https://www.youtube.com/watch?v=Om_yyoRYK28 "Drone Flight Company will share how drones patrol alongside human guards across Trigion's Benelux sites" |
| BauWatch | NL | automatic droneboxes (pilot, with Drone Flight Company) | not named | — | meldkamer with Live View | https://droneflightcompany.com/bauwatch-start-met-innovatieve-dronebox-pilot/ (8 Jan 2025): "Beveiligingsbedrijf BauWatch staat op het punt een innovatieve stap te zetten in de beveiligingssector met de inzet van automatische droneboxen." |
| Drone Flight Company (integrator for security firms) | NL | DJI Dock 2 (blog) | not named | Trigion, BauWatch | — | https://droneflightcompany.com/alles-wat-je-moet-weten-over-de-automatische-dronebox/ (3 Jun 2024): "Beveiliging op afstand? Dat kan met de nieuwste DJI Dock 2 dronebox." |
| LUGN Security | NL | "EU drone platform met docking station" (maker not named) | not named (team includes a software engineer) | NS (train yards, graffiti trial); partner programme for security firms; Intergarde (Maastricht) partnership per a LIOF search snippet, page blocked | LUGN Control Centre, Heerlen | https://www.dronewatch.nl/2026/10/02/ns-gaat-drones-inzetten-om-graffitispuiters-op-heterdaad-te-betrappen/ : "Bij de proef is LUGN Security betrokken."; https://lugnsecurity.com/voor-beveiligingsbedrijven/ : "24/7 drone-inzet EU drone platform met docking station op uw site"; https://lugnsecurity.com/over-lugn/ : "Wij beschikken over een generieke BVLOS-exploitatievergunning: NLD-OAT-067/03G." |
| DroneSecurity.nl (Drone Security, Rijswijk) | NL | DJI Dock 3; Skydio Dock; own STALICO Drone Hub housing (patent applied for) | Skydio Remote Ops named; "Dock, VMS/PSIM, alarmen" integrations | ports, solar parks, events (no client named) | PAC/VTC meldkamer (EN 50518) | https://dronesecurity.nl/gecertificeerde-drone-meldkamer/ : "Dock-systemen : DJI Dock 3 en Skydio Dock/Remote Ops (voor remote en routinematige missies)" |
| Drone Control Nederland | NL | drone-in-a-box (maker not named) | not named | — | alarm follow-up | https://droneflightcompany.com/dronebeveiliging-in-ontwikkeling-hoe-nieuwe-initiatieven-de-markt-in-beweging-brengen/ : "Hierbij staat een drone permanent op een locatie opgesteld in een dockingstation." |
| Zero Gravity Drone, with TMA | NL | autonomous alarm response (not named) | not named | Port of Amsterdam | — | NestGen talk https://www.youtube.com/watch?v=d9I6kG3RFDY : "Zero Gravity Drone and TMA will share how autonomous alarm response is supporting night-time security at the Port of Amsterdam" (zerogravitydrone.com returned an empty page) |
| G4S (with DroneDivision) | not stated | docked drones | not named | — | — | NestGen talk https://www.youtube.com/watch?v=_r42wKHVBXM : "G4S and DroneDivision will share how docked drones are modernizing security operations". Older: G4S distribution deal for Azur Drones Skeyetech, https://www.suasnews.com/2021/10/g4s-and-azur-drones-conclude-a-strategic-distribution-partnership-for-europe-middle-east-and-africa/ : "Via this agreement, G4S will market, install and maintain Skeyetech through its teams spread over 24 countries." |
| Ambos Security GmbH | DE | autonomous drone missions (not named) | Milestone XProtect | — | Milestone VMS alarms | NestGen talk https://www.youtube.com/watch?v=UCNQMsDDZAc : "Ambos Security and Milestone Systems will share how autonomous drone response runs directly inside Milestone's VMS". Its own site https://www.ambos-security.com/ now says: "Die Ambos Security GmbH wird ihren operativen Geschäftsbetrieb zum 31.10.2026 einstellen." |
| Groupe Protec | FR | air-gapped docked drones (not named) | not named | Chanel | — | NestGen talk https://www.youtube.com/watch?v=tO6gIEJrqOQ : "Groupe Protec will share how they automated on-site security response for Chanel using fully air-gapped docked drones" |
| AI View Group | IT | docked drones (not named) | not named | Italian railway construction zones | — | NestGen talk https://www.youtube.com/watch?v=qh2tfPaU5a4 : "AI View Group will share how docked drones are being used to guard railway construction zones across Italy at national scale" |
| EAMUS CORK SECURITY | FR | drone + ground patrol (2025 contract); Azur Drones Skeyetech (2019) | Skeyetech | Grand Port Maritime de Dunkerque | Genetec (2019) | https://ted.europa.eu/en/notice/82822-2025/xml : "notifié au titulaire EAMUS CORK SECURITY le 30/01/2025"; https://dronelife.com/2019/12/16/dronelife-exclusive-azur-drones-this-security-guard-is-on-duty-24-7-patrolling-dunkirk-port/ : "Eamus Cork Security chooses the autonomous UAV of Azur Drones integrated with Genetec to protect a Port Facility at the Grand Port Maritime of Dunkerque" |
| INTERSTAR Security Services and Technology | GR | drone guarding | not named | STASY (Athens metro); OSE (railways) | — | https://ted.europa.eu/en/notice/247853-2025/xml ; https://ted.europa.eu/en/notice/523266-2024/xml |
| Vanguard Security, with INTRACOM | GR | drone surveillance, 12,480 flight hours | not named | Municipality of Pylaia-Chortiatis | — | https://ted.europa.eu/en/notice/352045-2025/xml |
| Kötter Security | DE | drone surveillance (not named) | not named | — | KÖTTER control center | https://www.koetter.de/en/services/security/security-technology/drones-ground-robotics : "Monitoring of your site with professionally operated drones – optionally remotely via our KÖTTER control center or directly on your premises." |
| autosecure GmbH | DE | own hangar ("Control Unit (Hub/Hangar)"), maker not named | not named | Nord-Ostsee Automobile (video service, not drones) | autosecure control center | https://autosecure.net/en/drone-surveillance/ : "The drones are centrally controlled via the autosecure control center." |
| SRS Group / XO Drone (Srs Security AB) | SE | UAS pilots | not named | — | — | https://arbetsformedlingen.se/platsbanken/annonser/d0488446e53678a13df26685b4a2c93bfda58d69 |
| Avarn Security AB and seven other Swedish firms | SE | the framework they won includes "Drönare och fjärrpilot" | — | Swedish state agencies (Kammarkollegiet) | larmcentral in scope | https://ted.europa.eu/en/notice/746626-2026/xml |
| Securify AB (distributor, not a guarding firm) | SE | Azur Drones Skeyetech | Skeyetech | an oil and gas site near Copenhagen (not named) | — | https://www.securify.se/blog/news-2/azur-drones-authorized-in-northern-europe-55 |
| RCS Engineering (monitoring and telecom firm, not a guarding firm) | PL / EU | Dronehub | Dronehub with RCS breach-detection software | — | breach detection triggers the drones | https://dronelife.com/2021/03/19/drone-in-a-box-startup-dronehub-strikes-deal-with-property-security-firm/ : "RCS's breach detection software would trigger autonomous drones to respond to property invasion incidents" |

| CONDOR Gruppe / CONDOR IMS | DE | Nightingale Security Blackbird | Nightingale; now owns HHLA Sky, renamed CONDOR Sky (bought Nov 2026) | its own clients, and "Sicherheitsunternehmen ohne eigenes Drohnenmanagement" | VdS-certified alarm centre (NSL) in Essen; Honeywell SDK for alarm handover | https://www.bdsw.de/presse/mitglieder-pressemitteilungen/condor-gruppe-auf-6-vbg-forum-chancen-und-risiken-von-drohnen : "Integriert in den Workflow der eigenen Notruf- und Serviceleitstelle wird die Drohne nun sowohl zu automatisierten Routineflügen wie auch zur Intervention bei Alarmmeldungen eingesetzt."; https://www.git-sicherheit.de/news/sicherheit-aus-der-dritten-dimension-wie-eine-drohne-beim-perimeterschutz-hilft : "Der Typ Unmanned Aerial System (UAS) Blackbird, Marke Nightingale Security, einsetzbar bei Condor-Sicherheitslösungen"; https://www.bdsw.de/presse/mitglieder-pressemitteilungen/condor-gruppe-hhla-sky-wird-zu-condor-sky : "Die CONDOR Gruppe aus Essen übernimmt die Hamburger Plattform für automatisierten Drohnenbetrieb HHLA Sky" |
| Securitas and Prosegur | EU | not named | AirHub drone operations software | not named | not named | https://dronelife.com/2026/04/08/drone-operations-software-company-airhub-closes-e4-4m-series-a/ : "Organizations including Dubai Police, the Belgian Federal Police, Dutch Customs, Shell, Boskalis, ProRail, Prosegur, Securitas, and Portuguese Bombeiros already use the drone operations software." (says which firms use it, not for what) |
| Alert, with Dronebotics | NL | drone flown from the control room | not named | Parktrust (business parks De Groote Lindt and De Geer, Zwijndrecht) | control room | https://www.dronewatch.nl/2026/05/09/drone-inzet-leidt-tot-staandehouding-verdachte-op-bedrijventerrein-zwijndrecht/ : "In opdracht van beheerder Parktrust werken Alert en Dronebotics sinds kort samen bij de beveiliging van de bedrijventerreinen De Groote Lindt en De Geer in Zwijndrecht." |
| Dronebotics (drone operator) | NL | commercial drone box network | own dispatch software (name not given) | fire brigade pilot, Veenendaal | live feed to Meldkamer Midden-Nederland | https://www.dronewatch.nl/2026/06/22/brandweer-test-drone-inzet-via-bestaand-commercieel-droneboxnetwerk/ : "Via software wordt automatisch bepaald welke beschikbare drone het snelst bij een incident aanwezig kan zijn." |
| DB Sicherheit GmbH | DE | drones (UAS) | not named | Deutsche Bahn | not named | https://www.bdsw.de/images/veranstaltungen/2026/Programm_Drohnen-Fachtagung_2026_0827.pdf : "Betriebsleiter UAV / UAS, DB Sicherheit GmbH" |
| Unipart Security Solutions | GB | drone, model not named (2014) | not named | not named | not named | http://web.archive.org/web/20251215054707/https://professionalsecurity.co.uk/news/case-studies/drone-monitoring-in-oxford/ |
| FGH Security | GB | listed under the Drones category | not named | not named | not named | https://www.thesecurityevent.co.uk/exhibitors/fgh-security |

Not found: we could not identify a company called "Nimo" in drone security. nimo.se is Nimo IT AB, an IT consultancy ("Konsulter inom IT-infrastruktur och IT-management sedan 1992"). LUGN Security is Dutch (Heerlen), not Swedish.

Seen only in search snippets, pages not opened (do not use without opening): Bavak Security Group (NL) as a Skeyetech distributor (2020); Prosegur (ES) indoor drone with Avansig and Skysense (around 2018) and "más de 120 servicios de vigilancia con drones"; GPS Perimeter Systems (NL) flying DJI aircraft with its own Dutch software (Security Management NL, bot check); ESA Security Solutions (GR) partnership with ALTUS LSA (already noted in `source-map.md`).

### Firms that build or brand their own drone software or hardware

| Firm | What | Evidence |
| --- | --- | --- |
| Prosegur (ES) | own indoor navigation software for a patrol drone (2015) | search snippet only: "Prosegur ha desarrollado un software propio que permite a un drone una navegación autónoma en interiores" (https://www.reasonwhy.es/actualidad/tecnologia/prosegur-estrena-su-primer-dron-de-vigilancia-autonomo-2015-11-05, not opened) |
| DroneSecurity.nl (NL) | STALICO Drone Hub, a steel housing with a lift platform around a drone or dock | https://dronesecurity.nl/stalico-drone-hub/ : "De STALICO® Drone Hub beschermt de drone (met of zonder docking station), biedt een telescopisch liftplatform voor veilig opstijgen en landen, en huisvest voeding, communicatie en video-opslag." |
| LUGN Security (NL) | sells its service under its own name ("LUGN Dronesecurity") on an "EU drone platform"; the software is not named | https://lugnsecurity.com/voor-beveiligingsbedrijven/ |
| GPS Perimeter Systems (NL) | reportedly runs DJI aircraft with its own software | search snippet only (https://www.securitymanagement.nl/nieuw-automatisch-vliegende-dronebewaking/, bot check) |
| CONDOR Gruppe (DE) | bought HHLA Sky (Hamburg) and runs it as CONDOR Sky, a platform for automated drone operations it also offers to other security firms | https://www.bdsw.de/presse/mitglieder-pressemitteilungen/condor-gruppe-hhla-sky-wird-zu-condor-sky : "Mit CONDOR Sky gewinnen wir eine digitale Plattform, die Drohnen, Sensorik, Leitstelle und Einsatzkräfte miteinander verbindet." |
| Dronebotics (NL, operator) | its own dispatch software across a drone box network (no product name given) | https://www.dronewatch.nl/2026/06/22/brandweer-test-drone-inzet-via-bestaand-commercieel-droneboxnetwerk/ |

### Which competitor software showed up most

- **DJI's own stack** leads. DJI Dock 2 or Dock 3, or a DJI aircraft, is named for:
  - Securitas Spain
  - Corps Security
  - Mondialpol
  - Trigion (Matrice 4TD)
  - DroneSecurity.nl
  - Drone Flight Company, the integrator behind the Trigion and BauWatch pilots

  FlightHub 2 is named only for Mondialpol.
- **Azur Drones Skeyetech** is next, but only in older items: G4S distribution (2021), Eamus Cork Security at Dunkerque (2019) and Securify AB (2021).
- **AirHub**: Securitas and Prosegur are named as users (DroneLife, Apr 2026). The item does not say for what.
- **Nightingale Security**: CONDOR (Blackbird). **HHLA Sky** now belongs to CONDOR, so it is no longer a third-party competitor.
- **Skydio Dock / Remote Ops**: once (DroneSecurity.nl, as a supported option).
- **Dronehub**: once (RCS Engineering, 2021).
- **VMS and alarm links:** Milestone is the only VMS named with a firm in a current item (Ambos Security, NestGen talk). Genetec appears once, with Azur Drones at Eamus Cork (2019). Honeywell supplied an SDK for CONDOR's alarm handover.
- **Not seen:** no page we opened names DroneDeploy, Nokia Drone Networks, Percepto, Airobotics/Ondas, Hextronics, Heisha, Sunflower Labs, Asylon, Flock/Aerodome, DroneSense, Aloft, AirData, UgCS or Avisight with a European private security firm. Dedrone appears with G4S, but for counter-drone, not docks.
