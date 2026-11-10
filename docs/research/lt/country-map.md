# Lithuania: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show LT <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are EUR as printed. Lithuanian pages write thousands with a space (70 000 Eur) and decimals with a comma; this file writes 70,000 EUR. VAT (PVM) is stated only where the page states it. Laws are cited from the consolidated texts on **e-Seimas** and **e-tar.lt** (the Seimas and the Register of Legal Acts). Both answer plain fetches with a Cloudflare bot check; we never solve it, so the consolidated texts were saved through the app's normal path (our fetch, then Firecrawl). The procurement law saved in full (536,775 characters, "Suvestinė redakcija nuo 2026-11-01 iki 2026-12-31") and the aviation law in full ("Suvestinė redakcija nuo 2026-06-01 iki 2026-12-30").

## Summary
- **Vilnius already flies docked drones, and the police are testing drones that fly to calls.** The city company UAB "ID Vilnius" rents "12 bepiločių orlaivių (BO) bazinių stočių su BO ir valdymo sistemos" for public-space monitoring, rising by 24 more in years 2 and 3; awarded to IT logika for 1,899,956.16 EUR on 23 Feb 2026 `2bd103ea`, `fa489f5b`. The same day the police chief said: "Vilniuje startavo pilotinis projektas ... kartu su savivaldybe ieškome galimybės į tam tikrus įvykius reaguoti dronais", tested "pasitelkus keturis dronus" `6039c7a6`, `40a9d50a`. That the police pilot uses the ID Vilnius base stations is our reading ⚠.
- **The Vilnius docks are a competitor, not DJI.** DBOX, a Lithuanian drone-in-a-box maker with a "fully non-Chinese technology stack", says "ID Vilnius acquired a LUC certificate for urban BVLOS flights with DBOX systems" `5d1934a9`; ID Vilnius got Lithuania's first LUC in Apr 2025 and its page shows a "Dronų dėžė" `98a5ebd7`. Whether IT logika supplies DBOX is not stated ⚠.
- **Lithuania bars Chinese drones for a large group of public buyers.** Since 2022 the procurement law makes buyers in defence, strategic sectors, the state Safe Network and essential entities treat goods on a government list of CPV codes as a national-security threat when the maker is registered in a listed state (VPĮ art. 37 (9)) `db0d9be4`. The government's list names "Kinijos, Rusijos ir Baltarusijos" `57986690`; the China entry was reworded in Mar 2024 `6c538ac5`, and VPT told BNS that unmanned aircraft are on the goods list `371dda75`. A 2021 LRT investigation found DJI drones at the police and the border guard `2d4ec570`. **This makes a DJI dock at the police, border guard or fire service unlikely** ⚠ (whether each body is on the Safe Network list is not on a saved page).
- **Police, customs and interior drones are state aircraft.** a "Valstybės orlaivis" is one "krašto apsaugos, muitinės ir vidaus reikalų įstaigų naudojamas"; a "Valstybės bepilotis orlaivis" is one used by defence, intelligence and "statutinių įstaigų" `f00571e5`. Their use follows a rule set by the government's authorised body (aviation law art. 16 (9)) `f00571e5`: the LTSA order of 15 Oct 2024 Nr. 2BE-188, in force 1 Apr 2025 `3d5528b7`.
- **Small purchases: below 70,000 EUR for supplies and services is a "mažos vertės pirkimas"** (VPĮ art. 4 (3), excl. VAT) `db0d9be4`; an unadvertised survey and an oral contract are allowed up to 15,000 EUR `f10fbf23`, `1a01a1ab`. A rise to 80,000 EUR is only proposed ⚠ (law firm) `96a83dd5`. EU threshold: 140,000 EUR for central government, 216,000 EUR for others `159c9edf`.
- **Public safety buys drones in its own tenders:** the police department bought a drone kit from UAB Promaksa for 120,000.00 EUR (Aug 2026) `bd6156f5`, a DJI dealer `ad31c8ef`; the border guard bought drone systems from Edge Autonomy Riga for 1,918,000 EUR (2024) `423d8b1f`; the fire department got 10 drones through Interreg (2020) `23223bb6`.
- **Recommendation: treat Lithuania as a dock market that has started with a non-DJI maker, and work Vilnius first.** The ID Vilnius base stations and the police pilot are the only public-safety dock signals in the three Baltic states `fa489f5b`, `6039c7a6`, but they run on DBOX, which sells itself as non-Chinese `5d1934a9`, and the untrusted-country rule `db0d9be4`, `57986690` keeps DJI out of many public buyers. A DJI lead is realistic only at buyers outside that rule (most municipalities and their companies) ⚠ (our reading). Today there is no Confirmed DJI dock lead in Lithuania.

## A. Country basics
### A1. Languages
- Lithuanian is the state language ⚠ (the language law was not saved). For search: Lithuanian; Polish in the Vilnius region and Russian are minority languages ⚠ (our judgement).
- The app has no Lithuanian (`lt`) word list and `LT` is not in `COUNTRY_LANGUAGE`, so Lithuania falls back to the English list today (block H).

### A2. Levels of government
| Level | Lithuanian word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | valstybė; ministries and statutory bodies (statutinės įstaigos) | 1 | Yes | `f00571e5` |
| Counties | apskritys | 10 | No (statistical and territorial units) ⚠ | `7111f876` |
| Municipalities | savivaldybės | 60 | Yes; the administration buys (Telšiai rules) | `7111f876`, `636027b7` |
| Wards | seniūnijos | ⚠ count | Inside the municipality; a ward can buy small items (Telšiai) | `7111f876`, `636027b7` |

- "Šiuo metu Lietuvos Respublikos teritorija yra suskirstyta į 10 apskričių ir 60 savivaldybių" (Statistics Lithuania) `7111f876`.

### A3. Reforms in the last 5 years (since Nov 2021)
- Procurement and security: VPĮ art. 37 (8), (9) added by law XIV-954 of 17 Mar 2022 and changed in 2022 and 2024 `db0d9be4`; the untrusted-state list (government resolution Nr. 280 of 30 Mar 2022) changed by resolution Nr. 181 of 13 Mar 2024, in force 14 Mar 2024 `6c538ac5`, `57986690`.
- Aviation: the state drone definition and art. 16 (9), (10) added by law XIV-1911 of 27 Apr 2023 `f00571e5`; the LTSA order on state drones in force 1 Apr 2025 `3d5528b7`. The transport safety administration is now LTSA; the drone registration system is run by TKA `c7d61196`.
- Planned: higher small-purchase limits (80,000 EUR) ⚠ proposal only `96a83dd5`.

### A4. EU, EEA or neither, and which EU rules apply
- EU member. EU drone rules apply: since 1 Jan 2024 drones without a C class label fly only in the limited open category `c7d61196`; EU procurement thresholds apply `159c9edf`.

## B. The accounts, per segment
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | Policijos departamentas prie Vidaus reikalų ministerijos; the Lietuvos policijos mokykla signs its own lot | Yes, buys on TED | `275f19c1`, `dc100dce` |
| Public security | Viešojo saugumo tarnyba prie Vidaus reikalų ministerijos (VST) | Yes | `4dad831c`, `beef1237` |
| Border guard | Valstybės sienos apsaugos tarnyba (VSAT) prie VRM | Yes | `423d8b1f`, `459676f5` |
| Fire and rescue | Priešgaisrinės apsaugos ir gelbėjimo departamentas (PAGD) prie VRM; Klaipėdos priešgaisrinė gelbėjimo valdyba led the Interreg drone project | Yes ⚠ (who signs) | `23223bb6` |
| Riflemen's Union | Lietuvos šaulių sąjunga; buys drones with "nacionalinio saugumo reikalavimai" | Out of scope (defence) | `3e736c39` |
| Emergency call centre, EMS, customs, prisons | Bendrasis pagalbos centras, GMP, Muitinė, Kalėjimų departamentas ⚠ (no page saved) | ⚠ | |
| Municipalities | 60 | Yes | `7111f876` |
| Municipal companies | UAB "ID Vilnius", 100% owned by Vilnius city, 84 staff | Yes | `b8793a6c`, `fa489f5b` |
| Forestry, environment | Valstybinių miškų urėdija; the environment ministry's agency | Yes (TED) | `371dda75` |

### What counts as an account
- Policijos departamentas (and its units), VST, VSAT, PAGD, BPC ⚠, Muitinė ⚠ `275f19c1`, `4dad831c`, `423d8b1f`, `23223bb6`.
- The 60 municipalities and their companies; first among them Vilnius city with UAB "ID Vilnius" `7111f876`, `fa489f5b`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police (Policijos departamentas, state)
1. Need: the police chief (generalinis komisaras) announced the Vilnius pilot himself `6039c7a6`.
2. Buying: the department tenders itself: a drone kit bought from UAB Promaksa for 120,000.00 EUR (contract 3 Aug 2026) `bd6156f5`; "Specializuoti bepiločiai orlaiviai" for 4 to 8 sets plus 1 to 2 sets for the police school, under Interreg Lithuania and Poland (open, Oct 2026) `dc100dce`.
3. Champion titles (no names kept here): "policijos generalinis komisaras" `6039c7a6`; drone operations at ID Vilnius are led by its "bepiločių orlaivių operacijų vadovas" `98a5ebd7`.
4. Own dock or DFR plans: the Vilnius pilot, "Esant tam tikrai situacijai į įvykio vietą atskrenda dronas" `6039c7a6`.

### Vilnius city (municipal company)
1. ID Vilnius flies drones over the city "Nuo 2021 metų" `98a5ebd7` and plans a "dronų centro plėtros" with "bendradarbiavimo su policija" `564f30fb`.
2. Buying: a rental of base stations with drones and control system, with support and installation, estimate 1,900,000 EUR (notice 22 Dec 2025) `2bd103ea`; award to IT logika `fa489f5b`.

### Municipalities (general)
1. Telšiai (director's order, Oct 2025): up to 5,000 EUR excl. VAT the "pirkimo organizatorius, paskirtas direktoriaus įsakymu" buys; above 5,000 and below 70,000 EUR also an organiser named by the director's order `636027b7`. Wards may buy orally up to 5,000 EUR and in writing up to 15,000 EUR `636027b7`.
2. The national rules for small purchases are VPT's order Nr. 1S-97 (consolidated version from 10 Dec 2025) `f10fbf23`.

## D. How the money flows
1. **Sources.** State bodies from the state budget; EU funds: PAGD's drones came from Interreg V-A Latvia and Lithuania (LLI-267, PAGD share 265 395,12 EUR) `23223bb6`; the police's 2026 drones from Interreg VI-A Lithuania and Poland (LTPL00382) `dc100dce`.
2. **Budget calendar.** Telšiai's bodies enter next year's purchase needs "iki einamųjų metų lapkričio 15 d." `636027b7`. State calendar ⚠.
3. **Budget line.** Vilnius rents (nuoma) its base stations rather than buying them `fa489f5b`.
4. **Grants.** Interreg (above) `23223bb6`, `dc100dce`.
5. **Free or provider-funded models.** Rental with support (Vilnius) `fa489f5b`.
6. **Where published.** CVP IS and TED `fa489f5b`; small contracts are published on CVP IS too (1S-97 point 20.1) `f10fbf23`.

## E. Buying routes and money bands
1. **Law.** Lietuvos Respublikos viešųjų pirkimų įstatymas (VPĮ, Nr. I-1491), consolidated version from 1 Nov 2026 `db0d9be4`. Value counts "be pridėtinės vertės mokesčio" (art. 5 (1)) `db0d9be4`.
2. **Small-purchase limit.** "Mažos vertės viešuoju pirkimu ... laikomas supaprastintas pirkimas, kai prekių ar paslaugų pirkimo numatoma vertė yra mažesnė kaip 70 000 Eur" (art. 4 (3), changed by law XIV-1669 of 13 Dec 2022) `db0d9be4`. Inside it: "neskelbiama apklausa" allowed when the contract "neviršija 15 000 Eur" (1S-97 point 24.2.1) `f10fbf23`; an oral contract only up to 15,000 EUR `1a01a1ab`. Buyers whose yearly contracts total no more than 30,000 EUR are exempt from most of the law (art. 4 (5)) `db0d9be4`.
3. **Bands above.**

   | Band (supplies, services) | Procedure | Publication | Proof |
   | --- | --- | --- | --- |
   | Up to 15,000 EUR | Unadvertised survey, oral or written | CVP IS | `f10fbf23`, `1a01a1ab` |
   | Below 70,000 EUR | Small-value purchase (advertised or unadvertised survey) | CVP IS | `db0d9be4`, `f10fbf23` |
   | 70,000 EUR to the EU threshold | Simplified purchase (supaprastintas pirkimas) | CVP IS | `159c9edf` |
   | From 140,000 EUR (central government) or 216,000 EUR (others) | International purchase (tarptautinis pirkimas) | TED | `159c9edf` |

4. **Utilities and defence.** Defence buyers and goods in VPĮ annex 6 use the central-government threshold `159c9edf`; defence and security procurement law ⚠ not read.
5. **Frameworks and central purchasing.**
   - a "Centrinė perkančioji organizacija" is a buyer "kuri vykdo centralizuotų viešųjų pirkimų veiklą" (art. 2) `db0d9be4`; buyers must use a central body's catalogue when it meets their needs and they cannot buy more efficiently (art. 82 (2) 1)) `db0d9be4`; the duty does not apply to an unadvertised survey up to 15,000 EUR (1S-97 point 14) `f10fbf23`.
   - CPO LT is the central purchasing body ⚠ (its page saved only its cookie banner). **No drone item in the CPO LT catalogue was found** ⚠.
6. **Rental and drone as a service:** Vilnius rents stations, drones and control system, with support and installation `fa489f5b`.
7. **Innovation procurement:** ⚠ not read.
8. **Gifts:** ⚠.
9. **Urgency and single supplier:** ⚠ not read.
10. **Changes in the last 24 months:** the security clause updates (2024) and the untrusted-state list change (Mar 2024) `db0d9be4`, `6c538ac5`; proposed higher limits ⚠ `96a83dd5`.
11. **Complaints:** VPT supervises procurement ⚠ (its complaint rules not read); court cases on the security clause exist ⚠ (search snippet only).
12. **National security clause (the key rule for DJI).** Buyers in defence, strategic sectors, on the "Saugiojo tinklo naudotojų sąrašą" or that are essential entities, when buying goods on the CPV list, treat goods as a threat when the maker or its owner is registered in a listed state (art. 37 (9)); the government approves both the CPV list and the list of states (art. 92 (13), (14)) `db0d9be4`.

## F. Permissions to fly drones and docks
1. **State aircraft?** Yes. A "Valstybės orlaivis" is one "krašto apsaugos, muitinės ir vidaus reikalų įstaigų naudojamas"; a "Valstybės bepilotis orlaivis" is one of the "krašto apsaugos sistemos institucijų, žvalgybos institucijų, Lietuvos Respublikos specialiųjų tyrimų tarnybos, Lietuvos Respublikos vadovybės apsaugos tarnybos ir statutinių įstaigų naudojamas bepilotis orlaivis" (aviation law, art. 2) `f00571e5`. Non-military state aircraft are registered in the civil register; their airworthiness rules are set by the interior or customs body head with the agency (art. 16 (6)) `f00571e5`. Municipal and municipal-company drones are civil ⚠ (our reading).
2. **State drone rules:** "Valstybės bepiločių orlaivių, išskyrus krašto apsaugos sistemos institucijų naudojamus valstybės bepiločius orlaivius, naudojimo tvarką nustato Vyriausybės įgaliota institucija" (art. 16 (9)) `f00571e5`; LTSA order Nr. 2BE-188 of 15 Oct 2024, in force 1 Apr 2025 (copy on infolex.lt; the e-tar original is behind a bot check) `3d5528b7`. Its content was not read ⚠.
3. **Registration and training:** operators register in the TKA system since 11 Jan 2021 and get a UAS operator number `c7d61196`.
4. **BVLOS and docks:** ID Vilnius flies under a LUC: it "leis savarankiškai įsivertinti rizikas ir vykdyti bepiločių orlaivių operacijas be papildomų valdžios institucijų leidimų"; getting it took "daugiau nei dvejus metus" `98a5ebd7`. DBOX says the Vilnius LUC covers "urban BVLOS flights" `5d1934a9`. No rule names docks ⚠.
5. **Airspace:** geographical zones by the 2023 aviation law changes ⚠ (news snippet only); the air navigation service ORO navigacija has a drone page ⚠ (not saved).
6. **Camera and privacy:** ⚠ (State Data Protection Inspectorate not read).
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** TKA (registration) and LTSA `c7d61196`.
9. **Public records:** CVP IS and TED for buys `fa489f5b`; LUC holders ⚠.
10. **Dock permit time:** the Vilnius LUC took more than two years `98a5ebd7`.
11. **Policy on Chinese drones (DJI): a legal bar for part of the public sector.**
    - Law: VPĮ art. 37 (8), (9) and art. 92 (13), (14) (since 2022) `db0d9be4`.
    - Government: on 30 Mar 2022 the government approved the lists; the vice-minister of defence: "Siekiame, kad techninė bei programinė įranga nebūtų įsigyjama iš valstybių" ... "Kinijos, Rusijos ir Baltarusijos"; the rule covers "beveik 400" bodies and support for existing untrusted equipment was allowed "iki 2025 m. sausio 1 dienos" `57986690`.
    - China entry: from 14 Mar 2024 the list's point 3 says the exception applies to the "Atskirajai Taivano, Penghu, Kinmeno ir Madzu muitų teritorijai" `6c538ac5`.
    - Drones: "Į tokių prekių sąrašą yra įtraukti ir nepilotuojami orlaiviai" (BNS, 21 Apr 2025, citing VPT); prosecutors opened a case on drones made in China delivered to the army and the Riflemen's Union by "Geodezija 3D" `371dda75`.
    - Before the rule: LRT (15 Nov 2021) found DJI drones in use by "žvalgyba, kariuomenė, policija bei Sienos apsaugos tarnyba" `2d4ec570`.
    - **So a DJI dock at a body covered by art. 37 (9) is not possible; elsewhere (most municipalities) a DJI lead is possible** ⚠ (which bodies are covered is not on a saved page).

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). Many Lithuanian government hosts (lrv.lt sites, e-tar.lt, e-seimas, kam.lt, vilnius.lt) answer curl with a Cloudflare bot check (`403`), so their robots.txt could not be read; their pages were saved through the app's Firecrawl fallback.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Law | e-seimas.lrs.lt; e-tar.lt | Seimas; Register of Legal Acts | Consolidated laws and orders | Free; bot check on plain fetch | not readable (`403`) | ⚠ (open data not found) | `db0d9be4`, `f00571e5`, `f10fbf23` | Proof pages (through Firecrawl) | None |
| 1 | Law, secondary | infolex.lt | Private legal database | Copies of acts | Free page view | not readable (`403`) | None | `3d5528b7` | Lead only | None |
| 1 | Accounts | osp.stat.gov.lt | Statistics Lithuania | Counties, municipalities | Free | not readable (`403`) | Open data ⚠ | `7111f876` | Universe import | None |
| 2 | Decisions | Municipal sites | Municipalities | Procurement rules | Free | not checked ⚠ | DOCX, PDF | `636027b7` | Saved search ⚠ | None |
| 3 | Tenders | TED (buyer country LTU) | EU Publications Office | EU-level notices; 97 Lithuanian drone-CPV hits | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `fa489f5b`, `bd6156f5`, `423d8b1f` | Tender connector | None |
| 3 | Tenders | CVP IS (pirkimai.eviesiejipirkimai.lt) | VPT | All notices incl. small purchases | Free | Blocks registration, password and document paths | ⚠ | none saved | Tender connector ⚠ | ⚠ |
| 3 | Guidance | klausk.vpt.lt | VPT | Article commentary, Q and A | Free | Blocks account, request and similar paths | None | `159c9edf`, `1a01a1ab` | Proof pages | None |
| 3 | Central buying | cpo.lt; katalogas.cpo.lt | CPO LT | Catalogue, DPS | Free | cpo.lt blocks `/wp-admin/` only | ⚠ | none (cookie text only) | ⚠ | None |
| 4 | Budget | ⚠ | | | | | | | ⚠ | |
| 5 | Grants | pagd.lrv.lt; TED | PAGD; Police | Interreg projects | Free | not readable (`403`) | None | `23223bb6`, `dc100dce` | Saved search | None |
| 6 | Permission | ltsa.lrv.lt; tka.lt | LTSA; TKA | Drone rules, registration | Free | not readable (`403`) | None | `c7d61196` | Proof pages | None |
| 7 | Security | kam.lt; vpt.lrv.lt | Defence ministry; VPT | Untrusted-state lists | Free | not readable (`403`) | None | `57986690`, `6c538ac5` | Proof pages; watch | None |
| 8 | Parliament | lrs.lt | Seimas | Questions, news | Free | crawl-delay 20; blocks `/pls/` except listed pages | ⚠ | none saved | Saved search ⚠ | None |
| 10 | Events | ⚠ not searched | | | | | | none | ⚠ | ⚠ |
| 11 | News | lrt.lt; bns.lt; delfi.lt; lnk.lt; statybunaujienos.lt; Google News | Media | Police pilot, Chinese drones | Free; delfi answered `403` to curl but saved | **lrt.lt forbids anthropic-ai, Claude-Web, ClaudeBot**; **delfi.lt forbids ClaudeBot and anthropic-ai**; bns.lt blocks `/_app/` only; 15min.lt `403` | Google News RSS | `6039c7a6`, `40a9d50a`, `2d4ec570`, `371dda75` | Saved search; Google News | None |
| 12 | Dealers | promaksa.lt; dronai.lt | Companies | DJI Dock prices | Free | dronai.lt blocks shop paths only | None | `ad31c8ef`, `9b989781` | Lead only | None |
| 13 | Competitors | dbox.lt; idvilnius.lt | DBOX; ID Vilnius | Dock maker, Vilnius operator | Free | **idvilnius.lt forbids ClaudeBot, anthropic-ai, Claude-Web** (allows `*`) | None | `5d1934a9`, `564f30fb` | Lead only | None |
| 14 | Job ads | **not searched** ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies | Free | not needed | Wayback API | none used | Fallback | None |

Other hosts checked: www.112.lt has an empty `*` group; sauliusajunga.lt has no `*` or Claude group; vz.lt blocks account and API paths; **ores.lt forbids ClaudeBot, anthropic-ai and Claude-Web**; www.lgmp.lt gave no answer.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Lithuanian, Lithuanian pages only.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Lithuanian (`lt`) list and `LT` is not in `COUNTRY_LANGUAGE`, so Lithuanian agencies are searched with the English list (drone, drones, UAV, UAS, unmanned aircraft; dock, drone-in-a-box, DFR, drone station, nest, ...). Of those, "Drone-in-a-Box" `5d1934a9` and "BVLOS" `98a5ebd7` appear on saved pages, plus Dock 2, Dock 3 and Matrice 4D from `VENDOR_WORDS` `ad31c8ef`, `9b989781`. The Lithuanian dock words are different: bazinė stotis, dronų stotelė, dronų dėžė (below). The Polish list (dron, drony) is close but not Lithuanian ⚠.

1. **Drone:** dronas, dronai, dronų, dronais `6039c7a6`, `40a9d50a`; bepilotis orlaivis `275f19c1`; bepiločiai orlaiviai `c7d61196`; bepiločių orlaivių `2bd103ea`; nepilotuojami orlaiviai `371dda75`; valstybės bepilotis orlaivis `f00571e5`.
2. **Dock:** bazinių stočių `2bd103ea`; dronų stotelė (as "automatinė dronų stotelė") `9b989781`; "Dronų dėžė" `98a5ebd7`; Drone-in-a-Box `5d1934a9`.
3. **DFR:** "į tam tikrus įvykius reaguoti dronais"; "į įvykio vietą atskrenda dronas" `6039c7a6`.
4. **DJI as written:** "DJI Dock 3 (Overseas Edition)" `9b989781`; "DJI Matrice 3TD Enterprise dronas", "DJI Matrice 4D" `ad31c8ef`.
5. **Competitors and other drone players:** DBOX (dock maker) `5d1934a9`; IT logika (Vilnius winner) `fa489f5b`; Edge Autonomy Riga (border guard) `423d8b1f`; UAB Promaksa (police winner, DJI dealer) `bd6156f5`, `ad31c8ef`; Deftools, Inauga (VST) `4dad831c`, `beef1237`; Geodezija 3D `371dda75`. No Skydio, Flock, BRINC, Nokia or Citymesh customer seen ⚠.
6. **Agencies:** Policijos departamentas `275f19c1`; Viešojo saugumo tarnyba `4dad831c`; Valstybės sienos apsaugos tarnyba `423d8b1f`; Priešgaisrinės apsaugos ir gelbėjimo departamentas `23223bb6`; Lietuvos šaulių sąjunga `3e736c39`; savivaldybė, seniūnija `7111f876`.
7. **Procurement:** mažos vertės pirkimas, supaprastintas pirkimas, centrinė perkančioji organizacija `db0d9be4`; neskelbiama apklausa `f10fbf23`; tarptautinis pirkimas `159c9edf`; pirkimo organizatorius `636027b7`; nuoma (rental) `fa489f5b`.
8. **Decision and budget:** administracijos direktorius, įsakymas `636027b7`.
9. **Permission:** LUC sertifikatas `98a5ebd7`; UAS naudotojo registracijos numeris `c7d61196`; valstybės orlaivis `f00571e5`.
10. **Counter-drone and security (keep apart, not DFR):** nacionaliniam saugumui, nepatikimų `57986690`; nelaikomi patikimais `6c538ac5`.
11. **Events:** ⚠ not searched.

Suggested Lithuanian list ⚠ (owner to approve): drone: dronas, dronai, dronų, bepilotis orlaivis, bepiločiai orlaiviai, nepilotuojami orlaiviai; dock: bazinė stotis, bazinių stočių, dronų stotelė, dronų dėžė, "drone-in-a-box"; agency: policija, Policijos departamentas, VSAT, PAGD, ugniagesiai, savivaldybė. And add `LT: "lt"` to `COUNTRY_LANGUAGE`.

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | UAB "ID Vilnius" (Vilnius city) | Rental of 12 base stations with drones, up to 36, 1,899,956.16 EUR, IT logika (Feb 2026); LUC since Apr 2025 | **Dock, DBOX** (maker on DBOX's page, not on the notice) | Official (TED); maker's page | `fa489f5b`, `2bd103ea`, `5d1934a9`, `98a5ebd7` |
   | Policija, Vilnius | Pilot: drones sent to some incidents, four drones (Feb 2026) | Dock link ⚠ (our reading) | Press quoting the police chief | `6039c7a6`, `40a9d50a` |
   | Policijos departamentas | Drone kit from UAB Promaksa, 120,000.00 EUR (Aug 2026); Interreg drones (open) | No dock; maker ⚠ | Official (TED) | `bd6156f5`, `dc100dce` |
   | VST | Drones from UAB "Deftools", 218,719.60 EUR (2024); an indoor drone from UAB "Inauga", 13,222.31 EUR | No dock | Official (TED) | `4dad831c`, `beef1237` |
   | VSAT | Drone systems from Edge Autonomy Riga, 1,918,000 EUR (2024); short-range systems 1,267,792.00 EUR | No dock | Official (TED) | `423d8b1f`, `459676f5` |
   | PAGD | 10 drones under Interreg (2020) | No dock | Official (PAGD) | `23223bb6` |
   | Šiaulių apskaitos centras (Šiauliai city) | Drone and AI service for waste management, 223,140.5 EUR estimate (2025) | No dock words | Official (TED) | `4528aa26` |

2. **DJI dealers and integrators:** UAB Promaksa (DJI Dock 3 and Dock 2 page; police winner) `ad31c8ef`, `bd6156f5`; Dronai.lt (DJI Dock 3 at 13,070.00 EUR) `9b989781`. Which maker Promaksa delivered to the police ⚠.
3. **Competitors and dock networks:** DBOX, Lithuanian maker, "Operating in Lithuania, Latvia, Poland, Denmark, United Kingdom, United States and Canada" and used "From the EU's external border to daily city operations in Vilnius" `5d1934a9`. Vilnius contract term: years 1 to 3 `2bd103ea`; the payer is the city company `fa489f5b`.
4. **Bodies, events, media:** LRT `2d4ec570`, BNS `371dda75`, `40a9d50a`. Events ⚠ not searched.
5. **Parliament:** ⚠ not searched (lrs.lt).
6. **Price benchmarks:**
   - DJI Dock 3 (Overseas Edition): 13,070.00 EUR (Dronai.lt list price, VAT not stated) `9b989781`; DJI Matrice 3TD Enterprise: 6 999 EUR (Promaksa) `ad31c8ef`.
   - Vilnius: 1,899,956.16 EUR for the base-station rental with drones, control system, support and installation (12 stations in year 1, up to 36) `fa489f5b`.
   - Police drone kit: 120,000.00 EUR `bd6156f5`. VAT not stated on the TED pages ⚠.
7. **Dealer channel:** public bodies buy in single tenders; Promaksa (DJI) wins at the police `bd6156f5`.

## J. Gaps and owner decisions
1. **Vilnius is the lead to study, but on a competitor dock.** Read the ID Vilnius tender documents in CVP IS: which station and drone (DBOX with which aircraft), contract length, and whether the police pilot uses them `2bd103ea`, `fa489f5b`, `6039c7a6`. Decide whether a non-DJI dock city is a target (owner decision 2: no lead without a DJI dock).
2. **Who is covered by the untrusted-state rule?** Get the government's CPV list and the Safe Network user list (resolution Nr. 280 and its annexes) to see whether police, VSAT, PAGD and municipalities are covered `db0d9be4`, `57986690`.
3. **Promaksa's 120,000 EUR police kit:** which maker? `bd6156f5`.
4. **Approve the Lithuanian word list** in H, and add `LT: "lt"` to `COUNTRY_LANGUAGE`. Decide on Polish and Russian words.
5. **Bot checks:** e-tar.lt, e-seimas, lrv.lt sites and kam.lt answer plain fetches with a Cloudflare check; Firecrawl fetched them. Keep using Firecrawl for these, or paste by hand?
6. **Gaps (not reached):** BPC 112, GMP, Muitinė and Kalėjimų departamentas drone use; PAGD structure and current fleet; the LTSA state-drone order text; CPO LT catalogue; CVP IS small purchases; Seimas questions on drones and on DJI; data protection guidance; ports (Klaipėda) and airports; events; job ads; the language law.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not cited (do not cite):
- `7e33e8a0` lnk.lt police pilot story: **text does not match the title** (the saved text is an ad-block notice and menu); the LRT and BNS copies are cited.
- `20120f84` cpo.lt "Pirkimai per CPO LT": cookie banner only.
- `4a7d111c` Delfi copy of the police pilot story (ELTA), same facts as the cited LRT page.
- Every LT page's text was checked against its address and title; one mismatch found (`7e33e8a0`). Two saved pages have no title (`7111f876` osp.stat.gov.lt, `636027b7` Telšiai DOCX); their text matches the address.

## Full page ids
Every id in this file, in full, with its address (law paragraphs saved as the publisher's text show their e-Seimas or e-tar address; pasted texts keep the address they came from in their first lines):
```
159c9edf-5c5b-47cd-bca4-34c802f97cc9 https://klausk.vpt.lt/hc/lt/articles/360016426679--4-straipsnis-Pirkimo-vert%C4%97s-ribos
1a01a1ab-121d-4744-87b9-de52e4e3853b https://klausk.vpt.lt/hc/lt/articles/360020773640-Ar-galimos-kelios-sutartys-iki-5-000-Eur-keli-pirkimai-iki-15-000-Eur
20120f84-d47e-4fd7-a776-04e4400ad75b https://www.cpo.lt/pirkimai-per-cpo/
23223bb6-3fd7-4122-83ec-5bcf2d1229ec https://pagd.lrv.lt/lt/naujienos/dronai-ugniagesiams-gelbetojams-pades-greiciau-ivertinti-situacija-ir-reaguoti/
275f19c1-353c-4fce-9810-08c66c5f3331 https://ted.europa.eu/en/notice/-/detail/383078-2026
2bd103ea-c332-4ac9-a5a9-135c89b76ef5 https://ted.europa.eu/en/notice/-/detail/855103-2025
2d4ec570-7941-45dd-8bfb-458f49ba5022 https://www.lrt.lt/naujienos/lrt-tyrimai/5/1541067/lrt-tyrimas-lietuvos-danguje-simtai-kinisku-dronu-galinciu-nutekinti-duomenis
371dda75-9b58-4112-8dd9-b4eabd31acbe https://bns.lt/naujiena/po-teisesaugos-tyrimo-institucijos-perziuri-is-geodezija-3d-vykdytus-dronu-pirkimus-bns-tema-3m7hdxzo
3d5528b7-6d19-4799-a9ba-bc0243debdb8  Valstybės bepiločių orlaivių, išskyrus krašto apsaugos sistemos institucijų naudojamus valstybės bepiločius orlaivius, naudojimo tvarkos aprašo patvirtinimo
3e736c39-76df-4caf-b85b-61202220be52 https://ted.europa.eu/en/notice/-/detail/614366-2025
40a9d50a-5fb1-4ade-b058-0cdd99635983 https://bns.lt/naujiena/policijos-eksperimentas-vilniuje-vietoje-iskviestu-patruliu-gali-atskristi-dronas-atnaujintas-nuotraukos-dxv7oisg
423d8b1f-04be-4491-8331-12d44da675a3 https://ted.europa.eu/en/notice/-/detail/484831-2024
4528aa26-1a14-42f4-99ae-3527b13d26bc https://ted.europa.eu/en/notice/-/detail/750346-2025
459676f5-e2cc-4d74-874f-6a5236c7d874 https://ted.europa.eu/en/notice/-/detail/223625-2024
4a7d111c-5287-41ce-a0a9-7c4583412b9b https://www.delfi.lt/naujienos/lietuvoje/vilniuje-iskviete-policija-galite-sulaukti-drono-i-dali-ivykiu-ekipazai-nevaziuos-120215399
4dad831c-7173-44d1-97d4-3f0ae0bf182e https://ted.europa.eu/en/notice/-/detail/443590-2024
564f30fb-e99d-4470-b852-d1ef90c0d5ef https://idvilnius.lt/id-vilnius-30-metu/
57986690-2361-4f9c-91f6-58379da5bd8a https://kam.lt/vyriausybe-nustate-gresme-nacionaliniam-saugumui-kelianciu-valstybiu-bei-jautriausiu-informaciniu-technologiju-irangos-bei-paslaugu-sarasus/
5d1934a9-f601-41de-9647-a18a43f4eb52 https://dbox.lt/
6039c7a6-aace-45f5-8353-b7a7de0735fb https://www.lrt.lt/naujienos/lietuvoje/2/2848269/sostineje-bandomasis-projektas-policija-i-dali-ivykiu-reaguos-dronais
636027b7-900f-4896-98ea-1915c816f539 https://2022.telsiai.lt/uploads/website/documents/files/administracija/administracine-informacija/viesieji-pirkimai/2025/2025%2010%2031%20Tvarkos%20%20apra%C5%A1as.docx?lang=en
6c538ac5-33cc-4382-b58b-91ecdf1d809c https://vpt.lrv.lt/lt/naujienos-3/vyriausybe-pakeite-valstybiu-ir-teritoriju-kuriu-tiekejai-nelaikomi-patikimais-sarasa/
7111f876-125c-4b45-a544-608792ee9f7d https://osp.stat.gov.lt/lietuvos-regionai-2022/lietuvos-suskirstymas
7e33e8a0-ba8c-4c78-b32c-32314df92aed https://lnk.lt/straipsniai/Lietuvoje/policijos-eksperimentas--vietoje-iskviestu-patruliu-gali-atskristi-dronas/362108
96a83dd5-98b6-4889-84d1-2bd1b0e9e100 https://motieka.com/lt/naujienos/viesuju-pirkimu-istatymo-pakeitimai-kas-svarbaus-laukia-2026-m/
98a5ebd7-0d20-498d-9d9c-a3c5fd13d798 https://www.statybunaujienos.lt/naujiena/Ismanusis-Vilnius-dronu-inovacijos-ivertintos-tarptautiniu-sertifikatu/24217
9b989781-3efe-47f6-822e-eda7bb1ee82d https://dronai.lt/kategorija/pramoniniai-dronai/dji-dock-3/
ad31c8ef-8183-4393-be12-149131a735b5 https://www.promaksa.lt/DJI-dronai/dji-dock/
b8793a6c-bc45-4737-8b86-d700a7a0ad53 https://governance.lt/svi/id-vilnius/
bd6156f5-0d1c-4109-8b38-699493f96ad3 https://ted.europa.eu/en/notice/-/detail/567919-2026
beef1237-a879-49c4-bc66-c4be398df866 https://ted.europa.eu/en/notice/-/detail/643121-2024
c7d61196-b88a-4d44-8af8-1a0dc49c5fba https://ltsa.lrv.lt/lt/veiklos-sritys/oro-transportas-1/bepilociai-orlaiviai/
db0d9be4-cc0b-4349-aff1-ab414bd74c50 https://e-seimas.lrs.lt/portal/legalAct/lt/TAD/TAIS.30614/asr
dc100dce-7d0a-47b2-b076-dfe9baa7ddb2 https://ted.europa.eu/en/notice/-/detail/727343-2026
f00571e5-1c03-4b42-91a9-237a4e4cdca0 https://www.e-tar.lt/portal/lt/legalAct/TAR.9D2F66B96EBC/asr
f10fbf23-944a-41a1-93f0-a06bf3e205ec https://e-seimas.lrs.lt/portal/legalAct/lt/TAD/a5a0b8525d0611e7a53b83ca0142260e/asr
fa489f5b-345d-450e-9bae-bd20b25e4a34 https://ted.europa.eu/en/notice/-/detail/129378-2026
```
