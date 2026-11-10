# How a Finnish public-safety body buys a drone or a dock (process map)

Finland · 6 Nov 2026 · Built on `country-map.md` (Phase 0, §§ C, D, E, F); no new law research (owner, 6 Nov 2026). Every line cites a page saved in the app (first 8 characters of the `source_item` id; open with `./scripts/research/sweep.sh show FI <full id>`, full ids in `country-map.md` › Full page ids). ⚠ = still needs a second source or the full document. Money is EUR excluding VAT (alv 0 %) unless stated. Money bands with their quotes: `thresholds.json` (16 bands, all quotes found on the saved page by code, 6 Nov 2026). How to watch each route: `buying-tracks.md` (same route numbers).

Abbreviations: HL = hankintalaki 1397/2016 (classic sectors), EHL = erityisalojen hankintalaki 1398/2016 (utilities), PTHL = laki puolustus- ja turvallisuushankinnoista 1531/2011 (defence and security), HVA = hyvinvointialue (wellbeing services county).

Main saved law texts: HL consolidated `8d967ea8`, reform 519/2026 `a929b7ac`, EHL `e69734a0`, PTHL `34e8eada`, Hansel Act 1096/2008 `c7214e18`, EU thresholds 2026 `c9e99944` (classic) and `145d268b` (utilities), HVA law 611/2021 `f84615e3`, rescue law 613/2021 `26c80dac`, HVA funding law 617/2021 `787dace9`, kuntalaki 410/2015 `1901b367`, Traficom OPS M1-35 `b730447b`.

## The organisations in one picture

```
STATE (rules, money, central buyers)
  Eduskunta ── state budget            Valtioneuvosto ── HVA funding and borrowing authority each year (617/2021, 611/2021)
  Työ- ja elinkeinoministeriö ── procurement law (HL, EHL)       KKV ── supervises HL; Markkinaoikeus ── appeals
  Sisäministeriö ── steers rescue services ("johtaa, ohjaa ja valvoo yleisesti pelastustointa") `26c80dac`; police; border guard
  Poliisihallitus ── buys for the police (one legal entity, 11 departments, KRP, Polamk); runs the UAS framework `7dfb20ba`
  Rajavartiolaitos ── buys for its 9 units (UAS I1 `110d8508`)       Tulli ── calls off the police framework `7dfb20ba`
  Puolustusvoimien logistiikkalaitos ── buys for the Defence Forces (PTHL) `6f0c4879`
  Hansel Oy ── central buyer for the state; counties and municipalities may join `c7214e18`
  Traficom ── state drone rule OPS M1-35; BVLOS exemption `b730447b`
          │
WELLBEING SERVICES COUNTY (21 + City of Helsinki: rescue and EMS since 1 Jan 2023) `1f578564`
  Aluevaltuusto ── budget, investment plan, service level decision (palvelutasopäätös) `f84615e3`, `26c80dac`
  Aluehallitus ── prepares; mid-size purchases (e.g. Itä-Uusimaa 5–10 M€) `7dedfff6`
  Committee (e.g. turvallisuuslautakunta, Kanta-Häme) ── proposes the service level `fd279f8f`
  Hyvinvointialuejohtaja ── e.g. < 1 M€ (Itä-Uusimaa) `7dedfff6`
  Pelastusjohtaja (toimialajohtaja) ── signs purchases < 0.5–1 M€ `7dedfff6`, `5b984ba0`, `fd279f8f`; ensihoito director for EMS `87e034be`
          │
MUNICIPALITY (308; no rescue or EMS role since 2023) ── valtuusto budget by year end `1901b367`
VOLUNTEERS ── ~700 sopimuspalokuntaa under contract with the rescue service `c19fb65a`; Meripelastusseura `e8459fc6`; Vapepa `3e63391c`
```

## The money bands (in force 6 Nov 2026, EUR excl. VAT)

| Band | Amount | What the buyer must do | Where published | Law and article | In force | Source |
| --- | --- | --- | --- | --- | --- | --- |
| National threshold, supplies and services | 60 000 | Below it HL does not apply; the buyer's own rules | none | HL § 25 (1) 1 | in force; § 25 not changed by 519/2026 | `8d967ea8` |
| National procedure (chapter 11) | 60 000 up to the EU threshold | A procedure in line with the principles, described in advance (§ 100) | HILMA national notice, Finnish or Swedish (§ 101) | HL § 101 as amended | 18 Jun 2026 | `a929b7ac` |
| EU threshold, state central authorities, supplies and services | 140 000 | EU procedures (chapter 5) | HILMA → TED | Delegated act, Dir. 2014/24 art. 4 b (applies directly, HL § 26) | 1 Jan 2026 (was 143 000) | `c9e99944` |
| EU threshold, other authorities (counties, municipalities, HUS), supplies and services | 216 000 | EU procedures | HILMA → TED | art. 4 c | 1 Jan 2026 (was 221 000) | `c9e99944` |
| EU threshold, works | 5 404 000 | EU procedures | HILMA → TED | art. 4 a | 1 Jan 2026 (was 5 538 000) | `c9e99944` |
| Utilities (ports, Finavia), supplies and services | 432 000 | EHL procedures; below it EHL does not apply | HILMA → TED | Dir. 2014/25 art. 15 a | 1 Jan 2026 (was 443 000; EHL text still prints 414 000) | `145d268b`, `e69734a0` |
| Defence and security, national threshold, supplies and services | 100 000 | Below it PTHL does not apply | none | PTHL § 13 | in force ⚠ date of value not saved | `34e8eada` |
| Defence and security, EU threshold, supplies and services | 400 000 as printed | EU defence procedures | HILMA → TED | PTHL | ⚠ 2011 value; 2026 value for Dir. 2009/81 not saved | `34e8eada` |
| Market consultation duty | > 10 000 000 | Market consultation or options appraisal | none | HL § 65 as amended | 18 Jun 2026 | `a929b7ac` |

Which state bodies count as "valtion keskushallintoviranomainen" (140 000) rather than 216 000 is not confirmed for Poliisihallitus and Rajavartiolaitos ⚠.

### Who signs inside a county (sampled)
| County | Rule | Source |
| --- | --- | --- |
| Itä-Uusimaa | toimialajohtajat "alle 500 000 euron"; hyvinvointialuejohtaja "alle 1 000 000 euron"; aluevaltuusto "yli 10 000 000 euron" | `7dedfff6` |
| Pohjois-Savo | toimialajohtaja "enintään 1 M€" | `5b984ba0` |
| Kanta-Häme | equipment investments up to "1 000 000 €" | `fd279f8f` |
| Pohjois-Pohjanmaa (Pohde) | leases up to "150 000 euroa" for named directors | `87e034be` |
| Vantaa ja Kerava | under 9 000 direct buy; 9 000–60 000 with the procurement team; call-offs "ilman euromääräistä rajoitusta" | `90000f01` |
| Kymenlaakso | the pelastusjohtaja decides the rescue service's purchases, no amount | `efa1a35e` |

So a dock network well below 500 000 € sits with the rescue chief in every county sampled (4 of 21 + Helsinki read ⚠).

### What changed in the last 24 months (Nov 2024 → Nov 2026)
- **HL reform 519/2026** (HE 2/2026), in force 18 Jun 2026; § 75 (lots) and § 125 from 1 Oct 2026 `a929b7ac`, `5825ed68`. New: security conditions over the whole life cycle (§ 71) and exclusion when "kansalliselle tai paikalliselle turvallisuudelle aiheutuva riski olisi ilmeinen" (§ 81, 12 kohta) `a929b7ac`; market consultation above 10 M€ (§ 65); in-house companies need ≥ 10 % direct ownership from 1 Jul 2027 `a929b7ac`; Market Court sanctions now only above the EU threshold for supplies (§ 154) `a929b7ac`.
- **EU thresholds 2026–2027** from 1 Jan 2026 `c9e99944`, `145d268b`.
- National thresholds: no change on the saved law text `8d967ea8` (one headline says otherwise ⚠).
- Further amendments 432/2026 and 798/2026 (exclusion grounds) ⚠ not saved.

## Every way to buy

### 1. Below 60 000 €: outside HL
The buyer's own rules (hankintaohje). Vantaa ja Kerava: under 9 000 € buy from the best supplier with an e-mail offer; under 30 000 € a hintatiedustelu; over 30 000 € its electronic small-purchase system `90000f01`. A few hand-flown drones fit here (Lapin pelastuslaitos "noin 8 000 euroa kappaleelta" `615d7082`). Paper trail: viranhaltijapäätös `fd279f8f`.

### 2. National procedure: 60 000 € up to the EU threshold
Chapter 11: own procedure in line with the principles (§ 100), notice on HILMA (§ 101) `a929b7ac`. Appeal possible, but no ineffectiveness or sanction fee for supplies below the EU threshold `a929b7ac`. A small dock network (one to three docks) usually lands here.

### 3. EU procedures: ≥ 140 000 € (state) / ≥ 216 000 € (counties, municipalities)
Chapter 5 procedures, HILMA → TED `8d967ea8`. From 1 Oct 2026 the buyer "on jaettava hankinta erillisiin osiin" unless justified (§ 75) `a929b7ac`. Examples: police "Kuvauskopterit varusteineen", 3 439 480.62 € (2023) `cf3b7fdb`; border guard UAS I1, 2 000 000 € (Dec 2025) `110d8508`.

### 4. Frameworks and central purchasing
- Frameworks last "enintään neljä vuotta" (§ 42); using a central purchasing body's framework fulfils the buyer's duty (§ 20) `8d967ea8`.
- **Police "UAS- laitteet puitejärjestely"** (17 Mar 2026; 4 years; Poliisihallitus with Ålands polismyndighet and Tulli; awarded 17 Jun 2026 to Mikkelin Valokuvausliike Oy, Skydata Oy, Lidarite Oy) `7dfb20ba`, `cfbc58ab`. Only those buyers can call off; no dock words, no ceiling on the notice ⚠.
- **Hansel**: state agencies, and also "kunnat, kuntayhtymät, hyvinvointialueet, hyvinvointiyhtymät" `c7214e18`; electronics DPS with CPV 34711200 `f84fcc5f`. No Hansel or KL-Kuntahankinnat drone framework found ⚠.
- Counties may join "yhteishankintayksiköiden (kuten Hansel tai Sarastia)" tenders `90000f01`; framework call-offs have no euro cap in Vantaa ja Kerava `90000f01`.

### 5. Joint buying and shared services
Keski-Uudenmaan pelastuslaitos is shared by two counties, with its budget in Vantaa ja Kerava's `ccfd3c0d`; counties may form "hankintarenkaita" `5825ed68`. Hyvil Oy, the counties' company, is linked to the rescue partnership network ⚠ `46210b6c`, `a01a2d16`.

### 6. In-house
From 1 Jul 2027 a company-form in-house entity needs "vähintään kymmenen prosentin suora omistusosuus" `a929b7ac`. No drone example ⚠.

### 7. Rental, leasing, drone as a service
Open-ended leases count as "kuukausiarvoa kerrottuna luvulla 48" (§ 30) `8d967ea8`. Skydata's Skybox (DJI Dock 3 on FlytBase) from "3 290 € / kk" `7a0b1f98`, `72521d49` → 48 × 3 290 = 157 920 € (our arithmetic): above the national threshold, below 216 000 €. Pohde lets named directors sign leases up to 150 000 € `87e034be`. No drone-as-a-service contract with a public body found ⚠.

### 8. Innovation procurement
Innovation partnership (§ 38–39) `8d967ea8`; Pohde lets a procurement manager sign "Koekäyttösopimusten" (trial-use agreements) `87e034be`; Business Finland funds public buyers' innovative procurement `be1f75ed`.

### 9. Research projects, grants
- Police "Drone in a box" (Polamk with Sisä-Suomi and Kaakkois-Suomi police, Aug 2025 – Dec 2026, "Projektissa ei käytetä ulkopuolista rahoitusta") `7f49585a`, `9f474b13`.
- Palosuojelurahasto: ~15 M€ a year `5713ec85`; equipment grants for counties with unit price "vähintään 40 000 euroa", at most 50 % `0b9c00da`. A dock could qualify ⚠ (no decision seen).
- rescEU via Huoltovarmuuskeskus (UAV/UGV, est. 11 000 000 €) `2865862f`; Interreg CITYAM with Helsinki rescue `1545831c`.

### 10. Defence and security (PTHL)
Defence Forces buy through Puolustusvoimien logistiikkalaitos (UAV tender 2020) `6f0c4879`; national threshold 100 000 € `34e8eada`. The Defence Forces no longer use DJI `d9e14a27`. Police, border guard and customs buy drones under HL in the saved notices (`cf3b7fdb`, `110d8508`, `7dfb20ba`) ⚠ whether PTHL is used for any of them not checked.

### 11. Exceptions: urgency, single supplier, add-ons
Suorahankinta for technical single supplier or extreme urgency (§ 40); additional deliveries from the original supplier when switching causes incompatibility, normally ≤ 3 years (§ 41) `8d967ea8`. This is the route for adding docks to an existing network.

### 12. Complaints and control
"Kilpailu- ja kuluttajavirasto valvoo tämän lain noudattamista"; hankintaoikaisu and appeal to markkinaoikeus "14 päivän kuluessa" `8d967ea8`. No Market Court drone case found ⚠.

## Step by step: rescue service (county)
1. Need appears in the **palvelutasopäätös** (service level decision, aluevaltuusto, time-limited, AVI opinion first) `26c80dac`; prepared by a committee with the pelastusjohtaja as presenter (Kanta-Häme) `fd279f8f`. ⚠ No palvelutasopäätös read with drones.
2. Money in the **talousarvio** (adopted by year end) and the **investointisuunnitelma** (four years, to ministries by year end) `f84615e3`.
3. Funding: state money per resident incl. "pelastustoimen laskennalliset kustannukset" `787dace9`; borrowing only for planned investments `f84615e3`; Palosuojelurahasto grant `0b9c00da`.
4. Purchase: pelastusjohtaja's viranhaltijapäätös under the hallintosääntö limit `7dedfff6`; HILMA notice if ≥ 60 000 € `a929b7ac`.
5. Flying: state aviation under OPS M1-35 (rescue services named in Aviation Act 864/2014 § 2) `19a9d252`, `b730447b`; operator notifies Traficom and writes a toimintakäsikirja (3.2–3.4); BVLOS for a dock needs obstacle flying, a reserved area or a Traficom exemption (6.1) `b730447b`.

## Police, border guard, customs
Poliisihallitus buys centrally `cf3b7fdb`, `7dfb20ba`; Polamk tests docks `9f474b13`; border guard plans a new UAS fleet from 2027 ("expected to be signed on 2027") `2d0a1f08`; Tulli calls off the police framework `7dfb20ba`. Signing limits inside the police ⚠ not found.

## EMS
Counties organise EMS; rescue services deliver it in ten counties `f71bc4d0`; HUS sets Uusimaa targets `ccfd3c0d`; FinnHEMS is the state HEMS company `3586ee1f`. Ensihoito is not named as state aviation ⚠ `19a9d252`.

## Airports and ports
Finavia (utility, 432 000 € EU threshold) issued an RFI "Drone Solutions for Airport Operations" (Jul 2026) `13a792c4`. Port companies buy under EHL ⚠ `e69734a0`; Port of Hanko runs a RumbleTools Skynest dock `17e0b1a0`.

## Volunteer rescue organisations
Meripelastusseura buys boats centrally `ec2bb61c`; sopimuspalokunnat get Palosuojelurahasto grants over 20 000 € incl. VAT `0b9c00da`. Whether they are public buyers under HL is not shown on a saved page ⚠ (associations funded mainly by grants; our reading: not contracting authorities unless publicly financed > 50 %).

## Who to know at each layer (sales view)
- County: pelastusjohtaja (signs < 0.5–1 M€), the ensihoito director, the security committee.
- Police: the national UAS coordinator at Polamk and the "UAS päällystövastaava" / "UAS koordinaattori" roles `0a435c78`, `a01a2d16`.
- Border guard: the Raja- ja meriosasto (raja.fi org page) `829e3672`.
- Central: Poliisihallitus procurement (framework owner), Hansel.
