# Belgium: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, compiled 5 Nov 2026 from the Belgian research that already exists (wave 1 and 1b, 3 to 5 Nov 2026). No new web research was done for this file; only the robots.txt column in block G was fetched today. Page ids are the first 8 characters of saved pages, exactly as the source files cite them. To read one: `./scripts/research/sweep.sh show BE <full id> ["<words>"]`; the full ids that the files give are listed at the end. ⚠ marks anything not confirmed on a saved page. "Not researched yet ⚠" means no Belgian file answers the question. Quotes are the page's own words.

Where the files disagree, this map follows the later checks: `verify-2026-11-05.md` (claim-by-claim check against the saved pages) over `factcheck-2026-11-03.md`, and both over `buying-process.md`, `buying-tracks.md`, `evidence.md` and `other-authorities.md`. Each such case says so. Amounts are EUR excl. VAT unless a line says otherwise.

## Summary
- **Police are local zones plus one Federal Police.** 175 local police zones since 1 Jul 2026 (176 on 1 Jan 2026; Regio West-Limburg merged two zones) ⚠ no page id (`factcheck-2026-11-03.md`). The 2026 police reform (law of 25 May 2026, in force early July 2026) abolished the police council; the **police college** (the mayors) now decides budget and procurement `35d9aa8a`, `9637b3f1`, `70668a09`. Fire: 34 rescue zones plus the Brussels Fire Brigade ⚠ (check the official list).
- **Small purchases: under €30,000 on a simple accepted invoice** (law of 17 Jun 2016, art. 92) `312a05aa`, `d9756d0a`. The college may delegate this to the korpschef, but each zone sets its own cap: Het Houtsche delegates only up to "10.000 euro exclusief btw" `9637b3f1` (corrects `buying-process.md`, which said the korpschef alone can sign up to €30,000; per `verify-2026-11-05.md`). Negotiated procedure without publication under €140,000 for every buyer; EU publication from €140,000 (federal) and €216,000 (others) `09237e67`, `c698aa61`, `33c686fa`. A bill to raise the accepted invoice to €75,000 is not law `a84cc4ba`.
- **Camera permission from every municipal council.** Before a zone flies a camera drone, each municipal council in the zone gives a prior permission in principle; a new permission is needed if the camera type, purposes or use change `71311a7d`, `5a71b58c`, `530b46a5`, `2b808324`. Whether a move from hand-flown drones to a dock counts as such a change is not confirmed ⚠.
- **Police and fire drones fly under the Interior minister's circular, not the EU civil rules.** Circulars of 2019, 8 Apr 2022 `98295c2d` and 17 Jul 2026 `59d9c47a`; the 2026 circular covers automatic flights, drone-in-a-box and tethered drones, and creates a "DIBS" category with a "pilote drone-in-a-box" (Moniteur belge of 5 Aug 2026) `ad8e5647`. The police watchdog said on 26 Feb 2026 that civilian staff "ne peut pas piloter légalement un drone de police équipé d'une caméra" `2994d2af`.
- **DJI Docks: one proven, by an official record.** PZ CARMA rented "een DJI dock" on the H. Essers roof at Port of Limburg as a proof of concept, €10,460.90 incl. VAT, procedure not stated (police college, 1 Mar 2024) `f624a4d8`. Westkust's drone-in-a-box test rests only on a Secura team note saying DJI Dock (Weak) `af0eb394`. Sint-Truiden's Matrice 4TD is a hand-flown drone, not a dock `70277875` (per `verify-2026-11-05.md`; `evidence.md` still counts it as probable). Open dock buys with no vendor named: Antwerp (€5M estimate) `a1ebd376`, Brussels-Ixelles (rental framework, 2 lots) `e37a69b7`, prisons `b6c29761`, FPS Health offshore `f26581f7`, Infrabel (planned) `04dc88c3`.
- **Competitor docks dominate.** Citymesh (Nokia aircraft) runs a provider-funded dock network for fire zones: Fluvia (5 sites), Zuid-West Limburg, Midwest (4 sites), Westhoek, Vlaams-Brabant West, Hainaut-Centre (paid by the Ministry of Interior) and others `efdda7be`, `dc8bcfc0`, `fcd14aa8`, `413184a8`, `5a90af93`, `2f3a807c`. Zone 1 ended its agreement (29 Jun 2026) `f2babfcc`; Genk (CARMA's first box, same roof as Oost-Limburg) did not continue `dc8bcfc0`. Port of Antwerp-Bruges runs DroneMatrix's D-Hive network ("Six autonomous drones") and is re-tendering it `197d98bf`, `03dfc5da`.
- **No ban on Chinese drones found; the Federal Police weighs the risk.** "Sinds 2020 heeft de federale politie 48 drones van Chinese makelij aangekocht", as "het resultaat van een afweging tussen het bekende risico op cyberveiligheid en hun prestaties" (answer published 5 Nov 2025) `b6a2046b`; maker cloud services are excluded `8be7ff6b`. Infrabel notes a market "largement dominé par des acteurs non européens" and writes "souveraineté" into its tenders `04dc88c3`. ⚠ No law, circular or procurement rule against DJI found.

## A. Country basics
1. **Languages.** The research works in Dutch, French and German: Google News was run per agency in its own language (French/German worker: 83 agencies; Dutch worker: 132) (`research-log.md`), and the account list holds the German-speaking "Hilfeleistungszone der DG" (`evidence.md`). Pages are bilingual at federal level, e.g. Civiele Bescherming `010f9db7` and Protection civile `6fce4813`. The official language rule per region: Not researched yet ⚠.
2. **Levels of government.**

   | Level | Native word | Own budget and buyer? | Proof |
   | --- | --- | --- | --- |
   | Federal | FOD / SPF (federale overheidsdienst / service public fédéral): Interior, Justice, Finance, Health | Yes; FPS Interior buys for Civil Protection, NCCN and the 112 centres; SPF Justice for prisons; FPS Finance Division Achats for customs | `6fce4813`, `b6c29761`, `1c79f28a` |
   | Regions | Vlaamse overheid (agencies such as MDK, ANB, De Vlaamse Waterweg); Wallonia (SPW); Brussels-Capital Region (safe.brussels) | Yes; the Brussels-Capital Region approves the Brussels police zones' budgets; Walloon provinces take over the municipal share of fire zone funding | `d2ab1a11`, `f9ec3251`, `9171b66c` |
   | Provinces | provincie / province; the governor (gouverneur) is also a federal commissioner | The governor approves police zone budgets (tutelle); provinces fund Walloon fire zones from 2026 | `14f27e2e`, `b64f0754`, `513eb20b` |
   | Municipalities | gemeente / commune; college van burgemeester en schepenen; gemeenteraad / conseil communal | Yes; councils pay the zone dotations and give camera permission | `1360ac52`, `71311a7d` |
   | Police zones | politiezone / zone de police (one or more municipalities) | Yes; the police college awards contracts | `9637b3f1`, `fb264a50` |
   | Rescue zones | hulpverleningszone / zone de secours / Hilfeleistungszone | Yes; zoneraad and zonecollege | `1f7b0134`, `2ac21553` |

   Number of municipalities and provinces: Not researched yet ⚠.
3. **Reforms in the last 5 years.**
   - Police reform: law of 25 May 2026 (passed 13 May, published 22 Jun, in force ten days after publication). The police council is abolished and the police college takes all its powers (budget, staff, korpschef, safety plan, procurement); it meets "minstens tienmaal per jaar"; municipal councils take note of the budget, vote the dotations and get a yearly report; single-municipality zones get legal personality; the korpschef mandate is 5 years, renewable once `35d9aa8a`, `4b9ddfbc`, `9637b3f1`. The last police councils met in June 2026 (Pajottenland, 22 Jun) `70668a09`.
   - Brussels' six police zones must merge into one; elsewhere mergers are encouraged (€250 per staff member, up to €1.5M one-off; up to €15M a year for five years) `35d9aa8a`.
   - Regio West-Limburg merged two police zones on 1 Jul 2026 ⚠ no page id (`factcheck-2026-11-03.md`).
   - Fire funding in Wallonia: the provinces take over the municipalities' share step by step, 15% in 2026, 100% in 2030 `f9ec3251`, `513eb20b`.
   - Procurement law changes: block E.
4. **EU member.** TED notices from Belgian buyers carry Directive 2014/24/EU as legal basis ("32014L0024" on 526083-2025 and 629245-2025) (`other-authorities.md`, `b6c29761`). EU thresholds apply through the royal decree of 18 Apr 2017 `09237e67`.

## B. The accounts, per segment
Universe counts from the app export of 3 Nov 2026 (`evidence.md`): 176 police zones plus the Federal Police row, 35 fire and rescue zones, 42 other public authorities.

| Segment | Bodies | Separate buyer? | Official list or proof |
| --- | --- | --- | --- |
| Police (local) | 175 police zones since 1 Jul 2026 ⚠ | Yes, each zone (police college). Single-municipality zones got legal personality in 2026 `35d9aa8a` | Zone sites on politie.be / police.be (`politie.be/<zone number>`); the zone list's address and download: Not researched yet ⚠ |
| Police (federal) | Belgian Federal Police: Air Support (DAFA), directorates DGA, DGJ, DGR, arrondissement coordination directorates (DirCo) | Yes; DGA sets drone policy (kundli `belgian-federal-police.md`) | `b6a2046b`, `193e4b4b` |
| Shipping Police | Scheepvaartpolitie, a Federal Police directorate | No, buys through the Federal Police | `40f8ab21` |
| Fire and rescue | 34 rescue zones plus the Brussels Fire Brigade ⚠ (one Chamber document counts Brussels among the 34) | Yes, each zone | Official list: Not researched yet ⚠ |
| Civil protection | Civiele Bescherming / Protection civile, two operational units: Brasschaat and Crisnée | No; part of FPS Interior, DG Civil Security: "fait partie de la Direction générale Sécurité civile du Service Public Fédéral Intérieur" | `010f9db7`, `6fce4813` |
| Crisis management | Nationaal Crisiscentrum (NCCN) and 10 provincial governors (noodplanning / planification d'urgence; the governor chairs the provincial safety cell) | NCCN buys through FPS Interior; governors' services are federal services at the governor ⚠ (organigram PDF not saved) | `b8d3f016`, `b07ca84b` |
| Search and rescue, coast | MRCC Oostende (run by MDK); IKWV (beach lifeguards of the 10 coastal municipalities, one delegate per municipality); Kustwacht is "a cooperation structure of 17 partners, not a buyer" | MDK (Flemish agency) is the buyer; IKWV is an intercommunal ⚠ (statutes not read) | `5e30d4e8`, `235f90f2`, `7f9de9a5` |
| Ambulance and EMS | Noodcentrales 112 (FPS Interior runs them, except Brussels); Rode Kruis-Vlaanderen and Croix-Rouge de Belgique (non-profits) | 112: FPS Interior. Red Cross: covered by procurement law only if bodies governed by public law ⚠ (not checked). Ambulance services themselves: Not researched yet ⚠ | `c6cc4b1d` |
| Customs | Algemene Administratie van de Douane en Accijnzen (AAD&A), FPS Finance | FPS Finance Division Achats | `25700c2a`, `1c79f28a` |
| Prisons | DG EPI (Directoraat-generaal Penitentiaire Inrichtingen) with Haren, Antwerp and Bruges imported | SPF Justice buys "pour le compte du SPF Justice" | `e005d7f5`, `707fc5f5`, `b0892ec6`, `a9f834df` |
| Military police, gendarmerie | Left out: Defence excluded by the owner on 3 Nov 2026 (including Defence SAR) | | `other-authorities.md` |
| Ports | Port of Antwerp-Bruges (NV van publiek recht), North Sea Port, Port of Liège, Port of Brussels, MDK | Each its own buyer under the special-sector rules | `03dfc5da`, `54d974ae` |
| Airports | Charleroi and Liège airport operators; Brussels Airport Company not included (ownership not shown) | Yes ⚠ | `8f9557a5` |
| Municipalities | Blankenberge, Aalter, Ghent, Temse imported as examples; full set: Not researched yet ⚠ | Yes | `343c59b4`, `04ad668f`, `a29fe5e5`, `c20d7bff` |
| Forestry and environment | Agentschap voor Natuur en Bos (ANB); SPW with the DNF; FPS Health (marine environment) | Yes | `fad26852`, `323a3d91`, `f26581f7` |
| Regional agencies | safe.brussels (buys drones for the Brussels police zones); De Vlaamse Waterweg; Province of West Flanders | Yes | `5fa5a062`, `9d81a228`, `083ea298` |
| Infrastructure | Infrabel (held for schema change S-local-28); Elia and Fluxys not included (ownership) | Yes | `04dc88c3`, `a97c32b4`, `3ba60d74` |

- **Shared bodies.** Police zones and rescue zones are themselves multi-municipality bodies. IKWV is an intercommunal `235f90f2`. safe.brussels buys drones for all Brussels police zones, flown by a Federal Police unit (DirCo) `9171b66c`, `5fa5a062`. Zuid-West Limburg runs the whole fire dispatch for Noord-Limburg from 1 Jan 2026 to 2030 (kundli `hulpverleningszone-zuid-west-limburg.md`).
- **Outside the state but in the segment:** the Red Cross bodies `e95bb6d2`; Citymesh's provider-owned dock network (block I); company docks such as H. Essers' roof at Port of Limburg `f624a4d8`.
- **Not included for now:** FPS Justice, FPS Finance, DG Civil Security (administrations), Kustwacht, Defence, Brussels high official (no saved page states the native name), Elia, Fluxys and other companies whose public ownership is not shown (`other-authorities.md`).

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police zones
1. **Need and priority:** the zonal safety plan (zonaal veiligheidsplan / plan zonal de sécurité), prepared by the zonal safety council (mayors, public prosecutor, korpschef, Federal Police director-coordinator) and approved by the Ministers of Interior and Justice `b796b284`, `47b386a0`, `5d5141c2`. It is a multi-year plan, not always six years: MIDOW's "geldt voor vier jaar" `47b386a0`; CARMA's current plan is 2026 to 2031 `69a1378f` (correction from `verify-2026-11-05.md`).
2. **Who writes the case:** a department of the zone (e.g. logistics, "DPL" at Hauts-Pays) or the drone team writes the explanatory note in the agenda ("toelichting"): e.g. "DJI M30 te vervangen" `fb264a50`, `33b6b3c4`, `f4b73cc3`.
3. **Budget:** the police college proposes the budget (ordinary and extraordinary) `4e0ad2f1`, `33c686fa`. Since the 2026 reform the college also adopts it, and the municipal councils take note and vote the dotations `35d9aa8a`.
4. **Who signs:** the police college chooses the procedure and sets the conditions for every purchase, and may delegate small-value purchases (art. 92) to the korpschef or another staff member, telling the special accountant (bijzondere rekenplichtige) in writing `9637b3f1`. In urgent cases the college decides alone and informs afterwards (law of 1 Mar 2019) `a1c1dc66`. The award is "taken note of" at the next meeting: "Kennisname gunning … aan de firma DroneLand, € 9.506,59" `fb264a50`.
5. **Supervision:** the provincial governor, as federal commissioner, approves the budget, budget changes, accounts, municipal contributions and staff plan (WGP arts. 65 to 89), and can suspend other decisions; in Brussels the Brussels-Capital Region approves `14f27e2e`, `b64f0754`, `d2ab1a11`. Privacy control by the COC `a214c396`.
6. **Cost sharing:** block D.
7. **Native names:** politiecollege / collège de police; politieraad / conseil de police (abolished 2026); korpschef / chef de corps; zonale veiligheidsraad; bijzondere rekenplichtige; gouverneur (tutelle / toezicht).
8. **Real example (CARMA, Genk):** the 18 Sep 2025 police council agenda notes the college's award to DroneLand, €9,506.59, to replace a "DJI M30" `fb264a50`; the 21 Mar 2024 agenda notes "de huur van een drone in a box … geraamde kostprijs van € 10.460,90 incl. btw", "Concreet gaat het om een DJI dock" `f624a4d8`. Genk's college put the Citymesh Safety-Drone item on the council agenda on 31 Jan 2023 `e00a54a4`.
9. **Typical signing limit (sample of two):**

   | Zone | Delegation | Source |
   | --- | --- | --- |
   | Het Houtsche (13 Jul 2026, after the reform) | korpschef and the director of Personnel and Resources up to "10.000 euro exclusief btw"; governor informed | `9637b3f1` |
   | Het Houtsche (before the reform) | council gave the college powers from €10,000 (ordinary budget) and €10,000 to €30,000 (extraordinary) | `buying-process.md` ⚠ (no separate page id) |
   | Hauts-Pays | ordinary budget purchases from €3,000 delegated to the college | `33b6b3c4` |

   A wider range across zones: Not researched yet ⚠ (`verify-2026-11-05.md` §5.9).
10. **National bodies' own plans:**
    - Federal Police: no dock found; "50 drones geregistreerd als 'Staat drones'" (answer of 12 Apr 2023) `c88cc5d2`; 48 Chinese-made drones bought since 2020 `b6a2046b`; flight software AirHub (competitor) `ac41abc1`, `208442f1`. DirCo Liège: about 400 drone interventions in 2024 (kundli `belgian-federal-police.md`).
    - Civil Protection: €30,000 for one drone (2021); "elk jaar in 35.000 euro" for one camera drone and €10,000 maintenance, 2022 to 2025 `7e30c9c6`.
    - Prisons: SPF Justice tender for "la mise à disposition de la technologie Drone-in-a-Box pour une durée d'un an avec une possible reconduction d'un an" `b6c29761`.
    - FPS Health: offshore eVTOL drone plus "an offshore-deployable drone docking station (also known as a 'drone-in-a-box')" `f26581f7`.
    - Infrabel: "installations fixes de type Drone-in-a-Box sur des sites stratégiques", with a dedicated five-year tender planned `04dc88c3`.
    - MDK: roadmap for structural drones and a SAR-drone proof of concept with SkeyDrone, "In 2026 volgt de operationele fase" `5e30d4e8`, `f27bb999`.
11. **Champion:** the usual title of the drone lead: Not researched yet ⚠ (`verify-2026-11-05.md` §5.11). Examples on saved pages: CARMA's drone team (Bart Ramaekers, speaker at NIST PSCR 2024 on the DJI drone-in-a-box trial); Civil Protection Crisnée unit head Nicolas Tuts (moderator, DroneVision 2026) `20e7917b`; Port of Antwerp-Bruges "Coordinator Drone Operations - Geozonemanager" `ca695699`; MRCC director `56be4fc2`. Where they speak: DroneVision (Governor of Liège) `c61bd872`, PLOT UAS State Operator day (Genk, 16 Oct 2026) `1bdc5b4d`, NIST PSCR (`people-events.md`).

### Fire and rescue zones
- **Zoneraad** (zone council): all mayors of the zone; approves the plans and every month a list of purchases; budget votes weighted by each municipality's dotation (100,000 votes, KB of 10 Jul 2013) `1f7b0134`, `2ac21553`, `ad0ad5d4`.
- **Zonecollege**: a few mayors elected from the council; day-to-day management and finances under delegation (Zone Rand: 5 mayors, twice a month, not public) `2ac21553`.
- **Zonecommandant** advises without a vote; the zone secretary prepares meetings and minutes `2ac21553`.
- **Delegation:** same rules as the police, in the Civil Security law of 15 May 2007 `a1c1dc66`.
- **Example:** Ardooie's zone council PDF for Midwest records the Citymesh Safety Drones agreement: "Citymesh voorziet op haar kosten in een Safety Drone (2 per hulpverleningszone) en een docking…" `fcd14aa8`. Zone 1's zone council ended its Citymesh agreement on 29 Jun 2026 `f2babfcc`.
- Signing limits in fire zones: Not researched yet ⚠.

### Federal bodies
- Prisons: SPF Justice places the tender for DG EPI (the user), open procedure, classic sectors `b6c29761`.
- Civil Protection and NCCN: FPS Interior; the Civil Security central purchasing body ("opdrachtencentrale van de Civiele Veiligheid") had in 2021 "geen vragen van de hulpverleningszones om een overheidsopdracht te openen voor de aankoop van drones" `7e30c9c6`, `243cf5b7`, `9d2355e7`.
- Customs: FPS Finance Division Achats, 2017 open tender "Bestek nr. S&L/DA/2017/106" for 1 professional and 2 training drones `25700c2a`.
- Who signs inside federal services: Not researched yet ⚠.

### Regional and other buyers
- MDK: Flemish internal autonomous agency; so far its drone came free from EMSA and no MDK drone tender exists (110 MDK notices on TED since 2020, none with drone words) `f72427ea`, `5e30d4e8`.
- Ports, rail, energy: the company itself (Haven van Antwerpen-Brugge NV van publiek recht; Infrabel Procurement; Elia Asset; Fluxys Belgium). Internal board levels: Not researched yet ⚠.
- Municipalities: college and council; e.g. Blankenberge "aankoop van een drone bij hoogdringendheid. Akteneming." `343c59b4`.

## D. How the money flows
- **Police zones:** about 64% municipal dotations and 36% federal dotations (BeSafe) `0f7b50ce`. From the 2026 reform the municipal councils vote the dotations `35d9aa8a`.
- **Fire zones:** municipal dotations set every year by the zone council, based on an agreement approved by all the municipal councils, and shown in each municipality's multi-year plan (Flemish Parliament question 173, 28 Jan 2026) `1360ac52`. In Wallonia the provinces take over the municipal share, 15% in 2026 to 100% in 2030 `f9ec3251`, `513eb20b`.
- **Federal services:** yearly budget lines, e.g. Civil Protection drones `7e30c9c6`.
- **Budget lines:** zones have ordinary and extraordinary (investment) budgets; Liège's 5 drones were bought on budget lines named in the decision `33c686fa`. Whether a zone may borrow for a drone or dock: Not researched yet ⚠.
- **Budget calendar:** Not researched yet ⚠ (`verify-2026-11-05.md` §5.7). Known moments: the zonal safety plan cycle (2026 to 2031 at CARMA) `69a1378f`; the police college meets at least ten times a year `4b9ddfbc`; fire zone councils approve purchase lists monthly `1f7b0134`.
- **Grants and outside money:**
  - Interreg: HAWKEYE (wildfire detection, Meuse-Rhine, NCCN lead partner) "met een bijdrage van € 2.997.865"; "Van daaruit worden drones aangestuurd" `b8d3f016`.
  - Province: West Flanders co-financing of a "Drone Station" (10 Jan 2024) and a temporary drone for MiNaWa `083ea298`, `4a5fcddc`.
  - Flemish innovative procurement: ANB's NatureGuardian Drones `fad26852`.
  - Ministry money sought: West Flanders' acting governor said continued coastal drone missions are "afhankelijk van de financiering ervan" `706a3637`.
  - EU loan of aircraft: EMSA lent the Schiebel CAMCOPTER S-100 to MDK ("ter beschikking gesteld door het EMSA") `4f52340d`, `94b27da0`.
  - EU ISF/BMVI, UCPM, Horizon, Flanders' Drone-in-a-box programme, foundations: Not researched yet ⚠ (`buying-tracks.md` names the Flemish programme, Kohesio and the Official Gazette as places to look, with no page).
- **Free or provider-funded models:**
  - Citymesh pays for "a Safety Drone (2 per rescue zone) and a docking station" and supplies staff and technology `fcd14aa8`; it offers boxes to each rescue zone "kosteloos" in exchange for a site and evaluations `30543f3d`.
  - At Hainaut-Centre the Ministry of Interior pays under a convention; later the costs move to the zones `2f3a807c`.
  - FPS Interior said in Jan 2023 it had not supported or evaluated the Citymesh Genk pilot (kundli `civil-protection.md`, dekamer 55-1594) ⚠ page id not given in the kundli body.
- **Where published:** zone budgets and safety plans on politie.be / police.be; municipal decisions on Lokaal Beslist and deliberations.be; federal lines in Chamber answers; grants on project pages (block G).

## E. Buying routes and money bands
- **The law:** law of 17 Jun 2016 on public procurement `312a05aa`; royal decree of 18 Apr 2017 (placement, classic sectors) `09237e67`; law of 13 Aug 2011 (defence and security) `594bc995`. All read from Justel, checked 3 Nov 2026.
- **Small purchases:** "De overheidsopdrachten waarvan de geraamde waarde lager is dan 30.000 euro … kunnen tot stand komen via een aanvaarde factuur" (art. 92; point 3° in force 1 Jan 2025) `312a05aa`; same for special sectors (art. 162) `312a05aa`. Each zone's own internal rules (e.g. "three quotes"): Not researched yet ⚠.

**Bands, supplies and services (2026 and 2027):**

| Band | Rule | Source |
| --- | --- | --- |
| Under €30,000 | Accepted invoice (art. 92; special sectors art. 162) | `312a05aa`, `d9756d0a` |
| Under €140,000 | Negotiated procedure without prior publication (art. 42 §1 1° a; royal decree art. 90), every buyer incl. local. Liège: only when the spend "est inférieure à 140.000,00 EUR HTVA" | `09237e67`, `c698aa61`, `33c686fa` |
| €140,000 to EU threshold | A published Belgian procedure (BOSA e-Procurement) | `c698aa61` |
| From €140,000 | EU publication (TED), federal buyers ("geplaatst door de federale aanbestedende overheden") | `09237e67` |
| From €216,000 | EU publication, all other buyers (was €221,000) | `09237e67`, `c698aa61` |
| From €432,000 | EU publication, special sectors (was €443,000); works €5,404,000 | `10e5de4e` |

`buying-process.md` step 5 still implies the €216,000 band for the negotiated procedure; this table follows `verify-2026-11-05.md` and `factcheck-2026-11-03.md` (€140,000).

- **Utilities (special sectors):** Title III of the law: ports and airports art. 100, electricity art. 97, water art. 98, rail art. 99, scope art. 94 `312a05aa`. Negotiated bands under the royal decree of 18 Jun 2017: not confirmed (text not saved) ⚠.
- **Defence and security:** law of 13 Aug 2011 (Directive 2009/81/EC). Last amended by the law of 4 Feb 2020, in force 1 Sep 2021, so nothing changed in the last 24 months `594bc995` (`other-authorities.md` says "2019"; corrected by `verify-2026-11-05.md`). Its royal decree of 23 Jan 2012 thresholds: not confirmed ⚠. Prisons' drone-in-a-box tender used the classic rules, not this law `b6c29761`.
- **Frameworks and central purchasing:**
  - Central purchasing is allowed: "Een aanbestedende overheid kan leveringen en/of diensten verwerven van een aankoopcentrale" (art. 47 §1) `312a05aa`.
  - **Antwerp police zone drone framework (PZA/2023/462):** Liège joined it on 30 Mar 2026 ("adhésion à la centrale d'achat") `94349b08`. What it covers (docks or dock services?), its ceiling, end date and named buyers: Not researched yet ⚠ (`verify-2026-11-05.md` §5.2).
  - Federal Police framework used by PZ Pajottenland is for vehicles `70668a09`, `f8de8d3b`; FORCMS and VITO frameworks are ICT `8e52c5c2`, `0b65c935`. No federal drone framework found.
  - "HVZ Centrum RPAS framework" (`buying-tracks.md`) has no page; dropped per `verify-2026-11-05.md`.
  - Civil Security central purchasing body (circular of 2 Apr 2015): no drone notice on TED `9d2355e7`, `7e30c9c6`.
  - Port of Antwerp-Bruges: new drone-as-a-service framework, "De huidige overeenkomst voor dit dronenetwerk loopt af" (TED 426265-2026; also 189101 and 209549-2026, no award yet) `03dfc5da`; €3M is the ceiling of 189101-2026, not the estimate (`factcheck-2026-11-03.md`).
- **Joint buying:** Heist, Berlaar-Nijlen, Bodukap and Lier ran one public tender, won by DroneLand, €58,000 `9f210f39`, `4734c59d`.
- **Rental, leasing, drone as a service:**
  - CARMA's DJI dock was a rental ("huur") `f624a4d8`.
  - Brussels-Capital-Ixelles: "accord-cadre … deux lots" for the rental of a DIAB network and flight system (TED 380788-2026; procedure type not on the saved page) `e37a69b7`.
  - Port of Antwerp-Bruges wants "een drone-as-a-service model waarbij de opdrachtgever geen eigenaar is van hardware/software" and a minimum average turnover of €600,000 over three years `bf0bfb78`.
  - **Who may fly:** COC opinion BD250022 (26 Feb 2026): civilian staff "ne peut pas piloter légalement un drone de police équipé d'une caméra" `2994d2af`. The COC report DIO25002 (civilian Citymesh pilots on Brussels police flights ruled illegal) is not saved ⚠ (`factcheck-2026-11-03.md` item 9).
- **Innovation and pilots:** ANB NatureGuardian (Flemish innovative procurement) `fad26852`; CARMA's rented proof of concept `f624a4d8`; Westkust's dock test with the coastal zones, Antwerp and Brussels (Jul 2026) `e0449b31`, `774a21b7`, `2f0efa76`; Brasschaat's "proefproject van 3 maanden" (Sep 2024, no follow-up) `d29c1265`. Pre-commercial procurement rules: Not researched yet ⚠.
- **Gifts and donations:** Not researched yet ⚠.
- **Urgency and single supplier:** urgent college decisions (law of 1 Mar 2019) `a1c1dc66`; Blankenberge bought a beach rescue drone "bij hoogdringendheid" `343c59b4`. Rules for adding docks to an existing network: Not researched yet ⚠.
- **Changes in the last 24 months:** art. 92 point 3° in force 1 Jan 2025; law of 10 Feb 2026 (in force 17 Feb 2026; arts. 49, 131, 193, not the bands); EU thresholds revised 1 Jan 2026 (ministerial decree of 5 Jan 2026) `312a05aa`, `09237e67`, `10e5de4e`; police reform of 25 May 2026 `35d9aa8a`.
- **Pending:** raising the accepted invoice to an estimate under €75,000 and a spend under €90,000: a "voorontwerp" approved by the Council of Ministers on 30 Apr 2026 and sent to the Council of State `a84cc4ba`. Its filing as bill 56-1785 (9 Oct 2026, urgency 15 Oct 2026) is in `buying-process.md` with no saved page, so unverified ⚠ (`verify-2026-11-05.md`).
- **Complaints bodies and court rulings:** Not researched yet ⚠.

## F. Permissions to fly drones and docks
1. **State flights.** Police, fire and Civil Protection drones are state drones under the Interior minister's circular: 2019, then 8 Apr 2022 `98295c2d`, then 17 Jul 2026 `59d9c47a`. The 2026 circular also covers automatic flights, drone-in-a-box and tethered drones (`buying-process.md` step 11), creates the "DIBS" category, defines the "pilote drone-in-a-box" and requires supplier training for DIBS operators (Moniteur belge of 5 Aug 2026) `ad8e5647`. Infrabel asks for State Flight status, "ce qui permettrait des interventions sans autorisation préalable, à l'instar des services de police ou de la protection civile" `04dc88c3`.
2. **Registration.** Each state drone is registered with FPS Interior (Civil Security); the register is not public `98295c2d`, `59d9c47a`. Example: Civil Protection's two drones registered on 30 May 2017 as OO-12HU (Brasschaat) and OO-12HV (Crisnée) `e11b9222`.
3. **Operator approval and training.** PLOT Genk trains state drone pilots (UAS State Operator; ten years in Oct 2026, more than 500 pilots) `1bdc5b4d`, `eb3bc9cf`. "Voor de hulpverleningszones en de Civiele bescherming is het modelhandboek beschikbaar op aanvraag" `59d9c47a`. Police course and manual pages: Not researched yet ⚠.
4. **BVLOS and docks.** The 2026 circular names drone-in-a-box (point 1) `59d9c47a`, `ad8e5647`. skeyes gave Brussels-Ixelles a green light for 3 Citymesh drone-in-a-box systems on 25 Apr 2025 (Waivers page, `research-log.md`) ⚠ no page id. The steps and authority for a dock permit (DGLV, geozones, the circular's DIBS requirements): Not researched yet ⚠ (`verify-2026-11-05.md` §5.4).
5. **Airspace.** skeyes and SkeyDrone support the Brussels police drones `fab87544`; MDK and skeyes signed an MoU at MRCC Ostend on 24 Oct 2025 `5e30d4e8`. MDK's North Sea flights ran under a DG Luchtvaart permit with skeyes and BIPT advice `f72427ea`. "60 % du réseau ferroviaire se situe dans des 'géozones'" (Infrabel) `04dc88c3`. North Sea Port's harbour master issues drone flight permits `54d974ae`. How a body files a flight request (app or form): Not researched yet ⚠.
6. **Camera and privacy.** Camera law: the zone asks each municipal council for a general prior permission in principle; in an urgent case orally (the mayor can represent the council); each permission goes to the public prosecutor; the zone keeps a register of camera use; "a new permission is needed if the camera type, the purposes or the way it is used change" `71311a7d`. Examples: Lasne, Rixensart ("autorisation préalable de principe (drone)"), Gent `5a71b58c`, `530b46a5`, `2b808324`. Oversight: COC `a214c396`, `2994d2af`; report DIO200009 `87f8aeaf`. The data protection authority's role for drones: Not researched yet ⚠.
7. **Dock site permits.** Seen as municipal decisions: Waregem college, location for a docking station (30 Apr 2024) `91e4727c`; Hasselt use agreement for the Runkst sports hall roof (28 Jan 2025) `9c279756`; Poperinge college approval in principle (13 Oct 2025) and council agreement (27 Oct 2025) `413184a8`, `d10c21a0`; Ingelmunster council Citymesh agreement (Jan 2025, `evidence.md`, no page id ⚠). Building or planning permit rules for a dock: Not researched yet ⚠.
8. **Civil operators.** DG Luchtvaart permits for MDK's flights `f72427ea`; Elia's BVLOS inspection framework (estimated €8,000,000) `88714837`. The civil permit route in general (operating authorisation, SORA): Not researched yet ⚠.
9. **Public records.** Camera permissions and dock site decisions on Lokaal Beslist and deliberations.be; 63 approval records on the Waivers page, about 50 distinct decisions once the college and council copies of one decision are deduplicated (`factcheck-2026-11-03.md`). The state register is not public `98295c2d`.
10. **Time to permit.** Not researched yet ⚠. Whether a move to a dock needs a new camera permission: likely by `71311a7d`, not confirmed ⚠.
11. **Chinese drones.**
    - Federal Police: "Sinds 2020 heeft de federale politie 48 drones van Chinese makelij aangekocht"; buying them is "het resultaat van een afweging tussen het bekende risico op cyberveiligheid en hun prestaties"; since 2021 "een nota van de Algemene Directie van de bestuurlijke politie" applies to every use of Chinese drones (answer published 5 Nov 2025) `b6a2046b`.
    - Since 2021 the Federal Police keeps flight data on the drone and "het gebruik van 'Clouddiensten' van de fabrikant, categoriek uitgesloten" (Senate answer 7-1396, received 25 Nov 2021) `8be7ff6b`. Press: police drones of €70,000 each no longer used for sensitive missions ("kijkt China mee") `d274006d`.
    - Infrabel: "le marché est aujourd'hui largement dominé par des acteurs non européens"; it writes "les exigences de cybersécurité et de souveraineté dans la préparation des marchés publics" `04dc88c3`.
    - Citymesh replaced "de (initiële) Chinese drone" with Nokia (hbvl, 23 Jan 2025, kundli `hulpverleningszone-zuid-west-limburg.md`) ⚠ page id not given in the kundli body.
    - ⚠ No law, circular or procurement rule excluding DJI found in the Belgian files. DJI keeps being bought by zones (CARMA, Sint-Truiden, Liège) `fb264a50`, `70277875`, `33c686fa`.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 5 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "Disallow" lines are those for `*` unless a bot is named.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | Zone sites, politie.be / police.be | Local and Federal Police | Zone news, council agendas and PDFs, annual reports, delegations | Free | Answers **403** to plain fetch, robots.txt included; read through Firecrawl (owner exception) | PDF per document | `f624a4d8`, `9637b3f1`, `d29c1265` | Saved search; council PDFs (`council-pdfs`) | Firecrawl credits |
| 1 | Accounts | civieleveiligheid.be, crisiscentrum.be, ibz.be | FPS Interior | Civil Protection units, circulars, NCCN | Free | Drupal default: allows all but admin, search and user paths | None | `010f9db7`, `59d9c47a`, `b8d3f016` | Proof pages | None |
| 1 | Accounts | KBO public search, kbopub.economie.fgov.be | FPS Economy | Legal entities (used to prove municipal rows) | Free | robots.txt address returns an HTML redirect page, no rules | ⚠ | none | Proof pages | None |
| 2 | Decision | Lokaal Beslist, lokaalbeslist.vlaanderen.be | Digitaal Vlaanderen | Flemish council and college agenda items (titles; full text on lblod.<town>.be) | Free | No robots.txt (the address returns the app's HTML); read through its data feed at about 1 request/s (owner decision 16) | Data feed | `e00a54a4`, `91e4727c`, `413184a8` | `lokaal-beslist` feed | None |
| 2 | Decision | deliberations.be | Walloon municipalities' publisher | Walloon council deliberations | Free | **Crawl-delay: 120**; disallows search, `/db*`, `/images` and similar; names GPTBot in a block-all list | None | `5a71b58c`, `530b46a5` | `deliberations` feed | None |
| 2 | Decision | lblod.<town>.be, meetingburger.net | Municipalities | Full Flemish decisions | Free | Not fetched (firewall certificate, timeouts; `manual-sources.md` row 21) | None | ⚠ | Manual | ⚠ |
| 3 | Tender, award | TED, ted.europa.eu | EU Publications Office | Above-threshold notices | Free | Answers **202** (bot check), empty | Open search API (`scripts/research/ted-save.mts`) | `b6c29761`, `a1ebd376`, `03dfc5da` | `EU tenders (TED): BE` connector | None |
| 3 | Tender, award | BOSA e-Procurement, publicprocurement.be | BOSA | Belgian notices below the EU threshold, tender documents | Free | robots.txt address returns the app's HTML, no rules | Data feed answers 403; JavaScript app | none saved | Manual (`manual-sources.md` rows 11, 24) | **BOSA API access** |
| 3 | Tender, award | el-vinculo.com | Private aggregator | Awarded suppliers per Belgian buyer | Free | Allows `/be/aanbesteding*`, `/be/aanbestedende-dienst*` and similar; disallows `/api/` | None | `331b8f9e`, `7a1079a0` | Saved search ⚠ | None |
| 3 | Complaints | Not researched yet ⚠ | | | | | | | | |
| 4 | Budget, plan | Zone budgets and safety plans (politie.be PDFs); besafe.be | Zones; FPS Interior | Budgets, zonal safety plans, police funding | Free | politie.be 403 (above); besafe.be Drupal default | PDF | `69a1378f`, `0f7b50ce` | `budgets-plans` feed | None |
| 4 | Budget | Fire zone council PDFs (e.g. noord-limburg.hulpverleningszone.be) | Rescue zones | Zone council decisions, purchase lists | Free | Not fetched ⚠ | PDF | `fcd14aa8`, `f2babfcc` | `council-pdfs` | None |
| 5 | Grants | crisiscentrum.be project page; Kohesio; Belgian Official Gazette (ejustice) | NCCN; EU; FPS Justice | EU projects; subsidy decisions | Free | crisiscentrum.be Drupal default; kohesio.ec.europa.eu has no robots file (HTML); ejustice see row 6 | None | `b8d3f016` | `funding` feed | None |
| 6 | Permission, law | Justel, ejustice.just.fgov.be | FPS Justice | Consolidated laws and royal decrees | Free | **Disallows `/eli/`, `/cgi_loi/`, `/wet/`, `/loi/`, `/cgi_wet/`** and more: every law page we saved sits under them | None; plain fetch "Request Rejected" (WAF), saved through Firecrawl | `312a05aa`, `09237e67`, `594bc995` | `procurement-law` feed | None |
| 6 | Permission | etaamb.openjustice.be; anpi.be | Open Justice; ANPI | Circular copies (2022; 2026 via the Moniteur) | Free | etaamb: no robots file (404); anpi.be **Crawl-delay: 10**, Drupal default | PDF | `98295c2d`, `ad8e5647` | `state-flight` feed | None |
| 6 | Permission | skeyes, press.skeyes.be | skeyes | Airspace partnerships, drone support | Free | skeyes.be allows all; press.skeyes.be disallows only subscribe paths | None | `fab87544`, `5e30d4e8` | `state-flight` feed | None |
| 7 | Privacy, oversight | COC, controleorgaan.be / organedecontrole.be | Police oversight body | Reports and opinions on police drones | Free | Disallows only `/cpresources/`, `/vendor/`, `/.env` | PDF | `2994d2af`, `87f8aeaf`, `a214c396` | Saved search | None (DIO25002 still to save) |
| 8 | Parliament | dekamer.be / lachambre.be | Chamber | Written questions and answers | Free | **Crawl-delay: 5**; disallows only intranet, extranet, external | None | `b6a2046b`, `7e30c9c6`, `04dc88c3` | Saved search | None |
| 8 | Parliament | senate.be | Senate | Written questions and answers | Free | Disallows only `/cgi-bin/` | None | `8be7ff6b`, `ada5d5cd` | Saved search | None |
| 8 | Parliament | vlaamsparlement.be; docs.vlaamsparlement.be | Flemish Parliament | Questions, documents | Free | vlaamsparlement.be allows all for `*`, `Content-Signal: search=yes,ai-train=no,use=reference`, blocks ClaudeBot and other named AI bots; docs.vlaamsparlement.be redirects robots.txt to a login policy page (302) | PDF (`pfile`) | `1360ac52` | Saved search; 403 and 500 errors go to `manual-sources.md` rows 1, 2, 28 | ⚠ |
| 8 | Parliament | Stradalex, stradalex.com | Larcier | Chamber Q&A copies | Login for full text | For `*`: **Disallow: /** except the home page | None | none | Manual (`manual-sources.md` rows 3, 25, 26) | ⚠ |
| 9 | Training | PLOT (via press: dronewatch.nl, nieuwsblad.be) | PLOT Genk | Training, State Operator days | Free | dronewatch.nl disallows only `/wp-admin/` | None | `1bdc5b4d`, `eb3bc9cf` | Saved search | None |
| 10 | Events | DroneVision, gouverneur.provincedeliege.be; skywin.be; ismllw-be.org; droneport.eu; policingandsecurity.be | Governor of Liège; organisers | Programmes, speakers | Free | gouverneur.provincedeliege.be **Crawl-delay: 10**; ismllw-be.org and droneport.eu allow all; policingandsecurity.be redirects (307, Cloudflare check on fetch) | None | `c61bd872`, `4561f8b8`, `9f86d8df` | `events-online` feed | None |
| 11 | News | hbvl.be, nieuwsblad.be, gva.be (Mediahuis) | Mediahuis | Regional news | Free / paywall | `Allow: /` for `*`, but a comment reserves "text and data mining, extraction, scraping"; blocks ClaudeBot, anthropic-ai and other named bots | None | `1dddb9b2`, `efdda7be`, `9f210f39` | Google News; saved search | **Terms decision** (`verify-2026-11-05.md` §4) |
| 11 | News | vrt.be | VRT | National news | Free | Allows `/vrtnws/` except `?ref=`, `linkId=`, `?t=`; blocks named AI bots | None | `dc8bcfc0`, `e0449b31`, `43c26205` | Google News | None |
| 11 | News | kw.be, dhnet.be, sudinfo.be | Roularta, IPM, Rossel | Regional news | Free / paywall | kw.be disallows `?p=`, `?s=` and feeds; dhnet.be disallows admin, search, profile paths and blocks ClaudeBot and GPTBot; sudinfo.be answers **403** | None | `82103ecc`, `2f3a807c` | Google News | None |
| 11 | News | Google News, news.google.com | Google | News search | Free | `Disallow: /` for `*` except home, topics, publications, stories; names ClaudeBot and GPTBot | RSS search | many | Google News per account (on, owner decision 16) | None |
| 11 | News | dronewatch.nl, dronewatch.eu | Dronewatch | Drone trade news | Free | .nl disallows only `/wp-admin/`; .eu allows all | ⚠ newsroom RSS not checked | `1bdc5b4d`, `ac41abc1` | Newsroom feed ⚠ | None |
| 12 | Dealers | droneland.be, drone-parts-center.com, aerialsolutions.be, pim-consult.be, dronedepot.be | DJI dealers | Products, customers | Free | droneland.be `Allow: /`; drone-parts-center.com allows ClaudeBot, GPTBot, blocks cart and checkout; aerialsolutions.be allows all (references page needs JavaScript); pim-consult.be allows all; dronedepot.be blocks admin, search, feeds | None | `04101e36`, `8e83be41`, `631daccf`, `c6935793` | Saved search | Ask Aerialsolutions for its references (`manual-sources.md` row 12) |
| 13 | Competitors | citymesh.com, 5gsense.citymesh.com; dronematrix.eu; flytbase.com | Companies | Network, cases | Free | citymesh.com disallows `/wp-json/`, admin; 5gsense robots file is empty; dronematrix.eu lists only a sitemap; flytbase.com allows all but `/studio/`, `/api/` | None | `30543f3d`, `e9392a4e` | Saved search | None |
| 13 | Competitors | portofantwerpbruges.com; infrabel.be | Port; Infrabel | Port drone network; rail drones | Free | portofantwerpbruges.com allows all but one hidden path and `?query=`; infrabel.be robots.txt returns an HTML page | None | `197d98bf`, `6a13dcd1` (error page) | Saved search | None |
| 14 | Job ads | jobpol.be | Police recruitment | Police job ads, zone facts | Free | Answers **403** to plain fetch | None | Drone job ads: Not researched yet ⚠ | `social-jobs` feed ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of paywalled and blocked pages | Free | No robots file (404) | Wayback API | `5a90af93` (HLN copy) | Fallback in the collectors | None |

Other hosts fetched for this column: uvcw.be (connection failed, as on 3 Nov), polinfo.kluwer.be (allows all, `ai-train=no`, blocks named AI bots), vlaanderen.be (disallows only `/servicedesk`), bosa.belgium.be and ccrek.be (Drupal default), tenderexperts.be (disallows only `/wp-admin/`), geertsdenayer.be (crawl-delay 10), emsa.europa.eu (disallows system folders only), 112.be and mobilit.belgium.be (301 redirects; not followed).

Our own pace against these files was checked on 3 Nov: breaches of Justel's disallowed paths, deliberations.be's 120 s delay and dekamer.be's 5 s delay, and Mediahuis' text and data mining reservation (`verify-2026-11-05.md` §4).

## H. Words: the native search words, per language
**For owner approval, not yet compared with `keywords.ts` for Belgium.** Dutch and French from saved pages; German: Not researched yet ⚠ (the only German phrase in the files, "fest installierte Drohne auf dem Dach der Feuerwache in Eupen", has no page id).
1. **Drone:** drone, drones `7e30c9c6`; "onbemand vliegtuigje" `721869c2`; "Staat drones" `c88cc5d2`; droneteam, "équipe drone" `20e7917b`; RPAS (`buying-tracks.md`); UAS `59d9c47a`; interventiedrone, "autonome interventiedrone" `dc8bcfc0`; "volautomatische drone" `dbadaeba`; Safety Drone `fcd14aa8`.
2. **Dock:** "drone in a box" `f624a4d8`; Drone-in-a-Box, DIAB `b6c29761`, `04dc88c3`, `e37a69b7`; "drone docking station (also known as a 'drone-in-a-box')" and "station d'accueil" `f26581f7`; "docking" `fcd14aa8`; docking station `a97c32b4`, `91e4727c`; "D-Hive drone-in-a-box" `197d98bf`; droneboxen ("vijf droneboxen bij vijf kazernes") `1bdc5b4d`; DIBS, "pilote drone-in-a-box" `ad8e5647`; dronehaven (Ingelmunster, `evidence.md`) ⚠ no page id; dronebox (`evidence.md`, CARMA) ⚠ no page id. Aliases from the Kundli brief (dronestation, boîte à drone, hangar) are not seen on a saved Belgian page ⚠.
3. **DFR:** "First response drone-in-a-box" `a1ebd376`; "lorsqu'un plan d'urgence est activé, une équipe drone est automatiquement déployée" `20e7917b`. "drone en première intervention": not seen ⚠.
4. **DJI as written:** "DJI dock" `f624a4d8`; "DJI M30" `fb264a50`; "DJI Matrice 4TD" `70277875`; "DJI Dock 3", Matrice 4D/4TD `04101e36`, `9f86d8df`; "DJI Dock 4" `300c346d`; "Mavick 2 Enterprise" (sic) `7f9de9a5`.
5. **Competitors and dock players:** Citymesh, Safety Drone, SENSE `30543f3d`; Nokia `fcd14aa8`; DroneMatrix, D-Hive `197d98bf`; AirHub `ac41abc1`; Avy (Elia case) `f4758be6`; Schiebel CAMCOPTER S-100 `4f52340d`; Sky-Hero / Axon at Waterloo (`evidence.md`) ⚠ no page id.
6. **Agencies:** politiezone, zone de police; politiecollege, collège de police; korpschef; hulpverleningszone, zone de secours; zoneraad, zonecollege `1f7b0134`; Civiele Bescherming, Protection civile `010f9db7`, `6fce4813`; Scheepvaartpolitie `40f8ab21`; Nationaal Crisiscentrum `b8d3f016`; "Strand- en reddingsdienst" `343c59b4`.
7. **Procurement:** "aanvaarde factuur" `312a05aa`; "onderhandelingsprocedure zonder voorafgaande bekendmaking" `312a05aa`; "procédure négociée sans publication" `33c686fa`; "mededingingsprocedure met onderhandeling" `a1ebd376`; "accord-cadre" `e37a69b7`; "aankoopcentrale" `312a05aa`; "centrale d'achat" `94349b08`; "opdrachtencentrale" `7e30c9c6`; "Kennisname gunning" `fb264a50`; "Bestek" `25700c2a`; DAAS `03dfc5da`.
8. **Decision and budget:** "Kennisgeving van de huur" `f624a4d8`; "autorisation préalable de principe" `5a71b58c`; "principiële toestemming" (`buying-tracks.md`) ⚠ no page id; zonaal veiligheidsplan `47b386a0`; "bij hoogdringendheid. Akteneming" `343c59b4`; bijzondere rekenplichtige `9637b3f1`.
9. **Permission:** modelhandboek `59d9c47a`; State Flight, géozones `04dc88c3`; "Staat drones" `c88cc5d2`.
10. **Counter-drone (keep apart, not DFR):** "systèmes passifs de détection RF - Drones" `34e522b4`; drone detection for prisons `0a661de7`; antidronesysteem `7685bae8`.
11. **Events:** DroneVision `c61bd872`; dronebeurs `a682efb6`; study day ("Drones in policing", `manual-sources.md` row 8, not saved).

## I. Market context
1. **Dock users** (docks only with dock words on the page; counts and stages follow `verify-2026-11-05.md` and `factcheck-2026-11-03.md` where `evidence.md` differs):

   | Body | What | Dock maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | PZ CARMA (Genk) | Rented "drone in a box" on the H. Essers roof, Port of Limburg; proof of concept; €10,460.90 incl. VAT; police council took note 21 Mar 2024 | **DJI Dock** ("Concreet gaat het om een DJI dock") | **Official record** | `f624a4d8`, `1dddb9b2` |
   | PZ Westkust | Drone-in-a-box test in the dunes with the other coast zones, PZ Antwerpen and PZ Brussels (Jul 2026) | DJI Dock per a Secura team note only; no page names the vendor; FlytBase's blog names neither the software nor the dock | Weak (team note) | `af0eb394`, `e0449b31`, `774a21b7`, `2f0efa76`, `e9392a4e` |
   | PZ Limburg Regio Hoofdstad | "Hier in de haven staat er al eentje op het dak" (speaker not named; may be CARMA's box) | ⚠ not named | Lead, pending review | `882834fd` |
   | PZ Antwerpen | Tender "First response drone-in-a-box", competitive procedure with negotiation, €5M estimate, max €7.5M, requests due 19 Mar 2026; no award | Open | Official record | `a1ebd376`, `fb7ea1b0` |
   | PZ Brussels-Capital-Ixelles | Rental framework for a DIAB network and flight system, 2 lots (TED 380788-2026, deadline 6 Jul 2026); no award | Open; its Citymesh drones were supported by skeyes and SkeyDrone | Official record | `e37a69b7`, `fab87544` |
   | PZ Dendermonde | Drone-in-a-box pilot (2026) | Not stated | Zone's own site | `61756032` |
   | PZ Brasschaat | "proefproject van 3 maanden" (Sep 2024), no follow-up | Not stated | Ended pilot | `d29c1265` |
   | DG EPI / SPF Justice (prisons) | Drone-in-a-Box services, one year renewable once; pilot sites Haren and Antwerp (press); no award on TED by 3 Nov 2026 | Open | Official record | `b6c29761`, `6375dc8c`, `43c26205` |
   | FPS Health (marine environment) | Offshore eVTOL drone plus docking station (TED 212536-2026, corrigendum 236261-2026); no award | Open | Official record | `f26581f7`, `03e8d8f6`, `db7e535b` |
   | Infrabel (no account yet) | Drone-in-a-Box at strategic sites; about 30 sites and 10 mobile drones by 2027 to 2028; five-year tender planned | Not named | Parliament answer plus trade press | `04dc88c3`, `df9cf922` |
   | Port of Antwerp-Bruges | D-Hive drone-in-a-box network, "Six autonomous drones", since 2023; re-tendered 2026 | **DroneMatrix** (competitor) | Official record plus press release | `03dfc5da`, `197d98bf` |
   | Elia (not included) | 5G antenna and docking station near one substation; pilot ended | **Citymesh** | Company page | `a97c32b4` |
   | Fire Fluvia (Kortrijk) | 5 sites (Menen, Kuurne, Waregem, Sint-Eloois-Winkel, Moen) | Citymesh | Press plus college decision | `91e4727c`, `efdda7be` |
   | Fire Zuid-West Limburg | Autonomous intervention drone at DronePort Sint-Truiden, "al 70 keer ingezet"; Runkst sports hall roof | Citymesh | Press plus council | `dc8bcfc0`, `9c279756` |
   | Fire Midwest | 4 sites (Koolskamp, Tielt, Roeselare, Ingelmunster) | Citymesh | Press plus council | `a1f8511e`, `fcd14aa8` |
   | Fire Westhoek | DIAB on the Poperinge fire station roof | Citymesh | Council | `413184a8`, `d10c21a0` |
   | Fire Vlaams-Brabant West | Drone sent automatically on emergency calls | Citymesh | Press (Wayback copy) | `5a90af93` |
   | Fire Hainaut-Centre | 3 stations (Frameries, Dour, a third), a 4th coming; Ministry of Interior pays | Citymesh | Press | `2f3a807c` |
   | Fire Oost-Limburg / PZ CARMA first box | Genk police station roof, one site; Genk did not continue ("waarom we het project niet hebben voortgezet") | Citymesh | Press; **ended** | `dc8bcfc0`, `dbadaeba`, `e00a54a4` |
   | Fire Zone 1 | Citymesh Safety Drones agreement ended (zone council 29 Jun 2026) | Citymesh | Official record; **ended** | `f2babfcc`, `82103ecc` |
   | Fire Noord-Limburg | "vijf droneboxen bij vijf kazernes" planned (about 7 km over 4G); flies DJI Matrice 4TD | Not stated | Press; plan | `1bdc5b4d` |
   | Fire Oost Vlaams-Brabant | Zone council "Plaatsing drones door CityMesh: Goedkeuring" | Citymesh | Council ⚠ no page id | `factcheck-2026-11-03.md` |
   | Fire HEMECO | Wanze approved a drone at the sports hall (Sudinfo, 4 Jun 2025); planned | ⚠ | Press ⚠ no page id | `factcheck-2026-11-03.md` |
   | Hilfeleistungszone der DG | "fest installierte Drohne auf dem Dach der Feuerwache in Eupen" | ⚠ | Likely ⚠ no page id | `factcheck-2026-11-03.md` |

   **DJI Dock count:** 1 proven (CARMA, rental); 1 on a team note only (Westkust); 0 elsewhere. `evidence.md`'s "2 probable" counted Sint-Truiden, whose page shows a hand-flown replacement drone `70277875` (`verify-2026-11-05.md`).

   **Plain drones (no dock), examples:** Federal Police 48 Chinese-made drones bought since 2020 `b6a2046b`; Liège 5 drones, €32,851.24 `33c686fa`; 18 drone units in the province of Liège `20e7917b`; Civil Protection `7e30c9c6`; safe.brussels, "Since 2016, safe.brussels has acquired 6 drones" `5fa5a062`; customs' first drone (Aug 2019) `454ead0a`; Blankenberge beach rescue `7f9de9a5`; Sint-Truiden Matrice 4TD `70277875`.
2. **DJI dealers and integrators** (`verify-2026-11-05.md` §5.1 asks for the full channel; partly answered):
   - DroneLand: CARMA's M30 replacement `fb264a50`; the four-zone joint buy `9f210f39`; Sint-Truiden's Matrice 4TD `70277875`; showed "two DJI Dock 3 systems" at DronePort (14 May 2025) `9f86d8df`; Dock 3 page `04101e36`.
   - Aerialsolutions: CARMA's DJI dock rental `f624a4d8`; references page needs JavaScript (`manual-sources.md` row 12).
   - Drone Parts Center / PIM Consult (Nivelles): sells a "Pack Drone-in-the-Box DJI Dock 3" and claims "plus de 20 zones de police équipées" `8e83be41`, `274db9e4`, `631daccf`; supplier at Stavelot-Malmedy (`evidence.md`).
   - Drone Depot: DINAPHI award €15,226.01 (college PDFs not saved, `manual-sources.md` row 19) ⚠; site `c6935793`.
   - Droprise: a sales engineer showed the DJI Dock 4 at PLOT's anniversary `eb3bc9cf`, `300c346d`.
   - The owner listed 7 DJI Enterprise dealers by hand on 3 Nov 2026 (`manual-sources.md` row 18). Which hold frameworks: Not researched yet ⚠.
3. **Competitors and dock networks, with switching windows:**
   - **Citymesh** (Nokia aircraft; 70 drone boxes planned nationwide, Mar 2023) `aff81b50`. Free to the zone `30543f3d`, `fcd14aa8`. Windows: Zone 1 ended (29 Jun 2026) `f2babfcc`; Genk did not continue `dc8bcfc0`; Hainaut-Centre's costs move from the ministry to the zones `2f3a807c`. Agreement durations per zone: Not researched yet ⚠.
   - **DroneMatrix:** Port of Antwerp-Bruges contract "loopt af"; new DAAS framework tendered 2026, no award `03dfc5da`.
   - **AirHub:** flight software at the Federal Police `ac41abc1`.
   - **Avy:** BVLOS case at Elia `f4758be6`.
4. **Bodies, events, media:** PLOT Genk (training) `1bdc5b4d`; DroneVision (Governor of Liège, yearly in May) `c61bd872`; events list in `people-events.md` (EU Drone Summit, Fireforum, Brandweercongres, PLOT day, ISMLLW, Infopol XPO112, BEDEX); media: VRT, HBVL, Nieuwsblad, DH, Dronewatch. National drone strategy: Not researched yet ⚠.
5. **Parliament:** Chamber 55-0599 (Civil Protection budget) `7e30c9c6`; 55-1750 (50 state drones) `c88cc5d2`; 56-562 (48 Chinese drones) `b6a2046b`; 56-1118 (Infrabel DIAB) `04dc88c3`; Senate 7-480 and 7-1396 (Federal Police fleet, cloud) `ada5d5cd`, `8be7ff6b`; Flemish question 173 (fire funding) `1360ac52`.
6. **Price benchmarks:**

   | Item | Price | VAT | Purchase or rental | Page |
   | --- | --- | --- | --- | --- |
   | DJI dock proof of concept (CARMA) | €10,460.90 | incl. | Rental | `f624a4d8` |
   | DJI M30 replacement (CARMA) | €9,506.59 | ⚠ not stated | Purchase | `fb264a50` |
   | Drones for four zones (DroneLand) | €58,000 | ⚠ | Purchase | `9f210f39` |
   | 5 drones (Liège) | €32,851.24 | excl. | Purchase | `33c686fa` |
   | Civil Protection camera drone | €30,000 (2021); €35,000 a year plus €10,000 maintenance (2022 to 2025) | ⚠ | Purchase | `7e30c9c6` |
   | Antwerp DIAB tender | €5,000,000 estimate, max €7,500,000 | excl. | ⚠ | `a1ebd376` |
   | Port of Antwerp-Bruges DAAS | €3M ceiling (189101-2026) | ⚠ | Service | `factcheck-2026-11-03.md` |
   | Elia BVLOS inspection framework | €8,000,000 estimate | ⚠ | Service | `88714837` |
   | Federal Police drones (press headline) | €70,000 each | ⚠ | Purchase | `d274006d` |
   | Infrabel national drone deployment (question) | about €3,000,000 | ⚠ | ⚠ | `04dc88c3` |

   Dock purchase price: Not researched yet ⚠ (one data point, a rental).
7. **Dealer channel:** dock buys so far are small rentals or pilots (CARMA under €30,000 incl. VAT) and large open tenders (Antwerp, Brussels, prisons), not framework call-offs. Which dealers hold frameworks with public bodies: Not researched yet ⚠.

## J. Gaps and owner decisions
1. **Sources we could not fetch:** see [`manual-sources.md`](manual-sources.md) (42 rows: Flemish Parliament 403s, Stradalex, COC DIO24010, FPS Finance drone spec, HLN and De Morgen paywalls, Facebook, LinkedIn, BOSA e-Procurement, Aerialsolutions references, council PDFs when Firecrawl ran out, lblod hosts, Infrabel drone pages, ownership pages).
2. **Keys and permissions only the owner can get:** BOSA e-Procurement API access; Firecrawl credits for politie.be / police.be (403 to plain fetch); a decision on Mediahuis' text and data mining reservation (hbvl, nieuwsblad, gva) and on our pace against Justel and deliberations.be (`verify-2026-11-05.md` §4).
3. **Open questions for the owner:**
   - Westkust: which dock? Today only a Secura team note says DJI Dock `af0eb394`. An approver can set it Proven by hand (owner decision 9), or we find a page.
   - Limburg Regio Hoofdstad: whose roof dock is "in de haven" `882834fd`?
   - Save COC report DIO25002 and the vlaanderen.be Draaiboek drempelbedragen (`factcheck-2026-11-03.md` item 9), and the dekamer.be page for bill 56-1785.
   - Apply the database fixes in `factcheck-2026-11-03.md` (Brasschaat ended, Oost-Limburg ended and same roof as CARMA, missing dock claims, site counts, waivers dedupe, tender deadlines, events).
   - Hospitals' medical drone trials: in a later group or out (`other-authorities.md`)?
   - Approve the word list in H.
4. **Not researched yet (from the guide):**
   - A1 official language rule per region; A2 number of municipalities and provinces.
   - B2 official lists for police and rescue zones (address, date, download); B ambulance services themselves; B full municipal set.
   - C9 signing limits across more zones (two read) and in fire zones; C11 the usual champion title; federal internal signing levels; port and utility board levels.
   - D3 borrowing for a drone; D2 the budget calendar; D4 ISF/BMVI, UCPM, Horizon, Flanders' Drone-in-a-box programme, foundations.
   - E2 zones' internal "three quotes" rules; E5 what the Antwerp framework PZA/2023/462 covers, its ceiling, end date and named buyers; E8 pre-commercial procurement; E9 gifts; E10 single-supplier additions; E12 complaints bodies and rulings; special-sector and defence royal decree thresholds.
   - F3 police course and manual; F4 dock permit steps (DGLV, geozones, DIBS requirements); F5 how a flight request is filed; F6 the data protection authority's role; F7 building permits for a dock; F8 civil permit route; F10 time to permit and whether the camera permission is renewed for a dock.
   - G complaints source; job ads.
   - H German words; dronestation and boîte à drone on a Belgian page.
   - I2 dealers holding frameworks; I3 Citymesh agreement durations; I4 national drone strategy; I6 a dock purchase price.
5. **Not researched in wave 1 at all:** 175 people of 362 still to search for events (`people-events.md`).

## Full page ids
Every cited id was checked against the existing Belgian files (all 162 appear there). The 75 below appear in full in a Belgian file (mostly the Kundli source lists and `kundli/_context/` packs):
```
010f9db7-e011-4e37-b79d-c2cfc6926533 03dfc5da-d1fd-4dfa-a15b-d093d4105f05
04101e36-b66b-4991-a435-c7ce61b395e6 0f7b50ce-d884-451c-b757-88c8f915778c
193e4b4b-28ae-4749-991c-cdbbf9593604 197d98bf-aaaa-470d-a58c-bd954775b1f7
1bdc5b4d-b504-4daf-9fe0-d855eab340e8 1dddb9b2-1ed2-4ee2-9d74-6c3a173c7a60
1f7b0134-f0c9-4334-961b-698364d277b4 208442f1-d338-4f54-ab01-4c05d0c2bda1
20e7917b-c356-413d-b749-d42864b489f1 274db9e4-7620-4b04-9afc-b255a406a1ba
2994d2af-54e9-482c-9bb9-2a0ae222d61d 2f0efa76-0a1d-4824-bd73-be40a7d36c71
300c346d-434d-46c8-8161-562e5e6b3195 30543f3d-5588-4e12-9ec8-5f993f96b6f4
323a3d91-3cd2-455e-af62-82c4cb5cf5b0 331b8f9e-860a-424b-8d55-0985d341b8d1
4561f8b8-b9f5-4e27-812e-0ca53965658e 47b386a0-dcff-4614-89ff-d1a8e34632bc
4b9ddfbc-d660-4c5e-8f33-fd8fee301bb0 59d9c47a-e082-470f-aaa6-d75a6e9e68e1
5a71b58c-2134-4acc-aaf5-716753b2516c 5d5141c2-1866-4f06-ba6e-8af5ab64aa9b
61756032-14c4-4fe9-822b-ec45aec519c0 631daccf-a528-4029-987b-2dbfa875bd20
6375dc8c-e9d0-45b7-8c66-148049a98f1f 69a1378f-d7cf-4174-a04e-f7f26790acb5
6fce4813-0a38-4aab-80b3-0193531849d6 70277875-c896-4206-8cc1-208e12ce1633
706a3637-4f2f-4ed5-92d9-348981a38140 71311a7d-3b9a-4a4c-9032-c09e02e88a24
721869c2-cc95-4e64-bb32-4fccf7e0bf2a 7685bae8-781e-4780-a7b7-8eadcf63b294
774a21b7-e626-4bbf-8d29-b2c5f0c5c28e 7a1079a0-2eb7-4c7b-bee6-390d177b6ceb
7e30c9c6-152b-419e-b999-4c54d8e4303e 82103ecc-a000-4acd-8058-305671cc0a6d
87f8aeaf-0294-4049-8c48-a7ef80d9a18e 882834fd-f8c9-462e-ad66-be15b675ad9c
8be7ff6b-98c2-4d81-b978-d3a98bd15c02 8e52c5c2-4798-49a7-a83f-739d347abe4d
8e83be41-1acb-4521-9405-bdd09fff0dd6 9171b66c-d2b4-49d8-a950-c77e208620b3
91e4727c-ecf2-4fee-96fa-574ea04f0d22 98295c2d-314a-4b1d-8d9a-180ff3766960
9c279756-9d53-4425-ae75-9945986b6c95 9f86d8df-c6a1-4937-b4b8-759dd5505cb1
a214c396-9f47-42a5-98f9-08f452a52515 a682efb6-fcc9-4c66-922c-728f0fad73ce
ac41abc1-d0ef-4c88-b14e-fea00ca14922 ad8e5647-2fff-4f93-a68a-ba0d6544bc7e
ada5d5cd-9412-439a-9ec0-3d72333c3b79 af0eb394-8747-423c-8e3a-efd3acc039d2
aff81b50-2cb3-4f5a-a836-ba1b0266ec56 b6a2046b-f1ff-4a5f-b403-c9896b535fb8
b796b284-ac3c-475d-963b-5bbffd97dc42 bf0bfb78-b760-4077-af80-f90520abc51c
c6935793-24f6-4752-9d7f-b0941d2f0b1d c88cc5d2-30e7-4e26-bd6b-676c9c02d91d
ca695699-7b3c-4e1d-ac9c-44193d43bd2c d274006d-e5b3-4150-8f4d-803dc8222922
dbadaeba-9037-4e90-b0ba-f8c25b805f92 dc8bcfc0-0357-4f4e-8f8c-2504d9a6aa80
e00a54a4-14f4-481f-9059-27ba8dc78089 e0449b31-3b01-4ee8-9421-30c4dd267227
e11b9222-494a-4a78-9a52-0d3788a11059 e9392a4e-abeb-47d9-9348-47facfcbc1bc
eb3bc9cf-6621-4e2e-8252-23d638323dd0 efdda7be-9030-49b1-86ad-e9d6af3829d2
f4b73cc3-2ae0-4415-abf8-75dcdafa9f03 f624a4d8-c5dc-4623-b9f7-292c703b586f
f8de8d3b-9d51-43cf-8c1c-ab7eb92f0646 fb264a50-d5fa-4612-ad73-9e6f51b4d8a2
fcd14aa8-44fb-4e32-ac15-01c963d35327
```
The other 87 are cited in the Belgian files by their short id only:
```
03e8d8f6 04ad668f 04dc88c3 083ea298 09237e67 0a661de7 0b65c935 10e5de4e
1360ac52 14f27e2e 1c79f28a 235f90f2 243cf5b7 25700c2a 2ac21553 2b808324
2f3a807c 312a05aa 33b6b3c4 33c686fa 343c59b4 34e522b4 35d9aa8a 3ba60d74
40f8ab21 413184a8 43c26205 454ead0a 4734c59d 4a5fcddc 4e0ad2f1 4f52340d
513eb20b 530b46a5 54d974ae 56be4fc2 594bc995 5a90af93 5e30d4e8 5fa5a062
6a13dcd1 70668a09 707fc5f5 7f9de9a5 88714837 8f9557a5 94349b08 94b27da0
9637b3f1 9d2355e7 9d81a228 9f210f39 a1c1dc66 a1ebd376 a1f8511e a29fe5e5
a84cc4ba a97c32b4 a9f834df ad0ad5d4 b07ca84b b0892ec6 b64f0754 b6c29761
b8d3f016 c20d7bff c61bd872 c698aa61 c6cc4b1d d10c21a0 d29c1265 d2ab1a11
d9756d0a db7e535b df9cf922 e005d7f5 e37a69b7 e95bb6d2 f26581f7 f27bb999
f2babfcc f4758be6 f72427ea f9ec3251 fab87544 fad26852 fb7ea1b0
```
