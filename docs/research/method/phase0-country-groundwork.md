# Phase 0: country groundwork (the questions to answer before any research)

Written 5 Nov 2026 from what Belgium (wave 1) and Norway (wave 2) taught us. Every country has the same broad structure (EU/EEA procurement law, tenders, state-flight rules), but who buys, how money moves, the small-purchase limits, the permissions, the words and the sources that can be read all differ. Phase 1 (the sweeps, Google News per account, reading and review in the app) only starts once a person has checked this groundwork.

## How to use this list
Give it to a research AI with one country, for example: "Answer every question in this list for <country>."

Rules for the answers:
- **Answer from that country's own official sources:** the law, the ministry or authority, the official register. News and law-firm articles are leads only.
- **Every answer cites its source:** address, publisher, date seen. When the page is saved in the app, add its page id. "Not found" is a valid answer; a guess is not.
- **Native words:** give each body, document and procedure in the country's own language, with an English gloss. Never machine-translate a keyword: take it from a real page or headline.
- **Dates:** each rule says when it took effect and when it was checked. Say plainly what is only proposed.
- **Robots.txt is recorded, not obeyed (owner, 5 Nov 2026):** note what each source's robots.txt says in the source map (block G), then fetch what we need at about 1 request/s. Still no logins, no paywalled bodies (Wayback copy only), no solving or forging bot checks.
- **Mark anything unconfirmed with ⚠.**

The answers go in `docs/research/<cc>/country-map.md`, one section per block below. Worked examples: Belgium and Norway (`be-country-map.md`, `../no/country-map.md`).

---

## A. Country basics
1. Official languages, and which regions or bodies use which one. (BE: Dutch, French and German by region; the federal level is bilingual. NO: bokmål and nynorsk; Sámi in the north.)
2. Levels of government: state, region, province or county, municipality, and any inter-municipal bodies. Which levels have their own budget and their own buyers.
3. Reforms, mergers and splits in the last 5 years that change who exists or who signs. (BE: the 2026 police reform abolished the police council. NO: the 2024 county splits, and the fire services merging into IKS.)
4. EU, EEA or neither, and which EU rules apply.

## B. The accounts, per segment
For each segment: police, fire and rescue, civil protection and emergency management, search and rescue (incl. mountain and water rescue), ambulance and EMS, coast guard and border guard, customs, prisons, military police and gendarmerie, ports and airports, municipalities and cities, forestry and environment.
1. Which bodies exist at each level, and how many.
2. The **official list or register** that proves them: its address, the date seen, and whether it can be downloaded. (BE: politie.be zone list, Civil Security zones. NO: brreg Enhetsregisteret, SSB classification, DSB's 110 list.)
3. Which bodies are **separate legal buyers** and which are internal units. Parent and child bodies.
4. Shared bodies: inter-municipal companies, host-municipality arrangements, joint call centres. (NO: IKS fire services, the 110 centres.)
5. Bodies outside the state that still act in the segment: volunteer organisations, public companies.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
For each segment, trace one drone purchase from need to flight:
1. Who notices the need: station, drone team, unit head.
2. Who writes the case, and what the document is called. (BE: the explanatory note in the police college agenda. NO: the case paper for the board, saksfremlegg.)
3. Who puts it into the budget, and who adopts the budget.
4. Who signs the purchase at each amount, and how authority is delegated. (BE: under €30k the korpschef alone, above it the police college. NO: the municipal director or IKS manager, within the budget.)
5. Who supervises or approves afterwards: governor, region, auditor.
6. Who pays if it is a shared body: the cost-sharing key.
7. The **native names** of every body and document in this chain.
8. A real example of this chain for a drone, if one exists.
9. The **typical signing limit** across bodies: sample several delegation decisions and give a range. One decision is not enough (Belgium: the only one read caps the korpschef at €10,000, not €30,000).
10. The national bodies' **own** drone and dock plans, not only the frameworks they run (e.g. the Federal Police air unit, the national police DFR pilot).
11. Who the champion usually is: the usual title of the drone lead in each segment, and where such people speak in public.

## D. How the money flows
1. Where each kind of body gets its money: state budget, local taxes, block grants, earmarked grants, fees, owner contributions, loans.
2. The budget calendar: when budgets are prepared, voted and revised. These are the buying moments.
3. Which budget line pays for a drone or dock: operating or investment. Can a body borrow for it?
4. **Grants and outside money:** national schemes, regional grants, EU funds (ISF/BMVI, UCPM, Interreg, Horizon), research councils, lottery money, private foundations, crowdfunding. Who may apply, and whether public bodies are excluded. (NO: county governors' project grants; Gjensidigestiftelsen cannot fund public bodies.)
5. Free or provider-funded models: a vendor or network paying for the drones. (BE: Citymesh Safety Drones, paid by the Ministry of Interior at Hainaut-Centre.)
6. Where each of these is published: budget documents, grant databases, annual reports.

## E. Buying routes and money bands
1. The procurement law and regulations: exact names, articles, and the official site holding them.
2. **The small-purchase limit**, and what still applies below it. Look for the bodies' own internal rules, e.g. "three quotes". (BE: under €30,000, simple accepted invoice. NO: under NOK 500,000 the law doesn't apply, but towns' own rules often ask for three quotes from NOK 100,000.)
3. Every band above it: procedure, publication, where it is published. EU/EEA thresholds in the national currency, separately for state and other buyers.
4. Utilities rules (ports, airports, rail, energy) and defence-and-security rules: their thresholds and when they apply.
5. **Frameworks and central purchasing bodies:** names, who may use them (only named buyers?), and how call-offs are recorded. (BE: the Antwerp police framework, which Liège joined. NO: the PFT police framework, which only names PFT, PST and Forsvarsmateriell.)
   For each drone framework: what it covers (drones only, or docks and dock services too), its ceiling and its end date. Read the notice itself, not a news report.
6. Purchasing partnerships between municipalities; joint purchases; in-house buying from one's own company.
7. **Rental, leasing and drone-as-a-service:** how they are counted, and who may fly for the buyer. (BE: the police watchdog ruled civilian pilots flying for Brussels police illegal. NO: allowed when the service operator holds the permit.)
8. Innovation procurement, pre-commercial procurement, pilots and proofs of concept.
9. Gifts and donations: may the body accept a donated drone, and who decides?
10. Urgency and single-supplier rules (adding docks to an existing network).
11. Changes in the last 24 months, and bills still pending. (BE: the €75,000 bill, not yet law. NO: the floor raised to NOK 500,000 on 1 Jul 2026.)
12. Complaints bodies and court rulings: their public registers.

## F. Permissions to fly drones and docks
1. Are police, fire and rescue drones **state aircraft**, outside the EU civil drone rules? Which rule governs them, and when did it take effect? (BE: the Interior minister's circular of 17 Jul 2026. NO: the state drone regulation of 15 Jul 2026.)
2. Registration: is there a state drone register, and is it public?
3. Operator approval and pilot training: the body, the course, the manual.
4. **BVLOS and docks:** what permit a dock needs, and from whom. Does the rule name docks, drone-in-a-box or hangars?
5. Airspace: the air navigation service, geozones, airport zones, and how permission is asked (app, form).
6. **Camera and privacy rules:** police camera law, the data protection authority, the police oversight body; any local permission. (BE: a camera permission from every municipal council. NO: none.)
7. Local permits for the dock site: roof, building, placement agreements.
8. Civil operators (ports, rail, grid, contractors): the civil aviation authority and its permits.
9. Which of these leave a **public record**: register, decision, list of permits.
10. How long a dock permit takes in practice, and which steps (authority, airspace, camera permission) must be repeated when a body moves from hand-flown drones to a dock.
11. **Any policy against Chinese drones:** law, guidance, procurement security rules or a political decision on DJI. Give the exact words and date. This decides whether a DJI lead is real (NO: the police minister cites risk assessments of "etterretningstrusselen fra Kina"; BE: Infrabel's answer names "acteurs non européens").

## G. The source map: where each step leaves a trace
For every step in C to F (need, plan, budget, decision, tender, award, call-off, permission, first flight, news), list the sources. For each source give:

| Field | What to write |
| --- | --- |
| Step | Which step it shows |
| Source | Name and address |
| Publisher | Who runs it |
| Holds | What it contains, and how far back |
| Access | Free / login / paid |
| robots.txt and terms | What it says: allowed / blocked / partly (for information; it does not stop us) |
| API or download | Documented API, data download, RSS, or none |
| Drone example | One real hit, with the page id once saved |
| In the app | Can it be a saved search, a tender connector, a newsroom feed, or only manual |
| Owner needed | Key, login, written permission |

Source families to cover, from Belgium and Norway:
1. Official account lists and registers
2. Decision records (council and board minutes, public journals)
3. Tenders and frameworks (national portal, TED, tender platforms, complaints board)
4. Budgets and plans (state budget, allocation letters, municipal budgets, safety and risk plans)
5. Grants and funds (grant databases, research project banks, foundations)
6. Flight rules and permits
7. Privacy and police oversight
8. Parliament (questions, answers, budget debates)
9. Training bodies
10. Associations and events (programmes, speakers, exhibitors)
11. Trade and local media, and newsroom RSS feeds
12. DJI dealers and integrators
13. Competitors and dock networks
14. Job ads (drone pilots, drone coordinators)
15. Wayback copies for paywalls and blocked pages

## H. Words: the native search words, per language
Collect each from real pages and headlines in that language, never from a translator. Give an example page for each.
1. **Drone:** singular, plural, definite forms, compounds. (NO: drone, droner, dronene, dronetjeneste. NL: drone, drones. FR: drone, drones, aéronef sans pilote.)
2. **Dock:** every alias. (NL: drone-in-a-box, dronehaven, dronestation, dronenetwerk. FR: station d'accueil, réseau DIAB. NO: dronehangar, dronestasjon, droneboks, drone-i-boks, «drone i boks».)
3. **DFR, drones as first responders:** local phrases. (NO: «droner som første respons», «drone som første respons», DFR-stasjon. FR: drone en première intervention.)
4. **DJI and models as written locally:** DJI Dock 2/3/4, Matrice 3TD/4TD/5TD, M30T, M4TD. Plus dock-only aircraft: a page naming one implies a dock.
5. **Competitor names active in the country:** dock makers, networks, framework winners. (BE: Citymesh, Nokia. NO: Nokia, Equipnor, ELEFUN, Everdrone, Aviant.)
6. **Agency words** per segment: police, fire, rescue, ambulance, civil protection, coast guard, customs, prisons, municipality.
7. **Procurement words:** tender, framework, call-off, direct award, accepted invoice, award notice, market dialogue, intention notice. (NO: anbudskonkurranse, rammeavtale, avrop, minikonkurranse, direkte anskaffelse, intensjonskunngjøring.)
8. **Decision and budget words:** council decision, college, minutes, budget amendment, investment plan. (BE: kennisname gunning, principiële toestemming. NO: saksfremlegg, protokoll, økonomiplan, investeringsbudsjett.)
9. **Permission words:** camera permission, operating permit, declaration, BVLOS. (NO: operasjonstillatelse, erklæring/deklarering, spesifikk kategori.)
10. **Counter-drone words**, to keep them apart: detection, jamming, drone defence. Counter-drone is not DFR.
11. **Event words:** conference, study day, fair.

The list goes to the owner, then into the app's keyword settings (`src/modules/collectors/rules/keywords.ts`, `rule_version keywords.native`) only after a person approves it.

## I. Market context
1. Known drone and dock users in each segment, with a page each.
   Keep plain drones apart from docks: a dock fact needs dock words or a dock-only aircraft on the page (BE: Sint-Truiden's Matrice 4TD page shows a hand-flown drone, not a dock).
2. DJI dealers and integrators who sell to public bodies, and whom they sell to.
3. Competitors and dock networks, with their public-safety customers.
   For each competitor contract: when it ends, and who pays (vendor, ministry, the body itself). These are the switching windows.
4. Training bodies, associations, events, trade media, national drone strategy.
5. Parliament questions on drones: fleet counts, budgets, policy.
6. **Price benchmarks:** what a drone, a dock, a rental or a drone service costs, from award notices and council papers. Say whether each price includes VAT and whether it was a purchase or a rental.
7. **The dealer channel:** which DJI Enterprise dealers hold frameworks or past awards with public bodies, and at what prices.

## J. Gaps and owner decisions
1. Sources we could not fetch (login, paywall, bot check, JavaScript) and why. These go to `<cc>/manual-sources.md`.
2. Keys, logins or permissions only the owner can get.
3. Open questions for the owner.

## Done means
- Blocks A to J are answered, with a source for every answer.
- The account list is imported through the app.
- The source map says how each source will be read.
- The word list is approved.
- A person has read it.

Only then does Phase 1 start (`country-playbook.md`, layers 3 to 7).
