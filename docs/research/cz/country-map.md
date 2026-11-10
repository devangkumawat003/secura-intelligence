# Czechia: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show CZ <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are CZK (Kč) as printed. Czech pages write thousands with spaces or dots (3 000 000 Kč, 3.000.000 Kč) and decimals with a comma; this file writes 3,000,000 CZK. VAT (DPH) is stated only where the page states it. Laws are cited from **e-Sbírka** (e-sbirka.gov.cz, the official Collection of Laws). Its web pages are a JavaScript app, so each paragraph was read from e-Sbírka's own data feed (`/sbr-cache/dokumenty-sbirky/.../fragmenty`) and saved as the publisher's text at its official ELI address (e.g. `https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_1/hlava_3/dil_3/par_27`). Each saved paragraph names its version ("znění od ... do ...") and the amending act e-Sbírka lists. zakonyprolidi.cz was not used.

## Summary
- **A DJI Dock 3 is already flying at public sites, but only in a research project, not at a police or fire body.** The TAČR project SecuDrone flew a "Matrice 4TD, vypouštěného z Docku 3" at the Dukovany nuclear plant on 24 Jun 2025 `5249632b`; the project is led by Telink, "distributorem dronů DJI v Česku", with ŘLP and ČVUT, funded with six million CZK of state money `cac8482f`. The Prison Service (Vězeňská služba) is a partner and on 10 Dec 2025 hosted a demo at Věznice Pardubice where a "dron Matrice 4TD monitoroval pohyb osob a vozidel", watched by HZS staff `7b335085`. The Prison Service page has no dock words; Matrice 4TD is a dock-only aircraft by the app's rule, so we read it as the project's Dock 3 ⚠ (our reading).
- **No police, fire or rescue body runs a dock** (no DJI Dock and no competitor dock found) ⚠. City police drone centres are hand-launched: Kladno bought four DJI drones for its "Dronové centrum" (award 12,375,783.47 CZK, Dronoškola.cz s.r.o., Feb 2026) `f3c6dc44`, `06bd6950`; its drones "mohou startovat z areálu městské policie nebo případně z terénu, kam je převeze hlídka" `64556642`. Ústí nad Labem's 5G drone centre went to AgentFly Technologies for 10,897,350 CZK `8a7c0a71`. Civil docks exist: Nová Huť steelworks (Ostrava) flies a DJI Matrice from a "dokovací stanice" `209cd188`; AEROVISION Group (Příbram) sells "DJI Dock 2 s dronem Matrice 3D-T" as a drone service `6f5be548`.
- **Public safety buys and flies DJI today, and says so.** Police: "Letecká služba PČR a ostatní útvary Policie ČR využívají bezpilotní systémy DJI od roku 2017"; HZS: "Hasičský záchranný sbor ČR drony DJI využívá a v současné době nemáme žádné omezení", while working on a "stínové flotile od evropských výrobců" (Novinky, 24 Nov 2025) `9f92495a`. The Railway Administration's fire brigade has 14 DJI Mavic M3T `3d6fc264`.
- **The Chinese-drone policy is a warning, not a ban.** NÚKIB's binding warning of 3 Sep 2025 (§ 12 of the cyber security act) covers "předávání systémových a uživatelských dat do Čínské lidové republiky" and remote management from China, threat level "Vysoká"; it binds only the bodies obliged under the cyber law, which must weigh it in their risk analysis `88ab9c4c`, `65e4e221`. It names no drone or DJI: ČEZ calls it a warning "bez specifikace na DJI", and NÚKIB told Seznam Zprávy it considers such drones over critical infrastructure "za rizikové" case by case `cac8482f`. No law, ministry decision or parliament decision against DJI was found ⚠.
- **Police and fire drones fly under the EU drone rules.** § 54s (2) of the civil aviation act applies the EU rules to drones in the open or specific category "pro celní, policejní, záchranné nebo hasičské účely" `daf36312`; police aircraft and fire drones may depart from the rules of the air only where "zcela nezbytném" (§ 50 (3), § 50a) `6793d4d7`, `38924f4e`. The 2025 changes: DroneMap replaced DronView on 1 Sep 2025 `0f56dbb2`, and the version of 1 Nov 2025 (zákon č. 370/2025 Sb.) is in force `daf36312`. No Czech rule names docks ⚠.
- **Small contracts reach 3,000,000 CZK.** A "veřejná zakázka malého rozsahu" is up to 3,000,000 CZK for supplies and services (9,000,000 for works) in the version in force from 3 Apr 2025 `3e1fe197`; the version of 1 Jan 2025 still had 2,000,000 `e9c08f4f`. It may be awarded outside the procurement procedures, keeping the principles of § 6 `452b0ce0`. EU thresholds from 1 Jan 2026: 3,491,000 CZK (state), 5,386,000 CZK (regions, municipalities and others), 10,773,000 CZK (utilities, defence and security) `e8feddf5`, `049dc43d`. One DJI Dock 3 costs 324,990 CZK with VAT at a dealer `64f5cf15`, so a dock set fits well inside a small contract.
- **Town signing limits are set in each town's own directive:** Netolice, starosta or rada up to 700,000 CZK, rada above `dbbcd115`; Velký Osek, starosta up to 200,000 CZK excl. VAT `71786138`; Uherské Hradiště, the rada města decides above 750,000 CZK for supplies and services `42fb42cf`.
- **Recommendation: treat Czechia as an early DJI dock market where the buyer is not yet police or fire, and work the SecuDrone partners first.** The only dock flights near public safety are the SecuDrone tests with DJI Dock 3 (Dukovany, the Prison Service at Pardubice) `5249632b`, `7b335085`, run by DJI's own distributor `cac8482f`; police and HZS fly DJI by hand and have no ban `9f92495a`, and a dock fits under the 3,000,000 CZK small-contract limit `3e1fe197`, `64f5cf15`. The risk is political: the NÚKIB warning and the press on DJI at Dukovany and Kladno `88ab9c4c`, `cac8482f`, `06bd6950` could turn into a buying rule, and HZS is already building a European "stínové flotile" `9f92495a`. Today there is no Confirmed DJI dock lead in Czechia.

## A. Country basics
### A1. Languages
- Czech is the language of administrative procedure: "V řízení se jedná a písemnosti se vyhotovují v českém jazyce", and participants may also use Slovak (§ 16 (1) správní řád) `787cd6d3`.
- For search: Czech only ⚠ (our judgement). The app has no Czech (`cs`) word list and `CZ` is not in `COUNTRY_LANGUAGE`, so CZ falls back to the English list today (block H).

### A2. Levels of government
| Level | Czech word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | Česká republika; its organizační složky státu (ministries, police regional directorates, HZS krajů) | 1 | Yes; the state is the buyer and its organizační složky are units "s funkční samostatností při zadávání veřejných zakázek" (§ 4 (1) (a) ZZVZ) | `e9fc6a4e` |
| Regions | kraje (vyšší územní samosprávné celky): Hlavní město Praha and 13 kraje, listed in čl. 1 of the constitutional act 347/1997 Sb. | 14 | Yes (§ 4 (1) (d) ZZVZ: "územní samosprávný celek nebo jeho příspěvková organizace") | `32d7c846`, `42c74240`, `e9fc6a4e` |
| Administrative districts | správní obvody obcí s rozšířenou působností (ORP); obcí s pověřeným obecním úřadem | 205; 388 | No, these are areas of delegated state tasks ⚠ (our reading) | `42c74240` |
| Districts | okresy | 76 | No (statistical and court areas) ⚠ | `42c74240` |
| Municipalities | obce, of which 610 have town status (27 statutární města) and 232 městys | 6,258 | Yes: the obec is a public buyer (§ 4 (1) (d) ZZVZ) and adopts its own budget (§ 84 (2) (b) obecní zřízení) | `42c74240`, `e9fc6a4e`, `c98e3a12` |
| Military areas | vojenské újezdy | 4 | ⚠ | `42c74240` |
| Prague | 22 správní obvody, 57 městských částí | | ⚠ whether each městská část buys on its own | `42c74240` |
| Municipal unions | svazky obcí | ⚠ count not found | Yes: own budget published like a town's (§ 39 (6) rozpočtová pravidla územních rozpočtů) ⚠ (§ 39 not saved; seen in the § 11 search only) | |

- ČSÚ: "Území České republiky se člení na 14 krajů, které se dále člení na 205 správních obvodů obcí s rozšířenou působností, 388 správních obvodů obcí s pověřeným obecním úřadem, 6 258 obcí a 4 vojenské újezdy" `42c74240`. The date of this count is not on the page ⚠.
- The list of obce is a download: "Obce České republiky k 1. 1. 2025, soubor ve formátu XLSX" (Malý lexikon obcí 2025) `6f89b142`.

### A3. Reforms in the last 5 years (since Nov 2021)
- Drone law: zákon č. 218/2025 Sb. (version of 1 Jul 2025) and zákon č. 370/2025 Sb. (version of 1 Nov 2025) changed the civil aviation act `8c121848`, `daf36312`. What 218/2025 changed is not on a saved page ⚠.
- Drone airspace: DroneMap "od 1. září 2025 do provozu"; "Podpora aplikace DronView ... byla ukončena k 31. srpna 2025" `0f56dbb2`.
- Procurement: the small-contract limit rose from 2,000,000 to 3,000,000 CZK for supplies and services between the version of 1 Jan 2025 and the version of 3 Apr 2025 `e9c08f4f`, `3e1fe197`; a version from 1 Jan 2027 (zákon č. 469/2024 Sb.) is already published ⚠ (seen in the e-Sbírka data feed, not saved). EU thresholds new from 1 Jan 2026 `e8feddf5`.
- Cyber security: NÚKIB's China warning of 3 Sep 2025 `88ab9c4c`. A new cyber security act is in force from 1 Nov 2025 ⚠ (seen only in a page sidebar, not saved).
- Counter-drone bill (2026): critical infrastructure staff could down drones (CT24, 21 Jul 2026) `40f0fdad`. Its status is not known ⚠.
- Police, HZS: no structural reform found; the police act version in force is from 12 Jun 2026 (zákon č. 314/2025 Sb.) `21baf185`, the HZS act from 30 Aug 2025 (zákon č. 292/2025 Sb.) `89f93e92`.

### A4. EU, EEA or neither, and which EU rules apply
- EU member: the threshold regulation "zapracovává příslušné předpisy Evropské unie" `e5274704`; TED carries Czech notices `f3c6dc44`. EU drone rules apply to police, customs, rescue and fire drones by § 54s (2) `daf36312` (block F).

## B. The accounts, per segment
### National and regional bodies
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | Policie České republiky: Policejní prezidium, "útvary policie s celostátní působností", "krajská ředitelství policie" and their units (§ 6 (1)) | Policejní prezidium and national units are part of the ministry's organizační složka (§ 7); each krajské ředitelství "je organizační složkou státu a účetní jednotkou" (§ 8 (1)) | `21baf185`, `2e53539e`, `1986733b` |
| Police per kraj | "V policii se zřizuje 14 krajských ředitelství"; each covers one kraj (§ 8 (2)) | Yes, 14 | `1986733b` |
| Police air and drones | Letecká služba (national unit, own data box) | Inside the Prezidium's budget (§ 7) ⚠ | `f9af5d31`, `2e53539e` |
| Police tactical | Útvar rychlého nasazení (ÚRN), national unit; its drones were bought by the Ministry of the Interior (block E) | MV buys | `f9af5d31`, `ac4958eb` |
| Municipal police | městská policie (obecní policie), run by the obec; drone centres in Kladno, Ústí nad Labem, Most | The obec buys | `f3c6dc44`, `8a7c0a71`, `c872259d` |
| Fire (state) | Hasičský záchranný sbor ČR: "generální ředitelství", "hasičské záchranné sbory krajů", "záchranný útvar", "škola" (§ 5) | GŘ HZS "je součástí ministerstva" (§ 6 (1)); each HZS kraje "je organizační složkou státu a účetní jednotkou" (§ 7 (1)); the Záchranný útvar too (§ 8, not saved ⚠) and buys on TED | `89f93e92`, `f481cf0a`, `da1c96b1`, `d7fdf646` |
| Fire (municipal) | jednotka sboru dobrovolných hasičů obce (JSDH, JPO II, III, V): "Obec zřizuje a spravuje jednotku sboru dobrovolných hasičů obce" (§ 68 (1)) | The obec pays: it "zabezpečuje materiální a finanční potřeby jednotky" (§ 29 (1) (d)) | `c1c78f9e`, `68544c10` |
| Fire (company) | jednotka hasičského záchranného sboru podniku; e.g. the drážní hasiči of Správa železnic (publisher of spravazeleznic.cz) with 14 DJI drones | The company | `c1c78f9e`, `3d6fc264` |
| Integrated rescue system | IZS: "Základními složkami integrovaného záchranného systému jsou Hasičský záchranný sbor České republiky" ... "jednotky požární ochrany zařazené do plošného pokrytí kraje" ... "poskytovatelé zdravotnické záchranné služby a Policie České republiky" (§ 4 (1)) | | `9c965797` |
| Ambulance (EMS) | "Poskytovatelem zdravotnické záchranné služby je příspěvková organizace zřízená krajem" (§ 8 (1) zákona 374/2011) | Yes, one per kraj ⚠ (count from the 14 kraje, our reading) | `69dffd5c` |
| Mountain rescue | Horská služba ČR (site live); legal form and IZS status not on a saved page ⚠ | ⚠ | `2b7d142f` |
| Water rescue | Vodní záchranná služba ČČK, z.s.: "ostatní složkou Integrovaného záchranného systému" since 2005 by agreement with MV-GŘ HZS | Association | `1acd1bfc` |
| Customs | Celní správa ČR uses drones (answer to an information request, 10 Sep 2020); it refused to give types and numbers | ⚠ structure not saved | `bc0308a9` |
| Prisons | Vězeňská služba ČR; partner in SecuDrone; tested a counter-drone system | ⚠ | `7b335085`, `93e0813d` |
| Military police | Vojenská police under the Ministry of Defence; its drone buy failed (17.6 million CZK advance paid, Seznam Zprávy) | MO buys | `09399325` |
| Army | Ministry of Defence buys drones on TED (block I) | MO | `9f92495a` |
| Airports, ports, forests | Letiště Praha, Lesy ČR ⚠ not reached | | |

### What counts as an account
- Policejní prezidium with Letecká služba and ÚRN; the 14 krajská ředitelství policie `1986733b`, `f9af5d31`.
- GŘ HZS ČR, the 14 HZS krajů (one per kraj, names in the annex to the HZS act, not saved ⚠), the Záchranný útvar HZS ČR `da1c96b1`, `d7fdf646`.
- Each obec running a JSDH or a městská policie (6,258 obce, count of JSDH and city police not found ⚠) `42c74240`, `c1c78f9e`.
- The 14 kraje as ZZS founders `69dffd5c`, `32d7c846`; Horská služba, VZS ČČK `2b7d142f`, `1acd1bfc`; Celní správa, Vězeňská služba, Vojenská policie `bc0308a9`, `7b335085`, `09399325`.
- State companies with fire units or drones (Správa železnic, the publisher of `3d6fc264`; ČEZ; ČEPS) as civil prospects `3d6fc264`, `cac8482f`.
- No downloadable national list of police or fire units was saved; the policie.gov.cz and hzscr.gov.cz list pages saved only their menus ⚠.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police (state)
1. Need and programme: drones came in around 2017 (Středočeský kraj: "Bezpilotní prostředky značky BRUS v barvách policie používáme od května roku 2017") `077177b4`; Letecká služba and other units fly DJI since 2017 `9f92495a`.
2. Budget: each krajské ředitelství's "příjmy a výdaje jsou součástí rozpočtové kapitoly ministerstva" (§ 8 (1)) `1986733b`.
3. Buying: the Ministry of the Interior bought the ÚRN's drones in its own name (TED 77712-2026) `ac4958eb`. Who signs inside the ministry ⚠ (internal rules not found).
4. Champion titles (no names kept here): "koordinátor bezpilotních leteckých prostředků Policie ČR Jihomoravského kraje" `15a2133c`; deputy head of a territorial unit (Příbram) `077177b4`.
5. Own dock or DFR plans: none found ⚠.

### Fire (HZS, state)
1. Need: the HZS kraje's drone service. HZS JMK's first drone came "v rámci dotačního programu IROP" and went to the central station Vyškov "na začátku roku 2022"; "V současné době tvoří dronovou službu 27 operátorů a z toho 15 pilotů A2" `2c05f51c`.
2. Budget: HZS kraje "příjmy a výdaje jsou součástí rozpočtové kapitoly ministerstva" (§ 7 (1)) `da1c96b1`; GŘ HZS "řídí hasičské záchranné sbory krajů" (§ 6 (5)) `f481cf0a`.
3. Buying: the Záchranný útvar bought three heavy drones itself (5,054,052 CZK, Drone Profi s.r.o., 30 Oct 2025) `d7fdf646`.
4. Champion title: "vedoucího dronové služby" at HZS JMK `2c05f51c`; HZS spokesperson on DJI `9f92495a`.

### Fire (JSDH) and city police (obec)
1. Need: the unit commander (velitel JSDH, named by the starosta, § 68 (1)) or the city police director `c1c78f9e`, `15a2133c`.
2. Case and decision: the rada města decides (Kladno's drone centre: "Rada města se pro jeho vybudování rozhodla") `06bd6950`; the rada may delegate to the starosta or the obecní úřad, and "může svěřit obecní policii" decisions on its contracts (§ 102 (3)) `4db925b5`.
3. Budget: the zastupitelstvo adopts "rozpočet obce" (§ 84 (2) (b)) `c98e3a12`; the draft is published "nejméně 15 dnů přede dnem zahájení jeho projednávání" (§ 11 (3)) `e682ecaf`; without a budget by 1 January the obec runs on a "rozpočtové provizorium" (§ 13 (1)) `aa9a487a`.
4. **Signing limits (three towns sampled):**

   | Town | Lowest level | Middle | Top | Proof |
   | --- | --- | --- | --- | --- |
   | Netolice (directive in force 17 Jun 2025) | "do 150.000,- Kč" tajemník or head of department | "do 700.000,- Kč činí rozhodnutí o výběru nabídky starosta nebo rada Města" | "nad 700.000,- Kč" rada Města | `dbbcd115` |
   | Velký Osek (in force 1 Nov 2023, still on the 2,000,000 limit) | up to 200,000 CZK excl. VAT the starosta signs | 200,001 to 500,000 CZK, starosta with the deputy "na základě doporučení rady" | 500,001 to 2,000,000 CZK, call to at least five suppliers | `71786138` |
   | Uherské Hradiště (rada resolution of 14 Apr 2025) | limit 1 to 50,000 CZK; limit 2 to 300,000 CZK | limit 3, 300,000 to 750,000 CZK: the responsible councillor decides | limit 4, above 750,000 CZK: the "Rada města rozhoduje o výběru nejvhodnější nabídky" | `42fb42cf` |

   - So a 325,000 CZK dock goes to the starosta or a councillor in these towns, and above 700,000 to 750,000 CZK to the rada ⚠ (our reading of three samples).
   - The Ministry for Regional Development's model directive (Dec 2025) leaves the bands to each obec ("zadavatel si nastaví limity dle velikosti obce a rozpočtu obce") and gives the starosta the signature after the council's approval `8e926ce2`.
5. Real example: Městská policie Most, a drone with a multisensor camera, total "600 tisíc korun", of which the Ústecký kraj gave "investiční dotací ve výši 250 tisíc korun" (Oct 2026) `c872259d`.
6. Champion titles: "ředitel Městské policie Kladno" `15a2133c`.

### Ambulance, rescue, customs, prisons
- ZZS Plzeňského kraje tests a "DJI FlyCart 30" owned by the city's IT company (Správa informačních technologií, Drony SIT) for AED transport; a "garáž" for battery change is planned `f1cf4a4a`. No dock found ⚠.
- Prisons: SecuDrone partner `7b335085`. Customs: drones in use, details refused `bc0308a9`. Buying chains ⚠ not read.

## D. How the money flows
1. **Sources.** State bodies (police, HZS) from the Interior ministry's budget chapter `1986733b`, `da1c96b1`; obce from their own budget, built on the state budget's figures and, for an obec, the kraj budget (§ 11 (1)) `e682ecaf`; ZZS from the kraj as founder `69dffd5c`.
2. **Budget calendar.** Obce and kraje publish the draft at least 15 days before the council debate and the adopted budget within 30 days (§ 11 (3), (4)) `e682ecaf`; budget year starts 1 January, otherwise provisional rules (§ 13) `aa9a487a`. State budget calendar ⚠ not read.
3. **Budget line.** Most's drone is an "investiční dotací" `c872259d`; the MV JSDH grant is "neinvestiční" (operating) `58231c19`. Leasing rules ⚠.
4. **Grants.**
   - MV-GŘ HZS: "Účelová neinvestiční dotace na výdaje jednotek sborů dobrovolných hasičů obcí poskytovaná obcím prostřednictvím krajů", applications 29 Sep to 23 Oct 2026, for training, call-outs and non-investment equipment and repairs `58231c19`. Whether a drone counts ⚠.
   - Kraje: Středočeský kraj's "Středočeského Fondu podpory dobrovolných hasičů a složek IZS" (Program I and II 2026; Program II for new CAS bought "z rámcové dohody dle dotačního programu zabezpečovaného Ministerstvem vnitra") `277f4501`; Ústecký kraj gave Most "250 tisíc korun" for a city police drone `c872259d`.
   - EU money: HZS JMK's first drone through IROP `2c05f51c`; Kladno's drone city: "Předpokládané celkové výdaje projektu 19.522.745,00 Kč", EU support 15,934,500 CZK `28dc81df`; Ústí's drone centre from the "Projektu 5G" `8a7c0a71`; rescEU pays three MV firefighting helicopters `7f4250af`. ISF, BMVI and UCPM drone projects ⚠ not checked.
   - Research: TAČR (Ministry of Transport programme) funds SecuDrone `cac8482f`.
5. **Free or provider-funded models.** AEROVISION runs DJI Dock 2 as "DaaS (Drone as a Service)" from Příbram `6f5be548`. No public-safety body uses it ⚠.
6. **Where published.** Town budgets on the web and the úřední deska `e682ecaf`; contracts over 1,000,000 CZK excl. VAT on the profil zadavatele (§ 219 (1) (a)) or in the registr smluv `68b7f703`; grant calls on mv.gov.cz and kraj portals `58231c19`, `277f4501`.

## E. Buying routes and money bands
1. **Law.** Zákon č. 134/2016 Sb., o zadávání veřejných zakázek (ZZVZ), version 3 Apr 2025 to 31 Dec 2026 `3e1fe197`; thresholds in nařízení vlády č. 172/2016 Sb., version from 1 Jan 2026 `e5274704`.
2. **Small-purchase limit.** "Veřejnou zakázkou malého rozsahu je veřejná zakázka, jejíž předpokládaná hodnota je rovna nebo nižší v případě veřejné zakázky a) na dodávky nebo na služby částce 3 000 000 Kč" (§ 27) `3e1fe197`. "Zadavatel není povinen zadat v zadávacím řízení veřejnou zakázku malého rozsahu", but keeps the principles of § 6 (§ 31) `452b0ce0`, `4b32ff6a`. ÚOHS does not supervise small contracts (§ 248 (2)) `739084f5`. Towns add their own bands (block C).
3. **Bands above.**

   | Band (supplies, services) | Procedure | Publication | Proof |
   | --- | --- | --- | --- |
   | Up to 3,000,000 CZK | zakázka malého rozsahu, outside the procedures | Town rules; contract on the registr smluv or profil zadavatele | `3e1fe197`, `452b0ce0`, `68b7f703` |
   | Above 3,000,000 CZK and below the EU threshold | podlimitní zakázka (§ 26) | Věstník veřejných zakázek ⚠ (not read) | `7a60c373`, `3e1fe197` |
   | From the EU threshold | nadlimitní zakázka (§ 25), open, restricted, negotiated | TED | `ecb60ec1`, `e8feddf5` |

   - EU thresholds from 1 Jan 2026 (supplies and services): 3,491,000 CZK "pro zadavatele podle § 4 odst. 1 písm. a) až c)" (the state); 5,386,000 CZK for § 4 (1) (d) and (e) (regions, municipalities, other public bodies) `e8feddf5`, `049dc43d`, `e9fc6a4e`. VAT basis not stated in the regulation ⚠.
   - Part of a contract below 1,995,000 CZK (supplies, services) need not follow the whole contract's procedure (§ 5) `3ff958fb`.
4. **Utilities and defence.** "nadlimitní sektorové veřejné zakázky na dodávky" and defence or security supplies: 10,773,000 CZK `e8feddf5`. Exemptions where a procedure "ohrozilo ochranu základních bezpečnostních zájmů České republiky" (§ 29 (a)) `9d2a5f69`.
5. **Frameworks and central purchasing.**
   - A "centrální zadavatel" may buy and pass on supplies or let others call off a framework; the buyers covered "musí být vymezen v zadávací dokumentaci" (§ 9 (1), (4)) `896827c4`.
   - MV runs frameworks for the IZS: "Rámcová dohoda na pořízení vrtulníků pro letecké hašení a plnění úkolů v oblasti IZS", part A awarded 1,018,588,563 CZK (contract 3 Feb 2026) `7f4250af`; obce buy fire engines (CAS) from an MV framework `277f4501`.
   - **No drone framework was found** (TED search of Czech drone notices since 2023) ⚠. MV's tactical drone buy for the ÚRN was a one-off with five parts, awarded to H Q H SYSTEM, JAMCOPTERS, Glomex MS and DronPro for 2,921,267.1 CZK (contract 28 Jan 2026) `ac4958eb`.
6. **Joint buying.** Svazky obcí ⚠; the city IT company buying for ZZS (Plzeň) `f1cf4a4a`.
7. **Rental, leasing, drone as a service.** AEROVISION DaaS with a "LUC licence" `6f5be548`. Whether a contractor may fly for police or HZS ⚠ (not found).
8. **Innovation procurement.** Research funding (TAČR, SecuDrone) `cac8482f`; § 64 (a) allows a negotiated procedure without notice for goods made "pouze pro účely výzkumu, pokusu, studia nebo vývoje" `01867ac9`.
9. **Gifts.** The police act lets an organizační složka give movable state property free of charge in an emergency (§ 7b, not saved ⚠). Donated drones to obce ⚠.
10. **Urgency and single supplier.** Negotiated procedure without notice for "krajně naléhavé okolnosti" or when only one supplier can deliver (§ 63 (3), (5)) `1d5ae683`; additional deliveries from the same supplier, e.g. more docks of the same make, "nejdéle 3 roky od uzavření původní smlouvy" (§ 64 (b)) `01867ac9`; repeat services within 3 years (§ 66) `d0fbc46d`.
11. **Changes in the last 24 months.** Small-contract limit 3,000,000 CZK (block A3) `3e1fe197`, `e9c08f4f`; EU thresholds 1 Jan 2026 `e8feddf5`; a new version from 1 Jan 2027 ⚠.
12. **Complaints.** ÚOHS supervises procurement (§ 248 (1)) `739084f5`. Its decision register ⚠ not searched.

## F. Permissions to fly drones and docks
1. **State aircraft?** No for drones. Police, military and customs aircraft fly under the aviation act except "létání pro účely obrany, výcviku a zajištění bezpečnosti státu" (§ 50 (1)) `6793d4d7`. For drones, the EU rules apply to the open and specific categories "pro celní, policejní, záchranné nebo hasičské účely" (§ 54s (2)) `daf36312`; the same words were in force in the version of 1 Jul 2025 `8c121848`. Police aircraft may depart from the rules of the air "v rozsahu zcela nezbytném" (§ 50 (3)) `6793d4d7`; HZS drones likewise (§ 50a, "Létání hasičských bezpilotních letadel") `38924f4e`. Municipal police are not named in § 50 ⚠ (our reading: they fly under the plain EU rules).
2. **Registration:** ÚCL keeps the "Registr provozovatelů bezpilotních systémů"; data go to the ministries and the police online and to others with a legal interest (§ 54a (1), (3), (4)) `fc73dc7a`. Not public ⚠.
3. **Operator approval and training:** EU categories "otevřená, specifická a certifikovaná"; the specific category needs an "Oprávnění k provozu" via SORA, PDRA or a LUC `5b143231`; online filing and standard scenario declarations (§ 54b) `882080cb`. HZS JMK trains to "A1-A3" and "A2" with ÚCL exams `2c05f51c`.
4. **BVLOS and docks:** no Czech rule names docks ⚠. SecuDrone aims "posunout hranice legislativy a praxi udělování souhlasů s lety v režimu BVLOS" and needed the consents of ČEZ, ČEPS and others for flights in protection zones `5249632b`.
5. **Airspace:** ÚCL may ban or limit drone flights by "opatřením obecné povahy" (§ 44e) `14ec40e5`; for police needs ÚCL issues emergency measures, and a police officer may restrict drone flights on the spot (§ 44h (1), (5)) `cc148f0d`. The official map: DroneMap, run by ŘLP for ÚCL, from 1 Sep 2025 `0f56dbb2`, `41fa12b9`; ŘLP's AIM points drone users to the EU rules `b9bb906d`.
6. **Camera and privacy:** the police may record "na místech veřejně přístupných" where needed and must publish fixed automatic systems (§ 62) `9cb2af95`. City police privacy debate (Kladno) `06bd6950`. ÚOOÚ guidance ⚠ not saved.
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** ÚCL specific-category permits `5b143231`; SecuDrone at Dukovany `5249632b`; Nová Huť `209cd188`.
9. **Public records:** TED and the profil zadavatele for buys `f3c6dc44`, `68b7f703`; ÚCL measures on its úřední deska (§ 44h (4)) `cc148f0d`; information requests (Celní správa) `bc0308a9`. No public permit list ⚠.
10. **Dock permit time:** unknown ⚠.
11. **Policy on Chinese drones (DJI): a general warning, no ban.**
    - NÚKIB "vydává toto varování před hrozbou v oblasti kybernetické bezpečnosti spočívající 1. v předávání systémových a uživatelských dat do Čínské lidové republiky ... a 2. ve vzdálené správě technických aktiv vykonávané z území Čínské lidové republiky" (3 Sep 2025); "Úřad hrozbu hodnotí na úrovni Vysoká" `88ab9c4c`. It binds "Orgány a osoby, které jsou povinny zavést bezpečnostní opatření podle zákona o kybernetické bezpečnosti" `88ab9c4c`; the methodical material covers how to apply it in tenders (§ 36 ZZVZ, cancelling a tender under § 127) `65e4e221`. Neither names drones or DJI.
    - ČEZ: NÚKIB "v současné době pouze obecně varovalo před použitím čínských technologií bez specifikace na DJI"; NÚKIB: "NÚKIB obecně považuje nasazení těchto technologií při monitorování kritické infrastruktury za rizikové a doporučuje posuzovat jejich použití v každém konkrétním případě" (Seznam Zprávy, 5 Mar 2026) `cac8482f`. For Kladno, NÚKIB recommends "oddělení provozu dronových systémů od interních informačních systémů" and limiting cloud services `06bd6950`.
    - Practice: police and HZS fly DJI with no restriction; the army uses DJI under measures `9f92495a`; Kladno's city police chose DJI (Mavic 3 Enterprise) `06bd6950`; Ústí's city police "spoléhá na garanci dodavatelské firmy" `15a2133c`.
    - **So a DJI lead is possible in Czechia today**, but a body under the cyber law must weigh the warning, and HZS is building a European fleet beside DJI `88ab9c4c`, `9f92495a`.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "No answer" means curl got no reply in 15 s.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts, law | e-sbirka.gov.cz | e-Sbírka (state) ⚠ publisher name not on a saved page | All laws, every version with dates | Free | No robots file (the address returns the app page) | Data feed `/sbr-cache/dokumenty-sbirky/<law>/fragmenty`; open data at opendata.eselpoint.gov.cz ⚠ (not tried) | `daf36312`, `3e1fe197` | Proof pages (saved as the publisher's text) | None |
| 1 | Accounts | csu.gov.cz | ČSÚ | Counts and lists of obce, kraje, ORP | Free | Blocks three news and check paths only | XLSX downloads | `42c74240`, `6f89b142` | Universe import | None |
| 1 | Accounts | policie.gov.cz; hzscr.gov.cz; cervenykriz.eu; horskasluzba.cz; vs.gov.cz; celnisprava.gov.cz | PČR; HZS; ČČK; HS; VS; CS | Units, data boxes, drone news | Free | policie and hzscr: empty Disallow (all allowed); horskasluzba blocks `/inc/`, `/service/`; vs.gov.cz blocks `/admin`; celnisprava blocks script paths and the úřední deska app | None seen | `f9af5d31`, `2c05f51c`, `1acd1bfc`, `7b335085`, `bc0308a9` | Universe import; newsroom feed ⚠ | None |
| 2 | Decisions | Town sites (usnesení rady, directives) | Obce | Rada and zastupitelstvo resolutions, procurement directives | Free | mesto-most.cz no answer; others not checked ⚠ | PDF | `dbbcd115`, `42fb42cf`, `c872259d` | Saved search ⚠ | None |
| 3 | Tenders | TED (buyer country CZE) | EU Publications Office | Czech EU-level notices | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `f3c6dc44`, `ac4958eb`, `d7fdf646`, `8a7c0a71` | Tender connector | None |
| 3 | Tenders | nen.nipez.cz (NEN); vvz.nipez.cz (Věstník veřejných zakázek); portal-vz.cz | MMR | All Czech notices incl. below EU level; NEN is the state e-tender tool | Free ⚠ | NEN: no answer; vvz.nipez.cz: empty Disallow; portal-vz.cz blocks `/wp-admin/`, `/?`, `*.html` | ⚠ (VVZ open data not checked) | none saved | Tender connector ⚠ | ⚠ |
| 3 | Complaints | uohs.gov.cz | ÚOHS | Decisions on procurement | Free | Blocks `/img/` and a protected download zone | ⚠ | none | Saved search ⚠ | None |
| 4 | Budget | Town and kraj sites; e-Sbírka (250/2000) | Obce, kraje | Draft and adopted budgets | Free | ⚠ | ⚠ | `e682ecaf` | Proof pages | None |
| 5 | Grants | mv.gov.cz; stredoceskykraj.cz; kraj grant portals; mestokladno.cz | MV; kraje; obce | JSDH grants, IZS funds, EU projects | Free | mv.gov.cz: empty Disallow | None | `58231c19`, `277f4501`, `28dc81df` | Saved search | None |
| 6 | Permission | caa.gov.cz; dronemap.gov.cz; aim.rlp.cz | ÚCL; ŘLP | Drone rules, zones, map | Free | caa.gov.cz: empty Disallow; www.rlp.cz: no robots file (`404`); dronemap and DronView not checked or no answer | None | `5b143231`, `0f56dbb2`, `b9bb906d` | Proof pages | None |
| 7 | Privacy, cyber | nukib.gov.cz | NÚKIB | Warnings, methodical material | Free | No robots file (`404`) | PDF | `88ab9c4c`, `65e4e221` | Proof pages; watch | None |
| 8 | Parliament | psp.cz; senat.cz | Sněmovna; Senát | Interpelace, bills, debates | Free | psp.cz blocks image, CSS and some script paths; **senat.cz `Disallow: /` for all** | ⚠ | none saved | Saved search ⚠ | None |
| 9 | Training | HZS, police pages | | Pilot training | Free | as row 1 | | `2c05f51c`, `077177b4` | Lead only | None |
| 10 | Events | fff.global (Future Forces Forum); bvv.cz (IDET) | Organisers | Defence and security fairs | Free | futureforcesforum.cz: no `*` or Claude group; www.idet.cz moves to bvv.cz ⚠ | PDF programme | `ee6775b6` | Event pages | None |
| 11 | News | ct24.ceskatelevize.cz; seznamzpravy.cz; novinky.cz; irozhlas.cz; investigace.cz; pozary.cz; okraj.cz; Google News | Media | Police, fire, city police drone stories | Free | ct24 and pozary: empty Disallow; seznamzpravy and novinky block gallery and sort parameters only; **idnes.cz forbids ClaudeBot and anthropic-ai**; okraj blocks admin paths; **news.google.com forbids anthropic-ai, ClaudeBot, Claude-Web** | Google News RSS | `15a2133c`, `cac8482f`, `9f92495a`, `64556642`, `06bd6950`, `0cb33408`, `209cd188` | Saved search; Google News | None |
| 12 | Dealers | djitelink.cz; dronpro.cz; eko-drony.cz; aerovisiongroup.com | Companies | DJI Dock prices, projects, DaaS | Free | djitelink blocks order, search, admin paths; **dronpro.cz forbids ClaudeBot, anthropic-ai, Claude-Web**; eko-drony blocks filters and admin; aerovisiongroup allows ClaudeBot and Claude-Web | None | `5249632b`, `64f5cf15`, `492e207b`, `6f5be548` | Lead only | None |
| 13 | Competitors | Dronehub (PL), Eagle.One, VUT Brno hangar | | Docks and hangars in Czech projects | Free | not checked ⚠ | | `93e0813d`, `a8c76294` | Lead only | None |
| 14 | Job ads | **not searched** ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | not needed | Wayback API | none used | Fallback | None |

Other hosts checked: zakonyprolidi.cz allows `*` but **forbids ClaudeBot, anthropic-ai, Claude-Web** (not used); lesycr.cz blocks WordPress paths; prg.aero (Letiště Praha) Drupal default; vzs.cz WordPress default; mf.gov.cz and mo.gov.cz have no `*` or Claude group.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Czech, Czech pages only.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Czech (`cs`) list and `CZ` is not in `COUNTRY_LANGUAGE`, so Czech agencies are searched with the English list (drone, drones, UAV, UAS, unmanned aircraft; dock, drone-in-a-box, DFR, drone station, nest, ...). Of those, only UAV `a8c76294`, UAS `5b143231` and drone-in-a-box `6f5be548` appear on saved Czech pages, plus Dock 2 and Dock 3 from `VENDOR_WORDS` `6f5be548`, `64f5cf15`. The Czech dock words are different: dokovací stanice `209cd188`, dron v boxu `64f5cf15`, hangár `93e0813d` (below). The Polish list (dron, drony; "dok") is close but not Czech ⚠.

1. **Drone:** dron, drony, dronů `15a2133c`; bezpilotní letadla `2c05f51c`; bezpilotní systém `882080cb`; bezpilotní prostředky `8a7c0a71`; hasičských bezpilotních letadel `38924f4e`; cargo drony `0cb33408`; dronová služba `2c05f51c`; dronové centrum `8a7c0a71`; Dronového centra Městské policie `f3c6dc44`.
2. **Dock:** dokovací stanice `209cd188`, `64f5cf15`; "dron v boxu" `64f5cf15`; "dronu v boxu" `5249632b`; Docku 3 `5249632b`; hangár `93e0813d`, `a8c76294`; drone-in-a-box `6f5be548`; garáž (for battery change) `f1cf4a4a`.
3. **DFR:** no Czech phrase found ⚠. Nearest: "zásahové létání" (SecuDrone) `5249632b`.
4. **DJI as written:** "DJI Dock 3", "Matrice 4TD" `64f5cf15`; "Matrice 4TD, vypouštěného z Docku 3" `5249632b`; "dron Matrice 4TD" `7b335085`; "DJI Dock 2 s dronem Matrice 3D-T" `6f5be548`; "DJI Mavic 3 Enterprise" `06bd6950`; "DJI Mavic M3T" `3d6fc264`; "DJI MAVIC PRO" `077177b4`; "DJI FlyCart 30" `f1cf4a4a`; "DJI FlightHub" `cac8482f`. Note the local spelling "Matrice 3D-T" (not M3TD) `6f5be548`.
5. **Competitors and other dock players:** Dronehub (Polish hangar), Eagle.One, Fly4Future `93e0813d`; AEROVISION Group (DJI DaaS) `6f5be548`; Telink (DJI distributor) `cac8482f`. ⚠ No Skydio, Flock, BRINC, Nokia or Citymesh customer seen in CZ.
6. **Agencies:** Policie České republiky, Policejní prezidium, krajská ředitelství policie `21baf185`; Letecká služba, Útvar rychlého nasazení `f9af5d31`; Městská policie, strážníci `15a2133c`; Hasičský záchranný sbor, hasičské záchranné sbory krajů, Záchranný útvar `89f93e92`; jednotka sboru dobrovolných hasičů obce `c1c78f9e`; JSDH `277f4501`; drážní hasiči `3d6fc264`; integrovaný záchranný systém `9c965797`; zdravotnická záchranná služba `69dffd5c`; Vodní záchranná služba `1acd1bfc`; Horská služba `2b7d142f`; Vězeňská služba `7b335085`; Celní správa ČR `bc0308a9`; Vojenská policie `09399325`.
7. **Procurement:** veřejná zakázka malého rozsahu `3e1fe197`; podlimitní, nadlimitní `7a60c373`, `ecb60ec1`; zadávací řízení `896827c4`; rámcová dohoda `7f4250af`; centrální zadavatel `896827c4`; jednací řízení bez uveřejnění `1d5ae683`; profil zadavatele `68b7f703`; zadávací dokumentace `06bd6950`; registr smluv `68b7f703`.
8. **Decision and budget:** rada města `dbbcd115`; zastupitelstvo, rozpočet obce `c98e3a12`; usnesení `42fb42cf`; rozpočtové provizorium `aa9a487a`; střednědobý výhled rozpočtu `c98e3a12`; dotace, investiční dotace `c872259d`; neinvestiční dotace `58231c19`.
9. **Permission:** oprávnění k provozu `5b143231`; specifická kategorie (as "specifické kategorii provozu") `882080cb`; standardní scénář `882080cb`; zeměpisné zóny (as "zeměpisných zón") `0f56dbb2`; opatření obecné povahy `14ec40e5`; BVLOS `5249632b`; DroneMap `0f56dbb2`.
10. **Counter-drone (keep apart, not DFR):** "zneškodnění nežádoucích dronů" `93e0813d`; "Ničit drony" `40f0fdad`.
11. **Events:** Future Forces Exhibition & Forum `ee6775b6`.

Suggested Czech list ⚠ (owner to approve): drone: dron, drony, dronů, bezpilotní, bezpilotní letadlo, bezpilotní systém, bezpilotní prostředek; dock: dokovací stanice, dokovací stanici, dron v boxu, dronu v boxu, hangár, Dock 3, "drone-in-a-box"; agency: policie, městská policie, hasiči, HZS, JSDH, záchranná služba. And add `CZ: "cs"` to `COUNTRY_LANGUAGE`.

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Policie ČR | DJI since 2017 (Letecká služba and other units) | No dock; DJI | Press quoting the police | `9f92495a` |
   | Policie ČR, Středočeský kraj | BRUS drones since May 2017, a DJI MAVIC PRO from 2018 | No dock | Kraj page | `077177b4` |
   | Policie ČR, ÚRN | Tactical drone sets, 2,921,267.1 CZK (2026) | No dock; maker ⚠ | Official (TED) | `ac4958eb` |
   | HZS ČR | DJI in use, European "stínové flotile" in work | No dock | Press quoting HZS | `9f92495a` |
   | HZS JMK | Drone service since 2022, 27 operators, 22 call-outs in 2023 | No dock; maker ⚠ | Official (HZS) | `2c05f51c` |
   | Záchranný útvar HZS ČR | Three heavy drone sets, 5,054,052 CZK (Drone Profi, 2025); cargo drones at Hlučín, Jihlava, Zbiroh | No dock | Official (TED); trade press | `d7fdf646`, `0cb33408` |
   | Správa železnic (drážní hasiči; publisher of spravazeleznic.cz) | 14 DJI Mavic M3T on first-response vehicles | No dock | Company page | `3d6fc264` |
   | Městská policie Kladno | Four DJI drones in a 5G drone centre, award 12,375,783.47 CZK; Mavic 3 Enterprise seen | No dock (launched from the base or the field) | Official (TED, city); press | `f3c6dc44`, `28dc81df`, `64556642`, `06bd6950` |
   | Statutární město Ústí nad Labem | Drone centre, 10,897,350 CZK (AgentFly Technologies, 2025); "dvanáct milionů" for four drones | No dock found ⚠ | Official (TED); press | `8a7c0a71`, `15a2133c` |
   | Městská policie Most | One drone, "600 tisíc korun" total (2026) | No dock | Official (city) | `c872259d` |
   | ZZS Plzeňského kraje with Drony SIT (Plzeň) | DJI FlyCart 30 for AED transport trials | No dock; garage planned | Official (ZZS) | `f1cf4a4a` |
   | Vězeňská služba | SecuDrone demo with Matrice 4TD (Pardubice, 10 Dec 2025); counter-drone tests with a Dronehub hangar (2022) | **Dock-only aircraft, no dock words on the page** ⚠; Dronehub hangar is counter-drone | Official (VS); university page | `7b335085`, `93e0813d` |
   | ČEZ, JE Dukovany (civil) | SecuDrone: Matrice 4TD from Dock 3 (24 Jun 2025); earlier "provoz dronu v boxu" | **DJI Dock 3** | DJI distributor's page; press | `5249632b`, `cac8482f` |
   | Nová Huť, Ostrava (civil) | DJI Matrice flying from a "dokovací stanice" | **DJI dock** (model ⚠) | Regional media | `209cd188` |
   | Vojenská policie | Ten drones for pyrotechnics never delivered; 17.6 million CZK advance | Not DJI ⚠ | Press | `09399325` |

   **No public-safety dock was found in Czechia** ⚠.
2. **DJI dealers and integrators:** Telink (DJI distributor, SecuDrone lead) `cac8482f`, `5249632b`; DronPro (MV ÚRN winner, Dock 3 seller) `ac4958eb`, `64f5cf15`; Eko Drony `492e207b`; Dronoškola.cz (Kladno winner) `f3c6dc44`; AgentFly Technologies (Ústí winner) `8a7c0a71`; Drone Profi (Záchranný útvar winner) `d7fdf646`; H Q H SYSTEM, JAMCOPTERS, Glomex MS (MV ÚRN) `ac4958eb`; AEROVISION (DJI Dock 2 DaaS) `6f5be548`. Which of them sell DJI to which body is not always stated ⚠.
3. **Competitors and dock networks:** Dronehub (Poland) hangar in the prison counter-drone project; Eagle.One, Fly4Future `93e0813d`; a VUT Brno research hangar `a8c76294`. No competitor contract with a public-safety body ⚠.
4. **Bodies, events, media:** Future Forces Exhibition & Forum, Praha, 21 to 23 Oct 2026, "více než 12 500 účastníků" and "přes 530 vystavovatelů z 38 zemí" `ee6775b6`; IDET ⚠ not saved. Media: CT24 `15a2133c`, Seznam Zprávy `cac8482f`, Novinky `9f92495a`, pozary.cz `0cb33408`.
5. **Parliament:** no interpelace on drones or DJI saved ⚠; the counter-drone bill (2026) `40f0fdad`.
6. **Price benchmarks:**
   - DJI Dock 3 with Matrice 4TD: "324 990 Kč s DPH", "268 586,78 Kč bez DPH" (DronPro) `64f5cf15`; Eko Drony "od 324 999,95 Kč" `492e207b`. Dealer list prices, purchase.
   - Kladno drone centre (four DJI drones, operations centre, software): 12,375,783.47 CZK awarded `f3c6dc44`; "patnáct milionů korun s DPH" (press) `06bd6950`.
   - Ústí drone centre: 10,897,350 CZK awarded `8a7c0a71`.
   - Most city police drone: "600 tisíc korun" total, of which a kraj grant of "250 tisíc korun" `c872259d`.
   - Záchranný útvar heavy drones: 5,054,052 CZK for three sets `d7fdf646`.
   - MV ÚRN tactical drones: 2,921,267.1 CZK for five parts `ac4958eb`.
   - VAT is not stated on the TED pages ⚠. No dock rental or dock service price found ⚠.
7. **Dealer channel:** no drone framework; public bodies buy by single tenders from many dealers `ac4958eb`, `f3c6dc44`, `d7fdf646`. Telink is DJI's distributor and runs the dock research `cac8482f`.

## J. Gaps and owner decisions
1. **SecuDrone is the way in.** Ask Telink, ŘLP, ČVUT and the Prison Service whether any public-safety body will keep a DJI Dock 3 after the project, and who owns the docks `5249632b`, `7b335085`. Decide who makes the contact.
2. **Prison Service Matrice 4TD** `7b335085`: count it as a dock signal (dock-only aircraft, same project as the Dukovany Dock 3) or not?
3. **Chinese-drone policy:** watch NÚKIB and the Interior ministry; HZS's European "stínové flotile" may become a buying rule `9f92495a`, `88ab9c4c`. Is a body obliged under the cyber law (HZS kraje, police) a realistic DJI dock buyer?
4. **Approve the Czech word list** in H, and add `CZ: "cs"` to `COUNTRY_LANGUAGE`. Today CZ is searched in English.
5. **Tender sources:** add a TED connector for CZ (works) and decide on NEN and the Věstník (NEN gave no answer to curl).
6. **Gaps (not reached):** police and HZS fleet counts; police and HZS internal signing rules; HZS krajů annex names; JSDH and city police counts; Horská služba legal form; Letiště Praha, Lesy ČR, ports; ZZS drone use beyond Plzeň; ÚOOÚ guidance; ÚOHS decisions; parliament questions on drones; ISF, BMVI and UCPM projects; job ads; a big-city signing rule (Brno, Ostrava, Praha); IDET exhibitors; what zákon č. 218/2025 and 370/2025 changed.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not cited (do not cite):
- `43ae59f2` NÚKIB news page: **text does not match the title** (the cleaner kept a sidebar article on cooling systems); use the warning PDF `88ab9c4c`.
- `4116b90e` TED 312243-2026 (Středočeský kraj building scanning kit; drones only incidental).
- `d82bebcf` TED 54033-2025 (Ústí contract notice; the award `8a7c0a71` is cited); `e09e0c4b` TED 703988-2025 (Kladno contract notice; award `f3c6dc44` cited); `7cdce809`, `97a6936d` TED 620910-2025 and 498210-2025 (first MV tactical drone tender, title only); `b55bd002` TED 685907-2024 (first Záchranný útvar award, no winner).
- Menu-only pages: `dea6c3bb` (police national units), `b914266b` (HZS units), `62f75c7e` (ČČK mountain rescue).
- `ad0fcf51` djitelink TA ČR list (titles only); `0dd6037c` ČEZ Temelín autonomous indoor drone (no dock); `028a8ad4` Radiožurnál (short, covered by `0f56dbb2`).
- `a4dbd4dc` Horní Slavkov procurement rules (2026), a fourth signing sample, not needed.
- Law paragraphs read for context: `03cc7079` (§ 44i), `23639b7b` (§ 50a, 2025 version), `9c94e55a` (§ 65 PO), `fff7b8b2` (§ 85 obce), `7a0ed455` (§ 103 obce).
- Every CZ page's text was checked against its address and title; one mismatch found (`43ae59f2`).

## Full page ids
Every id in this file, in full, with its address (law paragraphs saved as the publisher's text show their e-Sbírka ELI address):
```
01867ac9-f72e-4edc-bc7b-10e907f70ca3 https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_4/hlava_5/par_64
028a8ad4-c9a5-4bb3-bf9d-cfb87f941ae5 https://radiozurnal.rozhlas.cz/letate-s-drony-od-zari-plati-nova-pravidla-digitalni-mapa-zprehledni-podminky-a-9546694
03cc7079-27c6-49f8-9441-97171ccf7269 https://e-sbirka.gov.cz/eli/cz/sb/1997/49/2025-11-01/dokument/norma/cast_5/hlava_1/par_44i
049dc43d-1016-4c60-a9f9-be13028449c1 https://e-sbirka.gov.cz/eli/cz/sb/2016/172/2026-01-01/dokument/norma/par_3
06bd6950-3373-4c3d-a6bf-40b51d113c05 https://www.investigace.cz/mestska-policie-v-kladne-sleduje-zahradkare-cinskymi-drony-experti-varuji-pred-unikem-dat/
077177b4-9178-416e-b72a-1ab717c3d6cf https://bezpecny.stredoceskykraj.cz/predstaveni-policejnich-profesi/vyuziti-dronu-policejnich-cinnostech-rozhovor-pcr/
09399325-5cb6-4175-ae87-8900031015fb https://www.seznamzpravy.cz/clanek/domaci-zivot-v-cesku-policie-odlozila-kauzu-nakupu-nedodanych-dronu-pro-vojenskou-policii-312852?noredirect=1
0cb33408-77b2-4c28-9873-242c4f5a9fc1 https://www.pozary.cz/clanek/304077-hasici-poprve-vyuzili-cargo-drony-v-narodnim-parku-ceske-svycarsko-pomohly-s-uklidem-materialu/
0dd6037c-8640-4b29-9100-114d91b5c4a0 https://www.cez.cz/cs/pro-media/tiskove-zpravy/v-temeline-testuji-autonomni-drony-222905
0f56dbb2-af77-4c9e-81d5-0c458869fbce https://www.caa.gov.cz/news/nova-digitalni-mapa-dronemap-v-provozu/
14ec40e5-9b66-4d21-9fd1-c84a82aad722 https://e-sbirka.gov.cz/eli/cz/sb/1997/49/2025-11-01/dokument/norma/cast_5/hlava_1/par_44e
15a2133c-af4e-4060-9b19-3894db5ac053 https://ct24.ceskatelevize.cz/clanek/regiony/drony-pomahaji-policii-i-straznikum-odhaluji-dopravni-prestupky-i-cerne-skladky-373446
1986733b-71fc-4149-856b-f346e1574434 https://e-sbirka.gov.cz/eli/cz/sb/2008/273/2026-06-12/dokument/norma/cast_1/hlava_2/par_8
1acd1bfc-0d84-4976-b99d-6591d1b5d30a https://www.cervenykriz.eu/vodni-zachranna-sluzba
1d5ae683-a7dd-4c17-b79a-774224bf5197 https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_4/hlava_5/par_63
209cd188-76f2-4a6c-a2c2-4499cfb4d742 https://www.okraj.cz/cinske-drony-nova-hut/
21baf185-31f9-490c-8ffd-dbf96c693a4d https://e-sbirka.gov.cz/eli/cz/sb/2008/273/2026-06-12/dokument/norma/cast_1/hlava_2/par_6
23639b7b-58fd-4490-a80e-6c9af0a2188f https://e-sbirka.gov.cz/eli/cz/sb/1997/49/2025-07-01/dokument/norma/cast_5/hlava_3/par_50a
277f4501-db68-4717-955b-07cea9c352c0 https://stredoceskykraj.cz/web/dotace/financovani-jednotek-sdh
28dc81df-4bd3-46df-acd2-cbb6223dabe7 https://www.mestokladno.cz/kladno-dronove-mesto/d-1507012
2b7d142f-4db6-4b2a-98e0-6913f1cfb758 https://www.horskasluzba.cz/
2c05f51c-f9fe-4710-b6d0-81eb39791195 https://hzscr.gov.cz/jihomoravsky-kraj/bezpilotni-letadla
2e53539e-c9a7-426e-bca8-c5fa5a76ca09 https://e-sbirka.gov.cz/eli/cz/sb/2008/273/2026-06-12/dokument/norma/cast_1/hlava_2/par_7
32d7c846-c604-473b-bf65-542dd552297f https://e-sbirka.gov.cz/eli/cz/sb/1997/347/2011-08-01/dokument/norma/cast_1/cl_1
38924f4e-b3a5-4560-8a9b-a8716a4ccee6 https://e-sbirka.gov.cz/eli/cz/sb/1997/49/2025-11-01/dokument/norma/cast_5/hlava_3/par_50a
3d6fc264-faf0-4abc-97b3-0bdcca126ebe https://www.spravazeleznic.cz/-/drony-ve-sluzbach-draznich-hasicu-se-osvedcuji
3e1fe197-01bc-46e9-8bbb-dd75cd2122a3 https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_1/hlava_3/dil_3/par_27
3ff958fb-65a6-4842-9618-1f0b2d4133be https://e-sbirka.gov.cz/eli/cz/sb/2016/172/2026-01-01/dokument/norma/par_5
40f0fdad-7fc6-4c63-a993-35df8823928d https://ct24.ceskatelevize.cz/clanek/domaci/nicit-drony-by-dle-navrhu-mohli-i-pracovnici-kriticke-infrastruktury-375788
4116b90e-274c-47d5-88e9-7f5f614ff058 https://ted.europa.eu/en/notice/-/detail/312243-2026
41fa12b9-7457-478f-9ffa-00e3ec8ba8c1 https://e-sbirka.gov.cz/eli/cz/sb/1997/49/2025-11-01/dokument/norma/cast_5/hlava_1/par_44j
42c74240-e8c1-4110-bb48-5288622d6bbc https://csu.gov.cz/uzemni-jednotky
42fb42cf-5cd1-432c-af49-34acbe7ccb28 https://www.mesto-uh.cz/file-download/download/private/13184
43ae59f2-e218-4aee-9b3d-b24232f143e1 https://nukib.gov.cz/cs/infoservis/aktuality/2294-nukib-vydal-varovani-pred-hrozbou-spocivajici-v-predavani-dat-a-ve-vykonu-vzdalene-spravy-z-cinske-lidove-republiky/
452b0ce0-ab5a-4aed-b321-1ca7e69cf8c4 https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_1/hlava_4/par_31
492e207b-0b0a-4c17-bf81-519e988ab6d9 https://www.eko-drony.cz/prumyslove-drony-dji-enterprise/autonomni-dron-s-termokamerou-dji-dock-3/
4b32ff6a-7479-4dcc-8ece-4cff7410710e https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_1/hlava_1/par_6
4db925b5-9c3f-43db-a9c5-fbae4c0da3ca https://e-sbirka.gov.cz/eli/cz/sb/2000/128/2026-01-01/dokument/norma/cast_1/hlava_4/dil_3/par_102
5249632b-cfc7-4dcb-8040-7ed495a3e7a7 https://www.djitelink.cz/prvni-automatizovane-lety-v-ramci-projektu-secudrone-probehly-v-arealu-jaderne-elektrarny-p28501/
58231c19-5a53-4e66-91b9-034996241e1a https://mv.gov.cz/ucelova-neinvesticni-dotace-na-vydaje-jednotek-sdh-obci-poskytovana-mv-gr-hzs-cr-2026-ii
5b143231-c540-4a71-bf53-73a34c49f301 https://www.caa.gov.cz/provoz/bezpilotni-letadla/zakladni-informace-k-regulacnimu-ramci-eu-pro-bezpilotni-systemy/
62f75c7e-bfbc-47ce-b090-a3b60a9daf7b https://www.cervenykriz.eu/horska-sluzba
64556642-726b-4597-9d75-40bf56862a48 https://www.irozhlas.cz/zpravy-domov/monitorovaci-stena-i-nove-drony-kladensti-policiste-rozsiruji-sluzebnu-novinky_2601270535_jho
64f5cf15-e856-4a83-b9fb-8708253d4d9c https://dronpro.cz/dokovaci-stanice-dji-dock-3-1
65e4e221-dae2-47da-8ffa-73600294f25f https://nukib.gov.cz/download/uredni_deska/2025-09-03_metodicky-material-k-varovani-ze-dne-3-9-2025_v1.0.pdf
6793d4d7-f566-4641-b085-392d97e173a5 https://e-sbirka.gov.cz/eli/cz/sb/1997/49/2025-11-01/dokument/norma/cast_5/hlava_3/par_50
68544c10-4685-4569-b7b5-f57615828df5 https://e-sbirka.gov.cz/eli/cz/sb/1985/133/2025-08-30/dokument/norma/cast_2/oddil_1/par_29
68b7f703-a0fd-4ce5-aa30-366a8c01d71e https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_10/par_219
69dffd5c-4a2b-4192-80ae-4aba72b29800 https://e-sbirka.gov.cz/eli/cz/sb/2011/374/2024-01-01/dokument/norma/par_8
6f5be548-ef29-4925-b60e-89b30d7e3d72 https://aerovisiongroup.com/sluzby/drone-in-a-box
6f89b142-c043-4d91-983d-7c1eb3580e8a https://csu.gov.cz/produkty/maly-lexikon-obci-ceske-republiky-2025
71786138-6df7-4402-a78d-2a70831261ec https://www.velky-osek.cz/e_download.php?file=data/editor/121csabove_162.pdf&original=ZOVO%20sm%C4%9Brnice%20mal%C3%A9%20zak%C3%A1zky-schv.3.10.2023.pdf
739084f5-e2bb-4ec0-8183-f6f23df2e150 https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_13/hlava_2/dil_1/par_248
787cd6d3-0657-4362-9359-e1a9e4ce8c43 https://e-sbirka.gov.cz/eli/cz/sb/2004/500/2025-07-01/dokument/norma/cast_2/hlava_2/dil_3/par_16
7a0ed455-e790-441a-b67f-67246f7f054f https://e-sbirka.gov.cz/eli/cz/sb/2000/128/2026-01-01/dokument/norma/cast_1/hlava_4/dil_4/par_103
7a60c373-cd5e-41e3-815f-d9a1097024cb https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_1/hlava_3/dil_3/par_26
7b335085-ea09-4f5b-8381-4056bd2c3adf https://www.vs.gov.cz/clanky/detail/drony-nachazeji-uplatneni-pri-ostraze-veznic
7cdce809-7ac4-45f3-bf21-09d91b78fcff https://ted.europa.eu/en/notice/-/detail/620910-2025
7f4250af-6fd1-48c0-a959-c57be088534a https://ted.europa.eu/en/notice/-/detail/237337-2026
882080cb-95dc-417d-a2cc-824ffe85cb2e https://e-sbirka.gov.cz/eli/cz/sb/1997/49/2025-11-01/dokument/norma/cast_5/hlava_4/dil_1/par_54b
88ab9c4c-7aae-405a-b583-d595c19abf15 https://nukib.gov.cz/download/uredni_deska/2025-09-03_Varovani_predavani-dat-podepsano.pdf
896827c4-e518-4407-b607-5f95e4438920 https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_1/hlava_2/par_9
89f93e92-5fbe-4c60-abd4-4b6d7bc659f8 https://e-sbirka.gov.cz/eli/cz/sb/2015/320/2025-08-30/dokument/norma/cast_1/hlava_2/par_5
8a7c0a71-8c78-4bc6-9f49-1a4900f18e9b https://ted.europa.eu/en/notice/-/detail/279523-2025
8c121848-7307-4eea-9019-0501b8a8ca7e https://e-sbirka.gov.cz/eli/cz/sb/1997/49/2025-07-01/dokument/norma/cast_5/hlava_4/dil_5/par_54s
8e926ce2-58db-4a1d-9b72-ac5b8af5c3a6 https://mmr.gov.cz/getmedia/a50ebc83-3b8e-4831-b919-417f0c009db3/Vzorova-vnitrni-smernice-VZMR_verze-1-0-(prosinec-2025)_final.pdf.aspx
93e0813d-41a4-451e-872c-dc95c388f450 https://intranet.fel.cvut.cz/cz/aktuality/2022/mrs-antidron
97a6936d-ef02-4e14-bc3a-c4906c5856d0 https://ted.europa.eu/en/notice/-/detail/498210-2025
9c94e55a-613d-442e-a366-49a4573e5173 https://e-sbirka.gov.cz/eli/cz/sb/1985/133/2025-08-30/dokument/norma/cast_4/par_65
9c965797-8c3b-4100-9e97-842086274abe https://e-sbirka.gov.cz/eli/cz/sb/2000/239/2025-08-19/dokument/norma/cast_1/hlava_2/par_4
9cb2af95-2a4c-40ae-a3e0-43a0b1568a5f https://e-sbirka.gov.cz/eli/cz/sb/2008/273/2026-06-12/dokument/norma/cast_1/hlava_10/par_62
9d2a5f69-c717-44db-b7d0-6c650aa1b4ef https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_1/hlava_4/par_29
9f92495a-3919-4f72-b672-ff4b9ca4ba78 https://www.novinky.cz/clanek/domaci-usa-varuje-pred-cinskymi-drony-v-cesku-jsou-mezi-armadou-a-policii-nejpouzivanejsi-40549241?noredirect=1
a4dbd4dc-3376-4655-ab89-bfd68deb7aaa https://www.hornislavkov.cz/e_download.php?file=/data/editor/85cs_43.pdf&original=PR_2026_01%20-%20Pravidla%20pro%20zad%C3%A1v%C3%A1n%C3%AD%20zak%C3%A1zek%20mal%C3%A9ho%20rozsahu.pdf
a8c76294-05f2-4fc2-8752-a8a0d2bf9d36 https://vedator.org/2024/08/autonomni-drony-vznikaji-uz-i-v-cesku-jeden-kuti-v-brne/
aa9a487a-8cc1-4889-932e-1c6b9f31d08d https://e-sbirka.gov.cz/eli/cz/sb/2000/250/2026-08-29/dokument/norma/cast_3/par_13
ac4958eb-5ada-4442-9a13-429e4b12fc71 https://ted.europa.eu/en/notice/-/detail/77712-2026
ad0fcf51-6c6a-40a9-9638-0dc8b2d2e53e https://www.djitelink.cz/ta-cr-c985/
b55bd002-b3f8-421a-a1d3-e0b863962791 https://ted.europa.eu/en/notice/-/detail/685907-2024
b914266b-4462-43b9-a22f-7fdb62a161fa https://hzscr.gov.cz/organizacni-slozky
b9bb906d-9737-49cd-a9a2-43848d498573 https://aim.rlp.cz/?lang=cz&p=uas-drony
bc0308a9-b9d1-44e3-881e-88d3ed18db4c https://celnisprava.gov.cz/cz/vyhlasky/Stranky/%C5%BD%C3%A1dost-doru%C4%8Dena-dne-31.8.-2020-pod-%C4%8D.j.43564-2020-900000-202-odpov%C4%9B%C4%8F-10.9.2020.aspx
c1c78f9e-7b64-4d76-9d73-84ca5d16cae6 https://e-sbirka.gov.cz/eli/cz/sb/1985/133/2025-08-30/dokument/norma/cast_4/par_68
c872259d-06f8-4152-8262-1dd673cb9b07 https://www.mesto-most.cz/dron-s-kamerou-pomuze-pri-dohledu-i-v-krizovych-situacich-mestska-policie-most-ziskala-dotaci-od-usteckeho-kraje/d-50709
c98e3a12-6884-409d-8669-37f422a80cef https://e-sbirka.gov.cz/eli/cz/sb/2000/128/2026-01-01/dokument/norma/cast_1/hlava_4/dil_2/par_84
cac8482f-362c-4a30-a298-b4c4e31b64da https://www.seznamzpravy.cz/clanek/domaci-kauzy-cinske-drony-navzdory-varovanim-zkoumaly-dukovany-stat-si-to-zaplatil-300288?noredirect=1
cc148f0d-ca3e-4542-8df0-da85667f58ff https://e-sbirka.gov.cz/eli/cz/sb/1997/49/2025-11-01/dokument/norma/cast_5/hlava_1/par_44h
d0fbc46d-2f1b-441e-94b6-8f768ffa82d0 https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_4/hlava_5/par_66
d7fdf646-e679-4b1c-a7be-aa7ef763ca82 https://ted.europa.eu/en/notice/-/detail/753746-2025
d82bebcf-f410-4c01-abce-4452ed87428d https://ted.europa.eu/en/notice/-/detail/54033-2025
da1c96b1-3b6c-438d-b31b-5ebb036c5b7e https://e-sbirka.gov.cz/eli/cz/sb/2015/320/2025-08-30/dokument/norma/cast_1/hlava_2/par_7
daf36312-2d0d-467d-b500-2f1940ea6ad7 https://e-sbirka.gov.cz/eli/cz/sb/1997/49/2025-11-01/dokument/norma/cast_5/hlava_4/dil_5/par_54s
dbbcd115-3e9a-4232-9c59-43671b26bebd https://www.netolice.cz/modules/file_storage/download.php?file=27d1eea1%7C3043&inline=1
dea6c3bb-b84e-4398-b480-905bcd9a9551 https://policie.gov.cz/celostatni-utvary-odkaz
e09e0c4b-7e0f-425e-9e06-c4175fabf9f6 https://ted.europa.eu/en/notice/-/detail/703988-2025
e5274704-28f8-4186-924c-eadc887cde70 https://e-sbirka.gov.cz/eli/cz/sb/2016/172/2026-01-01/dokument/norma/par_1
e682ecaf-c7c7-4195-a9bc-aa47cdb61665 https://e-sbirka.gov.cz/eli/cz/sb/2000/250/2026-08-29/dokument/norma/cast_3/par_11
e8feddf5-32a1-43c5-8eba-2d518f7655a3 https://e-sbirka.gov.cz/eli/cz/sb/2016/172/2026-01-01/dokument/norma/par_2
e9c08f4f-334d-4ab6-85ba-7fe54265e804 https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-01-01/dokument/norma/cast_1/hlava_3/dil_3/par_27
e9fc6a4e-b26a-47c4-9882-c675e3558764 https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_1/hlava_1/par_4
ecb60ec1-122e-4b02-bc6a-42921e7bf642 https://e-sbirka.gov.cz/eli/cz/sb/2016/134/2025-04-03/dokument/norma/cast_1/hlava_3/dil_3/par_25
ee6775b6-fd83-4513-9de2-be0ce5a959cf https://www.fff.global/cs/
f1cf4a4a-b637-4caa-ad34-9d9867bc197e https://www.zzspk.cz/aktualne-2025/769-plzenske-drony-jako-prvni-v-cr-testuji-transport-zdravotnickeho-materialu.html
f3c6dc44-e937-4c5c-8dce-b0f2cd97df86 https://ted.europa.eu/en/notice/-/detail/93958-2026
f481cf0a-ec04-49b2-802d-328d030fc8ff https://e-sbirka.gov.cz/eli/cz/sb/2015/320/2025-08-30/dokument/norma/cast_1/hlava_2/par_6
f9af5d31-682e-4f61-b391-6cd164826eda https://policie.gov.cz/datove-schranky-utvaru
fc73dc7a-e826-4724-b099-d31c3ddee81b https://e-sbirka.gov.cz/eli/cz/sb/1997/49/2025-11-01/dokument/norma/cast_5/hlava_4/dil_1/par_54a
fff7b8b2-95ba-4cb0-8ce6-9bb06a7a7f44 https://e-sbirka.gov.cz/eli/cz/sb/2000/128/2026-01-01/dokument/norma/cast_1/hlava_4/dil_2/par_85
```
