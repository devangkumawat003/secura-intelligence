# Major events batch 11, 23 Nov 2026

Series: eRIC (two series joined), BEDEX, Dronevision, RETTmobil International, World Police Summit. Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Since 23 Nov the loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt`.

## In the app before this batch (read 23 Nov 2026)

- eRIC (NL, biennial) `8f28f236`: 2026 (22 to 23 Apr 2026, Enschede; Genetec, Royal Netherlands Marechaussee, Netherlands Police, Ministry of Defence, NIPV, Rijkswaterstaat exhibitors; 10 speakers), 2028 (17 to 18 May 2028; venue Expo Greater Amsterdam; agenda not published).
- "eRIC: Expo Rampenbestrijding, Incidentmanagement & Crisisbeheersing" (NL, annual) `8ca170a2`: 2026 (LUGN Security exhibitor; Dirk Bekke speaker), 2028 (dates, venue EXPO Greater Amsterdam, website). The same show: to be joined.
- BEDEX (BE, annual) `7b84ab58`: 2026 (12 to 14 Mar 2026, Brussels Expo; Belgian Defence presenter, Citymesh exhibitor, 3 speakers, 1 drone session), 2027 (12 to 14 Apr 2027; Senhive exhibitor).
- Dronevision (BE, annual) `b4c80649`: 2025 (20 May 2025, Sart Tilman; 9 appearances, 9 sessions), 2026 (12 May 2026, Hermalle-sous-Argenteau; 6 appearances, 9 sessions, agenda check).
- World Police Summit (AE, annual) `8490051a`: 2025 (13 to 15 May 2025, Dubai World Trade Centre; Aeronex exhibitor, Belgian Federal Police delegation, 1 panellist), 2026 (16 to 18 Nov 2026; DJI and Genetec exhibitors, 31 speakers, 10 drone sessions).
- RETTmobil International: not in the app.

## 1. eRIC (Organisatie Groep Zuid), series "eRIC" `8f28f236` (biennial)

**Series joined:** "eRIC: Expo Rampenbestrijding, Incidentmanagement & Crisisbeheersing" `8ca170a2` was merged into "eRIC" with `merge-event-series.mts --pair` (`load/merge-eric-dry.txt`, `load/merge-eric-write.txt`): its 2026 rows (LUGN Security exhibitor, Dirk Bekke speaker, 1 mention) and its 2028 details (dates, venue, website) moved to the eRIC editions, then the empty editions and the series were removed. The merge script gained a `--pair` mode and now also moves edition details, sessions, figures and agenda checks (they blocked the edition's removal).

The show ran at Vliegveld Twenthe (Enschede) in 2022, 2024 and 2026 and moves to EXPO Greater Amsterdam from 2028 ("From 2028 onwards, eRIC will take place at a new, centrally located venue: Expo Greater Amsterdam", `f4e61c44`). No 2025 or 2027 edition.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 24 to 25 Apr 2024 | Vliegveld Twenthe | `3d4723ae` (Wayback home, 10 Dec 2023, "24 & 25 april 2024"); programme `6f57a4b2` (Wayback, 13 Apr 2024); exhibitor profiles `93df1f52`, `b51698b3` (Wayback, 27 Feb 2024, titled "eRIC 2024 - Vliegveld Twenthe") |
| 2026 | 22 to 23 Apr 2026 (in app) | Vliegveld Twenthe | exhibitor list `e657eeac` (296 exhibitors, "Exposantenlijst 2026", saved as page text from the organiser page's own data); 5 programme pages, 4 speaker pages |
| 2028 | 17 to 18 May 2028 (in app) | EXPO Greater Amsterdam | `f4e61c44`, `6cac0e64` |

- The 2026 exhibitor list page holds its 296 rows in a `data-info` attribute; our reader saved only the menu (`fde9e109`, not evidence). The rows (name, stand, website) were saved as page text with `save-pasted.mts` FEED_TEXT. Programme and speaker pages lost their speaker block in the plain save (`577e2895`, `3f8591cc` and others: not used); they were saved again as the organiser page's text.
- **Needs the owner:** the 2028 edition's city is still "Enschede" (copied from the series); the venue is EXPO Greater Amsterdam. No saved page names the venue's town, so it was left.
- Details: 2024 venue (Vliegveld Twenthe), 2026 organiser (Organisatie Groep Zuid), Pending review. The 2024 organiser row was dropped (the page shows only "OGZ").

Our accounts and partners (written kept):
- 2024: exhibitors Transport and Support Service (DV&O) ("Dienst Vervoer en Ondersteuning", Standnr D60) and Netherlands Police ("Levensverlengend Handelen Politie", "een politie product", Standnr B144). Only 79 of the 2024 profiles are in the Wayback Machine; no partner or SSP account among them.
- 2026 (new rows): Transport and Support Service (DV&O) (D10), Netherlands Customs ("Douane", B146), Johnson Controls International plc ("Johnson Controls", Meldkamerplein E315, johnsoncontrols.nl; group account), Dronebotics B.V. ("Dronebotics B.V. / GPS Perimeter Systems B.V.", B76; SSP); partners Milestone Systems (Meldkamerplein E325) and Hexagon (Meldkamerplein).
- 2026 already in the app: Genetec (E320), LUGN Security (priority partner; stand Meldkamerplein E331 on the list), Royal Netherlands Marechaussee, Netherlands Police, Ministry of Defence, NIPV, Rijkswaterstaat.
- Dropped: "G4S Nova" (Meldkamerplein E324, g4ssafetysolutions.com; we hold no Dutch G4S company), Belgian Defence (matched "Defensie"), Municipality of Leeuwarden (domain inside "visserleeuwarden.nl"). Veiligheidsregio Twente is a 2024 "Partners" page (`nl/sponsoren/partners/veiligheidregio-twente`, Wayback); not loaded, the page gives no sponsor or exhibitor role.

Agenda (sessions kept; checks set for 2024 and 2026; 2028 already "not published"):
- 2024 (`6f57a4b2`, read in full): drones "Drone vliegen" (Leerplein demo, 24 and 25 Apr). Nothing else on the ten topics; "AI tijdens operationele inzet, laten we het over olifanten hebben" (Bart van Leeuwen, SA Matters!) is about AI in operations, not video analytics, so not loaded. Matthijs Flim (Nationale Politie) spoke on crowd and crisis information; not loaded (no title on the page, topic outside the ten).
- 2026 (64 programme pages checked by keyword): drones, security_drones, public_safety_drones, perimeter_critical_infrastructure "The future and presence of Safety & Security Drones" (Meldkamerplein, Thursday 12:45; Abeje Mersha, Saxion, and Dirk Bekke; Saxion's spin-off is LUGN Security, `e322ece2`); drones, drone_autonomy, public_safety_drones "Van data naar daadkracht: De incidentbestrijding van 2035" (Robbert Heinecke, Futurised); ai_video_analytics, drones "Van Data naar Daadkracht: AI ondersteuning voor crisisorganisaties" (Daan Adriaans; "automatische analyse van lucht- en dronebeelden"); drones "Unieke heavy lift cargo drone demo" (Drone Lift); drones, public_safety_drones, security_drones "Aquila drone system en de Nurlmch payload systemen" (demo).

Competitors and drone firms: no Skydio, BRINC, Flock Safety, Axon or DJI reseller on the 2026 list. Drone firms: PGL drone techniek (E264), Drone Lift B.V. (B26), H2O Drones (E84), Dronebotics (our SSP account). Axon Public Safety BV had a profile on the old site in 2023 (`nl/exposanten/axon-public-safety-bv`, captured 2 Apr 2023, so the 2022 or 2024 list); not saved, not proven for 2024.

Loader results: 1 new edition (2024); account presences 6; partner presences 2; sessions 6 with 4 speakers; details 2; agenda checks 2. One detail skip (OGZ, dropped). 0 skips on write.

## 2. BEDEX (Brussels European Defence Exhibition & Conference), series "BEDEX" `7b84ab58`

First edition 2026: "BEDEX ... will launch the first European platform dedicated to defence" (Wayback news, 5 Mar 2026); the press conference page names the organisers "joan condijts" and "Yassine Rafik" (Wayback, 14 Jun 2026; not loaded as organiser, the page gives no company). No 2024 or 2025 edition. Cadence not set: no page states it (the Phase 1 note "biennial from 2029" is from the press, not the organiser).

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2026 | 12 to 14 Mar 2026 (in app) | Brussels Expo | exhibitor list (Wayback, 18 Feb 2026, 221 exhibitors with hall and stand) `771a113c`; exhibitor profiles (Wayback, 5 to 10 Mar 2026, headed "12 & 13 March 2026") |
| 2027 | 12 to 14 Apr 2027 (in app) | Brussels Expo | home `53036613`; live list `50b3b573` (headed "12 & 13 April 2027", 312 exhibitors) |

- **The live list is mostly the 2026 list.** 290 of its 312 exhibitors had profile pages captured before the 2026 show; the site only changed its header to the 2027 dates. So presences were loaded on 2026 from the March 2026 copies, and on 2027 only for exhibitors first seen after the 2026 show. **Needs the owner:** Senhive was loaded on 2027 before this batch from a live profile; it is a 2026 exhibitor (now loaded) and may not have booked 2027 yet.

Our accounts and partners (written kept):
- 2026: Belgian Defence exhibitor ("DÉFENSE – DG STRATCOM", Hall 07 Stand 239, `e4f4b723`; it was already a presenter); Securitas Technology BV ("SECURITAS TECHNOLOGY", Diegem, "part of the global Securitas Group, operates in Belgium", Hall 07 Stand 529, `f1a840a8`); partners Droneland ("DroneLand", Sint-Truiden, droneland.be, a presence in Belgium and the Netherlands, Hall 07 Stand 312, `c854c1d4`), Hexagon (Leuven, hexagon.com, Hall 07 Stand 359A, `4e5fbc7a`), Senhive (Hall 07 Stand 250, `c1ff77df`). Already in the app: Citymesh (also "Citymesh Drone Shield"), Belgian Defence presenter and 3 speakers.
- 2027: Fichet Security Solutions Belgium ("FICHET SECURITY SOLUTIONS", Zaventem, no stand yet, `7cfeb383`).
- Held: "AERIAL SOLUTIONS" (Wilrijk, aerialsolutions.be, a reseller of "DJI, Parrot, CZI, Elistair and Senhive"; on the live list only). Our partner row "Aerial Solutions" is in Italy with no website, so it may be another company. Not loaded; for the owner.

Agenda: 2026 programme (Wayback, 4 Mar 2026) read in full: one drone session, "The New Drone Playbook", already in the app with its agenda check. The Ukraine panel with SkyFall and Shark Robotics has no drone words in its title. 2027: not published (check set).

Competitors and drone firms (2026 list): DroneShield, Anduril, Shield AI, Tekever, Delair, Destinus, Robin Radar, Parrot, General Atomics, ARX Robotics, Droneport NV with DroneMatrix and AeroVantis, Noordzee Drones, Brudrone. No Skydio, BRINC, Flock Safety, Axon or DJI stand. Aerial Solutions sells DJI (see above).

Loader results: account presences 3, partner presences 3, agenda check 1. 0 skips.

## 3. Dronevision (Service Sécurité publique du Gouverneur de la province de Liège), series "Dronevision" `b4c80649`

First edition 2025, second 2026 ("Evénement « DroneVision » : une deuxième édition", 2026 press release `4db6a875`). No 2024 edition; no 2027 edition announced on the organiser's site or the Governor's event pages. Cadence not set (no page states it).

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2025 | 20 May 2025 (in app) | campus universitaire du Sart Tilman, Amphithéâtre de l'Europe (B4), Liège | press release `5038aa71`, programme (Skywin listing) `a2b85722` |
| 2026 | 12 May 2026 (in app) | AIDE water treatment station, Oupeye (app city Hermalle-sous-Argenteau) | organiser home `4561f8b8`, press release `4db6a875` |

Our accounts and partners (new rows, written kept; all speakers were already in the app as appearances):
- 2025: presenters Civil Protection (BE) ("La formation pilote d’état … – Protection Civile"), Federal Public Service Home Affairs ("Le cadre légal pour les drones d’état … Peter Pollet – SPF Intérieur"); partners Citymesh ("Projet SENSE … François Lorrain – Citymesh") and Skeydrone (Jean-Pierre De Muyt, two talks), as presenters.
- 2026: presenters Belgian Federal Police (CDP Kris Verlaenen, Police fédérale, DGA), Federal Public Service Justice (Alexandre Gillet, SPF Justice, DGEPI). Civil Protection's Col Nicolas Tuts moderated a block (already an appearance); no presence added for a moderator.
- Not loaded: the 2025 "Exposition par les partenaires de moyens drones" (press release and the Governor's page name no exhibitor); Belgian Defence in 2026 (Col Vincent Jacques-Houssa is named as "Commandant militaire de la province de Liège", and the Royal Military Academy speaker's page line does not name Defence); Skeyes, DGTA, Parquet fédéral, IBPT and Pôle Mecatech speakers (not Tier 1-2 accounts we hold).

Agenda: 2025 check set (published, 9 drone sessions already in the app); 2026 was already set (9 sessions, all counter-drone). Both days are drone events from start to end.

Competitors: none named. Helicus (medical drones), ID2Move, Ecole du drone, Skeydrone (partner) spoke in 2025.

Loader results: 6 presences (4 accounts, 2 partners), 1 agenda check. Two dry-run skips fixed (the event name is only in the page title on the Skywin and home pages; the press releases were used as event pages).

## 4. RETTmobil International (Messe RETTmobil International GmbH, Fulda), new series "RETTmobil International" `efb7db1a`

Annual (cadence set from the editions 2024 to 2027; the 23rd edition was 2025, the 24th 2026, the 25th 2027). The organiser's WordPress posts feed (`/wp-json/wp/v2/posts`) listed every news post with its date; the dated posts were saved.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 15 to 17 May 2024 | Fulda | `68149fcd` ("15. – 17. Mai 2024"), recap `aa5e77ec`; exhibitor list "Ausstellerverzeichnis 2024" (Wayback, 21 Jun 2024) `b52f023d`; Fortbildungen (Wayback, 2 Mar 2024) `2ac20879` |
| 2025 (new) | 14 to 16 May 2025 | Fulda | `f5edf4d1` ("Vom 14. bis 16. Mai 2025"), closing report `11da0e7d`; Fortbildungen (Wayback, 24 Apr 2025) `615edb36` |
| 2026 (new) | 6 to 8 May 2026 | Fulda | `21f29b80` ("Termin: 6. bis 8. Mai 2026"), recap `e2934f54`, `ebc72b7b`; exhibitor list "Ausstellerverzeichnis 2026" `7e568e7c` (about 500 exhibitors, saved as the organiser page's text); Fortbildungen `aaddeab7`, Workshops `1e0f76de` |
| 2027 (new) | 12 to 14 May 2027 | Fulda, Messe Galerie, Wolf-Hirth-Straße | home `335b9a50` |

- Details: organiser "Messe RETTmobil International GmbH" (2024 to 2027) and venue "Messe Galerie" (2027), Pending review. Dates for 2024 and 2025 set with `set-edition-dates.mts` from the posts' words.
- The 2025 exhibitor list was never archived (the Wayback copies before and after the show say "Das Ausstellerverzeichnis wird ... veröffentlicht"). Not proven.

Our accounts (written kept):
- 2024: exhibitors Johanniter Accident Assistance ("Johanniter-Unfall-Hilfe e.V.", Halle 2, 206), Malteser Relief Service ("Malteser Hilfsdienst gGmbH", D 1014); presenter Berlin Fire Department (Dr. Rolf Erbe, "Berliner Feuerwehr- & Rettungsdienst-Akademie, Berlin", Fortbildung on police, fire and EMS cooperation).
- 2025: presenters Hesse Police (Valentin Walter, "Polizei Hessen"), Berlin Fire Department (Dr. Rolf-Dieter Erbe), München Fire Department (Roman Leitow, "Feuerwehr München"), all in Fortbildung 7; delegations Johanniter, Malteser, THW ("Auch die Spitzen von ASB, DRK, Johannitern, Maltesern sowie ... des Technischen Hilfswerks setzten sich in den RETTmobil-Tagen wieder zusammen", closing report). The three 2025 speakers were not made contacts (the page gives no job title).
- 2026: exhibitors German Federal Police ("Bundespolizeiabteilung Hünfeld", L F98, "Präsentation der Bundesbereitschaftspolizei"), German Maritime Search and Rescue Service ("Die Seenotretter - DGzRS", E F67), Johanniter (2, 206), Malteser (D 1019; also L F113 and L F97); presenter Frankfurt am Main Fire Department (large exercise with ASB and Feuerwehr Fulda); delegations BBK and DLRG ("Elefantentreffen" of the aid organisations); speakers Dr. Arne Conrad ("Leiter Medzinische Einsatzversorgung, Bundespolizeipräsidium") and Peter Hornburger ("Branddirektor, Feuerwehr München"), both new contacts, verified.
- Held, not loaded: German Red Cross (DRK general secretariat D 1018, DRK Kreisverband Fulda) and Workers' Samaritan Federation (ASB, D) are accounts we hold but not Tier 1-2; Fulda fire service (Feuerwehr Fulda, not an account we hold); "AG FReDi ... c/o Feuerwehr Essen" (a working group's stand, not Essen Fire Department); Bundeswehr career centre stands; the 2025 Malteser exercise announcement ("die Malteser aus Fulda", a local unit, before the show).
- No partner, priority partner or SSP account on the 2024 or 2026 lists (checked by the matcher and by name).

Agenda (checks set for all four editions):
- 2024 and 2026: Fortbildungen (and 2026 Workshops) read; emergency medicine and rescue topics, nothing on the ten topics.
- 2025: drones, docked_drones, drone_autonomy, public_safety_drones "Drohnen-Hangar-System RescueBeeHive" (live demonstration on the last day; Björn Steiger Stiftung with MINTMASTERS; hangar "Hive", drone "TrueBuddy", AI integration; Joachim von Beesten, Björn Steiger Stiftung), from the closing report `11da0e7d`. The same RescueBee hangar was shown at Perimeter Protection 2025 (batch 2).
- 2027: not published.

Competitors: no Skydio, BRINC, Flock Safety, Axon, DJI or DJI reseller on the 2024 or 2026 lists. Drone-related exhibitors: Qntrol (2024, "Drohnen, Sicherheitssoftware für Drohnen"), Sonderfahrzeugbau Henkel (2024, "Drohnen-Einsatzfahrzeug"), a drone landing pad maker (2026); MINTMASTERS (2025, demo).

Loader results: 1 new series, 4 editions; 16 account presences; 2 new contacts with 2 appearances; 1 session with 1 speaker; 5 details; 2 date sets; cadence 1; agenda checks 4. Dry-run skip fixed: cadence basis.

## 5. World Police Summit (Dubai Police), series "World Police Summit" `8490051a` (annual)

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 5 to 7 Mar 2024 | Dubai World Trade Centre | post show report PDF `ecd50e7c` ("the third edition", "held from 5th to 7th March 2024"); Drones Conference agenda (Wayback, 17 Jan 2025, "06 Mar 2024") `9e1ac526` |
| 2025 | 13 to 15 May 2025 (in app) | Dubai World Trade Centre | post show report PDF `b36ea3a6`; organiser news `e0cc4646` ("the fourth edition") |
| 2026 | 16 to 18 Nov 2026 (in app) | Dubai World Trade Centre | `2c4839f1` ("the fifth edition ... from 16th to 18th November 2026"); Agenda at a Glance PDF `77881317`; news `9339a602`, `ba11e7ee` |

- No next edition announced on the organiser's site after 2026 (checked the 2026 recap posts and the agenda; nothing says 2027).
- The organiser's WordPress feeds (posts, PDF media) gave the dated news and the post show reports. Details for 2024: venue and organiser (Dubai Police), Pending review.

Our accounts and partners (new rows, written kept):
- 2025: delegations Carabinieri ("H.E. General Salvatore Luongo, Commander of the Italian Carabinieri"; Dubai Police and the Carabinieri signed an MoU at the summit) and Police General Headquarters (PL) ("H.E. Marek Boro, Chief of the Polish Police"). Already in the app: Belgian Federal Police delegation, Eric Snoeck panellist, partner Aeronex.
- 2026: delegations Police General Headquarters (PL) ("Major General Marek Boroń, Commander-in-Chief of the Polish Police", MoU signed 18 Nov) and Police and Border Guard Board (EE) (Egert Belitšev, met the Dubai Police chief); sponsor Convergint Technologies ("supported by ... Convergint"; the agenda speaker is "Convergint, United Arab Emirates", the same company's UAE office, loaded on our Convergint account and noted here). Already in the app: partners DJI ("DJI Enterprise") and Genetec as exhibitors, 31 speakers (Bedfordshire, BTP, Lancashire, Carabinieri, Gendarmerie, Swedish Police, Belgian Federal Police and others).
- Not loaded: "UK National Crime Agency delegation at the fifth World Police Summit" (`502ae469`, the post is an Instagram embed; the saved text has no words); Danish National Police (Lasse Boje met the Dubai Police chief; not a Tier 1-2 account); Spanish Ministry of Interior speaker in 2024 (no Spanish ministry account of ours matched); the 2024 and 2025 sponsors (logos only in the reports, no text).
- Exhibitor lists 2024 to 2026: not on the organiser's current site (the old `/exhibitors/` pages answer "Page Not Found"), and the Wayback Machine was offline when checked. Not proven.

Agenda (sessions kept):
- 2024 Drones Conference, 6 Mar 2024, Theater A (10 sessions, check set): drones, public_safety_drones "Leadership Keynote | How Drones are Enhancing Police Operations" (Madison PD); drones, dfr, public_safety_drones "Fireside Discussion | Drones as First Responder" (UAS Norway, Chula Vista PD); drones, public_safety_drones Royal Malaysia Police drone unit keynote; counter_drone "A Systematic Approach to Use C-UAS For Public Safety" (DHS) and the SLTT threats keynote (Virginia State Police); counter_drone, perimeter_critical_infrastructure "Innovative Solutions to Protect Critical Infrastructure Such as Airports From the Wrong Use of UAS" (Spanish Ministry of Interior, AVIAN); counter_drone red-teaming keynote (INTERPOL, Blue Lights Digital); drones, public_safety_drones "The Art of UAS Operations Comms" (Texas DPS); drones, dfr "Next Generation DFR" (Mohammed Almuhairi, Dubai Police); drones, counter_drone, perimeter_critical_infrastructure INTERPOL keynote. The other 2024 conferences were not read session by session.
- 2025: not proven (the report lists a Drones topic in the Aviation Security track but no session titles; the agenda pages were not reachable). No check set.
- 2026 (check set; 10 drone sessions were already in the app): added ai_video_analytics "Leveraging AI & Surveillance in Transport Security" (17 Nov); perimeter_critical_infrastructure "AI & Cyber Security for Critical Transport Infrastructure" (Issam Shibany, Convergint); ai_video_analytics, remote_monitoring "From Camera to Command Centre: Securing the AloT Foundation of Future Policing" (Rob Janssens, Hikvision, 18 Nov); perimeter_critical_infrastructure "Fire Risk in a Changing World: Climate, Wildland Fire and Critical Infrastructure" (16 Nov).

Competitors: Axon (2026: Rick Smith, Axon Enterprise, keynote speaker; Dubai's Crown Prince met him; AXON on the agenda's sponsor page). DJI Enterprise (our partner) exhibited in 2026. Counter-drone and drone firms: AVIAN Counter Threat Solutions, UAS Norway (2024). Hikvision, Dahua, Nuctech and Vitronic sponsored 2026.

Loader results: 1 new edition (2024) with dates; 5 presences; 14 sessions with 15 speakers (1 linked to our Convergint account); 2 details; 2 agenda checks. 0 skips.

## Priority partners

Checked by name on every saved list and programme: Genetec (eRIC 2026, already in the app) and Milestone Systems (eRIC 2026, loaded), LUGN Security (eRIC 2026, already in the app; stand Meldkamerplein E331). Titan Protection, Walross Tech, ExoDrone, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none found. DJI checked by hand: no DJI stand at eRIC, BEDEX, RETTmobil or Dronevision; DJI Enterprise at World Police Summit 2026 was already in the app.

## Pages saved that are not evidence

- `fde9e109` (eRIC exhibitor list, plain save: menu only); `577e2895`, `3f8591cc`, `d6143ba5`, `9173380d`, `7af41843`, `4153aadb`, `102a1035`, `64089979` (eRIC plain saves that lost the speaker or stand block; the page-text saves replace them).
- `502ae469` (World Police Summit NCA post: Instagram embed, no text).

## Searches

Local Firecrawl web search: `search-01.txt`, `search-02.txt`, 8 queries. No WebSearch. Organiser data used directly: the exporic.nl sitemap and the exhibitor list's embedded data, the bedex.brussels sitemaps, the RETTmobil and World Police Summit WordPress feeds (posts, PDF media), the Wayback Machine capture index (offline for part of the session).

## Loader totals (all dry runs clean before writing; 0 skips on write)

- Series: 1 merged (eRIC), 1 new (RETTmobil International).
- Editions: 6 new (eRIC 2024; RETTmobil International 2024 to 2027; World Police Summit 2024); dates set on all of them.
- Account presences: 34 (eRIC 6, BEDEX 3, Dronevision 4, RETTmobil 16, World Police Summit 5). SSP: Johnson Controls, Dronebotics, Securitas Technology BV, Fichet Security Solutions Belgium, Convergint Technologies.
- Partner presences: 7 (Milestone Systems and Hexagon at eRIC; Droneland, Hexagon and Senhive at BEDEX; Citymesh and Skeydrone at Dronevision).
- People: 2 new contacts (Arne Conrad, German Federal Police; Peter Hornburger, München Fire Department), 2 appearances.
- Sessions: 21 with 20 speakers (eRIC 6, RETTmobil 1, World Police Summit 14).
- Details: 9 (Pending review). Cadence: 1. Agenda checks: 10.

## Progress log

- Batch started; app state read.
- eRIC done (merge, 2024 edition, 2026 list, sessions).
- BEDEX, Dronevision, RETTmobil International, World Police Summit done.
