# Sweden: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/se-roster.json` (505 accounts, 87 current people). Two passes on 18 Nov 2026: the first stopped when the session's web search limit ran out; the second used Firecrawl search (`web-search.mts`, owner approved 18 Nov 2026) to cover the events, reverse searches and Nordic and international events the first pass left open.

Files, all in `docs/research/logs/events-2026-11-18/`:
- Loader data: `se-events.json` (first pass), `se-events-2.json` to `se-events-5.json` (second pass). All load outputs: `se-load.txt` (the separate `se-load-dry*.txt` and `se-load-write*.txt` files are kept too).
- Saved pages: `se-picks-1..12.tsv` with `se-save-1..12.txt`; PDFs saved with `pdf-save.mts` in `se-save-pdf-1.txt` and `se-save-pdf-2.txt`. Feed `research:se:events`, every page saved with AUTO_READ=0.
- Searches: `se-search-1..8.txt`, listed in `se-searches.txt`.

## Totals loaded through the app

| | First pass | Second pass | Both passes |
| --- | --- | --- | --- |
| Event series touched | 12 | 20 (16 new; 4 existing: UAS Forum Sweden, Mission Critical Communications Expo, EENA Conference & Exhibition, Interpol Drone Expert Summit) | 32 |
| Editions | 14 | 25 (23 new; 2 already in the app from other countries: Mission Critical Communications Expo 2026, EENA 2026) | 39 |
| Pages saved | 23 (22 new) | 70 new, 8 already saved | 92 new |
| Our accounts present | 22 | 33 (22 of them not present in the first pass) | 44 |
| People with appearances | 37 (35 new) | 75 (56 new, 19 existing contacts) | about 103 |
| Appearances | 51 (49 speaker, 1 panellist, 1 attendee) | 86 (58 speaker, 28 panellist incl. 6 moderators) | 137 |
| Account presences | 6 | 8 (6 presenter, 2 exhibitor) | 14 |

Roles over both passes: speaker 107, panellist 29 (moderators are panellist rows with topic "moderator: ..."), attendee 1; presences 14 (presenter and exhibitor). There is no organiser role for an account presence; hosts and co-organisers are notes below.

Note on "SAM": the international run's flag was SAM = **Sweden Air Mobility** (Transportföretagen and Svenska Drönarnätverket), not "Samhällsskydd och beredskap".

## Events

### First pass

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| UAS i Civilt Försvar (Collaris Network Sweden conference) | Högskolan i Skövde (Collaris 2) with Södertörns brandförsvarsförbund and Södra Älvsborgs räddningstjänstförbund, supported by MCF | First edition | Skövde | UAS leads, pilots and chiefs in rescue services, police, volunteer and defence bodies | 2026 (6 to 7 May) | `f9bed418`, press `a49a8b69`, `ccc3a757` |
| Collaris Network Sweden webinars | Högskolan i Skövde | Ad hoc | Online | Rescue services, police, regions | 2025 (15 Oct) | `f9bed418` |
| COLLARIS' Second Plenary Meeting (with the Hasslum trial) | COLLARIS (EU UCPKN), MSB | 2024 only | Skövde | European UAS network, Swedish rescue services and police | 2024 (24 May) | `3d9acbda` |
| Framtidens skadeplats | Linköpings universitet, CARER | Yearly, May | Linköping | Blue-light services, MCF, research | 2026 (7 May) | `3d945e96`, recap `84a98f6c` |
| Sweden Air Mobility (SAM) | Transportföretagen, Svenska Drönarnätverket | Yearly, autumn; 2026 with Totalförsvarsmässan | Stockholm | Drone industry, authorities | 2025 (4 Sep, Tekniska museet), 2026 (21 to 22 Oct, Stockholmsmässan) | `b1ab6cbc`, `fc7f8387` |
| Transportstyrelsens seminarium för UAS och U-space | Transportstyrelsen | Occasional | Norrköping | UAS operators, authorities | 2026 (19 to 20 May) | `e4c51454`, `aaf01063` |
| Seminarium för luftrumsanvändare | Transportstyrelsen | Twice a year (April, November) | Kista / online | Airspace users | 2025 (29 Apr), 2026 (4 Nov) | `47572c34`, `701e5904`, `84b259f3`, `16a5d225` |
| Seminarium om drönare för journalister och fotografer | Transportstyrelsen | 2024 only | Online | Media | 2024 (22 May; no year on the page) | `63fa3e1a`, `32bac664` |
| Folk och Försvar Rikskonferens | Folk och Försvar | Yearly, January | Sälen | Total defence leadership | 2026 (11 to 13 Jan) | `ff26fb78` |
| Mötesplats Samhällssäkerhet | Easyfairs | Yearly, March | Kistamässan, Stockholm | Public sector, total defence | 2026 (17 to 18 Mar) | `7d412571` |
| UAS Forum Sweden | Västervik Drone Science Park | Yearly, May | Västervik | Drone industry, defence, civil defence | 2026 (6 to 7 May); 2027 announced for 25 to 27 May | `a3c836e3`, `67feffb9`, `adc80c72` |
| Totalförsvarskonferens | Not stated | 2026 | Skövde (Billingehus) | 83 municipalities, regions, rescue services | 2026 (Jan; no event date on the page) | `d690130e` |

Checked and saved in the first pass but nothing loaded: Mötesplats civilt försvar 2026, Göteborg (`bddaa67f`, name only in the page title; see Manual sources), Green Flyway Drone in a box workshop (`193cb7d5`, no year), Skogsbrand 2024 (`f6889435`, saved text keeps only the intro), Swedron webinars (`27a6c9bd` 2022, `696f1fe1` 2024 without full names), SITE Destination drone and electric flight workshop 2025 (`63be7d92`), UAS Forum programme page (`2d489979`, empty).

### Second pass

| Series (as loaded) | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Räddningstjänst Södertälje (the conference "Räddningstjänst 2026" and "Räddningstjänst 2027") | Föreningen Sveriges Räddningstjänster with MCF and Föreningen Sveriges Brandbefäl; 2026 hosted by Södertörns brandförsvarsförbund | Yearly, April | Södertälje | Räddningschefer, förbundsdirektörer, politicians | 2026 (22 to 23 Apr); 2027 announced (27 to 28 Apr) | Wayback copies `9ddd0ea1` and programme `198831cb`; `fa06c4cf`; host news `277eb0bc` |
| Trygg & Säker | Hexanova Events | Yearly; 2025 in Göteborg (3 to 4 Dec), 2026 in Helsingborg | Helsingborg | Safety and security in the public sector | 2026 (25 to 26 Nov) | programme `1776ab60`, speakers `9b42e0f3` |
| Almedalen (SäkerhetsArenan, MCF and FOI's Arena Totalförsvar, the Coast Guard's seminars) | Several organisers | Yearly, June | Visby | Politics, agencies, total defence | 2025, 2026 | `ba031b6b`, `7037faa0`, `38b16f36`, `8a94fc0b` |
| Mission Critical Communications Expo (series from the Danish run) | MCF | Yearly, November | Stockholm | Rakel and SWEN users, Nordic operators | 2026 (17 Nov) | `bf8ac737`, exhibitor site `9a483a41` |
| Skogsbrand (webinar) | Informationsbolaget | Yearly, spring | Online | Rescue services, forest fire | 2026 (16 Apr) | `d74529d9`, programme `96a14c7b` |
| SäkerhetsDagen | SäkerhetsBranschen | Yearly, May | Stockholm (Münchenbryggeriet) | Security industry, agencies | 2025 (22 May), 2026 | `478cdb4e`, `d1bf6cdf` |
| Hsbo forum | HSBO | Yearly, June | Gothenburg | High-speed boat operators: navies, coast guards, SAR | 2025 (3 to 5 Jun) | `b3f2fa7d` |
| AI i räddningstjänsten | Brandforsk | Seminar | Not stated | Rescue services | 2026 (12 Jan) | `0cb54ae6` |
| Forum Brandsäkerhet | Brandskyddsföreningen | Yearly, November | Not stated | Fire safety, rescue services | 2026 | `d0884a72` |
| FLISA | FLISA (ambulance leaders) | Yearly, October | Umeå (2026) | Ambulance services | 2026 | `de71cfde`, programme `b4c25472`, `f88be7a3` |
| RRB-konferens | RRB with Räddningstjänsten Gotland | Yearly, November | Visby | Rescue chiefs, part-time firefighters | 2026 (18 to 19 Nov) | `5550b65a`, programme `27ff5518` |
| Unmanned Nordic Conference (UNC) | UAS Norway | Yearly, January or February | Oslo | Nordic drone operators and authorities | 2026 (9 to 10 Feb); 2027 announced (16 to 17 Feb) | `14dceacf` (2026), `5283c45f` (2027) |
| Interpol Drone Expert Summit (international series) | INTERPOL and UAS Norway | Yearly | Florence, Texas (2024) | Police drone units | 2024 | `9cd9af85` |
| EENA Conference & Exhibition (international series) | EENA | Yearly, April | Riga (2026) | 112 centres | 2026 | programme PDF `f9949d8c` |
| UAS Forum Sweden (first pass series) | Västervik Drone Science Park | Yearly, May | Västervik | Drone industry, defence | 2025 (20 to 21 May) | `64170df0`, `3c66fb5b` |
| workshop by Lund University Profile Area Natural and Artificial Cognition (the page's words) | Lund University | One-off | Lund | Researchers | 2026 (2 Mar) | `dbac5357` |
| Totalförsvarsmässan | Stockholmsmässan, with SKYDD | Yearly, October | Stockholm | Total defence | 2026 (20 to 22 Oct); 2027 announced (26 to 28 Oct) | `03234e98`, drone area `82e6bdf7` |
| Samverkanskongressen | Samverkan 112 | Next in March 2028 | Upplands Väsby (2026) | Blue-light services | 2026 (25 to 26 Mar) | `a778fd5c` |
| Drone International Expo Sweden | Private organiser | Yearly, December | Kista, Stockholm | Drone and counter-drone industry | 2026 (3 to 4 Dec) | `35213908` |
| World Maritime Rescue Congress | Sjöräddningssällskapet with IMRF | Global congress | Gothenburg | Maritime SAR | 2027 (30 May to 1 Jun) | `1572bc4c`, `fc3c01b4` |

UAS Forum Sweden 2025, Totalförsvarsmässan, Samverkanskongressen, Drone International Expo Sweden and World Maritime Rescue Congress carry no person yet: no programme online, or the programme names no one from our accounts.

## Our accounts at events

"Verified" means the page is from the last 12 months.

### First pass

#### Folk och Försvar Rikskonferens 2026 (`ff26fb78`, 7 accounts)

| Account | Person | Title (page words) | Role |
| --- | --- | --- | --- |
| Swedish Police Authority | Petra Lundh | rikspolischef | Speaker |
| Swedish Security Service | Charlotte von Essen | säkerhetspolischef | Speaker |
| Swedish Civil Defence Agency | Mikael Frisell | generaldirektör | Speaker |
| Swedish Armed Forces | Ewa Skoog-Haslum; Carl-Johan Edström | chef operationsledningen; chef försvarsstaben | Speakers |
| Swedish Defence Materiel Administration | Mikael Granholm | generaldirektör | Speaker |
| Helsingborg Municipality | Carina Leffler | stadsdirektör | Speaker |
| Region Värmland | Peter Bäckstrand | regiondirektör | Speaker |

#### UAS i Civilt Försvar 2026, Skövde (`f9bed418`, 6 accounts)

| Account | Person | Title / topic | Role |
| --- | --- | --- | --- |
| Södertörns brandförsvarsförbund | Jonas Fröjmark | Kompetenscenter Obemannade Farkoster | Speaker |
| Södra Älvsborgs räddningstjänstförbund | Marcus Aronsson | Drones for early situational awareness and AED transport | Speaker |
| Västra Götaland Region | Magnus Kristiansson | Same session (first responder drones) | Speaker |
| Swedish Voluntary Flying Corps | Lars-Göran Johansson | Flygchef | Speaker |
| Swedish Civil Defence Agency | Lynn Ranåker | RUHB tests in Kiruna | Speaker |
| Storstockholms brandförsvar | Mikael Aspelin (existing contact) | National rules and new training | Speaker |

Södertörn and Södra Älvsborg also co-organised the conference (page words; there is no organiser role for an account presence, so this is a note).

#### Framtidens skadeplats 2026, Linköping (`3d945e96`, `84a98f6c`, 6 accounts)

| Account | Person | Title | Role, topic |
| --- | --- | --- | --- |
| Swedish Civil Defence Agency | Marcus Vilhelmsson | enhetschef för brand och räddning | Speaker (keynote) |
| Storgöteborg Rescue Service | Christian Carlsson | utvecklingsledare | Speaker (exoskeletons); also Collaris webinar 2025 |
| Swedish Police Authority | Marcus Grahn; Rickard Nyrén; Peter Holmstedt | poliskommissarie; police drone group | Speakers ("Presentation av Polisens drönargrupp") |
| Police Region Väst | Erik Nord | polismästare | Speaker |
| Swedish Armed Forces; Swedish Home Guard | (accounts only) | | Exhibitor ("Försvarsmakten/Hemvärnet") |

#### Other editions

| Event | Account | Person | Title (page words) | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Collaris webinar 2025 (15 Oct) | Storgöteborg; Medelpad; Västra Götaland Region; Södra Älvsborg; Södertörn | Christian Carlsson; Fredrik Edlund; Magnus Kristiansson; Marcus Aronsson; Jonas Fröjmark | | Speakers | `f9bed418` |
| COLLARIS' Second Plenary Meeting 2024 | Swedish Police Authority | Rickard Henningsson | Accountable and Flight Operations Manager | Speaker | `3d9acbda` |
| COLLARIS' Second Plenary Meeting 2024 | Swedish Civil Defence Agency (then MSB) | Stefan Haggö | executive officer for technology and development | Speaker | `3d9acbda` |
| COLLARIS' Second Plenary Meeting 2024 | Skaraborg Rescue Service; Södra Älvsborg; Södertörn | Rasmus Frid, Pär Hagbohm; Marcus Aronsson; Jonas Fröjmark | fire protection engineer and fire incident commander | Speakers | `3d9acbda` |
| Seminarium för luftrumsanvändare 2026 (4 Nov) | Swedish Police Authority | Rickard Henningsson | | Speaker: "Polismyndighetens Drone in a Box", Drone as First Responder (DFR); police presenter presence | `701e5904` |
| Seminarium för luftrumsanvändare 2025, 2026 | Swedavia | (account only) | | Presenter | `47572c34`, `701e5904` |
| Seminarium för luftrumsanvändare 2025 | Swedish Police Authority | (account only) | | Presenter | `47572c34` |
| Transportstyrelsens seminarium för UAS och U-space 2026 | Swedish Police Authority | Rickard Henningsson, Åsa Evrensel | | Speakers: police UAS and counter-UAS | `e4c51454` |
| Same | Swedish Sea Rescue Society | Fredrik Falkman | SSRS | Speaker: first SORA 2.5 permit in Sweden | `e4c51454` |
| Same | Västra Götaland Region | Mikael Svensson, Anna-Lena Alvekrans | | Speakers: U-space airspace in VGR | `e4c51454` |
| Sweden Air Mobility 2025 | Swedish Sea Rescue Society | Fredrik Falkman | Sjöräddningssällskapet | Panellist (SORA session) | `b1ab6cbc` |
| Sweden Air Mobility 2026 | Swedish Sea Rescue Society; Swedish Police Authority; Region Gävleborg | Fredrik Falkman; Rickard Henningsson (Polisinspektör på NOA); Annica Aneklev (strateg och projektledare) | | Speakers | `fc7f8387` |
| Seminarium om drönare för journalister och fotografer 2024 | Swedish Police Authority | Christine Andersson, Åsa Evrensel, Rickard Henningsson | | Speakers | `63fa3e1a` |
| Mötesplats Samhällssäkerhet 2026 | Swedish Civil Defence Agency | Mikael Frisell | generaldirektör | Speaker | `7d412571` |
| UAS Forum Sweden 2026 | Swedish Civil Defence Agency; Swedish Armed Forces; Swedish Defence Materiel Administration; Västervik Municipality | Åke Holmgren; Magnus Frykvall; Johan Gullman-Strand; Harald Hjalmarson, Ulf Nilsson | Direktör för cybersäkerhet och säkra kommunikationer; Chef Utvecklingsavdelningen/Strategienheten; Forsknings och utvecklingschef innovation; Kommunalråd (M), Vice kommunalråd | Speakers | `67feffb9` |
| Totalförsvarskonferens 2026 | Strömstad Rescue Service | Ida Luther Wallin | räddningschef i Strömstad | Attendee (quoted in the SVT recap) | `d690130e` |

### Second pass

#### Räddningstjänst 2026, Södertälje (`198831cb`, 14 accounts, verified)

| Account | Person | Role, topic |
| --- | --- | --- |
| Skåne Nordväst Rescue Service | Emma Nordwall; Jonas Nylén (existing contact) | Moderator; speaker on hybrid warfare and the grey zone |
| Södertörns brandförsvarsförbund | Cecilia Uneram (existing contact) | Opening and panel (Södertörn hosted the conference) |
| Södertälje Municipality | Elof Hansjons (kommunalråd); Emir Gazibegovic | Opening; panel on crime that threatens the system |
| Swedish Civil Defence Agency | Mikael Frisell; Patrik Perbeck | Speakers and panel |
| Nerikes brandkår; Jämtland Rescue Service | Anna Henningsson; Mats Sundbom | Panel on what the total defence starting points mean for rescue services |
| Upplands-Bro Municipality; Storgöteborg Rescue Service | Ida Texell; Robert Karlsson (existing contact) | Panel on crime that threatens the system |
| Alingsås-Vårgårda Rescue Service; Uppsala Municipality; Gotland Rescue Service | Emma Gustafsson; Johanna Andersson; Jonatan Adrian | Climate risks session and panel |
| Östra Götaland Rescue Service; Dala Mitt Rescue Service | Ulf Lago; Katarina Mowitz (existing contacts) | Trends for rescue services to 2030 |
| Mälardalen Rescue Service | Christer Ängehov (existing contact) | Panel on future needs |

#### Almedalen 2026, Visby (9 accounts, verified)

| Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- |
| Swedish Coast Guard | Lena Lindgren Schelin; Henrik Jonsson; Daniel Stenling; Mattias Lindholm | Director General; Deputy Director General; Deputy Head of the Operations Department; Press Officer | Panellists at the Coast Guard's seminars on KBV 002 Triton (shadow fleet, hybrid threats incl. drone incidents, smuggling); Lindholm moderated | `8a94fc0b` |
| Swedish Police Authority | Stefan Hector | Deputy National Police Commissioner | Panellist, shadow fleet | `8a94fc0b` |
| Swedish Security Service | Christoffer Wedelin | Deputy Operations Chief | Panellist, shadow fleet | `8a94fc0b` |
| Swedish Armed Forces | Johan Norlén | Chief of the Navy | Panellist, hybrid threats | `8a94fc0b` |
| Swedish Customs | Edin Ryttberg | Regional Area Manager for Ports | Panellist, smuggling | `8a94fc0b` |
| Swedish Civil Defence Agency | Mikael Frisell; Anders Edstam | generaldirektör; Enhetschef på avdelningen för räddningstjänst | Arena Totalförsvar; SäkerhetsArenan panel | `38b16f36`, `7037faa0` |
| Östra Götaland Rescue Service | Ulf Lago | förbundsdirektör | Arena Totalförsvar panel | `38b16f36` |
| SOS Alarm | Madeleine Raukas | VD | Arena Totalförsvar: SE-Alert | `38b16f36` |
| Uppsala brandförsvar | Johan Szymanski (existing contact) | Brandchef & förvaltningsdirektör | SäkerhetsArenan panel on civil defence and volunteers | `7037faa0` |

#### Trygg & Säker 2026, Helsingborg (`1776ab60`, 8 accounts, verified)

| Account | Person | Title (page words) | Role, topic |
| --- | --- | --- | --- |
| Swedish Police Authority | Johan Dahlén (existing contact, Police Region Syd UAS group) | Gruppchef och verksamhetsexpert | Speaker: "Polisens arbete med drönare och drönarskydd", incl. Drone as First Responder; police presenter presence |
| Swedish Police Authority | Mattias Sigfridsson and Susanne Rosenqvist (existing contacts); Johannes Pyk; Gunnar Appelgren | Polisområdeschef; Regionpolischef, Polisregion Syd; Gruppchef, polisområde nordvästra Skåne; Kriminalkommissarie, region Stockholm och Mitt | Speakers |
| Swedish Coast Guard | Christian Axelsson; Jimmie Broth | Chef Underrättelsetjänst; Operationsledare | Speakers; Coast Guard presenter presence |
| Skåne Nordväst Rescue Service | Dennis Borg | brandinspektör | Speaker |
| Swedish Armed Forces | Ewa Skoog-Haslum | Viceamiral, Chef Operationsledningen | Speaker |
| Helsingborg Municipality | Christian Orsing; Carina Leffler; Jonas Berg; David Levin; Johan Klingborg | KSO; Stadsdirektör; Operationsledare; kommunikationschef socialförvaltningen; Socialdirektör | Speakers |
| Södertälje Municipality; Nacka Municipality; Trollhättan Municipality | Magnus Gyllestad; Jan Landström; Therése Williamsson | Stadsdirektör; Biträdande säkerhetschef; Enhetschef, Socialförvaltningen | Speakers |

#### Mission Critical Communications Expo 2026 (`bf8ac737`, 6 accounts, verified)

| Account | Person | Role, topic |
| --- | --- | --- |
| Swedish Civil Defence Agency (organiser) | Mikael Frisell, Ronny Harpe, Sandra Lithman, Sofia Enlund, Anna Lihr, Peter Norlander, Robin Blomquist (moderator), Johan Larsson (session with LFV on services for unmanned aviation) | Speakers and panellists |
| Region Norrbotten | Daniel Nylund (Region Norrbotten Air Ambulance Service) | Speaker |
| Region Stockholm | Joakim Jarnryd | Speaker; presenter presence |
| Swedish Armed Forces | Carl Lundqvist | Speaker; exhibitor ("Försvarsmakten/Flygvapnet") |
| Västra Götaland Region; SOS Alarm | Christian Bohlin; David Högberg | SWEN podcast guests; SOS Alarm is also an exhibitor |

#### Other editions

| Event | Account | Person | Role, topic | Page |
| --- | --- | --- | --- | --- |
| Skogsbrand 2026 (webinar, 16 Apr) | Storstockholms brandförsvar | Mikael Aspelin | Speaker: new drone rules; drones at the Järvafältet fire, July 2025 | `d74529d9`, `96a14c7b` |
| Same | Swedish Civil Defence Agency; Halmstad Rescue Service; Luleå Rescue Service | Jenny Sander, Stefan Särdqvist; Tina Nordlund; Oskar Lind, Fredrik Heikinpeiti | Speakers | same |
| SäkerhetsDagen 2026 | Storstockholms brandförsvar | Mikael Aspelin | Speaker: "Drönare i insatser" | `d1bf6cdf` |
| SäkerhetsDagen 2025 (22 May) | Swedish Security Service; Swedish Defence Materiel Administration | Charlotte von Essen; Mikael Granholm (the page says "GD Försvarsmakten") | Speakers | `478cdb4e` |
| Almedalen 2025 (SäkerhetsArenan) | Swedish Police Authority; Swedish Security Service | Petra Lundh; Charlotte von Essen | Speakers | `ba031b6b` |
| Unmanned Nordic Conference 2026, Oslo | Swedish Police Authority | Rickard Henningsson | Panellist: flight safety in real operations | `14dceacf` |
| Interpol Drone Expert Summit 2024, Florence, Texas | Swedish Police Authority | Rickard Henningsson, Johan Dahlén | Speakers: "Swedish Police operating DFR during the Eurovision song contest 2024"; Henningsson also on the Interpol DFR white paper panel; presenter presence | `9cd9af85` |
| Lund University workshop, 2 Mar 2026 | Swedish Police Authority | Johan Dahlén | Speaker: drone technology in law enforcement | `dbac5357` |
| Hsbo forum 2025, Gothenburg | Swedish Coast Guard; Swedish Sea Rescue Society; Swedish Armed Forces | Henrik Jonsson; Jonas Carlsson; Jens Nykvist | Keynote; rescue craft of the future; keynote | `b3f2fa7d` |
| EENA Conference 2026, Riga | SOS Alarm | Björn Skoglund (Service Portfolio Manager for 112 & Crisis Management); Björn Johansson | Chair and panellist; speaker on the 2G/3G sunset | `f9949d8c` |
| AI i räddningstjänsten 2026 (Brandforsk) | Gotland Rescue Service; Storgöteborg Rescue Service | Henrik Johansson; Christian Carlsson | Speakers | `0cb54ae6` |
| Forum Brandsäkerhet 2026 | Brandkåren Attunda; Storstockholms brandförsvar | Christian Lindström; Anders From | Speakers | `d0884a72` |
| FLISA 2026, Umeå | Swedish Civil Defence Agency | Sandra Lithman, Sofia Enlund | Speakers on SWEN; presenter presence | `b4c25472` |
| RRB-konferens 2026, Visby | Swedish Armed Forces | (account only: "Försvarsmakten P 18") | Presenter | `27ff5518` |

## Top events by our accounts present (both passes)

1. Räddningstjänst 2026, Södertälje: 14 accounts (rescue chiefs and förbundsdirektörer; the best room for rescue-service buyers)
2. Almedalen 2026: 9
3. Trygg & Säker 2026: 8 (the police UAS lead on drones and DFR)
4. Folk och Försvar Rikskonferens 2026: 7
5. UAS i Civilt Försvar 2026, Framtidens skadeplats 2026, Mission Critical Communications Expo 2026: 6 each
6. Collaris webinar 2025, COLLARIS' Second Plenary Meeting 2024: 5 each
7. UAS Forum Sweden 2026, Skogsbrand 2026: 4 each

For drone and dock work the strongest are UAS i Civilt Försvar and the Collaris network (rescue-service UAS leads), the Transportstyrelsen seminars and Trygg & Säker 2026 (the police on Drone in a Box and DFR), the Interpol Drone Expert Summit and UNC in Oslo (Henningsson and Dahlén abroad), and Skogsbrand and SäkerhetsDagen 2026 (Mikael Aspelin, Storstockholms brandförsvar).

Hosts and co-organisers (notes; there is no organiser role for an account presence): Södertörns brandförsvarsförbund hosted Räddningstjänst 2026 (`277eb0bc`); Södertörn and Södra Älvsborg co-organised UAS i Civilt Försvar 2026; Räddningstjänsten Gotland co-runs RRB-konferens 2026 (`5550b65a`); Sjöräddningssällskapet hosts World Maritime Rescue Congress 2027; MCF organises the Mission Critical Communications Expo and co-arranges Räddningstjänst 2027; Storstockholms brandförsvar hosted UAS konferens 2026 at Ågesta (LinkedIn only, manual-sources row 37).

## Not found

- First pass: Totalförsvarsmässan / SKYDD 2026 programme (the editions are now loaded without people), WARA PS Demonstration Week 2025 (no participant list), EENA 2025, Everdrone and ambulance drone events (press releases only), Brandskyddsföreningen's Försäkringsbolagsdagen 2026, Polygon Brandsymposium 2025, KSLA forest fire seminar 2025, the IXES 2026 Project Aeris exercise in Malmö (no Swedish agency named), Transportstyrelsen helicopter safety forums 2025 and 2026, Ambulansforum, Kustbevakningen and Sjöfartsverket (JRCC) events.
- Second pass, saved and read, no account of ours by full name and agency: Räddningstjänstdagarna 2025 (ProAccess, Uddevalla, a vendor event; it mentions Dala Mitt's fall-protection programme only, `3c4cea94`), Samverkanskongressen 2026 (no programme left online), Brandskydd 2026 (consultants and researchers), Folk och Försvar Rikskonferens 2025 (page without names, `9ee574a3`), the SIS seminar on autonomy and counter-UAS, 18 Nov 2025 (RISE and SIS only), Dual-use drones at Norrköping Airport, 10 Nov 2026 (no names), Säkerhetsvärlden's "Civilt försvar & beredskap i praktiken", Mölndal, 11 Nov 2026 (former officials only), Socialstyrelsen's Nationell beredskapskonferens 2026 (no programme), the Regional CBRNE-konferens in Stockholm (programme not published), the HLR drone symposium at Södersjukhuset (no year), Transportföretagen's Almedalen 2025 drone debate (`790de43d`, no account of ours), the Drönarnätverket newsletters, Security Summit 2027 and UNC2027 (speaker lists render by script), Kustbevakningen's recruitment fairs.
- Reverse searches with no new event: Tobias Stenström and Martin Hennung (news only), Annika Hovberg (a 2018 SAMGIS seminar, outside 2024 to 2027; a 2025 Norrköping workshop photo caption names her, but the workshop has no name), Felix Lanestrand (LinkedIn only), Orjan Laneborg (none). Johan Dahlén, Rickard Henningsson, Mikael Aspelin, Jonas Nylén, Fredrik Falkman and Henrik Jonsson gave the new rows above.
- Accounts: of 505 accounts, 44 are now present at an event. Most municipalities, the county administrative boards, most rescue services outside the large federations, prisons, ports and airports have no named person on any public programme found.
- International: Interschutz 2026, Amsterdam Drone Week, Milipol and CFOA Ireland 2026 gave no savable page naming a Swedish account (CFOA: LinkedIn only).

## Data issues for a person

- **Fredrik Falkman duplicate:** the existing contact at Swedish Sea Rescue Society is stored with a broken name ("drik Falkman / He", person `715c6711`), so the first pass created a new "Fredrik Falkman". Merge the two.
- **Two series names carry a line break** taken from the PDF text: "Transportstyrelsens seminarium för UAS och / U-space" and "Seminarium om drönare för journalister och / fotografer". Left for the owner to fix by hand.
- **MSB is now MCF:** Stefan Haggö is listed under "Swedish Civil Contingencies Agency, MSB" (2024); loaded at Swedish Civil Defence Agency.
- **Mikael Granholm:** SäkerhetsDagen 2025 says "GD Försvarsmakten"; he stays at Swedish Defence Materiel Administration (first pass). Linked without a new job.
- **Johan Dahlén** stays at Police Region Syd; the new pages call him "Polismyndigheten" or "Swedish Police Authority", so no second job was added.
- **Series names:** "Räddningstjänst Södertälje" is the conference called "Räddningstjänst 2026" (the shorter name would have joined the Brandforsk seminar series "AI i räddningstjänsten"); "Almedalen" holds SäkerhetsArenan and the other Almedalen sessions; "workshop by Lund University Profile Area Natural and Artificial Cognition" is the page's own wording. Rename by hand if wanted.
- **UNC2025** is not loaded: the page names it only as "UNC2025", which would make a separate series (manual-sources row 39).

## Competitors and vendors

- First pass: UAS i Civilt Försvar 2026: Aerobotics7 (online). SAM 2026 speakers from Airpelago, AMKVO (UAS supplier), Haiko, DronePoint (autonomous security drones), Synclair Vision. Swedron (DJI dealer) runs webinars with Storstockholm, the police and MSB.
- Second pass: Bliksund at UAS konferens 2026 (Ågesta). Mission Critical Communications Expo 2026 exhibitors include Motorola Solutions, Airbus, L3Harris, Sepura, Frequentis, Ericsson and Teracom (communications, not docks). Totalförsvarsmässan 2026 had a drone demonstration area run with Svenska Drönarnätverket.

## Manual sources

Rows 29 to 36 (first pass) and 37 to 49 (second pass) in `docs/research/se/manual-sources.md`: UAS konferens 2026 (LinkedIn only), the UNC2027 and Security Summit 2027 speaker lists, UNC2025 (Fredrik Falkman), Trygg & Säker 2025, EENA 2026 (Fredrik Jonsson), CFOA Ireland 2026 (Peter Arnevall), the Helsingborg drone event of 20 Oct 2026 (Jonas Nylén), Länsstyrelsen VG's "Räddningstjänst under höjd beredskap", the undated "Framtidens teknik inom räddningstjänsten" webinar, the Räddningstjänst 2025 speaker posts, and names on saved pages that carry no agency name.

## Searches run

- First pass: 20 WebSearch queries (17 Swedish, 3 English), about 17 page reads, 23 page saves; about 25 Firecrawl searches whose leads were not saved then (all followed up in the second pass).
- Second pass: 60 Firecrawl searches (46 Swedish, 14 English; 8 reverse searches on roster people), listed in `se-searches.txt`; 78 page saves tried (70 new, 8 already saved), including 2 Wayback copies of raddningstjanst2026.se (the live site now shows 2027) and 1 PDF.
