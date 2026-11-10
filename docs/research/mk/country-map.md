# North Macedonia: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show MK <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are in euro as the laws print them ("евра во денарска противвредност", euro paid in denars, MKD) `1bd6d29c`. Macedonian pages write thousands with dots (10.000 евра); this file writes 10,000 EUR. VAT (ДДВ) is stated only where the page states it. The official gazette (slvesnik.com.mk) did not answer plain fetches from here; laws are cited from official PDFs on the bodies' own sites (the Public Procurement Bureau bjn.gov.mk, the Civil Aviation Agency caa.gov.mk, a municipal site for the fire law, the government portal for the local self-government law, the sirera.mk document portal for the territorial law) and, for two texts, from dejure.mk, a private law publisher (marked as such; a lead, not the official text).

## Summary
- **No police, fire or rescue dock is in use in North Macedonia; the local DJI dealer sells DJI Dock automation.** OneDrone's Macedonian site: "DJI Dock е беспилотна станица која овозможува автоматско полетување, слетување и полнење на дронот" `bcc77579`. A OneDrone DJI Dock 3 pilot project in North Macedonia is named only on Facebook, and for security companies, not public agencies ⚠.
- **The police fly DJI drones, and say their models are classified.** "Дронови произведени од DJI и помагаат на македонската полиција при детектирањето и гаснењето на пожари"; the ministry called the details "класифицирани информации" (IT.mk, Aug 2024) `f39cf070`. The ministry's air unit (Одделот за воздухопловни единици) warns drone operators away from its fire helicopters (21 Aug 2026) `5bd27896`. No policy against Chinese drones was found ⚠.
- **Fire and rescue is municipal, and drones arrive mostly as donations.** The City of Skopje and 33 named municipalities form the territorial fire units (ТППЕ); municipalities without one must pay toward the unit that covers them `debfb20a`. Struga's unit got a drone from UNDP and the Swiss development agency (May 2022) `5e69f685`; the oil company OKTA gave a fire-detection drone to the state forest company `1e7e8190`.
- **Money bands:** the law applies from "1.000 евра" for goods and services; small-value purchases go "до 10.000 евра", by notice or the e-market (е-Пазар); a simplified open procedure "до 70.000 евра"; EU-level publication from "130.000 евра" (consolidated law) `1bd6d29c`. Parliament amended the law again on 3 Sep 2026 (the Bureau's director, from 1 Oct 2026) `b4709628`, and the government adopted a wider draft on 2 Sep 2026 (best price-quality ratio) `324a5151`.
- **EU rules apply in part though the country is not a member.** Candidate since Dec 2005, SAA in force since 2004, accession talks opened in Jul 2022 `12e54c73`; the drone rulebook (Правилник 115/2024, applied from 31.12.2024) adopts EU drone regulations 2019/945 and 2019/947 through the ECAA agreement `f77cc1d7`.
- **Recommendation: start with the Interior Ministry (МВР) and its air unit, then the Protection and Rescue Directorate (ДЗС) and the larger fire units.** The police already fly DJI `f39cf070`, and a dock under 10,000 EUR would be a small-value purchase `1bd6d29c`, but no Macedonian dock price was saved ⚠. There is no Confirmed DJI dock lead in North Macedonia today ⚠.

## A. Country basics
### A1. Languages
- Macedonian is the official language; "Друг јазик што го зборуваат најмалку 20% од граѓаните (албански јазик), исто така, е службен јазик и неговото писмо, согласно овој закон" (Закон за употреба на јазиците, dejure.mk copy) `e119caec`.
- Ministries and agencies publish in Macedonian, with Albanian and English versions on some sites (the MVR site has Albanian and English versions ⚠) `5bd27896`. For search: Macedonian (mk) first, Albanian (sq) for the north-west municipalities ⚠ (our judgement).

### A2. Levels of government
| Level | Macedonian word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | Владата, министерства, самостојни органи (ДЗС, ЦУК) | 1 | Yes | `4fe6aaaf`, `2b531e83`, `273abd45` |
| Municipalities | општина | 80 | Yes: "Општината има свој буџет" | `cc8edada`, `4fe6aaaf` |
| City of Skopje | градот Скопје, "посебна единица на локалната самоуправа" made up of its municipalities | 1 | Yes; runs the Skopje fire unit | `8e305a89`, `debfb20a` |

- The state statistics office counts "80 единици" at NTES level 4 (LAU 1) `cc8edada`. There is no regional tier of self-government ⚠.
- The council (совет) "Донесува буџет на општината и годишна сметка на општината"; the mayor (градоначалник) proposes and executes (Закон за локалната самоуправа, art. 36 and 50, government portal PDF) `4fe6aaaf`.

### A3. Reforms in the last 5 years (since Nov 2021)
- Public procurement: amendments in 2021 and Jan 2025 (Сл. весник 87/21, 14/25) and Sep 2026 (212/2026, in force from 1 Oct 2026) `b4709628`; the government adopted a further draft on 2 Sep 2026 `324a5151`.
- Aviation: a new Закон за воздухопловство passed on 15 Jan 2024 (Сл. весник 14/2024) `d2fb858e`; the new drone rulebook took effect on 31.05.2024 and applies from 31.12.2024 `f77cc1d7`.
- No municipal merger in the period found ⚠.

### A4. EU, EEA or neither, and which EU rules apply
- **Neither, but an EU candidate.** "Its Stabilisation and Association Agreement, the first in the region, is in force since 2004"; candidate status in Dec 2005; first Intergovernmental Conference in Jul 2022; Reform Agenda approved Oct 2024 `12e54c73`.
- **Procurement (chapter 5):** the law sets EU-level publication thresholds ("130.000 евра ... за стоки или услуги") `1bd6d29c`; the 2026 draft follows the "Реформската агенда и Планот за раст на Европската Унија за Западен Балкан" `324a5151`. The SAA's procurement article was not saved ⚠.
- **Notice board:** national notices run on the e-procurement system (ЕСЈН, e-nabavki.gov.mk) and small-value buys on е-Пазар `1bd6d29c`, `f3bba00e`; TED holds only a few Macedonian notices (IPA contracts, a 2022 Protection and Rescue Directorate notice) `fdb34bb4`, `85c9248f`.
- **Aviation:** the ECAA multilateral agreement (ratified, Сл. весник 27/07) is the legal bridge for the EU drone rules `f77cc1d7`.
- **IPA:** EU pre-accession money funds home-affairs equipment, run by the finance ministry's CFCD (2017 IPA supply notice) `fdb34bb4`.

## B. The accounts, per segment
### National bodies
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | Министерство за внатрешни работи (МВР), Биро за јавна безбедност ⚠ (not in the saved text), Сектори за внатрешни работи (СВР, e.g. СВР Велес with its police stations) | Yes: the ministry buys | `ee76be55`, `5bd27896` |
| Police air unit | Одделот за воздухопловни единици (helicopters for fire, reconnaissance, transport) | Inside МВР | `5bd27896` |
| Protection and rescue | Дирекција за заштита и спасување (ДЗС), "самостоен орган на државната управа", working since 16.05.2005, formed from MoD civil protection and MVR fire inspection | Yes | `2b531e83` |
| Crisis management | Центар за управување со кризи (ЦУК), 24/7 centre and 112 | Yes ⚠ | `273abd45` |
| Fire and rescue (local) | Територијални противпожарни единици of the City of Skopje and 33 municipalities | Yes: the municipality buys | `debfb20a` |
| Forestry | ЈП Национални шуми (state forest company) | Yes ⚠ | `1e7e8190` |
| Water | ЈП "Хидросистем Злетовица" (drone bought for it by the agriculture ministry) | ⚠ | `9a5fef17` |
| Customs, prisons, army, ambulance, ports, airports | Not reached ⚠ | ⚠ | |

### What counts as an account
- **Accounts now:** МВР (with the СВР as units) `ee76be55`; ДЗС `2b531e83`; ЦУК `273abd45`; the 34 fire unit founders (Skopje plus 33 municipalities) `debfb20a`; the 80 municipalities `cc8edada`; ЈП Национални шуми `1e7e8190`.
- **Accounts to qualify:** Царинска управа, Управа за извршување на санкции, Армија, ambulance and ports ⚠.
- **Not accounts (buyers' platforms):** the Public Procurement Bureau (Биро за јавни набавки), which runs ЕСЈН and е-Пазар `1bd6d29c`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police (МВР)
1. **Need and use:** DJI drones help with fire detection and large police operations (2024) `f39cf070`; the air unit's fire flights in summer 2026 `5bd27896`.
2. **Who buys:** the ministry is the contracting authority; a central purchasing body may be used by any buyer ("Договорниот орган може да набави стоки или услуги од централно тело за набавки", art. 61) `1bd6d29c`. Whether МВР has bought drones by tender, and from whom, is not on a saved page ⚠ (the models are classified `f39cf070`).
3. **Signing and budget inside МВР:** not on a saved page ⚠.

### Protection and rescue (ДЗС) and fire units (ТППЕ)
- ДЗС is a separate state body `2b531e83`; it can ask municipalities to hire seasonal firefighters in high fire risk ("на барање од Дирекцијата за заштита и спасување") `debfb20a`.
- The fire units are founded by the City of Skopje and named municipalities; each covers neighbours (Битола for Новаци and Могила, Велес for Градско and Чашка, and so on), and a municipality without a unit "задолжително учествува во финансирањето" `debfb20a`.
- Real chain (donation): Струга's unit got "дрон за рано детектираење на шумските пожари" from UNDP and the Swiss development agency projects (May 2022) `5e69f685`.

### Municipalities
- The council adopts the budget; the mayor represents the municipality and executes council decisions (art. 36, 50) `4fe6aaaf`. Municipalities may pool money and set up joint public services ("можат да здружуваат средства и да формираат заеднички јавни служби") `4fe6aaaf`.
- Fire protection by the territorial fire units is a municipal competence ("Противпожарна заштита што ја вршат територијалните противпожарни единици") `4fe6aaaf`.

### Other state buyers
- The agriculture ministry, with World Bank money, asked for quotes (RFQ) for one "професионален беспилотен воздухопловен систем (дрон)" for mapping and inspection, deadline 04/11/2026 `9a5fef17`.

### National drone plans (C10)
- Police: no police dock or DFR plan found ⚠.
- Fire: no national fire drone programme found ⚠.

### Champions and where they speak (C11)
- Not found on a saved page ⚠ (the ДЗС director is named on its site, but not as a drone lead `2b531e83`).

## D. How the money flows
1. **Sources:** state budget for МВР, ДЗС, ЦУК ⚠ (budget lines not read); municipal budgets for fire units `4fe6aaaf`, `debfb20a`; donors (UNDP and the Swiss agency, OKTA) `5e69f685`, `1e7e8190`; World Bank project money `9a5fef17`; EU IPA `fdb34bb4`.
2. **Calendar:** not saved ⚠.
3. **Budget line:** not read ⚠.
4. **Grants and outside money:** UNDP and SDC (Struga) `5e69f685`; World Bank (Zletovica) `9a5fef17`; IPA via CFCD `fdb34bb4`. An EU or US drone donation to the police was not found on a saved page ⚠.
5. **Free or provider-funded models:** corporate donations (OKTA) `1e7e8190`; no vendor-funded dock found ⚠.
6. **Where published:** ЕСЈН and е-Пазар `f3bba00e`; ministry notice pages `9a5fef17`; TED for some IPA notices `fdb34bb4`.

## E. Buying routes and money bands
1. **Law:** Закон за јавните набавки (Сл. весник 24/19, consolidated text on bjn.gov.mk) `1bd6d29c`; amendment 212/2026 `b4709628`.
2. **Below the law:** the law applies from "1.000 евра во денарска противвредност за стоки или услуги" and 5,000 EUR for works (art. 40), all "без данокот на додадена вредност"; buys below that go into a quarterly record public on ЕСЈН `1bd6d29c`.
3. **Small-value purchase (art. 48):** "до 10.000 евра во денарска противвредност" for goods and services and 20,000 EUR for works, by a small-value notice (at least seven days) or "преку електронскиот пазар на набавки од мала вредност на ЕСЈН" `1bd6d29c`.
4. **Simplified open procedure (art. 49):** "до 70.000 евра" for goods and services, 500,000 EUR for works `1bd6d29c`.
5. **EU-level thresholds:** "130.000 евра во денарска противвредност за стоки или услуги", 5,000,000 EUR for works (classic sector); 400,000 EUR for goods and services in the utilities sectors `1bd6d29c`.
6. **Defence and security:** a separate defence procurement law covers some buys (art. 19) `1bd6d29c`.
7. **Central purchasing:** allowed (art. 61) `1bd6d29c`; no central body running drone frameworks was found ⚠.
8. **Joint buying:** municipalities may pool funds and form joint services `4fe6aaaf`.
9. **Rental, drone-as-a-service, innovation procurement:** not found ⚠ (OneDrone's site menu lists rental, but the saved text does not keep it).
10. **Urgency:** negotiation without notice "поради крајна итност" (consolidated law) `1bd6d29c`.
11. **Changes in the last 24 months:** 14/25 (Jan 2025) and 212/2026 (Sep 2026) `b4709628`; draft adopted by the government 2 Sep 2026 `324a5151`.
12. **Complaints:** Државна комисија за жалби по јавни набавки `1bd6d29c`; its register not read ⚠.

## F. Permissions to fly drones and docks
1. **State aircraft:** the 2024 aviation law applies to state aircraft only where it says so; "Државен воздухоплов без екипаж може да лета" in Macedonian airspace under special conditions set by the interior minister and others (Закон за воздухопловство 14/2024, art. on unmanned aircraft) `d2fb858e` ⚠ (two-column PDF; the ministers named are hard to read in the saved text). State aircraft are tied to the bodies of "полицијата, одбраната или царината" ⚠ (same scrambled text) `d2fb858e`.
2. **Registration and operations:** the Civil Aviation Agency's drone portal offers "Регистрација на оператор", "Најава на лет", "Географски зони" and "Операции во посебна категорија" `192999c2`. Flights must stay within "250 метри хоризонтално и 120 метри вертикално" in visual line of sight, and 100 m from state or security sites `192999c2`.
3. **EU rules:** the rulebook (Сл. весник 115/2024) takes over Regulations 2019/945 and 2019/947 ("ЕУ Регулатива 2019/947") `f77cc1d7`.
4. **BVLOS and docks:** in the specific category ⚠ (the rulebook's operative articles are not in our saved text); no rule names docks ⚠.
5. **Airspace:** the drone portal shows reserved airspace and temporary bans (all drone flights banned in Skopje and other municipalities on election day, 02.11.2025) `192999c2`.
6. **Camera and privacy:** not read ⚠.
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** Civil Aviation Agency `192999c2`.
9. **Public records:** "Статистика на летови" on the drone portal `192999c2`; no public list of authorisations found ⚠.
10. **Dock permit time:** unknown ⚠.
11. **Policy on Chinese drones (DJI): none found.**
    - The police use "Дронови произведени од DJI" `f39cf070`.
    - No law, decision or parliament text on Chinese drones was found ⚠ (sobranie.mk questions were not searchable). **So a DJI lead is possible in North Macedonia today.**

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | slvesnik.com.mk | ЈП Службен весник | Official gazette | Partly paid ⚠ | No answer from here | Issue PDFs | none | Manual | ⚠ |
| 1 | Accounts | stat.gov.mk; mvr.gov.mk; dzs.gov.mk; cuk.gov.mk | Statistics office; МВР; ДЗС; ЦУК | 80 municipalities; police sectors; rescue bodies | Free | stat.gov.mk no answer; mvr blocks `/login`; dzs and cuk `404` | None | `cc8edada`, `ee76be55`, `2b531e83` | Universe import | None |
| 1 | Accounts | gazibaba.gov.mk; portal.mdt.gov.mk | Municipality; government portal | Fire law, local self-government law PDFs | Free | WordPress default; portal blocks `/login` | PDF | `debfb20a`, `4fe6aaaf` | Proof pages | None |
| 1 | Accounts | dejure.mk | Private publisher | Consolidated laws | Free (some paid) | **`Disallow: /` for all** | None | `e119caec`, `f77cc1d7` | Lead only | None |
| 2 | Decisions | Municipal sites and councils | Општини | Budgets, decisions | Free | not checked ⚠ | None | none | Saved search ⚠ | None |
| 3 | Tenders | e-nabavki.gov.mk (ЕСЈН) | Биро за јавни набавки | All notices, contracts | Free; documents need a login ⚠ | No robots file (`404`) | ⚠ | none read | Tender connector ⚠ | ⚠ |
| 3 | Tenders | e-pazar.gov.mk | Биро за јавни набавки | Small-value notices | Free | Allows all | None | `f3bba00e` (no drones on the day) | Tender connector ⚠ | None |
| 3 | Tenders | bjn.gov.mk | Биро за јавни набавки | Laws, amendments, reports | Free | WordPress default | PDF | `1bd6d29c`, `b4709628` | Proof pages | None |
| 3 | Tenders | TED, buyer country MKD | EU Publications Office | IPA and some national notices | Free | Blocks dashboard, login, `/web/` | Search API | `85c9248f`, `fdb34bb4` | Tender connector | None |
| 6 | Permission | drone.gov.mk; caa.gov.mk | Агенција за цивилно воздухопловство | Drone portal, laws | Free | drone.gov.mk no answer from here (saved through the app); caa.gov.mk WordPress default | PDF | `192999c2`, `d2fb858e` | Proof pages | None |
| 8 | Parliament | sobranie.mk | Собрание | Questions, laws | Free | **Forbids ClaudeBot, anthropic-ai, Claude-Web** | None | none | Manual | None |
| 11 | News | it.mk; faktor.mk; strugaonline.mk; mia.mk; kanal5.com.mk; Google News | Media | Police and fire drone stories | it.mk partly paid (PRO) | it.mk `403`; **faktor.mk forbids ClaudeBot**; strugaonline allows all; mia.mk no answer; kanal5 `403` | Google News RSS | `f39cf070`, `5e69f685`, `1e7e8190` | Saved search; Google News | None |
| 12 | Dealers | onedrone.com/mk | OneDrone | DJI Dock solution, rental, training | Free | WordPress default plus shop paths | None | `bcc77579`, `90322867` | Lead only | None |
| 13 | Competitors | none found ⚠ | | | | | | none | ⚠ | ⚠ |
| 14 | Job ads | not searched ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | not checked ⚠ | Wayback API | none used | Fallback in the collectors | None |

Other hosts: crm.com.mk (Central Register, consolidated law PDF) did not answer; mzsv.gov.mk blocks `/login`; northmacedonia.rferl.org blocks comment and search paths.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Macedonian (Cyrillic) pages only; Albanian words for the north-west are in the Albania and Kosovo maps.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Macedonian (`mk`) list and `MK` is not in `COUNTRY_LANGUAGE`, so North Macedonia falls back to the English words. The English word drone never matches the Cyrillic дрон, so the app sorted every saved Macedonian drone page as noise (the police DJI story `f39cf070`, the air unit warning `5bd27896`, the Struga fire drone `5e69f685`). A Macedonian list is needed before Phase 1.

1. **Drone:** дрон, дронови, дронот `192999c2`; "беспилотни воздухоплови" `5bd27896`; "воздухоплов без екипаж", "воздухоплови без екипаж" `f77cc1d7`; УАС `f77cc1d7`; "беспилотен воздухопловен систем" `9a5fef17`.
2. **Dock:** "DJI Dock", "беспилотна станица" `bcc77579`. ⚠ Not seen on an official page: дрон станица, док станица.
3. **DFR:** no Macedonian phrase found ⚠.
4. **DJI as written:** "Дронови произведени од DJI" `f39cf070`; "DJI Dock" `bcc77579`.
5. **Competitors and dock players:** none found ⚠.
6. **Agencies:** МВР `5bd27896`; Сектор за внатрешни работи `ee76be55`; Одделот за воздухопловни единици `5bd27896`; Дирекција за заштита и спасување `2b531e83`; Центар за управување со кризи `273abd45`; територијална противпожарна единица, ТППЕ `debfb20a`, `5e69f685`; општина, градоначалникот, советот `4fe6aaaf`.
7. **Procurement:** набавка од мала вредност, поедноставена отворена постапка, електронскиот пазар, ЕСЈН, централно тело за набавки, денарска противвредност, ДДВ `1bd6d29c`; е-Пазар `f3bba00e`; "Барање за доставување понуда" `9a5fef17`.
8. **Decision and budget:** "Донесува буџет" `4fe6aaaf`; Предлог-законот `324a5151`.
9. **Permission:** "Регистрација на оператор", "Најава на лет", "Географски зони", "посебна категорија" `192999c2`; "Државен воздухоплов без екипаж" `d2fb858e`.
10. **Counter-drone (keep apart, not DFR):** not seen ⚠.
11. **Events:** none found ⚠.

Suggested Macedonian list (owner to approve): drone: дрон, дронови, дронот, "беспилотни воздухоплови", "воздухоплов без екипаж", "беспилотен воздухопловен систем"; dock: "DJI Dock", "беспилотна станица"; agency: МВР, полиција, ТППЕ, "противпожарна единица", ДЗС, ЦУК, општина.

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | МВР police | DJI drones for fires and large operations (2024); details classified | DJI, no dock | Press quoting the ministry | `f39cf070` |
   | ТППЕ Струга | Fire-detection drone from UNDP and SDC (2022) | ⚠ make; no dock | Local news | `5e69f685` |
   | ЈП Национални шуми | Fire-detection drone donated by OKTA | ⚠ make; no dock | Press | `1e7e8190` |
   | ЈП Хидросистем Злетовица | One survey UAS, RFQ by the agriculture ministry (World Bank, 2026) | ⚠ make; no dock | Official (ministry) | `9a5fef17` |

   **No DJI Dock or competitor dock in service at a public body was found** ⚠.
2. **DJI dealers:** OneDrone (Macedonian site; DJI Dock automation, rental, A1/A3 to SORA training) `bcc77579`, `90322867`. Others seen only on social media ⚠.
3. **Competitors and dock networks:** none found ⚠.
4. **Bodies, events, media:** none found for drones ⚠.
5. **Parliament:** not searched (sobranie.mk) ⚠.
6. **Price benchmarks:** none on a saved Macedonian page ⚠.
7. **Dealer channel:** not found for public bodies ⚠.

## J. Gaps and owner decisions
1. **МВР drone fleet** `f39cf070`: the ministry calls its drone models classified; ask whether a dock is being considered, and how the air unit buys.
2. **ДЗС and the fire units** `2b531e83`, `debfb20a`: who buys drones for the 34 fire units, ДЗС or each municipality? Read the ДЗС procurement plan.
3. **ЕСЈН as a tender connector**: e-nabavki.gov.mk has no robots file and a public search; documents may need a login ⚠. Add it with е-Пазар?
4. **Approve a Macedonian word list** (block H) and `MK: "mk"`; today Macedonian drone pages sort as noise.
5. **Gaps (not reached):** customs, prisons, army, ambulance, ports and airports; police drone rules under the aviation law; camera and data protection rules; parliament questions; the budget calendar; signing limits; complaints decisions; job ads; a dealer dock price.
6. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `2a42d0fa` e-nabavki.gov.mk home page: 293 characters, menu only.
- `146e4a6f` RFE/RL story on the MVR drone filming ban (Kočani, Mar 2025): **the saved text is a different story** (Kosovo security forces), so it does not match its address.
- `52977122` Kanal 5 story on the Swiss donation to ТППЕ Берово: **the address redirected to a different story**; the saved text names no drone.
- Every other MK page's text was checked against its address: no other mix-up found.

## Full page ids
Every id in this file, in full (sorted):
```
12e54c73-4cbd-4210-8c8e-1a9e8cd1c432 146e4a6f-8623-4396-a172-68e8f79c1681
192999c2-02ab-40bb-a1ae-24dd92ff0378 1bd6d29c-7e07-4a68-8d2f-f76bf619efa6
1e7e8190-c3eb-4466-a2f6-ae0138a62912 273abd45-3e91-4095-97fb-0a21d4a38d16
2a42d0fa-0793-4b2e-9cb7-84990faee65c 2b531e83-f2ac-4007-9b94-c74f4234d582
324a5151-a21b-491e-973b-5fbf3205c09b 4fe6aaaf-3177-4cb1-9f01-ad105359ee03
52977122-06c3-4460-a3d7-7c9a1ee1e0cb 5bd27896-03a9-450c-a390-09c423f710b0
5e69f685-fe39-454b-a168-c63696b1fe02 85c9248f-4807-481f-88f2-d808c28a44c2
8e305a89-d49e-423b-a8ea-dc5d706eb8cb 90322867-e044-4218-9b3b-e6dffd76e050
9a5fef17-146b-4b5b-8330-3682e25451ea b4709628-b893-459d-8df6-b010a678114e
bcc77579-a9ec-4955-ada5-18b02e8896d9 cc8edada-3fc0-4240-8b8a-d321caa0c6ac
d2fb858e-6f83-4ee8-9dcb-f098a0bed05e debfb20a-e55b-4614-8592-049af4cf629a
e119caec-eab7-489d-a526-8b576727fdc9 ee76be55-eca6-4e5a-9ef0-be55fc9e9143
f39cf070-adc0-4054-bb36-bb3c128a9ffa f3bba00e-ab91-4409-ad64-55e99bcd770f
f77cc1d7-8a1d-4b9c-b07f-9aaccadf400c fdb34bb4-dc0a-4671-bb51-78457c9317bf
```
