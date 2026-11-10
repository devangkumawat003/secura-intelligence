# Belgium: drone and dock evidence per agency (wave 1, 3 Nov 2026)

Built from the database (`scripts/research/export-be.mts`, read-only). Every row comes from pages saved in the app. Numbers are **AI suggestions waiting for review** unless marked *official record*. Nothing here is Proven until you accept it on the account's Review page.

## Coverage
| | Agencies in the universe | With any evidence | With a drone signal | With dock evidence |
| --- | --- | --- | --- | --- |
| Police zones + Federal Police | 176 | 102 | 82 | 9 |
| Fire and rescue zones | 35 | 25 | 24 | 8 |
| Total police and fire | 211 | 127 | 106 | 17 |
| Other public authorities (added 3 Nov 2026, `other-authorities.md`) | 42 | 16 | 14 | 3 (prisons tender, Port of Antwerp-Bruges, FPS Health tender) |

- **Sources:** 1,857 pages; 2,637 AI suggestions (export of 3 Nov 2026, after the other-authorities pass). For the other public authorities, "with dock evidence" counts only docks a page names; the 4 dock suggestions on their accounts are plain drones and wait to be rejected.
- **Waiting in Match review:** 157 more agency names, parked until a person links them.
- **How evidence reaches an account:** pages are tied to it directly, by a name you linked, or by a name match the export made (agencies whose evidence came only through a name match show "name match").

## Docks in Belgium: what the records show

| Agency | What | Vendor | Strength | Buying step proven | Source (saved) |
| --- | --- | --- | --- | --- | --- |
| **PZ CARMA** (Genk) | 2nd dronebox on H. Essers' roof, Port of Limburg | **DJI Dock** | **Official record** | Police college award, 1 Mar 2024, **Aerialsolutions**, €10,460.90 | CARMA council agenda (Mar 2024); HBVL `1dddb9b2` |
| PZ CARMA | 1st dronebox on the main police station roof; a fully automatic drone flies to big fires | Citymesh (Safety Drone) | Press + council | Genk council permission for the "Safety-Drone project" (31 Jan 2023) | Genk decision (Lokaal Beslist); HBVL; Noord-Limburg team `9dabc72c` |
| **PZ Sint-Truiden – Gingelom – Nieuwerkerken** | New **DJI Matrice 4TD** (the Dock 3 model) | **DJI** (dock implied) | Press | Bought via **DroneLand** (2026) | `70277875` |
| **PZ Westkust** | Drone-in-a-box test in the dunes, with the other coast zones, PZ Antwerpen and PZ Brussels | Not stated (software: **FlytBase**) | Press + FlytBase case | Pilot (Jul 2026) | VRT, TRT, FlytBase `e9392a4e` |
| **PZ Antwerpen** | Tender "First response drone-in-a-box solution" | Open tender | **Official record** | Tender via AG Digipolis (Feb 2026) | TED + evergabe `a1ebd376` |
| **PZ Brussels-Capital-Ixelles** | Rental of a **DIAB network** + flight system (framework, 2 lots) | Open tender (skeyes, SkeyDrone and Citymesh support its drones) | **Official record** | TED notice (Jun 2026) | TED; skeyes `fab87544` |
| PZ Dendermonde | Drone-in-a-box pilot | Not stated | Zone's own site | Pilot (2026) | `61756032` |
| PZ Brasschaat | Drone-in-a-box pilot | Not stated | Zone's own site | Pilot (Sep 2024) | `d29c1265` |
| DG EPI / SPF Justice (prisons) | Drone-in-a-Box services, one year renewable once; pilot sites Haren and Antwerp (press) | Open tender, **no award on TED** (3 Nov 2026) | **Official record** | TED 629245-2025 and 5 earlier versions (Aug–Sep 2025) | TED `b6c29761` |
| FPS Health (marine environment) | Offshore eVTOL drone + "an offshore-deployable drone docking station (also known as a 'drone-in-a-box')" | Open tender, no award yet | **Official record** | TED 212536-2026 (27 Mar 2026), corrigendum 236261-2026 | TED `f26581f7` |
| Infrabel (no account yet, S-local-28) | "installations fixes de type Drone-in-a-Box sur des sites stratégiques"; about 30 sites + 10 mobile drones by 2027–2028 | Not named; dedicated 5-year tender planned | Parliament answer + trade press | Intent | Chamber 56-1118 `04dc88c3`; `df9cf922` |
| Port of Antwerp-Bruges | D-Hive drone-in-a-box network, "Six autonomous drones", since 2023; contract ending | **DroneMatrix** (competitor) | **Official record** + press release | Deployed; new drone-as-a-service framework tendered 2026, no award yet | TED 426265-2026 `03dfc5da`; `197d98bf` |
| Elia (not included: ownership) | 5G antenna and docking station near one substation | **Citymesh** | Company page | Pilot (ended) | `a97c32b4` |
| Fire **Fluvia** (Kortrijk) | Drone-in-a-box network, extended (Imog site Moen, Dec 2025) | Citymesh | Press + council | Waregem council: location for the docking station (Apr 2024) | Waregem decision; Nieuwsblad `efdda7be` |
| Fire **Zuid-West Limburg** | Autonomous intervention drone at DronePort Sint-Truiden, 70 missions; drone on the Runkst sports hall roof | Citymesh ("Safety Drone Shield") | Press + council | Hasselt council: use agreement (28 Jan 2025) | VRT `dc8bcfc0`; Hasselt decision |
| Fire **Oost-Limburg** | Safety drone on a roof in Genk (since 2022) | Citymesh | Press | — | VRT / Dronewatch |
| Fire **Midwest** | Drone port (dronehaven) in Ingelmunster | Citymesh | Press + council | Ingelmunster council: Citymesh agreement (Jan 2025); zone council: Safety Drones agreement | KennisWest; Ardooie zone-council PDF |
| Fire **Westhoek** | Drone-in-a-box on the Poperinge fire station roof | Citymesh | Council | Poperinge college approval in principle (13 Oct 2025); council agreement (27 Oct 2025) | Lokaal Beslist |
| Fire **Vlaams-Brabant West** | Drone sent automatically on emergency calls | Citymesh | Press | — | HLN (Wayback copy) `5a90af93` |
| Fire **Hainaut-Centre** | 3 take-off stations near Frameries, a 4th coming | **Citymesh**; **paid by the Ministry of Interior** under a convention, later to be charged to the zones | Press | Convention with the ministry | DH `2f3a807c` |
| Fire Zone 1 | Citymesh Safety Drones agreement **ended** (zone council 29 Jun 2026); a "superdrone" stopped as too costly | Citymesh | **Official record** | Zone council | Zone 1 decisions; KW `82103ecc` |
| Fire Noord-Limburg | Drone-in-a-box systems (about 7 km over 4G) planned from 2026 | Not stated | Press | Plan | Dronewatch `1bdc5b4d` |

**Citymesh network (Nokia):** 70 drone boxes planned nationwide for emergency services (Dronewatch, Mar 2023). Citymesh pays for "a Safety Drone (2 per rescue zone) and a docking station" and supplies staff and technology (zone-council decision via Ardooie). At Hainaut-Centre the Ministry of Interior pays today; later the zones will.

### DJI Docks, the count so far
| | Count | Agencies |
| --- | --- | --- |
| **Proven by an official record** | **1** | CARMA (DJI Dock, police college 1 Mar 2024) |
| **Probably a DJI Dock** | 2 | Sint-Truiden (Matrice 4TD, the Dock 3 drone); Westkust (FlytBase software, vendor not stated) |
| **Dock, vendor not stated** | 4 | Dendermonde, Brasschaat (pilots); Antwerp and Brussels-Ixelles (open tenders) |
| **Other public authorities, vendor not stated** | 2 tenders + 1 plan | Prisons (DG EPI), FPS Health offshore dock (tenders); Infrabel (plan) |
| **Competitor docks: DroneMatrix** | 1 | Port of Antwerp-Bruges (D-Hive, 6 drones; re-tender 2026) |
| **Competitor docks (Citymesh / Nokia)** | 8 agencies | CARMA (first box), Fluvia, Zuid-West Limburg, Oost-Limburg, Midwest, Westhoek, Vlaams-Brabant West, Hainaut-Centre (Zone 1 ended) |

For sales:
- **DJI Docks enter as small "proofs of concept" under the €30,000 invoice limit.** CARMA's was €10,460.90, awarded by the police college; it doesn't appear on TED.
- **Antwerp and Brussels are now tendering for DIAB networks.** These are the two biggest open dock buys in Belgium.
- **Citymesh's free-to-the-zone model is being tested:** Zone 1 ended it, and Hainaut-Centre's costs will move from the ministry to the zones. Those are switching windows.

## Every agency with evidence
Sorted by dock evidence, then by number of pages. "Stages" are AI suggestions (Intent / Pilot / Procurement / Deployed / Expanded / Ended) and need review.

| Agency | Pages | Dock evidence | Vendors named | Suppliers named | Stages suggested (count) | Pending review |
| --- | --- | --- | --- | --- | --- | --- |
| Police zone CARMA (5909) | 32 | 7 | DJI, Citymesh/Nokia | DroneLand, Aerialsolutions | deployed 15, intent 14, procurement 5, pilot 3 | 34 |
| Police zone Brussel HOOFDSTAD Elsene (5339) | 18 | 7 | Citymesh/Nokia |  | pilot 10, procurement 6, intent 3, deployed 1, ended 1 | 18 |
| Police zone Westkust (5461) | 15 | 7 |  |  | pilot 11, intent 2, deployed 2 | 7 |
| Police zone Antwerpen (5345) | 36 | 6 |  |  | procurement 18, pilot 7, deployed 5, intent 3, ended 1 | 53 |
| Federal Public Service Justice | 12 | 6 |  |  | procurement 11 | 35 |
| Brandweer Fluvia | 11 | 6 | Citymesh/Nokia |  | deployed 5, expanded 3, pilot 2, intent 2 | 4 |
| Hulpverleningszone Zuid-West Limburg | 11 | 4 | Citymesh/Nokia |  | intent 3, pilot 2, deployed 1, procurement 1 | 4 |
| Brandweerzone Oost-Limburg | 9 | 4 | Citymesh/Nokia |  | deployed 5, ended 1, pilot 1 | 2 |
| Police zone Dendermonde (5443) | 23 | 2 |  |  | pilot 3, intent 1 | 2 |
| Police zone Brasschaat (5352) | 5 | 2 |  |  | intent 2, pilot 1 | 1 |
| Police zone Vilvoorde-Machelen (5411) | 4 | 2 | DJI |  | procurement 3, intent 2, deployed 1 | 7 |
| Zone de Secours Hainaut Centre | 3 | 2 |  |  | deployed 2, procurement 1 | 1 |
| Brandweerzone Midwest | 3 | 2 | Citymesh/Nokia |  | intent 2, pilot 1 | 0 |
| Hulpverleningszone Noord-Limburg | 10 | 1 |  |  | deployed 8, intent 1, procurement 1 | 4 |
| Brandweerzone Vlaams-Brabant West | 6 | 1 | Citymesh/Nokia |  | pilot 4, deployed 2 | 5 |
| Hulpverleningszone Westhoek | 2 | 1 |  |  | deployed 1, intent 1 | 4 |
| Police zone Sint-Truiden - Gingelom - Nieuwerkerken (5376) | 2 | 1 | DJI | DroneLand | deployed 2, procurement 2 | 4 |
| Belgian Federal Police | 33 |  | DJI |  | deployed 25, intent 4, pilot 2, procurement 1 | 43 |
| Police zone Gent (5415) | 27 |  |  |  | intent 14, deployed 8, procurement 2, pilot 1 | 33 |
| Police zone Lesse et Lhomme (5313) | 26 |  |  |  | deployed 23, intent 2, procurement 1 | 42 |
| Police zone Nivelles-Genappe (5267) | 14 |  |  |  | deployed 5, intent 2, procurement 2 | 8 |
| Police zone Noorderkempen (5363) | 14 |  |  |  | intent 7, procurement 3, deployed 3 | 13 |
| Police zone Zottegem Herzele Sint-Lievens-Houtem (5429) | 13 |  |  |  | deployed 5, intent 3 | 6 |
| Police zone Limburg Regio Hoofdstad (5907) | 13 |  |  | DroneLand | intent 4, deployed 4, procurement 2, pilot 2 | 17 |
| Belgian Defence | 12 |  |  |  | procurement 10, deployed 1 | 22 |
| Police zone Bredene/De Haan (5450) | 11 |  |  |  | pilot 5, deployed 2, intent 1 | 0 |
| Police zone Gaume (5299) | 10 |  |  |  | procurement 3, deployed 1, intent 1 | 5 |
| Police zone Rivierenland (5913) | 10 |  |  |  | deployed 5, intent 1 | 3 |
| Police zone Leuven (5388) | 10 |  |  |  | deployed 6, intent 1, procurement 1, pilot 1 | 8 |
| Police zone Noord-Limburg (5965) | 10 |  |  |  | deployed 7 | 7 |
| Police zone K-L-M (5409) | 9 |  |  |  | intent 5, deployed 4 | 5 |
| Police zone Geraardsbergen/Lierde (5428) | 8 |  |  |  | deployed 3, intent 2, procurement 1 | 11 |
| Police zone Blankenberge/Zuienkerke (5445) | 7 |  | DJI |  | intent 3, pilot 3 | 6 |
| Hulpverleningszone 1 | 7 |  | Citymesh/Nokia |  | ended 2, deployed 1, procurement 1 | 5 |
| Brandweer Vlaamse Ardennen | 7 |  | Citymesh/Nokia |  | pilot 4, intent 4, deployed 2 | 7 |
| Police zone Police de Liège (5277) | 7 |  |  |  | procurement 4, intent 4, ended 1, deployed 1 | 16 |
| Police zone La Louvière (5325) | 7 |  |  |  | deployed 1, intent 1 | 1 |
| Police zone Boraine (5327) | 6 |  |  |  | deployed 3, procurement 1, intent 1 | 8 |
| Police zone Brugge (5444) | 6 |  |  |  | pilot 2, procurement 1, expanded 1 | 5 |
| Police zone Lokeren (5434) | 6 |  | DJI |  | intent 2, deployed 2, procurement 2 | 7 |
| Police zone Deinze-Zulte-Lievegem (5911) | 6 |  | DJI |  |  | 1 |
| Police zone Wetteren Laarne Wichelen (5438) | 6 |  |  |  | deployed 3 | 1 |
| Police zone Regio Turnhout (5364) | 6 |  |  |  | deployed 4 | 5 |
| Police zone Schelde-Leie (5419) | 6 |  |  |  | deployed 2, intent 1, procurement 1 | 3 |
| Hulpverleningszone Oost Vlaams-Brabant | 6 |  | Citymesh/Nokia |  | procurement 4, intent 2 | 8 |
| Police zone Ninove (5442) | 5 |  | Citymesh/Nokia |  | intent 3, deployed 1 | 8 |
| Police zone Mouscron (5317) | 5 |  |  |  | deployed 2, procurement 2, intent 1 | 2 |
| Police zone Regio Rhode & Schelde (5418) | 5 |  |  |  | deployed 1 | 0 |
| Police zone Heist (5362) | 5 |  |  |  | intent 2, procurement 1, deployed 1 | 6 |
| Police zone BoDuKaP (5359) | 5 |  |  |  | deployed 1, procurement 1, intent 1 | 4 |
| Police zone Noord (5348) | 5 |  |  |  | intent 1 | 1 |
| Police zone VLAS (5456) | 5 |  |  |  | deployed 3, pilot 1 | 1 |
| Police zone Rupel (5347) | 5 |  |  |  |  | 0 |
| Police zone Bilzen-Hoeselt-Riemst (5381) | 4 |  |  |  | deployed 4 | 2 |
| Civil Protection | 4 |  |  |  | deployed 1 | 6 |
| Police zone Aiseau-Presles/Châtelet/Farciennes (5331) | 4 |  |  |  | deployed 3, procurement 1 | 5 |
| Police zone Aalst (5440) | 4 |  |  |  | deployed 2, intent 1 | 4 |
| Police zone Haute Senne (5328) | 4 |  |  |  | deployed 1 | 2 |
| Brandweerzone Centrum | 4 |  |  |  | deployed 2, intent 1 | 4 |
| Police zone Polder (5460) | 4 |  |  |  | deployed 1 | 1 |
| Police zone Lier (5360) | 4 |  |  |  | deployed 3, procurement 1, intent 1 | 4 |
| Police zone Berlaar - Nijlen (5361) | 4 |  |  |  | procurement 1, intent 1 | 3 |
| Police zone Meetjesland Centrum (5417) | 4 |  |  |  |  | 0 |
| Police zone Wavre (5271) | 3 |  | DJI |  | deployed 2, procurement 1 | 4 |
| Police zone Damme/Knokke-Heist (5446) | 3 |  |  |  | pilot 2 | 0 |
| Zone de secours Dinaphi | 3 |  | Citymesh/Nokia |  | deployed 3 | 1 |
| Police zone Voeren (5382) | 3 |  |  |  | deployed 2, procurement 1 | 1 |
| Police zone RIHO (5453) | 3 |  |  |  | deployed 1, procurement 1 | 1 |
| Police zone Arro Ieper (5462) | 3 |  |  |  | deployed 2, procurement 1 | 0 |
| Police zone Hesbaye (5286) | 3 |  |  |  | procurement 1, intent 1 | 1 |
| Brandweer Zone Antwerpen | 3 |  |  |  | pilot 2, deployed 1 | 2 |
| Police zone Druivenstreek (5402) | 3 |  |  |  | intent 1, deployed 1 | 0 |
| Brandweerzone Rivierenland | 3 |  |  |  | intent 1 | 0 |
| Police zone La Mazerine (5269) | 3 |  | DJI |  | procurement 2, deployed 2, intent 1 | 7 |
| Police zone Stavelot-Malmedy (5290) | 3 |  | DJI | DPC/PIM | deployed 3, procurement 2 | 2 |
| Police zone Scheldewaas (5964) | 3 |  |  |  | intent 1 | 3 |
| Police zone Sint-Niklaas (5432) | 3 |  |  |  | deployed 3 | 0 |
| Police zone Waterloo (5274) | 3 |  | Axon/Sky-Hero |  | procurement 2, deployed 1 | 16 |
| Police zone Zuid (5341) | 3 |  |  |  |  | 0 |
| Police zone Centre Ardenne (5301) | 3 |  |  |  |  | 0 |
| Hulpverleningszone Brandweer zone Kempen | 2 |  |  |  | intent 2, deployed 2, expanded 1 | 5 |
| Police zone Ronse (5427) | 2 |  |  |  | deployed 2 | 0 |
| Police zone Kouter (5452) | 2 |  |  |  | ended 1, deployed 1 | 2 |
| Hilfeleistungszone der DG | 2 |  |  |  | deployed 2 | 0 |
| Police zone Herstal (5279) | 2 |  |  |  | deployed 2 | 0 |
| Police zone Dilbeek (5406) | 2 |  |  |  | deployed 2 | 0 |
| Police zone Erpe-Mere/Lede (5441) | 2 |  |  |  | pilot 1, intent 1 | 1 |
| Police zone Voorkempen (5355) | 2 |  |  |  | intent 2 | 2 |
| Police zone AMOW (5408) | 2 |  | DJI |  | intent 1, procurement 1 | 3 |
| Police zone MIDOW (5454) | 2 |  |  |  | intent 2 | 4 |
| Hulpverleningszone Waasland | 2 |  |  |  | pilot 1 | 0 |
| Police zone KASTZE (5412) | 2 |  |  |  |  | 2 |
| Police zone Regio Puyenbroeck (5416) | 2 |  |  |  |  | 0 |
| Police zone Du Tournaisis (5316) | 2 |  |  |  |  | 0 |
| Police zone Orneau-Mehaigne (5304) | 2 |  |  |  |  | 0 |
| Police zone Zennevallei (5905) | 2 |  |  |  |  | 0 |
| Zone de Secours de Wallonie Picarde | 1 |  |  |  | procurement 1, deployed 1 | 1 |
| Police zone Des Hauts-Pays (5329) | 1 |  |  |  | intent 1 | 1 |
| Police zone Buggenhout-Lebbeke (5437) | 1 |  |  |  | intent 1 | 0 |
| Police zone Ukkel / W-B / Oudergem (5342) | 1 |  |  |  | intent 1 | 0 |
| Police zone Assenede/Evergem (5421) | 1 |  |  |  | intent 1 | 0 |
| Police zone Hamme/Waasmunster (5435) | 1 |  |  |  | deployed 1 | 0 |
| Zone de Secours Vesdre-Hoëgne & Plateau | 1 |  | Citymesh/Nokia |  | procurement 1, pilot 1 | 0 |
| Police zone Komen-Waasten (5318) | 1 |  |  |  | deployed 1 | 0 |
| Police zone du Val de l'Escaut (5320) | 1 |  |  |  | intent 1 | 2 |
| Zone de Secours Hesbaye | 1 |  |  |  | intent 1 | 1 |
| Zone de secours HEMECO | 1 |  |  |  | intent 1 | 1 |
| Police zone Jemeppe S/Sambre (5308) | 1 |  |  |  | intent 1 | 0 |
| Police zone Oostende (5449) | 1 |  |  |  | deployed 1, procurement 1 | 1 |
| Police zone Arlon-Attert-Habay-Martelange (5297) | 1 |  |  |  | procurement 1 | 1 |
| Zone de Secours 5 WAL | 1 |  |  |  | deployed 1 | 0 |
| Police zone Mons-Quévy (5324) | 1 |  |  |  | intent 1 | 1 |
| Police zone Seraing-Neupré (5278) | 1 |  |  |  | intent 1 | 4 |
| Police zone SECOVA (5283) | 1 |  |  |  | deployed 1 | 2 |
| Zone de secours Val de Sambre | 1 |  |  |  | intent 1 | 2 |
| Police zone Middelkerke (5451) | 1 |  |  |  | procurement 1 | 2 |
| Police zone Balen-Dessel-Mol (5368) | 1 |  |  |  | deployed 1 | 0 |
| Police zone des Collines (5323) | 1 |  |  |  | procurement 1, intent 1 | 3 |
| Police zone Ans / Saint-Nicolas (5284) | 1 |  |  |  |  | 0 |
| Police zone Het Houtsche (5447) | 1 |  |  |  |  | 0 |
| Police zone BRT (5399) | 1 |  |  |  |  | 0 |
| Police zone Brunau (5337) | 1 |  |  |  |  | 0 |
| Police zone Ardennes brabançonnes (5272) | 1 |  |  |  |  | 0 |
| Police zone Pays De Herve (5288) | 1 |  |  |  |  | 0 |
| Police zone HerKo (5393) | 1 |  |  |  |  | 0 |
| Police zone Vlaamse Ardennen (5915) | 1 |  |  |  |  | 0 |
| Brandweer Zone Rand | 1 |  |  |  |  | 0 |
| Police zone Neteland (5369) | 1 |  |  |  |  | 0 |
| Police zone Geel-Laakdal-Meerhout (5366) | 1 |  |  |  |  | 0 |
| Police zone Grensleie (5455) | 1 |  |  |  |  | 0 |