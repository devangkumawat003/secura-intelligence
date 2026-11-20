# Event size research, batch 1 (19 Nov 2026)

Batch: 184 series, 234 editions. Stopped early on the coordinator's request (owner moved to a deep pass on the top 100 events). Not every series got a full search.

Files:
- `batch-1-figures.json`: 104 figures, 57 series. Dry run of `load-edition-figures.mts`: 104 pass, 0 skipped.
- `batch-1-details.json`: 320 rows (website 144, organiser 65, venue 63, start_date 26, end_date 22). 118 of 184 series have a website row; 25 series have dates. Dry run of `load-edition-details.mts` on the 333-row version: 320 pass, 13 skipped; the 13 were removed (3 NestGen websites, our own event; 10 dates the loader's parser could not read from the words: "18–19 november ... 2026", "28. und 29. September 2026", "7 e 8 ottobre 2026", "15 and 16 September 2026", "30. oktoobril 2026" and APCO's "11/16/2026 » 11/19/2026" style). The matching end dates that passed were kept. These pages are saved, so the start dates can be added by hand.
- Raw output: `batch-1-search-<k>.txt` (k = 1 to 22), `batch-1-picks-<k>-<cc>.tsv` and `batch-1-save-<k>-<cc>.txt` (k = 1 for the main pass, 2 for the website pass).

## Found

57 series have at least one figure. The largest by attendees:

| Event | Edition | Attendees | Basis |
| --- | --- | --- | --- |
| LIMA (Langkawi) | 2025 | 350,000 | expected ("aims to attract") |
| Διεθνής Έκθεση Θεσσαλονίκης (90th) | 2026 | 200,000+ | reported |
| Salon des maires (parallel to the Congrès des maires) | 2025 | 65,672 | reported |
| SICUR | 2026 | 47,000+ | reported |
| CSPI-EXPO (国際 建設・測量展) | 2025 | 44,678 | reported |
| Milipol Paris | 2025 | 32,035 | reported |
| LIMA (trade visitors, previous edition) | 2023 | 30,000 | reported |
| BSDA | 2026 | 30,000+ | expected |
| SOBRA | 2023 | 20,000 | reported |
| Future Minerals Forum | 2025 | 18,000 | reported (brochure table) |
| IACP Annual Conference | 2026 | 16,000+ | typical |
| XPONENTIAL | 2024 | 7,500 | reported |

Editions referenced by `event` because they are not in the batch: SOBRA 2023, LIMA 2023, MSPO 2026 (figures were later dropped, see Left out) and 2027, Journées Drones 2026, Future Minerals Forum 2026 and 2027, Drontex 2026, Harjumaa VI Omavalitsuspäev 2026, Romanian Security Summit 2027, XPONENTIAL 2027, GSX 2027, IACP 2027, APCO Canada 2027, Tulimeri 2027.

## Not found (no figure)

127 series have no figure. Most are small seminars, study days, ministry meetings and workshops that publish no numbers, or series I did not reach before the stop. Each got one Firecrawl search unless noted:

Congrés AEPSP Andorra (only "un centenar", a word, no digits); Milestone XPerience/Technology Days (Dubai, South Pacific, UK, Benelux, Qatar, Romania: vendor events, no counts); Albanian police safety centres conference; FO-Fachtagung; Österreichischer Städtetag; eCommerce Day Sarajevo; FBiH DRR platform conference; SiZco; Autonomous Summit Antwerp; WCO Europe heads of customs 2025; Drones and security Brussels; Fireforum Congres (partner dossier has no attendance); Missing Children Europe (only membership counts); BULGARIA Montana; Drone Expo Summit Sofia (16,000 visitors is the host fair MachTech and Inter Drone Expo, left out); XCity Balkans; Burgas border seminar; APCO Canada; Colloque ISP; Fachtagung Bedrohungsmanagement; Schweizer Kongress für Notfallmedizin; UCPM Directors General meeting Cyprus (Lithuanian page would not save, 403); Aktuální bezpečnostní hrozby; Celostátní konference městské policie (report page 403); Fórum pro města (only "dvě stě" in words); Mezinárodní konference městských policií; Požární ochrana Ostrava; Vnitřní bezpečnost a odolnost státu; Innovationskonferenz Drohnen; Münchner Feuerwehr Symposium; Havnekonference; four Estonian seminars; Aerial Cities; Congreso Nacional de Bomberos; Drone Future; Tarragona port drone day; Mijas drone day; Security Forum Barcelona; Drone Seminar Mikkeli (search hit the Firecrawl rate limit); Ensihoidon johtaminen; Palopäällystöpäivät ("satoja", no number); Pelastustoimen ajankohtaispäivät; Tulimeri (yearly list on the page stops at 2020 in the saved copy); Counter UAS Homeland Security Europe; DSEI UK; Farnborough 2026 (only a trade-press profile with 2024 numbers, left out); customs directors Athens (two duplicate series, 73 and 75); HVZ autumn meeting; Vatrodojava; Életmentő készségek; Szélsőséges időjárási események; All Island DRR; Civil Defence Officers Association (only Facebook); Elios 3 demo; Order of Malta cross-border EMS; Á vakt fyrir Ísland; Almannavarnir conference; Bari SecurCity; EXPÒL; Stati Generali; Gaisrinė ir civilinė sauga (page 404); 5G4LIVES; BSRBCC heads conference; Ogre dual-use forum; Latvian civil defence workshop; Together for Security; Rabat prisons design; WASP Workshop; Budva consultations; Skopje gender DRR; Ohrid security conference (an undated "more than a hundred"); MIT Annual Tax Conference; Deep Dive Proeftuin; DroneBoost; NEDS (registration notices only); V&VN Congres Ambulancezorg; Brannkonferansen; Redningskonferansen; Unmanned Nordic Conference; Bezzałogowe Platformy; DJI Enterprise Roadshow 2024; Fly to Rescue; PSP drone coordinators meeting; Perkeliame sienas; Reakcja Policji; Securex; GRANICE 2024; ALGARSAFE; ICE 2025; Romanian military psychology conference; Kragujevac; Dani Arčibalda Rajsa; LEAP 2024; AI i räddningstjänsten; COLLARIS plenary; FLISA; Hsbo forum; Mötesplats Samhällssäkerhet; RRB-konferens; Seminarium för luftrumsanvändare; Transportstyrelsen UAS seminar; UAS i Civilt Försvar; Dan z gasilci; Dual-Use Slovenija; INCOBOZ; Ochrana pred požiarmi (Žilina); Slovensko na ceste k Smart Cities; San Marino risk conference; AFAD UAV SAR contest; Bodrum exercise; Ulusal Afet Sempozyumu; Країна безпечних громад; Energy Drone and Robotics Summit; GSX; Michigan Remote Operations Demonstration; NIAIA; TSPS Conference; NestGen (our own event, see below).

## Left out

- **NestGen** (series 183): FlytBase's own virtual summit. The loader skips it as our own event, so its 10 speaker and session rows were removed. Registrations and registrant countries were never used.
- **Numbers written as words or with "tys." / "mila"**: the loader needs the digits of the value inside the words, so these were removed: SOBRA 2025 "20 tisoč obiskovalcev" (expected), Andorra "un centenar de participants", Fórum pro města "téměř dvě stě účastníků", REAS 2025 "oltre 30mila presenze", MSPO 2025 "39 tys. zwiedzających" and "40 tys. m2", MSPO 2026 "45 tysięcy zwiedzających" and "49 tysięcy metrów kwadratowych", SOBRA 2025 "štirinajstih držav". The pages are saved, so a person can add them by hand.
- **Combined events**: EUDEX 2026 "30.000 Fachbesucher" and "rund 900 Aussteller" are EUDEX plus Security Essen together (kept only EUDEX's own 365 exhibitors from 28 nations); AERO Friedrichshafen 2024 "31,500 visitors" is the whole fair, not AERODRONES (kept AERODRONES' 4,000 m2); Inter Drone Expo 2025 "16 000" covers MachTech and InnoTech too.
- **Registrations before the event**: FireSafety & Security Event 2026 "meer dan 7200 bezoekers aangemeld" (kept its 160 exhibitors). NestGen registrations.
- **Online viewers**: Dronitaly at Brasimone "523 attendees" includes 427 via live stream; kept the 96 in person. Forum Obserwacji Ziemi YouTube and Facebook views.
- **Capacity**: Drohnenforum Österreich "auf 180 Personen begrenzt".
- **Aggregators and listings** (10x10booths, globaltradefairs, optsal, Wikipedia, rocketsdr): not used.
- **First-day only**: BSDA 2026 "first day ... more than 11,000 visitors".
- **Other events on candidate pages**: carina.rs 200 participants (a transport conference, not the customs directors meeting); instytutbirm 400 participants (Kongres Obrony Cywilnej); vikna.tv 1,000 participants (Europe Civil Security, Warsaw); Missing Children Europe "33 organisations from 27 countries" (membership).
- **Hard to read layouts, kept with a warning**: Future Minerals Forum 2025 attendance (18,000) and sessions (96) come from a brochure table whose cells read "| 2025 | 18,000 |"; CSPI-EXPO 2025 total (44,678) comes from a table row "会期3日間 合計 40,212 4,331 96 39 44,678". A reviewer should open those pages.
- **Saugumo kodas 2025**: speakers and sessions come from a December 2024 city page announcing the conference; the batch has one 2025 edition, so the numbers may belong to an earlier 2025 run than the October one.

## Websites not found

66 series still have no website row, mostly the small seminars listed above plus: Milestone days (Dubai, South Pacific, UK, Romania), AERODRONES, Aerial Cities, Drone Future, Interpol Drone Expert Summit, Drone Seminar Mikkeli, Counter UAS Homeland Security Europe, World Fire Congress, Osijek Dron Expo, Civil Defence Officers Association, BSDA, ALGARSAFE, ICE 2025, Sweden Air Mobility. The q30 to q39 query files for these were written but not run (stopped on request).

## Searches and pages

- Firecrawl searches run: 178 queries (6 failed with HTTP 429, the shared plan's per-minute limit). The website pass searches (q30 to q39) were stopped before they ran.
- Pages saved with `save-web-picks.mts` (COUNTRY=<cc>, FEED=event-scale, AUTO_READ=0): 122 new, 41 already in the app ("known"). 2 would not save (magnusregio.cz report, 403; pagd.lrv.lt, 403). One saved page was a 404 shell (regionuzinios.lt).
- 173 distinct saved pages are cited in the two files.
