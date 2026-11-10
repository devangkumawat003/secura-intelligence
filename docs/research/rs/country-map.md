# Serbia: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show RS <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words, in the script the page uses (Serbian official pages are mostly Cyrillic, news mostly Latin); "..." joins two parts of one passage.

Amounts are Serbian dinars (RSD, "dinara", "din."). Serbian pages write thousands with dots and decimals with a comma (1.258.175,00 RSD); this file writes 1,258,175 RSD. VAT (PDV, 20% ⚠ rate not on a saved page) is stated only where the page states it. The official law portal (pravno-informacioni-sistem.rs) is a script page that returns no text to plain fetches, so laws are cited from the texts the Narodna skupština (parliament) publishes as adopted (parlament.gov.rs PDFs) and the regulator's own PDFs; consolidated texts on lexarhiva.rs and paragraf.rs (private publishers) are leads, marked as such.

## Summary
- **No police, fire or rescue dock is in use in Serbia, and DJI docks are on sale from local dealers.** DronX lists the DJI Dock 3 at 1,258,175 RSD ("Sve cene su iskazane bez obračunatog PDV-a") `4333505e`; Aviteh RS lists "DJI Dock 2", "DJI Dock 2 and Matrice 3TD Bundle" and "DJI Matrice 4TD" `117b647f`. A Serbian drone news site says dock flights are "letovi van vidnog polja" that need extra approvals from the civil aviation directorate `2fbc0cad`. No public body is known to own a dock ⚠.
- **The police fly DJI, and Serbia has no policy against Chinese drones; the state even buys Chinese military drones.** BIRN: "Najčešće se u nabavkama pominju kineski DJI dronovi" for the MUP, and the Žandarmerija flies "DJI Mavic Pro i Mavic 2 Pro Zoom" (2023) `72c1eba2`; Tango Six: "MUP takođe koristi DJI dronove", "Mavic 3 Enterprise i Matrice Enterprise" `1c168b69`. The army bought six armed CH-92A drones from China (2020); their price was kept secret, and customs data show aircraft imports from China of "19,3 miliona američkih dolara" in 2020 `8b697d84`, `f23c0517`. That is military, not DFR.
- **Police, fire and customs drones sit outside the civil drone rule.** The DCV drone rule (Pravilnik o bespilotnim vazduhoplovima, in force from 15 Feb 2020) does not apply to drones "који се користе за оперативне потребе органа надлежних за послове одбране, унутрашњих послова и царине" `9ef3aebf`. The amended air law gives the interior ministry its own drone flight rules for the MUP and the BIA (čl. 10d) `cca37b6f`, `3df88ae4`. Fire and civil protection are part of the MUP (Sektor za vanredne situacije) `989dd5ef`, `03ca108c`.
- **One national buyer for police and fire: the MUP.** Serbia has 27 police administrations (26 plus Belgrade) on the MUP's own list `36c45b93`, and the Sektor za vanredne situacije runs the fire and rescue units ("њих 3.280 је спремно") `03ca108c`. Traffic police have flown drones on roads since an August start, with "više od 200 prekršaja" seen `c8f0971b`, `3aa2b21b`. City fire units get drones through EU cross-border projects (Leskovac, IPA Serbia and Bulgaria) `857d90ff`, `c35a94cd`.
- **Money bands:** the procurement law (Zakon o javnim nabavkama, 2019, applied since 1 Jul 2020) does not apply to goods and services below 1,000,000 RSD or works below 3,000,000 RSD `6ace0c9f`, `5ea28300`, `52f68b4d`. EU thresholds in dinars from 1 Jan 2026: 16,409,778 RSD (state bodies) and 25,317,943 RSD (provincial and local bodies) `44b6516f`, `b6413f21`. A DJI Dock 3 at 1,258,175 RSD without VAT is above the floor, so it needs a procedure on the Portal javnih nabavki `4333505e`, `100d8b17`.
- **Recommendation: treat Serbia as a long-cycle, central MUP market.** The MUP already flies DJI for traffic, border and rescue work `72c1eba2`, `1c168b69`, `c8f0971b`, buys outside the civil drone rule `9ef3aebf`, and BIRN found almost no drone purchases on the procurement portal `72c1eba2`. Start with the Sektor za vanredne situacije and city fire units through EU-funded projects `857d90ff`, `c35a94cd`, and the DJI dealers who sell docks (DronX, Aviteh) `4333505e`, `117b647f`. There is no Confirmed DJI dock lead in Serbia today ⚠.

## A. Country basics
### A1. Languages
- Serbian is the language of every saved official page, in Cyrillic (MUP, DCV, parliament laws) `36c45b93`, `9ef3aebf`, `6ace0c9f` and in Latin (ministry sites, news) `7b48d5ec`, `72c1eba2`. Minority languages in official use (Hungarian, Slovak and others in Vojvodina) were not checked ⚠.
- For search: Serbian in both scripts ⚠ (our judgement).

### A2. Levels of government
| Level | Serbian word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | Republika Srbija, ministarstva, uprave | 1 | Yes: MUP (police, fire, civil protection), Uprava carina, Ministarstvo pravde | `36c45b93`, `03ca108c`, `a639f4c2` |
| Province | Autonomna pokrajina (Vojvodina) | 1 ⚠ | Yes: "organi autonomne pokrajine" are a buyer class in the EU threshold table | `44b6516f` |
| Towns and municipalities | jedinice lokalne samouprave: opštine and gradovi | "174 jedinica lokalne samouprave" | Yes; the local system is "jednostepen" | `7b48d5ec` |

- The ministry count of 174 includes units the state counts in Kosovo ⚠ (our reading; the page does not say).

### A3. Reforms in the last 5 years (since Nov 2021)
- Air law amended to bring in open, specific and certified drone categories ("otvorenoj, posebnoj ili sertifikovanoj kategoriji") and the MUP's own drone flight rules (čl. 10d) `cca37b6f`; the consolidated text on lexarhiva.rs carries čl. 10d `3df88ae4`. The gazette number and date of the amendment are not on a saved page ⚠.
- Procurement: the 2019 law was amended by Sl. glasnik 92/23 ("бр. 91/19 и 92/23") `b6413f21`; the article on thresholds stayed the same in the consolidated text (lexarhiva.rs) `52f68b4d`.
- Central purchasing: a new decree, "Uredbom o organizaciji i načinu obavljanja poslova centralizovanih javnih nabavki na republičkom nivou („Službeni glasnik RS“, broj 25/23)" `0023370f`.
- Biometric police surveillance: a 2021 draft law to allow it "nacrt povučen posle kritika javnosti" (BIRN) `72c1eba2`.

### A4. EU, EEA or neither, and which EU rules apply
- **Neither.** Serbia is a candidate: "1. mart 2012. - Evropski savet doneo je odluku da Srbiji dodeli status kandidata"; negotiations started "21. januar 2014" `6f5eb862`.
- **Stabilisation and Association Agreement (SSP):** "1. septembar 2013. SSP stupa na snagu" `6f5eb862`. The SAA's procurement article was not read ⚠.
- **Procurement chapter:** Chapter 5 (Javne nabavke) is part of Cluster 1; "Poglavlje je otvoreno 2016. godine"; the MUP sits in the negotiating group `879642e0`. The 2019 law sets national thresholds and publishes EU thresholds in dinars; "Од дана приступања Републике Србије Европској унији" the Commission sets them `6ace0c9f`.
- **TED is not the main notice board.** Serbian notices run on the Portal javnih nabavki (Канцеларија за јавне набавке) `100d8b17`. The law says notices at or above the EU thresholds are also published "у Службеном листу Европске уније" `6ace0c9f`, but TED's drone-type CPV codes for Serbia return only notices placed by the European Commission "on behalf of and for the account of Serbia" (police equipment 2023 to 2024; IPA forest fire monitoring 2018) `182b9589`, `bb891786`, `e24679f5`.
- **Aviation:** Serbia is not in the EU but "има статус посматрача у EASA-и на основу Мултилатералног споразума са ЕУ о успостављању заједничког европског ваздухопловног подручја (ECAA споразум)" and works with EASA "на основу Радних аранжмана" `1ce941e8`. A working arrangement on ramp inspections was signed in Cologne on 7 June 2024 (Tango Six) `25e8a2bf`.
- **Energy Community:** Serbia is a contracting party ⚠ (the saved Energy Community page holds only Serbia's statistics) `259601d2`.

## B. The accounts, per segment
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | MUP (Direkcija policije ⚠); 27 police administrations: "Policijska uprava za grad Beograd" and 26 others (Bor, Čačak, Jagodina, Kikinda, Kragujevac, Kraljevo, Kruševac, Leskovac, Niš, Novi Pazar, Novi Sad, Pančevo, Pirot, Požarevac, Prijepolje, Prokuplje, Smederevo, Sombor, Sremska Mitrovica, Subotica, Šabac, Užice, Valjevo, Vranje, Zaječar, Zrenjanin) | MUP buys ⚠ (no PU tender seen) | `36c45b93` |
| Police special units | Žandarmerija; SAJ | Inside MUP | `72c1eba2` |
| Border police | granična policija (works with traffic police on drone controls) | Inside MUP | `3aa2b21b` |
| Fire, rescue, civil protection | MUP Sektor za vanredne situacije: "Управа за превентивну заштиту", "Управа за ватрогасне и спасилачке јединице", "Управа за управљање ризиком и цивилну заштиту"; regional units such as the Uprava za vanredne situacije Novi Sad and Kragujevac | Inside MUP | `989dd5ef`, `857d90ff` |
| Town fire units | Vatrogasno-spasilačka jedinica (e.g. Leskovac, part of the MUP's Odeljenje za vanredne situacije; the town helps fund equipment) | MUP; towns co-fund ⚠ | `c35a94cd` |
| Mountain rescue | Gorska služba spasavanja Srbije (GSS), stations such as Novi Sad, Kopaonik, Stara planina, Zlatibor | Yes ⚠ (association) | `f6e9248c` |
| Customs | Uprava carina | Yes ⚠ | `dd48e7de`, `f23c0517` |
| Prisons | Uprava za izvršenje krivičnih sankcija (Ministry of Justice), with its own "Plan javnih nabavki" | Yes | `a639f4c2` |
| Army (not DFR) | Vojska Srbije, Ministarstvo odbrane | Yes | `1c168b69`, `f23c0517` |
| Ambulance, coast guard, ports, airports, forestry | Not read ⚠ | ⚠ | |
| Municipalities | 174 local units; BIRN names towns that bought drones (Raška, Čačak, Apatin, Čajetina, Paraćin, Grocka, Lazarevac, Kovin, Merošina, Mali Zvornik, Zaječar) and companies (JP Srbijašume, Vode Vojvodine, EPS) | Yes | `7b48d5ec`, `72c1eba2` |

### What counts as an account
- **Accounts now:** MUP as one buyer, with the 27 police administrations and the Sektor za vanredne situacije as units `36c45b93`, `989dd5ef`; Uprava carina `dd48e7de`; Uprava za izvršenje krivičnih sankcija `a639f4c2`; GSS `f6e9248c`; the towns that already bought drones `72c1eba2`.
- **Accounts to qualify:** Grad Beograd, Novi Sad and the Vojvodina provincial bodies ⚠; JP Srbijašume `72c1eba2`.
- **Not accounts (central buyer):** Uprava za zajedničke poslove republičkih organa (UZZPRO) `0023370f`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police, fire and civil protection (MUP)
1. Need and plan: drones are used "u misijama spasavanja, za nadzor granica i ilegalnih migracija, praćenje požara" (BIRN) `72c1eba2`; traffic police show them to the minister (Makiš training centre) `c8f0971b`.
2. Buying: "Podataka o kupovini dronova i prateće opreme za MUP Srbije gotovo da nema na portalu javnih nabavki"; BIRN found DJI in maintenance buys, plus "Yuneec Typhoon Q500" and Romanian "Hirrus" drones; a Yuneec was "doniran" to the traffic police `72c1eba2`. Who signs inside the MUP and at what amount: not on a saved page ⚠.
3. EU money: the European Commission bought "Police equipment" for Serbia in 2023 and 2024 (titles only on the saved notices) `182b9589`, `972c33e2`, `9a7bad32`, `bb891786` ⚠ (contents not on the saved pages).
4. Fire units: Leskovac's unit got a "profesionalni dron koji služi za nadgledanje terena i uočavanje požara" `c35a94cd`; a drone blog says it came "kroz IPA projekat Srbije i Bugarske" `857d90ff`.

### Towns
- Towns buy their own drones; BIRN lists eleven towns and several public companies that did not register them with the DCV `72c1eba2`. The decision chain inside a town (mayor, council) was not read ⚠.

### Budget and calendar
- State: the government adopts the draft budget law and sends it to parliament by "1. novembar"; parliament passes it by "15. decembar" (Zakon o budžetskom sistemu, čl. 31, as given by parliament) `d7d01b5d`. The local budget calendar was not read ⚠.

### National drone plans (C10)
- Police: traffic drones on roads; "Iz Ministarstva su najavili da će kontrole saobraćaja korišćenjem dronova biti nastavljene" `3aa2b21b`. No police dock or DFR plan found ⚠.
- Army: "Matrice 350 RTK" and "DJI Mini 3 PRO" in service (Tango Six, 2023) `1c168b69`.

### Champions and where they speak (C11)
- "Zamenik komandanta bataljona Saša Jovanović" (Leskovac fire unit) on the new drone `c35a94cd`.
- The interior minister presented traffic drones at the "Nastavnom centru "Makiš"" `c8f0971b`.
- No drone lead title in the MUP is public ⚠.

## D. How the money flows
1. **Sources:** state budget for the MUP ⚠ (budget lines not read); EU funds through the Commission (TED notices) `182b9589`, `e24679f5`; IPA cross-border projects (Serbia and Bulgaria) `857d90ff`; donations (Yuneec to traffic police) `72c1eba2`; a Leskovac tanker bought "uz pomoć Ministarstva unutrašnjih poslova" `c35a94cd`.
2. **Calendar:** state budget to parliament by 1 Nov, adopted by 15 Dec `d7d01b5d`.
3. **Budget line:** not read ⚠.
4. **Grants:** IPA (EU pre-accession money): forest fire monitoring and suppression in Western Serbia (2018, title only) `e24679f5`, `b0315eac`; IPA Serbia and Bulgaria (Leskovac) `857d90ff`.
5. **Free or provider-funded models:** donations only `72c1eba2`. No vendor-funded dock found ⚠.
6. **Where published:** Portal javnih nabavki (plans, notices, decisions) `100d8b17`; TED for EU-run buys `182b9589`; buyers' own sites (plans of the prisons office) `a639f4c2`.

## E. Buying routes and money bands
1. **Law:** Zakon o javnim nabavkama ("Службени гласник РС", бр. 91/19 и 92/23) `b6413f21`; adopted text `6ace0c9f`; applied from 1 Jul 2020 ("01. jula počela primena novog Zakona o javnim nabavkama") `5ea28300`.
2. **Below the law (čl. 27):** goods, services and design contests "чија је процењена вредност мања од 1.000.000 динара и набавку радова чија је процењена вредност мања од 3.000.000 динара"; below the floor "примењују се начела овог закона" `6ace0c9f`. Same wording in the consolidated text `52f68b4d`. Before 2020 the floor was 500,000 RSD ("prethodni prag je bio 500,000 dinara") `5ea28300`. Buyers' own rules for buys below the floor (e.g. three quotes) were not saved ⚠.
3. **Bands above it:** national procedures from 1,000,000 RSD `6ace0c9f`; EU thresholds in dinars from 1 Jan 2026 for two years: goods and services 16,409,778 RSD (state bodies), 25,317,943 RSD (province, local units and legal persons), works 633,417,431 RSD; sector buyers 50,635,886 RSD (goods and services) `44b6516f`, `b6413f21`.
4. **Utilities and defence:** sector buyers ("СЕКТОРСКИ НАРУЧИОЦИ") have their own thresholds `44b6516f`; defence and security buys have special exemptions ("Посебни изузеци у области одбране и безбедности") `6ace0c9f`; military goods 51,925,226 RSD `44b6516f`.
5. **Frameworks and central purchasing:** UZZPRO runs central buys for state bodies under the 2023 decree, with framework agreements ("okvirne sporazume") in its IS CJN system; its 2026 and 2027 lists of goods were not read ⚠ `0023370f`. No drone framework found ⚠.
6. **Joint buying:** not read ⚠.
7. **Rental and drone-as-a-service:** not found ⚠.
8. **Innovation procurement:** not found ⚠.
9. **Donations:** a drone donated to the traffic police (BIRN) `72c1eba2`.
10. **Urgency:** not read ⚠.
11. **Changes in the last 24 months:** new EU threshold values from 1 Jan 2026 (Sl. glasnik 118/2025) `b6413f21`.
12. **Complaints:** the "Републичке комисије за заштиту права у поступцима јавних набавки" (complaints commission); from 1 Nov 2026 buyers no longer send it paper files when they are on the Portal `100d8b17`. Its register was not read ⚠.

## F. Permissions to fly drones and docks
1. **State drones:** the 2020 drone rule does not apply to drones "који се користе за оперативне потребе органа надлежних за послове одбране, унутрашњих послова и царине" `9ef3aebf`. The amended air law: "Ministarstvo nadležno za unutrašnje poslove propisuje pravila letenja bespilotnih vazduhoplova ... koji se koriste za potrebe tog ministarstva i Bezbednosno-informativne agencije" `cca37b6f`, `3df88ae4`. Whether the MUP has issued that rule: not found ⚠. BIRN: the civil rule's limits "ne važe za MUP" `72c1eba2`.
2. **Registration:** civil drones must be registered with the DCV; BIRN found towns that bought drones "a iste nisu navedene u registru bespilotnih letelica" `72c1eba2`.
3. **Operator approval and training:** the 2020 rule sorts drones into categories 1 to 4 by mass and sets "рејон" (flight areas) `9ef3aebf`; the amended law adds an "operativno odobrenje" for the specific category and a light UAS operator certificate (LUC) `cca37b6f`.
4. **BVLOS and docks:** the 2020 rule allows flights only with the drone "у видном пољу оператера" `9ef3aebf`. The amended law allows the specific category with an operational approval `cca37b6f`. No rule names docks ⚠. BIRN: for police, flying beyond the pilot's sight "u Srbiji ovo polje nije pravno regulisano" `72c1eba2`. A drone news site: dock flights "traže poseban tretman kod Direktorata civilnog vazduhoplovstva" `2fbc0cad`.
5. **Airspace:** flights in a "условно забрањеној зони" need DCV approval after positive opinions of the defence and interior ministries `9ef3aebf`; the amended law requires a flight report in a mobile app ("prijavu leta unošenjem zahtevanih podataka u mobilnu aplikaciju") `cca37b6f`.
6. **Camera and privacy:** police filming of public places falls under the Zakon o policiji (čl. 52) and the 2020 "Pravilnikom o načinu snimanja na javnom mestu"; biometric surveillance is not allowed (BIRN) `72c1eba2`. The data protection commissioner (Poverenik) was not read ⚠.
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** DCV approvals under the 2020 rule and the amended law `9ef3aebf`, `cca37b6f`; drone imports may need licences for dual-use or military goods (Uprava carina) `dd48e7de`.
9. **Public records:** the DCV drone register (not public on a saved page ⚠) `72c1eba2`; Portal javnih nabavki `100d8b17`.
10. **Dock permit time:** unknown ⚠.
11. **Policy on Chinese drones (DJI): none found.**
    - MUP: "Najčešće se u nabavkama pominju kineski DJI dronovi" and BIRN lists "DJI Matrice 200, 300 serije dronova, koje MUP poseduje" `72c1eba2`; Tango Six: "MUP takođe koristi DJI dronove" `1c168b69`.
    - Critics only: BIRN quotes a local expert that DJI sends data to "centralne DJI servere" and cites German researchers who found "16 ranjivosti" `72c1eba2`. No law, guidance or ban follows from this ⚠.
    - State military buys from China: "Srbija kupila šest novih bespilotnih letelica od Kine" (2020) `8b697d84`; the CH-92A maker is CASC, "kompaniji u državnom vlasništvu", and "Srbija je prva država u Evropi koja je uvezla kinesku avijacijsku opremu" `f23c0517`. Military, kept apart from DFR.
    - **So a DJI lead is possible in Serbia today.**

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Laws | pravno-informacioni-sistem.rs | Službeni glasnik | Official laws (ELI) | Free | Allows `/eli/rep/*` | ELI addresses; script page, no text to curl | none | Proof pages via Firecrawl ⚠ | None |
| 1 | Laws | parlament.gov.rs (adopted laws, PDFs) | Narodna skupština | Laws as adopted, bills | Free | Blocks some `.txt` and contact files only | PDF | `6ace0c9f`, `cca37b6f` | Proof pages | None |
| 1 | Laws | lexarhiva.rs; paragraf.rs | Private | Consolidated texts | Free (some paid) | lexarhiva: no group for `*`; paragraf blocks `/pdf/` and archives | None | `3df88ae4`, `44b6516f` | Lead only | None |
| 1 | Accounts | mup.gov.rs; prezentacije.mup.gov.rs/svs | MUP | Police administrations, SVS structure | Free | **mup.gov.rs forbids ClaudeBot, Claude-SearchBot, Claude-User**; prezentacije: no answer | PDF lists | `36c45b93`, `989dd5ef` | Universe import | None |
| 1 | Accounts | mduls.gov.rs | Ministry of State Administration and Local Self-Government | Local units | Free | WordPress default | Analytics service | `7b48d5ec` | Universe import | None |
| 3 | Tenders | jnportal.ujn.gov.rs (Portal javnih nabavki) | Kancelarija za javne nabavke | All notices, plans, decisions | Free; buyer login | `Allow: /$`, `Disallow: /` (home page only) | Not checked ⚠ | none read | Tender connector ⚠ | ⚠ |
| 3 | Tenders | TED, buyer country SRB | EU Publications Office | EU-run buys for Serbia | Free | Blocks dashboard, login, `/web/`, `/documents/` | Search API | `182b9589`, `e24679f5` | Tender connector | None |
| 3 | Frameworks | uzzpro.gov.rs | UZZPRO | Central framework agreements | Free; IS CJN login | No group for `*` | IS CJN | `0023370f` (no drones) | Saved search | ⚠ |
| 3 | Rules | ujn.gov.rs | Канцеларија за јавне набавке | Thresholds, guidance | Free | No group for `*` | None | `b6413f21` | Proof pages | None |
| 4 | Budget | parlament.gov.rs | Narodna skupština | Budget calendar, budget laws | Free | As above | PDF | `d7d01b5d` | Proof pages | None |
| 5 | Grants | TED (IPA); mei.gov.rs | EU; Ministry for European Integration | IPA projects | Free | mei blocks `/upload/` | None | `e24679f5`, `6f5eb862` | Saved search ⚠ | None |
| 6 | Permission | cad.gov.rs | Директорат цивилног ваздухопловства | Drone rule, EASA ties | Free | Allows all | PDF | `9ef3aebf`, `1ce941e8` | Proof pages | None |
| 7 | Privacy | Poverenik (poverenik.rs) | Commissioner | Data protection | Free | not checked ⚠ | ⚠ | none | ⚠ | ⚠ |
| 8 | Parliament | parlament.gov.rs (poslanička pitanja) | Narodna skupština | Monthly question days | Free | As above | None | `372ff579` (no drone item read) | Saved search ⚠ | None |
| 10 | Associations | gss.rs | GSS Srbije | Rescue news | Free | WordPress default | None | `f6e9248c` | Newsroom feed ⚠ | None |
| 11 | News | birn.rs; tangosix.rs; euronews.rs; ozon.rs; slobodnaevropa.org; novanasarec.org.rs; Google News | Media | Police, army, fire drone stories | Free | birn: default; **tangosix.rs forbids ClaudeBot, anthropic-ai, Claude-Web, Claude-User**; euronews allows all; RFE blocks embeds and search; **Google News forbids anthropic-ai, ClaudeBot, Claude-Web** | Google News RSS | `72c1eba2`, `1c168b69`, `c8f0971b` | Saved search; Google News | None |
| 12 | Dealers | dronx.rs; aviteh.rs; dronovi.rs; dronvesti.rs | Companies | DJI Dock offers and prices | Free | dronx allows all; **aviteh.rs forbids ClaudeBot, anthropic-ai, Claude-Web**; dronovi and dronvesti default | None | `4333505e`, `117b647f`, `2fbc0cad` | Lead only | None |
| 13 | Competitors | none seen in public safety ⚠ | | | | | | none | ⚠ | |
| 14 | Job ads | not searched ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies | Free | not checked ⚠ | Wayback API | none used | Fallback | None |

Other hosts: carina.rs has no robots file (`404`); mpravde.gov.rs gave no answer.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Serbian pages only, Latin and Cyrillic.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Serbian list and `RS` is not in `COUNTRY_LANGUAGE`, so Serbia falls back to the English words. Serbian pages write dron, dronovi, bespilotna letelica, беспилотни ваздухоплов; English drone matches none of them, so the app sorted almost every saved Serbian drone page as noise (e.g. BIRN `72c1eba2`, the MUP traffic story `c8f0971b`). The Croatian list (`hr`) shares dron and dronovi but not letelica or vazduhoplov. A Serbian list in both scripts is needed before Phase 1.

1. **Drone:** dron, dronovi, dronova, dronove `72c1eba2`; bespilotne letelice `8b697d84`; bespilotnih letelica `72c1eba2`; беспилотни ваздухоплов `9ef3aebf`; bespilotni vazduhoplov, sistem bespilotnog vazduhoplova, daljinski pilot `cca37b6f`; kvadkopter `1c168b69`.
2. **Dock:** "DJI Dock 3" `4333505e`; "autonomna stanica za dronove" `4333505e`; "dock stanica", "drone-in-a-box", "Dron u kutiji" `2fbc0cad`. ⚠ Not seen on an official page.
3. **DFR:** no Serbian phrase found ⚠. Closest: "brz izlazak drona na lokaciju dok ekipa još stiže" (dealer news) `2fbc0cad`.
4. **DJI as written:** "DJI Mavic Pro i Mavic 2 Pro Zoom", "DJI Matrice 300", "DJI Avata" `72c1eba2`; "Mavic 3 Enterprise", "Matrice 350 RTK" `1c168b69`; "DJI Matrice 4TD", "DJI Dock 2 and Matrice 3TD Bundle" `117b647f`; "Matrice 4D ili Matrice 4TD" `4333505e`.
5. **Competitors and other makers:** Skydio (X10 dock, news only) `2fbc0cad`; Yuneec Typhoon Q500, Hirrus (AFT, Romania) `72c1eba2`; PR-DC (domestic) `72c1eba2`. ⚠ No dock competitor active in public safety seen.
6. **Agencies:** Ministarstvo unutrašnjih poslova `c35a94cd`; policijska uprava `36c45b93`; Žandarmerija, saobraćajna policija `72c1eba2`; granična policija `3aa2b21b`; Сектор за ванредне ситуације, ватрогасно-спасилачке јединице, цивилна заштита `03ca108c`, `989dd5ef`; Vatrogasno-spasilačka jedinica `c35a94cd`; Uprava za vanredne situacije `857d90ff`; Горска служба спасавања `f6e9248c`; Uprava za izvršenje krivičnih sankcija `a639f4c2`; Управа царина `dd48e7de`; jedinica lokalne samouprave, opština, grad `7b48d5ec`.
7. **Procurement:** javne nabavke, okvirni sporazum `0023370f`; Portal javnih nabavki `100d8b17`; процењена вредност, европски прагови, наручилац `6ace0c9f`; sektorski naručioci `44b6516f`; plan javnih nabavki `a639f4c2`.
8. **Decision and budget:** Zakon o budžetu, budžetski ciklus `d7d01b5d`; finansijski plan `a639f4c2`.
9. **Permission:** operativno odobrenje, otvorenoj, posebnoj ili sertifikovanoj kategoriji `cca37b6f`; одобрење Директората, видном пољу `9ef3aebf`; registar bespilotnih letelica `72c1eba2`.
10. **Counter-drone (keep apart, not DFR):** anti-dron sistemi (army article title, not saved) ⚠.
11. **Events:** not seen on a saved page ⚠.

Suggested Serbian list (owner to approve): drone: dron, dronovi, dronova, "bespilotna letelica", "bespilotne letelice", "bespilotni vazduhoplov", "беспилотни ваздухоплов", "беспилотне летелице", дрон, дронови ⚠ (Cyrillic дрон not yet seen on a saved page); dock: "DJI Dock", "dock stanica", "autonomna stanica"; agency: policija, MUP, "Sektor za vanredne situacije", "vatrogasno-spasilačka jedinica", "Gorska služba spasavanja".

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | MUP (police, Žandarmerija, SAJ) | DJI Mavic Pro, Mavic 2 Pro Zoom, Matrice 200/300, Avata; Yuneec Typhoon Q500; Hirrus | DJI, no dock | News (BIRN, 2023) | `72c1eba2` |
   | MUP | Mavic 3 Enterprise and Matrice Enterprise | DJI, no dock | News (Tango Six, 2023) | `1c168b69` |
   | MUP traffic police | Drones on roads since an August start, 200+ offences; Prijepolje with border police, 15 overtakings | Maker not public; no dock | News quoting MUP | `c8f0971b`, `3aa2b21b` |
   | Sektor za vanredne situacije (Kragujevac, Novi Sad) | Thermal drones at night fires (Aug 2026) | ⚠ make; no dock | Dealer blog | `857d90ff` |
   | Leskovac fire unit | "profesionalni dron" for fire watch | ⚠ make; no dock | Local news | `c35a94cd` |
   | Towns (Raška, Čačak, Lazarevac and others) | Drones bought, some unregistered | Lazarevac: thermal drone linked to a Dahua server | News (BIRN) | `72c1eba2` |
   | Vojska Srbije (army, not DFR) | CH-92A (six, China); Matrice 350 RTK; DJI Mini 3 PRO | No dock | News | `8b697d84`, `1c168b69` |

   **No DJI Dock or competitor dock in service at a public body was found** ⚠.
2. **DJI dealers:** DronX ("DJI Enterprise Srbija"; DJI Dock 3 at 1,258,175 RSD without VAT) `4333505e`; Aviteh RS (Dock 2 on request; Matrice 4TD) `117b647f`; Lomingo (dock news and training) `2fbc0cad`. None is linked to a public contract on a saved page ⚠.
3. **Competitors and dock networks:** none active in Serbian public safety ⚠. Skydio's dock appears only in dealer news `2fbc0cad`.
4. **Bodies, events, media:** BIRN (police drone oversight) `72c1eba2`; Tango Six (military aviation) `1c168b69`; GSS `f6e9248c`. Events not found ⚠.
5. **Parliament:** monthly question days `372ff579`; no drone question read ⚠.
6. **Price benchmarks:** DJI Dock 3, 1,258,175 RSD without VAT (DronX) `4333505e`; DJI Matrice 4TD with RC Plus 2, two prices shown, 1,076,874 RSD and 897,395 RSD (the second is the first divided by 1.2, so likely without 20% VAT ⚠) `117b647f`; CH-92A (army) "19,3 miliona američkih dolara" of aircraft imports from China in 2020 `f23c0517`. No dock purchase by a public body found ⚠.
7. **Dealer channel:** not found for public bodies ⚠.

## J. Gaps and owner decisions
1. **MUP drone buying:** BIRN found almost no MUP drone purchases on the portal `72c1eba2`. Ask through an information request (zahtev za pristup informacijama od javnog značaja) for the MUP's drone fleet and buys? ⚠
2. **The MUP's own drone flight rule** (čl. 10d) `cca37b6f`: find whether it exists; it decides how a police or fire dock would fly.
3. **Portal javnih nabavki** (jnportal.ujn.gov.rs): its robots.txt allows only the home page (recorded only); add it as a Serbian tender connector? `100d8b17`
4. **pravno-informacioni-sistem.rs** returns no text to plain fetches: allow Firecrawl for official consolidated laws?
5. **Approve a Serbian word list** (block H) in both scripts and `RS: "sr"`; today Serbian drone pages sort as noise.
6. **Gaps (not reached):** ambulance, ports, airports, forestry; the SAA procurement article; the MUP budget lines and signing limits; buyers' own rules below 1,000,000 RSD; the local budget calendar; UZZPRO's lists for 2026 and 2027; the Poverenik; the DCV drone register; parliament questions on drones; job ads; events.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `f0eadafb` DCV news on the 2018 air law amendment (not the drone amendment).
- `972c33e2`, `9a7bad32` cited only as titles; `b0315eac` as a title.
- Every RS page's text was checked against its address: no mix-up found.

## Full page ids
Every id in this file, in full (sorted):
```
0023370f-6f97-40c7-84a6-e8ca0a4f8595 03ca108c-c8db-4730-a744-5a084a6d371e
100d8b17-4118-489b-993c-a6de9db9ec20 117b647f-08cd-455c-85fc-cdcdf189ca8a
182b9589-871a-4806-a335-41c2bcfb540c 1c168b69-05e0-4e9a-bb6d-647903ef2ce9
1ce941e8-40f4-47d3-beac-010b3ff10b1d 259601d2-498e-4e5a-984f-39245801c9dd
25e8a2bf-585b-4114-aa37-c30e821fbdca 2fbc0cad-ba71-4c2a-9318-0e653de5a355
36c45b93-9754-438b-a336-946af013ffae 372ff579-05ae-41e7-8cc9-d22fc9bcaed7
3aa2b21b-7ae2-4888-a16f-8c6a808808b1 3df88ae4-597e-46d1-b036-90de289f5371
4333505e-2d72-4a65-919f-8aa8a8ef6e58 44b6516f-fade-42da-997e-adb8d90bc188
52f68b4d-da4d-4923-a8df-94308e57205e 5ea28300-2ab7-40ef-bab7-ca4b97e9e9e9
6ace0c9f-396c-4c2b-ad51-32fd2db82350 6f5eb862-b2bc-473b-8dcd-77b1fa0e796b
72c1eba2-c59c-4fb8-825a-7d75281de8c5 7b48d5ec-b92d-4206-b649-04e5bb1389e1
857d90ff-c61f-486d-9c8b-0fe15398dbbc 879642e0-8e8b-4c21-9db4-adcf5fd230ea
8b697d84-079c-4828-a7a0-446e5bd59e37 972c33e2-7910-4653-82c6-b6db4ba29912
989dd5ef-6981-4706-b6f7-859d09989c65 9a7bad32-7187-46a8-8363-a84dcb118817
9ef3aebf-7b4b-4814-9f02-c90497bdbc83 a639f4c2-cedb-4c6b-84dd-a63caee2640d
b0315eac-2a00-42e9-b28c-b85e3ae05715 b6413f21-e333-4b32-804e-6a606df7beec
bb891786-1915-4a3c-b83d-3fa68eab20ae c35a94cd-e45a-4a28-a61f-942c0fc12c17
c8f0971b-1fe9-49ff-8dba-da7e96c1667b cca37b6f-4977-4455-a628-b82014d270a8
d7d01b5d-da3f-4cb8-b62c-05b06a612351 dd48e7de-a432-4e35-85b2-dae392df5e46
e24679f5-88b4-487b-978d-b77b76846537 f0eadafb-17a6-4d95-8ed6-1f4743b023cf
f23c0517-cdb1-4aef-b360-fbc451486a20 f6e9248c-7aca-48e6-9c97-6d4274e24209
```
