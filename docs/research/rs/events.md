# Serbia: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/rs-roster.json` (243 accounts, 0 current people at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:rs:events`, pages saved with AUTO_READ=0. Files in `docs/research/logs/events-2026-11-18/`: loader data `rs-events.json`; picks `rs-picks-1..4.tsv` with `rs-save-1..4.txt`; searches `rs-search-1..6.txt`; dry runs and the write in `rs-load.txt` (also `rs-load-dry.txt`, `rs-load-dry-2.txt`, `rs-load-write.txt`).

**Totals loaded:** 14 event editions in 13 series; 14 people (all new contacts, created from the event pages); 18 appearances (12 speaker, 2 panellist, 4 attendee); 3 account presences (1 organiser, 2 delegation); **6 of our accounts present** (Ministry of Interior of Serbia, Sector for Emergency Management, Ministry of Defence, Customs Administration, City of Novi Sad, City of Kragujevac).

Load notes:
- The first write stopped at the first person: the loader looked up "Ministry of Defence" with a 10-row limit and found 10 accounts of that name in other countries before the Serbian one. The limit in `scripts/research/load-events-people.mts` was raised to 200 (lookup only, no other change) and the write was run again. Events written in the first run were found again, not doubled.
- "SERBIA AI SECURITY SUMMIT 2026" would have joined the existing series "Adria Security Summit" (score 0.63; a different event, loaded minutes earlier by the Croatia run). It was renamed to the page's longer words "Serbia Ai Security Summit 2026 Mozzart Fondacija Beograd" (the event name followed by the venue line on the page). The app stored it as "Serbia Ai Security Summit Mozzart Fondacija Beograd", edition 2026.
- After the write every saved series name was read back from the database: all match the loader file, with the year stripped from "ПАРТНЕР 2025" (series "ПАРТНЕР", edition 2025) and from the AI summit.
- Three series names are in the page's grammatical case because the page has no nominative form: "Konferenciji Strategije EU za Dunavski region (EUSDR)", "Konferenciji globalnog foruma o saradnji u oblasti javne bezbednosti", "Nacionalnoj konferenciji o programima evropske teritorijalne saradnje".

Serbian public bodies publish who opened or spoke at an event (mup.gov.rs activities and announcements, mod.gov.rs, carina.rs, kpu.edu.rs, city sites). Organiser programmes for the security fairs (Balkan Security Expo, Partner, Belgrade Security Conference) name companies, think tanks and diplomats, not our agencies. No drone or UAS conference with a Serbian public-safety speaker was found in 2024 to 2026; the drone talk in Serbia is about the traffic police drones (MUP press, not an event series).

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| ПАРТНЕР (Међународни сајам наоружања и војне опреме) | Министарство одбране (patron), Југоимпорт-СДПР, Београдски сајам | Every two years, September | Belgrade (Београдски сајам) | Defence, about 200 exhibitors from 30+ countries, drones on show | 2025 (23 to 26 Sept) | `e3c713db`, `deb59117`, `dffa1e8a` (exhibitor list), `98f00218`; 2023 opening `bd7722eb` (not loaded, surname only) |
| Дани Арчибалда Рајса | Криминалистичко-полицијски универзитет | Yearly, Oct or Nov | Belgrade | Police science, MUP | 2024 (7 to 8 Nov), 2025 (30 to 31 Oct) | `6bc6c5e2`, `9404ada9` |
| Globalna konferencija eksperata za borbu protiv krijumčarenja migranata i trgovine ljudima | Interpol member host; opened by the MUP minister | Yearly, different country | Belgrade (2024) | Police, 60+ countries | 2024 (28 to 30 Oct) | `26fc39fa` |
| Konferencija o bezbednosti dece | Centar za nestalu i zlostavljanu decu | Yearly | Belgrade (Palata Srbija) | Police, Europol, child protection | 2025 (10 Oct) | `23cd6081` |
| Serbia AI Security Summit | CARUK (Centar za analizu rizika i upravljanje krizama) | Yearly | Belgrade (Mozzart Fondacija) | State, security, companies; 20+ speakers | 2026 (10 June) | `8ad8e8cb` |
| Sistemi kritične infrastrukture u eri veštačke inteligencije CIS-AI | CARUK | One-off | Belgrade | Critical infrastructure, state | 2024 | `aa22b068`, `84ed6d05`; CARUK conference 2025 `a3ca53b1` (no agency names) |
| Regionalni sastanak šefova službi za vanredne situacije (DPPI SEE, 51st meeting) | DPPI SEE, Serbia in the chair | Twice a year, member countries in turn | Belgrade (2026) | Heads of emergency services of 10 countries | 2026 (March) | `ee7eac07` (Wayback copy of the Tanjug story) |
| Konferencija Strategije EU za Dunavski region (EUSDR) | Bulgarian MUP (EUSDR chair 2026) | Yearly | Bulgaria | Interior ministries of the Danube region | 2026 (29 to 30 June) | `2f041d38` |
| Konferencija globalnog foruma o saradnji u oblasti javne bezbednosti (Lianjungang) | Društvo prijateljstva Kine | Yearly | Lianyungang, CN | Police delegations | 2025 | `b2e8b371` |
| Next Stop: Intermodal (Cargo Conference Belgrade) | Pluton Logistics | Yearly, October | Belgrade | Logistics, customs | 2025 (30 Oct) | `85f94887`, `2d3c6fd1` |
| Конференција директора царинских служби Западног Балкана и држава чланица ЕУ | Hosted in Athens | Yearly (3rd in 2026) | Athens, GR | Customs directors | 2026 (11 June) | `312e5368` |
| Nacionalna konferencija o programima evropske teritorijalne saradnje (10th) | Ministarstvo za evropske integracije | Yearly | Novi Sad (2026) | Municipalities, EU programmes | 2026 (23 Sept) | `96edce5d` |
| Putovanje u pametniju budućnost (smart city roadmap launch) | Nordic Business Alliance with NALED and SKGO | One-off | Kragujevac | Municipalities | 2024 (10 April) | `3f81ece9` |

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Ministry of Defence | Братислав Гашић | Министар одбране | ПАРТНЕР 2025 | speaker (opened the fair) | `e3c713db` |
| Ministry of Defence | Nenad Miloradović | pomoćnik ministra odbrane za materijalne resurse | ПАРТНЕР 2025 | attendee (toured the fair; dinner for the delegations) | `deb59117` |
| Ministry of Defence | (account) | | ПАРТНЕР 2025 | organiser ("Покровитељ овогодишње манифестације је Министарство одбране") | `e3c713db` |
| Ministry of Interior of Serbia | Vladan Zagrađanin | Državni sekretar (in 2024: државни секретар Министарства унутрашњих послова) | Дани Арчибалда Рајса 2024; EUSDR conference 2026 | attendee (opening, 2024); speaker (2026) | `6bc6c5e2`, `2f041d38` |
| Ministry of Interior of Serbia | Дражен Маравић | саветник министра унутрашњих послова | Дани Арчибалда Рајса 2025 | speaker | `9404ada9` |
| Ministry of Interior of Serbia | Ivica Dačić | ministar unutrašnjih poslova | Globalna konferencija eksperata 2024 | speaker (announced to open it) | `26fc39fa` |
| Ministry of Interior of Serbia | Nikola Čučilović | Uprava za tehniku (zamenik načelnika uprave za tehniku MUP Srbija) | Konferencija o bezbednosti dece 2025; Serbia AI Security Summit 2026 | speaker (both) | `23cd6081`, `8ad8e8cb` |
| Ministry of Interior of Serbia | Nenad Bogunović | Potpukovnik policije, VTK | Serbia AI Security Summit 2026 | speaker | `8ad8e8cb` |
| Ministry of Interior of Serbia | Dejan Luković | pomoćnik direktora policije | Lianjungang forum 2025 | attendee (led the MUP delegation) | `b2e8b371` |
| Ministry of Interior of Serbia | (account) | | Lianjungang forum 2025 | delegation | `b2e8b371` |
| Sector for Emergency Management | Luka Čaušić | Pomoćnik ministra unutrašnjih poslova i načelnik Sektora za vanredne situacije | CIS-AI 2024; DPPI regional meeting 2026 | speaker (welcome 2024; opened the meeting 2026) | `aa22b068`, `ee7eac07` |
| Sector for Emergency Management | Bojan Tomić | Sektor za vanredne situacije, Ministarstvo unutrašnjih poslova Republike Srbije | Serbia AI Security Summit 2026 | speaker | `8ad8e8cb` |
| Customs Administration | Наташа Мирковић | помоћник директора Сектора за царинске поступке Управе царина | Next Stop: Intermodal 2025; WB customs directors 2026 | panellist (both) | `85f94887`, `312e5368` |
| Customs Administration | Драгиша Петровић | в.д. директора | WB customs directors 2026 | attendee (led the delegation) | `312e5368` |
| Customs Administration | (account) | | WB customs directors 2026 | delegation | `312e5368` |
| City of Novi Sad | Žarko Mićin | Gradonačelnik Novog Sada | National conference on European territorial cooperation 2026 | speaker | `96edce5d` |
| City of Kragujevac | Nikola Dašić | gradonačelnik Kragujevca | Putovanje u pametniju budućnost 2024 | speaker | `3f81ece9` |

Top events by our accounts present: Serbia AI Security Summit 2026 (2 accounts: MUP and Sector for Emergency Management, 3 people), Конференција директора царинских служби 2026 (Customs, 2 people), ПАРТНЕР 2025 (MoD, 2 people and organiser), Дани Арчибалда Рајса (MUP, one person each year).

People seen at the most events: Vladan Zagrađanin (2), Luka Čaušić (2), Nikola Čučilović (2), Наташа Мирковић (2).

## Drone people

None. No person on a saved event page has a drone title or a drone talk. The closest: Partner 2025 put drones at the centre of the show (Гашић: "најмодернијих борбених платформи, беспилотних летелица"), but that is the minister's speech, not a drone role. The MUP traffic police drone programme is covered in press stories (rtv.rs, euronews.rs, insajder.net: "pukovnik saobraćajne policije o upotrebi dronova"), not at an event; those pages were not saved for this research.

## Not found

- **Accounts searched, no event found:** the 27 police administrations (Policijska uprava), the 28 prisons and the Administration for the Enforcement of Criminal Sanctions (director Mile Jandrić; only appointment news), Srbijašume and Vojvodinašume, the national parks (NP Tara attends Dinaric parks conferences in Podgorica, not saved), Belgrade Nikola Tesla Airport and Airports of Serbia (the ASCE airport security conference page is 2019, `35ebcc0b`), Port Governance Agency, City of Belgrade Secretariat for Defence and Emergency Situations, Autonomous Province of Vojvodina, 168 of the 170 municipalities.
- **Events checked with no account of ours named:** Adria Security Summit 2025 (Skopje, `ea97e2ce`) and 2026 agenda (`48f46fcb`); the 2024 wrap-up (Sarajevo) was read but not saved, it names no person, Balkan Security Expo 2025 (`38e79766`), Belgrade Security Conference 2025 and 2026 (`e7e4e676`, `be439876`), Be Risk Protected 2025 and 2026 (`177c52b9`, `5913f0cf`), Bezbednost za budućnost 2025 (`efee5da5`), Smart City SEE 2026 (`9721fea9`, no speaker names), Drone Day Niš (2017 only, `ae440f53`), DRONTEX 2026 (Slovakia, `3dc32429`), VojNa 2025 (Military Academy; opened by the Defence University rector, "representatives of the Ministry of Defence" only, `69eac552`), Pulse360 2025 (`9d5e243d`).
- **Found but not loaded:** SKGO network for risk and emergency management meetings (6th meeting 2023 with Živko Babović of the Sector for Emergency Management and Branko Stanimirović of Osečina, `75856277`: outside the 2024 to 2026 window; 9th meeting 11 June 2026 announced with an agenda PDF only, `cf8d37ef`); EU and UNDP disaster risk conference 2022 (Babović, Zrenjanin, Ub, `c5d0b122`: outside the window); AEPC annual conference in Belgrade with minister Dačić (`1a167acf`: the page states no year); PKS and MUP critical infrastructure conference (Dačić, Ivica Ivković, `086299b2`: the page states no year); Budimpeštanski proces ministerial and the Brussels migrant smuggling conference (announcements, `9a837319`, `bd031d38`); Bezbednost i odgovornost 2024 (announcement only, `630c66e1`); Partner 2023 (minister named by surname only, `bd7722eb`).
- **Events abroad:** no Serbian agency person appears in `docs/research/eu/events.md` or the other countries' events files. The Bulgaria file has Хемус and Inter Drone Expo with no Serbian names. Milestone's partner file has Adria Security Summit 2025 (Skopje) with Milestone staff only.

## Competitors exhibiting

- Autel Robotics (China) is on the Partner 2025 exhibitor list (`dffa1e8a`, row 15). Note only. "Axon Kabelgyarto Kft." on the same list is a Hungarian cable maker, not Axon Enterprise.
- No DJI, Skydio, BRINC or Flock stand found. DronX (DJI Enterprise Srbija) was not found on an event list.

## Manual sources

Added to `docs/research/rs/manual-sources.md`: the SKGO 9th meeting agenda PDF, the mup.rs page on the 2026 Lianjungang forum (failed to save), Facebook and Instagram posts (Agrodron conference, MUP, Adria Security Summit), the AEPC conference page date, the women in police network (mzp.rs) 4th conference page.

## Searches run

Firecrawl `web-search.mts`: 64 queries in 6 batches (`rs-search-1..6.txt`), most in Serbian Latin, some in Cyrillic, a few in English. WebSearch: 2 (Serbian). WebFetch: 3 page checks. Pages saved: 47 new, 1 already known, 1 failed (mup.rs session address).
