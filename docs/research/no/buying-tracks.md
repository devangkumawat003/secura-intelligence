# Norway: every way an agency can get a drone or dock, and how to track each

Norway · 3 Nov 2026, extended on 5 Nov 2026 to every route · Companion to `buying-process.md` (who decides, money bands, the rules of each route; the route numbers match). Each track names the document it leaves, where that document is published, and the research source (`feed`) that watches it. Ids are saved pages; ⚠ = not yet checked.

## Buying routes

| # | Route | Typical case | Paper trail | Where published | Research source |
| --- | --- | --- | --- | --- | --- |
| 1 | Small buy outside procurement law (< NOK 500,000 excl. VAT, since 1 Jul 2026) | One or a few drones for a fire service; Ofoten Brann IKS crowdfunded a drone (limit NOK 150,000) `dfa4b599` | Budget line; invoice; maybe a case paper; a protocol where the buyer's own rule asks for one (Lindesnes `5779f7fa`) | Municipal or IKS budget papers; public journal | `budgets-plans`, `councils`, `fire-iks` |
| 2a | Part I buy, no notice (0.5–1.3M) | Several drones, training | Protocol (FOA § 7-1 (3)) `261790a1`; a voluntary Doffin notice is possible `f1a97aa1` | Not published; open on request (offentleglova) | `einnsyn` ⚠ (see below) |
| 2b | National notice (1.3M up to 1.63M state / 2.5M others) | A fire IKS buying drones plus service; Bergen brannvesen thermal drone, Doffin 2020-351074 ⚠ (not saved) | Doffin notice and award | Doffin | `procurement` |
| 2c | EEA tender (≥ 1.63M state, ≥ 2.5M others, ≥ 5M utilities and FOSA) | PFT drone framework `0aeb71e3`; Innlandet fylkeskommune drones, NOK 8M `b26d2b0f`; Statnett drone framework, NOK 35M `527907c1` | Doffin notice forwarded to TED (FOA § 21-1); award notice within 30 days of signing (§ 21-6 (1)) | Doffin + TED | `procurement` |
| 3 | Central purchasing / framework | PFT "Drone systems" (TED 769513-2025, NOK 300M, lot 3 DFR NOK 150M) `f6c80c10`, open only to PFT, PST and Forsvarsmateriell (FOA § 26-1 (3)) `261790a1`; Kystverket RPAS framework 2018 `15cac48b`; municipal purchasing partnerships such as OFA IKS `8844f8a3` and NRI `6f7a9f3e` | Framework notice naming the buyers; call-offs need no award notice, and a protocol only when competition is reopened (§ 21-6 (2), § 25-5 (3)) | TED/Doffin; call-offs mostly not published (buyer's archive, annual reports) | `frameworks` |
| 4 | Dynamic purchasing system or qualification scheme | Forsvaret "DPS - Drone Systems (RPAS)", NOK 600M, 120 months `788141d5`; qualification schemes only for utilities (BKK helicopter services `c788c292`) | The DPS or scheme notice, then one award notice per contract (FOA § 26-7) | Doffin + TED | `procurement`, `frameworks` |
| 5 | Joint buy by several bodies, IKS or host municipality | Kystverket + Sjøfartsdirektoratet + Strålevernet + Kystvakten (2018) `15cac48b`; PFT + PST + Forsvarsmateriell (2025) `f6c80c10`; Nordic defence agreement to prepare joint drone buys (22 Oct 2025) `9f542f20` | One notice listing all buyers; the cooperation agreement in each council's papers | Doffin/TED; council papers | `frameworks`, `councils` |
| 6 | Buying from your own IKS or company (in-house, "utvidet egenregi") | ⚠ No drone example found. Midt-Norge 110-sentral IKS runs shared drone work in the SINTEF project `d84e4740` | No notice; cooperation agreement, selskapsavtale, budget papers | Council and IKS papers | `councils`, `fire-iks` |
| 7 | Rental, leasing or service from an operator | KBR's DFR with UAS Norway flying (UAS Norway "har det flyoperative ansvaret") `91e4d2c0`; NRBR with Andøya Space Center `09f24ebd`; Finnmark fylkeskommune drones plus three years of flight service, TED 411667-2025 `a3409b7b`. The state drone rule allows a company "registrert i Norge som har avtale med en offentlig virksomhet" (as reported `3e9b9750`) | Service or lease contract | Doffin if above 1.3M; otherwise budget papers | `fire-iks`, `news` |
| 8 | Innovation procurement (innovation partnership, pre-commercial procurement) | Sykehuset Innlandet pre-commercial pre-project on drone transport of blood samples (2020) `b59e9a9f` ⚠ outcome not saved | Doffin/TED notice for an innovation partnership; for a pre-commercial procurement, the funding decision and the market dialogue | Doffin/TED; Forskningsrådet; trade press | `procurement`, `funding`, `news` |
| 9 | Pilot, research project, grant or gift | SINTEF, Røros U-space and drone hangars, 2026–2029, Norges forskningsråd `d84e4740`; POD national DFR pilot to 2028 `7ca4cb8a`; Aero-aid, NOK 24M `545f71a9`; JD grant to rescue volunteers (may fund "utstyr") `25211e7f`; Norsk Tipping surplus to Røde Kors, RS, Norsk Folkehjelp `86436070`; BMVI (Norway takes part as a Schengen state) `0eeaecb4`; gifts (Moss sends gifts over 100,000 to the formannskap `f0b85c10`; the police may accept equipment `4010d3b7`) | Project page; grant letters; annual reports; council papers or gift register; fundraiser page | SINTEF/Forskningsrådet; politiet.no; regjeringen.no; organisations' reports; council papers | `news`, `funding`, `councils` |
| 10 | Defence route | Forsvarsmateriell under LOA/FOA/FOSA; classified buys not announced `3ee71fba`; Forsvaret's own drone DPS (route 4) `788141d5` | Doffin when announced; nothing when classified | Doffin | `procurement` |
| 11 | Exception: urgency, single supplier or compatible add-on | Adding docks to an existing dock network (FOA § 13-4 b, c) `261790a1`; intention notice Doffin 2024-110631, drone delivery ⚠ (not saved) | Protocol with the reason (§ 25-5 (2) e); a voluntary intention notice (§ 8-18, § 21-5) | Doffin (and TED above the threshold) when a notice is used | `procurement` |

Route 12 in `buying-process.md` (complaints and control) is not a way to buy. What it adds for tracking is access to papers, in the public journal row below.

## Traces that appear whatever the route

| Step | Trace | Where | Research source |
| --- | --- | --- | --- |
| Risk analysis | ROS analysis naming drones (brann- og eksplosjonsvernloven § 9) `0b49360b` | Municipality, sent to DSB | `budgets-plans` |
| Money in the budget | Investeringsplan / økonomiplan line (IKS representantskap, kommunestyre) `9b2e79d6`, `2b71fa9c` | Municipal and IKS sites, meeting systems | `fire-iks`, `councils` |
| State money | Tildelingsbrev line or task (police 2026: develop drone capacity) `4d7919f3` | Ministry websites (must be published, `ebdfee4c`) | `budgets-plans` |
| Flight approval | Declaration or operating permit from Luftfartstilsynet (state drone rule, in force 15 Jul 2026) `7f37ef2b` | Not public; news may report it `3e3627b7` | `state-flight`, `news` |
| Rescue coordination | Agreement with HRS for SAR operators (rule § 6, guidance `54711d48`); flights logged in HemsWX `76c939ed` | Not public | `state-flight` |
| Pilots | Training (UAS Norway course for new fire services, 11–12 Nov 2026) `3e3627b7` | Trade press, events | `training`, `events` |
| Public journal | Letters, contracts, case numbers; bids and the protocol may be withheld until the supplier is chosen, then can be requested (offentleglova § 23 (3)) `4b2ede2a` | eInnsyn (state and many municipalities) `ac0f1f9b` | `einnsyn` ⚠ |
| Framework call-off | Usually none: no award notice, and a protocol only if competition is reopened (FOA § 21-6 (2), § 25-5 (3)) `261790a1` | Buyer's archive, annual reports | `frameworks`, `budgets-plans` |
| Purchasing partnership | Member lists; only buyers named or registered when the framework was announced may call off `1e69a4cd`, `8a11298d` | Partnership and municipal sites | `frameworks` |
| Gift or donation | Gift decision (Moss: over 100,000 to the formannskap) `f0b85c10`; fundraiser page `dfa4b599` | Council papers, gift register, fundraising sites | `councils` |

## Portals and their terms (checked 3 Nov 2026)

- **Doffin** (doffin.no): national notice database run by DFØ. Buyers publish through their tender tool (KGV), and Doffin mirrors the notices and forwards EEA notices to TED `1f93e2d7`. robots.txt allows everything. Notice pages need JavaScript (our fetch of a notice failed). DFØ has a notices API on Azure API Management, aimed at tender tools sending notices, "Access to using this API requires you to sign up" `3bcd8d5b`; the public search endpoint (api.doffin.no/public/v2/search) answered "missing subscription key". ⚠ The search-API terms are not read; the owner would need to register for a key.
- **TED**: Norway's EEA notices land here via Doffin (FOA § 21-1) `261790a1`. Free and machine-readable; already used (`f6c80c10`).
- **Tender tools**: PFT used EU-Supply (buyer profile on eu.eu-supply.com) `f6c80c10`. ⚠ Mercell and Visma TendSign are not yet confirmed from a saved page.
- **eInnsyn**: shared public journal (Digitaliseringsdirektoratet with Oslo kommune) `ac0f1f9b`. Its robots.txt disallows `/sok`, `/saksmappe`, `/moetemappe` and `/api/`, and api.einnsyn.no's robots.txt says `Disallow: /`. So we do **not** collect from it automatically; flagged for manual use (one test call answered before the robots check was read, and nothing from it was saved).
- **Municipal meeting systems** (møteinnkalling, protokoll): each municipality uses its own vendor portal (one search hit was an Elements cloud "publikum" page). ⚠ Not mapped; read per municipality through `councils`.

## How to track one agency
Watch four feeds for it:
1. Its municipality's or IKS's budget, økonomiplan and representantskap papers (drone, drone i boks, DFR, hangar, termisk drone).
2. Doffin and TED (CPV 35613000 "Unmanned aerial vehicles").
3. News in Norwegian (bokmål and nynorsk).
4. Its own site (annual report, ROS analysis, plans).

What each step of `buying-process.md` (step by step) leaves:
1. ROS analysis or plan naming drones (step 1).
2. Budget, økonomiplan or investeringsplan line for drones; for an IKS, the representantskap papers (step 3).
3. Delegation and case papers in the municipal meeting system (møteinnkalling, protokoll) (step 4). ⚠ Meeting-system vendors not mapped yet.
4. A Doffin notice from 1.3M; TED from 1.63M (state) or 2.5M (others) (steps 5–7). Below 1.3M there is no notice, only the protocol, which is open under offentleglova and may show up in public journals.
5. Joining or calling off from a framework (step 6).
6. News of first use; declarations and permits themselves are not public (steps 8–10).

Each hit lands as an AI suggestion on the account's Review page, so the agency is seen moving: risk analysis → budget → tender or framework call-off → declaration/permit → in use.

In the app these become the account's buying signals: stage (Intent → Procurement → Deployed), tender facts, and a dock fact once a dock is named.
