# Major events batch 7, 23 Nov 2026

Series: IACP Annual Conference and Exposition, IACP Technology Conference (IACP), APCO Annual Conference & Expo (APCO International), FDIC International (Clarion Events), Fire-Rescue International (IAFC). Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Since 23 Nov the loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`.

## In the app before this batch (read 23 Nov 2026)

- International Association of Chiefs of Police (IACP) Conference (US, annual) `dfd9f654`:
  - 2024 (18 to 23 Oct 2024, Boston; 15 account rows, mostly European police speakers).
  - 2025 (18 to 21 Oct 2025, Denver; 19 account rows; partners Genetec, Milestone Systems, Hexagon exhibitors).
  - 2026 (24 to 27 Oct 2026, Orlando; edition address is a vachiefs.org page; 3 attendee rows; partners Genetec, Milestone Systems, Multicopter Warehouse, Volatus Aerospace; 6 drone sessions; agenda check says "not published", which the 6 sessions contradict).
  - 2027 (9 to 12 Oct 2027, Philadelphia, Pennsylvania Convention Center; Genetec delegation row).
- APCO Canada (CA) exists; it is a different show. No series for IACP Technology Conference, APCO International's annual conference, FDIC International or Fire-Rescue International.

(Progress notes below are written as the work goes.)

## Findings while researching (written as the work went)

- **No US police or fire department is an account in the app.** All 76 US accounts in `v_dfr_account_profile` are private security firms, partners or resellers (Tier 3 or no tier); the 1,197 Tier 1-2 DFR accounts are outside the US. So the US agencies on these programmes (Chula Vista, Fort Collins, Orlando, Oklahoma City, Brookhaven and others) cannot be linked; they stay as speaker organisations on the sessions. The DFR accounts present are European police speakers at IACP.
- `match-event-lists.mts` never matches **DJI**: its terms need 4 or more characters, so "dji" is dropped. DJI was checked by hand on every list.
- Map Your Show lists show 232 rows per page load and our Firecrawl render cannot click "Load More Results" (the local Firecrawl has no actions engine). The full lists were read in Chrome (IACP 2026: 662 exhibitors; IACP 2027: 590; FDIC 2026: 950; FDIC 2027: 751) only to find candidates; each candidate's own exhibitor page on Map Your Show was then saved with `save-rendered-picks.mts` and is the evidence. FDIC 2025's Map Your Show list is now empty (the show is closed) and no archived copy has the list.
- eventscribe (IACP and FRI programmes) answers our fetch and Firecrawl with a Cloudflare block (`f7173947` is that block page, not evidence). The IACP 2024 and 2025 full schedules were saved from the Wayback Machine (`ecbb0435`, `e537a450`): titles, days and times only, no speakers. The IACP 2026 programme is the IACP's own PDF (`37a02ea6`, saved earlier).
- APCO's session pages (apco2025.org, apco2026.org) and the Conference Harvester floor plans are script pages: our saves hold only the page frame (`e13bb527`, `24f9e5e2`, `a21ef74d`, `7c62c2bf`, `c925f351`, `b09abbad`, `cebf3a83`, `fc2ce975`, `ea73d621` are not evidence), and Chrome is not allowed on apco2025.org.

## 1. IACP Annual Conference and Exposition (IACP), series "International Association of Chiefs of Police (IACP) Conference" (joined, not duplicated)

| Edition | Dates (in the app) | City | Pages |
| --- | --- | --- | --- |
| 2024 | 18 to 23 Oct 2024 (left as it was; the 2024 schedule runs Thursday 17 to Tuesday 22 October, so the owner may want to check it) | Boston | exhibitor list PDF `9c21542f` (Police Chief, "Updated as of July 15, 2024"), schedule `ecbb0435` |
| 2025 | 18 to 21 Oct 2025 | Denver | exhibitor list PDF `1e5fd520`, schedule `e537a450` |
| 2026 | 24 to 27 Oct 2026 | Orlando | programme PDF `37a02ea6`, exhibitors (Chrome, 662) and `6f412e8f` |
| 2027 | 9 to 12 Oct 2027 | Philadelphia | `d85d7acd`, `d6079b5d`, exhibitors (Chrome, 590 so far) |

- Cadence: "The IACP Annual Conference and Exposition is the largest and most important law enforcement event of the year" was already set as annual (unchanged).
- Partners (new rows, kept): 2024 Genetec (1540), Dedrone ("Dedrone Holdings, Inc.", 1500), Hexagon ("Hexagon and Leica Geosystems", 2374); 2025 DJI ("DJI Creative Studio, LLC"); 2026 Milestone Systems exhibitor (`6f412e8f`, was only a presenter row); 2027 Genetec (`e7e55300`) and Milestone Systems (`6c7de827`). Already in the app: 2025 Genetec, Milestone, Hexagon; 2026 Genetec, Multicopter Warehouse, Volatus Aerospace.
- Accounts (2026 programme, appearances kept): Oscar Wijsman, Netherlands Police (speaker "Live by the Sword, Die by the Sword: Police and Criminal Use of AI"; panellist "The Double-Edged Sword of AI in Policing"); Jon Boutcher, Chief Constable, Police Service of Northern Ireland (Leadership session on Northern Ireland); Shawna Coxon, An Garda Síochána ("The Saga Continues: … AI Law and Regulation"). Not loaded: Peter Slort (National Police of the Netherlands) and Maureen Mack (Hexagon Safety and Infrastructure), no job title on the page (manual sources). No SSP account on any IACP list ("Federal Signal", "Securitas" and similar hits were namesakes).
- Agenda (sessions kept; checks set):
  - 2024 (3, titles only): "Drones and the Fourth Amendment" (20 Oct); "Elevating Law Enforcement Response: The Impact of Drone as First Responder Programs" (21 Oct); "Integration of RTCCs with DFR and 9-1-1 centers" (22 Oct).
  - 2025 (7, titles only): Paris 2024 drone threat (counter_drone); crewed and uncrewed aircraft in joint operations; "Smarter Response, Safer Communities with Drone as First Responder"; "Don't Let Them Go In Blind: Evolving Drone as First Responder…"; "A Chief's Guide to DFR"; **"Launching a Drone as First Responder Program with DJI Dock"** (19 Oct, docked_drones); "Maximizing the Impact of DJI Enterprise Drones in the Field".
  - 2026: 6 drone sessions were already in the app (counter-UAS, DFR panels with BRINC and Skydio's CEO as moderator, Fort Collins, Orlando, Jefferson Parish, Frederick PD); added "The Human and The Machine: Artificial Intelligence and Public Safety" (managing unmanned aerial systems; Chula Vista PD's Roxana Kennedy among 6 panellists). The 2026 check said "not published"; now published, 7.
  - RTCC sessions on all three programmes were not loaded: their words do not name video monitoring or analytics.
- Competitors: 2024 Axon (531, 539, 928), BRINC (1745), Flock Safety (513), Skydio (2565); 2025 Axon, BRINC, Flock Safety, Skydio, DroneSense; 2026 Axon, BRINC, Flock, Skydio, DroneShield (BRINC and Skydio also on DFR panels); 2027 Axon, BRINC, Flock Safety, Skydio, Paladin Drones, Performance Drone Works. DJI is on the 2025 list only.

## 2. IACP Technology Conference (IACP), new series "IACP Technology Conference"

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2024 | 21 to 23 May 2024 | Charlotte, Charlotte Convention Center | `05456334` (Wayback theiacp.org), programme `dfbc2a2f` |
| 2025 | 5 to 7 May 2025 | Indianapolis | `856ed118` (Wayback theiacp.org, "will be held May 5-7"), programme `7bc97f66`. The Police Chief recap (`7c43c2a0`) says "March 5–7"; the organiser's page and programme say May. |
| 2026 | 19 to 21 May 2026 | Fort Worth | `62d04a73` (IACP's Law Enforcement Cyber Center), recorded sessions `148b82f3` |
| 2027 | 3 to 5 May 2027 | Charlotte | `1e18e169` (Tech_2027_FAQ.pdf) |

- Cadence annual from the editions. Website and venue details Pending review.
- Accounts: **Flying Lion (SSP, US)**: Barry Brennan spoke in "7 Steps to Launch a Successful Drone as First Responders (DFR) Program" (23 May 2024, with Brookhaven PD and Motorola Solutions); presence "presenter" (kept) and the speaker row linked to the account. No other account or partner named on the three programmes. Exhibitor lists: none readable (Map Your Show sites closed).
- Agenda: 2024 2 drone sessions (OKCPD patrol-led drone model; 7 Steps DFR); 2025 3 (Asheville PD drones after Hurricane Helene; ATAK and drone detection, counter_drone; emerging technologies incl. drones); 2026 1 seen ("Drone as First Responder Programs: Evaluating Challenges and Opportunities"; the full programme PDF answers HTTP 520); 2027 not published (call for proposals lists UAS and counter-UAS).
- Competitors: Flock Safety ran RTCC and "Flock Nova" sessions (2024, 2025); Motorola Solutions co-presented the 2024 DFR session.

## 3. APCO Annual Conference & Expo (APCO International), new series "APCO International’s Annual Conference & Expo"

| Edition | Dates | City | Pages |
| --- | --- | --- | --- |
| 2024 | year only (the schedule `81b0cf59` runs Saturday 3 to Wednesday 7 Aug 2024; no stated range) | Orlando, Orange County Convention Center | `e6cf8378`, `19d3ecbd` |
| 2025 | 27 to 30 Jul 2025 | Baltimore | `ce79f080` |
| 2026 | 2 to 5 Aug 2026 | San Antonio, Henry B. González Convention Center | `c95d6038`, `ea73d621` |
| 2027 | 25 to 28 Jul 2027 | Anaheim | `69f566ba` |

- The series name is the page's own words; the list's "APCO Annual Conference & Expo" is not written on any saved page. Cadence annual ("The APCO International annual conference …").
- Who and agenda: not proven. Exhibitor floor plans and session pages are script pages (manual sources). No agenda check set (not read).

## 4. FDIC International (Clarion Events), new series "FDIC"

| Edition | Dates | Pages |
| --- | --- | --- |
| 2024 | year only (Wayback fdic.com, "Best Firefighter Conference of 2024", `c0412545`) | no organiser page with 2024 dates |
| 2025 | 7 to 12 Apr 2025, Indianapolis | `8326758d` (Map Your Show header) |
| 2026 | 20 to 25 Apr 2026, Indianapolis | `4e0d261a`; website `5726977c` |
| 2027 | 12 to 17 Apr 2027, Indianapolis | `a65f3137` |

- **Series name "FDIC", not "FDIC International":** the loader would join "FDIC International" to the existing series "ISAF International" (fuzzy score 0.61). The owner may rename it.
- Partners (kept): DJI 2026 ("DJI Creative Studio LLC", enterprise.dji.com, `26863ef5`); Ohio Drone Repair 2026 (`fb91e7b2`) and 2027 (`bf30a6e9`); Unitree 2026 ("Unitree Robotics", `43cf854e`). Held: Seiler Public Safety 2026 and 2027 (website seilergeo.com, our partner row has seilerinst.com).
- Accounts (kept): Johnson Controls International plc (group) exhibitor 2026 and 2027 ("Johnson Controls-ANSUL and CHEMGUARD", `27bc6fce`, `d67db839`). No other SSP or DFR account (no fire service is an account in the app).
- Agenda: 2026 session list (705 titles read in Chrome; saved part `1cdc71db`): no drone session; one sponsored session on firefighting robotics (not a listed topic). 2025 session list is empty now; 2027 not out.
- Competitors and resellers: 2026 Skydio, Flock Safety, Frontier Precision Unmanned (DJI dealer, not our partner), Blue Skies Drones, Public Safety UAS; 2027 Skydio, BRINC Drones, Frontier Precision Unmanned, Blue Skies Drones. Booth numbers are not on the saved exhibitor pages.

## 5. Fire-Rescue International (IAFC), new series "Fire-Rescue International"

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 | 14 to 16 Aug 2024 | Dallas, Kay Bailey Hutchison Convention Center | `05210bb2` (IAFC's eventscribe home, Wayback) |
| 2025 | 13 to 15 Aug 2025 | Orlando, Orange County Convention Center | `f4c8013a` (IAFC iChiefs magazine, Fall 2024) |
| 2026 | year only | Kansas City | `76038d26` (IAFC news, 14 Aug 2026 "during the annual Fire-Rescue International Conference"); 12 to 14 Aug only on Cloudflare-blocked pages |
| 2027 | 18 to 20 Aug 2027 | Anaheim | `3c5c9533` (iafc.org/fri) |

- Cadence annual ("Each summer, thousands … come to FRI"). The FRI 2026 page announces a new Discovery Stage (`45ecf31a`).
- Agenda: 2024 1 drone session, "ELEC-707: Use of Drones in Fire Service" (16 Aug 2024, Leadership Symposium Series; speaker names are not on the archived page); 2027 not published; 2025 and 2026 not read (Cloudflare).
- Who: no exhibitor or speaker list readable; no account or partner proven. No competitor seen.

## Priority partners

Checked by name on every readable list (IACP 2024 to 2027, FDIC 2026 and 2027, the programmes): Genetec and Milestone Systems loaded above; Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems and Fusion Integrated Solutions: none found.

## Loader results

All dry runs clean before writing; every write had 0 skips.
- Events: 4 new series (IACP Technology Conference, APCO International’s Annual Conference & Expo, FDIC, Fire-Rescue International), 16 new editions (`b7-events-write.txt`, `b7-editions-write.txt`, plus 3 APCO editions from `b7-details-write.txt`); APCO 2025 to 2027 dates and cities set (`b7-apco-dates-write.txt`; create_edition had copied "Orlando" from the series).
- Edition details: 17 (Pending review).
- Partner presences (kept): 12 (Genetec 2, Dedrone 1, Hexagon 1, Milestone Systems 2, DJI 2, Ohio Drone Repair 2, Unitree 1).
- Account presences (kept): Johnson Controls 2, Flying Lion 1. Appearances (kept): 4 (Wijsman 2, Boutcher, Coxon).
- Sessions: 18 with 21 speakers (1 linked to Flying Lion). Cadence 4 set (IACP unchanged); agenda checks 10.

## Pages saved that are not evidence

`a10e7835`, `909f46b2`, `addb09ef` (empty theiacpconference.org Wayback saves), `f7173947` (Cloudflare block), `7dc3c11e`, `7c5c9c30`, `a26ef3d0` (empty), `728927ab`, `a019335d` (first 232 rows of the IACP 2026 list only; used for prescreen), the APCO script-page frames listed above.

## Searches

Local Firecrawl web search: `search-01.txt` to `search-09.txt`, about 30 queries. No WebSearch. Wayback capture index used for theiacp.org, eventscribe, fdic.com and iafc.org.
