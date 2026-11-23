# Major events batch 5, 23 Nov 2026

Series: ESX (Electronic Security Expo), TMA Annual Meeting (The Monitoring Association), Securing New Ground (SIA), NRF Protect (NRF), Security TWENTY (Professional Security Magazine). Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Since 23 Nov the loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`.

## In the app before this batch (read 23 Nov 2026)

- NRF Protect (US, annual) `f5e1e239`: 2026 (8 to 10 Jun 2026, Grapevine; no details), 2027 (14 to 16 Jun 2027, Tampa; website https://nrfprotect.nrf.com/, 1 presence).
- No series for ESX, TMA Annual Meeting, Securing New Ground or Security TWENTY. RILA Retail Asset Protection Conference exists (a different show).

(Progress notes below are written as the work goes.)

## 1. ESX (Electronic Security Association), new series "Electronic Security Expo" `7396ca16`

Organiser: the Electronic Security Association (ESA); the show is "owned by ESA" (`7f3fb3b0`). An integrator and dealer show; exhibitors are manufacturers and monitoring centres, so our SSP accounts show up as speakers. No regional editions.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 | 3 to 6 Jun 2024 | Louisville, Kentucky International Convention Center | `94c87cd1` ("ESX 2024 is happening June 3-6"), Wayback home `867d143c` |
| 2025 | 16 to 19 Jun 2025 | Cobb County, Atlanta, Cobb Galleria Centre | `240d88c8`, `72a37419` |
| 2026 | 1 to 4 Jun 2026 | Irving, Irving Convention Center | `1899636d` (ESA), Wayback home `953f9507` |
| 2027 | 28 Jun to 1 Jul 2027 | Tampa Convention Center | `7f3fb3b0`, `a38f233e` |

Details (venue, website, organiser) loaded, 11 rows, Pending review.

Our accounts (speakers, from the organiser's speaker pages; all written kept; all new contacts):
- 2024 (`caf1ddf2`, Wayback): Kenny Klusman, Regional Manager, Pye-Barker Fire & Safety.
- 2025 (`5dfd9fc1`, Wayback): Michael Bailey, EVP Business Integration, Pye-Barker; Randall Renfroe, CEO, Allstate Security Industries, Inc.
- 2026 (`f723bdf3`): Randall Renfroe (Allstate); Jeremy Bates and Cindy Ponder (Pye-Barker); David Charney, SVP Video Command, and Tammy Cozby, VP of Monitoring Operations (Everon); Merridth Pelletier (Pavion Corp.); Jon Perry, President (Sting Alarm); Mike Picciola, VP Monitoring and Customer Care (ADT Inc.).
- Dropped: "Securitas Systems" (2024, Marty Guay; not Securitas Technology), "Vector Firm" (not Vector Security), "Orlando Emergency Signal" (not Signal Security), Boyd Ferrin (the page gives "President at Xcelerate Sales" under a Pye Barker line; unclear).
- Exhibitors: the 2027 directory (organiser's data feed, 61 names, saved `e6d7c74c`) has no account or partner of ours. The 2024 to 2026 directories survive only as single Wayback pages of a paged list; not read. No partner seen at ESX.

Agenda (sessions loaded kept; agenda checks set for 2025, 2026, 2027 with 0 drone sessions):
- 2025: remote_monitoring, ai_video_analytics "Transforming Video Monitoring with AI-Powered Analytics" (Monitoring, 17 Jun; Sonny Tai, Actuate; Jonathan Whitall, Motorola Solutions) `1b785e11`; remote_monitoring "Mastering the Art of Selling Video Monitoring Solutions" (Sales and Marketing; Edgeworth Security, Zeus Fire and Security) `87af832a`; remote_monitoring, ai_video_analytics "Tech Talk: Make It Rain With Cloud AI For Remote Guarding RMR" (Actuate) `7fed6f02`; "The Power of Video Monitoring: Elevating Security, Safety, Intelligence, and RMR" (Management, 18 Jun; Guardian Alarm) `02c510e8`.
- 2026: ai_video_analytics, remote_monitoring "Beyond Security: Unlocking the Value of Video Intelligence" (MONITORING, 2 Jun) `00432398`; remote_monitoring "Maximizing Monitoring: From Cost Center to Profit Partner" (MONITORING, 3 Jun) `874944aa`.
- 2027: remote_monitoring "Picking Your Video Monitoring Partner: The Integrator's Framework" (30 Jun) `0e206c8a`; ai_video_analytics "Smarter Cameras, Smarter Business: Taking AI Video Analytics to Market" (1 Jul) `bdfbc748`.
- Session pages were saved again as the organiser page's text (`save-pasted.mts`, Wayback raw copies) because the reader drops the title, date and track. No drone session at any edition. 2024 programme not read (no session pages archived).

Competitors: none seen (no Skydio, BRINC, Flock or Axon on the 2027 directory or the programmes).

## 2. TMA Annual Meeting (The Monitoring Association), new series "TMA Annual Meeting" `6b063c2f`

An executive meeting for monitoring centres and security companies, with a public safety forum (IACP, IAFC, NSA, APCO). No exhibition, so presences are sponsors. TMA's other meetings (Mid-Year Meeting, OPSTech) are separate events, not regional editions; not loaded (not on the list). The programme, speakers and sponsors live in Whova widgets embedded on tma.us; the widgets were rendered with the local Firecrawl and saved (`save-rendered-picks.mts`); the Whova address comes from the tma.us page of that year.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 | 5 to 9 Oct 2024 | not stated on the organiser's pages | `2e472cd1` (TMA's registration page, saved as page text) |
| 2025 (75th anniversary) | 4 to 8 Oct 2025 | Palm Springs, Ritz-Carlton, Rancho Mirage | `bb67adaa`, recap `1bea58a6`, Whova programme `8cc8af1b`, speakers `ef48f5f4` |
| 2026 | 7 to 11 Nov 2026 | Cancún, Kempinski Hotel Cancún (moved; a TMA social post of Aug 2026 still said Grand Cayman) | `7699dcd8`, recap `fa0a9769`, Whova first day `2352e315`, speakers `3978a62e` |
| 2027 | year only | Scottsdale, Phoenician Resort | `15cdb37f`, `7b0cf9d0` |

Details: 8 rows (venue, website, organiser), Pending review.

Our accounts (all written kept):
- 2025: ADT Inc. sponsor (Opening Keynote) and Holly Borgmann, VP Government Affairs, panellist ("Shaping Tomorrow's Rules: 2025 Regulatory Roadmap for the Alarm Industry"); Vivint Smart Home, Jake Braunger, Director of Government Affairs, panellist (same panel); Everon, David Charney, SVP Video, panellist ("Next Steps in Outdoor Video Monitoring"); Johnson Controls International plc sponsor ("Johnson Controls Intrusion Security Solutions", two sessions; group account).
- 2026: ADT Inc. sponsor (Board and Public Safety Dinner); speakers David Charney (Everon), Tiffany Galarza and Mike Picciola (ADT Inc.), Tim Westphal, CEO (Bay Alarm Company).
- New contacts: Holly Borgmann, Jake Braunger, Tiffany Galarza, Tim Westphal. David Charney and Mike Picciola linked (made at ESX).
- No partner and no Tier 1-2 DFR account named. Not loaded: CPI Security, Guardian Protection, Rapid Response Monitoring, SimpliSafe, Immix, Becklar (not accounts we hold); Collier County Sheriff's Office (2026 Public Sector Award, Bob Finney) is not a Tier 1-2 account.

Agenda (sessions kept; agenda check 2025 set, 0 drone sessions; 2026 not set: only day one and the keynotes were readable, the other days sit behind Whova day tabs that the local Firecrawl cannot click):
- 2025 remote_monitoring: "New Face of Monitoring: How AI is Transforming Safety and Response" (7 Oct; Parks Associates); "ASAP 3.0: Real-Time Alarm Protocol in Action" (7 Oct; Mission Critical Partners, Rapid Response Monitoring, Motorola Solutions); "Litigation Landmines: Forensic Insights & Legal Safeguards for AI Monitoring" (7 Oct); "The Rise of Agentic AI: What Monitoring Centers Must Know Now" (8 Oct; CPI Security, RAD Security). remote_monitoring, ai_video_analytics: "Next Steps in Outdoor Video Monitoring: Are you prepared?" (8 Oct; Everon, Radius Security, Immix, YourSix, SimpliSafe).
- 2026 remote_monitoring: keynote "Before It Happens: The Mindset of Selling Live Video Monitoring" (10 Nov; Chris Peterson, Vector Firm).
- No drone session in 2025.

Competitors: none (no drone maker). Robotic Assistance Devices (RAD Security, security robots) spoke in 2025.
Not proven: the 2024 city and venue, the 2024 programme and speakers (TMA's 2024 meeting page is not in the Wayback Machine), the 2026 programme after day one, the 2025 and 2026 sponsor widgets (empty when rendered), 2027 dates.

## 3. Securing New Ground (Security Industry Association), new series "Securing New Ground" `a045ee62`

SIA's executive conference, held every October in New York City (`3e581845`: "Held annually in New York City"). No exhibition; presences are sponsors. SIA's other events (GovSummit, ISC education) are not regional editions of SNG.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 | 8 to 9 Oct 2024 | Westin New York Grand Central | SIA programme release `554d176a`, speakers (Wayback) `6d9b30eb` |
| 2025 | 14 to 15 Oct 2025 | New York City (venue not stated on the saved pages) | SIA programme release `fe1caa01`, speakers (Wayback, Sep 2025) `2b3c5752` |
| 2026 | 20 to 21 Oct 2026 | New York Marriott Marquis | SIA event page (Wayback) `2495ab2f`, speakers `d4d9398f`, agenda `a432fc40` |
| 2027 | 26 to 27 Oct 2027 | New York City | `69ff3570` (agenda page header) |

Details: 7 rows, Pending review. The SIA 2026 programme release answers 403 and has no Wayback copy (not saved). Speaker and agenda pages were saved as page text (Wayback raw copies for 2024 and 2025) because the reader drops names.

Our accounts (speakers and sponsors; all written kept):
- 2024: sponsors Convergint Technologies, Johnson Controls International plc (group), M.C. Dean, Securitas Technology (US) (`554d176a`); speakers Ann Fandozzi, CEO, and Eric Yunag, EVP (Convergint); Steve Jones, CEO (Allied Universal); George Oliver, Chairman and CEO (Johnson Controls); Dan Bresingham, CEO (Everon); Eric Dean, CTO, and Julaine Simmons, SVP (M.C. Dean) (`6d9b30eb`).
- 2025: sponsors Convergint, M.C. Dean (`fe1caa01`); speakers Ann Fandozzi, Eric Yunag, Mike Mathes, EVP (Convergint); Don Young, CEO (Everon); Carey Boethel, President, Allied Universal Technology Services (on Allied Universal); Eric Dean, Julaine Simmons (M.C. Dean) (`2b3c5752`).
- 2026: speakers Ann Fandozzi, Mike Mathes (SIA board chair, opening remarks), Eric Yunag (Convergint); Kevin Brooks, VP Engineering & Technology, Allied Universal Technology Services (existing contact); Todd Burner, CPO (Kastle Systems International); Jesse Nercessian, VP Global Products ACVS (Johnson Controls); Eric Dean (M.C. Dean) (`d4d9398f`).
- Partners: Genetec sponsor 2024, 2025, 2026 (2026: the keynote dinner "Sponsored by Genetec", `a432fc40`), Pierre Racz speaker 2024 and 2026, Christian Morin 2025, Jason de Souza 2026; Milestone Systems sponsor 2024 and 2025, Thomas Jensen, CEO, and Tim Palmquist speakers 2025.
- Dropped: "Triton Partners" (an investor, not Triton Security), "Premier Sponsor of ISC" (menu text, not Premier Security), the matcher's Securitas group and UK rows (the 2024 sponsor is Securitas Technology, the US account).

Agenda: 2026 read in full (agenda check set, 0 drone sessions): no session on the ten topics. "Executive Interview With Flock Safety's Sean Kay" is about licence plate recognition. 2024 and 2025 agendas not read (the releases list highlights only); no sessions loaded.

Competitors: Flock Safety (Sean Kay, SVP Sales, speaker 2026). Motorola Solutions, Verkada and Ambient AI spoke or sponsored (not drone competitors).

## 4. NRF Protect (National Retail Federation), series "NRF Protect" `f5e1e239` (already in the app; joined)

Retail loss prevention, fraud and enterprise risk show. No regional editions.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 4 to 6 Jun 2024 | Long Beach, Long Beach Convention Center | exhibitor list (Wayback, Apr 2024, saved as page text) `a61292e3`, agenda (Wayback) `fbab711c` |
| 2025 (new) | 23 to 25 Jun 2025 | Grapevine, Texas | NRF blog `9409439f`, exhibitor list (Wayback, 1 Jun 2025, "2025 Exhibitors") `e8201802` |
| 2026 (in app) | 8 to 10 Jun 2026 | Grapevine | recap `94ab6bfe`, agenda (Wayback, Aug 2026) `ad2fc0ce` |
| 2027 (in app) | 14 to 16 Jun 2027 | Tampa | in app before |

Details: 3 rows (2024 venue and organiser, 2026 website), Pending review.

Our accounts (exhibitors, booth numbers from the organiser's lists; written kept):
- 2024: Johnson Controls ("Johnson Controls - Security Products", 1328; group account), Pavion Corp. (1136), Prosegur Security (929), Protos Security (1037), Securitas Technology (1413); partner Genetec (1628).
- 2025: Andy Frain Services (1609), Everon (1009), Johnson Controls (1304), Pavion (1022), Prosegur Security (928), Protos Security (1301), Securitas Technology (317); partner Genetec (722).
- 2026: the exhibitor list is not archived (Wayback copies are error pages; the Map Your Show gallery is a script page). Vector Security's own NRF PROTECT 2026 page and the Genetec 2026 article (Loss Prevention Media) answer 403 with no Wayback copy; noted only.
- Not loaded: "ADT Commercial" (2024, 1421; ADT sold ADT Commercial, now Everon; not ADT Inc. and the 2024 list does not say Everon); "Vector Security Networks" (2024 1129, 2025 809; a Vector Security company with another name; owner to decide); "Deposita an Allied Universal Company" (2025, 727; a subsidiary's name); "Securitas Security Services USA, Inc." (not an account we hold); "CIS Security Solutions, Inc." (US, not CIS Security Ltd, GB); New York State Police (speaker and exhibitor; matched only "State Police" accounts in other countries).

Agenda (sessions kept; agenda checks 2024 and 2026, 0 drone sessions):
- 2024 ai_video_analytics: "Leveraging LPR and video technology to combat retail fraud and crime" (Exhibitor Big Ideas, 5 Jun; Retail Crime Consulting, Pilot Travel Centers, Ron Lawrence, Chief of Police, Costa Mesa PD).
- 2026 remote_monitoring: "Reinventing store engagement: A camera-driven, holistic approach to operational excellence" (Featured Session, 10 Jun; Guess?, Inc.).
- 2025: the archived agenda copy is partial (one body-worn camera session); no check set.

Competitors: Axon (2024 booth 1054, 2025 booth 101; Rachel Hall, Strategic Account Leader, speaker 2026), Flock Safety (2024 1247, 2025 117; 2026 exhibitor page on Map Your Show, Wayback). No drone maker or DJI reseller.

## 5. Security TWENTY (Professional Security Magazine), new series "Security TWENTY" `fbc4e6f7`

One-day regional roadshows (exhibition of suppliers plus short talks) in several UK and Irish cities each year, plus a two-day invite-only "Security TWENTY Special" (meet the buyer) at Twickenham. The cities are stops of one yearly series ("Security TWENTY 26", "ST26 Belfast"), not separately named shows, and the app holds one edition per series per year (the loaders add a same-year event to the same edition), so the series has one edition per year with the year only; the city dates are below. The Special could not be made a series of its own: the app joins its name to "Security TWENTY" (a fuzzy match of 0.6 or more), so it is noted here only.

| Edition | City stops (organiser's words) | Pages |
| --- | --- | --- |
| 2024 | Dublin 6 Feb (Crowne Plaza), Belfast 8 Feb (Crowne Plaza), Special Twickenham Stadium 12 to 13 Mar, Glasgow 16 Apr (Hilton), Special North Old Trafford 2 to 3 Jul, Manchester 4 Jul (Old Trafford, "Sizzler"), Birmingham 3 Sep (Edgbaston), London Heathrow 7 Nov (Radisson Red) | booklet PDF `ba218973`, ST24 Glasgow `524371b6` (Wayback) |
| 2025 | Belfast 4 Feb, Dublin 6 Feb, Glasgow (Cumbernauld) 14 May, Manchester 1 Jul, Birmingham 4 Sep, London Heathrow 6 Nov; a Special 2025 at Twickenham (gallery `6b06dfb3`; dates not stated) | `1eff82f3`, ST25 Glasgow `8d98b79d` (Wayback) |
| 2026 | Belfast 10 Feb (Crowne Plaza), Dublin 12 Feb (Crowne Plaza), Special Twickenham Stadium 17 to 18 Mar, Glasgow 13 May (Westerwood Hotel, Cumbernauld), Manchester 8 Jul (Old Trafford), London 5 Nov (Radisson RED, Heathrow) | home `11714abc`, `0ddc6080`, `0e54fe19`, `fc3d972a`, `7c6811cf`, `881c1750`, `313b04b6` (Wayback, Oct 2026) |

- 2027: no dates announced on the organiser's site.
- Detail loaded: organiser Professional Security Magazine (2026), Pending review. The website row was refused (only a Wayback copy of the home page was saved; the live site answers 403 to our fetch).
- Our accounts and partners: none. The 2026 exhibitor lists (Belfast, Dublin, Glasgow, Manchester, London) are manufacturers and distributors (Ajax, Dahua, Eagle Eye, Hikvision, IDIS, Uniview, Verkada, Motorola and others). Dropped: "Securitas Technology, part of Securitas Ireland" (ST26 Dublin; an Irish company we do not hold); "Carlisle at Spurs" (a news headline, not a presence). Kevin Hall (Openview) and Joe McKay (Wilson James) are quoted as guests of "the Special Event" on the ST26 Special page (`fc3d972a`); the year of their visit is not stated, so not loaded.
- Agenda: 2026 agenda check set "not published" (ST26 London: "No fixed agenda"; Innovation Stage talks are not listed). 2024 and 2025 programmes not found.
- Competitors: none seen.

## Priority partners checked by name

On every saved list, speaker page and programme: Genetec and Milestone Systems are loaded where found (SNG, NRF Protect). Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none found. No other partner (Dedrone, Hexagon, Avigilon, Drone Nerds, DJI) named on any saved page.

## Loader results (every dry run clean before writing; 0 skips on write)

- Events: 17 new editions (ESX 2024 to 2027, TMA Annual Meeting 2024 to 2027, Securing New Ground 2024 to 2027, NRF Protect 2024 and 2025, Security TWENTY 2024 to 2026), 4 new series; NRF Protect joined the existing series.
- Account presences: 21 (TMA 3 sponsors, SNG 6 sponsors, NRF Protect 12 exhibitors), written kept.
- Partner presences: 7 (Genetec 5, Milestone Systems 2).
- People: 29 new contacts, 5 linked; 45 appearances (speakers and panellists), written kept.
- Sessions: 16 with 25 speakers (ESX 8, TMA 6, NRF Protect 2). Topics: remote_monitoring 14, ai_video_analytics 7; no drone topic at any of these shows.
- Edition details: 30 (Pending review). Agenda checks: 8.
- Skips fixed in dry runs: the TMA 2024 registration page (reader dropped the event name; saved again as page text), website rows from pasted or Wayback pages (moved to live pages or dropped), the TMA 2026 agenda check (programme not read in full, so not set).
- Scratch scripts `scripts/research/_tmp_b5_*.mts` are read-only lookups.
