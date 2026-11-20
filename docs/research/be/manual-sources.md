# Belgium: sources the tools could not fetch (for the owner)

How to add one: open the page, copy the text (or download the file), then in the app use **Add source › Pasted text** (or **Upload file**), with the address as "where it came from". The reader then proposes from it like any page.

| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | Flemish Parliament written question 74 (2025-2026): https://www.vlaamsparlement.be/parlementaire-documenten/schriftelijke-vragen/1949157 | HTTP 403 | Drones for fire/rescue zones |
| 2 | Flemish Parliament topical question 61 (2026-2027): https://www.vlaamsparlement.be/nl/parlementaire-documenten/vragen-en-interpellaties/2084791 | HTTP 403 | Drones (check topic) |
| 3 | Chamber Q&A 55-1750 and 55-1594 on Stradalex (Dekamer copies were saved where they exist) | robots.txt refuses | Drones for local rescue zones / police |
| 4 | COC report DIO24010: https://www.controleorgaan.be/files/DIO24010_Public_N_00129375.pdf | PDF render timed out | Supervisory report on police drone use |
| 5 | FPS Finance drone tender spec: https://financien.belgium.be/sites/default/files/bestek%20drone%20open%20procedure.pdf | PDF render timed out | Customs/finance drone purchase |
| 6 | HLN: Brandweer Vlaams-Brabant West drones; HLN Poperinge fire drone | Paywall / JavaScript | Fire drone programmes |
| 7 | De Morgen: Federale politie investeert in hoogtechnologische drones | Paywall | Federal Police drone purchase |
| 8 | Policing & Security study day "Drones in policing" (policingandsecurity.be) | Cloudflare check | Speakers (event) |
| 9 | Facebook posts and videos: Politie Westkust (drone-in-a-box test), ZP La Mazerine, Zone Dinaphi, Ville de Wavre, Politie Rivierenland, ZS VHP, Politiezone Buggenhout-Lebbeke (council approved drone), Brandweer Roeselare (drone from barracks roof), Politie CARMA / Port of Limburg, RTBF Namur (first in province) | Facebook is not collected | Which zones fly, docks, dates |
| 10 | LinkedIn (all) | Never collected automatically (NFR-6). Owner exception 4 Nov 2026: shortlist profiles' posts and comments read via Claude in Chrome in the owner's browser; log in `logs/be-linkedin-activity.md` | Drone leads, pilots, posts |
| 11 | **BOSA e-Procurement** (publicprocurement.be): Belgian tenders below the EU limit | Its data feed answers 403; notices are not indexed by search engines | Search "drone", "drone-in-a-box", "RPAS" by hand, or ask BOSA for API access (then we connect it like TED) |
| 12 | Aerial Solutions "Referenties": https://www.aerialsolutions.be/referenties/ | Page needs JavaScript; saved text is empty | Named police/fire customers (they supplied CARMA's DJI Dock) |
| 13 | Dronestars case studies: https://test.dronestars.nl/casussen | HTTP 503, no archived copy | Belgian public-safety cases (counter-drone, command vehicle) |
| 14 | HLN "Ingelmunster krijgt dronehaven voor brandweerinterventies"; HLN Arro Ieper drones; HLN Balen-Dessel-Mol; HLN Lokeren drone operators; HLN Turnhout "politieraad zet licht op groen voor drone-team" | Paywall / JavaScript, no archived copy | Dock and drone-team details |
| 15 | Nieuwsblad "Nieuwe drone van brandweer in Blankenberge…"; De Morgen Federal Police drones | 403 / paywall | Fire drone; federal fleet |
| 16 | Zone council PDF Dinaphi 22 May 2026: https://zsdinaphi.be/wp-content/uploads/2026/09/LD-conseil-2026-05-22.pdf; zone 5915 and 5452 council PDFs; Voeren council minutes 23 Jun 2022 | PDF render timed out | Drone purchase details |
| 17 | Bree police council agendas (CARMA), e.g. 15 Jun 2023 and 18 Sep 2025 | robots.txt refuses | CARMA drone items |
| 18 | DJI Enterprise dealer map (dji.com/where-to-buy) | Interactive map, no text | Done by hand by the owner on 3 Nov 2026 (7 Enterprise dealers) |
| 19 | **Small drone buys (< €30k), 3 Nov 2026.** DINAPHI college 22 May and 12 Jun 2026 (award to Drone Depot, €15,226.01 excl. VAT): https://zsdinaphi.be/wp-content/uploads/2026/09/LD-college-2026-05-22.pdf, https://zsdinaphi.be/wp-content/uploads/2026/09/LD-college-2026-06-12.pdf; DINAPHI council 10 Dec 2021 "Achat de trois drones" (old address 404) | PDF; Firecrawl out of credits; no Wayback copy | Accepted-invoice drone buys; Citymesh refusal |
| 20 | Police council PDFs: 5419 (22 Feb 2024), 5401 (23 Oct and 1 Dec 2025), 5396 (26 Mar 2024), 5445 (26 Nov 2024), 5962 (26 Mar 2025), 5267 (7 Oct 2025), 5342 (3 Nov 2025), 5316 (7 Nov 2023), 5341 (21 Oct 2024), 5313 (8 Oct 2025, Lesse et Lhomme M4TD), PolBru PV 16 Dec 2025 (DIAB pilot), CARMA 16 Nov 2023 (lokalepolitie.be) | PDF; Firecrawl out of credits | "aanvaarde factuur / facture acceptée" drone items |
| 21 | Full Flemish decisions (Lokaal Beslist has titles only): Voeren (23 Jun 2022, 18 Aug 2022, 11 Dec 2025 drone C1), Middelkerke (18 Feb and 27 May 2025), Blankenberge (21 Sep 2021) on lblod.<town>.be; Beersel, Riemst, Wemmel (DJI) on meetingburger.net; Halle and Leuven (police zone drones 2024–25) | lblod hosts show a firewall certificate on this network; meetingburger times out; Halle/Leuven publication address unknown | Amount, procedure, supplier |
| 22 | Fire zone decision lists: Brandweer Westhoek (firewall blocks), Brandweer Zone Antwerpen (JavaScript), Rivierenland, Oost-Limburg, Taxandria, Rand | Blocked / no public index | Drone and dock decisions |
| 23 | HLN drone articles: Vilvoorde/Machelen, Zottegem, Oostende, Eeklo/Kaprijke/Sint-Laureins, Geraardsbergen, Dendermonde, Bornem, Sint-Truiden; Nieuwsblad Sint-Niklaas, Kaprijke, Gent, Brugge, Nazareth-De Pinte (€18,000, body paywalled); GVA Rivierenland fire, Klein-Brabant | JavaScript / 403 / paywall | Small drone purchase amounts |
| 24 | BOSA publication workspace for the prison Drone-in-a-Box tender: https://www.publicprocurement.be/publication-workspaces/b4d8776e-92db-498b-986b-4fd9d971a444/documents | JavaScript app, no public API | Specification: number of docks, sites, estimated value; later the award |
| 25 | Chamber written question by Annick Lambrecht on Bruges prison (2026) and its answer | Not found on lachambre.be by search; Stradalex refuses robots | Pilot site, supplier, start date |
| 26 | Stradalex Q&A 55-680 (drone incidents in prisons; Hasselt pilot of two systems) | robots.txt refuses | Detection pilot (counter-drone, context) |
| 27 | Royal decree 23 Jan 2012 (defence/security placement) and royal decree 18 Jun 2017 (special sectors) | Not fetched (budget) | Their thresholds |
| 28 | Flemish Parliament written question "Kust - Inzet van drones": https://docs.vlaamsparlement.be/pfile?id=2355435 | HTTP 500 | Coastal drone use (MDK / coast) |
| 29 | HLN "Reddingsseizoen aan Belgische kust officieel geopend: geen drones…" | JavaScript / paywall, no Wayback copy | Why the coast has no lifeguard drones |
| 30 | provincieantwerpen.be, west-vlaanderen.be governor pages | HTTP 403 (proved through other pages) | — |
| 31 | FPS Interior organigram PDF (binnenlandse-zaken.fgov.be …/organogramtekst.pdf) | HTTP 400 | Exact name of the governors' federal services |
| 32 | safe.brussels pages for the Brussels high official | our fetch failed; Firecrawl home page only | Exact native name for a Brussels row |
| 33 | IKWV board decision lists and statutes (ikwv.be, Wix site) | links need JavaScript | Drone decisions, full legal name |
| 34 | Nieuwsblad "Kustwacht zet voor het eerst drones in boven Noordzee" | not tried (paywall expected) | Same MDK/EMSA flights |
| 35 | Mercell / Cobrief: Fluxys "Aerial Monitoring of High Pressure Gas Transmission Pipelines" | JavaScript; Firecrawl "SCRAPE_ALL_ENGINES_FAILED" | Annex H (scope): whether drones are allowed. TED copy saved (3ba60d74) |
| 36 | infrabel.be/nl/drones, infrabel.be/en/privacy/cameras | Saved text is the site's "An error occured" page | Drone use and sites |
| 37 | 7sur7: "Infrabel veut déployer des drones…" (1 Apr 2026) | JavaScript, no Wayback copy | Fleet numbers |
| 38 | portofantwerpbruges.com/en/flying-port-area | JavaScript, no Wayback copy | Port drone rules |
| 39 | HLN: "Havenbaas wil bescherming tegen drones in Gent opdrijven" (18 Sep 2026) | JavaScript, no Wayback copy | North Sea Port counter-drone plans (not DFR) |
| 40 | safe.brussels/nl/technologische-ondersteuning | Timed out | Dutch text of the drone support page (French saved) |
| 41 | Ownership pages: Elia (Publi-T), Fluxys (Publigas), ORES, Aquafin, Brussels Airport Company, Port of Limburg, LEM/LOM airports | Pages missing or not answering a plain fetch | Shareholders, to decide whether these count as public bodies |
| 42 | HLN 4 Feb 2022 "Drone gaat bruggen inspecteren" (Vlaamse Waterweg) | Not tried (paywall site) | Contractor and date |
| 43 | Events run 18 Nov 2026: Federal Police annual report 2025 (police.be PDF) and PZ Westkust annual report 2025 (politie.be/5461 PDF) | plain download returns an HTML block page | Events attended, drone programme |
| 44 | Milipol "French Security Days 2025" (Franco-Belgian mission, names a Federal Police first advisor) | HTTP 403; our fetcher landed on the Milipol Qatar daily | Belgian delegation names |
| 45 | Milestone "Police Summit 2025" agenda tab (Pascale Philips, Police Zone Antwerp, speaker) | JavaScript tab, not in the saved text | Speaker row for PZ Antwerpen |
| 46 | Global Shield Network conference (PZ Antwerpen host), Europol Cybercrime Conference 2026, CFLW Live 2026 | only LinkedIn posts found | Speakers from PZ Antwerpen and Federal Police |
| 47 | Brandweercongres 2026 (WOBRA Zedelgem) programme | ticketing page only, no names | Speakers and workshop leads from fire zones |
| 48 | ASTRID User Days 2025 / Critical Communications World 2025 programme (critical-communications-world.com) and BEDEX exhibitor list (bedex.brussels exhibitor search) | CCW programme in an event app; BEDEX exhibitor search shows the 2027 list with no year per stand | Police zone and fire zone speakers at AUD 2025; whether Belgian Defence and Federal Police had stands at BEDEX 2026 (packet-b, 19 Nov 2026) |
