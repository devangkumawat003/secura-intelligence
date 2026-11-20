# Estonia: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/ee-roster.json` (95 accounts, 78 of them municipalities; no current people at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:ee:events`, pages saved with AUTO_READ=0. All files are in `docs/research/logs/events-2026-11-18/`: loader data `ee-events.json`; picks `ee-picks-1..3.tsv` with `ee-save-1..3.txt`; searches `ee-search-1..3.txt`; dry run and write in `ee-load.txt` (also `ee-load-dry.txt`, `ee-load-write.txt`); a second small load after the Lithuania pass, `ee-events-2.json` with `ee-load-2.txt`, added PPA as a delegation at two Latvian border events. Two pages saved by the Latvia run are also used: the Smart Skies seminar report `3568b050` and the EENA 2026 programme `f9949d8c`.

**Totals loaded:** 13 event editions in 11 series (12 new, plus EENA 2026 already in the app), and 2 more Latvian editions touched by the second load; 28 people (all new contacts created from the event pages); 31 appearances (22 speaker, 7 panellist, 2 attendee); 12 account presences (10 organiser, 2 delegation); **13 of our accounts present** at one or more events.

The final dry run had no SKIP and no CHECK, and the write added every row. After the write the saved series names were read back from the database: all 12 new editions sit under series whose names equal the loader file's names; EENA 2026 joined the existing EENA series on purpose (`"join": true`).

Left out on purpose: Kaitseliidu kool (Estonian Defence League) at "Future Land Forces 2025" in Warsaw (`1e22b474`). The name would have joined the existing series "Future Forces Forum", a different event, so it was not loaded.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Piirideta Piirihaldus (international border management conference) | Sisekaitseakadeemia, Eesti Teadusagentuur, PPA, Siseministeerium, TalTech (and the European Commission's CERIS in 2026) | Yearly since 2025, March | Narva | Border agencies, researchers, companies; 100+ in 2025; drones and counter-drone measures are one of four themes | 2025 (4 to 5 Mar), 2026 (5 to 6 Mar) | `703e2f23`, `2d8877fb`, `fa432e25`, `5704874e`, `f2e73628` |
| Kriiside ja sõdade ajastu: teadus ja praktika elanike kaitseks (international civil protection conference) | Sisekaitseakadeemia, Elanikkonnakaitse teadus- ja arenduskeskus | Yearly, October (2023 edition seen) | Tallinn (Kase 61) | Civil protection researchers, policy makers, practitioners | 2025 (28 to 29 Oct) | `4be65e84`, `2f32b002`; 2023 `8c8690e4` |
| Maksud ja toll muutuvas maailmas: usaldus, tehnoloogia ja turvalisus (XVIII annual conference of the Finance College) | Sisekaitseakadeemia Finantskolledž | Yearly | Not stated | Tax and customs; drones and technology | 2025 (no date on the page; year from the page's date) | `0e8a496d` |
| Sisekaitseakadeemia Teadusfestival | Sisekaitseakadeemia | First edition 2026 | Not stated | Students, lecturers, partner agencies | 2026 (no date on the page) | `6418f408`, `2c6c3a77` |
| Harjumaa Omavalitsuspäev (Harju county local government day, 5th) | Harjumaa Omavalitsuste Liit with Anija vald | Yearly; the 6th goes to Maardu | Anija vald (2025, from `eda3c4ec`) | Municipalities, Riigikogu, interior ministry, rescue board; crisis preparedness | 2025 | `8ae05884`, `eda3c4ec` |
| Drooniseminar (Eesti Lennuakadeemia drone seminar, 5th edition, with Adapter) | Eesti Lennuakadeemia | Yearly, August | Tartu (Reola) | Drone companies, state agencies; C-UAS and critical infrastructure | 2026 (28 Aug) | `3c0b249a`, `ff9a0ba5`, `919b6f88` |
| Droonitehnoloogiad innovatsiooni eesliinil (the same academy seminar, 3rd edition) | Eesti Lennuakadeemia | as above | Tartu (Reola) | Cities, ministries, drone companies | 2024 (21 Aug) | `2d8b4e1b`, `83564a48` |
| Smart Skies drooniseminar (Interreg EE-LV Smart Skies and CityAM) | Sparkup Tartu Teaduspark and Tartu linn | Quarterly Smart Skies seminars, 2024 to Aug 2026 | Tartu (VSpa) | Municipalities, police, academy, drone companies; about 40 | 2025 (5 Jun) | `c7145663`, `ea917b96`, `3568b050` |
| Avasta tuleviku linn – droonid ja linnaline õhuliiklus Tartus | CITYAM and SmartSkies projects (Tartu) | One-off | Tartu (AHHAA) | City, researchers, public | 2025 (3 Dec) | `82a4b7ae` |
| Kiirabi Kevadkonverents | Eesti Kiirabi Liit | Yearly, spring | Tartu (Vanemuise kontserdimaja) | Ambulance staff | 2024 (31 May), 2025 (30 May) | `e0cb584b` |
| EENA Conference | EENA | Yearly, April | Riga (2026) | 112 and civil protection | 2026 (15 to 17 Apr) | `f9949d8c` |

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Police and Border Guard Board | Egert Belitšev | Politsei- ja Piirivalveameti peadirektor | Piirideta Piirihaldus 2026 | speaker | `703e2f23` |
| Police and Border Guard Board | Kert Kotkas | Politsei- ja Piirivalveamet | Drooniseminar 2026 | speaker ("C-UAS kontseptsioon Eestis ja korrakaitseseaduse muudatused"), also on the critical infrastructure panel | `3c0b249a` |
| Police and Border Guard Board | Arko Gert Tuisk | Estonian Police and Border Guard | Smart Skies drooniseminar 2025 | speaker ("Current and future UAV solutions at Estonian Police and Border Guard"), also on the public panel | `ea917b96` |
| Police and Border Guard Board | (account) | | Piirideta Piirihaldus 2025 and 2026 | organiser | `fa432e25`, `2d8877fb` |
| Police and Border Guard Board | (account) | | Robežu drošība un pārvaldība 2026 (Rēzekne, LV); BSRBCC sea border experts meeting 2026 (Ventspils, LV) | delegation | `ec9901e2`, `d8b8fb19` |
| Estonian Academy of Security Sciences | Kuno Tammearu | Sisekaitseakadeemia rektor | Kriiside ja sõdade ajastu 2025 | speaker (opening) | `4be65e84` |
| Estonian Academy of Security Sciences | Andrus Padar; Tõnu Pärn | Estonian Academy of Security Sciences | Smart Skies drooniseminar 2025 | speaker (rules for state unmanned aircraft) | `ea917b96` |
| Estonian Academy of Security Sciences | Reet Kasepalu | elanikkonnakaitse teadus- ja arenduskeskuse teadur | Teadusfestival 2026 | panellist (moderator) | `6418f408` |
| Estonian Academy of Security Sciences | (account) | | Piirideta Piirihaldus 2025 and 2026; Kriiside ja sõdade ajastu 2025; Maksud ja toll 2025; Teadusfestival 2026 | organiser | `fa432e25`, `2d8877fb`, `4be65e84`, `0e8a496d`, `6418f408` |
| Ministry of the Interior of Estonia | Igor Taro | siseminister | Kriiside ja sõdade ajastu 2025; Harjumaa Omavalitsuspäev 2025 | speaker (opening; local government civil protection) | `4be65e84`, `8ae05884` |
| Ministry of the Interior of Estonia | Tarmo Miilits | Siseministeeriumi kantsler | Harjumaa Omavalitsuspäev 2025 | speaker (workshop opening) | `8ae05884` |
| Ministry of the Interior of Estonia | Katerina Mudarissova | Civil protection adviser, Ministry of the Interior, Estonia | EENA 2026 | panellist (public warning), also presented with Levira | `f9949d8c` |
| Ministry of the Interior of Estonia | (account) | | Piirideta Piirihaldus 2025 and 2026 | organiser | `fa432e25`, `2d8877fb` |
| Estonian Rescue Board | Marko Rüü | Päästeameti Põhja päästekeskuse juht | Harjumaa Omavalitsuspäev 2025 | speaker | `8ae05884` |
| Estonian Rescue Board | Reili Uueküla | Põhja päästekeskuse ennetusbüroo juhataja | Harjumaa Omavalitsuspäev 2025 | speaker (workshop opening) | `8ae05884` |
| Tallinn Municipal Police Department | Margo Irve | Tallinna Munitsipaalpolitsei Ameti elanikkonnakaitse osakonna juhataja | Harjumaa Omavalitsuspäev 2025 | speaker ("Kriisivalmidus ja Tallinn") | `8ae05884` |
| Tallinn Airport | Hannus Vard | Tallinna Lennujaam | Drooniseminar 2026 | panellist (drones at critical infrastructure) | `3c0b249a` |
| Tartu City | Jaanus Tamm | Tartu Linnavalitsuse projektijuht | Droonitehnoloogiad 2024; Smart Skies drooniseminar 2025; Avasta tuleviku linn 2025 | speaker; speaker; panellist (moderator) | `2d8b4e1b`, `ea917b96`, `82a4b7ae` |
| Tartu City | Raimond Tamm | The City of Tartu | Droonitehnoloogiad 2024 | panellist (role of cities in UAS) | `2d8b4e1b` |
| Tartu City | Kaili Ojamets | Tartu linn | Smart Skies drooniseminar 2025 | panellist (public seminar) | `ea917b96` |
| Tartu City | (account) | | Smart Skies drooniseminar 2025 | organiser | `c7145663` |
| Tallinn City | Mark-Emil Talivere | The City of Tallinn | Droonitehnoloogiad 2024 | panellist (role of cities in UAS) | `2d8b4e1b` |
| Anija Rural Municipality | Riivo Noor; Jaanus Kalev | Anija vallavanem; Anija Vallavolikogu esimees | Harjumaa Omavalitsuspäev 2025 | speaker | `8ae05884` |
| Jõelähtme Rural Municipality | Andrus Umboja | Jõelähtme vallavanem | Harjumaa Omavalitsuspäev 2025 | speaker (opening) | `8ae05884` |
| Maardu City | Ailar Lyra; Aurika Sin-Kerra | Maardu Linnavolikogu esimees; Maardu linnapea | Harjumaa Omavalitsuspäev 2025 | attendee (took over hosting for 2026) | `8ae05884` |
| Tartu Emergency Medical Service Foundation | Deivi Abel; Veronika Reinhard | Tartu Kiirabi | Kiirabi Kevadkonverents 2025 | speaker | `e0cb584b` |
| Tallinn Emergency Medical Service | Kairi Eliisabet Vald | Tallinna Kiirabi | Kiirabi Kevadkonverents 2025 | speaker | `e0cb584b` |
| Tallinn Emergency Medical Service | Sander Toop; Raul Adlas | Tallinna kiirabi | Kiirabi Kevadkonverents 2024 | speaker | `e0cb584b` |

Top events by our accounts present: Harjumaa Omavalitsuspäev 2025 (6: Tallinn municipal police, interior ministry, rescue board, Anija, Jõelähtme, Maardu), Piirideta Piirihaldus 2025 and 2026 (3 each: Sisekaitseakadeemia, PPA, interior ministry), Smart Skies drooniseminar 2025 (3: Sisekaitseakadeemia, PPA, Tartu), then 2 each: Kriiside ja sõdade ajastu 2025, Drooniseminar 2026 (PPA, Tallinn Airport), Droonitehnoloogiad 2024 (Tartu, Tallinn), Kiirabi Kevadkonverents 2025.

## Drone people

| Person | Title (page's words) | Agency | Event | Page's words |
| --- | --- | --- | --- | --- |
| Kert Kotkas | Politsei- ja Piirivalveamet | Police and Border Guard Board | Drooniseminar 2026 | "C-UAS kontseptsioon Eestis ja korrakaitseseaduse muudatused"; panel "droonid kriitilisel taristul - kellel peaks olema õigus sekkuda?" |
| Arko Gert Tuisk | Estonian Police and Border Guard | Police and Border Guard Board | Smart Skies drooniseminar 2025 | "Current and future UAV solutions at Estonian Police and Border Guard" |
| Andrus Padar, Tõnu Pärn | Estonian Academy of Security Sciences | Estonian Academy of Security Sciences | Smart Skies drooniseminar 2025 | "The requirements for operating state unmanned aircraft" |
| Jaanus Tamm | Tartu Linnavalitsuse projektijuht | Tartu City | three drone events 2024 and 2025 | "Droonid ei ole enam tulevikuteema – need on osa linnade uuest infrastruktuurist" |
| Hannus Vard | Tallinna Lennujaam | Tallinn Airport | Drooniseminar 2026 | panel on drones at critical infrastructure |
| Raimond Tamm; Mark-Emil Talivere | The City of Tartu; The City of Tallinn | Tartu City; Tallinn City | Droonitehnoloogiad 2024 | "Setting the scene: The Role of the Cities in the future of UAS" |
| Kaili Ojamets | Tartu linn | Tartu City | Smart Skies drooniseminar 2025 | public panel "Kas minu droon võib linnas lennata?" |
| Egert Belitšev | Politsei- ja Piirivalveameti peadirektor | Police and Border Guard Board | Piirideta Piirihaldus 2026 | investments "piiritaristusse ja seiretehnoloogiatesse" |

Also worth knowing: Tallinn Municipal Police uses KrattWorks drones after the Tallinnovation contest (`215a9c25`); Keskkonnaamet spoke on "Droonid Keskkonnaameti töös" (Janar Aleksandrov) at the academy's first drone seminar, whose year is not on the page (`93490a75`, not loaded).

## Not found

- **Accounts searched, no event found:** 73 of the 78 municipalities (Anija, Jõelähtme, Maardu, Tallinn and Tartu found), Emergency Response Centre (Häirekeskus), Environmental Board (only the undated seminar above), Estonian Defence League (only Future Land Forces 2025, not loaded), Estonian Tax and Customs Board (its college's conference is loaded under the academy; no MTA speaker on a savable page), State Forest Management Centre (RMK's drone summer school is 2022, `ba04bd9d`), Port of Tallinn, the three prisons.
- **Events checked with no account of ours named:** Lennart Meri Conference (`7d66ac43`), Estonian Defence Week 2025 (`400970a3`, `f5ea3bbe`, `24062183`), Latitude59 2026 side events (`7f088582`), the government's drone roadmap presentation at Stenbocki maja, June 2026 (`50bad6ba`), XIX Linnade ja Valdade Päevad 2025 (programme not in the saved text, `8ac8ff99`), droon.ee seminars (`460bb3da`), the Päästeamet strategy conference (2014, `d0d72921`), the 2023 civil protection conference and the 2023 Kiirabi conference (outside the window), Sisekaitseakadeemia first-year days (not an event for us, `0c19b6c4`).
- **Events abroad:** EENA 2026 Riga, Robežu drošība un pārvaldība 2026 and the BSRBCC sea border experts meeting 2026 in Latvia (loaded). The 2024 Robežu drošība conference names "Igaunijas ... robežsardzes un policijas izglītības iestādēm" (police and border guard schools), which could be the academy or PPA, so it was not loaded. The Smart Skies seminars in Latvia (Feb 2025, Sept 2025, Feb 2026) name no Estonian account. No Estonian agency in the Finnish, Swedish or Polish events files.

## Competitors exhibiting

- KrattWorks (Estonian drone maker) supplies Tallinn Municipal Police and spoke at the Stenbocki maja drone roadmap event; DefSecIntel showed a counter-drone system there (`215a9c25`, `50bad6ba`). HexTech Solutions spoke on drone detection at Drooniseminar 2026 (`3c0b249a`). Note only. No Skydio, BRINC or Flock found.

## Manual sources

Added to `docs/research/ee/manual-sources.md` (rows 14 to 19): the Piirideta Piirihaldus programmes, the 2025 civil protection conference programme, the Finance College conference programme, the VUGD visit to Päästeamet (Nov 2026), the academy's 2026 drone seminar speaker list, and LinkedIn posts on the Tartu drone seminars.

## Searches run

Firecrawl `web-search.mts`: 34 queries in 3 batches (`ee-search-1..3.txt`), about 29 in Estonian and 5 in English. WebSearch: 4 (discovery and dating). Pages saved: 37 new, 0 already known, 0 failed.
