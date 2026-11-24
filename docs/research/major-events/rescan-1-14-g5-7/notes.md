# Rescan of batches 1 to 14 and G5-7 with `--all` (24 Nov 2026)

Owner rule (18 Nov, restated 23 Nov, "Yes" to this pass on 24 Nov): every one of our accounts present at an event counts, any tier, scored or not. Batches 1 to 14 and G5-7 had matched their saved list pages against Tier 1-2 DFR accounts, partners and SSP accounts only. This pass ran `scripts/research/match-event-lists.mts --all` over the same pages and loaded the new rows. It copies the method of `rescan-g5-1-6/notes.md`. Page ids are the first 8 characters.

Files in this folder:

- `page-ids.txt`: the 858 saved pages scanned. They were collected from the fifteen batches' `match-*.txt` / `match-*.json` ("page"), `notes.md`, `*ids*.txt` and the load JSON `item` / `otherItems` fields (1,117 saved pages). 259 pages were left out because they are not exhibitor lists, sponsor or partner pages, speaker lists or programmes: home pages, third-party news, organiser press releases, dates, venue, FAQ, ticket and registration pages. A left-out page was put back when a batch had used it as proof for a presence, a partner row, a person or a session.
- `match-all.txt`, `match-all.json`: matcher output (12,884 accounts checked; 2,526 candidates), run in three chunks of up to 300 pages and joined.
- `load/`: the load files, each with a dry run and a write log (`rescan-accounts`, `partner-skysense`, `partner-amkvo`, `partner-droneland`).

## Method

1. "Reviewed earlier": the same page and account were already in that batch's own matcher output (1,322 candidates). Those were judged at the time and were not judged again.
2. "Already loaded": the account was already at that edition in `v_event_accounts` (a presence, or a person of it with an appearance). The first check covered pages that carry edition rows (85 candidates). Many pages have no edition rows of their own, so for every row kept after reading, the series was read in full and checked again by account and by person name. Partners are not in `v_event_accounts`, so partner rows were checked in `event_presence` for each edition.
3. 624 candidates were dropped without reading the page:
   - vendor records that are not agency accounts (Axis, Honeywell, Hikvision, Bosch, Hanwha, Optex, Nokia, Senstar, Siemens, Hochiki, Ouster, SoundThinking, TAKEX, AVSS, Southwest Microwave, ZeroEyes, Pelco, Notifier, Omnilert, Aura), and FlytBase (ours)
   - word and name hits ("Most", "Martin", "Como", "Šaľa", "Stod", "Simo", "Salla", "Baja", "Ingå", "Sievi", "municipality" for Ås, "Police Force", and the SSP names "Signal", "High Security", "ISS", "CIS", "OCS", "Carlisle", "Corps", "Ward", "Maat", "The Belgian", "Head of Security"; the partners "IDS", "Navigate", "Starling", "Aloft" as words)
4. The other 495 candidates were read on the page. Most dropped candidates fall into these groups:
   - a generic English name that belongs to another country (Ministry of Interior for the UAE, Qatar, Montenegro; State Police for US states; National Police of Colombia; Australian Border Force; US Army; US Forest Service; Indonesian Ministry of Defense)
   - town names in exhibitor addresses (Oulu, Kokkola, Lublin, Kladno, Modena, Monza, Forlì, Latina, Pisa as the Polish alarm installers' association)
   - a past role or a bio line ("Ehem.", "a. D.", "Army Veteran")
   - DJI named only as a brand or through a distributor (Infopol 2024 brand filter, ALSO at SKYDD 2026, innov8 Power, Flydrone, DJI Store Mexico, Drone Experience)
   - empty shells (the eRIC 2024 DV&O exhibitor page holds only the site header)
5. Rows were loaded with `load-events-people.mts` and `load-partner-events.mts`, dry run first, then `--write`. Every row was written kept. Every edition was found through the event page the batch itself had used (26 FOUND, none created). 0 skips on write. After the write, the new rows were checked against their series and year.
6. Named speakers were loaded as appearances with the title words from the page. Organisations without a named person were loaded as presences with the role the page states. When a named speaker already works at another account in the app, he was linked without a new job (Phil Douglas, Home Office; Johan Kulas Gad, DALO), as in G5-1.

Totals: 20 account presences, 3 partner presences and 39 appearances added. 26 new contacts were created and 9 existing ones linked. SSP accounts: Johnson Controls International plc at SKYDD 2024 and 2026 (exhibitor, "JCI").

## Per batch

| Batch | Pages | Candidates | Reviewed earlier | Already loaded (first check) | Reviewed |
| --- | --- | --- | --- | --- | --- |
| 1 | 75 | 221 | 145 | 2 | 74 |
| 2 | 89 | 220 | 161 | 1 | 58 |
| 3 | 46 | 235 | 107 | 2 | 126 |
| 4 | 35 | 182 | 54 | 9 | 119 |
| 5 | 50 | 196 | 108 | 4 | 84 |
| 6 | 51 | 142 | 61 | 4 | 77 |
| 7 | 43 | 138 | 37 | 3 | 98 |
| 8 | 128 | 189 | 101 | 9 | 79 |
| 9 | 77 | 214 | 131 | 0 | 83 |
| 10 | 83 | 159 | 73 | 12 | 74 |
| 11 | 50 | 186 | 100 | 10 | 76 |
| 12 | 29 | 134 | 98 | 5 | 31 |
| 13 | 31 | 37 | 20 | 0 | 17 |
| 14 | 30 | 152 | 85 | 1 | 66 |
| G5-7 | 41 | 121 | 41 | 23 | 57 |

### Batch 1 (2 presences, 1 appearance)

- **International Security Expo**: Border Force exhibitor 2024 (stand B25, `88d98d1b`) and 2025 (stand D123, `8025cafd`); Caroline Hay, Chief Inspector, City of London Police, panellist 2024 (International Security & Resilience Conference, `2da346c0`; existing contact).
- Dropped: "City of London Crime Prevention Association" (not the City of London Corporation); "BRITISH TRANSPORT POLICE" is a menu item for a demonstration area, not a stand; Everon (formerly ADT Commercial) is not ADT Inc.; the GSX 2026 SSP firms (Allied Universal, Arrow Security, Asylon, Prosegur Security) were already loaded.

### Batch 2 (1 presence)

- **Security Essen 2026**: Federal Office of Civil Protection and Disaster Assistance (BBK) exhibitor, Hall 6 stand 6F17 (`cde0bbe9`).
- Dropped: all partner exhibitor pages (Security Essen 2024, Perimeter Protection 2025, Intersec 2027, Intersec Saudi Arabia 2024) were already loaded; Olav Skard (Kripos) at Intersec 2025 was already loaded on the Norwegian Police Service; UAE Ministry of Interior speakers; DJI through XDRON and Aero Nex (distributors).

### Batch 3 (1 partner presence)

- **Infopol Xpo 2024**: Droneland exhibitor, stand 6001 (`7d443861`, partner).
- Dropped: Milipol 2025 conference speakers (Gendarmerie, Ministry of the Interior, Paris Police Prefecture) and the Milipol partner exhibitors were already at the edition; DJI on the Infopol 2024 page is under the brand filter ("Merk"), not an exhibitor; Securitas 2024 was already loaded.

### Batch 4 (7 presences, 2 partner presences, 3 appearances, 3 new contacts)

- **SKYDD 2024** (`484234da`): SOS Alarm (A04:16), Swedish Prison and Probation Service ("Kriminalvården", A15:28, A15:26), Johnson Controls International plc ("JCI", A14:10); partner SkySense (A01:32).
- **SKYDD 2026** (`4cabf8db`): Linköping Municipality (A36:19), SOS Alarm (A06:30), Swedish Armed Forces (A36:40), Johnson Controls International plc (A18:20); partner AMKVO (A39:34). Scenprogram: Frida Blixt, beredskapsstrateg, Region Gotland (`1dc60c17`); Viktor Sjögren and Tobias Hinders, Stockholms stad (`ba96218c`).
- Dropped: Mikael Frisell (Swedish Civil Defence Agency) and Magnus Roglert (Swedish Police Authority), both accounts already exhibitors at SKYDD 2026; Carl-Johan Edström covered by the new Försvarsmakten exhibitor row; Securitas Direct Sverige AB (not Securitas AB); Danish Security Fair 2025 and Sectech Sweden 2025 rows (all already loaded, including Securitas Technology Sverige AB); Securex 2026 DJI (already loaded).

### Batch 5 (nothing new)

- ADT at the TMA Annual Meeting 2025 and 2026 and at ESX 2026 was already loaded (sponsor rows, Holly Borgmann, Tiffany Galarza, Mike Picciola). "ADT Commercial" at NRF PROTECT 2024 and "ADT Security Group Pty Ltd" at Security Exhibition & Conference are other companies. Convergint at SNG 2026 was already loaded.

### Batch 6 (1 appearance)

- **SICUR 2024**: Comisario José Antonio Cebrián, Ministerio del Interior, panellist (`a939e3a5`; existing contact "José Cebrián").
- Dropped: Rafael Martínez López (Policía Nacional, already an exhibitor at 2024); the Expo Seguridad México PDF `8adde8cb` is the 2023 edition; Milestone Systems Mexico (ESM 2026) and DJI Enterprise (Security Exhibition & Conference 2026) were already loaded.

### Batch 7 (3 appearances, 1 new contact)

- **IACP Technology Conference**: Oscar Wijsman, Netherlands Police, 2024 (`dfbc2a2f`); Dominique Roest and Oscar Wijsman, "National Police of the Netherlands", 2025 (`7bc97f66`).
- Dropped: the FDIC and IACP partner pages (DJI Creative Studio, Unitree, Ohio Drone Repair, Milestone Systems, Genetec) were already loaded; US state police and agencies we do not hold.

### Batch 8 (2 presences, 6 appearances, 3 new contacts)

- **Security & Policing**: 2024 Phil Douglas, Director General, Border Force (keynote, `3cd1724c`; existing contact at the Home Office); Tim Kingsberry and Amanda Read, Border Force (`5f376263`); Kara Claxton, Border Force (`a932f76f`). 2025 Phil Douglas (`1c32fcfc`) and Border Force presenter. 2027 Phil Douglas (`382d6d9d`) and Border Force presenter.
- Dropped: the pages titled "2027 Exhibitor Directory" are the 2026 list (address `2026-exhibitor-list`); their Home Office, NPCC, Convergint, Mitie and Volatus rows were already loaded by batch 8. Interschutz 2026 (Feuerwehr Hannover, Johanniter, Stadt Dortmund, Unitree) and Enforce Tac (Securiton) were already loaded. GPEC digital names only past roles. XPONENTIAL Europe 2026 names the German Federal Ministry of Defence, which we do not hold.

### Batch 9 (1 appearance)

- **AUVSI Xponential 2024**: Johan Kulas Gad, Branch Chief UAS, Danish Ministry of Defence Acquisition and Logistics Organization (`6fbcce1f`; existing contact at DALO).
- Dropped: the XPO 2025 partner exhibitors and the Commercial UAV Expo 2026 DJI rows were already loaded.

### Batch 10 (5 appearances, 2 new contacts)

- **BAPCO**: Callum Faint, Chief Fire Officer, Leicestershire Fire and Rescue Service, 2024 (`f13c7121`); Stephen Russell, Warwickshire Police, 2025 (`260fc0b3`).
- **Critical Communications World**: 2024 Taito Vainio, Director General, Emergency Response Centre Agency, and Janne Hartikainen, Ministry of Interior, Finland (`85055629`); 2025 Niklas Andersson, Sundsvall Municipality (`f35be027`).
- Dropped: Andre Bartnick (Police Headquarters Bonn), Corinna Koch (Police Headquarters Mainz) and Martin Zeidler (BBK) at PMRExpo 2026 were already loaded; ASTRID, Hexagon and Citymesh at CCW 2025 were already loaded; the East of England and South Western ambulance trusts were already ESS 2024 exhibitors; the ESN page `b8b37146` names no event.

### Batch 11 (5 presences, 6 appearances, 5 new contacts)

- **RETTmobil International**: 2024 exhibitors BBK (F97), German Red Cross (DRK Generalsekretariat, D 1013) and ASB Bundesgeschäftsstelle (D 1011) (`b52f023d`); Yacin Keller, Stellv. ÄLRD, Stadt Dresden (`2ac20879`). 2025 Gerrit Hosenfeld, Landkreis Fulda (`615edb36`). 2026 exhibitors DRK (D 1018) and ASB (D 1015) (`7e568e7c`); Dr. Matthias Kalmbach, Landkreis Fulda (`aaddeab7`).
- **eRIC 2024** (`6f57a4b2`): Robbert Heinecke (NIPV); Gijs-Jan Schüssler (Havenbedrijf Moerdijk NV).
- **World Police Summit 2024** (`9e1ac526`): Jose Antonio Cebrian de Barrio, Spanish Ministry of Interior (Drones Conference).
- Dropped: BEDEX 2026 partner and Securitas Technology rows were already loaded; Bundespolizeiabteilung Hünfeld is a unit we do not hold; "Rijkswaterstaat nat" is a demonstration area name; Abeje Mersha's bio names LUGN Security only as a spin-off.

### Batch 12, 13, 14 (nothing new)

- Batch 12: Åsmund Brokke (Politiets fellestjenester) at Sikringskonferansen 2025 and DEMA at Sikkerhedsdagen 2025 were already at the edition; Milipol Qatar and MTX hits were the UAE or Qatar Ministry of Interior and Australian Border Force.
- Batch 13: only town names in exhibitor addresses.
- Batch 14: the Adria exhibitor page `10d9a095` holds the 2015 to 2023 list only (batch 14 note); Pisa and Milan were a Polish association and personal names.

### Batch G5-7 (3 presences, 13 appearances, 12 new contacts)

- **Trygg & Säker 2024** (`bce2f1b3`): Zan Jankowski and Elisabeth Vähäkuopus Paulin (Göteborgs Stad), Anna Flink (Kalmar Kommun), Henrik Ahl and Veronica Grimheden Myhrström (Nacka kommun), Ahn-Za Hagström (Säkerhetspolisen).
- **Trygg & Säker 2025** (`28c504c8`): Karolina Lewis and Anette Johannesson (Region Kronoberg), Sarah Søndergaard (Trelleborgs kommun), Marcus Skytt (Värnamo kommun), Ida Röjerås and Linnéa Olsson (Västerås stad).
- **SEDEXPO 2025**: Spanish Maritime Safety and Rescue Agency exhibitor ("SOCIEDAD DE SALVAMENTO Y SEGURIDAD MARÍTIMA C30", `be379934`); Comandante Juan Ignacio Fernández González, Jefe Unidad de Drones de la UME (`2ea192f9`; existing contact).
- **SEGUREX**: Polícia Judiciária presenter 2025 ("O Ciclo de Inovação na Polícia Judiciária (15′)", `08b9a367`); Força Aérea Portuguesa exhibitor 2026 (stand 4G26, `1892427e`).
- Dropped: Helsingborgs stad, SOS Alarm and Försvarsmakten (Laura Swaan Wrede) were already at Trygg & Säker 2025; Guardia Civil, SVA and Policía Nacional were already SEDEXPO 2025 exhibitors; the Mountain Rescue Association of Slovenia at BDZiR 2024 only received vehicles; Lisbon Metropolitan Area and the Portuguese Environment Agency at Segurex 2026 are bio lines.

## For the owner

- **Jakob Jansson**, Säkerhetsstrateg, Helsingborgs stad (Trygg & Säker 2024) was not loaded. A contact with the same name works at Skåne Nordväst Rescue Service (säkerhetschef); the loader would link the two, and the page does not show they are one person.
- **G4S at Infopol 2024** (`772471f7`, website www.g4s.be): the page does not say which of our four Belgian G4S companies it is. Not loaded.
- **Fichet at BEDEX 2027** (`7cfeb383`): the page describes the Fichet group (Vélizy-Villacoublay), not Fichet Security Solutions France. Not loaded.
- **Gijs Tuinman**, staatssecretaris Defensie, is in the photo caption of the FireSafety & Security Congres 2025 recap (`ef499522`), with no session. Not loaded.
- **Securitas Technology Sverige AB** shares the SKYDD 2026 stand "Securitas/Securitas Technology" (A12:20) with Securitas AB, which is loaded. The matcher does not hold Securitas Technology Sverige AB, so it was not added there.
- **Securitas Danmark** gave demonstrations at the Danish Security Fair 2025 (`9abb91c9`); we hold no Danish Securitas account.
- Contacts with no title words on the page, so their job has no title: Janne Hartikainen, Robbert Heinecke, Gijs-Jan Schüssler, Dominique Roest, Viktor Sjögren, Tobias Hinders. The loader has no update path.
- Seen while reading but not matcher candidates, so not loaded: Mossos d'Esquadra exhibitor at SICUR 2026 (Z10A30), Henrik Jonsson (Kustbevakningen) at Trygg & Säker 2024 (already loaded), Peter Granfeldt (Göteborgs stads skolförvaltning) at Trygg & Säker 2024.
- The temporary read-only scripts used here are `scripts/research/_tmp_rescan2_*.mts` (items, series, find, tm) plus the G5 pass's `_tmp_rescan_*.mts`.
