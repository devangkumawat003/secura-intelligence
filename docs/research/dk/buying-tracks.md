# Denmark: every way an agency can get a drone or dock, and how to track each

Denmark · 6 Nov 2026 · Companion to `buying-process.md` (who decides, money bands, the rules of each route; the route numbers match). Each track names the document it leaves, where that document is published, and the research source (`feed`) that watches it. Ids are saved pages; ⚠ = not yet checked. Amounts DKK excl. moms.

## Buying routes

| # | Route | Typical case | Paper trail | Where published | Research source |
| --- | --- | --- | --- | --- | --- |
| 1 | Below 500.000 kr.: outside the procedures | One drone or one dock bought by a fire service or municipality; offers from 100.000 kr. where the buyer's own rule asks (Albertslund `fc3db650`) | Invoice; budget line; the director's decision within the limit (Fyn 2.000.000 kr. `deb262e6`, HBR 5 mio. kr. `c16ff26d`) | Not published; budget and commission papers | `dk-b-rules`, `p0-b-beredskab` |
| 2a | Afsnit V: 500.000 kr. to the EU threshold, no cross-border interest | A small drone programme or a few docks for a joint fire service | Market check plus one offer, two or more offers, or an advert (UBL § 193) `47a34b0d`; a note on cross-border interest (Norddjurs `e3ab4202`) | Not required; sometimes an advert on udbud.dk or the buyer's site | `dk-b-rules`; udbud.dk ⚠ (no connector) |
| 2b | Afsnit IV: below the EU threshold, clear cross-border interest | A dock buy where foreign makers would bid ⚠ | Advert, procedure, award criteria (UBL §§ 191–192) `47a34b0d` | udbud.dk (BEK 1572/2016 § 10) `878d2315` | udbud.dk ⚠ |
| 3 | EU procedure (≥ 1.044.400 state, ≥ 1.611.360 others) | Rigspolitiet drone supply tender, 2021 `b08554b7`, award `d4c4307a` | Contract notice and award notice | TED (+ udbud.dk) | `p0-b-ted`, `p0-b-politi` |
| 4 | Framework or central purchasing body | SKI agreements (obligatory and voluntary), miniudbud inside SKI `fc3db650`, `8ada82ad`; state circular cascade `b39b51b8`; Rigspolitiet Koncernindkøb `a5c83c83`; FMI for Defence and Hjemmeværnet `5d8b5564`; 12 fire services' joint tender (trucks) `666c1afc`. ⚠ No drone or dock framework found | Framework notice naming the buyers (UBL § 96); call-offs mostly unpublished | TED; SKI's agreement list (script app ⚠) | `dk-b-frame`, `p0-b-central` |
| 5 | Dynamic purchasing system | DALO + Danish National Police UAS DPS, 24000000 EUR, third-country clause `b462a90f`; call-off: Upteko FPV sets, 470250 EUR `8e3efb58` | DPS notice; one award notice per call-off | TED | `p0-b-ted` |
| 6 | Joint buying, § 60 fire service, in-house | Joint fire services buy in their own name `e0472406`; in-house exemption UBL § 12 `47a34b0d` ⚠ no drone case | Bylaws, commission minutes, budget | Fire services' and municipalities' sites | `p0-b-beredskab`, `dk-b-rules` |
| 7 | Rental, leasing, drone as a service | Trekantbrand leases "større anskaffelser" as a rule `026d7cd2`; leasing counts as supply (UBL § 24, nr. 26, § 36) `47a34b0d` ⚠ no drone service contract found | Lease contract; council approval if borrowing limits are touched | Commission and council papers | `p0-b-beredskab` |
| 8 | Innovation procurement | Innovationspartnerskab (UBL § 73) `47a34b0d` ⚠ no drone case | TED notice | TED | `p0-b-ted` |
| 9 | Grant or donation | TrygFonden: 209.601 kr. for a volunteer drone with thermal camera (2021) `23dc0336` | Grant page; annual report | tryghed.dk, organisations' reports | `p0-b-money` |
| 10 | Defence and security, TEUF art. 346 | FMI buys outside EU rules under art. 346, accelerated process `53ed12da`; FSB procedures `474889d6` | TED when announced; nothing when exempt | TED; Folketinget answers | `p0-b-ted`, `p0-c-parl` |
| 11 | Exceptions: urgency, single supplier, compatible add-ons | Adding same-make docks to a network (UBL § 81, technical incompatibility, normally ≤ 3 years) `47a34b0d` ⚠ | Voluntary ex-ante notice possible; award notice | TED | `p0-b-ted` |

Route 12 in `buying-process.md` (complaints) is not a way to buy; rulings at Klagenævnet for Udbud (e.g. Arcturus UAV against FMI `b5f88653`).

## Traces that appear whatever the route

| Step | Trace | Where | Research source |
| --- | --- | --- | --- |
| Risk-based plan | RBD naming drones ("Udskiftning af luftdrone", Frederiksborg) `666c1afc`; plan fixes "dimensionering, herunder køretøjer, materiel" (BEK 1211/2025) `0d83bd62` | Fire services' sites, BRS opinion | `p0-b-beredskab` |
| Budget | Commission budget by 1 Jun (Fyn) `2009899f` or 1 Jul (Trekantbrand) `026d7cd2`; municipal budget 2nd reading by 15 Oct `ffda225d`; extra money as tillægsbevilling/anlægsbevilling (Copenhagen to HBR) `8e96990d` | Commission minutes; council minutes | `p0-b-beredskab`, `p0-b-money` |
| State money | Police 2026–2030 agreement: "styrkelse af politiets dronekapacitet" `eb7a3609` | justitsministeriet.dk; finanslov § 11.23 | `p0-b-politi` |
| Signing | Director within the limit; commission above (Fyn `deb262e6`, HBR `c16ff26d`, Nordjylland `596d9f3e`) | Minutes | `dk-b-rules` |
| Flight approval | § 26 agreement with Trafikstyrelsen for state drone flights (BEK 527/2025) `884c0918` | Not public ⚠ | `p0-c-law` |
| State purchase plan | Ministries report future tenders to udbud.dk (circular § 6) `b39b51b8`; Rigspolitiet's udbudsplan, updated twice a year `a5c83c83` | udbud.dk; politi.dk | `dk-b-frame`, `p0-b-politi` |
| Complaint | Klagenævnet ruling `b5f88653` | klfu.naevneneshus.dk | `p0-b-kfst` |

## Portals (checked in Phase 0, 5 Nov 2026)
See `country-map.md` block G for robots.txt and access per portal: udbud.dk (public search answers JSON, no connector yet ⚠), TED (open API), retsinformation.dk (PDFs via `/eli/lta/<year>/<n>/pdf` and `/api/pdf/<id>`; HTML pages need JavaScript), kfst.dk, ski.dk (script app), oes.dk.
