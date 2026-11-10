# How a Dutch public-safety body buys a drone or a dock (process map)

Netherlands · 6 Nov 2026 · Built on the Phase 0 map (`country-map.md`, blocks C, D and E) and its saved pages; no new law research. Every money band is in `thresholds.json` with its quote, and the quotes were checked by code against the saved pages (`scripts/research/quote-check.mts thresholds`: 31 found, 0 missed). Page ids are the first 8 characters of saved pages; ⚠ = not confirmed on a saved page. Amounts are EUR excl. btw.

"DJI" in this file is the drone maker. The prison service is written Dienst Justitiële Inrichtingen.

## The organisations in one picture
| Buyer | Who it buys for | Legal buyer? | Pages |
| --- | --- | --- | --- |
| Politie (one national force) | 10 regional units, 2 national units, Politiedienstencentrum, LMS and the 10 meldkamers | Yes, one: "De politie heeft rechtspersoonlijkheid" (Politiewet 2012 art. 26) | `749e7d7d`, `57b664b0` |
| 25 veiligheidsregio's | Fire (brandweer), GHOR, crisis management; "het aanschaffen en beheren van gemeenschappelijk materieel" (Wvr art. 10) | Yes, each an openbaar lichaam under a gemeenschappelijke regeling (Wvr art. 9) | `b1933f32` |
| 20 RAV bodies (25 regions) | Ambulance care | Yes, each the designated legal person (Wazv art. 4); Rotterdam-Rijnmond's RAV is the veiligheidsregio | Staatscourant designations, `a9646588` |
| Defensie (with COMMIT) | Koninklijke Marechaussee; manages the Kustwacht | Yes (ministry); COMMIT buys military UAS under the ADV | `5985d10e`, `bee92824`, `21191328` |
| Directoraat-generaal Douane (Financiën) | Customs | Through a shared Rijk framework run by IUC Belastingdienst | `dddc2c30`, `a1fddf77` |
| Dienst Justitiële Inrichtingen | Prisons; its DV&O has a drone team | Yes (agentschap); buys through IUC DJI | `aa0c3287`, `87ef0a12` |
| Rijkswaterstaat, Staatsbosbeheer, NVWA, ILT | Water and roads, nature, inspection | Yes; drones through the shared Rijk framework | `a1fddf77` |
| 12 provinces, 21 water boards, 342 municipalities | Regional and local tasks; municipalities are not fire buyers ("De brandweer is onderdeel van de veiligheidsregio") | Yes, each | `701c4755`, `22982e7b`, `3d6c373a` |
| Port and airport companies | Ports of national interest; Schiphol group and regional airports | Yes, utilities buyers (art. 3.6) | `c984fc42`, `aaad0309` |
| KNRM, Reddingsbrigade Nederland | Sea and beach rescue | Private associations, donor funded ⚠ whether they are public buyers is not on a saved page | `e68c9ead`, `3a925daf` |

## The money bands (in force 6 Nov 2026)
| Band | Amount | Route | Law | Page |
| --- | --- | --- | --- | --- |
| Rijk, supplies and services | below 50,000 | single quote (enkelvoudig onderhands) | Circulaire grensbedragen, from 1 Jan 2025 | `44314a71` |
| Rijk, supplies and services | 50,000 to the EU threshold | several quotes (meervoudig onderhands); national notice only with a clear cross-border interest | same | `44314a71` |
| Rijk, works | to 150,000 / 150,000–1.5M / from 1.5M | single / several / national notice | same | `44314a71` |
| State (Rijk), supplies and services | from 140,000 | EU procedure, TenderNed + TED | Aw 2012 art. 2.2; amounts 2026–2027 | `e4f3f8ff`, `fd179134` |
| Other buyers (provinces, municipalities, water boards, veiligheidsregio's) | from 216,000 | EU procedure | Aw 2012 art. 2.3 | `e4f3f8ff`, `fd179134` |
| Utilities (ports, airports) | from 432,000 (was 443,000) | special-sector procedure | Directive 2014/25/EU art. 15 as amended for 2026 | `01375166` |
| Works, utilities | from 5,404,000 (was 5,538,000) | | same | `01375166` |
| Defence and security (ADV) | ⚠ 2026 ADV amounts not saved | Directive 2009/81/EC route | ADV | `4b655df6` |

Below the EU threshold every buyer sets its own bands, inside the binding Gids Proportionaliteit (Aanbestedingsbesluit: "de Gids proportionaliteit, zoals gepubliceerd in Staatscourant 2021, nr. 41481") `148085cf` and the duty to choose "op basis van objectieve criteria" (Aw art. 1.4) `e4f3f8ff`. Samples:

| Buyer | Free buying | Single quote | Several quotes | Page |
| --- | --- | --- | --- | --- |
| Veiligheidsregio Zuid-Limburg (2025) | up to 5,000 | 5,000–50,000, at least 1 quote | 50,000 to the EU threshold, 3–5 quotes | `aa5169f7` |
| De Wolden and Hoogeveen (2024–2025) | | below 50,000 | 50,000–70,000 several or single with advice; 70,000–221,000 several | `8854fa6e` |
| Meppel (2025) | | the purchasing team supports every buy above 15,000 | | `cfaab549` |

**Who may sign (mandates):**
| Buyer | Level | Limit | Page |
| --- | --- | --- | --- |
| Veiligheidsregio Haaglanden | commandant brandweer, directeur publieke gezondheid | 2,500,000 per act; no cap for investments with board credit | `fe3179e1` |
| | Directeur Bedrijfsvoering, Directeur Brandweerzorg | 100,000 | `ec9b0485` |
| | afdelingshoofden | 25,000 | `ec9b0485` |
| Veiligheidsregio Noord- en Oost-Gelderland (2017 text ⚠) | ondergemandateerde | 125,000 | `147c18bf` |
| Goirle (municipality, 2025) | domeinmanagers, budgethouders | 100,000 | `fdab4d2d` |

What this means for a dock: one dock, or a small service contract, fits under a veiligheidsregio director's 100,000–125,000 and usually under the several-quotes band, so it needs no public notice. A network of docks for several years crosses 216,000 (other buyers) or 140,000 (Rijk) and goes to TenderNed and TED.

### What changed in the last 24 months
- 1 Jan 2025: Rijk single-quote limit set at 50,000 for supplies and services; the 33,000–50,000 band was removed `44314a71`.
- 1 Jan 2026: EU amounts 2026–2027 (140,000 / 216,000 / 432,000 / 5,404,000) `fd179134`, `01375166`; they apply in NL automatically (Aw art. 2.7) `e4f3f8ff`.
- 1 Jan 2026: ABRO security terms for Rijk contracts ("Bijzondere opdracht") `65f49882`.
- 30 Apr 2026: Aanbestedingswet version with the foreign subsidies changes `e3b19b04`, `cbfb80d8`.
- Pending: bill 36 874 (complaint desks, deadlines), still in the Tweede Kamer after the minister's letter of 9 Jul 2026 `f0e56cf4`, `5810bf40`. Wvr overhaul announced for 2026, not in force `33866f16`.

## Every way to buy
1. **Small buy below the buyer's own single-quote limit (usually 50,000).** One quote, no notice. Paper trail: an order and an invoice; above 30,000 some buyers need an inkoopstartformulier (De Wolden/Hoogeveen) `8854fa6e`.
2. **Several quotes (50,000 to the EU threshold).** Three to five firms invited; no national notice unless there is a cross-border interest `44314a71`, `aa5169f7`.
3. **National notice.** Rijk works from 1.5M; others when they choose to publish. TenderNed.
4. **EU tender.** From 140,000 (Rijk) or 216,000 (others), 432,000 (utilities). TenderNed and TED. Examples: police drone framework with Dutch Drone Group B.V., 1,500,000, signed 1 Dec 2021 `e6bd5ddb`; DV&O UAS from COBBS Industries B.V., 1,000,000 `9ae65f77`.
5. **Frameworks and central buyers.** At most four years "behalve in uitzonderingsgevallen" (art. 2.140); only buyers named in the notice may call off ⚠ (wording in the country map, not re-quoted here); buying from an aankoopcentrale counts as compliance (art. 2.11) `e4f3f8ff`. The Rijk drone framework for Douane, FIOD, BCN, NVWA, ILT and RWS (4,836,744, from 1 Aug 2023, about 285 drones) `a1fddf77`. No framework covers docks ⚠.
6. **Joint buying.** Each veiligheidsregio is itself a joint body of its municipalities (Wvr art. 9) `b1933f32`. ⚠ No joint drone buy between regions found.
7. **Rental, leasing or service.** A lease with no fixed term is valued as "het maandelijks te betalen bedrag vermenigvuldigd met 48" (art. 2.20) `e4f3f8ff`. Seen: the Veenendaal fire pilot uses Dronebotics' private dock network `757c1618`, `75e21186`; Dronebotics rents a DJI Dock 3 on a trailer `b004c40c`.
8. **Innovation.** The innovatiepartnerschap for a product "niet reeds op de markt beschikbaar" (art. 2.31a) `e4f3f8ff`. The Drone2Go trials (RWS, Politie, fire, NIPV) run as proofs of concept `9cf42920`.
9. **Pilots, grants and gifts.** Interreg DE-NL "Emergency Drone" with Veiligheidsregio Twente, 5,209,498.48, to 30 Sep 2027 `6a941179`; BDuR state grant to the regions (Wvr art. 55) `e8c33032`; the Veenendaal pilot is "made possible in part by entrepreneurs" `549b80cf`; in Gooi en Vechtstreek the director accepts or refuses a "schenking" `33f19a88`.
10. **Defence and security (ADV).** Military and sensitive equipment; COMMIT buys UAS under Directive 2009/81/EC `21191328`; Defence hired drone teams by single source on urgency `34b9ad88`. ⚠ Whether the Politie uses the ADV for drones is not shown.
11. **Exceptions.** Negotiated without notice when one firm can deliver (art. 2.32); add-on supplies where a change would cause "onevenredige technische moeilijkheden", normally at most three years (art. 2.33) `e4f3f8ff`. This is the route for adding docks to an existing network.
12. **Complaints and control.** Commissie van Aanbestedingsexperts gives non-binding advice `a55034bc`; a contract signed without the required EU notice can be annulled (art. 4.15) `e4f3f8ff`.

## Step by step: a veiligheidsregio buying a dock
1. Need noticed by the fire service or Team Digitale Verkenning (national drone specialism; seven regions had a team in early 2024) `95aff1c4`.
2. Kaderbrief to the councils by 30 April (Wgr art. 34b); draft budget to the councils, zienswijze, adoption, sent to the province by 15 September (art. 34–35) `c9343be4`.
3. Money: about 85% from municipalities, about 15% BDuR (276 million in 2026) `701c4755`, `e8c33032`.
4. Buy inside the adopted budget under the mandate rules (above); a director signs up to about 100,000–125,000.
5. Permit: police, fire and customs fly under the national ROABL; BVLOS needs an ILT exemption, and every change of place or time needs a new assessment `98d1c0cf`, `9a8976ce`.

## Police
One budget from Justitie en Veiligheid (artikel 31, 9.39 billion in 2027) `e8c33032`. Buys in its own name on TED and TenderNed `4df6b5ad`, `e6bd5ddb`. DFR trials: POC4 in Drone2Go and the "noodhulpdrone" from politiebureau Nijverdal, twelve months, TNO evaluation `9cf42920`, `555fc085`. ⚠ Internal police signing limits not found.

## Ambulance (RAV)
Budgets set by the NZa and paid by health insurers; innovation from the "vrije marge" negotiated with the insurer `4faafb69`, `561baf55`. ⚠ No RAV drone purchase found.

## Ports and airports
Utilities buyers (art. 3.6) from 432,000 `e4f3f8ff`, `01375166`. Havenbedrijf Rotterdam used a VEAT notice for DronePort `a6dab033`.

## Defence, KMar, Kustwacht
Defensie buys for the KMar; the Kustwacht has no legal buyer of its own ("De Minister van Defensie is verantwoordelijk voor de organisatie en het beheer") `bee92824`.

## Volunteer rescue
KNRM and Reddingsbrigade Nederland are private associations; the minister calls the brigades part of "de nationale reddingsvloot onder regie van de veiligheidsregio’s" `3a925daf`.

## Chinese drones
No ban: "De Aanbestedingswet 2012 biedt geen basis om producten van het bedrijf DJI uit te sluiten" (18 Nov 2021) `1b49decd`. Buyers must weigh "nationale veiligheidsoverwegingen" (2024) `b5e559cb`. ABRO adds security terms for Bijzondere opdrachten at the Rijk `65f49882`.
