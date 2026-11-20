# Packet 3 findings: event audit (DK EE EG ES FI), 20 Nov 2026

30 series. Every value comes from a saved page (ids in `p3-verdicts.json`). Not loaded here (main session loads them): `p3-cadence.json`, `p3-agenda.json`, `p3-verdicts.json`, `p3-sessions.json`. Loaded: `p3-es-events.json`, `p3-se-events.json`, `p3-details.json`, `p3-details-2.json`, `p3-figures.json`, `p3-dates.json`, `p3-partner-genetec.json`, `p3-partner-dji.json` (all output in `p3-load.txt`). App state before the run: `p3-app-state.txt`, `p3-app-accounts.txt`.

## One line per series

- Milestone Developer Summit (DK): target. 2027 not announced. Website in app was a 2025 press release; 2026 event page added. Annual ("Milestone’s annual Developer Summit"). No call for speakers. 2026 agenda read, 0 drone sessions. Milestone organiser rows hold; 3 Milestone speaker rows point at the wrong proof pages (see problems).
- Beredskabskonferencen (DK): target. 2027 in app, 9 to 10 Jun, Odense: matches the organiser; venue Odense Congress Center added. Annual ("Hvert år"). No call for speakers. 2026 programme read, 0 drone sessions; 2027 not published.
- International Drone Show (DK): target. 2027 in app, 2 to 3 Jun, Odense: matches. Website and call for speakers ("We are looking for speakers for IDS 2027") added. Annual by editions 2023 to 2027. 2026 programme and exhibitor lists load by script (manual sources DK 39).
- Harjumaa Omavalitsuspäev (EE): target, low fit. 2027 not announced. Annual by editions (V 2025, VI 2026). 2025 edition undated in app (page: 26.09.2025, Anija).
- Kiirabi Kevadkonverents (EE): target, low fit (clinical EMS). 2026 (30th) edition added as last; 2027 not announced. Annual ("igal kevadel traditsioonilise"). 2025 agenda read, 0 drone.
- Piirideta Piirihaldus = Borderless Border Management Conference (EE): target. 2027 edition added from "being planned for 2027" (no date, no city). Website added. Figures added for 2026: over 200 participants, 22 countries. Programme not saved; recap names unmanned and autonomous systems as a theme.
- Sisekaitseakadeemia Teadusfestival (EE): closed (academy students, staff, researchers and partner agencies). 2027 date 19 May matches.
- MILESTONE TECHNOLOGY DAY EGYPT (EG): one_off on present evidence (only 2025). Milestone row holds.
- Congreso Nacional sobre Aeronáutica Policial (ES): duplicate of SeguCITY (held inside SeguCITY 2025). No 2nd edition found.
- III Congreso Andaluz de Drones en Operaciones Policiales (ES): target. No V CADOP (2026) found. Website from the association's 2025 page added.
- IV Jornadas portuarias Tarragona (ES): target. Next not announced. Biennial by editions (2024, 2026). No event website.
- Interpol Drone Expert Summit (ES): target. 2026 edition (INTERPOL Unmanned Expert Summit 2026, Mongstad NO, 10 to 11 Jun) was missing: added with dates, website, 2 agency speakers (Swedish Police Authority T1, Swedish Customs) and 3 DJI speakers ("Dock as the first responder", "DJI FlightHub 2 On-premises", "DJI FlightHub2 - Intelligence Features"). 2027 not announced. 10 drone sessions written.
- Jornada sobre Nuevas Tecnologías aplicadas a Drones (ES): one_off ("la primera Jornada", no second found).
- LocalDrone (ES): one_off (organiser lists one edition, 10 Jun 2026). Website in app was a news article; aptie.es/localdrone/ added.
- Security Forum (ES): target. 2027 not announced. 2026 programme read: 1 drone session (Squadrone). Genetec speaker found (Jordi Charles, Account Executive Iberia) and loaded. Cadence not proven.
- Tecnosec DRONExpo (ES): target. 2027 not announced. Annual ("Este evento anual", V edition 2026). 4 agency presences added at 2026 (National Police, Civil Guard, Customs Surveillance Service, Military Emergencies Unit). App date of 2026 is wrong (see problems).
- UNVEX (ES): target. Next not announced. Biennial by editions (9th June 2024, 10th Sep 2026); the 2024 edition is not in the app.
- jornada drones sistema portuario (ES): one_off ("primera jornada"; fed the 2026 drone guide).
- SCEWC (ES): target. 2027 in app, 2 to 4 Nov: matches. Call for speakers 2027 page added (not yet open). Annual ("the annual meeting point"). Milestone 2026 row holds (Project Hafnia page).
- SEDEXPO (ES): target. 2027 in app, 7 to 9 Apr, Silleda: matches. Biennial (2023, 2025, 2027; app says annual).
- conferencia anual del FEPSU (ES): target. 2026 in app, 14 to 15 Dec, Murcia: matches. Annual ("celebra anualmente").
- Drone Seminar in Mikkeli (FI): target. 2027 edition added, 19 to 20 May 2027, Mikkeli, with website. 2026 agenda: 12 drone talks with no titles.
- Pelastuspalveluseminaari (FI): target. 2027 not announced. Annual (materials 2019 to 2026, 34th seminar 2026).
- Pelastustoimen ajankohtaispäivät (FI): target. 2027 not announced on a saved page (Facebook says South Karelia). Annual by editions.
- Pelastustoimen tutkimuspäivät (FI): target. 2027 not announced. Annual ("Järjestämme vuosittain").
- Ensihoidon johtaminen (FI): target. 2026 (1 Dec, Espoo) matches. No website (Wayback copy only). Cadence unknown.
- Palopäällystöpäivät (FI): target. 2027 (13 to 15 Apr, Tampere) matches. Annual ("vuosittainen tapahtuma").
- Tulimeri (FI): target. 2027 (22 to 23 Jan) matches. Annual by editions.
- Turvallisuus (FI): target. 2027 (6 to 7 Oct) matches. Biennial by editions 2025, 2027 (app says annual).
- Viranomaispäivät (FI): target. 2027 (30 Sep, Espoo) matches. Website (Professio) added.

## Searches and loads

- Firecrawl searches: 56 queries (`p3-search-1.txt` to `p3-search-9.txt`). WebFetch looks: 7. Save batches: 10 (`p3-save-*.txt`), 12 new pages.
- Loads (all dry runs clean before write): 3 editions created (Kiirabi 2026, Borderless Border Management 2027, Drone Seminar 2027) and 1 added with dates (IXES 2026); 1 date set (Drone Seminar 2027); 15 details (websites, venue, 2 call-for-speakers pages); 2 figures; 6 account presences and 2 agency speaker appearances (1 new contact, Richard Gustavsson, Swedish Customs); partners: Genetec 1 speaker (Security Forum 2026), DJI 3 speakers plus a presenter row (IXES 2026). Everything Pending review.
- Not loaded (main session): 11 sessions, 27 cadence rows, 37 agenda rows, 30 verdicts.

## Odd things for the owner

- Milestone Developer Summit 2026: speaker rows for Sebastian Döllner (ba8dcbd1), Barry Norton (17936724) and Andrew Burnett (16185561) cite pages about other events (Technology Days Poland and Romania 2025, a PR Newswire product release). The people are on the 2026 agenda (98b02729), so re-prove them there or undo.
- Tecnosec 2026 edition c127f34e is stored as 6 to 6 Nov; the official page says 5 to 6 Nov 2026.
- Cadence in the app is wrong for SEDEXPO, Turvallisuus and probably UNVEX (biennial, not annual).
- New editions take the series city when the page has none: Borderless Border Management 2027 got Narva and Kiirabi 2026 got Tartu from the series, not from the page.
- Beredskabskonferencen 2024 is stored in Aalborg, while the organiser says the conference has been in Odense since 2017.
- Genetec at SCEWC 2026: seen only in the search index of genetec.com/events; the live page has rolled over (manual sources ES 11).
- Four series in this packet are not targets: 3 one-offs (Alcobendas, LocalDrone, the ports drone jornada) and the Milestone Egypt day; the Teadusfestival is an academy-only event.
