# Finland: official records (layer 3)

6 Nov 2026 · Builds on `country-map.md` §§ C, E, F, G, I (Phase 0 already saved the TED notices, frameworks and rules). Phase 1 added the feed `fi-c-records` (10 Google News searches with the § H words, results in `docs/research/logs/fi-searches.jsonl`) and saved 2 new pages; 6 of the 8 picks were already saved. Ids are saved pages.

## Docks found, sorted by maker

| Maker | Body | What the page says | Stage | Page |
| --- | --- | --- | --- | --- |
| **Not stated** | Poliisiammattikorkeakoulu + Sisä-Suomen poliisilaitos (Tampere) | "sääsuojattu telakointiasema" on the Polamk roof, flown from the situation centre; project Aug 2025 – Dec 2026 | Pilot | `9f474b13`, `7f49585a`, `4130cc93`, `721cbbbb` |
| **Not stated** | Kaakkois-Suomen poliisilaitos (Kouvola) | drone kept "laatikossa Kouvolan pääpoliisiaseman katolla", in use from summer 2026 | Pilot | `d84afe1f`, `bdc7dfc6`, `0afc6bb4` |
| Competitor: RumbleTools | Imatran kaupunki | "drooni laskeutuu takaisin laatikon muotoiseen tukikohtaan"; "Imatran kaupunki otti kopterivalvonnan käyttöön" | Deployed (property surveillance, not DFR) | `aa823bf5`, `07ff0e97` (new, Phase 1) |
| Competitor: RumbleTools | Hangon Satama | Skynest dock from 12 Dec 2025 | Deployed | `17e0b1a0` |
| Competitor: RumbleTools | University of Turku with SYKE and others | "Aerial drone fleet with docking station" (TED 2024) | Awarded | `5b9136d1`, `83dbafbc` |
| Competitor: RumbleTools | Turun kaupunki (pilot area) | 30 M€ investment in autonomous copter conditions; "Turku on hankkeen pilottialue" | Intent (a plan, not deployed) | `bcca9d26` (new) |
| DJI (offer, not a buyer) | Skydata Oy | Skybox "drone-in-a-box" on "DJI Dock 3", FlytBase, from 3 290 €/kk | Offer | `72521d49`, `7a0b1f98` |

**No Confirmed DJI dock at a Finnish public body.** The two police docks name no maker; the supplier link to Skydata (DJI) is not on any saved page (country-map § J 1–2).

## Tenders and frameworks (from Phase 0, unchanged)
| Buyer | Notice | Winner | Value | Date | Page |
| --- | --- | --- | --- | --- | --- |
| Poliisihallitus (+ Tulli) | Kuvauskopterit varusteineen, 5 lots | Skydata Oy, Dustin Finland Oy | 3 439 480.62 EUR | contract 21 Nov 2023 | `cf3b7fdb` |
| Poliisihallitus (+ Åland police, Tulli) | UAS- laitteet puitejärjestely, 4 years | Mikkelin Valokuvausliike Oy, Skydata Oy, Lidarite Oy | not stated | award 17 Jun 2026 | `7dfb20ba`, `cfbc58ab` |
| Rajavartiolaitos | UAS I1-järjestelmän hankinta | Skydata Oy | 2 000 000 EUR | Dec 2025 | `110d8508` |
| Rajavartiolaitos | Micro-UAS | cancelled (requirements "unnecessarily strict") | est. 450 000 EUR | May → Oct 2026 | `a91218d3`, `3bebe928` |
| Rajavartiolaitos | RFI new UAS fleet, contract "on 2027" | — | — | Apr 2026 | `2d0a1f08` |
| Finavia | RFI Drone Solutions for Airport Operations | — | — | Jul 2026 | `13a792c4` |
| Huoltovarmuuskeskus + STUK | UAV/UGV with radiation meters (rescEU) | — | est. 11 000 000 EUR | 2026 | `2865862f` |
| Puolustusvoimien logistiikkalaitos | UAVs | — | — | Jul 2020 | `6f0c4879` |
| Counter-drone (not DFR) | Poliisi UAS-havainnointijärjestelmä | Frontline Responses Finland Oy | 6 059 520 EUR | Jun 2025 | `7557fb5f` |

## Decisions, budgets, permits
- No county decision, palvelutasopäätös or budget line naming a dock was found (no new hits in Phase 1).
- Palosuojelurahasto paid volunteer brigade vehicles fitted for UAS `72185d05`, `83cffd77`.
- Permits: state flights under OPS M1-35; BVLOS for a dock needs obstacle flying, a reserved area or a Traficom exemption (6.1) `b730447b`. Exemptions are not published as a list ⚠. Searching "Traficom poikkeuslupa drooni" gave no results.
- Pyhtää: Digita private 5G at Pyhtää airfield to test drones in rescue tasks with the counties, test flights planned for 2026 `1cd01913` (new). Intent only.

## Gaps
- HILMA (below-EU-threshold notices) needs an API key: owner decision (country-map § J 4).
- County minutes (Dynasty/CloudNC) not searched systematically ⚠.
- Contract end dates not on the TED notices ⚠.
