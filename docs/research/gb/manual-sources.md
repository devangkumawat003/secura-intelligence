# United Kingdom: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are partial copies already saved; cite them only for what they hold.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. legislation.gov.uk answers every plain fetch with an AWS WAF challenge (HTTP `202`, empty body), and police.uk, btp.police.uk, npcc.police.uk, london.gov.uk, ypo.co.uk, ico.org.uk and questions-statements.parliament.uk answer with a Cloudflare "Just a moment..." page (HTTP `403`); we never solve either. Parliament answers and Contracts Finder notices were saved from their official JSON APIs instead. No Firecrawl fallback was used for GB saves.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Approach through the frameworks and dealers** (KCS Y23046 Lot 4, YPO DPS 1148; iRed, Heliguy) | Should marketing work the six DFR forces and the eight joining through these two frameworks and the two dealers that won the dock awards? |
| 2 | **NPCC data and security review** (Home Office answer of 13 Apr 2026) | How do we get the outcome: ask the NPCC Drones Programme, watch Parliament, or wait? If it restricts DJI, UK leads change. |
| 3 | **Met dock maker** (NPCC DFR Docks and Drones, Colena Ltd) | The notice names no maker; only Heliguy and the press say DJI Dock 3. Look for a MOPAC or DMPC decision, a Met release, or send an FOI request? |
| 4 | **legislation.gov.uk and parliament.uk blocked** | Accept Wayback copies and the Parliament JSON API, or paste law texts by hand (ANO 2016, PoFA 2012, RIPA 2000, the Procurement Act commencement order)? |
| 5 | **Find a Tender access** | Procurement Act notices since 24 Feb 2025 are only on Find a Tender; some notices and PDFs answer `403`. Add Find a Tender and Contracts Finder OCDS connectors for GB? |
| 6 | **Scotland and Northern Ireland** | Not covered in this pass (Police Scotland, SFRS, PSNI, NIFRS, SPA, Scottish and NI buying rules). Run a second pass? |
| 7 | **UK word list** (country map, block H) | Approve it, and add the missing UK words (drone in a box, docking stations, uncrewed, Constabulary, Fire and Rescue Service, HM Coastguard) to the English list or a GB override? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | legislation.gov.uk: Procurement Act 2023 (whole act and commencement), Air Navigation Order 2016, PoFA 2012 s.33, RIPA 2000, Welsh Language (Wales) Measure 2011 | AWS WAF challenge (`202`, empty) on HTML and XML; only a Wayback copy of Schedule 1 saved [`a1f0705e`] | Thresholds in force, state aircraft articles, camera code duty, surveillance authorisation, Welsh language duty |
| 2 | questions-statements.parliament.uk and parallelparliament.co.uk (HTML) | Cloudflare check (`403`); worked around with the official API | Any further drone questions (counter-drone, fleet counts) |
| 3 | find-tender.service.gov.uk notices and PDFs | Some return `403`; the site search ignored our keyword | Dock tenders and awards under the Procurement Act since 24 Feb 2025 |
| 4 | contractsfinder.service.gov.uk notice HTML | `403` to some fetches; worked around with the OCDS JSON | None; both copies saved |
| 5 | police.uk force finder; btp.police.uk; psni.police.uk; nifrs.org; apccs.police.uk; norfolk-pcc.gov.uk | `403` (bot check) | Force lists, BTP drone pages, PSNI and NIFRS drones, PCC decisions |
| 6 | london.gov.uk: MOPAC scheme of delegation; DMPC paper on the DFR Home Office grant | Cloudflare check (`403`) | Met signing limits; the DFR grant amount; dock maker |
| 7 | news.met.police.uk DFR launch release | `404` at the known address | Met DFR launch, dock maker |
| 8 | npcc.police.uk PDFs (Aviation Strategy, disclosure log) | Cloudflare check (`403`) | National drone plans, fleet data |
| 9 | npas.police.uk (uncrewed aircraft trials) | HTTP `500` | NPAS long-range drone trial |
| 10 | ypo.co.uk framework page | Cloudflare check (`403`) | DPS 1148 supplier list |
| 11 | bluelightcommercial.police.uk | No answer | Police buying frameworks |
| 12 | ico.org.uk video surveillance guidance | Cloudflare check (`403`) | Drone privacy guidance |
| 13 | Kent and Leicestershire police drone self-assessments against the camera code (PDF) | `403` | How forces assess drones under the code |
| 14 | Kent and Surrey PCC financial regulations | .docx and .odt files, not saved | More police signing limits |
| 15 | emergencyservicesshow.co.uk; commercialuavshow.com | JavaScript shell; no DNS | Exhibitors, speakers, dates |
| 16 | telegraph.co.uk 2023 story on police Chinese drones | Paywall (`402`) | Wayback copy only |
| 17 | DJI UK enterprise dealer list | JavaScript; dealers not in the HTML | Which dealers sell docks |
| 18 | NPSA guidance on drones from countries with "coercive data sharing practices" | Not found on an official page; quoted by the press only [`6efa5959`] | The guidance text |
| 19 | The white paper's later chapters | Both saved copies cut short [`87ca498f`, `8e2683bc`] | National Police Service buying plans |
| 20 | Job ads (force career pages, police.uk jobs) | Not searched | Drone pilot and drone coordinator posts |
| 21 | Security & Policing 2025 and 2026 speaker programme (securityandpolicing.co.uk/speaker-programme) | Live page and Wayback copies show only stage descriptions; speaker names load by script or sit in the event app (events research, 18 Nov 2026) | UK police, NPCC and Home Office speakers at Farnborough, 10 to 12 March 2026 |
| 22 | Emergency Services Show 2025 seminar programme (emergencyuk.com) | The site now shows the 2026 agenda; no Wayback copy of the 2025 agenda | Speakers at ESS 2025 (17 to 18 Sept 2025), incl. Fleet of the Future stage |
| 23 | Emergency Services Show and Emergency Tech Show exhibitor lists | Paginated by script; forces and drone dealers not in the HTML | Which forces, fire services and drone dealers (heliguy, COPTRZ, DJI) had stands |
| 24 | UKERRO Emergency Robotics Summit 2025 and 2026 (GMFRS Training and Safety Centre, Bury) | No speaker list on any public page (Eventbrite, heliguy, sUAS News name no speakers) | Speakers and fire, police and SAR teams present; contact info@ukerro.org |
| 25 | DroneX 2025 showguide (issuu.com/prysmgroupltd/docs/drx25_showguide_final) | issuu renders by script | DroneX 2025 speakers from UK police and fire |
| 26 | Westminster eForum drone conference pages (westminsterforumprojects.co.uk) | HTTP 502 to our fetch; agendas saved via Firecrawl [`49f08ee8`, `fe21bf53`] | Nothing more needed for 2025 and 2026 |
| 27 | Defence iQ Countering Drones and Coast Guard Capability 2025 speaker pages (defenceiq.com) | HTTP 403 | UK police counter-drone and HM Coastguard speakers |
| 28 | BAPCO Annual Event 2025 and 2026 programme (bapco.org.uk) | No speaker names on the public event pages | Control room and police comms speakers |
| 29 | DroneX 2026 speakers and conference programme (dronexpo.co.uk/speakers) | Speakers load by script; recaps name only organisations (NPAS, NPCC keynote) | Names of the NPAS and NPCC keynote speakers at DroneX 2026 (packet-b, 19 Nov 2026) |
| 30 | Emergency Robotics Summit 2025 and 2026 guest speakers (UKERRO, ukerro.org; GMFRS and Heliguy Facebook posts) | No public speaker list; posts are on Facebook and LinkedIn | Fire, police and SAR speakers at the Bury summits |
| 31 | IACP 2026 (Orlando) speaker list and full schedule (iacp2026.eventscribe.net/biography.asp?pfp=Speakers, iacp2026.mapyourshow.com sessions) | HTTP 403 to our fetch and to Firecrawl, no Wayback copy; the session finder loads by script | UK and European police speakers at IACP 2026 (the 2024 and 2025 lists named Kent, Lincolnshire, West Midlands, Staffordshire, PSNI, Garda, Dutch, Italian, French and Ukrainian police) (packet-c, 20 Nov 2026) |
| 32 | GSX 2026 (Atlanta) and ISC West 2026 (Las Vegas) session catalogues (gsx26.mapyourshow.com, discoverisc.com) | Session lists load by script; gsx.org and sdmmag.com answer HTTP 403 | Any UK or European police or government speaker; keynotes and press found none (packet-c, 20 Nov 2026) |
| 33 | Counter UAS Homeland Security Europe 2026 full agenda (asdevents.com, smgconferences.com) | Agenda only after a form with name and email | Session titles and any further police speakers (packet-a, 20 Nov 2026) |
| 34 | DroneX 2026 post-show report (dronexpo.co.uk/post-show-report) and the 2026 session programme | Report only after a form with name and email; the site lists speakers without session titles | DroneX 2026 session titles, visitor figures, police and fire speakers (p3, 20 Nov 2026) |
| 35 | AI in Critical Infrastructure 2026 agenda (aiincriticalinfrastructure.co.uk/agenda) | The agenda loads by script | Session titles and the Milestone / Hafnia talk (p3, 20 Nov 2026) |
| 36 | ISC West 2026 session pages (discoverisc.com/west/.../session-details.4739.*) | The 2026 session pages now answer HTTP 404 and have no Wayback Machine copy; the schedule loads by script | ISC West 2026 drone session titles and speakers ("Drones and Data Centers", "Democratizing Air Support: How Drones and Public-Private Partnerships Are Redefining Security", "Drones and Airspace Situational Awareness") (p6, 20 Nov 2026) |
| 37 | National Sports Safety and Security Conference 2026 agenda (NCS4, on cvent) | The agenda is a cvent page that loads by script | Any drone or counter-drone session at the June 2026 conference in Palm Desert (p6, 20 Nov 2026) |
| 38 | Combined Naval Event 2026 agenda (navyleaders.com/cne-agenda) | The agenda loads by script | Uncrewed and counter-drone sessions at CNE 2026 (p6, 20 Nov 2026) |
| 39 | DroneX 2026 session schedule (DroneX Networking App) | The schedule and speaker list sit in the event app; dronexpo.co.uk/conference and /speakers carry no session list | DroneX 2026 drone sessions and speakers, and the 2027 programme when it is published (p4 event audit, 20 Nov 2026) |
