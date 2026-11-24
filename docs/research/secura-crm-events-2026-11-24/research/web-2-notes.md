# Secura CRM accounts at events, web-2 (24 Nov 2026)

Owner, 24 Nov 2026: track the FlytForce accounts tagged Secura at events, "find what events they go to and appear at". This file covers the 48 accounts in `web-2.json`.

## How it was done

- **Finding candidates.** WebSearch and WebFetch, in the country's language where it mattered, plus each account's own news, blog and events pages where it has a site. The local Firecrawl search (`web-search.mts` on 127.0.0.1:3012) returned no results all session, so it was not used for discovery. No LinkedIn, no logins, no CRM data in any query beyond the company name.
- **Proof.** Every row uses a page saved in the app with `save-web-picks.mts` (FEED=events, AUTO_READ=0). One page, the Douanecongres programme, was saved with `save-rendered-picks.mts` because its sessions are drawn by script. Each page was read with `page-text.mts`, and every name, role and date is quoted from that text.
- **Loads.** `load-events-people.mts`: dry run first, then `--write`. Every row was written kept. All the files are in `web-2/`:
  - inputs: `load-1.json`, `load-2.json`, `load-3.json`
  - logs: `load-*-dry.txt` and `load-*-write.txt`
  - pick lists: `picks-*.tsv`
- **Read-only helpers.** `scripts/research/_tmp_w2_acc.mts` (an account's existing event rows) and `scripts/research/_tmp_w2_series.mts` (series by name).

## Totals

- 10 accounts have new rows: 15 presences and 3 speaker appearances. Three new people were added as contacts.
- 11 new series were created, each with one edition. Four existing editions were joined: Milipol Qatar 2024 and 2026, Expo Seguridad México 2026, and DEFEA 2025.

## Rows added, per account

| Account | Event, edition | Role | Proof page | Words on the page |
| --- | --- | --- | --- | --- |
| Ministry of Interior (QA) | Milipol Qatar 2024, Doha | exhibitor | `4869ab1d` QNA | "The Ministry of Interior is participating in Milipol Qatar 2024 exhibition with a pavilion that includes its various departments" |
| Ministry of Interior (QA) | Milipol Qatar 2024 | organiser | `b4ff59f5` milipolqatar.com press release | "Milipol Qatar 2024 was organized by the Ministry of Interior in partnership with Paris-based international event organizer Comexposium" |
| Ministry of Interior (QA) | Milipol Qatar 2026, Doha | organiser | `d421d64e` Gulf Times | "The three-day exhibition, organised by the Ministry of Interior, will run until October 22 at the Doha Exhibition and Convention Centre" |
| Ministry of Interior (QA) | Milipol Qatar 2026 | exhibitor | `d421d64e` | "An outdoor display area will showcase the Ministry of Interior's vehicle fleet" |
| Seguritech (MX) | Expo Seguridad México 2026 | exhibitor | `ccf2b825` PR Newswire | "At Expo Seguridad México, Seguritech will spotlight its latest innovations" (CEO Ariel Picker quoted; representatives to demonstrate) |
| Seguritech (MX) | Industry Supply Chain Expo 2025, Puebla (**new series**) | delegation | `e2e9765a` PR Newswire | "today announced its attendance at Mexico's Industry Supply Chain Expo, at Puebla Exhibition Center" |
| Seguritech (MX) | NENA Congress 2025, Cancún (**new series**) | delegation | `0ecadc49` PR Newswire | "today announced its participation at the 18th Annual National Emergency Number Association" |
| Georgia Ports Authority (US) | TAPA T1 National Cargo Theft Summit 2024, 7 to 8 May (**new series**) | presenter | `29d9c34f` TAPA agenda PDF | "9:45 AM - 10:30 AM Georgia Port Police" |
| Georgia Ports Authority (US) | TAPA T1 National Cargo Theft Summit 2025, Louisville, 6 to 7 May | presenter | `f9c3cd88` TAPA presentations page | "Georgia Port Authority Police" (the deck `6f8411f7` is by Cpl. Matthew Wilhoite; he was not added as a person) |
| Hellenic Police (GR) | DEFEA 2025, Athens | exhibitor (Hall 4, spot C24) | `1f068aa9` astynomia.gr programme PDF | "The Hellenic Police will participate in the DEFEA 2025 Exhibition" |
| Ministerio del Interior (UY) | Expo Prado 2024, Montevideo (**new series**) | exhibitor | `5907067d` gub.uy | "Se realizó la inauguración del estand en la 119a. Expo Prado" |
| Chula Vista Police Department (US) | Aerial Evolution Association of Canada's Annual Conference & Exhibition 2024, Ottawa, 5 to 8 Nov (**new series**) | Sgt. Manuel Salazar, speaker (new contact, "UAS Team supervisor") | `cf7b5a64` speaker page; event `8117fc1e` | "Sgt. Manuel Salazar Chula Vista Police Dept." |
| Chula Vista Police Department (US) | Drone Thought Leadership Summit 2025, Falls Church, 25 to 26 Aug (**new series**; UVA CPSJ and DRONERESPONDERS) | Capt. John English, speaker (new contact, leads the Community Engagement Division and the DFR program) | `d729beab` UVA summit page | "Conference Speaker - John English" |
| Secretaría de Marina (MX) | Simposio SEMAR de Inteligencia Artificial y Seguridad Nacional 2026, Mexico City (**new series**) | organiser | `c9b99b83` Excélsior | "la Secretaría de Marina-Armada de México llevó a cabo el "Primer Simposio SEMAR de Inteligencia Artificial y Seguridad Nacional" (24 to 26 March per the article; dates not loaded, press page) |
| Netherlands Customs (NL) | Nationaal Douanecongres 2026, Rotterdam, 8 Oct (**new series**; Sdu page) | Piet Adelerhof, speaker, session 1.7 "Modernisering toezicht" (new contact, DG Douane) | `476064dc` rendered programme; person `4ba9879e`; event `99582f12` | "Piet Adelerhof \| Douane Nederland" |
| Kingdom Services Group Ltd (GB) | Retail Risk Leicester 2026 (**new series**) | exhibitor | `65665d79` kingdom.co.uk blog, 20 Nov 2026 | "The Kingdom One Concept Stand attracted plenty of attention throughout the day" |
| Kingdom Services Group Ltd (GB) | World Suicide Prevention Day Conference 2026, London (**new series**) | sponsor | `48ea07d4` kingdom.co.uk blog | "Kingdom is proud to be sponsoring the World Suicide Prevention Day Conference on 10th September at Lloyd's of London" |
| Port of Amsterdam (NL) | Drone in the port 2024, Heliport Amsterdam (**new series**) | organiser (with Ampelmann, Airhub, Amsterdam Drone Lab, Province of North Holland) | `efc23fc3` Nederland Maritiem Land ("Source: Port of Amsterdam") | ""Drone in the port" is organized by Ampelmann Operations, Airhub, Amsterdam Drone Lab, Port of Amsterdam and the Province of North Holland." |

## Notes on judgement calls

- **Expo Prado 2024.** The ministry page gives "119a. Expo Prado", opened "sábado 7 de setiembre" and running "hasta el domingo 15 de setiembre", but no year. The 2024 edition page (`a5152df2`, Prensa Mercosur) gives "Expo Prado 2024 ... hasta el 15 de setiembre". The two were joined on those matching dates. This is a farm and trade fair, not a security show.
- **Seguritech, Expo Seguridad México 2026.** Recorded as exhibitor: the release says Seguritech will "spotlight its latest innovations" and that "Company representatives will demonstrate" solutions. No booth number is given.
- **Retail Risk Leicester 2026.** The year comes from the post's publish date (2026-11-20). The text itself says only "a fantastic day".
- **Dates.** Edition dates were loaded only from organisers' own pages: TAPA, UVA, AEAC and Sdu.

## Found but not loaded

- **Securitas Deutschland: "Securitas meets" (organiser).** A regional dialogue series at seven locations: Leverkusen, Munich (16 March), Stuttgart (14 April), Frankfurt (15 April), Hamburg (23 April), Leipzig/Halle Airport (29 April) and Berlin (30 April). The saved page is `a31a4ad3` (euro-security.de). It gives no year, and the published date is not stated. Search results say the series launched in March 2026, but no saved page states the year, so nothing was loaded. securitas.de/news/events draws its list by script, and WebFetch saw no entries. **Open:** save a page that states the year, then load it as organiser.
- **Qatar MOI: Major General Nasser bin Fahad Al-Thani**, Chairman of the Milipol Qatar Committee. The pages do not tie him to the ministry by title, so he was not added.
- **Georgia Ports Authority: Cpl. Matthew Wilhoite** gave the 2025 TAPA deck (`6f8411f7`). The deck does not name the event (only its address does), so he was not added as a speaker.
- **Chula Vista PD.**
  - Retired Capt. Fritz Reber appears on ExpoUAV 2025 pages. He is retired, so he was not recorded for the department.
  - Capt. Vern Sallee's bio lists IACP talks, but it is undated.
- **DSI Security Services.** CEO Eddie Sorrells is 2026 ASIS International president (`d6de7131`). One ASIS magazine item reportedly lists him as a GSX 2026 keynote, but asisonline.org answered 403 to our fetch and Firecrawl, so nothing was loaded. **Open:** check a GSX 2026 programme page that names him.
- **Prague Airport: Dronedge 2026 partner.** Seen only on goout.net, a listing site, so it was not used. The Dronedge site did not resolve.
- **Abot (FR).** Two Vinitech-Sifel exhibitor pages (Bordeaux; hall 1, stand A0407) appear in search results. Both now answer 404, with no Wayback copy, so nothing was loaded.
- **Blue Security (ZA).** A Blue Security employee won a visitor competition at Securex South Africa 2025. That is not an exhibitor or speaker role, so it was not loaded.
- **Kingdom.** Highly Commended twice at the Retail Risk Fraud Awards 2026 (`0740cfa1`). This is an award, kept as a note.
- **Uruguay Ministerio del Interior.** The minister said he attended a "feria tecnológica" in Rio de Janeiro (`4a807eb1`). The fair is not named, so nothing was loaded.
- **Kiel Fire Department.** The only event found is a FlytBase webinar, which is ours and never recorded.
- **AI View Group.** The only new event found is NestGen '25, which is ours and never recorded.
- **Competitors seen:** none on the saved pages.

## Nothing found after a reasonable search

- **Each searched by its own site's news, blog or event pages and one to three web searches:**
  - American Security Force
  - ASTRID (17 rows already)
  - Addonxpert
  - Basserah (site: AI and data firm, no events)
  - Blue Security (site news and press pages)
  - D1 store
  - Dlos.ai
  - DroneDivision (site under construction, no events)
  - DSI Security Services (site news 404, blog empty to fetch)
  - Escola Nacional de Bombeiros
  - ExoDrone (2 rows already)
  - G4S Chile (SeguridadExpo 2025 searched)
  - HDRT
  - Integrated Aerosystems (site empty to fetch)
  - Kiel Fire Department
  - Municipality of Aspropyrgou
  - Neurosight Robotics (site: no events)
  - Odin Systems (site: no events)
  - Oswego County
  - Ryent Security (site: no events)
  - Securitas Spain (press list draws by script; SICUR 2026 searched)
  - Senhive (5 rows already)
  - Signal Security (only GSX 2023, before our window)
  - Sirisoft (IT consulting; no events)
  - Suffolk Constabulary (Blue Light Show 2026 agenda not found with a Suffolk name)
  - Terni (only a Carabinieri workshop in Terni, not the Comune)
- **Accounts that already had many rows, given one search only:** Civil Guard, Port Authority of Barcelona, Police zone CARMA, Riga City Municipality, Trøndelag brann- og redningstjeneste, Transport and Support Service (DV&O), LUGN Security, Securiton.
