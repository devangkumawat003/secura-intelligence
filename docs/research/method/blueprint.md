# Europe public-safety drone research: blueprint (wave 0)

Owner: Bhim · Started 3 Nov 2026 · Method: `.claude/skills/global-original-research/` (Layer 0) and the fractal map (`~/Downloads/Fractal map.md`). Owner decision 16 in the root `CLAUDE.md`.

## Thesis to test
DJI Docks are spreading through European police and fire services faster than anyone has counted. Each dock that runs without autonomy software is an incomplete purchase: it needs multi-dock coordination, BVLOS operations and integration.

## ICP (who counts as a buyer)
Police, fire and rescue, civil protection, search and rescue, coast guard and border agencies that can buy or operate drones: every row in the universe (`account`, kind `agency` / `parent_body`). Dealers, integrators and drone networks are kept as `si` / `dsp` / `vendor` accounts with `account_relationship` (`integrator_for`, `dsp_for`, `uses_vendor`), as Appendix G already allows.

## Geography tree (codes never change)
Europe › Benelux (BE, NL) · DACH (DE) · Nordics (DK, SE, NO, FI, IS) › country (ISO) › province / Land › account.
Status: BE = beachhead (wave 1) · DE, NL = next · Nordics = later (import first).

## Core questions, per account (same in every country)
| ID | Question | Where it lands |
| --- | --- | --- |
| A1 | Does the agency fly drones? Since when (stated date only)? | `stage` / `initiative` claim |
| A2 | Does it run a DFR / drone-first-responder or drone team? | `initiative` / `stage` |
| A3 | Does it run a dock? Vendor, model, count, site, stage (Intent/Pilot/Procurement/Deployed) | `dock_deployment` claim |
| A4 | Who leads it (name, role, public quote)? | `person_role` |
| A5 | Money: tender, budget, grant, framework used | `tender` / `grant` |
| A6 | When: next buying moment (renewal, merger, tender deadline) | claim dates, `register_record` |

## Core questions, per country
| ID | Question |
| --- | --- |
| C1 | Hierarchy: who buys police and fire drones (Europe map types A–D)? |
| C2 | State-flight rule: who approves police and fire drone flights and BVLOS/docks? |
| C3 | Training body for state drone pilots |
| C4 | Tender routes: national portal, TED, central purchasing bodies and frameworks |
| C5 | DJI dealers and integrators active in public safety |
| C6 | Competitors and other dock networks |

## Counting rules (roll-up)
- **DJI Docks per country** = accepted `dock_deployment` claims with vendor DJI. Each number is split into **Proven** (accepted), **Probably** (AI suggestion still pending review) and **Mentioned** (a page names a dock without a count: "at least 1").
- The same dock reported by several pages is **one** fact with several proofs.
- Demos and trials count only at their stage (Pilot), never as Deployed.
- Shares use the agencies checked as the base, and every number carries `n=`.
- Europe totals are sums of country counts. No weighting (these are counts, not survey percentages).

## Sources
Every source is a saved search (`feed`, name "Research <CC> · …", `source_url research:<cc>:<slug>`). Each search or save is a run with its result count, zero included. Search words and results are also in `logs/<cc>-searches.jsonl`. Tool: `scripts/research/sweep.sh`.

## Sales input (step 0.4, waiting for the owner)
The 5 things sales wants to be able to say about each country: _to fill_.
