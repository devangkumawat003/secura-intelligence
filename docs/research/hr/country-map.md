# Croatia: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show HR <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are EUR (Croatia adopted the euro on 1 Jan 2023) or HRK (kuna) as printed on older pages. Croatian pages write thousands with dots and decimals with a comma (26.540,00 eura); this file writes 26,540 EUR. VAT (PDV) is stated only where the page states it. Laws are cited from Narodne novine (narodne-novine.nn.hr), the official gazette, which publishes each act and each amendment as it was passed, not a consolidated text. Where only a consolidated text was needed (aviation, local government, budget), the copy on zakon.hr (a private publisher) is cited and marked as such; it is a lead, not the official text.

## Summary
- **No police, fire or rescue dock is in use in Croatia, but the national mountain rescue service has tested DJI's newest dock.** HGSS (Hrvatska gorska služba spašavanja) took part in "testiranju prototipa sustava DJI Dock 4 i bespilotne letjelice Matrice 5TD" (HGSS, 15 Oct 2026) `ed7839d2`. It is a test of a prototype, not a purchase ⚠. DJI Dock 2 and Dock 3 are on sale from Croatian dealers (smartlab: "DJI DOCK 2 8.637,00 €") `a9825f2e`, `2955c980`. No public body has bought a dock ⚠.
- **DJI is the working drone of rescue and volunteer fire teams, and no policy against Chinese drones was found.** HGSS has a long "suradnju s tvrtkom DJI" and more than 60 drones with 40 licensed pilots (2022) `ed7839d2`, `f432bd9c`; DVD Trnje's drone team lists "DJI bespilotne letjelice" `aef6fe90`. The police's own drone makes are not public: "Policija i Ravnateljstvo civilne zaštite nisu odgovorili na opetovane upite portala Obris.org o tome kakve sve dronove i u koje svrhe koriste" `8b1c6d2d`. The police border drones come from a Croatian maker (Planet IX, a KING ICT company) `84240566`.
- **The interior ministry (MUP) buys all police drones centrally, in large EU tenders.** Small-range drones for 1,119,095 EUR (KING ICT, PLANET IX; contract 11 Nov 2024) `bb7c0460`; hybrid VTOL drones for 2,600,000 EUR (KING ICT; contract 22 Sep 2025) `fc5b5af8`, two drones that can fly "autonomnog letenja do četiri sata" plus a 4x4 van `84240566`. Traffic police have used drones since a national action on 29 Oct 2025 ("na području cijele Republike Hrvatske") `76003e65`, `c272bd70`, `5b532b38`.
- **Fire service drones are organised nationally by the Hrvatska vatrogasna zajednica (HVZ), a state office.** HVZ has a drone instruction ("Upute za korištenje sustava bespilotnih zrakoplova (UAS) u sustavu vatrogastva, verzija 2."), named UAS coordinators per county and a "UAS Registar" every fire pilot must join `9527db77`; an SOP for drones at open-area fires was verified in 2025 with the defence ministry, Crocontrol and the civil aviation agency `9527db77`. Croatia has 75 public fire brigades and 1,768 volunteer fire societies (news) `8b1c6d2d`.
- **Money bands change on 1 Sep 2026:** the procurement law no longer applies below 50,000 EUR for goods and services (was 26,540 EUR) and 100,000 EUR for works (was 66,360 EUR) `ddfb43bb`, `74546a5f`. Simple purchases above 15,000 EUR must run in the EOJN RH module; above 25,000 EUR (goods and services) they need a public notice there `ddfb43bb`. A DJI Dock 2 at 8,637 EUR falls well under the floor `a9825f2e`.
- **Recommendation: start in Croatia with HGSS and the HVZ drone network, then the MUP's central tenders.** HGSS already works with DJI on the Dock 4 `ed7839d2`, and the fire service has a national drone register, coordinators and an SOP `9527db77`, `593567b3`; a single fire brigade or rescue station can buy a dock without a tender `ddfb43bb`, `a9825f2e`. The MUP buys domestic drones in multi-million tenders and does not say which makes it flies `bb7c0460`, `fc5b5af8`, `8b1c6d2d`. There is no Confirmed DJI dock lead in Croatia today ⚠.

## A. Country basics
### A1. Languages
- Croatian is the language of every saved official page `16e55840`, `25093b2a`. Minority languages (Italian in Istria, Serbian) in official use were not checked ⚠.
- For search: Croatian ⚠ (our judgement).

### A2. Levels of government
| Level | Croatian word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | Republika Hrvatska, ministarstva, središnji državni uredi | 1 | Yes: MUP (police, civil protection), HVZ | `e220fd73`, `25093b2a` |
| Counties | županija (jedinice područne (regionalne) samouprave) | 20, plus Grad Zagreb with "poseban status grada i županije" | Yes | `254c463a` |
| Towns and municipalities | grad, općina (jedinice lokalne samouprave) | 555: 428 općina and 127 gradova | Yes: own budget; they found the public fire brigades | `254c463a`, `25093b2a` |

- The ministry list gives "576 jedinica lokalne i područne (regionalne) samouprave" with a downloadable county list (.xls) `254c463a`. Some media count 128 towns ⚠ (not on a saved page).

### A3. Reforms in the last 5 years (since Nov 2021)
- Euro: the procurement thresholds were converted from kuna ("»200.000,00 kuna« zamjenjuju se riječima: »26.540,00 eura«"), in force "na dan uvođenja eura" (ZJN amendment NN 114/2022) `74546a5f`.
- Procurement: ZJN amended by NN 48/2026 (passed 30 Apr 2026, published 8 May 2026); new thresholds and the new simple-purchase rules take effect on "1. rujna 2026." `ddfb43bb`.
- Civil protection: the Državna uprava za zaštitu i spašavanje (DUZS) became part of the MUP; the MUP's 2019 budget report explains changes "zbog spajanja slijedećih glava/RKP-ova sa Glavom 04005 Ministarstvom unutarnjih poslova: 28305 Državna uprava za zaštitu i spašavanje" `231b29d0`. Today it is the MUP's Ravnateljstvo civilne zaštite `7b8a370e`. The exact date (1 Jan 2019 per a search result) ⚠.
- Fire: the new Zakon o vatrogastvu (NN 125/2019) made HVZ a "središnji državni ured nadležan za vatrogastvo" `25093b2a`; a Constitutional Court ruling on it (NN 43/2026) was seen only in a search result ⚠.
- MUP structure: Uredba o unutarnjem ustrojstvu MUP (NN 97/2020) `e220fd73`; later changes not checked ⚠.

### A4. EU, EEA or neither, and which EU rules apply
- EU member: Croatian notices are on TED `bb7c0460`; the ZJN implements the EU directives and their thresholds (ZJN čl. 13: "europskih pragova iz članka 4. Direktive 2014/24/EU") `f40be3d1` ⚠ (that wording is in the consolidated text; the original article saved is the 2016 text).
- Civil drones fly under the EU rules (open and specific categories, registration with the civil aviation agency) `9a1e462d`, `9e499e30`.

## B. The accounts, per segment
### National bodies
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | MUP, Ravnateljstvo policije; 20 policijske uprave in four categories (I: Zagrebačka; II: Splitsko-dalmatinska, Primorsko-goranska, Osječko-baranjska, Istarska; III: six; IV: nine) | MUP buys centrally (all drone tenders on TED are MUP's) | `16e55840`, `bb7c0460` |
| Police special units | Zapovjedništvo specijalne policije with the Antiteroristička jedinica Lučko, the "Zrakoplovna jedinica" (air unit) and special police units Rijeka, Osijek, Split | Inside MUP | `e220fd73` |
| Border police | Uprava za granicu (borders, airports, sea ports, territorial sea, inland waterways) | Inside MUP; border drones bought by MUP | `e220fd73`, `5ca7c0dd` |
| Civil protection | MUP Ravnateljstvo civilne zaštite: county 112 centres (Zagreb, Split, Rijeka, Osijek, Varaždin and others), "Državnih intervencijskih postrojbi civilne zaštite Zagreb, Osijek, Rijeka i Split" | Inside MUP | `7b8a370e`, `e8883b86` |
| Fire (state) | Hrvatska vatrogasna zajednica, "središnji državni ured nadležan za vatrogastvo", led by the glavni vatrogasni zapovjednik; county fire associations below it | Yes ⚠ (state office) | `25093b2a`, `18d8ebad` |
| Fire (local) | Javna vatrogasna postrojba (JVP), founded by a town or municipality "kao neprofitnu pravnu osobu"; dobrovoljna vatrogasna društva (DVD) | Yes: each JVP buys (JVP Osijek drone purchase, 2025) | `25093b2a`, `f4b58fb5` |
| Mountain rescue | HGSS, with an "Odjel bespilotnih sustava" since 2018 | Yes ⚠ (national association) | `ed7839d2` |
| Ambulance | Hrvatski zavod za hitnu medicinu (HZHM) and county institutes ⚠ (the county list is not in our saved text) | ⚠ | `9ef11f75` |
| Coast guard | Obalna straža (Navy) ⚠ not saved; morh.hr answered "Request Rejected" | ⚠ | |
| Customs | Carinska uprava ⚠ not saved | ⚠ | |
| Prisons | Uprava za zatvorski sustav i probaciju ⚠ not saved | ⚠ | |
| Military police | Vojna policija ⚠ not saved | ⚠ | |
| Forestry | Hrvatske šume d.o.o. (state company): drone tender 2022, award 2022 (titles only) | Yes | `3611f935`, `64f46158` |
| Ports, airports | Not read ⚠ | ⚠ | |

### Fire and rescue
- Counts (news, Obris.org, citing HVZ's VATROnet ⚠): "75 javnih vatrogasnih postrojbi, 1.768 dobrovoljnih vatrogasnih društava, 24 profesionalne vatrogasne postrojbi u gospodarstvu te 33 dobrovoljna vatrogasna društva u gospodarstvu", with "38.547 operativnih vatrogasaca" `8b1c6d2d`. The official HVZ count was not saved ⚠.
- A JVP covers "jedne ili više jedinica lokalne samouprave"; it is set up "na temelju odluke predstavničkog tijela" of the town or municipality (Zakon o vatrogastvu, čl. 31.) `25093b2a`.
- The State fire school (Državna vatrogasna škola) hosts the HVZ drone workshops `593567b3`, `03069356`.

### What counts as an account
- **Accounts now:** MUP (police and civil protection as one buyer, with the 20 PU as units) `16e55840`, `7b8a370e`; HVZ `25093b2a`; the 75 JVP `8b1c6d2d` (names: ⚠ list not saved); HGSS `ed7839d2`; HZHM `9ef11f75`; Hrvatske šume `3611f935`; the 20 counties and Grad Zagreb `254c463a` (Split-Dalmatia bought fire drones `6acd195a`).
- **Accounts to qualify:** large DVDs with drone teams (DVD Trnje) `aef6fe90`; Obalna straža, Carinska uprava, prisons, Vojna policija ⚠.
- **Not accounts (central buyer):** Središnji državni ured za središnju javnu nabavu `275d7ec3`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police and civil protection (MUP)
1. Need and plan: MUP runs every police drone tender itself from Zagreb `1a320543`, `c72d326a`, `fc5b5af8`. Border drones came first (2019 to 2020): five drones in one procedure, then two small-range sets (236,800 HRK without VAT) `5ca7c0dd`.
2. Real chains:
   - 2019 border drones: three drones for 3.5 million HRK (Alfatec Group); long-range drones for 17.3 million HRK (KING ICT with Ericsson Nikola Tesla) `5ca7c0dd`. Two "eRIS III" drones by Planet IX, "tvrtka kći KING ICT-a" `84240566`.
   - 2024: "Bespilotne letjelice malog dometa", two lots (compact and modular), estimated 1,152,000 EUR `cdba77d4`, `c72d326a`; awarded to KING ICT d.o.o. and PLANET IX d.o.o. for 1,119,095 EUR, contract 11 Nov 2024 `bb7c0460`.
   - 2024 to 2025: "VPAS sustavi - bespilotne letjelice s vertikalnim uzlijetanjem i slijetanjem - hybrid", first estimated 1,056,000 EUR (Apr 2024) `1a320543`, then 3,207,056 EUR (Mar 2025) `8fc0cdc1`; awarded to KING ICT for 2,600,000 EUR on 22 Sep 2025 `fc5b5af8`. Press: "dva drona s mogućnosti autonomnog letenja do četiri sata" and a van, for border control and search and rescue `84240566`.
3. Budget and signing inside MUP: not on a saved page ⚠.
4. Civil protection trains with the police: 20 trainees from both directorates, Jastrebarsko, 28 to 30 Oct 2024 `e8883b86`.

### Fire (HVZ, JVP, DVD)
- HVZ's instruction covers "Postupak prije nabavke, nabavka, evidentiranje sustava bespilotnog zrakoplova i registracija pri Hrvatskoj vatrogasnoj zajednici" and "Nabava bespilotnog sustava i minimalni tehnički i kadrovski uvjeti" `9527db77`. Every coordinator and pilot must enter the "UAS Registar Hrvatske vatrogasne zajednice" `9527db77`; drone, pilot and coordinator data go into VATROnet `593567b3`.
- JVP: the brigade buys under its own simple-purchase rules (JVP Osijek: "Dokumentacija o nabavi bespilotna letjelica - dron 08.07.2025.") `f4b58fb5`. Who signs inside a JVP (zapovjednik, vatrogasno vijeće) is not on a saved page ⚠.
- County: Split-Dalmatia county handed ten drones to its fire brigades from the Interreg project SmartProtect (total value 1,443,019.38 EUR; with FESB and Općina Posušje), to work with its mobile command vehicle; based at the regional fire centre in Vučevica `6acd195a`.
- DVD: DVD Trnje's drone team was co-funded through the City of Zagreb's 2025 call for civil protection associations ("Javnog natječaja za financiranje programa i projekata udruga iz područja sustava civilne zaštite iz Proračuna Grada Zagreba za 2025") `aef6fe90`.

### Towns and counties
- The budget proposal goes to the council "do 15. studenoga tekuće godine" (Zakon o proračunu, zakon.hr copy) `bc395dad`.
- The mayor or county prefect decides on buying movable property up to "0,5% iznosa prihoda bez primitaka" of the year before, capped at "1.000.000,00 kuna" and at least "70.000,00 kuna"; above that the council decides; it "mora biti planirano u proračunu" (Zakon o lokalnoj i područnoj (regionalnoj) samoupravi, zakon.hr copy; the amounts are still printed in kuna there) `31450711` ⚠ (euro amounts not on a saved page).

### Shared bodies and cost key
- A JVP may serve several towns (čl. 31.) `25093b2a`; the cost key between them is not on a saved page ⚠.

### National drone plans (C10)
- Police: border drones (2019, 2025) and small-range drones (2024) `5ca7c0dd`, `bb7c0460`, `fc5b5af8`; traffic drones nationwide since Oct 2025 `76003e65`. No police dock or DFR plan found ⚠.
- Fire: HVZ's programme of special fire measures has foreseen drone SOPs "od 2019. godine"; the SOP "verificiran je 2025. godine"; a national training programme for fire drone operators is being prepared with the State fire school `593567b3`.
- HGSS: works with DJI on new products, including the Dock 4 prototype `ed7839d2`.

### Champions and where they speak (C11)
- Fire: "Državni koordinator UAS-a, ujedno djelatnik Javne vatrogasne postrojbe Grada Zagreba, Petar Kecman" `593567b3`; "Siniša Petkoviček, načelnik Sektora za program, sigurnost i potporu" (HVZ) `593567b3`, `03069356`; "Željko Barun, zapovjednik JVP Grada Zaprešića i županijski koordinator UAS operacija Zagrebačke županije" `03069356`.
- Civil protection: Zvonko Grgec (county head, Osijek-Baranja) spoke of drones in the 2023 floods `402c2a6f`.
- Where they speak: HVZ's UAS workshops at the State fire school (12 Mar 2024; 3 Nov 2026) `03069356`, `593567b3`; the Osijek civil protection round table `402c2a6f`.

## D. How the money flows
1. **Sources:** state budget for MUP and HVZ ⚠ (budget lines not read); town budgets for JVP `25093b2a`; EU Interreg for Split-Dalmatia `6acd195a`; city grants for volunteer associations `aef6fe90`; sponsors: a 2020 "DRONacija" drone donation for fire brigades, sponsor line "TELEMAH HRVATSKA DONOSI" (we read Telemach ⚠) `2ef0f14b`.
2. **Calendar:** budgets proposed by 15 Nov, half-year report by 30 Sep `bc395dad`.
3. **Budget line:** not read ⚠.
4. **Grants and outside money:** Interreg VI-A IPA Croatia, Bosnia and Herzegovina, Montenegro (SmartProtect) `6acd195a`; ISF/BMVI for border drones not confirmed on a saved page ⚠.
5. **Free or provider-funded models:** donors gave HGSS its drone command vehicle ("uz pomoć donatora") `f432bd9c`; no vendor-funded dock found ⚠.
6. **Where published:** TED `bb7c0460`; EOJN RH ⚠ (not read); county and brigade sites `6acd195a`, `f4b58fb5`.

## E. Buying routes and money bands
1. **Law:** Zakon o javnoj nabavi (ZJN), NN 120/2016 `f40be3d1`, amended by NN 114/2022 `74546a5f` and NN 48/2026 `ddfb43bb`.
2. **Small-purchase limit (jednostavna nabava):**
   - Until 31 Aug 2026: below 26,540 EUR (goods, services) and 66,360 EUR (works) `74546a5f`.
   - From 1 Sep 2026: below "50.000,00 eura" (goods, services) and "100.000,00 eura" (works) `ddfb43bb`.
   - Rules are set by each buyer "općim aktom", published on its website and in EOJN RH; buys above 15,000 EUR run "putem modula jednostavne nabave u EOJN RH"; above 25,000 EUR (goods, services) or 45,000 EUR (works) "putem javne objave" in that module; complaints to the head of the body above 15,000 EUR `ddfb43bb`.
3. **Bands above it:** national procedures from the floor up to the EU thresholds; "Nabava velike vrijednosti" from the EU thresholds (ZJN čl. 13.) `f40be3d1` (EU values in EUR not on a saved Croatian page ⚠). Diplomatic missions: 140,000 EUR and 700,000 EUR `ddfb43bb`.
4. **Utilities and defence:** sectoral buyers (sektorski naručitelji) are defined in ZJN čl. 7. ⚠ (consolidated text only); defence and security buys follow a separate act, with complaints also at the Državna komisija `f40be3d1`.
5. **Frameworks and central purchasing:** Središnji državni ured za središnju javnu nabavu runs frameworks for office goods, fuel, IT, vehicles and others; no drone framework is listed `275d7ec3`. Police drones are bought by MUP itself `bb7c0460`.
6. **Joint buying:** not found ⚠.
7. **Rental and drone-as-a-service:** not found ⚠. HACZ warns buyers of drone services to check the operator's approvals ("Pri ugovaranju poslova koji bi se trebali obaviti dronovima") `9a1e462d`.
8. **Innovation procurement:** not found ⚠.
9. **Donations:** sponsor drones for fire brigades (2020) `2ef0f14b`; HGSS vehicle from donors `f432bd9c`.
10. **Urgency:** buys to repair the damage of natural disasters may skip the ZJN up to the EU thresholds "ako je to uređeno posebnim propisima" (NN 114/2022) `74546a5f`.
11. **Changes in the last 24 months:** NN 48/2026 (in force 16 May 2026, thresholds from 1 Sep 2026) `ddfb43bb`.
12. **Complaints:** "Državna komisija za kontrolu postupaka javne nabave" (DKOM) `f40be3d1`; its register not read (dkom.hr has no robots file, `404`) ⚠.

## F. Permissions to fly drones and docks
1. **State aircraft:** "državni zrakoplovi (state aircraft): zrakoplovi koji se koriste u vojne, carinske ili policijske svrhe"; they fly by the rules for general or operational air traffic, the latter set "posebnim propisom koji donosi ministar nadležan za poslove obrane" (Zakon o zračnom prometu, zakon.hr copy) `aea7beef`. Fire drones: Crocontrol told the 2026 HVZ workshop that "Državne aktivnosti obuhvaćaju letove tijekom intervencija i provode se prema postupcima dogovorenima s Hrvatskom kontrolom zračne plovidbe", while training follows the civil rules `593567b3`. A police drone rule (pravilnik) was not found ⚠.
2. **Registration:** civil operators register with HACZ (Hrvatska agencija za civilno zrakoplovstvo) for camera drones in the open category `9e499e30`, `9a1e462d`. Fire drones are also entered in the HVZ UAS register `9527db77`. A military register that includes drones (NN 146/2025) was seen only in a search result ⚠.
3. **Operator approval and training:** open category up to 25 kg with no special approval but registration; otherwise the specific category with an "Odobrenje za rad" `9a1e462d`. Civil protection and police trained together `e8883b86`; HVZ is drafting a fire drone training programme `593567b3`.
4. **BVLOS and docks:** no Croatian rule names docks ⚠. AIR-RMLD (Zagreb) claims "BVLOS Odobrenje HACZ-a" and a "DroneBox stanica" of its own build (company page) `b8003fc2`. MUP's VTOL drones fly autonomously for hours (border work) `84240566`.
5. **Airspace:** flights in controlled airspace need approval through the "AMC Portala" or by form "najkasnije 7 radnih dana prije planiranog dana početka aktivnosti" (Crocontrol) `9434baa6`; fire brigades use the AMC portal during operations (Zaprešić) `03069356`.
6. **Camera and privacy:** not read ⚠ (azop.hr gave no answer; the police powers act not saved).
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** HACZ approvals `9a1e462d`; the 2018 national drone rule (Pravilnik o sustavima bespilotnih zrakoplova, NN 104/2018) is the old national regime `127a2eee`.
9. **Public records:** TED notices `bb7c0460`; HVZ coordinator list (download) `9527db77`. No public list of HACZ approvals found ⚠.
10. **Dock permit time:** unknown ⚠. Crocontrol's minimum is 7 working days for airspace approval `9434baa6`.
11. **Policy on Chinese drones (DJI): none found.**
    - HGSS: "dugogodišnju suradnju s tvrtkom DJI", DJI named HGSS among "pet istaknutih europskih programa primjene bespilotnih letjelica u javnoj sigurnosti", and HGSS tested the DJI Dock 4 prototype (Oct 2026) `ed7839d2`.
    - DVD Trnje flies "DJI bespilotne letjelice" `aef6fe90`.
    - The police and civil protection did not say which drones they use `8b1c6d2d`; MUP's big drones are Croatian-made (Planet IX) `84240566`.
    - No law, guidance or parliament decision on Chinese drones was found ⚠ (sabor.hr not searched). **So a DJI lead is possible in Croatia today.**

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | narodne-novine.nn.hr | Narodne novine d.d. | Laws and amendments as passed; ELI PDFs | Free | Blocks a few named articles and one PDF only | ELI address per act (`/eli/sluzbeni/<year>/<no>/<id>`) | `ddfb43bb`, `25093b2a` | Proof pages | None |
| 1 | Accounts | zakon.hr | Novi informator (private) | Consolidated texts | Free (some features paid) | Allows all | None | `aea7beef`, `31450711` | Lead only | None |
| 1 | Accounts | policija.gov.hr; mup.gov.hr; civilna-zastita.gov.hr; hvz.gov.hr; mpudt.gov.hr | MUP; HVZ; Ministry of Justice and Administration | Police units, civil protection, fire, local units list | Free | No robots file (`404`) on policija, mup, civilna-zastita; hvz.gov.hr no answer | .xls list of counties and towns | `16e55840`, `7b8a370e`, `254c463a` | Universe import | None |
| 2 | Decisions | Town and county sites (e.g. dalmacija.hr); JVP sites (vatrogasci-osijek.hr) | Županije, JVP | Purchases, hand-overs | Free | dalmacija.hr `403` to curl; vatrogasci-osijek.hr blocks `/dlm_uploads/` (the tender files) | None | `6acd195a`, `f4b58fb5` | Saved search ⚠ | None |
| 3 | Tenders | TED, buyer country HRV | EU Publications Office | MUP, HŠ and town drone notices | Free | Blocks dashboard, login, `/web/`, `/documents/` | Search API | `bb7c0460`, `fc5b5af8`, `3611f935` | Tender connector | None |
| 3 | Tenders | eojn.hr (EOJN RH) | Ministry of Economy ⚠ | All Croatian notices, simple-purchase module | Free; documents need a login ⚠ | eojn.nn.hr redirects (`302`) | Not checked ⚠ | none read | Tender connector ⚠ | ⚠ |
| 3 | Frameworks | sredisnjanabava.gov.hr | Središnji državni ured za središnju javnu nabavu | Central frameworks | Free | No answer to curl | None | `275d7ec3` (no drones) | Saved search | None |
| 3 | Complaints | dkom.hr | DKOM | Review decisions | Free | No robots file (`404`) | ⚠ | none | Saved search ⚠ | None |
| 4 | Budget | mup.gov.hr budget reports; zakon.hr (Zakon o proračunu) | MUP | Budget execution | Free | As row 1 | PDF | `231b29d0`, `bc395dad` | Proof pages | None |
| 5 | Grants | county and city sites | Županije, Grad Zagreb | Interreg, city grants | Free | As row 2 | None | `6acd195a`, `aef6fe90` | Saved search ⚠ | None |
| 6 | Permission | ccaa.hr; crocontrol.hr | HACZ; Crocontrol | Drone rules, AMC portal | Free | ccaa.hr blocks `/audit/`; crocontrol WordPress default | None | `9a1e462d`, `9e499e30`, `9434baa6` | Proof pages | None |
| 6 | Permission | hvz.gov.hr (UAS page) | HVZ | Fire drone instruction, SOP, coordinator list | Free | No answer | Downloads | `9527db77` | Proof pages | None |
| 7 | Privacy | azop.hr | AZOP | Data protection | Free | No answer | ⚠ | none | ⚠ | ⚠ |
| 8 | Parliament | sabor.hr; edoc.sabor.hr | Hrvatski sabor | Questions, debates | Free | Drupal default (asset paths) | ⚠ | none searched ⚠ | Saved search ⚠ | None |
| 9 | Training | dvskola.hr; civilna-zastita.gov.hr | State fire school; MUP | UAS workshops, drone training | Free | dvskola not checked ⚠ | None | `593567b3`, `e8883b86` | Event pages | None |
| 10 | Events | hvz.gov.hr news; hgss.hr | HVZ; HGSS | Workshops, Drone Days Biograd ⚠ | Free | hgss.hr allows all incl. ClaudeBot, Claude-User, Claude-SearchBot, anthropic-ai | None | `03069356`, `ed7839d2` | Event pages | None |
| 11 | News | vijesti.hrt.hr; dnevnik.hr; tportal.hr; poslovni.hr; telegram.hr; obris.org; Google News | Media | Police, fire, HGSS drone stories | Free | hrt blocks `/api/`; **dnevnik.hr forbids ClaudeBot, anthropic-ai, Claude-Web**; tportal allows all; jutarnji Joomla default; vecernji blocks user paths; index.hr `403`; Google News answered `503` on 6 Nov | Google News RSS | `5b532b38`, `84240566`, `8b1c6d2d` | Saved search; Google News | None |
| 12 | Dealers | aviteh.hr; smartlab.hr; dronovishop.hr; comel.hr; canosa.com.hr | Companies | DJI Dock offers and prices | Free | **aviteh.hr forbids ClaudeBot, anthropic-ai, Claude-Web**; smartlab.hr `403` to curl | None | `2955c980`, `a9825f2e` | Lead only | None |
| 13 | Competitors | KING ICT, Planet IX (domestic drones for MUP); AIR-RMLD | Companies | MUP contracts; own dock | Free | Not checked ⚠ | None | `bb7c0460`, `b8003fc2` | Lead only | None |
| 14 | Job ads | not searched ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | not checked ⚠ | Wayback API | none used | Fallback in the collectors | None |

Other hosts: morh.hr answers "Request Rejected" to curl (no robots file read); hzhm.hr WordPress default; trezor.hr is a script page (save failed).

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Croatian pages only.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Croatian list and `HR` is not in `COUNTRY_LANGUAGE`, so Croatia falls back to the English words. Croatian pages write dron, dronovi, bespilotna letjelica; English drone matches none of them, so the app sorted almost every saved Croatian drone page as noise (e.g. the police traffic drones `76003e65`, the HGSS DJI page `ed7839d2`). A Croatian list is needed before Phase 1.

1. **Drone:** dron, dronovi, dronova `76003e65`; bespilotne letjelice `c272bd70`; bespilotna letjelica `f4b58fb5`; bespilotni zrakoplov `aea7beef`; sustav bespilotnog zrakoplova, UAS `aea7beef`, `9527db77`; udaljeni pilot `9e499e30`; dron tim `aef6fe90`; Odjel bespilotnih sustava `ed7839d2`.
2. **Dock:** "DJI Dock 4" `ed7839d2`; "DJI DOCK 2" `a9825f2e`; "DroneBox stanica" `b8003fc2`. ⚠ Not seen on an official page: dok stanica, dron stanica, priključna stanica, dron u kutiji.
3. **DFR:** no Croatian phrase found ⚠.
4. **DJI as written:** "DJI Dock 4 i bespilotne letjelice Matrice 5TD" `ed7839d2`; "DJI bespilotne letjelice" `aef6fe90`; "DJI Matrice 300 RTK" `b8003fc2`; "Matrice 3D i Matrice 3TD" `a9825f2e`.
5. **Competitors and dock players:** KING ICT, PLANET IX `bb7c0460`; "eRIS III" `84240566`; Alfatec Group `5ca7c0dd`; AIR-RMLD `b8003fc2`. ⚠ No foreign dock maker seen in HR.
6. **Agencies:** Ravnateljstvo policije, Policijske uprave `16e55840`; Zrakoplovna jedinica, Uprava za granicu `e220fd73`; Ravnateljstvo civilne zaštite, Županijski centar 112 `7b8a370e`; Državne intervencijske postrojbe civilne zaštite `e8883b86`; Hrvatska vatrogasna zajednica, javna vatrogasna postrojba `25093b2a`; dobrovoljno vatrogasno društvo `25093b2a`; Hrvatska gorska služba spašavanja `ed7839d2`; Hrvatski zavod za hitnu medicinu `9ef11f75`; općina, grad, županija `254c463a`.
7. **Procurement:** javnoj nabavi, jednostavna nabava, EOJN RH `ddfb43bb`; "Dokumentacija o nabavi" `f4b58fb5`; okvirni sporazum `275d7ec3`; procijenjena vrijednost `5ca7c0dd`; "Nabava velike vrijednosti" `f40be3d1` ⚠; Državna komisija `f40be3d1`.
8. **Decision and budget:** proračun, predstavničko tijelo `bc395dad`; "odluke predstavničkog tijela" `25093b2a`; općim aktom `ddfb43bb`.
9. **Permission:** "Odobrenje za rad" `9a1e462d`; otvorena kategorija, posebna kategorija `9a1e462d`; AMC Portal `9434baa6`; državni zrakoplovi `aea7beef`; UAS Registar `9527db77`.
10. **Counter-drone (keep apart, not DFR):** protudronskim sustavima (civil protection news title, not saved) ⚠.
11. **Events:** radionica `593567b3`; okrugli stol `402c2a6f`; Drone Days ⚠ (search result only).

Suggested Croatian list (owner to approve): drone: dron, dronovi, dronova, "bespilotna letjelica", "bespilotne letjelice", "bespilotni zrakoplov"; dock: "DJI Dock", dok, "dron stanica" ⚠ (not yet seen on a Croatian page); agency: policija, vatrogasci, "vatrogasna postrojba", "civilna zaštita", HGSS.

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | HGSS | 60+ drones, 40 pilots (2022); drone unit since 2018; tested the DJI Dock 4 prototype with Matrice 5TD (Oct 2026) | **DJI Dock 4, prototype test only** | Official (HGSS) | `f432bd9c`, `ed7839d2` |
   | MUP police (border) | eRIS III by Planet IX (2019); small-range drones (2024); hybrid VTOL drones (2025) | Croatian-made; no dock | Official (TED) and press | `84240566`, `bb7c0460`, `fc5b5af8` |
   | MUP police (traffic) | Drones in national traffic actions since 29 Oct 2025; four drones in Osijek; a new Osijek-Baranja action on 11 Oct 2026 | Maker not public; no dock | Official (police) and HRT | `76003e65`, `5b532b38`, `3c9b7ee3` |
   | Ravnateljstvo civilne zaštite | Drone training with police (2024); drones in the 2023 floods | No dock | Official | `e8883b86`, `402c2a6f` |
   | JVP Grada Osijeka | Drone purchase documents, 8 Jul 2025 | ⚠ make; no dock | Official (JVP) | `f4b58fb5` |
   | Split-Dalmatia county fire brigades | Ten drones from Interreg SmartProtect (2026) | ⚠ make; no dock | Official (county) | `6acd195a` |
   | DVD Trnje (Zagreb) | Drone team since 2018, DJI drones | DJI, no dock | Association page | `aef6fe90` |
   | Hrvatske šume | Drone tender and award, 2022 (titles only) | ⚠ | Official (TED) | `3611f935`, `64f46158` |
   | Općina Konavle | Fire and rescue equipment incl. CPV 34711200 (2021 to 2022) | ⚠ | Official (TED) | `5c08c3ab`, `326a0999` |
   | AIR-RMLD (civil, Zagreb) | Own "DroneBox stanica", BVLOS approval from HACZ, DJI Matrice 300 RTK | Own-build box | Company page (vendor) | `b8003fc2` |

   **No DJI Dock or competitor dock in service at a public body was found** ⚠.
2. **DJI dealers:** Aviteh (DJI Dock 3) `2955c980`; smartlab (DJI Dock 2, 8,637.00 EUR) `a9825f2e`; others seen in search only (dronovishop.hr, comel.hr, canosa.com.hr, OneDrone) ⚠. None is linked to a public contract on a saved page ⚠.
3. **Competitors and dock networks:** KING ICT and Planet IX win MUP's drone tenders `bb7c0460`, `fc5b5af8`; they build fixed-wing and VTOL drones, not docks ⚠.
4. **Bodies, events, media:** HVZ UAS workshops `03069356`, `593567b3`; Obris.org project on drones `8b1c6d2d`; HRT `5b532b38`.
5. **Parliament:** not searched ⚠.
6. **Price benchmarks:** DJI Dock 2 retail 8,637.00 EUR (VAT not stated ⚠) `a9825f2e`; MUP small-range drones 1,119,095 EUR for two lots `bb7c0460`; VTOL hybrid 2,600,000 EUR `fc5b5af8`; 2019 border drones: three for 3.5 million HRK, long-range for 17.3 million HRK; small-range estimate 236,800 HRK "bez PDV-a" `5ca7c0dd`. No dock purchase price found ⚠.
7. **Dealer channel:** not found for public bodies ⚠. MUP buys from integrators (KING ICT) `fc5b5af8`.

## J. Gaps and owner decisions
1. **HGSS and the DJI Dock 4** `ed7839d2`: HGSS tested the prototype; ask HGSS (or DJI's Croatian channel) whether it plans to buy docks, and through whom.
2. **Fire drone makes and the HVZ register** `9527db77`: the coordinator list and the UAS register sit on hvz.gov.hr (no answer to curl); get the list and the makes in VATROnet.
3. **The 1 Sep 2026 thresholds** `ddfb43bb`: confirm that brigades and HGSS now buy up to 50,000 EUR by simple purchase; read three JVP general acts (opći akt) for their own limits.
4. **EOJN RH** (eojn.hr): set up as a Croatian tender connector? Documents need a login ⚠.
5. **Approve a Croatian word list** (block H) and `HR: "hr"`; today Croatian drone pages sort as noise.
6. **Gaps (not reached):** Obalna straža, Carinska uprava, prisons, Vojna policija, ports and airports; police camera rules and AZOP; the police drone rule; Constitutional Court ruling on the fire law (NN 43/2026); the official HVZ count of JVP and DVD; HZHM county institutes; parliament questions; job ads; DKOM decisions; EU thresholds in EUR on a Croatian page; ISF/BMVI money for border drones.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `ca05f747` HGSS home page: the station list was dropped by our cleaner.
- `6fb58f0f` civil protection contacts page: phone numbers only.
- `c949c0f4` central purchasing office home page: menu only.
- `ed7d65a8` dnevnik.hr police drone story: only the first lines kept.
- `071dbc0f`, `12942767` MUP drone notices 2019 (titles only).
- Every HR page's text was checked against its address: no mix-up found.

## Full page ids
Every id in this file, in full (sorted):
```
03069356-e001-49a3-a107-b09c7d5c4e1c 071dbc0f-08c6-412b-9d3f-8c66fac37a0a
127a2eee-f20b-42dc-87ad-7a0e557ffa53 12942767-4cdb-440d-a8f6-a539661de386
16e55840-fdc2-4a8d-8219-a57cb5eb4c55 18d8ebad-067e-4820-9fc8-c0307b393fb6
1a320543-6815-4a15-bbbc-bb14f6cdd79b 231b29d0-9f34-4d76-9ffd-240bde77b430
25093b2a-2276-44e1-a59a-5613eca379dd 254c463a-6bd9-49df-992f-ab11d826e1b3
275d7ec3-3c6a-4dba-bc84-82f3ba5c159f 2955c980-09df-4218-853a-b9768c1e849f
2ef0f14b-7aea-4932-8732-37591ffbd43d 31450711-d808-4609-89d0-14780066a8d1
326a0999-79f0-49e2-8e95-c42bab08c53c 3611f935-7423-46aa-81a5-6399619882f3
3c9b7ee3-3e5a-4cec-b40c-388835539c1b 402c2a6f-fe1b-4e2f-8340-e1cd9bccfc08
593567b3-c28a-4d10-94b7-a8a384327524 5b532b38-507a-4b3b-b564-e56c650f3614
5c08c3ab-66c9-4aad-add7-a5ce2ad381a9 5ca7c0dd-3121-4e29-9aa4-c092e5e0c0eb
64f46158-5796-4b62-b2e4-90cbdefec056 6acd195a-a8ca-455e-bb77-8d07466a08f2
6fb58f0f-73e1-4c35-9368-044073d19980 74546a5f-ae12-400d-bf40-141ab12df5ca
76003e65-c73f-4c28-935d-a43e78b57d5a 7b8a370e-9a23-4fe8-8a2f-246c82332e5f
84240566-561a-467b-aaaf-149062ed897e 8b1c6d2d-aec3-4d8c-88c9-e64557090510
8fc0cdc1-1457-4bcd-8a96-1723ecd3d673 9434baa6-62f0-49f0-a767-d0e06aed9f11
9527db77-7a46-4982-9586-ec9cfa21b5ae 9a1e462d-1189-4b8b-b8f7-97684e907986
9e499e30-120e-4641-b778-6c0ed1f12c68 9ef11f75-f974-446e-9423-6081a456ac7d
a9825f2e-e476-40f2-87e1-38fc17d5b274 aea7beef-0e72-48f2-8782-920b308a9010
aef6fe90-5a5d-48f5-89b6-be4a3faac744 b8003fc2-8957-4a8b-90a4-71b78f16ff3d
bb7c0460-3c65-4907-a05f-ad0c2832cc2e bc395dad-5c20-4cb3-a7a0-d93e225fe892
c272bd70-77a6-477f-aa40-e8c92b1e5cd8 c72d326a-4de7-448a-aeba-09f38b523d3b
c949c0f4-6a8c-48f9-9442-141b6d511667 ca05f747-9352-4f37-a3cd-c139422397a5
cdba77d4-028a-4d3a-9a1e-358a3534e7fc ddfb43bb-0b35-423b-8d70-b03c62223009
e220fd73-15f2-4626-b084-944028d801a7 e8883b86-bd1f-4ef6-a0f9-acc465360a65
ed7839d2-d59d-4aa5-a64d-63c95a644751 ed7d65a8-c4a9-4929-9d40-606d45c57060
f40be3d1-c4b3-4ece-8405-b16026a4b09b f432bd9c-09b2-49ff-93b0-a9eb1dd6741c
f4b58fb5-27f3-4052-a4df-3543be772578 fc5b5af8-9792-41e7-866e-c37916141621
```
