# Albania: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/al-roster.json` (92 accounts: State Police and its 12 local directorates, AKMC, the fire directorate, customs, prisons, protected areas, Ministry of Defence, 12 counties, 61 municipalities; 0 current people at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:al:events`, pages saved with AUTO_READ=0. Files in `docs/research/logs/events-2026-11-18/`: loader data `al-events.json` and `al-events-2.json`; picks `al-picks-1..4.tsv` with `al-save-1..4.txt`; searches `al-search-1..4.txt`; dry runs and writes in `al-load.txt` (also `al-load-dry.txt`, `al-load-write.txt`, `al-load-dry-2.txt`, `al-load-write-2.txt`).

**Totals loaded:** 14 event editions in 13 new series (the INTERPOL European Regional Conference has 2 editions); 13 people (all new contacts, created from the event pages); 16 appearances (7 speaker, 2 panellist, 7 attendee); 21 account presences (3 organiser, 18 delegation); **17 of our accounts present**.

Load notes:
- Nothing was skipped. One CHECK in the second dry run: the 2025 Athens edition "Konferencën e 52-të Rajonale Evropiane të INTERPOL-it" matched the series created in the first write, "Konferenca Rajonale Evropiane e INTERPOL-it" (score 0.78). It is the same yearly INTERPOL conference, so it was written with `"join": true` and joined that series (2024, 2025).
- After the writes every saved series name was read back from the database and equals the loader file's event name. "Reagimi ndaj zjarreve masivë në pyje 2025" is stored without the year, as the edition.
- Some series names keep the page's grammatical case because the page has no nominative form ("Asamblenë e 93-të të INTERPOL-it", "konferencën me Departamentin e Sigurisë Publike ...", "Përfshirjen Gjinore ...").
- Ilir Proda was Director General of the State Police on the 2025 pages; later news says he was dismissed, and Skender Hita is the Director General in Sept 2026. Proda's job was added as not verified. Genti Gazheli (customs) resigned in Jan 2026 (press); his job is also not verified.

The State Police (asp.gov.al), AKMC (akmc.gov.al) and the Ministry of Defence (mod.gov.al) publish their own staff at events. The Albanian agencies show up mostly at international police meetings (INTERPOL, Europol EMPACT, FBINAA, German Federal Police) and at UN and DPPI SEE disaster risk events. No drone event in Albania was found.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Konferenca Rajonale Evropiane e INTERPOL-it (INTERPOL European Regional Conference) | INTERPOL with the host police | Yearly, May to June, city changes | Tirana (2024), Athens (2025) | Police chiefs, 150+ | 2024, 2025 | `64bc4e8c`, `709b3497` |
| Asamblenë e 93-të të INTERPOL-it (INTERPOL General Assembly) | INTERPOL | Yearly, November | Morocco (2025) | Police chiefs of 196 countries | 2025 | `be507a2a` |
| Konferenca Plenare e EMPACT THB | State Police and Europol | One-off in Tirana | Tirana | 60 anti-trafficking leads from 44 agencies | 2024 (June) | `d7a5e188` |
| Women in Uniform Alliance | British Embassy in Albania | One-off (international conference) | Not stated | 150 women from police, armed forces, prisons, customs | 2024 (Nov) | `eb489ab6` |
| Western Balkans Hybrid Threat Conference and Simulation Exercise | Hybrid CoE with Albania's National Cyber Security Authority | Second edition | Tirana | 100+ practitioners, EU, NATO | 2025 (17 to 20 Nov) | `dd22f563` |
| Tirana Fire Safety | Not named on the page; opened by the Defence Minister | 2026 edition | Tirana (Tirana International Hotel) | Fire safety experts, public bodies, industry | 2026 (Sept) | `5570db1f`, `72e918ba` (Albanian) |
| Strategic Forecasting for the Western Balkans (seminar) | German Federal Police, SCOPE project | One-off | Berlin, DE | Police of the region | 2025 (Dec) | `4989f002` |
| FBINAA European Chapter (42nd conference) | FBINAA European Chapter, hosted by the State Police | Yearly, city changes | Tirana (2026) | 230+ FBI National Academy graduates | 2026 (Sept) | `fb3c02c8` |
| Përfshirjen Gjinore në Redukimin e Riskut nga Fatkeqësitë Natyrore (regional conference for the Balkans and Turkey) | UNDP regional office | One-off | Skopje, MK | Disaster risk reduction agencies | 2024 (21 to 22 May) | `b312d6f4` |
| Community Resilience and Volunteer Engagement (DPPI SEE regional seminar) | AKMC with the DPPI SEE Secretariat | One-off | Durrës | Civil protection agencies of South-East Europe | 2026 (17 to 19 June) | `05d520b5` |
| EMPOWER, INTEGRATE, GROW (high-level conference on regional economic integration) | GIZ | One-off | Montenegro | Customs directors of the region, EU | 2025 (Jan) | `ac36cda4` |
| Konferencën me Departamentin e Sigurisë Publike të Ministrisë së Brendshme të Italisë (joint conference on cannabis) | State Police with the Italian police and Guardia di Finanza | Yearly, November | Tirana | Police, Italian partners | 2025 (Nov); 2026 edition seen (`5b0cf27f`, names Italian officials only, not loaded); 2023 `f5237acd` | `64c8fc5a` |
| Reagimi ndaj zjarreve masivë në pyje 2025 (second planning conference of the forest fire exercise) | Civil protection system, UNDP support | One-off exercise | Gjirokastër | Central and local civil protection | 2025 (23 to 24 Apr) | `72f5eb3c` |

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| State Police | Skender Hita | Drejtori i Përgjithshëm i Policisë së Shtetit | FBINAA European Chapter 2026 | speaker (opening) | `fb3c02c8` |
| State Police | Ilir Proda | Drejtori i Përgjithshëm i Policisë së Shtetit | INTERPOL European Regional Conference 2025; INTERPOL General Assembly 2025; Italian cannabis conference 2025 | attendee; attendee; speaker | `709b3497`, `be507a2a`, `64c8fc5a` |
| State Police | Pëllumb Seferi | Drejtori i Departamentit për Marrëdhëniet Ndërkombëtare | INTERPOL European Regional Conference 2025; INTERPOL General Assembly 2025 | attendee (both) | `709b3497`, `be507a2a` |
| State Police | Ulian Shpataraku | Drejtues | INTERPOL General Assembly 2025 | attendee | `be507a2a` |
| State Police | Sokol Bizhga | zëvendësdrejtori i Përgjithshëm i Policisë së Shtetit | Women in Uniform Alliance 2024 | speaker (greeted it) | `eb489ab6` |
| State Police | Marije Ramaj | Kryekomisar | Women in Uniform Alliance 2024 | speaker (presentation) | `eb489ab6` |
| State Police | Neritan Nallbati | Director of the Criminal Police Department | Strategic Forecasting seminar 2025 | attendee (led the delegation) | `4989f002` |
| State Police | Saimir Muçaj | Director of the Border and Migration Department | Strategic Forecasting seminar 2025 | attendee (led the delegation) | `4989f002` |
| State Police | (account) | | INTERPOL European Regional Conference 2024; EMPACT THB 2024; INTERPOL 2025 (Athens); INTERPOL General Assembly 2025; Strategic Forecasting 2025; forest fire exercise conference 2025 | organiser; organiser; delegation; delegation; delegation; delegation | `64bc4e8c`, `d7a5e188`, `709b3497`, `be507a2a`, `4989f002`, `72f5eb3c` |
| National Civil Protection Agency (AKMC) | Haki Çako | Director General of the National Civil Protection Agency of Albania | DPPI SEE seminar Durrës 2026 | speaker (opening) | `05d520b5` |
| National Civil Protection Agency (AKMC) | Adisa Bala | Drejtoresha e Menaxhimit të Riskut | UNDP gender and DRR conference 2024 | panellist (Session I) | `b312d6f4` |
| National Civil Protection Agency (AKMC) | (account) | | DPPI SEE seminar Durrës 2026 | organiser | `05d520b5` |
| Ministry of Defence | Ermal Nufi | Defence Minister | Tirana Fire Safety 2026 | speaker (opening) | `5570db1f` |
| Ministry of Defence | Blerina Abrazhda | Deputy Defence Minister of Albania | Western Balkans Hybrid Threat Conference 2025 | panellist (opening panel) | `dd22f563` |
| General Directorate of Customs | Genti Gazheli | Drejtori i Përgjithshëm i Doganave | EMPOWER, INTEGRATE, GROW 2025 | speaker | `ac36cda4` |
| General Directorate of Customs, General Directorate of Prisons | (accounts) | | Women in Uniform Alliance 2024 | delegation (staff among the 150 participants) | `eb489ab6` |
| General Directorate of Fire Protection and Rescue, National Agency of Protected Areas | (accounts) | | Forest fire exercise planning conference 2025 | delegation | `72f5eb3c` |
| Municipalities of Delvinë, Dropull, Finiq, Gjirokastër, Këlcyrë, Libohovë, Memaliaj, Përmet, Tepelenë, Sarandë | (accounts) | | Forest fire exercise planning conference 2025 | delegation | `72f5eb3c` |

Top events by our accounts present: forest fire exercise planning conference, Gjirokastër 2025 (13 accounts: State Police, fire directorate, protected areas agency, 10 municipalities), Women in Uniform Alliance 2024 (3: State Police, Customs, Prisons). Every other edition has one account (State Police, AKMC, Ministry of Defence or Customs).

People seen at the most events: Ilir Proda (3), Pëllumb Seferi (2).

## Drone people

- **Ilir Proda**, then Director General of the State Police, at the joint conference with the Italian police, Nov 2025 (`64c8fc5a`): "Për vitin 2025, përdorimi i dronëve u rrit në 76 pajisje." He speaks for the police drone fleet used against cannabis growing; he has since left the post.
- No person with a drone title was found on an Albanian event page.

## Not found

- **Accounts searched, no event found:** the 12 local police directorates (only press conferences, e.g. Shkodër), the 12 counties, 51 of the 61 municipalities (Tirana's smart cities conference with mayor Erion Veliaj is from Sept 2022, `7fb2e496`, `f59e665a`, outside 2024 to 2026), National Agency of Protected Areas conferences (2015, `66f691ab`, `d1f0ae65`), General Directorate of Prisons conferences.
- **Events checked with no account of ours named:** Tirana Connectivity Forum 2025 (`4ec3a236`, diplomats and think tanks), 51st DPPI SEE regional meeting 2026 and the DPPI meeting list on akmc.gov.al (`a7dd12f3`, countries only), NALAS General Assembly 2025, Varaždin (`23c04d50`, no Albanian mayor named), State Police and Italian police conference 2026 (`5b0cf27f`, Italian officials only), Frontex regional customs and border police training, Sarajevo, March 2026 (`c020a656`, training, countries only), Haki Çako's AKMC meeting with the Tirana fire units (`5d428716`, a meeting, not an event).
- **Outside 2024 to 2026, not loaded:** Haki Çako (then police director) at IACP 2017 (`774af816`) and the BKA conference (`7ee2cd1c`, dated 2021 on the page), Security Academy conference 2016 (`be10dabc`), EU4LEA chiefs of police of European capitals conference, Tirana, April 2023 (`2ad29ad2`), AKMC at the UNDP earthquake conference, Skopje, 2023 (`949d3881`), cannabis conference 2020 (`c2cae1fa`).
- **Events abroad:** the Bosnia run loaded the PCC managers' conference in Tirana (March 2026); the Bosnian page does not name Albanian agencies. No Albanian agency person appears in the other countries' events files.

## Competitors exhibiting

None found on a saved page.

## Manual sources

Added to `docs/research/al/manual-sources.md` (E1 to E4): AKMC Facebook posts, the undated UNSCR 1325 conference page, the Tirana Fire Safety 2026 programme, the customs English news item that saved empty.

## Searches run

Firecrawl `web-search.mts`: 42 queries in 4 batches (`al-search-1..4.txt`), 35 in Albanian and 7 in English. WebSearch: 0. Pages saved: 40, none failed.
