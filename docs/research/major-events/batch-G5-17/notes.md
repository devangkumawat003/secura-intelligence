# Major events batch G5-17, 23 Nov 2026

Series (already in the app, list.md group 5b): Tilanne- ja johtokeskus- seminaari, Türkiye İtfaiye Eğitim Akademisi Kuruluş ve Gelecek Vizyonu Çalıştayı, Сигурност и безопасност на Черно море, Цивільний захист в умовах війни, 13. Bundesfachkongress, All Island Disaster Risk Reduction Conference. Method: `G5-BRIEF.md` and `BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept. The matcher ran with `--all` (every account, any tier).

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists, search and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt` and `app-before-pages.txt`.

## In the app before this batch (read 23 Nov 2026)

- Tilanne- ja johtokeskus- seminaari (FI, annual) `fbe789d3`: 2025 only (1 Apr 2025, Helsinki; 5 speaker appearances from the programme PDF `4445038d`). No presences, details, sessions or agenda check.
- Türkiye İtfaiye Eğitim Akademisi Kuruluş ve Gelecek Vizyonu Çalıştayı (TR, annual) `a3196ace`: 2026 only (27 to 30 Jul 2026, Kocaeli; organiser Kocaeli Metropolitan Municipality, delegation Ordu Metropolitan Municipality; 2 kept and 5 pending appearances).
- Сигурност и безопасност на Черно море (BG, annual) `9a62ca14`: 2026 only (25 Sep 2026, Варна; 5 delegations from the Bulgarian Academy of Sciences news `561260cf`).
- Цивільний захист в умовах війни (UA, annual) `80b230a8`: 2026 only (15 Apr 2026, Lviv; organiser State Emergency Service of Ukraine, sponsor its Lviv Oblast directorate, 4 speakers).
- 13. Bundesfachkongress (DE, annual) `e25d4b2f`: 2025 (22 May 2025, Berlin; 2 speakers; programme with exhibitors PDF `19c1e807`), 2026 (16 Oct 2026, Berlin; 2 speakers; agenda "not published").
- All Island Disaster Risk Reduction Conference (IE, annual) `317395f2`: 2024 (7 to 8 Nov 2024, Dundalk; 5 appearances), 2026 (29 to 30 Apr 2026, Dundalk, Ballymascanlon House Hotel; 2 appearances; agenda published, 0 drone).

## 1. Tilanne- ja johtokeskus- seminaari (Pelastusopisto, Helsinki), series `fbe789d3` (annual)

Pelastusopisto (the Emergency Services Academy, Kuopio) runs a one-day seminar for situation and command centre staff at the Radisson Blu Seaside Hotel, Helsinki. In 2024 it was called "Tilanne- ja valmiuskeskusseminaari" (same organiser, venue, format and audience: "Eri viranomaiset sekä valmiuskeskus-, tilanne- ja johtokeskustoimijat"), so it was joined to this series. The programme PDFs would not save through the normal fetch (incomplete certificate chain); they were saved with `pdf-save.mts` and the GEANT intermediate certificate (`NODE_EXTRA_CA_CERTS`, as in batch G5-5), so the text is the organiser's file (`save-tjk-pdf.txt`).

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 23 Apr 2024 ("Ti 23.4.2024") | Radisson Blu Seaside Hotel, Helsinki | programme PDF `fb1db376` |
| 2025 (in app) | 1 Apr 2025 | Radisson Blu Seaside Hotel (venue added) | programme PDF `4445038d`, course page (Wayback) `5dd8ed2b` |
| 2026 (new) | 18 Nov 2026 ("Ke 18.11.2026") | Radisson Blu Seaside Hotel | programme PDF `b27d218d` |

- The 2026 seminar moved from spring to November. The course calendar in a search snippet said "17.11.–17.11.2026"; the programme PDF says "Ke 18.11.2026" (18 Nov 2026 is a Wednesday), so the PDF date was used.
- No 2027 edition is announced.
- Not the same event: Pelastusopisto's autumn seminars "Tilannekuva-seminaari" (25 Sep 2024, same hotel, `8be97430`) and "Tilannekuva-analyysi ja viranomaisyhteistyö -seminaari" (23 Sep 2025, not saved). Pelastustieto calls the 2024 one the fifth event of "Pelastusopiston järjestämän seminaarisarjan" and says "Seuraava tilannekeskusseminaari järjestetään huhtikuussa 2025" (`261e3cf8`). They have their own titles and are not in the app; not added. Our accounts on the 25 Sep 2024 programme: Ministry of the Interior (Tommi Luhtaniemi, Olli Ryhänen), North Ostrobothnia Rescue Department (Juha Alahäivälä), Emergency Response Centre Agency ("Hätäkeskuslaitoksen johtokeskus apulaispäällikkö Mika Taavitsainen"). **For the owner:** add the autumn situational-picture seminar as its own series if wanted.
- The 2025 website detail was not loaded: the only copy of the course page is the Wayback address (`other_site`). The 2024 and 2026 website details are the programme PDFs (the loader notes they are file addresses).
- Organiser not loaded: the PDFs do not say "järjestää"; they carry only Pelastusopisto's address. Pelastusopisto is not an account we hold.

Our accounts (written kept):
- 2024: presenters Ministry of the Interior (FI) (Tommi Luhtaniemi, Pelastusylitarkastaja), Pirkanmaa Rescue Department (Jari Nieminen, Palopäällikkö), Police University College (Sami Hätönen, Ylikomisario; new contact). 3 speaker appearances.
- 2025: presenters Ministry of the Interior (Olli Ryhänen), Pirkanmaa Rescue Department (Jari Nieminen), Eastern Uusimaa Rescue Department (Ilkka Eskelinen, Palomestari), North Ostrobothnia Rescue Department (Juha Alahäivälä), Western Uusimaa Rescue Department (Juha Rajala, Pelastuspäällikkö). The 2025 speakers were already appearances.
- 2026: presenter Ministry of the Interior (Olli Ryhänen; Teemu Luukko, Jarkko Häyrinen and Juha Virolainen, new contacts). 4 speaker appearances.
- Not loaded: "Helsinki", "Kuopio" and "Salla" hits (the venue city, Pelastusopisto's postal address and the first name of Salla Redlin, namesakes); "Ostrobothnia Rescue Department" (inside "Pohjois-Pohjanmaan", a namesake). Sosiaali- ja terveysministeriö, HUS, Ilmatieteen laitos, Itä-Suomen yliopisto and Erillisverkot are not accounts we hold.
- No partner, priority partner or SSP account on any page.

Agenda (checks set for 2024, 2025, 2026; all published with 0 sessions on the ten topics): TIKE/JOKE cooperation and reform, situational analysis, information systems, KEJO demo, workload studies, space situation centre (2026), VIRVE 2 (2026).

Competitors: none.

Loader results: 2 new editions (2024, 2026) with dates; 5 details; 9 presences; 4 new contacts, 7 appearances; 3 agenda checks. 0 skips on write (one website row dropped before writing: Wayback address).

## 2. Türkiye İtfaiye Eğitim Akademisi Kuruluş ve Gelecek Vizyonu Çalıştayı (Kocaeli Büyükşehir Belediyesi), series `a3196ace` (**one-off**)

A founding workshop for a planned national fire training academy, hosted by Kocaeli Metropolitan Municipality: "Kocaeli Büyükşehir Belediyesi’nin ev sahipliğinde düzenlenen ... akademinin kuruluş sürecine önemli katkı sundu" (organiser news `d5ab62de`, 29 Jul 2026). Searches in Turkish (`search-tr-1.txt`) found only this July 2026 workshop: no 2024 or 2025 edition and no follow-up announced. Cadence set to **one_off**; no editions invented.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 27 to 30 Jul 2026 (in app, from the Ordu news "27-30 Temmuz") | Darıca Balyanoz Eğitim Tesisleri (venue, organiser and website added) | organiser news `d5ab62de` (new), TİBDER news `e5cd0e91`, Ordu news `2a142159` |

Our accounts (written kept): 2026 delegation Disaster and Emergency Management Presidency (AFAD; "AFAD Eğitim ve Farkındalık Daire Başkanı Recep Şalcı"; the matcher missed it because "AFAD" is not an alias; confirmed by name). Already in the app: organiser Kocaeli Metropolitan Municipality, delegation Ordu Metropolitan Municipality.

- Not loaded: Kocaeli AFAD İl Müdürlüğü (the AFAD provincial office; the Presidency row covers it), Çevre, Şehircilik ve İklim Değişikliği Bakanlığı, TİBDER and Ankara Üniversitesi Beypazarı MYO (not accounts we hold). "Türkiye’nin farklı büyükşehir belediyelerinin itfaiye daire başkanları" are not named. cagdaskocaeli.com.tr refused (HTTP 403).
- **For the owner:** five attendee appearances on this edition are still Pending review (Recep Şalcı, Mehmet Olcay Bal, Ebubekir Ardıç, Ömer İslamoğlu, Mehmet Emin Koçan); two of them carry NADMEX programme pages as their person proof. Left as they are.
- No partner, priority partner or SSP account.

Agenda (check set): not published; the organiser's news lists the workshop themes (4 tables, 8 topics, including "yapay zeka destekli yeni nesil müdahale teknikleri", AI-supported response techniques, which is not video analytics). 0 on the ten topics.

Competitors: none.

Loader results: 1 presence; 3 details; 1 cadence; 1 agenda check. 0 skips on write.

## 3. Сигурност и безопасност на Черно море (ЦИНСО-БАН, Варна), series `9a62ca14` (**one-off**)

A round table ("Кръгла маса") of the Bulgarian Academy of Sciences' Centre for National Security and Defence Research (ЦИНСО-БАН) with the Institute of Oceanology and the Centre for Hydro- and Aerodynamics, under the National Science Programme "Сигурност и отбрана". The invitation (`a69b977d`, nsp.secade.bg, 22 Sep 2026): "Кога: 25 септември 2026 г. | 10:30 ч."; the BAS report (`561260cf`) confirms 25 September. ЦИНСО's own events list (`87624e10`) and Bulgarian searches (`search-bg-1.txt`) show no earlier or later round table with this title. Cadence set to **one_off**; no editions invented.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 25 Sep 2026 | Център по хидро- и аеродинамика към БАН, Varna (venue, organiser and website added) | invitation `a69b977d` (new), BAS report `561260cf` |

- Other Black Sea events found are not this one: the "Черноморска сигурност" conference at the Naval Academy (ВВМУ, Nov 2024), "Морето - граница или врата" (Черноморски институт, Burgas), the MFA / E.L.E.C. / ЦИНСО round table of 13 Oct 2026 and "Черно море и Източна Европа" (ЦИНСО). Not researched further.

Our accounts: the 5 delegations already in the app (Port Infrastructure State Company, Burgas Municipality, Military Police Service, Maritime Administration Executive Agency, Executive Agency for Fisheries and Aquaculture) are the only accounts on the page. The matcher (`--all`) found no other candidate. Bulgarian Navy (ВМС), Басейнова дирекция „Черноморски район“, РИОСВ Бургас and Варна, the universities and "Параходство Български морски флот" АД are not accounts we hold. No partner, priority partner or SSP account.

Agenda (session kept; check set: published): perimeter_critical_infrastructure "Интегрирането на нови технологии за защита на морската и енергийната критична инфраструктура" (25 Sep 2026; a leading theme of the round table, no speakers named). Space technology for maritime monitoring (Constellr thermal data) and the CASSINI Hackathon: no topic words. 0 drone sessions.

Competitors: none.

Loader results: 3 details; 1 session; 1 cadence; 1 agenda check. 0 skips.

## 4. Цивільний захист в умовах війни (Civil Protection in Times of War; ЛДУБЖД with ДСНС, Lviv), series `80b230a8` (annual)

The Lviv State University of Life Safety (ЛДУБЖД, under the State Emergency Service) runs the International Scientific and Practical Conference "Цивільний захист в умовах війни". The I conference was 17 to 18 Apr 2025 (`c15732f5`, `55832cde`), the II on 15 Apr 2026 (`660b052d`, `d2c33a54`). Cadence set to annual from the two numbered editions. **No 2024 edition** (the 2025 one is the first) and **no 2027 edition announced** yet (searches `search-ua-1.txt`, `search-ua-2.txt`).

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2025 (I, new) | 17 to 18 Apr 2025 ("відбудеться 17-18 квітня 2025 року у м. Львів") | ЛДУБЖД, Lviv (organiser and website added) | conference page `c15732f5`, report `55832cde` |
| 2026 (II, in app) | 15 Apr 2026 | Львівський державний університет безпеки життєдіяльності, вул. Клепарівська, 35 (venue and website added) | full programme PDF `660b052d` (new save, all 38 pages; the app held only the first 15, `e10e639d`), report `d2c33a54`, indico page `ca89e315` |

Our accounts (written kept):
- 2025: presenter State Emergency Service of Ukraine (first deputy head Віталій Миронюк greeted the conference).
- 2026: presenters State Emergency Service of Ukraine (Олександр Лещенко, Department of Civil Protection), SES Main Directorates in Donetsk (Владислав Онанко), Zaporizhzhia (Олександр Сичов), Zakarpattia (Юрій Фурик), Kyiv City (Сергій Лелюх), Vinnytsia (Іван Татарінов) and Lviv Oblast (Ігор Волос; it was already a sponsor), State Fire and Rescue Service (LV) (Agrita Vītola), Estonian Academy of Security Sciences (Stella Polikarpus); delegation Federal Office of Civil Protection and Disaster Assistance (DE) ("Федерального відомства цивільного захисту Німеччини (BBK)", report). New contacts Agrita Vītola and Stella Polikarpus (no title on the page), 2 panellist appearances. Organiser State Emergency Service already in the app.
- The matcher does not read the Cyrillic agency names; every SES directorate above was confirmed by name with `account-lookup.mts`.
- Not loaded: ЛДУБЖД, the National University of Civil Defence of Ukraine, Ukraine's MoI and the Verkhovna Rada committee (not accounts we hold); MSB Sweden, "Swedish Civil Defence and Resilience Agency", Polish Fire University, Council of the Baltic Sea States, DCNA, OSCE, UNDP (not accounts); "The Danish Resilience Agency" (report): the account we hold is Danish Emergency Management Agency and the page does not tie the two names, so left out. Section authors from SES directorates were loaded as presences only (no job titles on the page), not as contacts.
- No 2025 programme is published (conference page, report and an abstracts collection only), so 2025 has no sessions.
- No partner, priority partner or SSP account.

Agenda (sessions kept; checks set: 2025 not published, 2026 published with 8 drone sessions):
- perimeter_critical_infrastructure: Panel 1 "Актуальні проблеми цивільного захисту. Захист критичної інфраструктури" (panellists Онанко, Vītola, Polikarpus linked where we hold the account).
- counter_drone, perimeter_critical_infrastructure: "Системи протидії дрон-атакам на критичні об’єкти (виявлення, перехоплення, нейтралізація)" (Ірина Рудешко, НУЦЗУ; section 1).
- drones: "Застосування безпілотних систем як основа сучасного цивільного захисту в умовах бойових дій" (section 2); "Використання штучного інтелекту та безпілотних літальних апаратів у гуманітарному розмінуванні" (section 3).
- drones, public_safety_drones: UAVs with LiDAR in disaster recovery, UAV parameters for firefighting (section 2); UAVs for monitoring collapsed buildings, aerial radiation reconnaissance with UAVs, UAV thermal imaging and machine learning at landfills (section 4).

Competitors: none named.

Loader results: 1 new edition (2025) with dates; 4 details; 12 presences; 2 new contacts, 2 appearances; 9 sessions, 13 speakers; 1 cadence; 2 agenda checks. The first write of details, sessions and agenda failed on a network error (nothing written); re-run after a fresh dry run, 0 skips.

## 5. 13. Bundesfachkongress (really the DFV-Bundesfachkongress; Deutscher Feuerwehrverband, Berlin), series `e25d4b2f` (annual)

The "13." is an edition number. The series is the German Fire Brigades Association's yearly one-day congress, "DFV-Bundesfachkongress" ("bietet seit 2010 eine bewährte Plattform ... jedes Jahr", `67581771`). Editions are numbered: 12. (2024), 13. (2025), 14. (2026), 15. (2027). **For the owner:** rename the series "DFV-Bundesfachkongress" (or "Bundesfachkongress des Deutschen Feuerwehrverbandes"); not renamed here. Not the same as "Fachkongress für Forschung im Bevölkerungsschutz" (BBK, Bonn), which is its own series. Cadence set to annual from the organiser's words.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (12., new) | 12 Sep 2024 | Tagungszentrum im Haus der Bundespressekonferenz, Berlin (venue and website added) | programme PDF `b6a8715e`, DFV announcement `67581771` |
| 2025 (13., in app) | 22 May 2025 | Mercure Hotel MOA Berlin (venue added) | programme with exhibitors PDF `19c1e807` |
| 2026 (14., in app) | 16 Oct 2026 | Berlin-Brandenburgische Akademie der Wissenschaften, Leibniz-Saal (venue and organiser added) | programme with exhibitors PDF `76da9cf1` (new), DFV page `3ebe94e5`, DFZ magazine `4a3ad860` |
| 2027 (15., new) | year only | Berlin | `76da9cf1` ("Auf ein Wiedersehen zum 15. Bundesfachkongress am 8. September 2027!") |

- **2027 date conflict:** the 2026 programme says 8 September 2027; the DFV event calendar (`9a143772`, search snippet) says "09.09.2027", but the saved calendar page holds no date text. Left at the year only. **For the owner:** confirm 8 or 9 Sep 2027.

Our accounts (written kept):
- 2024: presenter Leipzig Fire Department (Berufsfeuerwehr) (Axel Schuh, "Leiter der Branddirektion Leipzig und Vorsitzender der AGBF Sachsen"; new contact, speaker appearance).
- 2025: presenters Berlin Fire Department (Berufsfeuerwehr) (Dr. Rolf-Dieter Erbe) and Hamburg Fire Department (Berufsfeuerwehr) (Ben Bockemühl, "Akademieleiter, Feuerwehr Hamburg"); both speakers were already appearances.
- 2026: presenters Federal Office of Civil Protection and Disaster Assistance (Grit Tüngler, president; existing appearance), Reutlingen Fire Department (Berufsfeuerwehr) (Stefan Hermann, Feuerwehrkommandant; existing appearance), Federal Agency for Technical Relief (THW) (Sabine Lackner, president; new contact, panellist appearance).
- The matcher caught only "Berliner Feuerwehr"; the others were confirmed by name (`account-lookup.mts`, `_tmp_g517_acc.mts`). Namesakes dropped: "City of Berlin" (the venue city), "Martin" (a first name), Regierungspräsidium Freiburg (not the Freiburg fire department). Not accounts: Bundesministerium des Innern (DE), Territoriales Führungskommando der Bundeswehr, Bundesamt für Kartographie und Geodäsie, Niedersächsisches Landesamt für Brand- und Katastrophenschutz, Landesfeuerwehrverband Berlin, Johanniter-Unfall-Hilfe.
- Exhibitors ("Kooperationspartner", DFV-Förderkreis): 2025 ATLAS, BMW, BSW, DOK-ING, ENDRESS, Enoso, Fireboard, Hänsch, IMBOS, LHD Group, MAYBURG, MSA, PROEinsatz, SETOLITE, S-GARD, TEXPORT, WEBER-HYDRAULIK, vfdb, Deutsche Messe; 2026 BMW, Fireboard, Hänsch, Enoso, deconta, e*Message, abel&käufl, MSA, PROEinsatz, LHD Group, Gollmer & Hummel, OnFire Shop, MBS, Techtronic (Milwaukee), TEXPORT, SETOLITE, ZOLL, Rosenbauer, WEBER-HYDRAULIK. None is our account, partner, priority partner or SSP account. The 2024 programme lists no partner names in its text.
- No partner or priority partner on any page.

Agenda (session kept; checks set for 2024, 2025, 2026 published with 0 drone sessions; 2027 not published):
- 2026: perimeter_critical_infrastructure "KritisDachG: Ein Thema für die Feuerwehr?" (16 Oct 2026, Dr. Matthias Münch, Landesfeuerwehrverband Berlin). The 2026 check replaces the earlier "not published".
- 2024 and 2025: no session on the ten topics (2024 cyber security is not on the list).

Competitors: none (no drone maker or DJI reseller among the exhibitors).

Loader results: 2 new editions (2024 with date, 2027 year only); 5 details; 6 presences; 2 new contacts, 2 appearances; 1 session, 1 speaker; 1 cadence; 4 agenda checks. 0 skips on write (two organiser rows dropped before writing: the 2024 and 2025 pages name the DFV only in an inflected form).

## 6. All Island Disaster Risk Reduction Conference (Office of Emergency Planning, Department of Defence, Ireland), series `317395f2` (annual, no 2025 edition)

The Office of Emergency Planning (OEP) hosts the conference with the Shared Island unit: the inaugural one on 9 Nov 2022 (Dundalk Democrat `3b0f92ce`, before scope), the 2nd in Dec 2023 ("part of the annual Disaster Risk Reduction Conference series", `b00ca392`, Wayback copy), the 3rd on 7 to 8 Nov 2024 (`8c2031cb`) and the 4th on 29 to 30 Apr 2026 (`7cd616bf`). **No 2025 edition:** the gov.ie archive lists only "DRR Conference 2023" and "DRR Conference 2024" before the 4th, so the series moved from November 2024 to April 2026. **No next edition announced** (searches `search-aidrr-1.txt`). Cadence set to annual from the 2023 words; the gap is noted here.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (3rd, in app) | 7 to 8 Nov 2024 | Dundalk (in app; the 2024 agenda gives no venue) | agenda and biographies PDF `8c2031cb` |
| 2026 (4th, in app) | 29 to 30 Apr 2026 | Ballymascanlon House Hotel, Dundalk (in app) | gov.ie conference page `7cd616bf` |

- **For the owner:** the organiser detail on the 2024 and 2026 editions cites the Dundalk Democrat article of Aug 2022 (`3b0f92ce`), which is about the 2022 conference. The organiser is the same (OEP), so it was left as is; the organiser presences added below cite the right pages.

Our accounts (written kept):
- 2024: organiser Office of Emergency Planning (Margaret Stanley, head); presenters Department of Defence (IE) (Jacqui McCrum, Secretary General), National Directorate for Fire and Emergency Management (Keith Leonard, Workshop 1 chair), Cork City Council (David Joyce, Director of Service), Department of Civil Protection and Emergency Management (IS) (Ingibjörg Lilja Ömarsdóttir), Fermanagh and Omagh District Council (GB) (Alison McCullagh, Chief Executive), National Crisis Centre (NCCN) (BE) (Lien Vermeire, communications officer). The speakers named were already appearances where we had them; no new contacts.
- 2026: organiser Office of Emergency Planning; presenters Department of Defence (Jacqui McCrum), National Crisis Centre (NCCN) (Kim Schildermans), National Emergency and Civil Protection Authority (PT) (Carlos Mendes; the page says "Portuguese National Authority for Emergency and Civil Protection", confirmed by name).
- Not loaded: "Ministry of Defence, Sweden" (no Swedish MoD account; the matcher's many "Ministry of Defence" hits are other countries, namesakes), Belgian and San Marino "Civil Protection" hits (inside other names), Monaghan County Council (named only as the lead of a research study, not as present), Met Éireann, OPW, EirGrid, National Cyber Security Centre, Department for Infrastructure (NI), The Executive Office, UK Cabinet Office, OECD, DCU (not accounts we hold).
- No partner, priority partner or SSP account.

Agenda (session kept; 2024 check set; the 2026 check was already in the app, published with 0):
- 2024: perimeter_critical_infrastructure "Benefits of Stress Testing Critical Infrastructure Resilience" (Workshop 4, 7 Nov 2024; chair Margaret Stanley, OEP, linked; David Ferbrache, Robert Koch, Jane Hughes, Deirdre Morris, organisations not joined to names because the PDF table lists them in a separate column). No drone session.
- 2026: transboundary crisis panel and four workshops; no session on the ten topics (Workshop 4's "infrastructure disruption" is one scenario of a simulated exercise, not a session on it).

Competitors: none.

Loader results: 11 presences; 1 session, 5 speakers; 1 cadence; 1 agenda check. 0 skips.

## Priority partners checked by name (all six series)

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none on any saved page of this batch (the matcher checks every partner, priority first, and 3-letter names). A grep of every saved text for Skydio, BRINC, Flock, Axon, DJI, Autel and Parrot found nothing.

## Not proven (summary)

- Tilanne- ja johtokeskusseminaari: 2025 website (Wayback copy only); organiser (no "järjestää" words); no 2027 date.
- Türkiye İtfaiye Eğitim Akademisi Çalıştayı: programme (themes only); named fire chiefs of other metropolitan municipalities.
- Сигурност и безопасност на Черно море: nothing further (one-off round table).
- Цивільний захист в умовах війни: 2025 programme (not published); 2027 edition (not announced).
- DFV-Bundesfachkongress: 2027 day (8 vs 9 Sep 2027); 2024 partner list (not in the PDF text).
- All Island DRR Conference: 2024 venue (not on the agenda PDF); next edition.

## For the owner (summary)

- Rename "13. Bundesfachkongress" to "DFV-Bundesfachkongress".
- Confirm the 2027 Bundesfachkongress day.
- Pelastusopisto's autumn situational-picture seminar could be its own series.
- Five Pending review attendee appearances on the Turkish workshop.
- All Island DRR organiser detail cites a 2022 article.

## Progress log

- Batch started; app state read.
- Tilanne- ja johtokeskusseminaari done.
- Türkiye İtfaiye Eğitim Akademisi Çalıştayı done.
- Сигурност и безопасност на Черно море done.
- Цивільний захист в умовах війни done (resumed after a network drop: the failed writes left nothing; re-run after fresh dry runs).
- DFV-Bundesfachkongress done.
- All Island Disaster Risk Reduction Conference done; batch complete, QUEUE marked done.
