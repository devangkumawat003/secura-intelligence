# How an Irish public-safety body buys a drone or a dock (process map)

Ireland · 6 Nov 2026. Built on the Phase 0 map (`country-map.md` sections C, D and E). Every line cites a page saved in the app. Ids are `source_item` ids (first 8 characters); open one with `./scripts/research/sweep.sh show IE <full id>`. ⚠ marks a line that still needs a check against a second source or the full document. Money is euro excluding VAT. Saved searches: Phase 0 `p0-a-law`, `p0-a-tenders`, `p0-a-gov`, plus Phase 1 `ie-b-law` (utilities and defence regulations). The money bands are in `thresholds.json`, and a code check found all 13 quotes on their saved pages (6 Nov 2026). How to watch each route: `buying-tracks.md` (same route numbers).

Main saved law texts:
- S.I. 284/2016, European Union (Award of Public Authority Contracts) Regulations 2016 `ccc8ae3f`
- S.I. 286/2016, European Union (Award of Contracts by Utility Undertakings) Regulations 2016 `b176565b`
- S.I. 62/2012, European Union (Award of Contracts relating to Defence and Security) Regulations 2012 `ebda5407`
- Circular 05/2023: Initiatives to assist SMEs in Public Procurement `4ab92de2`
- Wexford County Council, "Public Procurement Thresholds – 15 December 2025" `7a4ea16e`: the national bands and the EU thresholds for 2026–2027 on one page
- Local Government Act 2001, s. 102 (budget) `c12b1384`
- S.I. 24/2023, the drones order `0098ecfa`
- S.I. 312/2026, the Garda code for aerial platforms `c185e82a`

Note: the defence and security regulations are S.I. **62**/2012 (title on the saved page `ebda5407`), not 60/2012.

## The organisations in one picture

```
STATE
  Government departments ── vote money; each department buys for itself
  Office of Government Procurement (OGP) ── rules, eTenders, central frameworks; sector partners in Education, Health, Defence, Local Government (Circular 05/2023 s. 4) `4ab92de2`
  Dept of Justice, Home Affairs and Migration ── An Garda Síochána (the Commissioner buys) `62647b72`; Irish Prison Service
  Dept of Defence ── Defence Forces (Army, Naval Service, Air Corps); Civil Defence Branch funds county units `5fee8ee3`; Office of Emergency Planning
  Dept of Transport ── Irish Coast Guard; Irish Aviation Authority (drone rules) `0098ecfa`
  Dept of Housing ── National Directorate for Fire and Emergency Management; Fire Services Capital Programme `b0166402`
  HSE ── National Ambulance Service
        │
LOCAL AUTHORITY (31 councils) `09537296`
  Elected council ── adopts the budget `c12b1384`; exercises "reserved functions" `09537296`
  Chief executive ── prepares the draft budget, runs procurement `09537296`
  Fire service (fire authority, Fire Services Act 1981 s. 9) `e506115b`; Civil Defence unit
        │
FLIGHT
  Irish Aviation Authority ── civil drone order (fire, SAR and Coast Guard drones are civil, art. 4) `0098ecfa`
  Garda, Defence Forces and Revenue drones are outside the order (art. 5) `0098ecfa`
```

## The money bands (in force 6 Nov 2026, euro excl. VAT)

| Band | Amount | What the buyer must do | Where it is published | Law and article | In force | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Smallest buys | under €5,000 | "verbal or written quotes from one or more competitive supplier" | Nowhere | Circular 05/2023 s. 2.1, footnote 1 | 28 Mar 2023 | `4ab92de2` |
| Quotes | €5,000 to €50,000 | Written specifications to at least three suppliers, or "at least three quotations sought via the electronic request for quotes facility on eTenders", or a formal eTenders tender. Wexford's note says "Seek a minimum of 3 Written" tenders `7a4ea16e` | No duty (eRFQ is on eTenders) | Circular 05/2023 s. 2.1 fn 1 | 28 Mar 2023 | `4ab92de2`, `7a4ea16e` |
| National advertising | €50,000 up to the EU threshold | Advertise on eTenders ("Open Procedure") | eTenders | Circular 05/2023 s. 2.1 | 28 Mar 2023 | `4ab92de2`, `7a4ea16e` |
| Award information | over €25,000 | Publish award details, "including any contract awarded under a Framework Agreement" | eTenders | Circular 05/2023 s. 2.3 | 28 Mar 2023 | `4ab92de2` |
| EU, central government | €140,000 and above | EU procedures | eTenders + TED | S.I. 284/2016 reg. 5(b) (as made: €135,000) | 1 Jan 2026 to 31 Dec 2027 | `7a4ea16e`, `ccc8ae3f` |
| EU, local authorities and other public bodies | €216,000 and above | EU procedures | eTenders + TED | S.I. 284/2016 reg. 5(c) (as made: €209,000) | 1 Jan 2026 to 31 Dec 2027 | `7a4ea16e`, `ccc8ae3f` |
| EU, utilities (ports, airports) | €432,000 and above | EU utilities procedures; ports and airports are utility activities (reg. 14) | eTenders + TED | S.I. 286/2016 reg. 14, 17(a) (as made: €418,000) | 1 Jan 2026 to 31 Dec 2027 | `7a4ea16e`, `b176565b` |
| EU, defence and security | €412,000 as made | Defence and security procedures for military or sensitive equipment | eTenders + TED | S.I. 62/2012 reg. 4(i) | 30 Mar 2012; ⚠ the current revised figure is not on a saved page | `ebda5407` |
| Works (dock sites, masts) | €200,000 | Advertise works on eTenders from €200,000; below that, at least 5 written tenders | eTenders | Circular 05/2023 s. 2.2 | 28 Mar 2023 | `4ab92de2`, `7a4ea16e` |

**Change in the last 24 months:** the EU thresholds moved on 1 Jan 2026 ("applicable from 1 January 2026 (until 31 December 2027)") `7a4ea16e`. The national bands are still those of Circular 05/2023: Wexford's note of 15 Dec 2025 cites the same €5,000 and €50,000 figures `7a4ea16e`. ⚠ No newer circular has been checked after Dec 2025 (gov.ie answers 403; see manual-sources).

## Who decides, by segment

### 1. Garda (police)
- **Who buys:** "the Garda Commissioner is responsible for the administration and management of An Garda Síochána, including the tendering for, and purchase of, equipment for the service. As Minister, I have no role in these independent functions" `62647b72`.
- **Champion chain:** the Garda Air Support Unit (GASU) is "under the direction and control of Assistant Commissioner, Organised and Serious Crime and the operational control of Detective Chief Superintendent, Operational Support Services" `62647b72`. GASU bought "twenty one drones ... for evaluation, training and possible future operational use" (7 Mar 2023) `991f57d7`. A "Garda Drone Unit" was reported on 1 Apr 2026 `01550a75`.
- **Legal basis to record:** the aerial-platform code under the Recording Devices Act "shall come into operation on 1 July 2026" `c185e82a`.
- **Route:** the Garda is a central government body, so the €140,000 EU threshold applies to non-military supplies. Sensitive equipment can fall under S.I. 62/2012 `ebda5407` ⚠ (no Garda drone notice saved). Counter-drone spend is kept secret ("security sensitive matters") `853e3a8c`.

### 2. Fire services (local authority)
- **Budget:** each council's draft budget is "prepared under the direction of the manager" and adopted under s. 103(7) (LGA 2001 s. 102) `c12b1384`. Elected councils exercise "reserved functions"; the chief executive runs the day-to-day work `09537296`.
- **Capital money:** the Department of Housing's Fire Services Capital Programme, "€328.5 million" for 2026 to 2030 `b0166402`. ⚠ No page shows a drone bought under it.
- **Route:** a local authority uses the €216,000 EU threshold. A dock with its software and service over three or four years can pass €50,000 (eTenders notice) and may pass €216,000 (TED). This is our reading from the bands; no fire dock tender was found.
- **Dublin:** Dublin Fire Brigade is part of Dublin City Council. The 2025 DJI Dock 2 trial was research, flown by GeoAerospace and funded through Lero ("Grant 13/RC/2094_P2") `989ce8c5`, `9975d0f6`, `0e81c29c`. Phase 2 plans "A dock on top of Dublin Fire Brigade HQ at Tara Street" `1dd83041`.

### 3. Civil Defence (county units)
- **Real chain (Clare, 2021–2022):** "Clare County Council through Clare Civil Defence will make a business case to the Civil Defence Branch of the Department of Defence in early 2022 for the purchase of an enhanced all-weather drone", "approximately €30,000" `5fee8ee3`. That is inside the €5,000 to €50,000 quotes band, so no eTenders notice is required.
- **Permit:** each council registers as a UAS operator; Westmeath's drones were "not operational" until it did (1 Feb 2024) `f9b67c80`.

### 4. Defence Forces
- **Route:** the Department of Defence buys. The Army UAS replacement: "a Prior Information Notice was published in March 2025", "Restricted Procedure" `2903904f`, `bc3cb3f3`. The 2024 tender "Unmanned Aerial Systems" had an estimated value of 600000 EUR `db2267ed`.
- **Central buyer:** Defence is one of the OGP's sector partners `4ab92de2`.

### 5. Coast Guard, prisons, Revenue, HSE, agencies
- **Coast Guard:** the Department of Transport bought "Unmanned aerial vehicles" (TED award, 2022) `8ba708d7`. That the award was for the Coast Guard is our reading ⚠.
- **Prisons:** counter-drone measures only `02c4f336`, `15cdb4be` (not DFR).
- **Revenue:** drones outside the civil order (art. 5) `0098ecfa`; no drone buy found ⚠.
- **HSE / National Ambulance Service:** Health is an OGP sector partner `4ab92de2`; no drone buy found ⚠.
- **Inland Fisheries Ireland:** its 2025 drone RFT had "three specific lots", "Estimated value excluding VAT: 190 000 EUR" `e73fcf63`, above the €140,000 threshold for central bodies.

### 6. Ports and airports (utilities)
- **Who counts:** S.I. 286/2016 reg. 14 covers "the provision of airports, maritime or inland ports" `b176565b`. So daa, the Shannon Airport Group and the port companies use the €432,000 utilities threshold for their utility work `7a4ea16e`. ⚠ Whether a security drone counts as utility work is a legal reading for each case.

## Frameworks and central buyers
- **Central purchasing bodies:** "The OGP and its sector sourcing partners (known as central purchasing bodies) in Education, Health, Defence and Local Government establish a range of Framework Agreements and Dynamic Purchasing Systems for use by contracting authorities" `4ab92de2`. Bodies "should continue to make use of all such central arrangements, where they are available" (Circular 16/2013, cited there) `4ab92de2`.
- **Who may call off:** only "those contracting authorities clearly identified for that purpose in the call for competition" (S.I. 284/2016 reg. 33(4)); a framework lasts at most 4 years (reg. 33(2)) `ccc8ae3f`. A body may buy "from a central purchasing body" or use its framework or DPS (reg. 37(1)) `ccc8ae3f`.
- **Drone framework:** ⚠ none found on a saved page (country-map E). Inland Fisheries Ireland used its own three-lot RFT `e73fcf63`.

## Small purchases and internal rules
- Below €5,000, one quote is enough; between €5,000 and €50,000, three written quotes or eRFQ `4ab92de2`. Wexford's own note restates these bands and adds, as "Best Practice", "Seek a minimum of 3 written" quotes under €5,000 `7a4ea16e`.
- **Government departments** "should continue to report to the Comptroller and Auditor General on contracts above €25,000 (exclusive of VAT) awarded without a competitive process" `4ab92de2`.
- ⚠ Council delegation orders (who signs what amount) were not read.

## Volunteer rescue bodies
- Mountain Rescue Ireland teams, the Irish Cave Rescue Organisation, Community Rescue Boats Ireland, the Irish Red Cross and the Order of Malta are voluntary bodies (proof pages in the universe files). ⚠ No saved page says whether they are contracting authorities. They follow procurement rules only where a grant requires it: "the funding body may require additional conditions to be met for the grant funding" `7a4ea16e`.
- Civil Defence volunteers buy nothing themselves: the council buys, with Department money `5fee8ee3`.

## Gaps
- The current (2026) defence and security threshold.
- Any OGP or Local Government drone framework.
- Council delegation orders.
- Whether voluntary rescue bodies count as public buyers.
- gov.ie pages (403).
- eTenders documents (behind a login).
