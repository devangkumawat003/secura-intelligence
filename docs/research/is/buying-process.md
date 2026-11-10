# How an Icelandic public-safety body buys a drone or a dock (process map)

Iceland · 6 Nov 2026 · Built from the Phase 0 map (`country-map.md`, blocks C, D, E) and its saved pages; no new law research (owner, 6 Nov 2026). Every line cites a saved page (first 8 characters of the `source_item` id); open one with `./scripts/research/sweep.sh show IS <full id>`. ⚠ = not confirmed on a saved page. Money is ISK án virðisaukaskatts (excl. VAT) as printed. The money bands are also in `thresholds.json` for the code check. How to watch each route: `buying-tracks.md` (same route numbers).

Main saved law texts: lög um opinber innkaup nr. 120/2016 `a78dd130` (saved copy stops inside 40. gr.), reglugerð 495/2026 (thresholds) `12484a3d`, reglugerð 1700/2024 `5eb73514`, reglugerð 360/2022 (island.is copy, old amounts) `022333fc`, reglugerð 895/2024 (Fjársýslan as central buyer) `1fe9f3e2`, sveitarstjórnarlög 138/2011 `f738d8e7`, lögreglulög 90/1996 `84843ca2`, lög 75/2000 (fire) `7a12e73f`, lög 52/2006 (LHG) `ee5ce1d0`, lög 82/2008 (civil protection) `d7ec264e`.

## The organisations in one picture

```
STATE (rules, money, central buyer)
  Alþingi ── votes fjárlög (bill in early September; 2027 bill presented 7 Sep 2026)            787c39bb
  Ráðuneyti ── Dómsmálaráðuneytið: police, LHG, prisons, civil protection; procurement law
  Fjársýsla ríkisins ── central purchasing body since 1 Aug 2024; runs state tenders and frameworks   1fe9f3e2
      four bodies keep their own "útboðsleyfi": Framkvæmdasýslan - Ríkiseignir, Vegagerðin, Landspítalinn, Sjúkratryggingar Íslands
  Ríkislögreglustjóri ── "almenna deild" oversees "kaupum á ökutækjum, búnaði og fatnaði lögreglu"   84843ca2
          │
POLICE DISTRICTS (9 lögreglustjórar; 3 proposed from 1 Jan 2028)                         84843ca2, 61d4e4a5
  Lögreglustjóri ── need, trial design, asks municipalities for co-funding (NE: DJI Dock 3 letter)  b3725c6c
          │
MUNICIPALITY (61; pays for fire, co-funds police trials)
  Sveitarstjórn ── adopts fjárhagsáætlun (by 15 Dec), viðauki for spending outside it       f738d8e7
  Byggðarráð / bæjarráð ── drafts the budget; decides grants (bókun)                       f738d8e7, b3725c6c
  Innkaupareglur ── own purchasing rules (verðfyrirspurn; Reykjavík: innkaupa- og framkvæmdaráð)  bec889cc, 896ff0f4
          │
FIRE SERVICE (31: 26 single municipalities, 5 byggðasamlög)                              9b554689
  Slökkviliðsstjóri ── writes the 5-year brunavarnaáætlun (tækjabúnaður, mönnun)          7a12e73f
  HMS ── approves the brunavarnaáætlun                                                    9b554689
          │
FLIGHT
  Samgöngustofa ── registration, A2/specific category, BVLOS authorisation                 cbbb2033, dd13c58e
  Reglugerð 1360/2024 1. gr. ── police, LHG, Almannavarnir may skip permit and risk assessment when needed  1b6ac659
  Isavia / Innanlandsflugvellir ── decide flights near airports                          b86218f7
```

## The money bands (in force 6 Nov 2026, ISK án vsk)

| Band | Amount | What the buyer must do | Where published | Law and article | In force | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Below the thresholds | under the bands below | No procedure; "skal kaupandi ávallt gæta hagkvæmni og gera samanburð meðal sem flestra fyrirtækja". Municipal rules add a written verðfyrirspurn (Grímsnes- og Grafningshreppur from 1.000.000 kr. `bec889cc`; Reykjavík "verðfyrirspurn eða annan samanburð" `896ff0f4`) | Nowhere | Lög 120/2016, 24. gr. | Law in force 29 Oct 2016 | `a78dd130` |
| National threshold, works | 75.800.000 | National procedure (útboð) | utbodsvefur.is | Rg. 495/2026, 1. gr. | 19 May 2026 (was 58.543.000, rg. 1700/2024) | `12484a3d`, `5eb73514` |
| National threshold, goods and services | = EEA amounts below | Since L. 64/2024 the national goods and services threshold equals the EEA one | utbodsvefur.is + TED | Lög 120/2016, 23. gr.; rg. 495/2026, 1. gr. | 29 Jun 2024 | `a78dd130`, `12484a3d` |
| EEA, state bodies, goods and services | 20.657.000 | EEA procedures (almennt eða lokað útboð, 38.–41. gr.); tender run by Fjársýslan | utbodsvefur.is + TED | Rg. 495/2026, 2. gr. | 19 May 2026 | `12484a3d`, `1fe9f3e2` |
| EEA, municipalities and other buyers, goods and services | 31.871.000 | EEA procedures | utbodsvefur.is + TED | Rg. 495/2026, 2. gr. | 19 May 2026 | `12484a3d` |
| EEA, works (all buyers) | 797.372.000 | EEA procedures | utbodsvefur.is + TED | Rg. 495/2026, 2. gr. | 19 May 2026 | `12484a3d` |
| Social and other specific services | 110.664.000 | Light regime | utbodsvefur.is + TED | Rg. 495/2026, 3. gr. | 19 May 2026 | `12484a3d` |
| Lots exempt from tender (up to 20% of total) | under 11.804.000 (goods, services); 147.552.000 (works) | Lot may be bought outside the EEA procedure | — | Rg. 495/2026, 5. gr. | 19 May 2026 | `12484a3d` |
| Utilities (vatnsveita, orkuveita, flutningar, póstþjónusta) | ⚠ | Separate regulation | utbodsvefur.is + TED | Named in lög 120/2016 ⚠ regulation not saved | ⚠ | `a78dd130` |
| Defence and security | ⚠ | Separate regulation "innkaup á sviði varnar- og öryggismála" | ⚠ | Named in lög 120/2016 ⚠ regulation not saved | ⚠ | `a78dd130` |
| Municipal internal rule (Reykjavík) | call-offs over 100.000.000 | Framework mini-tender result to the council; above the thresholds the winner goes to the innkaupa- og framkvæmdaráð "til samþykktar" | — | Innkaupareglur Reykjavíkurborgar | 21 Apr 2026 | `896ff0f4` |

Notes:
- **Value is the whole contract:** everything the buyer will pay, renewals included (lög 120/2016, 25. gr.) `a78dd130`. ⚠ The leasing article is beyond the saved part of the law.
- **Price benchmarks below every threshold:** a North East dock drone "kostar þrjár milljónir" `327d74fe`; the NE trial equipment was "15 milljónir við kaup á búnaði" `b3725c6c`. So police dock buys so far sit below the state goods threshold (our reading), and need no TED notice.
- **TED holds no Icelandic drone notice** (buyer country ISL, searched 5 Nov 2026) ⚠ (empty searches are not pages).

### What changed in the last 24 months
- **1 Aug 2024:** Fjársýsla ríkisins became the central purchasing body ("Fjársýsla ríkisins skal fara með hlutverk miðlægrar innkaupastofnunar á vegum ríkisins"), replacing Ríkiskaup; repeals reglugerð 755/2019 `1fe9f3e2`.
- **29 Jun 2024:** L. 64/2024 raised the national goods and services threshold to the EEA level (23. gr. footnote) `a78dd130`. Before: "Vöru- og þjónustusamningar 15.500.000 kr." (2021 municipal rules) `bec889cc`.
- **Rg. 1700/2024:** thresholds for 2025, national works 58.543.000 kr. `5eb73514`.
- **19 May 2026:** rg. 495/2026 sets the 2026–2027 amounts above `12484a3d`.
- **Proposed only:** police districts from nine to three, new offices "1. janúar 2028" (consultation, Oct 2026) `61d4e4a5`. Would move buying power to fewer, larger police offices.
- ⚠ No pending procurement bill found.

## Every way to buy

### 1. Below the thresholds: direct buy with a price comparison
- **When:** state goods/services under 20.657.000 kr.; municipal under 31.871.000 kr. `12484a3d`.
- **Rule:** compare as many suppliers as possible (24. gr.) `a78dd130`; municipal rules ask for a written verðfyrirspurn (from 1.000.000 kr. in Grímsnes- og Grafningshreppur `bec889cc`). Reykjavík needs a "Fjárheimild fyrir bæði stofnkostnað og rekstrarkostnað samnings" first `896ff0f4`.
- **Real case:** Lögreglan á Norðurlandi eystra "hefur þegar pantað sex dróna ásamt nauðsynlegum búnaði", DJI Dock 3, in a 30 million kr. two-year trial `b3725c6c`. Who signed ⚠.
- **Trail:** invoice, budget line; for municipal co-funding, the council's bókun.

### 2. National and EEA tenders
- **When:** above the bands; "almenns eða lokaðs útboðs", plus negotiated procedures, nýsköpunarsamstarf (38. gr.) `a78dd130`.
- **Who runs it:** for state bodies, Fjársýslan (895/2024, 3. gr.) `1fe9f3e2`; disputes on tender choice go to the ministry. Municipalities tender themselves.
- **Trail:** notice on utbodsvefur.is; EEA notices also on TED `022333fc`. Real chain: LHG helicopter lease tendered by Fjársýslan, award 19 Mar 2025, 56 058 408 EUR `8e12dc7f`.

### 3. Frameworks and the central buyer
- Frameworks may "ekki vera lengri en fjögur ár" save exceptions; call-offs by direct purchase or "örútboð" (40. gr.) `a78dd130`.
- Fjársýslan makes joint contracts "fyrir hönd ríkisins"; other public buyers (municipalities) may ask to join its frameworks (895/2024, 3. gr.) `1fe9f3e2`.
- **No drone framework found** ⚠ (Fjársýslan's contract list is a script page; not saved).

### 4. Dynamic purchasing systems
- Allowed (41. gr.) `a78dd130`. ⚠ No drone DPS found.

### 5. Joint buying: byggðasamlög and service contracts
- Fire: five byggðasamlög buy for their members (SHS, Brunavarnir Suðurnesja, Brunavarnir Dala, Reykhóla og Stranda, Brunavarnir Árnessýslu, Brunavarnir Rangárvallasýslu) `9b554689`; joint services by written contract (lög 75/2000, 14. gr.) `7a12e73f`. A byggðasamlag buys in its own name ⚠ (our reading).

### 6. Cost sharing between state and municipalities (grant to the state police)
- NE police asked six municipalities for "2,5 milljóna króna styrk á hverju um sig"; Akureyrarbær and Dalvíkurbyggð agreed; Þingeyjarsveit deferred; Norðurþing refused, "enda á framfæri Ríkisins að sinna löggæslu" `b3725c6c`. Trail: each council's bókun in its fundargerð ⚠ (not saved).

### 7. Rental, leasing, drone-as-a-service
- Value counts every payment incl. renewals (25. gr.) `a78dd130`. Real case: EMSA flies drones for LHG at no Icelandic contract (Hermes 900, 2019 `9cd207cd`; Tekever AR5, 2026 `eeae1f45`, `323fac78`).

### 8. Innovation and research buys
- Nýsköpunarsamstarf (38. gr.); goods made only for research or trials may be bought without notice (39. gr.) `a78dd130`. A first dock trial ("tilraunaverkefni til tveggja ára" `b3725c6c`) can use this.

### 9. Add-ons to an existing system
- Negotiated without notice for "Viðbótarvörur" when a new supplier's equipment would "samræmdust illa eldri tæknibúnaði", normally at most "þrjú ár"; also when "ekki er um samkeppni að ræða af tæknilegum ástæðum" (39. gr.) `a78dd130`. This is the route for adding docks to an existing DJI network (our reading).

### 10. EU money
- ISF Borders 2014–2020: "EES búnaður" for Keflavík border control 312.464.339 kr.; "Eurosur búnaður" for LHG 3.685.651 kr. `0f2bd76c`. ⚠ BMVI 2021–2027, UCPM not saved.

### 11. Defence and security
- Separate regulation named in the law `a78dd130` ⚠ not saved. Iceland has no armed forces; LHG and Ríkislögreglustjóri are civil bodies.

### 12. Complaints
- Kærunefnd útboðsmála `a78dd130` ⚠ chapter and rulings not saved.

## Step by step: a municipal fire service
1. Slökkviliðsstjóri puts drones into the brunavarnaáætlun ("tækjabúnaði, mönnun"), five years, approved by HMS and the council `9b554689`, `7a12e73f`.
2. Byggðarráð drafts the fjárhagsáætlun; council adopts by 15 Dec; outside it only with a viðauki `f738d8e7`.
3. Buy below the threshold with a verðfyrirspurn (route 1), or tender (route 2), or through the byggðasamlag (route 5).
4. Register with Samgöngustofa (flydrone.is, five years) `cbbb2033`; A2 or specific category; BVLOS needs authorisation `dd13c58e`.

## Police and other state agencies
- Need from the district; equipment buying overseen by Ríkislögreglustjóri (lögreglulög 5. gr.) `84843ca2`; above the threshold, Fjársýslan tenders (895/2024) `1fe9f3e2`; money from fjárlög per embætti ⚠ (lines not saved), plus municipal co-funding (route 6) `b3725c6c`.
- Docks are launched by the Ríkislögreglustjóri communications centre; "Starfsfólk ríkislögreglustjóra er með aðgang að sömu drónum" `327d74fe`.
- Flight: police, LHG and Almannavarnir may skip the permit and risk assessment "þegar aðstæður krefjast þess" (1360/2024, 1. gr.) `1b6ac659`. Privacy: a "mat á persónuáhrifum" was filed; footage kept "í níutíu daga" `327d74fe`.

## Health institutions and EMS
- Seven fire services run ambulances in full or in part `9b554689`; the rest by heilbrigðisstofnanir (e.g. HVE "er rekstraraðili sjúkraflutninga á starfssvæðinu" `ed305b98`). The Red Cross buys the ambulance fleet under contract with Sjúkratryggingar Íslands `ca4e09c3`. State bodies → Fjársýslan above the threshold; Sjúkratryggingar keeps its own útboðsleyfi `1fe9f3e2`.

## Airports and ports
- Isavia ohf. and Isavia Innanlandsflugvellir ehf. (12 airports) `f4fe49e6`; utilities rules may apply ⚠. Ports are municipal (hafnarsjóðir, hafnasamlög), 35 Hafnasamband members `90fc919b`: municipal rules.

## Coast Guard (LHG)
- Forstjóri; Landhelgissjóður funds "kaup eða leigu á skipum, loftförum eða öðrum tækjum" `ee5ce1d0`; tenders through Fjársýslan `8e12dc7f`.

## Volunteer rescue (Slysavarnafélagið Landsbjörg)
- An association, 93 björgunarsveitir, about 4000 volunteers `957f43b1`. Not a public buyer under lög 120/2016 ⚠ (our reading); each team buys for itself with its own money ⚠.

## Who to know at each layer (sales view)
- **Police:** Páley Borgþórsdóttir, lögreglustjóri, Norðurland eystra (signed the DJI Dock 3 letter) `b3725c6c`; Ásgeir Þór Ásgeirsson, aðstoðarlögreglustjóri, höfuðborgarsvæðið, and Gunnar Ingi Þorsteinsson, aðalvarðstjóri fjarskiptamiðstöðvar Ríkislögreglustjóra `327d74fe`; Arnar Thor Egilsson, "Drone Project Manager" (DJI vendor page) `443cec24`.
- **Municipal co-funders:** byggðarráð of Akureyrarbær and Dalvíkurbyggð (agreed) `b3725c6c`.
- **Central buyer:** Fjársýsla ríkisins `1fe9f3e2`.
