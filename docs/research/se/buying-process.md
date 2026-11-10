# Sweden: how drones and docks get asked for, approved and bought

Sweden · 6 Nov 2026 · Built from the Phase 0 country map (`country-map.md` blocks C, D, E, F), not researched again. Every amount below is in `thresholds.json` and was checked by code against its saved page (`scripts/research/se-quote-check.mts`, 57 of 57 quotes found, 6 Nov 2026). Ids are saved pages (first 8 characters); ⚠ = not confirmed on a saved page. Amounts in SEK excl. moms.

## 1. Who buys
| Segment | Buyer in the app | Notes |
| --- | --- | --- |
| Police | Polismyndigheten (one national buyer; 7 polisregioner are internal) | Buys centrally through national UAS frameworks on TED `02f3f9f5`, `2ca6e126` |
| Security police | Säkerhetspolisen | Own agency; own buying ⚠ |
| Fire and rescue | 131 rescue-service accounts (kommunalförbund, single kommuner, gemensamma nämnder via the host kommun) | MCF register `b532b8c9`; a ledningssystem is not a buyer ⚠ |
| Civil protection | MCF (state); 21 länsstyrelser; 290 kommuner (LSO planning) | MCF inquiry on drones, Dir. 2026:45 `2b66dc3f` |
| SAR | Sjöfartsverket (sea and air rescue), Polismyndigheten (mountain, missing persons), Kustbevakningen (environmental rescue at sea) `c99d9e89`; SSRS and FFK are volunteers | |
| EMS | The 21 regions (Region Gotland is the kommun) `2b4706e5`; SOS Alarm (112) | Region Stockholm bought an AED drone service from Everdrone `bc146940` |
| Coast guard / customs / prisons | Kustbevakningen, Tullverket, Kriminalvården (each one buyer) | Tullverket may call off the police Nano/Micro framework `096add9d` |
| Military police | Försvarsmakten (Militärpolisbataljon 1, Hemvärnet are units); FMV buys | LUFS |
| Ports and airports | Port companies (LUF ⚠); Swedavia AB "i huvudsak under LUF" `cee09852` | |
| Environment, forestry | Naturvårdsverket, Havs- och vattenmyndigheten, Skogsstyrelsen | |

## 2. The chain inside each buyer
**Fire (kommunalförbund):** handlingsprogram (LSO 3 kap. 8 §) lists capability and "vilka resurser" `73c2d4c5` → räddningschef leads → tjänsteskrivelse / tjänsteutlåtande to the direktion → decision in the protokoll `1278080b`, `99650b10` → budget set by the direktion (SSBF before end of November `23ce9592`; Höglandet by September `81a0b791`) → purchase under the delegationsordning.
- Signing limits seen: Piteå–Älvsbyn "15 prisbasbelopp" `3711ce90`; RSG director "upp till 20 miljoner kronor per beslut eller transaktion" `99650b10`; SDR consults members on "investeringar överstigande 10 basbelopp" `859453fd`; Ragunda kommun "100 000 SEK" / "700 000 SEK" `a4ccffaf`. A drone or a few docks sit under the chief officer's own limit in every sample read ⚠.

**Police:** state appropriation (48.4 bn kr 2026, `9d850553`) → national decision to roll out "drönare först på plats", starting in Syd, Väst, Öst and Stockholm `0bc16161` → central purchase via national frameworks → a new airspace decision per city (D-område + UAS-zon) `f97ec986`, `09f3f87a` → the body's own camera assessment `57645010`.

**Regions (ambulance):** regional budget → tender or service contract (Region Stockholm, "Drönare till AISAB", Everdrone, 3 000 000 SEK `c01f59aa`, `bc146940`; VGR RFI 4 000 000 SEK `cc255c70`).

**Kommuner:** kommunstyrelse drafts budget before end of October, fullmäktige adopts before end of November (KL 11 kap.) `c51795fd`.

## 3. Money bands (from `thresholds.json`)
### Classic sectors (LOU, lag 2016:1145)
- Under **100 000 kr**: no documentation duty (19 a kap. 11 §) `4a749e27`; many buyers ask for "minst tre företag" from 100 000 SEK `cfc6b516`.
- Under **700 000 kr**: direct award (direktupphandling, 19 a kap. 2 §) `4a749e27`; each buyer must adopt "riktlinjer för direktupphandling" (15 §).
- **700 000 kr up to the EU threshold**: advertised national procedure (LOU 19 kap.), published in a registered annonsdatabas.
- EU threshold, supplies and services, from 1 Jan 2026: **1 589 140 kr** for central state buyers (Polisen, Kustbevakningen, Tullverket, Kriminalvården, MCF, länsstyrelser) and **2 451 816 kr** for other buyers (kommuner, regions, kommunalförbund) `e974616a`, `965a7ddb`. Works 61 340 804 kr; bilaga 2 services 8 513 250 kr.
### Utilities (LUF, lag 2016:1146) — ports, Swedavia
- Direct award under **1 200 000 kr** `898f4809`; EU threshold **4 903 632 kr** `e974616a`.
### Defence and security (LUFS, lag 2011:1029) — Försvarsmakten, FMV, security buys by police and customs
- Direct award under **1 200 000 kr**; EU threshold **4 903 632 kr** `870d0697`, `e974616a`. Försvarsmakten and FMV may decide security exemptions up to **200 000 000 kr**; "Sveriges utrikes underrättelsetjänst" added from 2027-01-01 (Lag 2026:1586) `870d0697`.
### Frameworks and central buyers
- A framework may run longer than four years "endast om det finns särskilda skäl" (LOU 7 kap. 2 §); buyers may use an inköpscentral (7 kap. 10 §) `4a749e27`.
- Police UAS frameworks "som ska tillgodose Polismyndighetens och övriga myndigheters behov nationellt": 162 000 000 SEK (Sep 2025) `02f3f9f5`; new framework 350 000 000 SEK (Aug 2026) `2ca6e126`; B1/B2 35 200 000 `199de440`; B2 35 000 000 `ac2084c7` (winners incl. Airolit, Scandinavianphoto, Upteko, Oskar Pedersen, Swedron, ALTUS LSA, Equipnor `018953cd`); police and customs Nano/Micro 95 400 000 SEK, "kan komma att avropas" by Tullverket `096add9d`. Who may call off: only the buyers named in the notice.
- Kammarkollegiet, Statens inköpscentral, "Bevakning- och larmcentralstjänster 2027", incl. "Drönare och fjärrpilot", ceiling 1 950 000 000 SEK `bca31183` (state buyers that sign up).
- Kustbevakningen "Ramavtal UAS" 8 000 000 SEK `026aa253`; Sjöfartsverket UAS, ROV and "automatiserad dockningsstation", 6 000 000 SEK, tenders due 2026-11-06 `a4afcc26`.
- Adda (SKR's purchasing body): ⚠ no drone framework found.
### Small purchases and internal rules
- The buyer's own riktlinjer set the steps under 700 000 kr (Ragunda: enhetschef to 100 000, avdelningschef under 700 000, kommundirektör from 700 000 `a4ccffaf`).
- Leasing/service with no fixed term is valued at "månadsvärdet multiplicerat med 48" (LOU 5 kap. 10 §) `4a749e27`.
- Innovation: "innovationspartnerskap" (6 kap. 31 §); research-only goods without notice (6 kap. 17 §) `4a749e27`.
- Add-ons: no notice when only one supplier for technical reasons (6 kap. 14 §) or for "kompletterande leveranser" (6 kap. 17 §) — the route for adding docks to an existing network `4a749e27`.

## 4. Changes in the last 24 months
- EU thresholds changed 1 Jan 2026 `965a7ddb`, `e974616a`.
- "Förenklad leverantörskontroll vid upphandling", in force 1 Jul 2026 (prop. 2025/26:177) `6d6ad1fe`.
- LUFS change from 1 Jan 2027 (Lag 2026:1586) `870d0697`.
- Pending: Ds 2025:29 on excluding third-country suppliers (remiss to 14 Apr 2026) `c65b620b` ⚠ outcome not saved. The 700 000 kr direct award limit (Lag 2021:1110) is older than 24 months ⚠ (start date not in the saved text).

## 5. Permissions that sit next to the purchase
State flights (police, rescue, customs, coast guard) are outside EU drone rules and need "särskilda villkor" from Transportstyrelsen (TSFS 2017:110) `113bf045`; dock BVLOS today = "ett tillfälligt D-område och en geografisk UAS-zon" per city, about five months in Norrköping `f97ec986`, `09f3f87a`; no camera permit since 1 Apr 2025, the body documents its own assessment `57645010`. No Chinese-drone ban found `9ed99deb`.
