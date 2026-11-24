# Major events batch G5-29, 24 Nov 2026 (the last batch)

Series (already in the app, list.md group 5b, in the app because a priority partner attends): SCEWC (ES), TACUPA Annual Conference (US), TEFMA conference (AU), Western Cape Cluster Seminar (ZA), World Defense Show (SA), World Game Protection Conference (US), workshop and demonstration at Twente Airport (NL, one-off). Method: `G5-BRIEF.md` and `BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Loaders write presences, appearances and sessions kept. The matcher ran with `--all` (every account, any tier).

Earlier work read first: `docs/research/partners/priority-mea-2026-11-22-events.md` (MSS at TEFMA 2024, AISC at WDS 2024 and 2026, FS Systems at the Western Cape cluster 2025 and 2026), `priority-europe-2026-11-22-events.md` (LUGN at Twente), `rest-events.md` (IoT squared at SCEWC 2025) and `docs/research/logs/next-editions-2026-11-23/` (WDS 2028 dates, TEFMA27 website). Only the gaps were filled.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json` (`match-scewc-speakers.txt` is a speaker-by-speaker match of the three SCEWC speaker lists), the WDS exhibitor cards read from the organiser's page HTML in `feed-wds.json`. App state before: `app-before.txt`, `app-before-pages.txt`; after: `app-after.txt`. Read-only helpers: `scripts/research/_tmp_g529_*.mts`.

Search: SearXNG answered with every engine suspended and the self-hosted Firecrawl search was not used. Pages were found with WebSearch, Wayback CDX listings of the organisers' sites and WordPress media search (camprosa.co.za), and saved through `save-web-picks.mts`, `save-rendered-picks.mts` (local Firecrawl render) or `save-pasted.mts` (FEED_TEXT, WDS).

No series was renamed: every organiser page uses the series' name (SCEWC, TACUPA, TEFMA, World Game Protection Conference, the Twente invite's own words).

## 1. SCEWC, series `4e648a40` (annual, Fira de Barcelona)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | "The 2024 edition will take place from 5 to 7 November." | Barcelona, "Fira Barcelona – Gran Via" | FAQ, Wayback copy rendered `823b48cb` (the plain save `0539b29d` dropped the answers) |
| 2025 (in app) | 4 to 6 Nov 2025 | Barcelona | highlights `6ca98deb`, speakers (Wayback 30 Nov 2025) `3d5f3db7` |
| 2026 (in app) | 3 to 5 Nov 2026 | Barcelona | speakers `98c01d4f`, exhibitor list `a72c4b25` |
| 2027 (in app) | 2 to 4 Nov 2027 | | already in app |

- **For the owner:** the 2026 speakers page (`98c01d4f`, saved 19 Nov 2026) carries the site-wide title "SCEWC 2 - 4 NOV 2027", but it is the 2026 agenda's speaker list (the 2027 call for speakers is not open; the Public Safety sessions on it are dated 4 Nov 2026). It was loaded as 2026.

Our accounts (written kept; speakers are a presenter presence for their account plus a speaker appearance; no job title on the page → presence only):

- **2024** (speakers `7e9d8485`, Wayback 13 Sep 2024, so a partial pre-event list; exhibitor list `61103fbd`, "some of the exhibitors confirmed"):
  - presenters (26): Barcelona City Council; Belfast City Council; Bilbao City Council; City of Freiburg im Breisgau; City of Halle (Saale); City of Hamburg; City of Lublin; City of Lübeck; City of München; City of Vienna; Dublin City Council; Dun Laoghaire-Rathdown County Council; Espoo; Ghent; Milan; Municipality of Amsterdam; Municipality of Breda; Municipality of Vila Nova de Gaia; Port Authority of Barcelona; Port of Antwerp-Bruges; Port of Gothenburg; Port of Rotterdam Authority (Ori Marom, "Port of Rotterdam", chainPORT session); Sunderland City Council; Tampere; Transport Malta; Turin.
  - exhibitors (22): Barcelona City Council ("AJUNTAMENT DE BARCELONA"); Brno; City of Dortmund; City of Jena ("JENA CITY COUNCIL"); City of Karlsruhe; City of Krefeld ("STADT KREFELD"); City of Leipzig ("CITY OF LEIPZIG, SMART CITY UNIT"); City of Prague (capital and region); City of Rzeszów; City of Wiesbaden ("LANDESHAUPTSTADT WIESBADEN"); City of Wuppertal; Emilia-Romagna Region; Florence ("CITY OF FLORENCE/UNCHAIN"); Government of Catalonia ("GENERALITAT CATALUNYA"); L'Hospitalet de Llobregat City Council; Liverpool City Region Combined Authority ("… / INVEST LCR"); Provincial Council of Barcelona ("DIPUTACIÓ BCN"); Rome ("MUNICIPALITY OF ROME"); Sagunt City Council ("AYUNTAMIENTO DE SAGUNTO": Sagunto is the Spanish name of Sagunt); Sunderland City Council; West Yorkshire Combined Authority; West of England Combined Authority ("INVEST BRISTOL & BATH, WEST OF ENGLAND COMBINED AUTHORITY").
  - partners: **Genetec** (priority) exhibitor, **DataFromSky** exhibitor.
- **2025** (speakers `3d5f3db7`): presenters (33): Barcelona City Council; Belfast City Council; Bologna; Capital Region of Denmark; City of Leipzig; City of Lublin; City of Münster; City of Poznań; City of Prague (capital and region); City of Radom; City of Rybnik; City of Wolfsburg; Florence; Genoa; Ghent; Gijón City Council; Glasgow City Council; Government of Catalonia; Helsinki; Liverpool City Region Combined Authority; Madrid City Council; Municipality of Amsterdam; Municipality of Matosinhos; Municipality of Rotterdam; Oulu; Port Authority of Barcelona; Provincial Council of Barcelona; Rome; Stockholm Municipality; Sunderland City Council; Tampere; Turin; Umeå Municipality. Genetec and IoT squared (exhibitors) were already in the app. No 2025 exhibitor list was archived.
- **2026** (speakers `98c01d4f`, exhibitors `a72c4b25`): presenters (50): Barcelona City Council; Bilbao City Council; Bologna; Bratislava (capital); Bucharest Municipality; Budapest (capital); City of Berlin; City of Dubrovnik; City of Düsseldorf; City of Kraków; City of München; City of Prague (capital and region); City of Warsaw; City of Wrocław; Debrecen; Dublin City Council; Emilia-Romagna Region; Getafe City Council; Gijón City Council; Government of Catalonia; Greater Manchester Combined Authority; Huelva City Council; L'Hospitalet de Llobregat City Council; Lleida City Council; London Borough of Hammersmith & Fulham; Madrid City Council; Milan; Mossos d'Esquadra (Catalan police) (Avel·lí Garcia Sala, Head of the Air Support Unit; appearance already in app); Municipality of Amsterdam; Municipality of Coimbra; Municipality of Lisbon; Municipality of Matosinhos; Municipality of Porto; Municipality of Rotterdam; Municipality of Stadtbredimus; Naples; Nicosia Municipality; Port Authority of Barcelona; Port of Antwerp-Bruges; Province of Utrecht; Rome; Sabadell City Council; Sant Adrià de Besòs City Council; Sofia Municipality; Stockholm Municipality; Tampere; Terrassa City Council; Umeå Municipality; Viladecans City Council; Zaragoza City Council. Exhibitors: Barcelona City Council, Port Authority of Barcelona ("AUTORITAT PORTUÀRIA DE BARCELONA"). Partners: **Genetec** (priority) exhibitor, **Milestone Systems** (priority) exhibitor (presenter already in app), **Hollyway** exhibitor ("HOLLYWAY GROUP PTE. LTD.", the name loaded for Hollyway before).
- People: 130 speakers at our accounts (124 new contacts, 6 existing linked: Ane Miren Ibañez Zugazaga, Carla Kranenborg-Van Eerd, Emma Cobos, Ana Abrunhosa, Avel·lí Garcia Sala, Rodrigo Passos), 142 appearances. Job checks "verified now" only from the 2026 page. Of note for drones: **Bob Spanoghe, "Drones Project Lead Port of Antwerp-Bruges"** (2024, chainPORT); Avel·lí Garcia Sala (Mossos air support).
- Not loaded: Minna Sapyska-Aalto ("The Baltic Institute of Finland / The City of Tampere", two employers); Anna König Jerlmyr ("Former Mayor of Stockholm"); Nora Reinecke (Hamburg, line cut off); Forum Virium Helsinki, University of Helsinki, TU Berlin, Tallinn University of Technology, DKV Debrecen, Lepida, Poznan Metropolitan Area (companies or bodies other than the city); Municipality of Chalkida (our account is "Municipality of Chalkideon", the official name, left for the owner); "Municipality of Lyon" (we hold Lyon Metropolis, another body); Athens, Bordeaux Métropole, Montpellier, AMB Barcelona, Ermua, Mühlhausen, Prato ("City OF PRATO – PIN", a university project), "PORTO" (exhibitor name alone), Intergraph España (a Hexagon company not named Hexagon); vendor records (Axis, Hanwha, Honeywell, Bosch, Teledyne FLIR, Motorola Solutions); namesakes (Ås Municipality, Most, Martin, Šaľa, Ward Security, Starling Associates, Navigate, Latina).

Agenda (sessions kept):
- 2024: drones "chainPORT: The Implementation of Drones in Ports" (5 Nov, Tomorrow.Blue Economy Agora; moderator Phanthian Zuesongdham, Hamburg Port Authority; speakers Bob Spanoghe, Port of Antwerp-Bruges, and Ori Marom, Port of Rotterdam, both linked); drones "Urban Air Mobility by 5G solutions: Accelerating Drone Services" (5 Nov, Tomorrow.Mobility Agora). Agenda check: published, 2.
- 2025: drones "U-Space and Enabling Technologies for Integrating Drones in Urban Environments" (5 Nov, Shapping Mobility). Not loaded: "Nexus: a drone show about cities" (light show), urban air mobility sessions. Agenda check: published, 1.
- 2026: drones, public_safety_drones "From Pilot to Practice: Drones, 5G and AI in Urban Public Safety" (5 Nov, Shaping Mobility; 5G4LIVES, Riga and Turin; no speakers in the saved text); perimeter_critical_infrastructure "Sensing, Predicting, and Responding to Urban Risk" (4 Nov, AI X Cities, Public Safety track). Agenda check: published, 1 drone session.

Competitors: none named on the saved lists (Dahua and Hanwha Vision are camera makers, not on the competitor list).

Loader results: 1 new edition (2024, with dates, city and venue); 133 account presences (presenter 109, exhibitor 24); 5 partner presences; 124 new contacts, 6 linked, 142 appearances; 5 sessions, 3 session speakers; 3 agenda checks. 0 skips on write (dry run of the dates in `load-edition-details` skipped "5 to 7 November" with the year elsewhere; set with `set-edition-dates.mts` instead).

## 2. TACUPA Annual Conference, series `4fffd0d4` (annual; Texas Association of College and University Police Administrators)

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2024 (new) | "60th Annual TACUPA Conference in Ft. Worth, Texas / December 9th - 11th" | Ft. Worth (as written) | Wayback copy of 14 Nov 2024 `d0d4c02a` |
| 2025 (in app) | 1 to 3 Dec 2025 | Fredericksburg | |
| 2026 (in app) | 30 Nov to 2 Dec 2026 | Rockwall | |

- **For the owner:** the 2024 page gives the days without a year; it is read as 2024 from the page's own "1964 - 2024 Celebrating over 60 years of service", "60th Annual" (founded 1964) and the copy's date (14 Nov 2024), as for CAMPROSA 2024.
- Who was there: sponsor tiers are logos only (Wix); agenda and speaker pages render no text, even rendered (`3ca8b3ea`, 278 characters). Genetec (2026 delegation) was already in the app. MCA (2025 Diamond sponsor, `99a30945`) is not our account. No account of ours named.
- Agenda: not checked (script-only pages); no agenda check set.
- Competitors: none seen.
- Loader results: 1 new edition (organiser detail, dates and city). 0 skips.

## 3. TEFMA conference, series `ebe3e996` (annual; Tertiary Education Facilities Management Association, moves city)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | left as it was | Bundoora (in app) | see below |
| 2025 (new) | "from Sunday 14 September to Wednesday 17 September 2025" | Brisbane | Wayback copy of tefmaconference.com, rendered `a602b253` |
| 2026 (new) | "from Sunday 13 September to Wednesday 16 September 2026" | Melbourne | tefma.com TEFMA26 page `8360cdb6` (website added) |
| 2027 (in app) | "12 – 15 September 2027" (dates and city set; city was Bundoora) | Adelaide, "Adelaide Convention Centre" (venue added) | tefmaconference.com rendered `01ab08b0` |

- **For the owner, TEFMA27:** the organiser's key-dates table labels the row "TEFMA26 Conference | 12 – 15 September 2027" under the heading "TEFMA27 Key Dates"; the row is the 2027 conference (a label slip on the page).
- **For the owner, TEFMA 2024:** the organiser's TEFMA24 was in Auckland, New Zealand, "from Sunday 15 September to Wednesday 18 September 2024", theme "The Fellowship of Ideas: Envisioning Tomorrow" (`6d110b3a`, `226c8f38`). The 2024 edition in the app holds MSS Security's sponsor row from MSS's post of 22 Feb 2024 about a TEFMA event at La Trobe University, Bundoora, with another theme. The two do not look like the same event, so the 2024 edition was not changed (no Auckland dates set on it); the owner may move or undo the MSS row (manual sources).
- Who was there: the sponsorship pages list packages, not sponsors; no exhibitor or sponsor list is published. Wilson Security leads a TEFMA26 site tour (`c59e84a8`); not our account. No account or partner named.
- Agenda: 2026 programme page (site tours, lecture): published, 0. 2024 programme copy is a placeholder text (`339e22fe`); 2025 not archived.
- Competitors: none.
- Loader results: 2 new editions; 2 details (website, venue); 3 date sets (with cities); 1 agenda check. 0 skips on write (a Wayback website row was refused as another site and dropped).

## 4. Western Cape Cluster Seminar, series `32c23f74` (annual; CAMPROSA Western Cape cluster)

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | "17-19 APRIL 2024" | "SALDANHA BAY HOTEL" (city not set: the page writes it in capitals only, which the date tool does not match) | "CAMPROSA WESTERN CAPE REGION WORKSHOP" minutes `2103fbe3` |
| 2025 (in app) | 14 May 2025 | "Hazendal Wine Estate" (venue added) | report `546400ef` |
| 2026 (in app) | 20 May 2026 | "Lentelus" (venue added; hosted by Stellenbosch University, chairperson report `a445dadb`) | meeting report `0b386cb0` |
| next | not announced ("a meeting before the end of this year to discuss activities for 2027", `a445dadb`) | | |

- Partners: **FS Systems** (priority) presenter 2025 and 2026 (presences added; the speaker appearances of Alistair Witbooi and Robert Peacock were already in the app). 2024: FS Systems sent apologies ("Apologies: Alistair Witbooi (FS Systems)"), so not present.
- Agenda (sessions kept): 2025 drones, security_drones "Drone Technology" (page title "Drone Technology &amp; Digital Support Services": the saved PDF text keeps the HTML entity, so the title was cut before it; Alistair Witbooi, FS Systems); drones, security_drones "Drone Reacting to SOS Panic Alert Demo on Campus" (Tumelo Mokoena, Stellenbosch University student; a campus safety demo, not a classroom session); 2026 drones "Drone technology and operational functionality." (Witbooi and Peacock, FS Systems). Agenda checks: 2024 published 0 (business meeting), 2025 published 2, 2026 published 1.
- Competitors: none. Instacom (body-worn cameras) is not ours.
- Loader results: 1 new edition; 3 details; 1 date set; 2 partner presences (3 appearances already there); 3 sessions, 4 session speakers; 3 agenda checks. 0 skips on write.

## 5. World Defense Show, series `1918b7cb` (Riyadh; GAMI)

- Editions: 2024 (4 to 8 Feb), 2026 (8 to 12 Feb), 2028 (16 to 20 Jan) all in the app. No 2025 or 2027 edition exists: the show runs every two years. **For the owner:** the series cadence is still "annual"; no organiser page stating the cadence was saved, so it was not changed.
- Who was there (2026): the organiser's exhibitor list (about 185 pages, loaded by script) was searched by name on the organiser's own search address for every MEA partner, the priority partners and the main drone and security partners (39 names). Found: **Hexagon** ("Hexagon | NovAtel", GNSS and anti-jam navigation; saved from the page's own data as `48a756cd`) → exhibitor 2026. Atheeb Group (Pannesma and AISC) confirmed again (`9ef1b380`; AISC row already in app). Not exhibitors: Milestone, Genetec, DJI, Dedrone, IoT squared, NineTenths, Saudi Sicli, Basserah, Glider-Aerial, Atinum, AIGC, Advanced Media AMT, Aeronex, ComStar, FEDS, Fusion and others.
- 2024 exhibitors: the 2024 list is no longer online and was not checked.
- Agenda: the content theatre agenda loads by script; not checked.
- Competitors 2026: **Skydio** (exhibitor AC-006210) and **Axon Public Safety** (AC-010305); Teledyne FLIR Defense also exhibits.
- Loader results: 1 partner presence. 0 skips.

## 6. World Game Protection Conference, series `f29443e9` (annual, Las Vegas)

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | year only (no date in the text) | "The Tropicana Las Vegas is the conference venue and group hotel for WGPC 2024." | Wayback copy of 3 Feb 2024 `db4a648b` |
| 2025 (new) | year only | "The venue and official hotel for WGPC 2025 is the Rio Hotel & Casino." | Wayback copy of 13 Feb 2025 `56881b4c` |
| 2026 (in app) | 3 to 5 Mar 2026 | | Wayback copy of 7 Feb 2026 `00e11238` |
| 2027 (in app) | 2 to 4 Mar 2027 | | `e2ac1e51` |

- Who was there: sponsors and exhibitors are logos only. Speakers are casino and game-protection people; the matcher found only namesakes ("Head of Security", "Navigate", "Most", "milestone 20th show"). Genetec (2027 delegation) was already in the app.
- Agenda (sessions kept, ai_video_analytics): 2024 "Current Casino Threats Through the Lens of Surveillance" (panel question on computer vision in surveillance) and "AI Will Transform the Gaming Floor and Surveillance"; 2026 "The Amazing Race to Automated Surveillance" (computer vision, AI-powered automated surveillance). Agenda checks: 2024, 2025, 2026 published, 0 drone sessions (2026 replaces "not checked").
- Competitors: none named.
- Loader results: 2 new editions (venue); 3 sessions; 3 agenda checks. 0 skips.

## 7. workshop and demonstration at Twente Airport, series `22fbe84d` (one-off)

- Confirmed one-off: one private workshop on 30 Oct 2025 (invite `03649d4d`, recap `09415557`). Cadence set to **one_off** (basis: editions) from the recap. The recap adds "The organisation is therefore determined to organise new editions of the event in the future", but no second edition is announced (Twente Airport news, checked 24 Nov 2026), so no edition was invented. LUGN Security (presenter) already in the app; nothing else loaded, as asked.

## Could not be proven

- SCEWC: full 2025 and 2026 exhibitor catalogues (script-only e-catalogue); 2024 list partial; speakers of the 2026 drone session.
- TACUPA and WGPC sponsors and exhibitors (logos only); TACUPA agenda (script-only); WGPC 2024 and 2025 dates.
- TEFMA: sponsors and exhibitors; the MSS 2024 event's match to TEFMA24.
- World Defense Show: 2024 exhibitors, the 2026 agenda, the cadence.

Rows for these are in `docs/research/partners/manual-sources.md` under "Major events batch G5-29".

## Progress log

- App state and earlier notes read; pages saved and matched; all seven series loaded; agenda checks and the Twente cadence written; `app-after.txt` taken; G5-29 marked done in `QUEUE.md`.
