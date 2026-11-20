# Croatia: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/hr-roster.json` (327 accounts, 1 current person at the start: Filip Biočić, HGSS). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:hr:events`, pages saved with AUTO_READ=0. All files are in `docs/research/logs/events-2026-11-18/`: loader data `hr-events.json`; picks `hr-picks-1..3.tsv` with `hr-save-1..3.txt`; searches `hr-search-1..3.txt`; dry run and write in `hr-load.txt` (also `hr-load-dry.txt`, `hr-load-write.txt`).

**Totals loaded:** 14 event editions in 11 series; 52 people (51 new contacts created from the event pages, plus Filip Biočić linked); 68 appearances (41 speaker, 15 panellist, 12 attendee); 18 account presences (9 sponsor, 5 delegation, 4 organiser); **26 of our accounts present** at one or more events (52 people at 22 accounts, plus 4 accounts present only as sponsor or delegation).

Nothing was skipped in the dry run or the write, and no event would have joined an existing series under a different name. After the write the saved series names were read back from the database: all 14 editions sit under series whose names equal the loader file's event names (EU MODEX Denmark is stored under DK, where it took place). Adria Security Summit 2026 joined the existing series of that name (the 2025 edition in Skopje is in the Milestone partner file).

Croatian ministries and the fire association publish their own staff at events by name and title (civilna-zastita.gov.hr, hvz.gov.hr, dvskola.hr, hgss.hr), so most rows come from agency news rather than organiser programmes. Croatian names are inflected in running text; every person was created from a sentence that gives the name in the nominative. Hrvoje Ostović (HVZ, načelnik sektora za vatrogastvo) appears at SIGG 2026 only in an inflected form and was left out.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Bespilotni zrakoplovi (UAS) u sustavu vatrogastva (HVZ drone workshop) | Hrvatska vatrogasna zajednica, at the Državna vatrogasna škola | 1st in March 2024, 2nd in November 2026 | Zagreb (Državna vatrogasna škola) | UAS coordinators and drone pilots of the fire service | 2024 (12 March), 2026 (3 Nov) | `7588c9cb`, `b45b2006`, `4ca5f9c7`, `593567b3` |
| jesenski stručni skup Hrvatske vatrogasne zajednice (15th 2025, 16th international 2026) | HVZ with VZ Splitsko-dalmatinske županije and VACETRAS | Yearly, October | Vučevica (Split) | Professional and volunteer fire officers, more than 1,000 in 2026; drone lectures both years | 2025 (16 to 18 Oct), 2026 (22 to 24 Oct) | `70f3b23f`, `883be147`, `3683d769`, `fc577ce6`, `cf350e1a`, `158af58b`, `ff289a3e` |
| Civilna zaštita i sigurnost gradova (SIGG) | Časopis Zaštita, under MUP patronage | Yearly, March or April | Osijek (2025), Split (2026) | Civil protection, cities, counties, fire, HGSS; 150+ participants | 2025 (3 to 4 April), 2026 (19 to 20 March) | `bf238ebc`, `49d62e8b`, `662e52c0`, `12463b72`, `bfc3beee`, `ce043a9c`; 2021 `6dec1a6e` |
| Dani kriznog upravljanja (DKU) | Veleučilište Velika Gorica, with Ravnateljstvo civilne zaštite as partner | Yearly, June | Opatija (2025), Velika Gorica (2026) | Crisis management, civil protection, 112 centres | 2026 (2 to 3 June, 19th); 2025 seen | `4972bd8a`; 2025: `6a7c4f3c`, `cde06ee6` |
| DroneDays | FER Zagreb (LARICS) | Every two or three years, October | Zagreb (SEECEL) | Drone industry, academia, end users; 300+ | 2024 (8 to 9 Oct) | `699d382d`, `fea11397`, `aa165501`; 2021 `28bac72f`, `96761948`, `c2e18116` |
| Osijek Dron Expo | Ivan Vidaković (organiser), Gospodarski centar Osječko-baranjske županije | Third edition 2026 (earlier 2018, 2019) | Osijek | Drone industry, institutions, schools; 26 exhibitors, 13 lecturers | 2026 (14 to 15 May) | `d8a51f0f`, `1202e28c`, `7cc4aead`; 2019 `bdc7ca66` |
| EU MODEX Denmark (EU civil protection certification exercise) | EU Civil Protection Mechanism | One-off for this module | Tinglev, DK | HR RRTUAS drone module (HGSS and Ravnateljstvo civilne zaštite) | 2026 (23 to 26 Jan) | `2a258ddf` |
| Vatrodojava i zaštita od požara | Časopis Zaštita, under MUP and HVZ patronage | Yearly | Zagreb | Fire detection, inspectors | 2026 (29 Sept) | `0801b587` |
| Razvoj operativnih sposobnosti za velike nesreće i katastrofe (project conference) | Ravnateljstvo civilne zaštite | First conference of an EU-funded project | Jastrebarsko | Civil protection, HVZ, HGSS, Red Cross, HZHM | 2026 (21 May) | `75dcd692` |
| Sigurnost cestovnog prometa – digitalizacija prometnog sustava i nova pravila EU za vozače (8th Jutarnji list traffic conference) | Hanza Media (Jutarnji list) | Yearly | Zagreb (not stated on the page) | Police leadership, road safety | 2026 (page dated 17 Feb 2026, no event date) | `d4e3ca11` |
| Adria Security Summit | a&s Adria | Yearly, October, changing city | Zagreb (2026) | Security industry; school safety conference with MUP and City of Zagreb | 2026 (7 to 8 Oct, 11th) | `57390ecf`, `9863c992`, `a1d420bf`, `48f46fcb` |

Events found and saved but with no account of ours named in a loadable form: CUAV, UAV & Robotics Show (Čakovec; 2023 only, outside the window, with Ravnateljstvo civilne zaštite and HGSS present, `8f170b21`, `461520f4`, `32661f8a`, `d82ff846`), Fire Defense XX. konferencija 2026 (VZ PGŽ and HVZ; the proceedings list Siniša Petkoviček as co-author of a paper on digital operational plans, without a role, `d2bb2a3d`), DKU 2025 (HVZ's Ante Sanader co-authored the SmartProtect paper; the page does not say who presented, `cde06ee6`), Zagrebački sajam lova 2025 (police lectures, but the page has the fair's name only in inflected form, `82624beb`), Interschutz 2026 (delegation of Vatrogasna zajednica Grada Zagreba, not an account of ours, `1008dabf`), the VIII. Istraživački dani of the police academy (2023, outside the window, `3f8b38c4`).

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Zagreb Public Fire Brigade | Petar Kecman | Državni koordinator UAS-a, ujedno djelatnik Javne vatrogasne postrojbe Grada Zagreba | UAS workshop 2024; DroneDays 2024; UAS workshop 2026 | speaker (all three) | `4ca5f9c7`, `7588c9cb`, `699d382d` |
| Osijek Public Fire Brigade | Davor Škarica | zamjenik zapovjednika JVP Grada Osijeka | UAS workshop 2026; Osijek Dron Expo 2026 | speaker (drone team set-up); attendee (quoted) | `4ca5f9c7`, `1202e28c` |
| Croatian Mountain Rescue Service | Filip Biočić (existing contact) | voditelj Odjela za bespilotne sustave Hrvatske gorske službe spašavanja | EU MODEX Denmark 2026 | attendee (leader of the HR RRTUAS team) | `2a258ddf` |
| Croatian Mountain Rescue Service | Marko Rakovac | Hrvatska gorska služba spašavanja | SIGG 2026 | speaker (helicopter rescue) | `49d62e8b`, `662e52c0` |
| Croatian Mountain Rescue Service | Yumiko Yasue | Hrvatske gorske službe spašavanja | Razvoj operativnih sposobnosti 2026 | panellist | `75dcd692` |
| Croatian Mountain Rescue Service | (account) | | EU MODEX Denmark 2026 (17 members) | delegation | `2a258ddf` |
| Croatian Firefighting Association | Slavko Tucaković | glavni vatrogasni zapovjednik Republike Hrvatske | stručni skup 2025 and 2026; SIGG 2026 | speaker | `3683d769`, `158af58b`, `662e52c0` |
| Croatian Firefighting Association | Siniša Petkoviček | načelnik Sektora za program, sigurnost i potporu u HVZ-u | UAS workshop 2024 and 2026; SIGG 2026 | speaker | `4ca5f9c7`, `7588c9cb`, `662e52c0` |
| Croatian Firefighting Association | Teo Grančić | Hrvatske vatrogasne zajednice | UAS workshop 2026 | speaker (drones, pilots and coordinators in VATROnet) | `4ca5f9c7` |
| Croatian Firefighting Association | Joško Grančić | pomoćnik glavnog vatrogasnog zapovjednika za priobalje | stručni skup 2026; SIGG 2026 | speaker (commented the demonstration); attendee | `158af58b`, `ce043a9c` |
| Croatian Firefighting Association | Ante Sanader | predsjednik Predsjedništva Hrvatske vatrogasne zajednice | stručni skup 2026 | attendee (opening) | `ff289a3e` |
| Croatian Firefighting Association | Matea Novosel | voditeljica Službe za pravne poslove, ljudske potencijale i opće poslove Hrvatske vatrogasne zajednice | stručni skup 2025 | panellist | `3683d769` |
| Croatian Firefighting Association | Ana Sanković | predstavnice Hrvatske vatrogasne zajednice | Razvoj operativnih sposobnosti 2026 | panellist | `75dcd692` |
| Croatian Firefighting Association | (account) | | UAS workshops 2024 and 2026; stručni skup 2025 and 2026; Vatrodojava 2026 | organiser (four); sponsor (Vatrodojava) | `7588c9cb`, `4ca5f9c7`, `70f3b23f`, `cf350e1a`, `0801b587` |
| Civil Protection Directorate | Neven Karas | ovlašten za obavljanje poslova ravnatelja Ravnateljstva civilne zaštite | stručni skup 2026; SIGG 2026; DKU 2026 | attendee; speaker (opening); speaker (opening) | `158af58b`, `12463b72`, `4972bd8a` |
| Civil Protection Directorate | Dražen Štajduhar | načelnik Sektora za smanjenje rizika od katastrofa | SIGG 2025 and 2026 | speaker | `bf238ebc`, `12463b72` |
| Civil Protection Directorate | Miroslav Andrić | voditelj Područne službe civilne zaštite Zadar | SIGG 2025 and 2026; DKU 2026 | speaker | `bf238ebc`, `12463b72`, `4972bd8a` |
| Civil Protection Directorate | Srđan Kušćević | pročelnik Područnog ureda civilne zaštite Split | SIGG 2026 | panellist | `12463b72` |
| Civil Protection Directorate | Marijana Klanac | pomoćnica ravnatelja | Vatrodojava 2026; Razvoj operativnih sposobnosti 2026 | speaker (opening) | `0801b587`, `75dcd692` |
| Civil Protection Directorate | Nikola Turkalj | načelnik Sektora za inspekcijske poslove Ravnateljstva civilne zaštite | Vatrodojava 2026; Adria Security Summit 2026 | panellist; speaker (announced) | `0801b587`, `57390ecf` |
| Civil Protection Directorate | Tomislav Marević | načelnik Sektora za pripravnost i koordinaciju | Razvoj operativnih sposobnosti 2026 | speaker | `75dcd692` |
| Civil Protection Directorate | Irena Komadina | Državne intervencijske postrojbe civilne zaštite | Razvoj operativnih sposobnosti 2026 | panellist | `75dcd692` |
| Civil Protection Directorate | Ana Miličić, Stjepan Draganić, Igor Bida, Blaženka Budimir, Ivica Sočković, Suzana Poljak | Služba civilne zaštite Dubrovnik; Područna služba civilne zaštite Vukovar; Županijski centar 112 Slavonski Brod and Zadar | DKU 2026 | speaker (papers) | `4972bd8a` |
| Civil Protection Directorate | Igor Detelj | iz Službe za međunarodne poslove i upravljanje projektima civilne zaštite Ravnateljstva civilne zaštite | DKU 2026 | panellist | `4972bd8a` |
| Civil Protection Directorate | (account) | | SIGG 2025; EU MODEX Denmark 2026 (9 staff) | delegation | `bf238ebc`, `2a258ddf` |
| Croatian Institute of Emergency Medicine | Maja Grba-Bujević | ravnateljica Hrvatskog zavoda za hitnu medicinu | stručni skup 2026 | attendee (opening) | `158af58b` |
| Croatian Institute of Emergency Medicine | Ivana Marelja Cindrić | Hrvatskog zavoda za hitnu medicinu | Razvoj operativnih sposobnosti 2026 | panellist | `75dcd692` |
| Police Directorate | Nikola Milina | glavni ravnatelj policije | Jutarnji list traffic conference 2026 | speaker | `d4e3ca11` |
| Police Directorate | Josip Mataija | voditelj Službe prometne policije, Ravnateljstvo policije | Jutarnji list traffic conference 2026 | speaker | `d4e3ca11` |
| Police Directorate | (account) | | Adria Security Summit 2026 (school safety conference) | delegation (listed participant) | `57390ecf` |
| Ministry of the Interior | (account) | | SIGG 2025 and 2026; DKU 2026; Vatrodojava 2026 | sponsor (pokrovitelj) | `bf238ebc`, `49d62e8b`, `4972bd8a`, `0801b587` |
| Split-Dalmatia County | Blaženko Boban | župan Splitsko-dalmatinske županije | stručni skup 2026; SIGG 2026 | speaker (host welcome; opening) | `158af58b`, `662e52c0` |
| Split-Dalmatia County | Damir Gabrić | Splitsko-dalmatinska županija | SIGG 2026 | speaker and panellist | `49d62e8b`, `662e52c0` |
| Split-Dalmatia County | (account) | | SIGG 2026 | sponsor | `49d62e8b` |
| City of Split | Matea Dorčić | zamjenica gradonačelnika Grada Splita | SIGG 2026 | speaker | `49d62e8b` |
| City of Split | (account) | | SIGG 2026 | sponsor | `49d62e8b` |
| City of Zagreb | Hrvoje Lovrić; Josip Bacan | Grad Zagreb | SIGG 2026 | speaker | `49d62e8b` |
| City of Zagreb | Krešimir Makvić | pročelnik Gradskog ureda za obrazovanje, sport i mlade Grada Zagreba | Adria Security Summit 2026 | speaker (announced) | `57390ecf` |
| City of Varaždin | Marijana Cindrić; Miroslav Marković | Grad Varaždin; zamjenik gradonačelnika Grada Varaždina | SIGG 2026 | speaker; panellist | `49d62e8b`, `662e52c0` |
| City of Našice | Krešimir Kašuba | Grad Našice | SIGG 2026 | speaker (Našice SmartEye) | `49d62e8b` |
| City of Karlovac | Damir Mandić | gradonačelnik Grada Karlovca | SIGG 2026 | panellist | `662e52c0` |
| City of Solin | Davor Mikas | zamjenik gradonačelnika Grada Solina | SIGG 2026 | panellist | `662e52c0` |
| City of Dubrovnik | Marko Potrebica | predsjednik Gradskog vijeća Grada Dubrovnika | SIGG 2026 | panellist | `662e52c0` |
| Dubrovnik-Neretva, Vukovar-Syrmia and Varaždin Counties | Mato Tomljanović; Ivan Kubiček; Tomislav Jarmić | the county name | SIGG 2026 | panellist (Opremljenost operativnih snaga CZ-a) | `662e52c0` |
| Koprivnica-Križevci County | Mario Rajn; Aldijana Matić Horvat; Krešimir Škvorc | zamjenik župana i načelnik Stožera Civilne zaštite KKŽ; pročelnica Službe ureda župana; viši referent za poslove zaštite i spašavanja | SIGG 2026 | attendee | `bfc3beee` |
| City of Kaštela | Denis Ivanović | gradonačelnik Kaštela | stručni skup 2026 | attendee (opening) | `158af58b` |
| City of Osijek | Ivan Radić | gradonačelnik Osijeka | Osijek Dron Expo 2026 | attendee (opening speech) | `d8a51f0f` |
| Osijek-Baranja County | Nataša Tramišak | županica Osječko-baranjske županije | Osijek Dron Expo 2026 | attendee (opening speech) | `d8a51f0f` |
| Trnje Volunteer Fire Society | (account) | | DroneDays 2024 | delegation (came to support the Zagreb fire brigade speaker) | `aa165501` |
| Zagreb County; City of Velika Gorica | (accounts) | | DKU 2026 | sponsor | `4972bd8a` |

Top events by our accounts present: SIGG 2026 (16 accounts: civil protection, HVZ, HGSS, MUP, five counties, seven cities), stručni skup HVZ 2026 (5), DKU 2026 (4), Razvoj operativnih sposobnosti 2026 (4), UAS workshop 2026, Osijek Dron Expo 2026, Vatrodojava 2026 and Adria Security Summit 2026 (3 each).

Drone people worth knowing: Petar Kecman (national fire UAS coordinator, Zagreb fire brigade) spoke at all three drone events found; Davor Škarica runs the Osijek fire brigade drone team; Filip Biočić leads HGSS's drone unit and the EU RRTUAS module, and HGSS tested the DJI Dock 4 prototype in 2026 (`ed7839d2`).

Notes:
- The UAS workshop 2024 page lists presentations by name only; the agencies come from the 2026 workshop page. Its city is not stated on the pages, so no city was loaded.
- Patronage ("pod pokroviteljstvom") is loaded as sponsor.
- The SIGG 2026 speaker rows come from the published programme and preliminary programme, before the event; the opening rows are confirmed by the MUP and HVZ recaps.
- The Adria Security Summit 2026 rows are announced participants of the school safety conference ("Na konferenciji će sudjelovati").

## Not found

- **Accounts searched, no event found:** the 20 police administrations (Osijek-Baranja police had a stand at Osijek Drone Expo in 2019 only, `bdc7ca66`), 72 of the 76 fire accounts, 21 county EMS institutes, the 20 prisons and the prison directorate, 19 national and nature parks, 10 port authorities, 5 airports, Customs Administration, Ministry of Defence, Croatian Forests, 13 of the 20 counties and 118 of the 128 cities.
- **Events checked with no account of ours named:** CUAV, UAV & Robotics Show (2023 only), Interfire (no fair by that name found; Croatian fire fairs are the HVZ stručni skup and abroad Interschutz), Drone Days Biograd (2021 only), HGSS conferences (EU project final conference, no date in the window), hitna medicina congresses (2019 Karlovac conference, `b11ba559`), police academy research days (2023), Interpol and Europol events in Croatia (none in the window found), Obalna straža (exercises, no conference).
- **Events abroad:** no Croatian person or agency appears in `docs/research/eu/events.md` or the other countries' events files. Milestone's partner file has Adria Security Summit 2025 in Skopje (Milestone award), not a Croatian agency.

## Competitors exhibiting

- Axis Communications, Motorola Solutions, Dahua and KING ICT spoke at SIGG 2026 (`662e52c0`); KING ICT and Planet IX also win MUP's drone tenders (country map). Note only.
- DroneDays 2024 partners include Aviteh (a DJI dealer) and Prehnit (`699d382d`). No Skydio, BRINC or Flock stand found.

## Manual sources

Added to `docs/research/hr/manual-sources.md` (rows 15 to 21): the HVZ 2026 programme and lecturer PDFs, the DKU programme (bot check page), the Adria Security Summit speaker tabs, the DroneDays 2024 speaker agencies, the Osijek Drone Expo 2026 programme (Facebook), the Fire Defense 2026 proceedings and Facebook posts on Interschutz and drone events.

## Searches run

Firecrawl `web-search.mts`: 36 queries in 3 batches (`hr-search-1..3.txt`), 30 in Croatian and 6 in English. WebSearch: none. Pages saved: 53 new, 4 already known, 0 failed.
