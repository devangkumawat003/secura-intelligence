# Switzerland: official records (layer 3)

6 Nov 2026. Sources: simap.ch publication API (feed `ch-c-simap`) and TED (feed `ch-c-ted`), searched with the native drone and dock words from country map block H, plus the Phase 0 pages. Ids are saved pages; ⚠ = not confirmed. "Will / soll / plant" never counts as deployed, and a plain drone is not a dock.

## Docks, split by vendor
| Body | Record | Vendor class | Stage on the page | Page |
| --- | --- | --- | --- | --- |
| Kantonspolizei Aargau | Open tender "Unbemannte luftgestützte Einsatzunterstützung": "automatisierte Einsätze aus Drone-ports durchführen" (simap 36412-01, 30 Apr 2026; TED 302316-2026) | **Vendor not stated.** The RFI before it looked at "autonomen Fixed-Wing-VTOL-Drohnen" with a "Droneport" `194b2985` | Tender (procurement); no award found ⚠ | `d086f7b1`, `2420b8a6`, `194b2985` |
| An unnamed Kantonspolizei | Dealer page: DJI Dock 2 "erfolgreich bei der Kantonspolizei in Betrieb genommen" (16 Aug 2024) | **DJI**, but the canton is not named and the source is a dealer (weak) | Deployed per the dealer only | `f5325e4b` |
| Gemeinde Blatten (VS); Swisscom test sites Oberbipp, Härkingen, Zuchwil | Swisscom Broadcast docking stations, validation flights; BAZL permit "läuft bis am 17.1.2027" | **Competitor** (Swisscom Broadcast with Nokia) | Operating (validation flights) | `886973d6`, `349ac153`, `c2a9afe5` |

No other dock record was found on simap or TED. simap searches for "Drone-in-a-Box", "droni" and "UAV" returned 0. "Dockingstation" returned only IT laptop docks.

## New tenders and RFIs (this layer)
1. **Kantonspolizei Zürich, "Drohnen", open tender, published 6 Nov 2026 (simap 47056-01)** `ba46a30f`.
   - The police "setzt für verschiedene polizeiliche Aufgaben Drohnen ein" and seeks "leistungsfähige Rahmenvertragspartnerinnen".
   - Three lots: "Los 1 - Drohnen & Zubehör" (one to three framework partners), "Los 2 - Instandhaltung", "Los 3 - Ausbildung".
   - The contract runs three years, then extends automatically year by year "maximal jedoch bis zu einer Gesamtlaufzeit von fünf Jahren".
   - Bids are due 18 Dec 2026, 14:00; questions by 23 Nov 2026. Documents come only after a signed «Geheimhaltevereinbarung».
   - The buyer unit is "Kantonspolizei Zürich, Abteilung Operationen, Luftsupport".
   - The notice has no dock words. **This is the live Bid/No-Bid decision for Switzerland** (Lot 1 needs a dealer partner).
2. **Kantonspolizei Aargau, RFI "Drohnendetektions- und Abwehrsysteme" (31 Aug 2026, answers by 5 Oct 2026)** `9e636e07`. This is counter-drone for events, not DFR.
3. **armasuisse, RFI "Umsetzungsvorschlag für eine Schweizer Mehrzweckdrohne im Auftrag der Taskforce Drohnen (TFD)" (26 Nov 2025)** `35779ed1`. Army; a Swiss-made drone. Phase 0 had this as a lead only.
4. **armasuisse / Logistikbasis der Armee, "Überwachung der Logistikinfrastruktur" (advance notice 7 Jul 2025)** `792a8630`. It is a study contract for "eine zusätzliche Überwachung aus der Luft (Perimeter Areal plus ca. ein Kilometer)". Vendor and drone type are not stated.
5. **TED, saved for the record:**
   - armasuisse "Sensoren" (507457-2023) `6a23beaf`
   - ECAB Fribourg fire vehicles (226699-2021) `f3d01b77` (drone words in the full text ⚠, to be read)
   - armasuisse aircraft operating services (355908-2020, award 595160-2020) `5b234348`, `d8eeda6b`
   - Kapo ZH «Polizeihelikopter 2.0» (713096-2024, award 72430-2026) `cb9e144b`, `3d7becf2`
   - Kapo BE Multikopter award (148188-2025), already saved as `359f3a73`

## Frameworks
- Kapo BE "Multikopter": Remote Vision GmbH and Swisscom Broadcast AG, 4 + 1 years from Mar 2025 `e57b4643`.
- armasuisse MUAS: 8 partners sought, award CHF 324,300,000 `1bd78805`, `b33619d7`.
- **New:** Kapo ZH "Drohnen" framework, 3 years + up to 2 yearly extensions (see above) `ba46a30f`.

## Council decisions, budgets, permits
Phase 0 holds these: the BS drone ordinance and its extension `df2fe377`, `4edfe2c3`; interpellations BS `ed9434bf`, BE `8f8d34ae` and ZG `f7880094`; ZH RRB 470/2026 on counter-drone `58b07d2b`; the BAZL state-flight exemption `6b555316`; Swisscom validation flights `886973d6`. No new budget line naming drones or docks was found in this layer ⚠.

## Most active buyers
Kantonspolizei Zürich (framework tender now), Kantonspolizei Aargau (dock tender, collision warning, counter-drone RFI), Kantonspolizei Bern (framework to 2029/30), and the army (armasuisse MUAS, Taskforce Drohnen).
