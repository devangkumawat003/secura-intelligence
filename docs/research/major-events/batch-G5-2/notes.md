# Major events batch G5-2, 23 Nov 2026

Series (already in the app, list.md group 5a): Κλιματική Κρίση και Πολιτική Προστασία, ISAF International, LE GIORNATE DI POLIZIA LOCALE E SICUREZZA URBANA, Belügyi Drón Kupa, ICAR Congress, congres crisisbeheersing. Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt`.

## In the app before this batch (read 23 Nov 2026)

- Κλιματική Κρίση και Πολιτική Προστασία (GR, annual) `aad0eb55`: 2026 only (27 to 28 Feb 2026, Παιανία, MEC; organiser ΚΕΔΕ; 24 appearances). No presences, no sessions, no agenda check.
- ISAF International (TR, annual) `701204e2`: 2025 (8 to 11 Oct 2025; venue and website details, nothing else), 2026 (7 to 10 Oct 2026; 16 municipal delegations, 9 appearances, 1 drone session, no agenda check), 2027 (29 Sep to 2 Oct 2027; agenda "not published"). No 2024 edition. The separate "FDIC" series `4a17542c` (batch 7) is left alone.
- LE GIORNATE DI POLIZIA LOCALE E SICUREZZA URBANA (IT, annual) `3bac3aca`: 2026 only (17 to 19 Sep 2026, Palazzo dei Congressi Riccione; Emilia-Romagna Region presenter, 24 speakers, 1 drone workshop, agenda check). No 2024, 2025 or 2027 edition.
- Belügyi Drón Kupa (HU, annual) `5a1aacea`: 2025 (17 Sep 2025; 8 presences, 7 appearances, 2 drone sessions, agenda check), 2026 (15 to 16 Sep 2026; 19 presences, 5 appearances; agenda "recap pages only"). No 2024 edition.
- ICAR Congress (series city Jackson Hole, US) `7a7b3c9e`: 2025 (7 to 12 Oct 2025, Jackson Hole; 2 presenters, 19 speakers; no agenda check), 2026 (6 to 10 Oct 2026, Innsbruck; 5 presences, 31 speakers, 3 drone sessions; no agenda check), 2027 (19 to 24 Oct 2027, Sinaia; agenda "not published"). No 2024 edition.
- congres crisisbeheersing (NL, annual) `f7982c34`: 2025 (21 May 2025, Bussum; 20 speakers; no agenda check), 2026 (20 May 2026, Spant, Bussum; 19 speakers; agenda "no drone words"), 2027 (19 May 2027; agenda "not published"). No 2024 edition. No presences.

## 1. Κλιματική Κρίση και Πολιτική Προστασία (ΚΕΔΕ thematic conference), series `aad0eb55`

Organiser: ΚΕΔΕ (Κεντρική Ένωση Δήμων Ελλάδας) with its Επιτροπή Πολιτικής Προστασίας & Κλιματικής Κρίσης, held "στο πλαίσιο της 8ης διεθνούς έκθεσης «Verde.Tec / Τεχνολογίες Περιβάλλοντος»" (`cd6fbd49`).

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 27 to 28 Feb 2026 | Μεσογειακό Εκθεσιακό Κέντρο (MEC) Παιανίας | announcement `cd6fbd49`, opening day `a68b6692`, wrap-up `28f2b571`, programme PDF `d78fa86a` (new) |

- **No other edition.** KEDE's site and Greek press searches (search-01.txt) give only the February 2026 thematic conference; no 2024 or 2025 edition and no 2027 announcement. The KEDE annual congress (ΕΤΗΣΙΟ ΤΑΚΤΙΚΟ ΣΥΝΕΔΡΙΟ, batch G5-1) is a separate series. **For the owner:** the series cadence "annual" is not stated on any page.
- Our accounts and partners: matcher found 0 candidates on the programme, opening and wrap-up pages. The 24 appearances already in the app cover the ministers, secretaries general and mayors on the programme.
- Agenda (check set: published, 0 drone sessions, programme `d78fa86a`): four thematic sessions (inter-municipal cooperation, legal framework and funding, prevention and recovery, island and mountain municipalities), good practices, and "Σύγχρονα Ψηφιακά Εργαλεία στην Εκπαίδευση και στην Πρόληψη". No session on the ten topics. The wrap-up says Γιώργος Μπάμπαλης "παρουσίασε τη φιλοσοφία και τις δυνατότητες των τεχνολογικών συστημάτων πυρανίχνευσης με τη χρήση τεχνητής νοημοσύνης" inside the digital tools session; no camera or video words, so not loaded as ai_video_analytics.
- Competitors: none named. The Verde.Tec exhibitor list was not checked (the series is the conference, not the fair).
- Loader results: 1 agenda check. 0 skips.

## 2. ISAF International (Marmara Fuarcılık, İstanbul), series `701204e2`

The separate "FDIC" series `4a17542c` (batch 7, so that "FDIC International" would not join ISAF) was not touched.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (28th, new) | 9 to 12 Oct 2024 | İstanbul Fuar Merkezi (İFM) | closing report `35ce98f7` ("9-12 Ekim 2024", "28. kez kapılarını açan ISAF International Fuarı"); exhibitor list (Wayback, 3 Aug 2024) `1db694db` |
| 2025 (29th, in app) | 8 to 11 Oct 2025 | Istanbul Expo Center (in app) | closing report `b1b137ee` ("8-11 Ekim 2025"); exhibitor list (Wayback, 17 Jul 2025) `138583b1` |
| 2026 (in app) | 7 to 10 Oct 2026 | (in app) | programme `6bbc6649`, speakers `681d60c1`, exhibitor list "Katılımcılar 2026" `0ce9d86e` (new) |
| 2027 (in app) | 29 Sep to 2 Oct 2027 | İstanbul Fuar Merkezi (in app) | home page `78d118f8` |

- Tooling: the exhibitor lists are logo galleries; our reader keeps only the stand numbers. The rows were saved as the organiser page's text (`save-pasted.mts` FEED_TEXT, `isaf-exhibitors-feed.json`): 2026 from the live page (151 rows: the logo's title, the exhibitor's website link and the stand, as given); 2024 (111 rows) and 2025 (83 rows) from Wayback copies, where a logo carries alt text on 40 and 20 rows only and otherwise only its image file name (kept as "logo <file>"). The 2025 page `isaf-2025-katilimci-listesi` and the 2024 page are gone from the live site (404). The sponsor page shows two logos (Hikvision, Okisan), not our accounts or partners.
- Our accounts and partners: matcher found 0 candidates on the three exhibitor lists and both closing reports. On the 2026 programme and speakers page it found only namesakes, not loaded: "Securitas, Türkiye Teknoloji ve Ürün Glş. Müdürü" (Alper Seyhan) is Securitas Türkiye, a country company we do not hold (the Securitas AB group account is not used for a named country company); "ISS Proser" (Erdem Atay) is not ISS A/S. G4S (Kağan Gümüş, "G4S, Genel Müdür", moderator) and TAV Güvenlik are not accounts of ours. The 16 municipal fire delegations and 9 appearances already in the app for 2026 stand.
- Agenda:
  - 2024: no programme found (the closing report lists none; no programme page archived). Check set "not published".
  - 2025: the closing report lists the four-day conference (Yangın Konferansı with Falckon, ASIS Türkiye, GÜSOD, TÜBİFED, Emniyet Genel Müdürlüğü Özel Güvenlik Denetleme Başkanlığı, Yapay Zeka sempozyumu); no session title on the ten topics ("Orman Yangınlarına Teknolojik Yaklaşım" names no drone). Check set: published, 0.
  - 2026 (5 sessions added, 11 speakers; check set: published, 1 drone session): perimeter_critical_infrastructure "Kritik ve Teknolojik Tesisler: Veri Merkezleri, Enerji Depolama Tesisleri, Güneş Enerji Sistemleri" (8 Oct, Ana Salon; moderator Fatih Bilgin, International Surface Protection; Antolin Pardo, Hilti; Engin Pekyılmaz; Murat Başlı, Denizli İtfaiye) and "Kritik Altyapılar ve Güvenlik Uygulamaları" (9 Oct; moderator Turgay Şahan, GÜSOD / TAV Güvenlik; Catherine Piana, CoESS; İbrahim Bulut); remote_monitoring "Geleneksel Altyapılardan Akıllı Operasyon Merkezlerine: Mevcut CCTV Sist.Dönüşümü …" (Volkan Özdil, Tepe Güvenlik); ai_video_analytics "Güvenlikte Yapay Zeka Desteği ve Kullanım Alanları" (Uniview: Burhan Acar, Yavuz Alkan) and "Avenir 4 Solar ve Yapay Zekâ Destekli Kamera Teknolojileri" (Ahmet Keleş, Avenir A.Ş.). Already in the app: drones "Yeni Nesil Haberleşme ve Görev Yönetimi Sistemleri / Drone Teknolojileri Simülasyonu" (Ser Elektronik). Not loaded (no topic words): "Operasyon Merkezi İşleyişi" demo, AI fire detection talks, "Termal Kameralar ile Arama Kurtarma ve Yangın Güvenliği", mobile camera and fleet video talks.
  - 2027: "not published" (in app).
- Competitors: no Skydio, BRINC, Flock Safety, Axon or DJI reseller on the 2024 to 2026 lists; the only robot maker is KR Robot (krrobot.co.kr, 2026, 2A-23).
- Loader results: 1 new edition (2024, dated from the report); 3 details; 5 sessions, 11 speakers; 3 agenda checks. 0 skips.

## 3. LE GIORNATE DI POLIZIA LOCALE E SICUREZZA URBANA (Gruppo Maggioli, Riccione), series `3bac3aca`

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (43ª, new) | 19 to 21 Sep 2024 | Riccione | programme "Programma 2024" (Wayback, 12 Aug 2024) `9c13d650`; exhibitor list "Elenco espositori 2024" (Wayback, 16 Jul 2024) `e2df22d3`; workshop pages (Wayback) `7c8e0305`, `9030d6cb`, `bd52a6e3` |
| 2025 (44ª, new) | 18 to 20 Sep 2025 | Palazzo Congressi Riccione | "Programma 2025" `7d557ebd`; "44a edizione 18-19-20 settembre ‘25 Palazzo Congressi Riccione" (Wayback, 13 Aug 2025) `609b3925`; exhibitor list `9b137e30`; workshop pages `d637b18a`, `f62deeba`, `781eb505`, `97e90d2b`, `de378dde` |
| 2026 (45ª, in app) | 17 to 19 Sep 2026 | Palazzo dei Congressi Riccione (in app) | programme PDF `ff079266` (in app), exhibitor list `752d686b`, closing press release `de30e25a`, workshop pages `5f38a913`, `f1bf18cd`, `384372f5`, `3fce35d2`, `7f633a5d` |
| 2027 (46ª, new) | 16 to 18 Sep 2027 | Riccione | `de30e25a` ("Appuntamento a Riccione dal 16 al 18 settembre 2027 per la 46ma edizione") |

- Tooling: the exhibitor lists are logo walls (website link and logo image only); saved as the organiser page's text (`save-pasted.mts` FEED_TEXT, `giornate-exhibitors-feed.json`: the page's edition heading, then "website · logo <file>" per exhibitor; 2024: 92, 2025: 71, 2026: 107 rows). The floor plan PDF (`Piantina.pdf`) carries stand numbers only, not names, and was not saved. Every 2025 and 2026 workshop page (115) was read; the 2024 topic workshops were opened from Wayback copies.
- Our accounts and partners (written kept):
  - Partner Milestone Systems: exhibitor 2024 ("https://www.milestonesys.com/it/ · logo Milestone-Logo-Clear-Blue.png", `e2df22d3`) and 2026 (`752d686b`). Not on the 2025 list.
  - Emilia-Romagna Region: presenter 2024 (session AS5, `9c13d650`), presenter and exhibitor 2025 ("STAND REGIONE EMILIA-ROMAGNA - Piano rialzato Palazzo del Turismo", `7d557ebd`), exhibitor 2026 ("Regione Emilia-Romagna, presente con uno stand", `de30e25a`; presenter row already in the app).
  - Not loaded: Leica Geosystems (leica-geosystems.com, logo "Hexagon-CoBrand-LGS", 2024 to 2026) is a Hexagon company but not Hexagon's own name or website; Secom Italia (secomitalia.com) is not SECOM Co., Ltd. or Secom plc; Carabinieri, Polizia di Stato and Guardia di Finanza are only named inside a 2024 talk title; "Ministero dell’Interno della Lituania" (Viktoras Grabauskas, 2026) is not our Italian ministry and we hold no Lithuanian public security service.
- Agenda (11 sessions added, 29 speakers; checks set for 2024 to 2027):
  - 2024: drones, public_safety_drones "FOTOTRAPPOLE E DRONI CONTRO GLI ABBANDONI E I DEPOSITI INCONTROLLATI DI RIFIUTI" (UPLI, 21 Sep, Costanza; moderator Giuseppe Izzo; Agostino Ghiglia, Garante Privacy, on "Come e quando è legittimo l’impiego di droni da parte della PL"; Roberto Riva Cambrino, PL Modena; Gaetano Alborino; Massimiliano Mancini); ai_video_analytics "NUOVE TECNOLOGIE PER LA SICUREZZA URBANA INTEGRATA PRIVACY E INTELLIGENZA ARTIFICIALE" (Maggioli with Hikvision; Marco Pili, Hikvision, on AI in video surveillance). Check: published, 1 drone session.
  - 2025 (no drone session; check published, 0): ai_video_analytics "SMART CITY PER LA SICUREZZA URBANA E STRADALE" (video analisi avanzata; Maggioli, Roma Servizi per la Mobilità), "VIDEOSORVEGLIANZA MOBILE RICOLLOCABILE INTELLIGENTE" (PL Sulmona, PL Gambettola), "VIDEOSORVEGLIANZA E INTELLIGENZA ARTIFICIALE" (Circolo dei 13 with Amped Software; moderator Marco Agostini, PL Venezia; PL Verona, Comune di Udine), "VIDEO ANALISI INTELLIGENTE" (Alma Sicurezza workshop).
  - 2026 (check updated: all workshop pages read, 1 drone session, the CS6 DRONI workshop already in the app): ai_video_analytics "IL VIDEOCONTROLLO: INTERESSE PRIVATO vs INTERESSE PUBBLICO" (Maggioli), "IL DILEMMA DELLA VIDEOSORVEGLIANZA MOBILE FRA AI E PRIVACY" (Ekiller; PL Corbetta, Jesi, Ravenna, Buccinasco), "SICUREZZA URBANA E INTELLIGENZA ARTIFICIALE" (UPLI; PL Benevento, PL Oleggio), "Autosc@n PattuglIA" (Concilia, AI video analysis); perimeter_critical_infrastructure "Italia e Lituania … infrastrutture critiche urbane" (ANVU; Viktoras Grabauskas).
  - 2027: not published.
- Competitors: **Axon** exhibited in 2024, 2025 and 2026 (axon.com on all three lists) and ran the 2024 workshop "TASER: SICUREZZA DELLE COMUNITÀ E TUTELA DELLA VITA" (A cura di AXON; Luca Mascelloni, CEO Axon Enterprise Italia; `bd52a6e3`); Edoardo Ferrero (Axon Enterprise) spoke in the 2025 IPTS session "INTELLIGENZA ARTIFICIALE E PRONTO INTERVENTO" (`de378dde`). The 2023 Axon workshop page (Taser 10 with "droni collegati in live streaming con la Centrale Operativa") is a 2023 edition page and was not used. Intellitronika (intellitronika.com) exhibited in 2024 and 2026. No DJI, Skydio, BRINC or Flock Safety.
- Loader results: 3 new editions (2024, 2025, 2027, all dated); 3 venue and date details written plus 4 dates; 4 account presences; 2 partner presences; 11 sessions, 29 speakers; 4 agenda checks. Dry-run fixes: the press release names the event "Giornate di Polizia Locale e Sicurezza Urbana" (no "LE"), so the 2027 rows and the 2026 presence used those words with "join": true (score 0.98 to the existing series).

## 4. Belügyi Drón Kupa (Belügyi Tudományos Tanács, Remeteszőlős), series `5a1aacea`

Organiser: Belügyi Tudományos Tanács (BTT), with the Széchenyi István Egyetem Digitális Fejlesztési Központ and Cloud for Intelligent Airspace Zrt. (Cloudia). A one-day (2024) then two-day (qualifier and final) drone competition for law enforcement teams, held at the Rendőrségi Oktatási és Kiképző Központ in Remeteszőlős.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (I., new) | 7 Oct 2024 | Rendőrségi Oktatási és Kiképző Központ Rendőrképző Objektuma | BTT 2024 events page (page text) `51a3762b` ("2024. október 7-én"; organiser and venue loaded); results `d016d1d8` (ddc.sze.hu), `afbcc50d` (katasztrofavedelem.hu), `55791591`; 2025 announcement `1b92e0a0` |
| 2025 (II., in app) | 16 to 17 Sep 2025 (was 17 Sep only; corrected) | Rendőrségi Oktatási és Kiképző Központ Rendőrképző Akadémia | police.hu `2a795558` ("2025. szeptember 16-17-én ismét megrendezik immár a II. Belügyi Drón Kupa"); programme PDF `6e8feac6` (qualifier 16 Sep, final 17 Sep) |
| 2026 (III., in app) | 15 to 16 Sep 2026 | same | BTT 2026 events page (page text) `1c31d8b5`; `943cd98c`, `cca895ff`, `8cdb1920`, `6980dd72` |

- No 2027 announcement found. The BTT event pages save as their first section only through the reader (`b75964c4`, `9dab5e72`: not evidence); both were saved again as the organiser page's text with `save-pasted.mts`.
- Our accounts and partners (written kept):
  - 2024 (15 six-person teams): National Ambulance Service (delegation; "míg az első helyet az Országos Mentőszolgálat zsebelhette be"), National Tax and Customs Administration (delegation; its drone pilots competed), National Directorate General for Disaster Management (delegation; "amely két csapatot is indított a drónkupán", 3rd and 5th). Appearances (attendee, competitor): Vaskó László, tűzoltó alezredes, Szabolcs-Szatmár-Bereg County Disaster Management Directorate (best drone pilot; new contact, not verified: page older than 12 months), and existing contacts Bodó Bence, Olasz András, Szapanidisz Arisz (BM OKF teams).
  - 2025 and 2026: the 8 and 19 presences already in the app stand (2026 podium on `1c31d8b5`: Békés County Police HQ, Készenléti Rendőrség XXII. Bevetési Osztály Nyírbátor, Somogy County Police HQ). Matcher on the 2025 programme found the partner Drone2B (already an exhibitor row) and national police speakers that belong to the innovation day.
  - Not loaded: Országgyűlési Őrség (2nd in 2024) and Országos Polgárőr Szövetség: no account; Terrorelhárítási Központ and Országos Vízügyi Főigazgatóság were invited in 2024 but "nem vettek részt a versenyen".
- Agenda: 2024 check set "not published" (no programme; recaps list the tasks: test questions, Capture the Flag, technical skills, missing person search). 2025 (published, 2 drone sessions) and 2026 ("recap pages only") left as they were. The talks at the "II. Belügyi Innovációs Nap" held alongside in 2026 (for example "Autonóm drónok MI-alapú kooperatív pályatervezése rendészeti, védelmi alkalmazásban", Péni Tamás, HUN-REN SZTAKI, `cca895ff`; programme PDF `bm-tt.hu/wp-content/uploads/2026/09/program_II.-Belugyi-Innovacios-Nap_-honlapra-1.pdf`) belong to the separate series "BELÜGYI INNOVÁCIÓS KÉPESSÉGEK SZAKMAI BEMUTATÓ" (batch G5-13), so they were not loaded here.
- Competitors: none named. Cloud for Intelligent Airspace Zrt. (Cloudia) runs the competition; teams fly drones supplied by Széchenyi István Egyetem ("A csapatok a Széchenyi István Egyetem által biztosított drónokkal versenyeznek"). No drone brand is named.
- Loader results: 1 new edition (2024) with dates, venue and organiser; 2025 dates corrected; 3 presences; 1 new contact, 3 linked; 4 appearances; 1 agenda check. 0 skips on write (dry-run fix: the katasztrofavedelem.hu page names the cup only in inflected form, so all 2024 rows hang on the ddc.sze.hu event page).

## 5. ICAR Congress (International Commission for Alpine Rescue), series `7a7b3c9e`

Moves city every year (one series; the app's series city is Jackson Hole). Host member organisation changes each year.

| Edition | Dates | City, host | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 15 to 20 Oct 2024 | Thessaloniki, Hellenic Rescue Team (HRT) | "Congress 2024 in Thessaloniki / Greece" `7299fa4c` ("15. - 20.10.2024"); schedule PDF `6f154000`; programme article `8de48e10` |
| 2025 (in app) | 7 to 12 Oct 2025 | Jackson Hole | schedule PDF (version 7 Oct 2025) `f52ac2cf` |
| 2026 (in app) | 6 to 10 Oct 2026 | Innsbruck, Austrian Mountain Rescue (ÖBRD) | programme PDF `5b5d5b75` ("October 6 – 10, 2026"); icar2026.at `e7f910ee` gives "6–11 October 2026" (arrival to departure); app date left |
| 2027 (in app) | 19 to 24 Oct 2027 | Sinaia | `aa05250b` |

- Our accounts (written kept; all presenters, from the speakers' organisations on the schedules):
  - 2024: Tatra Volunteer Mountain Rescue ("Hornowski (TOPR)"), Austrian Mountain Rescue ("Martin Gurdet (ÖBRD)"), Civil Guard ("The training of mountain rescuers of the Civil Guard", GC-GREIM), Financial Guard ("A Discussion Paper of Guardia di Finanza", SAGF).
  - 2025: Tatra Volunteer Mountain Rescue (Andrzej Gorka), Norwegian Air Ambulance Foundation (Sigurd Mydske), Mountain Rescue England and Wales (Nigel Harling), Civil Guard (Alberto Martinez, "Guardia Civile (Spain)"), Swiss Alpine Rescue ("Rolf Gisler / ARS"; ICAR's own partners page names "ARS Alpine Rettung Schweiz (REGA/SAC) · https://www.alpinerettung.ch", saved as page text `0d5d4504`).
  - 2026: Swiss Alpine Rescue ("Swiss alpine rescue – A key link in the rescue chain", Andrea Dotta/ARS). The 5 presences already in the app stand.
  - Not loaded: "Bergamo" (the Italian Alpine Club's huts, not the city), "Mountain Rescue Service" (generic words, not the Slovak service); SAGF in 2025 and MREW in 2026 appear as abbreviations only. No partner or SSP account on any schedule.
- Agenda (8 sessions added, 11 speakers; checks set for 2024, 2025, 2026):
  - 2024 (2): drones, public_safety_drones "Parallel Use of Helicopters and UAVs in Police" (title runs on as "Missions" in another cell of the PDF; AIRCOM, 17 Oct; Alexander Mois, PHSB), "UAS training and Operational Feedback" (AIRCOM, 18 Oct; Benjamin Macht, QFES).
  - 2025 (6): "A different approach to drone deployment" (Rolf Gisler, ARS), "From Innovation to Intervention - The Impact of Drones and AI in Mountain Rescue" (Salvamont), "Drone-delivery of an Automated External Defibrillator in Mountainous Areas" (Giacomo Strapazzon, CNSAS / Eurac Research; MEDCOM), "Integration of Drones in Norwegian SAR Operations" (Norwegian Red Cross, Norwegian Peoples Aid), "Drones in Aviation SAR" (Will Smith, ICAR Interdisciplinary Drone Workgroup Chair, Teton County SAR; Renaud Guillermet), "Lessons from Scotland; Challenges of Operating Drones in Mountain Rescue" (Tom Nash, SARAA). Sessions that run across several commission columns were loaded with the TERCOM track.
  - 2026: 3 drone sessions already in the app (DRONES block); check set.
- Competitors: none. ICAR's partners are mountain equipment and helicopter firms (Airbus Helicopters, Bell, Petzl, Recco AB, Centum Research & Technology / Lifeseeker, others); no DJI, Skydio, BRINC, Flock Safety or Axon. No exhibitor list per edition exists.
- Loader results: 1 new edition (2024, dated); 10 presences; 8 sessions, 11 speakers; 3 agenda checks. Dry-run fixes: the 2026 programme does not carry the series name, so the 2026 row hangs on the Air Zermatt page with the series alias ("join": true; the plain name "ICAR" would have made a new series); multi-column tracks and a city on the dates row removed.

## 6. congres crisisbeheersing (NIPV with the Vakraad Risico- en crisisbeheersing), series `f7982c34`

The 2024 edition was named "congres Veerkrachtige crisisbeheersing"; NIPV's 2026 page calls 2026 "de derde editie van het congres Crisisbeheersing", and Brandweer Nederland's 2024 page says the 2024 congress "beoogt ... de eerste editie te zijn van een jaarlijks terugkerend groot congres Crisisbeheersing". Same series; 2024 joined it ("join": true, score 0.65). **For the owner:** the series has no alias for the 2024 name; no tool here adds aliases.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (1st, new) | 15 May 2024 | Bussum | registration site `2306c14c` ("2024-05-15"), NIPV news `127e5546` ("15 mei 2024", "dat vandaag wordt gehouden in Bussum"), Brandweer Nederland event page `ac31af98` |
| 2025 (2nd, in app) | 21 May 2025 | Spant, Bussum | NIPV session bundle `8f56160a` |
| 2026 (3rd, in app) | 20 May 2026 | Spant, Bussum | event page `8ecb5500`, `a0269a6b`, news `bdb4cd2a` |
| 2027 (in app) | 19 May 2027 | not stated | `a0269a6b` |

- Cadence set to annual from the page's words ("een jaarlijks terugkerend groot congres Crisisbeheersing", `ac31af98`).
- Our accounts (written kept; none before this batch):
  - Netherlands Institute for Public Safety (NIPV): organiser 2024 ("organiseert het NIPV in samenwerking met de Vakraad") and 2026 ("organiseerden het NIPV en de Vakraad Risico- en crisisbeheersing van de RCDV").
  - 2025 presenters (speakers' organisations in the bundle): Safety Region Amsterdam-Amstelland (Jan Bos), Safety Region Zeeland (Esther de Kruyf), Safety Region Noord-Holland Noord (Lionique Engel), Municipality of Den Haag (Noor Duisterhoff), Netherlands Police (Jan van Loosbroek, "politiechef , Eenheid Limburg").
  - 2026 presenters: Municipality of Den Haag (Tarwekamp session), Safety Regions Amsterdam-Amstelland, Groningen, Zaanstreek-Waterland, Utrecht and Limburg-Noord, Netherlands Police (Izanne de Wit).
  - Not loaded: matcher hits on generic words ("veiligheidsregio en gemeente", "politiek", "civiele bescherming" matched to Belgian Civil Protection); Rijkswaterstaat only as part of "een gevarieerd gezelschap" of session participants (no attendance proof per the method); Gemeente Amsterdam (not one of the matched accounts). No partner or SSP account; the congress has no exhibitors.
- Agenda: 2024 check "not published" (only the three session lines are public); 2025 check published, 0 drone sessions, all 16 deelsessies read, 1 session added: perimeter_critical_infrastructure "De weerbare Eemshaven" (Pieter van der Wal, Groningen Seaport; Derek Riezebosch, DNV; threats to energy, data centres and port logistics). 2026 ("no drone words") and 2027 ("not published") left as they were. AI appears only as "AI in Crisisbeheersing: Redder in Nood of Risicofactor?" (2025), with no video or camera words.
- Competitors: none.
- Loader results: 1 new edition (2024; dates, city, organiser); 1 cadence; 14 presences; 1 session, 2 speakers; 2 agenda checks. Dry-run fixes: the 2026 organiser words were on the event page, not the news page; "join": true for the 2024 name.

## Batch totals

- New editions: 7 (ISAF 2024; Giornate 2024, 2025, 2027; Belügyi Drón Kupa 2024; ICAR 2024; congres crisisbeheersing 2024), all dated from the organisers' pages; dates corrected: Belügyi Drón Kupa 2025.
- Presences written kept: 31 account rows (Emilia-Romagna Region 4; National Ambulance Service, National Tax and Customs Administration, National Directorate General for Disaster Management 2024; 10 ICAR presenters; NIPV organiser 2, Dutch safety regions, Den Haag and Netherlands Police 12) and 2 partner rows (Milestone Systems, Giornate 2024 and 2026). App state after: `app-after.txt`.
- People: 1 new contact (Vaskó László), 3 linked, 4 appearances.
- Sessions: 25 added with 53 speakers (ISAF 5, Giornate 11, ICAR 8, crisis congress 1): drones and public_safety_drones 9, ai_video_analytics 11, perimeter_critical_infrastructure 4, remote_monitoring 1. All S-local-110 topics accepted.
- Agenda checks: 14 set; 1 cadence (congres crisisbeheersing, annual).
- Loader skips on write: 0. Every dry run was cleaned first (fixes listed per series).
- Competitors seen: Axon at Le Giornate 2024 to 2026 (exhibitor; TASER workshop 2024; speaker 2025). No Skydio, BRINC, Flock Safety or DJI reseller at any of the six series.

## Progress log

- Batch started; app state read.
- Κλιματική Κρίση και Πολιτική Προστασία done.
- ISAF International done.
- LE GIORNATE DI POLIZIA LOCALE E SICUREZZA URBANA done.
- Belügyi Drón Kupa done.
- ICAR Congress done.
- congres crisisbeheersing done.
- Batch done; QUEUE.md updated.
