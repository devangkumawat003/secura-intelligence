# Rescan of batches G5-1 to G5-6 with `--all` (24 Nov 2026)

Owner rule (18 Nov, restated 23 Nov): every one of our accounts present at an event counts, any tier, scored or not. Batches G5-1 to G5-6 had matched their saved list pages against Tier 1-2 DFR accounts, partners and SSP accounts only. This pass ran `scripts/research/match-event-lists.mts --all` over the same pages and loaded the new rows. Page ids are the first 8 characters.

Files in this folder:

- `page-ids.txt`: the 242 saved pages scanned. They were collected from the six batches' `match-*.txt` / `match-*.json` ("page"), `notes.md`, `alm-*ids*.txt` and the load JSON `item` / `otherItems` fields (314 pages). 72 pages were left out because they are not exhibitor lists, sponsor or partner pages, speaker lists or programmes: news articles, recaps, home pages, fact pages and registration pages.
- `match-all.txt`, `match-all.json`: matcher output (12,884 accounts checked; 2,022 candidates).
- `load/`: the load files, each with a dry run and a write log (`alm`, `epc`, `g51` to `g56`).

## Method

1. A candidate counts as "reviewed earlier" when the same page and account were already in that batch's own matcher output. Those were judged at the time (loaded or dropped) and were not judged again.
2. "Already loaded" means the account was already at that edition in `v_event_accounts` (a presence, or a person of it with an appearance). This was checked twice: before review, and again for every row in the load files. The second check also matched the people already at the edition, by name.
3. The other candidates were read on the page. Most dropped candidates fall into a few groups:
   - town names in exhibitor addresses, surnames and common words ("Martin", "Most", "Stod" = stöd, "Sala", "Como", "Salo", "Tervo")
   - a generic English name that belongs to another country (Ministry of Defence, Ministry of the Interior, State Police, National Police, Civil Protection and similar)
   - vendor records that are not agency accounts (Hikvision, Siemens, Axis, Bosch, Honeywell, Hanwha, Notifier, DJI as a vendor record)
   - past roles ("tidigare", "(ret.)", "a.D.", "Già")
   - patronage only
   - units we do not hold
4. The rows were loaded with `load-events-people.mts`, dry run first, then `--write`. Every row was written kept. Every edition was found by the event name on that series' own event page (FOUND, none created). After the write, each new row was checked against its series and year.
5. Named speakers were loaded as appearances, with the title words from the page. Organisations without a named person (exhibitor, arranger, team) were loaded as presences, with the role the page states.
6. Exception: Almedalen. There, G5-4's rule for the series was kept: one presence per account per edition (role presenter) when the account arranged an event or a named person of it spoke. Almedalen is a political week with about 3,000 events, so adding every municipal speaker as a contact would add some 120 people on unrelated topics. For the owner: say if these should be appearances instead.

Totals: 146 presences and 85 appearances added. 70 new contacts were created and 15 existing ones linked. There were 0 skips on write. Partners: none new (Securiton EPK 2025, DJI EPK 2024 and DroneBase and Hexafactory at Dronitaly were already loaded by G5-1). SSP accounts: none new.

## G5-1 (42 pages; 741 candidates; 175 reviewed earlier, 69 already loaded, 497 reviewed)

Newly loaded:

- **European Police Congress** (`epc.json`), 39 speaker appearances:
  - 2024, from the English programme `fac5da37`:
    - Marco Meiller, Bavarian Police
    - Thomas-Gabriel Rüdiger, Brandenburg Police University
    - Holger Körber, City of Düsseldorf
    - Stefan Schedler, City of Leipzig
    - Jessica Deutsch, City of Mannheim
    - Dirk-Heinrich Bothe, Federal Police Headquarters
    - Carsten Rose, Lower Saxony Police Academy
    - Stanislavs Seiko, Riga Municipal Police
    - Bruno Carnot, Basel-Stadt Cantonal Police
    - Maria Tödling-Weiss and Felix Gasterstädt, Federal Ministry of the Interior, Austria
  - 2024, from the German programme `fea3a2bd`:
    - Oskar Neda, Central Police Directorate Lower Saxony
    - Bernd Dreier, Police Directorate Oldenburg
    - Gregor Lange, Police Headquarters Dortmund
    - Jennifer Otto, Rhineland-Palatinate Police
    - Andreas Stenger, LKA Baden-Württemberg
    - Marius Anton Thewes, LKA Rhineland-Palatinate
  - 2025, from the English programme `46d912ad`:
    - Markus Trebes, Bavarian Police
    - Stefan Wächter, Central Police Directorate Lower Saxony
    - Ulrich Mäurer, City of Bremen
    - Holger Münch, Federal Criminal Police Office
    - Martin Weber and Peter Lauwe, Federal Office of Civil Protection and Disaster Assistance
    - Phil Heyna, Federal Police Directorate Bad Bramstedt
    - Mathias Schaef, Federal Police Headquarters
    - Hennadii Fedoriuk, National Police of Ukraine
    - Antonio Montanaro, Italian Ministry of Interior
    - Michelangelo La Tella, Italian State Police
    - Oliver Huth, LKA North Rhine-Westphalia
    - Antonia von Kruedener, Senate Department, Berlin (City of Berlin)
  - 2025, from the German programme `f75b515d`:
    - Kai Hewelt, Federal Police Directorate Hannover
    - Ramzi Bouaouni, Hesse LKA
    - Martin Piepmeyer and Jens Burrichter, Police Directorate Osnabrück
    - Daniela Glück, Police Headquarters Freiburg
    - Stefan Bauerkamp, Police Headquarters Köln
    - Markus Szech, District Police Authority Rheinisch-Bergischer Kreis
  - 2026, from `6e38857b`:
    - Nicola Molteni, State Secretary, Ministry of the Interior, Italy
    - Matthias Schwarze, Lower Saxony Police Academy
- **REAS** (`g51.json`):
  - Brescia exhibitor 2024 `1374260e`, 2025 `b2dcf2f1` and 2026 `74a9adc5` ("COMUNE DI BRESCIA … PROTEZIONE CIVILE"). The matcher read these as town names, and they were found on a second pass.
  - Veneto Region exhibitor 2024, 2025 and 2026 ("REGIONE DEL VENETO … DIREZIONE PROTEZIONE CIVILE")
  - Lazio Region exhibitor 2026 ("DIREZIONE REGIONALE EMERGENZA, PROTEZIONE CIVILE E NUE 112")
  - Sicily Emergency Health Service (SEUS 118) exhibitor 2025 (stand B23)
  - Abruzzo Region presenter 2024 ("Mauro Casinghini, direttore Agenzia PC Regione Abruzzo"). This is a presence, not an appearance: he is already a contact at the Civil Protection Department (REAS 2026), and a new job would have made the 2024 title look current.
  - Stefano Laporta, President of ISPRA, speaker 2024 (video message)
- **Portugal Smart Cities Summit**:
  - Port of Lisbon Authority (APL) exhibitor 2026 `e6298982` (stand 3A01)
  - Municipality of Guimarães exhibitor 2025 `6ecbc3b2` (stand 1C01)
  - Intermunicipal Community of Oeste exhibitor 2025 `b7bee9b3` (stand 3C07)
  - Speakers 2024 `d0a09458`: Vítor Gonçalves Aleixo (Loulé), Gonçalo Lopes (Leiria), Ana Cristina Carrola (Portuguese Environment Agency)
- **Future Forces Forum 2024**:
  - Exhibitors Police of the Czech Republic and Prison Service of the Czech Republic `8b8dc326`. G5-1 had held both back as Tier 3.
  - Civil security conference speakers `6e117002`: Bohdan Danyliuk and Viktor Skrynskyi (State Emergency Service of Ukraine), Mykhailo Shcherbina (Kyiv City Council)

Dropped:

- Dronitaly: nothing new. "DJI rappresentata da Flydrone Service" and the DJI reseller texts are distributors. Côte d'Azur Airports is a shareholder line. San Marino Civil Protection was a word hit.
- EPK:
  - Dieter Wehe, Reinhard Renter and other people marked "(ret.)" or "a.D."
  - "City of Hamburg": the page names the LKA Hamburg; Hamburg Police was not a candidate
  - "Saxony Police" (inside "Lower Saxony Police") and "Federal Office for Civil Protection (FOCP)" (the German BBK): namesakes
  - Barletta, Andria, Trani and Messina (a Questore's and a Carabinieri unit's place names) and Liechtenstein "Landespolizeiorchester": word hits
  - Federal Ministry of the Interior (AT) for 2025 and 2026, and Federal Ministry of Defence (AT): German ministries
  - The 2025 pre-magazine `88254035`: articles, not a speaker list
- REAS:
  - "COMANDO MILITARE ESERCITO LOMBARDIA" (exhibitor 2024 to 2026, www.esercito.difesa.it): an Army regional command, not the Ministry of Defence by name. For the owner.
  - "Marco Lorentini, rappresentante VOPC regione Lazio": a volunteer organisation
  - Corpo dei Vigili del Fuoco: matched the Vatican Fire Brigade, a namesake
- Future Forces Forum:
  - The live list `e086cd93`: G5-1 found it headed 2028 but holding the 2026 stands, and left it for the owner. Not used here either.
  - "Celní správa České republiky" (2024 stand): our General Directorate of Customs, but the matcher did not hit it by name. For the owner.
  - Military Police: "military, police and security services" in a firm's text
  - Ministry of Defence (CZ) 2024: already an exhibitor
  - Town names in addresses
- Portugal Smart Cities Summit: the 2026 exhibitors Fundão, Mafra, Seixal and Viseu and the Oeste community were already 2026 speakers. The Leiria community was already a 2025 presenter. "Como" was a word hit.

## G5-2 (37 pages; 153 candidates; 68 reviewed earlier, 25 already loaded, 60 reviewed)

Newly loaded (`g52.json`):

- **Belügyi Drón Kupa 2024**, seven team delegations from the result list on the BTT 2024 page `51a3762b` ("A verseny eredménye:"):
  - Budapest Police Headquarters
  - Hungarian Prison Service Headquarters
  - Hungarian Riot Police
  - Szabolcs-Szatmár-Bereg County Police Headquarters
  - National Protective Service
  - Bács-Kiskun County Police Headquarters
  - Somogy County Police Headquarters
- **LE GIORNATE DI POLIZIA LOCALE E SICUREZZA URBANA**:
  - 2026: Giuseppe Vecchio, Comandante PL Benevento `384372f5`
  - 2025: Paolo Vicenzotto, Comune di Udine, and Pierluigi Gemo, PL Verona `781eb505`
  - 2024: Laura Crapanzano, PL Massa, and Roberto Riva Cambrino, PL di Modena `7c8e0305`
- **ISAF International 2025**: General Directorate of Security (Turkish National Police) presenter ("Emniyet Genel Müdürlüğü Özel Güvenlik Denetleme Başkanlığı oturumu", closing report `b1b137ee`)
- **congres crisisbeheersing 2026**: Bernardo Mazzanti and Paolo Covelli, Tuscany Region Civil Protection Office `8ecb5500`

Dropped:

- Counter Terrorism Centre (TEK), 2024 drone cup: invited, but "nem vettek részt a versenyen"
- Ministry of the Interior (HU): speakers at the BTT health conference on the same page (another event), and the minister's special prize
- Hikvision and Siemens: vendor records
- "Provincia di Rimini" and "Richiesto il patrocinio di: Ministero dell'Interno": a province, and patronage requested
- Pistoia ("Già Ufficiale"), Potenza (the Provincial Police) and Villafranca di Verona: past role, another body, another town
- University of Bologna and the Abruzzo police school
- Martin, Most, Sala and Hankó: names and words

## G5-3 (37 pages; 219 candidates; 79 reviewed earlier, 49 already loaded, 91 reviewed)

Newly loaded (`g53.json`, all appearances):

- **Palopäällystöpäivät**:
  - 2024: Johannes Tollet, Keski-Suomen hyvinvointialue `9ff3f692`
  - 2025: Mauri Salo, Keski-Suomen pelastuslaitos `f3518f7f`
- **Kongres Bezpieczeństwo Polski**:
  - 2025 (`e157fdc0`): Witold Skomra, Government Centre for Security; Łukasz Chaberski, Polskie Porty Lotnicze
  - 2026 (`b0c228ef`): Zbigniew Muszyński, Government Centre for Security
- **Civilna zaštita i sigurnost gradova 2025** (`509f4150`): Boris Savić, Grad Dugo Selo; Darko Plećaš, Lučka uprava Ploče
- **Räddningstjänst 2025** (`db360ab4`):
  - Ulf Smedberg, Nerikes brandkår
  - Anders Ahlström, Räddningstjänsten Norrtälje
  - Ulf Lago, Räddningstjänsten Östra Götaland
  - Rasmus Frid, Räddningstjänsten Skaraborg

Dropped:

- Already loaded: Agata Wojda (Kielce, KBP 2025), Juha Kärkkäinen (Palopäällystöpäivät 2026), Jonatan Ahdrian (Gotland Rescue Service, Räddningstjänst 2026), and the Swedish Civil Defence Agency as co-arranger of Räddningstjänst 2026
- The KBP partner pages `feedf2ef` and `8bbf5ecb`: the city presidents are honorary patrons only. The page does not say which edition the PPL and RCB partner rows belong to. For the owner.
- Congresul Primarilor speakers page `28043fc4`: the five mayors are already 2026 panellists in the app (as people)
- Two-column PDF text in Palopäällystöpäivät 2025 (Etelä-Savon hyvinvointialue, Satakunnan pelastuslaitos) and the Pirkanmaa reception: the page does not join each name to an organisation
- SPEK prize line; Grad Rijeka (a firm presenting about the city); Osijek photo credit; Región de Murcia inside a union title; Military Police in a Dutch bio
- Session titles with no speaker ("Teknikutveckling inom Myndigheten för civilt försvar", "Interaktionen mellan Försvarsmakten och räddningstjänsten")

## G5-4 (67 pages; 630 candidates; 213 reviewed earlier, 39 already loaded, 378 reviewed)

Newly loaded:

- **Almedalen** (`alm.json`), 124 presences, role presenter:
  - 2024: 78, from the official programme PDF `91b22bd3` (municipalities, regions, county boards, ports, Swedavia and Visby Airport, Kriminalvården, Säkerhetspolisen, Naturvårdsverket, Havs- och vattenmyndigheten, Räddningstjänsten Östra Blekinge)
  - 2025: 18
  - 2026: 28, from the programme searches
  - The words are "Arrangör: …" or "Name, title, Organisation". One row per account per edition.
- **Chief Fire Officers' Association Annual Conference 2024** (`3b644edf`): Gerry O'Malley (Galway Fire and Rescue Service) and John Collins (Kilkenny Fire and Rescue Service), session chairs, both existing contacts; Anthea Browne, Kildare Fire Service
- **III Jornadas de Seguridad y Gestión de Emergencias en el ámbito portuario 2024** (`a6ab89f3`):
  - Guillem Guinjoan, Bombers de la Generalitat de Catalunya (Government of Catalonia)
  - Jorge Arce Marcos, Autoridad Portuaria de Bilbao
  - Luís Oria, Autoridad Portuaria de Castellón
  - Javier Gesé, Puertos del Estado
- **BRANNVESENKONFERANSEN 2024** (`01ef91e4`): Rune Vårdal Paulsen, 110 Agder IKS; Anders Løberg, Asker og Bærum brann og redning IKS

Dropped:

- Almedalen:
  - "Business Region Värmland" and "Business Region Örebro": companies, not the regions
  - Håbo (the page says "Habo kommun")
  - "Mats Collin, tidigare Socialchef" (a former role; Härnösand was loaded from another speaker)
  - Securitas Sverige: the Swedish company, not Securitas AB, as in G5-4
  - Triton (the KBV 002 ship), "lugn" (LUGN Security) and Norwegian and Danish "Forsvaret": word hits
  - Swedish Ministry of Defence speakers matched to other countries' ministries
- CFOA: John Collins 2025 was already loaded. Sligo County Council 2026 was already at the edition; this pass found only its exhibition email. "Monaghan Fire & Civil Protection" was matched to San Marino Civil Protection, a namesake.
- FEPSU:
  - Región de Murcia: a prosecutor's title and a police brigade
  - Generalitat Valenciana: a teaching bio
  - "Martín": surnames
- BRANNVESENKONFERANSEN: "Scandic Oslo Airport" (the venue hotel) and "kommune" (Ås)

## G5-5 (37 pages; 196 candidates; 96 reviewed earlier, 38 already loaded, 62 reviewed)

Newly loaded (`g55.json`, all appearances):

- **SPIK 2026**: Stephan Walder, Oberstaatsanwaltschaft Kanton Zürich `3ecb3fc4`
- **Pelastustoimen tutkimuspäivät**:
  - 2024 (`7cb3619f`, `86944768`): Harri Forsberg, Etelä-Savon hyvinvointialue; Jenni Niskala, Keski-Suomen hyvinvointialue; Tuula Kekki, SPEK
  - 2025 (`f127d8c0`): Sofia Rönkkö, Pohjois-Savon hyvinvointialue
- **Aerial Cities 2024**: Sunil Budhdeo, Coventry City Council `41db34fb`

Dropped:

- Already loaded: Basil Brühlmann (Stadt Zürich, SPIK 2025), Markus Viitaniemi and Outi Linnolahti (Pelastustoimen tutkimuspäivät 2024)
- GVZ Gebäudeversicherung Kanton Zürich: a separate insurer
- Militärpolizei, SPIK 2024: matched the Austrian account
- Norwegian DSB: matched San Marino Civil Protection
- Kuopio: the organiser's address
- "Kongsberg kommune" and Oslo Airport (the venue) at Redningskonferansen
- EXPÒL 2026: past role, the Provincial Police and another town
- Stati Generali della protezione civile: the Civil Protection Department hit was San Marino; L'Aquila and Trento (the Autonomous Province) were place words

## G5-6 (22 pages; 83 candidates; 26 reviewed earlier, 18 already loaded, 39 reviewed)

Newly loaded (`g56.json`, all appearances):

- **Björgun 2026** (`1f1e871f`):
  - Peter Hwan Lajgaard, DEMA (existing contact)
  - Seamus Bradley, Donegal Mountain Rescue Team
  - Keir Rutherford, London Ambulance Service NHS Trust
- **Pelastuspalveluseminaari 2024** (`4cc0b6c5`): Jani Kareinen, Etelä-Karjalan hyvinvointialue (existing contact; job added); Antte Lauhamaa, Lapin poliisilaitos
- **Fagforbundets årlige brannkonferanse 2024**: Stine Ohrvik, Årdal brannvesen `75aefde1`

Dropped:

- Already loaded:
  - Björgun 2024: DEMA
  - Björgun 2026: Steinar Örn Steinarsson, National Police Commissioner
  - Pelastuspalveluseminaari 2026: Jani Leino (Finnish Red Cross), Jukka Harmanen (Lapin hyvinvointialue), Matias Kinnunen (Lapin poliisilaitos)
  - Journées nationales de la résilience: the ministry's circulars `11fed025` and `a4241edc` were loaded by G5-6
- Björgun:
  - Garðabær and Mosfellsbær: search and rescue teams, not the municipalities
  - Norwegian Armed Forces and Coast Guard: past service in bios
  - Department of Civil Protection: a past role in a bio
- Fagforbundets brannkonferanse 2026: "Martin Nytrø og Olav Moen, Trøndelag brann- og …" is split across columns

## For the owner

- Almedalen rows are presences, not appearances (see Method).
- Two EPK 2024 contacts carry weak data, and the loader has no update path:
  - "Prof Dr Thomas-Gabriel Rüdiger" has the honorifics in the name and the title "Professor of"
  - Stanislavs Seiko and Kai Hewelt have no title words on the page
- Held back, see the batch sections: "Comando Militare Esercito Lombardia" (REAS), "Celní správa České republiky" (FFF 2024), the FFF live list `e086cd93`, and the KBP partner rows.
- Also seen but not matcher candidates, so not loaded:
  - Lisbon Municipal Police (Monica Diniz, EPK 2024)
  - Dr Eva Högl, Senator for Interior and Sport, Bremen (EPK 2026)
- The temporary read-only scripts used here are `scripts/research/_tmp_rescan_*.mts`.
