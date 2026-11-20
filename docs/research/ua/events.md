# Ukraine: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/ua-roster.json` (125 accounts, no current people at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:ua:events`, pages saved with AUTO_READ=0. Files in `docs/research/logs/events-2026-11-18/`: loader data `ua-events.json`; picks `ua-picks-1..3.tsv` with `ua-save-1..3.txt`; searches `ua-search-1..3.txt`; dry run and write in `ua-load.txt` (also `ua-load-dry.txt`, `ua-load-write.txt`).

**Totals loaded:** 11 event editions in 10 series; 20 people (all new contacts created from the event pages); 25 appearances (13 speaker, 11 attendee, 1 panellist); 14 account presences (8 delegation, 4 organiser, 2 sponsor); **11 of our accounts present** at one or more events.

The dry run had no SKIP and no CHECK, and the write had no failure. After the write the saved series names were read back: all 11 editions sit under series whose names equal the loader file's event names. INTERSCHUTZ 2026 joined the existing edition of that name (DE). **One duplicate to fix:** "IACP" 2025 (Denver) was created as a new series because the existing series "International Association of Chiefs of Police (IACP) Conference" (2025 and 2026, Denver) scored below the loader's 0.6 join threshold, so the dry run did not flag it. A third series "Međunarodnog udruženja šefova policije (IACP)" (2026) from another pass is the same event. The six National Police attendees and the delegation presence sit on the "IACP" edition; the owner should merge it into the long-named series. Nothing was deleted.

Events in Ukraine are limited by the war: the main ones found are the interior ministry's community safety forums, the DSNS drone and robotics conference and drone exercise, the ПожТех fire fair in Kyiv and the DSNS university conference in Lviv. Ukrainian agencies also run or join events abroad: DSNS organised Europe Civil Security in Warsaw (2025) and sent a delegation to INTERSCHUTZ (2026); the National Police sent a delegation to IACP (2025). Ukrainian pages give names in the nominative in most sentences; programmes write surnames in capitals (e.g. "Владислав ОНАНКО"), and those are quoted as written.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Роботизовані технології та БпЛА в системі реагування на надзвичайні ситуації | DSNS with the German-funded project "Підтримка державного та муніципального управління надзвичайними ситуаціями в Україні" | Two days, October 2025 | Not stated | DSNS, robot and drone makers, cadets | 2025 | `41acc598`; briefing `8dbb44f8` |
| Стратегія комплексного використання безпілотних систем при ліквідації наслідків обстрілів та техногенних катастроф (international drone exercise) | DSNS | First edition, June 2026 | Rivne oblast | 100+ participants, EU countries | 2026 | `95037030`, `54846d9a` |
| Цивільний захист в умовах війни (II International conference) | DSNS and Львівський державний університет безпеки життєдіяльності, partner ГУ ДСНС у Львівській області | Yearly since 2025, April | Lviv | DSNS units, MVS, universities, foreign civil protection | 2026 (15 Apr); 2025 seen | `e10e639d`, `ca89e315`; 2025 `d788dba9` |
| Безпечна громада | Ministry of Internal Affairs (MVS) | Yearly, June (2025) | Dnipro | MVS, DSNS, National Police, oblast and community heads | 2025 (26 June) | `36f26173`, `d2a4a13f` |
| Країна безпечних громад (all-Ukrainian security forum) | Folke Bernadotte Academy, National Police, ДДУВС, with MVS support | 2025 | Lviv | 100+ from police, DSNS, local government | 2025 (6 Oct) | `11ff2fc6` |
| Технології захисту/ПожТех | МВЦ, with DSNS support | Yearly, May or June | Kyiv | Fire, rescue, civil protection, demining | 2025 (27 to 29 May), 2026 | `a4512cbf`, `11bfed46` |
| Europe Civil Security | DSNS with the Association of Amalgamated Territorial Communities (EU UCPM support) | 2025 | Warsaw, PL | About 1,000 from Europe and Ukrainian communities | 2025 (21 to 22 May) | `1124a5ca`, `ff8cb649`, `5e95f77c` |
| Міжнародна конференція з посилення транскордонного співробітництва у сфері інтегрованого управління державним кордоном | EUAM Ukraine | October 2026 | Zakarpattia oblast | Border and customs bodies of UA, PL, SK, HU, RO, FRONTEX | 2026 (14 to 15 Oct) | `cb596879` |
| INTERSCHUTZ | Deutsche Messe | Every 4 to 5 years, June | Hannover, DE | World fire and rescue fair | 2026 (joined existing) | `37667b0d` |
| IACP (annual conference; duplicate series, see above) | IACP | Yearly, October | Denver, US (2025) | Police chiefs | 2025 | `83b33564` |

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| State Emergency Service of Ukraine | Ігор Гетало | начальник Управління організації роботи та використання безпілотних систем і робототехніки | Robotics and drones conference 2025 | speaker | `41acc598` |
| State Emergency Service of Ukraine | Андрій Даник | Голова ДСНС України | Безпечна громада 2025; ПожТех 2025; Europe Civil Security 2025 | speaker; attendee (listed among the officials on the fair report); speaker (opening) | `36f26173`, `a4512cbf`, `1124a5ca` |
| State Emergency Service of Ukraine | Роман Примуш | Заступник голови ДСНС з питань цифрового розвитку | Europe Civil Security 2025; drone exercise 2026; Цивільний захист в умовах війни 2026 | speaker; attendee; speaker (opening, scientific committee) | `1124a5ca`, `95037030`, `e10e639d` |
| State Emergency Service of Ukraine | Олексій Мігрін | заступник Голови ДСНС України | Drone exercise 2026 | attendee | `95037030` |
| State Emergency Service of Ukraine | Віктор Вітовецький | Директор Департаменту організації заходів цивільного захисту ДСНС | Europe Civil Security 2025 | speaker | `1124a5ca` |
| State Emergency Service of Ukraine | Олександр Кондратенко | заступник Директора департаменту цивільного захисту та превентивної діяльності ДСНС України | Країна безпечних громад 2025 | speaker | `11ff2fc6` |
| State Emergency Service of Ukraine | Ігор Мельник | Начальник УЗ ОРС ЦЗ ДСНС | ПожТех 2025 | attendee (listed among the officials) | `a4512cbf` |
| State Emergency Service of Ukraine | (account) | | Robotics conference 2025; Безпечна громада 2025; ПожТех 2025 and 2026; Europe Civil Security 2025; INTERSCHUTZ 2026; drone exercise 2026; Цивільний захист в умовах війни 2026 | delegation (four); sponsor (ПожТех 2025); organiser (three) | `41acc598`, `36f26173`, `a4512cbf`, `11bfed46`, `1124a5ca`, `37667b0d`, `95037030`, `e10e639d` |
| Main Directorate of the State Emergency Service in Donetsk Oblast | Владислав Онанко | Головного управління ДСНС України у Донецькій області (заступник начальника управління) | Цивільний захист в умовах війни 2026 | speaker (evacuation with the "Фенікс" groups) | `e10e639d` |
| Main Directorate of the State Emergency Service in Zaporizhzhia Oblast | Олександр Сичов | Начальник ОКЦ Головного управління ДСНС України у Запорізькій області | Цивільний захист в умовах війни 2026 | speaker | `e10e639d` |
| Main Directorate of the State Emergency Service in Lviv Oblast | (account) | | Цивільний захист в умовах війни 2026 | sponsor (partner) | `e10e639d` |
| Executive Committee of Zaporizhzhia City Council | Ганна Духновська | Заступник начальника управління з питань попередження надзвичайних ситуацій та цивільного захисту населення Запорізької міської ради | Цивільний захист в умовах війни 2026 | speaker | `e10e639d` |
| National Police of Ukraine | Іван Вигівський | Голова Національної поліції України (in 2025) | Безпечна громада 2025; Країна безпечних громад 2025 | speaker; panellist | `36f26173`, `11ff2fc6` |
| National Police of Ukraine | Олександр Фацевич | заступник Голови Нацполіції | Країна безпечних громад 2025 | speaker | `11ff2fc6` |
| National Police of Ukraine | Андрій Нєбитов; Юлія Гірдвіліс | начальник кримінальної поліції (заступник Голови); начальник Департаменту комунікації | IACP 2025 | attendee (delegation, Нєбитов led it) | `83b33564` |
| National Police of Ukraine | (account) | | Країна безпечних громад 2025; Безпечна громада 2025; IACP 2025 | organiser; delegation; delegation | `11ff2fc6`, `36f26173`, `83b33564` |
| Main Directorate of the National Police in Vinnytsia Oblast | Юрій Пархоменко | начальник Головного управління Національної поліції України у Вінницькій області | IACP 2025 | attendee | `83b33564` |
| Patrol Police Department | Олексій Білошицький; Роман Оксентюк; Микола Прищепа | перший заступник начальника Департаменту патрульної поліції; начальник управління патрульної поліції у Хмельницькій області; у Рівненській області | IACP 2025 | attendee | `83b33564` |
| Dnipropetrovsk Oblast State Administration | Сергій Лисак | Голова Дніпропетровської обласної військової адміністрації | Безпечна громада 2025 | attendee | `36f26173` |
| State Border Guard Service of Ukraine | Андрій Віхтюк | директор Департаменту організації роботи, планування та контролю Адміністрації Держприкордонслужби | Border management conference 2026 | speaker | `cb596879` |
| State Border Guard Service of Ukraine; State Customs Service of Ukraine | (accounts) | | Border management conference 2026 | delegation ("представників прикордонних і митних органів України") | `cb596879` |

Top events by our accounts present: Цивільний захист в умовах війни 2026 (5: DSNS, its Donetsk, Zaporizhzhia and Lviv directorates, Zaporizhzhia city), Безпечна громада 2025 (3: DSNS, National Police, Dnipropetrovsk administration), IACP 2025 (3: National Police, Patrol Police, Vinnytsia police), the border management conference 2026 (2) and Країна безпечних громад 2025 (2).

### Drone people

| Person | Title | Agency | Event | Page's words |
| --- | --- | --- | --- | --- |
| Ігор Гетало | начальник Управління організації роботи та використання безпілотних систем і робототехніки | State Emergency Service of Ukraine | Robotics and drones conference 2025 | "Наше завдання полягає в інтегруванні належної відповіді — а саме використанні безпілотних систем — в усіх напрямках" (`41acc598`); briefing on 12,000 drone and robot uses in 2025 (`8dbb44f8`) |
| Олексій Мігрін; Роман Примуш | заступники Голови ДСНС України | State Emergency Service of Ukraine | International drone exercise 2026 (Rivne oblast) | "Навчання відвідали заступники Голови ДСНС України Олексій Мігрін та Роман Примуш" (`95037030`) |

Notes:
- Most pages are from 2025, so most people are not verified (job proof older than 12 months). Іван Вигівський's title is from June 2025; later DSNS pages (Nov 2026) show him awarding MVS staff, so his job may have changed. The loader stores the 2025 title only.
- Сергій Лисак is named as head of the oblast military administration; the account is the oblast state administration, which works as the military administration under martial law (our reading).
- The ПожТех 2025 report lists officials (Даник, Мельник) without saying what they did; they are loaded as attendees.
- Hungarian and Slovak border and customs bodies also took part in the EUAM border conference 2026 (`cb596879`); no Hungarian or Slovak account is named, so nothing was loaded for them.

## Not found

- **Accounts searched, no event found:** all 22 emergency medical care centres (the Kyiv City and Donetsk centres only advertised the EMD 2025 congress, `2a5d2149`, `86ef844e`), 21 of the 22 city councils and executive committees (only Zaporizhzhia found; Lviv held "Безпечне місто Львів 2026", `3916dfc4`, but Lviv city is not an account), 18 of the 19 oblast administrations, 24 of the 25 oblast police directorates, 22 of the 26 DSNS accounts, the Kherson Municipal Guard, the prisons directorate, both airports, the Sea Ports Authority, Forests of Ukraine and the border guard's capital construction centre.
- **Events checked with no account of ours named:** Brave1 Defense Tech Valley 2025 (Lviv) and 2026 (`d36a01a8`, `15757381`), GLOBSEC Forum 2025 and 2026 (Ukrainian defence speakers only, see the Slovakia file), the Interpol European Regional Conference 2022 (outside the window, `25fd523d`), Форум захисту 2026 (Kyiv oblast social services, `61249ec2`), Діалог влади та бізнесу (Zhytomyr, online, `17d0d46b`), the first Kyiv critical infrastructure forum (`f14ef361`), EUAM events in Kyiv and Dnipro (no Ukrainian names, `a22ba950`, `3173388b`), Milipol Paris 2025 (only company stands found, `2aa4d911`), Arms and Security (no edition after 2024 found), Ukraine Recovery Conference 2025 (no DSNS or police speaker on a fetched page).
- **Events abroad in other files:** no Ukrainian agency appears in `docs/research/eu/events.md`, `pl/events.md` or the other countries' events files. Romania's file lists a Ukraine session at a defence conference, not one of our accounts.

## Competitors exhibiting

- None found at the Ukrainian events above. DSNS states it is buying "техніка від різних, зокрема, європейських виробників" and wants Ukrainian makers (`8dbb44f8`). Note only.

## Manual sources

Added to `docs/research/ua/manual-sources.md` (rows 15 to 21): two pages that failed to save (npu.gov.ua Europol meeting, customs conference), the European Police Chiefs Convention press release, the kmu.gov.ua pages without a year (8th European Civil Protection Forum, Warsaw seminar), Brave1 Defense Tech Valley speakers, the EMD 2025 congress programme and social media channels.

## Searches run

Firecrawl `web-search.mts`: 28 queries in 3 batches (`ua-search-1..3.txt`), 25 in Ukrainian and 3 in English; one query failed on the per-minute limit (429). WebSearch: 10 queries (9 Ukrainian, 1 English). Pages saved: 35 new, 1 already known, 2 failed (38 picks in `ua-picks-1..3.tsv`).
