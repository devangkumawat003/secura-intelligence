# Ireland: evidence from the database (layer 7)

6 Nov 2026. Tables built by `scripts/research/evidence-country.mts ie` straight from the database, after the delegated review as p3-test-approver (only certain non-people facts accepted; nothing rejected; people rows left for the owner).

**Coverage (`coverage.mts ie`, after review):**
- 199 pages saved.
- 103 never read by the AI reader. All of them are account lists, proof pages and law texts (feeds `ie-a-accounts`, `ie-a-proofs`, `p0-a-law`, `ie-b-law`), left unread on purpose: they hold no agency facts.
- Every content feed is fully read (0 never read).
- 59 pages still have suggestions waiting; 14 pages back accepted facts.

## Accounts and facts per agency type

| Agency type | Accounts | With an accepted fact | With a drone stage | With a dock fact | Suggestions waiting |
| --- | --- | --- | --- | --- | --- |
| airport_operator | 8 | 0 | 0 | 0 | 0 |
| border_guard | 1 | 0 | 0 | 0 | 0 |
| coast_guard | 1 | 1 | 1 | 0 | 2 |
| corrections | 14 | 0 | 0 | 0 | 4 |
| customs | 1 | 0 | 0 | 0 | 0 |
| emergency_management | 31 | 1 | 1 | 0 | 27 |
| ems | 4 | 0 | 0 | 0 | 0 |
| environment_agency | 3 | 1 | 1 | 0 | 11 |
| fire | 27 | 1 | 1 | 1 | 10 |
| forestry | 1 | 0 | 0 | 0 | 0 |
| military_police | 1 | 0 | 0 | 0 | 0 |
| ministry_of_defence | 5 | 2 | 2 | 0 | 18 |
| ministry_of_interior | 1 | 0 | 0 | 0 | 0 |
| municipality | 31 | 2 | 2 | 0 | 25 |
| police_local | 25 | 0 | 0 | 0 | 0 |
| police_national | 3 | 1 | 1 | 0 | 25 |
| port_authority | 7 | 0 | 0 | 0 | 0 |
| search_and_rescue | 11 | 0 | 0 | 0 | 0 |
| **Total** | 175 | 9 | 9 | 1 | 122 |

## Dock facts

| Account | Vendor | Model | Count | Confidence |
| --- | --- | --- | --- | --- |
| Dublin Fire Brigade | DJI | Dock 2 |  | unverified |

The single dock fact comes from GeoAerospace's case study `9975d0f6`: "DFB operator launches the DJI M3TD from a Dock 2 stationed in the Dublin docklands". It is one Strong source, a vendor page, so it stays **Unverified**. **Ireland has no lead yet**: the lead rule needs a Confirmed DJI dock claim.

The Tara Street dock (Phase 2, `1dd83041`) is still waiting: the page names no vendor, and the app refuses a dock fact without one.

**Accepted facts by type:** stage 15 · dock_deployment 1 · grant 1 · tender 2.

## Accounts with accepted facts, most first
- **Department of Defence** (ministry_of_defence): 3 facts
  - intent (Confirmed): the 2025 prior information notice for UAS `cb3d0248`
  - procurement (Confirmed): the 2024 PQQ "for the purchase of Unmanned Aerial Systems (UAS)" `db2267ed`
  - tender "Unmanned Aerial Systems", 481229-2024, 600000 EUR, deadline 2024-08-27 `db2267ed`
- **Dublin City Council** (municipality): 3 facts
  - deployed (Likely): "Dublin City Council has been using drones since 2017" `20e3f490`
  - pilot: the DFB dock trial
  - grant: DPER Public Service Innovation Fund `389e6a02`
- **An Garda Síochána** (police_national): 3 facts
  - pilot (Likely): "currently conducting ongoing trials" `057a2bb8`
  - procurement (Likely): "21 drones have been procured" `057a2bb8`
  - intent: "set to deploy drones for day-to-day policing" `01550a75`
- **Dublin Fire Brigade** (fire): 2 facts
  - pilot `9975d0f6`, `601a01a2`
  - dock DJI Dock 2 (Unverified)
- **Civil Defence** (emergency_management): 2 facts
  - deployed (Likely, Sep 2014): "The service became fully operational in September 2014"
  - procurement: "Two RPAS were purchased for trial purposes" (Civil Defence Branch UAV paper, Phase 0 `2462e1c7`)
- **Defence Forces** (ministry_of_defence): 2 facts
  - deployed (Confirmed): "Unmanned Aerial Systems (UAS) or drones are deployed across the Defence Forces" `9accd4d8`
  - intent (Likely, Mar 2025): the replacement procurement
- **Inland Fisheries Ireland** (environment_agency): 2 facts
  - procurement (Confirmed): "seeks to procure high-performance UAV's/drones" `92c35951`
  - tender "RFT for the provision of Unmanned Aerial Vehicles (Drones)", 781337-2025
- **Irish Coast Guard** (coast_guard): 1 fact
  - deployed (Confirmed): "The Irish Coast Guard (IRCG) utilises Unmanned Aircraft Systems (UAS) in support of search and rescue operations" `848d5698`
- **Clare County Council** (municipality): 1 fact
  - procurement: bought a "DJI Mavic 2 Enterprise Advanced" with Clare Civil Defence (a plain drone, not a dock) `5fee8ee3`

## Left waiting (rule numbers from `review-rules.md`)
- **Rule 1, words name a child unit:**
  - Garda Air Support Unit trials (on An Garda Síochána)
  - Laois, Clare, Wicklow, Galway and Cork Civil Defence call-outs (on Civil Defence)
- **Rule 5, plain drones offered as dock facts:**
  - DJI Mavic 2 Enterprise Advanced (Clare Civil Defence, Clare County Council, Civil Defence)
  - the "18 Coast Guard stations" count
  - the 21 Garda drones
- **Rule 5, no vendor:** the Tara Street dock (refused by the app without a vendor).
- **Rule 7, second reader "wrong" or "not supported":**
  - several DFB stage rows
  - the DCC U-space trial
  - the Clare deployed row
- **Rule 9, counter-drone:**
  - Garda incursions during the EU presidency
  - Irish Prison Service measures
- **Not about drones:** Meath fire-station capital grants, the GASU helicopter money, Cork County Council's traffic-management system, NPWS bird surveys.
- **Garbled values:** Defence PIN "00000 EUR".
- **People rows:** all left for the owner.
