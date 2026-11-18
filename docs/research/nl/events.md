# Netherlands: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/nl-roster.json` (490 accounts, 67 current people). Feed: `research:nl:events`, pages saved with AUTO_READ=0. Two passes on 18 Nov 2026; files are in `docs/research/logs/events-2026-11-18/`:

- **First pass** (stopped when the session's web search budget ran out): loader `nl-events.json`; outputs `nl-load-dry.txt`, `nl-load-write.txt`; pages `nl-picks-1.tsv`, `nl-picks-2.tsv` with `nl-save-1.txt`, `nl-save-2.txt`, PDFs in `nl-save-pdf-1.txt`.
- **Second pass** (Firecrawl search, approved by the owner on 18 Nov 2026): loaders `nl-events-2.json`, `nl-events-3.json`; outputs `nl-load-dry-2.txt`, `nl-load-write-2.txt`, `nl-load-dry-3.txt`, `nl-load-write-3.txt`; pages `nl-picks-3.tsv` to `nl-picks-6.tsv` with `nl-save-3.txt` to `nl-save-6.txt`, pasted copies in `nl-save-pasted-1.txt` to `nl-save-pasted-3.txt`; searches `nl-search-1.txt` to `nl-search-9.txt`.
- All load outputs are also in `nl-load.txt`.

| Totals | First pass | Second pass | Both |
| --- | --- | --- | --- |
| Event editions | 10 (9 series) | 13 (2 join existing series) | 23 editions in 19 series |
| Pages saved | 12 | 40 new (2 more were already saved) | 52 |
| People at events | 36 (34 new, 2 existing) | 56 (47 new, 9 existing, of whom 6 were already at events from the first pass) | 86 distinct |
| Appearances | 33 (31 speaker, 1 panellist, 1 attendee) | 59 (52 speaker, 1 panellist as moderator, 6 attendee) | 92 (83 speaker, 2 panellist, 7 attendee) |
| Account presences | 3 | 8 (6 exhibitor, 2 presenter) | 11 |
| Our accounts present | 15 | 32 (22 not seen in the first pass) | 37 |

Every dry run ended with no SKIP. One CHECK in the second pass ("sensordag van Drone2Go" against "Drone2Go Sensordag", the 2024 edition of the same event) was cleared with `"join": true`. No write had a FAIL.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| congres crisisbeheersing ("Crisis to Come!") | NIPV, Lectoraat Crisisbeheersing | Yearly | Not stated | Safety regions, municipalities, police, Defence, NCTV | 2025 (no dates on the page; the report is dated 6 June 2024) | `8f56160a` (PDF, 17 session summaries with speakers) |
| DroneHorizon | Port of Rotterdam, DronePort Rotterdam, Port of Antwerp-Bruges, Hamburg Port Authority, The Beacon | Yearly, September | 2025 Rotterdam (Maassilo), 2026 Antwerp (Quay 102) | Ports, Defence, drone industry | 2025 (4 Sep), 2026 (15 Sep, from the Belgian run) | `78702e78`, `47efb4fd` (2025); `57211fba` (2026 programme) |
| Autonomous Summit (Port of the Future Week) | Same partners | Yearly, September | Antwerp | Ports, ministers, industry | 2026 (16 Sep) | `57211fba`; speakers also on `ea89374d` |
| Drone2Go Sensordag | Drone2Go programme of Rijkswaterstaat, hosted by NIPV | Yearly (second edition in 2025) | Arnhem | Police, fire, Kustwacht, NVWA, customs, inspectors; 120 visitors, 15 exhibitors | 2025 (30 September per the Drone2Go annual report `9cf42920`; that date is not on the event page, so not set) | `63f466c3`, `9cf42920` |
| DroneBoost-bijeenkomst | Ministry of Infrastructure and Water Management (DroneBoost programme) | Ad hoc | Den Helder | Government, Defence, industry | 2026 (5 March, year not on the page) | `4d01421e` |
| Intertraffic (with the NL Drone Dag on the Friday) | RAI Amsterdam | Every two years, March | Amsterdam | Mobility, road authorities, drones | 2026 | `5036923b` (Drone2Go recap); session pages `ea6c83c5`, `a104b65f`, `0c7be994`, `b3e8b0ee` (names missing in saved text) |
| Amsterdam Drone Week (inside Intertraffic) | RAI Amsterdam | Next with Intertraffic 2028 | Amsterdam | Drone industry, cities | 2026 | `f788ee24` (agenda of a Noord-Holland Gedeputeerde) |
| Talk of the Town | Bredata (Municipality of Breda) | Ad hoc | Breda (Avans Hogeschool) | Residents, municipality, industry | 2025 (7 April) | `6b9f3ae5` |
| Deep Dive Proeftuin Bedrijventerreinen | Municipality of Breda (Bredata) | Once | Breda (Avans+) | Municipal staff, Hazeldonk companies, police and fire partners | 2025 (16 April; the year comes from the VNG page `72301c90`, which announces the congress for 16 April with "Jaartal 2025") | `7f1d1da0` |

Added in the second pass:

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Congres Crisisbeheersing (same series as the 2025 row above) | NIPV and the Vakraad Risico- en crisisbeheersing of the RCDV, with the Ministry of Justice and Security | Yearly, May; 2027 announced for 19 May | Bussum (Spant) | Safety regions, municipalities, police, crisis partners; more than 500 visitors | 2026 (20 May) | `8ecb5500` (programme with all sessions), `bdb4cd2a` (recap) |
| eRIC (expo Rampenbestrijding en Crisisbeheersing) | Organisatie Groep Zuid | Every two years; next 17 and 18 May 2028 (EXPO Greater Amsterdam) | 2026: Vliegveld Twenthe, Enschede | Fire, police, Defence, safety regions, crisis managers | 2026 (a Wednesday and Thursday; the saved pages give no date, an exhibitor's blog not saved says 22 April 2026) | speaker pages `e7034db3`, `156914b1`, `5fdaa4c9`, `7e5969e0`, `948c4b42`, `8062dd78`, `5953ef54`, `a873be5f`, `d768178b`, `015323c1`; exhibitor pages `04625e5c`, `56c0b85c`, `d6e82df7`, `5326b599`, `8b81b990` |
| Brandweerevent | Brandweer Nederland, NIPV | Yearly, late October; 2027 announced for 3 and 4 November | 2025 Maastricht (MECC), 2026 's-Hertogenbosch (Brabanthallen) | Fire service, safety regions | 2025 (29 and 30 Oct), 2026 (28 and 29 Oct) | `c7ed38cf` (2025, NIPV recap); `b054d7e7`, `5106465a` (2026) |
| V&VN Congres Ambulancezorg | V&VN Ambulancezorg (Excel Congresservice) | Yearly (third edition in 2026) | Hilversum (Gooiland) | Ambulance staff | 2026 (13 April) | `ddda449b` (speaker list) |
| NL Drone Dag (Friday programme inside Intertraffic) | Drone Council Nederland and partners, at RAI Amsterdam | With Intertraffic, every two years | Amsterdam | Drone users in government, police, fire, ports | 2026 (13 March) | pasted copies `a0c83ca9` (breakout 1), `cb13ac08` (breakout 2), `64b82b21` (Jan van der Poel) |
| World Fire Congress | International fire service bodies | Every two years (2024 Washington, 2026 London, 2028 United Arab Emirates) | London | Fire chiefs worldwide | 2026 (7 to 9 Sep) | `39390e78`; identity page `6f482fa9` |
| Drone2Go Sensordag (same series as the 2025 row above) | Rijkswaterstaat, Drone2Go | Yearly, September | Not stated for 2024 | Government drone users | 2024 (first edition; the page names "de derde dinsdag van september" with no year, so no date set) | pasted copy `d930ba62` |
| Drone2GO Webinar | Drone2Go with Omgevingsdienst NL | Spring 2025 series | Online | Government drone users | 2025 (24 April) | pasted copy `c0b8e7f1` (Drone Council calendar) |
| Datadialoog: Datadeling Drones | Realisatie IBDS (case holder GovUp) | Once | Not stated | Drone2Go partners, privacy groups | 2025 (6 Nov) | `f9ebf9e7` |
| Zomerschool Drones in de infrasector | Platform WOW, at the Dutch Drone Centre | Once | Hoogerheide | Road and infrastructure managers | 2024 (15 August, year from the page address only, so no date set) | pasted copy `0f9878dc` |
| NIDV Exhibition Defence & Security (NEDS) | NIDV | Yearly, November | Rotterdam Ahoy | Defence, security industry | 2025 (20 Nov); 2026 edition on 19 Nov announced | `4a768d93`, `d80ac5a9` (programme) |
| Najaarsbijeenkomst van Metaalunie Regio Gelre | Koninklijke Metaalunie | Yearly | Teuge (E-Deck) | Manufacturing companies; police drone talk | 2026 (Friday 25 Sep; no year next to the date, so no date set) | `7011592c` |

## Our accounts at events

Moderators would be loaded as panellist; none were named on these pages. "Verified" means the page is from the last 12 months.

### congres crisisbeheersing 2025 (`8f56160a`, 11 accounts)

| Account | Person | Title (page words) | Role, topic |
| --- | --- | --- | --- |
| Safety Region Amsterdam-Amstelland | Jan Bos | Sectormanager crisisbeheersing | Speaker: De rol van het bedrijfsleven in de crisisbeheersing |
| Safety Region Amsterdam-Amstelland | Jos Ketelaars | strategisch adviseur crisisbeheersing | Speaker: Het water komt ... misschien. Wat nu? |
| Safety Region Amsterdam-Amstelland | Anne van Diepen | adviseur crisisbeheersing | Speaker: same session |
| Groningen Seaports | Pieter van der Wal | Havenmeester, Port Security Officer | Speaker: De weerbare Eemshaven |
| Municipality of Gooise Meren | Han ter Heegde | Burgemeester | Speaker: total defence and the role of citizens |
| Netherlands Institute for Public Safety (NIPV) | Menno van Duin | lector Crisisbeheersing | Speaker |
| Netherlands Institute for Public Safety (NIPV) | Paul Gelton | Programmadirecteur Versterken maatschappelijke weerbaarheid en veerkracht | Speaker (two sessions) |
| Netherlands Institute for Public Safety (NIPV) | Charlotte van Ruijven | programmamanager Klimaatveiligheid | Speaker (climate safety; heat) |
| Netherlands Institute for Public Safety (NIPV) | Marte Luesink, Janne Landsman | onderzoeker crisisbeheersing | Speakers, with a panel of three safety regions |
| Netherlands Institute for Public Safety (NIPV) | Amy Matser | lector Datagedreven Publieke Veiligheid | Speaker: AI in crisis management |
| Netherlands Police | Frank Smilda | Sectorhoofd Politie Groningen | Speaker: social media during crises |
| Municipality of Amsterdam | Fleur Alink | afdelingshoofd Crisis- en Incidentbeheersing | Speaker: challenges for municipalities |
| Safety Region Noord-Holland Noord | Lionique Engel | Programmaregisseur crisisbeheersing | Speaker: long-running crises |
| Safety Region Groningen | Melanie Bakema | Strategisch adviseur gaswinning en aardbevingen | Speaker: long-running crises |
| Ministry of Defence | Ronald Voorn; Ronald Vuijk | strategisch adviseur Nationale Weerbaarheidstraining; Strategisch adviseur Dienjaar | Speakers: the National Resilience Training |
| National Coordinator for Counterterrorism and Security (NCTV) | Josine Quist | senior communicatieadviseur | Speaker: De realistische optimist |
| Safety Region Noord- en Oost-Gelderland | Noortje Wolters | Gedragskundige en projectleider Denk Vooruit | Speaker: same session |

No drone session at this congress.

### Drone events (first pass)

| Account | Person | Title | Event edition | Role, topic | Page |
| --- | --- | --- | --- | --- | --- |
| Rijkswaterstaat | Ariea Vermeulen (existing contact) | (none on page) | Drone2Go Sensordag 2025 | Speaker: welcome on behalf of Drone2Go | `63f466c3` |
| Netherlands Institute for Public Safety (NIPV) | Albert-Jan van Maren | (none) | Drone2Go Sensordag 2025 | Speaker: kick-off | `63f466c3` |
| Ministry of Defence | Fandi Pawiroredjo | (none) | Drone2Go Sensordag 2025 | Speaker: keynote on military drone use | `63f466c3` |
| Ministry of Defence | Ruben Brekelmans | Minister van Defensie | DroneHorizon 2025 | Speaker | `78702e78`, `47efb4fd` |
| Port of Rotterdam Authority | René De Vries | Harbour Master | DroneHorizon 2026 | Panellist: From Pilot to Platform | `57211fba` |
| Port of Rotterdam Authority | Berte Simons | COO | Autonomous Summit 2026 | Speaker: opening session | `57211fba` |
| Ministry of Defence | Eric van den Nieuwendijk | (none) | DroneBoost-bijeenkomst 2026 | Speaker: Defence vision on sailing and flying drones | `4d01421e` |
| Province of Noord-Holland | Arthur van Dijk | Gedeputeerde | Amsterdam Drone Week 2026 | Attendee (on his public agenda, 11 March 2026) | `f788ee24` |
| Rijkswaterstaat | (account) | Drone2Go stand; panel after the project presentation | Intertraffic 2026 | Exhibitor, presenter | `5036923b` |
| Province of Noord-Holland | (account) | in the Drone2Go panel | Intertraffic 2026 | Presenter | `5036923b` |
| Municipality of Breda | Carla Kranenborg-van Eerd (existing contact) | wethouder | Talk of the Town 2025 | Speaker (interviewed on the Hazeldonk drone tests) | `6b9f3ae5` |
| Municipality of Breda | Hans Nouwens | projectleider | Talk of the Town 2025; Deep Dive 2025 | Speaker | `6b9f3ae5`, `7f1d1da0` |
| Municipality of Breda | Alette Barel | (none) | Deep Dive Proeftuin Bedrijventerreinen 2025 | Speaker: road inspection with a drone | `7f1d1da0` |
| Municipality of Breda | Marieke Beekers-Meijer | (none) | same | Speaker: ethics of drone use | `7f1d1da0` |
| Municipality of Breda | Arnoud van Vliet | Wethouder | same | Speaker | `7f1d1da0` |

### Second pass

"Verified" (job checked now) was set only for people on pages dated in the last 12 months: the Congres Crisisbeheersing 2026 pages, Brandweerevent 2025 and 2026, the World Fire Congress page, the Datadialoog page and the Metaalunie page. Speaker pages without a date (eRIC, V&VN, Intertraffic) were loaded as not verified.

**Congres Crisisbeheersing 2026** (`8ecb5500`, `bdb4cd2a`; 12 accounts)

| Account | Person | Title (page words) | Role, topic |
| --- | --- | --- | --- |
| Municipality of Alkmaar | Anja Schouten | Burgemeester | Speaker: keynote on resilience in Alkmaar |
| Netherlands Police | Izanne de Wit | Landelijk coördinator persoonsvermissingen | Speaker: citizens in missing-person searches |
| Municipality of Den Haag | Anjo Hoogendoorn; Meilan Chung; Lucas de Lange | Senior beleidsmedewerker Haagse Pandbrigade; Senior interimmanager; Teammanager | Speakers: the Tarwekamp explosion |
| Netherlands Institute for Public Safety (NIPV) | Menno van Duin; Charlotte van Ruijven; Janne Landsman; Adriëlle de Haan | Lector Crisisbeheersing; Projectleider noodsteunpunten; Onderzoeker crisisbeheersing; Onderzoeker crisisbeheersing | Speakers (four sessions) |
| Safety Region Amsterdam-Amstelland | Christel Cools | Beleidsadviseur Crisisbeheersing | Speaker: animals in disasters |
| Safety Region Groningen | Samirah Pel | Beleidsadviseur Crisisbeheersing | Speaker: same session |
| Safety Region Zaanstreek-Waterland | Iwan Schaap; José Onderdenwijngaard | Manager risico- en crisisbeheersing; Beleidsmedewerker crisisbeheersing | Speakers: calling people after incidents |
| Safety Region Utrecht | Ermo Hartsuijker | Hoofd crisisbeheersing | Speaker: lessons from Ukraine |
| Safety Region Limburg-Noord | Nick Boersma | Programmamanager Risk Factory | Speaker: resilient school children |
| Municipality of Dordrecht | Ellen Kelder | Opgavemanager | Speaker: same session |
| Municipality of Rotterdam | Nienke Riemersma; Jacqueline Hartogs | Directeur programma Weerbare stad, weerbare organisatie; Strategisch adviseur crisis- en risicocommunicatie | Speakers: how Rotterdam organises self-reliance |
| Municipality of Gooise Meren | Han ter Heegde (existing contact) | burgemeester | Attendee: presented the royal award to Menno van Duin |

**eRIC 2026** (11 accounts)

| Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- |
| Safety Region Utrecht | Jaap Donker | Algemeen Directeur | Speaker: Samenredzaam | `e7034db3` |
| Safety Region Zeeland | Marcel Matthijse | strategisch beleidsadviseur | Speaker: new evacuation tool | `156914b1` |
| Municipality of Haarlemmermeer | Marianne Schuurmans | burgemeester | Speaker | `5fdaa4c9` |
| Rijkswaterstaat | Willy Dekker | Hoofdingenieur-directeur Verkeer- en Watermanagement | Speaker | `7e5969e0` |
| Safety Region Brabant-Zuidoost | Frank Poels | Projectmedewerker en HOVD (speaks for his own academy, Artem) | Speaker: military and armoured rescue masterclass | `948c4b42` |
| Water board De Stichtse Rijnlanden | Marian Booltink | crisiscoördinator | Speaker: resilient water management | `8062dd78` |
| Netherlands Institute for Public Safety (NIPV) | Paul Gelton (existing) | Programmamanager | Speaker | `5953ef54` |
| Ministry of Defence | Govert van Gorcum; Menno Kersbergen | stafofficier (NLD JFC); plaatsvervangend Commandant DOSCO | Speakers | `a873be5f`, `d768178b` |
| Safety and Health Region Gelderland-Midden | Anton Slofstra (existing contact; the page names no agency) | Directeur/Commandant | Speaker: limits of wildfire control | `015323c1` |
| Royal Netherlands Marechaussee; Ministry of Defence; Netherlands Police; NIPV; Rijkswaterstaat | (accounts) | stands B64, B64, D13, D44, D11 | Exhibitor | `04625e5c`, `56c0b85c`, `d6e82df7`, `5326b599`, `8b81b990` |

**V&VN Congres Ambulancezorg 2026** (`ddda449b`, 6 accounts; the page lists names and organisations, no titles)

| Account | Person | Role |
| --- | --- | --- |
| Ambulance Amsterdam | Joffy van Grondelle; Anna Visser | Speakers |
| Regional Ambulance Service IJsselland | Rudolf Tolsma ("Ambulance IJsselland") | Speaker |
| Regional Ambulance Service Brabant Midden-West-Noord | Geert-Jan Deddens ("RAV Brabant MWM") | Speaker |
| Regional Ambulance Service Hollands-Midden | Linda Hatzihristodulu ("RAV Hollands Midden") | Speaker |
| Rijkswaterstaat | Lars den Das; Ingmar Verdam | Speakers |
| Safety Region Rotterdam-Rijnmond | Gerard Moerkerken; Jaap-Frank Ponstein (listed under "VR", Rotterdam Rijnmond) | Speakers |

**Drone events, second pass**

| Account | Person | Title (page words) | Event edition | Role, topic | Page |
| --- | --- | --- | --- | --- | --- |
| Port of Rotterdam Authority | Niels Kalshoven | Head of Drone Innovation Program | NL Drone Dag 2026 | Speaker: breakout 1, drones in practice | `a0c83ca9` |
| Municipality of Amsterdam | Joshua Serrão | (City of Amsterdam) | NL Drone Dag 2026 | Speaker: breakout 1; SAIL 2025 drone documentary | `a0c83ca9` |
| Safety Region Amsterdam-Amstelland | Jan van der Poel | (none) | NL Drone Dag 2026 | Speaker: breakout 1 and the SAIL 2025 expert panel | `a0c83ca9`, `64b82b21` |
| Province of Noord-Holland | Jeroen Olthof; Richard Hermans | Gedeputeerde; Strategic Policy Advisor Aviation | NL Drone Dag 2026 | Speakers: breakout 2, Drone2Go | `cb13ac08` |
| Province of Noord-Holland | Pierre van Veggel | Adviseur Smart Mobility | NL Drone Dag 2026 | Panellist, moderator of breakout 2 | `cb13ac08` |
| Rijkswaterstaat | Bregje van Beekvelt; Huib Kling | Directeur Netwerkontwikkeling West-Nederland Noord; RPAS System Manager | NL Drone Dag 2026 | Speakers: breakout 2, Drone2Go | `cb13ac08` |
| Rijkswaterstaat | Ariea Vermeulen (existing) | Coördinator drones | Drone2Go Sensordag 2024; Zomerschool Drones in de infrasector 2024 | Speaker (opened the sensor day; Zomerschool talk) | `d930ba62`, `0f9878dc` |
| Rijkswaterstaat | (account) | | Zomerschool 2024 | Presenter | `0f9878dc` |
| Rijkswaterstaat | Wiebrand Bouwkamp; Tobias de Bildt | (RWS) | Drone2GO Webinar 2025 (24 April) | Speakers: 4G/5G coverage at sea | `c0b8e7f1` |
| Rijkswaterstaat; Netherlands Coastguard; NIPV | Ariea Vermeulen; Wim Boor; Elske Veldhuizen | (none) | Datadialoog: Datadeling Drones 2025 | Attendees ("Deelnemers") | `f9ebf9e7` |
| Netherlands Police | Gert Lichtenberg (existing; "Droneteam Nationale Politie") | | Najaarsbijeenkomst Metaalunie Regio Gelre 2026 | Speaker: drones as extra eyes for the control room | `7011592c` |

**Fire service and Defence events, second pass**

| Account | Person | Title (page words) | Event edition | Role, topic | Page |
| --- | --- | --- | --- | --- | --- |
| Netherlands Institute for Public Safety (NIPV) | Ron Bouwman; (account) | hoofd van het LEC IV | Brandweerevent 2025 | Attendee at the LEC IV stand; NIPV exhibitor ("informatiestand op het Inspiratieplein") | `c7ed38cf` |
| Safety Region Zuid-Limburg | (account) | | Brandweerevent 2025 | Presenter (joint session with Sitech-Chemelot) | `c7ed38cf` |
| Municipality of 's-Hertogenbosch | Jack Mikkers | burgemeester | Brandweerevent 2026 | Speaker: welcome | `5106465a` |
| Safety and Health Region Gelderland-Midden | Anton Slofstra (existing contact; agency not on this page) | | Brandweerevent 2026 | Speaker: plenary on the 2026 wildfires | `5106465a` |
| Safety Region Twente | Stephan Wevers (existing contact) | CFO bij Brandweer Twente (from `6f482fa9`) | World Fire Congress 2026 | Attendee: took part on behalf of the Netherlands | `39390e78` |
| Ministry of Defence | Dilan Yeşilgöz-Zegerius | Minister of Defence | NEDS 2025 | Speaker: plenary speech | `d80ac5a9` |

## Top events by our accounts present (both passes)

Congres Crisisbeheersing 2026 (12) and 2025 (11), eRIC 2026 (11), V&VN Congres Ambulancezorg 2026 (6), NL Drone Dag 2026 (5: Port of Rotterdam, Municipality of Amsterdam, Safety Region Amsterdam-Amstelland, Province of Noord-Holland, Rijkswaterstaat), Drone2Go Sensordag 2025 (3), Datadialoog Datadeling Drones 2025 (3), Brandweerevent 2025 (2) and 2026 (2), Intertraffic 2026 (2), then one account each at the other editions.

First pass only: congres crisisbeheersing 2025 (11), Drone2Go Sensordag 2025 (3: Rijkswaterstaat, NIPV, Defence), Intertraffic 2026 (2: Rijkswaterstaat, Province of Noord-Holland), then one each: DroneHorizon 2025 (Defence), DroneHorizon 2026 and Autonomous Summit 2026 (Port of Rotterdam), DroneBoost 2026 (Defence), Amsterdam Drone Week 2026 (Province of Noord-Holland), Talk of the Town 2025 and Deep Dive 2025 (Breda).

## Not loaded, with the reason

- **NL Drone Dag at Intertraffic 2026 (13 March).** First pass: the saved text kept only the bios. Second pass: loaded from pasted copies of the session pages (see above). Still missing: the plenary session with Ron Kolkman (CIO, Rijkswaterstaat), `manual-sources.md` row 28.
- **@north dronebijeenkomst, 17 October 2024** (`c6d6fefc`): Municipality of Losser (own drone team), Water board Fryslân (flying since 2018) and Ruben Harte (gem. Westerwolde, panel on the Bourtange case). The event name appears only in the page title, not in the saved text the loader checks, so nothing loaded. A person can add it on the account pages.
- **Hildemarie Schippers** (congres crisisbeheersing: "samenwerkende veiligheidsregio's Flevoland & Gooi en Vechtstreek"): two of our accounts, so left for a person to choose. **Tjeerd Stelpstra** (adviser to the regional mayor of the The Hague police unit): not a police employee on the page's words. **Joost van Weelderen** (DroneBoost): the page names Vliegbasis De Kooy, not Defensie.
- **Reddingsbrigade Congres 2025** ('s-Gravenzande, 24 May; `3a925daf`): only the Minister of Justice and Security is named; Lifesaving Netherlands is the host, and the loader has no organiser role for an account.
- **Space53 / Twente Airport drone security workshop, 30 October 2025**: Municipality of Enschede is a named partner, but there is no partner role and no person is named.
- **ECP session "Drones just do it"** (`6bf6fbdb`, Ariea Vermeulen as speaker): the page gives no event name or year.
- Second pass, not loaded: **World Fire Congress 2026**: Jolanda Trijselaar (voorzitter van Brandweer Nederland; no account for Brandweer Nederland) and Dennis van Zanten (no agency on the page); no delegation presence for Safety Region Twente, because the page does not name Twente. **Brandweerevent 2026**: Jelmer Dam, Edwin Kok (wildfire plenary), Jaap Donker and Michiel van Dalen (RCDV chairs, day two, `tweede-dag-brandweerevent-2026` not saved): no agency on the page. **Brandweerevent 2025**: Norbert Gret (session on Seveso resilience; agency not stated). **eRIC 2026**: Sjors Fröhlich (burgemeester, municipality not on the page), Marco Zannoni (Directeur Nationale Crisisbeheersing, agency not on the page), Willem Woelders (retired police chief), and the partners Politie, Douane and NIPV (the partner pages say only "Partner", which is not a presence role). **Congres Crisisbeheersing 2026**: Jerôme Lam (Politieacademie, not one of our accounts). **V&VN Congres Ambulancezorg 2026**: Gaby Moons ("RAV Flevoland Gooi- en Vechtstreek", two of our accounts), Peter de Kruijter ("RHVZHZ") and Marije Muller ("Ambulance Regio Rotterdam"), not matched to one account with certainty. **Datadialoog**: the moderators and GovUp staff are not ours. **Landelijk Congres Voorrangsvoertuigen** (NIPV): police, ambulance and safety-region speakers, but the page states no year (`manual-sources.md` row 35).
- **NIDV / NIPV werkconferentie "Drones voor Defensie en Veiligheid"** (Twente Safety Campus, co-organised by Brandweer Twente; speakers from NIPV and the police Landelijke Eenheid): held on Thursday 7 July, which is 2022, outside 2024 to 2027.

## Not found

- Events checked with no account of ours named: NCAS 2025 and 2026 (Drachten; companies and universities only), Symposium crisisbeheersing 26 Nov 2025 (Zeist; SVDC and DIEM), Aerial Cities 2025 (no Dutch speakers), IDES 2025 (no Dutch delegation named), NIPV reports on international fire congresses 2024 and 2025 (battery and tunnel safety, no drones). Second pass: DronePort Connects (16 Dec 2025 and 23 June 2026; speakers from companies and a university only), DroneHorizon 2025 recap on aerospacedelta.nl (only the Minister of Defence named, already loaded), Politieacademie Wetenschapscongres 2025 and 2026 (no drone content, no names of ours on the pages), NVVK Veiligheidscongres, Nationaal Seveso Congres, VNG Jaarcongres and Uitvoeringscongres (no drone sessions found), Amsterdam Security and Safety & Security Amsterdam (no 2024 to 2026 speaker pages found), NIPV OTOpia 2026 and Landelijke conferentie nazorg en herstel (not opened: no drone or speaker hits from our roster in the results), Upstream Brandweercongres 2025 (Zeist; not opened), Amsterdam Drone Week 2025 (no Dutch public-safety speaker page found; Commercial UAV Expo Europe 2025 still HTTP 403).
- Reverse search on people: all 67 roster people were matched against the text of 1,022 saved NL pages (`docs/research/logs/runs/nl-people-at-events.txt`); one hit (Carla Kranenborg-van Eerd, Talk of the Town). First pass web searches for Remco Aagtjes, Frank Boks and Daan Groenink found no event pages. Second pass Firecrawl searches for Gerben Booij, Taco Machiela, Ariea Vermeulen, Duncan Jongschaap, Aad van den Burg, Robert Noordenbos, Gert Lichtenberg, Hans Godding, Theo Frerichs, Jeroen Ewalts, Bryan Bouwer, Stephan Wevers and Anton Slofstra: event hits only for Vermeulen (Sensordag 2024, Zomerschool 2024, Datadialoog 2025), Lichtenberg (Metaalunie 2026), Noordenbos (Veiligheidsdag IJmuiden, behind a Cloudflare block), Wevers (World Fire Congress 2026) and Slofstra (eRIC 2026, Brandweerevent 2026). The other hits were LinkedIn profiles and posts (not collected) or drone news without an event.
- Accounts: 37 of 490 accounts appear at an event. Most of the 342 municipalities, the 33 prisons, the water boards (except De Stichtse Rijnlanden), the airports and most ambulance services have no event appearance on a public page we could save.

## Not searched in either pass

Week van de Veiligheid, Drone Experience Days, KNRM and Reddingsbrigade events beyond the 2025 congress, Marechaussee open days, Port of Rotterdam Wereldhavendagen, Unie van Waterschappen events, Ambulancezorg Nederland's own congresses (the Nationale Spoedzorgcongres page was found but not opened), GHOR and meldkamer congresses, and per-person web searches for the remaining roster people (mostly drone operators and pilots whose web presence is LinkedIn only).

## Competitors and dealers exhibiting

- DroneHorizon 2026: "Port of Rotterdam: Axon Fusus" session on counter-UAS and an integrated security platform at the port (Sebastian Cassis, Axon Fusus); Dedrone (Axon) also on the Port of the Future speaker list (`ea89374d`).
- NL Drone Dag 2026: Dutch Drone Delta session on site checks for drone-in-a-box systems (`0c7be994`).
- Drone2Go Sensordag 2025: more than 15 exhibitors, not named on the page.
- eRIC 2026: "Unieke heavy lift cargo drone demo" by Drone Lift on the demo field; Saxion (Dirk Bekke, Abeje Mersha) talk on safety and security drones; LUGN says on its own blog (not saved) that it exhibited drones for incident management. None is a competitor named in the method.
- Brandweerevent, Congres Crisisbeheersing, V&VN Congres Ambulancezorg: no drone vendors named on the saved pages.

## Manual sources

Added to `docs/research/nl/manual-sources.md` rows 28 to 31 (first pass): Intertraffic session pages (now mostly loaded from pasted copies; Ron Kolkman's plenary still missing), Commercial UAV Expo Europe 2025 speakers (HTTP 403), crisismanager.nl article on the eRIC fair and Robot Response Alliance symposium (HTTP 403), DroneHorizon 2025 speaker list (site now shows 2026). Rows 32 to 36 (second pass): EMRIC Drone-dag Eupen 2025 (bot check page), IJmuider Courant on the Veiligheidsdag IJmuiden (Cloudflare block), LinkedIn posts of roster drone people, Landelijk Congres Voorrangsvoertuigen (no year on the page), eRIC 2026 exhibitor list (loads by script).

Pages whose lists our text cleaner dropped were saved as pasted copies of the organiser's page (`save-pasted.mts`): the Intertraffic sessions, six eRIC pages, the Zomerschool and Sensordag 2024 recaps and the Drone Council calendar. The eRIC speaker list loads by script; the 48 speaker pages were found through the site's sitemap.

## Searches run

- First pass: 27 web searches (Dutch 17, English 10) and about 40 page opens, plus two read-only scans of saved NL pages (people near event words; event words in titles).
- Second pass: 48 Firecrawl searches (`web-search.mts`, 9 batches; Dutch 38, English or mixed 10; 15 of them reverse searches on roster people), about 45 page opens with plain fetches, and one read of the exporic.nl sitemap (48 eRIC speaker pages and 25 exhibitor pages fetched read-only). Query list in `logs/events-2026-11-18/nl-searches.txt`.
