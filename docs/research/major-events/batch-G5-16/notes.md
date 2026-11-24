# Major events batch G5-16, 23 Nov 2026

Series (already in the app, list.md group 5a): KIELCE IFRE EXPO, NL Drone Dag, Netzwerk Symposium BergRETTUNG, SOBRA, Security Forum, Sicherheitstag Liechtenstein. Method: `G5-BRIEF.md` and `BRIEF.md`; the matcher ran with `--all` (every account, any tier). Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt` and `app-before-pages.txt`.

Note on the brief's country list: SOBRA is Slovenian (Gornja Radgona, sejem-sobra.si), not Czech; Security Forum is the Barcelona congress (securityforum.es, Peldaño), the series the app holds.

## In the app before this batch (read 23 Nov 2026)

- KIELCE IFRE EXPO (PL, annual) `2d4f1792`: 2025 only (no dates; website detail; 13 appearances from the KG PSP conference PDF). No presences, no agenda check.
- NL Drone Dag (NL, irregular) `f6b49632`: 2024 (18 Apr 2024, Amsterdam, nothing else), 2026 (13 Mar 2026, Intertraffic Amsterdam; 10 appearances, 2 drone sessions, agenda check).
- Netzwerk Symposium BergRETTUNG (AT, annual) `a4200533`: 2025 (no dates; organiser ÖBRD; 5 presences).
- SOBRA (SI, biennial) `e06a41b4`: 2023, 2025 (25 to 27 Sep 2025; 5 presences, 1 appearance; agenda "not read"), 2027 (30 Sep to 3 Oct 2027; agenda "not published").
- Security Forum (ES, annual) `dc28f25f`: 2026 only (3 to 4 Jun 2026, Barcelona, Drassanes Reials; 7 appearances, 1 drone session, agenda check). No presences.
- Sicherheitstag Liechtenstein (LI, annual) `cccc07e2`: 2026 only (26 Sep 2026, Triesen; 5 presences).

## 1. KIELCE IFRE-EXPO (Targi Kielce), series `2d4f1792` (now biennial)

The fair runs every two years: IV edition 15 to 17 Jun 2023 (before scope), V edition 12 to 14 Jun 2025, VI edition 10 to 12 Jun 2027. The 2025 page closes "Do zobaczenia w 2027 roku na kolejnej edycji" (`2ff0bdc8`). **No 2024 or 2026 edition exists.** Cadence set to biennial (editions 2025, 2027; was annual).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (V, in app) | 12 to 14 Jun 2025 (added) | Kielce, Expo Kielce (venue not loaded: only in the site footer) | 2025 page `2ff0bdc8`, exhibitor list rendered `c8646b2e` (dates, first 25 rows), full exhibitor list from the organiser's own list feed `cbf7f42a` (216 rows), fair programme `d3ce2d3a`, KG PSP conference PDF `e9cafcca`, SIC2025 conference PDF `9d843786`, awards `f4f8f848` |
| 2027 (VI, new) | 10 to 12 Jun 2027 | Kielce | home `161b2a9c` (website), news "Ruszył Portal Klienta" `44597eab` (dates) |

- The exhibitor list page is a JavaScript list; Firecrawl rendered only the first 25 rows. The full list came from the organiser's own list feed (`/api/modules/exhibitors-list/search/…`, by letter) and was saved as the publisher's text with `save-pasted.mts FEED_TEXT` (`ifre25-exhibitors-feed.json`).

Our accounts (written kept, 2025):
- Exhibitors: State Fire Service Headquarters (stand 6-C09), Kielce Regional State Fire Service HQ (6-D07), Gorzów Wielkopolski Regional State Fire Service HQ and Poznań Regional State Fire Service HQ ("Reprezentowane przez: Prewencja Społeczna Państwowej Straży Pożarnej", stand 6-C09).
- Organiser of the KG PSP conference (12 Jun): State Fire Service Headquarters. Sponsors ("Wspierane przez … MSWiA, Komendę Główną PSP, ZOSP RP oraz RARS"): State Fire Service Headquarters, Ministry of the Interior and Administration.
- Presenters: Kielce Regional State Fire Service HQ (dynamic show), Ministry of the Interior and Administration (Wiesław Leśniakiewicz), Government Centre for Security (Tomasz Kołodziejczyk, Zastępca Dyrektora RCB), Opole Regional State Fire Service HQ (Arkadiusz Kuśmierski), City of Kielce (Łukasz Syska; also "Wystąpienie przedstawiciela Urzędu Miasta Kielce" at SIC2025). The 13 conference speakers were already appearances.
- Not loaded: "KM PSP" in "Świętokrzyską KW, KM PSP" (the city is not named; Komenda Miejska PSP w Kielcach is an account but the words do not say Kielce); OSP GRS Nowy Sącz (a volunteer brigade, not City of Nowy Sącz); Centralna Szkoła PSP Częstochowa, CNBOP-PIB, ZOSP RP, RARS, Politechnika Świętokrzyska (no account); Matera and Šaľa hits (namesakes: "M. Matera", "sala Omega").
- **Partners: none.** The matcher hit the partners DJI and Unitree, but both stands are the Polish distributor's: "DJI ENTERPRISE" (Polska, stand 5-B23) is "Autoryzowany Dystrybutor - INNPRO Robert Błędowski Sp. z o.o." (`e81d2844`), and Unitree Robotics (same stand 5-B23) is "Wyłączny Dystrybutor - INNPRO" (`c6a55053`). Brief rule: the distributor, not DJI. INNPRO is not an account or partner. No SSP account, no priority partner.

Agenda (checks set): 2025 published, 0 sessions on the ten topics (fair programme, KG PSP conference on civil protection, warning systems, strategic reserves and shelters; SIC2025 on autonomous ground vehicles and crisis management). 2027 not published.

Competitors (2025 exhibitors, `cbf7f42a`): **Skydio** ("Reprezentowane przez: "Uniforce" sp. z o.o. sp.k.", stand 5-C24), with Autel Robotics, Fotokite, Hoverfly, Atlas Aerospace and Reveal on the same Uniforce stand; DJI reseller INNPRO ("DJI ENTERPRISE", 5-B23; not our partner); Chasing Innovation (underwater drones, via Focus Nordic Polska).

Loader results: 1 new edition (2027); 2 editions dated; 1 detail; 1 cadence; 12 presences; 2 agenda checks. 0 skips.

## 2. NL Drone Dag (Drone Council NL and Ministerie van IenW), series `f6b49632` (irregular)

A Dutch-language drone day held inside a larger show: in 2024 inside Amsterdam Drone Week ("derde editie", so 2022 and 2023 were the first two, before scope); in 2026 inside Intertraffic Amsterdam (Intertraffic is "a biennial must attend event"; ADW now redirects to Intertraffic). **No 2025 edition found:** the archived ADW page has 2024 copies only, and no 2025 page names one. **Next edition not announced** (Intertraffic Amsterdam 2028 is 7 to 10 Mar 2028, but no page names an NL Drone Dag for it). Cadence left irregular.

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | 18 Apr 2024 (in app; "Ontdek op 18 April 2024") | Amsterdam (ADW) | ADW page (Wayback, 14 Apr 2024) `bc8747a3` (organiser "Amsterdam Drone Week (ADW)" added), ADW news (Wayback, Jul 2024) `7963faf2` |
| 2026 (in app) | 13 Mar 2026 | Amsterdam (Intertraffic) | programme (organiser's page text) `c477be56`, breakout ronde 1 `a0c83ca9`, breakout ronde 2 `cb13ac08`, plenary closing (rendered) `1b6b5995`, Drone Council NL `41a21248` (organiser "Drone Council NL" added) |

Our accounts (written kept, 2026): presenters Rijkswaterstaat (Ron Kolkman, plenary opening; Bregje van Beekvelt and Huib Kling, Drone2Go), Province of Noord-Holland (Jeroen Olthof, Richard Hermans), Safety Region Amsterdam-Amstelland (Jan van der Poel), Municipality of Amsterdam (Joshua Serrão, "City of Amsterdam"), Port of Rotterdam Authority (Niels Kalshoven, Head of Drone Innovation Program). The speakers were already appearances.
- Not loaded: politie, NVWA, Kustwacht and RWS in session C's description ("Operationele ervaringen van RWS, politie, NVWA, Kustwacht"): the session's subject, not named presenters. Ministerie van IenW (co-initiator, speakers Kees van der Burg, Jon Eikelenstam): no account. ANWB, NLR, CROW, TNO, GUTMA, Dutch Drone Delta: not accounts. Skeye (partner) is named on the Drone Council homepage in a news item, not at the event. Zaanstad (a past job in a bio). 2024: no names on the archived pages.
- No partner, priority partner or SSP account.

Agenda (sessions kept; checks set): 2026 now 4 drone sessions. Added: drones "NL Drone Dag - Breakout ronde 1 - Drones in de praktijk: van idee naar professionele operatie" (13 Mar, E104; Kevin Woensdregt ANWB, Joost Vreeken NLR, Niels Kalshoven Port of Rotterdam, Joshua Serrão City of Amsterdam, Jan van der Poel Veiligheidsregio Amsterdam-Amstelland; 3 linked to our accounts and contacts; the programme calls it "SESSIE B – DroneBoost in de praktijk") and drones "Plenaire afsluiting - Samen koers zetten …" (Koen De Vos, GUTMA). Sessions C and D were already in the app (their speakers were not re-added). Session A (manufacturing) and the mobility panel name no drones. 2024: not published (archived page has date and organisers only).

Competitors: none named.

Loader results: 2 details, 5 presences, 2 sessions, 6 speakers, 2 agenda checks. 0 skips.

## 3. Netzwerk Symposium BergRETTUNG (Österreichischer Bergrettungsdienst, with KFV and ÖKAS), series `a4200533` (annual, Semmering)

First edition 16 to 17 Jun 2023 (before scope); "Die jährliche Veranstaltung" (2024). Co-organiser KFV's press releases (KFV is "Co-Veranstalter") give the dates the ÖBRD pages leave out.

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2024 (2nd, new) | 14 to 15 Jun 2024 | Semmering (organiser added) | ÖBRD recap (saved through Wayback, Dec 2024) `200ae5ee`, KFV press release PDF `de9d7026`, KFV news `31935206`, OTS copy `322278a3` |
| 2025 (3rd, in app) | 24 to 25 Jun 2025 (added) | Semmering | ÖBRD recap `3cc90146`, KFV press release PDF `f4b3ed45`, OTS copy `2825a3b4` |
| 2026 (4th, new) | **year only**: no saved page states the days | Semmering (organiser added) | KFV recap (17 Jun 2026) `5370bf06`, Österreichische Höhlenrettung recap `def262a4` |

- The ÖBRD's own 2026 recap ("Rückblick: Netzwerksymposium Bergrettung 2026") did not answer from this network (timeout, then connection refused) and has no Wayback copy; its search snippet gives no dates. **For the owner:** set the 2026 days from that page when it answers.
- 2027 not announced. The 2024 website detail was not loaded (Wayback address only).

Our accounts (written kept):
- 2024: organiser Austrian Mountain Rescue; presenter Federal Ministry of the Interior (AT) (Dr. Franz Ruf, Generaldirektor für die öffentliche Sicherheit, "der die Veranstaltung eröffnete"; new contact and speaker appearance); delegation Federal Ministry of Defence (AT) ("das Österreichische Bundesheer").
- 2025: already in the app (organiser, BMI, ÖBFV, ÖRK, Federal Ministry of Defence).
- 2026: organiser Austrian Mountain Rescue; delegations Federal Ministry of the Interior (AT), Austrian Fire Brigades Association, Federal Ministry of Defence (AT) (KFV: "Fachgespräche mit Partnerorganisationen wie dem Bundesministerium für Inneres, … dem Österreichischen Bundesfeuerwehrverband, dem Bundesheer").
- Not loaded: Interior Minister Karner 2024 ("übermittelte Grußworte", not in person); quotes in press releases from ÖBRD, ÖRK, ÖKAS and KFV officials (quoted, not shown as speakers); Alpinpolizei, Höhlenrettung, Alpenverein, ÖAMTC, KFV, ÖKAS (no account). No partner, priority partner or SSP account (the "IDS" hit is a cookie banner).

Agenda (checks set): no programme published for any edition. 2025's press release lists "Drohneneinsatz" among the themes discussed, but no session is named, so no session row.

Competitors: none.

Loader results: 2 new editions (2024, 2026); 2 editions dated; 2 details; 1 cadence; 7 presences; 1 new contact, 1 appearance; 3 agenda checks. 0 skips on write (a first details dry run skipped 4 rows: values not inside the words, and a Wayback website; fixed).

## 4. SOBRA (Pomurski sejem with the Ministry of Defence; sejem-sobra.si), series `e06a41b4` (biennial, Gornja Radgona)

Slovenia's defence, security, protection and rescue fair, every two years since 2003 ("ŽE OD LETA 2003"; 2025 was the "10. jubilejni"). **No 2024 or 2026 edition.** The 2025 and 2027 editions and dates were already in the app; the 2023 edition (before scope) was left as it is.

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2025 (10th, in app) | 25 to 27 Sep 2025 | Gornja Radgona, Pomurski sejem | catalogue "Razstavljavci in razstavni program 2025" (organiser's PDF, 90 pages, saved in full with `pdf-save.mts`) `615da06f`; the first save of the same PDF (`34714e74`) held only the first 15 pages |
| 2027 (in app) | 30 Sep to 3 Oct 2027 (in app) | Gornja Radgona | 2027 leaflet `5dfd4d5e` (new; "od 30. septembra do 3. oktobra 2027"), exhibition programme `b4aee3da` |

Our accounts (written kept, 2025; from the catalogue's exhibitor list by stand): exhibitors Mountain Rescue Association of Slovenia (B/812), Firefighting Association of Slovenia (B/817), Slovenian Police (A/, "Ministrstvo za notranje zadeve Republike Slovenije, Policija"), Administration for Civil Protection and Disaster Relief (Z/1001), Ministry of Defence (SI) (A/, Direktorat za logistiko). Already in the app: Ministry of Defence organiser, Police, URSZR and GZS presenters, Ministry of the Interior exhibitor.
- Not loaded: Murska Sobota Police Directorate (Damir Ivančič and two colleagues sit on the programme board; that is not a role at the fair); Slovenian Armed Forces (no account); Red Cross Gornja Radgona, Slovenian diving, cave rescue and rescue-dog associations, Združenje slovenskih poklicnih gasilcev, PGD Gornja Radgona (no account); 2027 leaflet "Na sejmu tradicionalno sodelujejo …" (a general statement, not proof for 2027). The many foreign "Ministry of Defence / Interior" hits are the English names of the Slovenian bodies; "Civil Protection (BE/SM)", Most, Tábor, Martin, Svit are word matches.
- No partner, priority partner or SSP account. Security vendors on the list: Motorola Solutions and L3Harris (co-exhibitors of Kompas Telekomunikacije), Honeywell gas detectors (via Ziegler); none is our partner.

Agenda (session kept; check set): 2025 published, 1 drone session: drones, public_safety_drones "Brezpilotni zrakoplovi (droni) v gasilski službi" (27 Sep 2025, Dvorana 1; organiser Gasilska zveza Slovenije; no speakers named). The fair's intro names "umetna inteligenca, avtonomni sistemi" as themes, but no session title does. 2027: not published (check already in the app).

Competitors: none (no Skydio, BRINC, Flock Safety, Axon or DJI reseller in the catalogue).

Loader results: 5 presences, 1 session, 1 agenda check. 0 skips (one presence row, GZS as "organiser" of the drone session, was dropped before writing: the words did not name GZS and GZS is already a presenter).

## 5. Security Forum (Barcelona; organised by Cuadernos de Seguridad, Peldaño Media Group), series `dc28f25f` (annual)

Which "Security Forum": the series the app holds is the Barcelona congress and exhibition (securityforum.es), checked against the other forums in the app (Swiss Drone Security Forum, Black Sea and Balkans, Mostar, NCS4 Athletics); none was touched. 2024 was the 11th edition, 2025 the 12th. Organiser pages: Cuadernos de Seguridad (the organiser's own magazine; its site refuses plain fetches, so 2024 and 2025 pages were saved through Wayback). securityforum.es now sits behind a Cloudflare block from this network.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (11th, new) | 5 to 6 Jun 2024 | Barcelona, Palacio de Congresos de Barcelona (venue and organiser added) | dates announcement `c904dd1a`, programme article `ef2b8984`, recap `42727e32` |
| 2025 (12th, new) | 4 to 5 Jun 2025 | Barcelona, Las Drassanes Reials (venue and organiser added) | dates announcement `918bbc80`, Mossos d'Esquadra's own report `c9062739` |
| 2026 (in app) | 3 to 4 Jun 2026 | Barcelona, Drassanes Reials | home with programme `fd25d4d6` |

- 2027 not announced on any page found.

Our accounts (written kept):
- 2024 presenters: Mossos d'Esquadra (Tere Comellas, European projects), Civil Guard (Lt Col Moises Medina Morales, weapons and explosives), Ertzaintza (Hugo Carlos Prieto Adámez), National Police (Julio Camino Burguillos, "Los drones y la seguridad"), Catalonia Fire and Rescue Directorate (Carles Noguera; Joan Delort i Menal, Director General), Barcelona City Council (Sergeant Iván Guerrero, Guardia Urbana de Barcelona, body-worn cameras), Government of Catalonia (Lluís Dalmau, moderator).
- 2025: exhibitor Mossos d'Esquadra ("dispuso de un stand"); presenters Mossos d'Esquadra (Francesc Marsol), Ertzaintza (Francisco Llaneza), Civil Guard (Antonio Suárez), National Police (Manuel Yanguas) on the "Seguridad 360 grados" panel; sponsor Barcelona City Council ("colaboración especial del Ayuntamiento de Barcelona").
- 2026 presenters: Barcelona City Council (Pedro Velázquez, head of the Guàrdia Urbana), Ertzaintza (Aitor Ercilla), Civil Guard (Patrick Montes), National Police (José Alberto Sánchez), Mossos d'Esquadra (Mario Olivares). The speakers were already appearances.
- Guardia Urbana and Bombers de Barcelona are Barcelona City Council services; no separate accounts exist, so they sit on the council account. **For the owner:** split them out if you want separate accounts.
- **Priority partner Genetec, 2026:** presenter, with Jordi Charles ("Account Executive Iberia en Genetec") co-presenting Elecnor's session "Más allá de la vigilancia: el integrador de seguridad como socio tecnológico estratégico"; appearance linked to his existing Genetec contact (`load-partner-events.mts`).
- Not loaded: Elecnor Seguridad, Verkada, Honeywell, Vodafone, PETEC, Altona, RKL, Ajax Systems, AES, Tecnifuego, CBRE, Trablisa, Segurma (not SSP accounts or partners we hold; "Honeywell" is a vendor row, not ours); museums, shopping centres, LaLiga. The 2026 brand list ("Descubre las marcas") could not be saved (Cloudflare block): **exhibitors not proven** for any edition.

Agenda (sessions kept; checks set):
- 2024 published, 2 drone sessions (Expert Panel, 5 Jun): drones, public_safety_drones, security_drones "Los drones y la seguridad." (Julio Camino Burguillos, Policía Nacional; linked to our account) and drones, security_drones "Seguridad Privada en el cielo: Explorando el potencial de los Drones." (Francisco Martínez, ACAES).
- 2025: programme not saved (only the Mossos report, which names panels and a video-evidence talk), so **no agenda check set** (the loader skips an unread programme).
- 2026: 1 drone session already in the app (Squadrone). Not tagged: Verkada "Seguridad física impulsada por IA" and the Mossos LECTIO number-plate reader network (no video or analytics words in the titles), PETEC image verification in CCTV (no AI words), "ALTONA, cumplimiento inteligente dentro del perímetro seguro" (compliance, not a physical perimeter).

Competitors: none named (no Skydio, BRINC, Flock Safety, Axon or DJI reseller).

Loader results: 2 new editions (2024, 2025) with dates; 4 details; 19 presences + 1 partner presence; 1 partner appearance; 2 sessions, 2 speakers; 1 agenda check. 0 skips.

## 6. Sicherheitstag Liechtenstein (Triesen), series `cccc07e2`

A public open day of Liechtenstein's emergency services ("Unter dem Motto «Wir schützen Liechtenstein» präsentieren sich die Blaulichtorganisationen"), 26 Sep 2026, 13.00 to 19.00, Swarovski-Areal, Triesen; 14 organisations took part (Landesspiegel). **Looks like a one-off so far:** no page names an earlier edition (2022 to 2025) or a next one, and no page states a cadence. No editions were invented. **For the owner:** the series cadence "annual" in the app has no page behind it; set it to one-off or irregular if that fits. The organiser is not named on any saved page (the National Police release only announces it), so no organiser or venue detail was loaded.

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 26 Sep 2026 (in app) | Triesen | National Police release (publisher's data feed) `e078f931`, Rettungshunde Liechtenstein recap `8bd8e13e`, Landesspiegel `f4bcc703`, Bodensee-Feuerwehrbund listing `7bf1e1ed` |

Our accounts: all five already in the app (National Police of Liechtenstein, Liechtenstein Mountain Rescue and Water Rescue presenters; Liechtenstein Red Cross and Rescue Dogs exhibitors); the matcher with `--all` found no other account. Not loaded: the fire brigade behind the Bodensee-Feuerwehrbund post (the page does not name which brigade; Vaduz and Triesen brigades are accounts, but neither is named), "Feuerwehr" and "Jugendfeuerwehr" (no brigade named), Grosstierrettungsdienst (no account), Gesellschaftsminister Emanuel Schädler (visitor). No partner or SSP account.

Agenda (check set): 2026 published with 0 sessions on the ten topics (stations and demonstrations only).

Competitors: none.

Loader results: 1 agenda check. 0 skips.

## Priority partners checked by name (all six series)

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: only Genetec, at Security Forum 2026 (loaded). Partners DJI and Unitree hit at KIELCE IFRE-EXPO 2025 are the Polish distributor INNPRO's stand (not loaded). Competitor names (Skydio, BRINC, Flock Safety, Axon, Autel) appear only in the IFRE-EXPO 2025 exhibitor list.

## Not proven (summary)

- KIELCE IFRE-EXPO: 2025 venue detail (footer only).
- NL Drone Dag: a 2025 edition and the next edition; 2024 programme (not archived).
- Netzwerk Symposium BergRETTUNG: 2026 days (organiser's recap page unreachable, no Wayback copy); programmes for all editions (none published); 2027.
- SOBRA: nothing open (biennial, no 2024 or 2026).
- Security Forum: exhibitors and sponsors for every edition (brand list behind a Cloudflare block); 2025 programme (only the Mossos report saved); 2027 dates.
- Sicherheitstag Liechtenstein: organiser, venue detail, any other edition.

## Progress log

- Batch started; app state read.
- KIELCE IFRE-EXPO done.
- NL Drone Dag done.
- Network dropped (24 Nov); resumed, the app state checked: IFRE and NL Drone Dag rows complete, nothing half-written.
- Netzwerk Symposium BergRETTUNG done.
- SOBRA done.
- Security Forum done.
- Sicherheitstag Liechtenstein done; batch complete, QUEUE marked done.
