# Hungary: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show HU <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are HUF (forint) as printed. Hungarian pages write thousands with spaces (20 000 000 forint) or dots and decimals with a comma; this file writes 20,000,000 HUF. VAT (ÁFA) is stated only where the page states it ("nettó" means without VAT). Laws are cited from the Nemzeti Jogszabálytár (njt.jog.gov.hu), which serves the full consolidated text as plain HTML; the old address njt.hu did not answer. The copy at net.jogtar.hu was not used (its robots.txt forbids Claude agents). parlament.hu answers every plain request, robots.txt included, with a "CAPTCHA Ellen" page; we never solved it, so no parliamentary question was read (block J).

## Summary
- **No police, fire or rescue dock was found in Hungary; the only dock-type item bought by a public body is a tethered dock on a police vehicle.** The national police HQ (ORFK) tendered "14 Mobil drónplatform" in Feb 2026, each a vehicle with "1 darab B/1 kategóriájú vezetékes dokkolóval kiegészített és 1 darab A/1 kategóriájú pilóta nélküli állami légijárművel" (a tethered dock and a small drone) `c2f45358`, `6b68bbeb`. Its award and maker are not on a saved page ⚠. DJI Dock 3 is sold and installed in Hungary by DJI dealers for site security (iDroneProject: "DJI Dock 3 + Matrice 4TD") `67e6dde6`, `cfbe3801`, `99c42d96`, but no public buyer of a DJI Dock was found ⚠.
- **Hungarian police fly DJI openly, and no policy against Chinese drones was found.** ORFK told Vezess (Jun 2026) that it uses "a DJI gyártó különböző termékcsaládjait (Matrice, Mavic, Mini)" `2821fed9`. The police "DJI Mavic 2 Zoom Camera M2ZE felderítő kamera" was formally adopted under a BM instruction (2020) `d5cd91ee`. The draft national drone strategy (Jun 2023) calls China "abszolút vezető világhatalomnak (pl.: DJI, Yuneec)" with no restriction `15988a8e`. No law, guidance or ministry statement against DJI was found ⚠ (parlament.hu not read).
- **The police fleet grew fast and buys cheap:** 62 drones in Aug 2023 `c4a37002`; 129 in early 2026 `3a627db5`, `2e171cd8`. ORFK's own figures: 46 drones for 75,229,139 HUF in 2024, 38 for 44,537,721 HUF in 2025, 97 drones and 143,469,716 HUF from 2022 to 2026 `2821fed9`. Flights: 3,636 in 2024, 3,840 in 2025, 1,433 in the first quarter of 2026 `2821fed9`.
- **State drones sit outside the civil rules and their permits are secret.** Police, customs, prisons and the professional fire service fly "pilóta nélküli állami légijármű" under Korm. rendelet 307/2025 (in force since Oct 2025), licensed by the military aviation authority `8ff5085a`, `3d69eb24`. The decree defines BVLOS but names no dock ⚠ `8ff5085a`. The aviation law says "Nem nyilvános a katonai légügyi hatóság eljárásai során hozott véglegessé vált határozat" `3d69eb24`. Municipal drones are civil: "Az önkormányzat, illetve a közterület-felügyelet által használt drónok ebbe a körbe nem tartoznak bele" (NAIH, 2022) `1bd94078`.
- **Two national buying routes already carry drones.** The Digitális Kormányzati Ügynökség (DKÜ) runs a dynamic purchasing system "Drónok beszerzése (DRON23)" used by the Budapest police, the Készenléti Rendőrség, a county police HQ, NAV, national parks and the army `71c565fc`, `0ab14c9c`, `e4031392`, `0c11f779`. The defence buyer Védelmi Beszerzési Ügynökség bought 25 drone sets for the disaster management directorate (224,950,000 HUF, Dec 2023) `6d4f0921`. Neither route mentions docks ⚠.
- **Money bands (2026):** the national threshold is 20,000,000 HUF net for supplies and services `7082e7bc`, `afa038a8`; EU thresholds 140,000 EUR (55,412,840 HUF) for central bodies and 216,000 EUR (85,494,096 HUF) for others `7082e7bc`. Below the national threshold the bodies' own rules apply: police need three written offers from 3,000,000 HUF net `42448ffa`; the interior ministry from 1,500,000 HUF net `27e540e1`. A DJI Dock 2 set lists at 5,400,000 Ft at a dealer (search result only; the saved product page shows no price) ⚠, which would fall in the three-offer band.
- **Recommendation: treat Hungary as a DJI-friendly market with no dock buyer yet; start with the police drone fleet and the fire service drone units, and watch DRON23 and EKR for the first dock purchase.** The police already fly 129 DJI drones `3a627db5`, `2821fed9`, the fire service has drone pilots in every county directorate it has written about `c17b3ed9`, `d5c2a849`, and a vehicle-mounted tethered dock is already being bought `c2f45358`. A KTI article (Aug 2026) says the drone "ma még jellemzően az előre tervezett akció támogatója" in Hungary and describes the DFR model abroad as "első reagáló eszközként" `2e171cd8`. There is no Confirmed DJI dock lead in Hungary today ⚠.

## A. Country basics
### A1. Languages
- Hungarian is the only language of every saved official page (laws, police, fire, statistics) `f2c06774`, `0d6f3ca6`, `fd4c0911`. The Alaptörvény's language article and minority language rights were not saved ⚠.
- For search: Hungarian only ⚠ (our judgement).

### A2. Levels of government
| Level | Hungarian word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | állam, minisztériumok | 1 | Yes: police, disaster management, prisons, customs, army | `3d69eb24`, `0d6f3ca6` |
| Counties and capital | vármegye (19) and főváros | 19 + Budapest ⚠ (our count of the county police HQ list) | County self-government ("a vármegye közgyűlését") ⚠ role in buying not read; the state's county bodies are units of national agencies | `296d57cb`, `0d6f3ca6` |
| Settlements | település: város, község | 3,155: 348 towns (1 capital, 25 county-rank towns) and 2,807 villages (1 Jan 2026) | Yes: each has a képviselő-testület and its own budget decree | `fd4c0911`, `b8692477` |
| Budapest districts | fővárosi kerület | 23 ⚠ (count not on a saved page) | "Minden fővárosi kerületben települési önkormányzat működik" | `fd4c0911`, `296d57cb` |
| Associations | önkormányzati társulás | ⚠ count not found | Yes: "jogi személyiséggel rendelkező társulást hoznak létre" (Mötv. 87. §) | `296d57cb` |

### A3. Reforms in the last 5 years (since Nov 2021)
- Counties renamed "vármegye": the 2026 DKÜ notice already names the "Komárom-Esztergom Vármegyei Rendőr-főkapitányság" `0ab14c9c`; the police site still lists "Megyei Rendőr-főkapitányság" names `0d6f3ca6`. The date of the change (1 Jan 2023) is not on a saved page ⚠.
- State drones: Korm. rendelet 307/2025 (X. 9.) "a pilóta nélküli állami légijárművek repüléséről" replaced 38/2021 (II. 2.); rights gained under the old decree stay valid `8ff5085a`. It took effect "a kihirdetését követő 8. napon" `8ff5085a`.
- Procurement: national thresholds unchanged from 2025 to 2026 ("a nemzeti értékhatárok nem változtak"); new EU thresholds from 1 Jan 2026 `7082e7bc`.
- Police procurement rules: the ORFK rulebook 28/2021 (XII. 22.) is in force in its version of 12 Dec 2025 `42448ffa`; the interior ministry issued a new rulebook, 15/2025 (VIII. 28.) BM utasítás `27e540e1`.
- Police units marked "megszűnt szerv" (closed) on the police privacy portal: the Nemzetközi Bűnügyi Együttműködési Központ and the Országgyűlési Őrség ⚠ (seen only through a live read of the page; our saved copy is empty, block J).

### A4. EU, EEA or neither, and which EU rules apply
- EU member: EU thresholds apply through Kbt. 15. § and the Commission notice C/2025/5732 `7082e7bc`, `f2c06774`; TED carries Hungarian notices `1be6242d`.
- EU drone rules (2019/947, 2019/945) apply to civil drones, alongside the aviation law and 4/1998 Korm. rendelet `394781a3`. State drones of the defence, customs and law-enforcement bodies fall under national law instead `3d69eb24`, `8ff5085a` (block F).

## B. The accounts, per segment
### National bodies
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police (national) | Országos Rendőr-főkapitányság (ORFK); Készenléti Rendőrség (KR); Terrorelhárítási Központ (TEK); Nemzeti Nyomozó Iroda; Repülőtéri Rendőr Igazgatóság; Rendőrségi Oktatási és Kiképző Központ; Nemzetközi Oktatási Központ | Yes: ORFK and KR tender drones themselves `c2f45358`, `1be6242d`; KR also buys through DRON23 `0ab14c9c` | `0d6f3ca6` |
| Police (county) | 19 Megyei (Vármegyei) Rendőr-főkapitányság plus the Budapesti Rendőr-főkapitányság (BRFK); under them the local rendőrkapitányság units and border police posts ⚠ (seen only in the live privacy portal) | Yes: BRFK and Komárom-Esztergom VRFK bought through DRON23 `71c565fc`, `0ab14c9c` | `0d6f3ca6` |
| Water police | Dunai Vízirendészeti Rendőrkapitányság and others ⚠ (live privacy portal only) | Unit of BRFK or a county HQ ⚠ | |
| Border guard | No separate force; border police posts sit inside county HQs ⚠; drones used "határrendészeti feladatok során az illegális migráció feltérképezésére" | See police | `c4a37002` |
| Coast guard | None (landlocked) ⚠ | | |
| Customs | Nemzeti Adó- és Vámhivatal (NAV), criminal and enforcement branch flies drones | Yes: NAV bought through DRON23 `0ab14c9c`; drones also donated (block E9) | `a2f9e492` |
| Prisons | Büntetés-végrehajtás Országos Parancsnoksága over "30 bv. intézet, 10 gazdasági társaság" and 3 institutions | ⚠ who buys not read | `f48d0538` |
| Military police | Katonai Rendészeti Központ (as named in the task) ⚠: not on a saved page. The army buys drones through DRON23 (MH Logisztikai Támogató Parancsnokság, MH Transzformációs Parancsnokság) and the Védelmi Beszerzési Ügynökség | Defence buyers | `71c565fc`, `e4031392`, `b8712657` |
| Civil national security | Nemzeti Védelmi Szolgálat (also an operator under 307/2025) | Yes: bought through DRON23 | `e4031392`, `0ab14c9c`, `8ff5085a` |
| Disaster management | BM Országos Katasztrófavédelmi Főigazgatóság (BM OKF): 1 OKF, 20 county directorates (MKI, incl. the capital), 65 disaster management offices (KvK) ⚠ (our reading of the map counts) | Yes: OKF tendered drones itself in 2022 `cc28513b`, `a16cca3b`, and through VBÜ in 2023 `6d4f0921` | `6c9134fd` |
| Ambulance | Országos Mentőszolgálat (OMSZ): one state body, "256 mentőállomásán és 204 ügyeleti ellátóhelyén", "hét regionális mentőszervezet" | One buyer ⚠ | `aa757ca3` |
| National parks | Nemzeti Park Igazgatóság (Hortobágyi, Duna-Dráva seen) | Yes: bought through DRON23 | `0ab14c9c`, `0c11f779` |
| Rail and grid (civil) | MÁV (drone tender 2022, award 2023); MVM Démász and MVM Émász grid companies (DRON23) | Utilities buyers | `a71a2cbe`, `df208458`, `e4031392`, `0c11f779` |
| Airports, ports | Repülőtéri Rendőr Igazgatóság polices the airports `0d6f3ca6`; Budapest Airport (bud.hu answers `403`) and river ports not read ⚠ | ⚠ | |
| Forestry | State forestry companies not read ⚠ | ⚠ | |

### Fire and rescue
- Counts on the BM OKF map, each printed after its label: Megyei Katasztrófavédelmi Igazgatóság 20, Katasztrófavédelmi kirendeltség 65, hivatásos tűzoltó-parancsnokság (HTP, professional fire stations) 106, katasztrófavédelmi őrs (KvŐ, small state posts) 47, önkormányzati tűzoltó-parancsnokság (ÖTP, municipal fire brigades) 60, önkéntes tűzoltó egyesület (ÖTE, volunteer associations) 763 `6c9134fd`. The county pages print the same way (Bács-Kiskun: HTP 6, KvŐ 3, ÖTP 9, ÖTE 40, search result only ⚠).
- The professional fire service is a state body: "A hivatásos tűzoltóságot a katasztrófák elleni védekezésért felelős miniszter alapítja"; it works under the local disaster management office and checks the municipal, facility and volunteer brigades `66eefba7`. About "65 ezer tűzoltói beavatkozást igénylő eset" a year `66eefba7`.
- Municipal fire brigade (ÖTP): "önkormányzati tűzoltóság: tűzoltási és műszaki mentési feladatok elvégzésére létrehozott, elsődleges műveleti körzettel rendelkező önkéntes tűzoltóság" (Ttv.) `55e63059`. Facility brigades (létesítményi tűzoltóság) are set up by companies `55e63059`.
- Volunteer associations: Csongrád-Csanád alone has "22 önkéntes tűzoltó egyesület" `67cfd3cd`; every county directorate keeps a list (Bács-Kiskun, Baranya, Békés pages seen in search only ⚠).
- Volunteer rescue: "Önkéntes mentőszervezet" is a civil body; only one "szakmailag megfelelőnek minősített" by the professional disaster management body may join the response (Kat. tv. 18/A. §) `cd98dd28`. Mountain and water rescue groups (e.g. HUNOR) not read ⚠.

### What counts as an account
- **Accounts now:** ORFK, KR, TEK, the 19 county police HQs and BRFK, Repülőtéri Rendőr Igazgatóság `0d6f3ca6`; BM OKF and its 20 county directorates `6c9134fd`; OMSZ `aa757ca3`; NAV `a2f9e492`; BVOP `f48d0538`; Nemzeti Védelmi Szolgálat `e4031392`; the 60 municipal fire brigades (names on the county pages) `6c9134fd`.
- **Accounts to qualify:** national park directorates `0ab14c9c`; the 25 county-rank towns and the Budapest districts with public-space inspectors (közterület-felügyelet) that plan drones `1bd94078`, `fd4c0911`; rescue organisations qualified by BM OKF `cd98dd28`.
- **Not accounts (central buyers):** DKÜ and Védelmi Beszerzési Ügynökség `71c565fc`, `6d4f0921`.
- **Official lists:** police units `0d6f3ca6`; fire map `6c9134fd`; KSH settlements `fd4c0911` (KSH offers downloads; robots.txt blocks only `/apps/`). The full county lists of ÖTE and ÖTP were not saved ⚠.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police
1. Need and case: the specialist unit (e.g. traffic police, ORFK Közlekedésrendészeti Szakirányító Osztály) asks; the case paper name is not on a saved page ⚠ `c4a37002`. New equipment is formally adopted (rendszeresítés) by the police HQ: "a rendőrség a „DJI Mavic 2 Zoom Camera M2ZE felderítő kamera” rendszeresítéséről döntött" under "A 18/2011. (VI. 30.) BM utasítás" `d5cd91ee`.
2. Plan: every buyer publishes "legkésőbb március 31. napjáig éves összesített közbeszerzési tervet"; "A közbeszerzési terv nyilvános" (Kbt. 42. §) `f2c06774`. The BRFK plan for 2022 is on police.hu but is a scanned PDF (no text) ⚠.
3. Budget: the police budget is a title of the interior ministry chapter of the state budget ⚠ (the parliament budget PDF was a CAPTCHA page, `53f6f624` unusable). The KR 2026 tender is "feltételes" (conditional): "Ajánlatkérő a migrációs feladatokhoz köthető költségvetési forrásigénye tartalmazza jelen közbeszerzési eljáráshoz szükséges fedezetigényt" `1be6242d`.
4. Signing and procedure: below the national threshold, a below-threshold purchase is "nem éri el a mindenkori nemzeti közbeszerzési értékhatárt, de eléri a nettó 3 millió" (net 1 million with EU money), and "A beszerzési eljárás során legalább három ajánlatot kötelező egy időben, írásban bekérni" (ORFK utasítás 28/2021, points 5 c) and 133) `42448ffa`. The rulebook also covers buys over "nettó 100 000 forintot" `42448ffa`. The unit head may run it himself, or ask KR to run it (point 130) `42448ffa`. Who signs at which amount (kötelezettségvállalás) is in a separate ORFK instruction, 47/2013, not saved ⚠.
5. Above it: ORFK or KR run the tender on EKR `1be6242d`, `01aecb26`, or call off DRON23 `0ab14c9c`.
6. Real chains: KR "Pilóta nélküli légijárművek beszerzése (migráció)", 25 drone sets with thermal and day cameras, EU open procedure, tenders due 1 Oct 2026 `1be6242d`; ORFK "Korszerű mobil hőképfelderítő rendszerek", 14 vehicles with a tethered dock and a drone each, tenders due 9 Apr 2026 `c2f45358`.

### Disaster management (fire)
- BM OKF buys centrally: own EU tender 2022 (CPV 34711200, 35613000) `cc28513b`, award `a16cca3b`; with VBÜ in 2023, 25 sets `6d4f0921`; and through an EU-funded project (KEHOP), "huszonhárom, légi felderítési (drón alkalmazási) képességekkel rendelkező mobil egység" `5c6d5e0b`. County directorates train their own pilots (Heves: "nyolc pilótája") `d5c2a849`.
- The drone holder for the state fire service is "a BM Országos Katasztrófavédelmi Főigazgatóság főigazgatója által kijelölt szervezeti egység" (307/2025) `8ff5085a`.
- Municipal brigades and volunteers buy with their own or grant money; no saved example ⚠.

### Towns
- The budget decree is drafted by the jegyző and tabled by "a polgármester február 15-éig" (Áht. 24. §) `b8692477`. Purchases follow the town's own procurement rules below 20,000,000 HUF `7082e7bc` (no town rulebook saved ⚠).
- NAIH answered a town that "drónok beszerzését tervezi" for its "Önkormányzati Rendészet" (public-space inspectors) for flooding, poaching, illegal building and nature sites (NAIH-5255-2/2022) `1bd94078`.

### Shared bodies and cost key
- Associations of towns (társulás) can run tasks jointly `296d57cb`; a fire or drone association was not found ⚠.

### National drone plans (C10)
- Police: 62 drones (2023) `c4a37002`, 129 (2026) `3a627db5`; the 14 tethered-dock vehicles `c2f45358`; KR 25 more drones `1be6242d`. No police plan for docks or DFR found ⚠.
- Strategy: "Magyarország Drón Stratégiája 2023-2030" (Jun 2023), a draft on the Neumann János Nonprofit Kft. site; Firecrawl read the first 15 of 130 pages; adoption by the government not confirmed ⚠ `15988a8e`.
- Interior ministry: yearly "Belügyi Drón Kupa" since 2024, run by the Belügyi Tudományos Tanács with Széchenyi István Egyetem and "Cloud for Intelligent Airplace Zrt." `c17b3ed9`, `e18f222e`; 28 teams in 2026 ("huszonnyolc csapat") `caea9e22`.

### Champions and where they speak (C11)
- Police: "Jámbor István r. ezredes, az Országos Rendőr-főkapitányság Közlekedésrendészeti Szakirányító Osztály vezetője" (press briefing, 4 Aug 2023) `c4a37002`; the KR air police service (Légirendészeti Szolgálat) ⚠ (named only in a page not saved).
- Fire: "Vaskó László tűzoltó alezredes (Szabolcs-Szatmár Vármegyei Katasztrófavédelmi Igazgatóság)", best pilot of the 2024 cup `c17b3ed9`; somogyi fire pilots Bodó Bence and Csima Tamás `bbb432c9`.
- Where they speak: the Belügyi Drón Kupa `c17b3ed9`, `caea9e22`; the conference "Drónok szerepe az önkormányzati feladatellátásban" (BM, Neumann Kft., Magyarországi Drón Koalíció) `8c009f5b`; the army's Drone Day (HM, 2023) `a69f0696`.

## D. How the money flows
1. **Sources:** state bodies are paid from the state budget (the 2026 budget is 2025. évi LXIX. törvény) `afa038a8`; towns from their own budget decree `b8692477`; EU funds: KEHOP for disaster drones (total cost "kétmilliárd 892 millió 546 ezer forint") `5c6d5e0b`; the police site has pages for "belügyi alapok" (ISF/BMVI) ⚠ (not saved).
2. **Calendar:** town budgets tabled by 15 Feb `b8692477`; procurement plans by 31 Mar `f2c06774`; the state budget law for 2026 was passed in 2025 `afa038a8` (month ⚠).
3. **Budget line:** not read ⚠.
4. **Grants and outside money:** KEHOP-1.1.0-15-2016-00003 `5c6d5e0b`. The ORFK rule sets a lower band (net 1 million) when "uniós forrásból" `42448ffa`. Volunteer rescue groups get "pályázati úton" money from the state (Kat. tv.) `cd98dd28`.
5. **Donations and free models:** BAT Hungary gave NAV drone accessories ("drón-akkumulátorokat, töltésbiztosító energiaforrást és beépíthető drónhordozó eszközöket") with translators worth about 16 million HUF in total (Jun 2025), after earlier drones `a2f9e492`. No vendor-funded dock found ⚠.
6. **Where published:** budget law on njt `afa038a8`; procurement plans on each buyer's site `f2c06774`; EU project pages on katasztrofavedelem.hu `5c6d5e0b`.

## E. Buying routes and money bands
1. **Law:** 2015. évi CXLIII. törvény a közbeszerzésekről (Kbt.) `f2c06774`; national thresholds yearly in the budget law (Kbt. 15. § (1) b): "a központi költségvetésről szóló törvényben meghatározott közbeszerzési és koncessziós beszerzési értékhatárok (a továbbiakban: nemzeti értékhatárok)" `f2c06774`; 2026: 2025. évi LXIX. törvény 75. § `afa038a8`, `7082e7bc`. Central purchasing: 168/2004. (V. 25.) Korm. rendelet `94fa41ad`.
2. **Small-purchase limit:** below 20,000,000 HUF net (supplies, services) the Kbt. does not apply; bodies follow their own rules: police three written offers from 3 million HUF net ("nettó 3 millió") `42448ffa`; interior ministry "egymillió-ötszázezer forintot, annak teljesítésére legalább három, egymástól független potenciális gazdasági szereplőtől" `27e540e1`. Another ministry rulebook (4/2026 KBM utasítás) was saved for comparison `cac532bf` ⚠ (its limits not yet read).
3. **Bands (2026, net of VAT):**

   | Band | Supplies and services | Works | Procedure | Proof |
   | --- | --- | --- | --- | --- |
   | Below national threshold | under 20,000,000 HUF | under 60,000,000 HUF | Own rules (three offers) | `7082e7bc`, `42448ffa` |
   | National (Kbt. Third Part) | 20,000,000 HUF to EU threshold | 60,000,000 HUF up | Free-form procedure (Kbt. 117. §) or national open or negotiated procedures; works under "háromszázmillió forintot" a special route (Kbt. 115. §) | `f2c06774`, `7082e7bc` |
   | EU, ministries and central buyers | 140,000 EUR = 55,412,840 HUF | 5,404,000 EUR = 2,138,935,624 HUF | EU procedure, TED | `7082e7bc` |
   | EU, other buyers | 216,000 EUR = 85,494,096 HUF | as above | EU procedure, TED | `7082e7bc` |
   | Small lots in an EU buy | under 80,000 EUR = 31,664,480 HUF | under 1,000,000 EUR | National rules (Kbt. 19. § (4)) | `7082e7bc` |

4. **Utilities and defence:** utilities' national thresholds "árubeszerzés esetében 50 000 000 forint" and EU 432,000 EUR (170,988,192 HUF) `7082e7bc`. Defence and security buys fall outside the Kbt. ("a külön törvényben meghatározott védelmi és biztonsági tárgyú beszerzésekre", Kbt. 9. §) `f2c06774`; the Védelmi Beszerzési Ügynökség bought drones for BM OKF `6d4f0921`.
5. **Frameworks and central buyers:**
   - **DKÜ DRON23**, a dynamic purchasing system for drones under the IT central-purchasing decree (2/2019. (VII. 12.) MK. rendelet) `71c565fc`. Quarterly award notices list the call-offs: 817,215,900 HUF (to 31 Mar 2025, MyActionCam, buyers BRFK and the army logistics command) `71c565fc`; 68,863,754 HUF (Q3 2025: DUPLITEC, Delta Systems; NVSZ, MVM Démász and others) `e4031392`; 49,158,919 HUF (Q1 2026: MyActionCam, iSpace Center, DUPLITEC, ETIAM; KR, NVSZ, HM, Komárom-Esztergom VRFK, NAV, Hortobágyi NPI) `0ab14c9c`; 13,101,320 HUF (Q3 2026) `0c11f779`. Whether DRON23 covers docks: not on a saved page ⚠ (the call notice `e052353b` holds only the title).
   - **Védelmi Beszerzési Ügynökség:** "Pilóta nélküli légijárművek 2.", 25 sets, six winners (R+R Periféria, FERCOM SYSTEMS, Rotors & Cams, DUPLITEC, MILTECH, PlantaDrone), 224,950,000 HUF, concluded 5 Dec 2023 `6d4f0921`; earlier VBÜ drone notices 2021 to 2022 `b8712657`, `42565d2e`.
   - A dynamic purchasing system is allowed for "gyakran felmerülő közbeszerzései" (Kbt. 106. §); frameworks under Kbt. 104. § `f2c06774`.
6. **Joint buying:** KR may run purchases for other police units (ORFK rule, point 130) `42448ffa`.
7. **Rental and drone-as-a-service:** not found ⚠. Lt. lets state bodies use "bérelt, lízingelt légijárművek" under an international agreement (fee rule only) `3d69eb24`.
8. **Innovation procurement:** not found ⚠.
9. **Donations:** NAV accepted drones and accessories from BAT Hungary `a2f9e492`; who decides is not stated ⚠.
10. **Urgency and single supplier:** the ORFK rule allows inviting one supplier when the item would qualify for a negotiated procedure without notice (point 133/A) `42448ffa`.
11. **Changes in the last 24 months:** EU thresholds from 1 Jan 2026; national ones unchanged `7082e7bc`. No pending bill found ⚠.
12. **Complaints:** Közbeszerzési Döntőbizottság ("a Közbeszerzési Döntőbizottsághoz benyújtott jogorvoslati kérelemnek") `f2c06774`; its decisions are on kozbeszerzes.hu, not searched ⚠. All tenders run on EKR: "elektronikus közbeszerzési rendszer: a közbeszerzésekért felelős miniszter által üzemeltetett központi közbeszerzési nyilvántartás" `f2c06774`.

## F. Permissions to fly drones and docks
1. **State aircraft:** "pilóta nélküli állami légijármű: honvédelmi, nemzetbiztonsági, vám, rendvédelmi vagy rendvédelmi feladatot ellátó szervek céljára szolgáló" (Lt. 71. § 42.) `3d69eb24`. Operators named in 307/2025 include the police, the civil national security services, the Nemzeti Védelmi Szolgálat, the professional disaster management bodies and the prison service `8ff5085a`. "Az állami célú légiközlekedéssel összefüggő hatósági feladatokat katonai légügyi hatóság látja el" `3d69eb24`. 307/2025 is in force in its version of 1 Oct 2026 `8ff5085a`.
2. **Registration:** state drone operators in categories A1 and A2 (up to 4 kg) are entered in the authority's "Nyilvántartás"; F category drones are kept on the operator's own list `8ff5085a`. Civil: "Súlyhatártól (maximális felszálló tömegtől) függetlenül minden pilóta nélküli légijárművedet nyilvántartásba kell venni" `394781a3`; the law: "akkor veheti igénybe a magyar légteret, ha a légiközlekedési hatóság nyilvántartásba vette" `3d69eb24`. Neither register is public ⚠.
3. **Operator approval and training:** state crews need training and a medical rating issued by the authority (307/2025, 62. § and after) `8ff5085a`. A dealer says MyActionCam trained "több száz “állami drónkezelőt”" with the military authority's approval (vendor claim) `3106ea8e`.
4. **BVLOS and docks:** 307/2025 defines "BVLOS: látótávolságon kívüli, nem VLOS-ben történő üzemeltetés" and lets an A1 drone fly VLOS or BVLOS in restricted airspace if it is "alkalmas BVLOS-ben történő üzemelésre" `8ff5085a`. No word for dock, hangar or drone-in-a-box in the decree ⚠ `8ff5085a`. The only dock word in a public document is ORFK's "vezetékes dokkoló" (tethered dock) `c2f45358`.
5. **Airspace:** civil "Eseti légtér engedélyek" (one-off airspace permits) come from the Közlekedési Hatóság's drone unit `021f591f`; the airspace decree is 4/1998. (I. 16.) Korm. rendelet `cab8e688`. HungaroControl runs the MyDroneSpace site and app ("honlap és mobilalkalmazás"), whose data police and the aviation authority may read (Lt.) `3d69eb24`, `394781a3`.
6. **Camera and privacy:** each police drone flight is published on the police privacy portal (body, data officer, legal basis, purpose, area, planned start and end time "év, hó, nap, óra, perc pontosságú", "j) a légijármű kategóriája"), under ORFK utasítás 15/2022. (IV. 7.) `8f3b79ae`. Municipal drones: NAIH says they are not state aircraft and need a data-protection basis of their own `1bd94078`.
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** Közlekedési Hatóság, Pilóta Nélküli Légijármű Osztály `021f591f`.
9. **Public records:** the police flight list (adatvedelem.police.hu/dron; our save holds only the page frame, block J) `8f3b79ae`; TED and EKR notices `c2f45358`. The military authority's final decisions are not public `3d69eb24`.
10. **Dock permit time:** unknown ⚠. The military authority has 90 days to approve a firm that designs, builds or maintains state drones ("Az ügyintézési határidő 90 nap") `3d69eb24`; the time for registering a state drone is not on a saved page ⚠.
11. **Policy on Chinese drones (DJI): none found.**
    - ORFK (Jun 2026): "a DJI gyártó különböző termékcsaládjait (Matrice, Mavic, Mini) használja" `2821fed9`.
    - Police adopted the "DJI Mavic 2 Zoom Camera M2ZE felderítő kamera" (2020) `d5cd91ee`.
    - Draft drone strategy (2023): China the "abszolút vezető világhatalomnak (pl.: DJI, Yuneec)", no restriction proposed in the pages read `15988a8e`.
    - Hungarian drone media report the US moves against DJI only as foreign news `71ce2d1d`.
    - Not reached: parliament questions and answers (CAPTCHA), any statement by the interior or defence ministry ⚠. **So a DJI lead is possible in Hungary today.**

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | njt.jog.gov.hu (laws, instructions, town decrees) | Igazságügyi Minisztérium ⚠ | Consolidated national law and ministry instructions | Free | Allows `/jogszabaly/*`; blocks `/search/*` | Plain HTML per act, full text | `8ff5085a`, `42448ffa` | Proof pages | None |
| 1 | Accounts | police.hu; katasztrofavedelem.hu; ksh.hu; mentok.hu; bv.gov.hu | ORFK; BM OKF; KSH; OMSZ; BVOP | Units, fire map, settlements, ambulance, prisons | Free | police.hu Drupal default; katasztrofavedelem.hu allows all; ksh.hu blocks `/apps/`; mentok.hu blocks `/*.pdf$` and uploads; bv.gov.hu crawl-delay 10 | KSH downloads | `0d6f3ca6`, `6c9134fd`, `fd4c0911`, `aa757ca3`, `f48d0538` | Universe import | None |
| 2 | Decisions | Town council papers (e.g. jozsefvaros.hu) | Önkormányzatok | Előterjesztés, határozat | Free | Not checked ⚠ | PDF | none with drones | Saved search ⚠ | None |
| 3 | Tenders | TED, buyer country HUN | EU Publications Office | EU notices, DRON23 awards | Free | Blocks dashboard, login, `/web/`, `/documents/` | Search API | `c2f45358`, `1be6242d`, `71c565fc` | Tender connector | None |
| 3 | Tenders | ekr.gov.hu (EKR) | Miniszterelnökség ⚠ | All Hungarian procedures; notice PDFs by API | Free; documents may need a login ⚠ | `Disallow: /` except news and help pages | Public notice PDF download (`/api/publikus/kozbeszerzesi-hirdetmenyek/<id>/dokumentum-letoltes`) | `01aecb26` | Tender connector ⚠ | ⚠ |
| 3 | Thresholds, complaints | kozbeszerzes.hu (Közbeszerzési Hatóság, KÉ, Döntőbizottság) | Közbeszerzési Hatóság | Thresholds, notices, review decisions | Free | Blocks `/ertesito/` and notice database paths | PDF | `7082e7bc` | Saved search ⚠ | None |
| 4 | Budget | njt.jog.gov.hu (budget law); parlament.hu (chapters) | Országgyűlés | State budget, chapter papers | Free | parlament.hu robots.txt itself answers a CAPTCHA page | PDF | `afa038a8`; `53f6f624` (CAPTCHA, unusable) | Proof pages | Manual for parlament.hu |
| 5 | Grants | katasztrofavedelem.hu (KEHOP); police.hu (belügyi alapok) | BM OKF; ORFK | EU projects | Free | As row 1 | None | `5c6d5e0b` | Saved search | None |
| 6 | Permission | kozlekedesihatosag.kormany.hu; mydronespace.hu; hungarocontrol.hu | Közlekedési Hatóság; HungaroControl | Civil drone permits, registration, airspace | Free | kormany.hu blocks `/publicapi` and the document store; mydronespace and hungarocontrol allow all | None | `021f591f`, `394781a3` | Proof pages | None |
| 7 | Privacy | adatvedelem.police.hu/dron; naih.hu | ORFK; NAIH | Per-flight police drone list; NAIH opinions | Free | adatvedelem.police.hu allows all; naih.hu Joomla default | PDF per opinion; the flight list is a script page | `8f3b79ae`, `1bd94078`; `bbc9134e` (frame only) | Manual or Firecrawl ⚠ | None |
| 8 | Parliament | parlament.hu (írásbeli kérdések, naplók) | Országgyűlés | Questions, answers, budget chapters | Free | CAPTCHA on every plain request | PDF | none read | Manual | Firecrawl or paste |
| 9 | Training | katasztrofavedelem.hu county news; vizsgakozpont.hu (KAV exams) ⚠ | BM OKF; KAV | Pilot training | Free | As row 1 | None | `d5c2a849` | Lead only | None |
| 10 | Events | katasztrofavedelem.hu (Belügyi Drón Kupa); neum.hu; honvedelem.hu | BM OKF; Neumann Kft.; HM | Drone cup, municipal drone conference, Drone Day | Free | neum.hu `403` to curl; honvedelem.hu no robots file (`404`) | None | `c17b3ed9`, `caea9e22`, `8c009f5b`, `a69f0696` | Event pages | None |
| 11 | News | vezess.hu; hvg.hu; kti.hu; sonline.hu; police.hu news; Google News | Media; KTI | Police drone counts and prices | Free | vezess WordPress default; hvg blocks a few paths; sonline blocks search, allows RSS; kti.hu no answer; index.hu forbids anthropic-ai; telex.hu names only Meta bots; news.google.com forbids anthropic-ai, ClaudeBot, Claude-Web | Google News RSS | `2821fed9`, `3a627db5`, `2e171cd8`, `c4a37002` | Saved search; Google News | None |
| 12 | Dealers | dron.hrp.hu; myactioncam.hu; idroneproject.hu; ordron.hu; dronshop.hu | HRP; MyActionCam; iDroneProject; ŐrDrón | DJI Dock offers, public-sector claims | Free | dron.hrp.hu and myactioncam allow all; idroneproject allows all incl. ClaudeBot; ordron no answer | None | `3106ea8e`, `b70bc1b9`, `99c42d96`, `67e6dde6`, `cfbe3801` | Lead only | None |
| 13 | Competitors | none found in Hungary ⚠ | | | | | | none | | |
| 14 | Job ads | not searched ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | not checked ⚠ | Wayback API | none used | Fallback in the collectors | None |

Other hosts: net.jogtar.hu forbids anthropic-ai, Claude-Agent, Claude-Code, Claude-User, Claude-Web and ClaudeBot (not used); magyarkozlony.hu allows all; app.mercell.com allows all (a tender list, lead only); portfolio.hu allows all; tek.gov.hu, kef.gov.hu and dku.hu gave no answer; bud.hu `403`.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Hungarian pages only.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Hungarian list and `HU` is not in `COUNTRY_LANGUAGE`, so Hungary falls back to the English words (drone, UAV, dock, DFR...). Hungarian pages write drón, not drone, so the app sorted almost every saved Hungarian drone page as noise (e.g. the police drone counts `c4a37002`, the drone cup `c17b3ed9`). A Hungarian list is needed before any Phase 1 sweep.

1. **Drone:** drón, drónok, drónt, drónnal `c4a37002`; pilóta nélküli légijármű `c4a37002`; "pilóta nélküli állami légijármű" `8ff5085a`; pilóta nélküli légi jármű `2821fed9`; drónpilóta `d5c2a849`; drónflotta `3a627db5`; drónplatform `c2f45358`; UAS (in 307/2025) ⚠.
2. **Dock:** "vezetékes dokkoló" `c2f45358`; "dokkolóállomás" `67e6dde6`; "dokkoló állomás", "autonóm drónfészek" `99c42d96`; "drón-a-dobozból" `cfbe3801`; DJI Dock `b70bc1b9`. ⚠ Not seen on an official page: drónállomás, drónhangár, drónbázis.
3. **DFR:** "első reagáló eszközként" `2e171cd8` (about other countries).
4. **DJI as written:** "DJI Mavic 2 Zoom Camera M2ZE" `d5cd91ee`; "DJI gyártó", Matrice, Mavic, Mini `2821fed9`; "DJI Dock 3 + Matrice 4TD" `67e6dde6`; Matrice 4D, 4TD `cfbe3801`.
5. **Competitors and dock players:** none seen in Hungary ⚠. DRON23 and VBÜ winners (dealers, not makers): MyActionCam, DUPLITEC, Delta Systems, iSpace Center, ETIAM `71c565fc`, `e4031392`, `0ab14c9c`; R+R Periféria, FERCOM SYSTEMS, Rotors & Cams, MILTECH, PlantaDrone `6d4f0921`.
6. **Agencies:** Országos Rendőr-főkapitányság, Készenléti Rendőrség, Terrorelhárítási Központ, Repülőtéri Rendőr Igazgatóság `0d6f3ca6`; Megyei Rendőr-főkapitányság `0d6f3ca6`; Vármegyei Rendőr-főkapitányság `0ab14c9c`; Katasztrófavédelmi Igazgatóság, katasztrófavédelmi kirendeltség, katasztrófavédelmi őrs, hivatásos tűzoltó-parancsnokság, önkormányzati tűzoltó-parancsnokság, önkéntes tűzoltó egyesület `6c9134fd`; mentőállomás `aa757ca3`; bv. intézet `f48d0538`; Nemzeti Adó- és Vámhivatal `a2f9e492`; közterület-felügyelet, Önkormányzati Rendészet `1bd94078`; képviselő-testület `b8692477`.
7. **Procurement:** közbeszerzés, nemzeti értékhatár, uniós értékhatár `7082e7bc`; közbeszerzési terv `f2c06774`; dinamikus beszerzési rendszer, eredménytájékoztató `71c565fc`; feltételes közbeszerzési eljárás `1be6242d`; nyílt eljárás `01aecb26`; hirdetmény nélküli tárgyalásos eljárás, keretmegállapodás `f2c06774`; értékhatár alatti beszerzés `42448ffa`; központosított közbeszerzés `94fa41ad`; Beszerzési Szabályzat `27e540e1`.
8. **Decision and budget:** rendszeresítés `d5cd91ee`; költségvetési rendelet `b8692477`; központi költségvetés `afa038a8`; kötelezettségvállalás `42448ffa`; fedezet `1be6242d`.
9. **Permission:** nyilvántartásba vétel `394781a3`; Eseti légtér engedély `021f591f`; katonai légügyi hatóság `3d69eb24`; BVLOS, VLOS `8ff5085a`; légtér `cab8e688`.
10. **Counter-drone (keep apart, not DFR):** dróndetektáló rendszer `c2f45358`; drónelhárítás ⚠ (seen only in a search result).
11. **Events:** Belügyi Drón Kupát `c17b3ed9`; Belügyi Drónkupát `caea9e22`; konferencia, műhelymegbeszélés `8c009f5b`; Drone Day `a69f0696`.

Suggested Hungarian list (owner to approve): drone: drón, drónok, "pilóta nélküli légijármű", "pilóta nélküli állami légijármű"; dock: dokkoló, dokkolóállomás, "dokkoló állomás", drónfészek, "DJI Dock"; DFR: "első reagáló"; agency: rendőrség, rendőr-főkapitányság, katasztrófavédelem, tűzoltóság, mentőszolgálat ⚠.

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Rendőrség (national) | 62 drones (Aug 2023); in the first half of 2023 "közel 2400 esetben", "1136 óra repülési időt" | No dock | Official (police.hu) | `c4a37002` |
   | Rendőrség (national) | 129 drones (2026); 97 bought 2022 to 2026 for 143,469,716 HUF; DJI Matrice, Mavic, Mini | DJI, no dock | ORFK answer quoted by press | `2821fed9`, `3a627db5`, `2e171cd8` |
   | ORFK | 14 vehicles, each with a tethered dock and an A/1 drone, plus drone detection (tender Feb to Apr 2026) | **Tethered dock** ("vezetékes dokkoló"), maker not known ⚠ | Official (TED) | `c2f45358`, `6b68bbeb` |
   | Készenléti Rendőrség | 25 drone sets for migration work, conditional tender, due 1 Oct 2026 | No dock | Official (TED, EKR) | `1be6242d`, `01aecb26` |
   | BRFK, KR, Komárom-Esztergom VRFK | Call-offs from DRON23 (2025 to 2026) | ⚠ makes | Official (TED) | `71c565fc`, `0ab14c9c` |
   | BM OKF | EU drone tender 2022; 25 sets through VBÜ (2023); 23 KEHOP drone units | No dock | Official | `cc28513b`, `6d4f0921`, `5c6d5e0b` |
   | Heves fire directorate | Eight pilots training weekly (2024); forest-fire drone day (2025) | No dock | Official | `d5c2a849`, `992b7b64` |
   | NAV | Donated drones and accessories from BAT Hungary (2025) | No dock | Official (NAV) | `a2f9e492` |
   | A town's Önkormányzati Rendészet | Planned drone purchase (NAIH opinion, 2022, town not named) | No dock | Official (NAIH) | `1bd94078` |
   | MÁV; MVM Démász, MVM Émász (civil) | Drone tender (2022 to 2023); DRON23 call-offs | ⚠ | Official (TED) | `a71a2cbe`, `df208458`, `e4031392`, `0c11f779` |

   **No DJI Dock or competitor dock at any public body was found** ⚠.
2. **DJI dealers and integrators:** MyActionCam Magyarország Kft. won DRON23 call-offs worth 817,215,900 HUF in Q1 2025 alone `71c565fc` and sells DJI Dock `99c42d96`; dron.hrp.hu calls itself "Magyarország legnagyobb DJI disztribútora" `b70bc1b9`; iDroneProject is a "Hivatalos DJI Enterprise viszonteladó" offering DJI Dock 3 security patrols `67e6dde6`; ŐrDrón sells Dock 3 systems `cfbe3801`.
3. **Competitors and dock networks:** none active in Hungary found ⚠. The tethered-dock vehicle maker for ORFK is the first unknown `c2f45358`.
4. **Bodies, events, media:** Belügyi Drón Kupa (Oct 2024, Sep 2025, Sep 2026) `c17b3ed9`, `e18f222e`, `caea9e22`; municipal drone conference `8c009f5b`; HM Drone Day `a69f0696`; media: Vezess `2821fed9`, KTI Közlekedésbiztonság `2e171cd8`, sonline `bbb432c9`; strategy draft `15988a8e`.
5. **Parliament:** not read (CAPTCHA) ⚠.
6. **Price benchmarks** (police purchases; VAT not stated ⚠): average per drone 1,009,351 HUF (2022), 1,852,034 (2023), 1,635,416 (2024), 1,172,045 (2025), 2,282,925 (2026) `2821fed9`. VBÜ for BM OKF: 224,950,000 HUF for 25 sets (about 9 million HUF each, our arithmetic ⚠) `6d4f0921`. Dealer list price for a DJI Dock 2 with Matrice 3D: 5,400,000 Ft (search result only, not saved) ⚠. No public dock price found ⚠.
7. **Dealer channel:** DRON23 is the channel: dealers (MyActionCam, DUPLITEC, iSpace Center, ETIAM, Delta Systems) win call-offs by quarter `71c565fc`, `0ab14c9c`, `e4031392`. Which products and prices: not on the award notices ⚠.

## J. Gaps and owner decisions
1. **The ORFK tethered-dock vehicles** `c2f45358`: who won, which dock and drone maker. Read the EKR procedure documents (may need an EKR login ⚠) or the award notice on TED when it appears.
2. **DRON23 scope:** does DKÜ's drone system list docks? The call notice on TED holds only a title `e052353b`; the full call is on EKR (bot check page on plain fetch, `Disallow: /`) ⚠.
3. **parlament.hu** answers with a CAPTCHA: paste written questions and answers on police and fire drones by hand, or let Firecrawl fetch them? (the budget chapter PDF came back as the CAPTCHA page, `53f6f624`).
4. **The police flight list** (adatvedelem.police.hu/dron) is a script page; our save kept only the frame `bbc9134e`. It lists every police drone flight with area, time and category; decide whether to read it through Firecrawl or by hand, and whether it can be a feed.
5. **Approve a Hungarian word list** (block H) and `HU: "hu"`; today every Hungarian drone page sorts as noise.
6. **Gaps (not reached):** the Katonai Rendészeti Központ; TEK's drone use; airports (Budapest Airport) and river ports; state forestry companies; mountain and water rescue groups; ÖTE and ÖTP name lists per county; the ORFK signing instruction 47/2013; the drone strategy's status; ISF/BMVI police projects; Közbeszerzési Döntőbizottság decisions; job ads; the KR Légirendészeti Szolgálat.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `bbc9134e` adatvedelem.police.hu/dron, frame only (303 characters), see J4.
- `53f6f624` parlament.hu budget chapter, a CAPTCHA page.
- `4cd2a7a1` MyActionCam DJI Dock 2 product page: specifications only, the price was not in the saved text.
- `dffa2536` Police Act (1994. évi XXXIV. törvény), read for context only.
- `c9723a21` Józsefváros council paper on public safety (Oct 2025): no drone text.
- Every HU page's text was checked against its address: no mix-up found.

## Full page ids
Every id in this file, in full (sorted):
```
01aecb26-e4e1-4f78-9bec-1909cb99e0a3 021f591f-a1a2-42fb-ae95-55150120998b
0ab14c9c-7a87-46d2-8249-e16dc96d046f 0c11f779-b9db-4d98-b177-e81700c8474a
0d6f3ca6-c12c-4a4d-860b-053c900e48c4 15988a8e-246d-499d-a46f-f4de0c1adf75
1bd94078-a2c4-4853-a414-4039195ca47b 1be6242d-dc89-4b19-afdb-feaa2cbacb8f
27e540e1-7386-4077-8652-e38967fea8e8 2821fed9-cafb-43d4-9ee3-bf213dc65e95
296d57cb-ce40-4259-8644-87302ca51c9b 2e171cd8-892b-4589-a027-5b527afb062a
3106ea8e-fc49-42b7-a006-641439788d09 394781a3-9cb9-4c2a-82f4-5d577e07b90d
3a627db5-3195-4420-8729-a86518c9336a 3d69eb24-40cd-408e-95a4-173ea82c514f
42448ffa-f1ed-4776-a239-e510fbf10865 42565d2e-9adb-4df2-955a-0e2ff7f46ac8
4cd2a7a1-f624-4818-b318-1c56f363d29c 53f6f624-3aba-4949-a18e-c287008b69f6
55e63059-819c-473a-bcfc-0e5715330afc 5c6d5e0b-f914-4c67-895d-4fc9823c1b14
66eefba7-8378-4e77-84e1-a2bcdcbffe60 67cfd3cd-8d24-4b06-81c0-64d9148f52e7
67e6dde6-d72b-4d6d-bd91-437dba7b1424 6b68bbeb-7b2c-42f2-b271-fcb3aed4d4fc
6c9134fd-4e48-4f47-8d77-1c430b9b8b01 6d4f0921-43bb-4327-b777-2c8aec7df1e3
7082e7bc-4bc8-4190-9d1b-43b54639705b 71c565fc-0c0c-42c6-b215-4505b793b473
71ce2d1d-e03c-4b9e-b1d2-21fb25cd9fb9 8c009f5b-eeb9-4e6b-b6d0-505fb4917a5d
8f3b79ae-5c8a-477b-b8a2-4e62263a7546 8ff5085a-5071-4d05-96ba-c6695f486a8e
94fa41ad-75eb-4ace-92aa-33f64cc9994b 992b7b64-5bfb-4f38-8a8f-5398975df023
99c42d96-d7a2-4a5d-a558-bc2ac777fbde a16cca3b-140e-4594-9ad1-fc35a958920e
a2f9e492-c1a8-4b15-8a32-b1838dd4252f a69f0696-48ac-4992-8264-e43064867aea
a71a2cbe-e7e0-451c-ab4b-61fc253ea102 aa757ca3-9ca3-4296-8a43-ba491129d527
afa038a8-b8bb-4da7-9278-018743e71583 b70bc1b9-7213-4c3d-a186-9e73e74414cb
b8692477-2f15-4c4f-a04b-ba8cf1e4089c b8712657-95b7-4433-aa5b-1e1fea532851
bbb432c9-aed7-4fee-83c9-af8457d550e0 bbc9134e-25ea-4d09-99e7-f9bc496d9901
c17b3ed9-d962-443a-bf1e-379d09306b34 c2f45358-e9db-4d9f-a499-b8a244cb5792
c4a37002-e95d-4cb0-a3fa-80fdef58ef87 c9723a21-45dc-4421-8f5b-90bb2be28f67
cab8e688-5dd2-42b1-aa8c-637a3dfd2981 cac532bf-c6e0-441d-9aa4-2936a00e093b
caea9e22-f85c-4450-99f1-47aaebb15831 cc28513b-4c14-48d4-b2fa-2428873dccfc
cd98dd28-05bd-405a-835d-8e621c739618 cfbe3801-2cf3-4fcd-9b71-945d6f503031
d5c2a849-f62f-4fac-9da2-fe392e20837d d5cd91ee-4c63-454e-9d02-ece445182c8d
df208458-1fca-432e-9120-736f02cccdd2 dffa2536-a8b6-48cd-9d46-57f2b129baf2
e052353b-77a7-45d0-9b00-c1feb0e88dc0 e18f222e-81a2-4f79-b35e-6672c4867449
e4031392-71dc-423a-8851-9a3126dd84c4 f2c06774-aaa8-47fd-a7f9-db82f85aa612
f48d0538-82f4-47fe-88f0-e262c17e528d fd4c0911-55fe-415d-85d7-ef8237a455a2
```
