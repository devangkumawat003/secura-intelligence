# Slovenia: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show SI <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are EUR as printed. Slovenian pages write thousands with dots (40.000 EUR) and decimals with a comma; this file writes 40,000 EUR. VAT (DDV) is stated only where the page states it. Laws are cited from PIS RS (pisrs.si, the state legal information system), saved as the "neuradno prečiščeno besedilo" (unofficial consolidated text) page. pisrs.si is a JavaScript app whose data calls carry a proof-of-work check; we never solve it ourselves, and the pages came through the app's Firecrawl fallback, which renders them like a browser.

## Summary
- **A port company has bought a dock-type system, and its dealer sells DJI Docks.** Luka Koper tendered "brezpilotnih zrakoplovov z avtomatskim vzletanjem in pristajanjem iz fiksne platforme" (drones that take off and land automatically from a fixed platform), plus a drone detection system, and awarded it to "ONEDRONE, sodobne tehnologije, d.o.o." for 130,830 EUR on 3 Nov 2025 (TED 736414-2025) `7f9dcaa3`, `952c6eaf`. The make is not on the notice ⚠. OneDrone's own page for ports says "Z uporabo sistema DJI Dock izvajamo neprekinjen perimetrski nadzor" `bf87e28c`; that the Koper system is a DJI Dock is our reading, not proven ⚠.
- **No dock at a police, fire or rescue body** was found ⚠, and no competitor dock (Skydio, Nokia, Citymesh and others) ⚠.
- **Police drones are DJI and the state knows it.** In 2018 the interior ministry bought drones of five types: "Proizvajalec vseh je kitajsko podjetje DJI" `5636f8d7`. A 2025 Delo report: "Omejujemo kitajsko opremo 5G, pri brezpilotnih letalnikih pa smo odvisni od njihove tehnologije" `71026e56`. **No ban or guidance against Chinese drones** was found ⚠. The fleet size (about 80, per a search snippet of the same article) is not on the saved page ⚠.
- **Police drone use is written into law and upheld by the Constitutional Court.** "Policisti smejo zaradi zbiranja podatkov brezpilotne zrakoplove uporabljati" for searches, border control, crime scenes and more (114.a člen ZNPPol) `2242b824`; the court found the third indent (evidence of crimes and offences) "ni v neskladju z Ustavo" (U-I-152/17, 2019) `52c4ee33`. Police may depart from the general flight rules "če je to nujno za izvedbo policijske naloge" `2242b824`.
- **Fire and civil protection fly under a defence ministry rule with BVLOS built in.** The 2023 "Pravilnik o uporabi in upravljanju sistemov brezpilotnih zrakoplovov za opravljanje nalog na področju varstva pred naravnimi in drugimi nesrečami" lets ZRP operators (fire associations, towns, state bodies) fly "zunaj vidnega polja" up to one kilometre at 150 metres, and keeps a list of operators at URSZR `5fde50c0`. The fire federation (GZS) flies a donated "DJI Matrice 30T" worth 15,000 EUR `ffb50b2a`.
- **Below 40,000 EUR the procurement law does not apply** (goods and services; 80,000 EUR for works; 21. člen ZJN-3) `3329ba91`, `566067ed`; towns set their own rules, e.g. Jesenice asks "vsaj 3 (tri)" offers above 5,000 EUR `162773d4`. A dock set fits under the 40,000 EUR line ⚠ (no Slovenian dock price saved).
- **Recommendation: start with Luka Koper and OneDrone.** The port already runs an automatic take-off and landing drone system from OneDrone `7f9dcaa3`, and OneDrone is the DJI dealer that supplies the fire federation and sells DJI Docks `ffb50b2a`, `bfed7d5e`. Confirm the make with the port; if it is a DJI Dock, Luka Koper is the first Slovenian lead and OneDrone the channel to the police (interior ministry) and civil protection, which already fly DJI `5636f8d7`, `6343c86c`.

## A. Country basics
### A1. Languages
- "Uradni jezik v Sloveniji je slovenščina. Na območjih občin, v katerih živita italijanska ali madžarska narodna skupnost, je uradni jezik tudi italijanščina ali madžarščina" (11. člen Ustave) `f874fd34`.
- For search: Slovenian; Italian for the Koper coast (Luka Koper's address is "Koper - Capodistria") `952c6eaf` ⚠ (our judgement).

### A2. Levels of government
| Level | Slovenian word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | država, ministrstva, organi v sestavi | 1 | Yes: police (MNZ), URSZR (MO), FURS | `75fc29e1`, `0797ba7e`, `2610d415` |
| Regions | none with self-government ⚠ | | | |
| Municipalities | občina, mestna občina | "V Sloveniji deluje 212 občin, od tega jih ima dvanajst status mestne občine" | Yes: the council "sprejema občinski proračun in zaključni račun" (29. člen ZLS) | `b21cdc29`, `586a4bb4` |

- "Župan predstavlja in zastopa občino" `586a4bb4`. There is no regional tier between the state and the občine ⚠ (not on a saved page; the Constitution allows regions, none set up).

### A3. Reforms in the last 5 years (since Nov 2021)
- Procurement: ZJN-3C (Uradni list RS, št. 10/22 z dne 21. 1. 2022) and ZJN-3D (št. 28/23 z dne 3. 3. 2023) amended the law; the last change in the consolidated text is from ZOUL (št. 83/25 z dne 28. 10. 2025) `3329ba91`. EU thresholds changed on 1 Jan 2026 (publisher's summary, lead) `dba580be`.
- Civil protection drones: the defence ministry's drone rule for protection and rescue, "Veljavno od: 11. 5. 2023" `5fde50c0`.
- Drone law: the EU regulation applied from 31 Dec 2020 and replaced the old national rules (CAA) `7848c9ba`; the Uredba implementing it names the Javna agencija za civilno letalstvo as the competent body (2. člen) `4ce1ba8e`.
- PIS RS: "S 1. marcem 2026 se spreminja način objavljanja aktov v Uradnem listu Republike Slovenije" `5fde50c0`.

### A4. EU, EEA or neither, and which EU rules apply
- EU member. The EU procurement directives are transposed in ZJN-3 (the PIS page links 32014L0024 and 32014L0025) `3329ba91`; the EU drone regulation 2019/947 applies through the Uredba `4ce1ba8e`.

## B. The accounts, per segment
| Segment | Bodies | Count | Separate buyer? | Proof |
| --- | --- | --- | --- | --- |
| Police | "Policijo sestavljajo generalna policijska uprava, policijske uprave in območne policijske postaje" (16. člen ZODPol); Letalska policijska enota in the Uprava za policijske specialnosti | policijske uprave: 8 ⚠ (count not on a saved page) | The interior ministry (MNZ) buys: every police drone notice names "Ministrstvo za notranje zadeve" | `75fc29e1`, `af7b9474`, `7b42b5e4` |
| Fire (municipal) | "Gasilstvo je obvezna lokalna javna služba", provided by "občine in država" (ZGas); poklicne gasilske enote and prostovoljne gasilske enote v gasilskih društvih | count ⚠ | Občine; PGD are societies; regional fire associations also tender (Gasilska zveza Črnomelj, TED 2024) | `33d03219`, `fd457ba2` |
| Fire federation | "Gasilska zveza Slovenije je najvišja oblika povezovanja gasilskih društev in njihovih zvez" and "je pravna oseba zasebnega prava" (33. člen ZGas) | 1 | Yes (private law); receives donations | `33d03219`, `ffb50b2a` |
| Civil protection | Uprava Republike Slovenije za zaščito in reševanje (URSZR), part of the defence ministry; "Civilna zaščita je namensko organiziran del sistema varstva pred naravnimi in drugimi nesrečami" (ZVNDN); municipal štabi civilne zaščite | 1 state body | URSZR (MO); občine for local CZ (Tolmin bought its own drone) | `0797ba7e`, `a36bc8bc`, `b3db1e48` |
| Mountain rescue | Gorska reševalna zveza Slovenije (GRZS) and its postaje GRS (societies) | 1 federation | Yes; towns also buy drones for them | `1e81e909`, `a36bc8bc` |
| Ambulance, EMS | NMP; helicopter EMS (HNMP) helicopters bought by the police | ⚠ | ⚠ | `af7b9474` |
| Customs | "Finančno upravo sestavljajo Generalni finančni urad in finančni uradi" (9. člen ZFU) | 1 | FURS (finance ministry) | `2610d415` |
| Prisons | URSIKS ⚠ not reached | | | |
| Military police, army | Ministrstvo za obrambo tenders military drones (Belin, 2025) ⚠ not saved | | MO | |
| Ports | "LUKA KOPER, pristaniški in logistični sistem, delniška družba" | 1 | Yes | `952c6eaf`, `7f9dcaa3` |
| Airports | Ljubljana airport (Fraport Slovenija) ⚠ not reached | | | |
| Forestry | Zavod za gozdove Slovenije tendered measuring instruments and drones (TED 2024, not saved) ⚠ | | | |
| Municipalities | 212 občin, 12 mestne občine | 212 | Yes | `b21cdc29` |

### What counts as an account
- Police: one buyer, **MNZ**, for the whole police `5636f8d7`, `7b42b5e4`.
- Fire and rescue: **many small buyers** (občine, PGD, regional fire associations, GZS, GRZS) under the defence ministry's ZRP drone rule `5fde50c0`.
- Civil users that may buy docks: **Luka Koper** `7f9dcaa3`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police (MNZ)
1. **Need and use:** the ministry listed uses "predvsem za oglede krajev kaznivih dejanj in prometnih nesreč, za prve ukrepe pri iskanju pogrešanih oseb", critical infrastructure, the border and public events (2018) `5636f8d7`.
2. **Legal basis:** 114.a člen ZNPPol `2242b824`; the types must be approved: "Tipizacijo z internim aktom določi minister" `2242b824`.
3. **Buyer and procedure:** MNZ tenders on the e-procurement system ("Odpiranje ponudb bo potekalo samodejno v sistemu e-javnih naročil") `5636f8d7`; TED notices 2020 to 2022 for "Non-piloted aircraft" `7b42b5e4`, `3f100fc4`, `0eb24478`, `f61503aa`, `bd9984d4`, `8850a367`. The TED records saved hold only titles and CPV; winners and values not on them ⚠.
4. **Who signs:** not found ⚠.

### Fire, civil protection and mountain rescue
- **Who flies:** a ZRP operator "je lahko zveza društev ali druga nevladna organizacija, gospodarska družba, zavod ali druga organizacija, lokalna skupnost ali državni organ" (4. člen of the 2023 rule) `5fde50c0`; it tells URSZR and the inspectorate, and "Seznam operatorjev ZRP vodita URSZR in inšpektorat" `5fde50c0`.
- **Who decides on a flight:** "vodja intervencije" for interventions `5fde50c0`.
- **Who buys:** the municipality (Tolmin: "za nakup katerega je letošnji občinski proračun namenil 10.000 EUR sredstev", 2024) `b3db1e48`; a regional fire association (Gasilska zveza Črnomelj, EU project HITRO 2, awards incl. OneDrone, 2025) `eb60238e`; donors (Telemach to GZS, 2022) `ffb50b2a`. GRZS: "imajo trenutno na voljo zgolj en dron", two more planned; mayors of Upper Carniola towns help (2023) `1e81e909`.
- **State money check:** state budget money for fire equipment needs "pozitivno mnenje pristojne gasilske zveze" (ZGas) `33d03219`.

### Towns
- The council adopts the budget (29. člen ZLS) `586a4bb4`. Below the ZJN-3 line, the town's own rules apply (C9):

| Body | Rule | Proof |
| --- | --- | --- |
| Občina Jesenice (navodilo, in use from 24 Jan 2025) | Up to 5,000 EUR for goods and services: check the market; above it, ask "vsaj 3 (tri) potencialne ponudnike"; the "Odredbodajalec" signs the order and the "direktor občinske uprave" confirms it | `162773d4` |

- One town sampled; more needed ⚠.

### National drone plans (C10)
- No national police or civil protection drone or dock plan found ⚠. The police air unit (Letalska policijska enota) flies helicopters, including the new HNMP helicopters `af7b9474`.

### Champions and where they speak (C11)
- Police: not identified ⚠. Fire: GZS president and the drone operators named in the Telemach handover `6343c86c`. Civil protection: the Tolmin CZ commander who proposed the drone `b3db1e48`. Mountain rescue: GRZS president `1e81e909`. Names not collected for the app ⚠.
- Where they speak: the Izobraževalni center za zaščito in reševanje Ig (handover venue) `6343c86c`; URSZR exercises `0797ba7e`.

## D. How the money flows
1. **State:** the government must submit the budget "do 1. oktobra tekočega leta" (28. člen ZJF) `af918091`; the budget papers include the "proračunski memorandum" `af918091`.
2. **Towns:** own budget; the mayor may propose two years together within the council's term `af918091`.
3. **Fire:** fire units are paid from "proračuna Republike Slovenije in občine", insurers and companies, own income, and gifts (44. člen ZGas) `33d03219`; a postal levy in fire safety month goes to GZS `33d03219`.
4. **EU money:** cross-border Interreg projects (GZS drone manual, "Italia Slovenia 2014-2020") `6d248f9a`; HITRO 2 (Gasilska zveza Črnomelj) `fd457ba2`.
5. **Donations:** Telemach gave GZS a drone "vrednen 15.000 evrov" and 5,000 EUR in cash (2022) `ffb50b2a`.
6. **Vendor-funded models:** none found ⚠.

## E. Buying routes and money bands
1. **Law:** Zakon o javnem naročanju (ZJN-3), Uradni list RS, št. 91/15 with amendments up to ZOUL (2025), "neuradno prečiščeno besedilo št. 8" `3329ba91`.
2. **Floor:** the law applies from "40.000 eurov za javno naročilo blaga ali storitev ali projektni natečaj" and "80.000 eurov za javno naročilo gradenj" (21. člen) `3329ba91`. Below that (evidenčna naročila) the buyer must keep a record and publish each February the list of orders "enaka ali višja od 10.000 eurov brez DDV" `3329ba91`, `566067ed`.
3. **Bands (without DDV):**

| Band | Goods, services | Works | Proof |
| --- | --- | --- | --- |
| Evidenčno naročilo (law does not apply) | below 40,000 EUR (50,000 EUR utilities) | below 80,000 EUR | `566067ed` |
| Naročilo male vrednosti | from 40,000 EUR to the EU threshold | from 80,000 EUR | `566067ed` |
| EU threshold from 1 Jan 2026 | 140,000 EUR (central bodies), 216,000 EUR (others), 432,000 EUR (utilities) | 5,404,000 EUR | `dba580be` (lead) ⚠ |

   The ministry page still shows the older EU band ("nižja od 215.000 EUR", works "5.382.000 EUR") `566067ed`.
4. **Utilities and defence:** utilities (infrastrukturno področje) 50,000 EUR for goods and services `566067ed`; defence and security rules not read ⚠.
5. **Frameworks and central buying:** not researched ⚠ (the state's central buyer is the public administration ministry's procurement directorate ⚠).
6. **Joint buying:** joint tenders exist (Mestna občina Kranj with others, TED 2024, not saved) ⚠.
7. **Drone services and rental:** not researched ⚠.
8. **Innovation and pilots:** none found ⚠.
9. **Gifts:** GZS accepted a donated drone `ffb50b2a`; who decides for a public body: not researched ⚠.
10. **Urgency and single supplier:** a career fire unit used "Postopek s pogajanji brez objave" for a rescue vehicle (TED 2026, not saved) ⚠.
11. **Changes in the last 24 months:** EU thresholds 1 Jan 2026 `dba580be`; ZOUL (Oct 2025), the law on publishing in the Uradni list, is the latest amendment `3329ba91`; what it changes in ZJN-3 not read ⚠. No pending ZJN-3 bill found ⚠.
12. **Complaints:** DKOM (Državna revizijska komisija) ⚠ not saved.

## F. Permissions to fly drones and docks
1. **State aircraft:** "Državni zrakoplovi ... se uporabljajo za vojaške, policijske, carinske in druge podobne aktivnosti, kar so državne aktivnosti, ali podobne dejavnosti ali storitve, ki se v javnem interesu izvajajo s strani ali v imenu organa z javnimi pooblastili ... Državna aktivnost se presoja glede na namen leta" (2. člen ZLet-1) `4d6f06ea`. Police drones follow the general rules but may depart from them when needed (114.a člen ZNPPol) `2242b824`.
2. **Registration:** with the Javna agencija za civilno letalstvo under the EU rules `e39f4580`; public register ⚠.
3. **Pilots:** ZRP pilots need the A1/A3 and A2 certificates and an operational course set by the minister (9. člen of the 2023 rule) `5fde50c0`; GZS has its own "Operativni priročnik za delo z brezpilotnimi zrakoplovi" (rev. 01, Jan 2021) `6d248f9a`.
4. **BVLOS and docks:** ZRP pilots may fly "zunaj vidnega polja" "na višini do 150 metrov od najbližje točke na zemeljski površini do razdalje enega kilometra", two kilometres with an observer, or without a distance limit at 50 metres over unpopulated land (8. člen) `5fde50c0`. Luka Koper's tender includes the documents and training "za pridobitev operativnega dovoljenja za delo s sistemi" `952c6eaf`. No rule names a dock ⚠.
5. **Airspace:** geographical zones published by the agency; police may ask for zones where flights are "prepovedane ali omejene" (17. člen Uredbe) `4ce1ba8e`; CAA offers an interactive zone map `e39f4580`.
6. **Camera and privacy:** the Information Commissioner gave an opinion on police drones (15 Feb 2015) `beee8eea`; the Constitutional Court upheld the third indent of 114.a člen (2019) `52c4ee33`; police must tell people of the use unless that would defeat the task `2242b824`.
7. **Dock site permits:** not researched ⚠.
8. **Civil operators:** CAA (Javna agencija za civilno letalstvo) `4ce1ba8e`, `e39f4580`.
9. **Public records:** URSZR's list of ZRP operators (not public on a saved page ⚠) `5fde50c0`.
10. **Dock permit time:** not found ⚠.
11. **Chinese drones:** no law, guidance or ban found ⚠. Delo (Jul 2025): "Omejujemo kitajsko opremo 5G, pri brezpilotnih letalnikih pa smo odvisni od njihove tehnologije" `71026e56`. The 2018 police tender allowed "enakovrednih brezpilotnikov drugih proizvajalcev" `5636f8d7`.
12. **Counter-drone (kept apart):** police measures also apply to drones (56. člen ZNPPol) `2242b824`; the 2018 police buy included "dva kompleta motilcev signalov" `5636f8d7`; Luka Koper's lot 2 is a drone detection system `952c6eaf`.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts, laws | pisrs.si | Government (PIS RS) | Laws, consolidated texts, local acts | Free | Allows all but `/iskanje` | Data calls carry a proof-of-work check; Firecrawl renders pages | `2242b824`, `3329ba91`, `5fde50c0` | Proof pages | None |
| 1 | Accounts | gov.si; stat.si | Government; SURS | Municipalities, ministries | Free | gov.si blocks `/admin`, `/resources`, `/pomoc`; stat.si redirects (`302`) | SiStat PxWeb | `b21cdc29` | Universe import | None |
| 1 | Accounts | policija.si | Police | Units, news | Free | No answer to curl; one page saved through the app, one timed out | None | `af7b9474` | Newsroom feed ⚠ | None |
| 2 | Decisions | Town pages (jesenice.si, tolmin.si) | Občine | Internal rules, purchases | Free | jesenice.si Joomla default; tolmin.si no answer | None | `162773d4`, `b3db1e48` | Saved search ⚠ | None |
| 3 | Tenders | TED, buyer country SVN | EU Publications Office | MNZ drone notices 2020 to 2022, Luka Koper | Free | As other countries | Search API | `7f9dcaa3`, `7b42b5e4` | Tender connector | None |
| 3 | Tenders | ejn.gov.si; enarocanje.si (Portal javnih naročil) | Ministry of Public Administration | National notices, guidance | Free | No robots file (`404`) | Documents API (enarocanje.si/api) | `566067ed` | Tender connector ⚠ | None |
| 4 | Budget | pisrs.si (ZJF); town budgets | State; občine | Budget rules | Free | As row 1 | As row 1 | `af918091` | Proof pages | None |
| 5 | Grants | Interreg, EU project pages | EU programmes | Cross-border fire projects | Free | ⚠ | ⚠ | `6d248f9a`, `fd457ba2` | Saved search ⚠ | None |
| 6 | Permission | caa.si; spot.gov.si | CAA; SPOT | Drone rules, zone map | Free | caa.si allows all, crawl-delay 10; spot.gov.si no robots file (`404`) | None | `7848c9ba`, `e39f4580` | Proof pages | None |
| 7 | Privacy | ip-rs.si; us-rs.si | Informacijski pooblaščenec; Ustavno sodišče | Opinions, rulings | Free | Both answer `403` to the robots call; pages saved | None | `beee8eea`, `52c4ee33` | Saved search ⚠ | None |
| 8 | Parliament | dz-rs.si | Državni zbor | Questions, answers | Free | No answer to curl | None seen | none on drones found | Manual ⚠ | None |
| 9 | Training | gasilec.net (GZS); sos112.si | GZS; URSZR | Drone manual, URSZR news | Free | gasilec.net WordPress default; sos112.si TLS handshake fails | PDF | `6d248f9a` | Proof pages | None |
| 10 | Events | Ig training centre, URSZR exercises | URSZR | Exercises | Free | ⚠ | ⚠ | `0797ba7e` | Event pages ⚠ | None |
| 11 | News | delo.si; rtvslo.si; dnevnik.si; 24ur.com; slovenskenovice.delo.si; sierra5.net | Delo; RTV SLO; Dnevnik; Pro Plus; Sierra5 | Police, fire, rescue drone stories; Delo is partly behind a paywall | Free / paid | delo.si blocks a few service paths; rtvslo.si `410`; dnevnik.si no rule for `*` or Claude; 24ur.com crawl-delay 2 | RSS ⚠ | `5636f8d7`, `71026e56`, `1e81e909` | Saved search | None |
| 12 | Dealers | onedrone.com | OneDrone | DJI Enterprise and DJI Dock offers | Free | WordPress default, cart paths blocked | None | `bfed7d5e`, `bf87e28c` | Lead only | None |
| 13 | Competitors | none found ⚠ | | | | | | | | |
| 14 | Job ads | not searched ⚠ | | | | | | | | |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of paywalled Delo pages | Free | Not checked | Wayback API | none used | Fallback in the collectors | None |

Other hosts checked: luka-kp.si empty `*` group (all allowed); forum-media.si blocks one e-page path; grzs.si no robots file (`404`); fraport-slovenija.si redirects (`301`).

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Slovenian pages only.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Slovenian list and `SI` is not in `COUNTRY_LANGUAGE`, so Slovenia is searched with the English words. Slovenian pages use dron `1e81e909`, brezpilotni letalnik `5636f8d7` and brezpilotni zrakoplov `2242b824`, none of which is on the English list; DJI Dock appears only as a product name `bf87e28c`. A Slovenian list (`sl`) and `SI: "sl"` are needed.

1. **Drone:** dron, droni, dronov `1e81e909`; brezpilotni letalnik, brezpilotnih letalnikov `5636f8d7`; brezpilotni zrakoplov, brezpilotne zrakoplove `2242b824`; sistemi brezpilotnih zrakoplovov `5fde50c0`; pilot na daljavo `5fde50c0`.
2. **Dock:** "avtomatskim vzletanjem in pristajanjem iz fiksne platforme" `952c6eaf`; "Avtomatske postaje za samodejne lete 24/7" `bfed7d5e`; "DJI Dock" `bf87e28c`, `5a8be515`. ⚠ Not seen on SI pages: dronska postaja, dok, dron v škatli.
3. **DFR:** no Slovenian phrase found ⚠.
4. **DJI as written:** "kitajsko podjetje DJI" `5636f8d7`; "DJI matrice 30T" `6343c86c`; "dji Matrice 30T" `ffb50b2a`; "DJI Matrice 4E, 4T, 4TD in 400" (dealer) `bfed7d5e`; "DJI Dock" `5a8be515`.
5. **Competitors and dock players:** none found ⚠. Dealers and suppliers: OneDrone (ONEDRONE, sodobne tehnologije, d.o.o.) `7f9dcaa3`; Elektronika Naglič, Sinergija MCI, Webo.si (HITRO 2) `eb60238e`.
6. **Agencies:** policija, generalna policijska uprava, policijske uprave, policijske postaje `75fc29e1`; Letalska policijska enota `af7b9474`; poklicne gasilske enote, prostovoljno gasilsko društvo `33d03219`; Gasilska zveza Slovenije `33d03219`; Civilna zaščita `a36bc8bc`; Uprava za zaščito in reševanje `0797ba7e`; Gorska reševalna zveza Slovenije `1e81e909`; finančna uprava, finančni uradi `2610d415`; občinski štab civilne zaščite `b3db1e48`.
7. **Procurement:** javno naročilo, evidenčna naročila `566067ed`; naročilo male vrednosti `566067ed`; sklop `952c6eaf`; naročilnica `162773d4`; ponudba `162773d4`; e-javna naročila `5636f8d7`; portal javnih naročil `566067ed`.
8. **Decision and budget:** občinski proračun, občinski svet, župan `586a4bb4`; proračunski memorandum `af918091`; odredbodajalec `162773d4`.
9. **Permission:** operativnega dovoljenja `952c6eaf`; zunaj vidnega polja `5fde50c0`; geografska območja `4ce1ba8e`; državni zrakoplovi `4d6f06ea`; operator ZRP `5fde50c0`.
10. **Counter-drone (keep apart, not DFR):** motilcev signalov `5636f8d7`; "Sistem za zaznavanje brezpilotnih zrakoplovov" `952c6eaf`.
11. **Events:** vaja (exercise) `0797ba7e`; usposabljanje `5fde50c0`.

Suggested Slovenian list: drone: dron, droni, brezpilotni letalnik, brezpilotni zrakoplov; dock: "DJI Dock", "fiksne platforme", "avtomatskim vzletanjem" ⚠ (owner to approve).

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Luka Koper d.d. | drones with automatic take-off and landing from a fixed platform, plus detection; 130,830 EUR (estimate 152,000 EUR), OneDrone, Nov 2025 | **Dock-type system; maker not named** ⚠ | TED award | `7f9dcaa3`, `952c6eaf` |
   | Police (MNZ) | 24 drones of five types, all DJI, plus two jammer sets (2018); later MNZ drone notices 2020 to 2022 | No dock; DJI | News; TED titles | `5636f8d7`, `8850a367` |
   | Gasilska zveza Slovenije | donated "DJI matrice 30T", 15,000 EUR (2022) | No dock; DJI | News (two outlets) | `6343c86c`, `ffb50b2a` |
   | PGD Ptuj | a drone for searches and interventions | No dock; maker not named | Own page | `2621bb01` |
   | Občina Tolmin (civil protection) | drone for 10,000 EUR from the town budget (2024) | No dock | Town page | `b3db1e48` |
   | GRZS | one drone, two planned (2023) | No dock | News | `1e81e909` |

2. **DJI dealers who sell to public bodies:** OneDrone supplied the GZS drone `ffb50b2a`, won the Luka Koper system `7f9dcaa3` and a HITRO 2 lot `eb60238e`; it sells DJI Docks `bfed7d5e`. FlytBase partner status: not known ⚠.
3. **Competitors and dock networks:** none found ⚠.
4. **Training, associations, media:** GZS drone manual `6d248f9a`; trade media Sierra5 `ffb50b2a`.
5. **Parliament:** no question on police drones found (search, Nov 2026) ⚠.
6. **Price benchmarks:**
   - Luka Koper drone and detection system: 130,830 EUR awarded, 152,000 EUR estimated (VAT not stated) `7f9dcaa3`.
   - DJI Matrice 30T: "vrednen 15.000 evrov" (donation) `ffb50b2a`.
   - Search drones for mountain rescue: from "približno deset tisoč evrih" `1e81e909`; Tolmin 10,000 EUR budget `b3db1e48`.
   - DJI Dock price in Slovenia: not on a saved page ⚠.
7. **Dealer channel:** OneDrone is the one dealer seen on public drone awards `7f9dcaa3`, `eb60238e`.

## J. Gaps and owner decisions
1. **Ask Luka Koper (or OneDrone) which system it bought** under TED 736414-2025: a DJI Dock, and which software? This decides the first Slovenian lead `7f9dcaa3`, `bf87e28c`.
2. **Police fleet:** the Delo article (Jul 2025, paywalled) gives the fleet size and the ministry's view on DJI; get the full text by hand `71026e56`.
3. **Approve a Slovenian word list** and `SI: "sl"` (block H).
4. **PIS RS:** keep using Firecrawl for law pages (its data calls carry a proof-of-work check), or paste law texts by hand?
5. **Gaps (not reached):** number of policijske uprave on a saved page; URSIKS, Vojaška policija, FURS drone use; NMP and HNMP; Fraport Slovenija (Ljubljana airport); DKOM rulings; the state central buyer and frameworks; a second and third municipal signing rule; MNZ drone tender winners and values (enarocanje.si); job ads.
6. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not cited (do not cite):
- `768408f9` pisrs.si ZAKO1356: a wrong guess of the ZVNDN id (it is a law on farm product quality); ZVNDN is `a36bc8bc`.
- `4dd8c58c` pisrs.si MP_PRAV467: Občina Osilnica's 2001 rule on small purchases under the old ZJN-1, out of date.
- `229ab1eb` delo.si on Luka Koper drones (Jan 2021): paywalled, only the lede was saved.
- `0e1e6177` OneDrone DJI Dock 3 webinar page: 263 characters, no text.
- Every SI page's title was checked against its address: apart from `768408f9` (a different law under a guessed id), no mix-up found.

## Full page ids
Every id in this file, in full (sorted):
```
0797ba7e-7d69-4fa2-86f3-016e07524244 0e1e6177-7cf2-4348-8b8b-af883245ec4b
0eb24478-1109-44df-b499-58a5745d515f 162773d4-8284-4ee7-836f-7bf5092227d7
1e81e909-49a9-45a4-9054-07e72911b852 2242b824-498a-4c88-a987-7c0396530228
229ab1eb-2094-4cf1-885e-6345b7530c4e 2610d415-5900-43a5-ad00-f649854022c3
2621bb01-6137-4222-9917-8bee3f1f7175 3329ba91-c9a8-4532-be6f-6ab129349956
33d03219-2b76-421e-8de4-7cb64cd570aa 3f100fc4-c18f-4093-9a77-c79a78c107a0
4ce1ba8e-6a2d-4312-b9cd-53709e95d6d0 4d6f06ea-65e3-4266-8122-5c969f3aa11d
4dd8c58c-4034-43cb-b34b-35bfb5158ef7 52c4ee33-3b41-4b4a-8932-95811924ef2f
5636f8d7-c2c7-49b9-80ab-1abc416c592d 566067ed-295a-4926-a589-db3866813047
586a4bb4-7b26-414c-ba47-994b8faf3342 5a8be515-8baf-4acc-983d-8d34f55436eb
5fde50c0-dd0b-4e2c-a1c9-7504d7f8515c 6343c86c-2b07-4402-b4d7-769babf19818
6d248f9a-9951-492f-ae7d-114af1bb180e 71026e56-fa3c-49d9-8072-b137aa99bd75
75fc29e1-cf7d-4307-9394-153d081b72de 768408f9-80d8-4a76-b792-2257eeca26e5
7848c9ba-7300-4235-aad3-798fabf89961 7b42b5e4-3e20-45cc-9455-d396d142cc13
7f9dcaa3-3142-4826-9671-5252ff7df40b 8850a367-31d4-4506-b5b4-033ce3c99fbc
952c6eaf-2596-41a8-a783-5e3f2f32993c a36bc8bc-735d-4893-a2c1-f3aaadb8db13
af7b9474-e620-4699-a283-f4889636f71a af918091-78d8-49ea-a7c3-52d3f1889ff4
b21cdc29-7205-4ab2-a9a6-87df0c9531c0 b3db1e48-03de-4363-885f-67f6d79e17de
bd9984d4-0cd1-43ab-bd83-1cda7b483189 beee8eea-7b10-4acd-beaf-88bff95d612e
bf87e28c-66d0-4b29-95f1-f99340f341c2 bfed7d5e-5e49-4029-b3b6-2933bf174bd2
dba580be-f597-47a8-ad79-d45bc4ba42c4 e39f4580-03f5-41b1-8e7f-61f7be8deebb
eb60238e-5b04-40e0-ac7b-df448229f872 f61503aa-7de0-4bcc-95de-84acce5aa23b
f874fd34-56e2-4481-b076-a4690e615a37 fd457ba2-e0ea-45f3-bc1f-3b6873212ccf
ffb50b2a-9efa-4262-9219-4dc65f3088f5
```
