# Switzerland: evidence from the database

6 Nov 2026 · made by `scripts/research/evidence-country.mts ch`, read-only, straight from the app database. These are the facts accepted in delegated review (`review-rules.md`). Only certain non-people facts were accepted; nothing was rejected, and every people row is left for the owner.

**Reading it:**
- No account has a dock fact. The only DJI dock is a dealer claim of a DJI Dock 2 at an unnamed Kantonspolizei (`f5325e4b`, weak).
- Swisscom Broadcast (with Nokia) is the competitor dock network: Härkingen, Oberbipp, Zuchwil, Blatten (`886973d6`, `26434d1b`).
- Kantonspolizei Aargau's dock tender points to a Dutch fixed-wing VTOL (`39c11bf0`).
- Kantonspolizei Zürich opened a drone framework tender on 6 Nov 2026. Bids are due 18 Dec 2026 (`ba46a30f`).

| Agency type | Accounts | With an accepted fact | With a drone stage | With a dock fact | Suggestions waiting |
| --- | --- | --- | --- | --- | --- |
| airport_operator | 4 | 0 | 0 | 0 | 2 |
| corrections | 5 | 0 | 0 | 0 | 16 |
| customs | 1 | 0 | 0 | 0 | 0 |
| emergency_management | 24 | 1 | 1 | 0 | 3 |
| ems | 1 | 0 | 0 | 0 | 0 |
| environment_agency | 1 | 0 | 0 | 0 | 0 |
| fire | 33 | 2 | 2 | 0 | 8 |
| military_police | 1 | 0 | 0 | 0 | 0 |
| ministry_of_defence | 2 | 1 | 1 | 0 | 17 |
| ministry_of_interior | 1 | 0 | 0 | 0 | 0 |
| municipality | 9 | 0 | 0 | 0 | 0 |
| police_local | 32 | 13 | 13 | 0 | 104 |
| police_national | 1 | 0 | 0 | 0 | 0 |
| port_authority | 1 | 0 | 0 | 0 | 0 |
| regional_government | 26 | 0 | 0 | 0 | 8 |
| search_and_rescue | 7 | 1 | 1 | 0 | 5 |
| **Total** | 149 | 18 | 18 | 0 | 163 |

**Dock facts**

| Account | Vendor | Model | Count | Confidence |
| --- | --- | --- | --- | --- |

**Accepted facts by type:** stage 28 · tender 5

**Accounts with accepted facts, most first**

- Aargau Cantonal Police (police_local): 6 facts · stages: pilot · likely, intent · likely, pilot · confirmed (2026-07), procurement · confirmed, deployed · likely
- Bern Cantonal Police (police_local): 5 facts · stages: deployed · confirmed (2025-01), procurement · likely, expanded · unverified
- armasuisse (ministry_of_defence): 3 facts · stages: procurement · confirmed, intent · likely (2026-01)
- Zurich Cantonal Police (police_local): 3 facts · stages: deployed · likely, deployed · confirmed (2024-01)
- St. Gallen Cantonal Police (police_local): 2 facts · stages: deployed · confirmed, pilot · likely
- Basel-Stadt Cantonal Police (police_local): 2 facts · stages: pilot · confirmed, pilot · likely (2024-01)
- Solothurn Cantonal Police (police_local): 1 facts · stages: procurement · likely
- Glarus civil protection office (emergency_management): 1 facts · stages: deployed · likely
- Thurgau Cantonal Police (police_local): 1 facts · stages: deployed · confirmed (2020-01)
- Graubünden Cantonal Police (police_local): 1 facts · stages: deployed · confirmed
- Zurich Protection & Rescue (SRZ) (fire): 1 facts · stages: deployed · confirmed
- Swiss Air-Rescue (Rega) (search_and_rescue): 1 facts · stages: deployed · confirmed
- Zurich City Police (police_local): 1 facts · stages: deployed · likely
- Winterthur City Police (police_local): 1 facts · stages: deployed · confirmed
- Lucerne City Fire Brigade (fire): 1 facts · stages: deployed · likely
- Fribourg Cantonal Police (police_local): 1 facts · stages: deployed · unverified
- Lucerne Police (police_local): 1 facts · stages: deployed · likely
- Valais Cantonal Police (police_local): 1 facts · stages: deployed · likely
