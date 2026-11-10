# Iceland: evidence (from the database)

6 Nov 2026 · Tables printed by `scripts/research/evidence-country.mts is` (read-only), after the delegated review in layer 7. Only facts a person (the delegated test approver, following `../method/review-rules.md`) accepted count; everything else is waiting in the Review queue.

## What the tables say
- **One DJI dock fact is accepted:** Lögreglustjórinn á Norðurlandi eystra, DJI Dock 3, from Vísir: "Um sé að ræða dróna af gerðinni DJI Dock 3" (`b3725c6c`). Confidence **Likely** (one Strong origin). A second origin names the same model (Útvarp Saga, 21 Sep 2025: "kaup á sex flugdrónum af gerðinni „DJI Dock 3“ með yfirbyggðum dokkum", `84390bf6`), but its suggestion was left waiting because the second reader marked it wrong (rule 7). If the owner accepts it, the dock claim has two Strong origins and becomes Confirmed (rule 9.1).
- **Stages:** North East police Intent (two pages) and Procurement ("hefur þegar pantað sex dróna", `b3725c6c`); capital-area police **Deployed** (Bylgjan `0f3a2655`, mbl.is 5 Feb 2026 `2356291f`), dock maker not named on any page.
- **No competitor dock** found in Iceland.

| Agency type | Accounts | With an accepted fact | With a drone stage | With a dock fact | Suggestions waiting |
| --- | --- | --- | --- | --- | --- |
| airport_operator | 2 | 0 | 0 | 0 | 0 |
| corrections | 5 | 0 | 0 | 0 | 0 |
| customs | 1 | 0 | 0 | 0 | 0 |
| emergency_management | 2 | 0 | 0 | 0 | 0 |
| ems | 7 | 0 | 0 | 0 | 0 |
| environment_agency | 4 | 0 | 0 | 0 | 0 |
| fire | 31 | 0 | 0 | 0 | 0 |
| forestry | 1 | 0 | 0 | 0 | 0 |
| municipality | 61 | 0 | 0 | 0 | 2 |
| police_local | 9 | 2 | 2 | 1 | 10 |
| police_national | 1 | 0 | 0 | 0 | 1 |
| port_authority | 10 | 0 | 0 | 0 | 0 |
| search_and_rescue | 95 | 0 | 0 | 0 | 3 |
| **Total** | 229 | 2 | 2 | 1 | 16 |

**Dock facts**

| Account | Vendor | Model | Count | Confidence |
| --- | --- | --- | --- | --- |
| Police Commissioner for Northeast Iceland | DJI | DJI Dock 3 |  | likely |

**Accepted facts by type:** stage 3 · dock_deployment 1

**Accounts with accepted facts, most first**

- Police Commissioner for Northeast Iceland (police_local): 3 facts · stages: intent · confirmed, procurement · likely
- Police Commissioner for the Capital Region (police_local): 1 facts · stages: deployed · confirmed
