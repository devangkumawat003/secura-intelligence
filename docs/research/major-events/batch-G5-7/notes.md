# Major events batch G5-7, 23 Nov 2026

Series (already in the app, list.md group 5a): NADMEX Afet Yönetimi Fuarı ve Zirvesi, SEDEXPO, SEGUREX, Trygg & Säker, jornada especializada en el uso de las nuevas tecnologías aplicadas a los ámbitos de la seguridad y las emergencias, Bogatajevi dnevi zaščite in reševanja. Method: `docs/research/major-events/BRIEF.md` and `G5-BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt` and `app-before-pages.txt`.

## 1. NADMEX Afet Yönetimi Fuarı ve Zirvesi (TG Expo, nadmex.com), series `d0bdffeb` (annual)

"Türkiye'nin ilk ve tek Afet Yönetimi Fuarı ve Zirvesi"; the first edition was 2024 ("Türkiye'de bir ilki gerçekleştirerek 2-4 Ekim 2024", `7999e71d`), so there is no earlier edition in scope.

**Duplicate series merged:** a second series "NADMEX" `7329159d` held a dateless 2024 edition with 5 speaker appearances from the same speakers page (`90693df7`) that the main series already had. Merged with `merge-event-series.mts --pair` (`load/nadmex-merge-*.txt`): the 5 appearances were the same facts and were dropped as duplicate copies, 1 mention moved, the empty edition and series were removed.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | 2 to 4 Oct 2024 | İstanbul, İstanbul Fuar Merkezi (in app) | recap `7999e71d`, summit programme `b5bbabc9`, Expert Talks `fbc5fb6d` (new), exercise area `2939b738` (new), speakers `90693df7` |
| 2025 (in app) | 4 to 6 Dec 2025 | İstanbul, İstanbul Fuar Merkezi, Hall 9 (venue added) | recap `ffe6eda2`, summit programme `a8ca9053`, Expert Talks `c79e9ce0` (new), exercise area `64827962` (new) |
| 2026 (in app) | 2 to 4 Dec 2026 | İstanbul Fuar Merkezi, Hall 9-10 (in app) | home `362048fb`, zirve-2026 `b9b1b928`, expert-talks-2026 `0c19b645` (days only) |

- Organiser TG Expo is shown as a logo ("ORGANİZATÖR"); the only text is "TG Expo Uluslararası Fuarcılık Genel Müdürü" in the 2025 recap, which does not say it organises, so no organiser detail was loaded.
- **Exhibitors not proven:** no exhibitor list is published. The fair catalogue (`fuar-katalogu`) is behind a request form; the supporters and partnerships pages (`b9fe84da`, `64f5282a`) and the results report (`6c356165`) save as empty shells (logos only). The recaps give counts only ("80'den fazla katılımcı", 2024).

Our accounts and partners: the matcher found 0 candidates on 11 NADMEX pages (`match-nadmex.txt`). The Balıkesir Metropolitan Municipality delegation (2025) was already in the app. Supporters named in text (AFAD, Türk Kızılay, İBB, İstanbul İtfaiyesi, AKOM and others, 2025 recap) are not Tier 1-2 accounts we hold under those names. No partner, priority partner or SSP account.

Agenda (session kept; checks set for 2024, 2025, 2026):
- 2024: published, 0 sessions on the ten topics (summit and Expert Talks read; "Altyapı Sistemlerinin Afetlere Hazırlığı" is disaster resilience of infrastructure, not security, so not loaded as perimeter_critical_infrastructure).
- 2025: drones, public_safety_drones "ARAMA FAALİYETLERİNDE DRONE KULLANIMI" (Expert Talks, 14:30 to 15:00 in the third day's block; Türker Kuş, AKUT Arama Kurtarma Derneği, Eğitmen). No date loaded: the page gives the day only as a tab, not next to the session.
- 2026: not published (days only on 18 Nov 2026).

Competitors: none named (no Skydio, BRINC, Flock Safety, Axon or DJI reseller).

Loader results: 1 detail; 1 session, 1 speaker; 3 agenda checks; 1 duplicate series merged. 0 skips on write (one dry run skipped the track "Expert Talks", which is only in the page title; loaded without a track).

## 2. SEDEXPO (Feria Internacional de Seguridad, Defensa y Emergencias; Feira Internacional de Galicia ABANCA, sedexpo.com), series `7f9da0a3` (biennial)

SEDEXPO 2025 was the "III Feria" and 2027 is "su cuarta edición" (`0dc91afd`, 12 Feb 2026), so the show runs in odd years: **no 2024 or 2026 edition exists.** The 2023 edition (II) is before scope.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (III, in app) | 26 to 28 Mar 2025 | Silleda, Feira Internacional de Galicia ABANCA (venue added) | full activities PDF `2ea192f9` (new; the app's copy `9d7f6743` held 15 of 23 pages), closing news `5ad4739e` (new), day 2 news `c0467a2c` (new), activities page `b19fed90` (new), exhibitor list (Wayback, 18 Oct 2025) `be379934` (new) |
| 2027 (IV, in app) | 7 to 9 Apr 2027 | Silleda, Feira Internacional de Galicia (in app; organiser "FEIRA INTERNACIONAL DE GALICIA ABANCA" added) | home `ce6eed3c`, 2027 news `0dc91afd` (new) |

- **Which year the exhibitor list is:** the live list (`1e459a33`) and the 18 Oct 2025 Wayback copy (`be379934`) are the same 91 rows and carry no year, but their stands match the 2025 programme (061 "Parcela G12", Amtega-CTAG-Gradiant "B2", OilKontrol "D29", Demontes "D28"), and the copy was taken between the 2025 and 2027 shows. The Wayback copy was used as the 2025 list. The organiser says 387 firms were represented in 2025 ("LAS 387 FIRMAS"); the list names the 91 direct exhibitors.

Our accounts (written kept, 2025):
- Exhibitors: Civil Guard ("DIRECCIÓN GENERAL DE LA GUARDIA CIVIL A12"), National Police ("POLICÍA NACIONAL B31"), Customs Surveillance Service ("SERVICIO DE VIGILANCIA ADUANERA (SVA) C26"), Galician Emergency Agency (AXEGA) ("B34-B35").
- Presenters: Customs Surveillance Service (CECOP anti-narcotics session, Laura Rebollo Villarino, already an appearance), Galician Emergency Agency (AXEGA) (Marcos Araujo Pereira, Gerente de AXEGA, already an appearance). Civil Guard, Autonomous Community of Galicia and Galicia 061 were already in the app.
- **SSP:** Prosegur presenter ("Don José Ramiro Santos Cabado Director Zona Norte PROSEGUR", I Foro AJDSE de la Seguridad Privada, 28 Mar). The page names the group only, so it stays on the group account Prosegur (ES). "PROSEGUR CASH SA" (Policarpo Ledesma, "El valor del efectivo") is Prosegur Cash, a different company: not loaded. Loomis España spoke too; not an SSP account we hold.
- Not loaded: Military Emergencies Unit (UME drone unit talk) and Sabadell City Council (Policía Municipal de Sabadell K9 team): accounts, not Tier 1-2. "DJI" and "Aeroindustrial" matcher hits: "Ritrac-DJI Store", "DJI STORE IBERIA B21" and "Manager DJI Aeroindustrial Iberia" are a distributor's stand and staff, not DJI and not our Mexican partner Aeroindustrial (no link on the page between the two). Signal Security and Unica were word hits (namesakes).
- No partner or priority partner on any page.

Agenda (12 sessions kept; check set for 2025, published, 12 drone sessions; was "not found online"):
- drones, public_safety_drones: "DRONES Y UNIDADES K9: INNOVACIÓN Y COLABORACIÓN EN LA SEGURIDAD CIUDADANA" (26 Mar, Ritrac International; César Bandia and Alberto Herreros, Policía Municipal de Sabadell; Erick Ocampo, Drone Experience SL; Cristóbal Granados, Ritrac Cataluña); "DRONES: ¿UNA HERRAMIENTA CLAVE EN LA LUCHA ANTITERRORISTA?" (27 Mar; Guardia Civil Pegaso team Omar Cambeiro and Agustín Martínez, linked to our account and contacts; Broassoc; Ocampo; Granados); "DRONES: GUARDIANES DEL CIELO, DESAFÍOS EN TIERRA: LUCHA CONTRA INCENDIOS (LCI)" (27 Mar); "LA UNIDAD DE DRONES DE LA UME, UDRUME…" (28 Mar, Comandante Juan Ignacio Fernández González); Xunta multi-agency drill with "SISTEMA DE DRON CAUTIVO" (28 Mar, no speakers).
- drones, counter_drone, public_safety_drones: "EL DRON COMO AMENAZA Y COMO RESPUESTA A LA AMENAZA TERRORISTA" (27 Mar, Guardia Civil; Cambeiro and Martínez, linked).
- drones, security_drones: "DRONES Y ESCOLTAS: EL FUTURO DE LA PROTECCIÓN PERSONAL Y LA SEGURIDAD" (27 Mar; Gastón Lelen Celasco, Broassoc; Ocampo; Granados).
- drones, drone_autonomy: "Presente y futuro de los drones: conectividad y servicios inteligentes para operaciones altamente autónomas" (27 Mar, Jornadas Polo Aeroespacial de Galicia; Julia Cisneros Belmonte, AIRBUS).
- drones: "DRONES: CIBERSEGURIDAD Y EL CIELO DE LAS OPORTUNIDADES DE NEGOCIO" (26 Mar), "DRONES Y PILOTAJE REMOTO: NAVEGANDO EL FUTURO DE LA AVIACIÓN" (27 Mar), "El cerebro detrás de los drones: control y análisis en tiempo real" (27 Mar, CUATRO DIGITAL), "Innovar sin riesgos: gemelos digitales aplicados a drones" (28 Mar, BFAERO, Ventilatio Lab).
- Not loaded: H2Dron Energy's hydrogen talk (no drone words in the title); the cybersecurity talks (Gradiant, CTAG, Sermicro) are not on the ten topics.
- 2027: programme not published (check already in the app).

Competitors: **DJI Store Iberia / Ritrac International** (stand B21, shared with Broassoc U.E.; "Ritrac-DJI Store Barcelona-Madrid", "Drone Experience SL (Distribuidor oficial de DJI en España)"): a DJI reseller that is not our partner; it ran six of the drone sessions. Other drone exhibitors: DUS Drone UAS Solutions (E4), Dronetag (F21, remote ID), CATEC (F6), Aeromedia (G2), Airbox (D31). No Skydio, BRINC, Flock Safety or Axon.

Loader results: 2 details; 7 presences (1 SSP); 12 sessions, 24 speakers (4 linked to our account and contacts); 1 agenda check. 0 skips.

## 3. SEGUREX (Salão Internacional de Protecção, Segurança e Defesa; Fundação AIP / Lisboa FCE at FIL, segurex.fil.pt), series `0b36d937` (annual since 2025)

The 2025 show was "a 22.a edição do SEGUREX" (FIL press release, 17 Oct 2025, `bcdf4228`); the previous edition ran in October 2022 (Visit Lisboa listing, search only, not loaded). So **there is no 2023 or 2024 edition**; 2025, 2026 and 2027 follow yearly.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (22nd, in app) | 21 to 23 Oct 2025 | Lisboa, FIL (in app; organiser "Fundação AIP" added) | press release `bcdf4228`, Conferências 2025 (Wayback, 9 Nov 2025) `08b9a367` (new), exhibitor list 2025 (Wayback; page 1 of 9 Nov 2025 `f3bfda94`, pages 2 and 3 of 6 Oct 2025 `ec90b31f`, `489090f9`, new) |
| 2026 (23rd, in app) | 20 to 22 Oct 2026 | Lisboa, FIL Pavilhão 4 (in app) | home `ad6e393a`, conferences `fab107de`, speakers `8b10c21b`, exhibitor list on the organiser's Ungerboeck floor-plan app (rendered, 65 exhibitors) `1892427e` (new) |
| 2027 (in app) | 26 to 28 Oct 2027 (in app) | | no programme yet |

- The live "Lista de Expositores" page says "Brevemente Disponível"; the 2025 list lived at `lista-de-expositores-3` (Wayback only) and the 2026 list is the Ungerboeck app linked from the live menu. The 2025 exhibitor detail pages (`expositor/?exp=`) carry a meeting form with June dates, so they were not used.

Our accounts (written kept, 2025): presenters National Republican Guard ("Busca e salvamento em grandes áreas (GNR)", ENB drone seminar; also Capitão Guilherme Novais in the SGMAI tour de table), Public Security Police ("Operações de segurança e ordem pública (PSP)", same seminar), National Emergency and Civil Protection Authority (ANEPC sessions on climate effects and AI for rural fires). Their 2025 delegation rows and the 2026 organiser rows were already in the app.

- Exhibitor lists: no Tier 1-2 account, partner, priority partner or SSP account on either list (matcher 0 candidates; GNR, PSP and ANEPC are not on the lists). Accounts on the lists that are Tier 3 and not loaded: Municipality of Lisbon (stand 3B30 with Polícia Municipal, Regimento de Sapadores Bombeiros and Serviço Municipal de Proteção Civil de Lisboa, 2025; 4B20, 2026), Directorate-General for Reintegration and Prison Services (3A29, 2025, already an exhibitor row), Portuguese Air Force (2026). Strong Charon (private security, 3E04 in 2025) is not an SSP account we hold.

Agenda (checks: 2025 set, published, 1 drone session; 2026 unchanged, published, 0):
- 2025: the one drone session was already in the app ("Utilização de Drones em Missões de Proteção e Socorro", ENB; the conferences page lists "Utilização de UAS em missões de proteção e socorro" with RSBL, GNR, PSP, FEPC and ENB, plus "Projecto COLLARIS"). "Como a inteligência artificial pode apoiar a análise, a tomada de decisão e o combate aos incêndios rurais" (ANEPC) is AI for fire decisions, not video analytics: not loaded. ESRI's geospatial talk names "infraestruturas" in passing: not loaded.
- 2026: re-read; no session on the ten topics. A hidden block on the page ("Painel 4 – Infraestruturas críticas …", with Duarte da Costa as ANEPC president) is leftover text from an older edition and was not used.

Competitors: **Axon** ("Axon Pavilhão 03 > Stand 3E20" and "Axon Public Safety B.V Pavilhão 03 > Stand 3E22", 2025). Drone firms, not competitors by the brief's list: Beyond Vision (3E28, 2025), Tekever (speaker, 2025), HPDRONES (2026).

Loader results: 1 detail; 3 presences; 1 agenda check. 0 skips.

## 4. Trygg & Säker (Hexanova Events, tryggochsaker.se), series `7aad5bf1` (annual, moves city)

The organiser's site answered only with a hosting "not available" page (HTTP 403) during this batch, so every new page is a Wayback copy saved through the normal save path. The show moved from Göteborg (2024) to Helsingborg (2025, 2026).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 3 to 4 Dec 2024 | Göteborg, Clarion Hotel Post (venue added) | home (Wayback, 27 Nov 2024) `07a3608d`, programme (Wayback, 10 Dec 2024) `bce2f1b3`, speakers (Wayback, 7 Oct 2024) `395f40ce` |
| 2025 (in app) | 26 to 27 Nov 2025 | Helsingborg, Clarion Hotel & Congress Sea U (venue added) | home (Wayback, 12 Nov 2025) `f1dd1121`, final programme (Wayback, 15 Jan 2026) `28c504c8`, earlier programme (Wayback, 15 Sep 2025) `6a9d9551`, speakers (Wayback, 12 Nov 2025) `42d24305` |
| 2026 (in app) | 25 to 26 Nov 2026 | Helsingborg, Clarion Hotel & Congress Sea U (in app) | in app |

- **Next edition not proven:** no 2027 date on any saved page; the live site is down and the last Wayback copy (8 Aug 2026) is before the 2026 show.
- **Exhibitors and partners not proven:** the "Partners & Utställare" pages for 2024 (`33ff348c`), 2025 (`2faa91be`) and 2026 (`8b071953`) hold only headings ("2025 ÅRS VÄRDSTAD", "Samarbetspartners", "UTSTÄLLARE"); the names are logos.
- 2024 and 2025 website and organiser details not loaded: Wayback addresses only, and no saved page names Hexanova (the 2026 organiser detail was already in the app).

Our accounts (written kept):
- 2024: presenters Swedish Coast Guard (Henrik Jonsson, Överdirektör, "Krisberedskap och civilt försvar - så bör du resonera!"; existing contact), Police Region Väst (Andreas Salsborn, Redexsamordnare, school attack warnings; new contact), SOS Alarm (Jonathan Sjöberg, avtalsansvarig, "112 bakom kulisserna"; new contact). 3 speaker appearances.
- 2025: presenters SOS Alarm (David Ångell and Christine Gave, new contacts), Swedish Police Authority (Lina Tryggvesson and Kristin Jönsson, new contacts; Mattias Sigfridsson, existing contact), Police Region Syd ("Mattias Sigfridsson Polismästare, Chef Polisområde Nordvästra Skåne, Polisregion Syd", speakers page), Swedish Armed Forces (Generalmajor Laura Swaan Wrede, Rikshemvärnschef; already an appearance); exhibitor Swedish Coast Guard (vessel KBV034 open to visitors "på kajen utanför Sea U"). 5 speaker appearances.
- Not loaded: Swedish Home Guard (the matcher read "Hemvärnet" in a session text; the speaker is named for Försvarsmakten), Swedish Police Authority on the 2024 programme council (a council seat, not a presence), Danish and Norwegian armed forces (the word "försvaret"), ASTRID (a speaker's first name), 2Secure, Svensk Bakgrundsanalys and Standard Audio Systems (not SSP accounts or partners we hold). Milestone Systems (2026) was already in the app; no partner, priority partner or SSP account found for 2024 or 2025.

Agenda (session kept; checks set for 2024 and 2025; 2026 unchanged with its 1 drone session):
- 2024: published, 0 sessions on the ten topics.
- 2025: ai_video_analytics "Så skapar kameror med inbyggd detekteringsintelligens trygghet på Öresundsbron" (26 Nov 2025; Jopas Wulff, chef för trafikledningen på Öresundsbron; with ISG Nordic). No drone session.

Competitors: none named.

Loader results: 1 new edition (2024) with dates and city; 2 details; 11 presences; 6 new contacts, 2 linked, 8 appearances; 1 session, 1 speaker; 2 agenda checks. 0 skips.

## 5. jornada especializada en el uso de las nuevas tecnologías aplicadas a los ámbitos de la seguridad y las emergencias (EPSI-UAB), series `46fe37f5`

**A one-off, as far as the sources show.** The only page is the organiser's own report (Fundació UAB news, 16 Apr 2026, `3ea828c9`): "la Universitat Autònoma de Barcelona acogió una jornada especializada …", with no edition number. Searches in Spanish and Catalan (EPSI-UAB, Agents Rurals, Mossos, drones, 2024, 2025) found no earlier or later edition; EPSI's other events are a 2026 civil protection day and older ICPS/UAB drone days (2017, 2019) under other names. **No editions were invented.** The series cadence in the app ("annual") is the create-time default and was left as it is, because no page states that the day is one-off; **for the owner:** set it to one-off by hand if you agree.

| Edition | Date | Venue | Page |
| --- | --- | --- | --- |
| 2026 (in app) | 16 Apr 2026 (in app) | Universitat Autònoma de Barcelona (venue and organiser "Escola FUAB Formació (EPSI-UAB)" added) | UAB news `3ea828c9` |

Our accounts (written kept, 2026): presenters Civil Guard ("Capitán de la Guardia Civil, Arturo José Iglesias Sánchez"), Mossos d'Esquadra (Catalan police) (Intendente Josep Antoni Saumell), National Police ("participaron en diversas mesas de debate representantes de la Policía Nacional"). The panellists were already appearances in the app. Not loaded: Agents Rurals, Bombers, SEM, UME, Diputació de Barcelona, Guardia Urbana de Barcelona and Tarragona (not Tier 1-2 accounts on the matcher's list); Veolia España (a speaker's employer, not an SSP account). No partner, priority partner or SSP account.

Agenda (4 sessions kept; check set, published, 3 drone sessions; the programme is known only from the report):
- drones, public_safety_drones: "Utilización de las nuevas tecnologías en situaciones de emergencias" (Primera mesa de debate; moderator Antoni Mur, Agents Rurals; panellists include the UDRUME chief Juan Ignacio Fernández González and SEM drone coordinator Rafael Cáliz Muñoz).
- drones: "software de gestión del espacio aéreo SUIT-ACRE / 112Dron & Vigsec Drone" (Rubén Gil, CEO, Vig-Sec Drone); "cómo coordinar el espacio aéreo en emergencias a través del marco U-Space" (Ignacio Conde, ENAIRE).
- ai_video_analytics: "sistema LECTIO, de reconocimiento de matrículas" (Tomàs Copete, CGTIC; number-plate recognition).
- The second panel (police use of new technology) has no drone or video words: not loaded.

Competitors: none named.

Loader results: 2 details; 3 presences; 4 sessions, 10 speakers; 1 agenda check. 0 skips.

## 6. Bogatajevi dnevi zaščite in reševanja (Uprava RS za zaščito in reševanje, URSZR, with the host municipality), series `a51b7016` (biennial, moves city)

"organiziramo tradicionalno, že devetič, bienalno prireditev" (URSZR event page 2024, `a041865e`); "Že od leta 2005 jih vsako drugo leto organizira Uprava RS za zaščito in reševanje" (Kranj, `a8afd907`). Cadence set to biennial from the organiser's words (it was the create-time default). **No 2025 edition exists.**

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2024 (9th, in app) | 30 May to 1 Jun 2024 (in app) | Kranj (sites across the centre: Slovenski trg, Stara Sava, Vojašnica Petra Petriča) | URSZR event page `a041865e` (new; website detail added), programme PDF `0db66e43`, press kit PDF `c84b9831` (new), URSZR news `2a1aae65`, `e9695aaa`, `d40e6c12` (new), Kranj page `a8afd907` |
| 2026 (10th, in app) | 21 to 23 May 2026 (in app) | Nova Gorica | event page `04ca4de1`, news `bc08e219`, `69b883b0`, `4ae8499f`, closing news `b4acb45e`, "deseti" announcement `86413a43` (new) |

- **Next edition not loaded:** the 2026 closing news says the event "bo čez dve leti najverjetneje gostila Mestna občina Celje" (in two years, most likely Celje). The host is only "most likely" and no date is given, so no 2028 edition was added. **For the owner:** add 2028 (Celje) once URSZR confirms it.
- **For the owner:** the 2024 edition's older website detail points at the 2026 event page; the correct 2024 page was added as a second website detail, and the old row was left in place (no direct fixes).
- Exhibitors: the organiser counts "več kot 70 komercialnih ponudnikov zaščitne opreme" (2026) but publishes no list. **Not proven.**

Our accounts: Slovenian Police (2024, 2026), Administration for Civil Protection and Disaster Relief, Ministry of Defence, the host municipalities and the rescue services were already in the app; the matcher found no other Tier 1-2 account, partner or SSP account ("Civil Protection (BE)" was a word hit). Nothing new to load.

Agenda (checks: 2024 set, published, 0; 2026 unchanged, published, 0):
- 2024: displays, demonstrations and expert meetings (MASPREM damage assessment, missing persons search, psychosocial support, public events organisation); no session on the ten topics.
- 2026: the URSZR rapid response unit "v okviru katere delujejo tudi Skupina za brezpilotne letalnike" was shown in the exhibition (already a presence row), not as a programme session, so the count stays 0. The expert meeting on generative AI in firefighting is not video analytics.

Competitors: none named.

Loader results: 1 cadence; 1 detail; 1 agenda check. 0 skips.

## Priority partners checked by name (all six series)

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none on any page saved in this batch (grep of every saved text; the matcher checks every partner, priority first, and 3-letter names). Milestone Systems at Trygg & Säker 2026 was already in the app. Competitor words (Skydio, BRINC, Flock, Axon, Autel, Parrot) appear only on the SEGUREX 2025 exhibitor list (Axon).

## Not proven (summary)

- NADMEX: exhibitor lists (catalogue behind a form; supporters and partners pages are logos only); organiser named only as a logo.
- SEDEXPO: none beyond the 387 represented firms (the list names 91 direct exhibitors).
- SEGUREX: 2024 (no edition: 2022 was the 21st, 2025 the 22nd; the 2022 date is from a search listing only).
- Trygg & Säker: exhibitor and partner lists (logos only, 2024 to 2026); 2027 edition (site offline, no announcement found).
- jornada especializada: any other edition (none found; one-off as far as the sources show; cadence left to the owner).
- Bogatajevi dnevi: exhibitor list; 2028 host and dates ("najverjetneje" Celje).

## Progress log

- Batch started; app state read (`app-before.txt`, `app-before-pages.txt`).
- NADMEX done (duplicate series merged).
- SEDEXPO done.
- SEGUREX done.
- Trygg & Säker done.
- jornada especializada done.
- Bogatajevi dnevi done; batch complete, QUEUE marked done.
