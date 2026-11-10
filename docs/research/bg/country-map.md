# Bulgaria: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show BG <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Bulgaria adopted the euro on 1 Jan 2026 at "1 евро за 1.95583 лева" `885ed7ae`. Amounts are written as the page prints them: older laws and notices in BGN (лв.), newer ones in EUR; Bulgarian pages write thousands with spaces (273 812 лв.) and decimals with a comma. The procurement law was read from the consolidated PDF the Public Procurement Agency (АОП) publishes (amended to "ДВ бр. 71 от 07.08.2026"; the saved copy holds its first 30 pages) `ba0fba3f`. lex.bg and mvr.bg answer plain requests with `403`; mvr.bg pages were saved through the app's Firecrawl fallback, lex.bg was not used. No AI reading: every page was saved with the reader off.

## Summary
- **No police, fire or rescue dock was found in Bulgaria; the nearest thing is tethered drones at the Border Police.** ГД „Гранична полиция“ (ГДГП) bought "3 (три) броя привързани безпилотни летателни системи", VTOL drones powered "посредством кабел" ("tethered drone"), from ТЕЛЕЛИНК ИНФРА СЪРВИСИС ЕАД for 1516557.00 BGN (Dec 2024) `1e6169a0`. A tethered drone is not a dock. Bulgarian integrators sell DJI Dock 3 as a service: Vayo Drones installs "стационарни или мобилни дрон станции, базирани на последното поколение DJI Dock 3 системи" `709fb117`, and X-Sky Dynamics offers "автоматизирана докинг станция" systems `5e7dce7f`. No public buyer of a DJI or competitor dock was found ⚠.
- **No policy against Chinese drones was found, and no official page names the makes Bulgarian bodies fly** ⚠. The saved pages describe only specifications (VTOL, colour and thermal camera, 8 km, 45 minutes) `89f9e410`, `59d8e497`. The only DJI line found is a dealer page and DJI's own Dock 3 release ⚠.
- **The Border Police is the main drone buyer.** 30 VTOL drone systems from "ТЕМПЕКС" ЕООД for 487400.50 BGN (Jan 2025) `8bf6e937`; "34 дрона" in service from May 2025, "на обща стойност близо 600 000 лв. с ДДС", bought "изключително с европейски средства" `ad6c6950`, `89f9e410`; ship-borne drones for the sea border from "Консорциум Морско конче" for 3500000.00 BGN (Mar 2024) `153a4b69`. Customs set up a drone unit with "осем дрона" (Sep 2026) `ddf62d7b`; the fire service (ГДПБЗН) is getting "29 безпилотни летателни апарата (дронове), оборудвани с термокамери" from EU funds `2de85596`.
- **State drones fly under a new 2025 law, and the coordination decree is still a draft.** The Civil Aviation Act amendment (decree of 14 Oct 2025) bans drones without permission in geographic zones and airports but exempts flights "в обществен интерес от държавни органи за охрана, отбрана, национална сигурност, противодействие на престъпността и опазване на обществения ред, осигуряване на пожарна безопасност" and emergency medical care (new чл. 62в) `d6eea5d4`. The decree on coordinating "държавни безпилотни въздухоплавателни средства" was in public consultation to 14.08.2026 `2b21b865`, `b3a38fde`; it says EU Regulation 2019/945 does not apply to these drones `b3a38fde`. No rule names docks or BVLOS ⚠.
- **Money bands (2026, without VAT), converted by the procurement agency:** direct award under 50 000 лв. = 25 564,59 евро for supplies and services; collection of offers from 25 564,59 to 51 129,19 евро; public competition from 51 129,19 евро to the EU threshold of 139 997,85 евро (273 812 лв.) `885ed7ae`, `ba0fba3f`. A DJI Dock 3 set would fall in the direct-award or collection-of-offers band ⚠ (no Bulgarian dock price on a saved page; the dock-only Matrice 4TD alone is listed at 7033,00 € `af0fef64`).
- **Recommendation: treat Bulgaria as an open, EU-funded market with no dock buyer yet; start with the Border Police (ГДГП) drone sector and the fire service (ГДПБЗН) regional directorates, and the municipalities that buy drones for them (Burgas).** The Border Police already runs a "Техническо и въздушно наблюдение" sector `89f9e410`; Burgas bought two drones under Horizon Europe and gave one to the Burgas fire directorate (Nov 2025) `8f4f11de`. Reach them through the dock integrators (Vayo Drones, X-Sky Dynamics) `709fb117`, `5e7dce7f`. There is no Confirmed DJI dock lead in Bulgaria today ⚠.

## A. Country basics
### A1. Languages
- Bulgarian is the language of every saved official page (laws, ministries, statistics, TED notices) `ba0fba3f`, `795212fb`, `b3a38fde`. Minority languages were not checked ⚠.
- For search: Bulgarian (Cyrillic) only ⚠ (our judgement).

### A2. Levels of government
| Level | Bulgarian word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | министерства (МВР, МЗ, МО) | 1 | Yes: МВР, ГДГП, ГДПБЗН tender drones themselves | `0be9d19c`, `8bf6e937`, `d469e632` |
| Provinces | област | 28 | Governor's office (областна администрация), no saved drone buy ⚠ | `795212fb` |
| Municipalities | община | 265, with 3 041 кметства | Yes: Burgas bought drones `8f4f11de` | `795212fb` |
| City districts | район | Столична община 24, Пловдив 6, Варна 5 | ⚠ | `795212fb` |

"Към 31 декември 2025 г. Република България е разделена административно-териториално на 28 области и 265 общини, в които има обособени 3 041 кметства" (НСИ) `795212fb`.

### A3. Reforms in the last 5 years (since Nov 2021)
- Euro from 1 Jan 2026; procurement amounts in leva "следва да се считат за съответните суми в евро" at the fixed rate (АОП, МУ-1/05.12.2025) `885ed7ae`.
- Civil Aviation Act amendment adopted "от 51-вото Народно събрание на 2 октомври 2025 г.", promulgated by decree No 178 of 14 Oct 2025: drone bans in zones (чл. 62б) and the public-interest exemption for state bodies (чл. 62в) `d6eea5d4`, `d9b0c4b9`.
- Civil drone ordinance Н-6 of 11.04.2023, amended "бр. 114 от 24.12.2025 г." `386efab8`.
- Emergency medical care: the Health Ministry proposes merging "27-те центъра за спешна медицинска помощ" into one national centre (Nov 2026, proposal) `291d2ba8`.

### A4. EU, EEA or neither, and which EU rules apply
- EU member and euro area: the thresholds in чл. 20, ал. 1 ЗОП follow the EU delegated regulations "в сила от 1 януари 2026 г." `885ed7ae`. TED carries Bulgarian notices `8bf6e937`.
- EU drone rules (2019/945, 2019/947) apply to civil drones; the air navigation provider points operators to the civil aviation authority's UAS pages `c919200f`. State drones for public-interest work are carved out of 2019/945 in the draft decree `b3a38fde`.

## B. The accounts, per segment
### National bodies
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | МВР; Главна дирекция „Национална полиция“ (ГДНП), which has flown a drone since 2017; regional directorates (ОДМВР, e.g. Пловдив, Сливен) | МВР tenders centrally: 20 drone systems for road accident monitoring (2025) `43202093` | `2d4c49dd`, `6bdbe64d`, `d2af4b32` |
| Border police and coast | Главна дирекция „Гранична полиция“ (ГДГП); regional directorates Елхово, Драгоман, Кюстендил, Бургас | Yes: own TED tenders | `89f9e410`, `8bf6e937`, `153a4b69` |
| Fire and civil protection | Главна дирекция „Пожарна безопасност и защита на населението“ (ГДПБЗН); "28 регионални дирекции" (РДПБЗН) | Yes: ГДПБЗН tenders drones `d469e632` | `2de85596`, `01458d21` |
| Volunteers | municipal voluntary formations; "245 общини и Националната асоциация на доброволците" in the ГДПБЗН projects | Through ГДПБЗН projects | `2de85596` |
| Mountain rescue | Планинска спасителна служба (ПСС) at the Bulgarian Red Cross (БЧК), volunteers | БЧК ⚠ | `cf365270`, `7426c52a` |
| Ambulance | 27 Центрове за спешна медицинска помощ (ЦСМП), "лечебни заведения" under the Health Ministry | Each is a legal person today; merger proposed | `782e4ce2`, `291d2ba8` |
| Customs | Агенция „Митници“, drone unit in "дирекция „Митническо разузнаване и разследване“" | ⚠ | `ddf62d7b` |
| Fisheries control | Изпълнителна агенция по рибарство и аквакултури (ИАРА) | Yes: drone for the Danube `886173c4` | `f0139d7c` |
| Forestry | Изпълнителна агенция по горите, regional forestry directorates; Лесозащитна станция Варна | ⚠; plans only `f1415ebe` | `495f4503` |
| Prisons | ГДИН ⚠ not read | ⚠ | |
| Military police | Военна полиция ⚠ not read; the defence ministry flies military drones on the coast (kept apart) | Defence buyer | `42c6e164` |
| Airports, ports, energy | Sofia airport drone incident led to the law change `02929616`; ТЕЦ „Марица изток 2“ buys counter-drone (kept apart) `bc01d056` | ⚠ | |

### What counts as an account
- **Accounts now:** ГДГП and its regional directorates `89f9e410`; ГДПБЗН and the 28 РДПБЗН `2de85596`; МВР and ГДНП, ОДМВР `0be9d19c`, `2d4c49dd`; Агенция „Митници“ `ddf62d7b`; ПСС at БЧК `7426c52a`.
- **Accounts to qualify:** municipalities that buy drones for the fire service (Burgas) `8f4f11de`; the 27 ЦСМП `291d2ba8`; ИАРА `886173c4`.
- **Not accounts (central buyers):** the Central Purchasing Body (ЦОП) at the Ministry of Finance, whose framework call-offs are published on ЦАИС ЕОП `34dc0907`.
- **Official lists:** НСИ territorial division `795212fb`; ЦСМП list `782e4ce2` (title only); the ОДМВР and РДПБЗН lists were not saved (mvr.bg `403`) ⚠.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### МВР bodies (Border Police, fire service, police)
1. Need and money: the directorate writes the need; projects pay: Border Police "с европейски средства" `89f9e410`; ГДПБЗН under the Програма „Развитие на човешките ресурси“ (2021 to 2027) `2de85596` and the Програма „Околна среда“ (2021 to 2027) `d469e632`; the ship drones as "оборудване за ФРОНТЕКС" `153a4b69`.
2. Procedure: own tender on ЦАИС ЕОП and TED; e.g. ГДГП "30 (тридесет) броя безпилотни летателни системи" with training of "10 (десет) служители" `59d8e497`.
3. Award: "ТЕМПЕКС" ЕООД, 487400.50 BGN `8bf6e937`; ТЕЛЕЛИНК ИНФРА СЪРВИСИС ЕАД for tethered drones `1e6169a0` and for МВР road drones (153336.44 EUR, Dec 2025) `43202093`.
4. Who signs at which amount inside МВР: not on a saved page ⚠.

### Municipalities
- Burgas bought "два специализирани дрона" under Horizon Europe (Med-IREN) and gave one to the Burgas fire directorate `e799c442`, `8f4f11de`; Burgas also uses a drone "с възможност за изпълнение на самостоятелни полети без намеса на управляващ експерт" in its own administration (2024; a hand-launched quadcopter with preset flight plans, not a dock) `fa024d84`.

### National drone plans (C10)
- Border Police: 34 drones (2025) `ad6c6950`, 30 more (2025) `8bf6e937`, tethered systems `1e6169a0`, sea-border drones `153a4b69`, an insurance tender for its aircraft and drones ⚠ (TED search list only, not saved).
- Fire service: 29 thermal drones `2de85596`; a drone "за заснемане на публични събития" (5999.00 EUR, Aug 2026) `78ce279e`.
- Police: road-safety drone actions (Jun 2026) `6bdbe64d`; drones against street races, per the minister in parliament `99d1b6a2`.
- No national plan for docks or DFR found ⚠.

### Champions and where they speak (C11)
- Border Police: "гл. комисар Антон Златанов", director of ГД „Гранична полиция“; "гл. инсп. Огнян Огнянов", head of the sector Техническо и въздушно наблюдение `89f9e410`.
- Fire, Burgas: "директора на бургаската РДПБЗН, комисар Николай Николаев" `8f4f11de`.
- Customs: director "Николай Шушков" `ddf62d7b`.
- Where they speak: the МВР Academy in Пазарджик (Border Police drone launch) `89f9e410`; the МВР Academy counter-drone demonstration (kept apart) `faee928b`.

## D. How the money flows
1. **Sources:** EU programmes carry most drone buys: Програма „Развитие на човешките ресурси“ `2de85596`, Програма „Околна среда“ `d469e632`, Horizon Europe for Burgas `8f4f11de`, Фонд „Вътрешна сигурност“ for Border Police ships `25cea5e5`; state budget for МВР ⚠.
2. **Calendar:** the public finance law and the budget calendar were not saved ⚠.
3. **Budget line:** not read ⚠.
4. **Grants:** ГДПБЗН projects "на обща стойност над 7 милиона евро" `2de85596`.
5. **Donations and free models:** "дарение от IT компанията SiteGround" of four thermal drones to ПСС, "на стойност близо 50 000 лв." `7426c52a`; Burgas donated a drone to the fire service `e799c442`. No vendor-funded dock found ⚠.
6. **Where published:** ЦАИС ЕОП and TED `8bf6e937`; municipal news `8f4f11de`.

## E. Buying routes and money bands
1. **Law:** Закон за обществените поръчки (ЗОП) `ba0fba3f`; its rules (ППЗОП) not saved ⚠; euro guidance МУ-1/05.12.2025 `885ed7ae`.
2. **Small-purchase limit (чл. 20, ал. 4):** "Възложителите могат да възлагат директно обществени поръчки с прогнозна стойност, по-малка от" 50 000 лв. for supplies and services; there "възложителите могат да доказват разхода само с първични платежни документи, без да е необходимо сключването на писмен договор" `ba0fba3f`. In euro: 25 564,59 евро `885ed7ae`. The bodies' own internal rules were not read ⚠.
3. **Bands (supplies and services, without VAT):**

   | Band | Leva (ЗОП text) | Euro (АОП) | Procedure | Proof |
   | --- | --- | --- | --- | --- |
   | Direct award | under 50 000 лв. | under 25 564,59 евро | "директно" | `ba0fba3f`, `885ed7ae` |
   | Collection of offers | 50 000 to 100 000 лв. | 25 564,59 to 51 129,19 евро | "събиране на оферти с обява или покана до определени лица" | `ba0fba3f`, `885ed7ae` |
   | National procedures | 100 000 лв. to the EU threshold | 51 129,19 евро up | procedures under чл. 18, ал. 1, т. 12 or 13 | `ba0fba3f`, `885ed7ae` |
   | EU, public buyers | 273 812 лв. | 139 997,85 евро | EU procedure, TED | `ba0fba3f`, `885ed7ae` |
   | EU, sector buyers | 842 950 лв. | 430 993,49 евро | EU procedure | `ba0fba3f`, `885ed7ae` |
   | Defence and security supplies | 842 950 лв. | 430 993,49 евро | Defence rules | `ba0fba3f`, `885ed7ae` |

   Construction: direct under 80 000 лв. (40 903,35 евро); EU from 10 526 116 лв. (5 381 917,65 евро) `885ed7ae`.
4. **Utilities and defence:** sector buyers from 842 950 лв.; "поръчки в областите отбрана и сигурност" from 842 950 лв. for military and "чувствително оборудване" `ba0fba3f`.
5. **Frameworks and central buyers:** the Central Purchasing Body (ЦОП) signs frameworks; call-offs are published on ЦАИС ЕОП (АОП guidance "МУ-13 от 16 ноември 2020 г.") `34dc0907`. No drone framework of the ЦОП was found ⚠. ГДГП's tethered drone award was amended in Nov 2025 `d8966bb7`.
6. **Joint buying:** municipalities buy and donate to the fire service `8f4f11de`.
7. **Rental and drone-as-a-service:** Vayo Drones and X-Sky Dynamics offer dock systems as a service `709fb117`, `5e7dce7f`; no public buyer found ⚠; whether a civil operator may fly for МВР is not on a saved page ⚠.
8. **Innovation procurement:** not found ⚠.
9. **Donations:** accepted by ПСС and by the fire service from Burgas `7426c52a`, `e799c442`; who decides is not stated ⚠.
10. **Urgency and single supplier:** not read ⚠.
11. **Changes in the last 24 months:** euro conversion from 1 Jan 2026 `885ed7ae`; the ЗОП text as amended to 07.08.2026 `ba0fba3f`.
12. **Complaints:** the Commission for Protection of Competition (КЗК) hears complaints; its decisions are referred to in ЗОП ("решението на Комисията за защита на конкуренцията") `ba0fba3f`; its register page saved only its frame `6db7bafd` ⚠.

## F. Permissions to fly drones and docks
1. **State drones:** the amended Civil Aviation Act exempts drones "за дейности, извършвани в обществен интерес от държавни органи за охрана, отбрана, национална сигурност, противодействие на престъпността и опазване на обществения ред, осигуряване на пожарна безопасност и защита при пожари, бедствия и извънредни ситуации, както и за нуждите на спешната медицинска помощ" from the zone ban (чл. 62в) `d6eea5d4`. The draft decree makes such flights take precedence: "полетите с БВС, осъществявани от държавни органи или организации по чл. 1 от проекта да се изпълняват с предимство пред полетите с БВС с общо и търговско предназначение" `b3a38fde`. Status: draft, consultation closed 14.08.2026 `2b21b865` ⚠ (adoption not found).
2. **Registration:** the civil aviation authority keeps an "електронна система за регистрация на операторите на безпилотни летателни системи" (Civil Aviation Act, 2025) `d6eea5d4`. A state drone register: not found ⚠.
3. **Operator approval and training:** civil pilots under Н-6 (training and certificates for "дистанционно управляващи пилоти") `386efab8`; customs officers passed the ГД ГВА course `ddf62d7b`; the draft decree requires each state body to adopt "собствени правила за използване на БЛС" `b3a38fde`.
4. **BVLOS and docks:** no saved rule names BVLOS or docks ⚠. Н-6 covers specific-category permits (summary of art. 1 only) `386efab8`.
5. **Airspace:** BULATSA's ЦПРВП creates a reserved airspace structure for drone work only on request from ГД ГВА, and then "излъчва NOTAM съобщение" `c919200f`. State flights use "Центъра за координиране използването на въздушното пространство" under "Наредба No 19 от 6 юли 2023 г." `b3a38fde`.
6. **Camera and privacy rules:** the data protection commission (КЗЛД) was not read ⚠.
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** ГД „Гражданска въздухоплавателна администрация“ (ГД ГВА), "uas@caa.bg" `c919200f`; ordinance Н-6 `386efab8`.
9. **Public records:** TED and ЦАИС ЕОП notices; strategy.bg consultations `2b21b865`.
10. **Dock permit time:** unknown ⚠.
11. **Policy on Chinese drones (DJI): none found** ⚠. Saved МВР, Border Police and fire service pages give specifications, not makes `89f9e410`, `2de85596`. The 2025 law's drone rules are about zones, not origin `d6eea5d4`. **So a DJI lead is possible in Bulgaria today.**

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Laws | dv.parliament.bg (Държавен вестник) | Народно събрание | Promulgated laws | Free | No robots file (`404`) | HTML per item | `d6eea5d4` | Proof pages | None |
| 1 | Laws | lex.bg | Private | Consolidated laws | Free | `403` to curl | None | not used | Not used | None |
| 1 | Laws | www2.aop.bg (ЗОП PDF, guidance) | АОП | ЗОП, ППЗОП, guidance | Free | blocks `/wp-admin/` | PDF | `ba0fba3f`, `885ed7ae` | Proof pages | None |
| 1 | Accounts | nsi.bg | НСИ | Territorial division, yearly | Free | blocks `/admin/` | PDF | `795212fb` | Universe import | None |
| 1 | Accounts | mvr.bg (ГДГП, ГДПБЗН, ГДНП) | МВР | News, buyer profiles | Free | `403` to curl (app saved via Firecrawl) | None | `01458d21`, `2d4c49dd` | Newsroom feed ⚠ | None |
| 2 | Decisions | burgas.bg and other municipal sites | Общини | Council and mayor news | Free | burgas.bg `403` to curl | None | `8f4f11de` | Saved search | None |
| 3 | Tenders | TED, buyer country BGR | EU Publications Office | EU notices and awards | Free | Blocks dashboard, login, `/web/`, `/documents/` | Search API | `8bf6e937`, `1e6169a0`, `78ce279e` | Tender connector | None |
| 3 | Tenders | app.eop.bg (ЦАИС ЕОП) | АОП | All Bulgarian procedures and buyer profiles | Free | allows all | Script application (save held 10 characters) | `912c84b7` (frame only) | Tender connector ⚠ | ⚠ |
| 3 | Complaints | cpc.bg (КЗК) | КЗК | Decisions | Free | No answer to curl | None | `6db7bafd` (frame) | Manual | None |
| 4 | Budgets | minfin.bg, municipal budgets | МФ, общини | Budgets | Free | Not checked ⚠ | PDF | none | ⚠ | None |
| 5 | Grants | eufunds.bg; project pages | ИСУН | EU projects | Free | Not checked ⚠ | None | via `2de85596` | Saved search | None |
| 6 | Permission | caa.bg; bulatsa.com; mtc.government.bg; strategy.bg | ГД ГВА; ДП РВД (BULATSA); МТС | Drone rules, airspace, draft decrees | Free | caa.bg and mtc.government.bg Drupal defaults; bulatsa.com blocks admin paths; strategy.bg allows all | PDF | `386efab8`, `c919200f`, `b3a38fde`, `2b21b865` | Proof pages; consultation watch | None |
| 7 | Privacy | cpdp.bg (КЗЛД) | КЗЛД | Opinions | Free | Not checked ⚠ | None | none | ⚠ | None |
| 8 | Parliament | parliament.bg (парламентарен контрол) | Народно събрание | Questions and answers | Free | `Disallow:` empty (allows all) | None | via news `99d1b6a2` | Saved search ⚠ | None |
| 9 | Training | МВР Academy; ГД ГВА courses | МВР; ГД ГВА | Pilot training | Free | as row 1 | None | `ddf62d7b` | Lead only | None |
| 10 | Events | МВР Academy demonstrations | МВР | Drone shows | Free | as row 1 | None | `89f9e410` | Event pages | None |
| 11 | News | bntnews.bg; bta.bg; segabg.com; maritime.bg; investor.bg; mediapool.bg; Google News | Media | Drone buys and laws | Free; bta.bg body behind a subscription | bntnews allows all; bta.bg no robots file; maritime.bg forbids ClaudeBot, anthropic-ai, Claude-Web; mediapool crawl-delay 1 | Google News RSS | `89f9e410`, `ad6c6950`, `25cea5e5` | Saved search; Google News | None |
| 12 | Dealers | copter.bg; aerocam.bg; drones.bg; store.dji.bg | Dealers | DJI Dock 3, Matrice 4TD prices | Free | copter.bg forbids ClaudeBot, anthropic-ai, Claude-Web; drones.bg answers `418` | None | `af0fef64`, `f4623575` | Lead only | None |
| 13 | Integrators | vayodrones.com; xskydynamics.com | Integrators | DJI Dock 3 and dock services | Free | vayodrones allows all; xskydynamics allows all | None | `709fb117`, `5e7dce7f` | Lead only | None |
| 14 | Job ads | not searched ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | not checked ⚠ | Wayback API | none used | Fallback in the collectors | None |

Other hosts: pss-bg.bg crawl-delay 10; redcross.bg allows all; iag.bg crawl-delay 5; mh.government.bg allows all; customs.bg no answer.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Bulgarian pages only (Cyrillic, from real pages).

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Bulgarian (`bg`) list and `BG` is not in `COUNTRY_LANGUAGE`, so Bulgaria falls back to the English words. Bulgarian pages write дрон, дронове and безпилотни летателни системи in Cyrillic, which no English word matches; the app sorted most saved Bulgarian drone pages as noise (for example the Border Police drones `89f9e410` and the fire service drones `2de85596`). A Bulgarian list is needed before any Phase 1 sweep.

1. **Drone:** дрон, дронове, дрона `89f9e410`, `ad6c6950`; безпилотен летателен апарат `3e031430`, безпилотни летателни апарата `2de85596`; безпилотна летателна система `78ce279e`, безпилотни летателни системи (БЛС) `59d8e497`; безпилотно въздухоплавателно средство `d6eea5d4`; държавни безпилотни въздухоплавателни средства (БВС) `b3a38fde`; дистанционно управляващ пилот `ddf62d7b`.
2. **Dock:** докинг станция `5e7dce7f`; Dock станции, Drone-in-a-Box `5e7dce7f`; дрон станции, автономни дрон станции `709fb117`; DJI Dock 3 `709fb117`. ⚠ Not seen on a saved page: док станция, дрон в кутия (search results only). Tethered, not a dock: привързани безпилотни летателни системи `1e6169a0`.
3. **DFR:** no Bulgarian phrase found ⚠.
4. **DJI as written:** DJI Dock 3, Matrice 4D, Matrice 4TD `af0fef64`, `f4623575`.
5. **Competitors and dock players:** none seen in Bulgaria ⚠. Contract winners (not dock makers): "ТЕМПЕКС" ЕООД `8bf6e937`; ТЕЛЕЛИНК ИНФРА СЪРВИСИС ЕАД `1e6169a0`; Консорциум Морско конче `153a4b69`; СМАРТТЕХ - 19 ЕООД `78ce279e`.
6. **Agencies:** Гранична полиция `89f9e410`; Пожарна безопасност и защита на населението, регионални дирекции `2de85596`; РДПБЗН `8f4f11de`; Национална полиция `2d4c49dd`; ОДМВР `6bdbe64d`; Агенция „Митници“ `ddf62d7b`; Планинска спасителна служба `7426c52a`; центрове за спешна медицинска помощ `782e4ce2`; доброволни формирования `01458d21`; община `795212fb`.
7. **Procurement:** обществена поръчка, директно възлагане ⚠ (the law writes "възлагат директно") `ba0fba3f`; събиране на оферти с обява, покана до определени лица `ba0fba3f`; рамкови споразумения, Централния орган за покупки `34dc0907`; прогнозна стойност `ba0fba3f`; обособена позиция `0be9d19c`; гаранционна поддръжка `59d8e497`.
8. **Decision and budget:** дарение `7426c52a`; проект, програма `2de85596`; обществено обсъждане `b3a38fde`.
9. **Permission:** географски зони `d6eea5d4`; разрешение `d6eea5d4`; регистрация на оператори `386efab8`; NOTAM `c919200f`; въздушно пространство `c919200f`.
10. **Counter-drone (keep apart, not DFR):** противодронови системи `faee928b`; система за защита от безпилотни летателни апарати `bc01d056`.
11. **Events:** демонстрация `faee928b`.

Suggested Bulgarian list (owner to approve): drone: дрон, дронове, "безпилотен летателен апарат", "безпилотни летателни системи", "безпилотно въздухоплавателно средство"; dock: "докинг станция", "дрон станция", "Drone-in-a-Box", "DJI Dock"; agency: "Гранична полиция", "Пожарна безопасност", РДПБЗН, ОДМВР, "Митници", "Планинска спасителна служба" ⚠.

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | ГД „Гранична полиция“ | 34 drones in service (May 2025); 30 VTOL systems (Jan 2025); 3 tethered systems (Dec 2024); ship-borne drones (Mar 2024) | No dock; tethered systems are not docks | Official (TED) and news | `ad6c6950`, `8bf6e937`, `1e6169a0`, `153a4b69` |
   | ГДПБЗН | 29 thermal drones (EU project); drone for filming public events (2026) | No dock | News; official (TED) | `2de85596`, `78ce279e` |
   | РДПБЗН Бургас | Drone donated by Burgas municipality (Horizon Europe) | No dock ⚠ (model not named) | Official (municipality) | `8f4f11de` |
   | РДПБЗН Велико Търново | A drone for forest and field fires | No dock | Official (fire service site) | `3e031430` |
   | МВР (police) | 20 drones for road accident monitoring (2025); road safety drone actions (2026) | No dock | Official (TED); news | `43202093`, `6bdbe64d` |
   | ОДМВР Сливен | Road police drone | No dock | News | `d2af4b32` |
   | Агенция „Митници“ | 8 drones, 20 certified pilots (2026) | No dock | News | `ddf62d7b` |
   | ПСС (БЧК) | 4 thermal drones donated by SiteGround (2023) | No dock | Official (ПСС) | `7426c52a` |
   | ИАРА | Drone for Danube fisheries control (2026) | No dock | Official (TED) | `886173c4` |

   **No DJI Dock or competitor dock at any public body was found** ⚠.
2. **DJI dealers and integrators:** copter.bg and aerocam.bg sell DJI Dock 3 and Matrice 4D/4TD `af0fef64`, `f4623575`; Vayo Drones builds stations on DJI Dock 3 `709fb117`; X-Sky Dynamics designs dock systems, including for "ранно откриване на пожари" `5e7dce7f`. Whether any sells to a public body: not found ⚠.
3. **Competitors and dock networks:** none found ⚠.
4. **Bodies, events, media:** МВР Academy (Пазарджик) `89f9e410`; media: BNT `89f9e410`, BTA `ad6c6950`, Sega `02d5071f`, Maritime.bg `25cea5e5`.
5. **Parliament:** the interior minister told parliament МВР uses "целия ресурс на МВР, включително и дронове" against street races `99d1b6a2`; a bill on drone bans near airports followed the Sofia airport incident `02929616`. No written question on fleets or makes was read ⚠.
6. **Price benchmarks** (VAT as stated): Border Police 34 drones "близо 600 000 лв. с ДДС" `ad6c6950`; 30 VTOL systems 487400.50 BGN (without VAT ⚠) `8bf6e937`; 3 tethered systems 1516557.00 BGN `1e6169a0`; ГДПБЗН event drone 5999.00 EUR `78ce279e`; ИАРА drone 5112.41 EUR `886173c4`; dealer list price of the Matrice 4TD "7033,00 €" `af0fef64`. No dock price found ⚠.
7. **Dealer channel:** tenders go to integrators (ТЕМПЕКС, ТЕЛЕЛИНК ИНФРА СЪРВИСИС, СМАРТТЕХ - 19) `8bf6e937`, `1e6169a0`, `78ce279e`; which makes they delivered is not on the notices ⚠.

## J. Gaps and owner decisions
1. **Makes behind the Border Police and fire service drones:** the notices give only specifications. Ask ГДГП, or read the tender documents on ЦАИС ЕОП (script application, block J) ⚠.
2. **The state drone decree:** follow its adoption (consultation closed 14.08.2026) `2b21b865`; it decides how МВР, ГДПБЗН and ЦСМП fly, and whether docks need anything more.
3. **ЦАИС ЕОП (app.eop.bg)** is a script application; our save held only the frame `912c84b7`. Use TED for EU-level notices and decide how to read the national ones.
4. **Approve a Bulgarian word list** (block H) and `BG: "bg"`; today Bulgarian pages sort as noise.
5. **Gaps (not reached):** ОДМВР and РДПБЗН lists (mvr.bg `403`), ГДИН prisons, Военна полиция, ports and airports, the forestry agency's drones, КЗЛД, КЗК decisions, the public finance law and budget calendar, parliament questions, job ads, ППЗОП, any Chinese-drone statement.
6. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `912c84b7` app.eop.bg buyer profile of ГДПБЗН: 10 characters (script page).
- `6db7bafd` cpc.bg procurement page: frame only.
- `67946a24` mvr.bg ГДГП prior information notice (2016 to 2017 VTOL drone): title only.
- `78c29eee`, `f069256b` МВР drone notices 2022 and 2023, `8f1e5f0d`, `d604375e`, `9d92b485` ГДГП notices 2023, `495f4503` Лесозащитна станция Варна 2021, `4d41a8a9` ГДБОП 2021: title and buyer only.
- `3c3d38fd` the tethered drone call (cited through its award `1e6169a0`); `59d8e497` is cited for the 30-drone call; `0be9d19c`, `3f5a20de`, `5e979aff` the МВР road drone calls (cited through `43202093`); `d469e632` the ГДПБЗН call (cited through `78ce279e`); `f0139d7c` the ИАРА call.
- `bc01d056` ТЕЦ „Марица изток 2“ counter-drone system and `faee928b` the МВР counter-drone demonstration: counter-drone, kept apart.
- `02d5071f` Sega copy of the 34-drone release; `42c6e164` military coastal drones; `f1415ebe` forestry drone plans (no date on the saved text); `cf365270` Red Cross mountain rescue page (cited in B).
- `b86a7072` НСИ press release (the PDF `795212fb` is cited); `386efab8` Н-6 page holds the start of the text only.
- Every BG page's text was checked against its address: no mix-up found.

## Full page ids
Every id in this file, in full (sorted):
```
01458d21-b9e1-4324-8b1f-944cc91019dc 02929616-967f-4201-9402-8b4c0d5e605e
02d5071f-f2b4-4204-8771-25edb55df434 0be9d19c-be19-4a77-8afa-43e7b7e732ab
153a4b69-e811-4fa8-9e8d-adaf87dcb996 1e6169a0-3eb3-42d2-bc90-c82b796fb62c
25cea5e5-bfbe-43aa-9402-d266efcf6cb5 291d2ba8-94ad-48ca-93ca-1f79abfd3bd8
2b21b865-0caa-4dc8-b2e7-2be8be60b0e3 2d4c49dd-3956-43f0-bfa0-e1dcc72a6e6c
2de85596-c150-47c8-b554-7c009ff38202 34dc0907-24f2-4293-b36b-77940a0c617d
386efab8-3782-4362-8cd2-0d92c7bd423c 3c3d38fd-bcb2-43e8-b73f-10d3ea843a56
3e031430-145a-416f-9687-f2835122b3b4 3f5a20de-2c81-4e39-a310-5bfc53464b0b
42c6e164-b42e-4d80-9c32-3c16bc099d7e 43202093-dbd0-4c90-a3cb-6aaed0abf5f1
495f4503-78b7-48bc-a43e-e8b954cbe784 4d41a8a9-32d4-4c83-8735-718878749d87
59d8e497-b8ab-477e-9aee-c3d3279c1fd7 5e7dce7f-e641-46e7-8919-e4cee2fd9406
5e979aff-e583-420b-8c10-c0ddee964e6b 67946a24-3cd2-4231-a523-4b7e546f8328
6bdbe64d-a38b-4ec9-a7d4-681bd162bd49 6db7bafd-82d7-4a97-ad90-bf2e3bad43a3
709fb117-9012-4af0-8b7e-ab02be8f2927 7426c52a-5066-43a1-b9cf-c3496b2a42c2
782e4ce2-f25e-4c69-be9c-8d578d932ab8 78c29eee-80f4-4f0b-ab3b-20d4704a537a
78ce279e-7f9d-4c54-be12-0dc6d3ca61fe 795212fb-dde5-4158-9e85-fe01e25d99c0
885ed7ae-989d-4196-aa0d-36e3f4d0abc1 886173c4-185e-431c-a614-dbfcbd94dc09
89f9e410-db34-4c37-bf1c-b29bd98531e4 8bf6e937-73f0-4a59-8922-152e267638e8
8f1e5f0d-c2a9-4955-a605-afdb95637e26 8f4f11de-f68d-4c4d-bf0a-050c475741a7
912c84b7-2ee1-43ab-a0a2-7ba40b6e441a 99d1b6a2-1a09-4fb6-aa17-476039d07c0f
9d92b485-701d-4d4a-8e58-d51ea673918e ad6c6950-fa97-478f-8b10-52839689b3db
af0fef64-b143-480e-9a0d-2c35e7263941 b3a38fde-d4b0-4f59-8f08-9ce41c8b4cbe
b86a7072-6ae5-4d44-936a-8ea412d4f19c ba0fba3f-0127-415b-9748-6133c76f8a10
bc01d056-3499-43b1-9c83-2fff9c3c9f8c c919200f-fde3-476d-9538-7fe3f0267b78
cf365270-8009-4276-91af-01760fd5ee26 d2af4b32-5a7e-4f5a-9fc1-0bf9b3ed26a4
d469e632-93a3-4927-81b7-d325004d6739 d604375e-16a3-429e-98ee-f0c62e0e7d6b
d6eea5d4-431f-42d0-874b-ef5d656ccfed d8966bb7-b432-4613-babd-a7dfc055ad08
d9b0c4b9-a07d-4e42-8332-c52b16bc86fe ddf62d7b-e2e9-4068-ae84-c8d5a376754c
e799c442-059f-497f-9ffe-67126c9969af f0139d7c-e182-4d83-9575-421ac5853c47
f069256b-cc1a-4c09-adde-4ea353033469 f1415ebe-c916-491e-acf7-c85a0ee15da9
f4623575-a00d-443c-971f-4f5a73fd4fa8 fa024d84-7b5c-414a-bab6-1070ae2ddeb3
faee928b-1d94-49da-9628-644142fda50a
```
