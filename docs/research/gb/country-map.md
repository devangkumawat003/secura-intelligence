# United Kingdom: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 5 to 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show GB <full id> > file`, then grep the file (piping `show` straight into grep cuts long pages short); the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are GBP (£) as printed, with commas for thousands. Each line says whether VAT is included when the page says so. English is the working language everywhere; Welsh is noted where it matters. Contracts Finder notices were saved twice: as the HTML page and as the official OCDS JSON (the HTML returns `403` to some fetches). Both copies of the same notice are cited together. Parliament answers are saved as pasted text of the official written-questions API. Scope: most saved pages cover England and Wales; Scotland (Police Scotland, SFRS) and Northern Ireland (PSNI, NIFRS) were not researched in this pass ⚠.

## Summary
- **British Transport Police bought a DJI dock fleet on a public award notice: the first DJI dock in this study proven by an official notice.** "Project Falcon DJI Drone In a Box (DIAB) Hardware and Associated Support": "DJI Dock 3 + M4TD", "supply of ten plus (10+) Drones in a Box (DIAB)", awarded to iRed Limited for £286,587, contract 3 September 2025 to 2 September 2028, a "Call-off from a framework agreement" under "Framework Agreement Ref Y23046" `f3f1a85f`, `dfd80c2c`. The framework is KCS Procurement Services' (Kent County Council) "Supply of Emergency Response, Rescue Equipment and Associated Services", "Lot 4 - Drones and Thermal Imaging" `47d42175`, `dd69a2e3`. Project Falcon is "a joint BTP and Network Rail programme"; the drone is "Operated from a specialist control room in London" `6ede6d2c`.
- **The Metropolitan Police bought "drone and dock bundles" for the national DFR programme; the maker is not on the notice.** "NPCC DFR Docks and Drones": "Contract for the supply of drone and dock bundles for the NPCC Drone as First Responder Programme", "procured as a call off under YPO Drones and Associated Services DPS 1148", awarded 27 March 2026 to Colena Ltd, £363,353.54, 1 April 2026 to 31 March 2028 `b50d597d`, `ac4a3420`. Colena trades as Heliguy and sold UK Research and Innovation a "DJI Dock drone unit" in Dec 2024 `377f735d`, `a77ed2e0`. Heliguy writes "DJI Dock 3 units with thermal M4TD drones are located on rooftops in the borough of Islington" (vendor, weak) `86ca9826`. DJI: likely, not proven on an official page ⚠.
- **Scale: six forces run DFR and eight more are joining, on over £11m of Home Office money.** "the Home Office has allocated over £11m to the NPCC Drones programme, and through this, six forces are now operating DFR, all of which are extending into multi-city operations, and an additional eight forces will be coming online this year" (written answer, 10 Sep 2026) `d00d0f15`. The Cambridgeshire PCC also bought "2 x DJI M4TD drones for training team" (£16,002.38 including VAT, Nov 2025); the M4TD flies only from a DJI Dock 3 `97a33fb7`.
- **DJI is the standard police drone, and there is no ban, but the NPCC is reviewing the security risk.** The 2023 Home Office survey: "All forces who confirmed they deploy drones use DJI-manufactured drones" `c29c5c3c`. The Home Office says "Decisions on operational equipment are made independently by police forces" (9 May 2025) `9375b646`. The main risk: "the NPCC Drones Programme is currently undertaking a review on the data and security risk implications associated with police use of drones" (answer of 13 Apr 2026) `77cc4c1c`; its outcome was not found ⚠.
- **Police drones fly as state aircraft, outside the civil drone rules.** "Police UAS operations fall outside the scope of UK Regulation (EU) 2019/947", but "the Air Navigation Order 2016 requirements still apply" (CAA) `2468df98`. The NPCC calls it a "bespoke 'third way'", "flying as state aircraft for state needs" `903fa2dc`. No UK rule names a dock ⚠.
- **Money bands and routes for other forces.** Below-threshold notice duty from "£30,000 including VAT" for sub-central buyers (police, fire, councils) and "£12,000 including VAT" for central government `3e73447b`; the full Procurement Act regime from £207,720 (sub-central) and £135,018 (central), VAT included, from 1 Jan 2026 `a48a715f`. Both dock buys used frameworks open to every public body: KCS Y23046 Lot 4, where "All public bodies will have access" `dd69a2e3`, and the YPO DPS, "designed to meet the needs of all public sector organisations" `63564b65`.
- **Governance changes in 2028.** The white paper: "Abolish Police and Crime Commissioners, transferring police governance in 2028 to Strategic Authority Mayors and local council leaders through Policing and Crime Boards", and "We are wasting money by procuring technology and equipment 43 different ways" `87ca498f`. National buying is the coming route; today PCCs and chief constables sign `87ca498f`, `f9b1f3a3`.
- **Recommendation: the UK is the strongest DJI dock market found so far for police DFR.** One DJI Dock 3 fleet is proven by an official award notice (BTP) `f3f1a85f`; a second national dock buy (Met for the NPCC) has a DJI dealer as supplier `b50d597d`, `377f735d`; two live frameworks let any force call off without its own tender `dd69a2e3`, `63564b65`. **Next:** approach the six DFR forces and the eight joining through the two frameworks and the dealers iRed and Heliguy (Colena); find an official page naming the Met's dock maker; watch the NPCC security review; get Find a Tender notices since Feb 2025 read (block J) ⚠.

## A. Country basics

### A1. Languages
- English everywhere. Welsh is an official language in Wales ⚠ (the Welsh Language (Wales) Measure 2011 was not saved; legislation.gov.uk sits behind a bot check).
- Find a Tender offers the site in "English" and "Cymraeg" `97a33fb7`.
- Welsh bodies (4 Welsh police forces, 3 Welsh fire services) publish in both languages ⚠ (our reading; not counted on a saved page).
- Search words: English only for Phase 1 (our judgement) ⚠. Scottish Gaelic and Irish not needed ⚠.

### A2. Levels of government
| Level | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- |
| UK government (Home Office, MoJ, DfT, MCA, Border Force) | 1 | Yes; central government thresholds (£12,000 notice, £135,018 full regime) | `3e73447b`, `a48a715f` |
| Devolved governments (Scotland, Wales, Northern Ireland) | 3 | Yes; Scotland has its own procurement law and thresholds | `610d1285`, `80e9d574` |
| England councils: county 21, district 164, unitary 62, metropolitan districts 36, London boroughs 32, City of London 1, Isles of Scilly 1 | 317 | Yes | `1dddfef4` |
| Police forces (England and Wales, plus PSNI) | 44 names in the official list | PCC and chief constable are separate legal bodies (see C) | `2549d3b4`, `87ca498f` |
| Fire and rescue authorities (UK) | ONS list, December 2025 (count not read ⚠) | Yes | `481af9cf` |
- England has "2 tiers" in most areas, county and district; "London, other metropolitan areas and parts of shire England operate under a single tier structure" `1dddfef4`.
- Scotland and Wales council counts ⚠ not saved.

### A3. Reforms in the last 5 years
- **PCCs abolished in 2028.** "The transition to the new model will happen at the end of the next electoral cycle in 2028" (gov.uk news) `f9b1f3a3`.
- **White paper, January 2026 (policy, not yet law ⚠).** "Abolish Police and Crime Commissioners, transferring police governance in 2028 to Strategic Authority Mayors and local council leaders through Policing and Crime Boards"; "deliver a pathfinder merger this parliament"; "We are wasting money by procuring technology and equipment 43 different ways" `87ca498f`.
- **Independent review of police force structures:** "A system designed in the 1960s, based around 43 local police forces, is no longer fit for purpose" `2ed4e099`; outcome not seen ⚠.
- **Police efficiency:** "£354 million of savings by 2028-29" `b07dd815`.
- **Fire policy moved from the Home Office to MHCLG on 1 Apr 2025** ⚠ (news lead only, not saved).
- **Local government reorganisation** (two-tier areas to unitaries) ⚠ not on a saved page.

### A4. EU, EEA or neither, and which EU rules apply
- Outside the EU and the EEA. Procurement follows the Procurement Act 2023 (England, Wales, Northern Ireland) and Scottish law; thresholds follow the WTO GPA and are updated every two years `a48a715f`, `610d1285`.
- TED is not used. Notices go to Contracts Finder and Find a Tender `b50d597d`, `97a33fb7`.
- Drone law is retained EU law: "UK Regulation (EU) 2019/947" `2468df98`.

## B. The accounts, per segment

### Police
- **Official list:** the data.police.uk API `/api/forces` (JSON, free) gives 44 names, for example "Metropolitan Police Service", "City of London Police" and "Police Service of Northern Ireland" `2549d3b4`. The white paper speaks of "43 local police forces" (England and Wales) `2ed4e099`.
- **Police Scotland:** one force; "Drones have been used operationally by Police Scotland's Air Support Unit since 2019 and were initially based in Aberdeen, Inverness and Glasgow" (Scottish Police Authority) `e884725a`. Buyer status of the SPA ⚠.
- **British Transport Police:** a separate buyer; runs the DJI dock fleet `f3f1a85f`, `6ede6d2c`.
- **Civil Nuclear Constabulary, Ministry of Defence Police:** ⚠ not saved. police.uk returned a bot check ⚠.
- **Legal buyers:** PCCs sign contracts: "The Police and Crime Commissioner for Cambridgeshire" `97a33fb7`; "Police and Crime Commissioner for Suffolk" with "The Police and Crime Commissioner for Norfolk" `c765832b`. The Met buys as "METROPOLITAN POLICE SERVICE" `b50d597d`.
- **Mayors with PCC functions:** the council-tax rules set a PCC component for the Greater Manchester, West Yorkshire, York and North Yorkshire and South Yorkshire combined authorities `4d0f04e6`.
- **Shared buying:** Suffolk and Norfolk buy drones jointly `c765832b`. South West Police Procurement Service seen as a buyer in the Contracts Finder API ⚠ (not saved). NPAS (national air service) ⚠ not saved.

### Fire and rescue
- **Official list:** ONS "Fire and Rescue Authorities (December 2025) Names and Codes in the UK" `481af9cf` (count not read ⚠).
- Scotland: one service, Scottish Fire and Rescue Service ("SFRS Board") `52694aef`. Wales: 3 ⚠. Northern Ireland: NIFRS ⚠ not saved.
- **PCC-run fire:** "Northamptonshire Commissioner Fire and Rescue Authority" `4d0f04e6`. Other PFCCs (Essex, Staffordshire, North Yorkshire) ⚠.
- Fire drone buyers on saved notices: West Midlands Fire Service `5f3d8d88`, `8bfe574a`; Kent and Medway fire `f01b7815`, `dec46c70`; Hereford and Worcester FRS `20acc0a5`.

### Ambulance and EMS
- "The Chief Executives of all ten English NHS ambulance trusts and the Welsh Ambulance Service NHS Trust are full members of the Association of Ambulance Chief Executives" `c5ddd6a2`. No ambulance drone buyer found ⚠.

### Search and rescue, coastguard, border, customs, prisons
- **HM Coastguard (MCA):** bought drones and training on a Contracts Finder notice `4afc8c36`, `de00ad34`; an earlier MCA and RNLI trial at St Athan, Wales (the gov.uk page is now marked Withdrawn) `685af7b8`.
- **RNLI, mountain rescue (MREW, Scottish Mountain Rescue):** charities ⚠ not saved.
- **Border Force:** a Home Office unit chose "a drone that is currently being used, and was recommended to us, by Border Force Small Boats Operational Command, the Parrot Anafi USA SE" `1f8c75e9`.
- **Prisons:** gov.uk "Prisons in England and Wales" collection `37c8736a`; HMPPS is the buyer ⚠.
- Customs (HMRC), military police, ports, airports, forestry, Environment Agency: ⚠ not covered.

### Municipalities
- 317 English local authorities `1dddfef4`; council drone buys are mostly surveying ⚠.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
1. **Need:** the force drone unit or control room; the NPCC drones portfolio leads DFR nationally, "The BVLOS Pathway Programme, led by T/Superintendent Taryn Evans" `7502c98f`.
2. **Case and approval:** West Yorkshire Fire uses "A PAD (Procurement Approval Document)" `4ae9a751`. Police names ⚠.
3. **Budget:** the PCC sets the force budget and the precept (see D) `4d0f04e6`.
4. **Who signs (sampled):**
   - Dorset (Sept 2025), force contracts: up to and including £500,000 the Chief Constable's CFO; between £500,000 and £1m the Chief Constable; over £1m the PCC (table text) `7eac1b86`.
   - Derbyshire (Apr 2026): "Tenders need not be invited for contracts estimated to have a value of £25,000 or less"; from more than £5,000 to £25,000 "three written quotations shall be obtained" `b6137ba6`.
   - Suffolk and Norfolk: £69,793 including VAT for drones, "Purchased in accordance with CSOs" (contract standing orders) `c765832b`.
   - West Yorkshire Fire (Feb 2025): a PAD "countersigned ... by a Director of the ELT" above £75,000 ⚠ (band edges as read from the table) `4ae9a751`.
   - North Wales Fire (2025): purchase-order pools to "a maximum upper limit of £30,000"; the table columns are scrambled in the saved text ⚠ `d937e531`.
   - **Range:** chief officers or CFOs sign up to £500,000 to £1m in police; quotes from £5,000; open tender from £25,000 to £30,000 `7eac1b86`, `b6137ba6`, `4ae9a751`. MOPAC (Met) limits ⚠ (london.gov.uk bot check).
5. **Afterwards:** police and crime panels review the precept ⚠; auditors ⚠.
6. **Cost-sharing:** Suffolk and Norfolk buy together `c765832b`; "The purpose-built drone compound at Knighton Junction, funded by Network Rail" serves BTP `6ede6d2c`.
7. **Native names:** Police and Crime Commissioner (PCC), Chief Constable, Chief Finance Officer (CFO), contract standing orders (CSOs), Contract Procedure Rules, financial regulations, Policing and Crime Boards (from 2028) `7eac1b86`, `c765832b`, `4ae9a751`, `87ca498f`.
8. **Real examples:** BTP Project Falcon: framework call-off (Y23046 Lot 4) to iRed, DJI Dock 3 + M4TD `f3f1a85f`, `dfd80c2c`; Met for the NPCC: mini competition on YPO DPS 1148, awarded 27 March 2026 to Colena `b50d597d`, `ac4a3420`.
9. **Typical signing limit:** see the range under 4.
10. **National plans:** the NPCC DFR programme, funded by the Home Office (Norwich trial "Trials to continue through 2024-2025") `0473df3e`; six DFR forces and eight more joining `d00d0f15`; the NPCC Aviation Strategy 2025 to 2035 `77cc4c1c`.
11. **Champion titles:** "BTP's head of drone programme" (Simon Bachelor) `6ede6d2c`; Superintendent Taryn Evans, "strategic lead for the National Police Chiefs' Council (NPCC) Drones Team" `86ca9826`. Events ⚠ (none saved).

## D. How the money flows
1. **Police:** central grant plus the council-tax precept. The 2026-27 grant report sets the total grant for England and Wales at £10,789,643,852, of which Police Main Grant £5,950,010,518 `b07dd815`. A PCC's council tax for 2026-27 is excessive if it is "more than £15.00 greater" than in 2025-26 `4d0f04e6`.
2. **Fire:** some fire authorities are capped at "more than £5.00 greater" ⚠ (which categories not re-checked) `4d0f04e6`; central funding ⚠.
3. **Calendar:** the grant report was "Ordered by the House of Commons to be printed on 28 January 2026", HC 1638 `b07dd815`. Financial year April to March (contracts start 1 April) `b50d597d`.
4. **Capital and revenue:** Dorset capitalises "All Other assets" from £10,000 `7eac1b86`.
5. **Grants:** Home Office money for police drones: "over £4m" in FY24/25 `52b4d458`; NPCC Drones Programme "£2.3m in FY2025/26" and NPAS "£10.6m" `77cc4c1c`; over £11m to the NPCC Drones programme to date `d00d0f15`. London's DMPC paper on a Home Office DFR grant ⚠ (london.gov.uk bot check). ARIS funding paid for Home Office drones `1f8c75e9`.
6. **Third-party money:** Network Rail pays for BTP's drone compound: "funded by Network Rail" `6ede6d2c`.
7. **Where published:** gov.uk grant report `b07dd815`; referendum principles report `4d0f04e6`; PCC decision records ⚠.

## E. Buying routes and money bands
1. **Law:** Procurement Act 2023 (in force 24 Feb 2025 ⚠, commencement not saved); Schedule 1 thresholds (Wayback copy of legislation.gov.uk, Jan 2026) `a1f0705e`; PPN 023 "2026 Threshold amounts" `a48a715f`. Scotland: its own thresholds and the Procurement Reform (Scotland) Act 2014 `610d1285`, `80e9d574`.
2. **Small purchases:** below £30,000 including VAT (sub-central) no notice duty `3e73447b`; force rules still ask for three quotes from £5,000 `b6137ba6`.
3. **Bands (VAT included, from 1 Jan 2026):** £30,000 sub-central and £12,000 central for a below-threshold notice `3e73447b`; £207,720 sub-central and £135,018 central for the full Act `a48a715f`. Scotland: £207,720 for other bodies under the regulations `610d1285`; the 2014 Act thresholds "remain unchanged from the levels set in 2014" `80e9d574`.
4. **Utilities and defence:** £415,440 for utilities goods and services and for defence and security `a48a715f`.
5. **Frameworks:**
   - **YPO 001148 Drones and Associated Services DPS**, "designed to meet the needs of all public sector organisations", published 5 January 2023, closing 5 March 2027 `9128c723`, `63564b65`; used by the Met (DFR docks) `b50d597d`, West Midlands Fire Service `5f3d8d88`, Leicestershire Police `232b235d`, `363e4c76`.
   - **KCS Y23046 Emergency Response, Rescue Equipment and Associated Services, Lot 4 Drones and Thermal Imaging:** suppliers include "Beechwood Equipment Ltd", "iRed Limited", "Rosenbauer UK Limited", "Terberg DTS (UK) Ltd" and "Vantage UAV Ltd (trading as Aetha)"; "All public bodies will have access" `dd69a2e3`; contract period to 30 June 2027 `47d42175`; used by BTP for the docks `f3f1a85f`, `dfd80c2c`. Lot per supplier ⚠ not checked.
   - **GCA Framework** (Kent and Medway fire drones) `dec46c70`; owner not identified ⚠.
   - BlueLight Commercial and CCS: no drone framework found ⚠ (BlueLight site did not answer).
6. **Joint purchases:** Suffolk and Norfolk `c765832b`.
7. **Rental and drone-as-a-service:** Leicestershire Police's drones under CPV "Financial leasing services" `363e4c76`.
8. **Innovation and pilots:** NPCC DFR trials and early adopter sites `967c1be3`.
9. **Gifts:** Derbyshire: "To refer all gifts, loans and sponsorship above £10,000 to the PCC for approval" `b6137ba6`. Other forces ⚠.
10. **Direct award:** a Home Office unit bought drones as "Below threshold - without competition" `1f8c75e9`.
11. **Changes in the last 24 months:** Act in force Feb 2025 ⚠; new thresholds from 1 Jan 2026 `a48a715f`; Scottish Act threshold consultation `80e9d574`; national police procurement planned `87ca498f`.
12. **Complaints:** Find a Tender lists "England - Procurement Review Unit", "Scotland - Single Point of Enquiry" and "Wales - Supplier Feedback Service" `97a33fb7`; court challenges ⚠ not covered.

## F. Permissions to fly drones and docks
1. **State flights (police).**
   - CAA: "Police UAS operations fall outside the scope of UK Regulation (EU) 2019/947", because they sit outside the Basic Regulation "as set out in Article 2" `2468df98`.
   - Still: the CAA must "ensure that police UAS operations take due regard of the safety objectives of the Basic Regulation, and that they are separated safely from other aircraft", and "the Air Navigation Order 2016 requirements still apply" `2468df98`.
   - Policy is open: "The CAA is actively engaged with the Department for Transport and other government agencies to establish suitable policy to cover this area" `2468df98`. The CAA page carries no date ⚠.
   - NPCC: "We've successfully launched a bespoke 'third way' in the regulatory sphere, flying as state aircraft for state needs but within a framework offering the regulator clear, timely and open assurance of our operations" (Supt Taryn Evans; no date on the page ⚠) `903fa2dc`.
   - Home Office (answer of 8 Sep 2025): "police forces must have due regard to the ANO" `6e2cd78e`.
   - Fire, ambulance and coastguard: no saved page says whether they are inside or outside the civil drone rules ⚠. The CAA's COVID-19 emergency-services exemption ORS4 No.1361 "allows a more flexible, but controlled, use of a small unmanned aircraft in support of the Police response" `f7ec033d`; its current status ⚠.
2. **Registration:** civil drones use "Get a Flyer ID or Operator ID" (CAA) `404bbe26`. No public register of police drones or police state-operator approvals found ⚠.
3. **Operator approval and training.**
   - The NPCC Drones Programme is "developing a bespoke training and accreditation pathway for police drone operators as well as working with the Civil Aviation Authority (CAA) to provide the necessary oversight on the safety aspects of police drone operations" `77cc4c1c`.
   - "We have written and rolled out courses for the new training framework and for the roles within our assurance structure, all of which underpins our Authorised Professional Practice" `903fa2dc`.
   - Civil operators: "PDRA01 Operational Authorisations, UK SORA-based Operational Authorisations" `404bbe26`.
4. **BVLOS and docks.**
   - BTP: "police forces are permitted to operate beyond this distance (Beyond Visual Line of Sight) under State Aircraft legislation" (ARPAS-UK, 2025, weak) `65ec3484`.
   - Airspace used for the Met: a Temporary Danger Area. NOTAM as quoted by sUAS News: "TEMPO DANGER AREA (TDA) EGTS186A INSTALLED WI 1.86NM RADIUS", "BEYOND VISUAL LINE OF SIGHT UAS OPS CONTAINED WHOLLY WITHIN THE TDA", active "until the 6th Of October 2025" (weak) `d48171a4`. Commentary: the CAA "created a TDA (Temporary Danger Area)" (opinion, weak) `63913b42`.
   - Short-notice TDAs drew pilot reports to CHIRP (DUASFB 15, January 2026) `a13c5bd0`.
   - Civil BVLOS without segregation: CAP 3040, "Unmanned Aircraft Operations in an Atypical Air Environment: Policy Concept", Fourth Edition `377e2762`; CAA AAE page `efff51af`.
   - No UK rule names a dock: CAP 3040 and the CAA police page have no dock words ⚠ (checked by grep) `377e2762`, `2468df98`. A dealer says it "obtained approval to conduct BVLOS DJI Dock operations in Atypical Air Environments" (weak) `013d8825`.
5. **Airspace restrictions:** Liverpool city centre, "A temporary flight restriction zone, specifically affecting drones", for a policing operation (3 December 2024) `0e2e7123`. NATS and AIP pages ⚠ not saved.
6. **Camera and privacy.**
   - Surveillance Camera Code of Practice ("Amended November 2021"): "issued by the Secretary of State under Sections 29 to 31 of PoFA 2012" `bca5d4e2`. The saved code text has no drone words ⚠.
   - "Comprehensive guidance on undertaking a DPIA is available from the ICO" `bca5d4e2`.
   - Home Office: forces "are subject to the requirements of the Air Navigation Order and Data Protection legislation when operating drones" `52b4d458`.
   - RIPA ⚠ not saved (legislation.gov.uk bot check).
7. **Dock site permits:** "We need flat load-bearing roofs and to have good line of sight out of building, power, connectivity, they need to be accessible but also secure" `7502c98f`. Met docks on "rooftops in the borough of Islington" (weak) `86ca9826`. No planning-permission page found ⚠.
8. **Civil operators** (ports, rail, grid, contractors): UK Reg 2019/947 as retained, Operator ID `2468df98`, `404bbe26`; AAE route for BVLOS `efff51af`, `377e2762`.
9. **Public records:** NOTAMs and TDAs (as quoted `d48171a4`); Contracts Finder award notices with values and suppliers `f3f1a85f`, `b50d597d`; written answers through the Parliament API `77cc4c1c`. No public list of police state-operator approvals ⚠.
10. **Time to permit:** not found ⚠. Trial history: the Norwich DFR trial `0473df3e`; BTP's "remote 'drone in a box' system" (2025) `65ec3484`; Cleveland "the latest force to implement" DFR `967c1be3`; the Met in Islington (Oct 2025, weak) `1d1d2dfd`.
11. **Chinese drones (DJI).**
    - No ban found. "Decisions on operational equipment are made independently by police forces"; "The National Protective Security Authority (NPSA) have issued guidance for security professionals" (9 May 2025) `9375b646`.
    - 13 Apr 2026: forces' choices are "operational matters for police forces"; "the NPCC Drones Programme is currently undertaking a review on the data and security risk implications associated with police use of drones" `77cc4c1c`. Outcome not found ⚠.
    - Press (weak): "The UK's largest police forces are using Chinese-made drones two years after UK security agencies warned them of the potential spying risks" `6efa5959`. The NPSA original ⚠ not saved.
    - A Home Office unit chose a drone because "the devices are built in the USA with no Chinese components" `1f8c75e9`.
    - The NPCC leans to UK-made: "Collaboration with British manufacturers has supported the development of sovereign drone solutions" `7502c98f`.
    - So: police buy and fly DJI docks today `f3f1a85f`, so a DJI dock lead is real; the NPCC security review is the risk to watch `77cc4c1c`.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "Bot check" means the robots.txt call itself got a Cloudflare "Just a moment..." page (HTTP `403`); legislation.gov.uk answers HTTP `202` with an empty body (AWS WAF challenge). We never solve a bot check.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | data.police.uk `/api/forces` | Home Office | Police force list | Free | Empty file (`200`) | JSON API | `2549d3b4` (no drone) | Universe import | None |
| 1 | Accounts | gov.uk; data.gov.uk (ONS codes) | GDS; ONS | Councils, prisons, fire authorities | Free | gov.uk blocks `/*/print$`, `/search/all*`; data.gov.uk blocks `/v1` | CSV download (ONS) | `1dddfef4`, `37c8736a`, `481af9cf` (no drone) | Universe import | None |
| 1 | Accounts | aace.org.uk; firescotland.gov.uk; spa.police.uk | AACE; SFRS; SPA | Ambulance services; Scottish fire; Police Scotland | Free | aace WordPress paths blocked; firescotland CMS paths blocked; spa.police.uk sitemap only | None | `c5ddd6a2`, `52694aef`, `e884725a` | Proof pages | None |
| 2 | Decisions | PCC sites and PDFs (derbyshire-pcc.gov.uk, dorsetpccpolice S3); fire authority PDFs (wyfs.co.uk, northwalesfire.gov.wales) | PCCs; fire authorities | Financial regulations, delegation, decisions | Free | derbyshire-pcc blocks `/wp-admin/`; dorsetpccpolice S3 answers `403` (AccessDenied, no robots file); wyfs and northwalesfire block only CMS paths | PDF | `b6137ba6`, `7eac1b86`, `4ae9a751`, `d937e531` (no drone) | Saved search; proof pages | ⚠ PCC decision logs per force |
| 3 | Tenders | Contracts Finder (contractsfinder.service.gov.uk) | Cabinet Office | Notices since 2015, with values and suppliers | Free | No robots file (`404`) | OCDS JSON per notice; search API | `f3f1a85f`, `dfd80c2c`, `b50d597d`, `ac4a3420` | Tender connector (OCDS) | None |
| 3 | Tenders | Find a Tender (find-tender.service.gov.uk) | Cabinet Office | All Procurement Act notices since 24 Feb 2025 | Free | No robots file (`404`) | OCDS release and record per notice | `97a33fb7`, `c765832b`, `dd69a2e3`, `1f8c75e9` | Tender connector (OCDS) | ⚠ Some notices and PDFs return `403` |
| 3 | Frameworks | ypo.co.uk; KCS (via Contracts Finder) | YPO; Kent County Council | DPS 1148; Y23046 Lot 4 | Free | ypo.co.uk bot check (`403`) | None; framework notices on Contracts Finder | `9128c723`, `63564b65`, `47d42175` | Proof pages | ⚠ Framework supplier lists |
| 3 | Thresholds | gov.uk guidance; assets.publishing.service.gov.uk; gov.scot | Cabinet Office; Scottish Government | Thresholds, below-threshold rules | Free | assets host: no robots file (`404`); gov.scot blocks `/search/`, `/news/?`, `/publications/?` | PDF and HTML | `3e73447b`, `a48a715f`, `610d1285`, `80e9d574` | Proof pages | None |
| 3 | Law | legislation.gov.uk | The National Archives | Acts and orders (Procurement Act, ANO 2016, PoFA, RIPA) | Free | Bot check (`202`, empty) | XML API (also behind the check) | Wayback copy `a1f0705e` | Manual only | ⚠ API access or accept Wayback copies |
| 4 | Budget | gov.uk grant report; referendum principles report | Home Office; MHCLG | Police grants, precept caps | Free | as gov.uk above | HTML and PDF | `b07dd815`, `4d0f04e6` (no drone) | Proof pages | None |
| 4 | Plans | gov.uk white paper and review | Home Office | Police reform | Free | as gov.uk above | HTML and PDF | `87ca498f`, `8e2683bc`, `2ed4e099`, `f9b1f3a3` | Proof pages | None |
| 5 | Grants | Parliament written answers | UK Parliament | Home Office drone money | Free | see row 8 | API | `52b4d458`, `6e2cd78e`, `77cc4c1c`, `d00d0f15` | Saved search | None |
| 6 | Permission | caa.co.uk | CAA | Police drone rules, AAE, CAP 3040, exemptions | Free | No robots file (`404`) | PDF publications | `2468df98`, `efff51af`, `377e2762`, `f7ec033d`, `404bbe26` | Saved search | ⚠ List of police state-operator approvals |
| 6 | Airspace | NOTAMs, TDAs (NATS) | NATS | Temporary airspace for dock BVLOS | Free ⚠ | Not checked ⚠ | ⚠ | quoted on `d48171a4` | Manual ⚠ | ⚠ |
| 7 | Privacy | gov.uk camera code; ico.org.uk | Home Office; ICO | Surveillance Camera Code; DPIA guidance | Free | ico.org.uk bot check (`403`) | None | `bca5d4e2` (no drone) | Proof pages | None |
| 8 | Parliament | questions-statements-api.parliament.uk; questions-statements.parliament.uk | UK Parliament | Written questions and answers | Free | API host: no robots file (`404`); HTML site bot check (`403`) | Documented JSON API | `77cc4c1c`, `9375b646`, `d00d0f15`, `85d0562b`, `de7739de` | Saved search (API) | None |
| 9 | Training | NPCC newsroom; Police Science magazine | NPCC; College of Policing ⚠ | Training framework, BVLOS pathway | Free | NPCC newsroom hosts allow all (`Disallow:` empty); magazine.science.police.uk CMS paths only; npcc.police.uk bot check (`403`) | None | `903fa2dc`, `7502c98f` | Newsroom feed ⚠ | None |
| 10 | Events | emergencyservicesshow.co.uk | Emergency Services Show | Exhibitors, talks | Free | Allows all | None | none saved (JavaScript shell) ⚠ | Event pages ⚠ | ⚠ Manual |
| 11 | News | news.npcc.police.uk; networkrailmediacentre.co.uk; suasnews.com; theaviationist.com; inews.co.uk; liverpoolexpress.co.uk; arpas.uk; chirp.co.uk; Google News | NPCC; Network Rail; trade and national press | DFR launches, dock stories | Free | news.npcc and networkrailmediacentre allow all; suasnews crawl-delay 45; theaviationist WordPress paths only; **inews forbids anthropic-ai, ClaudeBot, Claude-SearchBot, Claude-User, Claude-Web**; **arpas.uk and chirp.co.uk forbid ClaudeBot, anthropic-ai, Claude-Web**; liverpoolexpress allows all; news.google.com allows `/topics/`, `/stories/` and forbids ClaudeBot | Google News RSS | `967c1be3`, `0473df3e`, `6ede6d2c`, `8735b27e`, `d48171a4`, `63913b42`, `1d1d2dfd`, `6efa5959`, `0e2e7123`, `65ec3484`, `a13c5bd0` | Saved search; newsroom feed | None |
| 12 | Dealers | heliguy.com; coptrz.com | Heliguy (Colena Ltd); Coptrz | DJI dock sales, police DFR stories | Free | heliguy blocks cart and admin paths; coptrz allows all | None | `86ca9826`, `8c1e372f`, `9433f618`, `013d8825`, `bf02ce48` | Lead only | None |
| 13 | Competitors | Contracts Finder keyword search | Cabinet Office | Any non-DJI dock award | Free | as row 3 | Search API | none found ⚠ | Tender connector | None |
| 14 | Job ads | **not searched** ⚠ (candidates: police.uk jobs, force career pages) | | | Free | police.uk bot check (`403`) | ⚠ | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | No robots file (`404`) | Wayback API | `a1f0705e` | Fallback in the collectors | None |

Other hosts checked: btp.police.uk, london.gov.uk (MOPAC) and npcc.police.uk answer robots.txt with the bot check (`403`); npas.police.uk allows all but forbids ClaudeBot, anthropic-ai and Claude-Web; bluelightcommercial.police.uk did not answer.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** English (UK spelling).

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): GB maps to the English list (`COUNTRY_LANGUAGE.GB = "en"`). It already has drone, drones, UAV, UAS, unmanned aircraft; dock, drone-in-a-box, drone as first responder, DFR, DIAB; and M4TD and Matrice 4TD among the dock-only aircraft. **Missing UK words:** "drone in a box" without hyphens, "docking stations", "uncrewed", "Constabulary", "Fire and Rescue Service", "HM Coastguard", "control room". The English agency list carries US words ("sheriff", "fire department") that UK pages do not use.

1. **Drone:** drone, drones `7502c98f`; "Uncrewed Aircraft Systems (UAS)" `9375b646`; uncrewed aerial vehicles `c29c5c3c`; "unmanned aerial vehicle (UAV)" `8bfe574a`; RPAS ⚠ not on a saved page.
2. **Dock:** "Drone In a Box (DIAB)" `f3f1a85f`; "Drones in a Box (DIAB)" `dfd80c2c`; "drone and dock bundles" `b50d597d`; "a drone housed in a rooftop box" `8735b27e`; "weatherproof boxes" `967c1be3`; "remote 'drone in a box' system" `65ec3484`; "drone-in-a-box" `9433f618`.
3. **DFR:** "Drone as First Responder (DFR)" `967c1be3`; "Drone as First Responder Programme" `b50d597d`; "Drones as a First Responder" `d48171a4`; "BVLOS Pathway Programme" `7502c98f`.
4. **DJI as written:** "DJI Dock 3 + M4TD" `f3f1a85f`; "DJI Dock 3 units with thermal M4TD drones" `86ca9826`; "DJI Dock 2" `9433f618`; "DJI Matrice 4TD" `1d1d2dfd`; "DJI M4TD drones" `97a33fb7`; "DJI-manufactured drones" `c29c5c3c`.
5. **Competitors active in the UK:** no UK public-safety dock customer found for Skydio, Flock, BRINC, Nokia or Axon ⚠. Counter-drone suppliers (not DFR): "Aerial Armor" `5a10dec7`. Parrot Anafi USA SE at a Home Office unit `1f8c75e9`.
6. **Agency words:** "Constabulary" (Norfolk Constabulary) `967c1be3`; "Metropolitan Police Service" `b50d597d`; "Police and Crime Commissioner" `97a33fb7`; "Fire and Rescue Authorities" `481af9cf`; "West Midlands Fire Service" `5f3d8d88`; "HMCG" `4afc8c36`; "control room" `6ede6d2c`.
7. **Procurement words:** "Call-off from a framework agreement" `f3f1a85f`; "Call-off from a dynamic purchasing system", "mini competition" `b50d597d`; "Contract details notice" `97a33fb7`; "Below threshold - limited competition" `97a33fb7`; "Public Buying Organisation (PBO)" `47d42175`; "Framework Agreement Ref Y23046" `f3f1a85f`.
8. **Decision and budget words:** "Procurement Approval Document" `4ae9a751`; "contract standing orders" ⚠ (CSOs on the notice `c765832b`); "Financial Regulations" `7eac1b86`; "Police Main Grant" `b07dd815`.
9. **Permission words:** "Operator ID", "Flyer ID" `404bbe26`; "Atypical Air Environment (AAE)" `efff51af`; "Temporary Danger Area (TDA)" `63913b42`; "state aircraft" `903fa2dc`; "Authorised Professional Practice" `903fa2dc`; "DPIA" `bca5d4e2`.
10. **Counter-drone words (keep apart, not DFR):** "Counter Drones National Array" `5a10dec7`; "temporary flight restriction zone" `0e2e7123`.
11. **Event words:** no event page saved ⚠.

## I. Market context
1. **Drone and dock users.**

   | Body | What | Dock? | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | British Transport Police (with Network Rail, Project Falcon) | "ten plus (10+) Drones in a Box (DIAB)", DJI Dock 3 + M4TD, iRed, £286,587, 3 Sep 2025 to 2 Sep 2028; flown from a control room in London | **Yes, DJI Dock 3** | Official award notice | `f3f1a85f`, `dfd80c2c`, `6ede6d2c` |
   | Metropolitan Police Service (for the NPCC DFR programme) | "drone and dock bundles", Colena Ltd, £363,353.54, 1 Apr 2026 to 31 Mar 2028; docks on Islington rooftops | **Yes (dock words); DJI likely** (vendor and press only ⚠) | Official notice for the dock; weak for the brand | `b50d597d`, `ac4a3420`, `86ca9826`, `1d1d2dfd` |
   | The Police and Crime Commissioner for Cambridgeshire | "2 x DJI M4TD drones for training team", Drone Safe Register Ltd | **Implied (M4TD is dock-only)** ⚠ no dock word on the notice | Official notice | `97a33fb7` |
   | Cleveland Police | DFR, "drones stationed in weatherproof boxes", flown from the control room | **Yes (dock words); maker not named** ⚠ | NPCC release | `967c1be3` |
   | Norfolk Constabulary | DFR trial in Norwich with the NPCC, Home Office and UEA; "DJI Dock 2" per Heliguy | Yes; DJI per vendor only ⚠ | NPCC release; vendor | `0473df3e`, `9433f618` |
   | West Midlands Police | DFR "drones flying in Coventry", operated remotely from Birmingham | Maker not named ⚠ | Vendor (weak) | `8c1e372f` |
   | Thames Valley and Hampshire and Isle of Wight, North Yorkshire, Cheshire | NPCC DFR early adopter sites | Maker not named ⚠ | NPCC release | `967c1be3` |
   | Suffolk and Norfolk PCCs | "Supply of Drones", Coptrz, £69,793 including VAT | No dock word | Official notice | `c765832b` |
   | Fire: West Midlands, Kent and Medway, Hereford and Worcester | Hand-flown drone fleets | No | Official notices | `8bfe574a`, `dec46c70`, `20acc0a5` |
   | HM Coastguard (MCA) | Drones and training, iRed | No | Official notice | `de00ad34` |
   | Police Scotland | Drones since 2019 (Aberdeen, Inverness, Glasgow) | No dock found ⚠ | SPA | `e884725a` |

2. **DJI dealers selling to public bodies:** iRed Limited (BTP docks `f3f1a85f`; HMCG `de00ad34`; Leicestershire Police `363e4c76`); Colena Ltd, trading as Heliguy (Met docks `b50d597d`; Historic England M350 `377f735d`; UKRI "Supply of DJI Dock drone unit, servicing and spares", £28,707.92, Dec 2024 `a77ed2e0`); Coptrz (Suffolk and Norfolk `c765832b`; Hereford and Worcester FRS `20acc0a5`); Drone Safe Register Ltd (Cambridgeshire M4TD `97a33fb7`). DJI's own UK dealer list did not render ⚠.
3. **Competitors and networks:** no Skydio, Flock, BRINC, Nokia or Axon dock contract with a UK public-safety body found ⚠. **Switching windows:** BTP contract ends 2 September 2028 `f3f1a85f`; Met contract ends 31 March 2028 `b50d597d`. **Who pays:** the Met call-off is "for the NPCC Drone as First Responder Programme" `b50d597d`, Home Office funded `d00d0f15`.
4. **Bodies, strategy, media:** NPCC Drones Programme and BVLOS Pathway Programme `7502c98f`; NPCC Aviation Strategy (2025-2035) `77cc4c1c`; NPAS (Home Office "£10.6m to NPAS in FY2025/26") `77cc4c1c`; trade media sUAS News `8735b27e` and ARPAS-UK `65ec3484`; CHIRP drone bulletin `a13c5bd0`. Events ⚠ none saved.
5. **Parliament:** "over £4m" in FY24/25 for police drone programmes `52b4d458`; NPCC Drones Programme "£2.3m in FY2025/26" `77cc4c1c`; BVLOS answer `85d0562b`; fire drones answer `de7739de`; DFR answer (10 Sep 2026) `d00d0f15`.
6. **Price benchmarks** (purchases unless said):
   - BTP, 10+ DJI Dock 3 + M4TD with maintenance and warranty: £286,587 for the call-off, VAT not stated `f3f1a85f`. At most about £28,659 per dock set ⚠ (our arithmetic; exact count "ten plus").
   - Met, drone and dock bundles: £363,353.54 for two years, VAT not stated; number of bundles not stated ⚠ `b50d597d`.
   - Cambridgeshire, 2 DJI M4TD: £13,335.32 excluding VAT, £16,002.38 including VAT `97a33fb7`.
   - Hand-flown fleets (VAT not stated ⚠): WMFS £39,600 `8bfe574a`; Kent and Medway fire £37,156 `dec46c70`; HMCG £41,862.29 `de00ad34`; Leicestershire Police £76,040 (leasing CPV) `363e4c76`; BTP £37,000 (2024) `9c0fc403`; Hereford and Worcester FRS £28,562 `20acc0a5`. Suffolk and Norfolk £69,793 including VAT `c765832b`.
7. **Dealer channel and frameworks:**
   - YPO DPS 001148 `9128c723`: the Met `b50d597d`, Leicestershire `363e4c76`, WMFS `5f3d8d88`.
   - KCS Y23046 Lot 4: iRed and "Vantage UAV Ltd (trading as Aetha)" among the suppliers `dd69a2e3`; BTP docks `f3f1a85f`; HMCG ⚠ (lot not re-checked) `4afc8c36`.
   - Counter-drone, keep apart: Home Office "NPCC Counter Drones National Array" framework, £8,000,000, Aerial Armor `5a10dec7`.

## J. Gaps and owner decisions
1. **Approach forces through the frameworks and dealers.** Decide whether marketing works the six DFR forces and the eight joining `d00d0f15` through the KCS Y23046 Lot 4 and YPO DPS 1148 frameworks `dd69a2e3`, `63564b65` and with the dealers iRed and Heliguy (Colena) `f3f1a85f`, `377f735d`.
2. **Get the NPCC data and security review outcome** (announced 13 Apr 2026) `77cc4c1c`. If it restricts DJI, UK leads change; ask the NPCC Drones Programme or watch Parliament ⚠.
3. **Confirm the Met's dock maker** on an official page (a MOPAC or DMPC decision, a Met release, or the contract) so the Met can reach Confirmed ⚠. Also Cleveland, West Midlands, Thames Valley and Hampshire, North Yorkshire and Cheshire ⚠.
4. **legislation.gov.uk is behind an AWS WAF bot check** (`202`, empty body), and **questions-statements.parliament.uk behind a Cloudflare check** (`403`). Decide: accept Wayback copies and the Parliament JSON API, or paste law texts by hand (ANO 2016, PoFA 2012, RIPA, the Procurement Act commencement).
5. **Find a Tender access.** Notices since 24 Feb 2025 are on Find a Tender; some notices and PDFs answer `403`. Decide on a Find a Tender OCDS connector for GB (and Contracts Finder OCDS) ⚠.
6. **Scotland and Northern Ireland are not covered.** Police Scotland, SFRS, PSNI, NIFRS, the SPA and the Scottish and NI procurement rules beyond thresholds ⚠. Decide whether to run them as a second pass.
7. **Approve the word list** in H, and add the missing UK words to the English list (or a GB override) ⚠.
8. **Other gaps:** police signing names per force; MOPAC limits; Welsh councils and fire services; ambulance and coastguard flight rules; dock planning permission; time to permit; job ads; events; DJI's UK dealer list; KCS lot per supplier; BlueLight Commercial and CCS frameworks; the 2026 to 2033 KCS successor framework ⚠.
9. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Every one of the 79 GB pages saved in Phase 0 is cited above. None had text that did not match its address (the pdf-save temp-file clash did not touch GB). Thin or partial but cited:
- `87ca498f` and `8e2683bc` (white paper): both cut short (about 221k and 224k characters); later chapters missing.
- `685af7b8`: gov.uk marks the MCA and RNLI page Withdrawn (2018 trial).
- `d937e531`: the delegation table columns are scrambled.
- `f7ec033d`: COVID-19 exemption, 415 characters; current status not on the page.
- `404bbe26`: saved from the registration address but stored as the CAA drones hub (caa.co.uk/drones/), 862 characters.
- `481af9cf`, `c5ddd6a2`, `52694aef`: short pages (a few hundred characters each).
- `bca5d4e2`: the right law text, but no drone words.
- `0e2e7123`: counter-drone airspace, not DFR.

## Full page ids
Every id cited above, in full (sorted):
```
013d8825-9099-4225-bd3f-415a377e14bb 0473df3e-ff8c-4d9e-aba5-2ea11fff41b8
0e2e7123-5c41-42d4-bd36-c7b89e2522ae 1d1d2dfd-e19d-4b89-96c8-e42198124336
1dddfef4-3611-47ca-a375-0d77a804eb8c 1f8c75e9-f6a7-45cc-bb56-8e6d0c8f05c8
20acc0a5-604b-4d29-b744-d64dd4320159 232b235d-e25e-4f7d-ade9-f0cd7e94db5a
2468df98-9fc9-4208-a137-366ca82c0697 2549d3b4-a9a5-4aa8-b76b-f076e83606e5
2ed4e099-8faf-49f9-b930-38ff19b0de5a 363e4c76-a36f-48f3-9f9d-bfa8e0d9949c
377e2762-1f89-41dd-a178-65dcdf8769ee 377f735d-6da5-458b-8b0a-659ae8b95e3e
37c8736a-10d1-41fd-a376-c04c42c25f4f 3e73447b-7d86-495b-9d52-f86f576b2e0f
404bbe26-fd8c-4500-bcca-b5e8a7b193d9 47d42175-16ff-4121-932e-eccf1ad94aee
481af9cf-fe38-4149-8955-fa0d4b64979e 4ae9a751-9021-4660-95ec-7f1cea53433e
4afc8c36-442a-47cc-9f6e-15c2eb0cce99 4d0f04e6-9b64-4c1b-8450-9f22f851f696
52694aef-9d98-4d75-a00c-444afbd7ba32 52b4d458-73a6-4464-96ac-3028904624bf
5a10dec7-775b-4019-bfc7-36b78fa76b4b 5f3d8d88-f3c1-4a1c-9c5e-c0ca1059ec51
610d1285-0024-4751-a8a0-a6ceecfc91bd 63564b65-ab6f-4071-99f7-1b59d99fc596
63913b42-9a47-45a2-a9dd-40db5f587cdd 65ec3484-4704-44b4-874d-5de08ddda3a6
685af7b8-d979-46bb-bcbe-4b93dfc68513 6e2cd78e-3a46-4ef0-adcf-07625257a102
6ede6d2c-316b-4c32-8910-71f5e387bfae 6efa5959-fa28-4b41-b137-28ec4049acd0
7502c98f-2a5d-49a1-bb18-0f0fc02da659 77cc4c1c-9532-4400-b6e8-5c2a66a9f01f
7eac1b86-a2ab-4955-9a17-02f216498c1f 80e9d574-081b-4f6e-99e7-0f9731abc8b6
85d0562b-634a-41e4-8034-5391195da2bd 86ca9826-fda7-4a77-adae-d74a78f306b4
8735b27e-355b-4413-a901-6ba0e536d5ad 87ca498f-d306-470c-91c6-ed0e900c92ec
8bfe574a-4068-4f47-ae17-94761e554adf 8c1e372f-4592-4899-8f9c-0705ab9328c2
8e2683bc-7134-4212-8c33-06fe420b6c74 903fa2dc-7a9f-49d7-8240-c45ac38d0157
9128c723-68e5-49f2-a4fc-4341d8c195f3 9375b646-79a9-4912-9dbf-585febaf943b
9433f618-b0ce-4ad4-a6e9-3ea6b116254f 967c1be3-8115-4d54-a9e7-8ce7917559fd
97a33fb7-fe45-42f7-9839-c13f7728f57b 9c0fc403-d503-4268-8c4a-300c5e6bbd1a
a13c5bd0-6fe5-423d-a653-3705518f774f a1f0705e-eec4-4c05-9ffe-2c27b8fc4ae1
a48a715f-852f-4727-8c3f-fb5f83001ad3 a77ed2e0-c5b0-4751-9f2d-2116a46d7b59
ac4a3420-1e93-4f8f-b892-3d50bf52960b b07dd815-de2e-4613-bb91-39c571b29af2
b50d597d-afc2-41e2-b44e-3292778ab63d b6137ba6-ccac-4f49-a6b5-4e07f184d065
bca5d4e2-12b6-4f88-8cc2-e5d3d375dd29 bf02ce48-ec98-4817-84c5-ac4dcd0c9094
c29c5c3c-7ae7-4fed-8119-d72174906888 c5ddd6a2-f121-4bf9-8f0a-42523a94b937
c765832b-6e85-4a58-8936-74fcbc3f6b39 d00d0f15-3c58-4c22-801a-b549adc65624
d48171a4-7b8c-47f0-8f31-a3da410cbee0 d937e531-27c9-47e3-8614-501c2213733a
dd69a2e3-1f64-4bb5-a208-3b4f24534fe1 de00ad34-d7a8-4b36-a741-10f81e076c39
de7739de-8e8c-49f6-a7ad-946cd63803a1 dec46c70-7215-419d-88f0-3a6d74b89a89
dfd80c2c-3aaa-4b5c-bd9a-2204740f2646 e884725a-dcf7-471c-b621-997240b5ced7
efff51af-9438-4734-a147-145c6af7f6ce f01b7815-2bf7-4e5c-8fc4-8ce11be8683a
f3f1a85f-df14-465f-b6db-6827c1885ada f7ec033d-4c15-4446-8d73-77d6a57d17fc
f9b1f3a3-e1de-4a4a-b85c-7c44e5c57fd3
```
