# Montenegro: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/me-roster.json` (34 accounts: Ministry of Interior, Police Administration, Directorate for Protection and Rescue, Customs, prisons, Ministry of Defence, maritime safety, forestry, environment agency and 25 municipalities; 0 current people at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:me:events`, pages saved with AUTO_READ=0. Files in `docs/research/logs/events-2026-11-18/`: loader data `me-events.json`; picks `me-picks-1..2.tsv` with `me-save-1..2.txt`; searches `me-search-1..2.txt`; dry run and write in `me-load.txt` (also `me-load-dry.txt`, `me-load-write.txt`).

**Totals loaded:** 9 event editions: 7 new editions in 6 new series (one of them the announced 2027 edition of the customs directors' conference, to be held in Montenegro), plus 2 editions already in the app (INEREP kick-off 2025, loaded by the Croatia run; EMPOWER, INTEGRATE, GROW 2025, loaded by the Albania run, now with its dates 27 to 28 Jan 2025 at Bečići); 13 people (all new contacts, created from the event pages); 14 appearances (12 speaker, 2 attendee); 8 account presences (6 sponsor, 2 delegation); **6 of our accounts present**.

Load notes:
- Nothing was skipped and the dry run showed no CHECK. INEREP and EMPOWER joined their series because the names match once punctuation is set aside. After the write every saved series name was read back from the database and equals the loader file's event name.
- Some series names keep the page's grammatical case because the page has no nominative form ("Međunarodnu konferenciju crnogorskih menadžera bezbjednosti", "konferenciji na visokom nivou direktora carinskih uprava ..."). Three people are named on the page only in the accusative ("Zorana Kujovića", "Veselina Rmuša", "Dejana Golubovića"); the loader quoted those forms and created them with their base names.
- "Sponsor" is used for the institutional partners the page names ("uz podršku", "u saradnji s", "uz institucionalnu podršku").
- Zoran Brđanin and Dragan Krapović held their posts in Oct 2024 (police director, defence minister); both jobs are not verified.

The Asocijacija menadžera bezbjednosti Crne Gore (AMBCG) runs the security events where the Ministry of Interior, the Police Administration and the Directorate for Protection and Rescue speak. It also held expert consultations on drone rules with the police (no date on the page). The Directorate for Protection and Rescue goes to EU civil protection (DG ECHO) and DPPI SEE events.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Stručne konsultacije iz oblasti bezbjednosti (3rd expert consultations on security) | AMBCG, with MUP support | Yearly, June | Budva | Public and private security, ports, airports, banks | 2025 (17 June) | `48e51137` |
| Žene u sektoru bezbjednosti | AMBCG with the Ministry of Defence, MUP, Police Administration, Police Academy | One-off | Podgorica | Security sector leaders | 2024 (30 Oct) | `26099ee7` |
| Međunarodnu konferenciju crnogorskih menadžera bezbjednosti (3rd international conference, "Budućnost bezbjednosti: zajednički odgovor") | AMBCG with SEECSA, MUP and Ministry of Defence support | Yearly, April | Pržno | Security managers, critical infrastructure | 2026 (17 to 18 Apr) | `f1ec3653`, `c5fe0fbb` |
| Od identifikovanih lekcija do naučenih lekcija (regional conference on host nation support) | European Commission DG ECHO, OSA project | One-off | Bodrum, TR | Civil protection of the IPA III region | 2026 (19 to 22 May) | `33346f07` |
| Kick-off konferenciji projekta INEREP | Splitsko-dalmatinska županija | One-off | Vučevica, HR | Civil protection and fire services, HR, BA, ME | 2025 (16 Oct) | `b12c8d85` |
| NALAS General Assembly (20th, with a regional conference on social inclusion) | NALAS with the Association of Cities of Croatia | Yearly | Varaždin, HR | 60+ mayors of South-East Europe | 2025 | `23c04d50` |
| konferenciji na visokom nivou direktora carinskih uprava Zapadnog Balkana i država članica Evropske unije (3rd high-level conference of customs directors) | Greek Independent Authority for Public Revenue, CEFTA, Transport Community | Yearly, host changes | Athens (2026); Montenegro (2027, announced) | Customs directors of the Western Balkans and EU | 2026 (11 June), 2027 | `6f427c86` |
| EMPOWER, INTEGRATE, GROW | GIZ with the Ministry of European Affairs | One-off | Bečići | Governments, CEFTA, customs | 2025 (27 to 28 Jan) | `d69c603b`, `45447b65` |

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Directorate for Protection and Rescue | Miodrag Bešović | Generalni direktor Direktorata za zaštitu i spašavanje | Expert consultations 2025; DG ECHO conference Bodrum 2026 | speaker (both) | `48e51137`, `33346f07` |
| Directorate for Protection and Rescue | Goran Samardžić | šef Odsjeka za tehničku dokumentaciju Direktorata za zaštitu i spašavanje | Expert consultations 2025 | speaker (fire protection) | `48e51137` |
| Ministry of Interior of Montenegro | Dragana Kažanegra Stanišić | državna sekretarka Ministarstva unutrašnjih poslova Crne Gore | Expert consultations 2025 | speaker (opened it) | `48e51137` |
| Ministry of Interior of Montenegro | Ljuban Tmušić | načelnik Direkcije za civilnu zaštitu i smanjenje rizika od katastrofa | Expert consultations 2025 | speaker | `48e51137` |
| Ministry of Interior of Montenegro | Zoran Kujović | generalni direktor Direktorata za bezbjednosno-nadzorne poslove | Expert consultations 2025 | speaker | `48e51137` |
| Ministry of Interior of Montenegro | Veselin Rmuš | ovlašćeno lice Direkcije za nadzor u oblasti zaštite lica i imovine | Expert consultations 2025 | speaker | `48e51137` |
| Ministry of Interior of Montenegro | Zorica Marković | načelnica Direkcije za komunikaciju i koordinaciju humanitarne pomoći | DG ECHO conference Bodrum 2026 | attendee | `33346f07` |
| Ministry of Interior of Montenegro | Jelena Baković | saradnica | DG ECHO conference Bodrum 2026 | attendee | `33346f07` |
| Ministry of Interior of Montenegro | (account) | | Expert consultations 2025; Žene u sektoru bezbjednosti 2024; AMBCG conference 2026; INEREP kick-off 2025 | sponsor; sponsor; sponsor; delegation | `48e51137`, `26099ee7`, `f1ec3653`, `b12c8d85` |
| Police Administration | Zoran Brđanin | direktor Uprave policije Crne Gore | Žene u sektoru bezbjednosti 2024 | speaker (speakers and panellists list) | `26099ee7` |
| Police Administration | Dejan Golubović | načelnik Odsjeka za zaštitu lica i imovine i detektivsku djelatnost | Expert consultations 2025 | speaker | `48e51137` |
| Police Administration | (account) | | Žene u sektoru bezbjednosti 2024 | sponsor | `26099ee7` |
| Ministry of Defence | Dragan Krapović | ministar odbrane Crne Gore | Žene u sektoru bezbjednosti 2024 | speaker (speakers and panellists list) | `26099ee7` |
| Ministry of Defence | Jadranka Vojinović | sekretarka Ministarstva odbrane Crne Gore | Žene u sektoru bezbjednosti 2024 | speaker (speakers and panellists list) | `26099ee7` |
| Ministry of Defence | (account) | | Žene u sektoru bezbjednosti 2024; AMBCG conference 2026 | sponsor (both) | `26099ee7`, `f1ec3653` |
| Customs Administration | (account) | | Customs directors' conference, Athens 2026 | delegation | `6f427c86` |
| Municipality of Bar | Dušan Raičević | Mayor of City of Bar, President of NALAS | NALAS General Assembly 2025 | speaker (opening address) | `23c04d50` |

Top events by our accounts present: Expert consultations Budva 2025 (3: Ministry of Interior, Directorate for Protection and Rescue, Police Administration), Žene u sektoru bezbjednosti 2024 (3: Ministry of Interior, Ministry of Defence, Police Administration), DG ECHO conference Bodrum 2026 (2: Directorate, Ministry of Interior), AMBCG conference 2026 (2: Ministry of Interior, Ministry of Defence).

People seen at the most events: Miodrag Bešović (2).

## Drone people

None with a drone title or talk on a saved page. For context: AMBCG held expert consultations on drone rules in tourist zones and sensitive sites with "predstavnike Uprave policije" at The Chedi Luštica Bay (`49a94bf7`); the page states no date and names no person, so it was not loaded. The country map notes the Directorate's daily drone teams on fire prevention (2023) and police traffic drones in Bar (2026).

## Not found

- **Accounts searched, no event found:** Administration for the Execution of Criminal Sanctions, Maritime Safety and Port Management Administration (only nautical tourism and maritime science conferences without our people), Forest and Hunting Ground Management Administration (Sarajevo Wood Days 2023, `b24adfa2`, outside range), Environmental Protection Agency, 24 of the 25 municipalities. Capital City Podgorica: the 7th regional Cyber Security conference, 20 Nov 2026 (`66fc2936`), names no city official.
- **Events checked with no account of ours named:** 2BS Forum 2025 (`c270ef2f`, `066ee244`, `8fd9a99a`), Pomorska sigurnost 2026, Opatija (`aaef1bd3`, Croatian), 5th regional Cyber Security conference 2024 (`ebe3ecdc`, Ministry of Public Administration only), CEPOL training at the Police Academy, March 2026 (`b6ab6a9c`, a training), EMPOWER, INTEGRATE, GROW speakers list (`d69c603b`, ministers of European affairs, no customs or police names).
- **Outside 2024 to 2026, not loaded:** DPPI SEE regional forest fire conference, Podgorica, May 2023 (`13a6752a`, organised by the Directorate for Protection and Rescue), FORS Montenegro civil protection conference, Budva (`505a894f`, project 2014 to 2020), police delegation at IACP Dallas 2022 (`1d6202c6`, `e25e531c`), police director's press conference 2020 (`6827e9c8`).
- **Events abroad:** the Croatia and Bosnia runs loaded INEREP 2025; the Montenegrin Ministry of Interior is now added to it. The Albania run loaded EMPOWER, INTEGRATE, GROW 2025 (held in Bečići). The Kosovo run's AWKP roundtable (June 2026) had partners from Montenegro, not named.

## Competitors exhibiting

None found on a saved page.

## Manual sources

Added to `docs/research/me/manual-sources.md` (E1 to E5): the undated AMBCG drone consultations, the empty AMBCG panel page, the 2BS 2025 programme on YouTube, the Union of Municipalities news pages, the April 2026 AMBCG conference programme.

## Searches run

Firecrawl `web-search.mts`: 20 queries in 2 batches (`me-search-1..2.txt`), 17 in Montenegrin and 3 in English or mixed. WebSearch: 0. Pages saved: 26 new, none failed.
