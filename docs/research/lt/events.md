# Lithuania: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/lt-roster.json` (88 accounts, 61 of them municipalities; 1 current person at the start: Arūnas Paulauskas, policijos generalinis komisaras). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:lt:events`, pages saved with AUTO_READ=0. All files are in `docs/research/logs/events-2026-11-18/`: loader data `lt-events.json`; picks `lt-picks-1..2.tsv` with `lt-save-1..2.txt`; searches `lt-search-1..2.txt`; dry run and write in `lt-load.txt` (also `lt-load-dry.txt`, `lt-load-write.txt`). Three pages saved by the Latvia and Finland runs are also used (`ec9901e2`, `d8b8fb19`, `63abe5b4`).

**Totals loaded:** 12 event editions: 9 new editions in 9 new series, plus 3 Latvian editions already in the app (found, not duplicated); 10 people (9 new contacts, Arūnas Paulauskas linked); 11 appearances (4 speaker, 3 panellist, 4 attendee); 11 account presences (7 delegation, 2 exhibitor, 1 organiser, 1 presenter); **8 of our accounts present** at one or more events.

The dry run had no SKIP and no CHECK, and the write added every row. After the write the saved series names were read back from the database: all 12 editions sit under series whose names equal the loader file's names.

Lithuanian pages often give the name in an inflected form. Artūras Košikas (Telšių apskrities VPK viršininkas) appears at UNCOPS 2026 only as "Artūro Košiko", so only his commissariat was loaded as a delegation.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Saugumo kodas | Lrytas, with VILNIUS TECH, the interior and defence ministries as partners | Yearly, October | Vilnius (VILNIUS TECH) | Public, officials, mayors' forum; 150+ speakers in 2026 | 2025 (17 Oct); 2026 (9 Oct) seen, no account named on a savable page | `32e57088`, `fa9483e0`; 2026 `df7e7a19`, `cf32d4c3`, `19410b95`, `669e4cf6` |
| Gaisrinė ir civilinė sauga (national fire and civil protection conference) | VILNIUS TECH Statybos fakultetas | Yearly; an earlier first edition is announced on `81c87cdb` (undated); 2026 in March | Vilnius | Fire safety specialists, engineers, PAGD | 2026 (19 Mar) | `eaa598bf`, `1f202d20`, `490784ad`, `81c87cdb` |
| Policija kintančiame pasaulyje (international conference, 35 years of the police law) | Lietuvos policijos veteranų asociacija, with the Police Department and MRU | 2025 | Vilnius (Seimas) | Police leaders, veterans, students | 2025 (14 Nov) | `2a19d320`, `e9863997` |
| Dronų diena (Promaksa) | UAB Promaksa | Yearly, spring | Not stated | Lithuanian special services and public safety bodies | 2025 (17 Apr) | `8d8d9789` |
| Greitoji medicinos pagalbos tarnyba: pasitikėjimas, kokybė ir tvarumas (national ambulance conference) | Seimas members, Utenos kolegija and partners | 2024 | Vilnius (Seimas) | Ambulance service, politicians | 2024 (16 May) | `7b7e3229`, `fee1de1c` |
| Perkeliame sienas – tarpvalstybinis Lenkijos ir Lietuvos bendradarbiavimas (Interreg project final conference) | Białystok ambulance station with GMP | 2025 | Białystok, PL | Ambulance services of the border regions | 2025 (26 Sept) | `d5476239` |
| Interpolo Europos regioninė konferencija (53rd) | Interpol | Yearly | Toledo, ES | Police leaders of Europe | 2026 (20 to 21 May) | `dfefd3f1` |
| United Nations Chiefs of Police Summit (UNCOPS, 5th) | United Nations | Every two years | New York, US | National police chiefs | 2026 (5 to 11 Jul) | `5b6335c0` |
| Vilnius kyla (FPV drone races) | Vilniaus miesto savivaldybė with Hobiverse and VEE FPV | Seasonal series, final in July | Vilnius (Vingio parkas) | Drone pilots and the public | 2026 (18 Jul) | `dab3bb07`, `8de3ab68`, `53f5da20` |
| Robežu drošība un pārvaldība; BSRBCC sea border experts meeting; Latvian State Police drone conference | Latvian bodies (see `docs/research/lv/events.md`) | | Rēzekne, Ventspils, Rīga (LV) | Border guards; police | 2026, 2026, 2025 (already in the app) | `ec9901e2`, `d8b8fb19`, `63abe5b4` |

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Police Department under the Ministry of the Interior | Arūnas Paulauskas (existing contact) | Policijos generalinis komisaras | Policija kintančiame pasaulyje 2025; UNCOPS 2026 | speaker ("Lietuvos policija šiandien ir rytoj"); attendee (head of the delegation) | `e9863997`, `5b6335c0` |
| Police Department under the Ministry of the Interior | Ramūnas Matonis | Policijos departamento prie VRM Komunikacijos skyriaus vedėjas | Policija kintančiame pasaulyje 2025 | panellist (moderator) | `e9863997` |
| Police Department under the Ministry of the Interior | (account) | | UNCOPS 2026; Latvian State Police drone conference 2025 ("Lietuvas ... policijas" experts presented) | delegation; presenter | `5b6335c0`, `63abe5b4` |
| Telšiai County Chief Police Commissariat | (account; chief named only in an inflected form) | | UNCOPS 2026 | delegation | `5b6335c0` |
| Lithuanian Criminal Police Bureau | Arūnas Maskoliūnas; Eglė Maziliauskienė; Tomas Bandzevičius | Lietuvos kriminalinės policijos biuro viršininkas; viršininko pavaduotoja; Tarptautinių ryšių valdybos viršininkas | Interpol European Regional Conference 2026 | attendee (represented Lithuania) | `dfefd3f1` |
| Lithuanian Criminal Police Bureau | (account) | | Interpol European Regional Conference 2026 | delegation | `dfefd3f1` |
| Fire and Rescue Department under the Ministry of the Interior | Renatas Požėla | Priešgaisrinės apsaugos ir gelbėjimo departamento direktorius | Saugumo kodas 2025 | panellist (civil defence) | `32e57088` |
| Fire and Rescue Department under the Ministry of the Interior | Donatas Gurevičius | Priešgaisrinės apsaugos ir gelbėjimo departamento patarėjas | Saugumo kodas 2025 | panellist (public preparedness) | `32e57088` |
| Fire and Rescue Department under the Ministry of the Interior | Edita Sklenienė | Valstybinės priešgaisrinės priežiūros valdybos Gaisrų prevencijos skyriaus vyriausioji specialistė | Gaisrinė ir civilinė sauga 2026 | speaker | `eaa598bf` |
| Fire and Rescue Department under the Ministry of the Interior | Mindaugas Valaitis | PAGD Vilniaus priešgaisrinės gelbėjimo valdybos Civilinės saugos skyriaus vyriausiasis specialistas | Gaisrinė ir civilinė sauga 2026 | speaker (public warning systems) | `eaa598bf` |
| Fire and Rescue Department under the Ministry of the Interior | (account) | | Saugumo kodas 2025 (fire engines and equipment in the outdoor area) | exhibitor | `32e57088` |
| State Border Guard Service | (account) | | Saugumo kodas 2025 (stand, with officers of the Aviation Board's drone unit); Robežu drošība un pārvaldība 2026; BSRBCC sea border experts meeting 2026 | exhibitor; delegation (two) | `fa9483e0`, `ec9901e2`, `d8b8fb19` |
| Lithuanian Prison Service | (account) | | Dronų diena 2025 (Promaksa) | delegation | `8d8d9789` |
| Emergency Medical Service | Nerijus Mikelionis | Greitosios medicinos pagalbos tarnybos generalinis direktorius | ambulance conference 2024 | speaker, also in the discussion | `7b7e3229` |
| Emergency Medical Service | (account) | | Perkeliame sienas final conference 2025 | delegation | `d5476239` |
| Vilnius City Municipality | (account) | | Vilnius kyla 2026 | organiser | `dab3bb07` |

Top events by our accounts present: Saugumo kodas 2025 (2: PAGD, VSAT), UNCOPS 2026 (2: Police Department, Telšiai VPK); every other edition has one account.

## Drone people

No named person at our Lithuanian accounts has a drone title or a drone talk on a saved event page. The nearest:
- VSAT showed its drone unit at Saugumo kodas 2025: "Aviacijos valdybos Bepiločių orlaivių skyriaus pareigūnai" (no names, `fa9483e0`).
- The Lithuanian Prison Service went to Promaksa's Dronų diena 2025, an event "suburiantis Lietuvos specialiąsias tarnybas ir institucijas, atsakingas už viešąjį saugumą" (`8d8d9789`).
- Vilnius City runs a drone centre and the "Vilnius kyla" race series; it also signed a counter-drone cooperation with the Public Security Service (`c2b68468`, not an event).

## Not found

- **Accounts searched, no event found:** 60 of the 61 municipalities (only Vilnius City found), 11 of the 14 police accounts (the 9 other county commissariats and the Lithuanian Police School; the school's Erasmus conference is from 2022, `d764f9b6`), Public Security Service, Customs Department and Customs Criminal Service, Military Police (the UK drone race page holds no text), Lithuanian Airports, Šiauliai Airport, Klaipėda State Seaport Authority, State Forest Enterprise, Environmental Protection Department, State Service for Protected Areas, ID Vilnius.
- **Events checked with no account of ours named:** Baltic Military Conference 2025 (military speakers only, `ff179fea`, `71654c0d`), Defending Baltics 2025 and 2026 (`a1f8f22c`, `62273f27`), DAIMEX Baltic 2026 (`66dd5841`), the defence ministry's 4th and 5th "Dronų diena" (Oct 2025 and 2026, military; same name as Promaksa's event but a different event, not loaded, `d235ba5b`, `7e3accc5`), Saugumo kodas 2026 (interior minister only; the ministry is not an account), the Bendrasis pagalbos centras at EENA 2025 and at a 112 accessibility conference (BPC is not an account, `51967166`, `ad90516b`), PAGD's EMERG_TECH drone project with Latvia (2014 to 2020 programme, `23223bb6`).
- **Events abroad:** Interpol Toledo 2026, UNCOPS New York 2026, Białystok 2025 and three Latvian events (loaded). No Lithuanian agency in the Nordic or Polish events files.

## Competitors exhibiting

- Promaksa organises Dronų diena; the 2025 edition focused on European-made drones, tethered systems and thermal drones (`8d8d9789`). Note only; no Skydio, BRINC or Flock stand found.

## Manual sources

Added to `docs/research/lt/manual-sources.md` (rows 11 to 16): the Saugumo kodas programmes, Promaksa's Dronų diena programme, the VSAT drone officers' names, the Lithuanian police speaker at the 2025 Riga drone conference, the military police drone race page, and Facebook posts.

## Searches run

Firecrawl `web-search.mts`: 24 queries in 2 batches (`lt-search-1..2.txt`), about 22 in Lithuanian and 2 in English. WebSearch: 2 (discovery). Pages saved: 34 new, 2 already known, 0 failed.
