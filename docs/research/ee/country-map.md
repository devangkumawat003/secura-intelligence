# Estonia: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show EE <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are EUR as printed. Estonian pages write thousands with a space (50 000 eurot) and decimals with a comma; this file writes 50,000 EUR. VAT (käibemaks) is stated only where the page states it. Laws are cited from **Riigi Teataja** (riigiteataja.ee, the official gazette). Its web pages are now a JavaScript app, so each paragraph was read from Riigi Teataja's own public data feed (`/public-api/api/v1/akt/<id>/blob-html`, current version found with `?leiaKehtiv=true`) and saved as the publisher's text at the act's address with a paragraph anchor (e.g. `https://www.riigiteataja.ee/akt/103072026007#para14`). Each saved paragraph names its version ("Redaktsiooni jõustumise kp") and keeps the gazette's amendment notes ("jõust. ...").

## Summary
- **No police, border, rescue or municipal body in Estonia runs a dock** (no DJI Dock and no competitor dock found) ⚠. The idea is only now being argued in public: an op-ed in ERR (30 Jun 2026) asks for a "valdkondade ülene katseprogramm" with "pesadroonid ehk droonid, mis paiknevad eelnevalt määratud kohtades automaatsetes dokkimis- ja laadimisjaamades" for police and rescue, citing Citymesh, Nokia and Chula Vista `de4626e6`. The national dictionary added "pesadroon" as a new word on 30 Jun 2026: "autonoomses jaamas paiknev pidevalt lennuvalmis droon" `b00f1fc4`.
- **Public safety buys and flies DJI today.** The Rescue Board (Päästeamet) bought drones from Osaühing Meridein for 164,753.95 EUR (Aug 2023) `6f3881b6` and ran a 600,000 EUR drone purchase in 2025, awarded to Market Group OÜ on 7 Jan 2026 `aa93e7fb`, `242354e5`; the Defence League (Kaitseliit) bought drones from Meridein for 260,177.00 EUR `507f6211`. Meridein runs Droon.ee, which says it is DJI's representative in the Baltics ⚠ (search snippet only) and sells the "DJI Dock 2 (Overseas Edition)" at 8,000.00 EUR `8ca5fa22`. The Environmental Board flies "ligi 50 drooni", "peamiselt DJI tooted", including Matrice 4 E and T `2a6351ed`.
- **The Chinese-drone line is a risk view, not a ban.** The State Information System Authority (RIA) said on 29 Dec 2025 that Estonia shares the US concern and "kindlasti on seal reaalne risk"; the Transport Administration said "Selliseid õiguseid transpordiametil pole" `f80fc541`. The defence forces and the Defence League still train with DJI drones bought through Meridein, which modifies them so they "ei ühenduks internetiga ega edastaks andmeid" `dc477342`. From 1 Nov 2026 the procurement act adds "julgeolekuriskide" to what every tender must weigh (§ 2 (2)) `2e10a44f`. No law or decision naming DJI was found ⚠.
- **Police, customs, rescue and border drones are state aircraft.** § 5 (3) of the aviation act (Lennundusseadus) covers aircraft used for "tolli, politsei, otsingu- ja päästetööde, päästesündmuse lahendamise, piiri- ja rannikuvalve" (in force 28 Jun 2024) `8a5d49f3`; the act still applies to them unless a law says otherwise (§ 2 (1)) `6c4952b9`. PPA aircraft follow EU operations rules with "kõrge riskitasemega erilendude põhimõtteid" (§ 42^14) `b0a07fd9`. No Estonian rule names docks ⚠.
- **Small purchases reach 50,000 EUR from 1 Nov 2026.** The lihthanke piirmäär for supplies and services rose from 30,000 to 50,000 EUR, and the separate riigihanke piirmäär was abolished (RT I, 03.07.2026, 3) `a5ba2f96`, `fb8d1073`. EU thresholds: 140,000 EUR for the state, 216,000 EUR for others, all "ilma käibemaksuta" `f4252c57`. A DJI Dock 2 at 8,000 EUR `8ca5fa22` sits far below the limit; towns ask for offers from 3,000 or 5,000 EUR `45e67840`, `f6cf5e92`.
- **PPA is the main drone buyer, but mostly for border watch and counter-drone.** It bought nine ELIX-XL drones from ELI OÜ with ISF money (2018) `faed8d68`, eight water-landing drones (2026) `2de2f911`, and drone detection for the eastern border (174,000.00 EUR, Defsecintel Solutions OÜ, 2025) `fe3e786c`. A bill would make PPA the "droonipolitsei" for all Estonian airspace `97612bd5`, `6f2452a3`.
- **Recommendation: treat Estonia as a DJI buyer with no dock yet, and work the Rescue Board and PPA through the DJI dealer.** Päästeamet's open drone framework (600,000 EUR, Market Group) `aa93e7fb`, `242354e5` and Meridein's past awards `6f3881b6`, `507f6211` are the channel; the public dock debate has just started `de4626e6`. The risk is political: RIA's risk view `f80fc541` and the new security-risk clause in procurement `2e10a44f` could turn into a buying rule. Today there is no Confirmed DJI dock lead in Estonia.

## A. Country basics
### A1. Languages
- "Eesti riigikeel on eesti keel" (Keeleseadus § 3 (1)) `e8aa359b`. State and municipal bodies work in Estonian: "asjaajamine toimub eesti keeles" (§ 10 (1)) `ece6ef70`.
- Russian: widely spoken in Ida-Virumaa and Tallinn ⚠ (not on a saved page). Riigikogu's robots.txt blocks its Russian section `/ru/` (block G). For search: Estonian first, Russian as a second language for Ida-Virumaa ⚠ (our judgement).
- The app has no Estonian (`et`) word list and `EE` is not in `COUNTRY_LANGUAGE`, so Estonia falls back to the English list today (block H).

### A2. Levels of government
| Level | Estonian word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | Vabariik; ministries and their agencies (valitsusasutus) | 1 | Yes; the state budget year runs 1 Jan to 31 Dec (RES § 27) | `a8d1c8e0` |
| Counties | maakond | 15 ⚠ | No own council; the state works through them ("Maakonnas teostavad seaduse alusel riiklikku haldamist", ETHS § 2 (2)) ⚠ count not on a saved page | `9ec03ffa` |
| Municipalities | vald, linn (kohaliku omavalitsuse üksus) | 78: "15 linnaks ja 63 vallaks" | Yes: the volikogu adopts the budget (KOKS § 22 (1) 1)) and buys under the procurement act | `bda4cebb`, `8ad16491` |

- "Eesti territooriumi haldusjaotus on Eesti territooriumi jaotus maakondadeks, valdadeks ja linnadeks" (ETHS § 2 (1)) `9ec03ffa`.

### A3. Reforms in the last 5 years (since Nov 2021)
- Procurement: the amending act RT I, 03.07.2026, 3 (in force 1 Nov 2026) raised the lihthanke piirmäär and dropped the riigihanke piirmäär; § 14 (2) is "Kehtetu" `a5ba2f96`, `fb8d1073`. A new simplified procedure, § 152^1 "Hankelepingute sõlmimine lihtsustatud korras" `1abc44e7`.
- Aviation: § 5 (3) state aircraft definition in force 28 Jun 2024 `8a5d49f3`; temporary drone zones that PPA, Päästeamet, Kaitsevägi, MTA, Keskkonnaamet and Transpordiamet may set (§ 4^1 (2), amended in force 19 Jul 2026) `758e82d9`.
- Counter-drone bill (Mar 2026): sent for comment by the Riigisekretär to widen "droonide seire- ja tõrjevõimalusi" `97612bd5`. Status ⚠.
- Rescue act: § 31^1 on bringing in the defence forces and Defence League was repealed from 1 Oct 2026 ⚠ (seen in the act, not saved).
- Municipalities: 78 now `bda4cebb`; older sources say 79 ⚠ (the merger behind the change is not on a saved page).

### A4. EU, EEA or neither, and which EU rules apply
- EU member. EU drone rules apply: drones are registered and flown under Regulation (EU) 2019/947 (LennS § 46^19 (1)) `520c795a`; EU procurement thresholds apply (RHS § 14 (3)) `a5ba2f96`, `f4252c57`.

## B. The accounts, per segment
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police and border guard | Politsei- ja Piirivalveamet (PPA), one body: "Siseministeeriumi valitsemisalas asuv valitsusasutus" (PPVS § 4 (1)); "ligi 5000 inimest", "338 kilomeetri pikkune idapiir" | Yes, PPA buys in its own name on TED | `dd3a33c5`, `20cf96cd`, `2de2f911` |
| PPA regional units | prefektuurid, e.g. the traffic group of the Lõuna prefektuur ("Lõuna prefektuuri liiklusgrupi juhi"); the "kaugseiregrupp" flies drones at the border | No, inside PPA ⚠ (the structure page returned an error) | `c199682c`, `604dc4f3` |
| Rescue (fire, rescue, demining) | Päästeamet; "Praegu on Eestis: 71 riiklikku päästekomandot 119 vabatahtlikku päästekomandot 2 vabatahtlikku reservpäästerühma" | Päästeamet buys centrally (TED); voluntary units are associations ⚠ | `a4ee7a02`, `aa93e7fb` |
| Emergency call centre | Häirekeskus, with four centres: Põhja (Tallinn), Ida (Jõhvi), Lõuna (Tartu), Lääne (Pärnu) | Yes (own registry code) | `c26f1c79` |
| Both are rescue bodies | "Päästeasutused on: 1) Päästeamet; 2) Häirekeskus" (PäästeS § 4 (1)) | | `f97391c9` |
| Sea rescue volunteers | vabatahtlik merepäästja, member of an association with a PPA contract (PPVS § 108^1) ⚠ (not saved) | Association | |
| Defence League | Kaitseliit: "vabatahtlik, sõjaväeliselt korraldatud" body under the defence ministry; "avalik-õiguslik juriidiline isik" | Yes, buys on TED | `16dbd792`, `2491eb78`, `507f6211` |
| Customs | Maksu- ja Tolliamet (MTA); may set temporary drone zones | ⚠ drone use not found | `758e82d9` |
| Prisons | "Vanglateenistuse moodustavad kolm Eesti vanglat, kriminaalhooldus ning Justiits- ja Digiministeeriumi vanglate osakond"; prisons in Tallinn, Tartu, Jõhvi | ⚠ | `56148480` |
| Training | Sisekaitseakadeemia (Academy of Security Sciences) bought drones on TED (2022, 2023) | Yes | `6508c5c4`, `6303b368` |
| Environment | Keskkonnaamet, about 50 drones, about 80 pilots | Yes | `2a6351ed` |
| Military | Kaitsevägi; Riigi Kaitseinvesteeringute Keskus (RKIK) buys for defence | Out of scope (military) | `dc477342` |
| Ambulance (EMS) | kiirabi ⚠ (providers and funding not on a saved page) | ⚠ | |
| Municipalities | 78 vald and linn | Yes | `bda4cebb` |
| Ports, airports | Tallinna Sadam, Tallinna Lennujaam ⚠ not reached | | |

### What counts as an account
- PPA (with its prefectures and border units), Päästeamet, Häirekeskus, Kaitseliit, MTA, the prisons, Sisekaitseakadeemia, Keskkonnaamet `dd3a33c5`, `a4ee7a02`, `c26f1c79`, `16dbd792`, `56148480`, `6508c5c4`, `2a6351ed`.
- The 78 municipalities `bda4cebb`. The official list (haldusüksuste nimistu) is set by the government and published in Riigi Teataja (ETHS § 3) ⚠ (not saved).
- Voluntary rescue units (119) as associations ⚠ `a4ee7a02`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police and border guard (PPA, state)
1. Need: border watch first; PPA "on juba mõnda aega testinud erinevaid droone" before buying ELIX-XL `faed8d68`. Traffic watch by drone is being planned by the Lõuna prefecture's traffic group `c199682c`.
2. Money: EU funds plus the ministry: project ISFB-11 cost half a million EUR, "millest 444 450 rahastas Euroopa Liit sisejulgeoleku fondist ning 55 550 euroga kaasrahastas siseministeerium" `faed8d68`.
3. Buying: PPA tenders itself on TED (eight water drones, 2026; drone detection, 2025) `2de2f911`, `fe3e786c`.
4. Champion titles (no names kept here): "PPA integreeritud piirihalduse büroo juht" `faed8d68`; "PPA piirihaldusbüroo seiregrupi juht" `6f2452a3`; "droonipiloot" in the kaugseiregrupp `604dc4f3`; "Lõuna prefektuuri liiklusgrupi juhi" `c199682c`.
5. Own dock or DFR plans: none found ⚠. The op-ed asking for a dock pilot is by an outside writer `de4626e6`.

### Rescue (Päästeamet, state)
1. Need: the station (päästekomando); the Aravete station "sai enda kasutusse veidi üle 7000 euro maksva drooni" (Sep 2026) and its head says the station had waited for it `593ba547`.
2. Buying: Päästeamet runs central drone tenders for delivery to its centre at "Pritsu, Vardja küla, Kose vald" `8a17afc7`; 2023: "Ostetakse kolme erinevat tüüpi droone ühelt edukaks tunnistatud pakkujalt" `f6beeac6`, `6f3881b6`; 2025 repeat tender with an estimated value of 600,000.00 EUR, "vajaduspõhine ostmine" (a needs-based supply contract) `aa93e7fb`, awarded to Market Group OÜ `242354e5`.
3. Champion title: "päästekomando juht" `593ba547`; head of the board ("päästeameti peadirektor") `9ef11ef7`.

### Municipalities
1. Budget: the volikogu adopts the budget (KOKS § 22 (1) 1)) `8ad16491` by regulation, and publishes it on the municipality's website (KOFS § 23 (2), (3)) `d13177e0`.
2. Procurement rules: each municipality sets a hankekord. **Two samples:**

   | Municipality | Lowest band | Next band | Proof |
   | --- | --- | --- | --- |
   | Kehtna vald (in force 18 Apr 2026) | 0.01 to 4,999.99 EUR excl. VAT: one offer; the vallavanem, deputy, head of department or head of a municipal body decides | 5,000 to 29,999.99 EUR: at least two offers where possible; written contract from 5,000 EUR | `f6cf5e92` |
   | Muhu vald (in force 31 Oct 2026) | below 3,000 EUR excl. VAT: one supplier | 3,000 EUR up to the lihthanke piirmäär: "vähemalt kolm pakkujat" where possible; results go to the vallavalitsus or head of body for approval | `45e67840` |

   - So a dock set below 50,000 EUR is a "hange alla lihthanke piirmäära" decided by the official in charge and approved by the vallavalitsus ⚠ (our reading of two samples; Kehtna's bands still follow the old 30,000 limit).
3. Real example of a municipal drone buy: none found ⚠.

## D. How the money flows
1. **Sources.** State bodies from the state budget; the government sends the draft budget to the Riigikogu "hiljemalt kolm kuud enne eelarveaasta algust" (RES § 38 (1)) `049b5b15`. Municipalities from their own budget, year 1 Jan to 31 Dec (KOFS § 4) `e82d5c36`.
2. **Budget calendar.** State and municipal budget years start 1 January `a8d1c8e0`, `e82d5c36`; a municipality without a budget may only make spending that is due by law (KOFS § 24) `4c16e985`; budgets change by lisaeelarve (KOFS § 26) `6061f45b`.
3. **Budget line.** ⚠ (operating vs investment for drones not found).
4. **Grants.** EU Internal Security Fund: 444,450 EUR of the ELIX-XL project `faed8d68`. Foreign-aid money: the foreign ministry gave 214 500 EUR to send Päästeamet drones to Ukrainian police demining units and buy new ones `9ef11ef7`. BMVI, UCPM and Interreg drone projects ⚠ not checked.
5. **Free or provider-funded models.** None found ⚠.
6. **Where published.** Municipal budgets on the municipality's website `d13177e0`; tenders in the riigihangete register and on TED `fe3e786c`; procurement plans and rules are public (RHS § 9 (6)) `69e1754e`.

## E. Buying routes and money bands
1. **Law.** Riigihangete seadus (RHS), current version 103072026007 in force from 1 Nov 2026 `a5ba2f96`; the amending act RT I, 03.07.2026, 3 `fb8d1073`. Values count "käibemaksuta" (§ 23 (1)) `976f72bd`.
2. **Small-purchase limit.** "Lihthanke piirmäär ... on: 1) asjade või teenuste hankelepingu korral 50 000 eurot" (§ 14 (1), in force 1 Nov 2026; 30,000 before) `a5ba2f96`, `fb8d1073`. Below it, the buyer follows its own hankekord, which must cover "alla lihthanke piirmäära jäävate asjade ostmise" (§ 9 (4) 3)); a hankekord is required when planned supplies and services exceed 80,000 EUR a year (§ 9 (1)) `69e1754e`.
3. **Bands above.**

   | Band (supplies, services) | Procedure | Publication | Proof |
   | --- | --- | --- | --- |
   | Below 50,000 EUR | Own hankekord | Municipal website (Muhu § 14) ⚠ not saved | `a5ba2f96`, `45e67840` |
   | 50,000 EUR to the EU threshold | lihthange rules of chapter 3, part 1 (§ 15 (1)); simplified procedure § 152^1 | riigihangete register | `63eb8382`, `1abc44e7`, `a5ba2f96` |
   | From 140,000 EUR (state) or 216,000 EUR (others) | International procedure (§ 15 (2)): open or restricted by default (§ 48 (1)) | TED | `63eb8382`, `f4252c57`, `c9ea11e2` |

4. **Utilities and defence.** Defence and security supplies and utility supplies: lihthanke piirmäär 100,000 EUR (§ 14 (1) 2)) `a5ba2f96`.
5. **Frameworks and central purchasing.**
   - Central purchasing: the government "võib nimetada keskse hankija" (§ 42 (2)) `b834289f`. The Riigi Tugiteenuste Keskus (RTK) "on avaliku sektori ... riigihangete korraldamisel vabatahtlik keskne hankija" `001a520f`. The task brief named RMIT; its own site says RmIT is the finance ministry's IT centre, not a central buyer `9dc3f92c`.
   - Joint purchases: "Ühishange on kahe või enama hankija sõlmitud kokkuleppe alusel korraldatud ühine riigihange" (§ 43 (1)) `da90f616`.
   - **No drone framework run by RTK was found** ⚠. Päästeamet's 2025 contract is a needs-based supply contract for its own units `aa93e7fb`; the Kaitseliit contract runs "24 kalendrikuu jooksul" `507f6211`.
6. **Rental, leasing, drone as a service:** not found ⚠.
7. **Innovation procurement:** "Hankijal on õigus luua innovatsioonipartnerlus" (§ 48 (2)) `c9ea11e2`.
8. **Gifts:** Päästeamet gave 12 drones to Ukrainian police `9ef11ef7`; rules for accepting a donated drone ⚠.
9. **Urgency and single supplier:** negotiated procedure without notice below the EU threshold (§ 50) `a76d5ef1`; exemptions (§ 11) `47e71613`.
10. **Changes in the last 24 months:** the 1 Nov 2026 reform (block A3) `a5ba2f96`, `fb8d1073`, `2e10a44f`.
11. **Complaints:** the riigihangete vaidlustuskomisjon hears complaints (§ 185 (1)) `f53b45b6`. Its decision register ⚠ not searched.

## F. Permissions to fly drones and docks
1. **State aircraft?** Yes for police, customs, rescue and border: "Riiklik õhusõiduk on avaliku võimu volitusi omava asutuse või tema nimel avalikes huvides tegutsev ning riigi kontrolli all ja vastutusel olev õhusõiduk" for "sõjalise kaitse, tolli, politsei, otsingu- ja päästetööde, päästesündmuse lahendamise, piiri- ja rannikuvalve" (§ 5 (3), in force 28 Jun 2024) `8a5d49f3`. The aviation act applies to state aircraft too "kui seaduse või välislepinguga ei ole sätestatud teisiti" (§ 2 (1)) `6c4952b9`. Defence League aircraft are "Kaitselennunduse õhusõiduk" (§ 5 (3^1)) `8a5d49f3`. Municipal drones are civil ⚠ (our reading).
2. **Registration:** operators register in the "lennuohutuse järelevalve infosüsteemis" and Transpordiamet issues a number (§ 46^20) `dd231ae1`; the portal is LOIS `be7e9e78`. Not public ⚠.
3. **Operator approval and training:** flying without remote-pilot competence is banned (§ 46^19 (2)) `520c795a`; open and specific category, "Erikategoorias lendamiseks tuleb taotleda erikategooria käitamisluba" `be7e9e78`, `15469bbb`.
4. **BVLOS and docks:** no Estonian rule names docks ⚠. A dock would need a specific-category permit from Transpordiamet ⚠ (our reading of § 46^24) `15469bbb`.
5. **Airspace:** the government sets restricted areas and drone geographical zones; PPA, the security police, Päästeamet, Kaitsevägi, MTA, Keskkonnaamet and Transpordiamet may set temporary zones (§ 4^1 (1), (2)) `758e82d9`. Over objects guarded by the police, flights need a PPA permit, asked "vähemalt 5 tööpäeva enne"; near the eastern border PPA asks about GNSS jamming `9176a10c`. Zone map: "Kõige täpsem info alade ja piirangute kohta on leitav kaardirakendusest" `be7e9e78`.
6. **Camera and privacy:** the data protection inspectorate's camera guide has a drone chapter: filming from a drone "on isikuandmete töötlemine" when people can be identified ⚠ (quote shortened; see the page) `94ef5335`. Police camera rules ⚠ not read.
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** Transpordiamet permits `be7e9e78`; Transpordiamet takes no position on Chinese drones `f80fc541`.
9. **Public records:** TED and the riigihangete register for buys `aa93e7fb`; PPA permits ⚠ not public.
10. **Dock permit time:** unknown ⚠.
11. **Policy on Chinese drones (DJI): a risk view, no ban.**
    - RIA analyst (29 Dec 2025): Estonia shares the US concern "ning kindlasti on seal reaalne risk"; the risk comes from the "struktuursest ja õiguslikust raamistikust" in which the devices exist `f80fc541`.
    - Transpordiamet: "Me ei tegele julgeolekuohu monitoorimisega ning selle põhjal keeldude väljastamisega" `f80fc541`.
    - Defence: DJI drones are still in Kaitsevägi and Kaitseliit stores, mainly for training; about three quarters of the Defence League's training drones are Chinese; Meridein modifies them; RKIK consults RIA and the foreign intelligence service (Jan 2026) `dc477342`.
    - Law: from 1 Nov 2026 tenders must weigh "julgeolekuriskide" (RHS § 2 (2)) `2e10a44f`. Nothing in the act names a country or DJI ⚠.
    - **So a DJI lead is possible in Estonia today**, but the security-risk clause gives a buyer grounds to exclude one ⚠ (our reading).

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Law, accounts | riigiteataja.ee | Riigi Teataja | All acts, every version; municipal regulations (hankekord) | Free | Blocks court-ruling paths and a list of single acts | Public data feed `/public-api/api/v1/akt/<id>/blob-html` and `/blob-xml`; abbreviation list `/akt/lyhendid` | `a5ba2f96`, `8a5d49f3`, `45e67840` | Proof pages (publisher's text) | None |
| 1 | Accounts | agri.ee; rescue.ee; politsei.ee; 112.ee; vanglateenistus.ee | Ministry; Päästeamet; PPA; Häirekeskus; prisons | Municipality count, stations, units | Free | rescue, politsei, 112: all allowed, crawl-delay 10; vangla.ee: no `*` group | None seen | `bda4cebb`, `a4ee7a02`, `c26f1c79`, `56148480` | Universe import | None |
| 2 | Decisions | Municipal websites and Riigi Teataja | Municipalities | Budgets, hankekord | Free | not checked ⚠ | Riigi Teataja feed | `45e67840`, `f6cf5e92` | Saved search ⚠ | None |
| 3 | Tenders | TED (buyer country EST) | EU Publications Office | EU-level notices; 71 Estonian drone hits since 2017 | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `aa93e7fb`, `242354e5`, `2de2f911` | Tender connector | None |
| 3 | Tenders | riigihanked.riik.ee (riigihangete register) | RTK | All Estonian notices incl. below EU level | Free | No robots file (404) | Notice pages at `/rhr/api/public/v1/notice/<id>/html`; search API not found ⚠ | none saved | Tender connector ⚠ | ⚠ |
| 3 | Complaints | vaidlustuskomisjon | Rahandusministeerium ⚠ | Decisions | Free ⚠ | not checked | ⚠ | none | ⚠ | None |
| 4 | Budget | fin.ee; Riigi Teataja | Rahandusministeerium | Thresholds, budget law | Free | fin.ee: Drupal default | None | `f4252c57`, `049b5b15` | Proof pages | None |
| 5 | Grants | siseministeerium.ee; politsei.ee | Ministry, PPA | ISF projects | Free | siseministeerium: Drupal default | None | `faed8d68` | Saved search | None |
| 6 | Permission | transpordiamet.ee; politsei.ee | Transpordiamet; PPA | Drone rules, permits, zones | Free | transpordiamet: Drupal default | None | `be7e9e78`, `9176a10c` | Proof pages | None |
| 7 | Privacy, cyber | aki.ee; ria.ee | AKI; RIA | Camera guide, cyber views | Free | Drupal default | PDF | `94ef5335`, `f80fc541` | Proof pages | None |
| 8 | Parliament | riigikogu.ee | Riigikogu | Questions, answers, infotund | Free | crawl-delay 5; blocks `/ru/` and theme paths | ⚠ | `4f00dde5` | Saved search ⚠ | None |
| 9 | Training | sisekaitse.ee | Sisekaitseakadeemia | Pilot training, drone buys | Free | allows all | None | `6508c5c4` | Lead only | None |
| 10 | Events | ⚠ not searched | | | | | | none | ⚠ | ⚠ |
| 11 | News | err.ee; postimees.ee; delfi.ee (geenius); Google News | Media | Police, rescue, drone policy | Free; delfi answered `403` to curl but saved through the app | err.ee: no `*` or Claude group; postimees: crawl-delay 60, blocks search; delfi: blocks search and comments, has an anthropic group ⚠ (rules cut); **news.google.com forbids anthropic-ai, ClaudeBot, Claude-Web** | Google News RSS | `f80fc541`, `de4626e6`, `593ba547`, `6f2452a3` | Saved search; Google News | None |
| 12 | Dealers | droon.ee | Meridein Grupp ⚠ | DJI Dock prices, product news | Free | blocks shop and admin paths | None | `8ca5fa22`, `30e0fde9` | Lead only | None |
| 13 | Competitors | ⚠ none found | | | | | | none | ⚠ | ⚠ |
| 14 | Job ads | **not searched** ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies | Free | not needed | Wayback API | none used | Fallback | None |

Other hosts checked: emta.ee, stat.ee, keskkonnaamet.ee, eans.ee, terviseamet.ee and tervisekassa.ee use the Drupal default file; kaitseliit.ee blocks WordPress paths; www.rmit.ee and www.kapo.ee have no robots file (404); www.mil.ee gave no answer.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Estonian, Estonian pages only.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Estonian (`et`) list and `EE` is not in `COUNTRY_LANGUAGE`, so Estonian agencies are searched with the English list (drone, drones, UAV, UAS, unmanned aircraft; dock, drone-in-a-box, DFR, drone station, nest, ...). Of those, "drone as first responder" `de4626e6` and "Drone-in-a-Box" `30e0fde9` appear on saved Estonian pages, plus Dock 2 and Dock 3 and Matrice 4D from `VENDOR_WORDS` `8ca5fa22`. The Estonian words are different: droon has case forms (drooni, droone, droonid, droonide), and the dock words are pesadroon, droonijaam, droonipesa (below).

1. **Drone:** droon, droonid, droonide, drooni `593ba547`, `f80fc541`; mehitamata õhusõiduk `520c795a`; mehitamata õhusõidukid `6f3881b6`; droonipark `2a6351ed`; droonipiloot `604dc4f3`; kaugpiloot `520c795a`.
2. **Dock:** pesadroon, pesadroonid `b00f1fc4`, `de4626e6`; droonipesa `de4626e6`; dokkimis- ja laadimisjaamades `de4626e6`; droonijaam `3383b63c`; dokidroonid `30e0fde9`; Drone-in-a-Box `30e0fde9`; Docking Station `8ca5fa22`. Note: Keila Droonipesa is a Defence League drone training centre, not a dock ⚠ (search snippet only).
3. **DFR:** "drone as first responder", "droon kui esmareageerija" `de4626e6`; "esmaseks reageerimiseks" `b00f1fc4`.
4. **DJI as written:** "DJI Dock 2 (Overseas Edition)", "DJI Matrice 4D", "DJI Matrice 4T" `8ca5fa22`; "Matrice 4D ja 4TD" `30e0fde9`; "Matrice 3DT" `3383b63c` (local spelling, not M3TD); "Mavic 3 E ja T", "Matrice 4 E ja T" `2a6351ed`.
5. **Competitors and other drone players:** ELI OÜ (ELIX-XL) `faed8d68`; Market Group OÜ `242354e5`; Meridein `6f3881b6`; Defsecintel Solutions OÜ (counter-drone) `fe3e786c`; Citymesh and Nokia named only as foreign examples `de4626e6`. No Skydio, Flock, BRINC or Axon customer seen in Estonia ⚠.
6. **Agencies:** Politsei- ja Piirivalveamet `dd3a33c5`; PPA `20cf96cd`; prefektuur `c199682c`; kaugseiregrupp `604dc4f3`; Päästeamet `8a17afc7`; päästekomando `a4ee7a02`; vabatahtlik päästekomando `a4ee7a02`; Häirekeskus `c26f1c79`; Kaitseliit `16dbd792`; vanglateenistus `56148480`; Keskkonnaamet `2a6351ed`; Sisekaitseakadeemia `6508c5c4`.
7. **Procurement:** riigihange, lihthange, lihthanke piirmäär, rahvusvaheline piirmäär `a5ba2f96`; hankekord, hankeplaan `69e1754e`; keskne hankija `b834289f`; ühishange `da90f616`; raamleping `165b36bc`; innovatsioonipartnerlus `c9ea11e2`; vaidlustuskomisjon `f53b45b6`; väljakuulutamiseta läbirääkimistega hankemenetlus `a76d5ef1`.
8. **Decision and budget:** volikogu, eelarve `8ad16491`; lisaeelarve `6061f45b`; vallavalitsus `45e67840`; vallavanem `f6cf5e92`.
9. **Permission:** erikategooria käitamisluba `be7e9e78`; käitamisteatis `15469bbb`; geograafiline ala, ajutine geograafiline ala `758e82d9`; lennuluba `9176a10c`; riiklik õhusõiduk `8a5d49f3`.
10. **Counter-drone (keep apart, not DFR):** droonitõrje `367eb5cd`; droonituvastus `fe3e786c`; drooniradar `6f2452a3`; droonipolitsei `97612bd5`.
11. **Events:** ⚠ not searched.

Suggested Estonian list ⚠ (owner to approve): drone: droon, droonid, droonide, drooni, mehitamata õhusõiduk; dock: pesadroon, pesadroonid, droonipesa, droonijaam, dokkimisjaam, "drone-in-a-box"; agency: politsei, PPA, päästeamet, päästekomando, häirekeskus. And add `EE: "et"` to `COUNTRY_LANGUAGE`.

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | PPA | Nine ELIX-XL drones from ELI OÜ (2018, ISF) | No dock; Estonian maker | Official (PPA) | `faed8d68` |
   | PPA | Eight water-landing drones (award 2026) | No dock; maker ⚠ | Official (TED) | `2de2f911` |
   | PPA, kaugseiregrupp | Thermal-camera drone in a forest search (Alutaguse, Aug 2026) | No dock; maker ⚠ | Official (PPA) | `604dc4f3` |
   | Päästeamet | Three types of drone from Meridein, 164,753.95 EUR (2023) | No dock; DJI dealer | Official (TED) | `6f3881b6`, `f6beeac6` |
   | Päästeamet | Needs-based drone contract, 600,000.00 EUR estimate, Market Group OÜ (Jan 2026) | No dock; maker ⚠ | Official (TED) | `aa93e7fb`, `242354e5` |
   | Päästeamet, Aravete station | A drone of just over 7,000 EUR with thermal camera, light and speaker | No dock | Local press | `593ba547` |
   | Kaitseliit | Drones from Meridein over 24 months, 260,177.00 EUR (2023); DJI in training | No dock; DJI | Official (TED); press | `507f6211`, `dc477342` |
   | Keskkonnaamet | About 50 drones, mainly DJI (Mavic, Matrice 4 E and T) | No dock | Official | `2a6351ed` |
   | Sisekaitseakadeemia | Drone awards 2022, 2023 | No dock; maker ⚠ | Official (TED) | `6508c5c4`, `6303b368` |

   **No public-safety dock was found in Estonia** ⚠. Docks are used "oluliste suurte ehitusobjektide igapäevaseks ülemõõtmiseks" (owner not named) `de4626e6`.
2. **DJI dealers and integrators:** Meridein (Droon.ee), winner at Päästeamet and Kaitseliit `6f3881b6`, `507f6211`, `f80fc541`; GPS Eesti and Droonimaailm.ee ⚠ (search snippets only). Market Group OÜ (Päästeamet 2026) `242354e5`, maker ⚠.
3. **Competitors and dock networks:** none with an Estonian public-safety contract ⚠.
4. **Bodies, events, media:** ERR `f80fc541`, Geenius `6f2452a3`, Järva Teataja `593ba547`. Events ⚠ not searched.
5. **Parliament:** the infotund of 10 Sep 2025 on drone incidents (counter-drone) `4f00dde5`; written questions on drones ⚠ not read.
6. **Price benchmarks:**
   - DJI Dock 2 (Overseas Edition): 8,000.00 EUR; Docking Station DBOX M3: 27,900.00 EUR; DJI Matrice 4D: 6,815.00 EUR (Droon.ee list prices, VAT not stated) `8ca5fa22`.
   - Aravete station drone: "veidi üle 7000 euro" `593ba547`.
   - Päästeamet 2023: 164,753.95 EUR for three drone types `6f3881b6`; Kaitseliit 2023: 260,177.00 EUR `507f6211`; Päästeamet 2025 estimate 600,000.00 EUR `aa93e7fb`. VAT not stated on the TED pages ⚠.
   - No dock rental or dock service price found ⚠.
7. **Dealer channel:** public bodies buy by single tenders; Meridein is the DJI channel to rescue and defence `6f3881b6`, `507f6211`, `dc477342`.

## J. Gaps and owner decisions
1. **Päästeamet's drone contract with Market Group OÜ** `242354e5`: which makes, and can docks be called off under it? Ask for the procurement documents (riigihangete register).
2. **Who builds a dock pilot?** The ERR op-ed `de4626e6` proposes a cross-agency pilot; find who the writer represents and whether PPA or Päästeamet have answered.
3. **Chinese-drone policy:** watch RIA and the new RHS § 2 (2) security-risk clause `f80fc541`, `2e10a44f`. Is a DJI dock at PPA realistic while PPA leads counter-drone work?
4. **Approve the Estonian word list** in H, and add `EE: "et"` to `COUNTRY_LANGUAGE`. Today EE is searched in English. Decide whether Russian words are needed for Ida-Virumaa.
5. **Tender sources:** add a TED connector for EE (works; 71 drone hits since 2017); find the riigihangete register's open data for below-EU tenders.
6. **Gaps (not reached):** PPA prefecture list and drone fleet count; Päästeamet regions and drone count; ambulance providers; MTA and prison drone use; county count from an official page; ports and airports; vaidlustuskomisjon decisions; Riigikogu written questions on drones; ISF, BMVI and UCPM projects since 2021; job ads; events; police camera law.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not cited (do not cite):
- `edb40aac` politsei.ee/et/struktuur: PPA error page (`404`), **text does not match the address**; the PPA structure is still a gap.
- `dbc30c93` TED 324865-2022 (Päästeamet award, 2022): title and buyer only, no winner or value.
- `40276607` Kehtna valla hankekord § 2 (procurement plan rule), read for context.
- `c7476acf` Muhu valla hankekord § 10 (written contract above 3,000 EUR), read for context.
- `62e25596` Päästeseadus § 2, read for context.
- Every EE page's text was checked against its address and title; one mismatch found (`edb40aac`).

## Full page ids
Every id in this file, in full, with its address (law paragraphs saved as the publisher's text show their Riigi Teataja address with a paragraph anchor; pasted texts keep the address they came from in their first lines):
```
001a520f-da52-4fdf-931c-4d39c3027742 https://rtk.ee/riigihangete-korraldamine/riigihangete-korraldamine/kliendid-ja-kontaktandmed
049b5b15-d574-4a76-9c96-ad22c320f330 secura://pasted_text/92b791e5ba8a719f73d2e6444be8263d07b7bdbaca0eb4a7daa662762897ec68
15469bbb-9351-414c-b56b-ddcd9635bf35 secura://pasted_text/e86c39bda2c41e92329d861019b026e08506e051de82a932d45d8e65f4fc3280
165b36bc-74a2-43af-b93f-2f4630fdef58 secura://pasted_text/0a254768dbc8e0263454815a15a6acc27aa7b33ed798af38b9df082be04c9d83
16dbd792-f3b3-49d9-a46b-8a954c4ee6c1 secura://pasted_text/765a259e0246cfff53e586f13a14c826cc50c539a4c5880312f70f86bb07abf8
1abc44e7-7787-4833-8097-57aefc026a34 secura://pasted_text/a2eb67d48b0a8f470ced7a8aa5823a826e1197a6e790afb002092d78ee7a9950
20cf96cd-40b4-4ca0-9470-221953f301e6 https://www.politsei.ee/et/ppa-lugu-ja-vaeaertused
242354e5-1f8a-485a-a811-72dc1406835f https://ted.europa.eu/en/notice/-/detail/42204-2026
2491eb78-f695-4432-8b63-af1fc904040e secura://pasted_text/f15eca65f87966bbaa5f2e2949d723f5f0a2bad8efc6fd3006fb1883e7ddc7a0
2a6351ed-421d-4059-9b6a-a58907d0f4f6 https://www.keskkonnaamet.ee/keskkonnateadlikkus-avalikustamised/kaugseire/droonide-kasutamine
2de2f911-8d7d-4f53-8e2e-7d6d3ec5782e https://ted.europa.eu/en/notice/-/detail/572880-2026
2e10a44f-c286-4f3c-a5de-a3b194069b20 secura://pasted_text/f56f60e0f4343418f98d3e78408b3bbb513ac1dea6a36524a6a2cd3e2d69d9a1
30e0fde9-346f-421b-9f49-cc211e106228 https://droon.ee/dji-dock-3-jarjekordne-uus-tase-automaatsetes-droonioperatsioonides/
3383b63c-04ba-4b2b-a7d7-1f122cd0aa91 https://droon.ee/dji-dock-2-uus-palju-kompaktsem-ja-innovatiivsem-droonijaam/
367eb5cd-fa5e-40e6-95ed-2c4de04e6f44 https://www.siseministeerium.ee/uudised/siseminister-taro-droonitorje-fookus-laieneb-nuud-kogu-eestile
40276607-a6b8-4edf-9486-2ef75e593a0b secura://pasted_text/0fc45dc5bf352609014d1255ca027d795dc0e5108fd1134ad42d34c7afed27e5
45e67840-0856-4b9a-8b80-90bd9b4dcaf6 secura://pasted_text/7de068d4fc06fbb32fe60e5f72da902ce8e443003025f00246eea2557009203f
47e71613-9cca-4763-85eb-00ce8850fabf secura://pasted_text/37f5359fce6794304763e1d3ad34ff23b719f5475fdf243ad4e83114ae54dc36
4c16e985-1b02-4a30-a359-c120f6c7869e secura://pasted_text/f46dab7057d176ca74b9e84ac4e1f8a2c56bf7f62906e5890c65869a55ab6418
4f00dde5-8827-4955-9d09-5e3cbfe656e9 https://www.riigikogu.ee/pressiteated/riigikogu-infotunni-fookuses-olid-drooniintsidendid/
507f6211-719e-422a-824e-24a3942a8fb8 https://ted.europa.eu/en/notice/-/detail/757892-2023
520c795a-ed66-4dc8-a3a2-ea48bdd45bf2 secura://pasted_text/21ce21f98f48c004b63f7c2bbc8c773bf1805ca6ade1a83938dcae0a1fcdf629
56148480-075e-40cf-bb36-bba7b7cf1a65 https://vanglateenistus.ee/asutus-uudised-ja-kontaktid/vanglateenistusest/mis-vanglateenistus
593ba547-a366-43f6-b8e9-e866a44cfaad https://jarvateataja.postimees.ee/8539205/paastjad-kasutavad-paaste-ja-otsingutoodel-jarjest-rohkem-drooni
604dc4f3-ccf0-490f-bbac-5e07da1ddf5e https://www.politsei.ee/et/uudised/politsei-juhatas-drooni-abil-metsas-eksinud-mehe-turvaliselt-tagasi-13709
6061f45b-80a9-44d2-9443-9955fbe7297c secura://pasted_text/ee6703fbcc2181995b94f30d8f354f935719b0a1338ab744ae7b06053cb76ecb
62e25596-5d5e-4e37-b938-a726e868e565 secura://pasted_text/483697ab6e009f540f005e4982f4bc11b44b6677f150c61ed0cdda8cb9f60dc7
6303b368-5f33-49f8-9a09-36dc6cd7fb31 https://ted.europa.eu/en/notice/-/detail/70183-2023
63eb8382-b813-4172-bc6c-8461e6d2adca secura://pasted_text/243776c7fa805969a1f7933b641a8bcd666ba5118c4cd804b816f5382dd97541
6508c5c4-1dc2-4c35-a89b-703666585d75 https://ted.europa.eu/en/notice/-/detail/646836-2022
69e1754e-6358-4d01-aef7-cad1800d4009 secura://pasted_text/3ca8820825cbfc420ab2f3edd02e1b572c724f813bd6f479050b0f67c048f15b
6c4952b9-82fb-477a-8c6a-6f25e4dc5253 secura://pasted_text/577fef1dd7191df54030fbaf4d7947dd15307f6dfed575a47e83f1b4471c3d58
6f2452a3-5821-4113-9119-7ba78befa087 https://geenius.delfi.ee/artikkel/120566380/fotod-politseil-on-radari-abil-reaalajas-ulevaade-koigist-eesti-kohal-lendavatest-droonidest
6f3881b6-7dba-4af2-8144-9e7a856e5d90 https://ted.europa.eu/en/notice/-/detail/530456-2023
758e82d9-e108-47e1-a7b9-5cf3872b3122 secura://pasted_text/08f970d0e6452deee5dd5774cf8233d7a41642de910aa3bd09c8e6b46d67ae6a
8a17afc7-b9c3-4103-80bf-87fb9df3b639 https://ted.europa.eu/en/notice/-/detail/666471-2025
8a5d49f3-dcf1-4220-af46-ba6b56e26152 secura://pasted_text/cf8efc0a61f6f519bd45675d03b752748d7ea48ae4fff6fd9421eaa0706751a3
8ad16491-7306-4d3c-ae95-0f02ddbc7fb0 secura://pasted_text/9fc0406c59996695565347b52a75ae9eeb72779a4f025a24e472b81a14a26329
8ca5fa22-4c7a-4f60-9602-ebcf45b57bcb https://droon.ee/tootekategooria/droonid/
9176a10c-ce6c-42f6-b102-4fde31073087 https://www.politsei.ee/et/lennuloa-taotlemine
94ef5335-8c6a-4726-8445-6b7838ee2985 https://www.aki.ee/sites/default/files/dokumendid/kaamerate_juhend_10.11.2021.pdf
97612bd5-f49b-4bda-a67e-a91cf7468065 https://www.err.ee/1609980090/politsei-voib-edaspidi-alla-tuua-iga-drooni-millel-riiklikud-nouded-taitmata
976f72bd-4e82-4cfb-aff9-627fc7574258 secura://pasted_text/f75e0f70414a2806c9ffa62533bf3e4b31c7d1fbfae29736b266242e77622d45
9dc3f92c-d866-4c43-8730-ea0e504c45c9 https://www.rmit.ee/
9ec03ffa-0041-452f-820c-0b36e7078ab1 secura://pasted_text/21ca88e0fd197bc3ee3f71d51cf1988570ff7bd4fefc3338e1ec5e862baceb8e
9ef11ef7-60f1-415e-806e-c308d7811171 https://www.rescue.ee/et/uudised/paeaesteamet-saatis-ukrainale-droone-2068
a4ee7a02-a1d4-4c30-b6af-751027d53652 https://www.rescue.ee/et/paeaestekomandode-kaart
a5ba2f96-675e-4aa4-b0f8-ef2772d152eb secura://pasted_text/0a74a270cac6a4b2af0a3d76353964b74b3c51023773e3429ae825e31ca80fce
a76d5ef1-75e8-4bef-b636-760dc9f7c1bb secura://pasted_text/d4c17ab9b6a24e062fbcc7cdfcdacc8d20487639f158c2366bc1735ee88b5dc9
a8d1c8e0-f28a-48c8-bd0d-e420a682661d secura://pasted_text/940b705bc800ffdbc8d2ec1de4a214bfba137004d2e6cfdc0ffb32f35c2c0129
aa93e7fb-cad0-450a-b33e-1157d198b069 https://ted.europa.eu/en/notice/-/detail/665805-2025
b00f1fc4-b669-4158-b92b-f18e45a6fe50 https://sonaveeb.ee/search/unif/est/eki/pesadroon/1/est?uilang=et
b0a07fd9-cdfc-4a8b-949a-5842f523d5a6 secura://pasted_text/27e456757d02c8960638a6da66fe5a1acbaa27151f81ddb19ae22dd0469f39ce
b834289f-49bd-4d6b-80d6-9148ba884e32 secura://pasted_text/f02c2b319bc246221b3af3b12d7aecee8cba0df553b0a85ea4f2c77fce946943
bda4cebb-efa2-47c9-ad7f-e8cc63d029bc https://agri.ee/regionaalareng-uhistransport/kohalikud-omavalitsused
be7e9e78-348c-4a45-aff2-ad8e35fda2c2 https://transpordiamet.ee/lennundus-ja-lennuohutus/droonidmehitamata-ohusoidukid/droonide-lennutamise-reeglid
c199682c-7f05-482c-942c-48b7cf0458b7 https://www.err.ee/1609958891/politsei-tahab-liiklusjarelevalves-kasutusele-votta-droonid
c26f1c79-ff0c-4b29-8f99-663a93740511 https://www.112.ee/et/haeirekeskus
c7476acf-f69d-482b-80da-16897419d726 secura://pasted_text/9a1f4e3e239ac9e1329d8dc4042ae7f09299ea7fd0e19d3feb8a00d8dda50574
c9ea11e2-1719-4885-a449-6496e2a65e8d secura://pasted_text/72913959c7d098e14ce2dc352a587ab2bddc66a46223f6a7f4b9d10d8c36450d
d13177e0-9e90-49ea-a065-530f52f330ae secura://pasted_text/2b19b5e63007ba3157be8403fb4036e927f01aaa5cd8337ff8d375d7356166dd
da90f616-70c6-49d7-aab5-c1ddbea96ca0 secura://pasted_text/fa49a8b9ab53e260e505feae397dff3fd7beab7c6cd93b38cc6c8813f62eb291
dbc30c93-9bec-445f-96a3-d913a07b322d https://ted.europa.eu/en/notice/-/detail/324865-2022
dc477342-2a57-4e7a-b495-44a4e6a35c70 https://www.err.ee/1609914518/kaitsevagi-kasutab-valjaoppes-peamiselt-hiina-droone
dd231ae1-7017-44f1-8105-989db736382a secura://pasted_text/d3705c1781f65b298662f79ee39e0f2c73f6e54c0333b42eaaf67f74cffed9ef
dd3a33c5-1e67-4045-8b93-0a3019b675b5 secura://pasted_text/17305ebf23f8f442e9d0008f5f76abe9b912f375d6fd26f55765c94249e7837f
de4626e6-0739-44e0-9aa1-8773eef6362f https://www.err.ee/1610066392/veiko-randlaine-pesadroonid-tooks-avalikus-teenistuses-targema-reageerimise
e82d5c36-17a8-4c8b-af60-1f3990050e01 secura://pasted_text/a524ec288ef7ef9e95cbfd10fb24ed5d07cdddcd899d8674e7644363f21a26fe
e8aa359b-78f0-49b7-8fe0-da1a45cdea46 secura://pasted_text/5791e3b35b3d935c39670dd4e6c4c4a4cda29c018190dd2b6f765bf9e8d5b7ec
ece6ef70-84a4-482a-858e-1fc47725c107 secura://pasted_text/d898a08b2d76f0991ed79653c225e028f47b528fa797f647abd7de763b02ddcd
edb40aac-1625-4c2b-834e-b9b4beaaf08a https://www.politsei.ee/et/struktuur
f4252c57-e47e-4a46-8576-2c5de708aa9e https://www.fin.ee/kasulik-teave-oigusaktid
f53b45b6-0746-4a35-b9c6-73b00cca5c88 secura://pasted_text/4d333259156fb23e482829757a14a01bc1f6454bfd6b85f04ec18e25c01fdd2b
f6beeac6-7c5e-40a8-b767-97d316c8465c https://ted.europa.eu/en/notice/-/detail/497163-2023
f6cf5e92-c91d-4374-a636-576bcd87b3e4 secura://pasted_text/e73a4a7c84462835abf24d740012697b38e40f5b70ab5b09578a81ff562b97b4
f80fc541-f9ae-46f1-be0f-4d26d0e7ac19 https://www.err.ee/1609897027/ria-peab-hiina-tootjate-droone-reaalseks-riskiks
f97391c9-6232-42de-85ff-528f64aa782f secura://pasted_text/177eeadd623b62a3ac8da5ecd0cf8fdecaef348fe5e41988914c4a522906bb9a
faed8d68-dbdc-494d-bfa3-2f985b796288 https://www.politsei.ee/et/uudised/ppa-hankis-piiriturvalisuse-tagamiseks-militaardroonid-40
fb8d1073-cd85-4c92-81e5-eec4fcb355ef secura://pasted_text/691791b78e4b3dad47a19637741d3a062378ea4824ae3cd3c1f2476408ab2cc8
fe3e786c-fa4a-4d48-a548-fb1593f72459 https://ted.europa.eu/en/notice/-/detail/572180-2025
```
