# Moldova: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show MD <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

**Scope:** the territory under the control of the constitutional authorities. The Transnistrian region (stânga Nistrului) has a special status set by organic law and is handled by the government's reintegration bureau `ce6b11c0`, `58a839fc`; it is left out of the 2026 local government reform `83bacc47`. Transnistria is outside government control and out of scope here ⚠ (our wording; no saved page says it in those words).

Amounts are MDL (lei) as printed. MTender pages write thousands with spaces (3 000 000.00 MDL); news pages use dots (7 mln lei). "fără TVA" means without VAT. legis.md (the law portal) answers plain fetches with a Cloudflare bot check; some acts came through the app's Firecrawl fallback, the current procurement law (Legea 131/2015) did not (block J). MTender tender pages are script pages and were saved through Firecrawl. No AI reading: every page was saved with the reader off.

## Summary
- **No police, IGSU or municipal dock was found in Moldova.** A Moldovan dealer lists "DJI Dock 3" for "11.060,00 €" without VAT `78dbda96`; no MTender tender names a drone dock, and "stația de andocare" on MTender means laptop docks `33a89fb8`. No competitor dock found ⚠.
- **The public-safety drone users are the Interior Ministry's bodies, mostly on donor money.** The Border Police (IGPF) tenders quadcopters every year (3 000 000.00 MDL, Feb 2026) `d0379c03` and said in 2023 that "toate dronele primite au fost achiziționate în cadrul proiectelor de asistență" until its first state-funded lot of "peste 7 mln de lei" `48a12039`; the police run "16 drone" for traffic patrols (Aug 2025) `d50447d3`, `c1d9d2ad`; the Interior Ministry got "81 de drone" from GS Foundation with German money (Jul 2026) `6808171c`; IGSU is setting up a drone unit ("noua subdiviziune va fi responsabilă de utilizarea sistemelor aeriene fără pilot", Nov 2026) `169d1799`.
- **Chinese-drone line: none found.** No Moldovan law, decree or official statement on DJI or Chinese drones was found ⚠. A DJI dealer (DroneX) sells "DJI Industriale" `43ca89d7`. Makes of the police and border drones are not on the saved pages ⚠.
- **Police and customs drones are state aircraft; civil rules copy the EU.** HG 949/2022 "transpune Regulamentul de punere în aplicare (UE) 2019/947" and defines "aeronavă de stat fără pilot (UA de stat)" as one used "pentru servicii militare, vamale sau de poliție" `de125f4d`; state aircraft fly on a permission from "Ministerul Apărării" (HG 870/2020) `6f342d5f`. BVLOS needs an operating authorisation from the CAA `de125f4d`. No rule names docks ⚠.
- **Money bands:** today, "achiziții de valoare mică" up to 200 000 lei for goods and services (Legea 131/2015 as amended in 2018; news) `48f1300c`, `2d1c032a`; since Jun 2026 small buys above "400 de mii de lei" must be announced in MTender (SIA RSAP) `bdd7ae7c`. From 1 Jan 2027 the new Legea 325/2025 applies from "600 000 MDL" (central bodies) and "800 000 MDL" (local bodies) for goods and services, with EU-style rules from "2 300 000 MDL" `02f91788`, `6690ec45`.
- **Recommendation:** Moldova is small, donor-led and has no dock buyer yet. Track the Border Police's yearly drone tenders on MTender `d0379c03` and its Interreg border drone projects `16b8fa85`; the police traffic drone unit `d50447d3`; IGSU's new drone service `169d1799`; and the GS Foundation drone training programme with the police `873dd9d4`. A DJI dock would have to reach them through a donor project or a local dealer `78dbda96`. There is no Confirmed DJI dock lead in Moldova today ⚠.

## A. Country basics
### A1. Languages
- Romanian is the language of every saved official page (laws, MTender, ministries) `02f91788`, `d0379c03`, `6808171c`; legis.md also offers Russian ("RomânăРусский") `6f342d5f`.
- Russian is used in Gagauzia and by some buyers on MTender (search results only) ⚠. For search: Romanian first, Russian as a second pass for Gagauzia and Bălți ⚠ (our judgement).

### A2. Levels of government
| Level | Romanian word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | ministere, inspectorate generale (MAI, IGP, IGPF, IGSU) | 1 | Yes: IGP and IGPF tender drones on MTender | `75e9a64a`, `d0379c03` |
| Second level | raion, municipiul Chișinău, municipiul Bălți | 32 raioane (plus the two municipalities and UTA Găgăuzia) | Raion councils have budgets ⚠ | `ce6b11c0`, `f58fbadc` |
| First level | sat (comună), oraș (municipiu), sector | Not counted on a saved page ⚠ | Yes: primăria buys (Sireți bought an "Aeronavă fără pilot") | `ce6b11c0`, `2d560386` |
| Special status | UTA Găgăuzia; localitățile din stânga Nistrului | 2 | Gagauzia keeps its status in the reform | `f58fbadc`, `ce6b11c0` |

### A3. Reforms in the last 5 years (since Nov 2021)
- Second-level reform (presented 2026): "Cele 32 de raioane actuale vor fi reorganizate în 3 regiuni" ... "și municipiul Taraclia" `f58fbadc`; the Transnistrian region is not in it `83bacc47`. Status: a concept, not law ⚠.
- New procurement law: Legea nr. 325 of 29 Dec 2025, promulgated in the Monitorul Oficial of 12 Feb 2026, "va intra în vigoare la data de 1 ianuarie 2027" `6690ec45`, `02f91788`.
- Drone rules: HG 949/2022 (published 03.03.2023) brought in the EU drone rules `de125f4d`; HG 870/2020 on airspace was amended by "HG415 din 02.07.25" `6f342d5f`.
- IGSU: a drone service is being created and its training centre moves to the Academia "Ștefan cel Mare" (Nov 2026) `169d1799`.

### A4. EU, EEA or neither, and which EU rules apply
- EU candidate: application on "3 martie 2022", candidate status on "23 iunie 2022", negotiations opened in June 2024 `b8906f7a`; first intergovernmental conference "25 iunie 2024, Lux..." (Luxembourg) `feead3e1`.
- Procurement: Legea 325/2025 harmonises with the EU directives `6690ec45`; its EU-style rules start at 2 300 000 MDL for goods and services `02f91788`. Moldova is in the WTO procurement agreement ("Legea nr. 125/2016") `02f91788`.
- Drones: the EU implementing rule 2019/947 is transposed `de125f4d`.

## B. The accounts, per segment
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | Inspectoratul General al Poliției (IGP); its Inspectoratul Național de Securitate Publică (INSP, patrol police) | Yes: IGP tendered a drone in 2022 | `75e9a64a`, `873dd9d4` |
| Border police | Inspectoratul General al Poliției de Frontieră al MAI (IGPF); regional sectors (e.g. Ungheni) | Yes: yearly drone tenders | `d0379c03`, `16b8fa85` |
| Fire, rescue, civil protection | Inspectoratul General pentru Situații de Urgență (IGSU); its new drone service | IGSU tenders on MTender (photo and video kit) ⚠ (search result only) | `169d1799`, `4c229b9f` |
| Carabinieri (gendarmerie) | Inspectoratul General de Carabinieri (IGC) | Tenders IT on MTender (search result only) ⚠ | |
| State protection | Serviciul de Protecție și Pază de Stat (SPPS) | Yes: "aeronave fără pilot mici și medii" tender (2026) ⚠ (title from the search result) | `9301dc42` |
| Customs | Serviciul Vamal (customs.gov.md); customs aircraft are state UA | No drone tender found ⚠ | `de125f4d` |
| Prisons | Administrația Națională a Penitenciarelor (anp.gov.md) | No drone tender found ⚠ | |
| Forestry and environment | Agenția "Moldsilva"; Ministerul Mediului | Yes: Moldsilva tender for 12 drones (cancelled, 2026); the ministry bought one drone | `12acc22e`, `de1de654` |
| Municipalities | primării (e.g. Sireți) | Yes, small buys | `2d560386` |
| Ambulance, airports, ports | not reached ⚠; the health central buyer (CAPCS) buys medical goods, not drones ⚠ (search results only) | ⚠ | |

### What counts as an account
- **Accounts now:** IGP and its INSP `75e9a64a`, `873dd9d4`; IGPF `d0379c03`; IGSU `169d1799`.
- **Accounts to qualify:** SPPS `9301dc42`; Moldsilva `12acc22e`; the larger municipalities ⚠.
- **Not accounts:** the Ministry of Defence and the National Army (military), and anything on the left bank of the Nistru ⚠.
- **Official lists:** Legea 764/2001 sets the two levels of units `ce6b11c0`; the unit list (its annex) was not read ⚠.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Interior Ministry bodies (IGP, IGPF, IGSU)
1. Need and case: for IGSU's drone service, a "notei de fundamentare" (explanatory note) sets out why ("extinderea utilizării dronelor în gestionarea incendiilor, inundațiilor, alunecărilor de teren") `169d1799`.
2. Money: state budget for the IGPF's 2023 lot ("cu sprijinul Guvernului și al Ministerului de Interne") `48a12039`; donors for most drones `48a12039`, `6808171c`.
3. Buy: open tender ("Licitație deschisă") on MTender for larger lots, "Cerere Oferte de Prețuri" for smaller ones `d0379c03`, `75e9a64a`.
4. Who signs at each amount inside MAI: not on a saved page ⚠.
5. Supervision: complaints go to the Agenția Națională pentru Soluționarea Contestațiilor (ANSC) `6690ec45`.

### Municipalities and agencies
- Small buys: Primăria Sireți bought one drone through "Achiziții de valoare mică" (166 666.66 MDL, May 2024) `2d560386`; the Ministry of the Environment reported one drone (71 000.00 MDL) `de1de654`.

### National drone plans (C10)
- MAI: the GS Foundation project builds "un centru de instruire pentru operatori" at the Academia "Ștefan cel Mare" `6808171c`.
- IGSU: a dedicated drone service `169d1799`.
- President Sandu (Jun 2026): Moldova should produce "antidrone, drone care să intercepteze și să doboare drone" (counter-drone, not DFR) `863351f5`.
- No plan for docks or DFR found ⚠.

### Champions and where they speak (C11)
- MAI: "ministra Afacerilor Interne, Daniella Misail-Nichitin" `6808171c`.
- IGPF: "șeful Poliției de Frontieră, Rosian Vasiloi" (2023) `48a12039`.
- IGSU: "colonelul Aurel Baciu", head of IGSU (2026) `4c229b9f`.
- Police: GS Foundation met "drone technicians and leadership teams" at the IGP and INSP (Jul 2025) `873dd9d4`.
- Events: GS Foundation drone workshops (Jul 2025) `873dd9d4`; MAI training centre at the Academia "Ștefan cel Mare" `6808171c`; Interreg project workshops ("ateliere de lucru") `16b8fa85`.

## D. How the money flows
1. **Sources:** state budget for IGPF's 2023 drone lot `48a12039`; donors for most MAI drones: GS Foundation with the "Ministerului Federal de Externe al Germaniei" (81 drones, 2026) `6808171c`, `8ae5e8c6`; Interreg NEXT Romania-Moldova ("SKYWATCH", "Tactical Drone Surveillance for Safer Borders", drones for IGPF) `16b8fa85`; Horizon Europe (ODYSSEUS border tests with drones, 2025) `529dd880`; Denmark's civil protection initiative for IGSU ("3.5 milioane de euro", 2025 to 2028; equipment, not drones) `4c229b9f`.
2. **Calendar:** the budget calendar was not read ⚠.
3. **Budget line:** MTender pages show the funding source under "Defalcarea bugetului" `d0379c03`.
4. **Free or provider-funded models:** donations only (above); none from vendors found ⚠.
5. **Where published:** MTender (all tenders) `d0379c03`; MAI and IGPF news `48a12039`, `16b8fa85`.

## E. Buying routes and money bands
1. **Law:** Legea nr. 131/2015 privind achizițiile publice (in force until 31 Dec 2026; text not saved, legis.md blocked) ⚠; Legea nr. 325/2025 from 1 Jan 2027 `02f91788`; the low-value purchase regulation, aligned with Legea 325/2025 in Jun 2026 `bdd7ae7c`.
2. **Small-purchase limit (now):** "achiziții de valoare mică" are goods and services "de până la 200 000 lei (fără TVA)" and works up to 250 000 lei; contracts may be awarded directly to one firm (news, analysis) `48f1300c`. The 2018 change raised the floor of the law "de la 80.000 de lei la 200.000 de lei" `2d1c032a`. Since the Jun 2026 change, a participation notice in SIA RSAP is required for small buys above "400 de mii de lei" for goods and services and "600 de mii de lei" for works `bdd7ae7c`.
3. **Bands under Legea 325/2025 (from 1 Jan 2027, without VAT):**

   | Band | Goods and services | Works | Proof |
   | --- | --- | --- | --- |
   | Below the law | under 600 000 MDL (central bodies) or 800 000 MDL (local bodies, public-law bodies) | under 1 000 000 MDL | `02f91788` |
   | National procedures | from 600 000 or 800 000 MDL | from 1 000 000 MDL | `02f91788` |
   | EU-style rules | from 2 300 000 MDL | from 90 000 000 MDL | `02f91788` |

   Below the law, contracts follow "procedurilor reglementate de Guvern" `02f91788`.
4. **Defence and security:** Legea 325/2025 has its own bands for defence buyers (600 000 and 800 000 MDL) `02f91788`.
5. **Frameworks and central buyers:** no drone framework found ⚠; the health central buyer (CAPCS) is not relevant for drones ⚠.
6. **Joint buying:** not found ⚠.
7. **Rental and drone-as-a-service:** not found ⚠.
8. **Innovation procurement:** MTender lists "parteneriat pentru inovare" among procedures `d0379c03`; no drone use found ⚠.
9. **Donations:** the main route for MAI drones `48a12039`, `6808171c`; who decides is not stated ⚠.
10. **Urgency and single supplier:** not read ⚠.
11. **Changes in the last 24 months:** Legea 325/2025 `6690ec45`; the Jun 2026 low-value regulation `bdd7ae7c`.
12. **Complaints:** ANSC `6690ec45`; its decision register was not read ⚠.

## F. Permissions to fly drones and docks
1. **State aircraft:** "aeronavă de stat fără pilot (UA de stat)" is one "folosită pentru servicii militare, vamale sau de poliție" (HG 949/2022) `de125f4d`. State aircraft fly "în baza unei permisiuni emise de către: 1) Ministerul Apărării: a) pentru aeronavele de stat moldovenești" (HG 870/2020) `6f342d5f`. Whether IGSU drones count as state UA is not stated ⚠.
2. **Registration:** UAS operators register with the CAA ("numărul de înregistrare al operatorului UAS") `de125f4d`; the register is not public ⚠.
3. **Operator approval and training:** MAI training centre and international certification under the GS Foundation project `6808171c`; IGSU's drone service will do "pregătirea și certificarea personalului" `169d1799`.
4. **BVLOS and docks:** BVLOS is "tip de operațiune UAS care nu se efectuează în VLOS"; the CAA "eliberează o autorizație de operare" in the specific category `de125f4d`. No rule names docks ⚠.
5. **Airspace:** a civil drone flight "se consideră autorizat" if the operator keeps to the limits of HG 949/2022 (HG 870/2020, pct. 6) `6f342d5f`; but the CAA's guide says "Pentru operarea în categoriile susmenționate (deschisă, specifică, certificată) este obligatorie permisiunea scrisă a Autorității Aeronautice Civile" `56b526ec`.
6. **Camera and privacy rules:** a camera drone also needs the "Avizul Ministerului Apărării" and the "Avizul Serviciului de Informații și Securitate" (CAA guide) `56b526ec`; filming within 10 km of the state border needs an opinion (HG 949/2022) `de125f4d`. The data protection authority was not read ⚠.
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** Autoritatea Aeronautică Civilă (AAC) `56b526ec`, `de125f4d`.
9. **Public records:** MTender for purchases `d0379c03`; no public permit list found ⚠.
10. **Dock permit time:** unknown ⚠.
11. **Policy on Chinese drones (DJI): none found.** No law, decree or statement on DJI or Chinese drones in Moldova was found ⚠. Public buyers name DJI only for small items on MTender (search results) ⚠; a DJI dealer sells DJI Dock 3 `78dbda96`. **So a DJI lead is possible in Moldova today.**

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "No answer" means the host timed out from this laptop.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Laws | legis.md | Ministry of Justice ⚠ | Consolidated laws and government decisions | Free | `403` (Cloudflare bot check) | Per act; PDF download (`403` to the app) | `02f91788`, `de125f4d`, `6f342d5f` | Proof pages | Manual for blocked acts |
| 1 | Accounts | legis.md (Legea 764/2001); gov.md | Parliament; Government | Administrative units | Free | gov.md: `*` group allows assets only | None | `ce6b11c0`, `f58fbadc` | Universe import ⚠ | None |
| 2 | Plans | MTender annual plans | Ministry of Finance | Plans and budgets | Free | mtender.gov.md allows all (`Disallow:` empty) | public.mtender.gov.md (OCDS) | none saved | Tender connector | None |
| 3 | Tenders | mtender.gov.md; search endpoint `/search/tenders`; public.mtender.gov.md | Ministry of Finance (MTender) | Every tender since 2018 | Free | as above; public.mtender has no robots file (`404`) | OCDS release API; text search | `d0379c03`, `75e9a64a`, `12acc22e` | Tender connector (OCDS) | None |
| 3 | Complaints | ansc.md | ANSC | Decisions | Free | crawl-delay 10 | None | none | Manual | None |
| 4 | Thresholds | mf.gov.md; tender.gov.md (Agenția Achiziții Publice) | Ministry of Finance; AAP | Rules, thresholds | Free | mf.gov.md crawl-delay 10; tender.gov.md `403` | None | `bdd7ae7c`, `02f91788` | Proof pages | Manual for tender.gov.md |
| 5 | Grants | border.gov.md projects; MAI news | IGPF; MAI | Donor projects | Free | border.gov.md allows assets, no blocks shown | None | `16b8fa85`, `6808171c` | Newsroom feed | None |
| 6 | Flight rules | caa.md | AAC | Drone rules, guide | Free | allows assets, no blocks shown | PDF | `56b526ec`, `de125f4d` | Proof pages | None |
| 7 | Privacy | datepersonale.md ⚠ | | | | not checked ⚠ | | none | ⚠ | |
| 8 | Parliament | parlament.md | Parliament | Bills, questions | Free | `403` (bot check) | None | none | Manual | Manual |
| 9 | Training | GS Foundation; Academia "Ștefan cel Mare" | Donor; MAI | Drone training | Free | not checked ⚠ | None | `873dd9d4`, `6808171c` | Lead only | None |
| 10 | Events | GS Foundation workshops | GS Foundation | Workshops | Free | not checked ⚠ | None | `873dd9d4` | Event pages ⚠ | None |
| 11 | News | moldova1.md; tv8.md; moldpres.md; radiomoldova.md; voceabasarabiei.md; logos-pres.md; Google News | Media | Police, border and IGSU drones | Free | tv8, moldpres, voceabasarabiei allow all; radiomoldova allows ClaudeBot and anthropic-ai; logos-pres blocks `/api/`, `/search/` | Google News RSS | `d50447d3`, `48a12039`, `169d1799` | Saved search; Google News | None |
| 12 | Dealers | droneagro.md; dronex.md | Dealers | DJI Dock 3, DJI enterprise | Free | droneagro blocks `/*?*`; dronex blocks `/wp-admin/` | None | `78dbda96`, `43ca89d7` | Lead only | None |
| 13 | Competitors | none found ⚠ | | | | | | none | ⚠ | |
| 14 | Job ads | not searched ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies | Free | not checked ⚠ | Wayback API | no usable copy for legis.md Legea 131/2015 | Fallback in the collectors | None |

Other hosts: politia.md and mai.gov.md did not answer; dse.md (IGSU) answered a redirect (`301`) for robots.txt; customs.gov.md serves an HTML page; anp.gov.md allows assets with no blocks shown.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Romanian pages; Russian not collected.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Romanian (`ro`) or Russian (`ru`) list and `MD` is not in `COUNTRY_LANGUAGE`, so Moldova falls back to the English words. Moldovan pages write dronă, drone, aeronave fără pilot la bord and aparat de zbor fără pilot (item 1); only "drone", UAS and UAV overlap with English `6808171c`, `4d698b3a`. The Romanian map's word list (`../ro/country-map.md`, block H) fits Moldova too, since the words match. Warning: "stația de andocare" on MTender means laptop docks `33a89fb8`.

1. **Drone:** dronă `75e9a64a`; drona `de1de654`; drone, dronelor `d50447d3`; "aeronave fără pilot la bord" `d0379c03`; "aeronavă fără pilot" `2d560386`; "aparat de zbor fără pilot" `75e9a64a`; quadrocopter `d0379c03`; "sisteme aeriene fără pilot" `6808171c`; UAS `6808171c`; UAV `4d698b3a`.
2. **Dock:** DJI Dock 3, "stație automată" `78dbda96`; "stația de andocare" (laptop docks, a trap) `33a89fb8`.
3. **DFR:** no Romanian phrase found on a Moldovan page ⚠.
4. **DJI as written:** "DJI Dock 3" `78dbda96`; "DJI Industriale" `43ca89d7`.
5. **Competitors and dock players:** none found ⚠.
6. **Agencies:** Inspectoratul General al Poliției `75e9a64a`; Inspectoratul General al Poliției de Frontieră `d0379c03`; Inspectoratul General pentru Situații de Urgență, pompierii, salvatorii `4c229b9f`; Serviciul de Protecție și Pază de Stat `9301dc42`; Ministerul Afacerilor Interne `6808171c`; Agentia "Moldsilva" `12acc22e`; Primăria `2d560386`; polițiștilor de patrulare `d50447d3`.
7. **Procurement:** Licitație deschisă, Valoarea estimată a achiziției fără TVA `d0379c03`; Cerere Oferte de Prețuri `75e9a64a`; Achiziții de valoare mică `2d560386`; anunțurilor de participare `bdd7ae7c`; caietului de sarcini `9301dc42`; contract de achiziție publică `02f91788`.
8. **Decision and budget:** Defalcarea bugetului `d0379c03`; notei de fundamentare `169d1799`; proiectul de asistență externă `16b8fa85`; donație `6808171c`.
9. **Permission:** permisiunea scrisă, categoria deschisă, categoria specifică, Avizul `56b526ec`; autorizație de operare, BVLOS, VLOS, "aeronavă de stat fără pilot" `de125f4d`; permisiuni `6f342d5f`.
10. **Counter-drone (keep apart, not DFR):** antidrone, bruiaj `863351f5`.
11. **Events:** ateliere de lucru `16b8fa85`.

Suggested Romanian list for Moldova (owner to approve): drone: dronă, drone, dronele, "aeronave fără pilot la bord", "aparat de zbor fără pilot", UAS, UAV; dock: "DJI Dock", "stația de andocare" (only with a drone word), "stație automată"; agency: poliția, "Poliția de Frontieră", IGSU, "situații de urgență", salvatori, pompieri, carabinieri ⚠.

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | IGPF (Border Police) | Quadcopter tenders: 9 drones, 4 600 000.00 MDL (Mar 2022); 9 950 000.00 MDL (Mar 2023); 13 drones, 2 041 000.00 MDL (Mar 2024); 3 000 000.00 MDL in two lots (Feb 2026); UAV repair 450 000.00 MDL (2025) | Makes not on the pages ⚠; no dock | Official (MTender) | `d3e85d92`, `1406984a`, `e6675e25`, `d0379c03`, `4d698b3a` |
   | IGPF | A state-funded lot "în valoare totală de peste 7 mln de lei (350 mii de euro)" (Sep 2023) | No dock | Official news agency | `48a12039` |
   | IGPF | Drones from Interreg projects (SKYWATCH; two tactical drones; three drones) | No dock | Official (border.gov.md) | `16b8fa85` |
   | IGP (police) | One drone, 520 000.00 MDL request for quotes (Nov 2022); 16 traffic drones run from one van (Aug 2025) | No dock | Official (MTender) and news | `75e9a64a`, `d50447d3`, `c1d9d2ad` |
   | MAI | 81 drones from GS Foundation (Jul 2026) | Make not named ⚠ | News | `6808171c`, `8ae5e8c6` |
   | IGSU | New drone service (Nov 2026) | No dock | News | `169d1799` |
   | SPPS | Small and medium UAV tender, 824 469.22 MDL (Apr 2026) | No dock | Official (MTender) | `9301dc42` |
   | Agenția "Moldsilva" | 12 drones for spraying and inspection, 2 500 000.00 MDL, cancelled (Aug 2026) | No dock | Official (MTender) | `12acc22e` |
   | Primăria Sireți | One drone, 166 666.66 MDL (May 2024) | No dock | Official (MTender) | `2d560386` |

   **No DJI Dock or competitor dock at any public body was found** ⚠.
2. **DJI dealers and integrators:** Dron Agro Asistance (droneagro.md) lists DJI Dock 3 `78dbda96`; DroneX (dronex.md) sells DJI enterprise drones and services for "securitate" `43ca89d7`. Who won the IGPF tenders is not on the saved notice pages ⚠.
3. **Competitors and dock networks:** none found ⚠.
4. **Bodies, events, media:** GS Foundation (drone training for MAI) `873dd9d4`; media: Moldova 1 `d50447d3`, TV8 `c1d9d2ad`, Moldpres `48a12039`, Logos Press `169d1799`.
5. **Parliament:** not reached (parlament.md bot check) ⚠.
6. **Price benchmarks:** DJI Dock 3 "11.060,00 €" without VAT (dealer list price) `78dbda96`; IGPF 2023 lot "peste 7 mln de lei (350 mii de euro)" `48a12039`; IGPF 2024 estimate 2 041 000.00 MDL for 13 quadcopters `e6675e25`; Sireți 166 666.66 MDL for one drone `2d560386`.
7. **Dealer channel:** small buys go to dealers through low-value purchases; larger IGPF lots go to open tenders `2d560386`, `d0379c03`.

## J. Gaps and owner decisions
1. **legis.md** (Cloudflare): Legea 131/2015 (current procurement law), the Air Code 301/2017, the police, IGSU and border police laws and the annex of Legea 764/2001 were not saved; paste by hand, or let Firecrawl retry. See `manual-sources.md`.
2. **MTender connector:** MTender has an open OCDS API and a text search endpoint; add a tender connector for MD (CPV 34700000-4 and the words dronă, "aeronave fără pilot") ⚠.
3. **Award details:** the saved MTender pages show the contract notice only; the winners and makes of the IGPF drone tenders need the award tab or the OCDS release ⚠.
4. **Transnistria:** confirm it stays out of scope ⚠.
5. **Approve a Romanian word list for Moldova** (block H) and `MD: "ro"`; today Moldovan pages are searched with English words. Decide whether a Russian pass is needed for Gagauzia ⚠.
6. **Gaps (not reached):** the police, IGSU, customs and prison drone fleets and makes; who signs at which amount inside MAI; the budget calendar; the data protection authority; parliament; airports and ports; ambulance; job ads.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `0f7677db` MTender: the CAA's 25 000 MDL information video on drone rules (2024): a communication buy, not a drone.

## Full page ids
Every id in this file, in full (sorted):
```
02f91788-9d8e-4c11-907b-c55d2678832d 0f7677db-15c1-4d14-8f9d-960ceb9cbd13
12acc22e-9b71-4e2b-9b15-c23378d3914f 1406984a-402a-4042-b595-1b1d51de3d99
169d1799-1a85-4999-bea9-488e3fb280b5 16b8fa85-7ec0-4deb-9bfd-2cb20c26f5db
2d1c032a-60b4-4712-a29c-954a0534092b 2d560386-89a7-43c1-be15-eec8135efc0e
33a89fb8-fa87-4ccc-857e-67d953e2bbcf 43ca89d7-86a9-4f23-af17-0ac9a0ec5082
48a12039-9c6e-458f-814f-dca26b9152c4 48f1300c-6abf-4270-b9c6-facfbc0b7be3
4c229b9f-7bee-4720-94f4-d44eef73015a 4d698b3a-8b8c-4c69-bd17-4a0ba7bdb7e8
529dd880-ab83-4b18-9bd4-395dfe20304a 56b526ec-b448-4a4f-83c2-b19d70d0ea61
58a839fc-2423-4985-a8ad-59adebef9b28 6690ec45-6dd8-4552-8fd9-491dc3a63407
6808171c-44d7-4e75-8971-7fa9821dd28a 6f342d5f-95e1-4ada-9031-75ec57a06130
75e9a64a-b432-43b5-bddf-4f2fbc98d881 78dbda96-42c5-4bef-ad2a-4398c16ef2bb
83bacc47-3947-431a-acf8-cacf0c821fcf 863351f5-5e11-4c8c-b251-75a7f2fd0ae9
873dd9d4-8e92-414b-a287-b60fa0e5c604 8ae5e8c6-eb49-4d5f-9de3-470cd368a4f9
9301dc42-6273-4a0f-99f8-fcca7ddb068b b8906f7a-e9d2-4551-8a90-ddef9c358db6
bdd7ae7c-1715-4ee9-8e7d-46166e070de3 c1d9d2ad-aed7-4111-9d42-bf0afc102ce7
ce6b11c0-20ed-412b-a85c-b8829d8178e1 d0379c03-5166-44e2-aac7-da058e57ade8
d3e85d92-18c0-4e62-a843-f2c81066e7ab d50447d3-8071-444f-84bb-2ad8721c7365
de125f4d-2014-4330-a7e6-dbd32f6c9c1c de1de654-2c58-4a6c-be76-84fa076a5cde
e6675e25-19a6-49b8-bdf3-334b0387c7ac f58fbadc-6772-4853-a506-7255bd6ea507
feead3e1-2b54-4a2e-b960-ec89e3ab0147
```
