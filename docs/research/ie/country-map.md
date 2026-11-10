# Ireland: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show IE <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are euro as printed; VAT is stated only where the page states it. Languages: English (en) and Irish (ga). Every page read was in English; no Irish-language drone page was found ⚠. Dáil answers were saved as pasted text of the official XML on data.oireachtas.ie (the oireachtas.ie web pages sit behind a bot check, block G). gov.ie answers every fetch with HTTP `403`, so the National Policy Framework was saved from a third-party copy of the PDF `31e49fc4`.

## Summary
- **Dublin Fire Brigade (DFB) tested a DJI Dock 2 for drone-first response in summer 2025. It was a research trial flown by a contractor, not a DFB-owned dock.** GeoAerospace's case study: "DFB operator launches the DJI M3TD from a Dock 2 stationed in the Dublin docklands"; the aim was to "Demonstrate the Drone-as-a-First-Responder (DFR) model for Dublin Fire Brigade"; the software was "DJI FlightHub 2 + Flytbase"; the dock pictured is a "GeoAerospace mobile dock" `9975d0f6`. On the day (31 Jul 2025) "The GeoAerospace personnel operating and monitoring the drones" ran the search `0e81c29c`. It is part of the Drone Innovation Partnership, "led by Maynooth University, in close collaboration with Dublin City Council and the Irish Aviation Authority (IAA)" and funded through Lero ("Grant 13/RC/2094_P2") `989ce8c5`. Dublin City Council calls it a "two-year collaboration, launched in October 2024" `4d2f0255`, so it runs to about Oct 2026 (our reading ⚠): a likely buying window. The partnership's own site now also shows a "Phase 2" with a "Trial period Jul 2026" to Sep 2027 and "A dock on top of Dublin Fire Brigade HQ at Tara Street" `1dd83041`; that dock's maker is not named ⚠.
- **No other public-safety dock was found.** Garda, Civil Defence, council, Coast Guard, Defence Forces and Prison Service drones on saved pages are hand-flown or of unnamed type. No competitor dock (Skydio, Flock, BRINC, Axon, Nokia and the rest) appears on any saved page. Manna, a drone-delivery company, runs drone bases in Dublin `526437cf`; it is not a DFR competitor today. No Irish TED notice with dock words was found (TED search, 6 Nov 2026; zero hits, so no page saved ⚠).
- **No makers or models are banned.** Minister for Transport, 20 Jan 2026: "There are no specific manufacturers nor models prohibited from launching or flying in the State", and "State or military drones are not covered by these regulations" `8a4a4e90`. Civil Defence has flown DJI since 2014 (a "DJI Flamewheel F550", a "DJI S800 EVO", a "DJI S1000") `2462e1c7`; Clare Civil Defence bought a "DJI Mavic 2 Enterprise Advanced" `5fee8ee3`. No Garda, Defence or Justice statement on DJI was found ⚠.
- **The Gardaí sit outside the civil drone order and got their camera code this year.** S.I. 24/2023, art. 5: "This Order shall not apply to UAS under the control of the Defence Forces, an Garda Siochana, or the Revenue Commissioners" `0098ecfa`. The Garda code of practice for recording devices on aerial platforms (S.I. 312/2026) "shall come into operation on 1 July 2026" `c185e82a`. The Garda Commissioner, not the Minister, buys: he is responsible for "the tendering for, and purchase of, equipment" `62647b72`. The Garda Air Support Unit has 21 drones for evaluation `62647b72`, and a new "Garda Drone Unit" was reported on 1 Apr 2026 `01550a75`.
- **Money bands (Circular 05/2023, 28 Mar 2023):** goods and services under €5,000 on "verbal or written quotes"; €5,000 to €50,000 with "at least three quotations sought via the electronic request for quotes facility on eTenders"; €50,000 and up advertised on eTenders, the "national advertising threshold" `4ab92de2`. EU thresholds from 1 Jan 2026: €140,000 (government departments), €216,000 (local and regional authorities), €432,000 (utilities), all exclusive of VAT `7a4ea16e`.
- **Other buyers with drones:** Civil Defence units in every council, funded through the Department of Defence's Civil Defence Branch on a "business case" `5fee8ee3`, `443d7780`; the Defence Forces, replacing Army UAS (2025 market research) `2903904f`, `bc3cb3f3`; Inland Fisheries Ireland (2025 drone tender, €190,000 ex VAT) `e73fcf63`.
- **Recommendation: Dublin is a warm lead for Secura as the trial ends, but not yet a lead.** The DFB trial already ran FlytBase on a DJI Dock 2 `9975d0f6`, and DFB's Station Officer said "Drone dockstation technology, properly deployed and operated, will ensure our fire-fighting and rescue teams can respond more efficiently" `989ce8c5`. Today the claim is a contractor-run research trial (pilot stage at best), so it is not a Confirmed DJI dock for DFB or Dublin City Council. **It would become Confirmed** with an official page (Dublin City Council, DFB, an eTenders or TED notice or award) that shows DFB or the council running, buying or contracting a DJI dock, plus an approachable champion (the lead rule in `docs/rules.md`) ⚠. Next in line: An Garda Síochána (new drone unit, legal basis from 1 Jul 2026) and Civil Defence.

## A. Country basics

### A1. Languages
- English and Irish. No saved page states the constitutional position ⚠ (Bunreacht na hÉireann art. 8 and the Official Languages Acts were not saved). Official records are bilingual: Dáil answers carry the Irish date line, e.g. "Dé Máirt, 07 Márta 2023" `991f57d7`; statutory instruments are noticed in "Iris Oifigiúil" `0098ecfa`; the Local Government Act lists every council's Irish name, e.g. "Comhairle Contae Cheatharlach" `dff9eb16`. English pages keep Irish body names: "An Garda Síochána", "Gardaí" `62647b72`; "Tánaiste and Minister for Defence" `2903904f`.

### A2. Levels of government
- State (government departments and state bodies) and local government. No saved page shows a regional level with buyers ⚠ (the three regional assemblies were not checked).
- "There are 31 local authorities in Ireland"; "There are 949 councillors"; apart from "Dun Laoghaire-Rathdown, Fingal, South Dublin, Dublin City, Cork City and Galway City", areas are "divided into municipal districts", "95 municipal districts" in all `09537296`. The list of county and city councils is Schedule 5 of the Local Government Act 2001 (revised) `dff9eb16`.
- Local authorities run fire services ("libraries and fire services") `09537296`. Under the Fire Services Act 1981, s. 9, listed local authorities "shall be a fire authority" `e506115b`. ⚠ The current number of fire authorities and shared services (e.g. Dublin Fire Brigade for the four Dublin councils) is not on a saved page.
- Elected councils "exercise 'reserved functions'"; day-to-day management is by "the full-time officials led by the chief executive" `09537296`. The draft budget is "prepared under the direction of the manager" and "adopted under section 103 (7)" (LGA 2001, s. 102) `c12b1384`.

### A3. Reforms in the last 5 years (since Nov 2021)
- Garda Síochána (Recording Devices) Act 2023 "was enacted on 5th December 2023" `9969907c`; its aerial-platform code came into operation on 1 Jul 2026 (S.I. 312/2026) `c185e82a`.
- S.I. 24/2023, the Irish Aviation Authority (Unmanned Aircraft Systems (Drones)) Order 2023, noticed in "Iris Oifigiúil" of 7 Feb 2023, replaces the 2015 drones order (art. 25) `0098ecfa`. ⚠ Its start date is not on the saved page.
- National Policy Framework for Unmanned Aircraft Systems, Department of Transport (copy uploaded Aug 2025 ⚠; publication date not on the page) `31e49fc4`.
- The Department of Justice is now "Justice, Home Affairs and Migration" (answers from Oct 2025) `571f314f`.
- ⚠ The Policing, Security and Community Safety Act 2024 (Garda governance) was not saved; its effect on who signs Garda purchases is not checked.

### A4. EU, EEA or neither, and which EU rules apply
- EU member. EU drone rules "(Regulation (EU) 2019/947 and Regulation (EU) 2019/945)" apply to civil drones; "State or military drones are not covered by these regulations" `8a4a4e90`. Public procurement: the European Union (Award of Public Authority Contracts) Regulations 2016, S.I. 284/2016 `ccc8ae3f`.

## B. The accounts, per segment

| Segment | Bodies | Count | Separate buyer? | Proof |
| --- | --- | --- | --- | --- |
| Police | An Garda Síochána, one national force; the Garda Air Support Unit is "based at Casement Aerodrome, Baldonnel"; a new "Garda Drone Unit" | 1 | Yes: the Commissioner buys | `62647b72`, `01550a75` |
| Fire and rescue | Local authorities as fire authorities (FSA 1981 s. 9); Dublin Fire Brigade (Dublin City Council) | ⚠ count not saved | Each fire authority ⚠ | `e506115b`, `09537296`, `989ce8c5` |
| Civil protection | Civil Defence: "Civil Defence have units in every local authority across the country"; the Civil Defence Branch of the Department of Defence funds them; drone teams in Laois, Offaly, Clare, Westmeath | 31 units ⚠ (one per council, our reading) | The council buys, with Department money | `443d7780`, `5fee8ee3`, `f9b67c80` |
| SAR, water rescue | Irish Coast Guard (Department of Transport): the Department bought "Unmanned aerial vehicles" (TED award, 5 Dec 2022); the national policy names "the Irish Coast Guard for search and rescue"; DFB's "Swift River Rescue team"; RNLI and community rescue boats ⚠ | ⚠ | Department of Transport (that the award is for the Coast Guard is our reading ⚠) | `8ba708d7`, `c2ee950b`, `31e49fc4`, `0e81c29c` |
| Ambulance | HSE National Ambulance Service ⚠; DFB runs ambulances ("DFB ambulance receiving casualty") | ⚠ | HSE ⚠ | `9975d0f6` |
| Coast guard, border | Irish Coast Guard (above); the Naval Service "utilise UAS daily in the maritime domain for operations such as search and rescue, surveillance, fishery inspections" | ⚠ | Department of Defence for the Naval Service | `2903904f` |
| Customs | Revenue Commissioners: outside the civil drone order; drone use not found ⚠ | 1 | Yes ⚠ | `0098ecfa` |
| Prisons | Irish Prison Service: counter-drone measures only, details withheld | 1 | Yes | `02c4f336`, `15cdb4be` |
| Military, military police | Defence Forces (Army, Naval Service, Air Corps) fly UAS; Military Police ⚠ | 1 | Department of Defence | `2903904f`, `db2267ed`, `bc3cb3f3` |
| Ports, airports | ⚠ not researched (daa, Shannon Group, port companies) | ⚠ | ⚠ | ⚠ |
| Municipalities | 31 local authorities; Dublin City Council has a "Drone Unit" and "an internal Drones Governance Group" | 31 | Yes | `09537296`, `dff9eb16`, `4d2f0255`, `526437cf` |
| Forestry, environment | Inland Fisheries Ireland (drone tender 2025); NPWS, Coillte ⚠ | ⚠ | Yes | `e73fcf63`, `92c35951` |

- **Official lists:** councils in LGA 2001 Schedule 5 `dff9eb16`; 31 local authorities `09537296`. ⚠ No official list of fire authorities, Civil Defence units or Coast Guard units was saved.
- **Shared bodies:** Dublin Fire Brigade serves Dublin City Council's area and beyond ⚠ (the shared-service agreement was not saved).
- **Outside the state:** Maynooth University and Lero (research partners) `4d2f0255`, `989ce8c5`; GeoAerospace (the contractor that flew the 2025 trial) `9975d0f6`, `0e81c29c`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought

### Police
- **Who buys:** "the Garda Commissioner is responsible for the administration and management of An Garda Síochána, including the tendering for, and purchase of, equipment for the service. As Minister, I have no role in these independent functions" `62647b72`.
- **Chain:** GASU is "under the direction and control of Assistant Commissioner, Organised and Serious Crime and the operational control of Detective Chief Superintendent, Operational Support Services"; an internal working group "is chaired by Superintendent, Operational Support Services" `62647b72`. In Sep 2024 GASU was "finalising the Unmanned Aircraft Systems (UAS) Drone Evaluation Project", with recommendations "forwarded to Garda Management" `c988bac1`; an Oct 2025 question says the project "concluded in 2023" `571f314f`.
- **Real example:** "twenty one drones have been procured by the Garda Air Support Unit for evaluation, training and possible future operational use" (7 Mar 2023) `991f57d7`.
- **Counter-drone spend is secret:** "security sensitive matters that cannot be publicly disclosed" `853e3a8c`.
- **Champion:** the GASU chain above `62647b72`; the Commissioner spoke of visiting "the drone unit in One Police Plaza in the NYPD" `01550a75`. A Sep 2026 question on how many Gardaí are trained on drones got no figure yet `5d1d7a4b`.

### Fire (local authority)
- The chief executive prepares the draft budget and the elected council adopts it `c12b1384`, `09537296`. Capital money for stations and appliances comes from the Department of Housing: a "national €328.5 million Fire Services Capital Programme" for 2026 to 2030 `b0166402`. ⚠ No page shows a drone bought under it.
- Signing limits: ⚠ no council delegation order was read. The procurement bands are national (block E).
- **Champion:** "Teresa Hudson, Station Officer, Organisational Intelligence Unit, Dublin Fire Brigade" `989ce8c5`; in Clare the "Chief Fire Officer" spoke for the Civil Defence drone `5fee8ee3`.

### Civil Defence
- **Real chain (Clare, 2021 to 2022):** the Chief Fire Officer said "Clare County Council through Clare Civil Defence will make a business case to the Civil Defence Branch of the Department of Defence in early 2022 for the purchase of an enhanced all-weather drone", "approximately €30,000"; councillors backed it at the council meeting `5fee8ee3`. The first drone was bought "with the assistance of the Civil Defence Branch of the Department of Defence and Clare County Council" `5fee8ee3`.
- Each council registers as a UAS operator with the IAA; Westmeath County Council was "working through the registration process" and its Civil Defence drones "are not operational" (1 Feb 2024) `f9b67c80`.
- **Champion:** the county Civil Defence Officer (e.g. "Laois Civil Defence Officer") `443d7780`.

### Defence Forces
- The "Army's existing UAS capability is reaching its end of life"; "a Prior Information Notice was published in March 2025"; the procurement "remains at market research stage" `2903904f`, `dc544620`, `bc3cb3f3`. The 2024 tender "Unmanned Aerial Systems" had an estimated value of 600000 EUR `db2267ed`, for drones "operated by the Corps of Engineers" `f22f4fea`.

### National drone plans (C10)
- Dublin City Council's "Drone and Urban Air Mobility Strategy" (2024 to 2029) frames the partnership `4d2f0255`. The partnership's Phase 2 lists "USSP procurement underway" in Sep 2026 and dock testing to Apr 2027 `1dd83041`. ⚠ No Garda or Defence dock plan was found.

## D. How the money flows
- **Garda:** state vote, spent by the Commissioner `62647b72`. ⚠ No Garda drone budget line was found; an Irish Times report on Garda drone spend (Mar 2024) is paywalled and not saved ⚠.
- **Fire:** capital from the Department of Housing, €328.5 million for 2026 to 2030 `b0166402`; running costs from council budgets `c12b1384`. ⚠ Local Government Fund and Local Property Tax pages not saved.
- **Civil Defence:** Department of Defence Civil Defence Branch money to councils, on a business case `5fee8ee3`.
- **Research money:** the Dublin dock trial is funded through Lero (Research Ireland), "Grant 13/RC/2094_P2" `989ce8c5`, "co-funded by Dublin City Council and Irish Aviation Authority" `0e81c29c`; "backed by €600,000 in funding" `48f886a5`. The earlier local-government drone project was "co-funded by the Department of Public Expenditure and Reform (DPER) Public Service Innovation Fund" `389e6a02`.
- **Budget calendar:** each council prepares a draft budget "In each local financial year" (LGA s. 102) `c12b1384`. ⚠ The dates of budget meetings were not saved.
- **Free or provider-funded:** the Dublin trial was research-funded and flown by GeoAerospace staff `0e81c29c`, `9975d0f6`.

## E. Buying routes and money bands
- **Law:** S.I. 284/2016 `ccc8ae3f`; national rules in Circular 05/2023 (Department of Public Expenditure, 28 Mar 2023) `4ab92de2`.
- **Bands (goods and services, exclusive of VAT):** "Contracts less than €5,000 can be awarded on the basis of verbal or written quotes"; between €5,000 and €50,000 "at least three quotations sought via the electronic request for quotes facility on eTenders"; the threshold to advertise "is now €50,000 (exclusive of VAT)" `4ab92de2`. Award information must be published "for all procurements over €25,000 (exclusive of VAT), including any contract awarded under a Framework Agreement" `4ab92de2`. Works: advertise from "€200,000 (exclusive of VAT)" `4ab92de2`.
- **EU (1 Jan 2026 to 31 Dec 2027):** supplies and services "€140,000 - Government Departments and Offices", "€216,000 - Local and Regional Authorities"; utilities supplies and services "€432,000"; works "€5,404,000" `7a4ea16e`.
- **Defence and security:** the Department of Defence used a PIN titled "Restricted Procedure" (Mar 2025) `bc3cb3f3`. ⚠ S.I. 60/2012 (defence and security regulations) not saved.
- **Frameworks:** ⚠ no OGP or local-government drone framework was found. Inland Fisheries Ireland's 2025 RFT has "three specific lots", "Estimated value excluding VAT: 190 000 EUR" `e73fcf63`.
- **Drone-as-a-service:** the Dublin trial drones were flown by contractor staff `0e81c29c`. ⚠ No rule on contractor pilots for state bodies was found.
- **Innovation route:** the research partnership (Maynooth, Lero) `989ce8c5`, `1dd83041`.
- ⚠ Not answered: gifts and donations, urgency rules, complaints bodies, pending bills.

## F. Permissions to fly drones and docks
- **State aircraft:** the civil drone order "shall not apply to UAS under the control of the Defence Forces, an Garda Siochana, or the Revenue Commissioners" (S.I. 24/2023, art. 5) `0098ecfa`; "State or military drones are not covered by these regulations" `8a4a4e90`.
- **Fire, rescue and Coast Guard drones are civil:** the order "shall apply to UAS and their operation in carrying out search and rescue, firefighting, coast guard, or similar activities undertaken in the public interest", in line with the EASA rules "unless, in the case of an emergency, such compliance is not reasonably possible" (art. 4) `0098ecfa`. The Coast Guard aviation order (S.I. 212/2022) "does not extend to UAS operations undertaken by or on behalf of the Irish Coast Guard" `97aa2577`. Councils register as UAS operators with the IAA `f9b67c80`.
- **Registration:** "Operators must register by law" (IAA) `c21ea384`.
- **BVLOS and docks:** no Irish rule names a dock ⚠. Controlled airspace: IAA form "UAS Flight in controlled airspace application form [UF101]"; geozones page `c21ea384`. The Dublin partnership plans a "U-Space Geographic Zone" (Dec 2026) `1dd83041`.
- **Camera and privacy:** Garda drone cameras follow the Recording Devices Act 2023 code (S.I. 312/2026, from 1 Jul 2026) `c185e82a`; aerial platforms "are any vehicle capable of manned or unmanned flight" `9969907c`. The public consultation closed "Tuesday 31 March 2026" `9a81112a`. The national policy has "The Irish Aviation Authority, An Garda Síochána and the Data Protection Commission" working together on enforcement `31e49fc4`. For the Dublin trial, Maynooth ran "a Data Protection Impact Assessment" `0e81c29c`. ⚠ The DPC drone guidance page answered `404`.
- **Public record:** Irish Statute Book, Dáil answers, the Garda code. ⚠ No public register of IAA operational authorisations was found.
- **Chinese drones:** "There are no specific manufacturers nor models prohibited from launching or flying in the State. However, all civil drone operators must comply with Regulation (EU) 2019/947 and manufacturers of drones in states that are subject to EU sanctions regimes may face additional restrictions" (Minister for Transport, 20 Jan 2026) `8a4a4e90`. The local-government drone report notes "80% of the market is in China" `be4b496d`; the national policy says manufacturing "is crowded with leadership in China, the United States of America and France" `31e49fc4`. Neither sets a rule. Nothing from Justice or Defence ⚠.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "No robots file" means the host answered `404` or served its own page. "Bot check" means the robots.txt call itself was challenged; we never solve it.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts, law | irishstatutebook.ie (print view) | Office of the Attorney General | Acts and S.I.s as made | Free | No robots file (`404`) | ELI addresses; print view | `0098ecfa`, `c185e82a`, `97aa2577` | Proof pages | None |
| 1 | Accounts, law | revisedacts.lawreform.ie | Law Reform Commission | Revised acts (LGA 2001 Sch. 5, Recording Devices Act) | Free | Allows all | HTML per section | `dff9eb16`, `c7bd1a8f` | Proof pages | None |
| 1 | Accounts | lgma.ie | Local Government Management Agency | 31 councils, municipal districts | Free | Allows all | None | `09537296` (no drone) | Universe import | None |
| 2 | Decisions | Council minutes (Clare, Westmeath and others) | Councils | Votes on Civil Defence drones | Free ⚠ | Not checked ⚠ | ⚠ | Reported in `5fee8ee3`, `f9b67c80` | Saved search ⚠ | None |
| 3 | Tenders | etenders.gov.ie | Office of Government Procurement | National notices, RFQs, awards over €25,000 | Free list; documents behind a login ⚠ | No robots file (serves its own page) | ⚠ | none saved | Tender connector ⚠ | ⚠ Login for documents |
| 3 | Tenders | TED (ted.europa.eu), buyer country IRL | EU Publications Office | EU notices since 2016 | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `8ba708d7`, `92c35951`, `db2267ed`, `bc3cb3f3` | Tender connector | None |
| 3 | Tenders | ie.openprocurements.com | private | Copies of Irish notices | Free | Blocks paged listing paths only | None | `e73fcf63` | Lead only | None |
| 3 | Thresholds | fssu.ie (copy of Circular 05/2023); wexfordcoco.ie (thresholds PDF) | FSSU; Wexford County Council | National and EU thresholds | Free | fssu.ie blocks `/cms/wp-admin/` and archived guidelines; wexfordcoco.ie Drupal default | PDF | `4ab92de2`, `7a4ea16e` | Proof pages | None |
| 4 | Budget, plans | gov.ie | Government of Ireland | Policy, press releases, capital programmes | Free | `403` to curl (CloudFront block page) | None | NPF through a copy `31e49fc4` | Manual or Wayback | ⚠ Paste or Wayback |
| 5 | Grants | droneinnovationpartnership.com; dublincity.ie; smartdocklands.ie | Maynooth University; Dublin City Council | Partnership phases, funding | Free | droneinnovationpartnership.com no robots file (`404`); dublincity.ie Drupal default; smartdocklands.ie allows all | None | `1dd83041`, `4d2f0255`, `48f886a5` | Saved search | None |
| 6 | Permission | iaa.ie | Irish Aviation Authority | Registration, geozones, forms | Free | Allows all except `/Sitefinity` | Forms (docx) | `c21ea384` (thin link page) | Proof pages | ⚠ Register of authorisations |
| 7 | Privacy, police camera | garda.ie; dataprotection.ie | An Garda Síochána; DPC | Aerial platform code, consultation | Free; some garda.ie pages `403` | garda.ie allows all; dataprotection.ie Drupal default | None | `9969907c`, `9a81112a` | Newsroom feed | None |
| 8 | Parliament | api.oireachtas.ie and data.oireachtas.ie XML | Houses of the Oireachtas | Questions and answers since 2023 searched | Free | api allows all; data.oireachtas.ie robots answers `403` (Access Denied) but the XML documents fetch | Documented JSON API (we paged by date) | `8a4a4e90`, `62647b72`, `2903904f` | Saved search through the API | None |
| 8 | Parliament, web | oireachtas.ie | Houses of the Oireachtas | Same, as web pages | Bot check | Bot check (`202`, empty challenge) | Use the API | none | API only | None |
| 9 | Training | ⚠ not searched (IAA training pages, Civil Defence training) | | | | | | none | ⚠ | ⚠ |
| 10 | Events | emergency-services.ie (trade magazine) | Emergency Services Ireland ⚠ | News, events | Free | Allows all, crawl-delay 3 | None | `389e6a02` | Newsroom feed | None |
| 11 | News | rte.ie; thejournal.ie; irishexaminer.com; irishtimes.com; Iconic Media papers (leinsterexpress.ie, limerickleader.ie, carlowlive.ie, mayonews.ie); clareecho.ie; westmeathexaminer.ie; techbuzzireland.com; goosed.ie; lovin.ie | Media | Garda, fire and Civil Defence drone news | Free; irishtimes.com paywall | rte.ie blocks asset paths; thejournal.ie blocks search and feeds; irishexaminer.com blocks CMS paths and GPTBot; irishtimes.com blocks GPTBot and ChatGPT-User and `/content/` paths; Iconic Media block `/internal-api/` and `/newsletter-app/`; **clareecho.ie forbids ClaudeBot**; the rest allow all or block `/wp-admin/` only | Google News RSS | `d55f3323`, `a2af6b7d`, `5fee8ee3`, `f9b67c80`, `989ce8c5`, `601a01a2`, `01550a75` | Saved search; Google News | None |
| 11 | News, Civil Defence | civildefence.ie | Civil Defence | Unit news, drone teams | Free | Blocks `/wp-admin/` | WordPress (RSS likely ⚠) | `443d7780`, `2462e1c7` | Newsroom feed | None |
| 11 | Trade media | unmannedairspace.info; shephardmedia.com; suasnews.com | Media | Drone and defence news | Free | unmannedairspace blocks `/wp-admin/`; shephardmedia blocks login and feed, crawl-delay 1; suasnews crawl-delay 45 | None | `526437cf`, `f22f4fea`, `31e49fc4` | Saved search | None |
| 12 | Dealers | munsterdroneservices.com; Midwich (inavateonthenet.net news) | Dealers | DJI sales, DJI Dock 2 distribution | Free | munsterdroneservices blocks `/admin`; **inavateonthenet.net forbids ClaudeBot, anthropic-ai and Claude-Web** (allows Claude-SearchBot and Claude-User) | None | `eba60875`, `1b08888f` | Lead only | None |
| 13 | Integrators | geoaerospace.com | GeoAerospace | DFB trial case study | Free | Blocks `/admin`, `/api/` | None | `9975d0f6` | Lead only | None |
| 13 | Research | maynoothuniversity.ie; mural.maynoothuniversity.ie | Maynooth University | Project pages; the local-government drone report | maynoothuniversity.ie `403` to our fetch; mural free | **maynoothuniversity.ie forbids ClaudeBot, anthropic-ai and Claude-Web** (others crawl-delay 10); mural blocks `/cgi/` | PDF | `be4b496d` | Proof pages | None |
| 14 | Job ads | ⚠ not searched (publicjobs.ie, council job pages) | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of gov.ie and paywalled pages | Free; API answered `429` on 6 Nov | No robots file (`404`) | Wayback API | none used | Fallback in the collectors | None |

Other hosts checked: hse.ie forbids ClaudeBot (others allowed); drugsandalcohol.ie blocks `/cgi/`; meathlive.net and mkc.ie allow all.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** English, with Irish body names.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): Ireland is `IE: "en"`, so it uses the English list (drone: drone, drones, UAV, UAS, unmanned aircraft; dock: dock, drone-in-a-box, drone as first responder, docked, drone station, first responder drone, DFR, DIAB, nest; agency: police, fire department, fire brigade, sheriff, emergency services). Irish pages add "dockstation" and "docking station", which "dock" only catches as a substring, and agency words the list lacks: Irish police news says "Gardaí" or "An Garda Síochána", not "police". **Proposed additions:** dock: "dockstation", "docking station", "Drone-as-a-First-Responder"; agency: "Garda", "Gardaí", "An Garda Síochána", "Civil Defence", "Coast Guard", "fire service". No Irish-language (`ga`) list is proposed: no Irish drone word was found on a saved page ⚠.

1. **Drone:** "drone", "drones", "unmanned aerial vehicles (drones)" `571f314f`; "Unmanned Aircraft Systems (UAS)" `c988bac1`; "UAVs" `2462e1c7`; "RPAS (Remotely Piloted Aircraft System)" `2903904f`; "aerial platform" (the Garda legal word) `c185e82a`, `9969907c`. Irish: none found ⚠.
2. **Dock:** "dockstation", "Dockstation", "dockstation drones" `1dd83041`; "docking station", "weatherproof docking station", "automated drone stations" `601a01a2`; "Drone dockstation technology" `989ce8c5`; "Dock 2", "mobile dock" `9975d0f6`; "Drone-in-a-Box" (dealer) `eba60875`.
3. **DFR:** "Drone-as-a-First-Responder (DFR)", "drone-as-first-responder" `9975d0f6`; "first responders" `989ce8c5`; "Drones as first responders" `1dd83041`.
4. **DJI as written:** "DJI Dock 2", "DJI M3TD", "DJI FlightHub 2" `9975d0f6`; "DJI Mavic 2 Enterprise Advanced" `5fee8ee3`; "DJI S1000" `2462e1c7`; "DJI Dock 2" (Midwich) `1b08888f`. M3TD is a dock-only aircraft (`DOCK_ONLY_AIRCRAFT`).
5. **Competitors and partners:** "Flytbase" `9975d0f6`; Manna (delivery) `526437cf`; GeoAerospace `9975d0f6`. No dock competitor found ⚠.
6. **Agency words:** "An Garda Síochána", "Gardaí", "Garda Air Support Unit (GASU)" `62647b72`; "Garda Drone Unit" `01550a75`; "fire authority" `e506115b`; "Dublin Fire Brigade", "Emergency Response Coordination Centre" `9975d0f6`; "Civil Defence Officer" `443d7780`; "Irish Coast Guard" `97aa2577`; "Revenue Commissioners" `0098ecfa`; "Irish Prison Service" `02c4f336`; "Naval Service", "Air Corps" `2903904f`. Irish council names: "Comhairle Contae" `dff9eb16`.
7. **Procurement:** "eTenders", "electronic request for quotes", "national advertising threshold", "Framework Agreement" `4ab92de2`; "Prior Information Notice" `2903904f`; "RFT" `e73fcf63`; "Restricted Procedure" `bc3cb3f3`; "Pre-Qualification Questionnaire (PQQ)" `db2267ed`.
8. **Decision and budget:** "business case" `5fee8ee3`; "draft local authority budget" `c12b1384`; "reserved functions" `09537296`; "Fire Services Capital Programme" `b0166402`.
9. **Permission:** "registration process", "Unmanned Aircraft System (UAS) operators" `f9b67c80`; "controlled airspace application form [UF101]", "GEOZONES" `c21ea384`; "Code of Practice" `c185e82a`; "Data Protection Impact Assessment" `0e81c29c`.
10. **Counter-drone (keep apart, not DFR):** "counter drone capability" `853e3a8c`; "counter drone equipment", "mitigate" `d55f3323`; "drone defence systems and netting" `15cdb4be`.
11. **Events:** ⚠ no event page saved.

## I. Market context
1. **Users.** Docks: the DFB trial only (DJI Dock 2, contractor, research) `9975d0f6`, `0e81c29c`. Hand-flown: Gardaí, 21 drones `62647b72`; Civil Defence units, "utilising drones here in Laois to assist our operations since 2013" `443d7780`; Department of Transport UAV award (2022) `8ba708d7`; Defence Forces branches `2903904f`; Inland Fisheries Ireland "for nearly 10 years" `e73fcf63`; Dublin City Council's Drone Unit `4d2f0255`. The local-government report says "36% of local government have procured external" drone services `be4b496d`.
2. **DJI dealers:** Midwich carries DJI Enterprise "in the UK and Ireland", including "the new DJI Dock 2", with "public safety" among use cases (8 Oct 2024) `1b08888f`. Munster Drone Services sells DJI and lists "Drone-in-a-Box Solutions" and "Coast Guard" work `eba60875`. GeoAerospace flew DJI with FlytBase for DFB `9975d0f6`. ⚠ No dealer award with a public body was found.
3. **Competitors:** no dock competitor seen. Manna (delivery) `526437cf`.
4. **Policy and events:** National Policy Framework for UAS `31e49fc4`; the local-government drone report led by Dublin City Council `be4b496d`, `389e6a02`; ⚠ no event page saved.
5. **Parliament:** 278 Dáil questions with drone words since Jan 2023, found through the Oireachtas API (list kept for Phase 1, block J); most are about counter-drone and airports ⚠ (our count from titles). Saved answers: Garda fleet `991f57d7`, `057a2bb8`, funding `fc3d2736`, evaluation `a039c478`, `c988bac1`, legal basis `571f314f`, `746d970c`, training `5d1d7a4b`, Defence UAS `2903904f`, `dc544620`, makers `8a4a4e90`, counter-drone `853e3a8c`, prisons `02c4f336`.
6. **Prices:** Civil Defence all-weather drone "approximately €30,000" (2022) `5fee8ee3`; Defence Forces UAS tender estimated at 600000 EUR for "up to fourteen systems" `db2267ed`; Inland Fisheries "190 000 EUR" excluding VAT, three lots `e73fcf63`. Munster Drone Services shows shop prices without model names `eba60875`. ⚠ No dock price.
7. **Dealer channel:** ⚠ no framework winner named; the 2022 Department of Transport award does not name the winner on the saved TED record `8ba708d7`.

## J. Gaps and owner decisions
1. **Approach Dublin about the post-trial plan.** The partnership was a "two-year collaboration, launched in October 2024" `4d2f0255`, and its site shows a Phase 2 to Sep 2027 with a dock at DFB HQ, Tara Street `1dd83041`. Decide whether to approach DFB and Dublin City Council (Drone Unit) and Maynooth University (the principal investigator) about what follows the trial and who will buy the Tara Street dock ⚠.
2. **Check with FlytBase who ran the trial software.** The case study names "DJI FlightHub 2 + Flytbase" `9975d0f6`. Is GeoAerospace a FlytBase partner or customer, and on whose licence did the trial run? Is the Tara Street dock a DJI dock?
3. **gov.ie and oireachtas.ie.** gov.ie answers `403` to every plain fetch and the Wayback API answered `429`; oireachtas.ie web pages have an AWS bot check (never solved). The Oireachtas API and XML give the same Dáil answers, so only gov.ie needs a decision: paste by hand, or a later Wayback try.
4. **Mine the 278 drone questions later.** The list (date, department, question, XML address) is in the research scratchpad file `ie-pq-hits.tsv` from this session; move it to `logs/ie-pq-hits.tsv` and read the Garda, fire, Civil Defence and Coast Guard answers in Phase 1.
5. **Approve the word list** in H (dock words "dockstation", "docking station"; agency words "Garda", "Gardaí", "Civil Defence", "Coast Guard", "fire service"). No Irish list is proposed.
6. **Tenders:** decide on a TED connector for IE and on eTenders (documents behind a login).
7. **Gaps (not reached):** the number of fire authorities and DFB's shared-service area; HSE National Ambulance Service; ports and airports (daa, Shannon Group, port companies); RNLI and community rescue; Coillte and NPWS; Military Police; Revenue drone use; the Policing, Security and Community Safety Act 2024; S.I. 60/2012; council delegation orders and budget dates; IAA operational authorisations; DPC drone guidance; any OGP drone framework; job ads; events; the start date of S.I. 24/2023.
8. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not usable (do not cite):
- `e2dee263` irishexaminer.com (30 Mar 2026): newsletter text only, 116 characters.
- `eb4bc02d` civildefence.ie home page: cookie banner only.

Saved and readable, not cited: `a34429a0` (MKC press release, same text as `989ce8c5`), `b04e40b1` (TED 487556-2024, a second Defence Forces UAS notice, same estimated value as `db2267ed`), `b6556437` (TED 114600-2019, Defence Forces UAV award, title only).

Thin but cited: `c21ea384` (IAA drones page, 773 characters, a list of links); `8ba708d7` and `c2ee950b` (TED records with title, buyer and CPV only). No saved page holds another page's text: all 62 were checked against their addresses on 6 Nov 2026.

## Full page ids
Every id saved for Ireland, in full (sorted):
```
0098ecfa-a27c-415e-be8e-8ea399310a3e 01550a75-d12b-4f2f-88cc-0fb68ad15881
02c4f336-c48b-4d6d-8f8e-0dff36242bae 057a2bb8-3364-4ca5-b1d1-4e0a599eb7ed
09537296-a2b4-4820-ac8b-fe4ee52e62be 0e81c29c-ff13-4a19-8c8d-c34a16b0f7b1
15cdb4be-a0fd-47f7-a903-03f8276e2f52 1b08888f-745e-4045-8052-c828411b71f8
1dd83041-d4f0-488f-ad12-b753df86fba9 2462e1c7-be1e-4f29-b9f0-f9b05615e7f8
2903904f-41fd-495d-a4b3-f5331c2016f6 31e49fc4-7801-4cb7-b60e-4b04d91b0bc2
389e6a02-b35a-450f-bec5-460a7f686c03 443d7780-cfe4-4c84-80f9-37afb4205fa2
48f886a5-67cd-4524-a8a4-1040596323f9 4ab92de2-c140-40c1-8013-50bb2f8bb424
4d2f0255-f419-4cb3-8b44-7f9d4f509fb9 526437cf-e26b-4091-a34e-6c0e58243e37
571f314f-8ff2-4d0e-b807-60b769717d97 5d1d7a4b-df65-4af1-913a-368131e89eea
5fee8ee3-40e2-4fb5-bfe1-69238eaa1b90 601a01a2-4566-481d-a005-bd548ffa85cc
62647b72-b5c7-4b53-8e41-faaf17f98693 746d970c-0456-4ba0-baa9-341732fdfdaf
7a4ea16e-c5ef-467f-9e29-44423aae2e86 853e3a8c-6fff-4b0b-86c8-9c08575eb4b7
8a4a4e90-689e-4e49-8057-bdb483559a6e 8ba708d7-5855-4560-843e-0682bbd93d6b
92c35951-dabd-4665-8468-0b969aabef9d 97aa2577-c140-4356-bf4d-ec9294f834fd
989ce8c5-6a55-4bc9-9789-87cb0969c63c 991f57d7-2beb-4335-bceb-4269ca466c61
9969907c-4df4-433b-be1c-4b25221795cf 9975d0f6-9b4e-405c-a3a4-3bcd520212cf
9a81112a-4eb5-4bfd-ac92-b911b001dbce a039c478-2e8d-48c7-bdd3-683d4171b708
a2af6b7d-93e5-4334-bc50-ceea89ef0aad a34429a0-d641-4adc-90ac-f1e60e94131d
b0166402-caea-464e-95ea-8649faaeeef7 b04e40b1-680a-4309-9cc3-c2b54527cfa1
b6556437-8b83-4b33-86c8-45d87ce1b230 bc3cb3f3-2bc4-4727-9901-cb8effd4e35b
be4b496d-472b-4128-be0a-8207ce38c5f4 c12b1384-c39f-4990-802e-e14c4d50412f
c185e82a-11d9-4522-af9b-43885cd45c38 c21ea384-605f-470b-bec6-a4a082b5ae69
c2ee950b-2899-4ef2-8b93-0fe9a38af94f c7bd1a8f-0fd3-42d3-83e0-4e68976d209c
c988bac1-a1dc-49c1-9b56-52f6c3d49379 ccc8ae3f-c690-4925-b0a8-70d1186d4a12
d55f3323-ce4a-49df-b4e8-87117181fc38 db2267ed-93f3-43c0-a8f0-927c372d44c6
dc544620-8897-4caa-9530-6c8d4521effc dff9eb16-d9b9-4355-a855-b2169b3dc51e
e2dee263-f4c6-4355-b201-b6eb60ebf944 e506115b-63f5-45b9-9dca-3341e20a32fb
e73fcf63-0bae-411d-94c0-7123072e2c79 eb4bc02d-fa72-4cae-bba4-036190eb3ccf
eba60875-5fd3-492f-93d6-e64ba0a2314d f22f4fea-9c76-4396-9343-f7fd2d3b88dd
f9b67c80-7d96-4cc0-8a53-e48f7cd8844f fc3d2736-f36a-4e56-9bda-9650f6a1536c
```
