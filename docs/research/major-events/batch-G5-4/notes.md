# Major events batch G5-4, 23 Nov 2026

Series (already in the app, list.md group 5a): Chief Fire Officers’ Association Annual Conference (IE), IV Jornadas Técnicas de Seguridad y Gestión de Emergencias en el Ámbito Portuario (ES), Reagimi ndaj zjarreve masivë në pyje (AL), conferencia anual del FEPSU (ES), Almedalen (SE), BRANNVESENKONFERANSEN (NO). Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt` (editions, details, presences, appearances, sessions, agenda checks) and `app-before-pages.txt` (the pages behind them).

## In the app before this batch (read 23 Nov 2026)

- Chief Fire Officers’ Association Annual Conference (IE, annual) `62312eae`: 2024 (8 to 9 May 2024, Trim; 2 speakers), 2025 (7 to 8 May 2025, Galway; 10 appearances), 2026 (6 to 7 May 2026, Sligo, Radisson Blu Hotel, Ballincar; 9 appearances; agenda check "no drone talk"). No 2027 edition, no presences, no sessions. **For the owner:** the 2024 and 2025 editions each hold a website detail whose page is the 2026 Sligo programme PDF (`63afb6ab`), and 2025 and 2026 hold appearances from the 2024 All Island Disaster Risk Reduction agenda (`8c2031cb`); they look misplaced by an earlier pass. Not changed.
- IV Jornadas Técnicas de Seguridad y Gestión de Emergencias en el Ámbito Portuario (ES, biennial) `36c27b64`: 2026 only (14 Oct 2026, Tarragona; 25 appearances; 1 drone session). No presences, no agenda check.
- Reagimi ndaj zjarreve masivë në pyje (AL, annual) `827b32fc`: 2025 only (23 to 24 Apr 2025, Gjirokastër; 13 delegations). No sessions, no agenda check.
- conferencia anual del FEPSU (ES, annual) `74cbd95d`: 2025 (13 to 14 Nov 2025, Madrid; 19 speakers), 2026 (14 to 15 Dec 2026, Murcia, Cuartel de Artillería; 9 speakers; agenda "not published"). No 2024 edition, no presences, no sessions.
- Almedalen (SE, annual) `fd2c35a3`: 2025 (23 to 27 Jun 2025, Visby; 2 speakers), 2026 (22 to 26 Jun 2026; 18 panellists, 6 drone sessions, agenda check), 2027 (28 Jun to 2 Jul 2027; agenda "not published"). No 2024 edition, no presences.
- BRANNVESENKONFERANSEN (NO, annual) `5318feab`: 2025 (11 to 12 Mar 2025, Gardermoen; 13 appearances), 2026 (24 to 25 Mar 2026; 14 appearances; agenda check 0 drone), 2027 (no dates; agenda "not published"). No 2024 edition, no presences, no 2025 agenda check.

## 1. Chief Fire Officers’ Association Annual Conference (CFOA, Ireland; hosted each year by a county fire service), series `62312eae` (annual, moves county)

The organiser's conference index (`cfoa.ie/conference/`) lists one page per year with programme, floor plan and booking forms; its WordPress media feed holds the programme PDFs.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 | 8 to 9 May 2024 (in app) | Trim, Knightsbrook Hotel Spa & Golf Resort (venue and website added) | conference page `28f66293`; final programme `3b644edf` (new) |
| 2025 | 7 to 8 May 2025 (in app) | Galway, Salthill Hotel (venue and website added) | conference page `76c626ee`; programme `f8eefe9a` (in app) |
| 2026 | 6 to 7 May 2026 (in app) | Sligo, Radisson Blu Hotel, Ballincar (in app) | conference page `c0b26eb5`; programme `63afb6ab` (in app) |
| 2027 | not announced (the conference index and home page name no 2027 host or date, read 23 Nov 2026) | | |

- The 2026 page says "Wednesday 6 th and Thursday 6 th May 2026" (a typo); the programme gives Wednesday 6th and Thursday 7th May. The app's 6 to 7 May stands.
- **Exhibitors not proven.** Each year has a "Fire Technology Exhibition" (2024: "The trade exhibition registration ... has reached its capacity"), but the published floor plans (2024 `Chief-Fire-Officers-Association-Conference-2024-floorplan-Publication.pdf`, 2025 exhibition layout, 2026 `Trade-Exhibition-Layout.pdf`) show stand numbers and Sold/Unsold only, no company names. They were read but not saved. Exhibitors' own posts exist (Concept Smoke Systems 2024 and 2025, Phoenix STS and Flexmanager 2026); none is an account or partner of ours.

Our accounts (written kept):
- 2024: presenter Dublin Fire Brigade ("Dennis Keely, Chief Fire Officer, Dublin Fire Brigade", Address of Chairperson of the CFOA).
- 2025: presenter Dublin Fire Brigade ("Mr. Dennis Keeley, Chief Fire Officer, Dublin Fire Brigade"; his speaker row was already in the app).
- 2026: none at Tier 1-2. Speakers from accounts we hold at Tier 3, not loaded: Bedfordshire Fire and Rescue Service (Jason Tai, Luton Airport car park fire), Storstockholms brandförsvar ("Greater Stockholm Fire Brigade", Peter Arnevall). The Irish county fire services (Clare, Galway, Sligo, Meath, Monaghan, Kilkenny, Waterford) are not accounts we hold at Tier 1-2. London Fire Brigade (2024) is the subject of a talk, not a presence.
- No partner, priority partner or SSP account on any programme. Vendor tech talks: BlackBerry AtHoc, Fire Service Rota, Motorola Solutions (2024); Gartan, HAAS Alert, Hunter Apparel, Higuard (2025); FireServiceRota, S-Gard, Innovection Solutions (2026). None is our partner.

Agenda (checks set for 2024 and 2025, both published with 0 sessions on the ten topics; 2026 was already set with 0): fire service culture, leadership, building safety, lithium-ion batteries, Grenfell, emergency communications (EENA, 2025), emerging technology risks (Collective Resilience, 2026). No drone, video analytics, remote monitoring or critical infrastructure session.

Competitors: none seen (no exhibitor names published; no Skydio, BRINC, Flock Safety, Axon or DJI reseller on the programmes).

Loader results: 2 presences; 4 details (2 venues, 2 websites); 2 agenda checks. 0 skips.

## 2. IV Jornadas Técnicas de Seguridad y Gestión de Emergencias en el Ámbito Portuario (Autoritat Portuària de Tarragona), series `36c27b64` (biennial)

The series name carries the edition number ("IV" is 2026). The organiser's event page for the III edition says the first two were in 2019 and 2022 ("L'èxit de les dues primeres edicions en 2019 i 2022"), before scope; the Salvamento Marítimo release and the port's 2024 press say "se celebran bienalmente". One-day 2026 edition, two-day 2024 edition.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (III, new) | 30 to 31 May 2024 ("From Thursday, 30. May 2024 To Friday, 31. May 2024") | Tarragona, Tinglado 1 (no venue row: the saved event page lost its location box; the programme names Tinglado 1 only for the exhibition) | organiser's event page `2a37547b` (website and organiser "Port Tarragona" added); programme PDF `a6ab89f3`; Salvamento Marítimo release (Wayback, 14 Jul 2025) `54da3f89` |
| 2026 (IV) | 14 Oct 2026 (in app) | Tarragona, Tinglado 1 del Moll de Costa (venue and organiser "Autoritat Portuària de Tarragona" added) | organiser announcement `e0df7947`, organiser recap `78f25dec`, programme PDF (eternumevents.com) `c96a149a`; press pages in app `dcd39ea5`, `c31bf86d` |
| 2028 (V) | not announced (read 23 Nov 2026) | | |

Our accounts (written kept):
- 2024: Port Authority of Tarragona organiser ("Port Tarragona organitza les terceres Jornades") and presenter (Jesús Teva, drone talk; Nuria Obiols; Josep Lluis Díez).
- 2026: Port Authority of Tarragona organiser ("organitzades per l’Autoritat Portuària de Tarragona (APT)") and presenter (Jesús Teva, "Retos de la seguridad en el Port de Tarragona" and the drone round table); Port Authority of Barcelona presenter ("Sergi Ruiz - Responsable Unidad de drones, AP Barcelona"; drone round table; Jaume Molina, Policía Portuaria). The 25 speakers already in the app were not touched.
- Not loaded (accounts at Tier 3): Salvamento Marítimo (SASEMAR, 2024 and 2026), Bombers de la Generalitat (2024, 2026), Port Authorities of Bilbao, A Coruña, Balearic Islands, Almería, Castellón, Valencia, Vigo, Bay of Algeciras (2026; Bilbao and Castellón also 2024). Puertos del Estado, Capitanía Marítima, DGMM, Centro Jovellanos, EMSA and the EU ERCC are not accounts we hold.
- No exhibitor or sponsor list (2024: "Exposición de medios materiales" by the emergency services). No partner, priority partner or SSP account.
- **For the owner (DJI dock signal):** the 2026 recap quotes Jesús Teva: the port "va iniciar el projecte de drons el 2021", has about twenty trained pilots for surveillance, perimeter control, pollution and emergencies, and "El següent pas ... és avançar cap a l'automatització dels vols i integrar aquesta tecnologia en el centre de control portuari". Port of Barcelona: thermal cameras, laser sensors and "operacions remotes". Page `78f25dec`.

Agenda (sessions kept; checks set for 2024 with 2 and 2026 with 1 drone session):
- 2024 (30 May): drones, public_safety_drones, security_drones "Implantación de drones como herramienta para la gestión de la seguridad en la APT" (Jesús Teva, Autoridad Portuaria de Tarragona; existing contact linked); drones, public_safety_drones "Drones en Salvamento Marítimo" (Néstor Perales Gómez, SASEMAR).
- 2026: the drone round table "Utilización y retos del uso de drones en entornos portuarios" (moderator Mateo Vara, Puertos del Estado; Tarragona, Salvamento Marítimo, Bilbao, A Coruña, Barcelona, Baleares, Almería) is in the app as the session "el uso de drones para tareas de vigilancia, inspección y respuesta ante incidentes" (from the press page) with its speakers as appearances; not added twice. "El papel de la Policía Portuaria y los Centros de Control" was not loaded (no topic words).

Competitors: none (Magal Solutions, a security systems firm, spoke in 2024; Kemler moderated the chemical risk table in 2026; neither is a drone competitor).

Loader results: 1 new edition (2024) with dates; 4 details; 5 presences; 2 sessions, 2 speakers; 2 agenda checks. **One fault, fixed:** the events loader made a second series "IV Jornadas Técnicas de Seguridad y Gestión" from a shortened name (the PDF joins "ámbitoportuario"); it was merged into `36c27b64` with `merge-event-series.mts --pair` (3 presences and 1 mention moved, empty edition and series removed; `load/port-merge-*.txt`).

## 3. Reagimi ndaj zjarreve masivë në pyje (Agjencia Kombëtare e Mbrojtjes Civile, AKMC, Albania), series `827b32fc`: one-off (cadence set to one_off)

**A one-off event.** The 2025 edition in the app is the "Konferenca e Dytë Planëzuese e stërvitjes funksionale me elementë fushorë “Reagimi ndaj zjarreve masivë në pyje 2025”" (23 to 24 Apr 2025, Gjirokastër, supported by UNDP), the second planning conference for a single 2025 exercise, "si parapërgatitje për stërvitjen që do të finalizohet më 11 dhe 12 qershor 2025" (page `72f5eb3c`). AKMC's own site (searched 23 Nov 2026) holds the initial planning conference, the 11 to 12 Jun 2025 exercise at Gërhot, Gjirokastër ("stërvitja funksionale (CPX) “Reagimi ndaj zjarreve masive 2025”") and its recap; no 2024 or 2026 edition of this conference. AKMC's other exercises are separately named (for example "Pishë Poro 2024", "FloodNorthAlb"), so no edition was added. The app's cadence "annual" was replaced with one_off (words above).

- Our accounts: the 13 delegations already in the app (General Directorate of Fire Protection and Rescue, State Police, National Agency of Protected Areas, ten municipalities) were not touched. The matcher found no Tier 1-2 account, partner or SSP account on the page.
- Agenda: check set for 2025 (published as two themes, civil emergency management and the incident command post; 0 sessions on the ten topics).
- Competitors: none. Not proven: whether drones were used in the June 2025 exercise (the exercise is not this conference; its pages were not saved).

Loader results: 1 cadence, 1 agenda check. 0 skips.

## 4. conferencia anual del FEPSU (Fórum Español para la Prevención y la Seguridad Urbana, "Desafíos Locales de Seguridad y Convivencia"), series `74cbd95d` (annual, moves city)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 | **cancelled**: "hemos tomado la decisión de cancelar temporalmente nuestra conferencia anual" (Barcelona, 4 Nov 2024, after the DANA floods; "La nueva fecha de la conferencia será anunciada") | | `4fca8cae`; no edition added |
| 2025 | 13 to 14 Nov 2025 (in app) | Madrid, Centro Integral de Formación de Seguridad y Emergencias (CIFSE) (venue added) | conference page `fe692d6b` (in app); full programme PDF `9ba91450` (new) |
| 2026 | 14 to 15 Dec 2026 (in app) | Murcia, Pabellón 2, Cuartel de Artillería (in app) | conference page `26c39961` (in app); provisional programme `2a042d02`; brochure `63923590` |
| 2027 | not announced (read 23 Nov 2026) | | |

- **Date conflict, for the owner:** the conference page (modified 18 Nov 2026) and the brochure cover say 14 and 15 December 2026; the provisional programme (V29.10.26) and the brochure's back page say "12 y 13 de noviembre de 2026". The app keeps 14 to 15 Dec (the newer page).
- The 2025 edition holds an appearance (Inmaculada Sanz Otero) whose page is a Madrid press release about the Tecnosec and DRONExpo fair (`25fce6c4`), not this conference; her row also has the FEPSU page. Not changed.
- No sponsor or exhibitor list in any edition.

Our accounts (written kept):
- 2025: presenters Madrid City Council (host venue CIFSE; "Inmaculada Sanz Otero Delegada del Área de Gobierno de Vicealcaldía, Portavoz, Seguridad y Emergencias del Ayuntamiento de Madrid"; Pablo Enrique Rodríguez Pérez of the Policía Municipal de Madrid opened and closed it) and Barcelona City Council (Maite Català Pujol; Àngels Vila Muntal, FEPSU executive secretary; Félix Ortega Sanz).
- 2026: presenters Murcia City Council (host; Pedro José Martinez Córdoba, inaugural talk; the mayor Rebeca Pérez López) and Barcelona City Council (Sebastià Massagué Mir, civil protection and fire service).
- Not loaded (Tier 3): Bilbao City Council (FEPSU presidency, both years), Gandia City Council, Dénia City Council (2025), L'Hospitalet, Fuenlabrada (2026). Matcher noise: "CIS" inside a word, "Guardia Civil" and "Policía Nacional" in a speaker's medals.
- No partner, priority partner or SSP account.

Agenda (session kept; checks set for 2025 and 2026, both 0 drone sessions):
- 2025: ai_video_analytics "Videovigilancia municipal: retos prácticos, organización y garantías" (Bloque 1, 13 Nov; moderator Julián Valero-Torrijos, Universidad de Murcia; Carlos de Valenciano, Generalitat de Catalunya, fixed police cameras; Bárbara Lamparero Ramírez, Policía Municipal de Madrid, linked to our account and her contact; Ricard Martínez Martínez, "IA y seguridad pública: ¿un cambio de paradigma?"). "Los datos y la seguridad ciudadana: IA local" (inaugural talk) is data and AI without video, not loaded.
- 2026: none on the ten topics. The old check "not published" was replaced (provisional programme read).

Competitors: none.

Loader results: 4 presences; 1 detail; 1 session, 4 speakers; 2 agenda checks. One agenda dry-run skip fixed (the video session is not a drone session; droneSessions set to 0).

## 5. Almedalen (Almedalsveckan, Visby; Region Gotland is host), series `fd2c35a3` (annual)

A political week with 2,453 (2025) to 3,215 (2026) events. As asked, only drone and public-safety sessions on the ten topics were recorded, plus our accounts' presence (one row per account per edition: the account arranged an event or a named person of it spoke).

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 25 to 28 Jun 2024 ("Almedalsveckan 2024 25 – 28 juni"; events dated 25/6 to 28/6) | Visby (organiser detail "Region Gotland" added) | the official programme PDF, 392 pages, Region Gotland document 50783 `91b22bd3` (saved with a copy of `pdf-save.mts` with a larger text buffer, `scripts/research/_tmp_g54_pdfsave.mts`; plain and Firecrawl saves refused the 7.5 MB file) |
| 2025 | 23 to 27 Jun 2025 (in app) | Visby | the official programme search ("program-tidigare-ar/program-2025?search=…"), saved as the organiser's page text: drönar `995ad6fa`, Polismyndigheten `fd46bb0b`, Polisregion `aeaaef74`, Kustbevakningen `c25481e1`, Tullverket `ff3fcd97`, Försvarsmakten (first 30 of 79) `012bde93`, Försvarets materielverk `2d24550d`, Sjöfartsverket `5c4162d8`, SOS Alarm `30ddbc02`, brandförsvar `497cfc86`, räddningstjänst `771c2747` |
| 2026 | 22 to 26 Jun 2026 (in app) | Visby | the same searches on "program-2026": drönar `6dd73825`, Polismyndigheten `494742e5`, Polisregion `de6b7ef1`, Kustbevakningen `a09818a1`, Tullverket `4fd55280`, Försvarsmakten (first 30 of 94) `7d50055b`, FMV `dabbf974`, Sjöfartsverket `2b365d6e`, SOS Alarm `65182b92`, brandförsvar `1c18db59`, räddningstjänst `4995c253`, kameraövervakning `aed20bc6` |
| 2027 | 28 Jun to 2 Jul 2027 (in app) | | programme not published |

- The plain saves of the 23 search pages kept only one event each (`f002890c` … `bd812e3c`, listed in `save-alm-2.txt`); not evidence. They were saved again with `save-pasted.mts` (all events, `save-alm-pasted.txt`).
- Not searched for 2025 and 2026: municipalities and regions by name (they were found only when they appear on the saved agency and drone searches). Hemvärnet, Sjöräddningssällskapet and Skogsstyrelsen: 0 events in both years.

Our accounts (written kept; role presenter unless noted):
- 2024 (28, from the programme PDF): Swedish Police Authority (Petra Lundh, rikspolischef), Police Region Mitt, Swedish Armed Forces (arranger), Swedish Coast Guard (arranger), Swedish Defence Materiel Administration, Swedish Maritime Administration, SOS Alarm, Region Gotland (arranger), Region Stockholm, Region Skåne, Region Västerbotten (arranger), Region Gävleborg, Västra Götaland Region (co-arranger), Stockholm Municipality, Sundbyberg (co-arranger), Karlskoga and Nykvarn (arrangers), Karlstad, Enköping, Eskilstuna, Gävle, Luleå, Nässjö, Nyköping, Östersund, Sollentuna, Strängnäs, Uddevalla municipalities.
- 2025 (14): Region Gotland organiser ("Region Gotland är värd"); Swedish Police Authority, Police Region Bergslagen, Swedish Armed Forces, Swedish Coast Guard, Swedish Customs, Swedish Defence Materiel Administration, Swedish Maritime Administration, SOS Alarm (Madeleine Raukas), Storstockholms brandförsvar (Peter Arnevall), Västra Götaland Region (drone session), Stockholm Municipality, Karlskoga and Karlstad (co-arrangers, total defence skills seminar).
- 2026 (24): Region Gotland organiser; Swedish Police Authority, Police Regions Bergslagen, Syd and Väst, Swedish Armed Forces, Swedish Coast Guard, Swedish Customs, FMV, Swedish Maritime Administration, SOS Alarm, Storstockholms brandförsvar, Uppsala brandförsvar (Johan Szymanski), Region Stockholm, Region Gävleborg, Region Jämtland Härjedalen, Region Västerbotten, Västra Götaland Region, Stockholm, Gävle (Julia Brozin, drone panel), Falun, Karlskoga, Östersund and Luleå municipalities.
- Not loaded: "Securitas Sverige AB" / "Securitas Sverige" (2024 speaker Cristina Petrescu; 2025 arranger of "Integrera säkerhetsföretagen - nyckeln till ett starkare försvar?"; 2026 arranger of a close protection seminar and a speaker on security procurement): the Swedish company, not the Securitas AB group account (same rule as batch 14). Avarn Security (2026 speaker) is not an account we hold. Matcher noise: "lugn" (calm) for LUGN Security, "Triton" (the Coast Guard ship KBV 002 Triton), "Signal", "Protos", "Sodexo", "Berlin" (a surname), Norwegian and Danish "Forsvaret".
- No partner or priority partner on any saved page.

Agenda (sessions kept; checks set: 2024 2, 2025 4, 2026 11 drone sessions):
- 2024: drones, counter_drone "Drönare ställer nya krav på försvarsförmågan - så kan Sverige möta det nya hotet" (25 Jun; BAE Systems Bofors and SOFF; Carl-Johan Edström, Försvarsmakten, linked); drones "Frigör drönarnas fulla potential – var är vi nu och vad saknas?" (26 Jun; Techarenan/Transportföretagen; speakers not loaded: the PDF text interleaves another event's lines there).
- 2025: drones, counter_drone "Ett allt mer komplext lufthot - dags för lokalförsvarsförband med luftvärnsförmåga i Sverige?" (Laura Swaan Wrede, rikshemvärnschef, Försvarsmakten, linked); drones "Hur får vi fart på drönarbranschen i Sverige?" (Magnus Kristiansson, Västra Götalandsregionen, linked); drones "Hur får vi fram fler drönare och mer drönarteknologi till svenskt försvar?"; drones "Planmonopolet lyfter - vem har makten över stadens luftrum?".
- 2026 (added to the 6 already there): drones, counter_drone "Hur rustade är vi om drönarna kommer?" (FOI, Socialstyrelsen, MCF, Region Värmland); drones, perimeter_critical_infrastructure "Hur hanterar vi hybridhot i vårt maritima närområde?" (Kustbevakningen; Henrik Jonsson and Johan Norlén linked); security_drones "När säkerhet upphandlas på lägsta pris – vem tar ansvar för tryggheten?" (Almega Säkerhetsföretagen; Avarn Security, Securitas Sverige AB); drones "Hur positionerar sig Sverige i den nya globala konkurrensen kring low altitude economy?"; drones "Hur tänker man klokt när innovation blir infrastruktur?" (drone-based inspection).
- Session dates for 2025 and 2026 were not set: the search pages give the weekday only ("Tisdag 14.00 – 14.45").
- **Known error, for the owner:** two 2026 speakers carry a wrong organisation field (a three-letter name was taken for a party letter): Peter Bryntesson (page: "Peter Bryntesson, VD, FKG") is stored with organisation "VD", Lars Sjöberg ("Lars Sjöberg, Senior Advisor, expert upphandling, BYA") with "expert upphandling". Their quoted words are right; the loader has no update path.

Competitors: none (no Skydio, BRINC, Flock Safety, Axon or DJI reseller). Drone and counter-drone firms seen: Nordic Air Defence (2026), Sweden Dynamics (2026), BAE Systems Bofors (counter-drone, 2024 to 2025).

Loader results: 1 new edition (2024) with dates; 1 detail; 66 presences (28, 14, 24); 11 sessions, 53 speakers (5 linked to our accounts); 3 agenda checks. 0 skips.

## 6. BRANNVESENKONFERANSEN (Direktoratet for samfunnssikkerhet og beredskap, DSB, Gardermoen), series `5318feab` (annual, March)

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 12 to 13 Mar 2024 ("Program 12. – 13. mars 2024") | Clarion Hotel & Congress (venue added) | DSB conference page (Wayback, 11 Nov 2024) `e4436eeb`; programme PDF (Wayback copy of 14 Jun 2024, saved with `pdf-save.mts`; the live file answers HTTP 502) `01ef91e4` |
| 2025 | 11 to 12 Mar 2025 (in app) | Scandic Oslo Airport (venue and organiser "DSB" added) | page `65084dee`, programme `3bba8974` (in app) |
| 2026 | 24 to 25 Mar 2026 (in app) | Thon Hotel Oslo Airport (venue added) | page `c89eb536`, programme `77a89b3f` (in app) |
| 2027 | in the app without dates; not announced (DSB's course list shows no 2027 page, read 23 Nov 2026) | | |

- The saved DSB pages drop the key information box (dates, venue, "Arrangør: DSB"); dates and venues come from the programme PDFs.
- There is a stand area each year ("Kaffepause med besøk av stand"), but no exhibitor list is published.

Our accounts (written kept):
- 2024: presenters Norwegian Directorate for Civil Protection (DSB) (Elisabeth S. Aarsæther, director), Agder Police District (Sverre Birkeland, SAMLOK), Bergen brannvesen (Janicke Larsen), Salten Brann IKS (Per Gunnar Pedersen, new 110 dispatch system).
- 2025: DSB organiser ("DSB vil med Brannvesenkonferansen 2025 sette fokus") and presenter; presenters Grenland brann og redning IKS (Morten Meen Gallefos), Tromsø brann og redning KF (Terje Hanssen).
- 2026: presenters DSB, Norwegian Police Security Service (PST) (Håkon Strumse, influence operations), Ofoten brann og redning IKS (Peter Wilhelmsson).
- Not loaded (not Tier 1-2 or not accounts): Asker og Bærum brann og redning IKS, Sivilforsvaret, Trøndelag brann- og redningstjeneste, NKS 110 IKS, 110 Agder IKS, Brann- og redningsskolen, Meteorologisk institutt; MSB (Sweden, 2024 speaker). Matcher noise: "Forsvaret" inside "Totalforsvaret". The 27 speakers already in the app were not touched.
- No partner, priority partner or SSP account.

Agenda (checks set for 2024 and 2025, both 0; 2026 was already 0): preparedness, weather, new emergency network, dispatch, prevention, diversity, fire school, total defence, influence operations. No session on the ten topics.

Competitors: none.

Loader results: 1 new edition (2024) with dates; 4 details; 11 presences; 2 agenda checks. 0 skips.

## Priority partners (checked by name on every saved page)

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none found (the one LUGN Security hit is the Swedish word "lugn"). DJI: not on any saved page. No partner of any kind was present at the six series.

## Pages saved that are not evidence

- The 23 plain saves of the Almedalen search pages (`f002890c`, `b50d72ef`, `1cf60a60`, `d05cd2eb`, `245ea7ad`, `eb4ab63a`, `973d5c83`, `0dadba2c`, `c279df6c`, `6483af82`, `bba9ae18`, `b72d577b`, `7c343112`, `f374232a`, `91fbd96e`, `904fdcd5`, `f61d4cb9`, `2610e8b4`, `325b64a7`, `61f0110c`, `f4534102`, `c95b0949`, `bd812e3c`): each kept one event only; replaced by the organiser's page text.

## Searches

Firecrawl (local) searches: 17 queries (`search-01.txt` to `search-04.txt`): CFOA 5, Tarragona port 5, AKMC 3, Brannvesenkonferansen 6 (some overlap). Organiser data used directly: cfoa.ie WordPress pages and media feeds, porttarragona.cat event page and news, fepsu.es WordPress pages and posts, akmc.gov.al site search, almedalsveckan.info programme search (2025, 2026) and Region Gotland's programme PDFs (2022 to 2024), dsb.no course pages and the Wayback Machine.

## Loader totals (all dry runs clean before writing; 0 skips on write)

- Editions: 3 new (Tarragona port 2024, Almedalen 2024, BRANNVESENKONFERANSEN 2024), each with dates from the organiser's pages; none for CFOA (2027 not announced), FEPSU (2024 cancelled) or Reagimi (one-off). A duplicate series made by the events loader for Tarragona 2026 was merged away.
- Account presences: 88 (CFOA 2, Tarragona 5, FEPSU 4, Almedalen 66, BRANNVESENKONFERANSEN 11). Partner presences: 0. People: no new contacts.
- Sessions: 14 with 59 speakers (Tarragona 2, FEPSU 1, Almedalen 11).
- Details: 14. Agenda checks: 12. Cadence: 1 (Reagimi one_off).

## Progress log

- Batch started; app state read.
- CFOA done.
- Port Jornadas (Tarragona) done.
- Reagimi (AL) done.
- FEPSU done.
- Almedalen done.
- BRANNVESENKONFERANSEN done; batch done.
