# Iceland: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 5 to 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show IS <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are ISK (kr.) as printed, án virðisaukaskatts (net of VAT) where the page says so. Icelandic pages write thousands with dots (20.657.000 kr.) and decimals with a comma. For a rough EUR figure: reglugerð 495/2026 implements EU regulation 2025/2152, whose state goods amount is 140 000 euro, and sets it at 20.657.000 kr., so about 147.5 kr. to the euro ⚠ (our reading; the euro amount is not on the Icelandic page) `12484a3d`. Laws are saved from althingi.is (`lagas/nuna/<year><nr>.html`), which sits behind a Cloudflare check; those pages came through the app's Firecrawl fallback and several are cut short (about 65k characters). Firecrawl was stopped mid-task on the coordinator's credit alarm, so some official pages could not be added (block J).

## Summary
- **The North East police fly docked DJI drones across the region, and the official buying letter names "DJI Dock 3".** Lögreglan á Norðurlandi eystra has eight drones "á Siglufirði, Ólafsfirði, Dalvík, í Þingeyjarsveit, á Húsavík, á Þórshöfn og tveir á Akureyri", plans "dokkudróna í Hrísey og Grímsey", flies all of them from Akureyri, and "Hver dróni kostar þrjár milljónir" (RÚV, 16 Jun 2026) `327d74fe`. The police chief's letter asked six municipalities for "2,5 milljóna króna styrk á hverju um sig" and named "dróna af gerðinni DJI Dock 3"; six were ordered at first (Vísir, undated on the saved page ⚠; the address suggests 2025) `b3725c6c`. That the eight on RÚV are the same DJI Dock 3 model is our reading ⚠.
- **The capital-area police run five dock drones; the maker is not named.** "Á höfuðborgarsvæðinu eru drónarnir fimm talsins og staðsettir í þar til gerðum boxum, eða dokkum, á þaki lögreglustöðvanna fjögurra auk bæjarskrifstofu Mosfellsbæjar"; "Um 480 sinnum á þessu ári hafa dokkudrónar verið ræstir út sem fyrsta viðbragð á vettvangi"; Neyðarlínan passes the call to the Ríkislögreglustjóri communications centre, which launches the drone (RÚV, 16 Jun 2026) `327d74fe`. No saved page names the dock maker ⚠.
- **Grindavík has had a DJI Dock since November 2023 (vendor pages only).** "Installed on November 16, 2023", run by "the Icelandic Civil Protection", with FlightHub2 (DJI) `443cec24`; "the DJI Dock with Matrice 30T and M300 RTK" (DJI press release, 18 Jul 2024) `c28d7c9e`. RÚV confirms such drones were "fyrst notaðir til eftirlitsflugs í kringum jarðhræringarnar í Grindavík" but does not name DJI `327d74fe`.
- **Police, Coast Guard and civil protection may skip the permit and risk assessment.** Reglugerð 1360/2024, 1. gr.: "Lögreglu, Landhelgisgæslu, Almannavörnum og viðbragðsaðilum á þeirra vegum er heimilt að víkja frá kröfum sem snúa að umsókn um leyfi og framkvæmd áhættumats í störfum sínum þegar aðstæður krefjast þess"; in force since Nov 2024 `1b6ac659`. The aviation act leaves public bodies' aircraft to a ministerial regulation (lög 80/2022, 92. gr.) `89faeb1c`; none was found ⚠. No Icelandic rule names a dock ⚠.
- **No policy on Chinese drones was found** (no law, guidance, ministry statement or Alþingi question on DJI) ⚠. The police name DJI in their own funding letter `b3725c6c`.
- **State bodies buy through Fjársýsla ríkisins, and the 2026 thresholds are set.** Since 1 Aug 2024 "Fjársýsla ríkisins skal fara með hlutverk miðlægrar innkaupastofnunar á vegum ríkisins" (reglugerð 895/2024) `1fe9f3e2`. Reglugerð 495/2026 (published "19. maí 2026", in force at once): state goods and services 20.657.000 kr., municipal goods and services 31.871.000 kr., works 797.372.000 kr.; national works 75.800.000 kr.; national goods and services equal the EEA amounts `12484a3d`. **TED holds no Icelandic drone notice** (buyer country ISL, searched 5 Nov 2026 through TED's search API; the empty searches are not pages) ⚠; both police dock buys sit below the thresholds `327d74fe`, `b3725c6c`.
- **The police are being reorganised:** a draft bill would cut the lögregluembætti "úr níu í þrjú", with new offices from "1. janúar 2028" (consultation, Oct 2026; not law) `61d4e4a5`. Today there are nine districts `84843ca2`.
- **Recommendation: Iceland has the most explicit DJI Dock deployments found so far at public-safety bodies.** Two police districts run docks for first response `327d74fe`, one of them by the DJI Dock 3 name `b3725c6c`, and civil protection ran a DJI Dock at Grindavík `443cec24`. No Chinese-drone policy stands in the way ⚠. **To confirm before any lead counts as Confirmed:** an official police or municipal page (lögreglan.is, a municipal minute on the grant, or a Fjársýslan or police purchase record) that names DJI Dock; the capital-area maker; the dealer; and the buying route (direct buy below threshold, or through Fjársýslan) ⚠.

## A. Country basics

### A1. Languages
- Icelandic is the language of every official page read here (laws, regulations, ministries, agencies) `a78dd130`, `12484a3d`, `61d4e4a5`. ⚠ The language law (lög 61/2011 um stöðu íslenskrar tungu og íslensks táknmáls) was not saved (althingi.is, see J). No second official language found ⚠. Some bodies add English pages (island.is, Samband) `b7fc2a88`, `6940ef09`.

### A2. Levels of government
| Level | Icelandic word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | ríki: ráðuneyti and ríkisstofnanir (A1 and A2 parts) | ⚠ no register count saved | Each agency is a buyer, but tenders go through Fjársýslan, except four bodies with an "útboðsleyfi" (Framkvæmdasýslan - Ríkiseignir, Vegagerðin, Landspítalinn, Sjúkratryggingar Íslands) | `1fe9f3e2` |
| Regional state offices | sýslumenn: "Landið skiptist í níu umdæmi sýslumanna" | 9 | Yes ⚠ (not relevant to drones) | `94bd7a85` |
| Police districts | lögregluumdæmi: "Landið skiptist í níu lögregluumdæmi" | 9 | Each lögreglustjóri runs "daglega stjórn og rekstur lögreglunnar í umdæminu"; buying of equipment is overseen by Ríkislögreglustjóri (block C) | `84843ca2` |
| Municipality | sveitarfélag | 63 in May 2024; 62 after Borgarbyggð and Skorradalshreppur merged on 31 May 2026 ⚠ (our count); HMS says the fire services serve "61 sveitarfélög" ⚠ (gap not explained) | Yes: own tax base, budget and buyer; "Sveitarstjórn hefur ákvörðunarvald um nýtingu tekjustofna, lántökur og ráðstöfun eigna" (sveitarstjórnarlög 138/2011) | `6940ef09`, `71632c9b`, `a7f212b6`, `9b554689`, `f738d8e7` |
| Joint municipal body | byggðasamlag (sveitarstjórnarlög 94. gr.), or a service contract (92. gr.) | For fire: 5 byggðasamlög | A byggðasamlag is its own buyer ⚠ (our reading; HMS says members "framselja" tasks to it) | `9b554689` |

- No county or region level with its own elected council was found ⚠; landshlutasamtök sveitarfélaga are associations named in lögreglulög 6. gr. `84843ca2`.

### A3. Reforms in the last 5 years (since Nov 2021)
- **Central purchasing moved to Fjársýslan (in force 1 Aug 2024).** Lög 64/2024 amended lög 120/2016 ("tóku gildi 29. júní 2024") `a78dd130`; reglugerð 895/2024 "tekur gildi 1. ágúst" and names Fjársýsla ríkisins the central purchasing body; it repeals "reglugerð nr. nr. 755/2019" `1fe9f3e2`. ⚠ The Fjársýslan news "Fjársýsla ríkisins tekur við verkefnum Ríkiskaupa" was found but not saved.
- **National goods and services threshold raised to the EEA level (in force 29 Jun 2024).** Lög 120/2016, 23. gr., footnote "L. 64/2024, 5. gr." `a78dd130`. Before that, municipal rules show a national threshold of "Vöru- og þjónustusamningar 15.500.000 kr." (Grímsnes- og Grafningshreppur rules of 17 Feb 2021) `bec889cc`.
- **Municipal mergers.** The count went from 124 in 2000 to 63 in May 2024 `6940ef09`. Borgarbyggð and Skorradalshreppur: merger confirmed 5 Mar 2026, in effect "31. maí 2026"; the name stays "Borgarbyggð" `71632c9b`, `a7f212b6`. ⚠ The ministry's merger page (Árneshreppur and Kaldrananeshreppur referendums) saved only 803 characters (see Saved but not cited).
- **Police: from nine offices to three (proposed, not law).** "lagt til að lögregluembættum verði fækkað úr níu í þrjú þannig að til verði tvö stór og öflug lögregluembætti á landsbyggðinni og eitt á suðvesturhorninu"; "Gert er ráð fyrir að ný lögregluembætti taki til starfa 1. janúar 2028"; draft in samráðsgátt, comments to 25 Oct (dómsmálaráðuneytið, Oct 2026) `61d4e4a5`. ⚠ The bill text (samráðsgátt mál 4345) was not saved.
- **Fire services roadmap (proposal).** HMS "Vegvísir að framtíðarskipulagi slökkviliða" (May 2026) calls for "kerfisbreytingu á skipulagi slökkviliða" `9b554689`. ⚠ Its proposals chapter is beyond the saved part.
- **Environment agencies (in force 1 Jan 2025).** "Stofnanirnar tóku til starfa 1. janúar 2025, en ný Umhverfis- og orkustofnun tók við starfsemi Orkustofnunar og hluta af starfsemi Umhverfisstofnunar, en Náttúruverndarstofnun tók við Vatnajökulsþjóðgarði"; Náttúrufræðistofnun, Landmælingar Íslands and RAMÝ merged in 2024 `4b580304`. ⚠ The Land og skógur merger is not on a saved page.
- ⚠ Customs (tollgæsla inside Skatturinn) is not on a saved page.

### A4. EU, EEA or neither, and which EU rules apply
- **EEA, not EU.** Lög 120/2016 cites "XVI. viðauki tilskipun 2007/66/EB, 2009/81/EB, 2014/23/ESB, 2014/24/ESB, 2014/25/ESB" under "EES-samningurinn" `a78dd130`. EEA thresholds follow EU regulations: 495/2026 implements "reglugerð framkvæmdastjórnarinnar (ESB) 2025/2152" `12484a3d`.
- **WTO GPA:** the same amounts apply to tenders under the WTO agreement (reglugerð 360/2022) `022333fc`.
- **Schengen:** Iceland draws on the EU border fund (block D) `0f2bd76c`.
- **Drone rules:** EU 2019/945 and 2019/947 apply through EEA decision 115/2023, put into Icelandic law by reglugerð 1360/2024 (block F) `1b6ac659`.

## B. The accounts, per segment

| Segment | Body or bodies | Count | Separate buyer? | Proof |
| --- | --- | --- | --- | --- |
| Police (national) | Ríkislögreglustjóri: national tasks; the "almenna deild" has "umsjón með kaupum á ökutækjum, búnaði og fatnaði lögreglu"; also "málefni almannavarna" | 1 | Yes | `84843ca2` |
| Police (districts) | Lögreglustjórinn á höfuðborgarsvæðinu, á Vesturlandi, á Vestfjörðum, á Norðurlandi vestra, á Norðurlandi eystra, á Austurlandi, á Suðurlandi, á Suðurnesjum, í Vestmannaeyjum | 9 (3 from 2028 if the bill passes) | Yes, each an embætti; equipment buying overseen by Ríkislögreglustjóri ⚠ (our reading of 5. gr.) | `84843ca2`, `61d4e4a5` |
| Civil protection | Ríkislögreglustjóri (state); "Í hverju sveitarfélagi starfar almannavarnanefnd", which may be joint; a "samhæfingar- og stjórnstöð" coordinates | Committees: no count saved ⚠ | Committees are not buyers; "Sveitarstjórnir ráða starfsmenn almannavarnanefnda og greiða kostnað" | `d7ec264e` |
| Fire and rescue | Slökkvilið, run by municipalities: "Á Íslandi eru 31 slökkvilið"; byggðasamlög: "Slökkvilið höfuðborgarsvæðisins, Brunavarnir Suðurnesja, Brunavarnir Dala, Reykhóla og Stranda, Brunavarnir Árnessýslu og Brunavarnir Rangárvallasýslu"; 1.459 firefighters, 76 stations | 31 | 26 single municipalities and 5 byggðasamlög; joint services by written contract (lög 75/2000, 14. gr.) | `9b554689`, `7a12e73f` |
| Fire supervisor | Húsnæðis-, mannvirkja- og skipulagsstofnun (HMS) approves each brunavarnaáætlun | 1 | Yes | `9b554689`, `7a12e73f` |
| Ambulance | "Sjö slökkvilið landsins sjá um framkvæmd sjúkraflutninga að öllu leyti eða að hluta"; the rest by heilbrigðisstofnanir ⚠; vehicles via Rauði krossinn ⚠ (Alþingi papers, not saved) | ⚠ | ⚠ | `9b554689` |
| 112 centre | Neyðarlínan ohf.: "sér um neyðar- og öryggisþjónustu á Íslandi og starfrækir til þess 112"; law: "Rekstur vaktstöðvar samræmdrar neyðarsvörunar skal vera í höndum hlutafélags" | 1 | A public limited company; ⚠ owners not on a saved page | `ddbba637`, `b8199172` |
| Sea, air and land SAR (state) | Landhelgisgæsla Íslands (LHG): "Leitar- og björgunarþjónusta við sjófarendur", "Aðkallandi sjúkraflutningar", "Aðstoð við almannavarnir" | 1 | Yes; tenders through Fjársýslan `8e12dc7f` | `ee5ce1d0` |
| Volunteer SAR | Slysavarnafélagið Landsbjörg: "93 björgunarsveitir", "um 4000 sjálfboðaliðum" | 93 teams | An association, not a public buyer ⚠; each team may buy for itself ⚠ | `957f43b1` |
| Coast guard and border | LHG (sea, EUROSUR equipment); Keflavík border control by Ríkislögreglustjóri ⚠ | | | `0f2bd76c`, `ee5ce1d0` |
| Customs | Skatturinn (tollgæsla) ⚠ not on a saved page; EMSA lists "the customs directorate" among drone-data users (2019) | | ⚠ | `9cd207cd` |
| Prisons | Fangelsismálastofnun ríkisins "rekur fjögur fangelsi": Hólmsheiði, Litla-Hraun, Kvíabryggja, Sogn | 1 buyer, 4 prisons | Yes, one buyer | `eec8969f` |
| Military police, gendarmerie | None found ⚠ | 0 | | ⚠ |
| Airports | Isavia ohf. (Keflavík) ⚠; Innanlandsflugvellir ehf., "sjálfstætt félag í eigu Isavia ohf.", runs "12 áætlunarflugvelli" | 2 companies | Yes; utilities rules may apply (block E) ⚠ | `f4fe49e6` |
| Ports | Hafnarsjóðir owned by municipalities or hafnasamlög: "nú eiga 35 hafnarsjóðir aðild að sambandinu" (Hafnasamband Íslands) | 35 members ⚠ (not every port is a member) | Each hafnarsjóður or hafnasamlag ⚠ | `90fc919b` |
| Environment | Umhverfis- og orkustofnun; Náttúruverndarstofnun (incl. Vatnajökulsþjóðgarður); Náttúrufræðistofnun | 3 | Yes, state bodies | `4b580304` |
| Forestry and land | Land og skógur ⚠ not on a saved page | | | ⚠ |
| Municipalities | 62 ⚠ (see A2) | | Yes | `6940ef09`, `71632c9b` |

- **Official lists:** police districts in lögreglulög 6. gr. `84843ca2`; fire services in HMS's roadmap (Tafla 2 is an image; the 31 names are not in the saved text ⚠) `9b554689`; prisons `eec8969f`; airports `f4fe49e6`. ⚠ Municipal register (Hagstofa or Þjóðskrá list) not saved; Landsbjörg's team map loads by script and names no teams in the text `957f43b1`.
- **Shared bodies:** fire byggðasamlög `9b554689`; joint almannavarnanefndir `d7ec264e`; the district aðgerðastjórn joins the lögreglustjóri, the almannavarnanefnd, "Slysavarnafélagsins Landsbjargar" and "Rauða kross Íslands" `d7ec264e`; samstarfsnefndir between police and municipalities `84843ca2`.
- **Non-state bodies:** Landsbjörg `957f43b1`; Rauði krossinn `d7ec264e`; Neyðarlínan ohf. `ddbba637`; Isavia companies `f4fe49e6`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought

### Police
1. **Need:** the district. The North East chief wrote to the councils of the six largest municipalities: "tilraunaverkefni til tveggja ára" with drones "sendir á vettvang" where police are not staffed around the clock `b3725c6c`. In the capital area the dock drones are launched by the Ríkislögreglustjóri communications centre `327d74fe`. Drone teams also fly at events ("law enforcement drone flights", Reykjanesbær, Sep 2025) `b7fc2a88`.
2. **Case document:** for the North East trial, the police chief's letter (bréf) to the councils, and each council's minute (bókun) `b3725c6c`. ⚠ The minutes themselves were not saved.
3. **Purchase:** Ríkislögreglustjóri's almenna deild "hafi umsjón með kaupum á ökutækjum, búnaði og fatnaði lögreglu" (lögreglulög 5. gr.) `84843ca2`. Above the thresholds the tender is run by Fjársýslan (895/2024, 3. gr.) `1fe9f3e2`. The North East police "hefur þegar pantað sex dróna ásamt nauðsynlegum búnaði" `b3725c6c`; who signed is not stated ⚠.
4. **Budget:** fjárlög per embætti ⚠ (line items not saved); the 2027 bill protects "löggæslustarfsemi" from part of the cuts `787c39bb`. North East trial cost: "30 milljónir króna og þar af 15 milljónir við kaup á búnaði" `b3725c6c`.
5. **Supervision:** disputes between Fjársýslan and a state buyer on tender choice go to the ministry (895/2024, 3. gr.) `1fe9f3e2`.
6. **Cost sharing:** municipalities were asked to co-fund a state police trial: Akureyrarbær and Dalvíkurbyggð agreed; Þingeyjarsveit deferred; Norðurþing refused, "enda á framfæri Ríkisins að sinna löggæslu" `b3725c6c`.

### Coast Guard (LHG)
- Run by a forstjóri; "Skipurit Landhelgisgæslu Íslands skal staðfest af ráðherra" (lög 52/2006) `ee5ce1d0`. Money for craft: "Fé úr Landhelgissjóði skal varið til að fjármagna kaup eða leigu á skipum, loftförum eða öðrum tækjum" `ee5ce1d0`.
- Real chain (helicopters, not drones): Fjársýslan as buyer for LHG, award notice 2025 `8e12dc7f`.
- **Own drone use:** EMSA flies long-range drones for LHG: the Hermes 900 in 2019 the service "follows a request made by the Icelandic coast guard to EMSA" `9cd207cd`, and a Tekever AR5 from Hornafjörður in 2026 `eeae1f45`, `323fac78`. LHG's plan (Landhelgisgæsluáætlun) covers ships, aircraft and helicopters; no drone words were found in it `a1a14bbe`.

### Fire and rescue (slökkvilið)
1. **Need and case:** "Slökkviliðsstjóri vinnur brunavarnaáætlun ... og leggur hana fyrir sveitarstjórn" (lög 75/2000, 16. gr.) `7a12e73f`. The **brunavarnaáætlun** (fire protection plan) runs five years, is approved by HMS and the council, and sets "tækjabúnaði, mönnun" `9b554689`, `7a12e73f`.
2. **Budget and payer:** "Sveitarstjórn hver í sínu umdæmi ber ábyrgð á starfsemi slökkviliðs" `7a12e73f`; municipal spending on fire "rúmum sex milljörðum króna árið 2024" `9b554689`.
3. **Joint services:** a written contract; the members hire one slökkviliðsstjóri (14. and 15. gr.) `7a12e73f`. ⚠ Cost keys of the byggðasamlög not read.

### Municipalities (signing limits)
- The sveitarstjórn adopts the budget; the byggðarráð "semur drög að fjárhagsáætlun" `f738d8e7`. Investments over "20% af skatttekjum" need a special assessment (66. gr.) `f738d8e7`.
- **Reykjavík (rules of 21 Apr 2026):** below the thresholds the buyer must "gera verðfyrirspurn eða annan samanburð"; above them the winner goes to the **innkaupa- og framkvæmdaráð** "til samþykktar"; framework mini-tenders go to the council if "yfir kr. 100.000.000,- án virðisaukaskatts" `896ff0f4`.
- **Grímsnes- og Grafningshreppur (17 Feb 2021):** "Sveitarstjóri ber ábyrgð á innkaupum sveitarfélagsins í umboði sveitarstjórnar"; a written verðfyrirspurn from "1.000.000" kr. for goods and services `bec889cc`.
- **Range seen:** price inquiry from 1.000.000 kr. (small municipality) `bec889cc` to council approval only above 100.000.000 kr. (Reykjavík call-offs) `896ff0f4`. ⚠ Two rules read; Húnaþing vestra and Hornafjörður returned 404.

### Civil protection
- The almannavarnanefnd and lögreglustjóri write the hættumat and viðbragðsáætlanir with Ríkislögreglustjóri; Ríkislögreglustjóri sets "óvissustig, hættustig og neyðarstig" (lög 82/2008) `d7ec264e`.

### National drone plans (C10)
- Ríkislögreglustjóri's communications centre launches the capital-area docks and "Starfsfólk ríkislögreglustjóra er með aðgang að sömu drónum" `327d74fe`. DJI calls the Grindavík operator "the Icelandic Civil Protection" and its UAS "mobile team" `443cec24`. ⚠ No written national drone plan found.

### Native names in the chain
fjárlög (state budget) `787c39bb`; fjárhagsáætlun (municipal budget) `f738d8e7`; brunavarnaáætlun `7a12e73f`; verðfyrirspurn (price inquiry), rammasamningur (framework), örútboð (mini-tender) `896ff0f4`, `a78dd130`; útboðsleyfi (own tendering licence) `1fe9f3e2`; innkaupa- og framkvæmdaráð (Reykjavík) `896ff0f4`; styrk (grant), bókun (minute entry), fundargerðum (minutes) `b3725c6c`.

### Champions and where they speak (C11)
- **Police:** Ásgeir Þór Ásgeirsson, "aðstoðarlögreglustjóri hjá Lögreglunni á höfuðborgarsvæðinu", and Gunnar Ingi Þorsteinsson, "aðalvarðstjóri fjarskiptamiðstöðvar Ríkislögreglustjóra", speak for the capital docks `327d74fe`; Páley Borgþórsdóttir, lögreglustjóri, signed the North East letter `b3725c6c`; Arnar Thor Egilsson, "Drone Project Manager" at the National Commissioner (DJI vendor page) `443cec24`.
- **Where:** RÚV and Kastljós `327d74fe`, `1c827d4d`; Landsbjörg's "Björgun" conference `5ad9328b`. ⚠ No title for a fire or Coast Guard drone lead found.

## D. How the money flows
- **State bodies (police, LHG, prisons):** fjárlög. The 2027 bill was presented on 7 Sep 2026, with savings of "44,2 milljörðum króna", partly from "hagkvæmari opinberum innkaupum" and "sameiningu stofnana" `787c39bb`. ⚠ The public finance law (lög 123/2015) and the line items were not saved.
- **LHG:** also Landhelgissjóður, for buying or leasing craft `ee5ce1d0`.
- **Municipalities:** own tax base (útsvar ⚠ not quoted) and Jöfnunarsjóður sveitarfélaga, which evens out "mismunandi útgjaldaþörf og skatttekjur sveitarfélaga" `f38b194e`.
- **Municipal grants to state police:** the North East police asked for 2,5 million kr. from each of six municipalities `b3725c6c`.
- **Budget calendar:** municipal draft budget to the council "eigi síðar en 1. nóvember", adopted "þó ekki síðar en 15. desember"; no spending outside the budget without a viðauki (sveitarstjórnarlög 62. and 63. gr.) `f738d8e7`. State: bill in early September `787c39bb`. Fire plans: five-year brunavarnaáætlun `7a12e73f`.
- **Investment or operating:** Reykjavík requires a "Fjárheimild fyrir bæði stofnkostnað og rekstrarkostnað samnings" before buying `896ff0f4`. Municipalities may borrow (the council decides on "lántökur") `f738d8e7`.
- **EU/EEA money:** ISF Borders and Visa 2014 to 2020: "19.120.607,07 €" for Iceland; projects include "EES búnaður" for Keflavík border control at "312.464.339 kr." and "Eurosur búnaður" for LHG at "3.685.651 kr." `0f2bd76c`. The 2026 Coast Guard drone flights are EU-funded through EMSA `eeae1f45`. ⚠ BMVI 2021 to 2027, UCPM, Horizon Europe and Interreg (NPA) not on saved pages.
- **Provider-funded models:** EMSA's RPAS service, run by EMSA's contractor at Iceland's request (2019) `9cd207cd`. ⚠ No vendor-paid drone scheme found.
- **Fire costs:** a minimum fire service costs "um 310 milljónum króna" to start (March 2026 prices) and "um 97 milljónum króna" a year to run `9b554689`.

## E. Buying routes and money bands
- **Law:** lög um opinber innkaup nr. 120/2016, "Tóku gildi 29. október 2016", last changed by "L. 64/2024" `a78dd130`. Thresholds: reglugerð 360/2022 as changed by 1700/2024 and 495/2026 `022333fc`, `5eb73514`, `12484a3d`. Tenders above the thresholds are published on "útboðsvef (utbodsvefur.is)" `022333fc`.

| Contract | Amount (án vsk) | Rule | Proof |
| --- | --- | --- | --- |
| National, works | 75.800.000 kr. | 495/2026, 1. gr. | `12484a3d` |
| National, goods and services | Same as the EEA amounts below | 495/2026, 1. gr.; lög 120/2016, 23. gr. | `12484a3d`, `a78dd130` |
| EEA, state goods and services | 20.657.000 kr. | 495/2026, 2. gr. | `12484a3d` |
| EEA, municipal goods and services | 31.871.000 kr. | 495/2026, 2. gr. | `12484a3d` |
| EEA, works (both) | 797.372.000 kr. | 495/2026, 2. gr. | `12484a3d` |
| Social and other specific services | 110.664.000 kr. | 495/2026, 3. gr. | `12484a3d` |
| Lots exempt from tender (up to 20% of the total) | under 11.804.000 kr. goods and services, 147.552.000 kr. works | 495/2026, 5. gr. | `12484a3d` |

- Previous amounts (1700/2024): national works "58.543.000 kr." `5eb73514`; the island.is copy of 360/2022 still shows 20.866.000 and 32.247.000 kr. (not updated) `022333fc`.
- **Below the thresholds:** "skal kaupandi ávallt gæta hagkvæmni og gera samanburð meðal sem flestra fyrirtækja" (24. gr.) `a78dd130`; municipal rules add a written verðfyrirspurn `bec889cc`, `896ff0f4`. A North East dock at "þrjár milljónir" `327d74fe` and the 15 million kr. equipment buy `b3725c6c` are below every threshold (our reading).
- **Above:** "almenns eða lokaðs útboðs"; also "nýsköpunarsamstarfs skv. 38. gr.", frameworks (40. gr.) and dynamic systems (41. gr.) `a78dd130`.
- **Utilities and defence:** separate regulations for "vatnsveitu, orkuveitu, flutninga og póstþjónustu" and for "innkaup á sviði varnar- og öryggismála" `a78dd130`. ⚠ Those regulations and their thresholds were not saved.
- **Frameworks and central purchasing:** frameworks may "ekki vera lengri en fjögur ár" save exceptions; call-offs by direct purchase or "örútboð" (40. gr.) `a78dd130`. Fjársýslan makes joint contracts "fyrir hönd ríkisins"; other public buyers may ask to join its frameworks (895/2024, 3. gr.) `1fe9f3e2`. **No drone framework found:** Fjársýslan's contract page lists no drone item (checked by script; page not saved) ⚠, and TED has no Icelandic drone notice ⚠.
- **Innovation:** nýsköpunarsamstarf for needs that "ekki er hægt að uppfylla með því að kaupa vörur" on the market (38. gr.); goods made only for research or trials may be bought without notice (39. gr.) `a78dd130`.
- **Adding to an existing system:** negotiated purchase without notice for "Viðbótarvörur" when a new supplier's equipment would "samræmdust illa eldri tæknibúnaði", normally at most "þrjú ár"; also when "ekki er um samkeppni að ræða af tæknilegum ástæðum" (39. gr.) `a78dd130`. This is the route for adding docks to an existing network (our reading).
- **Rental, drone-as-a-service:** the value counts everything the buyer will pay, renewals included (25. gr.) `a78dd130`. ⚠ The leasing article (beyond the saved part of the law) was not read. The LHG helicopter lease was tendered: "leasing of three (3) Search and Rescue (SAR) helicopters", awarded to Knut Axel Ugland Holding AS for 56 058 408 EUR (19 Mar 2025) `8e12dc7f`.
- **Gifts:** ⚠ no rule found.
- **Changes in the last 24 months:** 64/2024 (central purchasing, national threshold) `a78dd130`, `1fe9f3e2`; thresholds 1700/2024 and 495/2026 `5eb73514`, `12484a3d`. ⚠ No pending procurement bill found.
- **Complaints:** kærunefnd útboðsmála (lög 120/2016 refers to "skyldu til að veita kærunefnd útboðsmála upplýsingar") `a78dd130`. ⚠ Its chapter, its rules (fm.mfa.is answered 520) and its rulings register were not saved.

## F. Permissions to fly drones and docks
1. **State aircraft and the rule that applies.**
   - Reglugerð 1360/2024 "um starfrækslu ómannaðra loftfara og ómönnuð loftfarskerfi", 1. gr.: "Lögreglu, Landhelgisgæslu, Almannavörnum og viðbragðsaðilum á þeirra vegum er heimilt að víkja frá kröfum sem snúa að umsókn um leyfi og framkvæmd áhættumats í störfum sínum þegar aðstæður krefjast þess" `1b6ac659`.
   - It implements EU 2019/945 and 2019/947 (and later amendments) through EEA decision 115/2023, "öðlast þegar gildi" and repeals reglugerð 990/2017; "Útgáfa í gildi frá 29. nóv. 2024"; exemptions under 990/2017 kept force "til 1. maí 2025" `1b6ac659`. Samgöngustofa announced the new rules `03d98236`. In force.
   - Lög 80/2022 um loftferðir ("Tóku gildi 14. júlí 2022") `89faeb1c`:
     - 92. gr. "Starfræksla loftfara opinberra aðila": aircraft used for "lög- og tollgæslu", "leitar og björgunar", "slökkvistarfa" and "strandgæslu" "skal vera í samræmi við reglugerð sem ráðherra setur" `89faeb1c`.
     - 59. and 60. gr. on certifying state aircraft and public bodies' aircraft cover "búnaður til að fjarstýra" and allow a "þjóðarlofthæfisvottorð" `89faeb1c`.
     - "Allt flug annað en ríkisflug" defines almenningsflug (civil flight) `89faeb1c`.
   - ⚠ No ministerial regulation under 92. gr. for public bodies' drones found. Today the police docks fly under the 1360/2024 exemption ⚠ (the permit basis is not stated on any page).
   - Earlier position (2015): "engar sérstakar heimildir eru fyrir lögreglu varðandi kaup eða notkun dróna"; police "hefur ekki fest kaup á dróna" (minister's answer, 26 Jan 2015) `2f3cecf2`. Now out of date `327d74fe`.
   - Practice: the Grindavík ban exempts "Drónaflug á vegum Ríkislögreglustjóra, Almannavarna og Landhelgisgæslunnar" (Nov 2023) `23647333`.
2. **Registration.** Operators register with Samgöngustofa (lög 80/2022, 49. gr.) `89faeb1c`; at flydrone.is, valid five years ("gildir í fimm ár") `cbbb2033`; "Allir drónanotendur þurfa nú að skrá sig á www.flydrone.is" `03d98236`. ⚠ The register is not public; no state drone register found.
3. **Operator approval and training.**
   - Samgöngustofa is "lögbært yfirvald" `1b6ac659`. Pilots of drones "yfir 250 g þurfa að taka próf og fá hæfnivottorð" `03d98236`.
   - A1/A3 test online; for "A2 flokk þarf að taka próf hjá Samgöngustofu eða viðurkenndum aðilum"; the specific category "Krefst leyfis sem byggir á áhættumati" `cbbb2033`, `cd8cb826`.
   - Insurance for drones over 20 kg, A2, specific and certified category `1b6ac659`.
   - Police: in the North East "undirbúningur er hafinn að því að útvega nauðsynlega þjálfun" `b3725c6c`. DJI: "Civil Protection in Iceland is training more police officers" (vendor) `443cec24`. ⚠ No police drone course or manual found.
4. **BVLOS and docks.**
   - "To operate a drone beyond visual line of sight (BVLOS), a special authorization from the Icelandic Transport Authority is required" and BVLOS falls "under the Specific Category" `dd13c58e`. Specific category: "flug utan sjónlínu, þar sem gerð er krafa um áhættumat og heimild" `03d98236`.
   - **No Icelandic rule names a dock** (checked 1360/2024 `1b6ac659`, lög 80/2022 `89faeb1c`, Samgöngustofa pages `cbbb2033`, `6fd69438`) ⚠.
5. **Airspace.**
   - Near scheduled airports the airport operator decides: "Keflavíkurflugvöllur: ISAVIA - KEF" and "Aðrir áætlunarflugvellir: Innanlandsflugvellir ehf." `b86218f7`. Zones are published by Samgöngustofa and in "Flugmálahandbók Íslands (AIP)" `1b6ac659`.
   - A buffer of 150 m around "lögreglustöðvum, fangelsum og sjúkrahúsum" without the owner's leave `1b6ac659`; the capital docks sit on police-station roofs, so the police are the owner `327d74fe`.
   - Geozones: Samgöngustofa's "Drónakort" `b86218f7`. Temporary bans at police request: Grindavík 2023 `23647333`; eruption zones on almannavarnir.is `46b67d90`.
   - Coast Guard: "útbúin og auglýst notkun hættusvæða" for its Tekever AR5 (2026) `323fac78`.
   - ⚠ Isavia ANS's own drone page was not saved.
6. **Camera and privacy.**
   - Near homes "gilda almennar reglur um vernd eignarréttar, friðhelgi einkalífs og persónuvernd" (1360/2024, 3. gr.) `1b6ac659`.
   - Persónuvernd rules on electronic monitoring (nr. 50/2023, amended): "Rafræn vöktun: Vöktun sem er viðvarandi eða endurtekin reglulega" `44e469bf`.
   - Persónuvernd ruling on Fiskistofa's drone checks (2023): "Fiskistofa ekki heimild samkvæmt lögum til eftirlits með dróna" `ca9e2f17`.
   - Police: "Það er búið að fara fram mat á persónuáhrifum sem við höfum skilað inn og við höfum ekki fengið athugasemdir við það"; footage "geymt í níutíu daga" `327d74fe`.
   - ⚠ Lög 75/2019 (police data processing) not saved; lögreglulög 90/1996 has no drone or camera words `84843ca2`. No municipal camera permission found.
7. **Dock site permits:** none found ⚠. The capital docks sit on police roofs and the Mosfellsbær town office `327d74fe`. The North East police asked municipalities for money, not site permits `b3725c6c`.
8. **Civil operators:** EU rules under Samgöngustofa `cbbb2033`; BVLOS needs specific-category authorisation `dd13c58e`. Protected areas have their own rules (Náttúruverndarstofnun, Vatnajökulsþjóðgarður, Þingvallaþjóðgarður) `b86218f7`.
9. **Public records:** regulations on reglugerd.is and island.is `1b6ac659`; laws on althingi.is `89faeb1c`; temporary bans `23647333`, `46b67d90`; Persónuvernd rulings `ca9e2f17`; municipal minutes on the police grant (named in Vísir, not saved) ⚠ `b3725c6c`. ⚠ No public list of specific-category or BVLOS authorisations.
10. **Time to permit:** capital-area set-up "síðan í desember" to live in 2026 `327d74fe`. Grindavík dock "Days after the initial tremors" (vendor) `443cec24`. ⚠ No permit timeline on an official page.
11. **Chinese drones: nothing found** ⚠.
    - Alþingi: no question or answer on DJI or Chinese drones found; the only drone answer saved is from 2015 `2f3cecf2`. A 2017 paper mentions armed autonomous drones only `9c56a175`.
    - Police and civil protection buy and fly DJI openly: "DJI Dock 3" `b3725c6c`; DJI Dock with Matrice 30T `443cec24`, `c28d7c9e`.
    - ⚠ Not checked on a saved page: Þjóðaröryggisráð, the Ministry of Justice, the Coast Guard, Fjársýslan security terms.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "Bot check" means the robots.txt call itself got a Cloudflare "Just a moment..." page (HTTP `403`); we never solve it. island.is answers every unknown path with its own page (HTTP `404`), so it has no robots file.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | althingi.is laws (lögreglulög, lög 75/2000, lög 52/2006, lög 82/2008, lög 40/2008, lög 50/2014) | Alþingi | Police districts, fire, Coast Guard, civil protection, 112, sýslumenn | Free | Bot check (`403`) | None; HTML per law | `84843ca2`, `7a12e73f`, `ee5ce1d0`, `d7ec264e` (no drone) | Proof pages; Firecrawl only | ⚠ Paste by hand or Firecrawl |
| 1 | Accounts | hms.is fire roadmap | HMS | 31 fire services, byggðasamlög, ambulance | Free | `429` to curl (rate limit) | Report page | `9b554689` (no drone) | Proof pages | None |
| 1 | Accounts | samband.is; landsbjorg.is; fangelsi.is; innanlandsflugvellir.is; isavia.is; hafnasamband.is; 112.is | Samband; Landsbjörg; Fangelsismálastofnun; Isavia; Hafnasamband; Neyðarlínan | Municipalities, rescue teams, prisons, airports, ports, 112 | Free | samband.is no robots file (`404`); landsbjorg, isavia and 112 allow all; fangelsi.is crawl-delay 5, blocks `/bitar/`, `/view/`, search; innanlandsflugvellir blocks flight-schedule paths; hafnasamband WordPress default | None | `6940ef09`, `957f43b1`, `eec8969f`, `f4fe49e6`, `90fc919b`, `ddbba637` | Universe import; proof pages | ⚠ Municipal register (Hagstofa) |
| 2 | Decisions | Municipal minutes (fundargerðir) of Akureyrarbær, Dalvíkurbyggð, Norðurþing, Þingeyjarsveit, Fjallabyggð, Langanesbyggð | Municipalities | Council votes on the police drone grant | Free ⚠ | Not checked ⚠ | ⚠ | Named in `b3725c6c` | Saved search ⚠ | None |
| 2 | Decisions | island.is Stjórnartíðindi | Stjórnartíðindi ⚠ (publisher not on the page) | Official gazette: mergers, notices | Free | No robots file (`404`) | None | `71632c9b`, `a7f212b6` (no drone) | Proof pages | None |
| 3 | Tenders | TED (ted.europa.eu), buyer country ISL | EU Publications Office | EEA notices since 2016 | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | No drone notice; LHG helicopter lease `8e12dc7f` | Tender connector | None |
| 3 | Tenders | utbodsvefur.is | Fjársýslan ⚠ | National tender notices | Free ⚠ | `Disallow: /` for all | ⚠ | Not searched ⚠ | Tender connector ⚠ | ⚠ |
| 3 | Thresholds | reglugerd.is; island.is regulations | Stjórnarráðið | Procurement and drone regulations | Free | reglugerd.is crawl-delay 5, blocks `/bitar/`, `/view/`, search; files.reglugerd.is no robots file (`404`) | PDF per regulation | `12484a3d`, `1fe9f3e2`, `1b6ac659` | Proof pages | None |
| 4 | Budget | stjornarradid.is | Stjórnarráðið | Budget bill news, ministry pages, border fund | Free | Empty file (`200`) | None | `787c39bb`, `0f2bd76c` | Saved search | ⚠ Budget line items |
| 4 | Plans | lhg.is; reykjavik.is; gogg.is | LHG; Reykjavík; Grímsnes- og Grafningshreppur | Coast Guard plan; purchasing rules | Free | lhg.is allows all; reykjavik.is Drupal default; gogg.is crawl-delay 5, blocks search and system paths | PDF | `a1a14bbe`, `896ff0f4`, `bec889cc` | Proof pages | None |
| 5 | Grants | stjornarradid.is border fund page; emsa.europa.eu | Dómsmálaráðuneytið; EMSA | ISF projects; EMSA drone services | Free | stjornarradid empty file; emsa Joomla default | None | `0f2bd76c`, `9cd207cd` | Saved search | None |
| 6 | Permission | island.is Samgöngustofa pages; reglugerd.is; almannavarnir.is | Samgöngustofa; Almannavarnir | Drone rules, map, bans, flight notices | Free | island.is no robots file; samgongustofa.is answers an island.is page; almannavarnir WordPress default | None | `cbbb2033`, `03d98236`, `dd13c58e`, `b86218f7`, `23647333`, `46b67d90` | Saved search | ⚠ List of BVLOS permits |
| 7 | Privacy | island.is Persónuvernd pages | Persónuvernd | Rules, rulings | Free | personuvernd.is no robots file (`404`, island.is page) | None | `44e469bf`, `ca9e2f17` | Saved search | None |
| 8 | Parliament | althingi.is questions, answers, papers | Alþingi | Questions since the 1990s | Free | Bot check (`403`) | ⚠ | `2f3cecf2`, `9c56a175` | Manual or Firecrawl only | ⚠ Decide: paste by hand or Firecrawl |
| 9 | Training | Samgöngustofa test pages | Samgöngustofa | A2 and specific category | Free | As row 6 | None | `cbbb2033`, `cd8cb826` | Proof pages | None |
| 10 | Events | mbl.is (Björgun conference) | Árvakur | Landsbjörg conference and trade show | Free | Bot check (`403`) | None | `5ad9328b` | Event pages | None |
| 11 | News | ruv.is; visir.is; mbl.is; frettirnar.is; Google News | RÚV; Sýn; Árvakur | Police dock stories, Coast Guard drones | Free | **ruv.is forbids ClaudeBot and anthropic-ai** (others: `/api/`, `/leit` blocked); **visir.is forbids ClaudeBot, Claude-User, Claude-SearchBot and anthropic-ai** (others: `/api`, `/leit`, `/search`, survey paths blocked); mbl.is bot check; frettirnar.is allows all | Google News RSS ⚠ | `327d74fe`, `e82c0a04`, `1c827d4d`, `b3725c6c`, `eeae1f45`, `fbb389ab`, `4a5c4f40`, `d06311bb` | Saved search; Google News | None |
| 11 | News | lhg.is; island.is news | LHG; island.is | Coast Guard and agency news | Free | lhg.is allows all | ⚠ | `4405af84`, `b7fc2a88` | Newsroom feed ⚠ | None |
| 12 | Dealers | Dronefly.is, DJI Reykjavík, Reykjavík Foto, Fálkinn Ísmar (search results only) ⚠ | Dealers | DJI sales | Free | Not checked ⚠ | ⚠ | none saved | Saved search ⚠ | ⚠ |
| 13 | Competitors | avians.is (Tekever partner); EMSA | Avians; EMSA | Coast Guard drone flights | Free | avians.is allows all | None | `323fac78`, `9cd207cd` | Saved search | None |
| 13 | Vendor | enterprise-insights.dji.com; mynewsdesk.com (DJI) | DJI | Grindavík dock case study | Free | DJI blocks `sample-*` and some blog paths; mynewsdesk blocks `/analytics/`, PDFs, paging | None | `443cec24`, `c28d7c9e` | Lead only | None |
| 14 | Job ads | **not searched** ⚠ (candidates: island.is jobs (Starfatorg), police pages) | | | Free | ⚠ | ⚠ | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of bot-checked pages | Free | No robots file (`404`) | Wayback API | none used | Fallback in the collectors | None |

Other hosts checked: logreglan.is answers an island.is page (`404`, no robots file); gatt.natt.is (Náttúrufræðistofnun records) has only a sitemap line `b3fce21e`.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Icelandic only.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): **Iceland has none.** There is no Icelandic (`is`) list and `IS` is not in `COUNTRY_LANGUAGE`, so Icelandic agencies fall back to the English list (drone, drones, UAV, UAS; dock, drone-in-a-box, DFR...). English "DJI Dock" and "Drone-In-a-Box" do appear on the DJI pages `443cec24`, and "DJI Dock 3" (already in `VENDOR_WORDS` as "Dock 3") on Vísir `b3725c6c`, but no Icelandic drone or dock word would be searched today.

1. **Drone:** dróni, dróna, drónum, drónarnir, drónanum `327d74fe`; drónar `b3725c6c`; flugdrónum, flugdróna `b3725c6c`; lögregludróna, lögregludrónar `327d74fe`, `e82c0a04`; drónaflug `cbbb2033`, `23647333`; drónabann `23647333`; ómannað loftfar, fjarflugmaður `89faeb1c`; ómannaðra loftfara `1b6ac659`; mannlaust loftfar `4405af84`.
   - ⚠ "flygildi" and "drónanna" were not seen on a saved page.
2. **Dock:** dokkum, dokkudrónar, dokkudróna `327d74fe`; "rafknúnum dokkum" `fbb389ab`; DJI Dock 3 `b3725c6c`; Drone-In-a-Box, DJI Dock (English) `443cec24`.
   - ⚠ Not seen: drónastöð, drónakví, drónahreiður, drónabox.
3. **DFR:** "sem fyrsta viðbragð á vettvangi", "Dróni fyrsta viðbragð", drónaviðbragð, "Drónarnir eru oft sendir fyrstir á vettvang" `327d74fe`; "Drónarnir hafa oft verið fyrstir á vettvang" `fbb389ab`, `4a5c4f40`; "dróni í útköll" (topic tag) `327d74fe`; "sendir á vettvang" `b3725c6c`.
4. **DJI as written:** DJI Dock 3 `b3725c6c`; "DJI Dock with Matrice 30T and M300 RTK" `c28d7c9e`; FlightHub2 `443cec24`. ⚠ Matrice 3TD, 4TD, 5TD not seen.
5. **Competitors and others:** Tekever AR5 `eeae1f45`, `323fac78`; Hermes 900 `9cd207cd`; Avians (local partner) `323fac78`. Dealers named in search results only ⚠: Dronefly.is, DJI Reykjavík, Reykjavík Foto, Fálkinn Ísmar.
6. **Agencies:** Lögreglan á höfuðborgarsvæðinu, Lögreglan á Norðurlandi eystra `327d74fe`; Lögreglustjórinn á Norðurlandi eystra `b3725c6c`; fjarskiptamiðstöð ríkislögreglustjóra, Neyðarlínan `327d74fe`; fjarskiptamiðstöð lögreglu `b3725c6c`; Ríkislögreglustjóri, Almannavarnir, Landhelgisgæslan `23647333`; tollgæslu, slökkvistarfa, strandgæslu `89faeb1c`; tollasvið Skattsins `eeae1f45`; björgunarsveitir, Landsbjörg `5ad9328b`, `d06311bb`; slökkvilið, brunavarnaáætlun `9b554689`; almannavarnanefnd `d7ec264e`; sveitarstjórn, sveitarfélögin `b3725c6c`. ⚠ "sjúkraflutningar" and "slökkvilið" not seen on a saved drone page.
7. **Procurement:** útboð, rammasamningur, örútboð, verðfyrirspurn `896ff0f4`, `a78dd130`; nýsköpunarsamstarf `a78dd130`; útboðsleyfi, miðlæg innkaupastofnun `1fe9f3e2`; viðmiðunarfjárhæðir `12484a3d`. On a drone page only: "hefur þegar pantað sex dróna", "kaup á búnaði" `b3725c6c`.
8. **Decision and budget:** styrk, styrkveitinguna, samþykkt, hafnað, bókun, fundargerðum, "tilraunaverkefni til tveggja ára" `b3725c6c`; fjárlög `787c39bb`; fjárhagsáætlun, viðauki `f738d8e7`.
9. **Permission:** leyfi, áhættumat, undanþága `1b6ac659`; "Sérstakur flokkur", "Opinn flokkur", "flug utan sjónlínu", hæfnivottorð `03d98236`; hættusvæða `323fac78`; "mat á persónuáhrifum" `327d74fe`; rafræn vöktun `44e469bf`.
10. **Counter-drone (keep apart, not DFR):** none found on a saved page ⚠.
11. **Events:** "Björgun", the Landsbjörg conference held "annað hvert ár", with "vörusýninguna" (trade show) alongside it `5ad9328b`; ráðstefnan `5ad9328b`.

## I. Market context
1. **Drone and dock users.**

   | Body | What | Dock? | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Lögreglan á Norðurlandi eystra | 8 drones (Siglufjörður, Ólafsfjörður, Dalvík, Þingeyjarsveit, Húsavík, Þórshöfn, 2 in Akureyri); "dokkudróna" planned in Hrísey and Grímsey; flown from Akureyri | **Yes, DJI Dock 3** (named in the funding letter) | Press (RÚV, Vísir); Vísir undated ⚠ | `327d74fe`, `b3725c6c` |
   | Lögreglan á höfuðborgarsvæðinu | 5 drones in "dokkum" on 4 station roofs and the Mosfellsbær town office; about 480 first-response launches in 2026; "sirka 97% af byggingum" covered; "70-80 sekúndur" to the scene | **Yes (dock words); maker not named ⚠** | Press (RÚV, mbl.is) | `327d74fe`, `e82c0a04`, `1c827d4d`, `fbb389ab`, `4a5c4f40` |
   | Ríkislögreglustjóri, fjarskiptamiðstöð | Gets the call from Neyðarlínan and launches the drones; "Starfsfólk ríkislögreglustjóra er með aðgang að sömu drónum" | Uses the docks | Press (RÚV) | `327d74fe` |
   | Almannavarnir and Ríkislögreglustjóri (Grindavík) | DJI Dock "Installed on November 16, 2023"; sirens and strobes; FlightHub2 | **Yes, DJI Dock (M30T)** | Vendor (DJI) only | `443cec24`, `c28d7c9e`, `327d74fe` |
   | Landhelgisgæslan | Tekever AR5 from Hornafjörður (2026, EMSA, EU-funded); Hermes 900 from Egilsstaðir (2019) | No (fixed-wing, contractor-flown) | Press, LHG, EMSA | `eeae1f45`, `323fac78`, `4405af84`, `9cd207cd` |
   | Slysavarnafélagið Landsbjörg | Drones in SAR teams (2018); 93 teams | No | Press, own page | `d06311bb`, `957f43b1` |
   | Fiskistofa | Camera drone for fisheries checks; Persónuvernd ruling 2023 | No | Official | `ca9e2f17` |
   | Náttúrufræðistofnun | Drone imagery of the Reykjanes eruptions (record) | No | Record only ⚠ | `b3fce21e` |
   | SHS (Slökkvilið höfuðborgarsvæðisins), Veðurstofa | No drone page found ⚠ | ⚠ | | |

2. **DJI dealers:** ⚠ none saved. Search results show Dronefly.is, DJI Reykjavík, Reykjavík Foto and Fálkinn Ísmar selling DJI. Which one supplied the police docks is not known.
3. **Competitors:** Tekever via EMSA (EU-paid, so no Icelandic contract window) `eeae1f45`, `323fac78`. No Skydio, BRINC, Flock or other dock maker found in Iceland ⚠.
4. **Bodies, events, media:** Landsbjörg's "Björgun" conference with a trade show, every second year, "yfir 60 fyrirlesarar" in Oct 2024 `5ad9328b`; RÚV (Kastljós, Jun 2026) `1c827d4d`, `327d74fe`; Vísir `b3725c6c`; mbl.is `fbb389ab`. ⚠ No national drone strategy found.
5. **Alþingi:** the 2015 answer: police own no drones `2f3cecf2`; a 2017 paper on armed autonomous drones only `9c56a175`. ⚠ No 2024 to 2026 question on police drones, fleets or DJI found (althingi.is is behind a bot check).
6. **Price benchmarks** (ISK; VAT not stated ⚠; purchases):
   - North East police: "Hver dróni kostar þrjár milljónir" `327d74fe`.
   - North East trial: "30 milljónir króna og þar af 15 milljónir við kaup á búnaði", for six DJI Dock 3 drones `b3725c6c`.
   - Municipal grant asked: 2,5 million kr. from each of six municipalities `b3725c6c`.
7. **Dealer channel:** ⚠ unknown; no award notice, framework or dealer case page found.

## J. Gaps and owner decisions
1. **Confirm the capital-area dock maker.** RÚV says "boxum, eða dokkum" but names no maker `327d74fe`. Options: ask Lögreglan á höfuðborgarsvæðinu or Ríkislögreglustjóri, or send an information request (upplýsingabeiðni) for the purchase records ⚠. Until then no capital-area dock counts as a Confirmed DJI dock.
2. **Confirm the North East dealer and buying route.** Vísir names "DJI Dock 3" `b3725c6c`; RÚV gives the count and price `327d74fe`. Was it a direct buy below the threshold or through Fjársýslan, and which dealer? An official page naming DJI Dock (lögreglan.is, a municipal minute, a purchase record) is still needed for Confirmed status ⚠. Also find the Vísir publication date ⚠.
3. **althingi.is is behind Cloudflare.** Plain fetch and WebFetch get a "Just a moment..." page (`403`). Decide: paste Alþingi pages by hand (questions, the language law, lög 123/2015, the rest of lög 120/2016) or let Firecrawl fetch them (about 1 credit a page).
4. **Approve the word list** in H, and add an Icelandic (`is`) list and `IS: "is"` to `COUNTRY_LANGUAGE` (today Iceland is searched in English only). Suggested core: dróni, dróna, drónar, drónum, lögregludróna; dokkum, dokkudróna, dokkudrónar; "fyrsta viðbragð", drónaviðbragð; DJI Dock 3.
5. **Decide on a TED connector for IS** and on utbodsvefur.is (robots.txt says `Disallow: /`; recorded only) ⚠.
6. **Gaps (not reached):** the capital-area and Grindavík permits; the municipal minutes on the police grant; police and fire drone units outside these two districts; SHS, Veðurstofa and Landsbjörg drone pages; Isavia ANS drone page; Persónuvernd drone guidance (island.is/dronar-og-personuvernd is a 404); lög 75/2019; utilities and defence procurement rules; kærunefnd útboðsmála register; Fjársýslan's contract list; budget line items; BMVI, UCPM, Interreg; Land og skógur; customs; job ads; DJI dealers.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not usable (do not cite):
- `10e01850` island.is 495/2026: a stub that points to reglugerd.is (use `12484a3d`).
- `20d6790e` stjornarradid.is merger page: 803 characters, the news list did not save.
- `8a0b6f6e` island.is/dronar-og-personuvernd: a 404 page.
- `58cc6ae5` island.is Samgöngustofa ban notice for 5 to 6 Oct 2026: a 404 page.
- `00f8bcef` frettirnar.is: cookie text only (use `327d74fe`).
- Thin or partial but cited: `a78dd130` (lög 120/2016 stops inside 40. gr.), `84843ca2`, `7a12e73f`, `f738d8e7` and `9b554689` are cut short (about 65k characters); `022333fc` shows old threshold amounts; `b3fce21e` is a thin record; `9c56a175` is about weapons, cited only to show no relevant answer; `b3725c6c` has no publication date.

## Full page ids
Every id cited above, in full (sorted):
```
00f8bcef-0691-4b84-8807-11642c05e282 022333fc-db77-4baa-b61d-e9b05ecf8789
03d98236-29bd-4d21-b28f-1fd1a792fdce 0f2bd76c-646b-4b6f-88e2-5a61cf026ae7
10e01850-bb50-48ff-a078-8a55403fab8d 12484a3d-ae9e-4df4-a86c-72c99e04a2d2
1b6ac659-a594-4439-9615-0db624b8a7aa 1c827d4d-3a95-47ce-9ec4-8775d797ed84
1fe9f3e2-ad5d-4880-8776-fb8d41a48f0d 20d6790e-47ed-4e38-b240-6bf860500fcf
23647333-0c24-4a3b-bd77-5eadc20e3d3c 2f3cecf2-e7a2-47e3-9eb4-22cca8c87628
323fac78-cf8e-4357-b721-efb266cc01f8 327d74fe-f8ab-4f52-a88c-71bd59669df2
4405af84-5146-4676-b05e-15a1e596f763 443cec24-6bca-4c1f-8f23-335aa91d14f6
44e469bf-fec3-4e1e-9c9c-33202510cd48 46b67d90-3fc6-42e4-a2fa-42ad6124659f
4a5c4f40-f6cd-497b-a9e6-1ec21bcfa94d 4b580304-5109-4f87-9722-2ec6775ea4ea
58cc6ae5-1626-4117-9519-c7c3f46a00ae 5ad9328b-cb57-4aad-ae15-891cf46fd237
5eb73514-16dc-48d5-858d-525893c8e946 61d4e4a5-189a-4d95-b022-b480a64be3a3
6940ef09-8d07-440b-b17e-6be13369ee2b 6fd69438-6703-43c6-b0e2-57bb818da258
71632c9b-7515-4ef4-88f7-dd112bd12b61 787c39bb-d67a-41ec-a38b-8a8f250d3bcb
7a12e73f-f51f-49eb-b8d4-70e6811b0832 84843ca2-199b-420b-8410-f9dadf4c3fa1
896ff0f4-96a9-42c3-9653-0fc23b427d30 89faeb1c-aadf-45be-a8b7-c004ebcd3dc1
8a0b6f6e-e1c6-4e66-b471-880115d7ede6 8e12dc7f-1bbb-4526-bf03-bc4cf8adf9a0
90fc919b-b5f6-4f5b-b8f0-9d1f91bff3df 94bd7a85-6f7a-438a-bedd-a0d82bab1966
957f43b1-5c7b-48f4-a27f-e9b1401b01cf 9b554689-8589-48f2-b060-d7c7cd7d6ced
9c56a175-67b2-4678-9a36-9d983ac31309 9cd207cd-aa39-4a16-a216-46b555b4978a
a1a14bbe-b1ba-4a3f-a932-a03a8247c18e a78dd130-4fc9-437d-bb93-7a1a2e577726
a7f212b6-9a38-4025-85de-cf411eebae4c b3725c6c-6f94-4880-9e85-9ebf20a7e5de
b3fce21e-7c4d-49db-8a14-7810674ff4a7 b7fc2a88-fa84-485f-b8e7-ff3c2b1a3dff
b8199172-e93d-42d3-8973-717d2935ada5 b86218f7-a1f9-4523-b72c-fe5e5741d9ae
bec889cc-f322-44d4-81b5-82d4ec8a1f32 c28d7c9e-a927-48ad-a552-37ce2daa4828
ca9e2f17-650d-4e33-afe2-1c028c49ff91 cbbb2033-70f7-4115-a40a-a6e213b434a2
cd8cb826-0778-4052-ac2b-27a4b71275f7 d06311bb-5cd0-489b-b85b-8b47ba47916e
d7ec264e-bf78-42e8-b167-75d1a9753946 dd13c58e-0f5e-45c6-ace6-c8d69d27010a
ddbba637-6abd-4588-af5c-845f0b51c43f e82c0a04-7ece-49a1-a8a0-9fed43f20334
ee5ce1d0-1aa0-48fb-b213-50789a572280 eeae1f45-216e-4fe9-9f3b-3f389330cdfb
eec8969f-7755-4873-8756-22ac9dede038 f38b194e-1424-4b0b-b14f-43bd30cfda10
f4fe49e6-45f4-4e86-a036-57e74c0cadfc f738d8e7-32cf-4208-9692-61fc0d934219
fbb389ab-c17f-4376-ae44-cda8961cc184
```
