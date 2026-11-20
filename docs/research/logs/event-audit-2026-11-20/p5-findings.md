# Packet 5 findings: event audit (IE IS IT LU LV ME MK MT MX MY NG, international), 20 Nov 2026

32 series. Every value comes from a saved page (ids in `p5-verdicts.json`). Not loaded here (main session loads them): `p5-cadence.json` (25 rows), `p5-agenda.json` (37 rows), `p5-verdicts.json` (32), `p5-sessions.json` (8 sessions). Loaded: `p5-mx-events.json`, `p5-mx-events-2.json`, `p5-my-events.json`, `p5-details.json`, `p5-dates.json`, `p5-figures.json` (output in `p5-load.txt`). App accounts before the run: `p5-app-accounts.txt`.

## One line per series

- All Island Disaster Risk Reduction Conference (IE): target. 2027 not announced. Annual by intent ("It is intended to host this event annually") but 3rd Nov 2024, 4th Apr 2026. 2026 recap read, 0 drone. Department of Defence (T2).
- Chief Fire Officers' Association Annual Conference (IE): target. 2027 not announced. Annual (editions 2003 to 2026). 2026 programme read, 0 drone. All accounts T3. Second "website" on 2026 is the programme PDF.
- Civil Defence Officers Association Conference (IE): target. 2027 not announced. Annual ("annual conference"). No website, no programme online. 2025 edition undated.
- EMS Europe Congress (IE): target. 2027 (13 to 15 Apr, Killarney) matches. Biennial in the organiser's words (app says annual). Call for abstracts loaded (deadline 4 Dec 2026, not loadable by the date check). 2027 draft and 2025 programmes read, 0 drone. 2025 website was the 2027 site; fixed.
- Aðalfundur Félags slökkviliðsstjóra (IS): closed (members' AGM).
- Björgun (IS): target. Biennial since 1990; no 2027; 2028 (12 to 15 Oct) in app matches. 4 drone sessions in app.
- Löggæsla og samfélagið (IS): target. 2027 not announced. Annual (9th in 2026). 2026 programme read, 0 drone. T2: Police Commissioner for the Capital Region, Police Commissioner for Northeast Iceland.
- ráðstefna Almannavarnadeildar (IS): target. Annual in its words, but no 2026 edition found; 2027 not announced.
- ráðstefnu um dróna og öryggi (IS): one_off on present evidence. Website added. 8 drone sessions in app. Edition undated (page has no year).
- Bari SecurCity (IT): target. 2027 not announced. Annual (12th 2025, 13th 2026). Website added. 2026 programme is a PDF (not read); 2025 programme read, 0 drone. T2: Foggia, Financial Guard, Lecce.
- Le Giornate di Polizia Locale (IT): target. 2027 not on the official site. Cadence not proven. 1 drone workshop in app.
- Sea Drone Tech Summit (IT): target. Biennial (app says annual); next 2028, not announced. 3 drone sessions written (all-drone summit). T2: Coast Guard HQ, Carabinieri, Financial Guard.
- Stati Generali della protezione civile (IT): closed (institutions of the civil protection system; first and only edition 2025). Website and attendee figure added.
- Dronitaly (IT): target. 2027 (7 to 9 Apr, Bologna) matches. Annual by editions (2025 only a special event). 23 drone sessions in app.
- REAS (IT): target. 2027 (7 to 9 Oct) matches. Annual. 1 drone convegno in app. AI View Group (partner).
- GOVSATCOM (LU): target, low fit. 2027 (25 Feb) matches. Annual by editions. No call for speakers.
- Baltic Sea Region Border Control Cooperation (LV): closed (border guard experts meeting and exercise).
- Jauno tehnoloģiju risinājumi (LV): one_off on present evidence (project conference, 2025). Figures added.
- Robežu drošība un pārvaldība (LV): target. Biennial (app says annual); no 2027. Figure 175 participants added.
- Taktiskais pārspēks (LV): closed (drone competition for state service teams).
- Stručne konsultacije (ME): target. IV edition not found. Website added. T2 accounts in app.
- Customs Directors General conference (ME): closed. The app's 2027 edition (Athens) has no source.
- DPPI SEE Regional meeting (MK): closed (member delegations); two meetings a year, not biennial. Website added.
- Međunarodna naučna konferencija (MK): target. 2027 not announced. Annual. Website (faculty post) added. Agenda PDF not read.
- Maritime World Malta Show (MT): target. 2026 (25 to 27 Nov, Valletta) matches. 2025 Malta Show missing in app.
- Expo Seguridad México (MX): target. 2027 (22 to 24 Jun) added; 2026 edition (missing) added with year only. Website and call for speakers (deadline 29 Jan 2027) added. Milestone 2025 row holds. Milestone 2026 and Genetec 2025 seen only as "participation" in trade press: not loaded (role not stated).
- LIMA (MY): target, low fit. 2027 (20 to 24 Apr, Langkawi) added from the MINDEF statement. Biennial in its words. Website added.
- DroneTECX (NG): target. 2027 not announced on the official site. Agenda 2026: 12 drone subjects.
- Aerial Cities (international): target. 2027 not announced on the official site. Annual by editions. 3 drone sessions written. T2: NPAS, Civil Guard, Dublin City Council, Island Council of Fuerteventura. Skydio on a panel.
- EURONAVAL (international): target, low fit. Biennial (app says annual); next 2028.
- NestGen: our own event; not researched.
- Combined Naval Event (international): target, low fit. 2027 (25 to 27 May) matches; city Farnborough set. Annual in its words.

## Searches and loads

- Firecrawl searches: 30 queries (`p5-search-1.txt` to `p5-search-5.txt`; one hit 429). WebSearch: about 8. WebFetch looks: about 30. Save batches: 6 (`p5-save-*.txt`), 34 new pages saved.
- Loads (dry runs clean before write): 3 editions added (Expo Seguridad México 2026 and 2027, LIMA 2027 with dates); 1 date/city set (Combined Naval Event 2027, Farnborough); 13 details (10 websites, 2 call-for-speakers addresses, 1 deadline); 4 figures. All Pending review.
- Not loaded: Milestone Expo Seguridad 2026 and Genetec Expo Seguridad 2025 (the loader needs a stated role); EMS 2027 abstract deadline (date written "4 December, 2026").

## Odd things for the owner

- Customs Directors General 2027 edition 0c99bc2b has the 2026 host city (Athens) and no source.
- Six series have the wrong cadence in the app: EMS Europe, Björgun, Sea Drone, Robežu drošība, EURONAVAL and LIMA are biennial; DPPI SEE meets twice a year.
- Six series in this packet are closed (AGM, border guard experts meeting, police drone competition, civil protection consultation, customs DG meeting, DPPI SEE meeting); two are one-offs on present evidence; NestGen is ours.
- Loader filled the series city on Expo Seguridad México 87f26b09 (2026) and ecb6e3fe (2027).
- Bari SecurCity 2025 and Maritime World Malta Show 2025 editions are missing.
