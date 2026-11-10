# Belgium: public authorities other than police and fire (wave 1, 3 Nov 2026)

Brief: `docs/research/be/prompts/other-authorities.md`. Owner decision 16. Owner answers on 3 Nov 2026: Defence left out (including Defence SAR); groups done in fit-first order. Page ids are `source_item` ids (first 8 characters). Every value is quoted from the saved page.

## Overview

| # | Group | Accounts | Docks | Strongest evidence |
| --- | --- | --- | --- | --- |
| 1 | Prisons | 4 imported (DG EPI + Haren, Antwerp, Bruges) | No DJI. SPF Justice Drone-in-a-Box tender (Procurement, no award on TED) | TED 629245-2025 (b6c29761) |
| 2 | Civil Protection | 2 imported (Brasschaat, Crisnée units), linked to the existing "Civil Protection" account | None; drones since 2014 | Chamber answer 55-0599 (7e30c9c6) |
| 3 | Crisis management | 11 imported (NCCN, 10 governors) | None | HAWKEYE (b8d3f016), DroneVision (c61bd872) |
| 4 | SAR, water rescue, coast | 3 imported (MRCC Oostende, Shipping Police, IKWV) | None; Schiebel CAMCOPTER S-100 from EMSA (Pilot) | f72427ea, 5e30d4e8 |
| 5 | Ambulance and EMS | 3 imported (112 centres, both Red Cross bodies) | None | c6cc4b1d |
| 6 | Customs, ports, airports, agencies, infrastructure, local government | 18 imported with the S-local-27 types (customs 1, port authorities 5 incl. MDK, airport operators 2, regional government 4, environment agencies 2, municipalities 4); **Infrabel held** (S-local-28 draft) | FPS Health offshore dock tender (Procurement); Infrabel Drone-in-a-Box rollout (Intent); Port of Antwerp-Bruges DroneMatrix network (competitor, Deployed, re-tender 2026); Elia + Citymesh dock (competitor, Pilot ended; Elia not included) | f26581f7, 04dc88c3, 03dfc5da, a97c32b4 |

**DJI Docks in these groups: 0.** The only Belgian DJI Dock remains CARMA (police zone, Port of Limburg).

Group 6 types: S-local-27 (applied 3 Nov 2026 for the Norway plan) already had customs, port_authority, airport_operator, municipality, regional_government and environment_agency, so 18 rows were imported. Only Infrabel waits (no type for a rail infrastructure manager): `scripts/seed/universe/eu/held/be-infrastructure.json`, S-local-28 draft. Kustwacht stays out (a cooperation of 17 partners, not a buyer). FPS Finance stays out (no type for a finance ministry, like FPS Justice).


## Groups 1–2: prisons and Civil Protection, and the procurement law


### 1. Prisons

#### Bodies found
| Row | Native name | Type | Parent | Proof (saved page) |
| --- | --- | --- | --- | --- |
| DG EPI | Directoraat-generaal Penitentiaire Inrichtingen | corrections | none (FPS Justice not included, no type fits) | e005d7f5 |
| Haren Prison | Gevangenis van Haren | corrections | DG EPI | 707fc5f5 |
| Antwerp Prison | Gevangenis van Antwerpen | corrections | DG EPI | b0892ec6 |
| Bruges Penitentiary Complex | Penitentiair complex van Brugge | corrections | DG EPI | a9f834df |

Files: `scripts/seed/universe/eu/be-prisons.json` (4 rows), `be-prisons-not-included.json` (FPS Justice; prisons named only for smuggling or detection). CSV: `scripts/seed/universe/universe-be-prisons.csv` (make-universe-eu exits 0).

#### Evidence
| Agency | Finding | Vendor / model / count / site / stage | Quote | Page |
| --- | --- | --- | --- | --- |
| DG EPI (buyer SPF Justice) | EU open tender for Drone-in-a-Box services, 6 notice versions 12 Aug–25 Sep 2025, deadline 30 Sep 2025 | Vendor not public; count not stated; place of performance BE100 (Brussels); stage **Procurement** | "Le présent marché porte sur les services relatif à la mise à disposition de la technologie Drone-in-a-Box pour une durée d'un an avec une possible reconduction d'un an" | TED 629245-2025 (b6c29761); also 526083 (80c3e244), 568957 (c5651f76), 590569 (d9c1d282), 614263 (4456d4d0), 625294 (bb84bdb8) |
| DG EPI | **No award notice on TED** as of 3 Nov 2026 (TED API search of every DG EPI notice since 1 Oct 2025: 30 notices, none for Drone-in-a-Box). Tender documents are on BOSA (publication workspace b4d8776e…), not readable automatically | — | — | TED API, checked 3 Nov 2026 |
| Haren Prison | Named pilot site of the Drone-in-a-Box tender | Stage Procurement (site) | "Haren Prison, near Brussels Airport, will serve as one of the pilot sites." | 6375dc8c (Inside Unmanned Systems, 4 Sep 2025); also e81b42bf (VRT FR), a1520bce (Le Soir), 14678bb2 (Brussels Times), 0bcdfdab (La Libre) |
| Antwerp Prison | Second test site | Stage Procurement (site) | "The technology will also be tested at Antwerp Prison." | 6375dc8c |
| DG EPI / Bruges | Minister of Justice starts a drone pilot to watch prison walls, with drone-in-a-box | Vendor not named; site not stated in the article (it reports Bruges figures); stage **Intent** ("start … een proefproject") | "Minister Verlinden start met een proefproject om met drones de gevangenismuren te controleren. Dat zal gebeuren met drone-in-the-box technologie." | 43c26205 (VRT NWS, 28 Apr 2026) |
| DG EPI | Counter-drone, **not DFR**: drone detection systems for prisons (2024) and rental of 10 passive RF detection systems at 10 prisons (2025) | Context only | "location du matériel relatif à dix (10) systèmes passifs de détection RF - Drones" | 0a661de7 (TED 196441-2024), 34e522b4 (632498-2025) and 5 more versions |

People (public, professional): Annelies Verlinden, Minister of Justice (43c26205); Annick Lambrecht, member of the Chamber, asked the Bruges figures (43c26205). Neither is a champion candidate on this evidence.

#### Buying process (prisons)
- **Who buys:** SPF Justice / FOD Justitie places the tender "pour le compte du SPF Justice" for the Direction générale des établissements pénitentiaires (TED buyer field "SPF Justice", 629245-2025). DG EPI is the user.
- **Law:** classic sectors, Directive 2014/24/EU (TED legal basis `32014L0024` on 526083-2025, 629245-2025, 196441-2024, 632498-2025), i.e. the law of 17 June 2016. Open procedure. Not the 2011 defence and security law.
- **Money bands for a federal buyer:** EU publication from €140,000 for supplies and services (royal decree 18 Apr 2017 art. 11, 2°, in force 1 Jan 2026). Estimated value not published on TED.
- **Next moment:** a one-year contract renewable once (TED). Award notice expected on TED; when it appears the register lane picks it up.

### 2. Civil Protection

#### Bodies found
| Row | Native name | Type | Parent | Proof |
| --- | --- | --- | --- | --- |
| Belgian Civil Protection | Civiele Bescherming | emergency_management | none | civieleveiligheid.be/nl/wat-doet-de-civiele-bescherming-0 (010f9db7) |
| Unit Brasschaat | Operationele eenheid Civiele Bescherming – Brasschaat | emergency_management | Civiele Bescherming | same page |
| Unit Crisnée | Operationele eenheid Civiele Bescherming – Crisnée | emergency_management | Civiele Bescherming | same page (FR 6fce4813: "Unité opérationnelle Protection civile – Crisnée") |

Files: `be-civil-protection.json` (3 rows), `be-civil-protection-not-included.json` (Algemene Directie Civiele Veiligheid, an administration). CSV: `universe-be-civil-protection.csv`.

#### Evidence
| Agency | Finding | Vendor / model / count / site / stage | Quote | Page |
| --- | --- | --- | --- | --- |
| Unit Brasschaat | First drone delivered (2014 news; page undated, article date from search result 19 Jun 2014, not on the page) | Model not named; 1 drone + 1 training aircraft; **Deployed** after test period not stated | "Vorige week is in de eenheid van de Civiele Bescherming van Brasschaat een drone, of onbemand vliegtuigje geleverd." | 721869c2 (NL), ff915c16 (FR) |
| Brasschaat + Crisnée | Two drones registered as state aircraft, 30 May 2017 | 2 drones, OO-12HU (Brasschaat), OO-12HV (Crisnée) | "Depuis le 30 mai 2017, les deux drones de la Protection civile sont officiellement enregistrés … OO-12HU (Brasschaat) et OO-12HV (Crisnée)" | e11b9222 |
| Civiele Bescherming | Drone budget per year (Chamber answer 55-0599, published 30 Jun 2021) | €30,000 for one drone (2021); €35,000 a year 2022–2025 for one camera drone + €10,000 maintenance | "Van 2022 tot 2025 wordt binnen de eenheden van de Civiele Bescherming elk jaar in 35.000 euro voorzien voor de aankoop van één drone uitgerust met een camera en 10.000 euro voor het onderhoud van de toestellen." | 7e30c9c6 |
| Unit Crisnée | Drone team goes out automatically when an emergency plan is triggered (unit head, 2025) | Drone team; stage Deployed | "Il a été décidé que lorsqu'un plan d'urgence est activé, une équipe drone est automatiquement déployée pour fournir des images en temps réel à la cellule de crise." | 20e7917b (21 May 2025), 8d8d2440 |
| Unit Brasschaat | Drone vehicle based at Brasschaat | Vehicle with drone(s) | "Drone-voertuig (Brasschaat) Het drone voertuig vervoert uiteraard de drone(s)" | e7f707a7 (2107.be PDF) |
| Civiele Bescherming | Drone uses: imaging, hazardous-substance measurement, searches | — | "De drones van de Civiele Bescherming worden voornamelijk ingezet voor (realtime) beeldvorming, meten van gevaarlijke stoffen in de lucht en zoekacties." | d68b8c4c (NGI BeGeo 2024), e7f707a7 |
| Unit Brasschaat | Water rescue exercise with drones and boats on the Maas | — | "Vanaf vandaag tot en met woensdag oefent de civiele bescherming Brasschaat op de Maas" | ea6ec347 (TVL; page undated, search result 12 Jan 2026) |
| Unit Crisnée | Minister's visit lists drones among specialisms | — | "plongeurs, USAR …, pompes à haute capacité, drones et CBRN" | dbff8b61 (IBZ; search result 18 Apr 2025) |
| Civil Protection | State operator rules: model handbook for Civil Protection on request (circular 17 Jul 2026) | — | "Voor de hulpverleningszones en de Civiele bescherming is het modelhandboek beschikbaar op aanvraag via het e-mailadres rpas.scv-pcb@ibz.be." | 59d9c47a |
| (all) | **No dock evidence** for Civil Protection. The PLOT 10-year event (16 Oct 2026) showed a DJI Dock 4 demo; Civil Protection appears only as a service PLOT trains pilots for, not as a dock user | — | "presentation and live demonstration of the new DJI Dock 4" | 300c346d |

People (public, professional, roles as written on the pages):
- Col Nicolas Tuts, Protection Civile, chef d'unité (Crisnée): moderator at DroneVision (4561f8b8); unit head quoted on drone teams (20e7917b).
- Cpt Thibault Weykmans, Adrien Fita-Codina and Adj Rudi Goyen, Protection Civile: speakers on "Le cadre légal pour les drones civils" at DroneVision, Governor of Liège (a2b85722, 3bb55819).
- Geneviève Van Der Meeren, Directrice générale de la Sécurité civile (dbff8b61).

#### Buying process (Civil Protection)
- **Who buys:** FPS Interior, Directorate-General Civil Security (Civil Protection "fait partie de la Direction générale Sécurité civile du Service Public Fédéral Intérieur", 6fce4813). Budget lines per year (7e30c9c6).
- **Central purchasing:** the Civil Security central purchasing body ("opdrachtencentrale van de Civiele Veiligheid" / "centrale de marchés de la Sécurité civile", 243cf5b7, circular of 2 Apr 2015 9d2355e7). In 2021 it had no requests from the fire zones for a drone tender: "Momenteel krijgt de opdrachtencentrale van de Civiele Veiligheid geen vragen van de hulpverleningszones om een overheidsopdracht te openen voor de aankoop van drones." (7e30c9c6). No Civil Security drone notice found on TED.
- **Money bands:** a €30,000–35,000 drone sits at or just above the accepted-invoice band (< €30,000, law 17 Jun 2016 art. 92) and well under the federal EU threshold (€140,000). Expect negotiated procedure without publication (royal decree art. 90), so no TED trace: track via Chamber questions and BOSA.

### 3. Procurement law (shared by all groups)

All texts saved from Justel (eJustice, consolidated), checked 3 Nov 2026.

| Rule | Text (own words) | Article | In force | Page |
| --- | --- | --- | --- | --- |
| Accepted invoice, classic sectors | "De overheidsopdrachten waarvan de geraamde waarde lager is dan 30.000 euro zijn uitsluitend onderworpen aan : … Deze opdrachten kunnen tot stand komen via een aanvaarde factuur." | Law 17 Jun 2016, art. 92 (point 3° added by W 2023-02-08, in force 1 Jan 2025) | €30,000 unchanged | 312a05aa |
| Accepted invoice, special sectors (ports, airports, energy, water, rail) | "De in artikel 94, eerste lid, 1°, bedoelde overheidsopdrachten waarvan de geraamde waarde lager is dan 30.000 euro zijn uitsluitend onderworpen aan :" | Law 17 Jun 2016, art. 162 | — | 312a05aa |
| Negotiated procedure without prior publication | "Overheidsopdrachten mogen enkel worden geplaatst bij onderhandelingsprocedure zonder voorafgaande bekendmaking … wanneer : a) de goed te keuren uitgave zonder belasting over de toegevoegde waarde, is lager dan de bedragen bepaald door de Koning" | Law 17 Jun 2016, art. 42 §1 1° a) | — | 312a05aa |
| …the King's amounts | below the art. 11 amounts: art. 90 1° (federal buyers: art. 11 2°), art. 90 2° (others, certain services: art. 11 3°); "100.000 euro voor elk perceel" (art. 90 3°) | Royal decree 18 Apr 2017 (placement, classic sectors), art. 90 | — | 09237e67 |
| EU thresholds | "5.404.000 euro voor de overheidsopdrachten voor werken"; "140.000 euro voor overheidsopdrachten voor leveringen en voor diensten geplaatst door de federale aanbestedende overheden bedoeld in bijlage 2, deel A"; "216.000 euro voor overheidsopdrachten voor leveringen en voor diensten geplaatst door aanbestedende overheden die niet onder 2° vallen"; 750,000 for social and other specific services | Royal decree 18 Apr 2017, art. 11 | **1 Jan 2026** (MB 2026-01-05); earlier revisions 1 Jan 2024 (MB 2023-12-13), 1 Jan 2022 | 09237e67 |
| Central purchasing | "Een aanbestedende overheid kan leveringen en/of diensten verwerven van een aankoopcentrale die gecentraliseerde aankoopactiviteiten aanbiedt" | Law 17 Jun 2016, art. 47 §1 | — | 312a05aa |
| Defence and security procurement | Law of 13 Aug 2011 (Directive 2009/81/EC); defines "aankoopcentrale of opdrachtencentrale" (art. 2, 4°) | Law 13 Aug 2011 | last amendment 2019 (W 2019-04-07, in force 1 Apr 2019); **no change in the last 24 months** | 594bc995 (BOSA summary 58bd1214) |
| Defence/security thresholds | Set in its own royal decree (23 Jan 2012) | — | **not confirmed** (text not fetched) | — |
| Special-sector EU thresholds (royal decree 18 Jun 2017) | — | — | **not confirmed** (text not fetched) | — |
| FORCMS | "De FOR CMS biedt de FOD's en de andere federale diensten open contracten voor leveringen en diensten die grote hoeveelheden betreffen en repititief van aard zijn … Binnen dit model plaatst de FOR CMS de opdracht en zijn de geïnteresseerde FOD's verantwoordelijk voor de uitvoering ervan (bestelling, oplevering en betaling)." | Court of Audit report "Centralisatie van de federale aankopen" (2022) | — | 0b65c935 |
| FORCMS 2025 | BOSA annual report 2025: 21 new framework contracts (search snippet). The saved page has only 299 characters, so the figure is **not confirmed** from the page | — | — | 97fbc9e1 |

Changes in the last 24 months (to 3 Nov 2026): law 17 Jun 2016 amended by W 2026-02-10 (in force 17 Feb 2026) in art. 49 and 131 (joint purchases across member states) and art. 193, not the bands; art. 92 point 3° in force 1 Jan 2025; EU thresholds revised 1 Jan 2026. The "bill to raise accepted invoice to €75,000" noted earlier in `buying-tracks.md` is **not in the consolidated text** (still €30,000 on 3 Nov 2026).

### Sources that failed
| Source | Why | What to look for |
| --- | --- | --- |
| BOSA publication workspace for the prison Drone-in-a-Box tender: https://www.publicprocurement.be/publication-workspaces/b4d8776e-92db-498b-986b-4fd9d971a444/documents | JavaScript app, no public API | Specification: number of docks, sites, estimated value; later the award |
| Chamber written question by Annick Lambrecht on Bruges prison (2026) and its answer | Not found on lachambre.be by search; Stradalex refuses robots | Pilot site, supplier, start date |
| Stradalex Q&A 55-680 (drone incidents in prisons; Hasselt pilot of two systems) | robots.txt refuses | Detection pilot (counter-drone, context) |
| HLN, GVA, 7sur7, DH, Le Vif articles of 31 Aug–1 Sep 2025 on prison drones | Not saved (duplicates of saved Le Soir/VRT/La Libre text) | — |
| Justel plain fetch | "Request Rejected" (WAF); saved through Firecrawl instead | — |
| Royal decree 23 Jan 2012 (defence/security placement) and royal decree 18 Jun 2017 (special sectors) | Not fetched (budget) | Their thresholds |

### Leads passed to other groups
- TED 212536-2026 / 236261-2026: **SPF Santé Publique Sécurité de la Chaîne Alimentaire et Environnement** buys "un drone eVTOL offshore et d'une station d'accueil" (offshore drone with docking station). Group 6 (no type fits) or SAR/coast.
- TED 111602-2026: AG Digipolis Antwerpen, "First response drone-in-a-box oplossing" (police zone Antwerp; already in wave 1).
- Chamber Q&A 56-1118 (lachambre, 2025-2026) mentions "Drone-in-a-Box (DIAB) sur des sites stratégiques du réseau" (likely Infrabel, group 6).
- DroneVision is the Governor of Liège's event (pages 4561f8b8, 4db6a875, 5038aa71, c61bd872): crisis group.

### Where the search stopped
- Searches: 22 (prisons 11, Civil Protection 8, law 3); 2 failed with "fetch failed" (the `--recent` news searches). Pages saved: 36 (prisons 15, Civil Protection 13, law 8). Firecrawl worked throughout.
- Last query: "centrale de marchés Sécurité civile drones accord-cadre zones de secours".
- Left: the prison award (watch TED); the Lambrecht Chamber answer; the 2012 and 2017 special-sector decrees. Delegated review of the parked names was done after the import (last section).

## Groups 3–5: crisis management, search and rescue and coast, ambulance and EMS

Groups 3–5 of `docs/research/be/prompts/other-authorities.md`. Defence is left out (owner, 3 Nov 2026), including Defence SAR and the Navy; where a page names Defence it is noted only as context.

Sources: `research:be:crisis` (Crisis management), `research:be:sar-coast` (Search and rescue and coast), `research:be:ems` (Ambulance and EMS). 28 web/news searches and 37 page saves (1 failed), all in `docs/research/logs/be-searches.jsonl`. Page ids are `source_item` ids (first 8 characters).

**Docks found in these groups: none.** No DJI Dock, no competitor dock and no drone-in-a-box belongs to a body in groups 3–5. Every drone below is a plain drone, an EU-lent aircraft or an event; none is a dock fact.

### Agency rows (imported 3 Nov 2026, see the last section)

| File | Rows | Types |
| --- | --- | --- |
| `scripts/seed/universe/eu/be-crisis.json` → `universe-be-crisis.csv` | 11: NCCN + 10 provincial governors | ministry_of_interior 1, emergency_management 10 |
| `eu/be-sar-coast.json` → `universe-be-sar-coast.csv` | 3: MRCC Oostende, Scheepvaartpolitie (parent "Federale Politie"), IKWV | search_and_rescue 2, police_national 1 |
| `eu/be-ems.json` → `universe-be-ems.csv` | 3: Noodcentrales 112, Rode Kruis-Vlaanderen, Croix-Rouge de Belgique | ems 3 |

`make-universe-eu.ts be-crisis be-sar-coast be-ems` passes. Every proof page was fetched on 3 Nov 2026 and the native name is on it.

Held back (`*-not-included.json`):
- **Kustwacht** (Coast Guard): a cooperation structure of 17 partners, not a buyer. Not included.
- **Agentschap voor Maritieme Dienstverlening en Kust (MDK)**: Flemish agency that runs MRCC, pilots, fleet and VTS. Imported later the same day as `port_authority` (S-local-27; see Group 6 import). It is the real buyer of the coast drone work (see below), so it matters for the S-n entry.
- **Defence SAR**: left out by the owner.
- **Brussels high official / safe.brussels**: no fetched page states the exact native name. safe.brussels (bfb2cea3) says it "coördineert ... de preventie en veiligheid in het Brussels Hoofdstedelijk Gewest".
- **Noodcentrale 112 Brussel**: 112.be says it is the one centre FPS Interior does not run; who runs it is not proven.

Notes for the merge:
- NCCN and Noodcentrales 112 belong to FPS Interior. Their `parent` is blank until the FPS Interior row exists; then set it to that row's native name.
- West Flanders governor's proof is the Coast Guard partner page (west-vlaanderen.be answered 403); its native name is written there as "De gouverneur van de provincie West-Vlaanderen".
- IKWV's own pages write only "IKWV". The full name "Intercommunale Kustreddingsdienst West-Vlaanderen" is from De Zondag (7f9de9a5); add it as an alias after reading the statutes linked on ikwv.be.
- Red Cross bodies are non-profits, included because the brief lists them.

### 3. Crisis management

#### Bodies
NCCN (Nationaal Crisiscentrum) and the 10 provincial governors, who run the provincial emergency planning services (Noodplanning / Planification d'urgence) and chair the provincial safety cell.

#### Evidence
| Agency | Finding | Vendor / model / count / site / stage | Quote (page's words) | Page |
| --- | --- | --- | --- | --- |
| Nationaal Crisiscentrum | Lead partner of HAWKEYE (wildfire detection, Interreg Meuse-Rhine, 8 partners BE/NL/DE); its platform Paragon steers drones | none named; EU project | "Van daaruit worden drones aangestuurd voor de exacte beeldvorming" · "met een bijdrage van € 2.997.865" | b8d3f016 |
| Nationaal Crisiscentrum | Radiological measurement cell tested drone-borne detectors (partners Civiele Bescherming and SCK CEN) at Umicore Olen, "dinsdag 23 maart" | test (Pilot); year not on the page | "Twee partners van de meetcel, de Civiele Bescherming enerzijds en SCK CEN anderzijds, voerden allebei een oefening uit met drones" | aacec6d8 |
| Gouverneur de la province de Liège | DroneVision 2025, 20 May 2025, University of Liège, organised by the governor's public safety service; programme includes prisons, police and anti-drone talks | event | "Ce mardi 20 mai 2025 à l'Université de Liège … mis sur pied par le Service Sécurité publique du Gouverneur de la province de Liège" | c61bd872, 4561f8b8 |
| Gouverneur de la province de Liège | At DroneVision: 18 drone units in the province (Federal Police and local zones); Civil Protection Crisnée sends a drone team automatically when an emergency plan is activated | plain drones; not the governor's own | "En province de Liège, 18 unités drone sont désormais actives" · "lorsqu'un plan d'urgence est activé, une équipe drone est automatiquement déployée" (Nicolas Tuts, chef d'unité, Protection civile de Crisnée) | 20e7917b |
| De gouverneur van de provincie West-Vlaanderen | Acting governor reported 100+ coastal drone missions against people smugglers in summer 2026, flown by coastal police zones (96 at the west coast; VTOL test at the east coast); continuation depends on funding | police zone drones (PZ Westkust), not the governor's | "Tijdens de zomer zijn er ruim honderd dronemissies uitgevoerd" · "Het verder inzetten van de drones is uiteraard afhankelijk van de financiering ervan" | 706a3637 (16 Oct 2026) |
| De gouverneur van de provincie West-Vlaanderen | Governor (2018) wanted drones integrated in rescue and emergency planning after a coastal rescue exercise with drone demos by Noordzeedrones and Tersec | Intent | "Gouverneur Carl Decaluwé wil drones geïntegreerd inzetten in de hulpverlening en in de noodplanning" | 49ee68b4 (26 Oct 2018) |
| De gouverneur van de provincie West-Vlaanderen | Emergency planning service evaluated drones at the 2018 coastal exercise (second time after 2016) | exercise | "pour la deuxième fois après une première en 2016, des drones ont été mobilisés" (Saskia Vanhove, service Planification d'urgence du gouverneur) | 636b8ec8 (14 Aug 2018) |
| Gouverneur Oost-Vlaanderen | Governor chairs the provincial safety cell with the director of emergency planning; no drone item | none | "De gouverneur zit de provinciale veiligheidscel voor" | b07ca84b |

| (Wallonia, Hautes Fagnes fire, Aug–Sep 2026) | Regional crisis update: drone surveillance by the Federal Police and the DNF (regional nature and forest service, group 6) | plain drones; not owned by these groups | "Des drones de la Police fédérale et du DNF ont assuré la surveillance aérienne." | 323a3d91 |

Context only (not a finding for these bodies): NCCN keeps a register of suspicious drone sightings (counter-drone, not DFR) — Knack, Bruzz search results, not saved.

#### How they buy
- NCCN is a directorate-general of FPS Interior: purchases go through FPS Interior (federal authority), law of 17 June 2016 (classic sectors). Bands (feed `procurement-law`): accepted invoice below €30,000 (art. 92); EU threshold since 1 Jan 2026 €140,000 for federal authorities. EU projects (HAWKEYE) are paid partly by Interreg; not confirmed how drone parts are bought.
- Governors' services are federal services of FPS Interior at the governor ("Federale diensten bij de Gouverneurs", per the FPS Interior organigram found in search; the PDF did not download, so not confirmed). They coordinate but do not appear to own drones: every drone found was owned by a police zone, fire zone or Civil Protection. Money for the West Flanders coastal drones is sought from the Minister of Interior (706a3637).
- Who signs: not found on a saved page for either body (not confirmed).

### 4. Search and rescue, water rescue, coast

#### Bodies
MRCC Oostende (run by MDK), Scheepvaartpolitie (Federal Police directorate), IKWV (beach lifeguards of the 10 coastal municipalities). Held back: MDK, Kustwacht.

#### Evidence
| Agency | Finding | Vendor / model / count / site / stage | Quote (page's words) | Page |
| --- | --- | --- | --- | --- |
| MRCC Oostende / MDK | First drone flights over the Belgian North Sea under a DG Luchtvaart permit to MDK and Defence; MRCC uses drift models to task drone searches near Koksijde | Schiebel CAMCOPTER S-100, lent by EMSA; Pilot (summer, "begin augustus … tot eind oktober") | "De drone die zal worden ingezet, type CAMCOPTER S-100, wordt ter beschikking gesteld door het EMSA" · "Het MRCC zal de drone zoektochten laten uitvoeren" | f72427ea, 4f52340d, 94b27da0 (flows.be, July 2025 in URL) |
| MRCC Oostende / MDK | Third year of the EMSA drone in the Multipurpose Maritime Operation; first time taking off from Belgium (military base Lombardsijde) until mid-July; also an underwater drone | same S-100; Pilot | "De drone wordt voor het derde jaar op rij ter beschikking gesteld aan de Belgische Kustwacht" | 4393aa63, 0875f52e, 56be4fc2 (Dronewatch, 20 May 2026), 75850080 |
| MRCC Oostende | MRCC director on the drone's value for migrant rescues | person: Dries Boodts, director of the MRCC | "At the moment, manned assets are sent out both to search and to rescue." | 56be4fc2 |
| MDK | MoU with skeyes signed at MRCC Ostend on 24 Oct 2025: SkeyDrone traffic data in the MRCC picture, a roadmap for structural MDK drones and a SAR-drone Proof of Concept with SkeyDrone; "In 2026 volgt de operationele fase" | Intent → Pilot (PoC); no vendor | "Ostend, 24 October 2025 — Today, the Agency for Maritime and Coastal Services (MDK) and skeyes have signed a Memorandum of Understanding" · "een roadmap uit te werken voor de structurele inzet van drones door het MDK, inclusief de uitvoering van een Proof of Concept (PoC) met een SAR-drone" | 5e30d4e8 (dated), f27bb999 |
| MDK | People: Nathalie Balcaen, administrateur-generaal van het MDK (quoted on drones) | role only | "Drones zijn een belangrijke troef voor de maritieme dienstverlening van de toekomst" | f27bb999, 5e30d4e8 |
| Kustwacht | Belgian participation in the ECGFF–Frontex workshop on maritime drone capabilities, 15–16 Apr 2026, Warsaw | none | "Les 15 et 16 avril 2026, la Belgique a participé à l'atelier ECGFF–Frontex « Advancing EU Maritime Drone Capabilities »" | b509b9ac |
| Scheepvaartpolitie | Directorate page: police in sea ports, marinas, inland waterways; Technical Support Team; no drone named | none | "De Scheepvaartpolitie verzekert de politiewerking in de zeehavens …" | 40f8ab21 |
| IKWV / Blankenberge beach rescue | Blankenberge's rescue service is the only one on the Flemish coast with its own drone (thermal), used for searches on request of other services | DJI Mavic 2 Enterprise (page writes "Mavick 2 Enterprise"); plain drone, 1; in use | "de Blankenbergse reddingsdienst beschikt ook als enige van de Vlaamse kust over een eigen" · "De Mavick 2 Enterprise vliegt tegen een snelheid van 79 km per uur" | 7f9de9a5 (14 Jul 2024) |
| Blankenberge (municipality) | Urgent purchase of a drone for the beach and rescue service, taken note of by the council | plain drone; Procurement (bought) | "14 Strand- en reddingsdienst : aankoop van een drone bij hoogdringendheid. Akteneming." | 343c59b4 (21 Sep 2021; already saved) |
| IKWV | 2016 test of drones for coastal lifeguards; 2026 season: 83 posts, 1,400+ lifeguards, no drone named | test (2016) | "Test met drones moet mogelijkheden voor kustredders duidelijk maken" | 1deade81 (7 Sep 2016), c3b084ee |

DJI note: the only DJI aircraft in these groups is Blankenberge's Mavic 2 Enterprise (a plain drone, municipal). The S-100 is Schiebel (Austrian), lent by EMSA — neither DJI nor a dock.

#### How they buy
- MDK is a Flemish internal autonomous agency (Vlaamse overheid, Mobiliteit en Openbare Werken): law of 17 June 2016, classic sectors; EU threshold for non-federal authorities €216,000 (the saved law text); negotiated procedure without publication only under €140,000, as for every buyer (fact-check `factcheck-2026-11-03.md`). So far the drone came free of charge from EMSA ("ter beschikking gesteld"), and the PoC is with SkeyDrone under the MoU; no tender found. Watch: an MDK tender for "structurele dronecapaciteit" in 2026 (f27bb999).
- Flight permission: DG Luchtvaart permit, with skeyes and BIPT advice (f72427ea).
- Scheepvaartpolitie buys through the Federal Police (same route as `buying-process.md`, Federal Police section).
- IKWV is an intercommunal of 10 coastal municipalities with a board of one delegate per municipality (235f90f2); a board decision list is published since May 2013 (not yet read). Blankenberge bought its own drone as a municipal decision (343c59b4). Province of West Flanders raised IKWV's operating grant in 2026 (c3b084ee).
- Who signs and amounts: not found (not confirmed).

### 5. Ambulance and EMS

#### Bodies
Noodcentrales 112 (FPS Interior), Rode Kruis-Vlaanderen, Croix-Rouge de Belgique.

#### Evidence
| Agency | Finding | Vendor / model / count / site / stage | Quote (page's words) | Page |
| --- | --- | --- | --- | --- |
| Noodcentrales 112 | FPS Interior runs the 112 centres except Brussels | none | "De Federale Overheidsdienst Binnenlandse Zaken beheert de Noodcentrales 112 met uitzondering van de Noodcentrale 112 in Brussel." | proof page 112.be/nl/jobs (not saved as an item) |
| Noodcentrales 112 (indirect) | Citymesh's Safety Drone network sends images to the alarm centre; competitor DIAB network, owned by Citymesh, not by the 112 centres | Citymesh DIAB (competitor) | "Die beelden worden via Citymesh's 5G-netwerk naar de alarmcentrale en hulpverleners gestuurd." | c6cc4b1d (already saved), 1c87a72c |
| Croix-Rouge de Belgique | Attended a June meeting in Antwerp on medical drones (GZA-ZNA hospital trial with Helicus) | none; attendance only | "la Croix-Rouge de Belgique, le CHU de Liège et des hôpitaux flamands s'étaient d'ailleurs réunis à Anvers" | e95bb6d2 |
| Rode Kruis-Vlaanderen | No drone item found in 2 searches (web + news) | — | — | — |

Medical drone trials (hospitals and Helicus: Antwerp GZA-ZNA, Turnhout–Herentals blood samples, Brussels H.U.B. study 9d334ef7) are hospital transport, not EMS response; hospitals are not in this study's groups. Flag for the owner whether hospitals belong in a later group.

#### How they buy
- Noodcentrales 112: FPS Interior, federal classic sectors (law of 17 June 2016; €140,000 EU threshold for federal authorities). No drone purchase found.
- Red Cross: non-profit associations; public procurement law applies only if they qualify as bodies governed by public law (not checked, not confirmed). No drone purchase found.

### Sources that failed
| Source | Why | What to look for |
| --- | --- | --- |
| Flemish Parliament written question "Kust - Inzet van drones": https://docs.vlaamsparlement.be/pfile?id=2355435 | HTTP 500 | Coastal drone use (MDK / coast) |
| HLN "Reddingsseizoen aan Belgische kust officieel geopend: geen drones…" | JavaScript / paywall, no Wayback copy | Why the coast has no lifeguard drones |
| provincieantwerpen.be, west-vlaanderen.be governor pages | HTTP 403 (proved through other pages) | — |
| FPS Interior organigram PDF (binnenlandse-zaken.fgov.be …/organogramtekst.pdf) | HTTP 400 | Exact name of the governors' federal services |
| safe.brussels pages for the Brussels high official | our fetch failed; Firecrawl home page only | Exact native name for a Brussels row |
| IKWV board decision lists and statutes (ikwv.be, Wix site) | links need JavaScript | Drone decisions, full legal name |
| Nieuwsblad "Kustwacht zet voor het eerst drones in boven Noordzee" | not tried (paywall expected) | Same MDK/EMSA flights |

### Where the search stopped
- Searches used: 28 of 60 (crisis 10, SAR/coast 8, EMS 10). Firecrawl worked throughout.
- Last queries: crisis "gouverneur Limburg Lantmeeters drones noodplanning PLOT…", EMS "MUG OR ziekenwagen drone België…".
- Last saves: crisis-limburg.be/gouverneur (b3ba91cd, no drone item), wallonie.be Hautes Fagnes update (323a3d91), VIVES disaster exercise with 5G Care drones, 28 Mar 2026 (ff7302b1; research project VIVES/UZA/AZ Groeninge/Proximus, not an EMS body).
- Left to do: TED by buyer name for MDK (agency held back, but its tender would be the first SAR-drone buy); IKWV decision lists; a French-language pass on Croix-Rouge rescue services; the Brussels 112 centre's operator; DNF drones at the Hautes Fagnes fire for the regional-agency group.
- Delegated review: done after the import (last section).

## Group 6: customs, ports, airports, regional agencies, public infrastructure, municipalities


**Rows.** 18 imported on 3 Nov 2026 with the S-local-27 types (see the last section); Infrabel held for S-local-28. Not-included rows: `scripts/seed/universe/eu/be-{customs,ports,airports,regional}-not-included.json` and `held/be-infrastructure-not-included.json`.

**Counts.** 19 rows held (2 customs, 4 ports, 2 airports, 5 regional/federal agencies, 1 infrastructure, 5 local government), 14 not included. 6 research sources (`customs`, `ports`, `airports`, `regional-agencies`, `infrastructure`, `municipalities`). 28 web searches (5 failed with "fetch failed" and were not counted again), about 15 TED API queries (no Firecrawl cost), 39 pages saved or re-hit, 7 failed. New tool: `scripts/research/ted-save.mts` (saves named TED notices from TED's own API through the register lane's `saveRendered`; for old notices and when the notice page answers a bot check).

### Docks and dock tenders found

| Body | Vendor / model | Count | Site | Stage | Words on the page | Page id |
| --- | --- | --- | --- | --- | --- | --- |
| FPS Public Health (marine environment) | not named | 1 dock + 1 eVTOL drone | offshore | Procurement (open tender, no award on TED by 3 Nov 2026) | "Lot 2 relates to an offshore-deployable drone docking station (also known as a 'drone-in-a-box' or autonomous charging station)" (TED 212536-2026, 27 Mar 2026; corrigendum 236261-2026) | f26581f7, 03e8d8f6; market consultation 656262-2025: db7e535b |
| Infrabel | not named | about 30 strategic sites + 10 mobile drones | rail network | Intent (dedicated 5-year tender planned) | "Le déploiement repose sur une combinaison d'installations fixes de type Drone-in-a-Box sur des sites stratégiques" … "il est prévu de lancer un marché dédié … envisagé pour une durée de cinq ans" (Chamber answer 56-1118, session 2025-2026; no date on the saved text); "Infrabel aims to equip around 30 additional strategic track bundles with drones across Belgium, supplemented by 10 mobile drones" by 2027-2028 (Railvolution) | 04dc88c3, df9cf922, cc0fbe2f, c40344d4 |
| Port of Antwerp-Bruges | DroneMatrix (competitor) | "Six autonomous drones" | Antwerp port area | Deployed since 2023; contract ending, new framework tendered 2026 | "De huidige overeenkomst voor dit dronenetwerk loopt af, waardoor POAB een nieuwe partner zoekt die DAAS kan leveren" (TED 426265-2026, 22 Jun 2026; also 189101 and 209549-2026, no award yet); 2023 launch release | 03dfc5da, d6ab75c5, 0c0cf42a, 197d98bf; 2021–22 tender and award (title, buyer, CPV only): b40f619c, e966c254 |
| Elia | Citymesh (competitor) | 1 (proof of concept) | near one substation | Pilot (ended) | "In cooperation with Citymesh, we set up a 5G antenna and docking station close to one of our substations" | a97c32b4 |

No DJI dock in group 6. The CARMA DJI Dock at Port of Limburg stays a police-zone fact.

### Evidence per subgroup

#### Customs (AAD&A, FPS Finance)
| Finding | Words on the page | Page id |
| --- | --- | --- |
| 2017 open tender for 1 professional and 2 training drones, Administratie Onderzoek & Opsporing | "Openbare procedure voor de aankoop, levering en indienststelling van professionele drones voor de Algemene Administratie van de Douane en Accijnzen. Bestek nr. S&L/DA/2017/106"; "1 standaard uitgeruste professionele drone en 2 trainingstoestellen" | 25700c2a; TED 388586-2017: 1c79f28a |
| First own drone presented 28 Aug 2019 | "La douane a récemment, et pour la première fois, acquis un drone" (news.belgium.be, 23 Aug 2019) | 454ead0a |
| Customs supported by army drones from 2017 | RTBF, 17 May 2017 (Defence side out of scope) | 14a6dc16 |

#### Ports
| Body | Finding | Page id |
| --- | --- | --- |
| Port of Antwerp-Bruges | See dock table. Also EMSA drone and pilot lent to the port until end 2020 (HLN, Wayback copy) | 90451cd4 |
| North Sea Port Flanders | Harbour master permits for drone flights; tighter controls after drone swarm (Nov 2025): counter-drone, not DFR | 54d974ae |
| Port of Liège, Port of Brussels | No drone evidence (1 search each) | — |

#### Airports
| Body | Finding | Page id |
| --- | --- | --- |
| Brussels Airport Company (not included: ownership) | Safety-drone and detection test with skeyes (Mar 2021); bird-control drone operated by Citymesh (Sep 2021) | 8f9557a5, 7003001b |
| Charleroi, Liège | Only drone-incident closures (counter-drone) | — |

#### Regional and federal agencies
| Body | Finding | Words on the page | Page id |
| --- | --- | --- | --- |
| safe.brussels | Buys drones for the 6 Brussels police zones, flown by a federal police unit (DirCo) | "8 drones" (2019 review); "Since 2016, safe.brussels has acquired 6 drones for the local and federal police services"; fleet "portant ainsi sa flotte à 4 appareils opérationnels" (30 Mar 2020) | 9171b66c, 5fa5a062, c5abd39f, 3d482256 |
| safe.brussels / Brussels government | Plan: drones on the main drug hotspots by end 2027, any spot within four minutes | "de Brusselse regering werkt samen met het gewestelijk veiligheidsagentschap Safe.brussels aan een plan om tegen eind 2027 drones inzetbaar te hebben op de voornaamste drugshotspots" (BRUZZ); "Une dizaine d'appareils sont notamment mis à disposition des zones locales par safe.brussels" (La Libre, 26 Aug 2026) | 0a53b426, fa72362d |
| FPS Public Health | Offshore dock tender (see dock table) | | f26581f7 |
| Agentschap voor Natuur en Bos | NatureGuardian Drones (Flemish innovative procurement programme) | | fad26852 |
| SPW (DNF) | Drones over the 2026 Hautes Fagnes fire; survey tenders on waterways | | 323a3d91 (B); TED 547701-2023 etc. |
| De Vlaamse Waterweg / MOW | Contractor bridge inspections; MOW drone service catalogue | | 9d81a228 |
| Brussels Mobility (not included) | User of safe.brussels drones; 2019 traffic drone flight | | 9171b66c, 2cdedce4 |
| MDK, Kustwacht | Held (no type fits). TED check: 110 MDK notices since 2020, none with drone words or UAV codes (3 Nov 2026) | | 5e30d4e8 (B) |

#### Public infrastructure
| Body | Finding | Page id |
| --- | --- | --- |
| Infrabel | See dock table. Drone pages on infrabel.be saved as an error page (site answered "An error occured") | 6a13dcd1, 401d9185 (empty) |
| Elia (not included: ownership) | BVLOS inspection framework, estimated €8,000,000 (TED 301228-2026, 4 May 2026); VLOS framework (TED 341129-2025); Avy BVLOS case study (Avy is a dock maker, competitor) | 88714837, 8b30e9f0, f4758be6 |
| Fluxys (not included: ownership) | Aerial monitoring framework, 4 lots, six years (TED 438800-2026, 25 Jun 2026); the notice does not say drone | 3ba60d74 |
| ORES, SWDE (not included) | Drone line inspections announced by municipalities; leak-detection trial | cf33de13, 3ec17bbf |

#### Local government
| Body | Finding | Page id |
| --- | --- | --- |
| Blankenberge | Beach rescue drone bought by urgency (council noted 21 Sep 2021); DJI Mavic 2 Enterprise. Plain drone | 343c59b4, 7f9de9a5 |
| Aalter | College 22 Apr 2024: drones in emergencies on the safety cell's advice (title only) | 04ad668f |
| Ghent | Mobiliteitsbedrijf flies drones almost weekly over junctions since January 2025 | a29fe5e5 |
| Temse | Traffic-study drone flight, college 5 Dec 2023 (title only) | c20d7bff |
| Province of West Flanders | Temporary drone for MiNaWa (8 Nov 2023); co-financing "Drone Station" (10 Jan 2024); POM West-Vlaanderen's Drone Dock Oostende is a test site, not a deployment | 4a5fcddc, 083ea298 |

Left with the police zones: Liège's 5 drones (decision 30 Mar 2026 says "pour la Zone de police", €32,851.24 excl. VAT, page 33c686fa), and the Halle, Leuven, Beersel, Wemmel, Riemst, Middelkerke and Voeren drone decisions already in the police research.

### Buying process

**Classic sectors** (customs, FPS Health, safe.brussels, regional agencies, municipalities): the law of 17 June 2016 (feed `procurement-law`, page 312a05aa); accepted invoice below €30,000 (art. 92). FPS Finance buys through its Division Achats (TED 388586-2017 buyer "SPF Fin Division Achats").

**Special sectors** (Title III of the same law; page 312a05aa, checked 3 Nov 2026):
- Ports and airports, art. 100: "De onderhavige titel is van toepassing op activiteiten die de exploitatie van een geografisch gebied beogen ten behoeve van de terbeschikkingstelling aan lucht-, zee- of riviervervoerders van luchthaven-, zeehaven-, binnenhaven- of andere terminalfaciliteiten."
- Electricity (art. 97), water (art. 98), rail and other transport networks (art. 99): same title.
- Small purchases, art. 162: "De in artikel 94, eerste lid, 1°, bedoelde overheidsopdrachten waarvan de geraamde waarde lager is dan 30.000 euro … Deze opdrachten kunnen tot stand komen via een aanvaarde factuur." Last change: W 2023-02-08/01, art. 8, in force 1 Jan 2025.
- Who it covers, art. 94: below the EU thresholds only for contracting authorities and for public companies "voor de opdrachten die betrekking hebben op hun taken van openbare dienst"; above the EU thresholds for public companies' other contracts and for holders of special or exclusive rights.
- **EU thresholds from 1 Jan 2026** (BOSA, 5 Jan 2026, page 10e5de4e): special sectors €432,000 (was €443,000) for supplies and services, €5,404,000 (was €5,538,000) for works; Delegated Regulations (EU) 2025/2150–2152 and 2025/2487; Belgian royal decree published 20 Jan 2026, ministerial decree 14 Jan 2026.
- **Not confirmed:** the special-sector bands for negotiated procedures without publication (royal decree of 18 June 2017 not saved).
- Who decides: in the notices, the buyer is the company itself (Haven van Antwerpen-Brugge NV van publiek recht; Elia Asset; Fluxys Belgium; Infrabel Procurement division I-FBA.51). Internal board levels not found.

### Sources that failed

| Source | Why it failed | What to look for |
| --- | --- | --- |
| Mercell / Cobrief: Fluxys "Aerial Monitoring of High Pressure Gas Transmission Pipelines" | JavaScript; Firecrawl "SCRAPE_ALL_ENGINES_FAILED" | Annex H (scope): whether drones are allowed. TED copy saved (3ba60d74) |
| infrabel.be/nl/drones, infrabel.be/en/privacy/cameras | Saved text is the site's "An error occured" page | Drone use and sites |
| 7sur7: "Infrabel veut déployer des drones…" (1 Apr 2026) | JavaScript, no Wayback copy | Fleet numbers |
| portofantwerpbruges.com/en/flying-port-area | JavaScript, no Wayback copy | Port drone rules |
| HLN: "Havenbaas wil bescherming tegen drones in Gent opdrijven" (18 Sep 2026) | JavaScript, no Wayback copy | North Sea Port counter-drone plans (not DFR) |
| safe.brussels/nl/technologische-ondersteuning | Timed out | Dutch text of the drone support page (French saved) |
| TED notice pages ted.europa.eu/en/notice/<n>/pdf | Bot check (HTTP 202) | Use `ted-save.mts` (API) instead; old notices carry only title, buyer, date and CPV |
| Ownership pages: Elia (Publi-T), Fluxys (Publigas), ORES, Aquafin, Brussels Airport Company, Port of Limburg, LEM/LOM airports | Pages missing or not answering a plain fetch | Shareholders, to decide whether these count as public bodies |
| Gemeente Blankenberge, Aalter, Temse, MDK, Brussel Mobiliteit home pages | No text to a plain fetch | (Rows proven through KBO instead) |
| HLN 4 Feb 2022 "Drone gaat bruggen inspecteren" (Vlaamse Waterweg) | Not tried (paywall site) | Contractor and date |

### Where each subgroup stopped
- **Customs:** done for drones (2017 tender, 2019 first drone). Award of S&L/DA/2017/106 not found (legacy TED fields carry no winner).
- **Ports:** Antwerp-Bruges done to the open 2026 tender; North Sea Port, Liège, Brussels one search each, nothing beyond counter-drone. Port of Limburg ownership open.
- **Airports:** one search per group of airports; only tests (Brussels, 2021) and incident closures.
- **Regional agencies:** safe.brussels done; ANB, Vlaamse Waterweg, SPW, AWV one search each. Not searched: VMM, Brussels Environment, Walloon SOFICO (TED 97666-2026 saved by the register), De Werkvennootschap (TED 242091-2025, traffic counts).
- **Infrastructure:** Infrabel, Elia, Fluxys done; water search failed once ("fetch failed") and was not retried; ORES and SWDE from saved pages only.
- **Municipalities:** from saved Lokaal Beslist / deliberations records only (397 records checked, 98 drone titles, 5 bodies kept). No new municipal sweep was run.

## Import through the app (3 Nov 2026)

Owner asked to run the new agency files through the app pipeline. Tool: `scripts/research/import-universe.mts` (the `/imports/universe` server actions, signed in as p3-test-approver).

### Universe import
| File | Batch | Result |
| --- | --- | --- |
| universe-be-prisons.csv | df5f3e68 | 4 added; Antwerp Prison looked like "Police zone Antwerpen (5345)" (0.40), added as New with reason |
| universe-be-civil-protection.csv | 10d526e2 | "Belgian Civil Protection" linked to the existing account "Civil Protection" (533dab59, native name Civiele Bescherming, created 3 Nov from Chamber answer 55-0599); Brasschaat and Crisnée added as its children (Crisnée looked like the parent, 0.44, New with reason) |
| universe-be-crisis.csv | 99ac99be | 11 added; 6 governors looked like sibling governors (0.61–0.81), each New with reason |
| universe-be-sar-coast.csv | 4c2d890c | 3 added; Shipping Police looked like "Belgian Federal Police" (0.625), added as New and linked as its child |
| universe-be-ems.csv | 7bdd4532 | 3 added |

Parents checked after import: Haren, Antwerp, Bruges → DG EPI; Brasschaat, Crisnée → Civil Protection; Shipping Police → Belgian Federal Police. NCCN and 112 centres have no parent (FPS Interior is not an account).

### Names linked (delegated review, no aliases added)
16 mentions: Belgian prison administration (2), Belgische gevangenisadministratie, l'administration pénitentiaire (VRT Haren page only) → DG EPI; civiele bescherming Brasschaat → Brasschaat unit; protection civile de Crisnée → Crisnée unit; Gouverneur de la province de Liège, Service Sécurité publique du Gouverneur… → Governor of Liège; Intercommunale Kustreddingsdienst West-Vlaanderen → IKWV; 5 MRCC spellings → MRCC Oostende; Nationaal Crisiscentrum (2) → NCCN.

Not linked (left for the owner): "civiele bescherming" on a Knack page (Ukraine's civil protection); "protection civile" in La Hulpe council question and Walloon Parliament text (general phrase); heading "POLITIE · HULPVERLENINGSZONES · CIVIELE BESCHERMING"; the Verlinden sentence parsed as a name; Blankenbergse reddingsdienst (municipal, waits for S-n).

### Suggestions accepted (2)
- Civil Protection, stage Deployed: "De drones van de Civiele Bescherming worden voornamelijk ingezet voor (realtime) beeldvorming, meten van gevaarlijke stoffen in de lucht en zoekacties." (page d68b8c4c)
- DG EPI, stage Intent: "l'administration pénitentiaire annonce son intention de recourir à la technologie "drone-in-a-box"" (page e81b42bf)

### Suggestions to reject (owner)
- Civil Protection dock.count 2 from "les deux drones" (plain drones, not docks); dock.site "Drone-voertuig (Brasschaat)" (a vehicle, not a dock)
- DG EPI money "€150 million" (a security plan, not the tender value); Pilot stage from "will serve as one of the pilot sites" (future, overstated)
- Brasschaat unit Pilot from a river-rescue exercise page with no drone words
- IKWV: the three Blankenberge suggestions (Blankenberge's own lifeguards, wrong entity)
- Everything else (people roles, budgets, NCCN HAWKEYE stage, MRCC stages) waits for the owner.

### Group 6 import (3 Nov 2026, later)
Types from S-local-27, following Norway's choices: AAD&A `customs`; Port of Antwerp-Bruges, North Sea Port, Port of Liège, Port of Brussels and MDK `port_authority` (as Norway types Kystverket); Charleroi and Liège airports `airport_operator`; safe.brussels, SPW, De Vlaamse Waterweg and the Province of West Flanders `regional_government` (as Norway types its county councils); ANB and FPS Health `environment_agency`; Blankenberge, Aalter, Ghent, Temse `municipality`. The owner may change safe.brussels (buys drones for the Brussels police zones) and FPS Health (a federal public service).

| File | Batch | Result |
| --- | --- | --- |
| universe-be-customs.csv | 79ff6ef1 | 1 added |
| universe-be-ports.csv | 3d3b10b6 | 5 added |
| universe-be-airports.csv | adaa8149 | 2 added |
| universe-be-regional.csv | 716e9677 | 5 added |
| universe-be-municipalities.csv | 5364c73f | 5 added; Blankenberge looked like its police zone (0.57) and the Province like the Governor of West Flanders (0.67), both New with reason |

Names linked (35, no aliases): MDK (6), ANB (2), AAD&A (bestek page, "La Douane" 2019), Blankenberge (reddingsdienst, council), safe.brussels (5), De Vlaamse Waterweg, SPW (DNF, 2 TED notices), Province of West Flanders (2), Port of Antwerp-Bruges (10, including "Port of Antwerp", "Havenbedrijf Antwerpen" and the harbour master's office: same legal entity, KBO 0248399380), FPS Health (2 TED notices). Not linked: "Mobiliteitsbedrijf van de stad Gent" (a separate municipal company), "douaniers", "Brussels Airport" (not included), "Belgische Kustwacht" (not an account).

Accepted (10): AAD&A Procurement (2017 tender); Port of Antwerp-Bruges Deployed ("Launched, today, the 'D-Hive drone-in-a-box' network") and Procurement (2026 re-tender); safe.brussels Deployed ("Après un an d'utilisation des drones acquis par la Région au profit des services de police") and Intent (drug hotspots by end 2027); MDK Intent (roadmap and SAR-drone PoC); FPS Health tender title; Blankenberge Procurement with date 9 Jul 2021; ANB Intent (NatureGuardian).

To reject (owner): AAD&A dock.count 1 (one drone, not a dock); Blankenberge dock.model "Mavick 2 Enterprise" (a plain drone).

## Review pass 2 (owner request, 3 Nov 2026)

Owner: "take a pass on the suggestions and approve the 100% confidence facts". All 120 open suggestions on the 42 accounts were read with their page context; 35 accepted (one with the stage changed), 85 left open. Done as p3-test-approver through `acceptAnswerGroupAction` / `acceptWithPersonAction`. An accepted proof of an undated fact is added to the existing fact, not duplicated.

**Accepted**
| Account | Fact | Words / page |
| --- | --- | --- |
| Civil Protection | Deployed (3 more proofs) | minister's visit, drones among the specialities (dbff8b61); "ses drones" (e11b9222, registration date not used); "drones dit jaar al enkele keren ingezet bij grote industriebranden" (e7f707a7) |
| Civil Protection | Pilot | radiological drone exercise with SCK CEN (aacec6d8) |
| Civil Protection unit Crisnée | Col Nicolas Tuts, "chef de l'unité de la protection civile de Crisnée" | c673034d (existing person) |
| DG EPI | Intent (3 more proofs) | 6375dc8c, 14678bb2, fe2ebf2b |
| Port of Antwerp-Bruges | Deployed (4 more proofs) | TED 189101, 209549, 426265-2026 ("operationeel drone-as-a-service (DAAS) netwerk"); GVA 2022 5G drone (638ed52d; article time not used as a date) |
| Port of Antwerp-Bruges | Pilot (3) | EMSA drone with pilot until end 2020 (90451cd4); 2021 fixed-wing tests (5e5939d7, cec7fa68) |
| Port of Antwerp-Bruges | People | Didier Venneman, Coordinator Drone Operations - Geozonemanager (ca695699); Jacques Vandermeiren, CEO (197d98bf); Annick De Ridder, President of the board of directors (197d98bf); Piet Opstaele, innovatiemanager (638ed52d, 2022) |
| safe.brussels | Deployed (3 more proofs, one dated 2016) | 3d482256; 0a53b426; "Since 2016, safe.brussels has acquired 6 drones" (5fa5a062) |
| Blankenberge | Deployed; Pilot dated 2019 | "beschikt … over een eigen drone"; "In 2019 duidde de gouverneur Blankenberge aan als pilootproject" (7f9de9a5) |
| MDK | Intent (MDK's own page); Nathalie Balcaen, Administrator-General (signed the MoU) | f27bb999; 5e30d4e8 |
| MRCC Oostende | Dries Boodts, director | 56be4fc2 |
| AAD&A | **Deployed** (AI said Procurement; edited) | "La douane a récemment, et pour la première fois, acquis un drone" (454ead0a, Aug 2019) |
| FPS Health | Tender title (corrigendum) | 03e8d8f6 |

**Left open (85), by reason**
- **Wrong, to reject:** plain drones as dock facts (Civil Protection "two drones" and "Drone-voertuig", AAD&A "1 drone", Blankenberge Mavic, MDK CAMCOPTER/EMSA and "nabij Koksijde"); DG EPI "€150 million" (a security plan); pages without drone words (Civil Protection mission pages, Brasschaat river exercise, SPW survey tender, NCCN eNOVATION, ANB Hawkeye cameras); Blankenberge facts parked on IKWV (wrong body); MRCC as a partner of MDK's flights.
- **Overstated or future:** DG EPI and ANB "Pilot" ("will serve as", "beoogt te testen"); NCCN HAWKEYE "Deployed" (a project design); MDK 2025 flights as Deployed (EMSA-lent campaign).
- **Outdated:** 2014 Civil Protection Intent/Procurement; 2020–2022 Port Intents; 2021 radiological Intent; 2024 MRCC Intents; MDK summer-flight Intents.
- **Not the right type:** Civil Protection budget lines stored as "grant" (a budget, not a grant).
- **Dates that are not the fact's date:** TED "Published", Haren "inaugurated in 2022", target years (2026, 2027), lone event dates.
- **People not in the buying process:** spokespeople and press contacts (Prison Service, Governor of Liège, safe.brussels), people quoted without a role (Bob Spanoghe, Koen Thijs, Dries Derudder), Port Operations Coordinator; duplicate role cards for people already added.
