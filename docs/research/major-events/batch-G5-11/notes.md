# Major events batch G5-11, 23 Nov 2026

Series (already in the app, list.md group 5a): Framtidens skadeplats, Harjumaa Omavalitsuspäev, IDET, III Congreso Andaluz de Drones en Operaciones Policiales, Kongres Obrony Cywilnej, North America/Europe Airport Issues Conference. Method: `docs/research/major-events/BRIEF.md` and `G5-BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The matcher ran with `--all` (every account, any tier).

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt` and `app-before-pages.txt`.

## 1. Framtidens skadeplats (CARER, Linköping University), series `d8488f6c` (annual on paper, not held 2024 or 2025)

In the app before: 2026 (7 May 2026, Linköping; 2 exhibitor presences, 6 appearances, 2 drone sessions, agenda check).

- **No 2024 or 2025 edition.** The organiser's conference page still showed "Framtidens skadeplats 2023 … 20 april 2023" in a Wayback copy of 9 Dec 2025 (`4df7adde`); the next version of the page is 2026 (`9867377c`, Wayback 13 Aug 2026; live `3d945e96`). The proceedings site lists 2023 as its last issue. MSB's fact sheet says it ran yearly within the research programme, but no 2024 or 2025 conference is on any organiser page. Not added.
- No 2027 edition announced (live page, 23 Nov 2026, still 2026).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 7 May 2026 | Linköping, Katastrofmedicinskt centrum (KMC) (venue and organiser CARER added) | programme `3d945e96`, recap `84a98f6c` |

Our accounts (written kept): 2026 presenters Storgöteborg Rescue Service (Christian Carlsson, exoskeleton pilot), Swedish Civil Defence Agency (keynote Marcus Vilhelmsson), Swedish Police Authority (Polisens drönargrupp, Rickard Nyrén and Peter Holmstedt; Marcus Grahn; Erik Nord). All speakers were already appearances. Exhibitors: the page links only practical information for exhibitors; the recap names only Försvarsmakten/Hemvärnet (already in the app). **Exhibitor list not proven.** No partner, priority partner or SSP account. Matcher hits Danish Defence, Norwegian Armed Forces ("försvaret"), Martin, Stod: namesakes.

Agenda: unchanged (2 drone sessions already in the app: Track C "Räddningsrobotik och RUHB", Track B "Obemannat flyg"). "Elektronisk nos" (AI odour sensing) has no video words.

Competitors: none.

Loader results: 3 presences, 2 details. 0 skips.

## 2. Harjumaa Omavalitsuspäev (Harjumaa Omavalitsuste Liit, HOL, with Tallinn University, MTÜ Polis and the host municipality), series `a3d4e8e2` (annual, moves town)

In the app before: 2025 (no dates; 10 appearances from the elvl.ee programme), 2026 (start 30 Oct 2026 only). Numbered editions: IV 2024 Kiili, V 2025 Anija, VI 2026 Maardu. No VII (2027) host or date announced on hol.ee (23 Nov 2026).

| Edition | Dates | Place, venue | Pages |
| --- | --- | --- | --- |
| 2024 (IV, new) | 25 Oct 2024 | Kiili, Kiili Gümnaasium | HOL news `6bc415f7`, programme (elvl.ee) `3d40780f`, ELVL news `f43f4ce7` |
| 2025 (V) | 26 Sep 2025 (dates added) | Anija, Anija mõis (venue added) | HOL calendar `64dace9f`, programme (elvl.ee, in app) `8ae05884` |
| 2026 (VI) | 30 Oct 2026 (end added) | Maardu, Muuga sadama peahoone (venue, organiser HOL added) | HOL news `c320cbd7` (in app), Maardu city `db04f8a3`, Tallinn University recap `940ad0cc` |

- Organiser HOL could be added only for 2026: the 2024 and 2025 pages write it only in the genitive ("Harjumaa Omavalitsuste Liidu tegevdirektor"), which the detail checker does not accept.
- **For the owner:** the 2025 edition carries a website detail pointing at hol.ee from the 2026 news page (`c320cbd7`, earlier run); the right 2025 page (`64dace9f`) is now also stored as its website.

Our accounts (written kept):
- 2024: presenters Kiili Rural Municipality (Aimur Liiva, Kiili vallavanem; host: "Harjumaa IV Omavalitsuspäeva korraldab Kiili vald" is the page title only, so loaded as presenter) and Tallinn City (Kristjan Järvan, Tallinna abilinnapea). 2 new contacts, 2 appearances.
- 2025: presenters Anija Rural Municipality (Riivo Noor), Tallinn Municipal Police Department (Margo Irve), Ministry of the Interior of Estonia (Igor Taro, siseminister; Tarmo Miilits), Estonian Rescue Board (Marko Rüü, Reili Uueküla, Priit Janno), Estonian Academy of Security Sciences (Tauno Suurkivi). New contacts Priit Janno and Tauno Suurkivi with appearances; the others were already appearances.
- 2026: organiser and presenter Maardu City (Aurika Sin-Kerra, panel), presenter Tallinn City (Riina Solman, Tallinna abilinnapea; new contact, panellist).
- The matcher read only Tallinn City, Maardu City and the Academy (Estonian case endings hide the rest); the other rows were found by reading the programmes against the Estonian account list. Jõelähtme and Saku municipalities appear only through the HOL chair's title (he speaks for HOL): not loaded. No partner, priority partner or SSP account.

Agenda (checks set, all published with 0 sessions on the ten topics): 2024 mobility and public transport; 2025 crisis preparedness and civil protection (no drone words); 2026 health promotion (recap read; the programme file linked "SIIN" was not saved).

Competitors: none.

Loader results: 1 new edition (2024), 3 date rows, 6 details, 5 new contacts, 5 appearances, 10 presences, 3 agenda checks. 1 presence skip on dry run (Kiili organiser words were the page title), fixed as presenter; 2 organiser details skipped (genitive), dropped.

## 3. IDET (Veletrhy Brno, bvv.cz), series `55a5c3d8` (biennial, odd years)

In the app before: 2023 (no dates, before scope; left as is), 2025 (28 to 30 May 2025; 6 exhibitor presences from a ČTK news page; agenda "not published as sessions"), 2027 (26 to 28 May 2027, organiser Veletrhy Brno; agenda "themes only"). Biennial, so **no 2024 or 2026 edition**. IDET runs together with PYROS (fire and rescue) and ISET (security technology); neither is a series in the app, and the organiser's exhibitor list covers all three fairs together.

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2025 (in app) | 28 to 30 May 2025 | Brno | organiser's list of registered companies, 9 Apr 2025 (484 names) `a1896d88`, programme page `37e4ad80` |
| 2027 (in app) | 26 to 28 May 2027 | Brno | bvv.cz/idet `33bcd36d`, `06337cac`; no exhibitor list or programme yet |

Our accounts (written kept): 2025 exhibitor Ministry of Defence of the Slovak Republic ("Ministerstvo obrany Slovenskej republiky"). The organiser's list also names Ministry of Defence (CZ), Police of the Czech Republic, Prison Service of the Czech Republic and the City of Brno ("Statutární město Brno"); all four were already exhibitors on the 2025 edition from the news page, so no second row was added. Not loaded: Honeywell and Siemens (vendor records in the app, not DFR, SSP or partner accounts; the list names Honeywell Aerospace, Honeywell International s.r.o. and Siemens s.r.o.); Správa státních hmotných rezerv, Sdružení hasičů Čech, Moravy a Slezska, a Slovak volunteer fire brigade (no account). Matcher hits Army, Aura, Aš, Čáslav, Kielce, Martin, Pardubice, Polička, Zlín: company names (namesakes). No partner, priority partner or SSP account.

Agenda (2025 check updated: published, 0 sessions on the ten topics): conference titles are Swords of Iron technology (invited guests), Defending Europe Together, 3D printing in the arms industry, ICMT 2025, Defence and Strategy 2025; no drone or other topic words in the titles. 2027: no programme yet (check already in the app).

Competitors: none of Skydio, BRINC, Flock Safety or a DJI reseller. "AXON' Kábelgyártó Kft." (HU) is a cable maker, not Axon. Drone and counter-drone firms on the list: TRL Drones, LPP Unmanned Systems, UAVSAVE, NEEDRONIX, EW Drone Passion, Aeronautics, AeroVironment, Echodyne, Argus Interception.

Loader results: 1 presence, 1 agenda check. 0 skips. (Venue not added: the organiser's pages do not name the exhibition centre in words.)

## 4. III Congreso Andaluz de Drones en Operaciones Policiales (CADOP; Asociación de Unidades Aéreas de Seguridad de Andalucía, UAS Andalucía, with the host town), series `60c8edc1` (annual, numbered, moves town)

**The series name is one edition's name.** CADOP is numbered per year: I in Benalmádena "hace tres años" (2022), II Isla Cristina 22 to 24 Sep 2023, III Mojácar 2024, IV San Juan de Aznalfarache 2025 (recap `0f650e26`: "recoge el testigo de Isla Cristina Huelva, que acogió la segunda edición de este evento que se inauguro por primera vez en la localidad malagueña de Benalmádena hace tres años"). I and II are before scope and were not added. **No V (2026) edition** on uasandalucia.es (newest post 9 Oct 2025; searches for "CADOP 2026" found nothing). **For the owner:** rename the series to "Congreso Andaluz de Drones en Operaciones Policiales (CADOP)"; not renamed here.

| Edition | Dates | Town, venue | Pages |
| --- | --- | --- | --- |
| 2024 (III, in app) | 22 to 24 Nov 2024 | Mojácar, Hotel Servigroup Marina Playa (venue added) | announcement `229837b7`, recap `0f650e26` |
| 2025 (IV, in app) | 21 to 23 Nov 2025 | San Juan de Aznalfarache, Teatro Romero San Juan (venue, organiser UAS Andalucía added) | announcement `ab052de7` (new), speakers `a8416e1c`, Europa Press `959f1a0a` |

Our accounts (written kept):
- 2024: presenters Civil Guard (Antonio Conde), Madrid City Council (Juan Fernando Fernández, Unidad Aérea de Madrid), Granada City Council (Jorge Bolívar, Grupo Halcón), Isla Cristina City Council (Jesús Lima López, Unidad Hermes); delegation National Police ("más de 70 miembros de Policía Local, Policía Nacional, Guardia Civil y Policía Portuaria"); sponsor Regional Government of Andalusia ("respaldado … por la IESPA … de la Junta de Andalucía").
- 2025: organiser San Juan de Aznalfarache City Council; presenters National Police (Francisco Seda Lopez), Isla Cristina City Council and Granada City Council (police drone unit pilots). The speakers were already appearances.
- Not loaded: the Mojácar town council (organiser 2024; no account), ENAIRE, INTA/CEUS, Aena (mentioned only as ENAIRE's network), AEPORSE, UNIJEPOL, ASEMERPAS, eyesCloud3D. **DJI** (a partner record) is named only as the maker in ACRE's talk: per the rule, a distributor showing DJI is the distributor, not DJI. No SSP or priority partner.

Agenda (sessions kept; checks set): 2024 published, 5 sessions: "Cop ENAIRE" (drones, public_safety_drones), "UNIJEPOL-AEPORSE" (RD 517/2024 NO EASA; Madrid and Civil Guard speakers), "ACRE Surveying Solutions" (drones, docked_drones, counter_drone: "DJI Dock 2" and "detección e inhibición de drones-UAS"), "Jorge Bolívar UAS Halcón (Granada)" (traffic drones), "FORMADRON". The 2024 titles are the organiser's own photo captions in the recap (the provisional programme was an image). 2025 published, 3 sessions: "Busqueda de personas desparecidascon UAS" (in app), "Seguridad Aérea y Protección C-UAS en la Policía Nacional" (counter_drone), "Pilotos UAVs -Unidad de drones Policiales". 12 speakers, 7 linked to our accounts.

Competitors: **ACRE Surveying Solutions (Grupo ACRE), a DJI reseller** (not our partner): instructors and talk in 2024 showing the DJI catalogue including DJI Dock 2; speakers César Martínez and Tania Méndez in 2025 ("especializada en tecnología DJI").

Loader results: 10 presences, 3 details, 7 sessions with 12 speakers, 2 agenda checks. 1 detail dropped on dry run (the 2025 website was a news address). 0 skips on write.

## 5. Kongres Obrony Cywilnej (KOC; Zarząd Targów Warszawskich S.A., ztw.pl), series `384959bd` (annual, Warsaw, March)

In the app before: 2025 (13 Mar 2025; 1 panellist and 5 attendee appearances), 2026 (12 Mar 2026; State Fire Service HQ presence; agenda "no programme saved"). First edition 2025 (ZBiAM recap `a06e5db4`: "Była to druga edycja kongresu, którego pierwsza odsłona miała miejsce w 2025 r."; BiRM `a994a8ff`: "pierwsze tego typu spotkanie w Polsce"), so **no 2024 edition**.

**Not the same event:** "II Ogólnopolski Kongres i Forum Samorządowe ‘Bezpieczna Polska i Obywatele. Nowy System Obrony Cywilnej w Polsce’" (Kraków, ICE, 25 to 26 May 2026; kongresoc.pl, Bądź Gotów) is a different congress by another organiser. Not researched or loaded here.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (I, in app) | 13 Mar 2025 | Warszawa (venue not on the saved pages) | ZTW announcement `1cea2dc4`, BiRM recap `a994a8ff`, Warmian-Masurian Voivodeship Office `b8ddf9c6` |
| 2026 (II, in app) | 12 Mar 2026 | Warszawa, Novotel Airport (venue and organiser added) | ZTW patron posts `ce902bca`, `7f8818a1`, `a6d279f7`, `c0b8fbc7`; ZBiAM recap `a06e5db4`; KG PSP `c2872758`; ZMP `f58a1b57` |
| 2027 (III, new) | 4 Mar 2027 | Warszawa | ZTW home page, rendered `5595d416` ("KONGRES OBRONY CYWILNEJ04.03.2027"); event site koc.ztw.pl is a placeholder |

Our accounts (written kept):
- 2025: sponsor (honorary patron) and delegation Ministry of the Interior and Administration; delegations City of Warsaw (Tomasz Mencina), Subcarpathian Voivodeship Office (Teresa Kubas-Hul), Podlaskie Voivodeship Office (Jacek Brzozowski); presenter Warmian-Masurian Voivodeship Office (Radosław Król, infrastructure panel).
- 2026: sponsor (honorary patron) and presenter Ministry of the Interior and Administration (Magdalena Roguska, Wiesław Leśniakiewicz); presenters State Fire Service Headquarters (Wojciech Kruczek), Police General Headquarters (Piotr Pogorzelski), Government Centre for Security (Zbigniew Muszyński), City of Warsaw (Tomasz Mencina, Piotr Szychowski), City of Sosnowiec (Arkadiusz Chęciński), Polish Medical Air Rescue (LPR) (Marcin Podgórski), Subcarpathian, Warmian-Masurian and Lublin Voivodeship Offices. 11 panellist appearances (5 new contacts: Muszyński, Chęciński, Podgórski, Wołoch, Szychowski).
- The matcher missed most of these (Polish case endings); they were read from the session lists against the Polish account list. Not loaded: Rządowa Agencja Rezerw Strategicznych (honorary patron 2026; no account), Koordynator Służb Specjalnych (a minister, no account), Związek Miast Polskich, Wojska Obrony Terytorialnej (no account), Orlen (no account), Ciechanów and Braniewo (only county accounts we hold, not the towns: namesakes). No partner, priority partner or SSP account. The 2025 ORLEN partner post saved as a footer only (`484f0f26`).

Agenda (checks set): 2025 published, 0 (four sessions, from the programme partner's recap). 2026 published, 1: counter_drone "Rola samorządów terytorialnych i NGO w systemie ochrony ludności" (12 Mar 2026; "samorządy, przedsiębiorstwa – w tym te kluczowe, a nawet cywilne lotniska, nie mogą dysponować systemami antydronowymi"; moderator Krzysztof Jaworski, ZTW; panellists Piotr Szychowski, Wojciech Wołoch). The organiser's own programme page is not online (koc.ztw.pl placeholder; Wayback offline during this batch).

Competitors: none. Exhibitors named in the 2026 recap: Concept Sp. z o.o. (ambulance), MPSO NASKPOL (PGZ); communications vendors on the panel: Motorola Solutions Polska, Visioncube. **Full exhibitor list not proven.**

Loader results: 1 new edition (2027) with date, 2 details, 5 new contacts, 11 appearances, 19 presences, 1 session with 3 speakers, 2 agenda checks. 0 skips. One save failed (strefaobrony.pl preview).

## 6. North America/Europe Airport Issues Conference (IAAE with AAAE; was "North America/Central Europe Airport Issues Conference"), series `a582d04c` (annual, moves city, October)

In the app before: 2026 (4 to 6 Oct 2026, Prague; Prague Airport organiser and sponsor, Dubrovnik Airport and Genetec sponsors; 11 appearances; 1 counter-drone session), 2027 (10 to 14 Oct 2027, Vienna; "32nd"). **Renamed:** until 2025 the show was the "North America/Central Europe Airport Issues Conference" (agenda title "U.S / Central Europe Aviation Issues Conference"). The two missing editions were added to this series by series id (`load-edition-details.mts`, create_edition), not by name matching. **For the owner:** add the old name as an alias of the series. The organiser's numbering is not consistent (2024 "27th" on the AAAE meetings page, "28th" on the HCAA page; 2025 "30th"); no number was stored.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 21 to 23 Oct 2024 | Athens, The Royal Olympics (venue, organiser IAAE added) | AAAE meetings list `3be0d6b1`, draft agenda (hosted by Athens Airport) `2d79629b`, HCAA release `1ed6f1d1` |
| 2025 (new) | 19 to 21 Oct 2025 | Warsaw, Sofitel Warsaw Victoria Hotel (venue, organiser AAAE/IAAE added) | AAAE news `2ef58382`, draft agenda (hosted by PPL S.A.) `b7821367` |
| 2026 (in app) | 4 to 6 Oct 2026 | Prague | `c7dd6f7b`, agenda `14b721ac` (AAAE's meetings list says "October 4-7, 2026"; the app keeps the event page's 4 to 6) |
| 2027 (in app) | 10 to 14 Oct 2027 | Vienna | `257076a9` |

- aaae.org/airportissues?year=2025 and ?year=2024 (`c58f6b3a`, `7c43bb04`) serve the 2027 text: not used as evidence.
- The presence loader's event mention for 2024 and 2025 was made on the 2026 organiser page (`c7dd6f7b`, which carries the series' current name); the presences themselves cite the 2024 and 2025 agendas.

Our accounts (written kept):
- 2024: presenters Poznań-Ławica Airport (Grzegorz Bykowski), Pula Airport (Nina Vojnić), Zadar Airport (Josip Klišmanić), Dubrovnik Airport (Tonci Peovic, consultant), Royal Schiphol Group (Guillaume Burghouwt, "Amsterdam Airport Schiphol", the group's airport).
- 2025: organisers Polish Airports State Enterprise (PPL) and Poznań-Ławica Airport ("Hosted by Polish Airports (PPL S.A.) and Poznań Airport"); presenters PPL (Łukasz Chaberski), Poznań-Ławica Airport, Dubrovnik Airport (Viktor Sober; also sponsor of the networking breakfast), Rzeszów-Jasionka Airport (Adam Hamryszczak), Swedavia (Jan Eklund).
- 2026 (added): presenters Vienna Airport (Susanne Ebm), Royal Schiphol Group (Marcel Stroop), Dubrovnik Airport (Viktor Šober), Bucharest Airports National Company (Maria Raluca Dutulescu), Cluj Avram Iancu International Airport (David Ciceo), Poznań-Ławica Airport (moderator), Prague Airport (Martin Kučera).
- Not loaded: names marked "invited" or "TBC" (Belgrade Airport 2024, Odesa, Lot); Athens International Airport, Heraklion, Fraport Regional Airports of Greece, Zagreb Airport, Keflavik/KADECO, Polish Air Navigation Services Agency, HCAA, Czech Ministry of Transport (no account; "Fraport" matched the Frankfurt operator, a different company); US airports and vendors. Matcher hits City of Poznań and City of Rzeszów (the airports, not the cities), Milestone ("milestone anniversary"), Navigate, CIS Security, Corps Security, Army, Most, Martin: namesakes.
- **Priority partner:** Genetec, 2026 sponsor of Session 2 (already in the app). No other partner or SSP account in 2024 or 2025.

Agenda (checks set): 2024 published, 0 (Session 8 Urban Air Mobility is eVTOL, Volocopter and FAA AAM; Session 7 is cyber and aviation security); 2025 published, 0; 2026 unchanged (1 session in the app: Session 2 "drone and UAS threats", counter_drone and security_drones). The 2026 AI sessions (workshop, Session 3 biometrics, Session 6 AI operations) have no video analytics words.

Competitors: none (no Skydio, BRINC, Flock Safety, Axon or DJI reseller).

Loader results: 2 new editions (2024, 2025) with dates and city, 4 details, 20 presences, 2 agenda checks. 0 skips.

## Priority partners checked by name (all six series)

Genetec (Airport Issues 2026, already in the app) is the only priority partner seen. Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems and Fusion Integrated Solutions are on no saved page of this batch (grep and the matcher; "milestone", "protec" and "AXON'" hits were ordinary words or other companies).

## Not proven (summary)

- Framtidens skadeplats: exhibitor list (not published); no 2024, 2025 or 2027 edition on the organiser's pages.
- Harjumaa Omavalitsuspäev: organiser detail for 2024 and 2025 (genitive only); 2026 programme file not saved; VII (2027) not announced.
- IDET: venue words; 2027 exhibitors and programme (not yet published).
- CADOP: I (2022) and II (2023) before scope; no V (2026) edition announced; 2024 programme was an image (titles from the recap captions).
- Kongres Obrony Cywilnej: 2025 venue; organiser's programme and exhibitor list (koc.ztw.pl placeholder, Wayback offline); 2025 ORLEN partner text.
- Airport Issues: exhibitors and sponsors list beyond the agendas' "Sponsored by" lines.

## Progress log

- Batch started; app state read.
- Framtidens skadeplats done.
- Harjumaa Omavalitsuspäev done.
- IDET done.
- CADOP done.
- Kongres Obrony Cywilnej done.
- Airport Issues Conference done; app state after the batch in `app-after.txt`; batch complete, QUEUE marked done.
