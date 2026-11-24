# Major events batch G5-15, 23 Nov 2026

Series (already in the app, list.md group 5b): Fireforum Congres, Führungsseminare der Österreichischen Feuerwehr- und Katastrophenschutzakademie (ÖFKAD), Hätäkeskusseminaari, InfoSecurity24 Day, Intertraffic, Jauno tehnoloģiju risinājumi kā resurss iekšējās drošības stiprināšanai. Method: `G5-BRIEF.md` and `BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Matcher run with `--all` (every account, any tier). The loaders wrote quote-checked presences kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`, searches in `search-*.txt`. App state before: `app-before.txt`, `app-before-pages.txt`; after: `app-after.txt`.

## In the app before this batch (read 23 Nov 2026)

- Fireforum Congres (BE, biennial) `fe02632a`: 2024 (14 Nov, organiser Fireforum vzw, 2 speaker appearances), 2026 (17 Nov, 3 appearances, agenda check 0 drone). No city, venue or presences.
- ÖFKAD Führungsseminare (AT, annual) `9b3861ec`: 2026 only (5 Mar to 17 Apr 2026, Linz; 7 appearances).
- Hätäkeskusseminaari (FI, annual) `04a307f6`: 2024 only, no dates (7 appearances from the SPAL page).
- InfoSecurity24 Day (PL, annual) `99ef922b`: 2025 (no dates), 2026 (6 to 7 May 2026, 6 appearances, agenda check 0 drone). No presences.
- Intertraffic (NL, biennial) `a1ae2077`: 2024 (no dates; DataFromSky), 2026 (10 to 13 Mar 2026; 5 presences from the NL Drone dag and Drone2Go pages), 2028 (7 to 10 Mar 2028, RAI; DataFromSky; agenda not published).
- Jauno tehnoloģiju risinājumi… (LV, one-off) `aaf86927`: 2025 (8 to 9 Oct 2025, Rīga; 4 presences, 3 appearances; agenda "recap only").

## 1. Fireforum Congres (Fireforum vzw), series `fe02632a` (biennial: "het tweejaarlijks Congres")

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | 14 Nov 2024 | Brussel (city added), Bluepoint Brussel (venue added) | edition page `18256093` (new), programme PDF `4437a6a3` |
| 2026 (in app) | 17 Nov 2026 | Antwerpen (city added), Bluepoint Antwerpen (venue added) | edition page `4867bf3f` (new), programme PDFs `7fafa966` (NL), `5cda6a81` (FR) |

- No 2025 edition (biennial; the Fireforum Awards on 6 Nov 2025 are a separate event). 2028 is not announced on the site.
- Partners: the edition pages list "Gold / Silver / Bronze partners" as logos only. Named in text: AF-Systems ("Presentatie door AF-Systems (Gold Partner)", 2024). BEMAC says on its own site it was a Bronze Partner in 2026 (search only). Neither is an account or partner of ours. **Sponsor lists not proven** (see manual-sources).

Our accounts (written kept):
- 2024: presenters National Crisis Centre (NCCN) (Bert Hertenweg, "Nationaal Crisiscentrum") and Brandweerzone Midwest ("Christian Gryspeert - HVZ Midwest"; HVZ Midwest is the zone's legal name, the matcher missed it). "De minister van binnenlandse zaken is uitgenodigd": invited only, not loaded.
- 2026: presenters Brandweerzone Rivierenland (Danny Claes), Brussels Fire Brigade (Nicolas Jalet), Zone de secours Liège Zone 2 IILE-SRI (Stéphane Latour; matcher missed "Liege Zone 2"), Federal Public Service Home Affairs (closing words by Minister Bernard Quintin, as earlier batches load a minister's ministry).
- Not loaded: Siemens (vendor record, as in batch G5-11), "Ghent University" (namesake of the City of Ghent), "op maat" (Maat Security namesake), Water board Rivierenland (NL namesake), VIAS, FOD WASO, Hogeschool PXL (no account).

Agenda: 2024 check added (published, 0 on the ten topics). 2026 check already in the app (0). "FireMap" (2026) is wildfire risk mapping for critical infrastructure, not perimeter security; not loaded.

Competitors: none.

Loader results: 2 venues, 2 cities, 4 dates rows (no change), 6 presences, 1 agenda check. 0 skips.

## 2. Führungsseminare der ÖFKAD (Österreichischer Bundesfeuerwehrverband, ÖBFV), series `9b3861ec` (annual series of 2 to 3 two-day seminars)

The ÖBFV's Führungsseminar for senior fire officers runs "jährlich"; since 2025 it is held "erstmals im Namen der" ÖFKAD (the academy was created in 2024). Each year is a series of seminars at state fire schools; the edition spans the first to the last date, as the 2026 edition already did.

| Edition | Dates | Places | Pages |
| --- | --- | --- | --- |
| 2025 (new) | 27 Feb to 11 Apr 2025 | LFS OÖ (27 to 28 Feb), NÖFSZ (13 to 14 Mar), FWZS Steiermark, Lebring (10 to 11 Apr) | ÖFKAD Jahresprogramm 2025 PDF `29f4828b`, Programmbuch 2025 `defa57b0` (organiser added), LFV Steiermark report (Wayback) `e589a4f8`, BFV Innsbruck-Land report `17a2f6e9` |
| 2026 (in app) | 5 Mar to 17 Apr 2026 | LFS OÖ, LFS Tirol (Telfs), LFS Kärnten | ÖFKAD Kalender `8a86740c`, ÖBFV recap `d366819d`, LFV Tirol `af381ea3`, LFV Kärnten `a7896271` |
| 2027 (new) | 4 Mar to 17 Sep 2027 ("geplant") | LFS Salzburg (4 to 5 Mar), NÖFSZ (11 to 12 Mar), Burgenland (16 to 17 Sep) | ÖFKAD Kalender `8a86740c` (website added) |

- **2024 not proven:** an Upper Austria training plan says "Führungsseminar des ÖBFV … 29.02.-01.03.24 an der OÖLFS" (search only); the file answers 404 and has no Wayback copy. Not added.
- **For the owner:** the 2025 and 2027 editions took the series city (Linz); 2027 starts at LFS Salzburg. The loaders only set a city the page names for that date. The 2025 edition was reached through the ÖBFV recap page `d366819d` (the only page with the series name); its presence proofs are the 2025 pages.

Our accounts (written kept):
- 2025: organisers Austrian Fire Brigades Association ("Unter der Schirmherrschaft des Österreichischen Bundesfeuerwehrverbands") and Styria Fire Brigades Association (host, "gastgebender Landesfeuerwehrverband"); presenters Upper Austria (Michael Hutterer, PV in floods), Lower Austria (Zaussinger and Dürauer, 2024 flood), Tyrol and Salzburg (panel, Jakob Unterladstätter, Günter Trinker); delegation Tyrol.
- 2026: organiser Austrian Fire Brigades Association; presenters Vorarlberg (Martin Kisser), Tyrol, Salzburg (Telfs interview round), Upper Austria (Robert Mayer), Carinthia (Rudolf Robin), Burgenland (Martin Reidl), Styria (Josef Krenn) (Klagenfurt panel); delegation Lower Austria.
- Not loaded: Rosenbauer, VERBUND, Infineon, GeoSphere Austria (companies or no account), BF Innsbruck (no account).

Agenda: 2025 published (Programmbuch), 0 on the ten topics (one incident talk names "Drohnen" among the tools, not a drone session); 2026 and 2027 not published. Competitors: none.

Loader results: 2 new editions with dates, 4 details, 16 presences, 3 agenda checks. 0 skips on write (two date rows the date reader could not parse, "27.02.-28.02.2025", were set with set-edition-dates).

## 3. Hätäkeskusseminaari (Hätäkeskusammattilaisten seminaari; HAL and SPAL), series `04a307f6`

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | 16 to 17 Jan 2024 ("Tiistai 16.1.", page title "…seminaari 2024") | not on the page | `217456ba` |
| 2025 (new) | 12 to 13 Nov 2025 | Kuopio, Original Sokos Hotel Puijonsarvi (city added; venue not loaded, the page has only the form "Puijonsarveen") | `2a88b968` (organiser SPAL, website) |

- 2022 was 23 to 24 Nov in Kuopio (`cef97f3f`, before scope). No 2026 edition or announcement found on spal.fi.

Our accounts (written kept):
- 2024: presenters Emergency Response Centre Agency (Taito Vainio, Sami Suomalainen, Tommi Hopearuoho), Ministry of the Interior (FI) (Rami Ruuska), National Police Board (Susanna Sankala), Police University College (Petteri Pekuri), Pirkanmaan hyvinvointialue (Leevi Holopainen).
- 2025: presenters Emergency Response Centre Agency (Emma Paasonen and others), North Savo Rescue Department (Jukka Innanen), Eastern Finland Police Department (Hannu Virolainen), Pohjois-Savon hyvinvointialue (Anne Kolari).
- Not loaded: Pelastusopisto, Mieli ry (no account); "Kolari" (namesake). No partner or SSP account.

Agenda: 2024 and 2025 published, 0 on the ten topics. Competitors: none.

Loader results: 1 new edition, 2 date rows, 2 details, 9 presences, 2 agenda checks. 0 skips.

## 4. InfoSecurity24 Day (Defence24 Sp. z o.o.), series `99ef922b`

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 13 Mar 2024 | not on the pages | rules page "InfoSecurity24 DAY – IV Kongres Ochrony Ludności i Obrony Cywilnej … odbędzie się 13 marca 2024" `8457748f` (organiser added), session page `5a04d14b` |
| 2025 (in app) | 6 to 7 May 2025 | Warszawa | organiser photo story "W tym roku konferencja odbywała się w ramach Defence24Days" `cd0b513a`; Defence24 Days 2025 dates "May 6th-7th, 2025 … PGE Narodowy" `1c495df2`; police news `bf2b914a` |
| 2026 (in app) | 6 to 7 May 2026 | PGE Narodowy (venue and organiser added) | `ad53c46f`, programme story `533ae149` |

- The 2025 dates come from Defence24's own page for Defence24 Days 2025, which InfoSecurity24 Day ran inside. No InfoSecurity24 Day 2025 programme page was found.
- **For the owner:** the 2024 rules page counts it as the "IV Kongres Ochrony Ludności i Obrony Cywilnej"; a Wayback copy of the same domain (Apr 2025, `75784470`) is titled "Kongres Odporność" ("Poprzednia edycja 29 marca 2023 … 1 edycja"). Whether those congresses are one series with InfoSecurity24 Day was not decided here. 2027 not announced (Defence24 Days moves are being handled in batch G5-14).

Our accounts (written kept), 2026 presenters: Ministry of the Interior and Administration (minister Marcin Kierwiński, fireside chat), Police General Headquarters (Marek Boroń), Border Guard Headquarters (Robert Bagan), State Fire Service Headquarters (Wojciech Kruczek), Central Board of the Prison Service (Bartłomiej Turbiarz), City of Warsaw (Maciej Fijałkowski), City of Chełm (Hubert Trusiuk), Government Centre for Security (Zbigniew Muszyński), Masovian Voivodeship Office (voivode Mariusz Frankowski). The matcher found only Chełm (Polish case endings); the rest were checked by name. 2025 presences not loaded: the police news does not say which panels were InfoSecurity24 Day and which Defence24 Days.

Agenda: 2025 "not published" check added; 2026 check already there (0). The 2026 programme has no drone session (shelters, evacuation, civil protection law, hybrid threats). Competitors: none.

Loader results: 1 new edition with dates, 1 date row, 5 details, 9 presences, 1 agenda check. 0 skips.

## 5. Intertraffic Amsterdam (RAI Amsterdam), series `a1ae2077` (biennial)

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | 16 to 19 Apr 2024 (dates added) | RAI Amsterdam (venue added) | press information `cbae76ec`, closing release `4a7b923c`, 2024 speakers `0693b9cd` |
| 2026 (in app) | 10 to 13 Mar 2026 | RAI Amsterdam (venue added) | 2026 press release `99731ca8`, NL Drone dag `0c7be994`, session pages `9d2321e4`, `34d46a8d`, `ea6c83c5`, `a104b65f`, `3abe9456` |
| 2028 (in app) | 7 to 10 Mar 2028 | RAI Amsterdam | `2243987e` |

**What Intertraffic's own site says about drones:**
- 2024: "Co-located event – Amsterdam Drone Week (ADW)": a UAM conference and a "Future of Urban Mobility" stage and showcase area, free to Intertraffic visitors (`cbae76ec`); closing release: "The convenient co-location with Amsterdam Drone Week brought unmanned aerial vehicles up close" (`4a7b923c`).
- 2026: the press release (`99731ca8`) names no drone area and no ADW. Drone content on the site is the "Urban Air Mobility" track on the Next Mobility Stage (U-space sessions, `9d2321e4`, `34d46a8d`) and the NL Drone dag (13 Mar, `0c7be994`). intertraffic.com/amsterdam/adw (`5087192a`): "While ADW will no longer take place". The ADW edition in the app for 2026 (`f8f89ce5`) was left for the owner, as asked.
- **NL Drone Dag is its own series in the app** (`f6b49632`, queued as G5-16), which already holds sessions C and D for 2026. This batch loaded those two sessions on Intertraffic 2026 as well, then undid them with the app's undo (`undo_event_sessions`, reason recorded; `load/g515-sessions-undo-write.txt`). Intertraffic 2026 keeps the 2 Urban Air Mobility sessions.

Our accounts and partners (written kept):
- 2024 presenters (speakers list): City of Hamburg (Anjes Tjarks), İstanbul Metropolitan Municipality (Serap Çetinkaya), Rijkswaterstaat (Serge van Dam), Municipality of Amsterdam ("Cities of Amsterdam, Brussels, Hamburg, Istanbul and Mexico"). City of Brussels: no account.
- 2026 presenters: City of Paris, Manchester City Council, Municipality of Amsterdam, Municipality of Utrecht ("Cities of Paris, Manchester, Amsterdam and Utrecht" will take the stage).
- Partners: DataFromSky (2024, 2028) already in the app. **The 2026 exhibitor list is not online any more** (the list now shows 2028, 26 pages), and the Wayback Machine was offline during this batch, so no partner or SSP check was possible for 2026 exhibitors.

Agenda: 2026 published, 2 drone sessions (drones). 2024 not checked (programme pages not saved). Competitors: none seen on the saved pages.

Loader results: 1 date row, 2 venues, 8 presences, 4 sessions (2 undone), 1 agenda check (rewritten with 2). 0 skips.

## 6. Jauno tehnoloģiju risinājumi kā resurss iekšējās drošības stiprināšanai (Valsts policija), series `aaf86927` (one-off)

One edition only (8 to 9 Oct 2025, Rīga, with the first State Police drone competition on 9 Oct); no other edition is announced. No editions invented.

Our accounts (written kept), presenters from the State Police recap `adbdbca3`: Federal Ministry of the Interior (AT) ("Austrijas Iekšlietu ministrijas Speciālo vienību direktorāta"), An Garda Síochána (IE), Police of the Czech Republic (CZ) and Police General Headquarters (PL) (from "Itālijas, Polijas, Īrijas, Spānijas, Lietuvas un Čehijas policijas", as the Lithuanian police row already in the app), State Police College (LV) (Dmitrijs Homenko). Not loaded: Italian and Spanish police (two national forces each, the page does not say which), Ukrainian academies, Ombudsman's Office, Rīga Stradiņš University, Iekšējās drošības akadēmija (no account).

Agenda: "recap only" check already in the app. Topics named in the recap (drone management, Irish C-UAS, critical infrastructure protection) have no session titles, so no sessions. Competitors: none.

Loader results: 5 presences. 0 skips.

## Totals

New editions: 4 (ÖFKAD 2025, 2027; Hätäkeskusseminaari 2025; InfoSecurity24 Day 2024). Dated: 8 editions. Details: 15. Presences: 53 (all accounts; no partner or SSP account found). Sessions: 4 added, 2 undone as duplicates (2 kept, Intertraffic 2026). Agenda checks: 8.
