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

## 2. MTX (Milipol TechX), formerly Milipol Asia-Pacific (HTX, Civipol/GIE Milipol, Comexposium, TechX Ventures), new series "MTX (Milipol TechX)" `fcb016c3`

The 2024 show was named "Milipol Asia-Pacific & TechX Summit" (MAP-TXS); from 2026 it is "MTX (Milipol TechX)" ("Formerly known as Milipol Asia-Pacific", `a975ab99`). One series; the 2024 edition was added from MTX's own 2024 gallery page (`057b26ea`, "Milipol Asia-Pacific & TechX Summit 2024 | MTX"). Cadence biennial from "the biennial event comes under the auspices of the Ministry of Home Affairs, Singapore and the Ministry of the Interior of France" (`7169055d`). No 2025 or 2027 edition.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 3 to 5 Apr 2024 | Sands Expo & Convention Centre | HTX media release `7169055d` ("that will take place from 3 to 5 April 2024 at Sands Expo & Convention Centre, Singapore"; organisers "Co-organised by Singapore’s HTX, GIE Milipol, and Comexposium Singapore"); HTX opening day `8de91d72`; HTX highlights `eac23014`; HTX TechX Summit 2024 page `dd93cc4f` (307 exhibitors) |
| 2026 (new) | 28 to 30 Apr 2026 | Sands Expo & Convention Centre | Milipol newsroom `a975ab99` (programme session titles); HTX `201c599e` (260 exhibitors), `28bb398c` (closing, 21,000 visitors); speakers (Wayback) `c67f35f1`; highlights `caf62ba8` |
| 2028 (new) | 5 to 7 Apr 2028 | (Sands Expo, on `mtx.sg/milipol-network`, not saved) | `3db72267` ("MTX returns on 5 - 7 April 2028") |

- Details loaded (Pending review): dates for all three, venue 2024 and 2026, organiser 2024, website 2028.
- Our accounts: 2024 Ministry of the Interior (FR): Gérald Darmanin, "France’s Minister of the Interior and Overseas France", speaker at the launch ("also attended the event and delivered remarks", `7169055d`); National Gendarmerie (FR): Patrick Perrot, "Gendarmerie Nationale AI Coordinator and AI Counsellor, Homeland Ministry in the Cyberspace", panellist "Battling Cyber Crimes and Scams" (`eac23014`). Both new contacts, not verified. Not loaded: Johann Saathoff (Germany's Federal Ministry of the Interior and Community; the matcher found only the Austrian ministry, a namesake). No SSP account; Certis (Ng Tian Beng, speaker 2026) is not an account we hold.
- Our partners: none proven. The 2026 exhibitor listing (`mtx.sg/exhibitors-listing`) loads from the Gevme platform; the live page is unpublished and the Wayback copy holds the page shell only. No 2024 exhibitor list is archived (milipolasiapacific.com has none). Searches for Genetec, Milestone and DJI at MTX found nothing.
- Agenda: 2026 main programme (8 session titles on 28 to 30 April: emerging threats, innovation, future operations, "Next-Gen Response: Integrating AI and Robotics into Public Safety", digital trust, AI transparency, Crisis Leadership Forum, HEARTS roundtable): no drone session; agenda check set (published, 0). 2024: the conference theme was AI; no full programme saved, no agenda check. HTX showed drone and counter-UAS exhibits in 2024 ("Enhancing Public Safety with Drones", "Countermeasures for Unmanned Aerial Systems", `dd93cc4f`) and the Flyer 2.0 UAV in 2026 (`201c599e`): exhibits, not sessions. 2028: not published.
- Competitors and drone firms: Swissdrones (named among 2024 participants, `7169055d`). No Skydio, BRINC, Flock, Axon or DJI reseller seen.

## 3. Milipol India (Inter Ads Exhibition and Comexposium), new series "Milipol India" `93fa87e8`

Launched 2023, biennial: "The event was launched in 2023 and takes place every two years in New Delhi." (`835c97f0`, cadence set). No 2024 or 2026 edition.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2025 (2nd; new) | 23 to 25 Apr 2025 | IICC Dwarka (Yashobhoomi), New Delhi | Wayback home 18 Feb 2025 `131b16de` ("23-25 April 2025", "IICC Dwarka, New Delhi, India"); exhibitor list 2025 rendered `f4a317a9` (86 names); Conference Programme 2025 `46ab981a`; opening release `f3012dff` |
| 2027 (3rd; new) | 16 to 18 Mar 2027 | Hall 3, Bharat Mandapam, Pragati Maidan | `88655ed5`, `835c97f0` (rendered saves; the plain saves `aa2a06b3`, `1431c768` dropped the dates and are not used) |

- The MTX network page gives Milipol India as "15 – 17 April 2027"; the organiser's own site says 16 to 18 March 2027, which was loaded.
- Our accounts: 2025 GIGN (Gendarmerie Intervention Group) (FR), delegation: "Colonel Yannick VIDAL, Chief of Staff for Operations from the French National Gendarmerie Intervention Group (GIGN)" at the opening (`f3012dff`); Yannick Vidal new contact, attendee. The programme also lists an unnamed "GIGN Official, French Embassy" on two panels (not loaded: no name). No SSP account: "AP Securitas Pvt. Ltd." (speaker Anil Puri) is an Indian company, not Securitas AB.
- Our partners: none on the 2025 exhibitor list.
- Agenda 2025 (agenda check: published, 1 drone session): drones, public_safety_drones "Special Surveillance and Incident Response" (Technical Session 2, 23 Apr; the title names "Drone Surveillance"; 7 panellists incl. Airports Authority of India and Indian Police Foundation); perimeter_critical_infrastructure "Enhancing Border Security through Smart Surveillance and Infrastructure" (Session 3) and "Securing Critical Infrastructure through Innovation, Intelligence and Preparedness" (Session 4, 24 Apr). The organiser's article "Aerial Sovereignty" (`876ade1e`) says C-UAS was discussed across the 2025 sessions but names no session. 2027: not published.
- Drone firms on the 2025 list: Garuda Aerospace, Optiemus Unmanned Systems, Aeroscan Technology, Drones World (media). No Skydio, BRINC, Flock, Axon or DJI reseller.

## 4. Sikringskonferansen (Forsvarsbygg, Nasjonalt kompetansesenter for sikring av bygg, NKSB), new series "Sikringskonferansen" `ae4b72da`

Annual conference on physical protective security of buildings, Oslo kongressenter. Cadence set annual from the editions (2025, 2026, 2027). No exhibition: no exhibitor or sponsor list on any page.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 | not proven | | The organiser's 2024 page is not on the live site and the Wayback Machine has no capture between July 2024 (still the 2023 page) and May 2025. A Forsvarsbygg LinkedIn post gives "22.-23. oktober" 2024 (LinkedIn: not collected; flagged in manual-sources). Not loaded. |
| 2025 (new) | 21 to 22 Oct 2025 | Oslo kongressenter | Wayback copy 15 Oct 2025, saved as page text `219027bf` (the plain save `ef065817` dropped the talk titles) |
| 2026 (new) | 20 to 21 Oct 2026 | Oslo kongressenter, Youngs gate 21 | page text `9f900d9d` (the plain saves `44091390`, `e217b59f` dropped the titles) |
| 2027 (new) | 19 to 20 Oct 2027 | Oslo kongressenter | `ece8a323` ("Dato: 19. og 20. oktober 2027") |

- Dates for 2025 and 2026 set with set-edition-dates (the pages give "Dato: 21. og 22. oktober" without a year; the year is in the page title). Details (Pending review): venue all three, organiser 2025 and 2026, website 2026 and 2027.
- Our accounts (all presences and appearances kept):
  - 2025: Norwegian Armed Forces: Eirik Kristoffersen, "forsvarssjef", speaker "Trygghet i usikre tider" (new contact), and presenter ("Risikovurdering – enkle verktøy og kompetanseheving v/ Truls Hoel, Forsvarets sikkerhetsavdeling"); Norwegian Police Security Service (PST): Inga Bejer Engh, "assisterende sjef PST", speaker "Trusselen fra statlige aktører i Norge" (new contact); Norwegian Police Shared Services (PFT): presenter ("Fra analyse til gjennomføring - effektiv fysisk sikring i Politiet v/ Åsmund Brokke, Politiets fellestjenester"); Norwegian Directorate for Civil Protection (DSB): presenter ("Ny tid for dekning v/ Ståle Skudal"). Brokke, Hoel and Skudal have no job title on the page, so no contact was made.
  - 2026: Norwegian Water Resources and Energy Directorate (NVE): presenter (Morten Groven, "Beskyttelsesevne går foran forsyningsevne ... i kraftforsyningen").
  - Not loaded: Forsvarsminister Tore O. Sandvik (no Norwegian Ministry of Defence account), FFI, NSM, Statens vegvesen, Drammen Havn (not accounts we hold; Drammen Municipality is not the port company).
- Partners and SSP accounts: none (a public-sector conference with no exhibition).
- Agenda (agenda checks: 2025 published, 1 drone session; 2026 published, 2; 2027 not published):
  - 2025 drones: "Når dronekrigen ankommer byen" (Sigurd Løvland Harsheim, Hærens våpenskole; linked to Norwegian Armed Forces), 22 Oct.
  - 2026 drones, counter_drone: "Når lys blir effekt: Laserens rolle i dronebekjempelse" (Espen Lippert, FFI), 20 Oct; drones, perimeter_critical_infrastructure: "Nærfelteksplosjoner fra droner – utfordringer for dimensjonering av beskyttelsestiltak" (Jonas Rudshaug, NKSB), 20 Oct.
  - 2026 perimeter_critical_infrastructure: "Beskyttelsesevne går foran forsyningsevne ..." (Morten Groven, NVE; linked to NVE), "Smart Maritime And Underwater Guardian (SMAUG-prosjektet)" (Morten Hansen, Drammen Havn), "Teknologi for sikring av kritisk infrastruktur" (Arne Johan Hestnes, KONGSBERG), "Surveillance of Critical Maritime Infrastructure" (Pål Didrik Andersen, KONGSBERG), 21 Oct.
- Competitors: none named.

## 5. Sikkerhedsdagen (SikkerhedsBranchen with Vagt- og SikkerhedsIndustrien, VSI, in Dansk Industri), new series "Sikkerhedsdagen" `a6bd69ae`

One-day conference of the Danish security industry, Industriens Hus, Copenhagen. Annual: "Hvert år er SikkerhedsBranchen i samarbejde med Vagt- og Sikkerhedsindustrien vært for Sikkerhedsdagen." (`c6c07ac9`, cadence set). No exhibition.

| Edition | Date | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 13 Nov 2024 | Industriens Hus ved Rådhuspladsen | SikkerhedsBranchen page, Wayback 22 Jan 2025 `f57410c3` (full programme) |
| 2025 (new) | 4 Nov 2025 | Industriens Hus | SikkerhedsBranchen page, Wayback 29 Oct 2025 `f23ab2d3` (speaker line-up only); announcement 26 Sep 2025 `c142ba92` |
| 2026 (new) | 10 Nov 2026 | Industriens Hus, H.C. Andersens Boulevard 18 | SikkerhedsBranchen `c6c07ac9`, DI `d55923f9` (full programme) |
| 2027 | not announced | | No page names a 2027 date. |

- Details (Pending review): venue 2024, 2025; organiser all three; website 2026; dates 2025, 2026 (detail rows) and 2024 (set-edition-dates, the page gives "onsdag 13. november" without a year).
- Our accounts (kept):
  - 2024: Greater Copenhagen Fire Department: Jacob Vedsted Andersen, "beredskabsdirektør i Hovedstadens Beredskab", speaker (new contact, not verified).
  - 2025: Danish Agency for Civil Security: presenter ("Christian Niebuhr fra Styrelsen for Samfundssikkerhed"; no title, so no contact).
  - 2026: Port of Aarhus: Poul Pedersen, "Port Security Manager", panellist "Behov og udfordringer for de kritiske enheder" (new contact, verified).
  - Not loaded: G4S Denmark (Ole Knudsen, "direktør i G4S"; we hold G4S only in BE and GB), Falck A/S (Kim Holst), Energinet, Danske Bank, the minister Torsten Schack Pedersen (no ministry account): flagged in manual-sources where relevant.
- Our partners: 2026 Milestone Systems, presenter, Kamal Nasrollahi ("Director of Research ved Milestone Systems"), speaker "AI i TV-overvågning" (new contact).
- Agenda (agenda checks: 2024 published, 0 drone sessions; 2025 speaker list only, 0; 2026 published, 1):
  - 2026 drones: "Hvordan ser udviklingen ud inden for droner? Og hvad kan vi forvente?" (Kasper Bække, WeFly); ai_video_analytics: "AI i TV-overvågning" (Kamal Nasrollahi, Milestone Systems); perimeter_critical_infrastructure: "Behov og udfordringer for de kritiske enheder" (Aarhus Havn, Danske Bank, Energinet).
  - 2024: preparedness talks only (Hovedstadens Beredskab, Beredskabsforbundet, Falck, Dansk Standard); no session on the ten topics.
- Competitors: none named. WeFly (Danish drone company, speaker 2026) is not a partner; the page does not say which drones it sells.

## Priority partners

Checked by name on every saved list and programme: Genetec (Milipol Qatar 2024, 2026) and Milestone Systems (Milipol Qatar 2026, Sikkerhedsdagen 2026) loaded; Fusion Integrated Solutions loaded for Milipol Qatar 2024 (2026 already in the app). Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems: not found. DJI: on no saved page by name.

## Competitors seen (notes only)

- Axon: Milipol Qatar 2024 ("AXON PUBLIC SAFETY", floor plan) and 2026 (D 055).
- Drone and counter-drone firms: Milipol Qatar 2026 DELAIR, CERBAIR, Robin Radar Systems, Cambridge Aerospace, AeriaOne, Barzan Holdings; MTX 2024 Swissdrones; Milipol India 2025 Garuda Aerospace, Optiemus Unmanned Systems, Aeroscan Technology. No Skydio, BRINC, Flock Safety or DJI reseller named.

## Loader results (every dry run fixed before writing; 0 skips at write)

- New series 4: MTX (Milipol TechX), Milipol India, Sikringskonferansen, Sikkerhedsdagen. New editions 11 (MTX 2024, 2026, 2028; Milipol India 2025, 2027; Sikringskonferansen 2025, 2026, 2027; Sikkerhedsdagen 2024, 2025, 2026). Milipol Qatar 2024 and 2028 dated.
- Edition details 44 (Pending review); dates set with set-edition-dates 3; cadence 4 series; agenda checks 13.
- Account presences 6 and appearances 8, all kept: Gendarmerie Air Forces Command, GIGN, Ministry of the Interior (FR), National Gendarmerie, Norwegian Armed Forces, PST, PFT, DSB, NVE, Greater Copenhagen Fire Department, Danish Agency for Civil Security, Port of Aarhus. New contacts 8.
- Partner presences 5 (Genetec 2, Milestone 2 incl. the Sikkerhedsdagen presenter row, Fusion 1), 1 partner contact (Kamal Nasrollahi).
- Sessions 18 with 32 speakers; all ten topics accepted (S-local-110 topics included).
- Dry-run fixes: an organiser value that differed from the page by one comma (MTX), date rows whose words carry no year (moved to set-edition-dates), a website row on a pasted-text page (moved to the web page), a venue row whose words were not on the DI page (dropped), verified flags set to false for pages older than 12 months.

## Searches

Local Firecrawl web search: `search-01.txt` to `search-09.txt`, 38 queries. No WebSearch. Wayback capture index used for Milipol Qatar 2024 PDFs and seminar page, the MTX site, Milipol India 2025, Sikringskonferansen 2025 and Sikkerhedsdagen 2024 and 2025. The Milipol Qatar 2026 list came from the organiser's catalogue data feed (hubj2c getSettings), saved as page text. Research helper scripts: `scripts/research/_tmp_b12_q.mts` (read app state), `_tmp_b12_acc.mts` (account lookup), `_tmp_b12_feeds.mts` (feed list); `pdf-save.mts` gained `PDF_RAW=1`.

## Progress log

- Batch started; app state read.
- Milipol Qatar done. MTX and Milipol India done (new series). Sikringskonferansen done (new series). Sikkerhedsdagen done (new series). Batch complete.
- Milipol Qatar: Tooling: `pdf-save.mts` got `PDF_RAW=1` (text order, no -layout) so stand names on a floor plan stay on one line.
