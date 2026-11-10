# Sweden: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 5 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show SE <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are SEK (kr) as printed on the page, excl. moms (net of VAT) unless a line says otherwise. For a rough EUR figure, the official threshold notice sets 140 000 euro equal to 1 589 140 kr (about 11.35 kr to the euro) `e974616a`. Law texts are saved from the Riksdag open data API (`data.riksdagen.se/dokument/sfs-<year>-<nr>.text`), which carries the consolidated text and its "Ändrad: t.o.m." line `4a749e27`.

## Summary
- **The police have decided to roll out "drönare först på plats" (drones first on scene) nationwide, and four cities already fly drone-in-a-box DFR.** In the interpellation debate on 2025/26:302 (Feb 2026; ⚠ the exact day, 16 Feb, is not in the saved text) the justice minister said the Malmö pilot is "mycket framgångsrikt" and "Myndigheten har därför beslutat att denna metod ska införas i hela landet, med start i polisregionerna Syd, Väst, Öst och Stockholm", and "Vi tillför ungefär 1 miljard till polisen i en satsning på ett ökat antal drönare och kameror" up to 2029 (drones and cameras together) `0bc16161`. Transportstyrelsen's slides (Oct 2026) list Polismyndigheten "Drone in a box / Drone as first responder": "Finns idag i Malmö, Helsingborg, Norrköping, Södertälje"; "Sundvall och Göteborg är på gång" `09f3f87a`. **The dock maker is not confirmed:** only a UK DJI dealer says Malmö uses "remote-piloted drones with DJI Dock" `ce55efaf`; the police say "Varifrån våra drönare kommer är inget vi kommenterar av polistaktiska skäl" `75ccbf7c`; TED shows the police own "DJI M30" and "DJI M300/350" systems (hand-flown types, no dock word) `fbf50ab4`, `5425f3e8`.
- **A dock tender is open now:** Sjöfartsverket's framework for "obemannade luftfarkostsystem (UAS/drönarsystem), inspektions-ROV och automatiserad dockningsstation", estimated 6 000 000 SEK, deadline for tenders "2026-11-06" (published 2026-10-08) `a4afcc26`. ⚠ The notice does not say whether the use is rescue or inspection.
- **The dock permit route is a danger area plus a UAS zone, about five months.** Norrköping: application "inkom 26 mars", "ändrad till farligt område 8 april", meeting "13 maj" `09f3f87a`; Transportstyrelsen granted "ett tillfälligt D-område och en geografisk UAS-zon", "Det här är det första beslutet av sitt slag" `f97ec986`; police fly round the clock from "den första september" `574000ae`. More are planned "i Stockholm, Södertälje och Göteborg" `f97ec986`.
- **No ban on Chinese drones; a third-country exclusion is being prepared.** The minister would not comment on DJI ("jag som statsråd inte kan uttala mig i enskilda ärenden") and pointed to foreign-investment screening (18 Sep 2024) `9ed99deb`. Pending: "Tredjelandsleverantörers tillträde till upphandlingsförfaranden (Ds 2025:29)", on excluding suppliers that "utgör en risk för nationell säkerhet", on remiss until 14 April 2026 `c65b620b`. ⚠ Its outcome is not on a saved page.
- **Thresholds:** direct award (direktupphandling) when the value is under "700 000 kronor" (LOU 19 a kap. 2 §) `4a749e27`; EU thresholds for supplies and services from 1 Jan 2026: 1 589 140 kr for central state buyers and 2 451 816 kr for kommuner, regions and förbund; 4 903 632 kr under LUF and LUFS `e974616a`, `965a7ddb`.
- **Fire accounts come from MCF's own list:** 137 rescue-service organisations (94 single kommuner, 34 kommunalförbund, 9 gemensamma nämnder) covering all 290 kommuner, in 18 räddningsledningssystem, readable as JSON from MCF's GIS service with no login `b532b8c9`, `550607be`, `7a3dc736`. MSB is now Myndigheten för civilt försvar (MCF) `67548cd8`.
- **No camera permit since 1 Apr 2025:** "Denna lag träder i kraft den 1 april 2025" and permits under kamerabevakningslagen "upphör att gälla vid utgången av mars 2025"; the body now makes and keeps its own assessment `57645010`.
- **Recommendation: Sweden is the strongest DJI dock lead country so far.** One national police buyer has decided on DFR nationwide, with about 1 billion kr for drones and cameras to 2029 `0bc16161`; roof stations run in four cities with two more coming `09f3f87a`; the police already fly DJI M30 and M300/350 `fbf50ab4`, `5425f3e8`; there is no DJI ban `9ed99deb`; and Sjöfartsverket is buying a dock now `a4afcc26`. **Open question: the dock maker.** Only heliguy says DJI Dock `ce55efaf`; until the police tender documents or a records request confirm it, no Swedish police dock counts as a Confirmed DJI dock ⚠. Risk: Ds 2025:29 could later let buyers exclude third-country suppliers `c65b620b`.

## A. Country basics

### A1. Languages
- **Swedish:** "Svenska är huvudspråk i Sverige" (språklag 2009:600, 4 §); "Språket i domstolar, förvaltningsmyndigheter och andra organ som fullgör uppgifter i offentlig verksamhet är svenska" (10 §) `3d707c73`. So tenders, minutes and press releases are in Swedish.
- **Five national minority languages:** "De nationella minoritetsspråken är finska, jiddisch, meänkieli, romani chib och samiska" (språklag 7 §) `3d707c73`; the minorities are "judar, romer, samer, sverigefinnar och tornedalingar" (lag 2009:724, 2 §, amended to SFS 2025:437) `db33837f`. Swedish sign language has its own status (språklag 9 §) `3d707c73`.
- **Where they apply (förvaltningsområden, administrative areas).** Only finska, meänkieli and samiska have areas ⚠ (our reading: the law names areas only for these three) `db33837f`.
  - By law (lag 2009:724, 6 §) `db33837f`:
    - finska: "Botkyrka, Eskilstuna, Gällivare, Hallstahammar, Haninge, Haparanda, Huddinge, Håbo, Kiruna, Köping, Pajala, Sigtuna, Solna, Stockholm, Södertälje, Tierp, Upplands Väsby, Upplands-Bro, Uppsala, Älvkarleby, Österåker, Östhammar och Övertorneå" (23).
    - meänkieli: "Gällivare, Haparanda, Kiruna, Pajala och Övertorneå" (5).
    - samiska: "Arjeplog, Arvidsjaur, Berg, Gällivare, Härjedalen, Jokkmokk, Kiruna, Lycksele, Malå, Sorsele, Storuman, Strömsund, Umeå, Vilhelmina, Åre, Älvdalen och Östersund" (17).
  - Joined by government decision (förordning 2009:1299, bilaga, last changed by "Förordning (2024:1273)"), e.g. "Kalix kommun Finska och meänkieli", "Luleå kommun Finska, samiska och meänkieli", "Stockholms kommun Samiska och meänkieli", "Dorotea kommun Samiska" `d6b69d89`. Our count of the annex: 49 more municipalities; 43 add finska, 4 add meänkieli, 10 add samiska ⚠ (counted by us).
  - Totals ⚠ (our count): finska 66, meänkieli 9, samiska 27 municipalities; about 85 municipalities have at least one.
  - Follow-up: Sametinget for Sámi (3 §); Myndigheten för ungdoms- och civilsamhällesfrågor for the rest (2 §, changed by 2025:1449) `d6b69d89`.
- **For our searches:** bodies in these areas still publish in Swedish; Finnish, Meänkieli or Sámi pages are extra ⚠ (not checked page by page). No Sámi, Finnish or Meänkieli drone page was found ⚠.

### A2. Levels of government
| Level | Swedish word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | statliga myndigheter | 449 in SCB's register: "Statliga förvaltningsmyndigheter (244 st)", "Myndigheter under riksdagen (5 st)", "Statliga affärsverk (3 st)", "AP-fonder (6 st)", "Sveriges domstolar samt Domstolsverket (83 st)", "Svenska utlandsmyndigheter (108 st)" | Each agency is its own buyer ⚠ (our reading; SCB registers them as "Juridisk Form 81") | `909234e1` |
| County (state, regional) | länsstyrelse | 21: "I varje län finns en länsstyrelse"; "Sverige har idag 21 län och 290 kommuner" | Yes, state agencies led by a landshövding | `ab70b5ca`, `a199b3e1` |
| Civil-defence area | civilområde | 6, led by the länsstyrelser in Norrbotten, Örebro, Stockholm, Östergötland, Västra Götaland and Skåne | No; a role of six länsstyrelser | `9c522e03`, `ab70b5ca` |
| Region | region | 21: "Av 21 regioner har 13 avtalat med SOS Alarm"; "Varje region omfattar ett län, om inte något annat är särskilt beslutat" | Yes, elected council, own tax; health care and ambulances | `2b4706e5`, `c51795fd` |
| Municipality | kommun | 290 (SCB code list 2026) | Yes, elected council, own tax | `a199b3e1`, `12a79234`, `c51795fd` |
| Joint municipal body | kommunalförbund; gemensam nämnd | No national count saved ⚠; for fire, 34 kommunalförbund and 9 gemensamma nämnder | A kommunalförbund is its own legal body and buyer; a gemensam nämnd sits in a host municipality (värdkommun), which buys ⚠ | `c51795fd`, `b532b8c9`, `7a3dc736` |

- Tax: "Bestämmelser om att kommuner och regioner har rätt att ta ut skatt för skötseln av sina uppgifter ... finns i regeringsformen" (kommunallag 2017:725, 1 kap. 3 §) `c51795fd`.
- Gotland is one municipality ("09 80 Gotland") that also runs regional tasks; its fire service is "Region Gotland, räddningstjänsten" `12a79234`, `b532b8c9`. ⚠ The law making Gotland a region-municipality is not on a saved page.
- SCB's agency register can be downloaded as Excel or text, and "uppdateras veckovis" `909234e1`; the download call failed from a script (block J).

### A3. Reforms in the last 5 years (since Nov 2021)
- **Fire command reform (in force).** Lag (2020:882) changed the LSO: "Denna lag träder i kraft den 1 januari 2021", but "En kommun behöver inte uppfylla kraven i den nya 3 kap. 16 b § första stycket förrän den 1 januari 2022" `c16e6539`.
  - 3 kap. 16 b §: "Kommunen ska ha ett ledningssystem för räddningstjänsten, där en övergripande ledning ständigt ska upprätthållas. Om flera kommuner samverkar för att åstadkomma en övergripande ledning ska den utövas gemensamt för kommunerna" `73c2d4c5`.
  - "Räddningschefen beslutar om huruvida en räddningsinsats ska inledas" (3 kap. 8 a §); delegation only to someone "anställd i en kommun eller ett kommunalförbund" (16 §) `73c2d4c5`.
  - Detailed rules in "MSBFS 2021:4"; "I dagsläget finns det 18 räddningsledningssystem i landet men förändringar kan komma att ske framöver" `7a3dc736`. ⚠ The bill's level names (systemledning, insatsledning, uppgiftsledning; prop. 2019/20:176) were read through the API, not saved.
- **MSB renamed Myndigheten för civilt försvar (in force 1 Jan 2026).** The Riksdag adopted changes in nine laws "som är en följd av att Myndigheten för samhällsskydd och beredskap får ett nytt namn", proposed to take effect "den 1 januari 2026" (FöU4, prop. 2024/25:205) `3d6d2c83`. LSO 1 kap. 5 § now reads "Myndigheten för civilt försvar ska på nationell nivå främja att denna lag ... följs" `73c2d4c5`. Instruction: förordning (2008:1002), changed by "Förordning (2026:7)": "Myndigheten för civilt försvar har ett nationellt samordnande ansvar för civilt försvar, samhällets krisberedskap och skydd mot olyckor" `67548cd8`. ⚠ Old msb.se addresses redirect to mcf.se (seen 5 Nov 2026, not a saved page).
- **Civil defence structure (in force since 1 Oct 2022).** Förordning (2022:524) replaced förordning (2015:1052), marked "Upphävd: 2022-10-01" `0569071e`, `ba58d11d`. Its annex (changed by "Förordning (2026:8)") lists beredskapssektorer, each with a lead agency; two matter for us `0569071e`:
  - "Räddningstjänst och skydd av civilbefolkningen": lead "Myndigheten för civilt försvar"; with Kustbevakningen, Länsstyrelserna, Polismyndigheten, Sjöfartsverket, Strålsäkerhetsmyndigheten and SMHI `0569071e`.
  - "Ordning och säkerhet": lead "Polismyndigheten"; with Domstolsverket, Kriminalvården, Kustbevakningen, Migrationsverket, Säkerhetspolisen, Tullverket and Åklagarmyndigheten `0569071e`.
  - "En högre regional nivå inrättades den 1 oktober 2022 genom att landets 21 länsstyrelser delades in i sex civilområden" `7a3dc736`, `9c522e03`. A civilområdesansvarig länsstyrelse may take over municipal rescue services (LSO 4 kap. 10 §) `7a3dc736`.
- **Civil service duty in rescue services (in force).** MCF assesses people "att skrivas in för civilplikt inom kommunal räddningstjänst" `0138583e`. ⚠ The activation date is not on the saved page.
- **Police (no structural change found).** Förordning (2022:1718) replaced 2014:1102 ("Upphävd: 2023-01-01"): "Myndigheten ska ha sitt säte i Stockholm och delas in i polisregioner" `5d7db180`, `37903021`. polisen.se still shows seven regions `ceb588ab`. ⚠ Number of national departments not rechecked.
- **Prisons (in force).** New instruction, förordning (2023:797); the old 2007:1172 is "Upphävd: 2024-01-01" `8f484378`, `37ef3e7e`. Build-out: "Under 2025 har antalet häktes- och anstaltsplatser ökat med cirka 1 300, varav cirka 900 beredskapsplatser" `753a0b34`; e.g. "En ny anstalt i säkerhetsklass 2 uppförs strax söder om Kalmar" `458554e3`.
- **Defence.** New instruction for Försvarsmakten, förordning (2024:1333); its annex lists "Hemvärnsbataljon 40" and "Militärpolisbataljon 1" `026cd12a`. ⚠ NATO membership (2024) is not on a saved page.
- **Environment.** Naturvårdsverket's new instruction, förordning (2026:1516): "Denna förordning träder i kraft den 1 september 2026" `7d2d09e9`.
- **Ports (in force 1 Aug 2026).** Lag (2026:1255) om kommunal hamnverksamhet: "Om en kommun eller en region bedriver hamnverksamhet på en marknad, ska verksamheten bedrivas i ett kommunalt aktiebolag"; "Denna lag träder i kraft den 1 augusti 2026"; in-house ports may continue "till och med den 31 december 2028" `e6bc1b0f`, `a05a62da`.
- ⚠ Municipal or county mergers: none found; SCB's 2026 list still has 290 kommuner and 21 län `a199b3e1`.

### A4. EU, and which EU rules apply
- **EU member** under lag (1994:1500) "med anledning av Sveriges anslutning till Europeiska unionen" `ec998760`. ⚠ The accession date is not in the saved text.
- **Procurement:** LOU (2016:1145) implements "Europaparlamentets och rådets direktiv 2014/24/EU av den 26 februari 2014 om offentlig upphandling" `4a749e27`. Swedavia buys "i huvudsak under LUF" and in part under LOU `cee09852`. Thresholds: block E.
- **The 2026 port law** was proposed "för att de svenska bestämmelserna om kommunal hamnverksamhet ska anses vara förenliga med EU:s regler om statsstöd" `a05a62da`.
- **Not in the euro area** ⚠ (not on a saved page); budgets are in SEK.
- EU drone rules apply; police, rescue and other state flights are national (block F) `913b2dfe`.

## B. The accounts, per segment

### National and state bodies
| Segment | Body | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | Polismyndigheten: one agency, "över 40 000 medarbetare"; the ekonomiavdelningen provides "lokaler, fordon samt materiel, utrustning och tjänster" | Yes, one buyer | `ceb588ab` |
| Police regions | Bergslagen, Mitt, Nord, Stockholm, Syd, Väst, Öst; each "leds av en regionpolischef"; Stockholm includes "PO Gotland" | Internal units ⚠ (our reading; one agency) | `ceb588ab`, `5d7db180` |
| Police national departments | Incl. "Nationella operativa avdelningen (Noa)", "Nationellt forensiskt centrum (NFC)" | Internal units | `ceb588ab` |
| Security police | Säkerhetspolisen, in the Ordning och säkerhet sector | Yes ⚠ (own buying not checked) | `0569071e` |
| Civil protection (state) | Myndigheten för civilt försvar (MCF, formerly MSB) | Yes | `67548cd8`, `3d6d2c83` |
| County boards | 21 länsstyrelser; 6 lead a civilområde | Each a buyer ⚠ | `ab70b5ca`, `9c522e03` |
| Sea and air SAR | Sjöfartsverket: "Sjöfartsverket ansvarar för flygräddningstjänst" and "för sjöräddningstjänst" (förordning 2003:789, 4 kap.) | Yes ⚠ (the JRCC name is not on a saved page) | `c99d9e89` |
| Mountain SAR, missing persons | "Polismyndigheten ansvarar för fjällräddningstjänst" and for "efterforskning av försvunna personer" | Police | `c99d9e89` |
| Coast guard | Kustbevakningen: "en civil statlig myndighet"; "drygt 1000 personer"; it "ansvarar för miljöräddningstjänst till sjöss" | Yes | `4c22b0e2`, `c99d9e89` |
| Border guard | No separate border guard found ⚠ | | ⚠ |
| Customs | Tullverket, in the "Ordning och säkerhet" and "Utrikeshandel" sectors | Yes ⚠ (tullverket.se answered 403) | `0569071e` |
| Prisons | Kriminalvården: "ansvarar för att verkställa utdömda påföljder, bedriva häktesverksamhet och utföra personutredningar i brottmål" | Yes, one buyer; prisons, remand centres and probation offices are units ⚠ | `8f484378`, `753a0b34` |
| Prison sites | Counts not on a saved page ⚠; the build-out page lists many sites | Units | `458554e3` |
| Military police | "Militärpolisbataljon 1" in Försvarsmakten's war organisation | Försvarsmakten; buying through FMV ⚠ | `026cd12a` |
| Home Guard | "Hemvärnet ingår i Försvarsmakten"; "Deltagande i hemvärnet är frivilligt" | Part of Försvarsmakten | `96988051`, `026cd12a` |
| Airports (state) | Swedavia: "Samtliga aktier i Swedavia ägs av svenska staten"; it runs "tio flygplatser" | Yes, state-owned company under LUF | `b51d3a60`, `cc981b3a`, `cee09852` |
| Environment | Naturvårdsverket: "ansvarar för frågor om klimat, miljö och natur" | Yes | `7d2d09e9` |
| Forestry | Skogsstyrelsen, Sveaskog ⚠: not on saved pages | | ⚠ |

### Fire and rescue: 137 organisations in 18 command systems
- **The official list is MCF's GIS service** (gis-tjanster.mcf.se, layer 0 Räddningsledningssystem, layer 1 Räddningstjänstorganisationer), with fields organisationskod, formelltNamn, medlemskommuner, politiskStyrning, vardkommun and lansstyrelse, readable as JSON with no login `550607be`, `b532b8c9`. MCF's story map: "Det finns knappt 140 räddningstjänstorganisationer"; the forms are "Egen regi eller genom civilrättsliga avtal under nämnd i den egna kommunen", "Gemensam nämnd för flera kommuner" and "Kommunalförbund", which "är en egen offentligrättslig juridisk person" `7a3dc736`.
- **Counts from the layer** (our tally of the saved rows): 137 organisations: 94 "Enskild kommun", 34 "Kommunalförbund", 9 "Gemensam nämnd"; their member lists add up to 290 municipalities, each in one organisation `b532b8c9`.
- **Separate buyers:** each kommunalförbund; each single municipality; for a gemensam nämnd, the värdkommun ⚠ (our reading) `7a3dc736`, `b532b8c9`.
- **The 18 räddningsledningssystem** (our tally; columns: member municipalities, organisations, and of those kommunalförbund / gemensam nämnd / single municipality) `550607be`, `b532b8c9`:

| Ledningssystem | Kommuner | Organisations | KF / GN / single |
| --- | --- | --- | --- |
| Räddningscentral Mitt (RC Mitt) | 32 | 9 | 4 / 1 / 4 |
| Räddningsregion Öst (RC Öst) | 16 | 8 | 1 / 0 / 7 |
| Räddning i Samverkan (RIS) | 18 | 7 | 3 / 1 / 3 |
| Räddningsledningssystem Fyrbodal | 8 | 2 | 1 / 0 / 1 |
| Räddningsledningssystem Samhällsskydd Mellersta Skaraborg | 4 | 1 | 0 / 1 / 0 |
| Räddningsledningssystem Räddningstjänsten Skaraborg | 11 | 1 | 1 / 0 / 0 |
| Räddningsledningssystem Skåne Nordost | 6 | 6 | 0 / 0 / 6 |
| Räddningsledningssystem Skåne Nordväst | 6 | 2 | 1 / 0 / 1 |
| Räddningsledningssystem Skåne Syd | 21 | 11 | 2 / 2 / 7 |
| Räddningsledningssystem Älvsborg | 8 | 2 | 2 / 0 / 0 |
| Räddningsledningssystem Östra Götaland | 14 | 9 | 2 / 0 / 7 |
| Räddningsregion Bergslagen | 42 | 17 | 5 / 0 / 12 |
| Räddningsregion Mittnorrland | 25 | 13 | 3 / 1 / 9 |
| Räddningssamverkan Nord (RS Nord) | 19 | 16 | 0 / 2 / 14 |
| Räddningstjänstsamverkan Småland-Blekinge (RSB) | 30 | 21 | 5 / 1 / 15 |
| Räddningstjänstsamverkan Halland | 3 | 3 | 0 / 0 / 3 |
| Räddningstjänsten Sydost (ledningssystem) | 9 | 1 | 1 / 0 / 0 |
| Västra räddningsregionen | 18 | 8 | 3 / 0 / 5 |

- **A ledningssystem is a command arrangement, not a legal body** ⚠ (our reading: MCF says command is exercised "gemensamt utan hänsyn till kommun eller organisationsgränser") `7a3dc736`. Buying stays with the 137 organisations ⚠.
- **Large kommunalförbund** `b532b8c9`:
  - "Storstockholms brandförsvar": Danderyd, Lidingö, Nacka, Solna, Stockholm, Sundbyberg, Täby, Vallentuna, Vaxholm, Värmdö, Österåker (RC Mitt).
  - "Södertörns brandförsvarsförbund": Botkyrka, Ekerö, Haninge, Huddinge, Nykvarn, Nynäshamn, Salem, Södertälje, Tyresö (RC Öst).
  - "Räddningstjänsten Syd": Burlöv, Eslöv, Kävlinge, Lund, Malmö, Svedala (Skåne Syd).
  - "Räddningstjänstförbundet Storgöteborg": Göteborg, Härryda, Kungsbacka, Lerum, Lilla Edet, Mölndal, Partille, Stenungsund, Tjörn (Västra räddningsregionen).
  - Also "Nerikes brandkår", "Räddningstjänsten Östra Götaland", "Räddningstjänsten Sydost" and "Jämtlands räddningstjänstförbund".
- **Per county:** each row carries its lansstyrelse, so the list can be imported per län `b532b8c9`.
- **Private units:** a kommun may use an industrial fire brigade and a räddningsvärn (LSO 3 kap. 15 §) `73c2d4c5`.
- ⚠ Not saved: MCF's figure on part-time firefighters (RiB) and its fire station download (inspire.mcf.se).

### Ambulance, EMS and the 112 centre
- "Regionerna ansvarar för ambulanssjukvården"; "Av 21 regioner har 13 avtalat med SOS Alarm att bolaget ska ta hand om hela larmbehandlingen fram till att hjälpinsatsen inleds"; three regions run "Sjukvårdens larmcentral" for "Uppsala, Västmanlands och Södermanlands län" (Riksrevisionen, in skr. 2023/24:123) `2b4706e5`.
- **Buyers:** the 21 regions ⚠ (prehospital units not named on a saved page; private ambulance operators not checked).
- **SOS Alarm Sverige AB:** "SOS Alarm ägs till hälften av staten och till hälften av SKR Företag AB"; it answers 112 under "alarmeringsavtalet med staten" `2b4706e5`. ⚠ Whether it buys under LOU not checked.

### Search and rescue (sea, water, mountain)
- **State:** Sjöfartsverket (sea and air), Polismyndigheten (mountain and missing persons), Kustbevakningen (environmental rescue at sea) `c99d9e89`. Inland waters other than "Vänern, Vättern och Mälaren" are municipal rescue (LSO 4 kap. 3 §) `73c2d4c5`.
- **Volunteers:** Sjöräddningssällskapet (SSRS): "Vi har 73 räddningsstationer och fler än 270 räddningsenheter längs våra kuster och i våra största sjöar. Och 2 500 frivilliga sjöräddare" `b5216b29`. An association, not a public buyer ⚠.
- **Frivilliga flygkåren** is a voluntary defence organisation under förordning (1994:524), next to "Sveriges civilförsvarsförbund" and "Föreningen svenska röda korset" `97371047`. ⚠ ffk.se refused plain fetch.
- ⚠ Svenska Livräddningssällskapet and Svenska Lifesavers: not checked.

### Ports and airports
- **Ports:** "Över 50 hamnar runt om i Sverige är utpekade som sådant riksintresse" (minister's answer, 5 Jul 2023) `889c8e0c`. Municipal ports on a market must be companies from 1 Aug 2026 `e6bc1b0f`; "en majoritet av den kommunala hamnverksamheten i dag bedrivs i kommunala aktiebolag" `a05a62da`. ⚠ No official port list saved; each port company buys under LUF ⚠.
- **Airports:** Swedavia runs "tio flygplatser" `cc981b3a`. ⚠ The airport names and the municipal and private airports are not on a saved page.

### Municipalities
- 290 kommuner, each its own buyer; code list 2026 by län `12a79234`. Their safety role is the rescue service (alone or shared) and LSO planning `73c2d4c5`. ⚠ SKR and its purchasing body Adda are not drone buyers themselves (block E).

### Separate buyers and internal units
- **Separate legal buyers:** Polismyndigheten; Säkerhetspolisen ⚠; MCF; 21 länsstyrelser; Sjöfartsverket; Kustbevakningen; Tullverket; Kriminalvården; Försvarsmakten (FMV ⚠); Naturvårdsverket; 21 regions; 290 kommuner; 34 rescue kommunalförbund; Swedavia; port companies ⚠; SOS Alarm (company) `ceb588ab`, `0569071e`, `ab70b5ca`, `c99d9e89`, `4c22b0e2`, `8f484378`, `026cd12a`, `7d2d09e9`, `2b4706e5`, `b532b8c9`, `b51d3a60`.
- **Internal units, not buyers:** the 7 polisregioner, Noa and NFC; prisons and remand centres; Hemvärnet and the military police battalion; the 18 räddningsledningssystem; the 9 gemensamma nämnder (inside a värdkommun); the 6 civilområden `ceb588ab`, `026cd12a`, `550607be`, `b532b8c9`, `9c522e03`.
- **Outside the state:** SSRS `b5216b29`; voluntary defence organisations `97371047`; Hemvärnet volunteers `96988051`; industrial fire brigades `73c2d4c5`; Everdrone as a contracted drone service (block I) `bc146940`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought

### Fire and rescue (kommunal räddningstjänst, often a räddningstjänstförbund)
1. **Planning document:** each kommun "ska ha ett handlingsprogram för räddningstjänst" stating risks, capability and "vilka resurser som finns för att upprätthålla förmågan" (LSO 3 kap. 8 §) `73c2d4c5`. The adopted programme goes "till länsstyrelsen, Myndigheten för civilt försvar" (förordning 2003:789, 3 kap. 4 §) `c99d9e89`. This is where a drone capability first appears as a resource.
2. **Who leads:** "I en kommun ska det finnas en räddningschef" (LSO 3 kap. 16 §), within the joint command system of 3 kap. 16 b § `73c2d4c5`.
3. **The joint body:** a kommunalförbund rests on "en förbundsordning"; its assembly is "ett förbundsfullmäktige eller en förbundsdirektion" (KL 9 kap. 1 and 3 §§); with a direktion, "ska direktionen också vara förbundsstyrelse" (5 §); the förbundsordning sets cost shares and "riktlinjer om förbundets budgetprocess" (6 §) `c51795fd`.
4. **Case paper and decision:** Räddningstjänsten Sydost: "Tjänsteskrivelse och delegationsordning Räddningstjänsten Sydost ver 2." (direktion, 26 Apr 2023) `1278080b`; Räddningstjänstförbundet Storgöteborg (RSG): "Beslutsunderlag", e.g. "Förbundsdirektörens tjänsteutlåtande daterat den 24 april 2026" (27 May 2026) `99650b10`. The case paper is a tjänsteskrivelse or tjänsteutlåtande; the decision is in the protokoll `1278080b`, `99650b10`.
5. **Budget:**
   - Storstockholms brandförsvar (SSBF): "Direktionen fastställer kommunalförbundets budget före november månads utgång", after it must "samråda med medlemskommunerna"; fees set "senast den 1 september" `23ce9592`.
   - Höglandets räddningstjänstförbund: members get a "budgetram senast under april månad"; the direktion "ska fastställa budgeten senast under septembermånad" `81a0b791`.
   - Alingsås och Vårgårda (AVRF): "Direktionen styr verksamheten genom ett fyraårigt handlingsprogram", with an investment plan "för investeringar för kommande femårsperiod" `1a810543`.
6. **Who signs (five bodies sampled):**

| Body | Rule | Amount | Source |
| --- | --- | --- | --- |
| Gemensam räddningsnämnd Piteå and Älvsbyn (revised 27 Nov 2025) | "Övriga upphandlingsbeslut upp till" ... "eller lika med 15 prisbasbelopp" to the Förvaltningschef; urgent purchases by the "Styrkeledare" with "Ej beloppsgräns" | 15 pbb, shown as "(2019: 697 500 kr)" | `3711ce90` |
| Räddningstjänstförbundet Storgöteborg (27 May 2026) | Director's attest right "upp till 20 miljoner kronor per beslut eller transaktion"; new delegationsordning "från och med den 15 juni 2026" | 20 miljoner kronor | `99650b10` |
| Södra Dalarnas räddningstjänstförbund (förbundsordning, revised 2005) | Before "investeringar överstigande 10 basbelopp" the direktion consults the members | 10 basbelopp ⚠ (no kr value on the page) | `859453fd` |
| Höglandets räddningstjänstförbund | Borrowing "högst 25 miljoner kronor" | 25 miljoner kronor | `81a0b791` |
| Ragunda kommun (guideline, 10 Mar 2026) | Enhetschef up to "100 000 SEK"; avdelningschef while "understiger det totala värdet 700 000 SEK"; at "700 000 SEK eller mer ska kommundirektör ge sitt godkännande" | 100 000 / 700 000 SEK | `a4ccffaf` |

   - **Range:** the chief officer's own limit runs from 15 prisbasbelopp (Piteå) `3711ce90` to 20 million kr (the RSG director's attest right) `99650b10`. A drone or a few docks fall under the director in every sample ⚠ (five rules read; the SSBF delegationsordning could not be fetched).
   - Prisbasbelopp: "1/4 prisbasbelopp (2025 14 700 kr)" `b1b33921`, so one pbb was four times 14 700 kr in 2025 ⚠ (our arithmetic; 2026 value not saved).
7. **Cost key:** SSBF by "invånarantal den 1 januari året före" and "arealen i fast mark" `23ce9592`; Höglandet "invånarrelaterad fördelning" `81a0b791`; AVRF "invånarantal per 31 december föregående år" `1a810543`; SDR fixed shares, "Avesta kommun svarar för 61,2 %" `859453fd`.
8. **Supervision:** the programme goes to the länsstyrelse and MCF `c99d9e89`; "Beslut som fattats med stöd av delegation ska anmälas till förbundsstyrelsen" (RSG) `99650b10`.
9. **Real drone example:** ⚠ no fire-service drone or dock decision in the minutes read `99650b10`, `b1b33921`.

### Police (one national Polismyndigheten)
1. **Money:** "48 375 533 000 kronor för 2026 till anslaget 1:1 Polismyndigheten" (bet. 2025/26:JuU1) `9d850553`.
2. **Who buys:** Polismyndigheten, centrally, through national frameworks on TED (block E) `02f3f9f5`, `2ca6e126`.
3. **National DFR decision:** "Myndigheten har därför beslutat att denna metod ska införas i hela landet, med start i polisregionerna Syd, Väst, Öst och Stockholm"; the work "bedrivs enligt särskilda villkor utfärdade av Transportstyrelsen"; a trial with Luftfartsverket in "Norrköpings kontrollzon"; "Vi tillför ungefär 1 miljard till polisen i en satsning på ett ökat antal drönare och kameror" to 2029 (interpellation 2025/26:302, Feb 2026 ⚠ day) `0bc16161`. The written answer to question 2025/26:396 (21 Jan 2026) calls the Malmö pilot "drönare först på plats" `027d18f2`.
4. **Docks:** "drönarstationer på taken runt om i Malmö" (a member, in the debate) `0bc16161`; "Systemet bygger på att drönarstationer sätts upp runt om i staden" (question 2025/26:396) `1857919a`. Polisen: drones "placerade på strategiskt belägna hustak" are "aktiveras och styras från polisens kamerabevakningscentral", since "våren 2024", also "Helsingborgs innerstad"; DFR "kommer att införas i fler polisregioner under 2026" `a34ac663`. Transportstyrelsen calls it "Drone in a box" `09f3f87a`. ⚠ The maker is not on any official page (block I).
5. **City co-funding:** "I Stadshusets budget finns det resurser avsatta för att bygga drönarstationer på tak" (Stockholm, a member's statement) `0bc16161`; "Stockholm har avsatt medel" `1857919a`. ⚠ Not checked in the city budget.
6. **Existing fleet:** batteries for "befintliga DJI M30 system" and parachutes for "DJI M30 och DJI M300/350 system" (Sep 2025) `fbf50ab4`; batteries for "DJI M300/350 system" (Feb 2026) `5425f3e8`. Hand-flown DJI types; no dock word.
7. **Champion:** in Polisregion Syd, Jimmy Lindin, "chef för sektionen för kamerabevakning och analys" `a34ac663`. ⚠ The national programme owner is not named on a saved page.

### Ambulance (regions)
- Health care includes "sjuktransporter" (hälso- och sjukvårdslag 2017:30, 2 kap. 1 §); "Regionen ska erbjuda en god hälso- och sjukvård åt den som är bosatt inom regionen" (8 kap. 1 §) `7484996a`.
- **Real drone chain:** Region Stockholm tendered "Drönare till AISAB", a "Drönartjänst till den prehospitala sjukvården" with "transport och vinschning av AED", estimated 2 500 000 SEK `c01f59aa`; awarded to "Everdrone AB", 3 000 000 SEK, contract "2025-09-30" `bc146940`. Contractor-flown AED delivery, not a dock purchase ⚠. Västra Götalandsregionen ran an "RFI Drönartransporter inom sjukvården", 4 000 000 SEK (Dec 2023) `cc255c70`.

### Municipalities (kommun)
- The kommunstyrelse drafts the budget "före oktober månads utgång"; fullmäktige adopts it "före november månads utgång"; in election years "ska budgeten fastställas av nyvalda fullmäktige" (KL 11 kap.) `c51795fd`.
- A nämnd "får uppdra åt en anställd hos kommunen" to decide (KL 7 kap. 5 §), but not on "verksamhetens mål, inriktning, omfattning eller kvalitet" (6 kap. 38 §) `c51795fd`.
- Signing limits: Ragunda (above) `a4ccffaf`; Konkurrensverket's 2026 review cites a rule to contact "minst tre företag" between "100 000 SEK och gällande direktupphandlingsgräns" `cfc6b516`.

### State bodies, Defence and Home Guard
- **MCF:** inquiry Dir. 2026:45, "Det civila försvarets användning av drönare och skydd mot hotande drönare", decided "den 11 juni 2026", report "senast den 8 oktober 2027"; it names drones for "räddningstjänst och sjukvård" and says the "rådande upphandlingsmodell" is hard to apply, asking for "smidiga upphandlingsformer" `2b66dc3f`. Much of it is counter-drone, not DFR. ⚠ No MCF drone fleet plan found.
- **Sjöfartsverket:** sea rescue goes to "den myndighet som regeringen bestämmer" (LSO 4 kap. 3 §) `73c2d4c5`, and Sjöfartsverket "ansvarar för" sea and air rescue `c99d9e89`. Its framework for "obemannade luftfarkostsystem (UAS/drönarsystem), inspektions-ROV och automatiserad dockningsstation", 6 000 000 SEK, tenders due "2026-11-06" (published 2026-10-08) `a4afcc26`. A dock purchase; ⚠ use may be inspection, not rescue. An earlier Sjöfartsverket UAV notice (2023) exists `14c7a32e`.
- **Kustbevakningen:** "Ramavtal UAS", 8 000 000 SEK, tenders due "2026-09-14", for "befintliga system"; no dock words `026aa253`.
- **Försvarsmakten:** "över fyra miljarder kronor" for unmanned systems, deliveries "med start 2026 fram till 2028" `6867b908`. Military, not DFR.
- **Hemvärnet:** ⚠ drone roll-out in news only (SVT, TV4), not saved.

### Champions and where they speak
- Police: the section chief for camera surveillance and analysis (Syd) `a34ac663`; police "fjärrpiloter" sit in the regional command centre `d2db918d`.
- Fire: "Kompetenscenter Obemannade Farkoster vid Södertörns Brandförsvarsförbund" co-hosts a national conference with Södra Älvsborgs Räddningstjänstförbund `a24129e6`. ⚠ No usual drone role title for fire found.
- Stages: block I.4.

## D. How the money flows
- **State bodies (Polisen, MCF, Kustbevakningen, Sjöfartsverket):** appropriations in the state budget; the budgetproposition "ska lämnas senast den 20 september", later in election years (riksdagsordning 9 kap., tilläggsbestämmelse 9.5.1) `9b116267`. 2026 was an election year ⚠ (the 2027 budget date not checked). MCF's 2026 money for kommuner is announced in the government's preparedness package `62f5d483`. ⚠ Regleringsbrev texts not read (esv.se did not answer).
- **Kommuner and regions:** own tax ("kommunalskatt eller regionskatt", KL 11 kap. 8 §) `c51795fd`, plus "inkomst- och kostnadsutjämning", "strukturbidrag", "införandebidrag" and "regleringsbidrag och regleringsavgift" (lag 2004:773, 1 §) `97c08a2a`; income equalisation guarantees "115 procent av en uppräknad medelskattekraft" `203f0466`.
- **Fire associations:** member fees by the cost keys in block C `23ce9592`, `81a0b791`, `1a810543`, `859453fd`; SSBF members pay "i förskott med en sjättedel" `23ce9592`.
- **Regions (ambulance):** regional tax and equalisation `c51795fd`, `97c08a2a`; Region Stockholm buys the AED drone as a service `bc146940`.
- **Budget calendar (buying moments):**
  - Fire association: frame to members by April, budget by September (Höglandet) `81a0b791`; fee by 1 Sep, budget by end of November (SSBF) `23ce9592`.
  - Kommun: draft by end of October, adopted by end of November `c51795fd`.
  - State: budgetproposition by 20 September, later in election years `9b116267`.
  - Handlingsprogram: four years (AVRF) `1a810543`.
- **Investment or operating:** SDR expenses items with life "max 3 år" and "max ett prisbasbelopp"; "fordon ska alltid skrivas av" `b1b33921`. So a dock above one prisbasbelopp is an investment ⚠ (our reading). Höglandet may borrow up to its cap `81a0b791`.
- **State grants for civil defence (2026):** about "1,4 miljarder kronor" for kommuner and regions; MCF to buy materiel "för 500 miljoner kronor"; "400 miljoner kronor till kommunerna" for supply readiness; "490 miljoner kronor till utvalda kommuner", mainly "ledningsplatser och särskilda samlingsplatser" (9 Mar 2026) `62f5d483`. No drone line ⚠.
- Anslag 2:4 Krisberedskap funds measures that "stärker samhällets samlade beredskap", with commitments up to "3 146 000 000 kronor" for 2027 to 2032; anslag 2:3 "Ersättning för räddningstjänst m.m." `54728a3a`.
- **EU money:** ISF: "Sverige förvaltar drygt 430 miljoner kronor", run by Polisen's EU funds group `463ec6bd`, with a multi-year "utlysningsplan" `b1d989dd`. ⚠ No drone line seen; BMVI, UCPM, Interreg and Horizon not checked.
- **Research money:** Vinnova's "Drone swarm challenge 2025" is open to "public sector" bodies `b1f337a9`; in 2020 Vinnova gave "a total of 17 million" to 15 drone projects, one following "the police and rescue service during the operation" `6096bb8d`.
- **Third-party or service models:** Stockholm city money for police drone stations (a statement) `0bc16161`; the AED drone bought as a service from Everdrone `bc146940`. ⚠ No vendor-paid scheme found.

## E. Buying routes and money bands
- **The laws:** LOU, lag (2016:1145), changed to SFS 2026:880 `4a749e27`; LUF, lag (2016:1146) `898f4809`; LUFS, lag (2011:1029) `870d0697`. Konkurrensverket "är också tillsynsmyndighet för offentlig upphandling" (förordning 2007:1117) `693c0763`.
- **EU thresholds 2026 and 2027 (tillkännagivande SFS 2026:245; Upphandlingsmyndigheten: from 1 Jan 2026, excl. moms):**

| Contract | Threshold | Proof |
| --- | --- | --- |
| LOU supplies and services, central state buyers | 1 589 140 kr (140 000 euro) | `e974616a`, `965a7ddb` |
| LOU supplies and services, other buyers (kommuner, regions, förbund) | 2 451 816 kr (216 000 euro) | `e974616a` |
| LOU works | 61 340 804 kr | `e974616a` |
| LOU social services (bilaga 2) | 8 513 250 kr | `e974616a` |
| LUF supplies and services | 4 903 632 kr (432 000 euro) | `e974616a` |
| LUFS supplies and services | 4 903 632 kr (432 000 euro) | `e974616a` |

- **Direct award (direktupphandling):** allowed when the value is "understiga 700 000 kronor" (LOU 19 a kap. 2 §, Lag 2021:1110) `4a749e27`; LUF and LUFS "1 200 000 kronor" `898f4809`, `870d0697`. ⚠ The start date of the 700 000 limit is not in the saved text.
  - Below it: document buys over "100 000 kronor" (19 a kap. 11 §); each buyer "ska besluta om riktlinjer för direktupphandling" (15 §) `4a749e27`.
  - Internal rules: Ragunda's bands `a4ccffaf`; "minst tre företag" from 100 000 SEK in Konkurrensverket's review `cfc6b516`. **Range seen:** quotes or competition from 100 000 kr `a4ccffaf`, `cfc6b516` ⚠ (two rules read).
- **Between the direct award limit and the EU threshold:** advertised national procedures, LOU 19 kap. ("Annonspliktiga upphandlingar under tröskelvärdena") `4a749e27`.
- **Above the threshold:** EU procedures on TED (LOU 5 and 6 kap.) `4a749e27`.
- **Defence and security:** "Försvarsmakten och Försvarets materielverk" may decide security exemptions up to "200 000 000 kronor"; from 2027-01-01 "Sveriges utrikes underrättelsetjänst" is added (Lag 2026:1586) `870d0697`.
- **Frameworks and central purchasing:**
  - A framework "får löpa under längre tid än fyra år endast om det finns särskilda skäl" (LOU 7 kap. 2 §); buyers may use an "inköpscentral" (7 kap. 10 §) `4a749e27`.
  - **Police UAS frameworks:**
    - "Upphandling UAS" (Sep 2025), "som ska tillgodose Polismyndighetens och övriga myndigheters behov nationellt", UAS "inklusive tillbehör samt service och underhåll", 162 000 000 SEK `02f3f9f5`.
    - New framework (Aug 2026): UAS "samt kringutrustning och tillhörande tjänster", for "mindre" and "större behov", 350 000 000 SEK `2ca6e126`.
    - B1/B2 framework 35 200 000 SEK `199de440`; B2 35 000 000 SEK `ac2084c7`; the B2 contract (30 Dec 2024) went to Airolit AB, Scandinavianphoto AB, Upteko ApS, Oskar Pedersen AS, Swedron Sverige AB, ALTUS LSA and Equipnor AB `018953cd`.
    - Police and customs Nano/Micro UAS, 95 400 000 SEK, "kan komma att avropas" by Tullverket `096add9d`.
    - No dock words in any of these notices ⚠; tender documents not read (block J).
  - **Kammarkollegiet, Statens inköpscentral, "Bevakning- och larmcentralstjänster 2027"**: covers "Drönare och fjärrpilot", ceiling "1 950 000 000 SEK exklusive mervärdesskatt" `bca31183`. A state route to drone services from a security firm.
  - Kustbevakningen UAS framework `026aa253`; Sjöfartsverket UAS and "automatiserad dockningsstation" framework `a4afcc26`.
  - **Adda (SKR's purchasing body):** ⚠ no drone framework found; site search not read.
- **Rental, leasing, drone as a service:** with no fixed term, value is "månadsvärdet multiplicerat med 48" (LOU 5 kap. 10 §) `4a749e27`. Service-bought drones: Region Stockholm and Everdrone `bc146940`; the Kammarkollegiet framework `bca31183`. Who may fly for the buyer: block F.
- **Innovation and pilots:** "innovationspartnerskap" for needs that "inte kan tillgodoses genom lösningar som finns på marknaden" (6 kap. 31 §); goods "endast för forsknings-, experiment-, studie- eller utvecklingsändamål" may be bought without notice (6 kap. 17 §) `4a749e27`. ⚠ No drone innovation procurement found.
- **Gifts:** ⚠ no rule or case found.
- **Urgency and single supplier:** no notice when "av tekniska skäl inte finns någon konkurrens" (6 kap. 14 §), or for "kompletterande leveranser" when a switch makes goods "tekniskt oförenliga", normally at most "tre år" (6 kap. 17 §) `4a749e27`. This is the route for adding docks to an existing network. Changes allowed below the threshold and "10 procent" of the value (17 kap. 9 §) `4a749e27`.
- **Changes in the last 24 months:** thresholds from 1 Jan 2026 `965a7ddb`, `e974616a`; "Förenklad leverantörskontroll vid upphandling", "Denna lag träder i kraft den 1 juli 2026" (prop. 2025/26:177) `6d6ad1fe`; LUFS change from 1 Jan 2027 `870d0697`; MCF named in the rescue ordinance (förordning 2025:1114) `c99d9e89`.
- **Pending:** Ds 2025:29 on third-country suppliers, remiss to 14 April 2026; the EU Commission "planerar att presentera förslag till ny reglering av offentlig upphandling under året"; the Riksdag rejected motions on the direct award limit (bet. 2025/26:FiU34) `c65b620b`. ⚠ No inquiry into a whole new Swedish procurement law found.
- **Complaints:** "överprövning" at the förvaltningsrätt (LOU 20 kap.), with an "avtalsspärr" after an award notice `4a749e27`; "Sedan den 1 juli 2022" review cases must be handled quickly `c65b620b`. Konkurrensverket may impose an "upphandlingsskadeavgift" of "lägst 10 000 kronor och högst 20 000 000 kronor" (21 kap.) `4a749e27`. ⚠ Court registers not searched for drones.
- **TED check (5 Nov 2026, buyer country Sweden):** CPV 35613000 gives 20 notices since 2017, mostly FMV; civil ones are Polisen, Kustbevakningen and Sjöfartsverket `02f3f9f5`, `2ca6e126`, `026aa253`, `a4afcc26`, `14c7a32e`. ⚠ The free-text search (38 notices, mainly power lines and surveys) and the CPV count were not saved as pages; dock words appear only in Sjöfartsverket's notice `a4afcc26`.

## F. Permissions to fly drones and docks
1. **State flights (police, fire, customs, coast guard).**
   - Transportstyrelsen: "EU:s grundförordning (2018/1139) omfattar inte räddningstjänsten, och det gör därför inte heller de europeiska bestämmelserna för drönare"; such work needs "tillstånd av Transportstyrelsen innan den påbörjas" `913b2dfe`.
   - TSFS 2017:110, 1 kap. 3 §: the rules do not apply to drones for "militär verksamhet, tullverksamhet, polisiär verksamhet, sök- och räddningsverksamhet, brandbekämpning, kustbevakning och haveriutredningar"; these "ska i stället bedrivas enligt särskilda villkor utfärdade av Transportstyrelsen" `113bf045`. Still in force: the GEN list of 16 Oct 2026 shows TSFS 2017:110 with changes 2017:121 and 2020:97 `bffad13a`.
   - **Proposed, not issued:** a new national UAS rule (TSF 2023-40, second consultation 28 Mar 2025) covering "annan luftfart för statsändamål enligt 14 kap. 1 § 4 luftfartslagen (2010:500)" and a "nationell specifik kategori", planned in force "den 1 mars 2026" `2f4bcddc`. ⚠ Not in the Oct 2026 GEN list `bffad13a`.
   - At a rescue site: police "kan då inte invänta tillstånd från en räddningsledare innan man flyger drönare vid en räddningsplats" `913b2dfe`.
   - "Statsluftfart och samhällsviktigt flyg med räddningsuppdrag har alltid prioritet" (Riksdag answer, 2023) `0155eaaa`.
2. **Registration:** a state-flight permit gives a "tillståndsnummer" to mark on the drone `913b2dfe`. ⚠ No public register of state drones or permits found.
3. **Operator approval and training.**
   - The application names operator, pilot, insurance, drone type and its "felsäkerhetssystem" `913b2dfe`.
   - Police train their own operators; "fjärrpiloter" sit in the command centre `d2db918d`. A dealer (weak) says police flights "kräver tillstånd från Transportstyrelsen" `c75cea03`.
   - Fire: the Södertörn competence centre and its conference `a24129e6`; BORF (Bohus räddningstjänstförbund, Ale and Kungälv) has "tolv utbildade piloter" `78b3c2bf`, `b532b8c9`. ⚠ No MCF course page saved.
4. **BVLOS and docks.**
   - No Swedish rule found that names a dock ⚠ (checked TSFS 2017:110, TSFS 2026:49, the 2025 proposal letter).
   - Route today: a danger area plus a restricting UAS zone. Norrköping: "ett tillfälligt D-område och en geografisk UAS-zon" so police can fly "utan att operatören har direkt visuell kontakt"; "Det här är det första beslutet av sitt slag"; more planned "i Stockholm, Södertälje och Göteborg" `f97ec986`.
   - Norrköping heights: "0-80 meter = inga restriktioner"; "80-120 meter = begränsande geografisk UAS-zon. Här flyger Polisen utom synhåll" `09f3f87a`.
   - Malmö and Helsingborg: "Det råder flygrestriktioner"; Malmö "130 till 200 meters höjd", Helsingborg "180 till 240 meters höjd"; "Restriktionsområdena är beslutade av Transportstyrelsen" `a34ac663`.
   - Södertälje: "från den 19 oktober och fram till den sista maj nästa år", over "stora delar av kommunen under hela dygnet" `d2db918d`.
   - Stockholm: Bromma's control zone means "stora delar av innerstaden omfattas av ett drönarförbud om man flyger över 50 meter" `1857919a`; police and LFV work on "en modell som möjliggör användandet av fjärrstyrda drönare även i Stockholms luftrum" `027d18f2`.
   - Ambulance drones: the permit needed "fallskarm på drönaren" (the page's spelling) (Ängelholm, 2022) `e816366e`.
5. **Airspace.**
   - LFV's Drönarkarta; near LFV airports a permit "vid varje enskilt tillfälle", via "obemannadeluftfartyg@lfv.se" `6d7f04df`.
   - Control zones: open-category flights under 50 m at least 5 km from the runway need no permit `5699f803`.
   - UAS zones: "tillåtande, begränsande eller förbjudande (uteslutande)" `345eddd2`; TSFS 2026:49 on zone applications "träder i kraft den 1 juni 2026" `53d32ba0`; zone breaches punishable since 1 Jan 2026 (slides, 25 Mar 2026) `13131f5f`.
6. **Camera and privacy.**
   - Law 2025:220: "Denna lag träder i kraft den 1 april 2025"; earlier permits "upphör att gälla vid utgången av mars 2025" `57645010`.
   - Now (7 to 9 §§) the body assesses need and privacy before starting, documents it and keeps it "i minst fem år" `57645010`.
   - The list of ongoing surveillance (10 §) "gäller inte för kamerabevakning som bedrivs av Kustbevakningen, Polismyndigheten, Säkerhetspolisen eller Tullverket" (12 §) `57645010`.
   - Short term: the "räddningsledare" or Polisen may run surveillance up to one month without those steps; no signs needed "i brådskande fall från ett luftfartyg" (16 a §) `57645010`.
   - Police lost the permit duty on 1 Jan 2020 (law 2019:1163) `f35c4b92`, `57645010`.
   - Before 2025 a fire service needed an IMY permit: Räddningstjänsten Gislaved-Gnosjö, "Kamera monterad på drönare", "hela Sverige", dated 2022-04-01 `8f31c036`.
   - IMY oversight (IMY-2024-1499, Jan 2026): a "risk" that police UAS surveillance breaks 14 a §; police made 192 UAS decisions of 8 days or more in 2023 (Mitt 66, Nord 4, Stockholm 36, Syd 32, Väst 33, Öst 21) `f35c4b92`.
   - Police publish each drone surveillance decision, e.g. Norrköping, "Nytt drönarbeslut" `574000ae`. ⚠ The decision list was not saved.
7. **Dock site permits:** nothing found on bygglov or roof agreements ⚠; drones sit on "strategiskt belägna hustak" `a34ac663`.
8. **Civil operators:** EU rules and Transportstyrelsen permits; a dealer says a DJI dock needs the "glest befolkat område" scenario or "ett tillstånd från Transportstyrelsen", and "Dockan ska installeras av en installatör som DJI har auktoriserat" (weak) `c75cea03`.
9. **Public records:** laws and questions on data.riksdagen.se `57645010`, `027d18f2`; TSFS PDFs and GEN list `113bf045`, `bffad13a`; airspace decisions as press releases `f97ec986`; zones on the Drönarkarta `6d7f04df`; police camera decisions `574000ae`; TED `2ca6e126`, `a4afcc26`, `bc146940`. ⚠ No public list of state-flight permits ("särskilda villkor").
10. **Time to permit.**
    - Norrköping: application "inkom 26 mars", danger area "8 april", meeting "13 maj" `09f3f87a`; decision announced in Aug 2026 ⚠ (the Transportstyrelsen page carries no date) `f97ec986`; flying from "den första september" (police news, 2026-08-10) `574000ae`. About five months.
    - Industry: "ledtider på uppemot 20 månader för vissa ärenden" `dc8858ca`; the minister: Transportstyrelsen "aktivt arbetar med olika åtgärder" `680c1c59`.
    - Hand-flown to dock: a new airspace decision per city (D-område plus UAS zone) `f97ec986`, `09f3f87a`; the camera assessment is the body's own `57645010`.
11. **Chinese drones: no law, ban or exclusion rule found.**
    - Question 2023/24:1115 (9 Sep 2024) on DJI's shop in Stockholm `003b704f`. Answer (18 Sep 2024): "jag som statsråd inte kan uttala mig i enskilda ärenden"; a law lets the state "granska, och vid behov förbjuda, vissa utländska investeringar"; China's tech ambitions "får konsekvenser för vår säkerhet" `9ed99deb`.
    - Polisen (2021, via SecurityUser): most police drones come "från det kinesiska bolaget DJI"; "Vi är inte innanför skalskyddet. Inte för att det är en risk, utan för att det skulle kunna vara en risk" `7de2d52f`.
    - "Varifrån våra drönare kommer är inget vi kommenterar av polistaktiska skäl" (SvD via Dagens PS, 2023) `75ccbf7c`.
    - Police still buy for DJI in 2025 and 2026 `fbf50ab4`, `5425f3e8`.
    - Dir. 2026:45 names säkerhetsskyddslagen (2018:585) but no maker or country `2b66dc3f`.
    - Pending Ds 2025:29 (block E) `c65b620b`.
    - ⚠ No Säpo, FMV, Försvarsmakten or MCF decision on DJI found; answer 2025/26:550 on defence supply security read but not saved; Ny Teknik and SvD bodies paywalled.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 5 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). Status codes in this table are from curl, not from the pages.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | MCF GIS service Räddningstjänstgränser (gis-tjanster.mcf.se) and story map (kartor.mcf.se) | MCF | 137 organisations, 18 command systems, members, county | Free | No robots file on either host (`404`); the f=html view answers `403` | ArcGIS REST JSON query, no key | `b532b8c9`, `550607be`, `7a3dc736` (no drone) | Universe import | None |
| 1 | Accounts | SCB code list and agency register (scb.se, myndighetsregistret.scb.se) | SCB | Kommuner, län, 449 agencies | Free | scb.se allows all; myndighetsregistret no robots file (`404`) | PDF; Excel or text download (needs a browser) | `12a79234`, `909234e1` | Universe import | None |
| 1 | Accounts | polisen.se organisation pages | Polismyndigheten | Regions, departments | Free | Allows all (`Disallow:` empty) | None | `ceb588ab` | Proof pages | None |
| 1 | Accounts | Agency sites: kustbevakningen.se, swedavia.se, sjoraddning.se, kriminalvarden.se, tullverket.se, forsvarsmakten.se, ffk.se, sosalarm.se | Agencies | Structure, sites | Free | kustbevakningen and forsvarsmakten only `User-agent: *` and a sitemap; swedavia blocks error pages only; sjoraddning Drupal default; kriminalvarden and sosalarm no answer to curl; tullverket `403`; ffk.se `403` (a site-unavailable page) | None | `4c22b0e2`, `cc981b3a`, `b5216b29`, `458554e3` | Proof pages | ⚠ Firecrawl for kriminalvarden.se |
| 1 | Accounts | Laws: data.riksdagen.se (SFS text), svenskforfattningssamling.se | Riksdagen; Regeringskansliet ⚠ | Laws in force with change history | Free | data.riksdagen.se no robots file (`404`); riksdagen.se sets `crawl-delay:1` for ClaudeBot, Claude-User, Claude-SearchBot; svenskforfattningssamling.se `404` page | Open data API (`/dokument/sfs-<year>-<nr>.text`) | `73c2d4c5`, `c16e6539` | Proof pages; a Riksdag connector ⚠ | None |
| 2 | Decision | Fire association minutes, bylaws, delegation rules (rsgbg.se, rtso.kalmar.se, sundbyberg.se, nassjo.se, pitea.se, hedemora.se, alingsas.se, avesta.se, ragunda.se) | Associations and host kommuner | Minutes, förbundsordningar, delegation | Free | rsgbg.se and avesta.se answer an HTML `404` page; rtso.kalmar.se redirects to rtso.se and sundbyberg, nassjo, ragunda and rtso.se use the same Sitevision default (block action and print paths); pitea blocks `/Anstalld/` and templates; hedemora allows all; alingsas.se redirects to www.alingsas.se (blocks `/wp/wp-admin/`) | PDF | `99650b10`, `1278080b`, `23ce9592`, `3711ce90` (no drone item) | Saved search per association | None; storstockholm.brand.se did not resolve, handlingar.nacka.se did not answer |
| 3 | Tender, award | TED, ted.europa.eu | EU Publications Office | Above-threshold notices | Free | Allows `*` except dashboards, login, `/documents/` and similar; `Disallow: /` for PetalBot and Sogou | Open search API (`ted-save.mts`); old notices carry few fields | `a4afcc26`, `2ca6e126`, `02f3f9f5`, `bc146940` | A TED connector for SE ⚠ not set up | None |
| 3 | Tender | Polisen supplier portal; avropa.se; adda.se | Polismyndigheten; Kammarkollegiet; Adda | Tender documents; framework lists | Free (portal may need an account ⚠) | avropa blocks search and old frameworks; adda blocks search and admin paths | None read | none | Manual | ⚠ Tender documents for TED 582323-2026 |
| 3 | Complaints, guidance | konkurrensverket.se; upphandlingsmyndigheten.se | Konkurrensverket; Upphandlingsmyndigheten | Supervision, reviews; thresholds | Free | konkurrensverket only `user-agent: *` and a sitemap; upphandlingsmyndigheten allows all | PDF | `cfc6b516`, `965a7ddb` | Saved search | None |
| 4 | Budget | Riksdag committee reports (data.riksdagen.se); regeringen.se; esv.se | Riksdagen; Regeringen; ESV | Appropriations, press releases, regleringsbrev | Free | regeringen blocks `/episerver/`, `/utils/` and search; esv.se no answer to curl | Riksdag API | `9d850553`, `54728a3a`, `62f5d483`, `6867b908` | Saved search | ⚠ esv.se for regleringsbrev |
| 5 | Grants | polisen.se ISF pages; vinnova.se | Polismyndigheten; Vinnova | ISF calls; research calls and projects | Free | polisen allows all; vinnova only `User-agent: *` and a sitemap | None | `463ec6bd`, `b1f337a9`, `6096bb8d` | Saved search | None |
| 6 | Permission | transportstyrelsen.se (rules, press, slides); lfv.se | Transportstyrelsen; LFV | TSFS, GEN list, zone decisions, slides; drone map | Free | transportstyrelsen only `user-agent: *` and a sitemap; lfv blocks search only | PDF; Drönarkarta app | `09f3f87a`, `f97ec986`, `913b2dfe`, `6d7f04df` | Saved search; newsroom feed ⚠ | ⚠ List of state-flight permits |
| 7 | Privacy, oversight | imy.se decisions and supervision; polisen.se camera decisions | IMY; Polismyndigheten | Permits to Mar 2025; police UAS supervision; decisions | Free | imy blocks query search only (served gzip); polisen allows all | PDF | `f35c4b92`, `8f31c036`, `574000ae` | Saved search | None |
| 8 | Parliament | Riksdag questions, answers, debates (data.riksdagen.se) | Riksdagen | Questions, answers, minutes | Free | as the laws row above | Open data API | `0bc16161`, `1857919a`, `027d18f2`, `9ed99deb` | A Riksdag connector ⚠ not set up | None |
| 9 | Training | his.se (Högskolan i Skövde) event; fire services | HiS; associations | Conference pages | Free | his blocks `/Util/` and `/Recycle-Bin/` | None | `a24129e6` | Saved search | None |
| 10 | Events | vastervikdsp.com (UAS Forum Sweden); greenflyway.se; transportforetagen.se (SAM, Drönarnätverket) | Organisers | Programmes, dates | Free | vastervikdsp and greenflyway WordPress default; transportforetagen `Allow: /` | None | `a3c836e3`, `193cb7d5`, `76c950a1` | Saved search; event pages | None |
| 11 | News | svt.se, securityuser.com, dagensps.se, alekuriren.se, svd.se, nyteknik.se; Google News | Media | Articles | Free (svd.se and nyteknik.se paywalled) | **svt.se forbids ClaudeBot and anthropic-ai** but allows Claude-User and Claude-SearchBot; securityuser blocks email, newsletters, search; dagensps and alekuriren allow all; **svd.se forbids ClaudeBot and other AI bots (`Disallow: /`)**; **nyteknik.se forbids ClaudeBot, GPTBot and others**; Google News allows only home and topics for `*` and forbids ClaudeBot | Google News; ⚠ newsroom RSS not checked | `97297f68`, `7de2d52f`, `75ccbf7c`, `78b3c2bf` | Google News; newsroom feeds ⚠ | ⚠ SvD, Ny Teknik subscriptions |
| 12 | Dealers | dronarbutiken.se, swedron.se, heliguy.com | Companies | Dock offers, cases | Free | dronarbutiken Shopify default; swedron `Allow: /`; heliguy blocks cart, checkout and admin paths | None | `bf569fb5`, `c75cea03`, `ce55efaf` | Saved search | Ask Drönarbutiken whom its police case covers ⚠ |
| 13 | Competitors | everdrone.com; rtjamtland.se | Everdrone; Räddningstjänsten Jämtland | AED drone bases, customers | Free | everdrone only a sitemap; rtjamtland `403` (a site-unavailable page) | None | `e92394fa`, `0d2f4cd5`, `6fe4b38f` | Saved search; newsroom feed ⚠ | None |
| 14 | Job ads | **not searched** ⚠ (candidates: polisen.se jobs, Arbetsförmedlingen, the associations' own sites) | | | Free | ⚠ | ⚠ | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | robots.txt returned `404` | Wayback API | ⚠ none needed yet | Fallback in the collectors | None |

Other hosts fetched: sjofartsverket.se answered "Request Rejected" (a firewall page) to the robots.txt call; fmv.se answered an HTML `404` page; storstockholm.brand.se did not resolve; handlingar.nacka.se did not answer.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Swedish only; no Sámi, Finnish or Meänkieli drone page was found ⚠.

**Compared with the app's Swedish list today** (`src/modules/collectors/rules/keywords.ts`): drone: drönare, drönaren, UAV; dock: drönarstation, docka, första insats; agency: polisen, polis, räddningstjänsten, räddningstjänst.
- Seen on saved SE pages: drönare, drönaren `a34ac663`, `0d2f4cd5`; docka `bf569fb5`; polisen `a34ac663`; räddningstjänsten, räddningstjänst `e816366e`, `73c2d4c5`.
- Seen only in an English gloss: UAV ("unmanned aerial vehicle, UAV") `2b66dc3f`.
- **Not seen on any saved SE page:** drönarstation (singular) ⚠; only the plural drönarstationer appears `1857919a`.
- Seen, but not in the DFR sense: "första insats" appears once, for first response by all services in general (a workshop programme asks how to cooperate "mellan första insats", listing fire, rescue, preparedness and care) `193cb7d5`. Suggest replacing it with "först på plats" `4cca00d4`.
- Missing from the app list and seen on pages: drönarstationer, "drönare först på plats", "drönare som första respondent", dockningsstation, drönarna, Drone in a box, DJI Dock, Polismyndigheten (below).

1. **Drone:** drönare, drönaren, drönarna `a34ac663`, `0bc16161`; fjärrstyrda drönare, kamerabevakningscentral `a34ac663`; fjärrpiloter `d2db918d`; polisdrönare `c3b79216`; drönarförmåga `d2db918d`; drönaroperatörer `c75cea03`; drönarverksamhet `1857919a`; obemannade luftfartyg, UAS `f97ec986`, `2ca6e126`; drönarsystem `a4afcc26`. ⚠ drönarpilot, drönargrupp, drönarflotta: not on a saved page.
2. **Dock:** dockningsstation, docka `bf569fb5`; "automatiserad dockningsstation" `a4afcc26`; drönarstationer `1857919a`, `4cca00d4`; "fasta stationer" `4cca00d4`; "Drone in a box" `09f3f87a`; Docka, Dockan `c75cea03`; drönarbasen `0d2f4cd5`. ⚠ Not seen on any saved page: drönardocka, drönarbox, drönarhangar, drönarstation (singular).
3. **DFR:** "drönare som första respondent" `a34ac663`; "drönare först på plats" `027d18f2`; "Drönare ska vara först på plats" `c3b79216`; "Drone as first responder" `09f3f87a`; "först på plats" `4cca00d4`; förstarespondenter `b2d558eb`; "fungerar som en polisbil i luften" `9959800c`.
4. **DJI as written:** DJI M30, DJI M300/350 `fbf50ab4`; TB65 `5425f3e8`; DJI Dock `ce55efaf`; "DJI Dock 3 med Matrice 4TD" `c75cea03`. ⚠ Matrice 3TD, 5D and 5TD not seen.
5. **Competitors and others:** Everdrone `0d2f4cd5`, `e92394fa`; police framework winners Airolit AB, Scandinavianphoto AB, Upteko ApS, Oskar Pedersen AS, Swedron Sverige AB, ALTUS LSA, Equipnor AB `018953cd`; Drönarbutiken `bf569fb5`; Swedron `c75cea03`.
6. **Agencies:** Polismyndigheten `09f3f87a`; kamerabevakningscentral `a34ac663`; lokalpolisområde `c3b79216`; regionledningscentral `d2db918d`; räddningsledare `57645010`; Räddningstjänsten Storgöteborg `45f570b0`; BORF `78b3c2bf`; Södertörns Brandförsvarsförbund, Södra Älvsborgs Räddningstjänstförbund `a24129e6`; Västra Götalandsregionen, SOS Alarm `e92394fa`; "prehospitala sjukvården", AISAB `c01f59aa`; Kustbevakningen `026aa253`; Sjöfartsverket `a4afcc26`; Tullverket `096add9d`; Luftfartsverket `027d18f2`; räddningstjänstförbund, kommunalförbund `b532b8c9`.
7. **Procurement:** upphandling, ramavtal `02f3f9f5`; avropas `2ca6e126`; "kan komma att avropas", anbudsområde `096add9d`; avtalsområde `199de440`; upphandlingsdokumentet `026aa253`; RFI `cc255c70`; "exklusive mervärdesskatt" `bca31183`; direktupphandling, innovationspartnerskap, avtalsspärr, överprövning (law, not a drone page) `4a749e27`. ⚠ förnyad konkurrensutsättning, tilldelningsbeslut, förhandsannonsering, marknadsdialog: not on a saved drone page.
8. **Decision and budget:** handlingsprogram `73c2d4c5`; förbundsordning, direktion `23ce9592`; tjänsteskrivelse `1278080b`; tjänsteutlåtande, delegationsordning `99650b10`; "beslut om kamerabevakning med UAS" `f35c4b92`; "Nytt drönarbeslut" `574000ae`; "Stockholm har avsatt medel" `1857919a`.
9. **Permission:** tillstånd, tillståndsnummer `913b2dfe`; "särskilda villkor" `113bf045`; D-område, "geografisk UAS-zon", "utom synhåll" `f97ec986`; "begränsande geografisk UAS-zon" `09f3f87a`; restriktionsområden `a34ac663`; kontrollzon `5699f803`; kamerabevakning `8f31c036`; "nationell specifik kategori" `2f4bcddc`.
10. **Counter-drone (keep apart, not DFR):** "skydd mot hotande drönare", C-UAS `2b66dc3f`. ⚠ drönardetektion, drönarskydd, motåtgärder not seen as such.
11. **Events:** konferens `a24129e6`; workshop `193cb7d5`; "UAS Forum Sweden" `a3c836e3`; Totalförsvarsmässan `fc7f8387`.

## I. Market context
1. **Drone and dock users.**

   | Body | What | Dock? | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Polismyndigheten, Malmö | DFR since spring 2024; drones on roofs run from the camera centre | Dock words on official pages ("Drone in a box", "drönarstationer"); maker DJI Dock per a UK dealer only | Strong (official), maker weak | `09f3f87a`, `a34ac663`, `1857919a`, `ce55efaf` |
   | Polismyndigheten, Malmö (police speaker, ESC 2024) | "nio drönarstationer", "över 340 flyguppdrag" | Yes (stations) | Trade site | `4cca00d4` |
   | Polismyndigheten, Helsingborg | DFR in the inner city; drones at the Nato meeting, May 2026 | Yes (TS slide) | Strong | `a34ac663`, `9959800c`, `09f3f87a` |
   | Polismyndigheten, Norrköping | DFR from roofs (Mar 2026); round the clock BVLOS from 1 Sep 2026 | Yes (TS slide) | Strong | `c3b79216`, `574000ae`, `f97ec986`, `09f3f87a` |
   | Polismyndigheten, Södertälje | First in Stockholm county, from 19 Oct 2026 | Yes (TS slide) | Strong | `d2db918d`, `09f3f87a` |
   | Polismyndigheten, Sundsvall (spelled "Sundvall" on the slide) and Göteborg | "på gång" | Planned | Strong | `09f3f87a` |
   | Polismyndigheten, national | Owns DJI M30 and M300/350 | No dock word | Strong (TED) | `fbf50ab4`, `5425f3e8` |
   | Sjöfartsverket | UAS, ROV and "automatiserad dockningsstation" framework, deadline 6 Nov 2026 | **Planned dock purchase** | Strong (TED) | `a4afcc26` |
   | Kustbevakningen | UAS framework, "befintliga system" | No dock word | Strong (TED) | `026aa253` |
   | Tullverket | Shares the police Nano/Micro UAS framework | No | Strong (TED) | `096add9d` |
   | Västra Götalandsregionen (ambulance) | Everdrone AED drones, "Sex operativa drönarbaser"; dispatched with SOS Alarm | Bases (Everdrone, not DJI) | Vendor news | `e92394fa`, `0d2f4cd5` |
   | VGR rescue and ambulance trial | Drones sent on 112 calls to fires, crashes and cardiac arrests | Autonomous, no dock word | SVT | `97297f68` |
   | Region Stockholm, AISAB | Everdrone AED drone service, 3 000 000 SEK, contract 2025-09-30 | Everdrone service | Strong (TED) | `bc146940`, `c01f59aa` |
   | Räddningstjänsten Storgöteborg | Vinnova project with Everdrone on autonomous navigation | No | Vendor news, undated ⚠ | `45f570b0` |
   | Räddningstjänsten Jämtland area | Everdrone AED drone in Östersund from 2022 | No | Own page | `6fe4b38f` |
   | Räddningstjänsten nordväst (Ängelholm) | Testing self-flying drones with SOS Alarm (2022) | No | SVT | `e816366e` |
   | BORF (Bohus räddningstjänstförbund) | Hand-flown drone, "tolv utbildade piloter" | No | Local paper | `78b3c2bf`, `b532b8c9` |
   | Räddningstjänsten Gislaved-Gnosjö | Camera drone, IMY permit 2022 | No | Strong (IMY) | `8f31c036` |
   | Jämtland bodies (Green Flyway workshop, May 2026) | Studied Norwegian dock tests | Interest only | Event site | `b2d558eb`, `193cb7d5` |

   **No Swedish fire service dock found** ⚠. The dock users found are the police (maker not confirmed on an official page) and Everdrone's AED bases.
2. **DJI dealers and integrators.**
   - Drönarbutiken: a customer case page on Polismyndigheten, solution "Drönare i dockningsstation"; sells DJI Dock models `bf569fb5`. ⚠ It does not state that it supplied the police.
   - Swedron: says it won the police UAS framework in 2019 (TED 442948-2019) `c75cea03`; the saved notice shows only the buyer and CPV `5269b6da`. Also a 2024 B2 winner `018953cd`.
   - heliguy (UK DJI dealer) wrote up the Malmö DJI Dock trial `ce55efaf`.
   - ⚠ Which maker each police framework winner offers is not on the notices `018953cd`.
3. **Competitors and dock networks.**
   - **Everdrone (Gothenburg), AED drones for regions:** VGR, "Sex operativa drönarbaser"; "Fler installationer: Frankrike (aktiv), Region Stockholm (hösten 2026)" `e92394fa`; Borås base `0d2f4cd5`; Region Stockholm contract, 3 000 000 SEK `bc146940`, `c01f59aa`; VGR RFI "Drönartransporter inom sjukvården", 4 000 000 SEK (Dec 2023) `cc255c70`; Östersund `6fe4b38f`; RSG project `45f570b0`. Who pays: the region `bc146940`. ⚠ VGR award and contract end dates not found.
   - **Switching windows:** police UAS frameworks of 162 000 000 SEK (Sep 2025) `02f3f9f5` and 350 000 000 SEK (Aug 2026) `2ca6e126`; Sjöfartsverket dock framework (Nov 2026) `a4afcc26`; Kustbevakningen (Sep 2026) `026aa253`. ⚠ No contract end dates on the saved notices.
4. **Bodies, events, media.**
   - Events: UAS Forum Sweden, Västervik, 6 to 7 May 2026 `a3c836e3`; "Drönare för räddningsinsatser och civilt försvar", Skövde ⚠ (year read from the address) `a24129e6`; SAM-Sweden Air Mobility with Totalförsvarsmässan at Stockholmsmässan `fc7f8387`; Green Flyway workshop `193cb7d5`.
   - Associations: Svenska Drönarnätverket (Transportföretagen) `76c950a1`; Kompetenscenter Obemannade Farkoster (Södertörn) `a24129e6`.
   - Trade media: SecurityUser `7de2d52f`; Dagens PS `75ccbf7c`; SVT local `97297f68`.
   - Strategy: Dir. 2026:45, due 8 Oct 2027 `2b66dc3f`.
5. **Riksdag questions.**
   - 2025/26:396 and interpellation 2025/26:302: DFR for Stockholm police, Bromma airspace `1857919a`, `96b5e0b7`; answer 21 Jan 2026 `027d18f2`; debate with the national roll-out decision `0bc16161`.
   - 2023/24:1115: Chinese drones `003b704f`, `9ed99deb`.
   - 2025/26:824: permit queues `dc8858ca`, `680c1c59`.
   - 2022/23:822: priority of state flights `0155eaaa`.
   - No answer with a police or fire drone fleet count found ⚠; IMY counts 192 police UAS decisions in 2023 `f35c4b92`.
6. **Price benchmarks** (TED estimated values; VAT not stated unless said ⚠):
   - Police UAS framework (all agencies): 162 000 000 SEK `02f3f9f5`; new framework 350 000 000 SEK `2ca6e126`.
   - Police B1/B2: 35 200 000 SEK `199de440`; B2: 35 000 000 SEK `ac2084c7`.
   - Police and customs Nano/Micro: 95 400 000 SEK; lot 1 ceilings police 13 000 000 and customs 710 000 kronor `096add9d`.
   - Batteries and parachutes for DJI M30, M300/350: 2 750 000 SEK `fbf50ab4`; batteries and TB65 station: 8 200 000 SEK `5425f3e8`.
   - Sjöfartsverket UAS, ROV and dock: 6 000 000 SEK `a4afcc26`; Kustbevakningen: 8 000 000 SEK `026aa253`.
   - Everdrone service for AISAB: estimate 2 500 000, awarded 3 000 000 SEK (service, not purchase) `c01f59aa`, `bc146940`.
   - Kammarkollegiet security services framework 2027: 1 950 000 000 SEK "exklusive mervärdesskatt" `bca31183`.
   - No dock unit price found ⚠.
7. **Dealer channel:** police buy through their own TED frameworks, open to "övriga myndigheters behov" `02f3f9f5`; the state security framework covers drone and remote pilot services `bca31183`. ⚠ No DJI Enterprise dealer framework with a fire service or municipality found.

## J. Gaps and owner decisions
1. **Sjöfartsverket dock framework: bid or no bid today.** Deadline for tenders 2026-11-06 `a4afcc26`. A Bid/No-Bid decision is needed now; ⚠ the tender documents were not read.
2. **Confirm the police dock maker.** Official pages say "Drone in a box" and "drönarstationer" but name no maker `09f3f87a`, `1857919a`; only heliguy says DJI Dock `ce55efaf`. Options: read the tender documents of the 2025 and 2026 police UAS frameworks (supplier portal) `02f3f9f5`, `2ca6e126`, or file a records request (begäran om allmän handling) to Polismyndigheten for the DFR purchase ⚠. Until then no Swedish police dock is a Confirmed DJI dock.
3. **Ds 2025:29 status.** The third-country supplier proposal was on remiss to 14 April 2026 `c65b620b`. Check whether a bill followed before treating DJI leads as safe ⚠.
4. **Approve the Swedish word list** in H: replace "drönarstation" with drönarstationer, replace "första insats" with "först på plats", and add "drönare först på plats", "drönare som första respondent", dockningsstation, drönarna, Drone in a box, DJI Dock, Polismyndigheten.
5. **Connectors:** a TED connector for SE and a Riksdag open data connector in Settings › Data sources ⚠ (not set up).
6. **Not reached:** the 2026 prisbasbelopp; SSBF and Södertörn delegation rules; regleringsbrev; Adda and Kammarkollegiet framework lists; private ambulance operators; prison site counts; Swedavia airport names and the port list; Skogsstyrelsen and Sveaskog; FMV's role; the JRCC name; the civilplikt start date; MCF drone courses; Hemvärnet drones; job ads; contract end dates for Everdrone and the police frameworks.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not usable (do not cite):
- `a062d664` myndighetsregistret.scb.se: the normal save dropped the counts (replaced by `909234e1`).
- `b6e0525e` sjoraddning.se/om-oss: the normal save kept only an ad block (replaced by `b5216b29`).
- `a869f538` kriminalvarden.se/om-oss/organisation: a 404 page.
- `e271b3e5` kriminalvarden.se contact page: cookie text only.
- `e8f9a7be` regeringen.se Dir. 2026:45: only a short summary (use `2b66dc3f`).
- Thin but cited: TED `5269b6da` holds only buyer and CPV; `a3c836e3` holds dates only.

## Full page ids
Every id cited above, in full (sorted):
```
003b704f-0d12-4042-8b60-e08268f1f1d2 0138583e-741e-441f-8974-bfaa838d6a4f
0155eaaa-98b0-4a5b-a1f0-ee50869de922 018953cd-a8c3-4239-8c70-1ef886ee1a8d
026aa253-c5fc-4b4d-86c2-39f6257da81c 026cd12a-f667-43e6-a604-a114a8212d77
027d18f2-749e-48b0-a702-d18cc86aed18 02f3f9f5-f60f-41b3-b2e0-52c7cfb175e8
0569071e-00d9-4933-b903-cb34897845d3 096add9d-128c-42df-9d71-22dcf0c161f0
09f3f87a-dab6-4fb1-852a-b405cee7e6c0 0bc16161-8fdb-4c05-af80-e6a7f2b2f790
0d2f4cd5-111d-46a1-8612-721190e046c3 113bf045-1dee-4fc2-b868-45a882e6a0e8
1278080b-4555-406f-93d7-4ae2cdd9d709 12a79234-c702-45d5-98fc-089e77c03c37
13131f5f-54e9-4c58-b319-dfec3254efa6 14c7a32e-c205-4ce9-be63-8aeee33dde80
1857919a-e834-4347-9777-b0fdb18cb274 193cb7d5-c169-41b7-8bc2-79cb4594adc2
199de440-4254-422a-9cdc-ea2a03c693b2 1a810543-4788-49e5-b7a1-4e0685dff08e
203f0466-24ad-4789-9793-2c16a79a5348 23ce9592-36d9-4acb-b6df-6408ebc22ce1
2b4706e5-3f1e-47cc-8d8a-ecde9a2cdc06 2b66dc3f-1e11-4b54-8b88-d68ffb9c52ac
2ca6e126-080e-4f86-a716-81cba0b703ec 2f4bcddc-e5bb-4f4c-9db2-713966e53982
345eddd2-2e0b-4141-80b3-439155a315d9 3711ce90-a9fc-4ba1-be82-dd8f8201e6f1
37903021-9cd2-4494-9931-87d3e41745be 37ef3e7e-7071-40f0-b1f1-7485d031639e
3d6d2c83-daa1-4649-9b5c-c253681983be 3d707c73-39c9-4ca8-a6b1-fdb3eabe3bc4
458554e3-83c7-4f5f-8c2c-f027f5599b94 45f570b0-d163-46e8-9592-381578611c0c
463ec6bd-c4c7-43ce-bc98-57aeebd27bb1 4a749e27-fd19-4a51-a123-80c9f256021a
4c22b0e2-316d-4fba-a25d-653d23b76281 4cca00d4-7314-4fd4-ba8b-09c02bd95b6d
5269b6da-06e4-4cfd-bae2-26de01ac0c12 53d32ba0-e680-4465-8591-4bcec97a8efa
5425f3e8-764f-42f2-9cf1-3260b6909a14 54728a3a-7e8a-4596-bf99-23b98a0b9198
550607be-9494-4f69-92ce-fa93fa83d9d3 5699f803-9777-4837-b248-9e7ae246f520
574000ae-28fc-4ab3-a0af-29e0c698e0e6 57645010-6a2d-457e-a9ed-8cbc0a0fdd60
5d7db180-1602-4283-806d-ce989830e187 6096bb8d-ba21-4061-8c4d-994f25b794a1
62f5d483-6385-4aec-97fa-e6fbf1969857 67548cd8-b163-4702-9bd5-4e8dc85b392d
680c1c59-9298-4567-9814-6b3fcd720129 6867b908-8b11-44bc-9ad0-b125e5337580
693c0763-4884-4b25-9426-23ab8f5936f2 6d6ad1fe-4810-48ac-bd9d-dfc199e7decb
6d7f04df-427b-4633-b85d-2eb868c0a260 6fe4b38f-5058-467c-b511-3ddcee459db8
73c2d4c5-e69b-4111-952c-2f40996e2850 7484996a-7e3f-4910-ba9c-52a3fbb41111
753a0b34-85bd-4300-bc9b-de7fb2c1a393 75ccbf7c-68d4-45f4-8cde-6570b45ced11
76c950a1-799e-4b9d-8a70-5e45321f0404 78b3c2bf-5f9f-4688-99af-aedd73e71e09
7a3dc736-4967-4c18-91f2-4a9d4b3704ab 7d2d09e9-13d1-4b05-a631-baf3c3bd8893
7de2d52f-6108-4c52-aa3f-fea339d0809b 81a0b791-d2c4-4dc1-ac67-1e6d0ff144db
859453fd-3474-4c92-baa1-f068341580a2 870d0697-5a1f-4dd1-a9a0-fa4b83f0c80b
889c8e0c-ca53-455f-bf13-5f2189342c64 898f4809-1934-43a6-90ef-49283b4088ce
8f31c036-32ca-423b-af47-864ba13be447 8f484378-cb61-47df-8d6d-78605683e09e
909234e1-4921-4b24-b7a4-ab47f0e09bf1 913b2dfe-1526-4823-ace4-82992462d98d
965a7ddb-09a6-4e6e-8f13-c74444c8a083 96988051-ed48-4a5d-bdff-f7ed61113aa6
96b5e0b7-c79a-4ac1-80b4-57ce6e8e146b 97297f68-969e-448a-bec5-7fe7695943b8
97371047-e959-4620-870e-d253d9a35fdf 97c08a2a-1463-4d0c-a45e-e6f03c092ae8
9959800c-af2e-4500-bd70-0124002db886 99650b10-0d3b-4fad-b6c4-4b5e124706c5
9b116267-87ae-4ca3-a632-fa537b05c5f4 9c522e03-0d61-4ea9-9bd7-a9fec729ba60
9d850553-c2b9-44ab-bbdc-e2dd91c8eab2 9ed99deb-27a7-47cd-8115-04fc53306499
a05a62da-065d-4fd8-b6ce-b9c43960b923 a062d664-7e17-466d-ac52-6da70a6e7273
a199b3e1-2b06-44cf-b86c-208b7b4cdb68 a24129e6-dcea-4621-b544-91d6736ec68e
a34ac663-13a2-4220-be1d-26159f2bd47f a3c836e3-573c-4aba-8cba-c3c5c4909363
a4afcc26-6567-45b1-b7ef-1dc77ea20538 a4ccffaf-4e4c-4af0-a42f-931d97c3b29f
a869f538-c807-4c2f-b2c6-4047b2364d75 ab70b5ca-4ac5-4abc-801b-347470c65f9c
ac2084c7-65ce-41c8-bd5d-b87d11d7f6c4 b1b33921-8d84-4951-b32a-103087493387
b1d989dd-673b-48e4-aadf-58f85a4ee8c3 b1f337a9-ab1f-44ef-adfc-5ef4477092b5
b2d558eb-5994-49a8-8d93-e74e39efeef6 b51d3a60-8234-40ea-911b-f81d3c245cc4
b5216b29-1549-4fd1-971b-e9301fd45bc3 b532b8c9-7550-49c0-9fa5-6efc66d11a40
b6e0525e-b99d-430a-9eb0-6280ddd0c5ca ba58d11d-e1e5-461f-97ba-d361013bb911
bc146940-82f1-4d6d-a7af-89cb5eb21b7e bca31183-313f-4f1e-bbc3-b342b1d34959
bf569fb5-7680-4c36-b9dc-b89fc4de3014 bffad13a-9896-4a72-94d7-29d924514df8
c01f59aa-c637-4508-a3b1-09accaf07fc9 c16e6539-7481-4f27-b050-417fdeb47795
c3b79216-0a0c-4c20-aa61-b77c049dda0a c51795fd-1093-4b44-9124-bc474be2ea6a
c65b620b-b670-4730-9737-b2a39464af33 c75cea03-587d-4978-aa11-57717ba44cfe
c99d9e89-6828-4f12-8d64-bb84c0b01189 cc255c70-f5e2-4527-98c8-65092f060dc2
cc981b3a-55ee-4118-bf40-e08f0d41e636 ce55efaf-8468-48fa-8eab-0f46ec22801c
ceb588ab-2ea9-4bb5-9ba8-bb69ea78609c cee09852-e00c-4c19-b2b5-d4d5f0c6f79e
cfc6b516-4ef6-49a2-9586-bbe04ff19b82 d2db918d-5422-442b-b69b-7dd9f7204a61
d6b69d89-9eaf-42f7-8834-12105586ae8b db33837f-23f1-4d7f-a311-d92c58ae8532
dc8858ca-bf65-45b1-a1ce-2182e1d53946 e271b3e5-8ad4-434e-99ed-4bea80691f20
e6bc1b0f-3ae8-486b-91b2-58d6daf55148 e816366e-2e5c-45d1-bb1e-5746eb1b2697
e8f9a7be-6fe1-4682-b29e-4ff933ae1de9 e92394fa-9516-4b33-872c-5b5db9dabf2c
e974616a-7a3b-4821-874b-94d60b839b33 ec998760-c884-4472-a1df-9a846bfd9c67
f35c4b92-453c-4cf4-a47b-d2c230056d0f f97ec986-be18-4b9d-9253-4c737efd8445
fbf50ab4-3d68-4dff-927f-b822f575f5ba fc7f8387-becb-4414-ade5-4c6193494441
```
