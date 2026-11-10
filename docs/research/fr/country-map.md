# France: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show FR <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage (in the Senate PDFs a footnote or page number often sits inside a sentence).

Amounts are EUR, HT (hors taxes, excluding VAT) unless a line says otherwise. French pages write thousands with a space (14 600 000) and decimals with a comma (2,04 M€); TED records print plain digits (14600000 EUR). Légifrance answers a plain fetch with HTTP `403`, so the key law texts were saved through the app's Firecrawl fallback during the merge (8 pages, two of them unusable; see Saved but not cited). The consolidated codes (Code de la commande publique, Code de la sécurité intérieure, CGCT) are still not saved: the camera rules are cited from the law as published in the Journal officiel, and the CGCT delegation articles only as quoted by SDIS boards and a prefecture guide.

## Summary
- **No DJI or competitor dock is confirmed on an official French page.** The Senate's report on police and gendarmerie air means (n° 812, 30 Jun 2026) names no dock `0fc881b7`, and UGAP's drone framework has no dock lot `d4cecfee`. The one public-safety dock seen is a trial by the SDMIS du Rhône (Lyon fire service) with the start-up Uavia: "Un drone, protégé par un boîtier climatisé en été et chauffé en hiver, peut désormais décoller du toit de la caserne de Corneille", with the trial due to start "ce samedi 4 juillet" (Le Progrès, 6 Jul 2026) `0f816c32`. The dock maker is not on the page, which stops after three paragraphs (paywall) ⚠.
- **Large fleets, mostly bought on the civil market.** "La gendarmerie dispose d'un parc de 1 350 drones recensés en mai 2026"; "La police nationale dispose, pour sa part, de 830 drones" (Senate report 812) `0fc881b7`. The same report: "Une part prépondérante des appareils utilisés ... par les forces, qui sont issus du marché civil, provient de fabricants étrangers, en particulier chinois", and it asks to "renforcer les exigences de souveraineté relatives aux logiciels, aux données et aux composants" `0fc881b7`. No ban on Chinese drones was found ⚠.
- **Fire-service drones are moving under state aviation.** The national civil framework for SIS drones was "abrogé, depuis le 1er janvier 2026"; SIS will fly "sous l'autorité d'emploi de la direction générale de la sécurité civile et de la gestion des crises", and then "la prise en compte d'usages de drones particuliers, comme les vols automatiques ou autonomes, pourra s'envisager" (minister's answer, 3 Mar 2026) `e6f9361c`. Décret n° 2026-316 du 24 avril 2026 (JORF of 26 Apr 2026) lists "Les missions de la sécurité civile" among state needs for aircraft "mis en œuvre sous la responsabilité du directeur général de la sécurité civile et de la gestion des crises" `bc8d53eb`; that this covers SDIS drones is our reading ⚠.
- **The prefect's camera authorisation is the main brake on a permanent dock.** For police and gendarmerie it "est délivrée pour une durée maximale de trois mois, renouvelable", and the law says the processing "ne peut être permanente" (loi n° 2022-52, as published) `7959ad62`. A prefect's permanent drone authorisation for SDIS 58 (Nièvre) was withdrawn on 19 Jan 2026 `c4fb6f41` (legal blog). Municipal police "ne peuvent pas recourir à des drones" `d93b857c`.
- **Small purchases: no publicity or competition under 60,000 € HT since 1 Apr 2026.** Décret n° 2025-1386 raised the floor "de 40 000 euros à 60 000 euros hors taxes (HT) pour les marchés de fournitures ou de services"; that part entered into force "le 1er avril 2026" `d2cb6525`. In the three SDIS whose delegations were saved, the board president signs every "procédure adaptée" contract, i.e. everything below the EU threshold `7934fb58`, `4cb3c291`, `436cdc4d`.
- **UGAP's drone framework (14 600 000 EUR, concluded 18 Feb 2025) has no dock lot; one of its winners, Escadrone, sells the DJI Dock 3.** Lots run from tethered stations to drones under 25 kg and drone services `d4cecfee`; Escadrone ("Rang 2/2") `d4cecfee` lists "DJI Dock 3" with "Matrice 4D ou Matrice 4TD" `7554830b`. Whether a DJI Dock can be called off through UGAP is not on a saved page ⚠.
- **The French dock competitor changed hands.** Drone Volt (via InAirTech) took over Azur Drones' assets in summer 2026 and signed a protocol (27 Aug 2026) to sell them to Tonner Drones, including the "Drone in a box" system `04a74b87`, marketed "under the brand Skeyetech" `88ffccd3`. No French public-safety Skeyetech customer is on a saved page ⚠.
- **Recommendation: France has large fleets and, after the 2026 rule change, an opening for SDIS docks, but the sovereignty pressure is the highest in the study so far.** About 2,200 state drones `0fc881b7` (our sum ⚠), 97 SDIS plus BSPP and BMPM `044895da`, a DGSCGC that may allow automatic flights `e6f9361c`, and a 60,000 € floor that lets an SDIS buy a dock without a tender `d2cb6525`. Against that, the Senate wants sovereignty requirements on software, data and components `0fc881b7`, and the interior ministry said in 2020 it would avoid "matériel qui présenterait un niveau d'exposition non maîtrisé" `8d0e2608`. **What would make a DJI lead real:** an official page (an SDIS board deliberation, a TED or BOAMP award, a prefect's order) naming a DJI Dock at a French public body; the Lyon SDMIS dock maker; and any SDIS or municipal police dock flying under the new rules ⚠.

## A. Country basics

### A1. Languages
- "La langue de la République est le français." (Constitution, art. 2) `160adeeb`. "Les langues régionales appartiennent au patrimoine de la France." (art. 75-1) `160adeeb`. No regional language has a role in procurement or council papers ⚠. All research words are French.

### A2. Levels of government
- "Les collectivités territoriales de la République sont les communes, les départements, les régions, les collectivités à statut particulier et les collectivités d'outre-mer régies par l'article 74." (Constitution, art. 72) `160adeeb`.

| Level | French word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | ministères, préfectures, services d'achat | ⚠ | Yes: ministries, the Préfecture de police, SGAMI per zone ⚠, DEPAFI, SAILMI | `083b7e5e`, `67ec2a19`, `d6c53aba` |
| Region | région | 18 (13 in mainland) ⚠ | Yes | ⚠ (DGCL figures not saved) |
| Département | département | 101 (incl. 5 overseas) ⚠ | Yes | ⚠ |
| Intercommunal | EPCI à fiscalité propre: "21 métropoles, 14 communautés urbaines, 230 communautés d'agglomération et 987 communautés de communes" | "1 252" on 1 Jan 2026 | Yes | `d05cd138`, `34772bab` |
| Syndicates | syndicats | "8 113 début 2026" | Yes | `34772bab` |
| Municipality | commune: "le nombre de communes reste stable à 34 875" | 34 875 | Yes | `34772bab` |

- Each local body votes its own budget (block D) `ea61f22c`. SDIS are public bodies of their own (block B) `f2f52de2`.

### A3. Reforms in the last 5 years (since Nov 2021)
- **Police nationale reform (in force 1 Jan 2024):** one director per département, "directions départementales ou interdépartementales de la police nationale (DDPN/DIPN) organisées par filières métiers"; "La généralisation des DDPN a été mise en œuvre à marche forcée pour aboutir au 1er janvier 2024"; "Dans 49 départements, la direction locale de la police nationale est dite « interdépartementale » (DIPN)" (Senate report 816) `b1446ab1`. Central level by "décret n° 2023-530 du 29 juin 2023"; zonal level "au 1er décembre 2023" under "décret n° 2023-1013 du 2 novembre 2023" `b1446ab1`.
- **Police nationale drone buying centralised:** "les achats, auparavant dispersés entre les zones et les services, sont désormais centralisés" `0fc881b7`.
- **Polices municipales bill (pending):** "Adopté en première lecture par le Sénat le 10 février 2026", changed by the Assemblée's law committee "le 29 avril 2026", "pas été définitivement adopté" when the question was asked `8445f8cc`. It would allow municipal police drones as a trial (block F6) `d2ba8768`, `0a5344c3`.
- **Municipal elections, March 2026:** new councils re-delegate powers to the mayor "dès la séance d'installation du conseil municipal" `5b1df2aa`; SDIS boards renewed their delegations in 2026 (SDIS 54, D2026_072) `4cb3c291`.
- **Procurement floor raised** (block E11) `d2cb6525`.
- **Fire-service drones into state aviation** (block F1) `e6f9361c`, `bc8d53eb`.
- ⚠ Collectivité européenne d'Alsace (2021) and the loi Matras (2021) are not on saved pages; the pactes capacitaires it set up are (block D4) `3f34739c`, `55d6582f`.

### A4. EU, EEA or neither, and which EU rules apply
- **EU member.** TED notices cite the legal basis "32014L0024" (Directive 2014/24/EU) `083b7e5e`. Utilities (2014/25) and defence (2009/81) rules apply too ⚠.
- **Drone rules:** EU 2019/947 for civil drones; the arrêté "Espace" of 3 Dec 2020 for airspace `00c8e378`. State drones sit outside them (block F1) `4e87a853`.

## B. The accounts, per segment

| Segment | Body or bodies | Count | Separate buyer? | Proof |
| --- | --- | --- | --- | --- |
| Police (state) | Police nationale: DGPN, national directorates, zones, DDPN/DIPN per département (49 are DIPN); drone units under DNPAF | 1 force | One state buyer (Ministère de l'Intérieur), buying through SAILMI/BAM `67ec2a19` and the Préfecture de police (DFCPP, "Bureau de la Commande Publique et de l'Achat") `083b7e5e`; SGAMI per zone ⚠ | `b1446ab1`, `0fc881b7` |
| Gendarmerie (military force under Interior) | Gendarmerie nationale, air units; "parc de 1 350 drones" (May 2026) | 1 force | State buyer; its purchasing service is not on a saved page ⚠ | `0fc881b7` |
| Municipal police | "28 161 agents en 2023 ... employés par 3 812 communes ou établissements publics de coopération intercommunale (EPCI)" | 3 812 employers | The commune or EPCI | `d2ba8768` |
| Fire and rescue | 97 SDIS/SIS (one per département, incl. 2A, 2B and five overseas; Rhône is the SDMIS) plus the BSPP (Paris and the three inner départements) and the BMPM (Marseille): 99 rows in the 2024 interventions file | 97 + 2 | Each SDIS is a public body with its own board (conseil d'administration) and accounts under instruction M61 `f2f52de2`, `7934fb58`; the BSPP budget sits in the Préfecture de police "budget spécial" `55d6582f`; BSPP and BMPM are military ⚠ | `044895da`, `c14e06f9` |
| Civil protection (state) | DGSCGC: aircraft, helicopters and "29 drones, employés principalement par le déminage et les formations militaires de la sécurité civile"; UIISC units | 1 | State buyer; DEPAFI ran an aerial firefighting notice | `0fc881b7`, `55d6582f`, `d6c53aba` |
| Mountain, water and sea rescue | Mountain rescue is shared by gendarmerie, police and SDIS: "Le secours en montagne en offre une illustration aboutie"; SNSM (sea rescue) is an association ⚠ | | ⚠ | `0fc881b7` |
| Ambulance, EMS | SAMU/SMUR in public hospitals; HéliSMUR "relèvent ... d'une logique sanitaire" | | Hospitals (CHU, CH) ⚠ | `0fc881b7` |
| Coast guard, border | No single coast guard ⚠; the police fight irregular migration "dans le Nord et la Manche", partly paid by UK Sandhurst money | | State | `0fc881b7` |
| Customs | DGDDI; customs may fly camera drones under the 2022 law ("les douanes") | 1 | State ⚠ | `d2ba8768`, `c6243b70` |
| Prisons | Direction de l'administration pénitentiaire: counter-drone award of 2026 to "NUANCES TECHNOLOGIES; INEO INFRACOM" (counter-drone, not DFR) | 1 | State | `a12b7a7c` |
| Military police | The gendarmerie (above) | | | `0fc881b7` |
| Ports | Grands ports maritimes buy their own drone services: GPM de Dunkerque, "Prestations de surveillance de zones portuaires par drone et patrouille terrestre", awarded to "EAMUS CORK SECURITY"; Interior asked the market on "Stratégie de déploiement de drones dans les ports maritimes" | count ⚠ | Each GPM | `1ea98d2e`, `c55eecfe`, `67ec2a19` |
| Airports | Aéroports de Paris and others ⚠ | ⚠ | ⚠ | ⚠ |
| Municipalities | 34 875 communes, 1 252 EPCI | | Each | `34772bab`, `d05cd138` |
| Forestry, environment | ONF, OFB ⚠ (not read) | | | ⚠ |

- **Official lists:** SDIS: the DGSCGC interventions dataset on data.gouv.fr (CSV, downloadable) `044895da`, `c14e06f9`; communes and EPCI: DGCL (BANATIC download ⚠) `34772bab`, `d05cd138`; police structure: Senate report 816 `b1446ab1`.
- **Shared bodies:** SDIS are joint département and commune bodies (block D) `55d6582f`; joint purchasing groups ("conventions constitutives de groupement de commandes") are a board power at SDIS 28 `7934fb58`.
- **Bodies outside the state:** SNSM and the firefighters' federation FNSPF ⚠; drone service firms paid by public bodies (GPM Dunkerque) `1ea98d2e`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought

### Fire and rescue (SDIS), the best-documented chain
1. **Need:** the SDIS drone cell ("cellule drone") `858c0859` (dealer page, lead).
2. **Case and budget:** the board (conseil d'administration) votes the budget and changes to it (block D2) `4cb3c291`; the director (DDSIS) runs the service ⚠.
3. **Who signs:** the law, as quoted in SDIS 28's deliberation: the president "peut être chargé de prendre toute décision concernant la préparation, la passation, l'exécution et le règlement des marchés de travaux, de fournitures et de services pouvant être passés selon une procédure adaptée" (CGCT L.1424-30, quoted; not read on Légifrance ⚠) `7934fb58`.
4. **Signing limit sample (C9):**
   - SDIS 28 (15 Feb 2024): president: all "procédure adaptée" contracts; bureau: "marchés passés selon une procédure formalisée" `7934fb58`.
   - SDIS 54 (26 Jun 2026): president: all contracts "pouvant être passés selon une procédure adaptée" `4cb3c291`.
   - SDIS 81 (Dec 2025): bureau signs formal-procedure contracts, the president all MAPA `436cdc4d`.
   - SDIS 42 and SDIS 12 set lower internal tiers (40,000 €, 90,000 €, 5,000 €) in search snippets only; the PDFs are scans ⚠.
   - **Range:** in three of three saved SDIS the president alone signs everything below the EU threshold `7934fb58`, `4cb3c291`, `436cdc4d` (216,000 € HT for local supplies in 2026 ⚠, notice not saved).
5. **Above the EU threshold:** the commission d'appel d'offres (CAO), then the bureau or board `436cdc4d`, `7934fb58`.
6. **Control afterwards:** acts go to the prefecture ("Envoyé en préfecture le 14/12/2025") `436cdc4d`.
7. **Real drone examples:** SDIS 30, "ACQUISITION DE DRONES ET ACCESSOIRES", direct award notice (VEAT), "Awarded value: 100000 EUR" `5e3f6249`. SIS 2B, "PROJET LARGO ACQUISITION ET DEVELOPPEMENT D'UN DRONE POUR DES MISSIONS DE SECURITE CIVILE", won by Electric Aircraft Concept for 513402 EUR `dee14b53`, `73d3b005`.

### Communes (municipal police drones, once the bill passes)
- The council delegates to the mayor; the prefecture guide lists "Délégation de signature : articles L. 2122-22-4°, L. 3221-11, L. 4231-8, L. 5211-10" for commune, département, région and EPCI `5b1df2aa`. The delegation can be general, capped at an amount the council sets ("d'un montant inférieur à XX € HT (montant à fixer par l'assemblée)"), or capped at the EU thresholds `5b1df2aa`. Typical communal caps not sampled ⚠.
- The trial would need "la demande des maires territorialement compétents", "une convention de coordination avec l'autorité préfectorale" and a prefect's authorisation "pour une durée de trois mois" that "Le préfet pourrait y mettre fin à tout moment" `d2ba8768`. Some communes "ont déjà procédé à des investissements ... importants mais attendent depuis presque cinq ans l'autorisation de les utiliser" `d2ba8768`.

### Police nationale and Préfecture de police
- Need from units; buying centralised at the DNPAF and the GAM-PN; renewal of "environ un tiers du parc tous les trois ans" `0fc881b7`.
- Préfecture de police: framework "Fourniture de drones de capacité nationale" won by SNT2, concluded 12 Jun 2024 `083b7e5e`, `3832c8c5`; maximum "230 000 euro(s) HT sur quatre ans" `b42cdee5`.

### Gendarmerie
- Drone purchases: "2,04 millions d'euros en crédits de paiement en 2024, puis 0,91 million d'euros en 2025" `0fc881b7`. Signing levels inside the gendarmerie ⚠.

### Shared bodies and cost key
- SDIS are paid "pour une part prépondérante par les départements (58 %)", the rest by communes and EPCI `55d6582f`; the communal share and its legal cap ⚠.

### National drone plans (C10)
- Gendarmerie "1 350 drones" and "environ 1 200 télépilotes"; police nationale "830 drones", "596 télépilotes de proximité"; Préfecture de police UMA "34 drones opérationnels propres"; sécurité civile "29 drones" `0fc881b7`.
- Medium endurance: the "DT46 expérimenté par la gendarmerie", at a cost "proche d'un million d'euros" `0fc881b7`.
- The report names no dock, no drone-in-a-box and no DFR programme `0fc881b7`. Interior's market call on drones in seaports (23 Mar 2026) `67ec2a19`.

### Native names in the chain
- conseil d'administration du SDIS (CASDIS), bureau, président du conseil d'administration, commission d'appel d'offres (CAO), délibération, recueil des actes administratifs (RAA) `436cdc4d`, `7934fb58`, `4cb3c291`; conseil municipal, délégation de signature `5b1df2aa`; DDPN/DIPN `b1446ab1`; DNPAF, GAM-PN, UMA `0fc881b7`.

### Champions and where they speak (C11)
- SDIS drone cell contacts are named by rank ("adjudant-chef", "colonel", "lieutenant") at SDIS 19, 29, 71 and 95 on a dealer page `858c0859`; the police have "télépilotes de proximité" and specialised drone units `0fc881b7`. The usual title (référent drone, chef de cellule drone) is not on a saved page ⚠. Events: block I4.

## D. How the money flows
1. **Sources.**
   - SDIS: consolidated SIS budget "5,6 milliards d'euros" (2022), "financés en très grande partie par les collectivités territoriales, et pour une part prépondérante par les départements (58 %)" `55d6582f`.
   - State: programme 161 Sécurité civile, "994,9 millions d'euros en autorisations d'engagement" in the 2026 budget bill `55d6582f`.
   - UK money: "accords de Sandhurst", "10,7 millions d'euros en 2025", which pay for "l'acquisition et la maintenance de drones" `0fc881b7`.
   - Seized drones: AGRASC handed "130 drones saisis ou confisqués" (Dec 2023) and "163 appareils supplémentaires" (Jan 2026) to the Préfecture de police `0fc881b7`.
   - Communes: local taxes and state grants (DGF) ⚠.
2. **Budget calendar:** "Budget primitif voté avant le 1er janvier (adoption possible jusqu'au 15 avril)"; in an election year the limit "est reportée au 30 avril"; budget supplémentaire and "décisions modificatives" during the year; the budget debate (DOB) "dans un délai de deux mois précédant l'examen" `ea61f22c`. SDIS boards vote changes too ("Décision modificative n° 1 de l'exercice 2026", 26 Jun 2026) `4cb3c291`. Buying moments: October to December, March to April, June.
3. **Budget line:** SDIS investment under instruction M61 `f2f52de2`; SDIS 28 delegates "la liste des matériels de moins de 500 € à acquérir en investissement" `7934fb58` (so a drone is an investment item ⚠, our reading). SDIS may borrow: the president is delegated "la réalisation des emprunts destinés au financement des investissements prévus par le budget" `4cb3c291`.
4. **Grants and outside money.**
   - **Pactes capacitaires** (state co-funding of SDIS equipment): "destinés à renforcer les moyens opérationnels des SIS par l'acquisition de matériels cofinancés par l'État" `3f34739c`; the 2023 budget gave 158 M€, "dont 150 millions d'euros pour les moyens ... consacrés aux « feux de forêt », et 8 millions d'euros pour les risques complexes et émergents (RCE)" `55d6582f`. Drones inside the pactes ⚠.
   - **Fonds vert, "Prévenir les risques d'incendies de forêt":** funds "systèmes de détection précoce des départs de feux (dont acquisition d'équipements de télédétection tels que drones ou caméras notamment)"; beneficiaries include "Les services d'incendie et de secours (SDIS)" `d8fefbbe`. A dealer says the applicant pays "un investissement minimum de 20%" `858c0859` (lead).
   - EU funds (ISF, UCPM, FEDER) and the FIPD for municipal video ⚠ not checked.
5. **Free or provider-funded models:** seized drones from AGRASC `0fc881b7`; drone surveillance bought as a service (GPM Dunkerque) `1ea98d2e`; a drone donated to Béziers municipal police by Instadrone `c3da719c`. No vendor-funded public-safety dock network found ⚠.
6. **Where published:** Senate and Assemblée budget reports `55d6582f`, `0c6cbd48`, `0fc881b7`, `669db405`; SDIS recueils and deliberations `4cb3c291`, `436cdc4d`; aides-territoires `d8fefbbe`; TED (block E).

## E. Buying routes and money bands
1. **Law:** Code de la commande publique (CCP); the consolidated code is not saved (Légifrance) ⚠. The 2025 decree that changed R. 2122-8 is saved from Légifrance `d2cb6525`. Local delegation rules (CGCT L.1424-30 for SDIS, L. 2122-22 for communes) are quoted in `7934fb58`, `5b1df2aa`.
2. **Small-purchase limit (dispense de procédure):** décret n° 2025-1386 du 29 décembre 2025 (JORF n°0305 of 30 Dec 2025) "rehausse le seuil de dispense de publicité et de mise en concurrence préalables pour les marchés de faible montant, de 40 000 euros à 60 000 euros hors taxes (HT) pour les marchés de fournitures ou de services et de 40 000 euros à 100 000 euros pour les marchés de travaux" (art. R. 2122-8 CCP) `d2cb6525`. Art. 3: the works part entered into force "le 1er janvier 2026", the supplies and services part "le 1er avril 2026" `d2cb6525`. So a drone or a dock under 60,000 € HT can be bought without publicity or competition since 1 Apr 2026 (40,000 € before) `d2cb6525`. The prefecture guide still says "inférieur à 40 000 € HT" (written in Apr 2024) `5b1df2aa`. Bodies' own lower tiers: block C4 ⚠.
3. **Bands above it:** from the floor to the EU threshold, "procédure adaptée" (MAPA), method set by the buyer; above it, "procédure formalisée" (appel d'offres) with a CAO `7934fb58`, `436cdc4d`. BOAMP publication for MAPA above 90,000 € HT ⚠; TED above the EU thresholds `d4cecfee`. EU thresholds 2026 to 2027: 140,000 € HT (central state supplies and services), 216,000 € HT (other buyers incl. SDIS), 432,000 € HT (utilities), 5,404,000 € HT (works) ⚠ (the avis of 13 Jan 2026 is listed in that day's JORF `73b8b8f7`, but its text is not saved).
4. **Utilities and defence:** ports and airports buy as entités adjudicatrices (utilities rules) ⚠; defence and security contracts for gendarmerie and DGA ⚠. DMAé runs a drone framework "au profit des forces armées et de sécurité" `bf7c05a9`.
5. **Frameworks and central purchasing bodies.**
   - **UGAP** (Union des Groupements d'Achats Publics): "Solutions d'équipements de communication satellitaire et solutions d'aéronefs sans équipage à bord, options, prestations de maintenance, pièces de rechange et prestations au moyen d'aéronefs sans équipage à bord"; "Estimated value: 14600000 EUR"; "Contract concluded: 2025-02-18"; award notice published 11 Jul 2025 `d4cecfee`, `e43f1d49`. Lots: tethered stations ("Stations filaires d'alimentation et de communication ... captifs au sol"), rotary drones up to 100 g, 1 kg, 4 kg and 25 kg, fixed wing up to 15 kg, surveillance services, aerial capture and inspection services `d4cecfee`. Winners: TELESPAZIO FRANCE, ELISTAIR, SYANS, NOVADEM, FLYING EYE, HEXADRONE, DRONE VOLT, VENTURA ASSOCIATES FRANCE (with EXTENSEE), DRONOTEC, AIRBUS DEFENCE AND SPACE SAS, ESCADRONE, SCORPE, and FLYING EYE with "DRONE FORCE et INSTADRONE" `d4cecfee`. **No lot names a dock, a docking station or drone-in-a-box** `d4cecfee`. End date and call-off rules ⚠; whether DJI Docks are in the UGAP catalogue ⚠ (ugap.fr did not answer).
   - **Préfecture de police "drones de capacité nationale"** framework: 230,000 € HT maximum over four years, SNT2 `b42cdee5`, `083b7e5e`.
   - **Interior (SAILMI, Bureau des achats métiers):** the seaports market call `67ec2a19`; a framework for "systèmes de réception des trames de signalement électronique des drones" worth "7469364.17 EUR" (counter-drone side) `6e7c4b28`.
   - **DEPAFI:** aerial firefighting notice `d6c53aba`.
   - **2020 ministry framework:** 650 drones for "près de 4 millions d'euros hors TVA, sur quatre ans" `8d0e2608`.
   - UGAP call-offs are not published per buyer ⚠; the trace is the buyer's own decision.
6. **Joint purchases:** "approuver les conventions constitutives de groupement de commandes" is a board power at SDIS 28 `7934fb58`.
7. **Rental and drone services:** bought as service contracts (GPM Dunkerque) `1ea98d2e`; UGAP has service lots `d4cecfee`. Since décret 2026-316, state needs may also be met with aircraft "n'appartenant pas à l'Etat" under conditions, such as aircraft used "dans le cadre d'un contrat conclu avec l'Etat" `bc8d53eb`. Civilian contractors flying for police ⚠.
8. **Innovation procurement:** the SIS 2B LARGO research and development contract `dee14b53`. DGA innovation partnerships ⚠.
9. **Gifts:** AGRASC transfers of seized drones `0fc881b7`; Instadrone's donation to Béziers `c3da719c`. Donation rules for SDIS ⚠.
10. **Urgency and single supplier:** SDIS 30 used a VEAT (award without prior publication) for 100,000 € of drones `5e3f6249`; the legal ground ⚠.
11. **Changes in the last 24 months:** the floor raised to 60,000 € (supplies, 1 Apr 2026) and 100,000 € (works, 1 Jan 2026) `d2cb6525`; EU thresholds lowered from 1 Jan 2026 ⚠; municipal police drone trial pending `8445f8cc`.
12. **Complaints:** référé contractuel before the "Tribunal administratif de Paris"; the "Médiateurs des entreprises" for Interior contracts `083b7e5e`. Conseil d'État rulings are public (ArianeWeb) `a14ef4aa`.

## F. Permissions to fly drones and docks
1. **State aircraft.**
   - Police, gendarmerie, customs and state civil-security drones fly under the "Arrêté du 24 mars 2023 fixant les conditions d'utilisation des aéronefs militaires et des aéronefs appartenant à l'Etat et utilisés par les services de douanes, de sécurité publique et de sécurité civile qui circulent sans équipage à bord" (JORF n°0076 of 30 Mar 2023) `4e87a853`, `49eb7452`, `1bafc664`. It replaced the arrêté of 24 Dec 2013, old acts staying usable "dans la limite de deux ans après l'entrée en vigueur" `49eb7452`. In force.
   - Three categories: "Ouverte-Aéronautique d'Etat", "Intermédiaire-Aéronautique d'Etat" and "Certifiée-Aéronautique d'Etat" `4e87a853`, `49eb7452`. The open category needs "une exploitation en vue directe" `4e87a853`.
   - In 2021 the ministry said gendarmerie drones "disposent du statut d'aéronefs d'État", while police drones then flew under civil rules `ba8ee010`. Décret 2026-316 now lists "Les missions de la police nationale", "Les missions des douanes" and "Les missions de la sécurité civile" as state needs for non-military aircraft under the DGSCGC, DGPN and DGDDI `bc8d53eb`.
   - **Fire services (SDIS, SIS):** the national framework that let them fly was "abrogé, depuis le 1er janvier 2026"; the Government is putting their drones into "la réglementation aéronautique de l'État", with the DGSCGC as "autorité d'emploi", "tirant parti de la modification législative apportée à ce régime par la loi du 30 avril 2025" (QE 11412, answer of 3 Mar 2026) `e6f9361c`. Décret n° 2026-316 du 24 avril 2026 "pris pour l'application de l'article L. 6100-1 du code des transports" (JORF n°0099 of 26 Apr 2026), "entre en vigueur le lendemain de sa publication" `bc8d53eb`. It does not name SDIS; that SDIS drones fall under "les missions de la sécurité civile" is our reading ⚠. The law of 30 Apr 2025 is not saved ⚠.
   - Military air traffic rules for drones: arrêté of 27 Jul 2026, with "Vol hors vue" `43da618c` (law blog copy, weak).
2. **Registration:** open and intermediate state drones are "enregistré par l'autorité d'emploi concernée" `4e87a853`; certified ones go on a register `49eb7452`. No public register found ⚠.
3. **Operator approval and training:** intermediate use needs "un scénario standard approuvé" or "une autorisation d'exploitation" from the autorité d'emploi after a risk analysis; "En cas d'urgence ou de nécessités opérationnelles" the analysis may be skipped; a body that is not an autorité d'emploi "doit conclure un protocole" with one `49eb7452`. Training: gendarmerie at "Cazaux dans les Landes" (2021) `ba8ee010`; the CNIFAG trains gendarmerie pilots (2025) `669db405`.
4. **BVLOS and docks:** no French rule found that names a dock, a station d'accueil or drone-in-a-box ⚠ (the 2023 arrêté checked `4e87a853`). Automatic or autonomous SIS flights "pourra s'envisager" once SIS drones are in state rules `e6f9361c`. In the civil world, Skeyetech flew "over 62,000 autonomous BVLOS" flights (Tonner Drones release) `88ffccd3`; its approval is not on a saved page ⚠.
5. **Airspace:** civil drones follow the arrêté "Espace" of 3 Dec 2020; its revision restarted at the SGDSN "Depuis la fin de l'année 2024" (answer of 11 Sep 2025); national standard scenarios ran "jusqu'au 1er janvier 2026" `00c8e378`, `eba1c9f4`. The arrêté of 23 Dec 2025 changing "Espace" is not saved ⚠.
6. **Camera and privacy rules.**
   - Law: the CSI chapter on aircraft cameras (L. 242-1 ff.), as written by loi n° 2022-52 du 24 janvier 2022 (saved as published in the JORF, not as consolidated) `7959ad62`. The processing "doit être strictement nécessaire à l'exercice des missions concernées" and "Elle ne peut être permanente." `7959ad62`.
   - Prefect's authorisation (L. 242-5): "décision écrite et motivée du représentant de l'Etat dans le département ou, à Paris, du préfet de police"; it "fixe le nombre maximal de caméras" and "est délivrée pour une durée maximale de trois mois, renouvelable" `7959ad62`, `ec2c7e11`. Images kept "7 jours" at most; no sound, no facial recognition `d93b857c`.
   - Police, gendarmerie, customs, military: décret n° 2023-283 du 19 avril 2023 (JORF n°0093 of 20 Apr 2023), which writes R. 242-8 ff. "Dans le cadre de l'autorisation prévue à l'article L. 242-5" `c6243b70`; the Conseil d'État rejected the challenges on 30 Dec 2024 `a14ef4aa`.
   - Fire services: L. 242-6, now for "les marins-pompiers" too `7959ad62`, and décret n° 2022-712 du 27 avril 2022 (CNIL RU-067) `cf25f6b4`, `a759fe8f`; formality: "Envoi préalable à la CNIL d'un engagement de conformité" `ec2c7e11`. The CNIL pages describe no prefect step for SDIS, yet the Nièvre prefect issued one `c4fb6f41` ⚠.
   - Municipal police: "les polices municipales ne peuvent pas recourir à des drones" `d93b857c`. **Pending:** the polices municipales bill would allow drones as a trial after a prefect's authorisation `0a5344c3`, `d2ba8768`, `8445f8cc`.
7. **Dock site permits:** nothing found ⚠.
8. **Civil operators:** EU 2019/947 and the arrêté "Espace" `00c8e378`; ports buy drone surveillance as a service `1ea98d2e`.
9. **Public records:** prefects' orders appear in each prefecture's recueil des actes administratifs (the Nièvre order is "58-2026-01-19-0002") `c4fb6f41`; Conseil d'État rulings `a14ef4aa`; parliamentary questions `e6f9361c`, `00c8e378`; TED `d4cecfee`.
10. **Time to permit and what repeats for a dock:** time not found ⚠. A police dock needs the prefect's camera decision renewed at least every three months `7959ad62`; a permanent authorisation is legally fragile (Nièvre, withdrawn "in extremis") `c4fb6f41`.
11. **Chinese drones.**
    - **Senate report 812 (30 Jun 2026):** "Une part prépondérante des appareils utilisés ... par les forces, qui sont issus du marché civil, provient de fabricants étrangers, en particulier chinois. Or, les drones de police ou de gendarmerie peuvent recueillir des images, des coordonnées et des informations particulièrement sensibles"; it asks to "renforcer les exigences de souveraineté relatives aux logiciels, aux données et aux composants" `0fc881b7`. A recommendation, not a ban.
    - **Minister's answer (QE 28953, 3 Nov 2020):** public contracts "sont donc accessibles à des sociétés étrangères"; the ministry "sera particulièrement vigilant à ne pas opter pour du matériel qui présenterait un niveau d'exposition non maîtrisé" `8d0e2608`. The question warned of "les risques que cet appel d'offres soit remporté par le leader chinois du secteur, DJI" `8d0e2608`; QE 29887 got no answer ("Question clôturée le 21 juin 2022") `0320d404`.
    - **Trade press (2021, citing Intelligence Online):** "Un audit commandé par le ministère a ainsi émis des doutes sur le logiciel DJI Assistant" `a3f0a284` (weak). FOB shows "Un micro-drone DJI utilisé par la Police nationale" (2020) `e8eac7e1`.
    - Counter-drone (not DFR): a new interministerial organisation from 1 Nov 2026, SGDSN coordinating `9a1181df`.
    - ⚠ No 2024 to 2026 ministry, SGDSN or ANSSI decision on DJI found.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "HTTP `403`" means the robots.txt call itself was refused; `000` means no answer.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | data.gouv.fr SDIS interventions dataset | DGSCGC | 97 SDIS + BSPP + BMPM, yearly | Free | Blocks admin and search paths | Data API, CSV | `044895da`, `c14e06f9` (no drone) | Universe import | None |
| 1 | Accounts | collectivites-locales.gouv.fr | DGCL | Communes, EPCI, budget rules | Free | Drupal default (blocks system paths) | BANATIC download ⚠ | `34772bab`, `d05cd138`, `ea61f22c` (no drone) | Universe import | None |
| 1 | Accounts | Senate reports (senat.fr) | Sénat | Police structure, fleets | Free | Blocks `/recherche/`, `/basile/` and parameters; `/rap/` allowed | PDF per report | `0fc881b7`, `b1446ab1` | Proof pages | None |
| 2 | Decisions | SDIS recueils and deliberations (sdis81.fr, sdis28.fr, sdis54.fr) | SDIS | Board decisions, delegations | Free | sdis81 allows all but form uploads; sdis28 no robots file (`404`); sdis54 Joomla default | PDF | `436cdc4d`, `7934fb58`, `4cb3c291` (no drone yet) | Saved search per SDIS ⚠ | None |
| 2 | Decisions | Prefecture guides and recueils (loire-atlantique.gouv.fr and others) | Prefectures | Legality guides, prefects' drone orders | Free | No robots file (`404`) | PDF | `5b1df2aa`; Nièvre order number on `c4fb6f41` | Saved search ⚠ | None |
| 3 | Tenders | TED (ted.europa.eu), buyer country FRA | EU Publications Office | EU notices | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `d4cecfee`, `5e3f6249`, `dee14b53`, `1ea98d2e`, `3832c8c5` | Tender connector | None |
| 3 | Tenders | boamp.fr | DILA | National notices (MAPA and above) | Free | Blocks login, download and RSS paths | Open data API ⚠ | not searched ⚠ | Tender connector ⚠ | ⚠ |
| 3 | Tenders | marches-publics.gouv.fr (PLACE) | State | State tender documents | Free | Allows all | ⚠ | not searched ⚠ | ⚠ | ⚠ |
| 3 | Frameworks | ugap.fr | UGAP | Catalogue, drone offers | Free ⚠ | No answer (`000`) | ⚠ | none saved | Manual | ⚠ |
| 3 | Thresholds and law | legifrance.gouv.fr | DILA | JORF and codes | Free | robots.txt refused (`403`); pages `403` to plain fetch | Légifrance API (PISTE key) | `d2cb6525`, `bc8d53eb`, `4e87a853`, `c6243b70`, `7959ad62` (via Firecrawl) | Proof pages; Firecrawl or API only | **PISTE API key** |
| 3 | Thresholds | economie.gouv.fr (DAJ) | Ministry of the Economy | Threshold notices, guides | Free | robots.txt refused (`403`) | None | none saved | Manual | Paste by hand |
| 3 | Thresholds | marche-public.fr | Private | Copies of decrees | Free | Blocks PDFs and some folders | None | `ed65f0ba` (lead; official copy `d2cb6525`) | Lead only | None |
| 4 | Budget | Senate and Assemblée budget opinions | Parliament | Programme 161, gendarmerie and police means | Free | As row 1; assemblee-nationale.fr blocks old and shop paths | PDF | `55d6582f`, `0c6cbd48`, `669db405` | Saved search | None |
| 5 | Grants | aides-territoires.beta.gouv.fr | State | Fonds vert and other grants | Free | `crawl-delay: 30` for all and for ClaudeBot | API ⚠ | `d8fefbbe` | Saved search | None |
| 6 | Flight rules | defense.gouv.fr (DSAÉ); Légifrance | Ministère des Armées | State drone arrêtés | Free | Drupal default | PDF | `49eb7452`, `1bafc664`, `4e87a853` | Proof pages | None |
| 7 | Privacy | cnil.fr | CNIL | Camera drone rules, RU-067 | Free | Drupal default | PDF | `d93b857c`, `cf25f6b4`, `ec2c7e11` | Saved search | None |
| 7 | Courts | conseil-etat.fr (ArianeWeb) | Conseil d'État | Rulings | Free | No robots file (`404`) | None | `a14ef4aa` | Proof pages | None |
| 8 | Parliament | questions.assemblee-nationale.fr; assemblee-nationale.fr; senat.fr questions | Parliament | Written questions and answers | Free | Same file on both AN hosts (blocks shop, old and jury paths) | Open data ⚠ | `e6f9361c`, `8d0e2608`, `ba8ee010`, `00c8e378` | Saved search | None |
| 9 | Training | Parliament reports only | | Cazaux, CNIFAG | | | | `ba8ee010`, `669db405` | ⚠ | ⚠ |
| 10 | Events | salondesmaires.com; pompiers.fr; milipol.com | Organisers; FNSPF | Programmes, exhibitors | Free | salondesmaires and pompiers WordPress default; milipol `403` to fetch ⚠ | None | `02d699de`; `9fc9a290` (no congress text) | Event pages | None |
| 11 | News | leprogres.fr; france3-regions.franceinfo.fr; ici.fr; Google News | EBRA; France Télévisions; Radio France | Local drone stories | Free; Le Progrès paywalled | **leprogres.fr forbids anthropic-ai and Claude-Web** (others: search and service paths); **france3-regions forbids ClaudeBot, Claude-User, Claude-SearchBot and anthropic-ai**; **ici.fr forbids ClaudeBot, Claude-Web and anthropic-ai** | Google News RSS | `0f816c32`, `0822420c`, `c3da719c` | Saved search; Google News | Wayback for paywalls |
| 11 | Trade media | helicomicro.com; forcesoperations.com; theatrum-belli.com; 83-629.fr; laquadrature.net | Private | Drone policy and law news | Free | helicomicro and theatrum-belli `crawl-delay: 10`; **83-629.fr forbids ClaudeBot, anthropic-ai and Claude-Web**; forcesoperations allows all | RSS ⚠ | `2af58344`, `e8eac7e1`, `a3f0a284`, `c4fb6f41`, `0a5344c3` | Newsroom feed ⚠ | None |
| 12 | Dealers | escadrone.com; studiosport.fr | Dealers | DJI Dock 2 and 3 offers, SDIS references | Free | Block cart, account and quote paths | None | `7554830b`, `57ef7bda`, `858c0859` | Lead only | None |
| 13 | Competitors | webdisclosure.com; boursorama.com; thedefensepost.com | Issuers; press | Azur Drones, Tonner Drones, Drone Volt | Free | webdisclosure blocks `/search`; boursorama blocks ajax and account paths; thedefensepost allows all | None | `88ffccd3`, `04a74b87`, `b1bc261c` | Saved search | None |
| 13 | Competitors | gicat.com | GICAT | Security industry catalogue | Free | robots.txt refused (`403`) | PDF | `c6a5ea9d` | Lead only | None |
| 14 | Job ads | **not searched** ⚠ (candidates: Place de l'emploi public, SDIS sites) | | | | ⚠ | ⚠ | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of paywalled pages | Free | No answer (`000`) | Wayback API (`429` during drafting) | none used | Fallback in the collectors | None |

Other hosts: interieur.gouv.fr has a Drupal default robots.txt but answers its pages with `403` to plain fetch (police, gendarmerie, DGSCGC pages); gendarmerie.interieur.gouv.fr has no robots file (`404`); instagram.com forbids all (`Disallow: /`) and is a login wall.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** French only.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): France already maps to the French list (`FR: "fr"`), which was built from Belgian pages: drone words `drone`, `drones`, `aéronef sans pilote`; dock words `drone-in-a-box`, `station d'accueil`, `dock`, `station de drones`, `drones automatisés`, `drone autonome`, `primo-intervenant`, `premier intervenant`, `drone en première intervention`; agency words `police`, `gendarmerie`, `pompiers`, `sapeurs-pompiers`, `préfecture`. On French pages, `aéronef sans pilote`, `station d'accueil` and the first-responder phrases were **not** seen ⚠; the French state writes "aéronefs sans équipage à bord" `4e87a853`. Suggested additions (each seen on a page in the list below): `aéronefs sans équipage à bord`, `télépilote`, `boîtier climatisé`, `SDIS`, `SDMIS`, `police municipale`, `police nationale`.

1. **Drone:** drone, drones `ba8ee010`; "aéronefs sans équipage à bord" `4e87a853`, `d4cecfee`; télépilote, télépilotes `ba8ee010`, `0fc881b7`; "télé-pilotes" `669db405`; "micro-drones du quotidien" `f25806bd`; "drones de capacité nationale" `e8eac7e1`, `3832c8c5`; "drone de levage" `0822420c`; "caméras installées sur des aéronefs" `c4fb6f41`; "caméras aéroportées" `d93b857c`.
2. **Dock:** "Drone-in-a-Box" `88ffccd3`; "Drone in a box" `04a74b87`; "docking station" (English) `b1bc261c`; "station pour drones automatisés", "Station compacte drones automatisés" `57ef7bda`; "Drone de surveillance automatisé" `7554830b`; "drone autonome", "boîtier climatisé" `0f816c32`. ⚠ `station d'accueil` and `drone premier intervenant` are not on a saved French page.
3. **DFR:** "Drone as First Responder (DFR)" only on a Belgian-focused dealer page in English `c468ef82`. No French DFR phrase found ⚠.
4. **DJI as written:** "DJI Dock 3", "Matrice 4D ou Matrice 4TD" `7554830b`; "DJI Dock 2", "Matrice 3D", "Matrice 3TD" `57ef7bda`; "DJI Assistant" `a3f0a284`.
5. **Competitors and suppliers:** Azur Drones, Skeyetech, Tonner Drones, Drone Volt `88ffccd3`, `04a74b87`; Uavia `0f816c32`; UGAP winners Telespazio France, Elistair, Syans, Novadem, Flying Eye, Hexadrone, Dronotec, Airbus Defence and Space, Escadrone, Scorpe, Instadrone `d4cecfee`; Rivolier, Milton-Innovation `a3f0a284`.
6. **Agencies:** SDIS `5e3f6249`; SDMIS `0f816c32`; SIS 2B `dee14b53`; BSPP, BMPM, VRID ("Véhicule de Reconnaissance et d'Interventions par Drones") `a03d169a`; gendarmerie nationale, police nationale `ba8ee010`; "Préfecture de police" `3832c8c5`; police municipale `c3da719c`; "autorité d'emploi", DGSCGC `e6f9361c`; "Grand port maritime" `1ea98d2e`.
7. **Procurement:** "accord-cadre", "appel d'offres", "hors TVA" `8d0e2608`; "bons de commande" `5a243ff5`; "appel à compétences" `67ec2a19`; "procédure adaptée", "procédure formalisée" `7934fb58`; "dispense de publicité et de mise en concurrence" `d2cb6525`; "groupement de commandes" `7934fb58`; "Rang 1/2" `d4cecfee`.
8. **Decision and budget:** délibération, conseil d'administration, bureau `7934fb58`; "Décision modificative" `4cb3c291`; "budget primitif", "décisions modificatives" `ea61f22c`; "crédits de paiement", "projet de loi de finances" `669db405`; arrêté, "abroge" `c4fb6f41`.
9. **Permission:** "autorisation d'exploitation", "scénario standard" `49eb7452`; "vue directe" `4e87a853`; "Vol hors vue" `43da618c`; "engagement de conformité" `ec2c7e11`; "décision écrite et motivée" `7959ad62`; "catégorie « spécifique »", "catégorie « ouverte »" `00c8e378`.
10. **Counter-drone (keep apart, not DFR):** "lutte anti-drones" `669db405`, `9a1181df`; "drones aériens malveillants" `9a1181df`; "lutte anti-drone" `a12b7a7c`.
11. **Events:** "Salon des Maires et des Collectivités Locales" `02d699de`. ⚠ Congrès national des sapeurs-pompiers and Milipol are not on saved pages.

## I. Market context
1. **Drone and dock users.**

   | Body | What | Dock? | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | SDMIS du Rhône (Lyon) | Drone in a climate-controlled box on the roof of the Corneille station, Uavia AI software, drowning response, trial due from 4 Jul 2026 | **Yes (box on a roof); maker not named ⚠** | Weak (one press page, paywalled) | `0f816c32` |
   | Gendarmerie nationale | 1 350 drones (May 2026), about 1 200 pilots; "près de 900 appareils" in the Oct 2025 budget opinion | No dock word | Strong (parliament) | `0fc881b7`, `669db405` |
   | Police nationale | 830 drones, 596 local pilots (2025 to 2026); 257 drones in 2021 | No dock word | Strong (parliament) | `0fc881b7`, `ba8ee010` |
   | Préfecture de police | "34 drones opérationnels propres"; "drones de capacité nationale" framework, SNT2 (2024) | No | Strong (Senate, TED) | `0fc881b7`, `083b7e5e` |
   | DGSCGC (sécurité civile) | 29 drones, mainly bomb disposal and the military civil-security units | No | Strong | `0fc881b7` |
   | SDIS 30 (Gard) | Drones and accessories, 100 000 EUR direct award (2024); a lifting drone (2026) | No | Strong (TED), press | `5e3f6249`, `0822420c` |
   | SIS 2B (Haute-Corse) | LARGO heavy-lift drone, Electric Aircraft Concept, 513402 EUR | No | Strong (TED) | `dee14b53` |
   | SDIS 49 (Maine-et-Loire) | "10 télépilotes certifiés et de 3 drones opérationnels" | No | Own site | `a35464cb` |
   | SDIS 58 (Nièvre) | Permanent drone camera authorisation, withdrawn 19 Jan 2026 | No | Weak (legal blog) | `c4fb6f41` |
   | BSPP, BMPM | Drone teams; the BSPP "VRID" vehicle | No | Weak (blog, 2023) | `a03d169a` |
   | Police municipale, Béziers | Drone donated by Instadrone (Dec 2024), not allowed to fly | No | Press | `c3da719c` |
   | Police municipale, Évry | Instagram post that an installer is fitting a DJI Dock 3 | **Lead only ⚠** (login wall, not saved) | None | ⚠ |
   | GPM de Dunkerque | Port surveillance "par drone", EAMUS CORK SECURITY (2025) | No dock word | Strong (TED) | `1ea98d2e` |
   | CH Valenciennes | "VERTIPORTS" for medical sample drones | A drone shelter, not public safety | Strong (TED) | `5a243ff5` |

   **No Confirmed DJI dock.** The only dock seen at a public-safety body is the Lyon SDMIS trial, maker unknown `0f816c32` ⚠.
2. **DJI dealers and integrators:** Escadrone sells the "DJI Dock 3" `7554830b` and holds UGAP "Rang 2/2" `d4cecfee`; it lists SDIS drone-cell references `858c0859`. Studiosport sells the "DJI Dock 2" `57ef7bda`. Instadrone, UGAP co-contractor with Flying Eye `d4cecfee`, donated Béziers' drone `c3da719c`. Rivolier and Milton-Innovation were tipped for the 2020 ministry framework `a3f0a284` (weak). Which brands each UGAP winner offers is not on the notice ⚠.
3. **Competitors and dock networks:**
   - **Azur Drones (Skeyetech):** Drone Volt's InAirTech was named buyer of the assets by the "Tribunal de commerce de Bordeaux" in summer 2026; the 27 Aug 2026 protocol sells them to Tonner Drones, "conditionnée à l'accord de l'administrateur judiciaire" `04a74b87`, `88ffccd3`, `b1bc261c`. Skeyetech is "déployé opérationnellement sur des infrastructures critiques" `c6a5ea9d` (industry catalogue). No public-safety customer or contract end date on a saved page ⚠.
   - **Uavia** (software, SDMIS trial) `0f816c32`.
   - **Elistair** wins UGAP's tethered-station work ⚠ (the notice does not match lots to winners) `d4cecfee`.
   - Parrot ⚠ (no saved page). Switching windows: no contract end dates on the saved notices ⚠.
4. **Bodies, events, media:** Salon des Maires, "Du 24 au 26 novembre 2026", Paris Expo Porte de Versailles `02d699de`. EU knowledge-network note on French rescue drones `237a1da3`. Trade media: Helicomicro `2af58344`, FOB `e8eac7e1`, Theatrum Belli `a3f0a284`. ⚠ No national drone strategy for public safety found.
5. **Parliament:** Senate report 812 (fleets, sovereignty) `0fc881b7`; QE 29476 (2021 fleet) `ba8ee010`; QE 28953 and 29887 (the 650-drone tender and DJI fears) `8d0e2608`, `0320d404`; QE 11412 (SIS drones into state rules) `e6f9361c`; QE 19293 (municipal police drones) `8445f8cc`; QE 6611 and Mme Berthet's Senate question (civil urban flights, 2025) `eba1c9f4`, `00c8e378`; QE 12910 (drone threat, counter-drone) `bfe5833b`; 2026 gendarmerie budget opinion `669db405`.
6. **Price benchmarks** (excl. VAT unless said):
   - Gendarmerie drone purchases: "2,04 M€ en 2024, avant de s'établir à 905 000 euros en 2025" (crédits de paiement) `669db405`.
   - 2020 ministry framework: "près de 4 millions d'euros hors TVA, sur quatre ans" for 650 drones `8d0e2608`; "budgétisé à hauteur de 3,8 M€" `e8eac7e1`.
   - Préfecture de police framework: 230 000 euro HT maximum over four years `b42cdee5`.
   - UGAP drone framework: 14600000 EUR estimated `d4cecfee`.
   - SDIS 30 drones and accessories: 100000 EUR; SIS 2B heavy-lift research: 513402 EUR `5e3f6249`, `dee14b53`.
   - Gendarmerie DT46 medium-endurance drone: "proche d'un million d'euros" `0fc881b7`.
   - DMAé COTS drone framework for "forces armées et de sécurité", value not stated `bf7c05a9`.
   - No dock price found ⚠.
7. **Dealer channel:** UGAP's 2025 framework ranks suppliers per lot `d4cecfee`; how a buyer calls off from UGAP is not on a saved page ⚠. DMAé runs a separate framework for armed and security forces `bf7c05a9`.

## J. Gaps and owner decisions
1. **Légifrance API key (PISTE).** Légifrance answers plain fetches with `403`. Eight pages were saved through Firecrawl in the merge; two came back as Légifrance landing pages. Get a PISTE key for the Légifrance API, so the consolidated CCP, CSI, CGCT and the 2026 thresholds notice can be read without Firecrawl?
2. **Le Progrès article on the Lyon dock.** The page stops after three paragraphs `0f816c32`. Paste the full article (or check the SDMIS's own news), to get the dock maker and whether the trial runs.
3. **Évry municipal police, DJI Dock 3 (Instagram lead).** A Firecrawl search snippet said an installer was fitting a DJI Dock 3 for Évry's municipal police ⚠ (login wall, not saved). Municipal police may not fly camera drones today `d93b857c`. Paste the post, or look for Évry council papers?
4. **ugap.fr catalogue.** ugap.fr did not answer (`000`). Check by hand whether UGAP lists a DJI Dock or a dock service, and the framework's end date.
5. **interieur.gouv.fr blocked.** Every Interior site (police, gendarmerie, DGSCGC) answers `403`. Paste pages by hand (DGSCGC SIS statistics, organisation pages) or let Firecrawl fetch them (about 1 credit a page)?
6. **Approve the word list** in H (France already uses the French list; add the words seen on French pages).
7. **Gaps (not reached):** the consolidated CCP and the 2026 EU thresholds notice; CGCT L.1424-30 and L.2122-22 on Légifrance; the law of 30 Apr 2025; the arrêté "Espace" change of 23 Dec 2025; communal signing caps; SDIS 42 and 12 tiers (scans); the gendarmerie's purchasing service; GPM and airport counts; SNSM, SAMU, ONF, OFB; BOAMP and PLACE searches; EU grants; job ads; competitor contract end dates; who supplies the 830 police drones and 1 350 gendarmerie drones.
8. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not usable (do not cite):
- `7a016f7f` Légifrance address for loi n° 2022-52 by ELI: the Légifrance home page came back (use `7959ad62`).
- `c7d1069a` Légifrance address for the 13 Jan 2026 thresholds notice: a codes landing page came back, not the notice.
- `c4c75c1c` Helicomicro (Mediapart summary, 2021): cookie banner only.
- `fc9675a2` (TED 175835-2020) and `e17ec01a` (TED 215294-2021): title "Electrical materials" and CPV only, no drone words.
- `9fc9a290` pompiers.fr home page: no congress text.
- `ef656cb7` TED 780647-2023 (Préfecture de police notice): title and CPV only; its XML copy `b42cdee5` is cited.
- `9fbbbd12` QE 17191 (SDIS means): readable, context only.
- `ed65f0ba` marche-public.fr copy of décret 2025-1386: readable, replaced by the official copy `d2cb6525`.
- Thin or partial but cited: `044895da` (JSON with escaped accents) and `c14e06f9` (CSV with broken accents) are cited for counts only; `3832c8c5` (TED render without the winner; the XML copy `083b7e5e` has it); `0f816c32` (three paragraphs, paywall); `7959ad62` is the law as published in 2022, not the consolidated code; `73b8b8f7` is the JORF summary of 13 Jan 2026, cited only to show the thresholds notice exists.
- Every saved page's text was checked against its address: no pdf-save mix-up found.

## Full page ids
Every id cited above, in full (sorted):
```
00c8e378-411c-4057-a401-c6fc45f8c535 02d699de-31f4-43ef-b4f6-83889bc8101a
0320d404-0249-42ae-816d-ebaed74bfa98 044895da-1d32-469d-a873-57f85b4bcf86
04a74b87-be60-4296-87ac-3ab1ecfabe53 0822420c-c91c-42b9-a19e-69ebc22cb005
083b7e5e-51fc-4f64-9623-d460d62eb34f 0a5344c3-2876-4dfc-a89e-4c1e958084b7
0c6cbd48-2eb1-4ff4-9942-ee8316b5213f 0f816c32-d209-4551-acc7-b29eda77551c
0fc881b7-efbb-40ed-9e38-7e9d74f1edc4 160adeeb-735b-4c56-9961-18a88bb6f0db
1bafc664-6561-4513-ad67-3faedde35798 1ea98d2e-8bad-4709-9cfd-5fee95e6412a
237a1da3-dbea-4beb-bc18-4613af7ff6ef 2af58344-ba14-4cb5-a93f-422cd54195f4
34772bab-fb0e-446a-a9fd-0a5ca869216a 3832c8c5-189e-40ae-90ea-6e7ec4fefa49
3f34739c-ba33-4934-b2f7-838b9e0bc2b0 436cdc4d-91ef-4871-8ca3-81d0db96be45
43da618c-22ef-4955-9128-80d3699eaf8a 49eb7452-60b8-4b0a-a520-9bcb95b9e0de
4cb3c291-c3ab-498b-a8f7-e9ef80066ff9 4e87a853-26a9-42b6-adb5-2539c226bfe8
55d6582f-aadc-4d68-b5de-289dbb2baefd 57ef7bda-0090-4f45-bb67-3b135b9a1f6b
5a243ff5-7be1-4e25-a72b-258dde309633 5b1df2aa-687d-4ac9-b5ad-dab0f6e763fe
5e3f6249-57c4-4983-88d3-26fc611471bb 669db405-16c5-4996-9afd-d4630d34c149
67ec2a19-05c4-4c07-bda1-d473cc3a1310 6e7c4b28-58eb-41f9-9dee-1a6c7f196404
73b8b8f7-b5cb-42e0-bd01-8dd9582ea9ca 73d3b005-95dd-40b2-8035-878d13a2c8b3
7554830b-5a5e-4c6b-bf31-c3fe645bb5db 7934fb58-8a4f-4726-9bb6-98405438af1a
7959ad62-f28d-4e1a-afcf-c7c03c56919b 7a016f7f-e8d5-4981-84f3-1532de1fdb97
8445f8cc-d332-4590-a292-18d1b6720d1f 858c0859-ceff-4d72-a004-59de3bbe08e8
88ffccd3-4032-405b-a9a3-584d55e43956 8d0e2608-a3ac-475c-a05d-97a90553424b
9a1181df-8912-41d1-834a-1098bee83bd7 9fbbbd12-6aa4-4f42-8992-c41377f6742c
9fc9a290-964b-4ac2-b5a3-87c3671d6db5 a03d169a-6b89-4a99-a544-3e818ea9abb2
a12b7a7c-a4d8-4c04-8be4-89119f5f8fe7 a14ef4aa-39b7-48ba-9598-3382a28143d3
a35464cb-ab03-479e-a00f-1fcd69f05568 a3f0a284-5fa9-4f78-8aec-13839927961e
a759fe8f-99ff-43af-a6ed-105965c4c748 b1446ab1-4291-4cd0-935e-7d1596ed1777
b1bc261c-a014-4321-b7c3-2dedea1e16dc b42cdee5-6c41-46f8-93ca-dd1896f8969a
ba8ee010-dd33-49d2-baf1-33908f03df5f bc8d53eb-7ff4-4b04-b1d8-5b319f4cbde7
bf7c05a9-037c-4945-9b5f-1225c4f2a2a9 bfe5833b-16d6-4db8-98cf-eed6e59a2a0c
c14e06f9-ca02-41c5-9c39-a60379991caa c3da719c-a0ed-4a76-b569-34523faa5e06
c468ef82-2873-4341-8a51-75755e05b24d c4c75c1c-5fde-4f74-a301-5325ca8872a7
c4fb6f41-d8a8-4a33-a7b3-e04e0e401949 c55eecfe-50f5-41d3-ae60-458097d721e7
c6243b70-c60e-4475-8a02-985bc732f633 c6a5ea9d-b450-4bfe-af7d-53fb2212b72f
c7d1069a-c91e-4d72-96dd-fda695413066 cf25f6b4-c704-4c07-8085-5ba096b79eb5
d05cd138-88a5-4f66-a8a2-4b22d4b39d1f d2ba8768-482a-4d86-ab4e-f43b00fdbf2a
d2cb6525-5707-4787-9740-d919bf93bd95 d4cecfee-63ac-4fc1-bb8a-1de6987c8d0d
d6c53aba-cb4a-46b5-a074-2998595d0d75 d8fefbbe-9f78-4a07-824e-c9f7ed4e043a
d93b857c-f5e6-4ba4-87ab-7391052d90a4 dee14b53-e833-4874-9f42-d88a825b5afd
e17ec01a-c3dc-4ae2-b7a5-6b196c1a842e e43f1d49-77ea-40de-b738-3e555f2fec7a
e6f9361c-3edf-4a3d-b228-65d80dd17834 e8eac7e1-cbe4-4c9b-a3ac-b9cb894b8036
ea61f22c-8ff7-4f27-a34e-0d7b39ae738c eba1c9f4-ff29-4dd6-934d-6d1bce87511c
ec2c7e11-32f7-4f82-b810-00fb803c1de9 ed65f0ba-e487-4ce4-a997-07a31c7fa273
ef656cb7-c15d-4762-a0a7-ae7c0786eaef f25806bd-7dce-4ef3-86a5-5051de356309
f2f52de2-698a-438e-9f09-0988d9424f69 fc9675a2-8535-4084-84ee-47f3edb35c99
```
