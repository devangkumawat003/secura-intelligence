# Rematch of saved event pages against the Secura-tagged FlytForce accounts (24 Nov 2026)

Owner, 24 Nov 2026 (S-local-115): track our FlytForce accounts tagged Secura at events. 110 accounts are linked to a Secura-tagged FlytForce company (`accounts.json`); many were created today, so no saved event page had been matched against them. This pass ran `scripts/research/match-event-lists.mts --secura-crm` over every saved event list page and loaded the rows confirmed on the page. Only pages already saved in the app were used (no web search). Page ids are the first 8 characters.

Files in `rematch/`: matcher output (`match-0*.txt|json`, joined in `match-all.*`), the candidate review list (`review.txt`, built by `review.py`), decisions (`decisions.tsv`), saved page texts (`text/`, `text2/`), the app's rows for these accounts before the load (`existing.json`) and the rows written (`app-after.txt`). Load files with dry runs and write logs are in `rematch/load/`; `rematch/load/not-loaded/` holds two partner files that turned out to be already loaded.

## 1. Pages

`rematch-page-ids.txt`: **4,035 saved pages**.

- 1,100 from the two rescans (`rescan-g5-1-6/page-ids.txt`, `rescan-1-14-g5-7/page-ids.txt`).
- 1,267 pages that are proof for an event presence, appearance or session in the app (any batch). A proof page is kept even when it is not a list page, as in the rescan notes.
- 466 pages named in batches G5-8 to G5-29, the Canada pass and `docs/research/partners/` (full ids and 8-character ids in the notes, resolved to saved pages: 2,809 of 6,883 ids were saved pages).
- 1,202 pages saved to the events feeds (`research:*:events`, `research:*:partner-events`).
- Pages from the last three groups were kept only when their address or title looks like an exhibitor, sponsor, partner, speaker, programme, agenda or conference page. Home pages, tickets, registration, venue, FAQ, contact and press-release or news paths were left out (2,196 pages).

## 2. Matcher

110 accounts checked, in six chunks: **1,107 candidates on 636 pages**.

- 30 FlytBase hits dropped (ours).
- 173 dropped because the account was already at every edition the page backs (`v_event_accounts`, `event_presence`).
- 204 dropped as word hits: "Signal" for Signal Security (no "Signal Security" or teamsignal on the page), "navigate" as a verb, "Seiler" as a surname, "Astrid" as a first name.
- 700 candidates on 376 pages were read on the page (`review.txt`).

## 3. Rows added (all written kept; every edition FOUND, none created)

61 rows: 38 presences and 23 appearances. 20 new contacts (19 at accounts, 1 at Securiton).

| Account | Rows |
| --- | --- |
| Siemens | 20 presences: SICUR 2024 (SIEMENS - TECOSA, 10E09) and 2026 (8A09); SKYDD 2024 (Siemens AB, A03:31) and 2026 (A21:10); Security Canada Central 2024 (Siemens Canada Ltd., booth 140); Security Canada East 2024 (booth 802); ITS Canada 2025 (#31) and 2026 (booth 18); FireSafety & Security Congres 2025 (sponsor, "Siemens Nederland"); FireSafety & Security Event 2026; eRIC 2026 (Meldkamerplein E337); Perimeter Protection 2027 (Siemens AG Smart Infrastructure, 2-310); HUSUM WIND 2025 (Siemens AG); IDET 2025 (Siemens s.r.o.); Červený kohout 2026 (presenter, "Siemens, s. r. o."); congrès national des sapeurs-pompiers 2025 (presenter, Salle Maison Blanche) and 2026 (Mondial Secours et Protection, Hall B1 M48); Fireforum Congres 2026 (Gold Sponsor); AAAE Annual Conference 2024 and 2026 (session sponsor). 5 appearances: Johan J. de Wit (Future Forces Forum 2026), Franck Lorgery (Fireforum Congres 2026), Alex Rohweder (Securing New Ground 2026), Jim Glave (Security Canada Central 2024), Adem Çakır (ISAF International 2026) |
| Chula Vista Police Department | 6 appearances: Roxana Kennedy, Chief of Police (World Police Summit 2024, Interpol Drone Expert Summit 2024, IACP 2026); Joseph Walker (Interpol Drone Expert Summit 2024); Manny Salazar, UAS Operations Supervisor (AUVSI Xponential 2024); Ed Handog, IT Manager (IACP 2024); Anthony Molina (IACP 2026) |
| Escola Nacional de Bombeiros (PT) | SEGUREX 2025: exhibitor (3B32), presenter (UAS session organiser); SEGUREX 2026: exhibitor (4A28), presenter; ALGARSAFE 2025: sponsor ("contando com o apoio"); Vitor Reis, Presidente, speaker at SEGUREX 2025 and 2026 |
| Seiler (partner) | Commercial UAV Expo 2024, 2025 (1033), 2026 (1825) as Seiler GeoDrones; FDIC 2026 and 2027 as Seiler Public Safety |
| Royal Thai Police | Gen. Thatchai Pitaneelaboot (World Police Summit 2026), Piboonsook Ratiwerotkun (MTX 2026), Col. Jessada Burinsuchat (Intersec 2025) |
| World Border Security Congress 2026 | Civil Guard (Francisco Rodriguez Lorenzo, Border & Customs Police Commander), Ministry of Interior Qatar (Hasan Al-Sulaiti, Qatar Coasts and Borders Guard), Securiton (Christoph Suess) |
| Others | DSI Security Services: Jamie Ridenhour at GSX 2026. Hellenic Police: Stavros Chatzisymeonidis at Missing Children Europe 2026. Kiel Fire Department: Timo Felker at AIRMED 2026. Ministry of the Interior (ES): presenter at Interpol Drone Expert Summit 2025. Trigion: presenter at Deep Dive Proeftuin Bedrijventerreinen 2025. Securitas Technology BV: BEDEX 2027 exhibitor. Securiton: DroneVation & Defence 2026 presenter. Droneland: BEDEX 2027 and Tien jaar UAS State Operator 2026. Droprise: Tien jaar UAS State Operator 2026. UVT: Fire-Rescue International 2025 (booth 1365) |

Siemens: the app holds one Siemens account (no country). Rows were loaded where the page names Siemens itself or a Siemens country company (Siemens AB, Siemens Nederland, Siemens Canada, Siemens s.r.o., SIEMENS - TECOSA), with the words as written. Siemens Energy, Siemens Mobility, Siemens Advanta, Siemens Healthineers, brand lists ("SIEMENS" carried by a reseller) and bios were dropped.

## 4. Dropped, by group

- **Other companies of a group we hold:** Securitas Sverige AB, Securitas UK, Securitas France, Securitas Danmark, Securitas Hrvatska, Securitas Türkiye, Securitas Thailand, Securitas SA (CH), Securitas Technology Norge / Sverige / Ireland / USA / Canada, Securitas CR; Prosegur Security and Prosegur Services Group (US; their own accounts); Securiton AG (Switzerland) at SPIK, Intersec, Secutech, Sicurezza, SICUR 2026 and FSS Event 2026; MSS Security GmbH (DE, not MSS Security AU); G4S Belgium (not G4S Chile); droniq.pl (Polish shop, not Droniq GmbH); Riga Municipal Police (its own account, not Riga City Municipality).
- **Generic names from another country:** Ministry of Interior of the UAE, Bahrain, Cyprus, Austria, Romania, Slovakia, Montenegro, Serbia, Ecuador; Ministry of the Interior of Latvia, Estonia, Finland, Czech Republic, Croatia, Germany, Poland, Lithuania, Moldova, France, Slovenia, Hungary; Ministry of Defence of the UK, Czech Republic, Germany, Denmark (DALO), Belgium (Defensie), Austria, Slovenia, Romania, Qatar, Cyprus, India.
- **Already at the edition (found on reading):** Civil Guard at SEDEXPO 2025, UNVEX 2024 and 2026, DRONExpo 2024, Aerial Cities 2026, CADOP 2024; Spanish Ministry of the Interior at SICUR 2024/2026, CCW 2024, C-UAS Homeland Security Europe 2024/2025, WPS 2024; Prosegur Cash at SEDEXPO 2025; Prague Airport at the Airport Issues Conference 2026; MSS Security at SEC 2025 and AAA 2025; ASTRID at CCW 2025 and EENA 2026; Senhive at BEDEX 2026/2027; Droneland at BEDEX 2026 and Infopol 2024; Securitas Technology BV at BEDEX 2026 and Infopol 2026; Titan Protection at Xponential 2025; Navigate at EXPO-GAS 2025. Droniq (Alexander Tummes, Jan-Eric Putze at Security Essen 2024/2026 and HUSUM WIND 2025) and Securitas Spain (Juan Antonio Madurga Zurita, SICUR 2026) were already loaded as appearances.
- **Past roles, bios, 2023 editions, our own pages:** Don Redmond (Captain, ret.); ASIS Europe 2023 (Eddie Sorrells, DSI); DRONExpo 2023; Expo Seguridad México 2023; the Adria past-exhibitor list; NestGen 2024-2026 and the Secura partner and integrations pages (ours).
- **"(*) a confirmar":** Siemens Portugal at Portugal Smart Cities Summit 2025 (to be confirmed).

## 5. For the owner

- **Events not in the app, so nothing was loaded:** Counter UAS Technology Europe 2026 (SMG, London): Brigadier General Peter Gielen, Ministry of Defence of the Netherlands, and Henry Weinert, Securiton Germany (`20a3214a`). Drone Summit 2026 (Riga): Dilan Yeşilgöz-Zegerius, Minister of Defence of the Netherlands (`839ad62c`). Siemens ONE Security Summit 2026 in Zug: LUGN Security presented (`a411d0d4`). DGZfP Drohnen 2025: Alexander Tummes, Droniq (`ac2e703f`). Baltic Security Conference 2025 (Riga, only the 2024 edition is in the app): EUROCASH1 SIA with futuresec (`cd197f20`). Congreso de Seguridad Integral CLM 2026 (Guardia Civil speaker). II Jornadas de Dirección de la Seguridad Portuaria, Málaga (organised by Guardia Civil). II Congreso EMERDRONE (Guardia Civil attended).
- **Marco Martins**, Vogal of the Escola Nacional de Bombeiros, speaks at SEGUREX 2025 and 2026. A contact with the same name works at the PSP (Subintendente); the loader would have linked the two, so he was not loaded.
- **Christoph Suß** (DroneVation & Defence 2026) is the same person as Christoph Suess (WBSC 2026), spelt with ß. Securiton was loaded there as a presenter only, so no second contact was made.
- **Open Dag van Securitas Technology 2026** was held in Dordrecht (Netherlands company). Our Securitas Technology BV is Belgian, so it was not added.
- **Securitas at Räddningstjänst 2027** ("Medverkande företag"): the Swedish Securitas (Sverige AB), which the app holds as its own account; earlier batches put 2025 and 2026 on Securitas AB. Not loaded.
- **Securitas at CCW 2025** (`faf822db`): the exhibitor page names no country. Not loaded.
- **Defence24 Days, "Partnerzy VI edycji"** lists Siemens, but the page does not say which year the sixth edition is. Not loaded.
- Contacts with no title on the page: Franck Lorgery, Jamie Ridenhour, Anthony Molina, Roxana Kennedy (the pages name her Chief of Police only in the appearance words), Stavros Chatzisymeonidis.
- The temporary read-only scripts used here are `scripts/research/_tmp_srm_*.mts` (feeds, proof, existing, tm, title, quote, app, after, after2).
