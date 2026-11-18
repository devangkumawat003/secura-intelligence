# UK docks, second pass: news and open web (11 Nov 2026)

Part "web" of `BRIEF.md`. Official records (Contracts Finder, Find a Tender, PCS, Sell2Wales, Parliament) were left to the other agent. Every page below was saved through `sweep.sh save` (our fetch → Firecrawl → Wayback) with the account as hint. Nothing was accepted, rejected or linked.

**Reader not run.** The local AI proxy (http://127.0.0.1:8793) did not answer during the whole run, so every page saved today has **0 suggestions** and waits unread. Run `scripts/research/read-unread.mts gb` once the proxy is back.

Feeds: `gb-gnews-a` (existing), `gb-k-web-news` (Google News per body), `gb-k-web-search` (Firecrawl per body), `gb-k-web-trade` (trade press and vendors), `gb-k-web-fire` (fire, ambulance, coastguard, rescue).

Page ids are the first 8 characters of the `source_item` id. "Already saved" pages were in the app before today and are listed so the review pass can use them.

## Bodies with a dock

### British Transport Police (DJI, known; new pages add counts)
- "British Transport Police (BTP) has completed the first phase of its Drone in a Box (DIAB) project with seven operational sites now live" `69c9b421`.
- "There are currently 7 drone-in-a-box locations across the rail network, and BTP plans to build 14 mo[re]" `a0c1c6e4` (telecoms.com).
- Network Rail drone near Glasgow Central, "deployed and flown remotely" `6b03779d` (Network Rail's own, flown with BTP in Scotland).
- Maker: not stated on these pages (DJI Dock 3 is already on the official award `f3f1a85f`). Status: **live**.
- Other new pages: `c3e6159b`, `47a4f7cd`, `e40767b4`, `1f292172`, `c774b9ed`, `161f992f`, `a0c1c6e4`, `9ea629e2`. Source row: G-11 news.

### Metropolitan Police Service (maker not stated on these pages)
- "The drones sit in boxes on the roof of police buildings" and "the weather-proof box will close so it can be charged" `0d218f40` (ITV).
- Mayor's answer: "This is currently live at three sites in central London – Islington, Charing Cross, and Kennington" `80a16b9c`; trial "extended" `7dba6928` (london.gov.uk).
- Status: **live (trial)**. New pages: `0d218f40`, `40c07472`, `80a16b9c`, `7dba6928`, `28fea7e3`, `06b17532`, `4bfb7229`, `1822ac27`, `328dd9bc`. Source row: G-11 news; london.gov.uk Mayor's questions.

### North Yorkshire Police (**new; maker not stated**)
- "North Yorkshire Police have five docks operating above the city of York and Harrogate" and "a dedicated team of two police officer DFR pilots" `24b6bcd8` (Emergency Tech Show 2026 speaker page, Tom Joyce, "Chief Drone Pilot").
- Status: **live**. Weak source (event speaker bio). Chief officer minutes 2 Jul 2025 saved `241813cf` (no dock words found). Source row: G-10 events.

### West Midlands Police (maker not stated)
- "The drones sit in weatherproof rooftop boxes and can be launched at the touch of a button from a police control room" `3e7fd7f8` (Hits Radio).
- Coventry: "two drones currently active"; earlier sites "Junction 9 of the M6 in Walsall and University Hospital Coventry and Warwickshire" `2f1afbc2` (Emergency Services Times).
- Stadiums: drones "will eventually be housed in weatherproof 'drone hubs'" at Villa Park and Molineux `d1ce1b99` (AirMed&Rescue), `16dbacb5`.
- Status: **live (pilot)**; stadium hubs **planned**. Also `1c6840c0`, `be9e5505` (forum, weak).

### Cleveland Police (maker not stated)
- "drones stationed in weatherproof boxes"; "The DFR drone-in-a-box capability is in addition to Cleveland's fleet" `d1ce1b99`.
- Status: **live**, expanded (known `f5246f8c`). New: `bab6c00d`, `88e212d1`.

### Norfolk Constabulary (DJI per dealer only)
- "The DJI Dock 2 drone in a box was deployed from a rooftop at the University of East Anglia, in Norwich" `ba8154f5` (Drone Safe Store blog, weak; matches Heliguy `9433f618`).
- "drones based in Norwich, Thetford, Great Yarmouth and King's Lynn are being deployed remotely" `5ff57548` (BBC, Sep 2026). Status: **trial** (five weeks, `b7fcad58`).
- New: `5ff57548`, `f1eb86f7`, `fd3ab2b6`, `ba8154f5`.

### Hampshire and Isle of Wight Constabulary + Thames Valley Police (Joint Operations Unit) (**competitor/other maker named**)
- Isle of Wight Festival 2024: "a drone being flown from an IDI Automated Deployment System (ADS) – essentially a remote box from which the drone is launched" `da9b22e9` (Police Professional). Maker as written: "IDI".
- Southampton: "a drone is situated on a rooftop where it can be deployed from the force control room" `6f1ee439`, `2c0e754f`; "take-off and landing boxes on the roofs of selected buildings" `6f1ee439`.
- Victorious Festival: "the drone remained safe and dry in the box" `48aab9f4`.
- Status: **trial → live in Southampton**. Maker for Southampton: not stated. New: `da9b22e9`, `6f1ee439`, `48aab9f4`, `4d8ac063`.

### Kent Police (NPCC trial site; maker not stated)
- NPCC: "Over the last year the NPCC has been running DFR trials in Norwich, Southampton, the West Midlands and Gravesend" `2c0e754f` (Gravesend is Kent Police). No Kent page with dock words was found. `a1197db2` is a 2022 hand-flown job, no dock.
- ⚠ `3130750e` "Kent Police testing drone as first responder program" is **Kent, Washington (USA)** ("911 calls", Kent Reporter). Wrong body; it was saved by `gb-gnews-a` with Kent Police as hint. Do not accept anything from it.

### Programme level (NPCC)
- "six forces are now using DFR … Another eight are the pipeline which will see 14 out of 43 police forces in England and Wales using this tech" `cbed18a3` (Emergency Services Times, Jul 2026, Supt Taryn Evans).
- Mayor's answer names "Norfolk Constabulary and Cheshire Police" as forces with trials `80a16b9c`. Cheshire: no page with dock words found.
- DJI Enterprise on UK DFR: "Drone-in-a-box Solutions like the Dock 3" `3924ec55` (no named UK customer).
- Other: `283d21b9`, `5793e74e` (2023 plans, "it's in a box"), `e3d9c613`, `fa236dc2`, `d1ce1b99`, `22ff8e95`.

### Not public safety, or no account
- **Portsmouth International Port** (owned by Portsmouth City Council, `b9353aea`): "Drone used: DJI Dock 2" for daily automated surveys by Skyports `790a8e9f`. Saved without an account; it is a port survey, not public safety.
- **Evolve Dynamics** (UK maker): "self-charging DiaB" DFR, Innovate UK grant `ccaffa85`, `730225ea`. No customer named.
- **Heliguy** BVLOS drone-in-a-box permission (DJI Dock, Dock 2) `1bfbb947`; vehicle-mounted DJI Dock 3 (Enterprise UAV) `db3aaf0f`. Vendor pages, no customer.
- **Avy via Coptrz**: `006d5774` (already saved). The Avy Aera wildfire test `0a8291d4` is in the Netherlands, not UK.
- Mountain rescue DJI Dock 4 page `7730090d` is about **Poland (TOPR)**, not UK.

## Bodies checked, no dock found
- **Fire:** Lancashire FRS annual plan mentions "the 'drone in a box' concept" as modernisation only `20e6f7a9` (not bought). Norfolk FRS (`50a02ab3`, M300), Shropshire FRS (`30661347`, M30T/Mavic 3T), London Fire Brigade (`51cf61e3`, M210/Mavic), Avon FRS (`eff67d9c`, M300), Bedfordshire FRS (`b185a208`, Mavic 3T): hand-flown only. No UK fire and rescue dock found.
- **Ambulance:** Welsh Ambulance drone `22a7d565` (hand-flown); defibrillator page 404 `7594c4c1`. No dock.
- **HM Coastguard / MCA:** `7c8d8dc5`, `7f301198` (drone pathfinder, no dock words).
- **Police Scotland:** Edinburgh drone team plans `e297838e`, `b859ab7a` (no dock; the dock lines there are about BTP).
- **Others with drone pages, no dock words:** Derbyshire `a100081f`, Durham `fa0587c5`/`de587265`, Hertfordshire `197f15a6`, North Wales `f2c64ff1`, South Yorkshire `a823bdb4`/`c088c285`, Avon and Somerset `689ce4bf`, Nottinghamshire (drone car `99269245`), NPAS BVLOS trials `77fb82ac`, Dorset FOI `1a6724fe` (already saved).
- Google News per body (`gb-k-web-news`) and Firecrawl per body (`gb-k-web-search`) found nothing with dock words for the other police forces, fire services, ambulance trusts, Border Force, PSNI, MOD Police, CNC, RNLI, Mountain Rescue England and Wales, Scottish Mountain Rescue or Lowland Rescue.
- **Competitors:** no Skydio, BRINC, Flock, Nokia, Percepto, Hextronics or Heisha UK public-safety customer found. The only non-DJI system named on a UK force page is the "IDI Automated Deployment System" (Hampshire/TVP trial, `da9b22e9`).

## Sources tried
| Source | Feed | Outcome |
| --- | --- | --- |
| Google News per account, 165 non-municipal, non-prison GB accounts | `gb-gnews-a` | Ran (no 503 today). 165 agencies, 381 new pages, 0 errors. Many are noise (fire footage, US "Cleveland"/"Kent" stories). Date window: the script has no date setting; it takes Google's default results |
| Google News per body, dock/DFR words, 115 bodies | `gb-k-web-news` | Ran; 254 results; dock pages for BTP, Met, Cleveland, Norfolk, TVP/Hampshire, WMP. Warning on every run: "query not kept on the feed: Not allowed: evidence.write" (the query was not stored on the feed; the run was) |
| Firecrawl web search per body, 115 bodies | `gb-k-web-search` | 87 ran first time, 28 hit Firecrawl 429 (per-minute limit); retried slower, 3 still 429 (Suffolk FRS, Cheshire Constabulary partly) |
| Trade press and vendors (30 queries) | `gb-k-web-trade` | Ran: heliguy, coptrz, suasnews, dronelife, policeprofessional, emergencyservicestimes, policinginsight, DJI Enterprise, Skydio, BRINC, Flock, Nokia, Avy, Percepto/Hextronics/Heisha. `site:ired.co.uk` and `site:commercialdroneprofessional.com`: 0 results |
| Fire, ambulance, coastguard, mountain rescue (8 queries) | `gb-k-web-fire` | Ran; no UK fire/ambulance/coastguard/MR dock found |
| Saves | all | 64 new pages, 35 already in the app, 6 failed |

Failed saves:
- `policeaviationnews.info` Nov 2026 PDF: self-signed certificate, no Wayback copy.
- `magazine.science.police.uk/issue-3/…npcc-drones-portfolio…`: HTTP 404, no Wayback copy.
- `edemocracy.northyorks.gov.uk` Full Council pack 15 Jul 2026 (PDF): timed out.
- First tries at emergencyservicestimes (403) and railadvent (403) failed on Firecrawl 429; the retries saved them (`2f1afbc2`, `cbed18a3`, `161f992f`).

Not collected (rules): Facebook, Instagram, LinkedIn and YouTube results (Cleveland Police DFR video, Kent Police drone video, Heliguy London DFR video).
