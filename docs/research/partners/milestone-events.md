# Milestone Systems: events 2024 to 2027 (18 Nov 2026)

Scope: where Milestone Systems (the Danish video management software company, part of the Canon Group) is an exhibitor, sponsor, speaker, panellist or organiser, worldwide, editions 2024, 2025, 2026 and announced 2027. First partner pass for joint event marketing; the other partners on secura.flytbase.com/partners come later.

How this was done:
- Every row comes from a page saved in the app (`source_item`, feed `research:<cc>:partner-events`, AUTO_READ=0). Milestone's own event pages drop their dates, venue and agenda in our normal fetch, so they were also saved as the page's own text (`save-pasted.mts`, pasted text with the milestonesys.com address). The page id in the table is the one whose text holds the words.
- Every role, name, title and booth was checked against the saved text by `docs/research/logs/partners-2026-11-18/build-milestone-json.py` (0 misses). Dates are given only where the page states them.
- Status "announced" means the only proof is a page written before the event ("will exhibit", "join us"). Status "held" means a recap or a page written after the event.
- Nothing was written to the app's event tables: partners are not accounts (schema change not approved). Loader-ready data: `docs/research/partners/milestone-events.json`.
- Work files: `docs/research/logs/partners-2026-11-18/` (picks `*.tsv`, save outputs `*-save.txt`, saved text `text/<id>.txt`).

## Summary

- 46 event editions found with proof: 19 at third-party events (13 series) and 27 that Milestone organises itself (XPerience Days, Technology Days, Developer Summit, Police Summit).
- Roles: organiser 27, exhibitor 14 (one of them also speaking: ISC West 2025), speaker 2 (Bulgarian Security Summit 2026, Trygg & Säker 2026), participant without a stated booth 2, award winner 1. No sponsor role was found at a third-party event.
- Years: 2024: 12, 2025: 21, 2026: 13. No 2027 edition with Milestone named was found.
- Pages saved this pass: 83 new (plus one already saved by the Belgium run). 41 Milestone people named, all with the title the page gives.

## Events

Page ids are the first 8 characters of the `source_item` id; the JSON has the full id and any second pages (`otherItems`). People with role "spokesperson" are quoted in the event announcement; they are not stated as speakers.

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | Milestone people named | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Milestone XPerience Days 2024 Asia and SPAC | 2024 (2024-05-13 to 2024-05-15) | Jakarta, ID | organiser | - | none named | announced | `6b94dbfb` |
| MILESTONE XPERIENCE DAYS Nordics 2024 | 2024 (2024-05-21) | Gothenburg, SE | organiser | - | none named | announced | `219c8e5b` |
| MILESTONE XPERIENCE DAYS Benelux 2024 | 2024 (2024-06-07) | Eindhoven, NL | organiser | - | none named | announced | `c8d35363` |
| MILESTONE XPERIENCE DAYS Egypt 2024 | 2024 (2024-07-24) | Cairo Heliopolis, EG | organiser | - | none named | announced | `e3492284` |
| MILESTONE XPERIENCE DAYS Middle East in Dubai 2024 | 2024 (2024-09-09 to 2024-09-10) | Dubai, AE | organiser | - | none named | announced | `d1d24e9e` |
| MILESTONE XPERIENCE DAYS France 2024 | 2024 (2024-09-12) | Paris, FR | organiser | - | none named | announced | `d21430e0` |
| MILESTONE XPERIENCE DAYS United Kingdom 2024 | 2024 (2024-09-18) | Sutton Coldfield, GB | organiser | - | none named | announced | `1c38856d` |
| MILESTONE XPERIENCE DAYS Italia 2024 | 2024 (2024-09-23) | Milano, IT | organiser | - | none named | announced | `972363df` |
| MILESTONE XPERIENCE DAYS Saudi Arabia 2024 | 2024 (2024-11-12) | Riyadh, SA | organiser | - | none named | announced | `c406bfb3` |
| MILESTONE XPERIENCE DAYS DACH 2024 | 2024 (2024-11-14) | München, DE | organiser | - | none named | announced | `7aa8a8fe` |
| GSX 2024 | 2024 | US | exhibitor | 1675 | none named | announced | `d01f6e45` |
| Intersec 2024 | 2024 | AE | exhibitor | - | none named | announced | `d05b9bf8` |
| ISC West 2025 | 2025 (2025-03-31 to 2025-04-04) | Las Vegas, US | exhibitor, speaker | 18053 | Morten Illum (Chief Revenue Officer), spokesperson; Tim Palmquist (Vice President of Milestone Systems Americas), spokesperson; Rahul Yadav (Chief Technology Officer), spokesperson | announced | `9df96f25` |
| MILESTONE TECHNOLOGY DAY 2025 ROMANIA | 2025 (2025-04-16) | Bucharest, RO | organiser | - | Borislava Kenarova (Regional Sales Manager), speaker; Michal Hillel (Sales Director), speaker; Harel Benbenisti (Analytics Business Manager), speaker; Martyn Beech (VSaaS Solution Engineer), speaker; Barry Norton (Fellow, Emerging Products), speaker; Kliment Todorov (Director of Engineering), panellist | announced | `f5a091c7` |
| MILESTONE TECHNOLOGY DAY 2025 BENELUX | 2025 (2025-05-08) | Eindhoven-Best, NL | organiser | - | Sam Asahad, speaker; Thomas Bille, speaker; David Short, speaker; Taylor Seidel, speaker; Barry Norton, speaker; Paul Dortmans, speaker | announced | `67b62c05` |
| MILESTONE TECHNOLOGY DAY 2025 QATAR | 2025 (2025-05-27) | Doha, QA | organiser | - | none named | announced | `94eb8a4c` |
| MILESTONE XPERIENCE DAYS 2025 & VIP Gala Dinner: UK | 2025 (2025-06-03 to 2025-06-04) | Sutton Coldfield, GB | organiser | - | none named | announced | `a9cee707` |
| Expo Seguridad México 2025 | 2025 (2025-06-24 to 2025-06-26) | Ciudad de México, MX | exhibitor | 3035 | José Brito (Solutions Engineering Manager LATAM), spokesperson | announced | `c712efeb` |
| MILESTONE TECHNOLOGY DAY EGYPT 2025 | 2025 (2025-07-23) | Cairo, EG | organiser | - | Mohamed Elnashar (Channel Business Manager - Levant & North Africa), contact for the event | announced | `0502d09c` |
| ESS+ 2025 International Security Fair | 2025 (2025-08-27 to 2025-08-29) | Bogotá, CO | participant (the page says it will participate; no booth given) | - | none named | announced | `c3ac9dc0` |
| MILESTONE XPERIENCE DAYS NORDICS 2025 | 2025 (2025-09-09) | Stockholm, SE | organiser | - | none named | announced | `184befd4` |
| MILESTONE XPERIENCE DAYS DUBAI 2025 | 2025 (2025-09-16 to 2025-09-17) | Dubai, AE | organiser | - | none named | announced | `9583947d` |
| Police Summit 2025: A 360° View on the Future of Policing | 2025 (2025-09-17) | Brussels, BE | organiser | - | Paul Dortmans, speaker; Frederik Claus, speaker; Dave Müller, speaker; Florian Leibovici, speaker; Roy Band, speaker | announced | `7dbbaaa7` |
| MILESTONE XPERIENCE DAYS DACH 2025 | 2025 (2025-09-25) | Frankfurt, DE | organiser | - | Markus Poth (Channel Business Manager CH), speaker; Klaus Stürmann (Sales Manager DACH), speaker; Taylor Seidel (Head of Inbound Product Marketing), speaker; David Short (VSaaS Business Manager), speaker; Barry Norton (Fellow Emerging Products), speaker | announced | `b67ae26f` |
| Global Security Exchange (GSX) 2025 | 2025 (2025-09-29 to 2025-10-01) | New Orleans, US | exhibitor | 719 | Tim Palmquist (Vice President, Americas), spokesperson | announced | `1fc05db5` |
| Adria Security Summit 2025 | 2025 (2025-10-08 to 2025-10-09) | Skopje, MK | award winner (a&s Adria Awards, Video Surveillance) | - | Michal Hillel (Director for Central Eastern Europe & Israel), spokesperson | held | `cf26fd47` |
| International Association of Chiefs of Police (IACP) Conference | 2025 (2025-10-18 to 2025-10-21) | Denver, US | exhibitor | 4011 | Tim Palmquist (Vice President, Americas), spokesperson | announced | `1fc05db5` |
| MILESTONE TECHNOLOGY DAY POLAND 2025 | 2025 (2025-10-30) | Warsaw, PL | organiser | - | Michal Hillel (Sales Director), speaker; Borislava Kenarova (Regional Sales Manager), speaker; Sebastian Döllner (VP, Technology Partnerships & Open Platform), speaker; Tanya Tzigularova (Distribution Channel Manager), speaker; Wojciech Graboń (Channel Business Manager), speaker; Thomas Bille (VP Product Marketing), speaker; Barry Norton (Fellow Emerging Products), speaker; David Short (VSaaS Business Manager), speaker; Florian Leibovici (Analytics Business Manager), speaker | announced | `e6b87794` |
| MILESTONE XPERIENCE DAYS / SAUDI ARABIA 2025 | 2025 (2025-11-11) | Riyadh, SA | organiser | - | none named | announced | `bd597c56` |
| Intersec 2025 | 2025 | AE | participant (the page does not say exhibitor or booth) | - | Louise Bou Rached (Regional Director of META), spokesperson | held | `61cb096f` |
| Intersec Saudi Arabia 2025 | 2025 | SA | exhibitor | - | Louise Bou Rached (Director of Middle East, Turkey and Africa), spokesperson; Firas Al-Beiruti (KSA Country Manager), spokesperson | announced | `5d009a7a` |
| Milestone Developer Summit 2025 | 2025 | Copenhagen, DK | organiser | - | Sebastian Döllner (VP of Technology Partnerships & Open Platform), spokesperson; Roland Harwood (Community Lead - Hafnia), named in the photo caption with the hackathon winner | held | `02859ce0` |
| Security Exhibition & Conference 2025 | 2025 | AU | exhibitor | W41 | Maddie Nguyen (Marketing Specialist), interviewed before the show | announced | `9edf9f98` |
| MILESTONE XPERIENCE DAYS SOUTH PACIFIC 2026 | 2026 (2026-03-18 to 2026-03-19) | Port Douglas, Queensland, AU | organiser | - | Jordan Cullis (Regional Director for Milestone Systems South Pacific), spokesperson | announced | `66263d69` |
| ISC West 2026 | 2026 (2026-03-23 to 2026-03-27) | Las Vegas, US | exhibitor | 18053 | Andrew Burnett (Chief Technology Officer), spokesperson | announced | `622b5d20` |
| Milestone Technology Day Benelux 2026 | 2026 (2026-05-07) | Eindhoven - Best, NL | organiser | - | Paul Dortmans (Sales Manager - Benelux), speaker; Thomas Bille (VP Product Marketing), speaker; David Short (VSaaS Business Manager EMEA), speaker; Gerard Otterspeer (Senior Sales Manager, Benelux), speaker; Gijs van den Heuvel (Senior Global Technology Partner Manager), speaker; Barry Norton (Fellow - Emerging Products), speaker | announced | `462cd13b` |
| Milestone XPerience Days USA 2026 | 2026 (2026-06-03 to 2026-06-04) | Las Vegas, US | organiser | - | Andrew Burnett (Chief Technology Officer), speaker; Tim Palmquist (Vice President for North America), spokesperson | held | `0d98dfc7` |
| Security Essen 2026 | 2026 (2026-09-22 to 2026-09-25) | Essen, DE | exhibitor | Halle 5, Stand 5A17 | Line Bang Riecke Hjardemaal (Vice President Western Europe), spokesperson | announced | `f19ae7dc` |
| Milestone Technology Day Poland 2026 | 2026 (2026-10-14) | Warsaw, PL | organiser | - | Michal Hillel (Director of Sales for Central, Eastern Europe and Israel), speaker; Thomas Bille (VP Product & Partner Marketing), speaker | announced | `22e6c6a6` |
| Bulgarian Security Summit | 2026 (2026-10-28 to 2026-10-29) | Sofia, BG | speaker (opening presentation) | - | Andrew Burnett (Chief Technology Officer), speaker | held | `be3c1871` |
| Milestone Developer Summit 2026 | 2026 (2026-11-10 to 2026-11-11) | Copenhagen, DK | organiser | - | Jeppe Frandsen (CEO), speaker; Andrew Burnett (CTO), speaker; Sebastian Dollner (VP, Technology Partnerships & Open Platform), speaker; Barry Norton (Fellow, Emerging Products), speaker; Ed Mauser (VP Data & AI Services), speaker; Dylan Hecklau (Director Product Management), speaker; Yuvarani Ganesan (Lead Product Manager for Developer Experience), speaker; Riccardo Conti (Software Engineer, Experience Development Surveil), speaker | announced | `98b02729` |
| ASIAL Security Exhibition 2026 | 2026 | Sydney, AU | exhibitor | - | none named | held | `753946ae` |
| GSX 2026 | 2026 | US | exhibitor | 2312 | none named | announced | `d01f6e45` |
| INFOPOL / XPO112 | 2026 | Kortrijk, BE | exhibitor | 3120 | none named | held | `7fd13d1a` |
| Intersec Dubai 2026 | 2026 | Dubai, AE | exhibitor | H1S24 | Louise Bou Rached (Director - Middle East, Turkey and Africa), spokesperson; Martin Stockfleth Larsen (Chief Marketing Officer), interviewed at the show | announced | `56db8ddb` |
| Trygg & Säker | 2026 | Göteborg, SE | speaker | - | Mats Ståhl (Western Europe Key Account Manager), speaker | announced | `1776ab60` |
<!-- /table -->

## Overlap with our accounts

Events Milestone attends that are already in our app (`docs/research/*/events.md`), sorted by how many of our accounts are there.

| Event | Milestone's role (page) | Our accounts there | Where in the app | Page |
| --- | --- | --- | --- | --- |
| INFOPOL / XPO112 2026, Kortrijk | Exhibitor, stand 3120 ("MILESTONE SYSTEMS BREDA NL 3120" on the 2026 exhibitor list) | 14 accounts (BE): Police zone VLAS, Brandweer Fluvia, Brandweerzone Midwest, Hulpverleningszone Westhoek, Hulpverleningszone 1, Civil Protection, Belgian Defence, Belgian Federal Police and others | `docs/research/be/events.md`, top event | `7fd13d1a` (saved by the Belgium run) |
| Trygg & Säker 2026, Göteborg (3 to 4 December) | Speaker: Mats Ståhl, Western Europe Key Account Manager, Milestone, session "Framtidens videoövervakning" | Named on the speaker list in the Sweden notes, not loaded as presences: Swedish Coast Guard, Swedish Police Authority (Polisregion Syd, Nordvästra Skåne), Skåne Nordväst Rescue Service, Helsingborg Municipality, plus Försvarsmakten | `docs/research/se/events.md`, other leads | `1776ab60` programme; `9b42e0f3` speaker page spells him "Mats Såhl" |
| Police Summit 2025, Brussels (Atomium, 17 Sep 2025), Milestone's own with 802 Networks | Organiser; 5 Milestone speakers | Police zone Antwerpen (5345): Pascale Philips (Police Zone Antwerp) speaks on "CAMeleonx Antwerp". The page also says Marc Knoop of the Dutch Police (our Netherlands Police) and Cumbria Constabulary feature, without a session | `docs/research/be/events.md`, "checked, no account loaded" (the Belgium run's copy lacked the agenda; our page-text copy `7dbbaaa7` has it) | `7dbbaaa7` |
| Milestone Technology Day Benelux 2026, Eindhoven-Best (7 May 2026) | Organiser; 6 Milestone speakers | Port of Antwerp-Bruges (page: "End User Presentation - Port of Antwerp", Jef Mertens, ICT Operations Expert). Also Nitin Gupta, CEO, FlytBase, speaks on "Blending Security with Drones & AI" | Only as a line on flytbase.com/events (`6ac2c539`, saved by the Europe run); not loaded as an event | `462cd13b` |
| Security Essen 2026, Essen | Exhibitor, Halle 5, Stand 5A17 | 0 (the Security Essen drone conference was checked; no account of ours named) | `docs/research/eu/events.md`, `docs/research/de/events.md` | `f19ae7dc` |
| IACP 2025, Denver | Exhibitor, booth 4011 | 0 (the Europe run found no European speakers) | `docs/research/eu/events.md` | `1fc05db5`, exhibitor list `1e5fd520` |

Checked and Milestone not found (raw organiser pages, not saved as evidence; a list loaded by script can hide names, so "not found" does not prove absence): Security & Policing 2026 exhibitor list (all 18 pages), International Security Expo 2026, Emergency Services Show 2026, The Emergency Tech Show 2026, Eurosatory 2026, World Police Summit (exhibit page). Not checked because the list could not be reached: Milipol Paris 2025 (HTTP 403), INTERSCHUTZ 2026, GPEC 2026. European Police Congress 2026 (26 of our DE accounts) shows a Milestone logo on its partner page but no text; see manual sources.

A scan of all 745 pages saved by the per-country events runs found Milestone Systems on four of them: the Infopol 2026 exhibitor list, the Trygg & Säker 2026 programme and speaker page, the Police Summit 2025 page and the flytbase.com events page. The rest were the common word "milestone".

## Milestone people seen most often

| Person | Title (latest page) | Editions | Events |
| --- | --- | --- | --- |
| Barry Norton | Fellow, Emerging Products | 6 | Technology Day Romania 2025, Benelux 2025, Poland 2025, Benelux 2026; XPerience Days DACH 2025; Developer Summit 2026 |
| Andrew Burnett | Chief Technology Officer | 4 | ISC West 2026 (quoted), XPerience Days USA 2026, Bulgarian Security Summit 2026 (opening speaker), Developer Summit 2026 |
| Tim Palmquist | Vice President, Americas (also "for North America") | 4 | ISC West 2025, GSX 2025, IACP 2025 (quoted), XPerience Days USA 2026 |
| Michal Hillel | Director of Sales for Central, Eastern Europe and Israel | 4 | Technology Day Romania 2025, Poland 2025, Poland 2026; Adria Security Summit 2025 (quoted) |
| Thomas Bille | VP Product & Partner Marketing | 4 | Technology Day Benelux 2025, Poland 2025, Benelux 2026, Poland 2026 |
| David Short | VSaaS Business Manager EMEA | 4 | Technology Day Benelux 2025, Poland 2025, Benelux 2026; XPerience Days DACH 2025 |
| Louise Bou Rached | Director, Middle East, Turkey and Africa | 3 | Intersec 2025, Intersec Dubai 2026, Intersec Saudi Arabia 2025 (quoted) |
| Paul Dortmans | Sales Manager, Benelux | 3 | Police Summit 2025, Technology Day Benelux 2025 and 2026 |
| Sebastian Döllner | VP, Technology Partnerships & Open Platform | 3 | Technology Day Poland 2025, Developer Summit 2025 and 2026 |

For Benelux joint marketing the names are Paul Dortmans, Gerard Otterspeer (Senior Sales Manager, Benelux) and Line Bang Riecke Hjardemaal (Vice President Western Europe, quoted for Security Essen 2026).

## Partners and integrators seen with Milestone (notes, not Milestone rows)

- ISC West 2025, Milestone booth #18053 partners: Axis Communications, Conexao Technology Solutions, Honeywell (LenelS2), IPVideo/HALO, The Boring Lab, Tiger Surveillance, Zenitel (`9df96f25`).
- Security Essen 2026, on the Milestone stand: Axis, NXGen, Radinium, Tiger, VAIBS, droneLIONS, brighter AI (`f19ae7dc`).
- Police Summit 2025: 802 Networks (co-host, a Belgian integrator), EIZO Europe, Senhive (drone detection, SENID+), DWS (`7dbbaaa7`).
- Milestone Technology Day Benelux 2026: FlytBase (Nitin Gupta, CEO), Connexao Technology Solutions (Kamal Nair, CEO), Total Safety (Gunter Vancraybex), IQSIGHT session (`462cd13b`).
- Not Milestone Systems: "Milestone" in other company names (for example milestone.tech) and the common word "milestone" in event recaps were left out.

## Not found

- 2027: no edition with Milestone named yet. Organisers announce Intersec Global 2027 (12 to 14 January 2027), Security & Policing 2027 and Milipol Paris 2027, but no Milestone page says it will attend.
- Third-party shows searched with no Milestone proof saved: IFSEC International 2024, 2025, 2026; Sicurezza 2025; SICUR 2026; Expoprotection 2024; The Security Event 2025; Secutech Taipei 2025; Secutech Vietnam 2025; IFSEC India 2025; Exposec 2025; ISC Brasil 2025; SicherheitsExpo München 2025; Smart City Expo World Congress 2025; Milipol Qatar 2024 (Facebook only); World Police Summit.
- MIPS (Milestone Integration Platform Symposium): no 2024 to 2027 edition found; the Developer Summit (2025, 2026) appears to take its place, but no page says so.
- Milestone XPerience Days pages for the UAE 2025, Saudi Arabia 2025, Egypt 2024 and others give agendas without speaker names.

## Manual sources

See `docs/research/partners/manual-sources.md` (European Police Congress logo, Milipol catalogue 403, Facebook, Instagram and LinkedIn posts).

## Searches run

- Firecrawl web search (`web-search.mts`): 76 queries in 8 batches. English 68, German 4 (INTERSCHUTZ, GPEC, Europäischer Polizeikongress, Security Essen Halle Stand), French 2 (Infopol, Eurosatory), Spanish 1 (SICUR), Italian 1 (Sicurezza). Some queries mix two languages; each is counted once by its main language.
- WebFetch: 8 pages looked at before saving (Milestone events page, newsroom, Police Summit, ISC West 2025 release, GSX and IACP release, Security Essen exhibitor entry, Security & Policing list, Milipol catalogue).
- Direct checks of organiser exhibitor pages for the word Milestone (no Firecrawl): 8 pages plus the 18 Security & Policing list pages.
- A read-only scan of the 745 pages saved by the country events feeds.
