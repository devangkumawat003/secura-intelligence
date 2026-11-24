# Major events batch 14, 23 Nov 2026

Series: Adria Security Summit, Bulgarian Security Summit, Romanian Security Summit (one organiser: a&s Adria, "Powered by Intersec" / Messe Frankfurt). IFSEC India was done in batch 1 and skipped. Method: `docs/research/major-events/BRIEF.md`. Page ids are the first 8 characters.

Files: loader inputs and logs in `load/`, saved page texts in `text/`, the organiser's data feeds in `feeds/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt`.

## In the app before this batch (read 23 Nov 2026)

- Adria Security Summit (HR, annual) `e9e44600`: 2024 (9 to 10 Oct 2024, Sarajevo; venue Convention Center Hills; 1 attendee pending), 2025 (Скопје, no dates; 1 speaker), 2026 (7 to 8 Oct 2026, Zagreb; Police Directorate delegation, 2 speakers; agenda check "no drone words"), 2027 (no dates).
- Bulgarian Security Summit (BG, biennial) `fca0ec10`: 2026 (28 to 29 Oct 2026, Sofia, Inter Expo Center; DJI exhibitor, Milestone exhibitor and presenter, Andrew Burnett speaker).
- Romanian Security Summit (RO, annual) `f4274ec8`: 2025 (5 to 6 Nov 2025, București, Romexpo; IGSU exhibitor, ISU București-Ilfov and USISU delegations, 1 attendee pending).
- Not the same organiser, left alone: Romanian Security Fair (RSF, ARTS) and "Serbia Ai Security Summit Mozzart Fondacija Beograd".

## Same organiser, other summits

The Adria site says "Three security summits, one organiser" and lists only Adria, Romanian (from 2025) and Bulgarian (from 2026) Security Summits (`3a33bc87`). No other regional summit from 2024 on, so no new series.

## Tooling

- All three sites load their exhibitor, speaker and agenda lists from run.events widgets (`<runevents-sponsors slug=…>`); plain and rendered saves hold only the frame (`eabe3043`, `a1d420bf`, `dcd89f63`, `fba7f9f0` are not evidence). The organiser's own run.events data feeds (`api.runevents.net/api/sponsorships/external` and `/sessions-and-speakers/external-sessions` per event slug) were downloaded (`feeds/`) and saved as page text with `save-pasted.mts` FEED_TEXT at the feed's address (`feed-hr.json`, `feed-bg.json`, `feed-ro.json`): names, websites, tiers, session titles, times, rooms, labels, speakers (name, tagline, company) and abstracts, words as given, whitespace collapsed.
- Slugs: adria-security-summit-2025, adria-security-summit-2026, bulgarian-security-summit (2026 data), romanian-security-summi (feed names it "Romanian Security Summit 2025"). No run.events slug exists for Adria 2024.
- Adria 2024 programme: the Wayback copy of /schedule/ (12 Aug 2024) saved with its titles dropped (`3260d797`, not evidence); saved again as the Wayback page's text (`11522ae9`, `feed-adria24-schedule.json`).
- Wayback copies that hold the site's own bot check ("One moment, please"): `890738c5`, `4759e68b`, `97cb6bcd`, `663ce53f`; not evidence.

## 1. Adria Security Summit (a&s Adria, "Powered by Intersec"), series `e9e44600` (annual, moves city each year)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (9th) | 9 to 10 Oct 2024 (in app) | Sarajevo, Convention Center Hills (in app) | wrap-up `d67de147`, report `c71999cb`, sponsors article `521dbecf` (Wayback), programme `11522ae9` (Wayback, "Wednesday, 9 October" / "Thursday, 10 October") |
| 2025 (10th) | 8 to 9 Oct 2025 (set now; city set to Skopje) | Skopje, Hotel Aleksandar Palace (venue added) | `ca82ebdb` ("October 8-9, 2025, at the prestigious Hotel Aleksandar Palace in Skopje"), `37835360`; sponsors feed `977cd757`; programme feed `0e1e058b` |
| 2026 (11th) | 7 to 8 Oct 2026 (in app) | Zagreb, Zagreb Fair (venue added) | `3a33bc87`, `adcb8f3c`; sponsors feed `c273e017` (161 rows); programme feed `5d462f7d` |
| 2027 (12th) | "Dates coming soon", "Venue to be announced" (in app, no dates) | not announced | `3a33bc87` |

Our accounts and partners:
- 2024: none. Sponsors named: Alarm Automatika and Konica Minolta (Diamond), Bosch, Canon, EL.MO, Huawei, Suprema (Platinum) (`521dbecf`); none is an account or partner of ours.
- 2025: partners Hexagon (Gold sponsor; Luzius Ammann, "EMEA Lead HxGN Connect Business Development", speaker, existing contact linked) and Milestone Systems (Silver; Simeon Petrov, "Solution Engineer at Milestone Systems", panellist, new contact). Accounts: Ministry of Interior of Montenegro (Milan Baltić, Senior Police Advisor and Head of Security Affairs Directorate, panellist on critical infrastructure; new contact) and Ministry of Internal Affairs of North Macedonia (Goranche Savovski, State Advisor, panellist "Lessons learned from the Incident in North Macedonia"; new contact).
- 2026: partners DJI ("DJI Enterprise · https://enterprise.dji.com/", Gold sponsor; DJI's own site, so DJI, not a distributor) and Milestone Systems (Silver). Already in app: Police Directorate delegation, Nikola Turkalj (Civil Protection Directorate) and Krešimir Makvić (City of Zagreb) speakers.
- Not loaded: "Securitas Hrvatska" / "Securitas · https://www.securitas.com.hr" (2025 panellist Ivan Funčić, 2026 exhibitor): a Croatian company we do not hold; the Securitas AB group account is not used for a named country company. Ministry of Defence of Montenegro speakers (2025, 2026): no account.

Agenda (agenda checks set for 2024, 2025, 2026):
- 2024: perimeter_critical_infrastructure "KEYNOTE SPEECH: How to Effectively Protect High-risk Facilities and Critical Infrastructure?", the critical infrastructure panel "No Country for Ancient Tech …", the banking panel "Banks as Critical Infrastructure …"; ai_video_analytics "Facial Recognition Technology in Public Spaces"; remote_monitoring "Reducing False Alarms with New Technologies" (Alberto Pastorello, EL.MO; real-time video verification). No drone session.
- 2025 (no drone session): perimeter_critical_infrastructure Hikvision perimeter with GUANLAN AI (also ai_video_analytics), Bosch "Advanced Perimeter Protection", CoESS keynote (Catherine Piana), panel "Protecting Critical Infrastructure with Smart Integration and Identity Control" (Baltić, Alarm automatika, Advancis, Iris ID); ai_video_analytics Motorola Solutions GenAI, panel "AI in Security: Hype, Hope, or Hazard?" (Axis, Bosch, Hikvision, Milestone), Avigilon cloud video (Pro Alarm).
- 2026: drones, security_drones "Security Starts with Visibility: How PSIM …" (Carlo Paradiso, Beta 80; "PSIM integrates drones, video surveillance and security systems" on a railway site). perimeter_critical_infrastructure: Hikvision, DEA Security (CER Directive), FLIR, TANlock, Dallmeier. ai_video_analytics: EdgeDX (also remote_monitoring, "monitoring centers"), Avigilon Alta & DeepNeuronic AI (Motorola Solutions), IQSIGHT & Bosch. The old check "no drone words" was replaced (1 drone session).

## 2. Bulgarian Security Summit (a&s Adria and NAFTSO, with Messe Frankfurt), series `fca0ec10` (biennial)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2026 (first) | 28 to 29 Oct 2026 (in app) | Sofia, Inter Expo Center (in app) | `e9ac68ed` ("Organised by a&s Adria and NAFTSO with the support of Messe Frankfurt"; organiser detail added), sponsors feed `eed4eab9` (89 rows), programme feed `b57afc3c` |
| 2028 (new) | year only: "2028, dates to be announced" | Sofia | `3a33bc87` |

No 2024 or 2025 edition (first edition 2026).
- Partners: Milestone Systems (Diamond sponsor; Georgi Krastev, Senior Channel Business Manager, panellist on the drone and critical infrastructure panel, new contact; Andrew Burnett keynote already in app), DJI ("DJI Enterprise", Gold sponsor; exhibitor row already in app), Genetec (Bogdan Gavril, Account Executive, keynote "Security, Connected: From Signal to Action"; not on the sponsor list, so appearance only).
- Accounts: Johnson Controls International plc (group account; "Johnson Controls · https://www.johnsoncontrols.com/…", Silver exhibitor).
- Agenda: drones, counter_drone, perimeter_critical_infrastructure, ai_video_analytics panel "Protecting Critical Infrastructure through New and Autonomous Technologies" (29 Oct; IDDA, Milestone Systems; UAS, "counter-drone technologies", "AI-powered video intelligence"); ai_video_analytics "The Brain of the City …" and "IQSIGHT – What’s New in Video Technology"; perimeter_critical_infrastructure IDDA "Emerging Threats to Critical Infrastructure …" and Konica Minolta thermal video ("strengthen perimeter monitoring"). Two critical infrastructure slots are still "TBA" with no date; not loaded. Agenda checks set for 2026 (1 drone session) and 2028 (not published).

## 3. Romanian Security Summit (a&s Adria with ARTS), series `f4274ec8`

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (first) | 5 to 6 Nov 2025 (in app) | București, Romexpo (in app) | `a19d5e9d`, `f7e566c5`, report PDF `7cfac935`, sponsors feed `a8ed7a66` (101 rows), programme feed `0e1399fe` |
| 2027 (second, new) | 3 to 4 Nov 2027 | Bucharest, Romexpo | `a19d5e9d` ("Second edition · 2027", "3–4 November 2027", "Romexpo, Bucharest"); dates, venue and website loaded |

No 2024 or 2026 edition. **Needs the owner:** the series cadence is "annual" in the app, but the editions are 2025 and 2027 and no page states the cadence, so it was left.
- Partners: Genetec (Silver exhibitor; Bogdan Gavril panellist "Keys to the Future: Biometrics, Mobile Access …", new contact), SkyGrid (skygrid.ro, our DJI dealer partner, Silver exhibitor), Milestone Systems (Malin Malinov, Solution Engineer, panellist "Critical Infrastructure Under Pressure …", new contact; Milestone is not on the sponsor list).
- Accounts: Convergint Technologies (group account; "Convergint · https://www.convergint.com/", Platinum sponsor; the report names "Andrei Cirlig, Convergint Romania"), Johnson Controls International plc (Silver exhibitor), General Inspectorate of Romanian Police (Sorin Stănică, Chief Police Commissioner, "Politia Romana", panellist "From Central Europe to the Balkans …"; new contact, not verified: page event older than 12 months).
- Not loaded: IGSU and the Romanian Police as "EVENT PARTNER" and "organized in partnership with" (report): no matching role; IGSU's exhibitor row is already in the app. "Fire Brigade Romania" (Sergiu Gherman): not one of our account names.
- Agenda (no drone session; check set): perimeter_critical_infrastructure Mira Technologies "Security Starts Behind the Fence …" (also ai_video_analytics), panel "Critical Infrastructure Under Pressure …" (ROEL, Teledyne FLIR, Milestone, MIRA), Bosch "Intelligence That Adapts …", Konica Minolta MOBOTIX session; ai_video_analytics panel "More Than a Camera …", SIEL INVEST "CCTV Integrated with AI", Airis Vision; remote_monitoring Azitrend "Excellence in Building Video Monitoring Centers", Orange Polska guard costs ("AI-enabled monitoring, remote supervision"). 2027: not published.

## Competitors

None of Skydio, BRINC, Flock Safety or Axon on any list or programme. No DJI reseller other than our partner SkyGrid (RO 2025); the DJI stands at Adria 2026 and Bulgarian 2026 carry DJI's own website. No other drone or counter-drone company exhibited. Motorola Solutions (Avigilon brand) sponsored all four editions and presented Avigilon Alta; not loaded on the Avigilon partner row (Avigilon Alta is held for the owner, see partner-events-research.md).

## Priority partners checked by name

Genetec and Milestone Systems loaded above. Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none on any saved list or programme. The matcher also checks DJI and other 3-letter names.

## Not proven

- Adria 2024 exhibitor list: not archived (the "Exhibitors" page holds the 2015 to 2023 list only, `10d9a095`), no run.events slug for 2024. Only the sponsors article names 2024 companies.
- Adria 2024 speakers: the archived programme gives one speaker; the session pages are image galleries or bot-check copies.

## Loader results (every dry run clean before writing; 0 skips on write)

- Editions: 2 new (Bulgarian Security Summit 2028, Romanian Security Summit 2027); dates set: Adria 2025, Romanian 2027.
- Account presences (kept): 3 (Johnson Controls RO 2025 and BG 2026, Convergint RO 2025). People at accounts: 3 new contacts, 3 appearances.
- Partner presences (kept): 8 (Milestone Systems 3, DJI 2, Hexagon 1, Genetec 1, SkyGrid 1); people: 4 new contacts (Simeon Petrov, Georgi Krastev, Malin Malinov at Milestone; Bogdan Gavril at Genetec), Luzius Ammann linked; 6 appearances.
- Sessions: 35 with 55 speakers (Adria 2024 5, 2025 7, 2026 9; Bulgarian 2026 5; Romanian 2025 9); all S-local-110 topics accepted.
- Edition details: 7 (Pending review). Agenda checks: 7.

## Searches

No web search needed: the organiser's own sites, their run.events data feeds and the Wayback capture index were enough. WebFetch was used to look at the three home pages and the past-editions page before saving.
