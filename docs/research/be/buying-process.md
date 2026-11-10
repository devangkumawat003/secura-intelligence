# How a Belgian police or fire zone buys a drone (process map)

Wave 1, Belgium · 3 Nov 2026 · Every step cites a page saved in the app. The ids are `source_item` ids; open them via `./scripts/research/sweep.sh show be <id>`. Lines marked ⚠ still need a check against a second source.

## The organisations in one picture

```
FEDERAL (rules, register, money, frameworks)
  Minister of Interior ── circular on police/fire drones (2019 → 2022 → 17 Jul 2026)
  FPS Interior ── register of every state drone (UAS)        Minister of Interior + Justice ── approve each zone's safety plan
  Federal Police ── its own drones (DAFA etc.); central purchasing for some frameworks
  Federal dotations ── ~36% of local police money (KUL norm)
          │
ZONE (decides and pays)                                          MUNICIPALITIES
  Police college (mayors) ── awards contracts, daily management   Municipal councils ── authorise drone cameras (camera law)
  Police council* ── budget, procurement rules, can delegate      ── pay ~64% (dotations); from 2026 reform: oversight
  Korpschef + departments ── propose, write the file
  Zonal safety council ── safety plan (with the prosecutor and federal police)
          │
SUPPORT
  PLOT Genk ── trains state drone pilots · skeyes / SkeyDrone ── airspace · Antwerp police zone ── open drone framework
  Dealers (DroneLand, Drone Parts Center/PIM Consult …) ── win the orders
```
\*Abolished by the 2026 police reform (law of 25 May 2026, in force early July 2026); its powers passed to the police college (see "What changes in 2026").

## Step by step: from idea to drone in the air

| # | Step | Who | What document it leaves (trackable) | Source |
| --- | --- | --- | --- | --- |
| 1 | **Need and priority.** The zone's 6-year plan sets the priorities. The zonal safety council (mayors, public prosecutor, korpschef, federal police director-coordinator) prepares and evaluates it; the Ministers of Interior and Justice approve it; it is presented to the council | Zonal safety council → ministers | Zonaal veiligheidsplan / plan zonal de sécurité | Politie BRT `b796b284`, MIDOW `47b386a0`, Politie Brugge `5d5141c2` |
| 2 | **Proposal.** A department of the zone (e.g. logistics, "DPL – Logistique") or the drone team prepares the file; the explanatory note says why ("the battery of our small drones is worn"; "replace the DJI M30") | Korpschef and departments | Explanatory note in the council agenda | Hauts-Pays `33b6b3c4`; CARMA agendas `f4b73cc3`, `fb264a50` |
| 3 | **Budget.** Money must be in the zone's budget (ordinary or extraordinary). The police college proposes the budget, the council votes it. Funding is about 64% municipal dotations, 36% federal dotations | Police college → council; municipalities and federal level pay | Budget, budget amendments | Zone Zuid `4e0ad2f1`; BeSafe police funding `0f7b50ce` |
| 4 | **Who may decide the purchase.** By law (art. 33 WGP) the police council sets the procedure and conditions, but it can delegate: to the **police college** (ordinary budget; extraordinary budget below a Royal-Decree amount, KB 3 Dec 2023), and to the **korpschef** for purchases on a simple accepted invoice. In urgent cases the college decides alone and informs the council afterwards (law of 1 Mar 2019). Fire zones have the same rule in the Civil Security law of 15 May 2007 | Police council (delegates) | Delegation decision | Polinfo `a1c1dc66`; Hauts-Pays delegation (≥ €3,000 ordinary budget to the college) `33b6b3c4`; Brussels Local Authorities `d1fcde7d` |
| 5 | **Procedure.** Under **€30,000 excl. VAT** a zone may buy on a simple **accepted invoice** (art. 92, law of 17 Jun 2016; a bill approved by the Council of Ministers on 30 Apr 2026 would raise this to an estimate under €75,000, see below); above it a **negotiated procedure without publication** (a few dealers are invited) or an open tender. Only above the EU threshold (€216,000 for local bodies) does it go to **TED** | College (or korpschef) | e-Procurement / TED notice, or none for small buys | UVCW `d9756d0a`; Liège "5 drones, procédure négociée sans publication" `33c686fa`; Europe map (thresholds) |
| 6 | **Or buy through a framework.** Instead of its own tender, a zone can join a central purchasing body: the **Antwerp police zone's open drone framework** (Liège joined it in Mar 2026), the Federal Police's frameworks (approved by the Council of Ministers), FORCMS or VITO | Council or college decides to join | Council decision "adhésion à la centrale d'achat" | Liège `94349b08`; Federal Police framework `f8de8d3b`; Polinfo on FORCMS and VITO `8e52c5c2` |
| 7 | **Joint buying.** Neighbouring zones buy together: four zones (Heist, Berlaar-Nijlen, Bodukap, Lier) ran one public tender, won by DroneLand, €58,000 | Several police colleges | Press release / council notes | GVA `9f210f39`, Nieuwsblad `4734c59d` |
| 8 | **Award.** The police college awards the contract ("gunning … aan de firma DroneLand, € 9.506,59"); the council **takes note** at its next meeting | Police college; council takes note | Council agenda "Kennisname gunning …" with supplier, price and date | CARMA 2025 `fb264a50`, CARMA 2022 `f4b73cc3` |
| 9 | **Permission to film.** Before the first flight, the **municipal council of each municipality** in the zone gives "prior permission in principle" for a visible mobile camera (drone) under the camera law | Each municipal council | Council decision "autorisation préalable de principe (drone)" | Lasne `5a71b58c`, Rixensart `530b46a5`, Gent `2b808324` |
| 10 | **Register the drone.** Each state drone is registered with **FPS Interior (Civil Security)** in the state aviation register | Zone → FPS Interior | Registration (not public) | 2022 circular `98295c2d`; 2026 circular `59d9c47a` |
| 11 | **Pilots and flight rules.** Pilots are trained (PLOT Genk, UAS State Operator); flights follow the minister's circular (since 17 Jul 2026 it also covers automatic flights, drone-in-a-box and tethered drones); airspace is coordinated with skeyes / SkeyDrone | Zone, PLOT, skeyes | Training records, logbook | Dronewatch `1bdc5b4d`; 2022 circular `98295c2d`; skeyes `fab87544` |
| 12 | **Control and reporting.** Oversight by the regional supervisory authority ("autorité de tutelle"); privacy control by the COC; from the 2026 reform, a yearly written report to the municipal councils | Tutelle, COC, municipal councils | Tutelle file, COC reports, annual report | Hauts-Pays `33b6b3c4`; COC `a214c396`; GD&A on the 2026 reform `35d9aa8a` |

## Fire and rescue zones (same pattern, other names)

- **Zoneraad** (zone council): all the mayors of the zone, chaired by a president. It approves the plans and, **every month, a list of purchases** (vehicles, equipment). For the budget, each mayor's vote is weighted by their municipality's dotation (100,000 votes in total, KB of 10 Jul 2013). Sources: Zuid-West Limburg `1f7b0134`, Zone Rand `2ac21553`, Polinfo `ad0ad5d4`.
- **Zonecollege** (zone college): a few mayors elected from the council. It runs day-to-day management and the finances, with powers delegated by the council (Zone Rand: 5 mayors, meets twice a month, not public).
- **Zonecommandant** (zone commander): runs operations and **advises** the council without a vote. **Zone secretary:** prepares the meetings and the minutes.
- **Procurement delegation:** the same rules as police, written into the Civil Security law of 15 May 2007 (Polinfo `a1c1dc66`).

## What changes in 2026 (police reform, published 22 Jun 2026)

Source: GD&A Advocaten `35d9aa8a`; BeSafe FAQ `4b9ddfbc`.
- **The police council is abolished.** The **police college** (the mayors; in a single-municipality zone, the mayor and aldermen) takes over all its powers: budget, staff, korpschef, safety plan, procurement. It meets at least 10 times a year, behind closed doors.
- **The municipal councils oversee.** They take note of the budget, vote the dotations, receive a written report at least yearly, and may question the mayor.
- **Single-municipality zones get legal personality**, so they sign contracts and run tenders in their own name.
- **Brussels' six zones must merge into one.** Elsewhere, mergers are encouraged (€250 per staff member, up to €1.5M one-off; up to €15M a year for five years).
- **The korpschef's mandate is 5 years**, renewable once.
- **In force since early July 2026.** It is the law of 25 May 2026 (passed by the Chamber on 13 May, in force ten days after publication). The last police councils met in June 2026: PZ Pajottenland's on 22 Jun (Editiepajot `70668a09`). Since then the steps above marked "police council" are taken by the **police college**.

## Who to know at each layer (sales view)

| Layer | Role | Why they matter |
| --- | --- | --- |
| Need | Drone team lead, operations or logistics head | Writes the explanatory note: the real champion |
| Proposal | **Korpschef** (police) / **zonecommandant** (fire) | Puts it on the college agenda |
| Decision | **Police college / zonecollege** (mayors; the chair) | Awards the contract |
| Money | Municipal councils (dotations), budget | Approve the money; from 2026 they also oversee |
| Permission | Municipal councils | Camera permission per municipality |
| Shortcut | Antwerp framework, Federal Police / FORCMS frameworks | One framework opens many zones |
| Rules | Minister of Interior (circular), FPS Interior (register), PLOT (training) | Set what docks may do |

## How to track every agency with this

Each step leaves a public trace. That gives the signals to watch per zone:
1. Safety plan names drones or DFR (step 1)
2. Budget line for drones (step 3)
3. Police council or college agenda with "drone" (steps 4 and 8); it names supplier, price and date
4. Tender or framework join (steps 5–6: e-Procurement, TED, council decision)
5. Camera permission by the municipal councils (step 9); this is the moment just before flying
6. News of first use (step 11)

In the app these become the account's buying signals: the stage (Intent → Procurement → Deployed), tender and initiative facts, and the dock fact once a dock is named.

## Verified details (3 Nov 2026, second pass)

**Who may sign after the reform.** The law of 25 May 2026 says the police college chooses the procedure and sets the conditions for every purchase. It may delegate that, for **small-value purchases (art. 92)**, to the korpschef or another staff member, and must tell the **special accountant** (bijzondere rekenplichtige) in writing.
- Example: PZ Het Houtsche's college re-granted its powers to the korpschef and the director of Personnel and Resources on 13 Jul 2026, and informed the governor (`politie.be/5447` decision). Before the reform, its council had given the college powers from €10,000 excl. VAT (ordinary budget) and €10,000–30,000 (extraordinary budget).
- **For sales:** a drone under about €30,000 can be bought by the **korpschef alone**. Above that, the **college of mayors** decides.

**Thresholds.**
| Rule | Amount | Source |
| --- | --- | --- |
| Simple accepted invoice (art. 92) | under €30,000 excl. VAT today | UVCW `d9756d0a`; Geerts/Denayer `a84cc4ba` |
| Proposed raise (bill approved 30 Apr 2026, at the Council of State) | estimate under €75,000 and spend under €90,000 excl. VAT | Geerts/Denayer `a84cc4ba` |
| EU publication (TED), local authorities, supplies | €216,000 (2026–2027; was €221,000) | Tenderexperts `c698aa61` |
| Negotiated procedure without prior publication (art. 42 §1 1° a), every buyer incl. local | under €140,000 (2026–2027), the federal EU threshold. Between €140,000 and the EU threshold a published Belgian procedure is needed. Corrected 3 Nov 2026 | vlaanderen.be Draaiboek drempelbedragen |
| Accepted invoice: bill 56-1785 | Filed in the Chamber 9 Oct 2026, urgency 15 Oct 2026, not yet law; €75,000 estimate, €90,000 spend | dekamer.be 56K1785 |
| EU publication, central government, supplies | €140,000 (was €143,000) | Tenderexperts `c698aa61` |

**Supervision of the money (tutelle).** The **provincial governor** (as federal commissioner) must approve the budget, budget changes, accounts, the municipalities' contributions and the staff plan (articles 65–89 WGP). The governor can also suspend other decisions, including those the college takes under delegation, and handles complaints. In Brussels the **Brussels-Capital Region** approves the zones' budgets. Sources: Governor of West Flanders `14f27e2e`, Governor of Walloon Brabant `b64f0754`, Brussels Local Authorities `d2ab1a11`.

**Camera permission in detail** (BeSafe `71311a7d`):
- The zone asks the **municipal council** for a prior permission in principle, which is general, not case by case.
- In an urgent case it may ask orally (the mayor can represent the council).
- Each permission is sent to the **public prosecutor**.
- The zone keeps a **register of camera use**.
- **A new permission is needed if the camera type, the purposes or the way it is used change.** One likely reading, not yet confirmed by a source: moving from a hand-flown drone to a dock is such a change, so a second council decision shows up just before docks arrive.

**Fire zones: who pays.**
- The municipal dotations are set every year by the **zone council**, based on an agreement approved by **all the municipal councils**, and appear in each municipality's multi-year plan (Flemish Parliament question 173, 28 Jan 2026, `1360ac52`).
- In **Wallonia** the **provinces** are taking over the municipalities' share step by step from 2026 to 2030: 15% in 2026 (Walloon Government `f9ec3251`, Wallonia Interior `513eb20b`). So a Walloon fire zone's budget increasingly depends on the province.

**Frameworks in use:** PZ Pajottenland's last police council (22 Jun 2026) approved vehicles bought "within the Federal Police's framework contract" (Editiepajot `70668a09`). This is the same route a zone could use for drones if a federal framework existed. None has been found yet.

## Other public authorities (3 Nov 2026)

Full text, quotes and page ids: `other-authorities.md`. Law texts saved from Justel in the research source `procurement-law` (law of 17 June 2016 page 312a05aa; royal decree of 18 April 2017 page 09237e67; law of 13 August 2011 page 594bc995), checked 3 Nov 2026.

| Group | Who buys and signs | Law | Money bands | Where it shows |
| --- | --- | --- | --- | --- |
| Prisons | SPF Justice places the tender "pour le compte du SPF Justice" for DG EPI (the user) | Classic sectors (Directive 2014/24/EU on every TED notice), open procedure; not the 2011 defence and security law | EU publication from €140,000 for a federal buyer (royal decree art. 11, 2°, since 1 Jan 2026); value not published | TED (6 versions of 629245-2025); documents on BOSA |
| Civil Protection | FPS Interior, DG Civil Security; yearly budget lines (€30,000 in 2021, €35,000 a year 2022–2025) | Classic sectors; Civil Security central purchasing body (circular 2 Apr 2015) | At or just above accepted invoice (< €30,000, art. 92); under €140,000, so negotiated without publication (royal decree art. 90): no TED trace | Chamber questions, BOSA |
| Crisis management | NCCN buys through FPS Interior; governors' services are federal services at the governor (not confirmed) | Classic sectors | As Civil Protection | EU project pages (HAWKEYE, Interreg) |
| SAR and coast | MDK (Flemish agency); Shipping Police through the Federal Police; IKWV board (one delegate per municipality) | Classic sectors | Negotiated without publication under €140,000 (all buyers, 2026–2027); EU publication from €216,000 for non-federal buyers | MDK news, TED (no MDK drone notice among 110 since 2020) |
| Ambulance and EMS | 112 centres: FPS Interior. Red Cross: non-profits, covered only if bodies governed by public law (not checked) | Classic sectors (112) | — | No drone purchase found |
| Ports, airports, rail, energy, water | The company itself (Haven van Antwerpen-Brugge NV van publiek recht; Infrabel Procurement; Elia Asset; Fluxys Belgium) | **Special sectors**, Title III: ports and airports art. 100, electricity art. 97, water art. 98, rail art. 99; scope art. 94 | Accepted invoice < €30,000 (art. 162, in force 1 Jan 2025); EU thresholds €432,000 supplies and services, €5,404,000 works (BOSA 5 Jan 2026, page 10e5de4e); negotiated bands **not confirmed** (royal decree 18 Jun 2017 not saved) | TED (Port of Antwerp-Bruges 426265-2026; Elia 301228-2026; Fluxys 438800-2026) |
| Customs, regional agencies, municipalities | FPS Finance Division Achats (customs); safe.brussels for the Brussels police zones' drones; municipal college and council | Classic sectors | Negotiated without publication under €140,000 (all buyers); EU publication: federal €140,000, others €216,000 | TED, Lokaal Beslist, deliberations.be |

**Not confirmed:** the thresholds of the defence and security royal decree (23 Jan 2012) and the special-sector royal decree (18 Jun 2017); whether the Red Cross bodies are covered by procurement law.

**Changes in the last 24 months** (checked 3 Nov 2026): law of 17 June 2016 amended by the law of 10 Feb 2026 (in force 17 Feb 2026; arts. 49, 131, 193, not the bands); art. 92 point 3° in force 1 Jan 2025; EU thresholds revised 1 Jan 2026. The accepted-invoice raise to €75,000 (bill 56-1785) is not yet law. The law of 13 August 2011 has not changed since 2019.
