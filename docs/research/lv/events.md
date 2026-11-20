# Latvia: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/lv-roster.json` (103 accounts, no current people at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:lv:events`, pages saved with AUTO_READ=0. All files are in `docs/research/logs/events-2026-11-18/`: loader data `lv-events.json` (plus `lv-events-fix.json`, see below); picks `lv-picks-1..4.tsv` with `lv-save-1..4.txt`; searches `lv-search-1..4.txt`; dry run and write in `lv-load.txt` (also `lv-load-dry.txt`, `lv-load-write.txt`).

**Totals loaded:** 17 event editions in 15 series; 14 people (13 new contacts created from the event pages, Kitija Arbeitere linked on the repair run); 14 appearances (7 speaker, 5 attendee, 1 panellist, 1 organiser); 24 account presences (9 organiser, 10 delegation, 4 presenter, 1 exhibitor); **12 of our accounts present** at one or more events.

The final dry run had no SKIP and no CHECK. In the write, Kitija Arbeitere's job did not save (`fetch failed`), so her EENA appearance was skipped; a one-row repair run (`lv-events-fix.json`) linked her and added the appearance. After the write the saved series names were read back from the database: 15 of 17 editions sit under series whose names equal the loader file's names. The two EENA editions joined the existing EENA series on purpose (`"join": true` for 2026; 2025 is the Helsinki edition already loaded by the Finland run).

Two things were left out on purpose:
- The 1st meeting of the BSRBCC Baltic Border Committee (Riga, 17 to 19 March 2026, organised and chaired by the State Border Guard, `8c112d73`). Its name would have joined the existing "Baltic Sea Region Border Control Cooperation" series, which already holds the Ventspils experts meeting for 2026. That would put two meetings in one edition, so it was not loaded.
- The Latvian State Police and VUGD people at the Baltic Security Conference: no savable page names them (see Manual sources).

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Jauno tehnoloģiju risinājumi kā resurss iekšējās drošības stiprināšanai (State Police international drone conference, with the first police drone contest) | Valsts policija (ISF project VP/IDF/2024/5) | 2025, October | Rīga | Police and interior services from 15 countries, more than 150 participants; drones, AI, C-UAS | 2025 (8 to 9 Oct) | `63abe5b4`, `adbdbca3`, `26085ea9`, `abd02e2d` |
| Taktiskais pārspēks (second State Police drone contest) | Valsts policija, Drone House, Autonomo sistēmu kompetences centrs | Yearly since 2025, Oct or Nov | Rīga (Drone House, Patversmes iela 18) | Drone pilot teams of the interior services and the armed forces; 10 teams | 2026 (6 Nov) | `39a7d1a0`, `cda76c3d`, `c1b9db22`, `4b6b81c5` |
| Robežu drošība un pārvaldība (international scientific and practical conference) | Valsts robežsardzes koledža with RTU Rēzeknes akadēmija | Every two years, November (X in 2024, XI in 2026) | Rēzekne | Border guards from 8 countries, Frontex; 175 participants in 2026 | 2024 (6 Nov), 2026 (5 Nov) | `b8a02a2c`, `ec9901e2`, `5c262036`, `2ca2e125` |
| Baltijas jūras reģiona robežkontroles sadarbības komitejas (BSRBCC) vadītāju konference | Valsts robežsardze (Latvian presidency 2026) | Yearly, rotating presidency | Jelgava | Heads of Baltic Sea border guards, Frontex | 2026 (5 Nov) | `3e09c758` |
| Baltic Sea Region Border Control Cooperation (Sea Border Surveillance Experts Meeting) | Valsts robežsardze in 2026 | Yearly, rotating | Ventspils | Sea border experts; drones in border surveillance | 2026 (30 Jun to 2 Jul, already in the app from the Finland run) | `d8b8fb19` |
| EENA Conference | EENA | Yearly, April | Riga (2026), Helsinki (2025) | 112 centres and emergency services | 2026 (15 to 17 Apr), 2025 (9 to 11 Apr) | `f9949d8c`, `e5e44f62`; 2025 `bbf28bb5`, `698edbe1` |
| Baltijas Drošības konference (Baltic Security & Safety Conference) | Drošības profesionāļu asociācija, Baltic Security Conference SIA | Yearly, March or April | Rīga (ATTA Centre) | Security industry, public sector; 2,000+ participants, 100+ exhibitors | 2024 (11 Apr); 2025 (20 Mar) and 2026 (19 Mar) seen, no account named | `ba665f52`; `7fd1ec58`, `e9db25de`, `cd197f20`, `504f462a` |
| 5G4LIVES (international forum of the 5G4LIVES and AI4CITIZENS projects) | Rīga municipality and project partners (LMT, Rīgas pašvaldības policija) | 2025 | Rīga | Cities, police, telecoms; 5G drone demonstration at Ķīšezers | 2025 (24 to 26 Sept) | `27b93cb1`, `36274316` |
| Viedo pilsētu konference | RTU with LU, Rīgas pašvaldība, VEFRESH | Yearly, September (4th in 2025) | Rīga | Cities, state bodies, public safety | 2025 (18 Sept) | `ef727808` |
| Dual-use tehnoloģijas uzņēmējdarbībai un aizsardzībai – droni kā nākotnes ekonomikas un aizsardzības pamats | Ogres novada pašvaldība | One-off, 2026 | Ogre | Drone companies, municipalities, military | 2026 (24 Apr) | `4ce473a5`, `4672a7eb` |
| Pašvaldību un sabiedrības sadarbība civilajā aizsardzībā (workshop) | Iekšlietu ministrija | 2026, June | Rīga | Municipal civil protection staff, NGOs | 2026 (18 Jun) | `36e97fb0` |
| Together for Security (Разом за безпеку, international student conference) | RTU, CBSS, Razom project | 2025 | Not stated | Civil protection students and practitioners | 2025 (13 Nov) | `20fd5465` |
| Celmlauzis | Valsts kanceleja | Yearly | Not stated | Public administration innovation | 2024 (2 Oct) | `15307096`, `f3af2cbd` |
| Normatīvais regulējums bezpilota gaisa kuģu (dronu) izmantošanas jomā (webinar) | Partneri M.G. | One-off | Online (Zoom) | Municipal police | 2025 (12 Jun) | `0114dbc7` |
| Dronu datu iegūšana un apstrāde – Latvijas pieredze (Smart Skies seminar) | Vidzemes plānošanas reģions (Interreg EE-LV Smart Skies) | Quarterly seminars, 2024 to Aug 2026 | Valmiermuiža | Municipalities and state bodies from Latvia and Estonia, 50 participants | 2025 (12 Feb) | `aae332ef`, `aeec21b4` |

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| State Police | Andris Zellis | Valsts policijas priekšnieka vietnieks, Valsts policijas Galvenās kārtības policijas pārvaldes priekšnieks | Drone conference 2025 | speaker (opening) | `adbdbca3` |
| State Police | Māris Vitkovskis | Tehniskā atbalsta vadības nodaļas priekšnieks (Galvenā kārtības policijas pārvalde) | Drone conference 2025; drone rules webinar 2025 | attendee (quoted at the drone contest); speaker (lecturer) | `adbdbca3`, `0114dbc7` |
| State Police | (account) | | Drone conference 2025; Taktiskais pārspēks 2026; Robežu drošība 2026 | organiser (two); delegation (announced participant) | `63abe5b4`, `39a7d1a0`, `5c262036` |
| State Police College | Dmitrijs Homenko | Valsts policijas koledžas direktors | Drone conference 2025 | attendee (quoted) | `63abe5b4` |
| State Fire and Rescue Service | Kitija Arbeitere | Senior inspector of Quality Control Department, Unified Contact Center Department | EENA 2026 | speaker (emergency communications in Latvia) | `f9949d8c` |
| State Fire and Rescue Service | Inguna Sutra | Senior Inspector, Resource Management Division, Civil Protection Department | EENA 2026 | speaker (cell broadcast in Latvia) | `f9949d8c` |
| State Fire and Rescue Service | Ivars Nakurts | Deputy Chief, Latvian State Fire and Rescue Services | Together for Security 2025 | speaker (civil protection in Latvia) | `20fd5465` |
| State Fire and Rescue Service | (account) | | Drone conference 2025 (drone team); Taktiskais pārspēks 2026 (team, 2nd place); EENA 2025 (112 and civil protection staff); Celmlauzis 2024 | delegation (three); presenter | `63abe5b4`, `39a7d1a0`, `698edbe1`, `15307096` |
| State Border Guard | (account) | | Drone conference 2025 (team, winner); Taktiskais pārspēks 2026 (team); Robežu drošība 2026; BSRBCC heads conference 2026; BSRBCC sea experts meeting 2026 | delegation (three); organiser (two) | `63abe5b4`, `39a7d1a0`, `5c262036`, `3e09c758`, `d8b8fb19` |
| State Border Guard College | Mārtiņš Spridzāns | Valsts robežsardzes koledžas vispārizglītojošo priekšmetu katedras docents pulkvežleitnants | Robežu drošība 2026 | attendee (quoted on the results) | `ec9901e2` |
| State Border Guard College | (account) | | Robežu drošība 2024 and 2026 | organiser | `b8a02a2c`, `ec9901e2` |
| Tax and Customs Police | (account) | | Taktiskais pārspēks 2026 (team) | delegation | `39a7d1a0` |
| Ministry of the Interior of Latvia | Dimitrijs Trofimovs | State Secretary, Ministry of the Interior, Latvia | EENA 2026 | speaker (conference opening) | `f9949d8c` |
| Ministry of the Interior of Latvia | (account) | | Robežu drošība 2024 and 2026; civil protection workshop 2026 | delegation (two); organiser | `b8a02a2c`, `5c262036`, `36e97fb0` |
| Riga Municipal Police | Andrejs Aronovs | Rīgas pašvaldības policijas priekšnieka vietnieks | 5G4LIVES forum 2025 | attendee (quoted on drones in police work) | `27b93cb1` |
| Riga Municipal Police | (account) | | Baltijas Drošības konference 2024 (stand Nr. 98, drones shown) | exhibitor | `ba665f52` |
| Riga City Municipality | Viesturs Kleinbergs | Rīgas domes priekšsēdētājs | 5G4LIVES forum 2025 | attendee (quoted on drones in municipal work) | `27b93cb1` |
| Riga City Municipality | Diāna Korbe | Rīgas pašvaldības Pilsētas attīstības departamenta Ģeomātikas pārvaldes vadītāja | Viedo pilsētu konference 2025 | panellist | `ef727808` |
| Riga City Municipality | (account) | | Viedo pilsētu konference 2025; Smart Skies seminar Feb 2025 | organiser (with RTU); presenter | `ef727808`, `aae332ef` |
| Valmiera Municipality | (account) | | Smart Skies seminar Feb 2025 | presenter | `aae332ef` |
| Ogre Municipality | Andris Krauja | Ogres novada pašvaldības domes priekšsēdētājs | Ogre drone forum 2026 | organiser (host) | `4ce473a5` |
| Ogre Municipality | (account) | | Ogre drone forum 2026 | organiser | `4ce473a5` |
| Latvia's State Forests | Kārlis Linde | bezpilota gaisa kuģu ekspluatācijas vadītājs | Smart Skies seminar Feb 2025 | speaker (LVM's fleet of 170+ drones) | `aae332ef` |
| Latvia's State Forests | (account) | | Ogre drone forum 2026 | presenter (announced) | `4ce473a5` |

Top events by our accounts present: Taktiskais pārspēks 2026 (4: State Police, VUGD, State Border Guard, Tax and Customs Police), Robežu drošība un pārvaldība 2026 (4: State Border Guard College, State Border Guard, State Police, interior ministry), the State Police drone conference 2025 (4: State Police, State Police College, VUGD, State Border Guard), then 2 each: EENA 2026, 5G4LIVES 2025, Smart Skies Feb 2025, Ogre drone forum 2026, Robežu drošība 2024.

## Drone people

| Person | Title (page's words) | Agency | Event | Page's words |
| --- | --- | --- | --- | --- |
| Māris Vitkovskis | Tehniskā atbalsta vadības nodaļas priekšnieks; lektors Valsts policijas koledžā | State Police | Drone conference and contest 2025; drone rules webinar 2025 | "tehnoloģijas ir kļuvušas par neatņemamu drošības un dienesta sastāvdaļu"; webinar on "Policijas darbinieka tiesības izmantot bezpilota gaisa kuģus (dronu)" |
| Kārlis Linde | bezpilota gaisa kuģu ekspluatācijas vadītājs | Latvia's State Forests | Smart Skies seminar 2025 | LVM "izaudzis līdz vairāk kā 170 dronu un 500 apmācītu pilotu lielai flotei" |
| Andrejs Aronovs | Rīgas pašvaldības policijas priekšnieka vietnieks | Riga Municipal Police | 5G4LIVES forum 2025 | "droni, mākslīgais intelekts un 5G tīkli - var kļūt par reālu palīgu ikdienas operācijās" |
| Andris Zellis | Valsts policijas priekšnieka vietnieks | State Police | Drone conference 2025 | opened the conference: "droni, mākslīgais intelekts un citi risinājumi" |
| Dmitrijs Homenko | Valsts policijas koledžas direktors | State Police College | Drone conference 2025 | "Droni jeb lidojošie roboti kļūst par neatņemamu policijas ikdienas sastāvdaļu" |

Also worth knowing: Riga Municipal Police is testing BVLOS drone flights at Vecāķi beach and Ķīšezers with LMT (5G4LIVES), and Valmiera Municipality plans BVLOS flights under Smart Skies (`aae332ef`). The State Border Guard team won the 2025 police drone contest; VUGD came second in 2026.

## Not found

- **Accounts searched, no event found:** 37 of the 38 municipal police forces (only Riga Municipal Police found), 39 of the 42 municipalities (Riga, Ogre and Valmiera found), Emergency Medical Service (NMPD), Fire Safety and Civil Protection College (its 3rd fire conference page has no year), Military Police, Prison Administration, Provision State Agency, State Revenue Service, State Environmental Service, State Forest Service, Nature Conservation Agency, the three ports and three airports.
- **Events checked with no account of ours named:** Drone Summit 2025 and 2026 (defence ministry; NBS commander and ministers only, `839ad62c`, `82433fb8`, `ecba7215`, `289467f7`), the RTU academic conference of Drone Summit 2026 (`c9aecf33`), Baltijas Drošības konference 2025 and 2026 (programme not savable), the BSRBCC Baltic Border Committee meeting in Riga 2026 (State Border Guard organiser, not loaded, see above, `8c112d73`), the Smart Skies seminars of Sept 2025 and Feb 2026 in Valmiera (`1fd96fbe`, `94bf8141`), the 5G4Lives midterm workshop 2025 (LMT, `9f239cbf`), Ziemeļvalstu noturības samits 2026 (`31d15721`), the municipal police international conferences (2012 Riga and 2014 Vilnius, outside the window, `4e579740`, `4b46208c`), the VUGD and RSU conference "Sabiedrības drošība Baltijas jūras reģionā" (2018, `3381736b`), the VUGD EMERG_TECH drone exercise with Klaipėda (2014 to 2020 programme, `91d5dee2`), Ports 4.0 Conference (2023, `6cb7a6e9`), MilTech Latvia's event list (defence industry only, `278b8087`), Rīgas konference (foreign policy).
- **Events abroad:** VUGD at EENA 2025 Helsinki (loaded). Interior minister Jānis Dombrava at the Baltic Sea security ministers group meeting, Helsinki, 18 June 2026 (`e7be255c`; a ministers' meeting, not loaded). No Latvian agency found in the Interschutz, Milipol, GPEC or Nordic and Polish events files.

## Competitors exhibiting

- D-Fend Solutions (counter-drone) showed with futuresec at Baltijas Drošības konference 2025 (`cd197f20`). Note only.
- dronueksperts.lv demonstrated the DJI Mavic 3 at the Smart Skies seminar in Feb 2025 (`aae332ef`). Drone House (Riga) hosted and co-organised Taktiskais pārspēks 2026 under a cooperation agreement with Valsts policija (`39a7d1a0`). No Skydio, BRINC or Flock stand found.

## Manual sources

Added to `docs/research/lv/manual-sources.md` (rows 12 to 18): the Baltic Security Conference programme and "Meet the speaker" posts, RPP's 2025 stand post, the VUGD visit to the Estonian Rescue Board (11 to 12 Nov 2026), the leta.lv 5G4LIVES demonstration article (timed out), the Drone Summit 2026 EXPO catalogue, and the Valsts policija Flickr and Facebook albums of the drone events.

## Searches run

Firecrawl `web-search.mts`: 46 queries in 4 batches (`lv-search-1..4.txt`), about 36 in Latvian and 10 in English. WebSearch: 7 (discovery only). Pages saved: 56 new, 3 already known, 1 failed (leta.lv timeout).
