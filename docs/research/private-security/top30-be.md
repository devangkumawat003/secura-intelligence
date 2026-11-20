# Belgium: largest private security companies (top 30 load list)

> **Owner, 20 Nov 2026:** companies we already work with (FlytForce) are removed from this list. See `already-working-with.md` for which ones and the load list after removal.

Checked 20 Nov 2026. Desk research only. No CRM data used.

- Revenue = "Omzet / Chiffre d'affaires" (code 70) in the company's **own annual accounts filed at the NBB Central Balance Sheet Office**, latest filing. Each figure is quoted as the row in the NBB CSV export of that filing (`"70","<amount>"`). Filing page for every firm: `https://consult.cbso.nbb.be/consult-enterprise/<KBO without dots>`. Deposit reference given per row (`ref`).
- Staff = average FTE in the same filing (code 9087, social balance), labelled "FTE".
- Abbreviated filings ("verkort model / modèle abrégé") show no turnover. For those the gross margin ("brutomarge / marge brute", code 9900) is given and labelled as gross margin. It is **not** revenue.
- Registers were used only to find names. A firm is not left out because it is missing from a register (owner, 20 Nov 2026).

## 1. Ranking sources used

| Source | URL | Publisher, year | What it gives | How size is measured | Free |
| --- | --- | --- | --- | --- | --- |
| NBB Central Balance Sheet Office, filed annual accounts | https://consult.cbso.nbb.be/ (JSON list `api/rs-consult/published-deposits?enterpriseNumber=<KBO>`, CSV `api/external/broker/public/deposits/consult/csv/<id>`, PDF `.../deposits/pdf/<id>`) | National Bank of Belgium, filings for FY2025 (some FY2024 / FY2023) | Turnover (code 70), gross margin (9900), FTE (9087), parent company (section "moederonderneming"), shareholders | Belgian legal entity's own filed accounts | Yes. The site rate-limits (HTTP 429 at about 1 request/s); fetched at about 1 request per 3 s. `api/rs-consult/enterprises/<KBO>` returns 403. |
| Licensed guarding firms list | https://www.besafe.be/sites/default/files/2022-07/bewakingsondernemingen.pdf | FOD Binnenlandse Zaken, Directie Private Veiligheid; pages stamped 15-01-2024 | 149 firms with KBO and licensed activities | No size | Yes |
| Licensed alarm centres list | https://www.besafe.be/sites/default/files/2022-07/alarmcentrales.pdf | same, 15-01-2024 | 16 firms ("Liste des centrales d'alarmes autorisées") | No size | Yes |
| Licensed alarm-system firms list | https://www.besafe.be/sites/default/files/2022-07/alarmsystemen.pdf | same, 23-01-2024 | 923 firms | No size | Yes |
| Licensed camera-system firms list | https://www.besafe.be/sites/default/files/2022-07/camerasystemen.pdf | same, 15-01-2024 | 1,465 firms (not scanned for size; see Gaps) | No size | Yes |
| ARXIA member list | https://www.arxia.be/leden | ARXIA, current page | 15 guarding members, 5 alarm/camera members | No size | Yes |
| Securitas Belgium in numbers | https://www.securitas.be/globalassets/belgium/files/others/securitas-belgium-in-numbers_a4_2026-02.pdf | Securitas Belgium, 2026-02 | "6 000 employees", "10 REGIONAL OFFICES", "22 MOBILE BASES", "110 MOBILE PATROLS", "2 SOC's" | Company-supplied | Yes |
| companydata.com "Top security companies in Belgium" | https://companydata.com/belgium/security-companies-belgium/ | not read | ranking | not read | Vercel bot check (HTTP 429 "Security Checkpoint"); not opened |

No published Trends or sector ranking of Belgian security firms was found. Securitas AB does not report Belgian sales alone. A newer FOD list was announced on 9 April 2026 (news.belgium.be/nl/node/43543, HTTP 403 to us); the new file was not found on besafe.be, so the January 2024 lists were used.

## 2. Tables per type

All revenue rows: kind = own filing (NBB). FTE = code 9087. "Drone / dock offering seen" only where the firm's own page says so.

### (a) Guarding (incl. mobile patrol)

| # | Legal entity | Parent group | Revenue EUR (FY, quoted NBB row, ref) | FTE | KBO | Website | Offices page | Cases / news | Drone / dock offering seen |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Securitas NV | Securitas AB | 369,399,142 (FY2025, `"70","369399142"`, ref 2026-00244467) | 4,594.8 | 0427.388.334 | https://www.securitas.be/ | https://www.securitas.be/contact-en-ondersteuning/locaties/ | https://www.securitas.be/nieuws-inzichten/newsroom/ | https://www.securitas.be/nieuws-inzichten/newsroom/5g-seacurity-innovatieve-bescherming-van-windmolenparken-op-zee/ : "Het vermogen om offshore te kunnen vliegen met drones (UAV’s) en vanop afstand autonome vaartuigen aan te sturen" (research project) |
| 2 | G4S Secure Solutions NV | G4S Limited / Allied Universal | 187,626,886 (FY2025, `"70","187626886.26"`, ref 2026-00228512) | 3,159.9 | 0411.519.431 | https://www.g4s.com/nl-be | blocked (HTTP 247) | blocked | not checked (site blocked) |
| 3 | Protection Unit SRL | DGS-8 Group | 145,815,622 (FY2025, `"70","145815622"`, ref 2026-00192234) | 2,196.9 | 0457.632.142 | https://www.protectionunit.com/ | none found (contact page drawn by script) | https://www.protectionunit.com/fr/category/news/ | https://www.protectionunit.com/fr/gardiennage/drones/ : "Il peut également être utilisé pour des vols de surveillance, des levées de doute et des rondes programmées" |
| 4 | G4S Aviation Security NV | G4S Limited / Allied Universal | 94,622,603 (FY2025, `"70","94622603.37"`, ref 2026-00229162) | 1,664.8 | 0417.198.780 | https://www.g4s.com/nl-be | blocked | blocked | not checked |
| 5 | SERIS Security NV | Sépargefi SAS (SERIS Group) | 90,173,385 (FY2025, `"70","90173385.40"`, ref 2026-00100452) | 1,274.6 | 0404.770.607 | https://www.seris.be/ | https://www.seris.be/nl/contact (entity addresses only) | https://www.seris.be/nl/nieuws | https://www.seris.be/nl/diensten-oplossingen/drones : "Onze drones worden bediend door gecertificeerde en ervaren piloten" ; "Perimeterbewaking : een drone kan snel en grondig grote terreinen monitoren" |
| 6 | Securitas Transport Aviation Security NV | Securitas AB | 34,158,836 (FY2025, `"70","34158836"`, ref 2026-00244210) | 452.9 | 0450.135.428 | https://www.securitas.be/ | see Securitas | see Securitas | |
| 7 | Maat Security | Maat Group BV → Sicuritalia | 24,687,415 (FY2025, `"70","24687414.57"`, ref 2026-00377561) | 386.4 | 0552.866.346 | https://www.maatsecurity.be/ | https://www.maatsecurity.be/contact/ | https://www.maatsecurity.be/actueel/ | none on homepage or sitemap |
| 8 | TND Security (Tutela Novitas Defensio Security) | TND Group (brand; no parent company named in filing) | 24,423,127 (FY2025, `"70","24423126.82"`, ref 2026-00140309) | 404.3 | 0830.397.501 | https://www.tnd-group.eu/ (tnd-security.be redirects here) | https://www.tnd-group.eu/contact (Gent only) | https://www.tnd-group.eu/nieuws | Homepage tile: "TND DSOC Drone Security Operating Centre" (https://www.tnd-group.eu). The DSOC page itself (https://www.tnd-group.eu/tnd-dsoc) only describes alarm handling: "TND DSOC is dag en nacht paraat om U te ontzorgen bij alarmen." |
| 9 | High Security | none (two private shareholders, filing) | 23,643,206 (FY2025, `"70","23643206.08"`, ref 2026-00217266) | 353 | 0891.255.893 | https://highsecurity.be/ (HTTP 403 to us) | | https://highsecurity.be/actualites/ | not checked (403) |
| 10 | Protection Unit Events | DGS-8 Group | 15,539,753 (FY2025, `"70","15539753"`, ref 2026-00192239) | 99.7 | 0474.820.938 | https://www.protectionunit.com/ | | | see Protection Unit |
| 11 | Torann NV (was Trigion; trigion.be redirects to torann.be) | Torann (FR, Courbevoie) | 9,402,587 (FY2025, `"70","9402586.76"`, ref 2026-00244790) | 165.1 | 0468.693.805 | https://www.torann.be/ | one address only | https://www.torann.be/nl/cases | https://torann.be/nl/technologie : "Slimme technologie zoals live monitoring en digitale ondersteuning brengt elke beweging op jouw site in kaart, zoals ook CCTV, access control, intrusion, fire detection, drone security & management systems." (with "technologiepartners") |
| 12 | Security Masters | SAMSIC SAS (FR) | 8,069,876 (FY2025, `"70","8069875.65"`, ref 2026-00281399) | 111.2 | 0892.819.672 | https://securitymasters.be/ | | | none on homepage |
| 13 | Optimalis Security SA | not stated (abbreviated filing) | no turnover filed; gross margin 9,721,430 (FY2025, `"9900","9721430.46"`, ref 2026-00162680) | 165 (code 1003) | 0862.802.033 | https://www.optimalis.be/ | https://www.optimalis.be/contact (Bierges only) | | none on homepage |
| 14 | Protection Unit Flanders (was Salus Group; same KBO) | DGS-8 (DGS-8 Real Estate BV is director from 2025-12-01) | no turnover filed; gross margin 5,882,536 (FY2025, `"9900","5882535.88"`, ref 2026-00199489) | 89.7 | 0534.580.658 | https://www.protectionunit.com/ | | | |
| 15 | I.P.G.S. | not stated | no turnover filed; gross margin 5,631,820 (FY2024, `"9900","5631820"`, ref 2026-00008858) | 100.8 | 0834.252.359 | https://ipgs.be/ | | | none on homepage |
| 16 | Benoit Security (mobile guarding licence only) | not stated | no turnover filed; gross margin 5,276,397 (FY to 30 Sep 2025, `"9900","5276397.14"`, ref 2026-00087848) | 41.3 | 0416.882.541 | not found (benoitsecurity.be gave HTTP 525) | | | |
| 17 | European Private Security | not stated | no turnover filed; gross margin 3,909,481 (FY2025, `"9900","3909480.69"`) | 182 | 0549.945.656 | https://europeansecurity.eu/ | | https://europeansecurity.eu/category/news/ | |
| 18 | ESG Security | not stated | no turnover filed; gross margin 3,921,637 (FY2025, `"9900","3921637.17"`) | 58.4 | 0477.649.675 | | | | |
| 19 | Sodexo Belgium Security Services SA/NV (facility group's security arm) | Sodexo | 3,882,279 (FY to 25 Aug 2026, `"70","3882279.38"`, ref 2026-00511466) | 38.7 | 0675.916.586 | | | | |
| 20 | International Consultants on Targeted Security-Belgium (ICTS) | not checked | 3,614,327 (FY2023, latest filed, `"70","3614326.66"`) | 64.7 | 0434.170.614 | | | | |

Below roughly EUR 5M: every other firm on the FOD list (each filing read; most are micro or abbreviated). Securitas Events 2,622,244; G4S Event Security 13,432; SERIS Event Security abbreviated, gross margin 2,994.

### (b) Remote monitoring / alarm receiving centres

| # | Legal entity | Parent group | Revenue EUR (FY, quoted NBB row, ref) | FTE | KBO | Website | Drone / dock offering seen |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Verisure NV (alarm-centre + static and mobile guarding licence) | Verisure Group Topholding AB (SE) | 142,711,432 (FY2025, `"70","142711431.8"`, ref 2026-00280375) | 200.6 | 0459.866.904 | https://www.verisure.be/ | none in sitemap (793 URLs) |
| 2 | Securitas Alert Services NV | Securitas AB | 16,992,999 (FY2025, `"70","16992999"`, ref 2026-00182871) | 55.2 | 0461.363.870 | https://www.securitas.be/ | |
| 3 | Oktopus NV | Johnson Controls International PLC | 10,571,473 (FY to 30 Sep 2025, `"70","10571473.39"`, ref 2026-00100627) | 58 | 0447.794.956 | https://oktopus.be/ | none on homepage |
| 4 | G4S Secure Monitoring NV | G4S Limited / Allied Universal | 8,345,724 (FY2025, `"70","8345724.28"`, ref 2026-00227467) | 42.3 | 0437.320.342 | https://www.g4s.com/nl-be | not checked |
| 5 | PortEyes NV | Bouygues SA (FR) | 5,185,023 (FY2025, `"70","5185022.87"`, ref 2026-00250590) | 19.8 | 0477.952.751 | porteyes.be (TLS handshake failed) | |
| 6 | Euro Protection Surveillance SA (BE company) | EURO PROTECTION SURVEILLANCE SAS (Strasbourg) | 4,591,840 (FY2025, `"70","4591839.91"`, abbreviated filing that states turnover) | 27.7 | 0679.698.103 | | |
| 7 | BauWatch België (camera towers with monitoring; ARXIA member) | Bauwatch Nederland B.V. | no turnover filed; gross margin 2,995,911 (FY2025) | 23.5 | 0634.566.179 | https://www.bauwatch.com/nl-be | none in sitemap |
| 8 | Connexcenter SA | not checked | no turnover filed; gross margin 2,505,412 (FY2021, latest filed) | 32 | 0480.667.959 | | |
| 9 | Security Monitoring Centre | not checked | no turnover filed; gross margin 2,092,886 (FY2025) | 23.2 | 0454.284.850 | | |
| 10 | Praxis Group NV | not checked | no turnover filed; gross margin 1,970,695 (FY2025) | 16.9 | 0478.243.652 | | |
| 11 | Nomos SA | not checked | 1,365,748 (FY2025) | 13.9 | 0432.950.194 | | |

Large guarding firms also hold the alarm-centre licence and run their own centre inside the guarding company (Securitas NV, Securitas Transport Aviation Security, G4S Secure Solutions, SERIS Security ("SERIS Monitoring Departement van SERIS Security nv", seris.be/nl/contact), Protection Unit). Their monitoring revenue is inside the guarding figure.

### (c) Security systems integrators / fire and security systems

Only firms whose own site or name says security first. Electrical and multi-technical contractors that also hold an alarm licence are listed separately below the table.

| # | Legal entity | Parent group | Revenue EUR (FY, quoted NBB row, ref) | FTE | KBO | Website | Drone / dock offering seen |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Chubb Somati Systems NV | APi Group Inc. (US), "Consoliderende moederonderneming - Grootste geheel" | 48,530,680 (FY2025, `"70","48530680.21"`, ref 2026-00195175) | 195.4 | 0844.814.966 | somatisystems.com (Cloudflare check; not read) | not checked |
| 2 | SERIS Technology NV | Sépargefi SAS (SERIS Group) | 35,110,338 (FY2025, `"70","35110338.03"`, ref 2026-00101069) | 148.1 | 0475.583.377 | https://www.seris.be/nl/diensten-oplossingen/technology | see SERIS drones page |
| 3 | Verisure Security BV (alarm-system licence) | Verisure Group Topholding AB | 34,038,913 (FY2025, `"70","34038912.83"`, ref 2026-00280622) | 390.1 | 0877.035.396 | https://www.verisure.be/ | |
| 4 | Securitas Technology BV | Securitas NV 100% (filing: "Securitas NV ... Aandelen op naam 57.321 ... 100") → Securitas AB | 32,090,938 (FY2025, `"70","32090937.77"`, ref 2026-00216247) | 187.8 | 0541.717.482 | https://www.securitas.be/ | |
| 5 | G4S Security Systems NV | G4S Limited / Allied Universal | 27,483,212 (FY2025, `"70","27483211.56"`, ref 2026-00227154) | 112.8 | 0425.353.908 | https://www.g4s.com/nl-be | not checked |
| 6 | Alertis | Alertis Holding BV (1023.972.580), 100% | 21,813,149 (FY to 30 Jun 2025, `"70","21813149.14"`, ref 2026-00012477) | 120.8 | 0448.987.264 | https://www.alertis.be/ ("marktleider in de Belgische Fire Safety en Security markt") | none on homepage |
| 7 | Varel Security NV | Varel Security Group BV | 20,097,680 (FY to 30 Sep 2025, `"70","20097679.78"`, ref 2026-00095684) | 82.2 | 0417.906.385 | https://varelsecurity.be/ | none on homepage |
| 8 | The Belgian | Sekofer bv (0769.313.334) | 17,711,132 (FY2025, `"70","17711131.94"`, ref 2026-00154852) | 59.4 | 0434.631.165 | https://www.thebelgian.be/ | none on homepage |
| 9 | Relaitron | Veolia Environnement S.A. | 16,999,326 (FY2025, `"70","16999325.64"`, ref 2026-00337973) | 100.5 | 0407.178.680 | https://www.relaitron.be/ | none on homepage |
| 10 | VLV SA (Etablissements Vanlofveld) | not stated | 16,787,318 (FY2025, `"70","16787318.4"`, ref 2026-00114490) | 113.4 | 0421.948.911 | https://www.vlvsa.be/ ("Solutions et services de systèmes de sécurité") | none on homepage |
| 11 | Chubb Security Systems | API Group Inc (US) | 16,231,052 (FY2024, latest filed, `"70","16231051.77"`, ref 2025-00332486) | 78.7 | 0421.095.014 | chubb.be (Cloudflare check; not read) | |
| 12 | De Maerteleire NV (electricity + burglary alarm: "Vergunde beveiligingsondernemer inbraak") | De Maerteleire Investment Company (0457.231.769) | 13,184,183 (FY2025, `"70","13184182.76"`, ref 2026-00246312) | 38.5 | 0400.136.876 | https://www.demaerteleire.be/ | none |
| 13 | Alloson | Sogespi SA (0434.856.146) | 9,816,614 (FY2025, `"70","9816614.37"`, ref 2026-00157550) | 75.6 | 0414.251.960 | https://www.alloson.be/ | none on homepage |
| 14 | Fichet Security Solutions Belgium | Fichet Security Solutions France | 7,503,890 (FY2025, `"70","7503889.89"`, ref 2026-00570731) | 37.5 | 0421.582.586 | not checked | |
| 15 | Alarme Incendie Vol Securitec SA (AIV Securitec) | not checked | 5,414,859 (FY to 30 Jun 2025, `"70","5414859"`, abbreviated filing that states turnover, ref 2026-00029682) | not filed | 0455.878.917 | https://www.aivsecuritec.be/ ("Alarme maison, caméras de surveillance, télésurveillance") | none on homepage |
| 16 | GDW Security | not stated | no turnover filed; gross margin 4,300,236 (FY2025) | 39.3 | 0429.563.114 | https://www.gdwsecurity.be/ | none on homepage |

Holding an alarm licence but not counted here (general electrical / multi-technical contractors, or makers): Equans NV 1,260,582,137 and Equans Services 527,939,533 (Bouygues group), SPIE Belgium 375,574,202, Siemens NV 393,995,537, Honeywell NV 114,931,166, Ceratec 162,291,755 (industrial automation; "Systèmes de sécurité" is one line among many), Telenet 2,115,769,552 (telecom), Unit-T Certified Services 44,825,057 (field services; listed as SOLUTIONS 30 FIELD SERVICES BV), Kingspan Light + Air Belgium 41,758,032 (maker), Klinkenberg 27,437,072 ("Chauffage, sanitaire, sécurité, électricité"), Jansen Energy Solutions 24,515,710, Charlier Numelec 8,650,010, Electrotechnique et Mécanique Putman 82,295,160, Cegelec Electrical Solutions 73,866,537, Welec 29,804,795, Electro Zwijsen 27,345,122, Algemene Electrische Ondernemingen Kamiel Verstraete 24,848,210, Van Cauter Multitechnieken 21,720,209, Siegers Technics 15,499,023, De Jonge Luc 6,365,785, Vermeulen 6,183,472, Electro-Verbeke 5,385,870 (all FY2025 code 70, own filings). Their turnover covers all trades. V.S.K. Electronics (7,116,582, FY to 30 Jul 2022) makes fire and security equipment (vendor). Johnson Controls BV files only a PDF branch account (not parsed).

### (d) Drone security operators in Belgium (any size)

| Firm | KBO | What the firm itself says | Source | Note |
| --- | --- | --- | --- | --- |
| Protection Unit SRL (drone department "Sky UNIT") | 0457.632.142 | "investissant depuis plusieurs mois dans le développement de sa filiale Sky UNIT, spécialisée dans la surveillance par drones" (30 Oct 2019); "Un Drone de Protection UNIT aréalisé, avec Succès, une première mission de surveillance en aveugle et de nuit" (28 Feb 2022) | https://www.protectionunit.com/fr/protection-unit-se-dote-dun-nouveau-drone-revolutionnaire/ ; https://www.protectionunit.com/fr/une-premiere-en-europe-pour-le-departement-drones-de-protection-unit/ ; https://www.protectionunit.com/fr/gardiennage/drones/ | No separate "Sky UNIT" legal entity found |
| SERIS Security NV | 0404.770.607 | "Drone-oplossingen van SERIS maken gebruik van onbemande luchtvaartuigen (UAV’s) ... Deze technologie stelt onze operatoren in staat om op een efficiënte en veilige manier gebieden te inspecteren en te monitoren." | https://www.seris.be/nl/diensten-oplossingen/drones | Also sells "SiteSecure" airspace platform |
| Drone Parts Center (brand of PIM; DJI dealer, Nivelles) | 0765.467.085 (PIM Consult, per companyweb.be / busibee.be; link to the brand not confirmed in a register) | "The DJI Dock 3, paired with the Matrice 4TD, deploys, operates and recharges a thermal drone in full autonomy" ; "opt for a single monthly fee that covers everything: the equipment, flight authorizations, insurance, maintenance and the pilot." | https://drone-parts-center.com/en/solutions/site-surveillance-drone-in-a-box/ | A DJI dealer that also offers the service with its own pilot; DJI Dock 3 + FlightHub 2 named |
| Active Drone Security Solutions (Kalvariestraat 1, 9500 Geraardsbergen) | not found | "\"DRONE AS A GUARD\" is an innovative security solution ... autonomous drones ... patrol designated areas, detect intrusions, and respond to security breaches in real-time." | https://www.dronesecurity.expert/ | Mainly counter-drone detection and jamming products (iDRONE-DETECT, iDRONE-STOP) |
| TND Security (TND Group) | 0830.397.501 | Homepage tile "TND DSOC Drone Security Operating Centre"; the DSOC page describes alarm handling only | https://www.tnd-group.eu ; https://www.tnd-group.eu/tnd-dsoc | Drone service not described; check by hand |
| Torann NV | 0468.693.805 | "drone security & management systems" (with technology partners) | https://torann.be/nl/technologie | Offering through partners, not own fleet |
| Securitas NV | 0427.388.334 | UAVs in the 5G SEAcurity offshore project | see (a) | Project, not a product page |
| DroneMatrix NV (Diepenbeek) | not checked | "headquartered in Belgium, is a high-tech leader specialising in automated Drone-in-a-Box solutions"; YACOB "capable of executing autonomous missions such as surveillance patrol, inspection, mapping" | https://www.dronematrix.eu/ | Dock maker (vendor). Runs the Port of Antwerp-Bruges flights per its own news headline. Excluded as maker unless the owner decides otherwise |

Not counted: Citymesh "Safety Drone Shield" (public emergency services only), SkeyDrone (airspace management), Sky-Hero and ALX Systems (makers).

## 3. Combined top 30 load list, (a) to (c), ranked by Belgian revenue

Revenue = code 70 in the firm's own NBB filing (see section 2 for the quoted rows).

| # | Legal entity | KBO | Type | Revenue EUR (FY) | Parent group | Website |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Securitas NV | 0427.388.334 | Guarding | 369,399,142 (2025) | Securitas AB | https://www.securitas.be/ |
| 2 | G4S Secure Solutions NV | 0411.519.431 | Guarding | 187,626,886 (2025) | G4S Limited / Allied Universal | https://www.g4s.com/nl-be |
| 3 | Protection Unit SRL | 0457.632.142 | Guarding | 145,815,622 (2025) | DGS-8 Group | https://www.protectionunit.com/ |
| 4 | Verisure NV | 0459.866.904 | Remote monitoring / ARC | 142,711,432 (2025) | Verisure | https://www.verisure.be/ |
| 5 | G4S Aviation Security NV | 0417.198.780 | Guarding (aviation) | 94,622,603 (2025) | G4S Limited / Allied Universal | https://www.g4s.com/nl-be |
| 6 | SERIS Security NV | 0404.770.607 | Guarding | 90,173,385 (2025) | SERIS Group | https://www.seris.be/ |
| 7 | Chubb Somati Systems NV | 0844.814.966 | Fire and security systems | 48,530,680 (2025) | APi Group Inc. | somatisystems.com |
| 8 | SERIS Technology NV | 0475.583.377 | Security systems integrator | 35,110,338 (2025) | SERIS Group | https://www.seris.be/ |
| 9 | Securitas Transport Aviation Security NV | 0450.135.428 | Guarding (aviation) | 34,158,836 (2025) | Securitas AB | https://www.securitas.be/ |
| 10 | Verisure Security BV | 0877.035.396 | Security systems (alarm) | 34,038,913 (2025) | Verisure | https://www.verisure.be/ |
| 11 | Securitas Technology BV | 0541.717.482 | Security systems integrator | 32,090,938 (2025) | Securitas AB | https://www.securitas.be/ |
| 12 | G4S Security Systems NV | 0425.353.908 | Security systems integrator | 27,483,212 (2025) | G4S Limited / Allied Universal | https://www.g4s.com/nl-be |
| 13 | Maat Security | 0552.866.346 | Guarding | 24,687,415 (2025) | Maat Group BV → Sicuritalia | https://www.maatsecurity.be/ |
| 14 | TND Security | 0830.397.501 | Guarding | 24,423,127 (2025) | TND Group (no parent company named) | https://www.tnd-group.eu/ |
| 15 | High Security | 0891.255.893 | Guarding | 23,643,206 (2025) | none (private owners) | https://highsecurity.be/ |
| 16 | Alertis | 0448.987.264 | Fire and security systems | 21,813,149 (FY to Jun 2025) | Alertis Holding BV | https://www.alertis.be/ |
| 17 | Varel Security NV | 0417.906.385 | Security systems integrator | 20,097,680 (FY to Sep 2025) | Varel Security Group BV | https://varelsecurity.be/ |
| 18 | The Belgian | 0434.631.165 | Fire and security systems | 17,711,132 (2025) | Sekofer bv | https://www.thebelgian.be/ |
| 19 | Relaitron | 0407.178.680 | Security systems integrator | 16,999,326 (2025) | Veolia | https://www.relaitron.be/ |
| 20 | Securitas Alert Services NV | 0461.363.870 | Remote monitoring / ARC | 16,992,999 (2025) | Securitas AB | https://www.securitas.be/ |
| 21 | VLV SA | 0421.948.911 | Security systems integrator | 16,787,318 (2025) | not stated | https://www.vlvsa.be/ |
| 22 | Chubb Security Systems | 0421.095.014 | Fire and security systems | 16,231,052 (2024) | API Group Inc | chubb.be (Cloudflare check) |
| 23 | Protection Unit Events | 0474.820.938 | Guarding (events) | 15,539,753 (2025) | DGS-8 Group | https://www.protectionunit.com/ |
| 24 | De Maerteleire NV | 0400.136.876 | Security systems integrator (with electrical) | 13,184,183 (2025) | De Maerteleire Investment Company | https://www.demaerteleire.be/ |
| 25 | Oktopus NV | 0447.794.956 | Remote monitoring / ARC | 10,571,473 (FY to Sep 2025) | Johnson Controls International | https://oktopus.be/ |
| 26 | Alloson | 0414.251.960 | Security systems integrator | 9,816,614 (2025) | Sogespi SA | https://www.alloson.be/ |
| 27 | Torann NV | 0468.693.805 | Guarding | 9,402,587 (2025) | Torann (FR) | https://www.torann.be/ |
| 28 | G4S Secure Monitoring NV | 0437.320.342 | Remote monitoring / ARC | 8,345,724 (2025) | G4S Limited / Allied Universal | https://www.g4s.com/nl-be |
| 29 | Security Masters | 0892.819.672 | Guarding | 8,069,876 (2025) | SAMSIC SAS | https://securitymasters.be/ |
| 30 | Fichet Security Solutions Belgium | 0421.582.586 | Security systems integrator | 7,503,890 (2025) | Fichet Security Solutions France | not checked |

Next above EUR 5M (31, 32): Alarme Incendie Vol Securitec SA, 0455.878.917, security systems, 5,414,859 (FY to Jun 2025); PortEyes NV, 0477.952.751, remote monitoring / ARC, 5,185,023 (2025), Bouygues SA.

Next in line without a filed turnover (abbreviated filings, gross margin only): Optimalis Security (GM 9,721,430), Protection Unit Flanders (GM 5,882,536), I.P.G.S. (GM 5,631,820), Benoit Security (GM 5,276,397), GDW Security (GM 4,300,236), European Private Security (GM 3,909,481, 182 FTE). Their turnover is higher than or close to the gross margin but is not stated, so they are not ranked.

Plus all of (d): Protection Unit and SERIS Security (already above), Drone Parts Center / PIM Consult, Active Drone Security Solutions, Torann (above); DroneMatrix only if the owner accepts a dock maker.

**32 firms clear EUR 5M on filed turnover** in (a) to (c) after the exclusions (cash-in-transit, valuables logistics, multi-technical contractors, telecom, makers), so a top 30 exists. Four more abbreviated filers (Optimalis, Protection Unit Flanders, I.P.G.S., Benoit) have a gross margin above EUR 5M and probably clear it too, but their turnover is not filed.

## 4. Parent groups and branches

Proof is the "moederonderneming / entreprise mère" section or the shareholder section of the firm's own NBB filing (FY2025 unless stated). "Grootste geheel" = largest group that consolidates; "Kleinste geheel" = smallest.

### Securitas NV, Securitas Transport Aviation Security NV, Securitas Alert Services NV, Securitas Technology BV
- Chain: Securitas Technology BV → Securitas NV (100%) → Securitas AB. Filing (Securitas NV): "Securitas AB / Consoliderende moederonderneming - Grootste geheel / 556302724101 / Lindhagensplan 70 / 10228 STOCKHOLM / ZWEDEN". Same parent in the STAS and Alert Services filings.
- Group: Securitas AB, Sweden, https://www.securitas.com/. Countries: "44 markets" (https://www.securitas.be/globalassets/belgium/files/others/securitas-belgium-in-numbers_a4_2026-02.pdf).
- Regional bodies on https://www.securitas.be/contact-en-ondersteuning/locaties/ (each its own page):

| Name as written | Level | City | URL |
| --- | --- | --- | --- |
| Securitas Hoofdzetel | head office | Diegem (Kouterveldstraat 7A 001) | https://www.securitas.be/contact-en-ondersteuning/locaties/hoofdzetel/ |
| Regio Antwerpen | region | Antwerpen (Moerelei 125) | https://www.securitas.be/contact-en-ondersteuning/locaties/regio-antwerpen/ |
| Regio Kempen | region | Geel (Antwerpseweg 99) | https://www.securitas.be/contact-en-ondersteuning/locaties/regio-kempen/ |
| Regio Limburg | region | Geel (Antwerpseweg 99, same address as Kempen) | https://www.securitas.be/contact-en-ondersteuning/locaties/regio-limburg/ |
| Regio Oost- en West-Vlaanderen | region | Nazareth (Eedstraat 31) | https://www.securitas.be/contact-en-ondersteuning/locaties/regio-oost--en-west-vlaanderen/ |
| Regio Namen en Waals-Brabant | region | Nivelles (Rue de la Technique 15) | https://www.securitas.be/contact-en-ondersteuning/locaties/regio-namen-en-waals-brabant/ |
| Regio Luik en Luxemburg | region | Herstal (Avenue du Parc industriel 101) | https://www.securitas.be/contact-en-ondersteuning/locaties/regio-luik-en-luxemburg/ |
| Groothertogdom Luxemburg | region (outside Belgium) | Bertrange (55, Rue de Luxembourg) | https://www.securitas.be/contact-en-ondersteuning/locaties/regio-groot-hertogdom-luxemburg/ |

  The numbers sheet says "10 REGIONAL OFFICES", "22 MOBILE BASES", "2 SOC's"; the site names 7 regions. Securitas Technology's own address on ARXIA: Internationalelaan 9, 1070 Brussel.

### G4S Secure Solutions NV, G4S Aviation Security NV, G4S Security Systems NV, G4S Secure Monitoring NV, G4S Event Security NV
- Chain: Belgian company → G4S Limited (UK, "Kleinste geheel", GB04992207) → ATLAS ONTARIO LP (Canada, "Grootste geheel", EIN 301325379), from the filings. Group brand: Allied Universal ("our international business operates under the G4S brand"; "Operating in more than 100 countries", https://www.aus.com/about-us).
- Branches: https://www.g4s.com/nl-be returns HTTP 247 (bot block); no list read. ARXIA gives G4S Secure Solutions at Koning Boudewijnlaan 30, 1800 Vilvoorde, and G4S Security Systems at Picardstraat 7 bus 100, 1000 Brussel.

### Protection Unit SRL, Protection Unit Events, Protection Unit Flanders
- Chain: Protection Unit SRL → DGS-8 Group (0805.175.521, Route du Condroz 119, 4031 Angleur), filing: "DGS-8 Group / Entreprise mère consolidante - Ensemble le plus grand". Same for Protection Unit Events. Protection Unit Flanders (was Salus Group, Kapellen): DGS-8 Real Estate BV is director from 2025-12-01. Protection Unit merged with Fact Group in 2019 ("Protection UNIT en Fact GROUP kondigen vandaag hun fusie aan", 20 Nov 2019, https://www.protectionunit.com/nl/protection-unit-koopt-fact-group-wordt-zo-de-100-belgische-leider-in-de-bewakingssector/). Also present in Luxembourg ("La marque Protection UNIT s'implante au Luxembourg", https://www.protectionunit.com/fr/la-marque-protection-unit-simplante-au-luxembourg/).
- Branches: the contact page (https://www.protectionunit.com/fr/contact/) only says "Raadpleeg de volledige contactgegevens van Protection Unit: in België in Luxemburg"; the addresses are drawn by script and were not read. ARXIA lists Louizalaan 375, 1050 Brussel and Protection Unit Academy, Stationsstraat 19, 1300 Limal.

### SERIS Security NV, SERIS Technology NV (and SERIS Logistics NV, SERIS Event Security bv)
- Chain: Belgian company → Sépargefi SAS (FR69487676249, Paris), filing: "Sépargefi SAS / Consoliderende moederonderneming - Kleinste geheel". Group: SERIS, France, https://www.seris.be/nl/about/seris-group : "SERIS is internationaal actief met eigen vestigingen in Frankrijk, België, Polen en Nederland ... Daarnaast zijn we ook actief in Afrika"; "In België zetten meer dan 2.000 collega's zich in".
- Offices named on https://www.seris.be/nl/contact (entities, not regions): SERIS Belgium nv/sa, Telecomlaan 8, 1831 Diegem; SERIS Academy/SBD nv, Telecomlaan 8b, Diegem; SERIS Logistics nv, Hellestraat 89, 1800 Vilvoorde; SERIS Monitoring (department of SERIS Security), Telecomlaan 8c, Diegem; SERIS Technology nv, Kleine Mechelsebaan 52a, 3200 Aarschot; SERIS Event Security bv, Telecomlaan 8, Diegem. No regional branch list found (no sitemap.xml).

### Verisure NV, Verisure Security BV
- Chain: → Verisure Group Topholding AB (559336-2071, Malmö), filing "Consoliderende moederonderneming - Grootste geheel". Countries: "Present in 18 countries across Europe and Latin America" (https://www.verisure.com/).
- Branches: none found in https://www.verisure.be/sitemap.xml (793 URLs).

### Maat Security
- Chain: Maat Security → Maat Group BV (0797.616.449, Lummen), filing "Consoliderende moederonderneming - Grootste geheel" → Sicuritalia (IT), firm's news 17 Feb 2023: "Sicuritalia, leader du marché dans le secteur de la sécurité privée en Italie, a finalisé l'acquisition du groupe MAAT" (https://www.maatsecurity.be/fr/actualites/maat-security-repris-par-sicuritalia/). Site language menu: Nederland, België, Deutschland.
- Offices on https://www.maatsecurity.be/contact/ : "Hoofdkantoor België Lummen Klaverbladstraat 19A 3560 Lummen"; "Hoofdkantoor Nederland Capelle a/d IJssel Essebaan 77".

### TND Security
- No parent company named in the filing. Brand group on its own site: "TND Group TND Security TND Technology TND DSOC Kumbaya Mundo Security" and "Actief sinds 2011 met meer dan 800 gespecialiseerde medewerkers in België en daarbuiten" (https://www.tnd-group.eu/tnd-dsoc). Mundo Security (0689.894.088, Brugge) is on the FOD list; "samenwerking tussen TND Group en Mundo Security is beklonken" (https://www.tnd-group.eu/nieuws/samenwerking-tussen-tnd-group-en-mundo-security-is-beklonken, not opened).
- Offices: one address, "TND Group Dublinstraat 35/bus 16 9000 Gent" (https://www.tnd-group.eu/contact). No branch list.

### High Security
- Shares held by two private persons (filing, "Structure de l'actionnariat"); no group. Site https://highsecurity.be/ returned HTTP 403; no branch list read. Address on ARXIA: Chaussée de Namur 31, 1457 Walhain.

### Torann NV
- Chain: Torann NV → Torann (FE4834332168, Rue Raspail 22-28, 92400 Courbevoie, France), filing "Consoliderende moederonderneming - Kleinste geheel". Own words: "sinds 2023 doen we dat als trots onderdeel van de Torann Groep" (https://www.torann.be/nl/over-ons); "Torann nv, met ondernemingsnummer KBO 0468.693.805" (https://torann.be/nl/wettelijke-vermeldingen), the KBO that the FOD list gives as TRIGION.
- Offices: one address only, "Torann België Noorderplaats 5 bus 1 2000 Antwerpen".

### Security Masters
- Chain: → SAMSIC SAS (Cesson-Sévigné, France), filing "Consoliderende moederonderneming - Grootste geheel". Address on ARXIA: Oostkaai 9-12A, 2170 Antwerpen. No branch list found.

### Oktopus NV
- Chain: → Johnson Controls International PLC (Cork, Ireland), filing "Consoliderende moederonderneming - Grootste geheel". No branch list found.

### PortEyes NV
- Chain: → Bouygues sa (Paris), filing "Consoliderende moederonderneming - Grootste geheel". Site not reachable (TLS error).

### Chubb Somati Systems, Alertis, Varel Security, The Belgian, Relaitron, VLV, Chubb Security Systems, De Maerteleire, Alloson, Fichet
- Chubb Somati Systems NV → APi Group Inc. ("Consoliderende moederonderneming - Grootste geheel", 98-1510303, 1100 Old Highway 8). Same top parent as Chubb Security Systems.
- Alertis → Alertis Holding BV (1023.972.580, Sint-Andries), 100% ("Alertis Holding BV ... Aandelen op naam 1.750 ... 100").
- Varel Security NV → Varel Security Group BV (named as lender and shareholder in the filing).
- The Belgian → Sekofer bv (0769.313.334, Erps-Kwerps).
- Relaitron → Veolia Environnement S.A. ("Consoliderende moederonderneming - Grootste geheel"); site: "RELAITRON est agréé par le Service Public Fédéral Intérieur en tant qu'entreprise de sécurité".
- VLV SA → no parent named.
- Chubb Security Systems → API Group Inc (New Brighton, MN, USA), "Grootste geheel" (FY2024 filing).
- De Maerteleire NV → De Maerteleire Investment Company (0457.231.769, Merelbeke-Melle). Office: Industriepark 4b, 9820 Merelbeke-Melle (https://www.demaerteleire.be/contact).
- Alloson → Sogespi SA (0434.856.146, Fernelmont).
- Fichet Security Solutions Belgium → Fichet Security Solutions France, "Grootste geheel".
- Branch lists for these firms: not checked.

### Drone security operators
- Drone Parts Center: brand of PIM ("a brand of PIM", page footer); showroom Nivelles. No group.
- Active Drone Security Solutions: one address, Kalvariestraat 1, 9500 Geraardsbergen. No group found.

## 5. Gaps and doubts

- **Abbreviated filings (no turnover):** Optimalis Security, Protection Unit Flanders, I.P.G.S. (latest FY2024), Benoit Security, European Private Security, ESG Security, GDW Security, BauWatch België, Connexcenter (latest FY2021), Security Monitoring Centre, Praxis Group. Only gross margin and FTE are filed. Not ranked.
- **Company-supplied figures:** only the Securitas Belgium numbers sheet ("6 000 employees"). Its "14 865 MEUR total sales" is the Securitas group figure, not Belgium.
- **Renamed or merged:** Trigion NV → Torann NV (same KBO 0468.693.805; trigion.be redirects to torann.be; owner Torann, Courbevoie). Salus Group → Protection Unit Flanders (same KBO 0534.580.658). T & D Security → TND Security / Tutela Novitas Defensio Security (0830.397.501). G4S Belgium sits under Allied Universal (ATLAS ONTARIO LP as top consolidating parent). Fact Group merged into Protection Unit (2019).
- **One group, several KBO numbers (each kept as its own operating company):** Securitas (NV, Transport Aviation Security, Alert Services, Technology, Events); G4S (Secure Solutions, Aviation Security, Security Systems, Secure Monitoring, Event Security); SERIS (Security, Technology, Logistics, Event Security, SBD/Academy 0890.333.504); Protection Unit (SRL, Events, Flanders; Protection Unit Group SA 0881.569.949 and DGS-8 Group 0805.175.521 are holdings); Verisure (NV, Security BV).
- **Excluded on purpose:** Loomis Belgium (cash in transit only; 20,496,069 FY2025), Brink's Solutions Belgium (holds a static-guarding licence but cash in transit, ATM and cash centre are its business; FY2025 filing is a scanned PDF, turnover not read; its trade name on the FOD list is "GROUP 4 SECURITAS NV"), Brink's Diamond & Jewelry Services, SERIS Logistics (secure transport of valuables; 5,270,052), Indigo Park Security, K9 firms, multi-technical contractors and makers listed under (c).
- **Integrator scan:** all 918 alarm-licensed or alarm-centre-licensed firms not on the guarding list were read (latest filing each; micro-model filings skipped because micro firms are far below EUR 5M). 11 KBO numbers have no filing at NBB. Camera-only licence holders (about 700 firms) were not scanned; a security-first integrator holding only a camera licence could be missing.
- **Lists are from January 2024.** The April 2026 FOD lists were not found online.
- **Websites not readable:** g4s.com (HTTP 247), highsecurity.be (403), chubb.be (Cloudflare check), benoit.be (Cloudflare check), porteyes.be (TLS), companydata.com (bot check), companyweb.be (403).
- **Verisure** sells mostly home and small-business alarms; its fit for dock software is doubtful.
- **Drone law:** older press (2015, undated made-in.be) says commercial drone use was then forbidden in Belgium; not checked against current rules.
