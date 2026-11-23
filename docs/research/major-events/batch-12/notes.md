# Major events batch 12, 23 Nov 2026

Series: Milipol Qatar, Milipol TechX (MTX), Milipol India, Sikringskonferansen (NO), Sikkerhedsdagen (DK). Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Since 23 Nov the loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt`.

## In the app before this batch (read 23 Nov 2026)

- Milipol Qatar (QA, biennial) `57abfd20`: 2024 (no dates; website only), 2026 (20 to 22 Oct 2026, DECC; organiser Ministry of Interior of the State of Qatar; Fusion Integrated Solutions sponsor and exhibitor; Cyprus Ministry of Justice and Public Order delegation; 2 attendee appearances Pending review), 2028 (no dates; website only).
- Milipol (Paris) `c728bdeb` and Milipol Forum `f35925fe` (done in batch 3).
- No series for Milipol TechX / Milipol Asia-Pacific, Milipol India, Sikringskonferansen or Sikkerhedsdagen.

## 1. Milipol Qatar (Ministry of Interior of the State of Qatar with Comexposium, Milipol network), series "Milipol Qatar" `57abfd20` (in the app)

Biennial ("welcomes security professionals every 2 years", `3b0c9f0f`; cadence already biennial). No 2025 or 2027 edition.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (15th; dated now) | 29 to 31 Oct 2024 | Doha Exhibition and Convention Centre (DECC) | organiser release PDF (Wayback) `9ed29b45` ("from October 29-31, 2024, at the Doha Exhibition and Convention Centre"); recap PDF `b60eef99` (255 exhibitors, 14,500 visitors); floor plan PDF `79a6f8eb` (Wayback, file "Milipol-Qatar-floor-plan-2024.pdf"; the text gives no year, the year is in the file name); AI conference programme PDF `e5652118`; seminar programme (Wayback, 6 Nov 2024) `3b0c9f0f` |
| 2026 (16th; in app) | 20 to 22 Oct 2026 | DECC | exhibitor list from the organiser's catalogue data (hubj2c getSettings, 266 exhibitors, saved as page text) `53638004`; seminar programme `62ef89ce`; closing release `468d6515` (270 exhibitors, 16,000 visitors) |
| 2028 (17th; dated now) | 31 Oct to 2 Nov 2028 | not stated | `468d6515` ("He confirmed that the next edition will be held from 31 October to 2 November 2028.") |

- Details loaded (Pending review): 2024 venue and organiser ("organized by the Ministry of Interior of the State of Qatar in partnership with Comexposium Security"), dates 2024 and 2028.
- Our partners:
  - 2024: Fusion Integrated Solutions (floor plan, "FUSION INTEGRATED SOLUTIONS"; the plan shows the name twice, stand numbers are not tied to names in the text, so no booth); Genetec (floor plan, "GENETEC"; next to C027/C029, booth not set).
  - 2026: Genetec ("Genetec Inc | CANADA | Stand D 002"), Milestone Systems ("Milestone systems A/S | UNITED ARAB EMIRATES | Stand C 029"; a second row "Milestone systems" at D 002 is the same partner); Fusion Integrated Solutions (sponsor and exhibitor already in the app; the list shows "Fusion Integrated Solutions - Fusion Q Technology | QATAR | Stand H 042"; not loaded twice). AISC: not on any Milipol Qatar page.
- Our accounts: 2024 Gendarmerie Air Forces Command (FR): Colonel Eric Espinal, "French National Gendarmerie Air Forces Deputy Commander", speaker "A homeland security military Air Force, for what purpose?" (29 Oct 2024, track "How to Secure Ports, Airports and Borders?", `3b0c9f0f`; new contact, not verified). No SSP account on the 2024 floor plan or the 2026 list. Already in the app: Cyprus Ministry of Justice and Public Order delegation 2026.
- Matcher noise dropped: CIS, ISS, Signal, High Security, Shield Security ("SAFE SHIELD SECURITY SOLUTIONS", a Qatari firm), Civil Defence (Qatar's), Ministry of Defence/Interior (Qatar's), Rome, Belgian Federal Police (the page says Australian Federal Police; not an account we hold), Siena (a Lebanese consultancy).
- Agenda (agenda checks set: 2024 published, 1 drone session; 2026 published, 0; 2028 not published):
  - 2024 drones, drone_autonomy, ai_video_analytics: "Weapon Detection Using AI Integrated Autonomous Drones" (Prof. Dr. Jonghyuk Kim, Naif Arab University for Security Sciences), AI conference, 29 Oct `e5652118`.
  - 2024 perimeter_critical_infrastructure: "Strategies for Enhancing Cyber Security in Criticial Infrastructure" (National Cyber Security Agency), 31 Oct `3b0c9f0f`.
  - 2026 ai_video_analytics, perimeter_critical_infrastructure: "From Surveillance to Intelligence: AI- Enabled Integrated Security for Smart Borders and Critical Infrastructures" (Syed Khadaruddin Ahmed, Red Sea Global), 20 Oct; perimeter_critical_infrastructure: "Sovereign AI Security Mesh ..." (Radhakrishnan Mahalingam, PAIU), 20 Oct; "Resilient Infrastructure in the Face of Hybrid and Emerging Threats" (Corey Deng, Huawei), 21 Oct `62ef89ce`.
  - Not used: the 2026 Doha International Conference on AI & Security agenda (dohaais.com) lists speakers without talk titles next to template text ("Sam Altman, CEO of OpenAI"), so it is not evidence.
- Competitors and others: Axon (2024 "AXON PUBLIC SAFETY" on the floor plan; 2026 "Axon | NETHERLANDS | Stand D 055"); drone and counter-drone firms 2026: DELAIR (K 048), CERBAIR (K 046), Robin Radar Systems (F 006), Cambridge Aerospace, AeriaOne, AerVision Technologies, Barzan Holdings (drones); Motorola Solutions (2024 "MOTOROLA SOLUTIONS UK", 2026 "Motorola Solutions – Qatar Branch", D 002). No Skydio, BRINC, Flock Safety or DJI reseller by name. FlytBase exhibited 2026 (H 042, the Fusion stand): ours, not recorded.
- Not proven: a 2024 exhibitor list with stands tied to names (the 2024 catalogue is not archived; the Sitecore list at milipolqatar.com loads 48 names at a time behind Cloudflare).
- Loader results: 6 details, 2024 and 2028 dated; 4 partner presences (Genetec 2024, 2026; Milestone 2026; Fusion 2024); 1 new contact and appearance; 5 sessions, 6 speakers; 3 agenda checks. 0 skips.

## Progress log

- Batch started; app state read.
- Milipol Qatar done. Tooling: `pdf-save.mts` got `PDF_RAW=1` (text order, no -layout) so stand names on a floor plan stay on one line.
