# Kosovo: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show XK <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

**Status, said plainly:** Kosovo declared independence from Serbia on 17 Feb 2008. It is not recognised by Serbia, and five EU member states (Cyprus, Greece, Romania, Slovakia, Spain) have never recognised it `f426ff67`. The EU deals with it as a potential candidate under a Stabilisation and Association Agreement in force since 1 Apr 2016 `30c6ba8e`. NATO's KFOR still sets the rules for state and emergency drone flights `00170a14`. `XK` is a code in common use, not an official ISO country code ⚠ (our note).

Amounts are EUR (Kosovo uses the euro) as printed. Kosovo pages write thousands with dots or commas `7453d979`, `b48beb47`; this file writes them with commas. VAT (TVSH) is stated only where the page states it. Laws are cited from the official gazette, Gazeta Zyrtare e Republikës së Kosovës (gzk.rks-gov.net). The gazette and the other rks-gov.net hosts did not answer plain fetches from this laptop, so their pages came through the app's Firecrawl fallback; the procurement law saved is the 2011 text, and the amendments (04/L-237, 05/L-068, 05/L-092) are cited from a 2026 notice `5e0e62e0`.

## Summary
- **No police, fire or rescue dock is in use in Kosovo; the official DJI Enterprise distributor delivered the country's first DJI Dock 3 to a solar park.** Seen only on GJEO-PROJEKT's Facebook and Instagram ⚠. The same company sold the state landfill company KMDK a drone "për inspektim dhe hartografi" for "4,990 euro" (2026) `f6e5a101`.
- **The Kosovo Police has a drone and counter-drone unit and gets most drones from donors.** The "Njësisë për Dronë dhe Antidronë" trained trainers in Mar and Apr 2026 (HAPE project; five police officers and one customs officer certified as trainers) `c869e3e0`; the US gave seven drones (Oct 2023) `596a52ec`; the UK gave "16 dronë" and two vehicles worth "153 mijë euro" to the border police (Mar 2026) `d2bbcd6b`. The police also bought drones itself: "FURNIZIM ME DRONA EMERGJENT EKSTREM", estimated 19,997.00 EUR (Aug 2022) `b48beb47`.
- **Fire and rescue is national, not municipal.** The professional fire units "janë staf i ministrisë dhe menaxhohen nga agjencia" (AME, inside the Interior Ministry), paid from the state budget (Ligji 04/L-049) `62175a86`. AME handed over three new fire trucks on 7 Oct 2026 `fcfd1290`. No AME drone was found on a saved page ⚠.
- **Drone rules are Kosovo's own, not EASA's, and KFOR decides for state users.** Regulation (AAC) 01/2026 requires registration and prior approval; police, defence, fire, search and rescue and emergency services "duhet ti referohen Rregullores së KFOR-it" `00170a14`. No rule names docks ⚠. No policy against Chinese drones was found; the security force buys Turkish drones (Baykar) `04bad6d5`.
- **Money bands (Ligji 04/L-042):** minimal value under 1,000 EUR; small value 1,000 to under 10,000 EUR; medium value 10,000 to under 125,000 EUR for supplies and services; large value from 125,000 EUR `7453d979`. A central procurement agency (AQP) sits in the finance ministry `7453d979`.
- **Recommendation: start with the Kosovo Police drone unit, then AME.** The police already run a drone unit and buy small drone lots by negotiation `c869e3e0`, `b48beb47`; a DJI dock under 10,000 EUR would be a small-value buy `7453d979` (no Kosovo dock price saved ⚠). Every state drone flight needs KFOR's approval route `00170a14`, so a dock pilot needs KFOR in the loop. There is no Confirmed DJI dock lead in Kosovo today ⚠.

## A. Country basics
### A1. Languages
- "Gjuhë zyrtare në Republikën e Kosovës janë Gjuha Shqipe dhe Gjuha Serbe"; Turkish, Bosnian and Roma have the status of official languages at municipal level ("Gjuha Turke, Boshnjake dhe ajo Rome kanë statusin e gjuhëve") (Constitution, art. 5) `13a08ced`.
- Public notices are prepared in both languages: the Rahovec notice ticks Shqip and Serbisht under "Ky njoftim është përgatitur në GJUHËT" `5e0e62e0`. For search: Albanian (sq) first, Serbian (sr, Latin script on kossev.info) for the north `f327a0d9` ⚠ (our judgement).

### A2. Levels of government
| Level | Albanian word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | Qeveria, ministritë, agjencitë ekzekutive (AME) | 1 | Yes | `62175a86` |
| Municipalities | komuna, with the kuvendi i komunës and the kryetari | 38 (the list ends "38. Komuna Kllokot") | Yes | `9e698e6f`, `ac240355` |

- "Organet komunale janë kuvendi i komunës dhe kryetari" (Ligji 03/L-040) `ac240355`. There is no regional tier ⚠.

### A3. Reforms in the last 5 years (since Nov 2021)
- Drones: Regulation (AAC) 01/2026 replaced Regulation 01/2017 as amended by 01/2021 `00170a14`, `db7dcb6f`.
- Fire: a new law on fire protection (08/L-261) is listed in the gazette, not saved (fetch failed) ⚠.
- Procurement: the 2011 law is still the base, as amended (04/L-237, 05/L-068, 05/L-092) `5e0e62e0`.

### A4. EU, EEA or neither, and which EU rules apply
- **Neither; a potential candidate with a partial recognition problem.** SAA "enters into force" on 01-04-2016; the Commission confirmed in 2018 that all visa benchmarks were met `30c6ba8e`. Five EU members do not recognise Kosovo `f426ff67`. Kosovo's Dec 2022 membership application is not on a saved page ⚠.
- **Procurement:** Kosovo's notices run on e-prokurimi (KRPP's platform), not TED; no Kosovo notice with drone words is on TED (search of 6 Nov 2026) ⚠ (TED API result, not a saved page). The SAA's procurement article was not saved ⚠.
- **Aviation:** Kosovo appears in the ECAA agreement through UNMIK (named in North Macedonia's drone rulebook, see `../mk/country-map.md`) ⚠; Kosovo's drone rules are its own categories (A2, A3, A4) `00170a14`, not a transposition of the EU drone regulations ⚠ (our reading).
- **KFOR and EULEX:** KFOR's regulation governs drone flights by police, defence and emergency services `00170a14`, and the CAA coordinates applications "me KFOR-in" `db7dcb6f`. EULEX has no drone role on a saved page ⚠.

## B. The accounts, per segment
### National bodies
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | Policia e Kosovës (Drejtorinë e Përgjithshme të Policisë), regional directorates (e.g. Severna Mitrovica, Prizren traffic unit) | Yes: buys its own drones | `596a52ec`, `b48beb47`, `23ba9661`, `f327a0d9` |
| Police drone unit | Njësia për Dronë dhe Antidronë | Inside the police | `c869e3e0` |
| Border police | Departamenti i Policisë Kufitare (director Fehmi Xhata) | Inside the police | `d2bbcd6b` |
| Police inspectorate | Inspektorati Policor i Kosovës (shared the US drones) | ⚠ | `596a52ec` |
| Emergency management and fire | Agjencia për Menaxhimin e Emergjencave (AME), "agjenci ekzekutive në kuadër të MPB-së"; Njësitë Profesionale të Zjarrfikjes (ministry staff); industrial and volunteer fire units | AME and the ministry | `62175a86` |
| Customs | Dogana e Kosovës (one officer trained as drone trainer) | ⚠ | `c869e3e0` |
| Forestry | Agjencia Pyjore e Kosovës (two donated drones) | ⚠ | `86ef2b1c` |
| Public companies | KMDK (landfills) | Yes: bought a drone | `f6e5a101` |
| Security force | Forca e Sigurisë së Kosovës (FSK): Turkish attack drones (military, not DFR) | Ministry of Defence | `04bad6d5` |
| Correctional service, ambulance, airports | Not reached ⚠ | ⚠ | |

### What counts as an account
- **Accounts now:** Kosovo Police (with the drone unit, border police and regional directorates) `c869e3e0`, `d2bbcd6b`; AME and the professional fire units `62175a86`; the 38 municipalities `9e698e6f`; Agjencia Pyjore `86ef2b1c`; Kosovo customs `c869e3e0`.
- **Accounts to qualify:** Shërbimi Korrektues, ambulance, Prishtina airport, KMDK and other public companies `f6e5a101` ⚠.
- **Not accounts (central buyer):** AQP `7453d979`; KFOR (a regulator of flights here, not a buyer) `00170a14`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police
1. **Own buys:** the police ran "FURNIZIM ME DRONA EMERGJENT EKSTREM" as a "Procedurë e negociuar pa publikim të njoftimit të kontratës", estimated 19,997.00 EUR, in three lots ("Dronë i mesëm me bateri shtese", "Dronë i vogël", "Dronë i vogël me bateri shtese"); award notice 19.08.2022 `b48beb47`. The winner and make are in the attached files, not in the saved text ⚠.
2. **Donations:** the US ambassador handed over seven drones for police and the inspectorate (11 Oct 2023) `596a52ec`; the UK embassy gave 16 tracking drones and two vehicles to the border police (12 Mar 2026) `d2bbcd6b`; a police union passed a donated drone to the North Mitrovica directorate (13 Oct 2026; donor and model not named) `23ba9661`.
3. **Training:** the drone unit's trainer course ran at the special units' camp "Vrella", near Prishtina airport `c869e3e0`.
4. **Who signs inside the police:** not on a saved page ⚠.

### Emergency management and fire (AME)
- The ministry founds the professional fire units; AME structures them; municipalities encourage volunteer fire associations and buy their equipment from the municipal budget ("sigurohen nga buxheti i komunës") (Ligji 04/L-049) `62175a86`.
- "Mjetet për financimin e veprimtarisë së rregullt të njësive profesionale të zjarrfikjes dhe shpëtimit, ndahen nga buxheti i Republikës së Kosovës"; AME draws up their budget plan `62175a86`.

### Municipalities
- The kuvendi i komunës adopts acts within its powers; the kryetari issues orders and decisions (art. 10 to 13) `ac240355`. Real drone chains: Rahovec's assembly tendered "Spërcatje me dronë për kulturat bujqësore" (estimate 50,000.00 EUR, May 2026) `5e0e62e0`; Prishtina bought a drone for its inspection directorate (8 Jul 2025, list entry only) `f70e3661`.

### National drone plans (C10)
- Police: a drone and counter-drone unit exists and is being trained `c869e3e0`; no dock or DFR plan found ⚠.
- AME: none found ⚠.

### Champions and where they speak (C11)
- Border police: "drejtori i Departamentit të Policisë Kufitare, Fehmi Xhata" signed the UK drone donation `d2bbcd6b`.
- Police leadership: "Drejtori i Policisë, Gazmend Hoxha" (2023) `596a52ec`.
- The drone unit's head is not named on a saved page ⚠.

## D. How the money flows
1. **Sources:** state budget for the police and fire units `62175a86`; municipal budgets for volunteer fire and municipal buys `62175a86`, `5e0e62e0`; donors (US, UK, Sweden and the EU through FAO) `596a52ec`, `d2bbcd6b`, `86ef2b1c`.
2. **Calendar:** not saved ⚠.
3. **Budget line:** not read ⚠.
4. **Grants and outside money:** the forest drones were "financuar nga Ambasada Suedeze në Prishtinë dhe nga Zyra e Bashkimit Evropian në Kosovë" and run by FAO `86ef2b1c`; the police drone trainer course came through "Projekti HAPE" `c869e3e0` (its funder is not on the saved page ⚠).
5. **Free or provider-funded models:** donor drones above; no vendor-funded dock found ⚠.
6. **Where published:** e-prokurimi notices `b48beb47`; municipal sites `5e0e62e0`, `f70e3661`; donor news `596a52ec`.

## E. Buying routes and money bands
1. **Law:** Ligji Nr. 04/L-042 për prokurimin publik (Gazeta Zyrtare Nr. 18, 19 Sep 2011) `7453d979`, amended by 04/L-237, 05/L-068 and 05/L-092 `5e0e62e0`.
2. **Minimal value:** "më e vogël se një mijë (1.000) Euro" (art. 19, point 4) `7453d979`.
3. **Small value:** from "një mijë (1.000) Euro, por më e vogël se dhjetë mijë (10.000) Euro" (art. 19.3) `7453d979`.
4. **Medium value:** supplies and services from 10,000 EUR to under "njëqind e njëzet e pesë mijë (125.000) Euro"; works from 10,000 EUR to under 500,000 EUR (art. 19, point 2) `7453d979`.
5. **Large value:** supplies and services from 125,000 EUR; works from "pesëqind mijë (500.000) Euro" (art. 19.1) `7453d979`. Whether the amendments changed these values was not checked ⚠.
6. **Central purchasing:** "Në bazë të këtij ligji në Ministrinë përkatëse për Financa themelohet Agjencia Qendrore e Prokurimit (“AQP”)" (art. 94) `7453d979`; Prishtina buys some items outside AQP's lists ("që nuk janë në AQP") `f70e3661`. No drone framework found ⚠.
7. **Negotiated procedure without notice:** used for the police drone lots `b48beb47`.
8. **Rental, drone-as-a-service, innovation procurement:** not found ⚠.
9. **Donations:** accepted by the police and the forest agency `596a52ec`, `86ef2b1c`; the rule on accepting gifts was not read ⚠.
10. **Changes in the last 24 months:** none to the procurement law found ⚠.
11. **Complaints:** "Organi Shqyrtues i Prokurimit" (OSHP), an "organ i pavarur shqyrtues" `7453d979`; its register not read ⚠.
12. **Regulator:** KRPP runs e-prokurimi ⚠ (its site did not save).

## F. Permissions to fly drones and docks
1. **State flights and KFOR:** "Agjencitë për zbatim të ligjit, mbrojtje, siguri të brendshme, si dhe shërbimet për shuarje të zjarreve, kërkim-shpëtim dhe shërbimet e njohura emergjente ... duhet ti referohen Rregullores së KFOR-it" `00170a14`. The KFOR regulation itself is not public on a saved page ⚠.
2. **Registration:** "Rregullore (AAC) Nr. 01/2026 kërkon që këto mjete ajrore duhet të regjistrohen në regjistrin e sistemeve të mjeteve ajrore pa pilot (SAP) dhe mund të operohen vetëm me aprovim paraprak" `00170a14`.
3. **Pilots:** owners or operators in categories A2, A3 and A4 must be at least 16 and pass a knowledge test (75% pass mark) `00170a14`.
4. **BVLOS and docks:** flights must stay "Mbani gjithmonë kontakt vizual (VLOS)" and under 120 m `00170a14`; no BVLOS route or dock rule found ⚠.
5. **Airspace:** applications go to the air navigation service on form AACK/DSF/GAT-FRM 26 ("Formularë aplikimi në KANS për operim me UAS") `00170a14`; the CAA asks for time for "koordinimin me KFOR-in" `db7dcb6f`.
6. **Camera and privacy:** not read ⚠.
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** the CAA (AAC Kosovë) `00170a14`.
9. **Public records:** none found ⚠.
10. **Dock permit time:** unknown ⚠; every application passes KFOR coordination `db7dcb6f`.
11. **Policy on Chinese drones (DJI): none found.**
    - A DJI Enterprise distributor sells to public companies (KMDK) `f6e5a101`.
    - The police's donated drones are from the US and the UK `596a52ec`, `d2bbcd6b`; the security force buys Turkish (Baykar) `04bad6d5`.
    - No law or decision on Chinese drones was found ⚠ (kuvendikosoves.org answered `403`). **So a DJI lead is possible**, but US and UK donor fleets and KFOR rules make a police DJI dock less likely ⚠ (our judgement).

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). Every rks-gov.net host (gzk, e-prokurimi, krpp, ame, caa, rahovec) gave no answer to plain curl from this laptop (`000`), so their robots.txt is unknown; their pages were saved through Firecrawl.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | gzk.rks-gov.net | Zyra e Kryeministrit ⚠ | Official gazette: laws, regulations | Free | No answer | Document pages per act (`ActDocumentDetail.aspx?ActID=`) | `7453d979`, `9e698e6f`, `62175a86` | Proof pages | None |
| 1 | Accounts | kosovopolice.com; ame.rks-gov.net | Kosovo Police; AME | Police news, AME news and laws | Free | kosovopolice `403` to curl; ame no answer | None | `c869e3e0`, `fcfd1290` | Newsroom feed ⚠ | None |
| 2 | Decisions | Municipal sites (rahovec.rks-gov.net); prishtinaonline.com | Komunat | Notices, decisions | Free | rahovec no answer; prishtinaonline no robots file | PDF | `5e0e62e0`, `f70e3661` | Saved search ⚠ | None |
| 3 | Tenders | e-prokurimi.rks-gov.net | KRPP | All notices with documents | Free | No answer | ⚠ | `b48beb47` | Tender connector ⚠ | ⚠ |
| 3 | Tenders | prokurimihapur.org; njoftimetenderi.com | Civil society; private | Contract data; notice copies | Free | prokurimihapur allows all; njoftimetenderi blocks account paths | ⚠ | buyer page thin (`4871be63`) | Lead only | None |
| 3 | Complaints | OSHP | OSHP | Review decisions | Free | not checked ⚠ | ⚠ | none | ⚠ | None |
| 6 | Permission | caa.rks-gov.net | AAC Kosovë | Drone rules, forms, FAQ | Free | No answer | Forms (docx) | `00170a14`, `db7dcb6f` | Proof pages | None |
| 8 | Parliament | kuvendikosoves.org | Kuvendi | Laws, questions | Free | `403` to curl | None | none | Manual | None |
| 10 | Donors | aa.com.tr; gegfm.com | Media | US and UK drone donations | Free | aa.com.tr blocks `/api/`; **gegfm.com forbids ClaudeBot, anthropic-ai, Claude-Web** | None | `596a52ec`, `d2bbcd6b` | Newsroom feed | None |
| 11 | News | kossev.info (Serbian); radiododona.com; syri.net; evropaelire.org; Google News | Media | Police and public company drone stories | Free | kossev and syri `403` to curl; radiododona WordPress default; evropaelire blocks comment and search paths | Google News RSS | `23ba9661`, `f6e5a101`, `86ef2b1c`, `04bad6d5` | Saved search; Google News | None |
| 12 | Dealers | GJEO-PROJEKT (Facebook, Instagram) | Company | DJI Dock 3 delivery, KMDK contract | Free | Social media, not fetched | None | `f6e5a101` | Lead only | None |
| 13 | Competitors | Baykar (Turkey, military) | Company | Security force drones | Free | not checked ⚠ | None | `04bad6d5` | Lead only | None |
| 14 | Job ads | not searched ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | not checked ⚠ | Wayback API | none used | Fallback in the collectors | None |

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Albanian (Kosovo usage) and Serbian (Latin script) pages.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Albanian (`sq`) or Serbian list and `XK` is not in `COUNTRY_LANGUAGE`, so Kosovo falls back to the English words. The app sorted every saved Kosovo drone page as noise or as maybe (the US donation `596a52ec`, the UK donation `d2bbcd6b`, the police drone award `b48beb47`). An Albanian list (shared with Albania) and a Serbian list are needed before Phase 1.

1. **Drone (sq):** dron, dronë, dronët, dronëve `c869e3e0`; drona ("FURNIZIM ME DRONA") `b48beb47`; "mjeteve ajrore pa pilot", SAP, UAS `00170a14`. **(sr):** dron, dronovi, dronovima `f327a0d9`, `23ba9661`.
2. **Dock:** no Kosovo page with dock words was saved ⚠ ("DJI Dock 3", "Drone-in-a-Box" seen only in GJEO-PROJEKT social posts).
3. **DFR:** none found ⚠.
4. **DJI as written:** none on a saved Kosovo page ⚠.
5. **Competitors:** Baykar, Skydagger `04bad6d5`.
6. **Agencies:** Policia e Kosovës `596a52ec`; Njësia për Dronë dhe Antidronë `c869e3e0`; Policisë Kufitare `d2bbcd6b`; Agjencia për Menaxhimin e Emergjencave, Njësitë Profesionale të Zjarrfikjes `62175a86`; Agjencia Pyjore `86ef2b1c`; komuna, kuvendi i komunës, kryetari `ac240355`; (sr) Kosovska policija, Regionalna direkcija policije `23ba9661`.
7. **Procurement:** "vlerë minimale", "vlerë të vogël", "vlerë të mesme", "vlerë të madhe", AQP, OSHP `7453d979`; "Procedurë e negociuar pa publikim", "Vlera e parashikuar", "Njoftim për dhënie të kontratës" `b48beb47`; "NJOFTIM PËR KONTRATË" `5e0e62e0`.
8. **Decision and budget:** kuvendi i komunës, "Rregullore komunale" `ac240355`; "buxheti i komunës" `62175a86`.
9. **Permission:** "aprovim paraprak", VLOS, "Rregullores së KFOR-it" `00170a14`.
10. **Counter-drone (keep apart, not DFR):** antidronë ("Antidronë") `c869e3e0`.
11. **Events:** none found ⚠.

Suggested lists (owner to approve): sq: dron, dronë, dronët, drona, "pa pilot", UAS, SAP; dock: "DJI Dock", "drone-in-a-box" ⚠; agency: policia, AME, zjarrfikës, komuna. sr: dron, dronovi, dronovima, "Kosovska policija".

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Kosovo Police | Drone and counter-drone unit; three drone lots bought 2022 (19,997.00 EUR estimate); traffic drones in Prizren (Oct 2026) | ⚠ make; no dock | Official (police, e-prokurimi) and press | `c869e3e0`, `b48beb47`, `f327a0d9` |
   | Kosovo Police and inspectorate | Seven US drones (2023) | US donor ⚠ make; no dock | Press | `596a52ec` |
   | Border police | 16 UK drones with tracking technology (2026) | ⚠ make; no dock | Press | `d2bbcd6b` |
   | Agjencia Pyjore | Two drones from Sweden and the EU via FAO (2023) | ⚠ make; no dock | Press | `86ef2b1c` |
   | KMDK | Inspection and mapping drone, 4,990 EUR, from GJEO-PROJEKT (2026) | DJI distributor; no dock | Press | `f6e5a101` |
   | Komuna Rahovec | Drone crop spraying service (2026) | Service, no dock | Official (municipality) | `5e0e62e0` |
   | FSK | "mijëra dronë" Skydagger from Baykar (Oct 2025) | Military, not DFR | Press | `04bad6d5` |

   **No DJI Dock or competitor dock at a public body was found** ⚠.
2. **DJI dealers:** GJEO-PROJEKT SH.P.K. (sold the KMDK drone `f6e5a101`; its claim to be the official DJI Enterprise distributor is only on social media ⚠).
3. **Competitors and dock networks:** none in public safety ⚠.
4. **Bodies, events, media:** HAPE project training `c869e3e0`.
5. **Parliament:** not searched ⚠.
6. **Price benchmarks:** KMDK drone 4,990 EUR `f6e5a101`; police drone lots 19,997.00 EUR estimate `b48beb47`; UK donation "153 mijë euro" for 16 drones and two vehicles `d2bbcd6b`. No dock price found ⚠.
7. **Dealer channel:** GJEO-PROJEKT won KMDK's three-bid procedure `f6e5a101`.

## J. Gaps and owner decisions
1. **KFOR's drone regulation** `00170a14`: police and emergency drones fly under it; get the regulation (KFOR or the CAA) before any dock pilot.
2. **Kosovo Police drone unit** `c869e3e0`: ask who leads it, which makes it flies, and whether a dock is planned; read the 2022 contract file (winner, make) `b48beb47`.
3. **GJEO-PROJEKT and the DJI Dock 3**: the first Kosovo dock is at a solar park (social posts only); ask whether a public body is next.
4. **e-prokurimi as a tender connector**: no answer from this laptop; Firecrawl worked. Add it?
5. **Approve Albanian and Serbian word lists** (block H) and `XK: "sq"`; today Kosovo drone pages sort as noise.
6. **Gaps (not reached):** the correctional service, ambulance, airport; the new fire protection law (08/L-261); camera and data protection rules; parliament; the budget calendar; signing limits; OSHP decisions; job ads; a dock price.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `4871be63` prokurimihapur.org buyer page for the police: the saved text has no contract data.
- `4789398a` 1kliklarg.com story on a draft procurement law: from 2015, out of date.
- Every XK page's text was checked against its address: no mix-up found.

## Full page ids
Every id in this file, in full (sorted):
```
00170a14-7c99-4b7a-918e-ebe757cb9e00 04bad6d5-66ad-4989-b5e2-212ca3d16a6f
13a08ced-dd52-45ba-ab70-6f3f3706bc25 23ba9661-5696-40b5-a0b1-0e9b7456f505
30c6ba8e-391b-48fc-8275-e0e580f3bcb5 4789398a-59cb-478d-83b9-078e4d239d93
4871be63-3b79-48fa-ac83-f31d2e6f4a1e 596a52ec-8bd2-4410-b20f-480c3993db1b
5e0e62e0-ccea-48d3-b30a-fb5a573fa2a4 62175a86-377c-466a-8f2f-a51badb87ead
7453d979-68b3-4591-8542-a5a22006f364 86ef2b1c-7e82-4037-94a8-540324395703
9e698e6f-f000-4238-8e1e-57ba3fc39682 ac240355-a97f-43fd-b5ae-8fc1fc5e7c1f
b48beb47-1dcb-4ed7-87b3-76438de74082 c869e3e0-54a1-461c-9d55-733c3eeef99a
d2bbcd6b-8f32-406a-b229-e276f1759ef0 db7dcb6f-0da6-4a72-8f09-c93be82bb896
f327a0d9-dd10-4421-a7d3-f66fc6f7d40c f426ff67-873e-4572-b444-f1e43a7cc848
f6e5a101-fc02-48b3-87c4-539e121d23f8 f70e3661-3494-43a2-8817-15e616843145
fcfd1290-630c-4ea9-8928-35faf136cc4e
```
