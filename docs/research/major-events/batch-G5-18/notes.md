# Major events batch G5-18, 23 to 24 Nov 2026

Series (already in the app, list.md group 5): Athens Defence Summit, Baltic Sea Region Border Control Cooperation, Brandweerevent, Conference of Directors of Prison and Probation Services, Dan z gasilci, Dani kriznog upravljanja. Method: `G5-BRIEF.md` and `BRIEF.md`; matcher run with `--all`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders wrote quote-checked presences, appearances and sessions kept.

Files: `app-before.txt` and `app-before-pages.txt` (state before), `app-after.txt` (state after), search logs `search-0*.txt`, pick lists and save logs, matcher output `match-*.txt|json`, page texts in `text/`, loader inputs and logs in `load/` (`g518-details`, `g518-dates`, `g518-events`, `g518-sessions`, `g518-agenda`, each with `-dry.txt` and `-write.txt`). The run was interrupted once by a network drop during a page save; nothing had been loaded at that point, and every load was dry-run before its write.

Brandweerevent programmes: the organiser's registration site (kennisevents.nipv.nl, aanmelder) renders the programme from data held in the page. The text was built from that data only (`bwe_extract.py.txt`, `bwe-feedtext.json`) and saved as the publisher's own words through `save-pasted.mts` (FEED_TEXT): 2024 `192a9ead`, 2025 `fa98f241`, 2026 `bfdc0387`, 2026 speakers `5d6fe519`.

Loader totals: 7 new editions, 25 details, 6 date and city sets, 62 presences, 5 new contacts plus 1 linked, 6 appearances, 12 sessions with 9 speakers, 14 agenda checks. 0 skips on write. Every edition joined its own series (checked after the writes; no new series).

## 1. Athens Defence Summit (GR), series `005f94e8`

The first summit was 20 to 21 May 2026; the organiser's home page announces "Hotel Grande Bretagne | 16-17 March 2027" (`5baa698a`), and the press calls 2027 "the second". **No 2024 or 2025 edition exists.**

- 2027: venue Hotel Grande Bretagne added.
- 2026 presences (written kept): presenter Ministry of National Defence (GR) ("The Honourable Nikos Dendias, Minister of National Defence of the Hellenic Republic") and presenter Region of Attica ("Nikos Hardalias, Governor of the Region of Attica"), agenda `91632e2c`. Their appearances were already in the app.
- "Past Speakers" (`e144d627`, the 2026 speakers) and the agenda: no partner, priority partner or SSP account. Palantir (Head of Machine Learning) and Hellenic Defence Systems speak; neither is ours. Ministry of Citizen Protection and City of Athens are not accounts we hold.
- Not proven: sponsors (`6cb56bcb`, logos only); 2026 venue (only on a sponsor's page); the About page's "under the auspices of the Hellenic Ministry of National Defence" is undated, so no sponsor row.
- Agenda: 2026 check already in the app (0 drone; one panel on AI and autonomous systems in general). 2027 not published.
- Competitors: none.

## 2. Baltic Sea Region Border Control Cooperation (BSRBCC), series `bab497cd`

A cooperation format with a yearly presidency; the annual top meeting is the Heads Conference ("The meeting of the BSRBCC Border Guard Chiefs continues to take place annually", `6d662c15`). Editions are recorded as the Heads Conference of each presidency year.

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 26 to 28 Nov 2024 | Helsinki; organiser Finnish Border Guard (linked) | Finland 2024 `fbe906a7`, raja.fi (Wayback) `c9f701d7` |
| 2025 (new) | 18 to 20 Nov 2025 (leaders' seminar, set with the page's words) | **not on the page** (stored city Ventspils is wrong; owner flag) | Estonia 2025 `cc517b5f` |
| 2026 (in app) | 30 Jun to 2 Jul 2026 (Ventspils experts meeting) | Ventspils | presidency `eb238f48` |

- **Owner flag:** the 2026 edition in the app is the Ventspils sea border surveillance experts meeting, not the Heads Conference, which was held in Jelgava on 5 Nov 2026 (`9d1617ef`). Left as is (no direct table edits).
- 2027: Norway holds the presidency ("Norway presented its 2027 Presidency Action Plan"); no date, so no edition.
- Presences: 2024 organiser Finnish Border Guard; 2025 organiser Police and Border Guard Board (EE) ("co-organized by the Police and Border Guard Board and the Estonian Navy", a presidency seminar). The pages name member countries, not agencies, for delegations.
- Sessions (from the presidency reports): 2024 drones "BSRBCC Aviation Experts Meeting" (16 Sep 2024, "manned and unmanned aviation with an emphasis on sea border surveillance"); 2025 counter_drone, the drone detection and countermeasures experts meeting (5 Nov 2025, Frontex C-UAS competition results, Ukraine and INTERPOL); 2026 drones and perimeter_critical_infrastructure, the Ventspils meeting ("water drones for sea border surveillance").
- Agenda checks 2024 and 2025: not published (no public programme). 2026 check unchanged.
- Competitors: none named.

## 3. Brandweerevent (NL; Brandweer Nederland and NIPV), series `6d41406b`

Dutch, not Belgian: the yearly congress of Brandweer Nederland, run by NIPV. The Belgian equivalent is the separate Brandweercongres (not this series).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 16 to 17 Oct 2024 | Nijkerk, Hart van Holland; organiser Brandweer Nederland; website added | NIPV news `0efb5705`, opening news `21db4b08`, programme `192a9ead` |
| 2025 (in app) | 29 to 30 Oct 2025 | Maastricht, MECC | programme `fa98f241`, opening news `05fef759` |
| 2026 (in app) | 28 to 29 Oct 2026 | 's-Hertogenbosch, Brabanthallen | programme `bfdc0387`, speakers `5d6fe519` |
| 2027 (in app) | 3 to 4 Nov 2027 | Leeuwarden, WTC Expo | programme not published |

Our accounts (presenters, each from a speaker line in the programme):
- 2024 (15): NIPV, Safety Regions Amsterdam-Amstelland, Flevoland, Gelderland-Zuid, Gooi en Vechtstreek, IJsselland, Midden- en West-Brabant, Noord- en Oost-Gelderland, Noord-Holland Noord, Rotterdam-Rijnmond, Zaanstreek-Waterland; Municipality of Alkmaar (mayor Anja Schouten); Ministry of Defence (NL) (Nederlandse Defensie Academie); Lifesaving Netherlands; Bedfordshire Fire and Rescue Service (GB).
- 2025 (17 new, plus the NIPV and Zuid-Limburg rows already there): NIPV; Brussels Fire Brigade (BE, real-time caller video session); Rijkswaterstaat; Water board Limburg; Safety and Health Region Gelderland-Midden; Safety Regions Amsterdam-Amstelland, Brabant-Noord, Brabant-Zuidoost, Flevoland, Groningen, Haaglanden, Kennemerland, Noord- en Oost-Gelderland, Noord-Holland Noord, Rotterdam-Rijnmond, Twente, Utrecht.
- 2026 (12): NIPV; Municipality of Eindhoven; Safety and Health Region Gelderland-Midden; Safety Regions Brabant-Noord, Brabant-Zuidoost, Midden- en West-Brabant, Noord- en Oost-Gelderland, Rotterdam-Rijnmond, Utrecht, Zaanstreek-Waterland, Zuid-Holland Zuid, Zuid-Limburg.
- Dropped as namesakes: First Response Holdings (the "First Responder" expo), Civil Protection (SM, BE) and Federal Public Service Home Affairs (BE) (Dutch NIPV and BZK titles), "Bosch", "Martin", "Berlin" and "Rome" (room and city names). Safety Region Zeeland is named only as a case study.
- No partner, priority partner or SSP account. Exhibitors on the Inspiratieplein are not listed on any saved page (not proven).

Agenda (sessions kept; checks set for 2024, 2025, 2026):
- 2024 (2): drones, drone_autonomy, public_safety_drones "1A | AI en de brandweer, futuristisch of niet?" (Track 1, 16 Oct; "Bewaken van de Veluwe" with "een autonoom vliegende drone met ondersteuning van AI"; speakers Jan van der Poel, Amsterdam-Amstelland, and Arnoud Buiting, VNOG; project partners VNOG, VRU, VGGM, LIVEOP, Avy, MKON, TDV); drones, public_safety_drones "1K | Ontdek de Toekomst: AI en Onbemande Systemen in Incidentbestrijding" (Track 3, Robbert Heinecke, Team Digitale Verkenning / Rotterdam-Rijnmond).
- 2025 and 2026: 0 (firefighting robots, LiDAR with AI, caller video and AI decision making are not on the ten topics).
- Competitors: none named. Avy (Dutch drone maker) is a project partner in 1A; it is not a DJI reseller and not our partner.

## 4. Conference of Directors of Prison and Probation Services (Council of Europe, CDPPS), series `10eaecde`

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (29th, in app) | 24 to 25 Jun 2024 | Sofia, Grand Hotel Millenium | `b366a611`, CVs PDF `9d1f2326` (new) |
| 2025 (30th, new) | 24 to 25 Sep 2025 | Kraków, AC Hotel by Marriott; website added | conference page (Wayback) `92420d30`, event page `b56b9f8b`, draft programme PDF `a88a3863` |
| 2026 (31st, in app) | 3 to 4 Jun 2026 | Valletta, Grand Hotel Excelsior | `c6206ac8` |
| 2027 (32nd) | 2 to 3 Jun 2027, Dublin (search snippet only) | not added | coe.int answers 403, no Wayback copy (manual-sources) |

- Presences: 2024 presenters Swedish Prison and Probation Service (Josefin Skoglund) and Federal Department of Justice and Police (FDJP) (CV of a speaker); 2025 presenters Correctional Services Agency (MT) (Christopher Siegersma, closing plenary chair) and FDJP (Ronald Gramigna, workshop 1).
- People: Josefin Skoglund and Ronald Gramigna new contacts; Christopher Siegersma linked. Appearances on 2024 and 2025.
- The 2025 hosts "Polish Ministry of Justice and the Polish Penitentiary Administration" are not accounts we hold. Other hits were namesakes (generic "prison administration", Ward, High Security).
- Agenda: 2024, 2025, 2026 published, 0 sessions on the ten topics ("electronic monitoring" of offenders is not remote_monitoring).
- Competitors: none.

## 5. Dan z gasilci (Gasilska brigada Ljubljana), series `7faae0db`

A children's safety day on Kongresni trg. First held 2023 ("že tretje leto zapored" in 2025), so 2024 is the second edition.

- 2024 (new): 8 Oct 2024, Ljubljana (`670c8d70`, "8. oktobra 2024 smo na Kongresnem trgu v Ljubljani"), website added.
- 2024 presenters: Fire Association Ljubljana and Ljubljana Police Directorate ("Na dogodku so z nami aktivno sodelovali: Gasilska zveza Ljubljana, … Policijska uprava Ljubljana"). Reševalna postaja Ljubljana and Regijski center za obveščanje Ljubljana are named but are not accounts we hold. The organiser row was not added for 2024: the post does not name the brigade in its text.
- 2027: not announced.
- Agenda checks 2024, 2025, 2026: published (workshop lists), 0 drone.
- Competitors: none.

## 6. Dani kriznog upravljanja (Veleučilište Velika Gorica, dku.hr), series `ebd0b01d`

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (17th, new) | 22 to 23 May 2024 | Tuhelj, Terme Tuhelj; website added | VVG announcement (Wayback) `c53d02f1`, programme page `5e11db03` |
| 2025 (18th, new) | 3 to 4 Jun 2025 | Opatija, hotel Ambasador; organiser and website added | VVG `e7a48572`, `cf34f16e`, programme PDF `f8872ee2` |
| 2026 (19th, in app) | 2 to 3 Jun 2026 | Velika Gorica, Pučko otvoreno učilište (venue and website added) | programme PDF `932957ed`, home `e615372d` |

- Presences: 2024 presenter Ministry of the Interior (HR) (minister Davor Božinović opens) and sponsor Zagreb County (partners list); 2025 sponsors Ministry of the Interior (HR), Zagreb County, City of Velika Gorica ("under the patronage of"); 2026 presenters Civil Protection Directorate (Igor Detelj), Croatian Firefighting Association (Igor Magdalenić), Croatian Mountain Rescue Service (Mario Golem), panel on digital innovation.
- People: Davor Božinović, Igor Magdalenić, Mario Golem (no title on the page) new contacts, with appearances.
- Sessions: 2024 drones, public_safety_drones "Radionica 1: Analiza podataka i bespilotni sustavi" and "Radionica 2: Terenska koordinacija u kriznim situacijama" (no date on the page); 2025 drones, public_safety_drones "Application of Unmanned Aerial Vehicles in Civil Protection" (4 Jun) and perimeter_critical_infrastructure talks by Damir Trut and Aljoša Pašić (SUNRISE); 2026 drones poster "Crisis communication on the example of the crash of an unmanned aerial vehicle in Zagreb" and perimeter_critical_infrastructure poster "Civil-Military Coordination for Water Supply Resilience and Critical Infrastructure Protection".
- Not loaded: two 2026 titles on UAV swarms and "Aerial threats: Aviation accidents, drones, and …" sit in a two-column PDF whose text interleaves the columns, so the full titles cannot be quoted.
- 2027: no date announced. No partner, priority partner or SSP account; GDi Croatia (2026 panel) is not ours.
- Competitors: none.

## Sightings not proven

See `docs/research/partners/manual-sources.md`, heading "Major events batch G5-18": CDPPS 2027 Dublin page (403), Athens Defence Summit sponsors (logos) and 2026 venue, BSRBCC 2025 city, DKU 2027 date.
