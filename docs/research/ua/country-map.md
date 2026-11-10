# Ukraine: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show UA <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Ukraine is at war and under martial law since 24 Feb 2022 `c2b8577a`; the assault brigade's own tender `2b705bd2`. **Scope:** Secura sells DFR and docks to civil public-safety buyers only: the National Police (Національна поліція), the State Emergency Service (ДСНС), the State Border Guard Service (ДПСУ) where it does civil border work, customs, municipal services (муніципальна варта) and ports. Military and combat drones are out of scope for Secura's DFR and dock sales: the armed forces, military units (військова частина), the National Guard's combat brigades and the police's own assault brigade ("Об'єднана штурмова бригада") buy combat and frontline drones, and those buys are kept apart below (one context paragraph in I5). Occupied territory is outside government control and out of scope ⚠ (our judgement).

Amounts are UAH (гривня) as printed. Prozorro pages write thousands with spaces and decimals with a comma (175 663,33 UAH); "без ПДВ" means without VAT, "з ПДВ" with VAT. Laws were read on zakon.rada.gov.ua through Wayback Machine copies saved by the app, because zakon.rada.gov.ua timed out from this laptop and through Firecrawl; each copy's date is in its title (block J). npu.gov.ua (police), avia.gov.ua (State Aviation Service), mvs.gov.ua, mod.gov.ua and suspilne.media answer plain fetches with HTTP 403; some were saved through the app's Firecrawl fallback. Prozorro tender pages were saved through Firecrawl (the plain page is a script shell). No AI reading: every page was saved with the reader off.

## Summary
- **No police, ДСНС or municipal dock was found in Ukraine; the only DJI Dock on Prozorro is a college's.** A state vocational college with military training in Zbarazh (Тернопільський професійний коледж з посиленою військовою та фізичною підготовкою) bought one "DJI Dock 2 Combo" for "950 000,00 UAH з ПДВ" from ТОВ "РОБОТІКС ДІСТРІБЬЮШН" (Sep 2024) `f07ae7ef`. A National Guard military unit tendered a "Квадрокоптер DJI Matrice 4TD" (a dock-only aircraft) in Sep 2026, but that is a military buyer and the tender names no dock `fb2d8378`. Competitor docks: a Ukrainian maker, Dronehub, describes itself as "дрон-у-коробці для інспекції критичної інфраструктури" (blog, Jun 2026), with no public-safety customer named `3b09e54e`.
- **Civil public-safety bodies buy DJI every week, openly, on Prozorro.** ДСНС regional directorates buy "Квадрокоптер DJI Matrice 4T" (Chernihiv: one for 171 000,00 UAH без ПДВ, Oct 2026) `871541bf`; a ДСНС fire-rescue unit bought four for 708 000,00 UAH `312b4d9f`; the Kyiv oblast police tendered 30 Matrice 4T (5 490 000,00 UAH, Nov 2026) `82494bcb` and bought 15 Autel EVO Max 4T `1ce57488`; the patrol police department buys "Безпілотні літальні апарати" `55bc3a29`; a border guard detachment bought 100 Matrice 4T for 18 049 900,00 UAH `177e7d2f`; towns (Kovel, Novovolynsk) and Kherson's municipal guard buy Matrice 4T and Mavic from the local budget `b8ab846b`, `17b178cf`, `df048dab`.
- **The Chinese-drone line comes from China, not from Ukraine.** DJI said in Apr 2022 it "тимчасово призупинить всю свою діяльність в Україні та Росії" `034c1257`; China limited civil drone exports in Aug 2023 `2bfad749`, and Zelensky said in May 2025 that "Китайські дрони Mavic доступні для Росії, але не для України" `2bfad749`, `55dd2ea9`. No Ukrainian law, decree or procurement rule against Chinese or DJI drones was found ⚠; public buyers name DJI models in tender titles `871541bf`, `177e7d2f`.
- **Police, ДСНС, border guard and customs drones are state aircraft.** The Air Code defines "державне повітряне судно" as one used "у військовій, прикордонній службі, службі цивільного захисту, в органах Національної поліції та митних органах" (2023 copy) `81a0940e`; the Ministry of Defence regulates state aviation `81a0940e`. Civil flights need written permission in wartime (guides) `e391eada`, `30c34b3c`. No rule names docks ⚠.
- **Money bands today (martial-law rules, Постанова 1178):** below 200 тис. гривень for goods and services a buyer may buy without the e-system and publish a report; at or above it, "відкритих торгів" or the "електронного каталогу" `598412c9`, `4de39dd8`. The new EU-aligned law No 4888-IX (27 May 2026, for "Директиви 2014/24/EU") is in force from 24.06.2026 but applies from 24.03.2027, with bands in euro (2, 10 and 140 тисяч євро for goods) `5100ee21`, `79f0966c`, `ac58ea1b`.
- **Recommendation:** Ukraine is a DJI market with no civil dock yet and a buyer list that is public in full on Prozorro. Start with the ДСНС regional directorates and fire-rescue units that already fly Matrice 4T `871541bf`, `312b4d9f` and the ДСНС drone directorate (Ігор Гетало) `8dbb44f8`; then the oblast police directorates (Kyiv oblast) and the Zaporizhzhia police drone patrol `82494bcb`, `bae5347c`; then municipal guards `df048dab`. Approach through the Ukrainian DJI dealers that win these tenders `f07ae7ef`, `312b4d9f`. There is no Confirmed DJI dock lead in Ukraine today ⚠.

## A. Country basics
### A1. Languages
- Ukrainian is the language of every saved official page (laws, Prozorro, ministries) `4de39dd8`, `871541bf`, `8dbb44f8`. The state language law was not saved ⚠.
- Russian appears on dealer and foreign pages in search results only (DJI Russian pages) ⚠. For search: Ukrainian only ⚠ (our judgement).

### A2. Levels of government
| Level | Ukrainian word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | міністерства, центральні органи (МВС, ДСНС, Національна поліція, ДПСУ) | 1 | Yes: regional directorates of police and ДСНС tender themselves | `871541bf`, `82494bcb` |
| Oblasts | область, обласна військова адміністрація | 24 oblasts plus Kyiv city and Crimea ⚠ (not on a saved official page) | Regional police and ДСНС directorates are state bodies per oblast | `82494bcb`, `871541bf` |
| Districts | район | 136 ⚠ (search result only; zakon 807-IX not saved) | ⚠ | |
| Communities | територіальна громада (міська, селищна, сільська рада) | 1469 (incl. 31 on territory not under control in Donetsk and Luhansk oblasts, 2020) | Yes: town councils buy drones from the "Місцевий бюджет" | `7321bcbc`, `b8ab846b` |

### A3. Reforms in the last 5 years (since Nov 2021)
- Martial law from "05 години 30 хвилин 24 лютого 2022 року", extended many times (Указ 64/2022, copy of Aug 2025) `c2b8577a`. Martial-law procurement rules: Постанова КМУ No 1178 of 12 Oct 2022 `598412c9`.
- New procurement law No 4888-IX of 27 May 2026: "набрав чинності 24.06.2026, однак вводиться в дію з 24.03.2027" `79f0966c`, `5100ee21`.
- Bills on civil drones: No 13600 (registration of all drones in an MVS register) failed first reading (Feb 2026) `0c070058`; No 15531 (registration and fines "до 204 тисяч гривень", Aug 2026) is pending `c9be0efa`.

### A4. EU, EEA or neither, and which EU rules apply
- EU candidate: application "28 лютого 2022", candidate status "23 червня 2022", first intergovernmental conference "25 червня 2024" `3e6716a2`; two more clusters opened in Oct 2026 `c910ff08`.
- Procurement law aims to adapt to EU acquis under the Association Agreement `4de39dd8`; law 4888-IX is "спрямований на імплементацію Директиви 2014/24/EU" `ac58ea1b`.
- EU drone rules: an MP said Ukraine "підписалася під імплементацією директиви Євросоюзу" on civil drones (news) `0c070058`; the EASA rules as Ukrainian law were not saved ⚠.

## B. The accounts, per segment
### National bodies (civil public safety, in scope)
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | Національна поліція; Головне управління Національної поліції в <oblast> (one per oblast ⚠); Департамент патрульної поліції; Управління авіації та поліції на воді | Yes: oblast directorates and the patrol police department tender on Prozorro | `82494bcb`, `1ce57488`, `55bc3a29`, `9f6deb89` |
| Fire, rescue, civil protection | Державна служба України з надзвичайних ситуацій (ДСНС); Головне управління ДСНС у <oblast>; державні пожежно-рятувальні загони; Управління організації роботи та використання безпілотних систем та робототехніки | Yes: regional directorates and fire-rescue units tender | `871541bf`, `312b4d9f`, `8dbb44f8` |
| Border guard | Державна прикордонна служба України (ДПСУ); мобільні прикордонні загони; прикордонні загони that are military units (військова частина 9938) | Yes; civil detachments and military units both buy | `177e7d2f`, `59202ad3` |
| Customs | митні органи (state aircraft users under the Air Code) | No drone tender found ⚠ | `81a0940e` |
| Municipal | Комунальне підприємство "Муніципальна варта" (Kherson) and other municipal guards; town executive committees | Town budget | `df048dab`, `b8ab846b`, `17b178cf` |
| Ports | ДП "Адміністрація морських портів України" | Own budget; a 2020 tender for 3 drones failed | `a8ef5d04` |
| Prisons | Державна кримінально-виконавча служба (kvs.gov.ua timed out) ⚠ | ⚠ | |
| Ambulance | centres of emergency medical care under the oblasts ⚠ (one small Prozorro hit, not saved) | ⚠ | |
| Forestry | ДП "Ліси України" (one failed 2023 drone tender, not saved) ⚠ | ⚠ | |

### Out of scope (military and combat)
- Armed forces units (військова частина), the National Guard's brigades (e.g. військова частина 3057, which tendered a Matrice 4TD) and the police's assault brigade (250 Matrice 4T, 44 750 000,00 UAH, Nov 2026) buy for combat `fb2d8378`, `2b705bd2`. Towns that buy FPV drones "для потреб ЗСУ" are also out of scope `51e6a730`, `0835ad4b`.
- The National Guard's civil public-order role was not read on a saved page ⚠.

### What counts as an account
- **Accounts now:** the oblast police directorates and the patrol police department `82494bcb`, `55bc3a29`; the ДСНС regional directorates and fire-rescue units `871541bf`, `312b4d9f`; the civil border detachments `177e7d2f`; municipal guards and town councils that buy drones for their own use `df048dab`, `b8ab846b`.
- **Not accounts:** military units, the police assault brigade, the National Guard brigades `fb2d8378`, `2b705bd2`; the Defence Procurement Agency (АОЗ) and DOT-Chain Defence `af6b24bf`.
- **Official lists:** the 1469 communities `7321bcbc`; Prozorro buyer records give each body's ЄДРПОУ code (e.g. 38590042 for ДСНС Chernihiv) `871541bf`. No official list of police or ДСНС regional bodies was saved ⚠.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### State bodies (police, ДСНС, border guard)
1. Need and plan: each buyer links the tender to its plan ("Обгрунтування та план закупівлі UA-P-2026-10-22-003351-a") `871541bf`; under 1178 even purchases below the threshold go into the "річного плану" `598412c9`.
2. Money: "Державний бюджет України" is the funding source on the ДСНС, police and border guard drone tenders `871541bf`, `82494bcb`, `177e7d2f`.
3. Buy: open tender or e-catalogue above 200 тис. гривень, direct below it (block E) `598412c9`; the buyer publishes "Повідомлення про намір укласти договір" and the contract on Prozorro `871541bf`.
4. Who signs at each amount inside the police or ДСНС: not on a saved page ⚠.
5. Supervision: the procurement law has a complaints body (орган оскарження) whose decisions bind buyers `4de39dd8`; the State Audit Service was not read ⚠.

### Towns and municipal guards
- The town executive committee or municipal company buys from the "Місцевий бюджет": Kovel (15 Matrice 4T, 2 655 000,00 UAH, Oct 2026) `b8ab846b`; Novovolynsk (838 000,00 UAH, Jan 2026) `17b178cf`; Kherson's municipal guard (one DJI Mavic 3 Pro, 126 500,00 UAH, Dec 2025) `df048dab`. Whether Kovel's and Novovolynsk's drones are for the town or handed to the military is not stated ⚠.
- Towns also give money as a subvention ("у вигляді субвенції") to military units `0835ad4b`: out of scope.

### National drone plans (C10)
- ДСНС: "Якщо ми майже закрили потреби ДСНС у БпЛА, то у розвитку роботизованих систем нам є куди рухатись" (Ігор Гетало, Oct 2025) `8dbb44f8`.
- Police: an "Аеропатруль" in Zaporizhzhia since "18 квітня 2025 року" at four locations `bae5347c`.
- No national plan for docks or DFR found ⚠.

### Champions and where they speak (C11)
- ДСНС: "начальник Управління організації роботи та використання безпілотних систем та робототехніки ДСНС Ігор Гетало", briefing at Медіацентр Україна `8dbb44f8`; "фахівець відділу безпілотних систем Тарас Олейнік" (Donetsk oblast) `01d04468`.
- Police: ГУ Нацполіції в Запорізькій області runs the drone patrol `bae5347c`; head of the National Police Іван Вигівський backed drone detection (news) `0c070058`.
- Events: none found ⚠.

## D. How the money flows
1. **Sources:** state budget for police, ДСНС and border guard `871541bf`, `177e7d2f`; local budgets for towns and municipal guards `b8ab846b`, `df048dab`; mixed state and local money (the college dock: 942 680,00 state, 7 320,00 local) `f07ae7ef`; the ports authority's own income ("Власний бюджет") `a8ef5d04`.
2. **Donors:** EU advisory mission EUAM trained 16 police forensic staff and handed "вісім дронів" (2019) `9c704973`; the US gave the police "66 авто, 250 дронів, 9 3D-сканерів" (Feb 2024) `7fb39468`; Japan (JICA) gave ДСНС demining vehicles and the "MinesEye" detection system (Aug 2026) `02bd4eb2` and armoured vehicles (Mar 2026) `9a31dd44`. Drone makes in the US gift: not named ⚠.
3. **Calendar:** the budget code and local budget calendar were not saved ⚠.
4. **Budget line:** not on a saved page ⚠.
5. **Free or provider-funded models:** none found ⚠.
6. **Where published:** every contract, report and plan is on Prozorro `871541bf`, `4de39dd8`.

## E. Buying routes and money bands
1. **Law in force:** Закон "Про публічні закупівлі" No 922-VIII (last change No 4937-IX of 15.07.2026 in the Sep 2026 copy) `4de39dd8`; under martial law, Постанова КМУ No 1178 "Про затвердження особливостей здійснення публічних закупівель" `598412c9`. New law No 4888-IX applies from 24.03.2027 `79f0966c`.
2. **Small-purchase limit (now):** the law applies from "200 тисяч гривень" for goods and services and "1,5 мільйона гривень" for works (art. 3) `4de39dd8`. Under 1178, below 200 тис. гривень buyers "можуть використовувати електронну систему закупівель" and, if they do not, must record it in the annual plan and publish a report (п. 11) `598412c9`. Below "50 тисяч гривень" the law asks for a report on the contract (art. 3 ч. 3) `4de39dd8`.
3. **Bands now (martial law, 1178 п. 10):**

   | Band | Goods and services | Works | Procedure | Proof |
   | --- | --- | --- | --- | --- |
   | Below threshold | under 200 тис. гривень | under 1,5 млн. гривень | Direct, report on Prozorro | `598412c9` |
   | Above threshold | from 200 тис. гривень | from 1,5 млн. гривень | "відкритих торгів" or "електронного каталогу" | `598412c9` |
   | Utilities buyers (art. 2 п. 4) | from 1 млн. гривень | from 5 млн. гривень | as above | `598412c9`, `4de39dd8` |

4. **Bands under law 4888-IX (from 24.03.2027, without VAT):** under "2 тисячам євро" goods and services without the e-system; 2 to 10 тисяч євро (central buyers) or 20 тисяч євро (others) through the dynamic purchasing system and "електронний маркетплейс"; 10 to 140 тисяч євро simplified; from "140 тисячам євро" the full procedures (works: 5, 40, 110 and 5404 тисяч євро) `5100ee21`; these bands apply from 24.03.2027 `79f0966c`.
5. **Frameworks and central buyers:** 1178 lets "Централізовані закупівельні організації" run tenders and frameworks and keep the e-catalogue `598412c9`. Drone tenders by ДСНС, police and border guard carry catalogue product codes such as "CP.EN.00000546.02" for the Matrice 4T `871541bf`, `177e7d2f`; which body runs that catalogue is not on a saved page ⚠. No civil drone framework was found ⚠.
6. **Joint buying:** not found ⚠.
7. **Rental and drone-as-a-service:** not found ⚠.
8. **Innovation procurement:** law 4888-IX allows alternative tenders ("Альтернативні тендерні пропозиції") `ac58ea1b`, `5100ee21`; no drone use found ⚠.
9. **Donations:** accepted by police and ДСНС as international technical aid `7fb39468`, `02bd4eb2`; who decides is not stated ⚠.
10. **Urgency and single supplier:** 1178 п. 13 allows the negotiated procedure, e.g. after a failed tender or for "негайною ліквідацією наслідків надзвичайних ситуацій або збройної агресії" `598412c9`; the college dock was bought this way ("Підпункт 6 пункту 13") after a failed tender `f07ae7ef`.
11. **Changes in the last 24 months:** law 4888-IX (adopted 27 May 2026) `ac58ea1b`, `5100ee21`; amendments to law 922 in 2024 to 2026 (No 3622-IX, 3868-IX, 3988-IX, 4510-IX, 4834-IX, 4888-IX, 4937-IX) `4de39dd8`. Localisation: from 2026 some goods need "ступінь локалізації" of "30 відсотків" (law 4888-IX transition rules); whether drones are on that goods list is not on a saved page ⚠ `5100ee21`.
12. **Complaints:** "Рішення органу оскарження набирають чинності з дня їх прийняття" `4de39dd8`; the register of decisions was not read ⚠.

## F. Permissions to fly drones and docks
1. **State aircraft:** "державна авіація" covers aircraft of the armed forces, "органи Національної поліції", the civil protection body, border guard and "митні органи"; "державне повітряне судно" is one used "у військовій, прикордонній службі, службі цивільного захисту, в органах Національної поліції та митних органах" (Air Code, Wayback copy of Jul 2023) `81a0940e`. The state aviation authority is "Міністерство оборони України" `81a0940e`.
2. **Registration:** state aircraft registration is by the Ministry of Defence `81a0940e`; civil drone registration is only proposed (bills 13600, 15531) `0c070058`, `c9be0efa`. No public register found ⚠.
3. **Operator approval and training:** ДСНС rescuers in Donetsk oblast train on drones "Раз на два місяці" `01d04468`; EUAM trained police forensic drone pilots (2019) `9c704973`. A formal course for state operators was not found ⚠.
4. **BVLOS and docks:** the State Aviation Service's rule (copy of Dec 2023) lets drones up to 20 kg fly without a permit only "в межах прямої видимості (VLOS)" and up to 120 m; all other flights need "заявок на використання повітряного простору" and permits `8b7b6693`. No rule names docks ⚠.
5. **Airspace in wartime:** Ukraerorukh closed the airspace on 24 Feb 2022 and "Це правило стосується і безпілотників" (legal NGO guide) `30c34b3c`; "без письмового дозволу від уповноважених органів цивільний політ дрона на території України заборонений" (guide, Jun 2026) `e391eada`. The official notice was not saved (avia.gov.ua and Ukraerorukh not reached) ⚠.
6. **Camera and privacy rules:** not read ⚠.
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** the State Aviation Service (Державіаслужба) for civil drones `8b7b6693`, `30c34b3c`; military administrations and the SBU judge permits case by case (guide) `e391eada`.
9. **Public records:** Prozorro for every purchase `871541bf`; no public permit list found ⚠.
10. **Dock permit time:** unknown ⚠.
11. **Policy on Chinese drones (DJI): none found in Ukrainian law.**
    - DJI (27 Apr 2022): "DJI тимчасово призупинить всю свою діяльність в Україні та Росії" `034c1257`.
    - China: export limits on civil drones from Aug 2023 ("У серпні 2023 року Китай запровадив обмеження на експорт цивільних дронів") `2bfad749`; Zelensky (27 May 2025): "Китайські дрони Mavic доступні для Росії, але не для України" `2bfad749`, `55dd2ea9`.
    - Public buyers still name DJI in tenders (ДСНС, police, border guard, towns) `871541bf`, `82494bcb`, `177e7d2f`, `b8ab846b`; Kyiv's municipal security department contracted "1 550 DJI Мavic 3T та 950 DJI Мavic 3Е" for the military (2024) `0835ad4b`.
    - Not reached: any SBU or Cabinet guidance on DJI in state bodies ⚠. **So a DJI lead is possible in Ukraine today; supply runs through dealers, not DJI.**

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "No answer" means the host timed out from this laptop.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Laws | zakon.rada.gov.ua | Parliament | Consolidated laws, Cabinet acts | Free | No answer | Print version per act; saved through Wayback copies | `4de39dd8`, `598412c9`, `81a0940e` | Proof pages | None |
| 1 | Accounts | decentralization.ua | Ministry programme | Community list (1469) | Free | Blocks `/admin`, `/users` and some `/uk/<n>` paths | None | `7321bcbc` | Universe import ⚠ | None |
| 2 | Plans | Prozorro plan records (UA-P-...) | Prozorro | Annual plans | Free | prozorro.gov.ua serves an HTML page for robots.txt | public-api.prozorro.gov.ua (open API) | `871541bf` | Tender connector | None |
| 3 | Tenders and contracts | prozorro.gov.ua; search API; public-api.prozorro.gov.ua | Prozorro | Every tender, report and contract since 2015 | Free | as above; public-api has no robots file (`404`) | Search API (POST, text), OCDS-like JSON API | `f07ae7ef`, `871541bf`, `177e7d2f` | Tender connector (OCDS) | None |
| 4 | Budgets | Prozorro funding fields | Prozorro | State or local budget per tender | Free | as above | as above | `f07ae7ef` | Tender connector | None |
| 5 | Donors | euam-ukraine.eu; dsns.gov.ua news | EUAM; ДСНС | Gifts of drones and equipment | Free | euam blocks `/wp-admin/`; dsns.gov.ua `403` to curl | None | `9c704973`, `9a31dd44` | Newsroom feed | None |
| 6 | Flight rules | avia.gov.ua | State Aviation Service | Drone rules | Free | `403` to curl and the app; Wayback copy only | None | `8b7b6693` | Proof pages | Manual ⚠ |
| 7 | Privacy | ombudsman, police oversight | | | | not checked ⚠ | | none | ⚠ | None |
| 8 | Parliament | rada.gov.ua; itd.rada.gov.ua bill cards | Parliament | Bills 13600, 15531 | Free | www.rada.gov.ua has no robots file (`404`) | None | via news `0c070058`, `c9be0efa` | Saved search ⚠ | None |
| 9 | Training | ДСНС regional pages | ДСНС | Drone training | Free | `403` | None | `01d04468` | Lead only | None |
| 10 | Events | none found ⚠ | | | | | | none | ⚠ | |
| 11 | News | suspilne.media; forbes.ua; epravda.com.ua; lb.ua; sud.ua; defence-ua.com; focus.ua; Google News | Media | Police and ДСНС drones, DJI line | Free | suspilne, epravda, sud `403` to curl; forbes blocks `/search*`; lb.ua blocks `/about/tenders`; defence-ua blocks `/*?*` | Google News RSS | `bae5347c`, `2bfad749`, `0c070058` | Saved search; Google News | None |
| 12 | Dealers | meryl.com.ua; store.quadro.ua; robotics distributors on Prozorro | Dealers | DJI Dock 3 and Dock offers | Free | meryl blocks `/catalog`, `/download`; quadro crawl-delay 2 | None | `57bb5347`, `b0b6b216` | Lead only | None |
| 13 | Competitors | vadmelnyk.com (Dronehub); Prozorro (Skydio, Autel) | Makers | Dock and drone offers | Free | not checked ⚠ | None | `3b09e54e`, `aa290381` | Lead only | None |
| 14 | Job ads | not searched ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of zakon.rada and avia.gov.ua | Free | no robots file at web.archive.org (`404`) | Wayback API | `4de39dd8`, `8b7b6693` | Fallback in the collectors | None |

Other hosts: npu.gov.ua, mvs.gov.ua, mod.gov.ua and customs.gov.ua answer `403` to curl; dpsu.gov.ua allows all (`Disallow:` empty); me.gov.ua has no `*` group; patrolpolice.gov.ua has no robots file (`404`); eu-ua.kmu.gov.ua and zakon.rada.gov.ua did not answer.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Ukrainian pages only.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Ukrainian (`uk`) list and `UA` is not in `COUNTRY_LANGUAGE`, so Ukraine falls back to the English words. Ukrainian pages write дрон, квадрокоптер and безпілотний літальний апарат (item 1); none of these is in the English list. Only model names (DJI Matrice 4T, Matrice 4TD) overlap with the English and `DOCK_ONLY_AIRCRAFT` lists `871541bf`, `fb2d8378`. Warning: док-станція alone also means laptop and radio charging docks on Prozorro (search results for police buyers, not saved) ⚠, so it needs a drone word on the same page.

1. **Drone:** дрона, дронів `8dbb44f8`; дрони `bae5347c`; БпЛА `01d04468`; БПЛА `8dbb44f8`; безпілотні літальні апарати `55bc3a29`; квадрокоптер, квадрокоптери `871541bf`, `312b4d9f`; безпілотне повітряне судно `81a0940e`; безпілотні системи `8dbb44f8`.
2. **Dock:** док-станція `57bb5347`; "Станція DJI Dock" `f07ae7ef`; дрон-у-коробці, докінг-станції `3b09e54e`; "дрон у коробці" ⚠ (search results only); DJI Dock 2 Combo `f07ae7ef`; DJI Dock 3 `57bb5347`.
3. **DFR:** no Ukrainian phrase found ⚠.
4. **DJI as written:** "DJI Matrice 4T" `871541bf`; "DJI Matrice 4E" `59202ad3`; "DJI Matrice 4TD" `fb2d8378`; "DJI Mavic 3T" `17b178cf`; "DJI Mavic 3 Pro" `df048dab`; "DJI Mavic 2 Enterprise" `9f6deb89`.
5. **Competitors and dock players:** Dronehub `3b09e54e`; Skydio R10 `aa290381`; Autel EVO Max 4T `1ce57488` (Chinese, not a dock). Dealers that win tenders: РОБОТІКС ДІСТРІБЬЮШН `f07ae7ef`; Холодний Яр Тех `312b4d9f`; ОВЕРДАНТ `871541bf`; БУЛЛЕТ `177e7d2f`; УМО УКРАЇНА `1ce57488`; Харків Спецприлад `17b178cf`.
6. **Agencies:** Головне управління Національної поліції `82494bcb`; Департамент патрульної поліції `55bc3a29`; Державної служби України з надзвичайних ситуацій `871541bf`; державний пожежно-рятувальний загін `312b4d9f`; рятувальники `8dbb44f8`; Державної прикордонної служби, мобільний прикордонний загін `177e7d2f`; Муніципальна варта `df048dab`; митні органи `81a0940e`; Адміністрація морських портів України `a8ef5d04`.
7. **Procurement:** відкриті торги, електронний каталог, переговорна процедура, рамкові угоди, централізовані закупівельні організації `598412c9`; спрощені закупівлі, звіт про договір про закупівлю `4de39dd8`; динамічна система закупівель, електронний маркетплейс `5100ee21`; очікувана вартість, Повідомлення про намір укласти договір `871541bf`.
8. **Decision and budget:** Державний бюджет України, Місцевий бюджет `f07ae7ef`; план закупівлі `871541bf`; субвенції `0835ad4b`; міжнародної технічної допомоги `02bd4eb2`.
9. **Permission:** використання повітряного простору, VLOS `8b7b6693`; державна авіація, державне повітряне судно `81a0940e`; воєнний стан `c2b8577a`; письмового дозволу `e391eada`.
10. **Counter-drone (keep apart, not DFR):** детекцію дронів `0c070058`; РЕБ `af6b24bf`; дронів перехоплювачів `6bcc5b92`.
11. **Events:** брифінгу `8dbb44f8`; no conference or fair found ⚠.

Suggested Ukrainian list (owner to approve): drone: дрон, дрони, БпЛА, БПЛА, квадрокоптер, "безпілотний літальний апарат", "безпілотні літальні апарати"; dock: "DJI Dock", "дрон-у-коробці", "дрон у коробці", "докінг-станція", док-станція (only with a drone word); agency: поліція, ДСНС, рятувальники, "прикордонна служба", "муніципальна варта" ⚠.

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Тернопільський професійний коледж (Zbarazh) | "DJI Dock 2 Combo", 950 000,00 UAH з ПДВ (Sep 2024) | **DJI dock**, not public safety | Official (Prozorro contract) | `f07ae7ef` |
   | ГУ ДСНС у Чернігівській області | DJI Matrice 4T: 1 for 171 000,00 and 3 for 516 000,00 UAH без ПДВ (2026) | DJI, no dock | Official (Prozorro) | `871541bf`, `0ed4ef2e` |
   | 1 ДПРЗ ГУ ДСНС (fire-rescue unit) | 4 Matrice 4T, 708 000,00 UAH (Oct 2026) | DJI, no dock | Official (Prozorro) | `312b4d9f` |
   | ДСНС (national) | Drones and robots used "понад 12 тисяч разів" since early 2025 | No dock | Official (dsns.gov.ua) | `8dbb44f8` |
   | ГУНП в Київській області | 30 Matrice 4T tender (Nov 2026); 15 Autel EVO Max 4T, 2 201 760,00 UAH (Oct 2026) | DJI and Autel, no dock | Official (Prozorro) | `82494bcb`, `1ce57488` |
   | ГУНП в Запорізькій області | Drone patrol at four city locations since Apr 2025 | No dock | News | `bae5347c` |
   | Департамент патрульної поліції | UAV purchase 1 187 500,02 UAH (Jun 2026) | Make not on the page ⚠ | Official (Prozorro) | `55bc3a29` |
   | Управління авіації та поліції на воді | "понад три десятки дронів", mostly DJI Mavic 2 (2019) | DJI, no dock | News | `9f6deb89` |
   | 10 мобільний прикордонний загін ДПСУ | 100 Matrice 4T, 18 049 900,00 UAH (Jun 2026) | DJI, no dock | Official (Prozorro) | `177e7d2f` |
   | КП "Муніципальна варта" Херсонської міської ради | 1 DJI Mavic 3 Pro, 126 500,00 UAH (Dec 2025) | DJI, no dock | Official (Prozorro) | `df048dab` |
   | Kovel and Novovolynsk town councils | Matrice 4T and Mavic 3T (2026) | DJI, no dock; use not stated ⚠ | Official (Prozorro) | `b8ab846b`, `17b178cf` |
   | ДП "Адміністрація морських портів України" | 3 UAVs, 3 157 944,39 UAH, failed (2020) | No dock | Official (Prozorro) | `a8ef5d04` |

   **No police, ДСНС or municipal dock (DJI or competitor) was found** ⚠.
2. **DJI dealers and integrators:** ТОВ "РОБОТІКС ДІСТРІБЬЮШН" sold the college its DJI Dock 2 `f07ae7ef`; ТОВ "Холодний Яр Тех", ТОВ "ОВЕРДАНТ", ТОВ "БУЛЛЕТ", ТОВ "Харків Спецприлад" won ДСНС, border guard and town DJI tenders `312b4d9f`, `871541bf`, `177e7d2f`, `17b178cf`; meryl.com.ua and store.quadro.ua sell DJI Dock 3 and Dock `57bb5347`, `b0b6b216`.
3. **Competitors and dock networks:** Dronehub (Ukrainian dock for infrastructure inspection) `3b09e54e`; Skydio R10 tendered by a nuclear-safety research institute (298 700,00 UAH з ПДВ, May 2026) `aa290381`; Autel at the Kyiv oblast police `1ce57488`. None is a dock at a public-safety body ⚠.
4. **Bodies, events, media:** EUAM (police donor) `9c704973`; DOZORRO and Transparency International Ukraine track drone tenders `0835ad4b`; media: Suspilne `bae5347c`, Forbes Ukraine `2bfad749`, Ekonomichna Pravda `034c1257`, LB.ua `0c070058`, sud.ua `c9be0efa`.
5. **Military drone buying (context only, out of scope).** The Ministry of Defence's marketplace DOT-Chain Defence, run by the Defence Procurement Agency (АОЗ), delivered "понад 1,3 млн дронів та інших засобів на 85 млрд грн" to "500 бойових підрозділів" (Oct 2026) `af6b24bf`, `6bcc5b92`; towns spent "3,14 млрд грн" on drones for the army in 2024, mostly DJI Mavic `0835ad4b`; military units tender DJI Matrice 4T in the tens of millions of UAH `2b705bd2`, `59202ad3`. None of this is a DFR or dock sale.
6. **Price benchmarks:** DJI Dock 2 Combo 950 000,00 UAH з ПДВ (2024) `f07ae7ef`; DJI Matrice 4T: 171 000,00 UAH без ПДВ for one (ДСНС Chernihiv, 2026) `871541bf` and 708 000,00 UAH for four `312b4d9f`; Kyiv oblast police budget 5 490 000,00 UAH for 30 Matrice 4T (estimate) `82494bcb`; Autel EVO Max 4T 2 201 760,00 UAH for 15 `1ce57488`. Dealer Dock 3 prices are not on the saved pages ⚠.
7. **Dealer channel:** civil buyers buy single drones through the e-catalogue or open tenders from Ukrainian dealers; no framework holder for civil drones was found ⚠ `871541bf`, `177e7d2f`.

## J. Gaps and owner decisions
1. **zakon.rada.gov.ua times out** from this laptop and through Firecrawl; laws were saved as Wayback copies (the Air Code copy is from Jul 2023). Read the current Air Code, the police law 580-VIII (the saved copy is empty, see below), the National Guard and border guard laws, and law 807-IX (136 districts) by hand, or from another network ⚠.
2. **Blocked state sites:** npu.gov.ua, mvs.gov.ua, mod.gov.ua, avia.gov.ua, customs.gov.ua and kvs.gov.ua answer `403` or time out; paste the police and ДСНС structure pages, the State Aviation Service's wartime drone rules and Ukraerorukh's airspace notice by hand. See `manual-sources.md`.
3. **Prozorro connector:** Prozorro has an open search API and an OCDS-like public API; add a tender connector for UA (CPV 34711200 and 35613000; words дрон, БпЛА, квадрокоптер, "DJI Dock") ⚠.
4. **Scope:** confirm that military units, the National Guard's brigades and the police assault brigade stay out of scope, and that border guard detachments count only where they buy for civil border work ⚠.
5. **Approve a Ukrainian word list** (block H) and `UA: "uk"`; today Ukrainian pages are searched with English words.
6. **Gaps (not reached):** the police and ДСНС regional lists; who signs at which amount; the e-catalogue operator; the localisation goods list; privacy and camera rules; the State Audit Service; prisons, ambulance, forestry and customs drone use; events; job ads.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `d57861f7` Prozorro tender UA-2026-10-30-009575-a (police laptop dock): the save holds only the Prozorro home page title ("Головна"); mismatch, not cited.
- `dfc8e69d` Wayback copy of the police law: 359 characters, empty.
- `5a4845bb` EUAM "Blue Haven for Ukraine": police mental health, not drones.
- `0dd3570e` kyiv.dsns.gov.ua page on an underwater drone: a short video page, not aerial.
- `ffe075f5` focus.ua on DJI Dock 2 (Mar 2024): product news, not Ukrainian use.
- `29d4a272` focus.ua retelling a Russian agency's claim about DJI supply routes: not an official source.
- `85354074` auc.org.ua (Aug 2020) on one community merger; the count is cited from `7321bcbc`.

## Full page ids
Every id in this file, in full (sorted):
```
01d04468-dcff-42db-b280-49df832b4e70 02bd4eb2-b8f9-41e5-964e-5df6adb96f3d
034c1257-455d-43c1-bfce-6ac7888a5770 0835ad4b-4e88-4390-90a0-90c4fb908ecc
0c070058-6374-4f85-a48c-123dcde34d3b 0dd3570e-66aa-4149-91b5-8a9456e39a49
0ed4ef2e-f6ed-40e2-afbb-ce1ef058ffa6 177e7d2f-e353-4044-bd37-7b900fe31a17
17b178cf-cb4d-4d40-961e-c9d81e73dc44 1ce57488-9ea6-4e64-b81d-906dba5904b4
29d4a272-fdea-4d6c-83f2-b0e3d4306692 2b705bd2-9141-44ba-9a37-8a16c3051008
2bfad749-9f25-4926-a619-6e106f3226d3 30c34b3c-9c83-4c35-96bb-836f48f67542
312b4d9f-7a0a-401a-994d-4de894aebbbf 3b09e54e-607d-4c0b-850b-adc72a802fe3
3e6716a2-f759-44f9-9c15-4dd17e8065d6 4de39dd8-e500-4e99-a5ef-292cef21c822
5100ee21-ca02-49f1-b17f-4df913f9924d 51e6a730-4055-489f-bbda-1d2b5421522a
55bc3a29-7d05-42e2-a703-b4d6388d56fa 55dd2ea9-5bc4-483f-9bc2-ac4c2a4b49e8
57bb5347-007c-40fc-9edd-c259e676497f 59202ad3-8aec-4f23-9f83-98bac84cd567
598412c9-202c-41ed-85b3-a61628e003a9 5a4845bb-611c-4ebb-a88f-1caf3b090299
6bcc5b92-1653-40c1-8023-0d896d2c361e 7321bcbc-4915-4c85-bd56-7133d908c5d5
79f0966c-be65-4724-adca-581d30ffb0bf 7fb39468-d9a4-43c4-b6bb-92a9ca95eeb7
81a0940e-737b-422e-934c-7a032e35fd9a 82494bcb-413f-447c-a905-c899df21b4d7
85354074-6115-4c2b-9da4-9220ba89ac68 871541bf-7696-4ab6-9fdc-5138060675e0
8b7b6693-0772-4c24-be25-7d2facd6f188 8dbb44f8-ea1f-4b1f-8793-1ff7a91abeb1
9a31dd44-54c6-4b3e-a245-dd409064f680 9c704973-15e5-4c49-93b9-9b02ad02543a
9f6deb89-4905-417a-906b-68b725ab2ce1 a8ef5d04-92c3-40f8-b0e3-66f77e675492
aa290381-9a62-436b-9cd0-aa6e308f2ec7 ac58ea1b-0072-4022-b79c-cf4543b2050b
af6b24bf-e779-40e3-9dd0-2e981db48f5f b0b6b216-2410-45e9-b09d-2b476db60424
b8ab846b-46f1-44f9-94b6-b2f561e5dd4e bae5347c-8c9b-4625-91b6-40cd83f8ec6b
c2b8577a-a54c-47fe-8149-312b267e5c88 c910ff08-4111-4a05-a65b-f18a2551d97a
c9be0efa-7c6c-425d-bd93-daa0c982379a d57861f7-d13c-4765-9731-77f5e0fbe0e4
df048dab-4efe-423a-a351-d565a0e6b87b dfc8e69d-5199-4893-a937-cbd536caebc9
e391eada-68e9-4a87-a432-7b8da2e5aa97 f07ae7ef-7692-4c88-b9da-8424f65431bf
fb2d8378-30c6-45d5-9b17-57ca48c62481 ffe075f5-8017-463e-a51c-1347bc1cbf3b
```
