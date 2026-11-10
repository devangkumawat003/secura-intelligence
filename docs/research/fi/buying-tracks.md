# Finland: every way an agency can get a drone or dock, and how to track each

Finland · 6 Nov 2026 · Companion to `buying-process.md` (route numbers match). Each track names the document it leaves, where it is published, and the research source (`feed`, slug of `research:fi:<slug>`) that watches it. Ids are saved pages; ⚠ = not yet checked.

## Buying routes

| # | Route | Typical case | Paper trail | Where published | Research source |
| --- | --- | --- | --- | --- | --- |
| 1 | Small buy outside HL (< 60 000 €) | Hand-flown drones, "noin 8 000 euroa kappaleelta" (Lapin pelastuslaitos) `615d7082` | Viranhaltijapäätös `fd279f8f`; invoice | County decision lists (Dynasty/CloudNC sites) ⚠ | `p0-b-hva` |
| 2 | National procedure (60 000 € to EU threshold) | One to three docks; Skybox lease 48 × 3 290 € `7a0b1f98` | HILMA national notice (§ 101) `a929b7ac` | hankintailmoitukset.fi (API needs a key ⚠) | `p0-c-tenders` |
| 3 | EU procedure (≥ 140 000 € state, ≥ 216 000 € others, ≥ 432 000 € utilities) | Police camera copters 3.44 M€ `cf3b7fdb`; border guard UAS I1 2 M€ `110d8508`; Huoltovarmuuskeskus UAV/UGV `2865862f` | HILMA → TED notice and award | TED | `p0-b-ted`, `p0-c-tenders` |
| 4 | Framework / central buyer | Police "UAS- laitteet puitejärjestely" 2026–2030 (POHA, Åland police, Tulli) `7dfb20ba`, `cfbc58ab`; Hansel DPS `f84fcc5f` | Framework notice; call-offs not published | TED/HILMA; buyer's records | `p0-c-tenders`, `p0-b-proc` |
| 5 | Joint buy / shared service | Keski-Uudenmaan pelastuslaitos (two counties) `ccfd3c0d`; hankintarenkaat `5825ed68` | Joint notice; shared board's minutes | HILMA; county minutes | `p0-b-hva` |
| 6 | In-house company | ⚠ no drone example; Hyvil Oy ⚠ `a01a2d16` | Ownership/agreement papers | County minutes | `p0-b-hva` |
| 7 | Rental, lease, drone as a service | Skydata Skybox (DJI Dock 3, FlytBase) `72521d49`; Port of Hanko + RumbleTools `17e0b1a0` | Lease contract; HILMA if ≥ 60 000 € | HILMA; trade press | `p0-c-market` |
| 8 | Innovation procurement / trial use | Pohde "Koekäyttösopimusten" `87e034be`; Business Finland `be1f75ed` | Trial agreement; innovation partnership notice | HILMA/TED; Business Finland | `p0-b-fund` |
| 9 | Research project or grant | Polamk "Drone in a box" (Aug 2025 – Dec 2026) `7f49585a`; Palosuojelurahasto equipment grants (≥ 40 000 € unit) `0b9c00da`; Pelastusopisto UAS project `dad735b6` | Project page; grant decisions list | polamk.fi; palosuojelurahasto.fi | `p0-c-agencies`, `p0-b-fund` |
| 10 | Defence route (PTHL) | Logistiikkalaitos UAV tender 2020 `6f0c4879` | TED notice when announced | TED | `p0-b-ted` |
| 11 | Exception: urgency, single supplier, add-on (§ 40–41) | Adding docks to an installed network `8d967ea8` | Direct-award notice (voluntary) | HILMA/TED | `p0-c-tenders` |

Route 12 (complaints: hankintaoikaisu, markkinaoikeus, KKV) is not a way to buy.

## Traces that appear whatever the route

| Step | Trace | Where | Research source |
| --- | --- | --- | --- |
| Need | Palvelutasopäätös (service level decision) `26c80dac` | Aluevaltuusto minutes | `p0-b-hva` |
| Money | Talousarvio + investointisuunnitelma `f84615e3` | County sites | `p0-b-hva` |
| Grant | Palosuojelurahasto decisions `0b9c00da`, `72185d05` | palosuojelurahasto.fi | `p0-b-fund` |
| Flying | Operator notice to Traficom and toimintakäsikirja (OPS M1-35 3.2–3.4); BVLOS exemption (6.1, 9) `b730447b` | Not published ⚠ | `p0-c-rules` |
| Airspace | UAS zone requests in the OPS M1-29 round (e.g. Keski-Uudenmaan pelastuslaitos stations) `b892a6d3` | Traficom memo | `p0-c-rules` |
| Talk | Palopäällystöpäivät DIB talk `a01a2d16`; Pelastustoimen ajankohtaispäivät `e5290d1f` | Event pages | `p0-c-market` |
| Parliament | Written questions and answers `d6f588e2` | Eduskunta API | `p0-c-eduskunta` |
