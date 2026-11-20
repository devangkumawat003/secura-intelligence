# North Macedonia: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/mk-roster.json` (88 accounts: Ministry of Internal Affairs, Protection and Rescue Directorate (ДЗС), Crisis Management Centre (ЦУК), Customs, prisons, Ministry of Defence, National Forests, City of Skopje and 80 municipalities; 0 current people at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:mk:events`, pages saved with AUTO_READ=0. Files in `docs/research/logs/events-2026-11-18/`: loader data `mk-events.json`; picks `mk-picks-1..2.tsv` with `mk-save-1..2.txt`; searches `mk-search-1..2.txt`; dry run and write in `mk-load.txt` (also `mk-load-dry.txt`, `mk-load-write.txt`).

**Totals loaded:** 14 event editions: 12 new series plus new editions in 2 series already in the app (Adria Security Summit 2025, IACP 2026); 10 people (all new contacts, created from the event pages; Орце Ѓорѓиевски got two jobs, Kisela Voda and City of Skopje); 14 appearances (10 speaker, 4 attendee); 5 account presences (2 organiser, 2 delegation, 1 exhibitor); **7 of our accounts present**.

Load notes:
- Nothing was skipped and the dry run showed no CHECK. After the write every saved series name was read back from the database and equals the loader file's event name. The three Faculty of Security conferences (2024, 2025, 2026) sit in one series, "Меѓународна научна конференција".
- **Same event, second series (owner to merge):** three Macedonian pages name an event already in the app in another language, and the app's fuzzy match stayed below its 0.6 join line, so new series were created: "Европска регионална конференција на ICPO-INTERPOL" 2025 (same as "Konferenca Rajonale Evropiane e INTERPOL-it", loaded by the Albania run), "Создади, интегрирај, овозможи раст" 2025 (same as "EMPOWER, INTEGRATE, GROW", Albania run) and "DPPI SEE Regional meeting" 2024 (same series as "Regionalni sastanak šefova službi za vanredne situacije", Serbia run). Nothing was deleted.
- MVR news pages (mvr.gov.mk) carry no publish date; editions were loaded only where the page text states the date or the year (IACP 2026, "(03.06.2025)" and "(02.06)" for Athens, 25.10.2025 for the air fair).

The Ministry of Internal Affairs publishes its leaders' trips abroad (INTERPOL, IACP, SAHA Expo). ДЗС runs its own national conference and hosted the DPPI SEE regional meeting in 2024. ZELS (the association of municipalities) publishes the mayors who speak at its conferences. No drone conference in North Macedonia was found.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Современите предизвици на системот за заштита и спасување (ДЗС conference) | Дирекција за заштита и спасување | 2024 edition | Skopje | President, government, mayors, firefighters, experts | 2024 (17 Dec) | `d1675644` |
| DPPI SEE Regional meeting (47th) | ДЗС as DPPI SEE Chair in Office | Twice a year, member countries in turn | Skopje (2024) | Heads of emergency services, 23 participants | 2024 (7 to 8 Mar) | `a7dd12f3` (AKMC copy of the DPPI meetings list) |
| регионална конференција за заштита од пожари (first regional fire protection conference) | SFPE North Macedonia | First edition 2025 | Skopje | Fire engineers, institutions from 23 countries | 2025 (4 Nov) | `63d197e7` |
| Меѓународна научна конференција (Faculty of Security international scientific conference) | Факултет за безбедност (Скопје), with FES (2024) and KAS (2026), MVR patronage | Yearly, September | Ohrid (2024, 2026), Skopje (2025) | Academics, police, security bodies | 2024 (15th), 2025 (16th), 2026 (17th, "Безбедност 2030") | `cb625623`, `8a081e7a`, `588ed55b`, `53b7bb80`, `e4a5bc58` |
| Adria Security Summit | a&s Adria | Yearly, October, city changes | Skopje (2025, 10th edition) | Security industry, 2,000+ | 2025 (8 to 9 Oct per the organiser) | `4604e3e7`, `ae56002c` |
| SKOPJE AIR FAIR (5th edition) | Здружение „Авикон“ | Yearly, October | Skopje (City Park) | Public, aviation bodies | 2025 (25 Oct) | `9a7e5bd0` |
| Европска регионална конференција на ICPO-INTERPOL (52nd) | INTERPOL | Yearly | Athens, GR | Police chiefs | 2025 (2 to 4 June) | `8c1e9727`, `7130582e` |
| IACP | IACP | Yearly, October | Orlando, US | 16,000 public safety professionals | 2026 | `57bdd97f`, `e6371175` |
| SAHA Expo | SAHA Istanbul | Every two years, May | Istanbul, TR | Defence and security industry | 2026 (5 to 9 May) | `23841622` |
| Создади, интегрирај, овозможи раст (EMPOWER, INTEGRATE, GROW) | GIZ, CEFTA | One-off | Bečići, ME | Customs directors of the region | 2025 (Jan) | `eceb3b34` |
| конференција за децентрализација и локално управување | Ministry of Local Self-Government and UNDP | Yearly | Skopje | Mayors, councillors, government | 2024 (10 Dec) | `516e9d8e` |
| Синергија меѓу локалните самоуправи за регионална соработка и интеграција во ЕУ | Not named on the page (NALAS took part) | One-off | Tirana, AL | Mayors of the Western Balkans | 2025 (5 to 7 Mar) | `6d5c7fd2` |

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Ministry of Internal Affairs of North Macedonia | Панче Тошковски | Министер за внатрешни работи | Faculty of Security conference 2024, 2025, 2026; Adria Security Summit 2025 | speaker (all four, opening or welcome address) | `cb625623`, `8a081e7a`, `53b7bb80`, `4604e3e7` |
| Ministry of Internal Affairs of North Macedonia | Александар Јанев | Директорот на Бирото за јавна безбедност | INTERPOL European Regional Conference 2025; IACP 2026 | attendee (led the delegation; invited by ICITAP) | `8c1e9727`, `57bdd97f` |
| Ministry of Internal Affairs of North Macedonia | Мухамед Исмаиљи | помошник министерот за односи со јавност | SAHA Expo 2026 | attendee (led the delegation) | `23841622` |
| Ministry of Internal Affairs of North Macedonia | (account) | | INTERPOL 2025; SAHA Expo 2026; SKOPJE AIR FAIR 2025 | delegation; delegation; exhibitor (police helicopter unit stand) | `8c1e9727`, `23841622`, `9a7e5bd0` |
| Protection and Rescue Directorate | Кашмир Салиу | Заменик-директорот на Дирекцијата за заштита и спасување | Regional fire protection conference 2025 | speaker | `63d197e7` |
| Protection and Rescue Directorate | (account) | | ДЗС conference 2024; DPPI SEE regional meeting 2024 | organiser (both) | `d1675644`, `a7dd12f3` |
| Customs Administration | Бобан Николовски | Директорот на Царинска управа | Создади, интегрирај, овозможи раст 2025 | attendee | `eceb3b34` |
| Municipality of Kisela Voda (now City of Skopje) | Орце Ѓорѓиевски | претседателот на ЗЕЛС; градоначалник на Град Скопје since the 2025 elections | ДЗС conference 2024; decentralisation conference 2024 | speaker (both) | `d1675644`, `516e9d8e`, `cfe863c3` |
| Municipality of Ohrid | Кирил Пецаков | Градоначалник на Општина Охрид | Faculty of Security conference 2026 | speaker (opening) | `53b7bb80` |
| Municipality of Tetovo | Билал Касами | Градоначалникот на општина Тетово | Синергија conference 2025, Tirana | speaker | `6d5c7fd2` |
| Municipality of Prilep | Борче Јовчески | градоначалникот на општина Прилеп | Синергија conference 2025, Tirana | speaker | `6d5c7fd2` |

Top events by our accounts present: Faculty of Security conference 2026 (2: Ministry of Internal Affairs, Ohrid), ДЗС conference 2024 (2: ДЗС, Kisela Voda), Синергија 2025 (2: Tetovo, Prilep). The others have one account each.

People seen at the most events: Панче Тошковски (4), Александар Јанев (2), Орце Ѓорѓиевски (2).

## Drone people

None. No person on a saved Macedonian page has a drone title or a drone talk. For context: the police helicopter unit (Одделот за воздухопловни единици при МВР) had a stand at SKOPJE AIR FAIR 2025 (`9a7e5bd0`), and the 2026 Faculty of Security conference had a session on policing and new technologies (`53b7bb80`, no speaker names).

## Not found

- **Accounts searched, no event found:** Crisis Management Centre (ЦУК, only job ads on cuk.gov.mk), Ministry of Defence (Misajlovski at the Munich Security Conference, no year on the page, `d086f9e5`), Administration for the Execution of Sanctions (uis.gov.mk, no conferences), National Forests (only fire prevention news), 75 of the 80 municipalities.
- **Events checked with no account of ours named:** Adria Security Summit 2025 organiser pages (`ae56002c`, `ea97e2ce`, industry only), Prespa Forum Dialogue (2021 article only, `883a95d6`; pfd.mk now serves unrelated content), BAS Conference 2026 (`3ff6db43`, management academics), Drone Challenge 2025 hackathon (`a5970956`, held in Croatia, no account), Lomingo's drone talk at a fire conference in Serbia, Sept 2024 (`31de25ec`, company only), ZELS General Assembly Dec 2025 (`887bf45e`, procedure only), UNDP gender and DRR conference Skopje May 2024 (loaded by the Albania run, no Macedonian agency named).
- **No date on the page, not loaded:** MVR-hosted regional conference on high-risk criminal networks (EU4FAST; Janev spoke, `e4450573`), SVR Skopje at CPEC Helsinki (`2db83875`), Janev at the INTERPOL regional conference in Singapore (`2e4588b4`).
- **Outside 2024 to 2026, not loaded:** ДЗС 13th anniversary 2018 (`7be9e484`), customs high-level digitalisation conference 2023 (`e2bad09c`).
- **Events abroad:** the Albania run loaded the UNDP gender and DRR conference in Skopje (2024). The partner file has Adria Security Summit 2025 in Skopje (Milestone award only). No Macedonian agency person appears in the other countries' events files.

## Competitors exhibiting

None found on a saved page. Adria Security Summit 2025 had 111 exhibitors in security, video and fire (`ae56002c`); no dock maker named.

## Manual sources

Added to `docs/research/mk/manual-sources.md` (E1 to E5): agrotim.mk (403), the failed test.mia.mk copy, ДЗС and ЦУК posts on X, four undated MVR and MoD items, the Prespa Forum site.

## Searches run

Firecrawl `web-search.mts`: 24 queries in 2 batches (`mk-search-1..2.txt`), 21 in Macedonian (Cyrillic) and 3 in English. WebSearch: 0. Pages saved: 36 new, 2 already known, 2 failed (agrotim.mk 403, test.mia.mk).
