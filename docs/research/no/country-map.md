# Norway: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 5 Nov 2026. Page ids are saved pages (`./scripts/research/sweep.sh show NO <full id>`). Detail lives in:
- `buying-process.md` and `buying-tracks.md`
- `money-flows.md` and `sources.md`

⚠ marks anything not confirmed on a saved page.

## A. Country basics
- **Languages:** bokmål and nynorsk (both official Norwegian); Sámi in the north. Search in bokmål and nynorsk: the 2025 police drone money appears in nynorsk ("Midlar til dronar") `94ce2a20`.
- **Levels:** state; 15 county authorities (Oslo is both county and municipality); 357 municipalities; inter-municipal companies (IKS), host-municipality arrangements; 10 county governor offices (state, regional).
- **EEA member:** EU procurement directives apply through the EEA; TED is used.
- **Recent changes:**
  - 2024 county splits.
  - Procurement floor raised to NOK 500,000 on 1 Jul 2026 `b0e6d3d7`.
  - State drone regulation in force 15 Jul 2026 `7f37ef2b`.
  - Police Directorate budget chapter folded into kap. 440 in 2026 `9c87bc02`.

## B. The accounts
766 accounts, each with a proof page and a brreg number (`scripts/seed/universe/eu/no*.json`).

| Segment | Bodies |
| --- | --- |
| Police | One national service, Politiet, with POD, 12 districts and special units; plus PST (separate) |
| Fire | 193 fire services, many as IKS; 12 110 centres (7 separate legal bodies; the rest sit inside a fire service, per DSB's list `91a8e7c7`) |
| Civil protection | DSB with Sivilforsvaret's 20 districts; the 10 county governors |
| Search and rescue | HRS; 10 volunteer organisations (FORF members) |
| Health and EMS | 4 regional health authorities, 18 hospital trusts, the air ambulance company, Sykehusinnkjøp |
| Coast | Kystvakten (under Forsvaret), Kystverket |
| Customs | Tolletaten |
| Prisons | KDI, 5 regions, 30 prisons |
| Defence | Forsvaret, Heimevernet, the military police regiment, Forsvarsmateriell |
| Ports and airports | Avinor and 43 airports; Torp, Stord; 15 ports |
| Municipalities | 357 municipalities, 14 county authorities |
| Environment and forestry | Miljødirektoratet, SNO, Statskog, NVE |

- **Official registers:** brreg Enhetsregisteret (open API), SSB classifications 131/104, DSB's 110 list `91a8e7c7`, kriminalomsorgen.no, Avinor's airport list, Kystverket's TEN-T port list.
- **Separate buyers vs units:** police districts are units of Politiet; PFT buys for police. IKS fire services and hospital trusts are their own legal buyers.

## C. The buying hierarchy
**Fire (municipal or IKS):**
1. **The need:** the fire chief or drone project lead proposes. The case paper is the saksfremlegg. At KBR the plan grew in steps: small drones, then thermal, then "drone i boks" `91e4d2c0`, `3280704a`.
2. **The budget:** the IKS board proposes; the **representantskap** (owner municipalities) adopts budget, økonomiplan and investeringsplan; each owner council votes its share (`9b2e79d6`, `2b71fa9c`). For a municipal fire service, the council adopts the plan (kommuneloven § 14).
3. **The purchase:** the municipal director or IKS manager buys within the budget, under the delegation rules (Elverum `cac1b75c`).
4. **Supervision:** DSB (fire law § 9–10); the municipal auditor.

**Police:**
1. Politiet asks; the allocation letter from the Justice Ministry sets the task: "videreutvikle dronekapasiteten" `4d7919f3`.
2. PFT runs the frameworks.
3. The police's national preparedness centre flies the DFR pilot `7ca4cb8a`.

**State agencies:** the agency head holds budget authority and can delegate it in writing (economy regulations 2.5.2.1) `ebdfee4c`.

**Health:** trust boards set the budget; Sykehusinnkjøp buys `91c6c707`, `006825c2`.

## D. How the money flows
- **State agencies:** Stortinget's chapters and posts, then the allocation letter. Drones normally come from the operating post 01 (police kap. 440 post 01, NOK 25.4bn in 2026), not the small investment post 45. The 2025 NOK 30.3M "Midlar til dronar" went on post 01 and was framed as drone-incident capacity (likely counter-drone) `94ce2a20`, `9c87bc02`, `22b09094`.
- **Municipalities:** about 72% is free income (tax plus block grant). There is **no earmarked state grant for fire services** `7891a3a8`. IKS costs are split by population (KBR: Kristiansand 78.3%), and equipment is loan-financed `2b71fa9c`.
- **Grants and outside money:**
  - **County governors' project grants (prosjektskjønn):** a public database. Ringebu got NOK 900,000 for fire drones (2026–2029) `2f1516dc`.
  - **Forskningsrådet:** SINTEF fire drones and hangars, NOK 21.5M `65d294f3`; Aero Aid health drones, about NOK 24M `949f5f9b`.
  - **EU:** BMVI through police kap. 440 post 48 (NOK 282.1M, 81M for the Russian border) `9c87bc02`; UCPM through DSB `cc171e03`; Interreg Green Flyway `2ab9151a`.
  - **Volunteers:** Norsk Tipping NOK 619.3M (2026) `86436070`; the JD grant through HRS (kap. 455 post 71, NOK 89.5M, may buy equipment) `9c87bc02`, `25211e7f`; Gjensidigestiftelsen (FORF 117M + 30M; **no public bodies**) `289b9535`; Sparebankstiftelsen grant pages `5f520073`.
- **Defence:** NOK 100M proposed for a national drone programme in 2027 `8730cb0e`.
- **Avinor:** self-financing `a84e6164`.
- **Budget calendar:** the state budget is proposed in October and adopted in December, with a revised budget in May–June; municipal budgets are adopted in December. ⚠ The calendar dates are not checked on a saved page.

## E. Buying routes and money bands (NOK excl. VAT)
- **Below 500,000:** procurement law doesn't apply `b0e6d3d7`. But most municipal purchasing rules still ask for **three written quotes from 100,000** (Kristiansund `6e4babb9`, Lindesnes `5779f7fa`, Senja `7c34d03e`; all still written for the old floor). DFØ recommends this room for pilots and proofs of concept `e9e65130`.
- **500,000–1.3M:** Part I, protocol `261790a1`.
- **1.3M+:** Doffin notice.
- **EEA thresholds** (Doffin + TED), since 21 Apr 2026: 1.63M for state bodies, 2.5M for others `261790a1`, `54a419d0`.
- **Utilities and FOSA:** 500,000 floor; EEA threshold 5M `2930ad50`, `8280bd50`.
- **Frameworks:** only buyers named in the notice may call off (FOA § 26-1 (3)) `261790a1`. Call-offs need no award notice, so they are mostly invisible.
  - **PFT "Dronesystemer"** (2025, NOK 300M): buyers PFT, PST, Forsvarsmateriell; Lot 3 DFR (NOK 150M) won by Equipnor, ELEFUN and Nokia `f6c80c10`.
  - **2021 police framework:** also covered Tolletaten, DSB and Kriminalomsorgen `90e1a009`, `150a8904`.
- **Dynamic purchasing system:** Forsvaret's DPS for buying and hiring drones, NOK 600M over 120 months `788141d5`.
- **Purchasing partnerships:** about 70% of municipalities are in 36 of them `8a11298d`. Molde's purchasing unit buys for Nordmøre og Romsdal brann og redning IKS `91557b8c`. No drone framework among them.
- **Rental and drone-as-a-service:** counted as goods; a service with no total counts as 48 months of payments (FOA § 5-4) `261790a1`. The operator holding the permit must control the flight `cd5ad92a`. Examples: Finnmark county (drones plus 3 years of service) `a3409b7b`; KBR flown by UAS Norway `91e4d2c0`.
- **Innovation:** innovation partnership, pre-commercial procurement (Sykehuset Innlandet blood-sample drones, 2020 `b59e9a9f`), pilots under 500,000.
- **Gifts:** not a procurement; municipalities have their own gift rules (Moss `f0b85c10`).
- **Complaints:** KOFA (public, searchable) `5d076cd8`.
- **Pending changes:** the repeal of the basic principles (LOA § 4) is passed but not in force; a national notice duty matching the EEA thresholds is only signalled `b0e6d3d7`, `1f534ca1`.

## F. Permissions to fly
1. **State aircraft:** the state drone regulation (forskrift 15 Jan 2026 nr. 48), in force 15 Jul 2026. It covers police, customs, search and rescue, fire, border control and Kystvakten `7f37ef2b`.
2. **Registration:** operators register at flydrone.no. The register is not public `86f05774`.
3. **Declaration** to Luftfartstilsynet: under 25 kg and within sight; fire services can declare and fly at once `3e3627b7`.
4. **Docks:** the specific category with an operating permit (SORA). Luftfartstilsynet's page names "docking-stasjoner, drone-in-a-box" `ae6ab935`. KBR has such a permit (May 2025) `f827cc37`.
5. **Airspace:** within 5 km of an airport, the local air traffic unit (Avinor, Ninox Drone app); at an incident, the incident commander; in a rescue, HRS `7f37ef2b`, `76c939ed`.
6. **Privacy:** Datatilsynet (2023 case against Oslo police) `19054dfb`. No municipal camera permission exists.
7. **Training:** Politihøgskolen and the police drone unit (NPUAS); Norges brannskole. ⚠ No drone course page found for the fire school.
8. **Public records:** permits and declarations are not public. Only an access request to Luftfartstilsynet would show them (⚠ not tried).

## G. The source map

| Step | Source | Access | In the app |
| --- | --- | --- | --- |
| Tenders and awards | **Doffin** (2017 on; buyer, value, CPV, platform) | robots allows all; site JSON works; the official API needs a key | Saved notices. **Owner:** API key, to make it a tender connector |
| Tenders | **TED** (Norway) | Open search API | Tender connector "EU tenders (TED): NO" |
| Tender documents | Mercell, EU-Supply, TendSign | Login; bot checks; TendSign forbids all bots | Manual |
| Decisions | **eInnsyn** | robots forbids search and the API | Manual. **Owner:** ask Digdir |
| Decisions | Municipal meeting systems (Elements, Public 360, Acos, Framsikt) | All four shared hosts forbid all bots | Only council PDFs on the councils' own sites |
| Decisions | IKS representantskap papers | Usually allowed (GBR, Konsek) | Saved searches |
| Complaints | **KOFA** | Allowed; site search and REST API | Saved search; could be a feed |
| Budgets | regjeringen.no (Prop. 1 S, allocation letters) | Cloudflare 403 to fetches | Saved through Firecrawl or manual |
| Budgets | Stortinget data API | Open | Saved search |
| Budgets | KOSTRA (SSB) | Open API; no drone lines | Context only |
| Grants | **Prosjektskjønn database** | Readable through its own list feed | Feed to set up |
| Grants | Sparebankstiftelsen DNB grant pages, Gjensidigestiftelsen RSS | Allowed | Feeds |
| Grants | Forskningsrådet project bank | Blocks AI bots by name; open dataset on data.norge.no | Dataset |
| Laws | **lovdata.no** | **robots forbids all but named search engines** | Use the free bulk files at `api.lovdata.no/v1/publicData` instead. **Owner decision** (17 pages were saved from the site) |
| Flight | Luftfartstilsynet guidance, Avinor drone pages, HRS guidance | Allowed | Saved search |
| Privacy | Datatilsynet | robots returns an error | Saved search |
| Parliament | Stortinget questions | Open API | Saved search |
| Accounts | brreg API, SSB, DSB | Open | Universe import |
| Media | NRK, tu.no, kode24, Dronemagasinet, NTB press releases | Mostly allowed; Amedia is a paywall (Wayback only) | Google News, newsroom feeds |
| Jobs | NAV job feed | Needs a token | **Owner:** token |
| Paid | Retriever | Paid | **Owner** |

## H. Words (from saved Norwegian pages)
1. **Drone:** drone, droner, dronene, dronar (nynorsk), dronetjenester, dronepilot.
2. **Dock:**
   - **dronehangar / automatiserte hangarer** `7ca4cb8a`
   - **dronestasjon(er)** `237579b9`
   - **dronebokser, droneboks** `4e1afd9b`
   - **drone-i-boks** `92a795a2`
   - **«drone i boks»** `c7dc714f`
   - **fjernoperert drone-i-boks** `17860cc9`
   - **docking-stasjoner** `ae6ab935`
   - **ladestasjon** (charging station; `b2e15327`)
   - ⚠ The app's Norwegian dock list (`keywords.ts`) holds only dronestasjon, dokk and første respons. Add the rest once you approve them.
3. **DFR:** «drone som første respons», «droner som første respons», DFR-dronestasjoner, DFR-stasjoner, "Drone as the first response" (the TED lot title) `7ca4cb8a`, `f6c80c10`.
4. **DJI as written:** "DJIs Dock 3", "DJI Dock 2", "DJI dock 3", Matrice 30/350/400, Mavic 3 Thermal `237579b9`, `21a68e0c`, `17860cc9`.
5. **Competitors:** Nokia, Equipnor, ELEFUN, AMKVO, ArmaTech, HeatSec, Nordic Unmanned, Norse Asset Solutions, Aviant, Everdrone, Andøya Space (DJI integrator), UAS Norway (flight operator).
6. **Agencies:**
   - politiet, politidistrikt
   - brannvesen, brann og redning, brann- og redningsvesen, IKS, 110-sentral
   - Sivilforsvaret, Hovedredningssentralen
   - Redningsselskapet, Røde Kors Hjelpekorps, Norsk Folkehjelp
   - ambulanse, luftambulanse, helseforetak
   - Kystvakten, Kystverket, Tolletaten, kriminalomsorgen, fengsel, kommune, fylkeskommune, Statsforvalteren
7. **Procurement:** anskaffelse, anbudskonkurranse, rammeavtale, avrop, minikonkurranse, dynamisk innkjøpsordning, direkte anskaffelse, intensjonskunngjøring, markedsdialog, kunngjøring, tildeling, innkjøpssamarbeid.
8. **Decisions and budget:** saksfremlegg, møteinnkalling, protokoll, vedtak, representantskap, styre, formannskap, kommunestyre, økonomiplan, årsbudsjett, investeringsbudsjett, tildelingsbrev, prosjektskjønn.
9. **Permissions:** statsluftfart, erklæring/deklarering, operasjonstillatelse, spesifikk kategori, BVLOS, SORA, innsatsleder.
10. **Counter-drone (keep apart):** antidronekapasitet, dronedeteksjon, droneforbud, ulovlig droneflyging, dronehendingar.

## I. Market context
- **DJI docks:**
  - Politiet, DJI Dock 3 (press; Confirmed in the app, both proofs from Dronemagasinet).
  - KBR, DJI Dock 2 (DJI's own video).
  - Midt-Norge 110, DJI Dock 3 (own deck; the name match waits for the owner).
  - Røros, plan for 5.
  - See `evidence.md`.
- **Competitors:** Nokia, Equipnor and ELEFUN hold the police DFR lot. Aviant does health delivery. Prisons and Avinor use detection only.
- **Training:** Politihøgskolen / NPUAS. **Events:** UNC2026, SID 2026, the FORF seminar. **Media:** Dronemagasinet, tu.no, kode24, NRK.

## J. Gaps and owner decisions
1. **lovdata:** switch the 17 law pages to the official bulk files.
2. **eInnsyn:** ask Digdir for API access.
3. **Doffin API key:** make Doffin a tender connector.
4. **Logins** for Mercell, EU-Supply and TendSign documents (the police DFR lot specification).
5. **NAV job-feed token**; Retriever.
6. **Name match:** "110 sentralen" to Midt-Norge 110.
7. **Approve the Norwegian word list** in H.
8. Bodies still outside the account list: Statens vegvesen (mobile drone station), Politihøgskolen.
