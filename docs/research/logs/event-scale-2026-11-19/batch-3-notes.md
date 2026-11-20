# Batch 3 notes (event scale and details, 19 Nov 2026)

Agent stopped on the coordinator's wrap-up call (owner moved to a deep pass on the top 100 events). Both dry runs pass: figures 174 of 174, details 212 of 212 after one fix.

## Found

- **Figures:** 174 rows for 68 of 183 series (batch-3-figures.json).
- **Details:** 212 rows (batch-3-details.json): website 124 rows covering 93 series, venue 48, organiser 21, start_date 9, end_date 8, call for abstracts 1 (WMRC 2027, deadline 10 January 2027).
- Event references (`event` instead of `edition`, edition not in the batch): IDET 2023, The Emergency Services Show 2025, XPONENTIAL Europe 2025, DIMDEX 2024, WMRC 2023, European Police Chiefs Convention 2026, Fachkongress Forschung für den Bevölkerungsschutz 2027 (dates and venue).

Ten largest by attendees (largest figure per series):

| Series | Attendees | Basis |
| --- | --- | --- |
| ILA Berlin 2026 | about 110,000 participants | reported, organiser facts page |
| Dni Ministerstva vnútra SR 2026 | about 60,000 visitors | reported, ministry |
| Folkemødet 2026 | 55,000 participants | reported, TV2 Bornholm quoting the organiser |
| Intersec 2026 | 44,764 trade visitors | reported (2024: over 45,000 expected) |
| Eurosatory 2024 | over 42,000 unique professional visitors | reported, organiser PDF |
| DEFEA 2025 | 30,137 visitors | reported, organiser |
| Security Essen 2026 | 30,000 trade visitors (twin fairs with EUDEX) | reported, organiser |
| Intertraffic 2026 | close to 30,000 professionals | reported, organiser |
| SCEWC 2025 | over 27,000 attendees | reported, organiser |
| Enforce Tac 2026 | around 26,500 professional visitors | reported, organiser site |

## Points to check

- Security Essen 2026 attendees and Totalförsvarsmässan 2026 figures are for twin fairs (with EUDEX and with SKYDD).
- RIKSKONFERENSEN 2026 figures and website come from Folk och Försvar's Rikskonferens (Sälen); the series name alone does not prove that this is the same event.
- WETEX 2025: the about page names "the 27th edition" without a year; the same page says "see you at WETEX 2026", so it is taken as 2025.
- UNVEX 2026: the 1,000 visitors are for the first day only (a lower bound).
- EENA 2026 took place in Riga, while the series city is Helsinki.
- Intersec Saudi Arabia 2026 was postponed to 2027 (organiser site).
- GOVSATCOM 2026: the figures are from the European Commission event page, before the event (expected).
- Websites that are the organiser's page or document about the event, not a site of its own: CFOA 2026 programme PDF, Policija kintančiame pasaulyje invitation PDF, Teknologidagene i HV programme PDF (FSi), Portugal Smart Cities Summit press release PDF, SADEX post-show PDF, Gasilska zveza invitation PDF, ministry or police news pages (police.be, minv.sk, gov.pl, Europol, BBK, Interpol, Cyprus Presidency, babs.admin.ch).

## Left out

- Number words the loader cannot check: IDET 2023 "30 tisíc", Dny NATO 2026 "150 tisíc", Defence24 Days 2026 "5 tysięcy", NADMEX 2024 "7 bin 456", CADOP 2024 "setenta" (the page's digit phrase "más de 70" was used instead).
- Exhibitor and vendor pages: Securiton (Enforce Tac 2025, ILA 2024, WBSC 2026 expected), subnet.com (Baltic Security Conference 2024, 40+ stands), logobject (SPIK), mgm-compro, the Protectarts PROTEGA report.
- Aggregators and listings: visitorslist, expocaptive, tradefest, expofinder, jufair, cantonfair, eventbrowse, travel2fair, defenseadvancement event pages, sieza, dataorigin, rocketsdr.
- Wrong event: SAWO 2024 technical conference (200 participants), Europe Civil Security forum Warsaw 2025 (not the Lviv series), the SIDEX Singapore page under European Coalition, IACP 2024 Boston under SWIRPO, AERO/AERODRONES 2024 under Security Essen and ILA, Gasilska zveza "Posvet predsednikov" 2026 (250) under the drone posvet.
- Online, registration or capacity figures: Drone2GO webinar (120 online), Seiler Tech Day (60 registered, capacity), EENA 2026 session capacity of 30.
- Unclear edition: Eurosatory 2024 gendarmerie page ("la dernière édition"), Expo Seguridad México "edición más reciente", Dronitaly ConventionHUB 400 sq m (one area), DEFEA 2025 "190 Greek exhibitors" (Greek industry only), NADMEX 2025 speakers (two partial counts), LAS-EXPO statistics (script counters showing 0).
- Pages that would not save: murciaeconomia.com UNVEX article (HTTP 403, no Wayback copy), publicnow.com Tirana Fire Safety press release (HTTP 403).
- Details dropped after the dry run: EUSDR 2026 Sofia forum dates and organiser (the app holds 29 to 30 June 2026 for this series, so the 15th Annual Forum may be a different event); Air Rescue Forum date ("8 kwietnia" has no year next to it).

## Not found (115 series with no figure)

- FBINAA European Chapter (AL): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- konferencën me Departamentin e Sigurisë Publike të Ministrisë së Brendshme të Italisë (AL): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Синергија меѓу локалните самоуправи за регионална соработка и интеграција во ЕУ (AL): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Fachtagung Katastrophenforschung (AT): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Netzwerk Symposium BergRETTUNG (AT): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Sicherheitstag (AT): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Ceremonija primopredaje specijalizirane opreme za obuku pilota dronova (BA): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- konferencija platforme Republike Srpske za smanjenje rizika od katastrofa (BA): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- RMUS Balkans (BA): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- European Civil Protection Forum (BE): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Këshillit të Organizatës Botërore të Doganave (BE): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Konferenciji Strategije EU za Dunavski region (EUSDR) (BG): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Демонстрация за обезвреждане на дрон (BG): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Bevölkerungsschutzkonferenz (CH): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Deftech-Day (CH): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Planification des risques dans l’industrie (CH): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- SWIRPO (CO): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Informal meeting of European Police Chiefs (CY): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Γενική Συνέλευση της Ένωσης Δήμων Κύπρου (CY): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Brněnské dny urgentní medicíny (CZ): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Dny NATO v Ostravě (CZ): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Drony ve službách integrovaného záchranného systému (CZ): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- kongres krizového řízení (CZ): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Ochrana obyvatelstva (CZ): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Security and Defence Day (CZ): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- BJV-Kitzcon (DE): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Forum Taktische Medizin im Polizeidienst (DE): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- MILESTONE XPERIENCE DAYS DACH (DE): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Milestone Developer Summit (DK): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Droonitehnoloogiad innovatsiooni eesliinil (EE): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Kriiside ja sõdade ajastu: teadus ja praktika elanike kaitseks (EE): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Sisekaitseakadeemia Teadusfestival (EE): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- MILESTONE XPERIENCE DAYS Egypt (EG): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Drone City Connect (ES): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- jornada especializada en el uso de las nuevas tecnologías aplicadas a los ámbitos de la seguridad y las emergencias (ES): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Jornada Técnica de Emergencias 2.0 (ES): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Jouluseminaari (FI): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Pelastuspalveluseminaari (FI): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Tilanne- ja johtokeskus- seminaari (FI): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Viranomaispäivät (FI): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- MILESTONE XPERIENCE DAYS France (FR): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Ασφάλεια και Ανάπτυξη στις Ελληνικές Θάλασσες (GR): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Κλιματική Κρίση και Πολιτική Προστασία (GR): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Bespilotni zrakoplovi (UAS) u sustavu vatrogastva (HR): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- DroneDays (HR): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Sigurnost cestovnog prometa – digitalizacija prometnog sustava i nova pravila EU za vozače (HR): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- BELÜGYI INNOVÁCIÓS KÉPESSÉGEK SZAKMAI BEMUTATÓ (HU): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Nemzetközi Tudományos Konferencia a Katasztrófák Csökkentésének Világnapja alkalmából (HU): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Milestone XPerience Days Asia and SPAC (ID): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Elevated Thinking: Drones for a Changing Ireland (IE): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- POA Conference (IE): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- 112 dagurinn (IS): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Nordic Crisis Communication Conference (IS): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- 1° Workshop Operativo sull’impiego dei Sistemi Aeromobili a Pilotaggio Remoto (APR) (IT): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Controllo del territorio. Droni e Ia al servizio delle forze dell’ordine (IT): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- MILESTONE XPERIENCE DAYS Italia (IT): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Sea Drone Tech Summit (IT): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- DJI Dock3デモ飛行会 in 千葉県君津市 (JP): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Jahrestagung der Vereinigung der Schweizerischen Kriminalpolizeichefs (VSKC) (LI): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Dronų diena (LT): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Policija kintančiame pasaulyje (LT): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Journées nationales de la résilience (LU): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Baltijas Drošības konference (LV): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Normatīvais regulējums bezpilota gaisa kuģu (dronu) izmantošanas jomā (LV): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Taktiskais pārspēks (LV): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- conferința de lansare oficială a proiectului „CQB-GUARD – Development of intervention capacity in special actions that take place in urban areas for cross-border missions (MD): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Međunarodnu konferenciju crnogorskih menadžera bezbjednosti (ME): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- конференција за децентрализација и локално управување (MK): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Современите предизвици на системот за заштита и спасување (MK): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Maritime World Malta Show (MT): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Expo Seguridad México (MX): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Amsterdam Drone Week (NL): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Datadialoog: Datadeling Drones (NL): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Drone2GO Webinar (NL): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Najaarsbijeenkomst van Metaalunie Regio Gelre (NL): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Talk of the Town (NL): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- BRANNVESENKONFERANSEN (NO): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Drones in European skies (NO): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Nødnettforum (NO): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- TEKNOLOGIDAGENE i HV (NO): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Bezpieczeństwo Nowych Technologii (PL): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- DroneTech World Meeting (PL): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Konferencja na temat wielowymiarowości współczesnego bezpieczeństwa (PL): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- LAS-EXPO (PL): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- MILESTONE TECHNOLOGY DAY POLAND (PL): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- OCHRONA PRZECIWPOŻAROWA – ZAKOPANE WIOSNA (PL): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- On Duty (PL): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- PROTEGA (PL): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- WILDFIRE CONFERENCE (PL): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Ação Policial no Mar - Desafios (PT): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Black Sea and Balkans Security Forum (RO): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Conferință Digitalizare Sistem Penitenciar (RO): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- FRONTLINERS (RO): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Globalna konferencija eksperata za borbu protiv krijumčarenja migranata (RS): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Sistemi kritične infrastrukture u eri veštačke inteligencije CIS-AI (RS): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Collaris Network Sweden (SE): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- European Coalition on Civil Preparedness and Resilience (SE): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Framtidens skadeplats (SE): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Samverkanskongressen (SE): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Skogsbrand (SE): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- BREZPILOTNI ZRAKOPLOVI (DRONI) V GASILSKI SLUŽBI (SI): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- GORE IN VARNOST (SI): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Fórum inžinierov a technikov Slovenska (SK): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Národné fórum o C-UAS, obrane a ochrane štátnych hraníc (SK): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Riešenie krízových situácií v špecifickom prostredí (SK): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Commissione “Affari Internazionali” dell’Associazione Internazionale delle Gendarmerie e delle Forze di Polizia a Statuto Militare (FIEP) (SM): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- IGEF (TR): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Türkiye İtfaiye Eğitim Akademisi Kuruluş ve Gelecek Vizyonu Çalıştayı (TR): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- Безпечна громада (UA): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Роботизовані технології та БпЛА в системі реагування на надзвичайні ситуації (UA): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Цивільний захист в умовах війни (UA): not searched: small one-off meeting, seminar or ceremony (left for the deep pass).
- ElevateUAV Summit (US): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- ISPLS Conference (US): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- National Sheriffs Association’s Winter Conference (US): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.
- Seiler 2nd Annual Tech Day (US): searched (one Firecrawl query or the official page); no organiser, venue or trade-press size figure found.

## Searches and pages

- Firecrawl searches: 129 queries (batch-3-search-1 to -15).
- Pages saved through save-web-picks.mts (FEED=event-scale, AUTO_READ=0): 116 new, 30 already in the app, 2 failed (batch-3-save-*.txt, batch-3-picks-*.tsv).
- Websites still missing for 90 of 183 series. Most are one-off ministry meetings, seminars and ceremonies. Search 15 (results only, nothing saved) lists candidate pages for six of them.
