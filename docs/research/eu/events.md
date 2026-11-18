# International and Europe-wide events: our accounts present (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Scope: events that are international or Europe-wide, matched against our accounts and people in all 45 European rosters (`docs/research/logs/events-2026-11-18/<cc>-roster.json`). National events are left to the country runs. Events held in Germany that the German run had already loaded (INTERSCHUTZ 2026, GPEC 2026, European Police Congress 2026) were not loaded again; see `de-events.json`.

Every row below comes from a page saved in the app. Pages were saved with `save-web-picks.mts` (`COUNTRY=eu FEED=events`, `AUTO_READ=0`). Firecrawl refuses the country code `EU`, so pages that our own fetch could not open were saved again with the host country (`COUNTRY=es` or `fr`, `FEED=events-intl`). Loaded with `load-events-people.mts`; output in `logs/events-2026-11-18/intl-load-dry.txt` and `intl-load-write.txt`; data in `intl-events.json`.

## Events

| Event series | Organiser | Cadence, usual month | City | Audience | Editions found (loaded) | Saved pages |
| --- | --- | --- | --- | --- | --- | --- |
| Aerial Cities | DroneTalks | yearly, November | 2026: Fuerteventura (2025 city not stated) | invitation only: drone, AAM, aviation authority and city decision makers in Europe | 2025, 2026 | 78e6a630 (2025 schedule), dcd577ce (2025 speakers), daa25a2a (home, 2026), cb9cdce5 (2026 speakers), 689eed03, 427fcca5 (speaker pages), 211a96d8 (2024 report) |
| Milipol Paris | Ministry of the Interior, with Gendarmerie nationale, Police nationale, DGSCGC, customs | every two years, November | Paris-Nord Villepinte | homeland security, police and gendarmerie | 2025 (18 to 21 Nov) | c39fe628, fcc13520, 22105653 (gendarmerie), 2a0b6c43 (conference page) |
| Interpol Drone Expert Summit (IDES), from 2026 INTERPOL Unmanned Expert Summit (IXES) | INTERPOL, UAS Norway, host police | yearly | 2025: Ávila (Policía Nacional school); 2026: Norway, 10 to 11 June | police drone and counter-drone units | 2025 (7 to 9 Nov); 2026 found, not loaded (no venue, no names) | 3060310b, e7457f7b, ec40767a, 6ac2c539 (IDES 2025); a27ec68f, 715e34f3 (IXES 2026); e59dab64 |
| Counter UAS Homeland Security Europe | SAE Media Group | yearly, September | London | counter-drone, police, defence | 2026 | 0e906c7a |
| CTIF Seminar | CTIF (international fire services association) | yearly, with the Delegates Assembly | 2024: Oslo | fire and rescue services | 2024 (19 June) | b343aebe |
| World Police Summit | Dubai Police, DXB LIVE | yearly | Dubai | police leaders worldwide | 2025 (already in the app; presence added), 2026 found (16 to 18 Nov) | aad99ecb, e5d9ed40, 54a6ad9d, 93f9cdf9, 8045a92f, 693b3f22, b1b6f89f |
| INTERSCHUTZ | Deutsche Messe | every four years, June | Hannover | fire, rescue, civil protection | 2026 (loaded by the German run) | 57a51770, 3b04e0fa, 690093b8, d7c1f415, 22e44695 |
| GPEC | EMW Exhibition & Media Wehrstedt | every two years, May | Leipzig | police and security authorities only | 2026 (loaded by the German run) | 2f4aa85c, 35b8d2a2, f2c3fcd7 |
| European Police Congress | Behörden Spiegel | yearly, spring | Berlin | police leaders | 2026 (loaded by the German run); 2027 announced for 20 to 21 April | programme PDF could not be saved |
| XPONENTIAL Europe | Messe Düsseldorf, AUVSI | yearly, February or March | Düsseldorf | drone industry; 2025 had the DRONERESPONDERS public safety forum | 2025, 2026 found; no speaker names on any savable page | c919b4da, 15d4b605, 3d29c5f1 |
| EENA Conference | EENA | yearly, April | 2025 Helsinki, 2026 Riga | 112 centres and emergency services | 2025, 2026 found; programme pages now show the 2027 call, no names | 399add30, 23aef71f, a0797978, c92dc8a4 |
| Amsterdam Drone Week, now part of Intertraffic Amsterdam | RAI Amsterdam | 2025 April; 2026 inside Intertraffic (March); next 2028 | Amsterdam | drone industry, cities | 2025, 2026 found; speaker names not in saved text | ea6c83c5, b3e8b0ee, 3490eafb, 8b70233a |
| DroneX | Fortem International | yearly, September | London | UK drone industry and emergency services | 2026 found (Taryn Evans named); left to the UK run as a national show | 39938ab7, 9cded585 |
| Commercial UAV Expo (Las Vegas), DRONERESPONDERS Public Safety Summit | Diversified, AIRT | yearly, September | Las Vegas | US public safety | 2025, 2026 found; no European speakers named | 7598be37, 5f1ae57d, 3389cc91 |
| IACP, FDIC, XPONENTIAL (US) | IACP; Clarion; AUVSI | yearly | US cities | US police and fire | 2025, 2026 found; no European speakers named | 769f0f0c, 1ddc7588, e375cf3b, 1874186d, 3495db3b, 275a6097 |
| Counter-drone and Security Essen European Drone Conference | BHE, Security Essen, CoESS | 2026, September | Essen | security, fire, police, civil protection | 2026 found; no names of ours | 7646f0b4 |
| CEPOL webinars on drones | CEPOL | ad hoc | online | EU law enforcement | 2025 (two webinars) | 0d7720af, 8bcd612d |
| DIREKTION webinar "Drones in Emergency Response" | DIREKTION project, CTIF | ad hoc | online | fire and civil protection | 2025 | e161ea89, 8a2612f3 |
| EU Drone Summit | European Commission | 2026 | Brussels | regulators, U-space | 2026 (9 to 10 Nov) found; no public-safety speakers named | 51ae144b, 6cf81cb2 |

(Page ids are the first 8 characters of the `source_item` id.)

## Our accounts at events

| Account (country) | Person | Title (page words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| British Transport Police (GB) | Simon Bachelor | Head of Drones Programme | Aerial Cities 2025 | speaker | dcd577ce, 689eed03 |
| Dublin Fire Brigade (IE) | Teresa Hudson | Station Officer Organisational Intelligence Unit, Advanced Paramedic & PHECC Tutor | Aerial Cities 2025 | speaker | dcd577ce |
| An Garda Síochána (IE) | Sean McCarthy | Garda Inspector with Special Tactics and Operation Command | Aerial Cities 2025 | speaker | dcd577ce |
| Dublin City Council (IE) | Veronica Mariti Sesoko | Executive Engineer - Drone Unit | Aerial Cities 2025 and 2026 | speaker | dcd577ce, cb9cdce5 |
| Dublin City Council (IE) | Thomas Curran | Head of the Survey & Mapping Division | Aerial Cities 2025 | speaker | dcd577ce |
| Dublin City Council (IE) | Malachy Bradley | Deputy City Planner | Aerial Cities 2025 | speaker | dcd577ce |
| Somerset Council (GB) | Corinne Matthews | Energy & Aerospace Sectors Lead | Aerial Cities 2025 and 2026 | speaker | dcd577ce, cb9cdce5 |
| Madrid City Council (ES) | José Javier Rodríguez Hernández | Deputy Director General of Traffic Regulation and Taxi Service | Aerial Cities 2025 and 2026 | speaker | dcd577ce, cb9cdce5 |
| Civil Guard (ES) | Pascual Veiga | Captain at the Spanish Guardia Civil | Aerial Cities 2026 | speaker | cb9cdce5 |
| National Police Air Service (GB) | David Walters | Head of Futures and Innovation | Aerial Cities 2026 | speaker | cb9cdce5 |
| National Gendarmerie (FR) | André Petillot | Major général de la gendarmerie nationale | Milipol 2025 | attendee (opened the show with the minister) | fcc13520 |
| National Gendarmerie (FR) | (account) | stand on the Ministry of the Interior stand: GIGN, SPAD of the Garde républicaine (counter-drone), FAGN drone section | Milipol 2025 | exhibitor | fcc13520 |
| Paris Police Prefecture (FR) | Sébastien Aguilar | a forensic officer at the Paris Police Prefecture | Milipol 2025 | organiser (designed the conference programme) | 2a0b6c43 |
| Metropolitan Police Service (GB) | Taryn Evans | Strategic Lead for UK Policing's BVLOS Programme | Counter UAS Homeland Security Europe 2026 | speaker | 0e906c7a |
| Belgian Federal Police (BE) | Eric Snoeck | Commissioner General | World Police Summit 2025 | panellist (already in the app) | aad99ecb |
| Belgian Federal Police (BE) | (account) | MoU with Dubai Police signed at the summit | World Police Summit 2025 | delegation | e5d9ed40 |
| Grenland brann og redning IKS (NO) | Ove Stokkeland | (no title on the page) | CTIF Seminar 2024 | speaker: decision support from drone and helicopter | b343aebe |
| Norwegian Directorate for Civil Protection (DSB) (NO) | Heidi Løfqvist | (no title on the page) | CTIF Seminar 2024 | speaker: helicopters in forest fire preparedness | b343aebe |
| Mosseregionens interkommunale brann- og feiervesen (NO) | Christian Mørdre | (no title on the page) | CTIF Seminar 2024 | speaker: the Vestby forest fire, 2023 | b343aebe |

Accounts present: 14 (GB 4, IE 3, ES 2, FR 2, NO 3; BE 1 already present). People: 17 (15 speakers or panellists, 1 attendee, 1 organiser); 14 new contacts, 3 linked to existing ones.

Top events by our accounts present: Aerial Cities 2025 (6 accounts: BTP, Dublin Fire Brigade, An Garda Síochána, Dublin City Council, Somerset Council, Madrid City Council), Aerial Cities 2026 (5: Dublin City Council, Somerset Council, Madrid City Council, Civil Guard, NPAS), CTIF Seminar 2024 (3, all Norwegian), Milipol 2025 (2), World Police Summit 2025 (1), Counter UAS Homeland Security Europe 2026 (1).

## Not loaded, with the reason

- **Policía Nacional (ES) at IDES 2025** (co-organiser, host school in Ávila; page 3060310b says "organizado por INTERPOL, UAS Norway y la Policía Nacional"). Not loaded: the loader finds accounts by canonical name and "National Police" exists twice (ES and FR). The edition is loaded; the presence needs a person to add it on the account page.
- **Sverre Hogstad** (CTIF Seminar 2024, "the drone program in the Norwegian fire services"): the page does not name his agency, so he is left out (the roster has him at Trøndelag brann- og redningstjeneste IKS).
- **Hessisches Polizeipräsidium für Technik (INNOVATION HUB 110)** exhibiting at GPEC 2026: not in the German roster under that name.
- **Taryn Evans at DroneX 2026** and **NPAS at the Emergency Services Show 2026** (Lee Berry, Assistant Chief Constable, page acdafc56): UK national shows, left for the UK run.
- **Gardaí at the EU High Risk Security Network counter-drone course** (GNR school, Portugal, 1 to 5 June 2026): the Irish Examiner article body is paywalled; the Commission release did not save. GNR (PT) hosted; no page with the words was saved.

## Not found

Events checked where no account of ours is named on a savable page: European Police Congress 2025 (programme in a PDF), Security & Policing 2025 and 2026 (speaker pages roll over to 2027; the gov.uk invitee lists name countries, not attendance), International Security Expo 2025, EENA 2025 and 2026, Amsterdam Drone Week 2025 and Intertraffic 2026 NL Drone Dag (speaker names render by script), XPONENTIAL Europe 2025 and 2026, Enforce Tac 2026, Commercial UAV Expo Las Vegas 2025 and 2026, XPONENTIAL 2026 (Detroit), IACP 2025, FDIC 2025 and 2026, Intersec 2026, World Police Summit 2026 (only AFP, Interpol and AIRPOL leaders named), EU Drone Summit 2026, Frontex industry days 2025, CEPOL drone webinars 2025 (no trainers named), DIREKTION webinar 2025 (speaker agencies not ours), Eurosatory 2026, ISNR, Energy Drone & Robotics Summit.

Reverse searches on our drone leads (Taryn Evans, Matthew Rose, Simon Bachelor, Remco Aagtjes, Frank Boks, Claudio Federer, Jørgen Lunde Ronge) found only the rows above.

Saved pages scanned: the text of 8,887 of the app's 20,781 saved pages was searched for international event names near a roster name (`logs/events-2026-11-18/intl-scan.txt`). 405 pages name an international event; the only new rows were World Police Summit 2025 (Eric Snoeck, Belgian Federal Police). The rest are Belgian, UK (Emergency Services Show: HM Coastguard, NPAS) or Swedish national events, left to those runs, an EENA award from 2023 (CGDIS, outside 2024 to 2027), or law texts. The other 11,894 pages were not scanned: reading their text from storage hit the database connection limit, so the scan was stopped.

## NestGen (Secura's own)

The NestGen 2026 registration connector lists one registrant from the Public Safety pod (a person at the municipality of The Hague) and no police, fire or rescue agency. Registrations are not a saved page, so nothing is loaded.

## Competitors and dealers exhibiting

- INTERSCHUTZ 2026: Copter-Expert (DJI dealer) showed DJI Dock 3 and Matrice 4 systems (page d7c1f415); FireDrone launched.
- IACP 2025: BRINC exhibited (search result only).
- Milipol 2025: counter-drone vendors on the show floor; DJI not named on saved pages.

## Manual sources (could not be fetched)

- European Police Congress 2026 programme PDF: https://www.european-police.eu/wp-content/uploads/2026/01/programme_2026.pdf (PDFs cannot be saved yet)
- DPolG forum at GPEC 2026 programme PDF: https://www.dpolg.de/fileadmin/user_upload/www_dpolg_de/pdf/2026/Programm_zum_DPolG-Fachforum_auf_der_GPEC_2026.pdf
- XPONENTIAL Europe speaker pages (behind the Messe Düsseldorf login redirect)
- EENA 2025 and 2026 programmes (eenaconference.org now shows the 2027 call)
- World Police Summit and Intersec speaker lists (rendered by script; event apps)
- Shephard Media Eurosatory 2026 article (HTTP 403, no Wayback copy)
- Irish Examiner, Gardaí counter-drone training (paywall)

## Searches run

About 60 web searches: English about 50, German 2, Dutch 1, Norwegian 2, Swedish 1, Czech 1, Finnish 1, Polish 1, French 1, Spanish 0 (Spanish pages came from English searches).
