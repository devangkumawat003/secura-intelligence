# Denmark: evidence tables (layer 7)

6 Nov 2026. The tables below come straight from the database (`scripts/research/evidence-country.mts dk`, read-only). Review was done as the delegated test approver under `../method/review-rules.md`: only certain non-people facts were accepted, nothing was rejected, and people rows are left for the owner.

**Reader coverage after the review** (`coverage.mts dk`):
- 298 pages saved
- 51 never read by the AI reader: law, KFST, government and proof pages in feeds that were left out of the read
- 103 pages with suggestions waiting
- 17 pages with accepted facts

## Tables from the database

| Agency type | Accounts | With an accepted fact | With a drone stage | With a dock fact | Suggestions waiting |
| --- | --- | --- | --- | --- | --- |
| airport_operator | 11 | 0 | 0 | 0 | 4 |
| coast_guard | 1 | 0 | 0 | 0 | 0 |
| corrections | 20 | 0 | 0 | 0 | 0 |
| customs | 1 | 0 | 0 | 0 | 0 |
| emergency_management | 9 | 1 | 1 | 0 | 4 |
| ems | 5 | 1 | 1 | 0 | 0 |
| environment_agency | 1 | 0 | 0 | 0 | 0 |
| fire | 29 | 4 | 4 | 0 | 23 |
| forestry | 1 | 0 | 0 | 0 | 0 |
| military_police | 1 | 0 | 0 | 0 | 0 |
| ministry_of_defence | 4 | 1 | 1 | 0 | 17 |
| municipality | 98 | 1 | 1 | 0 | 3 |
| police_local | 12 | 3 | 3 | 0 | 4 |
| police_national | 2 | 1 | 1 | 0 | 36 |
| port_authority | 19 | 0 | 0 | 0 | 1 |
| regional_government | 6 | 1 | 1 | 0 | 1 |
| search_and_rescue | 4 | 0 | 0 | 0 | 0 |
| **Total** | 224 | 13 | 13 | 0 | 93 |

**Dock facts**

| Account | Vendor | Model | Count | Confidence |
| --- | --- | --- | --- | --- |

**Accepted facts by type:** grant 1 · stage 15 · tender 2

**Accounts with accepted facts, most first**

- Danish National Police (police_national): 4 facts · stages: deployed · confirmed, intent · confirmed, procurement · confirmed
- Greater Copenhagen Fire Department (fire): 2 facts · stages: deployed · unverified
- Danish Defence (ministry_of_defence): 2 facts · stages: procurement · confirmed (2024-09)
- Danish Emergency Management Agency (emergency_management): 1 facts · stages: intent · confirmed
- Central and South Zealand Fire & Rescue (fire): 1 facts · stages: intent · likely
- Frederiksborg Fire & Rescue (fire): 1 facts · stages: deployed · confirmed
- East Jutland Fire Service (fire): 1 facts · stages: deployed · likely
- Funen Police (police_local): 1 facts · stages: deployed · likely (2017-01)
- Copenhagen West Police (police_local): 1 facts · stages: deployed · likely (2019-01)
- South and Southern Jutland Police (police_local): 1 facts · stages: deployed · confirmed
- North Denmark Region (regional_government): 1 facts · stages: intent · likely
- Capital Region Emergency Medical Services (ems): 1 facts · stages: intent · likely
- Aarhus Municipality (municipality): 1 facts · stages: procurement · unverified

## What was accepted (delegated review, 6 Nov 2026)

| Account | Fact | Page |
| --- | --- | --- |
| Hovedstadens Beredskab | Deployed: "Droner ... er blevet en vigtig del af Hovedstadens Beredskabs arbejde" | `72539ede` |
| Hovedstadens Beredskab | Grant: anlægsbevilling 24,53 mio. kr. 2026 for "ekstraordinære kommunale beredskabsindsatser" (not drone-specific) | `8e96990d` |
| Beredskabsstyrelsen | Intent: "en plan for indkøb og implementering af droner" (2016); Wesselhoff "forventer" UAS in operations (2014) | `cd10b9af`, `2cfa30cc` |
| Rigspolitiet | Deployed: "Enkelte af landets politikredse anvender allerede i dag droner" | `a6ec9a20` |
| Rigspolitiet | Intent: national plan set for police drones; drone concept; Fyns Politi to help spread drones | `a6ec9a20`, `4de4940d`, `29b5ba30` |
| Rigspolitiet | Procurement: "Rammeaftale om levering af droner" (2021, cancelled later, `e0384096`); DALO + police UAS DPS | `cff4611d`, `95e357c0` |
| Rigspolitiet | Tender: "Rammeaftale vedr. levering af droner (II)", 33 000 000,00 DKK; DPS for Unmanned Aerial Systems, 24 000 000,00 EUR, 2025/014327 | `cff4611d`, `95e357c0` |
| Forsvaret | Procurement: "three fixed wing UAVs for the purpose of monitering wildfires or floodings", contract 2024-09-30; tender "Fixed Wing UAVs" 687276-2024 | `22bf82b1` |
| Midt- og Sydsjællands Brand & Redning | Intent: the volunteer unit "ønsker at etablere et droneberedskab" | `23dc0336` |
| Frederiksborg Brand & Redning | Deployed: service vehicle "ombygges til dronevogn Implementeret" | `666c1afc` |
| Østjyllands Brandvæsen | Deployed: "har vi et droneberedskab" | `4a2d2032` |
| Fyns Politi | Deployed: "har brugt droner siden sommeren 2017" | `29b5ba30` |
| Københavns Vestegns Politi | Deployed: "har man brugt droner siden 2019" | `6595d07a` |
| Syd- og Sønderjyllands Politi | Deployed: "har anvendt droner" in the border area | `f46ee4b4` |
| Region Nordjylland | Intent: the AED drone "vil ... flyve i og omkring Aalborg by som en del af et forskningsprojekt" | `1cc847f6` |
| Region Hovedstadens Akutberedskab | Intent: drone "testflyvninger", "forventes ... i operativ drift" | `4a313b86` |
| Aarhus Kommune | Procurement: "har købt 15 droner fra DJI" (hand-flown) | `aeb61362` |

Left waiting:
- Rule 5: plain drones proposed as dock facts (HBR "DJI Matrice 30T", Rigspolitiet's "36 droner fra ... SZ DJI Technology").
- Rule 7: second reader "wrong" or "not supported".
- Rule 9: counter-drone and the Sep 2025 airport drone incidents.
- Rule 8: people.
- Unclear money rows.

**No dock fact was accepted. None exists on a saved page for a Danish public body.**
