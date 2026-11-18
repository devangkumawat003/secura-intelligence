# Bulgaria: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/bg-roster.json` (420 accounts, 0 current people at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:bg:events`, pages saved with AUTO_READ=0. All files are in `docs/research/logs/events-2026-11-18/`: loader data `bg-events.json`; picks `bg-picks-1..6.tsv` with `bg-save-1..6.txt`; searches `bg-search-1..7.txt`; dry run and write in `bg-load.txt` (also `bg-load-dry.txt`, `bg-load-write.txt`).

**Totals loaded:** 12 event editions in 11 series; 19 people (all new contacts, created from the event pages); 21 appearances (14 speaker, 5 panellist, 2 attendee); 14 account presences (6 organiser, 8 delegation); **17 of our accounts present** at one or more events (19 people at 11 accounts, plus 6 accounts present only as organiser or delegation).

Nothing was skipped in the dry run or the write; no event would have joined an existing series. After the write the saved series names were read back from the database: every name matches the loader file, except that the app stored the NATO exercise "BULGARIA 2025" as the series "BULGARIA" with edition year 2025 (the app strips a trailing year; same event, no junk name).

Bulgarian ministries and the МВР directorates publish who opened or spoke at an event by name and title (mvr.bg news, armymedia.bg, bnrnews.bg). Organiser programmes rarely name agency staff: the Bulgarian Security Summit, Inter Drone Expo and Regional Defence and Security Summit programmes name companies, not our agencies. Most municipal rows come from the smart city forums (XCity Balkans, Future Cities Bulgaria), where mayors and deputy mayors are on the speaker list.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Хемус (international defence exhibition) | Фондация "Хемус-95", under the patronage of the Ministry of Defence | Every two years, June | Plovdiv (Международен панаир) | Defence, security, border, civil protection; 245 exhibitors in 2026 | 2024 (5 to 8 June), 2026 (3 to 6 June) | `f41d6682`, `4349a825`, `e6e57242`, `ae8f43bd`, `bc31f7df`, `c4498eab`, `3b475d28`, `c90b85c2`, `6f8f9f19`, `c84632d8` |
| BULGARIA 2025 (NATO EADRCC civil emergency exercise) | ГДПБЗН and МВР with NATO EADRCC and CMDR COE | One-off host (EADRCC exercise held yearly in a different country) | Montana | Fire, civil protection, SAR, 1,000+ participants | 2025 (7 to 12 Sept) | `3be9c56b`, `9bbc72cc`, `ca20a0f7`, `5706c946` |
| Frontex drone border surveillance seminar (saved as "семинар за тактическо наблюдение на границата чрез използване на безпилотни летателни системи") | ГДГП with Frontex | One-off, pilot project | Burgas, demo near Sozopol and Zidarovo | Border police, EU member states | 2025 (4 to 5 June) | `19b1b25f`, `1574f7bd`, `7964fe72`, `47c6f47c` |
| Демонстрация за обезвреждане на дрон | Академия на МВР with Axon, ГДБОП, СОБТ, НСО | One-off | Sofia (АМВР) | МВР leadership, security services | 2025 (Sept) | `c4c13dfe`, `faee928b` |
| Drone Expo Summit (part of Inter Drone Expo) | Inter Expo Center, АБАИ (BAIA), United Drone Community | Yearly, Sept or Oct | Sofia (Inter Expo Center) | Drone industry, state, municipalities | 2026 (6 to 7 Oct); 2025 edition seen, no agency names | `123bac05`, `82d62cb7`, `5a18bc74`, `39334ce3`, `3c12c0d2`, `b0d7dee0` |
| XCity Balkans | Digital4 Network, Enterprise, host Община Самоков | Yearly (2024 Plovdiv, 2026 Borovets) | Borovets (2026) | Mayors and municipal experts, 300+ | 2026 (28 to 29 May) | `e15254ef`, `5c6689c3`, `ff5a020b`, `546e5e00`, `8fede833`, `1c9f2736`, `c9e029d7` |
| Future Cities Bulgaria | ICT Cluster Bulgaria with Столична община and GATE | Yearly | Sofia | Municipalities, ICT | 2026 | `c8310e82` |
| Безпилотните летателни и роботизирани системи и средствата за противодействие срещу тях | АСВБ, Командване на Сухопътните войски, Военна академия | One-off conference | Sofia (Военна академия) | MoD, armed forces, industry | 2026 (28 to 29 April) | `f733fb42`, `4a5946b9` |
| Сигурност и безопасност на Черно море (round table) | ЦИНСО-БАН with БАН institutes | One-off | Varna | Navy, maritime, ports, municipalities | 2026 (25 Sept) | `561260cf` |
| Conference of Directors of Prison and Probation Services (Council of Europe CDPPS) | Council of Europe, hosted with ГДИН | Yearly, different country | Sofia (2024) | Prison and probation directors | 2024 (24 to 25 June) | `b366a611`, `8cc16106`, `ac8eb955` |
| Дизайн и технологии в затворите (PDTC) | ICPA with Morocco's prison administration | Yearly | Rabat, MA (2026) | Prison services | 2026 (21 to 24 April) | `8d0d3643` |

Events found and saved but with no account of ours named: Bulgarian Security Summit 2026 (28 to 29 Oct, Sofia; programme names Milestone, Alarm automatika and other companies; `61495591`, `86f470ba`, `00f36c59`), Inter Drone Expo 2025 and 2026 (`d8c070ae`, `c9971bde`, `a800d603`, `836fa13e`, `face1231`, `6f2f273f`, `2f30427b`), Regional Defence and Security Summit 2026 (21 Oct, Sofia, Capital; 50+ speakers, none from our accounts; `2058b253`, `4b41a825`), Академия на МВР international conferences (2025 CEPOL conference `064429a6`; older ones `11d5770b`, `276f1b69`, `3e213633`, `442c67e4`, `d249b392`), Седмица на пожарната безопасност 2025 (`059cfe9b`, regional PDF programmes not opened).

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Ministry of Interior of Bulgaria | Даниел Митов | министър на вътрешните работи | Демонстрация за обезвреждане на дрон 2025 | attendee | `c4c13dfe` |
| Ministry of Interior of Bulgaria | Даниел Митов | министър на вътрешните работи | BULGARIA 2025 | speaker (opened the exercise) | `3be9c56b` |
| Ministry of Interior of Bulgaria | Иван Видолов | ректор на Академията на МВР | Демонстрация за обезвреждане на дрон 2025 | speaker (opening) | `faee928b` |
| Ministry of Interior of Bulgaria | Любомир Йосифов | заместник-министърът на вътрешните работи | Frontex seminar, Burgas 2025 | speaker (opened the conference) | `19b1b25f` |
| Ministry of Interior of Bulgaria | (account) | | Демонстрация 2025; BULGARIA 2025 | organiser | `c4c13dfe`, `3be9c56b` |
| General Directorate Border Police | Пламен Стамболиев | началник на отдел „Гранично наблюдение“ в ГДГП | Frontex seminar, Burgas 2025 | speaker | `19b1b25f` |
| General Directorate Border Police | (account) | | Frontex seminar, Burgas 2025 | organiser | `1574f7bd` |
| Border Police Regional Directorate Elhovo | (account) | | Frontex seminar, Burgas 2025 (live scenario) | delegation | `19b1b25f` |
| General Directorate Fire Safety and Civil Protection | (account) | | BULGARIA 2025 | organiser | `9bbc72cc` |
| Ministry of Defence | Атанас Запрянов | Министърът на отбраната | Хемус 2024 | speaker (opening) | `f41d6682` |
| Ministry of Defence | Аделина Николова | заместник-министърът на отбраната | Хемус 2024 | attendee (presented the certificates at the closing) | `4349a825` |
| Ministry of Defence | Димитър Стоянов | министърът на отбраната | Хемус 2026 | speaker (welcome at the opening) | `e6e57242` |
| Ministry of Defence | (account) | | Frontex seminar 2025; Military academy drone conference 2026 | delegation | `1574f7bd`, `f733fb42` |
| Gorna Oryahovitsa Municipality | Николай Рашков | Кметът на Горна Оряховица | Drone Expo Summit 2026 | panellist (Ролята на регионалните летища) | `123bac05` |
| Blagoevgrad Municipality | Методи Байкушев | Кмет на Община Благоевград | XCity Balkans 2026 | speaker | `e15254ef` |
| Stara Zagora Municipality | Светослав Колев | Зам. кмет Финанси, бюджет и икономика | XCity Balkans 2026 | panellist | `e15254ef` |
| Troyan Municipality | Донка Михайлова | кмет на Троян (also deputy chair of НСОРБ) | XCity Balkans 2026 | panellist | `e15254ef` |
| Troyan Municipality | Николай Райковски | Зам. кмет на община Троян | XCity Balkans 2026 | panellist | `e15254ef` |
| Samokov Municipality | Ангел Джоргов | Кмет на Община Самоков | XCity Balkans 2026 | speaker (official opening) | `e15254ef`, `5c6689c3` |
| Samokov Municipality | Петър Костов | Зам. кмет на Община Самоков | XCity Balkans 2026 | speaker | `e15254ef` |
| Samokov Municipality | Венета Галева | Зам. кмет Община Самоков | XCity Balkans 2026 | speaker | `e15254ef` |
| Samokov Municipality | (account) | | XCity Balkans 2026 | organiser (host) | `ff5a020b` |
| Sofia Municipality | Петя Димитрова | главен експерт, отдел "Управление на градски данни" | Future Cities Bulgaria 2026 | speaker | `c8310e82` |
| Burgas Municipality | Стоян Николов | Община Бургас и MetaCities | Future Cities Bulgaria 2026 | speaker | `c8310e82` |
| Burgas Municipality | (account) | | Сигурност и безопасност на Черно море 2026 | delegation | `561260cf` |
| Military Police Service | (account) | | Сигурност и безопасност на Черно море 2026 | delegation | `561260cf` |
| Maritime Administration Executive Agency | (account) | | Сигурност и безопасност на Черно море 2026 | delegation | `561260cf` |
| Executive Agency for Fisheries and Aquaculture | (account) | | Сигурност и безопасност на Черно море 2026 | delegation | `561260cf` |
| Port Infrastructure State Company | (account) | | Сигурност и безопасност на Черно море 2026 | delegation | `561260cf` |
| General Directorate for the Execution of Sentences | Ivaylo Yordanov | General Director | CDPPS 2024 | speaker (keynote) | `b366a611` |
| General Directorate for the Execution of Sentences | Надя Радковска | началник на отдел „Международно сътрудничество и обучение на персонала“ | CDPPS 2024; PDTC 2026 | panellist and moderator (CDPPS); speaker (PDTC) | `b366a611`, `8d0d3643` |
| General Directorate for the Execution of Sentences | (account) | | CDPPS 2024 | organiser (host) | `b366a611` |

Top events by our accounts present: XCity Balkans 2026 (4 accounts: Samokov, also host, Blagoevgrad, Stara Zagora, Troyan), Сигурност и безопасност на Черно море 2026 (5), Frontex seminar Burgas 2025 (4: МВР, ГДГП, РДГП Елхово, MoD), BULGARIA 2025 (2), Future Cities Bulgaria 2026 (2).

Not loaded, noted: Радослав Кулеков, заместник-директор на ГДГП, spoke about the Frontex pilot (`1574f7bd`) but the page does not tie his words to the seminar; ГДПБЗН chief Александър Джартов spoke at an equipment handover in July 2026 (`f8a5c4be`), not an event series. Денислав Митов (РДПБЗН Враца) appears only in a project news item (`cf075a5e`).

## Not found

- **Accounts searched, no event found:** the 28 ОДМВР regional directorates, the 28 РДПБЗН regional directorates (only ГДПБЗН as organiser), 27 EMS centres (ЦСМП; the only congress page found is EUSEM 2018, `89c932bd`, outside the window), 23 forestry directorates and state forest enterprises, Customs Agency (the customs.bg news page and the CSD cigarette smuggling conference page did not open), Mountain Rescue Service (ПСС runs public lectures, no conference found), Plovdiv Airport, the Danube agency, 265 municipalities beyond the eight named above.
- **Events checked with no account of ours named:** Bulgarian Security Summit 2026, Inter Drone Expo 2025 and 2026 (expert forum, Drone Expo Summit 2025), Regional Defence and Security Summit 2026, БНР-reported military academy conference 2026 (`4a5946b9`, same event as the one loaded), Академия на МВР conferences, МВР 2030 conference (2018 and 2022 only), Black Sea SAR conferences (2011 only, `b9c86612`), EENA (2021 only, `510d2207`), Milipol 2025 and INTERSCHUTZ 2026 (no Bulgarian delegation page found), BSDA 2026 (Bucharest, no Bulgarian agency page found).
- **Events abroad:** no Bulgarian person or agency appears in `docs/research/eu/events.md` or the other countries' events files. Milestone's partner file has Bulgarian Security Summit 2026 (Andrew Burnett, opening keynote) only.

## Competitors exhibiting

- Axon ran the anti-drone demonstration with Академия на МВР in Sept 2025, using a Dedrone device (`c4c13dfe`). Note only.
- No DJI, Skydio, BRINC or Flock stand found on saved exhibitor lists (the Inter Drone Expo 2025 list renders addresses without company names, `face1231`). A search result shows drones.bg (a DJI reseller) at Inter Drone Expo 2025, hall 5, stand D5; that page was not saved.

## Manual sources

Added to `docs/research/bg/manual-sources.md`: Bulgarian Security Summit full programme (run.events app and session pop-ups), Facebook posts by ГДПБЗН, МВР and Academy of МВР, customs.bg news, csd.eu event page, the coe.int CDPPS participant list (PDF links), Inter Drone Expo exhibitor names.

## Searches run

Firecrawl `web-search.mts`: 56 queries in 7 batches (`bg-search-1..7.txt`), most in Bulgarian, some mixed with English event names. WebSearch: 3 (2 Bulgarian, 1 English). Pages saved: 78 new, 2 already known, 5 failed (mvr.bg conferences list, customs.bg news, csd.eu, two bnr.bg mirrors).
