# Canada events pass, 24 Nov 2026

Owner's request (24 Nov 2026), ahead of the batch queue, from a meeting note about GardaWorld: "we need joint marketing in Security Canada Central 2027 (October 20–21, 2027 | Toronto). Garda is a sponsor here, we can easily get joint speaking slot." and "Joint booth in ITS Canada 2027 Annual Conference & Expo (June 1–3, 2027 | Montreal)". Method: `docs/research/major-events/BRIEF.md` and `G5-BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Loaders wrote quote-checked rows as kept.

Files: loader inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-sc.*` and `match-its.*`, app state before and after in `app-before*.txt` and `app-after.txt`. `radar-search.txt` is the main session's events-radar run.

## In the app before this pass

- "Canasa Central" (renamed **Security Canada Central** by the main session during this pass, S-local-111; old name kept as alias): 2027 only (20 to 21 Oct 2027, Toronto; website detail; Genetec delegation; agenda "not published").
- "Canasa West" and "Canasa East" (renamed **Security Canada West** and **Security Canada East** by the main session during this pass): West 2027 (9 Jun 2027, Richmond); East 2026 (no dates, agenda check) and 2027 (28 Apr 2027, Laval). Genetec delegation on each 2027 edition.
- ITS Canada: not in the app.

## Tooling

- securitycanada.com answers plain fetches with a Cloudflare block; the live pages were saved through Firecrawl, past editions from Wayback copies.
- Exhibitor lists: the "Floor Plan & Exhibitor List" pages embed ExpoFP floor plans (`sce2024.expofp.com` … `scc2026.expofp.com`). ExpoFP pages do not render in Firecrawl and the save path refuses the `.js` data file, so each floor plan's data feed (`https://<show><year>.expofp.com/data/data.js`, exhibitor name, booth, website as given) was saved as page text with `save-pasted.mts` FEED_TEXT (`sc-expofp-feed.json`), the same way as batches 10, 11 and 14. The 2025 feeds carry a placeholder subtitle ("February 22, 2025 | Saturday"), left out of the saved text; dates come from the show pages.
- ITS Canada 2024 and 2025 ran on Cvent event sites (`itscanada2024.ca`, `itscanada2025.ca`); the 2025 pages were saved rendered (`save-rendered-picks.mts`). The organiser's calendar pages on itscanada.ca saved as menu-only shells through the plain save (`ddcdf758`, `46ce0e31`, `eec6467d`, `b3509ea5`, `99003984`, `88e8379d`, `76fb5c97`, `ed3f118c`, `c080c7d3`, `b6cd020c`, `492dd4de`, `c34d1a7b` are not evidence); the rendered Wayback saves (`3cf5b615`, `0831499b`, `fd7237bc`, `7d38211a`) hold the event rows. itscanadaevents.ca exhibitor and sponsor pages lost their lists in the plain save (`a5f1261e`, `79d27f8f`); saved again as page text (`475bfee9`, `ea55efb9`).

## 1. Security Canada (Canadian Security Association, CANASA)

CANASA runs three Security Canada shows: East (Laval), West (Richmond, BC) and Central (Toronto). The 2027 dates page (`87b3360a`) and CANASA's event calendar (`1cac37ea`) list only these three; no Atlantic or other Security Canada show from 2024 on was found.

### Security Canada Central, series `f9177f19`

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 23 to 24 Oct 2024 | Toronto Congress Centre | `d6e6e799` (Wayback, Sep 2024) |
| 2025 (new) | 22 to 23 Oct 2025 | Toronto Congress Centre | `0c133a74` (Wayback, Sep 2025) |
| 2026 (new) | 21 to 22 Oct 2026 | Toronto Congress Centre | `7893ff5c` (Wayback, Aug 2026, "Security Canada Central – October 21-22, 2026") |
| 2027 | 20 to 21 Oct 2027 (dates re-set from the organiser's calendar `1cac37ea`, "10/20-21/2027") | Toronto Congress Centre (venue added) | `6b531cac`, `1cac37ea` |

Organiser "Canadian Security Association (CANASA)" added for 2024 to 2026; website https://securitycanada.com/attend/central/ (live page `6b531cac`) on 2024 to 2026.

Our accounts and partners:
- **GardaWorld (CA)** (the Canadian company for a Canadian show; every row's website is garda.com):
  - 2024 exhibitor, "GardaWorld Security Systems · Booth 1010" (`22fedfd2`). 2024 sponsors are a logo image only (see manual sources).
  - 2025 exhibitor, "ECAM x GardaWorld Security · Booth 429" (`ed68a7b3`); sponsor, "we’d like to thank our generous sponsors, GardaWorld, Inaxsys, Armstrongs, Bosch, Genetec and CCN" (`7893ff5c`).
  - 2026 exhibitor, "GardaWorld Security & ECAM · Booth 136, 423" (`ecbca8d1`); sponsor, "our generous sponsors: Gardaworld, Inaxsys, Armstrongs-A Becklar Company, and IQSIGHT/Radionix" (live page recap `6b531cac`).
  - 2027 sponsor: no saved page names the 2027 sponsors yet, so the owner's note was saved as a **team note** (`35ecbc9a`, Primary, signed by the delegated approver on the owner's instruction, the note's words quoted exactly) and GardaWorld (CA) loaded as sponsor from it: "we need joint marketing in Security Canada Central 2027 (October 20–21, 2027 | Toronto). Garda is a sponsor here".
- Johnson Controls International plc (group account; the list names "Johnson Controls" with no Canadian company): exhibitor 2024, 2025, 2026 (Booth 405).
- Partners: Genetec exhibitor 2024, 2025, 2026 (Booth 422) and sponsor 2025; Milestone Systems exhibitor 2024 (105), 2025 (722), 2026 (722). Genetec speaker 2024: Louis-Alexandre Saint-Laurent Migos, Product Marketing Manager, Genetec, flash session "Up In The Clouds: What’s Next In Cloud Solutions?" (`06117934`; new contact, appearance kept).

Agenda (sessions kept, no session dates on the education pages except flash sessions):
- 2024 (`b66f86d6`, `06117934`), 0 drone sessions:
  - remote_monitoring: "Navigating the Future of Remote Video Guarding in Today’s Market" (Daniel Forrest, Eyeforce).
  - ai_video_analytics: "How can security leaders prepare for a future of AI using a TRUE Cloud VMS?" (Ceres Silva); "Ai Enabled VMS Built for Users" (Paul Krofssik); "AI Governance: Legislative Impacts for Security" (24 Oct, James Marcella, Axis Communications).
- 2025 (`d56d237a`, `e94f7419`), 1 drone-topic session:
  - counter_drone, perimeter_critical_infrastructure, ai_video_analytics: "Smarter Strategies for Securing Remote Sites" (22 Oct, Polina Mamont, Motorola Solutions; "emerging threats like drone intrusions").
  - ai_video_analytics: "Analytics in Video Security" (Peter Lintzeris); "From Rules to Reasoning: How AI and GenAI Are Redefining Video Surveillance" (Bosch IVA Pro; Don Maxey, Mathias Kim); "All-in-one Active Deterrence Security Solutions" (22 Oct, Riles Ouali, G.S.D Group Inc.).
  - perimeter_critical_infrastructure, ai_video_analytics: "Advanced Solutions for Perimeter & Outdoor Protection" (Uniview; Stephane Lavigueur).
  - remote_monitoring: "Innovating Security: How Alarm.com Uses AI & BI for Smarter Monitoring and Access Control" (Patrick Soo); "Proactive Security Redefined: Video Remote Guarding for the Modern Integrator" (Armstrongs / Becklar; Bret Anderson; also ai_video_analytics).
- 2026: the Central education pages for 2026 were not read (the Wayback copies are the 2025 list or the education video library); no agenda check set. 2027: "not published" (already in the app).
- Agenda checks set: 2024 (0 drone), 2025 (1 drone).

### Security Canada East, series `c7d4447f`

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 24 Apr 2024 | Sheraton Laval | `2f4c1a37` (Wayback, Jul 2024) |
| 2025 (new) | 30 Apr 2025 | Sheraton Laval | `e418e1e0` (Wayback, Jun 2025) |
| 2026 (was undated) | 29 Apr 2026 | Sheraton Laval | `a1b79250` (Wayback, Jan 2026) |
| 2027 | 28 Apr 2027 (re-set from `1cac37ea`) | Sheraton Laval (venue added) | `e05f5e02`, `1cac37ea` |

- GardaWorld (CA): exhibitor 2024 "GardaWorld · Booth 704" (`fa58ef47`), 2025 "GardaWorld Sécurité · Booth 414" (`c9b74b56`), 2026 "GardaWorld Programme Partenaires × ECAM · Booth 111, 113" (`e6a0cc91`); sponsor 2026 "we’d like to extend our deepest thanks to GardaWorld, Inaxsys, Armstrongs, and Keenfinity" (`e05f5e02`). Not a sponsor in 2024 (Telus, Genetec, Inaxsys, Armstrongs, Bosch) or 2025 (Inaxsys, Armstrongs, Bosch, Genetec).
- Johnson Controls International plc: exhibitor 2024, 2025, 2026 (Booth 402).
- Partners: Genetec exhibitor 2024 (505), 2025 (111), 2026 (602), sponsor 2024 and 2025; Milestone Systems exhibitor 2024 (207), 2025 (215), 2026 (510).
- Agenda: no East education page in the Wayback index for 2024 or 2025; the 2026 check was already in the app.

### Security Canada West, series `5ebcc51d`

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 | **cancelled**: "Security Canada West, scheduled to take place on June 19, 2024, has been cancelled" | | `e65aa167` (Wayback, Jul 2024); not loaded as an edition |
| 2025 (new) | 11 Jun 2025 | Sheraton Vancouver Airport Hotel, Richmond | `dd8f2164` (Wayback, Jul 2025) |
| 2026 (new) | 3 Jun 2026 | Sheraton Vancouver Airport Hotel | `9e3d92d3` (Wayback, Apr 2026) |
| 2027 | 9 Jun 2027 (re-set from `1cac37ea`) | Sheraton Vancouver Airport Hotel (venue added) | `21a5dedb`, `1cac37ea` |

- GardaWorld (CA): exhibitor 2025 "GardaWorld Security · Booth 700" (`34f7504e`); sponsor 2025 "Sponsors—Inaxsys, GardaWorld, Armstrongs, Bosch, and Genetec" (`dd8f2164`) and 2026 "this year’s sponsors: Gardaworld, Inaxsys, Armstrongs, and Keenfinity" (`21a5dedb`). GardaWorld is not on the 2026 West floor plan (`58bab9d4`).
- Johnson Controls International plc: exhibitor 2025, 2026 (Booth 101).
- Partners: Genetec exhibitor 2025 (608), 2026 (200), sponsor 2025. Milestone Systems is not on the West lists.
- Agenda (checks set, 0 drone): 2025 ai_video_analytics "Leveraging AI and Automation for Real-Time Visibility" (Kantech and Exacq; Jason Guthrie) and "Beyond the NVR: The Future of Video Surveillance with QNAP NAS & AI Integration" (Khalid Ait Hammou) (`1e72e5cb`); 2026 ai_video_analytics "Exacq & Illustra: Leveraging AI and Automation for Real-Time Visibility" (Tony Ursan) and remote_monitoring, ai_video_analytics "Learn How to Increase RMR with AI and Proactive Video" (Alarm.com, Patrick Soo) (`623fda7e`).

### Seen, not loaded (Security Canada)

- Securitas Technology: "Securitas Technology Canada Corporation" (SCC 2024, Booth 236, securitastechnology.com/en-ca) and "Securitas Technology" (East 2024 to 2026; Central 2025, 2026 with the /en-ca site). That is the Canadian operating company; we hold only the US company (Securitas Technology, US), so no row was loaded. **For the owner:** add a Canadian Securitas Technology account if it should count.
- Chubb Fire and Security (West 2025, chubbfs.com/ca): a Canadian company; we hold only the GB Chubb company.
- Vendor records in the app, not partners or targets: Axis, Bosch, Hanwha, Honeywell, Siemens, Pelco, Senstar, Optex, Southwest Microwave. Avigilon is a brand on "Motorola Solutions - Avigilon & Pelco" (Central 2024 to 2026), not loaded (as in the ISC pass).
- Namesakes: Premier Security (the phrase "premier security show"), Triton Sensors, Signal (AI Image Signal Processing), Navigate, Most, Martin, Home Office.
- Other priority partners (Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions): none on any list.
- Competitors: no Skydio, BRINC, Flock Safety, Axon or DJI reseller on any Security Canada floor plan from 2024 to 2026, and no drone company. 2027 floor plans hold booths only (no exhibitors yet).

## 2. ITS Canada Annual Conference & Expo (ITS Canada), new series `6470316a`

The series moves city every year; its stored usual city is Ottawa (set by the first edition loaded).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 | 19 to 21 Jun 2024 | Vancouver, Sheraton Vancouver Wall Centre | `adfbbf0a` (itscanada.ca home, Wayback, Apr 2024: "Join us at the Sheraton Vancouver Wall Centre for the ITS Canada 2024 Annual Conference & Expo, June 19-21."), `3cf5b615` |
| 2025 | 21 May 2025 (start only; see manual sources) | Ottawa, Ottawa Conference and Event Centre | `0831499b` (calendar, Wayback), `7cfd24e7` (Cvent site; organiser "ITS Canada" with the City of Ottawa, Transport Canada and the National Research Council Canada) |
| 2026 | 20 to 22 May 2026 | Edmonton, Delta Hotels Edmonton South Conference Centre | `fd7237bc` ("SAVE THE DATE: ITS Canada 2026 Edmonton"), `80c72ff6` |
| 2027 | 1 to 3 Jun 2027 | Montreal, Centre Mont-Royal | `7d38211a` (calendar, "June 1, 2027 to June 3, 2027"), `5c4a88e4`, `44ae844e` |

Who was there:
- Lists saved: 2025 exhibitors (`a12ea740`, 32 stands), sponsors (`e1324820`, logos only but "Peracchio & Company, LLC"), speakers (`9354a5b6`); 2026 exhibitors (`475bfee9`), sponsors (`ea55efb9`), speakers (`841bdd6e`), programme (`e9d53b7d`).
- **No account or partner of ours** on any ITS Canada list. GardaWorld is on none (2025, 2026); the owner's joint-booth plan for 2027 is in the team note `35ecbc9a` and in manual sources, not loaded as a presence. No Canadian municipality or transport ministry is an account in the app (City of Toronto, Ottawa, Edmonton, Montreal, Calgary, Transport Canada, York Region and others speak).
- Vendor records only: Axis Communications, Robert Bosch Inc. / Bosch Safety & Security, Hanwha Vision, Siemens, Ouster. Namesakes: Aura, Bari, Most, "Municipality", Signal.
- Competitors: none (no drone company on the 2025 or 2026 exhibitor lists).

Agenda: 2026 programme read (`e9d53b7d`, check set, 0 drone): a transport ITS programme, no drone, remote monitoring or perimeter session. Loaded, ai_video_analytics: "Smart Moves at Scale: Montreal’s Blueprint for Future-Ready Digital Infrastructure …" (W10 PANEL, 20 May, organised by Meghan Holcomb, Derq; City of Montreal, FNX-Innov, Tacel); "Innovative Traffic Monitoring: From Sensors to Insights" (W22 PANEL, 20 May, Janis Chow, City of Edmonton, and Yeatland Wong, Transnomis Solutions Inc.); "Elevating Workzone Gate Safety in Urban Environments with ITS: Using AI Cameras …" (F40 Safety, 22 May, Michael McGuire, Ramudden Digital). 2025 programme page renders empty; 2024 not readable; 2027 not published.

## Not proven

- Security Canada Central 2024 sponsors (logo image only); Central 2026 education programme (not read).
- Security Canada Central 2027 sponsors: only the owner's team note (`35ecbc9a`).
- ITS Canada 2024 exhibitors, sponsors, speakers and programme (Cvent site archived); 2025 end date and programme.

## Loader results

All dry runs clean before writing; every write 0 skips:
- Details: Security Canada 23 rows (7 new editions: Central 2024, 2025, 2026; East 2024, 2025; West 2025, 2026), ITS 11 rows (2026 edition added, 2025 and 2026 dated).
- Dates: Security Canada 11 (incl. the three 2027 editions re-set from CANASA's calendar), ITS 2 plus the 2026 city fix.
- Events: ITS series and 2024, 2025, 2027 editions (`its-events-write.txt`).
- Presences: 21 account rows (GardaWorld CA 13, Johnson Controls 8); 18 partner rows (Genetec 12, Milestone 6); 1 new contact with 1 speaker appearance.
- Sessions: Security Canada 15 (16 speakers), ITS 3 (4 speakers). Agenda checks: Security Canada 4, ITS 1.
- The GardaWorld 2027 team note: `save-team-note.txt` (script `scripts/dev/.tmp-canada-note.mts`).
