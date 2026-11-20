# Packet A findings: priority events x target accounts (20 Nov 2026)

Scope: the 17 series in `packet-a.json` (European security, defence and emergency fairs and congresses). Database first, then the event's own site, then other public pages. Every row below comes from a saved page; the page id is the saved `source_item`. "Before today" = the row was in the database before this run.

Loader files: `packet-a-<cc>-events.json` for fr, gb, ee, nl, es, ro, md, ch, be (plus `packet-a-fr-events-2.json`, a city fix). Dry run and write outputs: `packet-a-<cc>-load.txt`.

## Target accounts at priority events

Speaker rows load as kept; presences and attendee rows load as Pending review.

| Account | Country | Tier / MQL / DJI dock | Person | Title | Edition | Role | Page | Before today |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| National Police | FR | T2 | Stéphane Lacour | Deputy for public order, Zonal Directorate of the National Police, Auvergne-Rhône-Alpes | Milipol Forum 2026 (17 Nov 2026, DGGN, Issy-les-Moulineaux) | Panellist (round table "La sécurité des territoires") | 3498455e | no |
| National Gendarmerie | FR | T2 | Denis Mottier | Colonel, commander of the Val-d'Oise departmental gendarmerie group | Milipol Forum 2026 | Panellist (same round table) | 3498455e | no |
| Ministry of the Interior | FR | T2 | Laurent Nuñez | Minister of the Interior | Congrès national des sapeurs-pompiers 2026 (Mondial Secours et Protection, La Roche-sur-Foron) | Speaker (closing speech) | 6ed2b87c | no |
| Ministry of the Interior | FR | T2 | (stand, hall 5A, R155) | | Milipol 2025 | Exhibitor | c8672324 | no (its speakers Julie Mercier and Caroline Gontran were, under the duplicate series "Milipol Paris") |
| National Police | FR | T2 | (DGPN on the ministry stand) | | Milipol 2025 | Exhibitor | c8672324 | no |
| Paris Police Prefecture | FR | T2 | (PP on the ministry stand) | | Milipol 2025 | Exhibitor | c8672324 | no (Sébastien Aguilar was, as organiser) |
| Ministry of the Interior | FR | T2 | (stand A106) | | Salon des maires 2025 | Exhibitor | a0cc5548 | no |
| National Police | FR | T2 | (on the ministry stand) | | Salon des maires 2025 | Exhibitor | a0cc5548 | no |
| National Police | FR | T2 | (on the ministry stand F-29) | | Salon des maires 2026 (24 to 26 Nov) | Exhibitor | a0cc5548 | no |
| National Gendarmerie | FR | T2 | (on the ministry stand F-29) | | Salon des maires 2026 | Exhibitor | a0cc5548 | no |
| Civil Nuclear Constabulary | GB | T2 | Anthony Cole | Superintendent, Strategic Development | International Security Expo 2026 | Speaker | 3ef88ba0 | no (Duncan Worsell was) |
| London Fire Brigade | GB | T2 | Patrick Goulbourne | Assistant Commissioner | International Security Expo 2026 | Speaker | c69eb5fb | no (Lucy Macleod was) |
| Home Office | GB | T2 | Dan Jarvis | Minister of State for Security | International Security Expo 2026 | Speaker | c69eb5fb | no (4 other Home Office speakers were) |
| Home Office | GB | T2 | (Government Zone) | | International Security Expo 2026 | Exhibitor | 0a3085d6 | no |
| National Police Chiefs' Council | GB | T2 | Paul Kennedy | Technology Lead | International Security Expo 2026 | Speaker | d0fd7347 | no |
| National Police Chiefs' Council | GB | T2 | Gavin Stephens | Chair | International Security Expo 2026 | Speaker | 018b78c4 | no |
| British Transport Police | GB | T2, MQL, DJI dock | (Government Zone) | | International Security Expo 2026 | Exhibitor | 0a3085d6 | no |
| National Police Chiefs' Council | GB | T2 | Andy Harding | Strategic Manager for Less Lethal Weapons and Counter Drones | Counter UAS Homeland Security Europe 2026 (23 to 24 Sep, London) | Speaker | 1628b469 | at the 2024 edition only |
| National Police Chiefs' Council | GB | T2 | Martin McVeigh | Head of NPCC CUAS | Counter UAS Homeland Security Europe 2026 | Speaker | 1628b469 | no (Taryn Evans was) |
| Rijkswaterstaat | NL | T2, MQL, DJI dock | Huib Kling | RPAS System Manager | Intertraffic 2026, NL Drone Dag (Drone2Go session) | Speaker | da5970ca | no (account presence was) |
| Rijkswaterstaat | NL | T2, MQL, DJI dock | Ron Kolkman | CIO | Intertraffic 2026, Focus NL plenary | Speaker | 4c504126 | no |
| Rijkswaterstaat | NL | T2, MQL, DJI dock | Martin Guit | Principal Counselor Mobility | Intertraffic 2026, Focus NL break-out | Speaker | 9b783828 | no |
| Safety Region Amsterdam-Amstelland | NL | T2 | Jan van der Poel | Information management advisor | Intertraffic 2026, NL Drone Dag ("Drones in de praktijk") | Speaker | 443a2327 | no |
| Netherlands Police | NL | T2 | (session C: operational experiences of RWS, police, NVWA, Kustwacht) | | Intertraffic 2026, NL Drone Dag | Presenter | 0c7be994 | no |
| Mossos d'Esquadra (Catalan police) | ES | T2 | Avel·lí Garcia Sala | Head of the Air Support Unit | SCEWC 2026 (3 to 5 Nov, Barcelona), round table "Sensing, Predicting, and Responding to Urban Risk" | Speaker | 9e4849db | no |
| Port Authority of Barcelona | ES | T2, DJI dock | (Smart Ports: Ports of the Future, held as part of SCEWC) | | SCEWC 2026 | Organiser | 6e1d75e9 | no |
| Ministry of Internal Affairs | RO | T2 | Marius Patriche | Major General, Deputy Director, General Directorate for Internal Protection | Black Sea and Balkans Security Forum 2026, Panel XVId | Panellist | dd0abba3 | no (Raed Arafat was) |
| Ministry of Internal Affairs of Moldova | MD | T2 | Daniella Misail-Nichitin | Minister of Internal Affairs | Black Sea and Balkans Security Forum 2026, Panel Xb | Panellist | dd0abba3 | no |
| armasuisse | CH | T2 | Montserrat Badia Fernández-Bolaños | armasuisse Science and Technology | Deftech Day 2026 (19 Nov, Payerne) | Speaker (introduction) | ac3dd5bd | no (Quentin Ladetto and Peter Erni were) |

Already in the database before today and checked again (not reloaded): Milipol 2025 conference speakers from the National Gendarmerie (14), the Ministry of the Interior (2) and the Spanish National Police (2), all on the duplicate series "Milipol Paris" (see Data issues); Milipol 2025 GIGN, Gendarmerie Air Forces Command and National Gendarmerie stands; International Security Expo 2026 speakers from the Metropolitan Police Service, Civil Nuclear Constabulary, Home Office and London Fire Brigade; Taryn Evans (Metropolitan Police Service, NPCC) at Counter UAS 2026; Hellenic Police stand at DEFEA 2025; the Ministry of the Interior on the Salon des maires 2026 exhibitor list; National Gendarmerie at Salon des maires 2024 and 2025; Raed Arafat (Ministry of Internal Affairs, RO) at the Black Sea forum 2026.

## Other accounts of ours found (not targets)

| Account | Country | Person | Title | Edition | Role | Page |
| --- | --- | --- | --- | --- | --- | --- |
| Directorate General for Civil Security and Crisis Management | FR | (on the ministry stand) | | Milipol 2025; Salon des maires 2025 and 2026 | Exhibitor | c8672324, a0cc5548 |
| Directorate General for Civil Security and Crisis Management | FR | (stand D23) | | Congrès national des sapeurs-pompiers 2025 | Exhibitor | c81ce83d |
| HM Prison and Probation Service | GB | Simon Airey | Head of National Intelligence Services and Assessments | International Security Expo 2026 | Speaker | 3ef88ba0 |
| HM Prison and Probation Service | GB | Philip Whittaker | Head of Security Projects, Operational Security Group | International Security Expo 2026 | Speaker | 018b78c4 |
| HM Prison and Probation Service | GB | Simon Thomson | Head of Counter-Drones Taskforce | Counter UAS Homeland Security Europe 2026 | Speaker | 1628b469 |
| Ministry of the Interior of Estonia | EE | Henry Timberg | Leading Specialist | Counter UAS Homeland Security Europe 2026 | Speaker | 1628b469 |
| Estonian Academy of Security Sciences | EE | Andrus Padar | C-UAS Expert | Counter UAS Homeland Security Europe 2026 | Speaker | 1628b469 |
| Netherlands Coastguard | NL | (session C, Kustwacht) | | Intertraffic 2026 | Presenter | 0c7be994 |
| Bilbao City Council | ES | Ane Miren Ibañez Zugazaga | Modernization Director | SCEWC 2026 | Speaker | ebd2be5e |
| Belgian Defence | BE | Theo Francken | Minister of Defence and Foreign Trade | GOVSATCOM 2026 | Speaker | 0da78871 |

Left out on purpose: "Simon Thompson, HMPPS" on the ISE speakers list (probably the same person as Simon Thomson; not loaded twice). Speakers from French National Police central offices (OFAC, OCRVP, OFAST, SNPS) at Milipol 2025, because the page names the office but not the force. Marc Boget (ANFSI) and Serge Boulanger (DEPSA) at Milipol Forum 2026, for the same reason. Former officers (Paul Crowther, ex-BTP; Paul Barnard, ex-City of London Police).

## Checked, no target account found

| Series | Edition(s) | Pages read |
| --- | --- | --- |
| Milipol | 2027 (16 to 19 Nov 2027) | No programme yet; Milipol Forum 2026 (3498455e, 22f2b62e) is the year-ahead event |
| Enforce Tac | 2026 (23 to 25 Feb); 2027 (1 to 4 Mar) | Programme overview 8c8591c2, drones session 5bb4ec57 and 39a9315f, partner events 10e0dc44, BDK trainers' conference dfeebbc8, Austrian BMI recap 68fecb32: defence and industry speakers only; the European Police Trainers' Conference ran alongside (programme on polizeitrainer.de, not checked) |
| DEFEA | 2025; 2027 | defeaconference.gr e74323ba: ministers and NATO only; Hellenic Police stand already loaded |
| ISAF International | 2026; 2027 | Conference programme 6bbc6649: Turkish municipal fire services and police, already loaded; no Konya police, Coast Guard Command or İzmir Fire Department |
| NADMEX | 2025; 2026 (2 to 4 Dec) | 2026 programme loads by script (b9b1b928, 0c19b645, 7abfc4e5, 74c7e226); logged as manual source |
| Perimeter Protection | 2025; 2027 (19 to 21 Jan) | Programme bfc60776, 2025 press release bc12d568: forum names no public-safety speakers |
| DIMDEX | 2026 | Conference page d6937afd: navies and coastguards, no European targets |
| SADEX | 2025; 2027 | Searched only; no European target named |
| GOVSATCOM | 2026; 2027 | 0da78871, 330a62dc: only Yuriko Backes (already) and Theo Francken |
| Salon des maires | 2026 programme | Conference list 6a11e7d6: no police, gendarmerie or fire service session found |
| Congrès national des sapeurs-pompiers | 2025 (Le Mans), 2026 (La Roche-sur-Foron), 2027 | 2025 programme df8fcf0d and 2026 programme e91e4266, b84a4062 name no conference speakers |
| SCEWC | 2025 | Port of Barcelona Smart Ports 2025 page a23877ac (press presentation before the fair, not loaded) |

## Data issues for the owner

- Duplicate series: "Milipol Paris" (one 2025 edition, 16 speakers) and "Milipol" (2025 and 2027, the priority edition). Same event; they should be merged (`scripts/research/merge-event-series.mts`). Not merged here.
- "Milipol Forum" is a new series (first edition 17 Nov 2026 at the DGGN), separate from the fair.
- The 2026 edition of "congrès national des sapeurs-pompiers" was missing; it was created from the Interior page, with dates 30 Sep to 3 Oct 2026 and city La Roche-sur-Foron (from b84a4062). The 2027 edition says Mâcon; agoris.io and a SDIS 33 Facebook post put the 2027 Mondial in Bordeaux, 13 to 16 Oct 2027. Not changed; check before relying on it.
- SCEWC 2026 (3 to 5 Nov 2026) was missing; created in the SCEWC series.
- International Security Expo 2026 has no dates; Olympia's page gives 29 to 30 Sep 2026 (not saved).

## Manual sources

| Country file | Row | What |
| --- | --- | --- |
| `docs/research/fr/manual-sources.md` | 28 | Entente Valabre and other Facebook posts on Mondial Secours et Protection 2026 round tables |
| `docs/research/fr/manual-sources.md` | 29 | Milipol LinkedIn posts (2025 conference days, Milipol Forum programme) |
| `docs/research/tr/manual-sources.md` | 25 | NADMEX 2026 summit and Expert Talks programme (loads by script) |
| `docs/research/nl/manual-sources.md` | 38 | Intertraffic 2026 speaker page of Jeroen Olthof (empty) |
| `docs/research/gb/manual-sources.md` | 33 | Counter UAS Homeland Security Europe 2026 full agenda (behind a form) |

## Competitors at these events

- Droniq (DJI dealer): DJI Dock 3 and drone detection at Enforce Tac 2026 (3ce9178e).
- Axon: Connor Chatterton, Account Executive, on the International Security Expo 2026 speakers list (3ef88ba0).
- D-Fend Solutions (Martin Broomhead) at International Security Expo 2026; DroneShield at Enforce Tac 2026; Drone Volt (GICAT pavilion) at Milipol 2025; Echodyne and DroneAlert at Counter UAS Homeland Security Europe 2026. Counter-drone and drone makers, noted only.

## Searches run

Firecrawl searches: 77 (French 25, English 28, German 9, Dutch 7, Spanish 4, Turkish 4). WebSearch: none. WebFetch: 2 (to find the ISE speaker page links and to check one Intertraffic speaker page).

Pages: 63 web addresses sent to `save-web-picks.mts` (about 49 new, 14 already saved) and 8 saved as pasted text through `save-pasted.mts` (6 Intertraffic speaker pages whose details our reader dropped, 2 NADMEX pages).

## Load results

| File | Events | People | Appearances | Presences | Skipped |
| --- | --- | --- | --- | --- | --- |
| fr | 6 (2 new editions: Milipol Forum 2026, congress 2026) | 3 new | 3 | 11 | 0 |
| gb | 2 | 9 new, 1 linked | 10 | 2 | 0 |
| ee | 1 | 1 new, 1 linked | 2 | 0 | 0 |
| nl | 1 | 1 new, 3 linked | 4 | 2 | 0 |
| es | 1 (SCEWC 2026 new) | 2 new | 2 | 1 | 0 |
| ro, md, ch, be | 1 each | 1 new each | 1 each | 0 | 0 |

The dry runs flagged three event names that were only in page titles (Counter UAS, Deftech Day) and one that would have made a duplicate series ("Intertraffic Amsterdam"); each was fixed with a different saved page or the series' own name before writing. No CHECK lines, no failed writes.
