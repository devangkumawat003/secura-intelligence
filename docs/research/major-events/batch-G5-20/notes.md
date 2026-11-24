# Major events batch G5-20, 24 Nov 2026

Series (already in the app, list.md group 5): Fuerteventura Drone Summit, LAT-dagene (now Luftambulansedagene), Mezinárodní konference městských policií, Nacionalna konferenca o varnosti v lokalnih skupnostih, Národné fórum o C-UAS, obrane a ochrane štátnych hraníc, Ochrana obyvatelstva. Method: `G5-BRIEF.md` and `BRIEF.md`; matcher run with `--all`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders wrote quote-checked presences, appearances and sessions kept.

Files: `app-before.txt` and `app-before-pages.txt` (state before), `app-after.txt` (state after), `search-01.txt`, pick lists `picks-*.tsv` and save logs `save-*.txt`, matcher output `match-*.txt|json`, page texts in `text/`, loader inputs and logs in `load/` (`g520-details`, `g520-details-2`, `g520-dates`, `g520-rename`, `g520-events`, `g520-sessions`, `g520-agenda`, each with `-dry.txt` and `-write.txt`). Read-only helpers: `scripts/research/_tmp_g520_*.mts`.

Loader totals: 6 new editions (Luftambulansedagene 2024, 2026, 2027; Mezinárodní konference městských policií 2024, 2026; Nacionalna konferenca 2024), 40 details, 5 date and city sets, 1 series rename, 64 presences, 1 contact linked with a job, 1 appearance, 14 sessions with 18 speakers, 12 agenda checks. 0 skips on write. Every edition joined its own series (checked after the writes; one series, MKMP 2026, got its edition from a press page; no new series).

## 1. Fuerteventura Drone Summit (ES; Cabildo de Fuerteventura), series `af26aed3`

The organiser calls 2026 the first edition: "Bienvenidos a la primera edición", "El Summit se plantea como edición piloto" (`ab61c73c`), "la primera edición del Fuerteventura Drone Summit" (Cabildo news `9b3e651b`). **No 2024 or 2025 edition; no 2027 edition announced.** Cadence left as annual in the app (no page proves annual or one-off; owner to decide).

- 2026 (in app): 8 Oct 2026, Puerto del Rosario, Auditorio Insular. Added organiser "Cabildo de Fuerteventura" (`9b3e651b`) and end date. Post-event news `784bc08a` saved.
- Our accounts: presenter Puerto del Rosario City Council (new; "Alcalde de Puerto del Rosario. Apertura institucional. Ayuntamiento de Puerto del Rosario"); Pájara City Council presenter was already in the app. Not loaded: Policía Local de La Oliva (UDRON), Cabildo de Fuerteventura, Aeropuerto de Fuerteventura (no accounts). No partner, priority partner or SSP account. Exhibitors (AL-TOP, Soléctica, Agro Dron Canarias, AD3D, SkyCan Motion) are not ours.
- Sessions (7, all drones): "Drones de rescate y sistemas anti-UAS" (drones, public_safety_drones, counter_drone; Xavier Jardi Dalmau); "Drones, control aéreo y seguridad en el entorno aeroportuario" (control tower staff); "Fuerteventura, enclave estratégico de las aeronaves no tripuladas" (Parque Tecnológico); "Del aficionado al piloto profesional"; "Vigilancia ciudadana con medios aéreos" (public_safety_drones; Alejandro García Baldeón, Policía Local de La Oliva UAS unit); "Unidad de drones. Vigilancia de playas." (public_safety_drones; Policía Local de Pájara); "Soluciones UAS más allá del vuelo" (drones, security_drones; AL-TOP, Drone Showcase). Agenda check: published, 7.
- **For the owner:** the 2026 appearances of David de Vera and Lola García have as proof the Cabildo page on Aerial Cities 2026 (`99792b26`, 4 to 5 Nov 2026, Palacio de Formación y Congresos), a different event. Both also open the summit on the summit page, so the rows are true, but their proof page is the wrong event. Left as is (no direct table edits).
- Competitors: none named.

## 2. Luftambulansedagene (NO; Luftambulansetjenesten HF), series `39aff9fe`, renamed from "LAT-dagene"

**Renamed** with `rename_event_series` (`_tmp_g520_rename.mts`, page `ec000056`): "LAT" is the organiser's short name, and every organiser news page calls the yearly conference "Luftambulansedagene". "LAT-dagene" stays as an alias (the 2024 and 2025 programmes use it). Held with a local hospital trust, a different city each year.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 14 to 15 Feb 2024 | Tromsø, Scandic Ishavshotell (organiser, venue, website added) | news `eed256e1`, programme (docx) `7eecd814` |
| 2025 (in app) | 12 to 13 Feb 2025 | Stavanger, Clarion Hotel Energy | news `ea1e0948`, programme PDF `c630b191` |
| 2026 (new) | 18 to 19 Mar 2026 | Oslo, Radisson Blu Plaza (organiser, venue, website added) | news and programme `572f65d2`, save-the-date `5b06984b` |
| 2027 (new) | 1 Jun 2027 | Bodø (website added; held the day before the new Nordic Air Ambulance Conference, NAAC, 2 to 3 Jun 2027 at Scandic Havet) | NAAC notice `ec000056` |

Our accounts (written kept):
- 2024: organiser National Air Ambulance Service (programme committee); presenters University Hospital of North Norway, JRCC Norway (Ståle Jamtli), Norwegian Air Ambulance Foundation, Oslo University Hospital (AMK Oslo), Finnmark Hospital Trust.
- 2025: organiser National Air Ambulance Service (programme committee "fra LAT HF"); presenters JRCC Norway (Jon Halvorsen), Norwegian Air Ambulance Foundation, Norwegian Armed Forces (Forsvarets sanitet), St. Olav's Hospital.
- 2026: organisers National Air Ambulance Service and Oslo University Hospital; presenters **Oslo Police District** (Jørgen Lunde Ronge, "Operativ leder for dronetjenesten"; existing contact, job added, panellist appearance), Avinor, JRCC Norway, Norwegian Alpine Rescue Groups, University Hospital of North Norway.
- 2027: organiser National Air Ambulance Service.
- Not loaded: Luftfartstilsynet, Helsedirektoratet, NKOM, Stavanger, Ahus and Haukeland hospitals, Helse Møre og Romsdal (no accounts); Norsk Luftambulanse AS, Avincis and NLA Helikopter (operators, not ours); 2025 "OUS" speaker (abbreviation only); "Forsvaret" matched Danish Defence (namesake). No partner, priority partner or SSP account.
- Sessions: 2026 drones "Paneldebatt: Hvordan takler vi de nye utfordringene med dronene?" (19 Mar; Luftfartstilsynet, NLA Helikopter, Avincis, Oslo Police District; moderator Arild Nyheim, LAT HF). GPS jamming sessions are not on the ten topics. Agenda checks: 2024 published 0, 2025 published 0, 2026 published 1, 2027 not published.
- Competitors: none.

## 3. Mezinárodní konference městských policií (CZ; Městská policie Český Těšín), series `9e9ba604`

The 2025 edition is "II." and the 2026 press calls it "III." The 2024 organiser page says "proběhne Mezinárodní konference městských policií v Českém Těšíně" with no number; it is the first by the count.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 23 to 25 Oct 2024 | Český Těšín, KaSS Střelnice (organiser and venue added) | organiser page (Wayback, 5 May 2025) `b816ca6b`, programme PDF `9096227d` |
| 2025 (in app) | 10 to 12 Sep 2025 | Český Těšín, Střelnice (venue added) | `bcee3910`, report PDF `03c6c1f7`, MV ČR notice `a1615cc6` |
| 2026 (new, year only) | **dates not proven** (press: 30 Sep to 2 Oct 2026) | Český Těšín | press `a4f6beb4` (deník, Wayback), `62e8e551` |

- tesin.cz refuses connections from this network and has no Wayback copy of its 2026 page, so the 2026 dates are not set (manual-sources.md).
- Our accounts (written kept):
  - 2024: organiser Český Těšín; sponsors (patronage) Ministry of the Interior (CZ), Ministry of Interior of the Slovak Republic, Ministry of the Interior and Administration (PL), Moravian-Silesian Region; presenters Ministry of the Interior (CZ) (crime prevention department), Ministry of the Interior and Administration (PL), Moravian-Silesian Region Regional Police Directorate (cybercrime), Ministry of Interior of the Slovak Republic (cyber security).
  - 2025: presenter Ministry of the Interior (CZ) (crime prevention department, Bezpečné město programme), delegation Ministry of Interior of the Slovak Republic (awards). Police of the Czech Republic, Český Těšín, MSK EMS and MSK fire rows were already there.
  - 2026: presenters Police of the Czech Republic (memorandum with the municipal police association; police president Martin Vondrášek), Moravian-Silesian Region Regional Police Directorate (Tomáš Kužel), Moravian-Silesian Region EMS (first aid team), Český Těšín (mayor).
- Not loaded: "Axis" (a vendor account, not a target) speaking in 2024; VERA spol. s r.o. (general partner), ATS-Telcom, ThermVisia, RAPIER, MBI, TRIVIS: not ours; Straż Miejska Cieszyn and Warszawa, ZNOMP SR, SOMP ČR (no accounts). The 2025 partner list is logos only. No partner, priority partner or SSP account.
- Agenda: 2024 published, 0 (CCTV, night-vision cameras and dispatch talks have no AI analytics or remote monitoring words). 2025 and 2026 programmes not saved; no check set.
- Competitors: none.

## 4. Nacionalna konferenca o varnosti v lokalnih skupnostih (SI; Fakulteta za varnostne vede UM), series `fb3b7364`

Yearly since 2015, a different host municipality each year (10th 2024, 11th 2025, 12th 2026). No 2027 edition announced.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new, 10th) | 20 Nov 2024 | Kočevje, Kulturni center Kočevje (organiser, venue, website added) | event page `28c98d46`, programme `3fd58bfc` |
| 2025 (in app, 11th) | 25 Nov 2025 | Maribor, Dvorana Vladimirja Bračiča, Rektorat UM (venue, organiser, website added) | programme `2ce6b42f` |
| 2026 (in app, 12th) | 29 Sep 2026 | Slovenj Gradec, Kulturni dom (venue, organiser, website added) | programme `a9822455` |

- The 2024 edition was added with the page's declined form "Nacionalno konferenco o varnosti v lokalnih skupnostih" (the nominative is only in the page title); it joined the right series.
- Our accounts (written kept): 2024 organiser Municipality of Kočevje, sponsor and presenter Slovenian Police (general director), presenter Ministry of the Interior (SI) (minister); 2025 sponsor and presenter Slovenian Police, presenter Ministry of the Interior (SI); 2026 organiser and presenter Slovenian Police, presenter Ministry of the Interior (SI) (Franc Kangler). Existing Maribor, Maribor Police Directorate and Slovenj Gradec rows kept.
- Not loaded: "poveljnik Civilne zaščite Republike Slovenije" (2025): the Civil Protection commander, not named as the Administration for Civil Protection and Disaster Relief; Skupnost občin Slovenije, ARIS (no accounts). No partner, priority partner or SSP account.
- Agenda: 2024, 2025 and 2026 published, 0 sessions on the ten topics (the 2026 check was "not published"; the programme is now on fvv.um.si).
- Competitors: none.

## 5. Národné fórum o C-UAS, obrane a ochrane štátnych hraníc (SK), series `926de213` (one-off in the app)

- 2026 (in app): 20 to 21 Apr 2026, Častá-Papiernička. Added start and end date and organiser "Ministerstvo obrany SR" from the Ministry of the Interior's release (`1995fb42`, co-organiser). The aim was "stabilnú odbornú platformu", but no further edition is announced, so it stays one-off.
- Our accounts (written kept): presenters Ministry of Defence of the Slovak Republic (state secretary Igor Melicher; TASR `a24794f6`) and Ministry of Interior of the Slovak Republic (minister Šutaj Eštok). Existing organiser, ZVJS delegation and Police Force rows kept.
- Not proven: venue (only on ZVJS and press pages); organiser conflict (ZVJS says Akadémia Policajného zboru under the Minister of Defence's patronage); programme (closed forum, none published; agenda check unchanged). Úrad vojenského letectva (Nofal Kattan) is part of the Ministry of Defence (no separate account).
- Competitors: none named.

## 6. Ochrana obyvatelstva (CZ; FBI VŠB-TUO and SPBI with MV-GŘ HZS ČR), series `e1673af0`

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (XXII, in app with no dates) | 31 Jan to 1 Feb 2024 (dates set) | Ostrava, Aula VŠB-TUO (venue added) | invitation `97f8c9c8`, SH ČMS report `1109f5d2` |
| 2025 (XXIII) | 5 to 6 Feb 2025 | Aula VŠB-TUO (venue added) | invitation `b710f88b`, programme `a33880ef` |
| 2026 (XXIV) | 4 to 5 Feb 2026 | Aula VŠB-TUO (venue added) | invitation `d9fe5ca9`, programme `985c060c` |
| 2027 (XXV) | 3 to 4 Feb 2027 | Aula VŠB-TUO (venue added) | invitation `a67625b7` |

Our accounts (written kept):
- 2024: organiser Fire Rescue Service of the Czech Republic (MV-GŘ HZS ČR co-organiser); sponsor (patron) Moravian-Silesian Region; presenters Fire Rescue Service of the Czech Republic (Daniel Miklós), Moravian-Silesian Region Fire Rescue Service, South Moravian Region Fire Rescue Service (SH ČMS report).
- 2025: organiser Fire Rescue Service of the Czech Republic; presenters Fire Rescue Service of the Czech Republic, Moravian-Silesian Region (governor), Moravian-Silesian Region Fire Rescue Service, Olomouc Region Fire Rescue Service, Ministry of the Interior and Administration (PL). Hradec Králové Region delegation already there.
- 2026: organiser Fire Rescue Service of the Czech Republic; sponsor Moravian-Silesian Region; presenters Ministry of Defence (CZ), Police of the Czech Republic (Policejní prezidium), Ministry of the Interior (CZ), Moravian-Silesian Region Fire Rescue Service.
- Not loaded: ČHMÚ, NÚKIB, Správa státních hmotných rezerv, Police Academy CZ, Ministry of Industry and Trade (no accounts); Stäubli, JaP-Jacina, Colsys, Herbai (vendors, not ours); generic hits Ostrava, Košice, Milan, Martin, Piešťany, Frýdek-Místek (place and first names). Sponsor and partner lists are logos only. No partner, priority partner or SSP account.

Agenda (sessions kept):
- 2025 (5, perimeter_critical_infrastructure): the critical infrastructure resilience bill (David Patrman, HZS ČR, linked to our account), critical infrastructure at the Ministry of Industry and Trade, "Kritická infrastruktura a její ochrana", the cyber security act and critical infrastructure (NÚKIB), private security services for critical infrastructure (ČVUT).
- 2026 (1, perimeter_critical_infrastructure): "Vyhláška k zákonu o kritické infrastruktuře" (David Patrman).
- Checks: 2024 published 0 (block titles only), 2025 published 0 drone, 2026 published 0 drone; 2027 check unchanged (sections only).
- Competitors: none.

## Priority partners checked by name (all six series)

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none on any saved page (grep hits were the words "protección" and "protected"). No Skydio, BRINC, Flock Safety, Axon, DJI, Autel or Parrot on any page.

## Not proven (summary; details in `docs/research/partners/manual-sources.md`)

- Fuerteventura: no next edition; cadence (pilot edition).
- Mezinárodní konference městských policií: 2026 dates (tesin.cz unreachable, no Wayback copy); 2025 and 2026 programmes; 2025 partners (logos only).
- Národné fórum o C-UAS: venue, organiser conflict, programme.
- Ochrana obyvatelstva: sponsors and partners (logos only); 2027 patrons PDF not saveable (the invitation names them).
- Luftambulansedagene: 2027 venue (Scandic Havet is the NAAC venue; the page does not give one for Luftambulansedagene).
