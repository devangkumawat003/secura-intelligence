# Belgium: events and our accounts present (18 Nov 2026)

Method: [docs/research/method/events-research.md](../method/events-research.md). This extends the first pass of 3 Nov 2026 ([people-events.md](people-events.md), plan `~/.claude/plans/belgium-events-speakers-relationship-map.md`). Roster: `logs/events-2026-11-18/be-roster.json` (256 accounts, 370 current people). Load files and outputs: `logs/events-2026-11-18/be-events.json`, `be-events-2.json`, `be-load.txt`, `be-save.txt`, `be-picks-*.tsv`, `be-searches.txt`.

Every row below comes from a saved page (`source_item`, id prefix given). The loader checked each name, title and presence quote against the saved text; nothing was loaded that is not on its page.

## Totals in the database (Belgian accounts, all runs)

| | Count |
| --- | --- |
| Event series with a Belgian account present | 11 |
| Editions | 13 (7 new this run, 2 reused: Infopol Xpo 2026, Dronevision 2025) |
| Belgian accounts present (people or presences) | 31 |
| People at our accounts with an appearance | 42 (27 new contacts this run, 9 existing contacts linked) |
| Appearances | 50 (39 this run): speaker 35, panellist 11 (4 of them moderators), organiser 4 |
| Account presences | 13 (10 this run), all presenter |
| Pages saved this run | 14 (feed `research:be:events`; 3 PDFs first saved without text were saved again with local text extraction) |

## Events (one row per series)

| Event | Organiser | Cadence, usual month | City | Audience | Editions found | Saved pages |
| --- | --- | --- | --- | --- | --- | --- |
| Infopol Xpo (INFOPOL I XPO112) | Kortrijk Xpo; conference by Circle of Police Leadership | every 2 years, April | Kortrijk | police, fire, 112, civil protection, crisis planning | 2026 (28 to 30 Apr), 2028 expected | 6dba3750, b34b4ffa, 3fe07f03, 747b491b |
| Conférence nationale des Chefs de corps | Commission Permanente de la Police Locale (CPPL) | yearly, October | Middelkerke (2025) | all 178 local police chiefs, governors, ministry | 2025 (16 Oct) | 445c7514 (page text with its title), aa853011, 31509699 |
| DroneVision | Governor of the province of Liège | yearly, May | Liège (2025), Hermalle-sous-Argenteau (2026) | fire, police, EMS, civil protection, defence, planners | 2025 (20 May), 2026 (12 May) | 4561f8b8, 4db6a875, 5038aa71, 3bb55819 |
| Drones and security (ISMLLW study day) | Studiecentrum voor Militair Recht en Oorlogsrecht | yearly study day, March | Brussel | defence, police, justice, aviation | 2026 (19 Mar) | 81892578 |
| Fireforum Congres | Fireforum vzw | every 2 years, November | Antwerp | fire safety engineers, fire zones | 2024 (14 Nov), 2026 (17 Nov) | 4437a6a3, 7fafa966 (NL), 5cda6a81 (FR) |
| DroneHorizon | Port of Antwerp-Bruges, Port of Rotterdam, Hamburg Port Authority, DronePort Rotterdam, The Beacon | yearly, September | Antwerp (2026) | ports, drone industry, authorities | 2026 (15 Sep) | 5a38a685, ea89374d |
| Tien jaar UAS State Operator (PLOT) | PLOT Genk | one-off (10 years) | Genk | state drone pilots: police, fire, civil protection | 2026 (16 Oct) | 1bdc5b4d, f6ed8257 (first pass) |
| UAS Portfolio Workshop (NIST PSCR) | NIST PSCR | yearly, February | Gaithersburg (US) | US and international public safety | 2024 (7 to 8 Feb) | adbf0a38 |
| NestGen | Secura / FlytBase | yearly, September | online | drone autonomy users | 2026 | 390bc705, 6fa4d8cd (first pass) |
| World Police Summit | Dubai Police | yearly | Dubai | police leaders | 2025 | aad99ecb (first pass) |
| Missing Children Europe annual conference | Missing Children Europe | yearly | Brussels | police, NGOs | 2026 | first pass |

## Top events by our accounts present

1. **Infopol Xpo 2026**: 14 accounts. Presenters: Police zone VLAS (drone team demo), Brandweer Fluvia, Brandweerzone Midwest, Hulpverleningszone Westhoek, Hulpverleningszone 1, Civil Protection, Belgian Defence, Belgian Federal Police (railway police), 112 emergency centres, FPS Public Health, FPS Home Affairs (BE-Alert), Governor of West Flanders (Noodplanning). Speakers from the Federal Police, Police zone Antwerpen and Police zone Damme/Knokke-Heist.
2. **Conférence nationale des Chefs de corps 2025**: 10 accounts (police zones Westkust, Wavre, Brussel HOOFDSTAD Elsene, Brussel Noord, Deinze-Zulte-Lievegem, Voorkempen; Federal Police; governors of Antwerp and West Flanders; FPS Home Affairs).
3. **DroneVision 2025** and **DroneVision 2026**: 4 accounts each (Civil Protection, fire zones Liège 2 IILE-SRI and VHP, Governor of Liège; then Federal Police, Belgian Defence, DG EPI, Civil Protection).
4. **Fireforum Congres 2026** and **Tien jaar UAS State Operator 2026**: 3 accounts each.

## Our accounts at events (this run)

| Account | Person | Title (page words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Belgian Federal Police | Eric Snoeck | Commissaris-generaal | Infopol Xpo 2026 | speaker | b34b4ffa |
| Belgian Federal Police | Eric Snoeck | commissaire général | Conférence nationale des Chefs de corps 2025 | speaker (strategic plan) | 445c7514 |
| Belgian Federal Police | Anke Stakenborg | HCP – DTO FedPol | Infopol Xpo 2026 | speaker (digital transformation) | b34b4ffa |
| Belgian Federal Police | Kris Verlaenen | Conseiller stratégique opérations, DGA | DroneVision 2026 | speaker (police enforcement of drone law) | 4561f8b8 |
| Belgian Federal Police | Kris Verlaenen | same | Drones and security 2026 | speaker (drones and police action) | 81892578 |
| Belgian Federal Police | Giovanni Anzalone | DCA Liège, Dirops | DroneVision 2026 | speaker (drone sighting and reporting) | 4561f8b8 |
| Police zone Antwerpen (5345) | Jeroen Eggermont | PZA | Infopol Xpo 2026 | speaker (FOCUS) | b34b4ffa |
| Police zone Damme/Knokke-Heist (5446) | Steve Desmet | Korpschef | Infopol Xpo 2026 | speaker (technology-led policing) | b34b4ffa |
| Police zone Damme/Knokke-Heist (5446) | Philippe Vandierendonck | 1CP | Infopol Xpo 2026 | speaker (technology-led policing) | b34b4ffa |
| Governor of the province of West Flanders | Carl Decaluwé | Gouverneur van West-Vlaanderen | Infopol Xpo 2026 | speaker (opening) | b34b4ffa |
| Governor of the province of West Flanders | Carl Decaluwé (De Caluwé on the page) | gouverneur | Conférence nationale des Chefs de corps 2025 | panellist | 445c7514 |
| Governor of the province of Antwerp | Cathy Berx | gouverneure de la province d'Anvers | Conférence nationale des Chefs de corps 2025 | panellist | 445c7514 |
| Police zone Westkust (5461) | Nicholas Paelinck | Chef de corps; Président CPPL | Conférence nationale des Chefs de corps 2025 | organiser | 445c7514, 31509699 |
| Police zone Wavre (5271) | Bernard De Maertelaere | chef de corps | Conférence nationale des Chefs de corps 2025 | speaker (funding norm) | 445c7514 |
| Police zone Brussel HOOFDSTAD Elsene (5339) | Hans Hillewaert | conseiller financier | Conférence nationale des Chefs de corps 2025 | speaker (funding norm) | 445c7514 |
| Police zone Brussel HOOFDSTAD Elsene (5339) | Michel Goovaerts | Chef de corps | Conférence nationale des Chefs de corps 2025 | speaker (conclusion) | 445c7514 |
| Police zone Deinze-Zulte-Lievegem (5911) | Benny Van Wabeke | Chef de corps | Conférence nationale des Chefs de corps 2025 | panellist (zone mergers) | 445c7514 |
| Police zone Brussel Noord (5344) | Olivier Slosse | Chef de corps | Conférence nationale des Chefs de corps 2025 | panellist (zone mergers) | 445c7514 |
| Police zone Voorkempen (5355) | Geert Smet | Chef de corps | Conférence nationale des Chefs de corps 2025 | panellist (moderator) | 445c7514 |
| Federal Public Service Home Affairs | Veerle Van Crombrugge | DG Sécurité et Prévention | Conférence nationale des Chefs de corps 2025 | panellist | 445c7514 |
| Civil Protection | Nicolas Tuts | Chef d'unité | DroneVision 2026 | panellist (moderator, Vision et applications) | 4561f8b8 |
| Belgian Defence | Vincent Jacques-Houssa | Commandant militaire de la province de Liège | DroneVision 2026 | speaker | 4561f8b8 |
| Belgian Defence | Alexandre Papy | Professeur, Ecole Royale Militaire | DroneVision 2026 | panellist (moderator, conclusion) | 4561f8b8 |
| Belgian Defence | Michel Van Strythem | Chief Innovation Defence | Drones and security 2026 | speaker (keynote) | 81892578 |
| Belgian Defence | Maxime Jeanmart, Adrien Van Kan, Justine Dhoore | DG Jur | Drones and security 2026 | speakers (C-UAS law) | 81892578 |
| Directorate-General Penitentiary Institutions (DG EPI) | Alexandre Gillet | Attaché Sécurité Intégrale | DroneVision 2026 | speaker (drones over prisons) | 4561f8b8 |
| Governor of the province of Liège | Hervé Jamar | Gouverneur | DroneVision 2025 | organiser | 5038aa71 |
| Zone de Secours Vesdre-Hoëgne & Plateau | Quentin Grégoire | Commandant de la Zone de Secours 4 | DroneVision 2025 | speaker (press conference) | 5038aa71 |
| Brandweerzone Rivierenland | Danny Claes | (no title on the page) | Fireforum Congres 2026 | speaker (Erfgoed onder vuur) | 7fafa966 |
| Brussels Fire Brigade | Nicolas Jalet | (no title) | Fireforum Congres 2026 | speaker (fire prevention in emergency shelters) | 7fafa966 |
| Zone de secours Liège Zone 2 IILE-SRI | Stéphane Latour | (no title) | Fireforum Congres 2026 | speaker (Kennedy tower fire analysis) | 5cda6a81 |
| Brandweerzone Midwest | Christian Gryspeert | (no title) | Fireforum Congres 2024 | speaker (Sheraton fire lessons) | 4437a6a3 |
| National Crisis Centre (NCCN) | Bert Hertenweg | (no title) | Fireforum Congres 2024 | speaker | 4437a6a3 |
| Port of Antwerp-Bruges | Niels Vanlaer | Harbour Master | DroneHorizon 2026 | speaker | ea89374d |
| Port of Antwerp-Bruges | Erwin Verstraelen | VP Innovation | DroneHorizon 2026 | speaker | ea89374d |
| Police zone CARMA (5909) | Bart Ramaekers | Superintendent | UAS Portfolio Workshop 2024 (NIST PSCR) | speaker (CARMA drone-in-a-box proof of concept, Genk) | adbf0a38 |
| Police zone CARMA (5909) | Peter Monnens | Inspector | UAS Portfolio Workshop 2024 (NIST PSCR) | speaker | adbf0a38 |

Account presences at Infopol Xpo 2026 (role presenter, quote from page 6dba3750): Brandweerzone Midwest (MULTI MKO), Hulpverleningszone Westhoek (CP-OPS), Civil Protection (CBRN), Belgian Defence (DOVO), Hulpverleningszone 1 (blusrobot demo), 112 emergency centres (Noodcentrale 112), Belgian Federal Police (railway police), FPS Public Health (MIP), Governor of West Flanders (Noodplanning West-Vlaanderen, crisis exercise), FPS Home Affairs (BE-Alert). Police zone VLAS and Brandweer Fluvia were loaded in the first pass.

Drone relevance: the DJI-dock and drone-programme voices are Ramaekers and Monnens (CARMA), Tuts (Civil Protection), Verlaenen (Federal Police drone policy), VLAS (drone team demo at Infopol) and De Ridder (Westkust, NestGen). The Chefs de corps conference is the one place where the decision makers of many local zones meet each year.

## Not found

- **Events checked with no account of ours named:** Brandweercongres 2026 (WOBRA Zedelgem, 9 to 10 Oct; sold out, no speaker names published), EU Drone Summit 2026 (Brussels, 9 to 10 Nov), BEDEX 2026 (Brussels Expo, 12 to 14 Mar; only ministers named), Benelux Drone Frontier (Antwerp, 14 Sep 2026; "Gen. Godefridis" without a first name), Police Summit 2025 (Milestone, Brussels, 17 Sep 2025; the saved page lacks the agenda tab), Port of the Future: no fire or police speakers, GPEC 2026 drone forum, FEU Leadership Conference at Interschutz 2026, Security Essen drone conference 2026, EENA 2026, DRONERESPONDERS Europe 2025, IEDO 2024 (Peter Monnens listed as "Netherlands Dutch Police", so not loaded), World Police Summit 2026 speakers (no Belgian), Municipalia 2026, InnoTech Expo (NL).
- **Not loaded for lack of agency or name on the page:** Dominique Debrauwere at the cross-border policing conference 2024 (page says "from Belgium", no zone); DroneVision 2025 panel names Olivier Marichal and Vincent Jacques-Houssa without their agency; Emmanuel Belaire at Fireforum 2026 (agency split across columns in both PDFs); Jean-Marc Demelenne at the Fastes de la police 2024 (own ceremony, not a market event).
- **People searched with no event found:** 18 reverse searches covering 35 roster people (Muyters, Rasschaert, Mouchaers, Rotty, Pirard, Beaupère, Maillet, Van Looy, Paelinck, Hochepied, Caestecker, Van Zele, Dorme, Bollen, Grégoire, Wergifosse, Filippi, Ramaekers, De Ridder, Venneman, Bertholome, Samyn, Merckx, Klys, Lemkens, Thoelen, Coumans, Van Loock, Schaeken, Liekens, Balcaen, Boodts and others). The search engine is weak on Belgian names; most hits came from programme pages, not from name searches. The 175 people left from 3 Nov were covered only in part (the senior and drone roles); dispatchers, buyers and ICT staff were not searched.

## Competitors and vendors exhibiting

- Infopol Xpo 2026: Axon (live demo, all three days), Equans (Drone in the box demo for public safety), FN Herstal; DroneLand (DJI dealer, NL) exhibited (b312c58f).
- DroneHorizon 2026: Dedrone / Axon Fusus (Jürgen Wirtgen, Sebastian Cassis) as speakers.
- DroneVision 2025: Citymesh (SENSE), Helicus, Skeydrone; DroneVision 2026: Skeyes, Pôle Mecatech / Agoria.

## Manual sources (could not fetch)

- police.be and politie.be PDFs refuse plain downloads: Federal Police annual report 2025, PZ Westkust annual report 2025. The police.be/5806 news pages were saved through our fetcher.
- Milipol "French Security Days 2025" (Franco-Belgian mission): HTTP 403; our fetcher landed on the Milipol Qatar daily instead (cdc64766, not used).
- Milestone Police Summit 2025 agenda (names Pascale Philips, Police Zone Antwerp): the agenda is a JavaScript tab; the saved text lacks it.
- Policing & Security study days (Cloudflare captcha), Brandweercongres programme (ticketing page only), Global Shield Network conference at PZ Antwerpen and Europol Cybercrime Conference 2026 (only LinkedIn posts), CFLW Live 2026 speaker list.

## Searches run

64 web searches and about 25 page opens (list in `logs/events-2026-11-18/be-searches.txt`): Dutch 30, French 14, English 19, German 1. Plus 4 NestGen registration queries (no new Belgian registrants beyond De Ridder and Ramaekers).
