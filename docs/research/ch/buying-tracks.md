# Switzerland: every way an agency can get a drone or dock, and how to track each

Switzerland · 6 Nov 2026 · Goes with `buying-process.md`; the route numbers match. Each track names the paper the route leaves, where it is published and the research source (`feed`, slug `research:ch:<slug>`) that watches it. Ids are saved pages; ⚠ = not yet checked.

## Buying routes
| # | Route | Typical case | Paper trail | Where published | Research source |
| --- | --- | --- | --- | --- | --- |
| 1 | Direct award (cantons: goods < 150,000; federal: < 150,000) | Schutz & Rettung Zürich drones, about CHF 25,000 `20563b7f` | Budget line, invoice, maybe a department decision | Cantonal budget papers; press | `ch-c-budgets`, `ch-d-media` |
| 2 | Invitation (cantons 150,000–250,000; federal from 150,000) | A small dock deployment ⚠ | Invitation documents, award decision (may be appealed) | Not published; open on request ⚠ | `ch-c-councils` |
| 3 | Open or selective tender (cantons ≥ 250,000; central federal ≥ 230,000) | Kapo AG "Drone-ports" tender `d086f7b1`, `2420b8a6`; Kapo BE Multikopter `936b49eb` | simap notice; TED above the treaty threshold; award (Zuschlag) | simap.ch; TED | `ch-c-simap`, `ch-c-ted` |
| 4 | Framework (≤ 5 years) | Kapo BE: Remote Vision and Swisscom Broadcast, from Mar 2025 `e57b4643`; armasuisse MUAS `1bd78805` | Framework notice and award; call-offs not published | simap; TED | `ch-c-simap`, `ch-c-ted` |
| 5 | Joint buy between cantons or concordats | ⚠ none found | One notice listing all buyers | simap | `ch-c-simap` |
| 6 | In-house | ⚠ none found | None | Budget papers | `ch-c-budgets` |
| 7 | Rental or drone-as-a-service | Swisscom Broadcast flights for Gemeinde Blatten from a docking station `349ac153`, `886973d6` | Service contract; SORA filed by the provider | Press; municipal notices; simap if above the band | `ch-d-competitors`, `ch-d-media`, `ch-c-permits` |
| 8 | Pilot, RFI or prototype | Kapo AG RFI "Autonomes Drohnensystem" `194b2985`; BS police drone pilot `df2fe377` | RFI notice; pilot ordinance; RRB | simap; cantonal law collection; RRB pages | `ch-c-simap`, `ch-c-councils` |
| 9 | Grant or EU/research project | BMVI `64fd9aff`; Horizon `d24a117e`; Interreg `21c3c543` | Project page, grant decision | SBFI, regiosuisse, CORDIS | `ch-d-projects` |
| 10 | Defence and security | armasuisse MUAS; Blue Label for army mini-drones `e647fce8` | Invitation without thresholds (BöB Art. 20 Abs. 3); nothing when exempt | simap (when used) | `ch-c-simap`, `ch-d-parliament` |
| 11 | Add-on to an existing system | Adding docks to an incumbent network (IVöB Art. 21 Abs. 2 e) `1d2a6e4f` | Direct award; award notice above the treaty threshold | simap | `ch-c-simap` |

## Traces that appear whatever the route
| Step | Trace | Where | Research source |
| --- | --- | --- | --- |
| Rules first | Police drone ordinance or legal basis (BS ordinance `df2fe377`) | Cantonal law collections, RRB pages | `ch-c-councils` |
| Money | Budget line, Verpflichtungskredit (AG from 250,000 `00da3910`), Ratschlag (BS over 300,000 `74847eda`) | Cantonal budgets, parliament papers | `ch-c-budgets` |
| Questions | Interpellations (BS 24.5197.01 `ed9434bf`, BE 284-2025 `8f8d34ae`, ZG 3782.1 `f7880094`); federal Curia Vista `e647fce8` | Cantonal parliaments; parlament.ch | `ch-c-councils`, `ch-d-parliament` |
| Flight | Exemption for state flights `6b555316`; specific-category / SORA for providers `62be7d31`; validation flights `886973d6` | BAZL; municipal notices | `ch-c-permits` |
| Privacy | Data protection officer's prior check (BS `79d5cac1`) | Cantonal DPO reports | `ch-d-privacy` |
| Pilots | Training (Kapo BE 100 pilots `e831b7c0`) | Press, training bodies | `ch-d-training`, `ch-d-media` |
| Award | simap award (Zuschlag) with supplier and price `e57b4643` | simap | `ch-c-simap` |

## Portals
Recorded in `country-map.md` block G (robots.txt recorded, not obeyed). simap's publication API is open JSON (no rule for `/api/`). The owner decision on a simap tender connector is open (country map J6).
