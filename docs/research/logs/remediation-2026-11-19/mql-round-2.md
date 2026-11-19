# MQL round 2 (19 Nov 2026)

Owner, 19 Nov 2026: "lets make MQL now". Scope: the accounts on `v_lead_board` with lead_state `one_step_away`.

This was a read-only pass. Nothing was written to the database and no new page was saved, because no new page was needed. The write script is prepared for the main session to run as the DB-test approver:

`/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/85e8a945-86d2-4156-a6f0-9717408ced82/scratchpad/mql-round-2.mts`

Its `DRY=1` mode passed: both quotes were found once each on their saved snapshots, and the dock fact passes `lead_dock_problem`.

**Result:** if the script runs cleanly, it adds 1 MQL (Norwegian Police Service). It adds none of the 11 Belgian accounts. Barcelona was skipped because of the open FlytForce deal.

## A. Belgium: 11 accounts missing only a Verified DJI dock

**Rule applied:** a DJI dock counts only when a saved page about this account's own dock does two things:

- it names DJI or a DJI dock product (DJI Dock / Dock 2 / 3 / 4)
- it uses dock words

The maker may come from another sentence on the same page about the same dock. Not counted:

- Citymesh, which is a service company and never the maker
- a hand-flown DJI drone
- a dock aircraft named without dock words
- a different agency's dock

**What was checked for each account:**

- every saved page tied to it: mentions, AI suggestions and the evidence on its facts (5 to 60 pages per account)
- its open dock suggestions (`research_answer` question `dock`, status `proposed`)
- its existing `dock_deployment` facts
- public pages: Citymesh news, the Nokia–Citymesh coverage, the zones' own news, Belgian press and Drone Parts Center

**Finding: no DJI dock proof for any of the 11.** The saved pages point the other way for the Citymesh network:

- **hbvl, 23 Jan 2025** (item `997e97d2`, the Limburg roll-out): "Zo is de (initiële) Chinese drone vervangen door Nokia" (the first Chinese drone was replaced by Nokia).
- **Public coverage of the 2023 contract:** Citymesh's 70 "drone-in-a-box" units come from Nokia (Nokia Drone Networks).
- **Dronewatch, 15 Mar 2023** (item `5a410892`): "De Citymesh safety drone is een DJI M300 met additionele hardware … in de dronebox". This names a DJI aircraft, not a DJI dock product. The box is not DJI's, and the page is 32 months old, past the 24-month limit.

| Account | Dock facts and open dock suggestions | Why there is no DJI dock | Action |
| --- | --- | --- | --- |
| Civil Protection (BE) | No dock fact. Open suggestions: 3 Altura ATx8 Zenith drones (lachambre.be), a drone vehicle at Brasschaat | Its drones are Altura and hand-flown. The DJI Dock 3 text is on Drone Parts Center's sales page (a dealer's offer, not this agency's dock) | No proof found |
| Brandweer Fluvia | 3 Verified facts with vendor Unknown / Citymesh (Kuurne, Moen, the "safety drone project"). Open: docking station at Racing Waregem "door City Mesh" | No saved page names a maker for Fluvia's boxes (Citymesh is the service company). The only "DJI Dock 3" text on its pages is Equans' demo at Infopol Xpo 2026 (items `4316cc8f`, `949232fb`), which is not Fluvia's dock | No proof found |
| Brandweerzone Oost-Limburg | Likely fact, vendor Citymesh (Genk roof). Open: "M300 DJI" hand-flown drone (bb-spb.be) | The DJI words are about the hand-flown M300 / Phantom 4, plus the 2023 DJI M300 sentence (not a DJI dock product, over 24 months) | No proof found |
| Hulpverleningszone Zuid-West Limburg | Verified fact, vendor Unknown (Brustem). Likely fact (DronePort). Open: Citymesh "Safety Drone Shield", Nokia | The saved hbvl page says the drone was replaced by Nokia. No page names DJI | No proof found |
| PZ Blankenberge/Zuienkerke | Open: "DJI Matrice-drone" (Nieuwsblad) | A hand-flown Matrice with no dock words | No proof found |
| PZ Lesse et Lhomme | Open: "DJI-matrice 4TD" (DH, 17 Apr 2026) | The DH article describes a hand-flown drone ("le drone est en vol en quelques minutes") with no dock words. A Matrice 4TD alone is not a dock (owner, 19 Nov) | No proof found |
| PZ Schelde-Leie | Open: drone counts only (2 drones, Jul 2026) | No maker, no dock | No proof found |
| PZ Limburg Regio Hoofdstad | Open: SkeyDrone detection system, a Volkswagen ID. Buzz drone vehicle, "in de haven staat er al eentje op het dak" | None of its 37 saved pages mentions DJI. The roof unit has no maker | No proof found |
| PZ Geraardsbergen/Lierde | Open: 2 drones (Jun 2026) | No maker, no dock | No proof found |
| PZ Sint-Truiden-Gingelom-Nieuwerkerken | Open: "DJI Matrice 4TD-drone aangekocht via … Droneland" (politie.be/5376, HLN, 1 Apr 2026) | The full politie.be page describes a hand-flown replacement drone with no dock words. DroneLand's DJI Dock 3 "Pick-Hub" at DronePort belongs to DroneLand, not to the zone | No proof found |
| PZ Gaume | Open: 2 drones (2021), 2 drones at a 2025 rave operation | No maker, no dock, and mostly over 24 months old | No proof found |

**Not done, on purpose:**

- No Unknown or Citymesh vendor was corrected to DJI.
- No new dock fact was created.
- No dock suggestion was accepted.

**Worth knowing:** the Westkust police zone (VRT, 22 Jul 2026, dock in the dunes, maker not named) and the Ixelles zone (3 drone-in-a-box systems, maker not named) are the closest Belgian police dock leads. Neither is in this list.

## B. Norwegian Police Service: Champion found

**Account:** Tier 1. Dock fact `c92b1e88` is Verified, `{"vendor":"DJI","model":"Dock 3"}`, Dock stage Deployed, and `lead_dock_problem` = null. Its proofs are Dronemagasinet 16 Apr 2026 ("Innkjøpene som skjer nå av dronestasjoner er DJIs Dock 3") and 2 Jul 2026.

**Contact:** Jørgen Lunde Ronge (person `9e1eacbc`, NO, existing). He has a job at the account (`44f2b9f3`, no end date, never checked) and no contact row yet. He leads the operations of the police drone service, which is rolling out the DJI Dock 3 stations, so he qualifies as **Champion**.

| Page (saved, Strong) | Date | Quote | Translation |
| --- | --- | --- | --- |
| NRK, `c71b0bb8` | 21 Jun 2026 | "– Vi har eit ganske omfattande program for å sikre at informasjonstryggleiken er ivaretatt, seier Jørgen Lunde Ronge, operativ leiar for dronetenesta." | "…says Jørgen Lunde Ronge, operational head of the drone service." |
| Dronemagasinet, `4e1afd9b` | 2 Jul 2026 | "Det bekrefter operativ leder Jørgen Lunde Ronge i politiets dronetjeneste overfor Dronemagasinet." | "…confirmed by Jørgen Lunde Ronge, operational head of the police drone service." (The same page states the DJI Dock 3 roll-out.) |

**Why a new fact is needed:**

- His three existing person_role facts (2020–2021) are only Likely, so Champion would be refused (`no_verified_proof`).
- They are also too old for the 12-month job check.
- Two different Strong origins make the new fact Verified (rule 9.1).
- Neither page states a date for the role, so the fact stays undated. The job check then takes the newest page date, 2 Jul 2026, under S-local-61, which is within 12 months.

**Name spelling:** two pages spell him "Rogne": Dronemagasinet 16 Apr 2026 and the UNC programme pages. Politiforum, NRK, most Dronemagasinet articles and our person record spell him "Ronge". Only pages that spell it "Ronge" are used.

**Decision maker, considered but not used:** politidirektør Håkon Skulstad is named on NRK 21 Jun 2026, Politiforum 22 Jun 2026 and VG 2 Oct 2026. He heads the Police Directorate, which is its own account here (Norwegian Police Directorate (POD), `75e5eff2`), so his job does not belong at Norwegian Police Service. Ronge is the better contact anyway.

### What the script does (Norwegian Police Service)

1. `createFactFromProofWith`: person_role for Ronge at the account, value `{roleTitle: "operativ leiar for dronetenesta", proofType: "quoted", championRole: "running"}`, proof = the NRK quote, no date, origin manual. With no date, the app adds the proof to an existing undated twin fact if it finds one; the script prints which fact it used.
2. `add_evidence`: the Dronemagasinet quote on the same fact.
3. Checks that the fact is Verified. If it is not, the script stops before any contact is added.
4. `verify_employment(44f2b9f3, fact)`, reason citing both pages.
5. `add_contact(Ronge, account, 'champion')`, reason "Owner 19 Nov 2026: operational head of the police drone service …".
6. `qualify_lead(account, champion, c92b1e88)`, note "Owner 19 Nov 2026: MQL from Verified DJI Dock 3 fact c92b1e88 … and Champion Jørgen Lunde Ronge …". It prints lead_gate's hint if it refuses.

**Gate pre-checks** (read-only):

- the account is not in `v_suppression_effective`
- Ronge has no email (none is needed, decision 25) and no block
- the dock fact counts

**Left open on purpose:** Ronge's open role suggestions `31897db2` (Dronemagasinet, 2 Jul 2026), `4f755e81` and `8ea9cf0c` (NRK). Accepting them as well is a separate choice.

## C. Barcelona

Port Authority of Barcelona was skipped (open FlytForce deal).
