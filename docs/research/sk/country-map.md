# Slovakia: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show SK <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are EUR as printed. Slovak pages write thousands with spaces (751 946 eur) and decimals with a comma; this file writes 751,946 EUR. VAT (DPH) is stated only where the page states it. Laws are cited from the official consolidated PDFs of Slov-Lex (static.slov-lex.sk, "Časová verzia predpisu účinná od ... do ..."), the static version of the Ministry of Justice law portal; www.slov-lex.sk itself is a JavaScript app with no text for plain fetches. Long laws were saved for their first pages only; the page count is given where it matters.

## Summary
- **Only demonstrations of DJI docks, no dock in service.** In May 2024 the DJI importer TELINK and the "Odbor akvizícií a inovácií Prezídia Policajného zboru MV SR" showed "dronom v boxe DJI Dock 2" to fire brigade (HaZZ) and mountain rescue (HZS) pilots in the mountains `7a696491`, `54b7b574`. No public body owns a dock on any saved page ⚠. No competitor dock (Skydio, Nokia, Citymesh and others) was found ⚠.
- **The interior ministry buys every police and fire drone, and it buys DJI.** "Ministerstvo vnútra má v súčasnosti k dispozícii viac ako 200 dronov a viac ako 300 vyškolených operátorov" (20 Apr 2026) `1995fb42`. HaZZ drones are "štátne bezpilotné lietadlo", for example a "dron DJI MAVIC 2 Zoom" (2023) `621aaa19`; mountain rescue bought "4 nové drony DJI M 30T" and a "DJI MATRICE 350 RTK" with EU money (2023) `c6e77312`.
- **The ministry runs a standing buying route for drones:** a dynamic purchasing system "DNS pre bezpilotné lietadlá, príslušenstvo, náhradné diely a pozáručný servis" (from 27 Jun 2024) `86aa7599`, with call-offs won by 3MON and 3gon Slovakia `73439af4`, Teamsales `ee49968c`, BMSEC `b95c6a0d` and EXIMA `f3dee30d`. Larger buys go to open tenders: TELINK won the 751,946 EUR MUSAR drone contract (Dec 2023) `985ce209`; GEOTECH Bratislava and Xtreme.sk won the 548,882.44 EUR drone tender (Jul 2024) `0974fa86`.
- **No procurement law below 50,000 EUR.** "Tento zákon sa nevzťahuje na zákazku, ktorej predpokladaná hodnota je nižšia ako 50 000 eur" (§ 1 (14) zákon 343/2015, version in force 2 Aug 2026) `5829ca9a`; until 31 Jul 2024 a "zákazka s nízkou hodnotou" started at 10,000 EUR `33431cad`. A DJI Dock 4 set lists at 32,240 EUR with DPH (Xtreme.sk, Oct 2026) `e80f7376`, so one dock fits under the floor.
- **Police, fire, mountain rescue and prison drones are state aircraft or state-interest flights.** The aviation law covers "letov lietadiel v colných službách, vo vojenských službách a v policajných službách a lietadiel vykonávajúcich lety v štátnom záujme" (§ 1 (3)) and the interior ministry "zabezpečuje a povoľuje prevádzku lietadiel v policajných službách" (§ 48a (7)) `a3983119`. Mountain rescue flies "bezpilotné lietadlo na vykonanie letu v štátnom záujme" (§ 4 h) zákon 544/2002) `a3a522ca`; prison guards may record "prostredníctvom bezpilotného lietadla" (§ 13d zákon 4/2001) `d7d491cc`. No rule names a dock ⚠.
- **No policy against Chinese drones was found** on any saved page ⚠. The ministers talk of making drones in Slovakia (Apr 2026) `199fdf07`, but no rule on drone origin; the state keeps buying DJI `621aaa19`, `c6e77312`.
- **Recommendation: treat Slovakia as one buyer, the interior ministry (MV SR), and its drone DNS as the door.** Police, HaZZ and mountain rescue drones are all bought centrally by MV SR `86aa7599`, `985ce209`, the importer has already shown a DJI Dock to their pilots `7a696491`, and a dock set fits under the 50,000 EUR floor `5829ca9a`, `e80f7376`. The champion is the ministry's drone unit, now the "Oddelenie pokročilých technológií a bezpilotných systémov" `63d0bd68`. Towns (Nitra city police) are a small second market `edf4216e`.

## A. Country basics
### A1. Languages
- "Štátnym jazykom na území Slovenskej republiky je slovenský jazyk" (§ 1 zákon 270/1995) `5f24ad9d`. Members of the police and HaZZ must use the state language in official dealings (§ 3) `5f24ad9d`.
- A minority language may be used in official dealings where the minority makes up "najmenej 15 % obyvateľov" by two censuses in a row (§ 2 zákon 184/1999) `71bd4ee1`. Which towns (mostly Hungarian in the south) is in a government decree, not saved ⚠.
- For search: Slovak, plus Hungarian for some southern towns ⚠ (our judgement). Czech pages matter too: the DJI importer TELINK writes in Czech `7a696491`.

### A2. Levels of government
| Level | Slovak word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | štát, ministerstvá | 1 | Yes: police, HaZZ, mountain rescue, customs, prisons are state bodies | `faff6615`, `a3a522ca`, `c92253b7` |
| Regions (self-governing) | vyšší územný celok (samosprávny kraj) | 8 | Yes: own budget (zákon 302/2001, 583/2004) | `28a1a4ab`, `77335ada` |
| Regions (state) | kraj: Bratislavský, Trnavský, Trenčiansky, Nitriansky, Žilinský, Banskobystrický, Prešovský, Košický | 8 | State offices only (okresný úrad v sídle kraja) | `83c86c26`, `58f39553` |
| Districts | okres | 79 | State offices only | `83c86c26`, `58f39553` |
| Municipalities | obec, mesto | 2,890 ⚠ (count not on a saved page); 141 mestá | Yes: council adopts the budget (§ 11 (4) b) zákon 369/1990) | `eca2e658`, `58f39553` |

- The Statistics Office counts data "podľa 4 oblastí, 8 krajov a ... 79 okresov" and gives figures for "141 mestách SR" `58f39553`. The 79 okresy are also our count of the list in zákon 221/1996 `83c86c26`.
- In an obec the council (obecné zastupiteľstvo) must "schvaľovať rozpočet obce a jeho zmeny" (§ 11 (4) b)) `eca2e658`; the mayor is "štatutárnym orgánom obce" (§ 13 (5)) `eca2e658`.

### A3. Reforms in the last 5 years (since Nov 2021)
- Procurement: from 1 Aug 2024 the law no longer applies below 50,000 EUR; the version in force until 31 Jul 2024 still had the "zákazka s nízkou hodnotou" from 10,000 EUR `33431cad`, `5829ca9a`. Zákon 100/2026 (of 5 May 2026) amended it again, in force "dňom vyhlásenia" (21 May 2026) with some points from 1 Jul 2026 `cc196501`. New EU thresholds from 1 Jan 2026 (vyhláška 421/2025) `cc924061`, `b34cb9ac`.
- Prisons: the 2023 amendment of the ZVJS law lets guards use drones and jam foreign ones, in force 1 Jun 2023 (news) `2b0941d0`; the law text has "Oprávnenie použiť bezpilotné lietadlo" (§ 13d) `d7d491cc`.
- Army and military police: since the 2022 amendment soldiers and military police may stop drones over military sites (parliament news, 29 Nov 2022) `c57b3d83`; "Oprávnenie prerušiť činnosť bezpilotného lietadla" is in the military police law (§ 20d) `04096e38`.
- Police drone unit: the "Odbor akvizícií a inovácií Prezídia Policajného zboru" was the "Gestorom pre štátne bezpilotné lietadlá" (2023) `621aaa19`. A police union site reports the ministry abolished it (lead only; page `403`, not saved) ⚠. In 2026 drone training is run by the "Oddelenie pokročilých technológií a bezpilotných systémov Sekcie informatiky, telekomunikácií a bezpečnosti Ministerstva vnútra SR" `63d0bd68`.

### A4. EU, EEA or neither, and which EU rules apply
- EU member. The EU procurement thresholds are set by vyhláška 421/2025 from the Commission's delegated regulations 2025/2150 to 2025/2152 and 2025/2487 `b34cb9ac`. The EU drone rules apply through the aviation law (nariadenie 2019/947) `a3983119`, `db0aebaa`.

## B. The accounts, per segment
| Segment | Bodies | Count | Separate buyer? | Proof |
| --- | --- | --- | --- | --- |
| Police | Policajný zbor; "Útvarmi Policajného zboru ... sú a) Prezídium Policajného zboru, b) útvary s pôsobnosťou pre celé územie Slovenskej republiky, c) útvary s miestnou pôsobnosťou" (§ 4 zákon 171/1993) | 1 force; regional and district directorates (krajské and okresné riaditeľstvá PZ) count ⚠ | The ministry buys (MV SR is the buyer in every police drone notice) | `efa6b63c`, `8e2144eb` |
| Border police | Hraničná a cudzinecká polícia (part of PZ), Sobrance directorate | | MV SR buys | `c6544eeb` |
| Fire and rescue (state) | Hasičský a záchranný zbor: "a) prezídium zboru, b) krajské riaditeľstvá zboru, c) okresné riaditeľstvá zboru", the Bratislava unit, facilities (§ 4 zákon 315/2001); the Prezídium "je súčasťou Ministerstva vnútra" | 8 krajské ⚠, okresné count ⚠ | MV SR buys; a krajské riaditeľstvo "je preddavková organizácia ministerstva" | `faff6615`, `985ce209` |
| Fire (municipal, volunteer) | "Obec zriadi ... dobrovoľný hasičský zbor obce"; not needed under 500 inhabitants; towns may set up a shared one (§ 33 zákon 314/2001); members are "spravidla členovia Dobrovoľnej požiarnej ochrany" | count ⚠ | The obec; the krajské riaditeľstvo HaZZ sorts them into categories "A1, A, B, C a D" | `437c7030`, `032efbe5` |
| Company fire units | závodný hasičský útvar, závodný hasičský zbor (§ 31 zákon 314/2001) | | The company | `437c7030` |
| Mountain rescue | Horská záchranná služba, "štátna rozpočtová organizácia" paid through the interior ministry's budget chapter (§ 2 zákon 544/2002); regional centres (oblastné strediská) | 1 | Yes, tenders on its own | `a3a522ca`, `c6e77312`, `54b7b574` |
| Emergency coordination | Koordinačné stredisko IZS (zákon 129/2002); the okresný úrad v sídle kraja | 8 ⚠ | State | `85d9fdd4` |
| Ambulance, EMS | "Operačné stredisko záchrannej zdravotnej služby zriaďuje ministerstvo zdravotníctva" (§ 3 zákon 579/2004); stations run by providers | 1 operations centre; "58 nových staníc ZZS" being built | Health ministry; providers ⚠ | `b0f3a110`, `d882f4cc` |
| Customs | Finančná správa: "Finančné riaditeľstvo, daňové úrady, colné úrady a Kriminálny úrad finančnej správy" (§ 2 zákon 35/2019) | 1 | The Finančné riaditeľstvo, "rozpočtová organizácia" | `c92253b7` |
| Prisons | Zbor väzenskej a justičnej stráže (zákon 4/2001) | 1 | Justice ministry ⚠ | `d7d491cc` |
| Military police, army | Vojenská polícia (zákon 124/1992); army academy in Liptovský Mikuláš buys drones | 1 | Defence ministry; the Akadémia ozbrojených síl tendered drones (2025) | `04096e38`, `21faf2f2` |
| Municipal police | mestská (obecná) polícia, e.g. Nitra | count ⚠ | The town | `edf4216e` |
| Airports, ports | Letisko Bratislava, Košice; Danube ports ⚠ | not reached ⚠ | | |
| Forestry, environment | LESY SR, national park administrations (Tatra national park tendered a drone system, Oct 2026, TED 711862-2026, not saved) ⚠ | | | |
| Regions | 8 samosprávne kraje | 8 | Yes | `28a1a4ab` |

### What counts as an account
- For DJI dock sales the real buyer is **MV SR** (police, HaZZ, crisis management) plus **Horská záchranná služba**; the krajské riaditeľstvá are users, not buyers ⚠ (our reading of the notices `86aa7599`, `985ce209`, `a3a522ca`).
- Towns with their own police (Nitra) and volunteer fire brigades (DHZO) buy for themselves but in small amounts `edf4216e`, `c8cc25a3`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police and HaZZ (state)
1. **Need:** the user units (police districts, HaZZ krajské riaditeľstvá). Example: "Bezpilotné lietadlá budú hasiči používať na preskúmanie ťažko prístupných alebo nedostupných miest" (ministry, 2023) `6244e60a`.
2. **Case and budget:** the ministry, often with EU money: the MUSAR drones were paid from "operačného programu Kvalita životného prostredia, zdroje Európskej únie predstavujú 81,43 percenta" `6244e60a`. Internal case papers not found ⚠.
3. **Buyer:** "Ministerstvo vnútra Slovenskej republiky" on every notice `40b416f3`, `8e2144eb`, `86aa7599`.
4. **Who signs:** not found ⚠ (internal ministry rules not saved).
5. **Gestor:** in 2023 "Gestorom pre štátne bezpilotné lietadlá je Odbor akvizícií a inovácií Prezídia Policajného zboru" `621aaa19`; in 2026 the training unit is the Oddelenie pokročilých technológií a bezpilotných systémov `63d0bd68`.
6. **Real chain:** tender 2023 (cn 480283-2023) `40b416f3`, award to TELINK on 13 Dec 2023 `985ce209`; DNS opened 27 Jun 2024 `86aa7599`, call-offs from Nov 2024 to Apr 2025 `73439af4`, `ee49968c`, `b95c6a0d`, `f3dee30d`.

### Mountain rescue (HZS)
- A state budget body that tenders itself: in 2023 it ran "viacero podlimitných zákaziek, ktorých celková spoločná predpokladaná hodnota bola takmer 700 tisíc eur" and bought DJI drones from EU funds `c6e77312`.

### Towns and volunteer fire (obec)
- The council approves the budget (§ 11 (4) b) zákon 369/1990) `eca2e658` and sets "zásady hospodárenia a nakladania s majetkom obce" (§ 11 (4) a)) `eca2e658`. Each town's own rules set the amount above which the council must approve a purchase of a movable item. Three samples (C9):

| Obec | Rule | Proof |
| --- | --- | --- |
| Prosiek | Council approves "nadobudnutie hnuteľnej veci, ktorej obstarávacia cena je vyššia ako 1000,00 Eur" | `6a941e93` |
| Zeleneč | Council approves "nadobudnutie hnuteľnej veci, ktorej obstarávacia cena je vyššia ako 3 500,- EUR" | `184501b3` |
| Hruštín | "Pri nadobúdaní hnuteľného majetku nad hodnotu 5000,00 EUR je nevyhnutné schválenie" | `3996c88b` |

- Range: the mayor alone up to 1,000 to 5,000 EUR in these three villages; larger towns not sampled ⚠. A drone or dock in a town therefore needs a council vote.
- Volunteer fire money comes mainly from the ministry's calls (D) `c8cc25a3`.

### National drone plans (C10)
- "Rezort vnútra plánuje v najbližšom období rozšíriť nielen technické kapacity, ale aj počet vyškolených operátorov", with pilot projects such as drones "v horskej záchrannej službe pri pátraní po osobách" (20 Apr 2026) `1995fb42`. No dock or DFR plan is named ⚠.
- Border police: "nový systém bezpilotných lietadiel za 2,028 milióna eur s DPH" from Primoco UAV Defence, two fixed-wing aircraft (2022) `c6544eeb`.

### Champions and where they speak (C11)
- Police and HaZZ: the ministry's drone unit (Oddelenie pokročilých technológií a bezpilotných systémov) `63d0bd68`; HaZZ "piloti na diaľku" `7a696491`. Mountain rescue: HZS pilots in the oblastné strediská `54b7b574`.
- Where they speak: the "Národného fóra o C-UAS, obrane a ochrane štátnych hraníc" (Častá-Papiernička, 20 to 21 Apr 2026) `1995fb42`; drone training days in the districts `63d0bd68`. Names not collected ⚠.

## D. How the money flows
1. **State bodies:** state budget through the interior ministry chapter (HZS: "prostredníctvom rozpočtovej kapitoly Ministerstva vnútra") `a3a522ca`; customs through the Finančné riaditeľstvo `c92253b7`.
2. **EU funds** pay much of the drone kit: MUSAR drones 81.43% EU (OP Kvalita životného prostredia) `6244e60a`; HZS projects "z fondov EÚ ... v celkovej výške takmer 19,5 mil. eur", drones included `c6e77312`; border drones "spolufinancovaný z eurofondov" `c6544eeb`. The 2021 to 2027 programme lines for drones: not found ⚠.
3. **Towns:** own budget, adopted by the council `eca2e658`; a multi-year budget ("viacročného rozpočtu") reported to the state system "najneskôr do 20 kalendárnych dní odo dňa schválenia" (zákon 583/2004) `77335ada`. The usual calendar (approval in December) is our reading of the reporting dates ⚠.
4. **Grants for volunteer fire:** the ministry's calls of 8 Jul 2026, 4 million EUR in total: 3,000 to 5,000 EUR per town for servicing, and 15,000 to 70,000 EUR for fire stations; only "mestá a obce zaradené do celoplošného rozmiestnenia síl a prostriedkov" may apply `c8cc25a3`. No drone line ⚠.
5. **Vendor-funded models:** none found ⚠.

## E. Buying routes and money bands
1. **Law:** zákon 343/2015 Z. z. o verejnom obstarávaní, version in force 2 Aug 2026 to 31 Dec 2026 `5829ca9a`.
2. **Floor:** "Tento zákon sa nevzťahuje na zákazku, ktorej predpokladaná hodnota je nižšia ako 50 000 eur" (§ 1 (14)) `5829ca9a`. Below it only the body's own rules apply (C) `6a941e93`.
3. **Bands (civil, public buyer, without DPH):**

| Band | Supplies, services | Works | Proof |
| --- | --- | --- | --- |
| Law does not apply | below 50,000 EUR | below 50,000 EUR | `5829ca9a` |
| Podlimitná zákazka | 50,000 to 140,000 EUR (central government) or 216,000 EUR (others) | 50,000 to 800,000 EUR | `b34cb9ac` |
| Nadlimitná zákazka (EU) | from 140,000 EUR (central) or 216,000 EUR (others); 432,000 EUR for utilities buyers | from 5,404,000 EUR | `b34cb9ac` |
| Defence and security, podlimitná | from 300,000 EUR | from 800,000 EUR | `5829ca9a` |

   The old bands until 31 Jul 2024: "zákazka s nízkou hodnotou" from "10 000 eur" up to 100,000 EUR (state) or 180,000 EUR (others) `33431cad`.
4. **Utilities and defence:** utilities buyers ("obstarávateľ") from 432,000 EUR `b34cb9ac`; defence and security sub-threshold bands as above (§ 5 (4)) `5829ca9a`. 
5. **Central buying and DNS:** a buyer may "zadávať zákazky na základe dynamického nákupného systému prevádzkovaného centrálnou obstarávacou organizáciou" or a framework of one (§ 15 (3)) `5829ca9a`. MV SR runs its own drone DNS `86aa7599`, `0168f10d`; whether other bodies (towns) may use it: not found ⚠. Whether MV SR is a "centrálna obstarávacia organizácia": not on a saved page ⚠.
6. **Joint buying between towns:** shared volunteer fire brigades by written agreement (§ 33 (3) zákon 314/2001) `437c7030`; joint purchases not researched ⚠.
7. **Drone services and rental:** a "Letom v štátnom záujme" also means a flight "vykonávaný na základe zmluvy" between an operator and a state body, for search and rescue among others (§ 1 (3) aviation law) `a3983119`. Rental practice not found ⚠.
8. **Innovation and pilots:** the 2024 dock demonstration was a free test run by the importer with the police unit `7a696491`. No innovation procurement found ⚠.
9. **Gifts:** not researched ⚠.
10. **Urgency and single supplier:** not researched ⚠.
11. **Changes in the last 24 months:** zákon 100/2026 (security exemptions, controls, from 21 May and 1 Jul 2026) `cc196501`; new EU thresholds 1 Jan 2026 `cc924061`. The 50,000 EUR floor came on 1 Aug 2024, just over 24 months ago `33431cad`, `5829ca9a`.
12. **Complaints:** ÚVO (Úrad pre verejné obstarávanie) handles objections and publishes the vestník `5829ca9a`; its register not searched ⚠.

## F. Permissions to fly drones and docks
1. **State aircraft:** the aviation law applies "vo vymedzenom rozsahu" to police, customs and military flights and flights "v štátnom záujme" (§ 1 (3) zákon 143/1998, version from 1 Jan 2026) `a3983119`. "Orgány štátnej správy vo vzťahu k prevádzke štátnych lietadiel sú Ministerstvo obrany Slovenskej republiky a Ministerstvo vnútra Slovenskej republiky" (§ 46 (2)) `a3983119`; the interior ministry "zabezpečuje a povoľuje prevádzku lietadiel v policajných službách" and issues their rules (§ 48a (7)) `a3983119`. HaZZ drones are called "štátne bezpilotné lietadlo" `621aaa19`; HZS flies "na vykonanie letu v štátnom záujme" `a3a522ca`.
2. **Registration:** the operator register "je neverejný" (§ 45a (1)) and so is the register of certified drones (§ 45b (1)) `a3983119`; operators register with the Dopravný úrad `84321129`.
3. **Pilots:** HaZZ and HZS pilots hold "povolením na lietanie s bezpilotným lietadlom vydané Dopravným úradom a osvedčením gestora" `54b7b574`, `7a696491`; police pilots train with the ministry's drone unit `63d0bd68`.
4. **BVLOS and docks (civil):** the specific category "si pred vykonaním prevádzky vyžaduje prevádzkové povolenie Dopravného úradu", based on SORA, issued "maximálne na dobu 2 rokov", processing "min. 60 dní" `db0aebaa`. No rule names a dock ⚠.
5. **Airspace:** the Dopravný úrad sets UAS geographical zones; police, HaZZ, mountain rescue, the defence ministry and others may ask for an immediate zone (§ 7a (11)) `a3983119`. The defence ministry set the first geo-zones for its sites `adbca800` and gives consent for flights near military sites `a6e37568`; flights over military sites are banned up to 120 m `c57b3d83`.
6. **Camera and privacy:** prison guards' drone recordings "sa vymažú po uplynutí 30 dní" (§ 13d) `d7d491cc`; HZS must log each flight's reason, date and route (§ 4) `a3a522ca`. Police camera rules and the data protection office's line on drones: not saved ⚠.
7. **Dock site permits:** not researched ⚠.
8. **Civil operators:** Dopravný úrad (NSAT) `db0aebaa`, `84321129`.
9. **Public records:** registers are not public `a3983119`; no public permit list ⚠.
10. **Dock permit time:** at least 60 days for a specific-category permit `db0aebaa`; state flights by the ministry's own rules, not public ⚠.
11. **Chinese drones:** no law, guidance or decision on DJI or Chinese drones found ⚠. The defence and interior ministries want drones made in Slovakia ("by sme si ich mohli sami") `199fdf07`; the state still buys DJI `621aaa19`, `c6e77312`.
12. **Counter-drone (kept apart):** a new state system detects drones that send a remote ID signal (Oct 2026) `0103443d`; military police may stop drones (§ 20d zákon 124/1992) `04096e38`.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts, laws | static.slov-lex.sk (PDF per version) | Ministry of Justice (Slov-Lex) | Consolidated laws with in-force dates | Free | www.slov-lex.sk: `Disallow:` empty (all allowed); static.slov-lex.sk: no robots file (`404`) | PDF per version; www is a JavaScript app | `a3983119`, `5829ca9a` | Proof pages | None |
| 1 | Accounts | slovak.statistics.sk | Štatistický úrad SR | Counts of kraje, okresy, towns | Free | Forbids ClaudeBot, anthropic-ai, Claude-Web; plain curl gets `403` | DATAcube, STATdata | `58f39553` (no drone) | Universe import | None |
| 1 | Accounts | minv.sk (police, HaZZ, DHZO pages) | MV SR | Units, press releases | Free | Blocks only `/?poslat-stranku` | None seen | `621aaa19`, `1995fb42` | Newsroom feed ⚠ | None |
| 1 | Accounts | hzs.sk; 155.sk; zvjs.sk; financnasprava.sk | HZS; OS ZZS SR; ZVJS; Finančná správa | Rescue, EMS, prisons, customs news | Free | hzs.sk no rule for `*` or Claude; 155.sk WordPress default; zvjs.sk blocks `/api/` and `/cms/`; financnasprava.sk no robots file (`404`) | None | `c6e77312`, `d882f4cc` | Newsroom feed ⚠ | None |
| 2 | Decisions | Town councils (zásady hospodárenia, minutes) | Obce | Signing limits, council votes | Free | Not checked ⚠ | PDF | `6a941e93`, `184501b3`, `3996c88b` | Saved search ⚠ | None |
| 3 | Tenders | TED, buyer country SVK | EU Publications Office | EU notices; MV SR drone DNS and awards | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `86aa7599`, `985ce209`, `0974fa86` | Tender connector | None |
| 3 | Tenders | uvo.gov.sk (vestník, profiles) | ÚVO | All notices incl. sub-threshold | Free | **`Disallow: /` for all**; ClaudeBot crawl-delay 30 | PDF documents | `b34cb9ac` (limits) | Tender connector ⚠ | None |
| 3 | Tenders | josephine.proebiz.com; EVO (evo.gov.sk) | PROEBIZ; state | Tender platforms used by buyers | Free ⚠ (documents may need login) | josephine: empty `*` group; evo.gov.sk: no answer | None seen | none saved | Manual | ⚠ Login for documents |
| 3 | Contracts | Centrálny register zmlúv (crz.gov.sk) | Úrad vlády | Every public contract | Free | Not checked ⚠ | ⚠ | none saved (Primoco contract named in news `c6544eeb`) | Saved search ⚠ | None |
| 4 | Budget | slov-lex (zákon 583/2004); town budgets | State; obce | Budget rules and calendars | Free | As row 1 | PDF | `77335ada` | Proof pages | None |
| 5 | Grants | minv.sk calls (DHZO); EU programme pages | MV SR | Volunteer fire grants; EU projects | Free | As row 1 | None | `c8cc25a3` | Saved search ⚠ | None |
| 6 | Permission | letectvo.nsat.sk | Dopravný úrad | Specific category, registration | Free | WordPress default | None | `db0aebaa`, `84321129` | Proof pages | None |
| 6 | Permission | mosr.sk | Ministerstvo obrany | Military geo-zones, consent | Free | Blocks `/zmluvy/` and a few joke paths | None | `adbca800`, `a6e37568` | Proof pages | None |
| 7 | Privacy | dataprotection.gov.sk | ÚOOÚ | Privacy rulings | Free | Not checked ⚠ | ⚠ | none | ⚠ | None |
| 8 | Parliament | nrsr.sk | Národná rada | Bills, questions, news | Free | **robots.txt call answered with a bot check page (`403`)**; one news page saved through the app | Download.aspx PDFs | `c57b3d83` | Manual ⚠ | ⚠ |
| 9 | Training | minv.sk; teraz.sk | MV SR; TASR | Police drone courses | Free | teraz.sk allows all | None | `63d0bd68` | News | None |
| 10 | Events | MO SR C-UAS forum; Incheba fairs ⚠ | MO SR; Incheba | Speakers, exhibitors | Free | ⚠ | ⚠ | `1995fb42` | Event pages ⚠ | None |
| 11 | News | teraz.sk; pravda.sk; sme.sk; aktuality.sk; spravy.stvr.sk; noviny.sk; Google News | TASR; Perex; Petit Press; Ringier; STVR; Markíza | Police, fire, rescue drone stories | Free | teraz allows all; pravda.sk no robots file (`404`); **sme.sk forbids ClaudeBot, Claude-User, Claude-SearchBot, Claude-Web, claude-code, anthropic-ai**; aktuality.sk no rule for `*` or Claude; stvr allows all; noviny.sk `403` | RSS ⚠ | `6244e60a`, `edf4216e`, `199fdf07` | Saved search | None |
| 12 | Dealers | djitelink.cz; xtreme.sk; 3gon.sk; uavonic.com | TELINK; Xtreme.sk; 3gon Slovakia; UAVONIC | DJI Enterprise and dock offers | Free | djitelink blocks search and order paths; xtreme blocks user and graphql paths; uavonic `403` | None | `7a696491`, `e80f7376`, `c4ff54fa` | Lead only | None |
| 13 | Competitors | none found ⚠ | | | | | | | | |
| 14 | Job ads | not searched ⚠ | | | | | | | | |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages (ozpsr.sk) | Free | Not checked | Wayback API | none used | Fallback in the collectors | None |

Other hosts checked: mamdron.sk and vssr.sk (vssr forbids ClaudeBot, anthropic-ai, Claude-Web, Claude-User); bts.aero blocks query paths only; nbu.gov.sk no rule for `*` or Claude; ozpsr.sk `403`.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Slovak pages only, plus the Czech importer's pages where marked.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Slovak list and `SK` is not in `COUNTRY_LANGUAGE`, so Slovakia is searched with the English words. The English dock words (dock, DIAB, DFR) appear on Slovak pages only as product names ("DJI Dock 2") `7a696491`, `c4ff54fa`. A Slovak list (`sk`) and `SK: "sk"` are needed.

1. **Drone:** dron, drony, dronov `1995fb42`; dronu `63d0bd68`; bezpilotné lietadlo, štátne bezpilotné lietadlo `621aaa19`; bezpilotných leteckých systémov `985ce209`; bezpilotné prostriedky `1995fb42`; UAS `a3983119`; pilot na diaľku `7a696491`.
2. **Dock:** "dron v boxe" `7a696491`, `c4ff54fa`; stanica (for the dock station) `e80f7376`; dokovacia stanica ⚠ (search snippet only). Dock-only aircraft as written: "DJI M3D a DJI M3DT" `c4ff54fa`; "Matrice 5TD" `e80f7376`.
3. **DFR:** no Slovak phrase found ⚠.
4. **DJI as written:** "DJI MAVIC 2 Zoom" `621aaa19`; "DJI M 30T", "DJI MATRICE 350 RTK" `c6e77312`; "DJI Flycart 30", "DJI Dock 2" `54b7b574`; "DJI Dock 4" `e80f7376`.
5. **Competitors and dock players:** none found ⚠. Non-DJI drone suppliers: Primoco UAV Defence (border fixed-wing) `c6544eeb`; Letecké opravovne Trenčín (army) `21faf2f2`.
6. **Agencies:** Policajný zbor, Prezídium Policajného zboru `efa6b63c`; Hasičský a záchranný zbor, krajské riaditeľstvá zboru `faff6615`; dobrovoľný hasičský zbor obce, Dobrovoľná požiarna ochrana `437c7030`; Horská záchranná služba `a3a522ca`; Operačné stredisko záchrannej zdravotnej služby `b0f3a110`; colné úrady `c92253b7`; Zbor väzenskej a justičnej stráže `2b0941d0`; mestská polícia `edf4216e`; Hraničná a cudzinecká polícia `c6544eeb`.
7. **Procurement:** verejné obstarávanie `6244e60a`; zákazka, podlimitná zákazka, nadlimitná zákazka `b34cb9ac`; dynamický nákupný systém `5829ca9a`; DNS `86aa7599`; rámcová dohoda `5829ca9a`; zákazka s nízkou hodnotou (until Jul 2024) `33431cad`; vestník `6244e60a`.
8. **Decision and budget:** obecné zastupiteľstvo, rozpočet obce `eca2e658`; zásady hospodárenia `eca2e658`; viacročný rozpočet `77335ada`; dotácie `c8cc25a3`; eurofondy `6244e60a`.
9. **Permission:** prevádzkové povolenie, "osobitná" kategória, SORA `db0aebaa`; "letu v štátnom záujme" `a3a522ca`; zemepisná oblasť UAS `a3983119`; geo-zóny `adbca800`.
10. **Counter-drone (keep apart, not DFR):** zneškodniť drony `5795f4d0`; prerušiť činnosť bezpilotného lietadla `04096e38`; C-UAS `1995fb42`; rušičku `2b0941d0`.
11. **Events:** "Národného fóra o C-UAS" `1995fb42`; školenie `63d0bd68`.

Suggested Slovak list: drone: dron, drony, dronov, bezpilotné lietadlo, bezpilotný; dock: "dron v boxe", "dronom v boxe", dokovacia stanica ⚠ (owner to approve).

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | MV SR (police, HaZZ, crisis management) | "viac ako 200 dronov a viac ako 300 vyškolených operátorov" (Apr 2026) | No dock | Official | `1995fb42` |
   | HaZZ | fifth state drone, "dron DJI MAVIC 2 Zoom", Košice (2023); six MUSAR drones from TELINK (2023) | No dock; DJI | Official; TED | `621aaa19`, `985ce209` |
   | HaZZ and HZS pilots | Demonstration of "DJI Dock 2" and Flycart 30 with the police drone unit (May 2024) | **DJI Dock 2, demo only** | Importer's page | `7a696491`, `54b7b574` |
   | Horská záchranná služba | "4 nové drony DJI M 30T" and "DJI MATRICE 350 RTK" with Lifeseeker (2023) | No dock; DJI | Official (HZS) | `c6e77312` |
   | Police (PZ) | drones for crash scenes and searches; district courses (May 2026) | No dock | News (TASR) | `63d0bd68` |
   | Border police | two Primoco fixed-wing drones, 2,028 million EUR with DPH (2022) | No dock; Czech maker | News | `c6544eeb` |
   | Prisons (ZVJS) | allowed to use drones from 2023 | Not known | Law, news | `d7d491cc`, `2b0941d0` |
   | Nitra city police | first drone, five trained officers (Mar 2026) | No dock; maker not named | News (TASR) | `edf4216e` |
   | Army academy | drones, rotary and fixed-wing, 269,890 EUR awarded (Oct 2025) | No dock | TED | `21faf2f2` |

2. **DJI dealers who sell to public bodies:** TELINK (importer for Czechia and Slovakia) won the MUSAR contract `985ce209` and ran the dock demo `7a696491`; Xtreme.sk and GEOTECH Bratislava won the 2024 MV SR drone tender `0974fa86`; 3MON, 3gon Slovakia, Teamsales, BMSEC and EXIMA won DNS call-offs `73439af4`, `ee49968c`, `b95c6a0d`, `f3dee30d`. UAVONIC offers DJI Dock 2 and names "platforma FlytBase" as an alternative to DJI FlightHub 2 `c4ff54fa`, `60e94e6c`.
3. **Competitors and dock networks:** none found in Slovakia ⚠.
4. **Training, events, media:** police drone courses by the ministry `63d0bd68`; the defence ministry's C-UAS forum `1995fb42`; trade media not mapped ⚠.
5. **Parliament:** the 2022 military-sites drone ban `c57b3d83`; no parliamentary question on police drone fleets saved (nrsr.sk behind a bot check) ⚠.
6. **Price benchmarks:**
   - DJI Dock 4 "19 999 € s DPH"; whole set (dock, Matrice 5TD, O4 ground station) "32 240 € s DPH", without batteries or installation; "DJI Dock 3 stojí 12 999 € s DPH" (dealer list price, Oct 2026) `e80f7376`.
   - MUSAR: six drone systems, 751,946 EUR without DPH (estimated value; award value not on the notice) `6244e60a`, `985ce209`.
   - MV SR drone tender 2024: 548,882.44 EUR estimated, three lots `8e2144eb`, `0974fa86`.
   - Border fixed-wing system: 2,028 million EUR with DPH (purchase) `c6544eeb`.
7. **Dealer channel:** the MV SR DNS is the channel; its call-off winners are listed above. Prices per call-off are not on the TED records ⚠.

## J. Gaps and owner decisions
1. **Who in MV SR owns docks now?** The 2023 gestor (Odbor akvizícií a inovácií Prezídia PZ) ran the 2024 Dock 2 demo `621aaa19`, `7a696491`; a union site says it was abolished (not saved) ⚠; the 2026 drone unit is the Oddelenie pokročilých technológií a bezpilotných systémov `63d0bd68`. Ask TELINK what came of the demo?
2. **Read the MV SR drone DNS documents** (Josephine or EVO) for which lots allow docks and who may join ⚠.
3. **Approve a Slovak word list** and `SK: "sk"` (block H).
4. **Chinese drones:** nothing found; keep a saved search on parliament and the NBÚ ⚠.
5. **Gaps (not reached):** the 2,890 municipalities on an official page; counts of police and HaZZ directorates and DHZO; Letisko Bratislava and Košice; Danube ports; ÚOOÚ on drones; crz.gov.sk contract register; larger towns' signing limits; the 2021 to 2027 EU programme lines; job ads; Tatra national park drone tender (TED 711862-2026).
6. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not cited (do not cite):
- `c9d705c9` zákon 314/2001 saved for its first 26 pages only, without § 33 (use `437c7030`, 36 pages).
- `f628928b` minv.sk "Podlimitné zákazky": the saved text is the ministry's news list, not the tender list.
- `c8188734` minv.sk, Letecký útvar MV SR at 50 (2011): aircraft and helicopters only, no drones.
- `15110496` aktuality.sk, police stop an arson plot against a drone factory (Aug 2026): not about public drone use.
- Every SK page's title was checked against its address: apart from `f628928b` (list page under a tender-list address), no mix-up found.

## Full page ids
Every id in this file, in full (sorted):
```
0103443d-582a-42e6-b2a8-6db97ba62f6f 0168f10d-e156-41c1-b7e2-1c8ca6afd5ba
032efbe5-d17c-4e1e-9fc7-040f921fa51a 04096e38-d049-4e30-adbf-98b1817a4e69
0974fa86-df3b-4a02-8ab7-fac0caa6f1d8 15110496-5611-46d7-81fd-69d5c0bf8423
184501b3-abef-4274-8a05-e14dd621df7c 1995fb42-a2a0-4bff-83cd-58d9e4cb90f4
199fdf07-3546-49da-87c7-0d08be819f72 21faf2f2-66d6-41c9-9e8b-981f5c0e22bb
28a1a4ab-9c71-400f-a3a6-dbdaba2da0c4 2b0941d0-5945-4abd-9787-6bc31cdce126
33431cad-9a93-4944-9086-c19a2d9d7a30 3996c88b-8fe5-4b3c-9181-f111c7c4b795
40b416f3-e908-4946-897d-4d16b2001baf 437c7030-0ee4-486f-89ef-0b9394745986
54b7b574-5fc2-47b4-80da-e1faebd2f60f 5795f4d0-7023-47bf-9d84-bb0ad9eee016
5829ca9a-b068-48a1-840a-9dc10cac7798 58f39553-a7a6-4222-ac11-6ba0a9201e7e
5f24ad9d-5ee0-429e-b673-9b6085049461 60e94e6c-f179-40a1-8149-c71bc8289dbf
621aaa19-90d7-425a-815d-bd9f0fb4f345 6244e60a-a963-41f9-8ffc-6bd39ca4388a
63d0bd68-dc60-42c1-9a5b-e0d025ce25a6 6a941e93-c58e-4c86-a812-98c86741a85d
71bd4ee1-72a2-42d5-8450-17d0917188c7 73439af4-0786-49b5-9347-cbc925c84fe9
77335ada-c245-43d6-baba-80e7b46a53b3 7a696491-24ec-4000-b3e3-f048e750b5c9
83c86c26-afcf-4e5f-94e7-baff927a7dae 84321129-b57f-443f-b719-e902a56e38cc
85d9fdd4-91f9-4834-9bc3-9019fd01e414 86aa7599-50bf-47dc-911a-cb987ff71d7b
8e2144eb-2bbf-4ead-b3e8-df6c339442dc 985ce209-61c3-48b5-b9a9-00dd5bb7ab07
a3983119-ca43-47e0-aa09-f3ef251ed262 a3a522ca-1b60-43b0-8c3e-40338ebe8ae1
a6e37568-3cc8-4cff-a95a-d8de8cbe3a0c adbca800-aa51-456f-b925-be82b8f09003
b0f3a110-db19-426b-bba7-a23909d2978e b34cb9ac-9b23-47fb-9f98-d38eb225e869
b95c6a0d-6180-4907-ba2b-2b76444d1ac9 c4ff54fa-807b-4f74-becb-d4893888dcc0
c57b3d83-656e-48de-9c6e-0d213844981b c6544eeb-a70a-4828-a53f-4ca74fc1f47a
c6e77312-af61-41cb-b48e-714570e93cd1 c8188734-b90c-4aa7-b8cf-8ea51156c243
c8cc25a3-8358-4523-a05b-15af1edcad1d c92253b7-fa49-44c9-b30e-5a820de967f3
c9d705c9-f2a6-4dfd-bf80-fb67439840d6 cc196501-e2df-4826-a172-00827f624a71
cc924061-6c10-4e00-88e7-45555765d8ad d7d491cc-277e-4f9b-8cf3-ec12769f785c
d882f4cc-eb3b-45bd-8b9f-7914f2c147cf db0aebaa-ccbd-427a-8a20-db8c9598a17c
e80f7376-4258-4b85-a1e3-8c204f9efbc5 eca2e658-a144-4e31-991a-c76760f4b906
edf4216e-0cb6-4197-b25f-1f7358dc0fb2 ee49968c-9ea0-4793-a21e-f3c73e878f66
efa6b63c-061b-4f09-86da-b972a083d71c f3dee30d-e71c-428a-a0ea-a50e75c6a589
f628928b-adb2-455b-928b-d87d57e8f631 faff6615-9100-4f17-8c39-e2eca9084100
```
