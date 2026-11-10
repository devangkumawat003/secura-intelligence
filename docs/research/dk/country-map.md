# Denmark: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 5 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show DK <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are DKK (kr.) as printed on the page, excl. moms (net of VAT) unless a line says otherwise. For a rough EUR figure, the BMVI handbook equates "ca. 253 mio. kr. (34 mio. euro)" `1ea5f7aa`. Several retsinformation.dk PDFs are saved as two-column text, so long passages are quoted in short parts.

## Summary
- **No public-safety dock found on any saved page** ⚠ (searched dock words in Danish and English, DJI Dock models, police, fire, regions, ports). Nearest cases: an Azur Drones Skeyetech drone-in-a-box at a private oil and gas site near Copenhagen, authorised in 2021 `e77c2287`; Everdrone's autonomous AED drone with Region Nordjylland and Region Hovedstaden in Aalborg from Jun 2022, no dock word on the page `547e3fab`; Droner.dk, "Danmarks eneste DJI Dock certificeret forhandler", markets to "Politi og beredskab" but no public award to it was found `b31a2e24`, `6b2d9ba6`; the police fixed-wing border drone flies in "fem restriktionsområder", not from a dock `4c569012`.
- **Chinese drones: restraint advised, no ban.** On 15 Jun 2023 the Justice Minister wrote that PET advised Rigspolitiet before a police drone tender, also on "droner fra" DJI, and that "PET anbefaler, at der generelt udvises tilbageholdenhed med at anvende kinesisk overvågningsudstyr med forbindelse til it-systemer, der er forbundet til internettet" `a3a88882`. The 2025 UAS purchasing system of DALO and the police lets them "deny applicants that are third-country economic operators" `b462a90f`. No law, ban or exclusion rule on DJI was found ⚠.
- **Police, fire and other public bodies fly as state aircraft** under chapter 5 of the drone order, rewritten by BEK nr. 527 of 20 May 2025, "Droneflyvning med statsluftfartøjer", in force "den 1. juli 2025"; each body needs an agreement with Trafikstyrelsen (§ 26) `884c0918`. No Danish rule names a dock ⚠; BVLOS so far runs in restriction areas, which Trafikstyrelsen calls "administrativt tung" `5ffa4c68`.
- **Thresholds 2026 and 2027:** EU notice from 1.044.400 kr. for state buyers and 1.611.360 kr. for regions, municipalities and other bodies (supplies and services); 3.222.720 kr. for utilities and for defence and security `e25ec32e`. Below that, any contract from "500.000 kr." must be on market terms, with a market check, two or more offers or an advert (udbudsloven §§ 11 and 193) `47a34b0d`. Municipal rules sampled ask for offers from 100.000 kr. `fc3db650`; Beredskab Fyn's director needs the commission above "kr. 2.000.000" `deb262e6`. A few docks fit inside a fire service director's own powers ⚠ (one service sampled with a kr. limit).
- **Fire: 32 municipal services, 19 of them shared** by several municipalities `0abe0e77`. Each must adopt a risk-based plan that fixes "dimensionering, herunder køretøjer, materiel" (BEK nr. 1211 of 13 Oct 2025) `0d83bd62`. This plan is where a drone first appears: Frederiksborg Brand & Redning's RBD25 list has "Udskiftning af luftdrone" `666c1afc`.
- **Regions: five become four on 1 Jan 2027**, when Region Sjælland and Region Hovedstaden merge into Region Østdanmark (overgangsloven, LBK nr. 56 of 15 Jan 2026) `b6d89179`. The regions run the ambulances, in part through 3 private operators `7224609b`.
- **Faroe Islands and Greenland: recommend out.** Both are outside Denmark's EU membership `d8952a14`; the rescue law and the police drone order do not apply there `e0472406`, `fafa9e2a`. They are separate police districts, reached through Rigspolitiet anyway `a8b2c288`.
- **Recommendation: Denmark looks like a weak DJI dock market today.** No public-safety dock, DJI or other, is on any saved page ⚠. The national buyers lean away from Chinese hardware: PET advises restraint `a3a88882`, the police and Defence UAS system can shut out third-country firms `b462a90f`, Beredskabsstyrelsen's 10 UAVs and the 2026 FPV call-off went to the Danish firm Upteko `229e56a0`, `8e3efb58`, and the police union magazine says Defence replaced its Chinese drones (not confirmed by Defence ⚠) `6595d07a`. The fire services' own scenario allows "No autonomous operations" `b4c199e0`. The open door is hand-flown DJI: 71 municipalities fly 223 DJI drones `aeb61362`, so the dock lead, if any, is a municipal or fire service that already flies DJI ⚠.

## A. Country basics

### A1. Languages
- **Denmark proper: Danish** ⚠ (no saved page states a national language rule). All saved official pages are in Danish.
- **Greenland:** "Det grønlandske sprog er det officielle sprog" (Selvstyreloven, lov nr. 473 af 12. juni 2009, § 20) `4c8896e6`. Greenlandic search words are not needed while Greenland is out of scope.
- **Faroe Islands:** "Det færøske sprog er hovedsproget på Færøerne, jf. § 11 i hjemmestyreloven. Dansk kan lige så vel som færøsk anvendes i offentlige forhold" (Statsministeriet, VEJ nr 9000 af 02/01/2023) `711ba333`.
- **Separate jurisdictions, for our purpose:**
  - Police: "Rigsfællesskabet består af i alt 15 politikredse. Danmark er delt op i 12 geografiske politikredse, mens Færøernes Politi og Grønlands Politi hver udgør en politikreds" `a8b2c288`. Both have their own politidirektør `c9f1500d`. Police are on Greenland's list II, areas Greenland may take over later `4c8896e6` ⚠ (whether any step has been taken is not on a saved page).
  - Prisons: Danmarks Fængsler includes "Grønlands Fængsler. Færøerne er organiseret under Fængselskreds Øst" `4ae62d0c`.
  - Fire and rescue: "Loven gælder ikke for Færøerne og Grønland" (beredskabsloven § 82) `e0472406`. Fire services there follow local rules ⚠ (not checked).
  - EU: "Både Færøerne og Grønland har valgt at stå uden for Danmarks EU-medlemskab" `d8952a14`. EU procurement rules therefore do not bind them ⚠ (our reading).
  - The only buyers there under Danish rules are units of national bodies (Rigspolitiet's two districts, Danmarks Fængsler's Greenland and Faroe units), reached through the national buyer anyway (block J) `a8b2c288`, `4ae62d0c`.

### A2. Levels of government
| Level | Danish word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | staten (ministerier, styrelser) | 1 | Yes; buying is often pooled in one agency (police: Rigspolitiet; customs: Administrations- og Servicestyrelsen; defence: FMI) | `a5c83c83`, `d1272187`, `5d8b5564` |
| Regions | region | 5 now; 4 from 1 Jan 2027 | Yes; run hospitals and ambulances | `b6d89179`, `7224609b` |
| Municipalities | kommune | 98 (counted from the region lists in overgangsloven § 7: Østdanmark 46, Syddanmark 22, Midtjylland 19, Nordjylland 11) | Yes | `b6d89179` |
| Joint municipal bodies | fælleskommunalt selskab (§ 60 i den kommunale styrelseslov) | No national count saved ⚠; for fire, 19 shared services `0abe0e77` | Yes, e.g. the "Ejerstrategi for fælleskommunalt § 60 selskab" of Midt- og Sydsjællands Brand & Redning, set up "med virkning fra den 1. april 2015" | `901058b8` |

- Regions after 2027 and their seats: "Region Østdanmark: Sorø", "Region Syddanmark: Vejle", "Region Midtjylland: Viborg", "Region Nordjylland: Aalborg" (overgangsloven § 7, stk. 3) `b6d89179`.
- No province or county level ⚠ (the old amter were abolished in 2007; not on a saved page).
- Police and prisons are national; fire is municipal; ambulance is regional (block B) `a5c83c83`, `4ae62d0c`, `0abe0e77`, `7224609b`.
- The register of legal entities is the CVR register (datacvr.virk.dk) ⚠: not fetched (search app). CVR number seen on a saved page: Skatteforvaltningen "19 55 21 01" `d1272187`.
- A CVR row for Danmarks Fængsler (name change 1 Nov 2025) was seen only on a non-official mirror in search results, not saved ⚠.

### A3. Reforms in the last 5 years (since Nov 2021)
- **New ministry for civil protection (in force).** "I forbindelse med kongelig resolution af 29. august 2024 blev Ministeriet for Samfundssikkerhed og Beredskab oprettet. Ministeriet fik i den forbindelse overdraget opgaveområder fra otte andre ministerområder og har siden 29. januar 2025 organisatorisk fordelt disse opgaver mellem departementet, Styrelsen for Samfundssikkerhed og Beredskabsstyrelsen" (BRS årsrapport 2025) `85e9c6bf`. The beredskabslov of 19 Dec 2025 names "ministeren for samfundssikkerhed og beredskab" `e0472406`.
  - FMI's home page still says it buys materiel for "Forsvarsministeriets koncern, såsom Forsvarskommandoen, Hjemmeværnet og Beredskabsstyrelsen" `5d8b5564`. Whether FMI still buys for BRS after the move is open (block J) ⚠. BRS says the new ministry is building shared functions "med fokus på bl.a. HR-, indkøbs-, drifts- og bygningsområdet" in 2026 `85e9c6bf`.
- **1-1-2 alarm centres moving (prepared, not done).** BRS in 2026 prepares a "beslutningsgrundlag for igangsættelse af driftsoverdragelsen af alarmcentralerne og 1-1-2 systemet fra Rigspolitiet" `85e9c6bf`.
- **Health reform: five regions become four (law in force, takes effect 1 Jan 2027).** "Den 1. januar 2027 sammenlægges Region Sjælland ... og Region Hovedstaden til Region Østdanmark"; "Den 1. januar 2027 inddeles landet i fire regioner"; a preparatory regional council works "i perioden fra den 1. januar 2026" (overgangsloven, lov nr. 699 af 20. juni 2025, LBK nr. 56 af 15. januar 2026) `b6d89179`. The ambulance contracts of Region Hovedstaden (from 1 Feb 2023) and Region Sjælland (from 1 Feb 2024) pass to Region Østdanmark ⚠ (our reading; the law's handling of contracts was not checked line by line) `7224609b`.
- **Police:** National enhed for Særlig Kriminalitet, "en landsdækkende efterforskningsenhed, der blev oprettet i 2022", counts as the 15th police district `a8b2c288`. ⚠ Other police changes not checked.
- **Prisons renamed (in force).** "Fra den 1. november 2025 skifter Kriminalforsorgen navn til Danmarks Fængsler" (Lovguiden copy of the agency's notice of 8 Apr 2025) `962f861f`. The agency's own page uses the new name and two prison districts, Fængselskreds Vest and Øst `4ae62d0c`.
- **Nature agency moved (in force)** ⚠: Naturstyrelsen moved to the Ministeriet for Natur og Dyrevelfærd on 25 Sep 2024 and Kystdirektoratet to Miljøstyrelsen; the saved Naturstyrelsen page does not hold this sentence.
- **Fire services: merger debate and a bill (proposed, not in force).**
  - In force: 32 services, 19 of them shared `0abe0e77`; the BRS map "Find dit brandvæsen" is dated 8 Jul 2025 in its file name `4eb4f396`. The beredskabslov was last amended by "lov nr. 715 af 20. juni 2025" `e0472406`.
  - Proposed: a draft "forslag til lov om ændring af beredskabsloven (Styrkelse af det operative beredskab og beredskabsplanlægning mv.)" was in public hearing; a hearing reply is dated 6 Mar 2026 `354753d3`. ⚠ Whether it was tabled or passed, and what it does to the municipal structure, not found.
  - The expert panel report "Taktskifte for Danmarks redningsberedskab" (Feb 2026) recommends "Færre og større redningsberedskaber", a proposal only `fa5f8467`. ⚠ Lead only: Altinget (23 Feb 2026, not saved) reports the minister wants fewer than 32 services. Recheck before Phase 1.
- ⚠ Municipal mergers: none found since 2007 (the 98 count matches the 2027 law `b6d89179`).

### A4. EU, and which EU rules apply
- **EU member.** "Loven indeholder bestemmelser, der gennemfører Europa-Parlamentets og Rådets direktiv 2014/24/EU" (udbudsloven) `5ab9255f`, `47a34b0d`.
- **Justice and home affairs opt-out (retsforbeholdet) in force:** on 5 Sep 2024 the Justice Minister wrote that directive 2024/1226 "er omfattet af Danmarks forbehold på det retlige område" ... "Direktivet er således ikke bindende for og finder ikke anvendelse i Danmark" `d070fc8c`. So EU police and criminal-justice acts do not bind Denmark unless it joins by agreement ⚠ (our reading).
- **Defence opt-out abolished:** "Onsdag den 1. juni 2022 stemte et flertal af danskerne for at afskaffe det danske forsvarsforbehold. 66,9 procent af vælgerne stemte ja" `2e9dcf0a`.
- Euro opt-out: still in force ⚠ (not on a saved page). Danish budgets are in DKK.
- **Faroe Islands and Greenland are outside the EU** `d8952a14`.
- EU drone rules apply in Denmark; state flights are national (block F) `884c0918`.

## B. The accounts, per segment

### National and shared bodies
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | One force: Rigspolitiet and 12 geographic districts in Denmark, plus NSK; Grønlands Politi and Færøernes Politi | One buyer: "Rigspolitiet gennemfører på vegne af hele politiet løbende en række udbudsforretninger"; contact "Rigspolitiet Koncernindkøb" | `a8b2c288`, `a5c83c83` |
| Police districts | Bornholms, Fyns, Københavns, Københavns Vestegns, Midt- og Vestjyllands, Midt- og Vestsjællands, Nordjyllands, Nordsjællands, Østjyllands, Sydøstjyllands, Sydsjællands og Lolland-Falsters, Syd- og Sønderjyllands Politi; National enhed for Særlig Kriminalitet; Færøernes Politi; Grønlands Politi | Units with their own politidirektør; users and requesters, not buyers ⚠ (our reading of the Rigspolitiet line) | `c9f1500d`, `a8b2c288` |
| Civil protection (state) | Ministeriet for Samfundssikkerhed og Beredskab; Styrelsen for Samfundssikkerhed; Beredskabsstyrelsen (BRS), "Danmarks beredskabsfaglige myndighed" | BRS yes ⚠ (its own tenders not checked; see FMI) | `85e9c6bf` |
| State rescue centres | "Beredskabsstyrelsens seks beredskabscentre". ⚠ Names and towns seen only in search results | Units of BRS | `85e9c6bf` |
| Coastal rescue | Kystredningstjenesten: "21 redningsstationer", "omkring 250 redningsmænd og kvinder", now part of BRS | Unit of BRS | `8864982c`, `85e9c6bf` |
| SAR coordination | JRCC Denmark at Airbase Karup; SAR "is coordinated by the Royal Danish Navy and the Royal Danish Air Force"; EH-101 SAR helicopters | Defence; buys through FMI ⚠ | `55ac7d8b` |
| Defence buying | Forsvarsministeriets Materiel- og Indkøbsstyrelse (FMI): "anskaffer, driver og bortskaffer materiel og it for hele Forsvarsministeriets koncern, såsom Forsvarskommandoen, Hjemmeværnet og Beredskabsstyrelsen" | Yes, the buyer for Defence and the Home Guard (BRS ⚠, see A3) | `5d8b5564` |
| Home Guard | Hjemmeværnet; its soldiers took a "taktisk UAS-kursus" in Latvia (news of 3 Nov 2026); the Naval Home Guard is a declared SAR unit | Bought for by FMI | `77838c03`, `55ac7d8b`, `5d8b5564` |
| Military police | Militærpolitiet ⚠ (no official page saved) | Defence, through FMI ⚠ | ⚠ |
| Coast guard and border guard | No separate coast guard found ⚠. Sea: Navy and JRCC. Border control: police ⚠ | | `55ac7d8b` |
| Customs | Toldstyrelsen, part of Skatteforvaltningen: "Indkøb til Skatteforvaltningen foretages af Administrations- og Servicestyrelsen samt Udviklings- og Forenklingsstyrelsen" | Not a buyer itself | `d1272187` |
| Prisons | Danmarks Fængsler (until 31 Oct 2025 Kriminalforsorgen), under Justitsministeriet: "Styrelsen for Danmarks Fængsler, Fængselskreds Vest og Fængselskreds Øst med underliggende fængsler, arrester og tilsyn samt Grønlands Fængsler" | Yes, one buyer ⚠ (our reading) | `4ae62d0c`, `962f861f` |
| Prison sites | Fængsler, arrester, udslusningsfængsler; list at danmarksfængsler.dk/om-os/steder-og-kontakt ⚠ count not taken | Units | ⚠ |
| Forestry and nature | Naturstyrelsen: "ca. 210.000 hektar statslige naturområder", "hovedkontor i Randbøl og vores 16 lokale enheder" | Yes, one buyer; the 16 units are internal | `cc227bcb` |
| Environment | Miljøstyrelsen ⚠ (no own page saved) | Yes ⚠ | ⚠ |
| Regions (health) | 5 regions to 31 Dec 2026, then Region Nordjylland, Midtjylland, Syddanmark and Østdanmark | Each its own buyer | `b6d89179` |
| Municipalities | 98 kommuner | Each its own buyer | `b6d89179` |

### Fire and rescue: 32 municipal services
- **Count and list.** "Der er 32 kommunale redningsberedskaber, heraf er de 19 samordnede" (brs.dk) `0abe0e77`. The BRS map "Find dit brandvæsen" names all 32 `4eb4f396`:
  - Jutland and Funen: Nordjyllands Beredskab, Nordvestjyllands Brandvæsen, Midtjysk Brand & Redning, Beredskab & Sikkerhed, Brand & Redning MidtVest, Østjyllands Brandvæsen, Sydøstjyllands Brandvæsen, Sydvestjysk Brandvæsen, Vejle Brandvæsen, Trekantområdets Brandvæsen, Brand & Redning Sønderjylland, Beredskab Sønderborg, Beredskab Fyn `4eb4f396`.
  - Zealand, Lolland-Falster and Bornholm: Lolland-Falster Brandvæsen, Midt- og Sydsjællands Brand & Redning, Vestsjællands Brandvæsen, Slagelse Brand og Redning, Sorø Kommunes Beredskab, Lejre Brandvæsen, Roskilde Brandvæsen, Brand & Redning Solrød, Brand & Redning Køge, Brand & Redning Stevns, Beredskab 4K, Helsingør Kommunes Beredskab, Nordsjællands Brandvæsen, Frederiksborg Brand & Redning, Gribskov Beredskab, Beredskab Øst, Hovedstadens Beredskab, Tårnby Brandvæsen, Bornholms Brandvæsen `4eb4f396`.
  - ⚠ The map does not say which 19 are shared; member municipalities per service are not in the text. Names that carry one municipality (e.g. "Sorø Kommunes Beredskab", "Tårnby Brandvæsen") suggest single-municipality services ⚠ (our reading).
- **Legal form and buyer.** "To eller flere kommunalbestyrelser kan samordne" their rescue services; they set up a joint beredskabskommission of "borgmestrene i de deltagende kommuner" and the police director, who "har ikke stemmeret i kommunale bevillingsspørgsmål" (beredskabsloven § 10) `e0472406`. The shared services are § 60 companies, e.g. Midt- og Sydsjællands Brand & Redning `901058b8`. So each of the 32 is a separate buyer ⚠ (for the 13 single-municipality services the buyer is the municipality itself).
- **Contracting out.** A municipality may agree "med private redningsvæsener eller" "med andre om at udføre opgaver" in rescue, and with Beredskabsstyrelsen (§ 13) `e0472406`; brs.dk names "et privat redningsvæsen eller et frivilligt brandværn" `0abe0e77`. Falck helps the public sector "slukke brande" `3aaaa1ea`. ⚠ Which municipalities contract Falck for fire not found.
- **Volunteers on the board.** The council names "en repræsentant for de frivillige" as observer in the commission, also in a shared service (§ 10) `e0472406`.
- **1-1-2.** Run by Rigspolitiet today; the move to BRS is being prepared `85e9c6bf`.

### Ambulance and EMS
- **Who runs it.** "Regionen kan vælge selv at stå for driften eller at sende hele eller dele af driften i udbud"; "Alle regioner har siden 2020 haft ambulancedriften i udbud"; "varetager alle 5 regioner selv en del af driften"; "Der er i dag 3 private leverandører" (Rigsrevisionen beretning 11/2024, Feb 2025) `7224609b`.
- **Per region (June 2024):**

  | Region | Region's own share | Ambulances (of which regional) | Contract start | Proof |
  | --- | --- | --- | --- | --- |
  | Nordjylland | 59 % | 49 (29) | 1 Apr 2022 | `7224609b` |
  | Midtjylland | 60 % | 73 (44) | 1 Dec 2021 | `7224609b` |
  | Syddanmark | 77 % | 73 (56) | 1 Sep 2025 | `7224609b` |
  | Hovedstaden | 37 % | 62 (23) | 1 Feb 2023 | `7224609b` |
  | Sjælland | 48 % | 64 (31) | 1 Feb 2024 | `7224609b` |

  "I juni 2024 var der i alt 321 ambulancer i hele landet, hvoraf regionerne selv stod for 183" `7224609b`.
- **Private operators.** "Falck kører akutte og ikke-akutte ambulancekørsler for danske regioner" `3aaaa1ea`. ⚠ The other two private operators are not named on a saved page.
- Other regional units tendered: "akutlægebiler, liggende patienttransport og akutlægehelikoptere" `7224609b`.
- **Buyer:** each region, through its prehospital unit ⚠ (unit names not saved). AMK dispatch centres are regional ⚠.
- From 1 Jan 2027 there are four regional buyers `b6d89179`.

### Search and rescue (sea, water, land)
- **State:** JRCC Denmark (Defence) coordinates sea and air SAR `55ac7d8b`; Kystredningstjenesten (BRS) runs 21 lifeboat stations `8864982c`.
- **Declared SAR units** (JRCC plan 2026): "SAR helicopters", "Rescue Vessels", "Naval Ships", "Lifeboat Institution", "Naval Home guard", "Harbor Masters", "Beach Inspectors"; under the police: "Emergency Management Agency", "Airport Rescue" `55ac7d8b`.
- **Volunteers:** Dansk Søredningsselskab (DSRS), "en almen nyttig forening med en bestyrelse og en række lokalafdelinger", aims "At stille frivillige og materielle ressourcer til rådighed for det offentlige beredskab i nødsituationer til søs" `76d7560d`. ⚠ Station count not saved.
- **Land SAR** (lakes, harbours, missing persons): police lead ⚠ (search results only).
- **Mountain rescue:** none ⚠ (no mountains).

### Ports and airports
- **Ports:** "Der er 130 havne i Danmark" (Transportministeriet port analysis, 2017); forms "Kommunale Selvstyrehavne", "Kommunale havne" and "Aktieselskaber" `62bcde73`. Each port company or municipal port is its own buyer ⚠ (utilities rules: block E). ⚠ Figures from 2017; no current list saved.
- **Airports:** the AIP Denmark aerodrome index (Naviair) lists 13: EKAH Aarhus, EKBI Billund, EKCH København/Kastrup, EKEB Esbjerg, EKKA Karup, EKOD Odense, EKRK København/Roskilde, EKRN Bornholm/Rønne, EKSB Sønderborg, EKSP Vojens/Skrydstrup, EKVD Kolding/Vamdrup, EKVJ Stauning, EKYT Aalborg `1e4e0c39`. ⚠ Owners not saved. Airport rescue is a declared SAR unit `55ac7d8b`.

### Municipalities
- 98 kommuner, each its own buyer `b6d89179`. Their public-safety role is the fire service (alone or shared) and crisis planning ⚠ (planning duty not quoted). KL is their association, not a buyer ⚠.

### Separate buyers and internal units
- **Separate legal buyers:** Rigspolitiet (all police); 32 fire services (19 shared § 60 companies, 13 municipalities ⚠); 5 regions (4 from 2027); Beredskabsstyrelsen ⚠; FMI (Defence, Home Guard); Administrations- og Servicestyrelsen (customs); Danmarks Fængsler; Naturstyrelsen; Miljøstyrelsen ⚠; 98 municipalities; ports and airport companies ⚠ `a5c83c83`, `0abe0e77`, `b6d89179`, `5d8b5564`, `d1272187`, `4ae62d0c`, `cc227bcb`.
- **Internal units, not buyers:** the 12 police districts plus NSK (and the Faroe and Greenland districts); BRS's six centres and 21 coastal rescue stations; JRCC Denmark; the two prison districts and every prison and arrest; Naturstyrelsen's 16 local units; Toldstyrelsen `a8b2c288`, `85e9c6bf`, `8864982c`, `4ae62d0c`, `cc227bcb`, `d1272187`.
- **Outside the state but in the segment:** Falck (ambulance for regions; fire for some municipalities ⚠) `3aaaa1ea`; DSRS `76d7560d`; private rescue services and "et frivilligt brandværn" `0abe0e77`; Hjemmeværnet volunteers `77838c03`. ⚠ Not checked: Dansk Røde Kors, Dansk Folkehjælp, TrygFonden lifeguards.

## C. The buying hierarchy: how a drone gets asked for, approved and bought

### Fire and rescue (kommunalt redningsberedskab)
1. **Legal owner:** the municipal rescue service sits under the kommunalbestyrelse, which sets up a beredskabskommission to run it day to day (beredskabsloven § 9, LBK nr. 1741 af 19/12/2025); the police director sits on it but "har ikke stemmeret i kommunale bevillingsspørgsmål" `e0472406`.
2. **Joint fire services:** a joint service is "omfattet af § 60 i lov om kommunernes styrelse" (§ 10, stk. 3) `e0472406`. A § 60 agreement that narrows the councils' powers needs "godkendelse fra Ankestyrelsen" (kommunestyrelsesloven § 60) `387cefe7`. Hovedstadens Beredskab's bylaws say a change to the cost key "skal godkendes af Ankestyrelsen" `4364d41e`.
3. **How many:** "Per 1. januar 2026 er der 32 redningsberedskaber" (expert panel, Feb 2026) `fa5f8467`.
4. **Need and planning document:** each service writes a plan built on a risk profile; the council (or the joint commission) fixes the service level and "dimensionering, herunder køretøjer, materiel" (BEK nr. 1211 af 13/10/2025, § 2, stk. 3) `0d83bd62`. Beredskabsstyrelsen gives an opinion ("udtalelse") before adoption, and the plan is revised at least once in each municipal "valgperiode" (§ 3) `0d83bd62`. The order applies from 15 Oct 2025 (§ 16) `0d83bd62`. This plan (often "RBD" plus year) is where a drone first appears.
5. **Real drone example:** Frederiksborg Brand & Redning's commission minutes of 3 Dec 2025 list "Udskiftning af luftdrone" as "Implementeret", and a vehicle that "ombygges til dronevogn" `666c1afc`. The case paper format is "Indstilling" from the "Beredskabsdirektøren" plus "Sagsfremstilling" `666c1afc`.
6. **Budget:** Beredskab Fyn's commission drafts the budget "inden 1. juni", sends it to the member municipalities "senest 15. juni", and "Budgettet godkendes af Beredskabskommissionen" `2009899f`. Trekantbrand drafts its budget "inden den 1. juli" `026d7cd2`.
7. **Who signs (four services sampled):**

| Service | Rule | Source |
| --- | --- | --- |
| Beredskab Fyn (direktionsinstruks, Dec 2025) | The beredskabschef runs daily business; "Økonomiske dispositioner vedrørende beløb på mere end kr. 2.000.000" and "investeringer, der ligger udenfor det vedtagne budget" go to the commission | `deb262e6` |
| Nordjyllands Beredskab (direktionsinstruks) | No amount. "Dispositioner af usædvanlig art, størrelser eller betydning" need the board, among them "Større investeringer der ikke er i overensstemmelse med vedtagne anlægsbudget" | `596d9f3e` |
| Trekantbrand (bylaws 2025) | "Fællesskabet skal som udgangspunkt lease større anskaffelser"; buying instead is a commission decision; loans need all councils | `026d7cd2` |
| Hovedstadens Beredskab (bylaws Feb 2024) | A board hires a beredskabsdirektør "der varetager den daglige ledelse"; the director's instruction is not public on the site ⚠ | `4364d41e` |

   - **Range:** only Beredskab Fyn publishes a kr. limit, 2.000.000 kr. `deb262e6`. ⚠ Four services read out of 32.
8. **Who pays (cost key):** Beredskab Fyn: each municipality's share "fastsættes i forhold til Deltagerkommunens indbyggertal" `2009899f`. HBR: a new key must rest on "saglige og objektive kriterier" and "skal vedtages af samtlige interessenters kommunalbestyrelser" `4364d41e`.
9. **Supervision:** the minister "fører tilsyn med det kommunale redningsberedskab" and may delegate this to Beredskabsstyrelsen (§ 4) `e0472406`.
10. **Joint buying:** Frederiksborg's tank trucks came from "et udbud, som vi har lavet sammen med 11 andre beredskaber" `666c1afc`. Beredskab Fyn's instruction names cooperation "herunder Falck" `deb262e6`.

### Police (one national police)
1. **Money and plan:** the multi-year "Aftale om politiets og anklagemyndighedens økonomi 2026-2030" (4 Dec 2025) raises the budget "med knap 1,5 mia. kr. i 2030 i forhold til 2025" `eb7a3609`, `bebc202c`. The agreement's table shows 14,304.9 million kr. for 2026, on finanslov § 11.23 `eb7a3609`.
2. **Drones in the agreement:** "styrkelse af politiets dronekapacitet, herunder både til detektering og neutralisering af droner, samt til politiets operative opgaveløsning" `eb7a3609`; closer police and Defence cooperation, "herunder f.eks. droner" `eb7a3609`. ⚠ No drone amount is split out.
3. **Who buys:** Rigspolitiet published a drone supply tender (CPV 35613000) on 22 Oct 2021 `b08554b7` and its award on 24 Dec 2021 `d4c4307a`. ⚠ The saved notices hold only buyer, date and CPV; value and winner are not on the pages.
4. **Joint system with Defence:** a Dynamic Purchasing System for UAS of DALO and the Danish National Police, estimated value 24000000 EUR, under the defence and security directive, two categories split at "410 thousand EUR"; the object is military UAS; third-country firms may be refused (24 Jun 2025) `b462a90f`. No dock words in the notice. A call-off: fifty sets of FPV UAS from Upteko, 470250 EUR (published Jul 2026) `8e3efb58`.
5. **Chinese drones:** in 2023 PET advised Rigspolitiet before a police drone tender, also on DJI drones; PET recommends "tilbageholdenhed"; Rigspolitiet said future buying "vil indarbejde konkrete krav i forhold til sikkerhed" (answer of 15 Jun 2023) `a3a88882`, `4215f1fd`. No ban is stated. Full text: block F.11.
6. **Supervision:** Folketinget votes the finanslov ⚠. Internal police signing limits not found ⚠.
7. **Champion:** no named police drone lead on a saved page ⚠. Rigspolitiet keeps no register of police drone use (answer of 17 Apr 2024) `516bbdc6`.

### State emergency agency, Defence and Home Guard
- **Beredskabsstyrelsen:** bought through Defence: "DALO will purchase 10 UAVs with EO/IR camera. The UAVs will be used by the Danish Emergency Agency", awarded to Upteko ApS, 1123490 DKK, contract 25 Mar 2024 `229e56a0`. BRS runs the course "Grundlæggende fjernpilot i redningsberedskabet" (Aug 2023) `89ea4061`. ⚠ No own BRS drone plan seen in the 2025 annual report.
- **Defence (FMI):** FMI buys UAS through TED (2022 tender, 2023 award) `1099150f`, `440384bd`. FMI may buy outside EU rules under "TEUF art. 346" and has "implementeret en accelereret anskaffelsesproces" (answer of 14 Oct 2025) `53ed12da`.
- **Hjemmeværnet:** a drone pilot course is reported in trade news (block F.3) `9474228a`.

### Municipalities (kommune)
- The økonomiudvalg drafts the budget for the kommunalbestyrelse (kommunestyrelsesloven § 37) `387cefe7`. The draft reaches the council "senest den 15. september", and the second reading is by "den 15. oktober" (BEK nr. 998 af 03/07/2025, § 2) `ffda225d`.
- Loans need the council (§ 41); the minister may require that "leasingaftaler, som udgør en særlig forpligtelse" are decided by the council `387cefe7`.
- Money for a joint fire service passes as a "tillægsbevilling" or "anlægsbevilling" (Copenhagen: an anlægsbevilling of 24.53 million kr. to HBR in 2026) `8e96990d`.
- ⚠ No municipal signing-limit rule read; purchasing rules sampled are in block E.

### Ambulance (regions)
- "Sundhedsministeren fastsætter nærmere regler om" ... "regionsrådenes tilrettelæggelse af den præhospitale indsats" ... "herunder ambulanceberedskabet" (sundhedsloven § 169) `805570a8`. So the regionsråd plans ambulance services. ⚠ No regional drone purchase found; regional contracts not read.

### Champions and where they speak
- Role word in fire services: "fjernpilot" supporting "den tekniske ledelse" `89ea4061`. The title "droneansvarlig" appears only in the police union magazine `6595d07a`.
- Stages: Danske Beredskaber's "Emergency Management Conference", two days with a preparedness exhibition `e5b18f61`; DI's "Dronekonference 2026" brings together "beredskabsaktører" `26bab75d`.

## D. How the money flows
- **Municipalities and joint fire services:** the yearly økonomiaftale between government and KL. The June 2026 agreement for 2027 sets municipal investments at "22,3 mia. kr." and makes "1 mia. kr. af kommunernes bloktilskud" conditional on that frame `c206f1a8`. It names "Totalberedskab" as a topic for further talks, with no drone or fire money `c206f1a8`.
- **Extra fire money 2026:** the government and KL agreed on "26. februar 2026" an "akutpakke på beredskabsområdet" of 220 million kr. for extraordinary municipal preparedness, paid through a higher bloktilskud `8e96990d`. HBR's owners passed their share (36.07 million kr.) to HBR for IT, "kommunikation og situationsoverblik", water supply, logistics and stations `8e96990d`. No drone line is named ⚠.
- **Cost key:** per resident (Fyn) `2009899f`; ownership shares (HBR) `4364d41e`.
- **Total fire spend:** "3,2 mia. kr." in 2024 on state and municipal rescue services, "0,1 % af Danmarks BNP" `fa5f8467`.
- **Police:** finanslov § 11.23 lines, set by the 2026 to 2030 agreement `eb7a3609`.
- **Regions:** the state's "generelt tilskud", activity-based payments from municipalities and an "udviklingsbidrag" (lov om regionernes finansiering § 2) `d78216b6`. Municipal co-financing of regional health ends "pr. 1. januar 2027" `c206f1a8`.
- **Budget calendar (buying moments):**
  - Joint fire service: draft by 1 Jun, to owners by 15 Jun (Fyn) `2009899f`; by 1 Jul (Trekantbrand) `026d7cd2`.
  - Økonomiaftale: June `c206f1a8`.
  - Municipality: draft to council by 15 Sep, final reading by 15 Oct `ffda225d`.
  - Fire plan (RBD): at least once per municipal term `0d83bd62`.
- **Investment or operating:** Trekantbrand leases larger items as a rule `026d7cd2`; leasing that touches municipal borrowing limits needs owner approval `026d7cd2`, `2009899f`. Copenhagen paid HBR its 2026 money as an "anlægsbevilling" `8e96990d`.
- **EU money:**
  - ISF: "Forslaget er omfattet af retsforbeholdet. Danmark deltager derfor ikke i fonden og vil hverken modtage midler fra eller bidrage til fonden" (2018 note on ISF 2021 to 2027) `3c282633`. Danish police cannot get ISF money.
  - BMVI: Denmark's programme is "ca. 253 mio. kr. (34 mio. euro)", co-financed at "75 pct." `1ea5f7aa`. Its indicator "of which number of unmanned aerial vehicles purchased" is 0 `19e89fec`. No BMVI drones are planned.
  - UCPM, Interreg, Horizon: no Danish fire or police drone project found ⚠ (searched 5 Nov 2026).
- **Vendor-funded models:** none found ⚠. Contracted-out rescue work exists (Falck in Beredskab Fyn's instruction) `deb262e6`.

## E. Buying routes and money bands
- **The law:** udbudsloven, LBK nr. 116 af 03/02/2025 `47a34b0d`; utilities: BEK nr. 1078 af 29/06/2022 `91ad0622`; defence and security: BEK nr. 1077 af 29/06/2022 (directive 2009/81/EF) `474889d6`; Klagenævnet for Udbud: LBK nr. 448 af 08/05/2025 `f309782f`.
- **Tilbudsloven:** LBK nr. 1410 af 07/12/2007; its afsnit I covers "bygge- og anlægsarbejder" only, so not drone purchases `715797a5`.
- **EU thresholds 2026 and 2027 (excl. moms), from 1 Jan 2026:**

| Contract | State buyers | Regions, municipalities, other public bodies | Proof |
| --- | --- | --- | --- |
| Supplies and services | 1.044.400 kr. | 1.611.360 kr. | `e25ec32e` |
| Social and other specific services | 5.595.000 kr. | 5.595.000 kr. | `e25ec32e` |
| Works | 40.313.840 kr. | 40.313.840 kr. | `e25ec32e` |
| Utilities, supplies and services | 3.222.720 kr. | 3.222.720 kr. | `e25ec32e` |
| Defence and security directive, supplies and services | 3.222.720 kr. | 3.222.720 kr. | `e25ec32e` |

  - The LBK text still prints the older values (998.019 and 1.541.715 kr.) and says buyers "skal anvende de til enhver tid gældende tærskelværdier" (§ 9) `47a34b0d`.
- **Below the EU threshold (supplies and services), in force:**
  - "Afsnit IV" applies when the contract has "klar grænseoverskridende interesse" (§ 10) `47a34b0d`; then the buyer must "annoncere kontrakten" (§ 191) `47a34b0d`, on udbud.dk (BEK nr. 1572 af 30/11/2016) `878d2315`.
  - "Afsnit V" covers contracts "som har en anslået værdi på mindst 500.000 kr." without cross-border interest (§ 11) `47a34b0d`: the purchase must be "på markedsmæssige vilkår", e.g. by "markedsafdækning" and one offer, "to eller flere tilbud", or an advert (§ 193) `47a34b0d`.
  - Below 500.000 kr.: only general rules of sound administration (Norddjurs) `e3ab4202`.

| Buyer | Rule | Source |
| --- | --- | --- |
| Norddjurs Kommune | 0 to 500.000 kr.: sound administration; 500.000 kr. to the EU threshold: two offers, a market check and one offer, or "Annoncere på udbud.dk"; a written note on cross-border interest | `e3ab4202` |
| Albertslund Kommune (Oct 2024) | "Indhente tilbud for indkøb over" "100.000,- kr."; above 500.000 kr. § 193; EU tenders "via SKI" or "via VIF" (the joint municipal purchasing group) | `fc3db650` |

  - **Range:** municipal offer floors from 100.000 kr. `fc3db650`; the law's floor is 500.000 kr. `47a34b0d`. ⚠ Two municipal rules read.
- **Utilities:** entities under BEK 1078 follow the utilities directive (§ 1) `91ad0622`; threshold 3.222.720 kr. `e25ec32e`. Naviair tendered a "National drone platform" for drone flight notification on 10 Jul 2026 `e6259cc6`.
- **Defence and security:** BEK 1077 `474889d6`; the police and Defence UAS system runs under it `b462a90f`. EU change adopted: the threshold for supplies and services rises "fra 432.000 euro til 2 mio. euro", frameworks may run "fra syv til ti år"; Denmark will update its order, expected "i begyndelsen af det nye år" `0c9570c5`, `00fd3c06`.
- **Frameworks and central purchasing:**
  - A framework "kan højst have en løbetid på 4 år" (§ 95), and the notice must state which "ordregivere der skal kunne gøre brug af rammeaftalen" (§ 96) `47a34b0d`. Buying through an "indkøbscentral" is allowed (§ 119) `47a34b0d`.
  - SKI agreements are "Forpligtende aftaler" or "Frivillige aftaler" `fc3db650`. ⚠ No SKI or Statens Indkøb drone framework found (SKI's site is a script app).
  - Drone purchase systems seen: the DALO and police UAS DPS (military UAS, no docks) `b462a90f`. ⚠ No framework covering docks or dock services found.
- **Joint buying:** joint fire services are § 60 bodies `e0472406`; 12 fire services tendered tank trucks together `666c1afc`; municipalities buy through VIF `fc3db650`.
- **Rental, leasing, drone as a service:** leases with no fixed term are valued at "den anslåede månedlige værdi multipliceret med 48" (§ 36) `47a34b0d`. Trekantbrand leases "større anskaffelser" as a rule `026d7cd2`. ⚠ No drone-as-a-service contract found.
- **Innovation:** innovationspartnerskab when the buyer wants something that is not "allerede er tilgængelig på markedet" (§ 73) `47a34b0d`. ⚠ No drone innovation procurement found.
- **Gifts:** no rule found ⚠. A volunteer fire unit got a drone with thermal camera through a TrygFonden donation `23dc0336`.
- **Urgency and single supplier:** negotiated procedure without notice for "tvingende grunde" or when only one firm can deliver "af tekniske årsager" (§ 80) `47a34b0d`; "supplerende leveringer fra den oprindelige" supplier when a switch would cause "teknisk uforenelighed", normally at most "3 år" (§ 81) `47a34b0d`. This is the route for adding docks to an existing network. FMI also uses "TEUF art. 346" `53ed12da`.
- **Brand names:** a buyer may not name "et bestemt varemærke" unless justified, then with "eller tilsvarende" (bill text of a new § 42, restating today's rule) `4d983948`.
- **Changes in the last 24 months:** udbudsloven LBK 116 of 3 Feb 2025 `47a34b0d`; new thresholds from 1 Jan 2026 `e25ec32e`; new fire planning order from 15 Oct 2025 `0d83bd62`; beredskabsloven of 19 Dec 2025 `e0472406`; EU defence procurement changes adopted, not yet in Danish law `0c9570c5`.
- **Pending:** bill L 11, "Fremsat den 7. oktober 2026": § 11 would cover all "offentlige kontrakter" from 500.000 kr. (works too), tilbudsloven's works part repealed, works over 5 mio. kr. need three offers or an advert; most parts "træder i kraft den 1. juli 2027" `4d983948`. The EU Commission proposed new procurement directives (Sep 2026); EU talks aim to finish "inden udgangen af 2027" `9bf66fcc`.
- **Complaints:** Klagenævnet for Udbud; fee "20.000 kr." for EU-directive cases, "10.000 kr." for tilbudsloven or afsnit IV cases `e6a4da4c`. Decisions are public on klfu.naevneneshus.dk, e.g. Arcturus UAV Inc. against FMI (case 23/14083, 22 Feb 2024, on interim effect) `b5f88653`. ⚠ The board's search page is a script app; no full drone list taken.
- **udbud.dk check (5 Nov 2026):** the public search for "drone" gave 42 notices, all Defence, Naviair, roads, insurance or surveying; none from a fire service, police district or municipality buying drones ⚠ (results not saved as a page).

## F. Permissions to fly drones and docks
1. **State flights.**
   - Police, fire and other public bodies fly as statsluftfartøjer under chapter 5 of the drone order, rewritten by BEK nr. 527 of 20 May 2025, "Droneflyvning med statsluftfartøjer", in force "den 1. juli 2025" `884c0918`.
   - Scope (§ 25): public bodies and beredskabsmyndigheder flying for "militær-, told-, politi-, eftersøgnings-" "og rednings-, brandsluknings-, grænsekontrol- og kystvagt" activities; not when the body flies "i erhvervsmæssigt øjemed" `884c0918`.
   - § 26: "Trafikstyrelsen og en offentlig myndighed eller" emergency body "skal indgå en aftale"; the body sets pilot training "efter aftale med Trafikstyrelsen" `884c0918`.
   - The base order is BEK nr. 1649 of 12 Dec 2023 (supplementing EU 2019/947); its chapter 5 already covered public "myndigheder og beredskabsmyndigheder" and has an annex "Operationel risikovurdering for droneoperationer efter kapitel 5" `bfc531e5`. ⚠ No later consolidation checked.
   - Police also have BEK nr. 2274 of 29 Dec 2020 "om politiets anvendelse af droner", in force "1. januar 2021"; "Bekendtgørelsen gælder ikke for Færøerne og" Greenland `fafa9e2a`. ⚠ Whether 2274/2020 still runs alongside the 2025 chapter 5 was not confirmed.
   - Trafikstyrelsen's draft drone strategy (Jan 2026): flights by police, defence and rescue "kaldes det statsflyvninger. Rammerne for sådanne flyvninger fastsættes i særlige aftaler mellem de pågældende myndigheder og Trafikstyrelsen" `5ffa4c68`.
   - During the civil drone ban of 29 Sep to 4 Oct 2025 (BEK nr. 1141), "Statsluftfart med droner, herunder politimæssige og" "beredskabsmæssige droneoperationer og kommunale samt" "regionale beredskabs- og sundhedsrelaterede droneoperationer" were exempt `832fa251`. So municipal fire and regional health drone flights count as state flights there.
   - Older fire rule: Trafikstyrelsen's standard scenario DK-BER-2 for the rescue services' drone flights (version 1.0, 26 Nov 2018) needs an authorisation `b4c199e0`. ⚠ Its status after the 2025 chapter 5 is not known.
2. **Registration.**
   - § 25, stk. 2: public bodies "skal registrere sig som droneoperatør" under article 14 of the EU drone regulation `884c0918`.
   - Rigspolitiet "ikke har etableret et register, hvor politiets anvendelse af droner skal registreres" `516bbdc6`.
   - No public state drone register found ⚠.
3. **Operator approval and training.**
   - Police: "Rigspolitiet fastsætter i samarbejde med Trafik-" "Bygge- og Boligstyrelsen kompetence- og uddannelseskrav" (§ 3); a pilot makes an "operationel risikovurdering" before flying `fafa9e2a`.
   - Police course (union magazine, Apr 2025): practical flying before entry, then "fire intensive dage og en afsluttende eksamen"; Rigspolitiet has a "dronevejledning" `6595d07a`. ⚠ The dronevejledning itself was not found.
   - Fire: BRS course "Grundlæggende fjernpilot i redningsberedskabet" (Aug 2023); entry needs an A1/A3 certificate or "A2 dronekompetencecertifikat" and a "Drone med IR kamera" `89ea4061`.
   - Home Guard: 16 new drone pilots plus 8 in further training (press, Aug 2026; system not named) `9474228a`.
4. **BVLOS and docks.**
   - No Danish rule found that names dock, drone-in-a-box, dronehangar, dronestation or dockingstation ⚠ (checked 2274/2020, 1649/2023, 527/2025, 1141/2025, DK-BER-2 and the 2026 strategy).
   - The police order lists BVLOS for the risk assessment: "uden for fjernpilotens synsvidde (BVLOS)" `fafa9e2a`.
   - DK-BER-2 says "No autonomous operations: the remote pilot shall always be able to intervene" `b4c199e0`. A dock-launched DFR flight would not fit it.
   - State operators must, with Trafikstyrelsen, keep their drones apart from civil aircraft (§ 27) `884c0918`.
   - Trafikstyrelsen (draft strategy, Jan 2026): BVLOS so far in "restriktionsområder", a practice that is "administrativt tung" `5ffa4c68`.
   - Example: the police fixed-wing border drone (Oct 2025) flies in "fem restriktionsområder" set up by Trafikstyrelsen; Naviair announces when they are active `4c569012`.
   - Civil dock precedent: Denmark "authorised Azur Drones to use its Skeyetech drone-in-a-box solution" at an oil and gas site, after an EASA-approved SORA (trade press, 19 Feb 2021) `e77c2287`.
5. **Airspace.**
   - Geozones are published on dronezoner.dk (annex 1 of 1649/2023) `bfc531e5`. ⚠ droneluftrum.dk not saved.
   - Flights in safety-critical, security-critical and some Natura2000 zones: online form with MitID to Trafikstyrelsen; military areas need "Forsvarskommandoen" `ac6bf627`.
   - State flights may fly in or closer to these zones (§ 29), coordinated "med Forsvarskommandoen" near defence areas; in Natura2000 areas "skal Miljøstyrelsen høres inden flyvningen" `884c0918`.
   - Naviair's tender "National drone platform" (TED 478996-2026, 10 Jul 2026) covers drone flight notification and authority services `e6259cc6`; the strategy proposes such a system `5ffa4c68`.
6. **Camera and privacy.**
   - Rigspolitiet (2016): over public places police drone recording needs no court order; over a closed area it is observation under "retsplejelovens § 791 a, som forudsætter retskendelse" `4de4940d`.
   - Justice Ministry (2017): police drone observation of a closed place may take place "alene" under "retsplejelovens § 791 a" `54ae14ae`.
   - No Datatilsynet drone guidance saved; no municipal camera permission like Belgium's found ⚠. Aarhus has "tydelige retningslinjer for, hvor og hvornår dronerne må bruges" `aeb61362`.
7. **Dock site permits.** Nothing found on roof, building or planning permits for docks ⚠.
8. **Civil operators.** Trafikstyrelsen issues the permits; zone applications take "30 dage" `ac6bf627`. Azur's dock authorisation followed a SORA `e77c2287`.
9. **Public records.**
   - Laws: retsinformation.dk `fafa9e2a`, `884c0918`.
   - Restriction areas: announced through Naviair `4c569012`.
   - Procurement: TED (Rigspolitiet 2021, DALO and police DPS 2025, Naviair 2026) `b08554b7`, `b462a90f`, `e6259cc6`.
   - Parliament answers: ft.dk `a3a88882`.
   - Trafikstyrelsen state-flight agreements (§ 26) and operational authorisations: no public list found ⚠.
10. **Time to permit.** Zone permission: "forventede sagsbehandlingstid er 30 dage" `ac6bf627`. The Aalborg AED drone "har været flere år undervejs, og har krævet mange tilladelser" `547e3fab`. The police border drone: "Indkøbet og planlægningen er sket igennem længere tid" `4c569012`. No figure for a dock ⚠. Moving from hand-flown flights to dock BVLOS would today need a restriction area or a new risk assessment `5ffa4c68`.
11. **Chinese drones: no ban, no exclusion rule found; security advice and a third-country clause.**
    - 15 Jun 2023, Justice Minister to REU 782 (after a Politiken article, "Politiet har indkøbt 130 kinesiske droner"): PET "har eksempelvis for nyligt rådgivet Rigspolitiet om anvendelsen af kinesiske droner i forbindelse med et kommende droneudbud i Politiet. Rådgivningen omfatter også droner fra" the maker DJI `a3a88882`.
    - Same answer: "PET anbefaler, at der generelt udvises tilbageholdenhed med at anvende kinesisk overvågningsudstyr med forbindelse til it-systemer, der er forbundet til internettet" `a3a88882`.
    - Rigspolitiet: the future purchase "vil indarbejde konkrete krav i forhold til sikkerhed ved politiets indkøb af droner" ... "uanset dronens oprindelsesland" `a3a88882`.
    - Corrected answer of 8 Oct 2025: the sentence that pilot training checks whether "droner produceret i Kina" are safe to use is no longer there `a3a88882`, `c7922fd3`.
    - 2025 DPS for UAS of DALO and the Danish National Police: "DALO and the Danish National Police reserve the right to deny applicants that are third-country economic operators admission to the DPS" `b462a90f`.
    - The minister for samfundssikkerhed og beredskab (press, Jan 2025): "at både myndigheder og virksomheder skal tænke sig grundigt om" `aeb61362`. DF's defence spokesperson: "Kinesiske droner skal ikke flyve rundt i Danmark" (a party view, not a decision) `c4a8ec3d`.
    - The police union magazine says data worries "har for eksempel fået Forsvaret til at udskifte sine kinesisk producerede droner" `6595d07a`. ⚠ No Defence or ministry page confirms this.
    - Beredskabsstyrelsen got 10 UAVs from the Danish firm Upteko via DALO in 2024 `229e56a0`. ⚠ No page says this was a choice against DJI.
    - No law, Folketinget decision, CFCS guidance or BRS decision banning DJI found to Nov 2026 ⚠. Ingeniøren (1 Sep 2026, paywalled) says two agencies bought more DJI drones despite PET and CFCS warnings ⚠ (headline only, not saved).

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 5 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | brs.dk fire service list and map | Beredskabsstyrelsen | The 32 services, map | Free | Only `User-agent: *` and a sitemap, no rules; the normal save loses the main text (use a text save) | PDF map | `0abe0e77`, `4eb4f396` (no drone) | Universe import | None |
| 1 | Accounts | politi.dk districts and directors | Rigspolitiet | 15 districts, directors, buying page | Free | No answer to plain curl on 5 Nov 2026 (connection failed), robots.txt included; pages were saved earlier the same day | None | `a8b2c288`, `a5c83c83` | Universe import | ⚠ Firecrawl for politi.dk |
| 1 | Accounts | Laws: retsinformation.dk (beredskabsloven, overgangsloven, selvstyreloven) | Civilstyrelsen ⚠ | Laws in force, all versions | Free | Lists only a sitemap | PDF per act (`/eli/lta/<year>/<n>/pdf`), `/api/pdf/<id>` | `e0472406`, `b6d89179` | Proof pages | None |
| 1 | Accounts | Agency sites: danmarksfængsler.dk, toldst.dk, naturstyrelsen.dk, fmi.dk, hjemmevaernet.dk, dsrs.dk, falck.dk | Agencies | Structure, sites | Free | danmarksfængsler allows all; toldst blocks `/js/`; naturstyrelsen allows all; fmi, hjemmevaernet no rules; hjv.dk **`Disallow: /`** for all; dsrs Drupal default; falck blocks `/api/`, `/error/` | None | `4ae62d0c`, `5d8b5564`, `77838c03` | Proof pages | None |
| 1 | Accounts | CVR register, datacvr.virk.dk | Erhvervsstyrelsen ⚠ | Legal form, CVR number | Free | Crawl-delay 10; blocks result and document paths | ⚠ CVR data access not tried | none | Universe import ⚠ | ⚠ CVR data access |
| 2 | Decision | Fire service commission minutes, bylaws, instructions (fbbr.dk, beredskabfyn.dk, hbr.dk, trekantbrand.dk, nordjyllandsberedskab.dk) | The services | Minutes, budgets, delegation | Free | fbbr, hbr, trekantbrand allow all; **beredskabfyn blocks `/*.pdf`** (where its papers sit); nordjyllandsberedskab Drupal default | PDF | `666c1afc`, `deb262e6` | Saved search per service | None |
| 2 | Decision | Municipal minutes (kk.dk) and purchasing rules (norddjurs.dk, albertslund.dk) | Municipalities | Minutes, purchasing rules | Free | kk.dk Drupal default; digterparken.norddjurs.dk allows all; medarbejdersiden.albertslund.dk answers an HTML `404` page | PDF | `8e96990d`, `e3ab4202`, `fc3db650` | Saved search | None |
| 3 | Tender, award | udbud.dk | KFST ⚠ | Danish notices above and below threshold | Free | Blocks only buyer, agent and settings paths | Public search answers JSON (`/soegning/public/soegeresultat`, POST); script app | ⚠ none saved (42 drone hits seen) | An udbud.dk tender connector ⚠ not set up | ⚠ API terms |
| 3 | Tender, award | TED, ted.europa.eu | EU Publications Office | Above-threshold notices | Free | robots.txt answered `202` (bot check), empty | Open search API (`ted-save.mts`); old notices carry few fields | `b462a90f`, `229e56a0`, `8e3efb58` | TED connector for DK ⚠ not set up | None |
| 3 | Complaints | Klagenævnet for Udbud, klfu.naevneneshus.dk; KFST guidance, kfst.dk | Nævnenes Hus; KFST | Rulings; thresholds, news | Free | klfu answers the app's HTML page, not a robots file; kfst Crawl-delay 10, blocks `/umbraco/`, `/api/` | PDF per ruling; search is a script app | `b5f88653`, `e25ec32e` | Saved search | None |
| 4 | Budget | Police agreement (justitsministeriet.dk), økonomiaftale (oem.dk), expert panel (mssb.dk), Rigsrevisionen | Ministries; Rigsrevisionen | Agreements, reports | Free | justitsministeriet blocks only search; oem.dk, mssb.dk, um.dk, uim.dk share one template (`NOFOLLOW: *`, blocks `/umbraco/`, `/bin/`, config); rigsrevisionen allows all | PDF | `eb7a3609`, `c206f1a8`, `fa5f8467`, `7224609b` | Saved search | None |
| 5 | Grants | BMVI programme and handbook (uim.dk); TrygFonden donations (tryghed.dk) | UIM; TrygFonden | Programme, project rules; donations | Free | uim.dk as above; tryghed.dk allows all but `/sitecore` | PDF | `19e89fec`, `23dc0336` | Saved search | None |
| 6 | Permission | retsinformation.dk orders; trafikstyrelsen.dk; droneregler.dk; dronezoner.dk; Naviair AIP | Trafikstyrelsen, Naviair | Orders, standard scenario, strategy, zone forms | Free | trafikstyrelsen and droneregler `Allow: /`; cdn.trafikstyrelsen.dk no robots file (`404`); dronezoner.dk no answer; aim.naviair.dk `404`, naviair.dk answers a `404` page | PDF; zone map app | `884c0918`, `b4c199e0`, `5ffa4c68`, `ac6bf627` | Saved search | ⚠ list of § 26 state-flight agreements |
| 7 | Privacy, oversight | Folketinget answers on police drones; Datatilsynet ⚠ | Justitsministeriet | Legal basis, court orders | Free | see row 8 | None | `4de4940d`, `54ae14ae` | Saved search | None |
| 8 | Parliament | ft.dk questions and answers; ODA open data, oda.ft.dk; eu.dk | Folketinget | Questions, answers, notes | Free | **ft.dk and eu.dk answer `403` with a Cloudflare check**, robots.txt included; oda.ft.dk has no robots file (`404`) | ODA API (works without a check); ft.dk PDFs only through Firecrawl | `a3a88882`, `c7922fd3`, `e4523ce8` | An ft.dk ODA connector ⚠ not set up | ⚠ Firecrawl credits |
| 9 | Training | BRS course descriptions; police union magazine (dansk-politi.dk) | BRS; Politiforbundet ⚠ | Courses, entry rules | Free | brs.dk as row 1; dansk-politi Drupal default | PDF | `89ea4061`, `6595d07a` | Saved search | None |
| 10 | Events | Danske Beredskaber (danskeberedskaber.dk); DI Dronekonference (danskindustri.dk); International Drone Show | Associations | Programmes, speakers | Free | danskeberedskaber allows all; **danskindustri blocks `/*.pdf$`** (the conference programme) and search | PDF | `e5b18f61`, `81060543`, `9a691ea9` | Saved search; event pages | None |
| 11 | News | securityworldmarket.com, dr.dk, nyheder.tv2.dk, nordicdefencesector.com, unmannedairspace.info, unmannedsystemstechnology.com, ing.dk; Google News | Media | Articles | Free (ing.dk paywalled) | securityworldmarket answers `406`; **dr.dk, nyheder.tv2.dk and ing.dk forbid ClaudeBot, anthropic-ai and other AI bots** (tv2 allows all for `*`); nordicdefencesector allows all but some `/api/`; unmannedairspace blocks `/wp-admin/`; unmannedsystemstechnology `403` (Cloudflare); Google News allows only home, topics, stories and forbids ClaudeBot | Google News (returned nothing from this machine); ⚠ newsroom RSS not checked | `4c569012`, `aeb61362`, `547e3fab` | Google News; Securityworldmarket as a newsroom feed ⚠ | Ingeniøren subscription ⚠ |
| 12 | Dealers | Droner.dk | Company | DJI Dock offer, sectors | Free | Blocks `/index.php/`, query strings, `/checkout/`, `/app/`; an Anubis bot check on fetch | None | `b31a2e24`, `6b2d9ba6` | Saved search | Ask Droner.dk for public customers ⚠ |
| 13 | Competitors | Upteko (via TED), DBOX (dbox.lt), Azur Drones, Everdrone | Companies | Awards, customers | Free | dbox.lt allows all | None | `229e56a0`, `5d1934a9`, `e77c2287` | Saved search | None |
| 14 | Job ads | **not searched** ⚠ (candidates: politi.dk job pages, jobnet.dk, the fire services' own sites) | | | Free | ⚠ | ⚠ | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | robots.txt returned `404` | Wayback API | ⚠ none needed yet | Fallback in the collectors | None |

Other hosts fetched: lovguiden.dk (`403`), bl.dk (`404`, empty), trm.dk (redirects to bltm.dk, which did not answer), ski.dk and regioner.dk (`404`, empty), hoeringsportalen.dk (`404` page), kl.dk (blocks CMS paths; the file is wrapped in an HTML page), dst.dk (Crawl-delay 10), ostbv.dk (blocks `/craft/`), faxekommune.dk (Drupal default).

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Danish only. No Faroese or Greenlandic drone page saved ⚠ (2274/2020 does not apply there `fafa9e2a`).

**Compared with the app's Danish list today** (`src/modules/collectors/rules/keywords.ts`): drone: drone, droner; dock: dronestation, dok, førsterespons, first responder; agency: politiet, politi, brandvæsen, beredskab.
- Seen on saved DK pages: drone, droner `6595d07a`, `29b5ba30`; politiet, politi `29b5ba30`; brandvæsen `4a2d2032`; beredskab `0abe0e77`.
- **Not seen on any saved DK page:** dronestation, førsterespons, "first responder" ⚠.
- Seen, but not in the drone sense: the word dok appears only as `Dok.` (document number) on Folketinget answers `4215f1fd`, `4de4940d`. Suggest dropping dok.
- Seen once, close to the app's word: "med droner som første responder" (dealer page) `6b2d9ba6`.
- Missing from the app list and seen on pages: dronen, dronerne, droneberedskab, fjernpilot, statsluftfartøjer, DJI Dock, drone-dockingstation (below).

1. **Drone:** drone, droner, dronen, dronerne `6595d07a`, `29b5ba30`; fastvinget drone `4c569012`; kameradroner `4de4940d`; fjernpilot, fjernpiloter `fafa9e2a`; dronepilot, dronepiloter, droneberedskab `56843a39`, `4a2d2032`; droneførere `29b5ba30`; droneansvarlig `6595d07a`; dronekoncept `f46ee4b4`; droneudbud `a3a88882`; ubemandede luftfartøjer `bfc531e5`; statsluftfartøjer, statsluftfart `884c0918`; statsflyvninger `5ffa4c68`. ⚠ droneenhed, droneteam: not seen.
2. **Dock:** drone-dockingstation, DJI Dock `b31a2e24`. ⚠ **Not seen on any saved Danish page:** dronehangar, dronestation, dronedock, droneboks, drone-in-a-box. "drone-in-a-box" appears only on English pages `e77c2287`, `5d1934a9`.
3. **DFR:** "med droner som første responder får I øjne på stedet før nogen anden" (dealer page) `6b2d9ba6`; "Den autonome drone" (AED trial) `547e3fab`. ⚠ No police or fire page uses a DFR phrase.
4. **DJI as written:** DJI Dock, DJI Matrice 30T `b31a2e24`; "Da Jiang (DJI)" `aeb61362`; "Da Jiang Innovations (DJI)" `6595d07a`. ⚠ Dock 2/3/4, Matrice 3TD/4TD/5TD: not on any Danish page.
5. **Competitors and others named:** Upteko `229e56a0`; Globe (German fixed-wing, police) `4c569012`; Everdrone `547e3fab`; Azur Drones, Skeyetech `e77c2287`; DBOX `81060543`, `5d1934a9`; Droner.dk (dealer) `b31a2e24`; DJI Store Nordic `aeb61362`.
6. **Agencies:** Rigspolitiet, politikredse, PET `a3a88882`; Syd- & Sønderjyllands Politi, Udlændingekontrolafdeling Vest `4c569012`; Københavns Vestegns Politi `6595d07a`; Fyns Politi `29b5ba30`; beredskabsmyndigheder `884c0918`; redningsberedskabet `89ea4061`; indsatsleder `4a2d2032`; Sønderborg Brand & Redning, holdledere `56843a39`; Østjyllands Brandvæsen `4a2d2032`; Midt- og Sydsjællands Brand & Redning `23dc0336`; Region Hovedstadens Akutberedskab, 112-operatør `547e3fab`; Forsvarskommandoen, Miljøstyrelsen `884c0918`; Naviair `4c569012`.
7. **Procurement (non-drone pages):** udbud `a5c83c83`; rammeaftale `00fd3c06`; miniudbud `fc3db650`; direkte tildeling, forhåndsmeddelelse, kontrakttildeling `47a34b0d`; annoncering `d1272187`; markedsdialog `fc3db650`; dynamisk indkøbssystem `00fd3c06`. droneudbud, anskaffelsesproces (on a drone page) `a3a88882`. ⚠ The others not seen on a Danish drone page.
8. **Decision and budget:** kommunalbestyrelse, bevilling `026d7cd2`; beredskabskommission, Indstilling, Sagsfremstilling `666c1afc`; anlægsbevilling, tillægsbevilling `8e96990d`; risikobaseret dimensionering `0d83bd62`; budget `4364d41e`. ⚠ The only drone decision saved is Frederiksborg's minutes `666c1afc`.
9. **Permission:** aftale med Trafikstyrelsen `884c0918`; operationel risikovurdering `fafa9e2a`; restriktionsområder `4c569012`, `5ffa4c68`; dronezoner `bfc531e5`; ansøgning om tilladelse, Forsvarskommandoen `ac6bf627`; BVLOS `5ffa4c68`; DK-BER-2 `b4c199e0`; A2 dronekompetencecertifikat `89ea4061`; retskendelse, § 791 a `4de4940d`.
10. **Counter-drone (keep apart, not DFR):** "detektere og nedtage droner" `e4523ce8`; "detektering og neutralisering af droner", "nedtagningsudstyr" `afbfd7d2`. ⚠ dronedetektion, droneværn: not seen.
11. **Events:** Dronekonference 2026 (DI, Christiansborg, 24 Aug 2026) `81060543`; International Drone Show (HCA Airport, 3 to 4 Jun 2026) `9a691ea9`; Emergency Management Conference `e5b18f61`. ⚠ messe, konference: no other drone page.

## I. Market context
1. **Drone and dock users.**

   | Body | What | Dock? | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Rigspolitiet | 130 drones bought (Politiken, quoted in the question, May 2023) | No | Question text | `a3a88882` |
   | Københavns Vestegns Politi | Drones since 2019, pilots on duty almost round the clock | No | Union magazine | `6595d07a` |
   | Fyns Politi | Drones since 2017 | No | DR | `29b5ba30` |
   | Syd- & Sønderjyllands Politi | Fixed-wing Globe drone at UKA Vest, Padborg, from Oct 2025 | No (restriction areas) | Trade press | `4c569012` |
   | Beredskabsstyrelsen | 10 UAVs with EO/IR camera from Upteko, 2024 | No | TED | `229e56a0` |
   | Sønderborg Brand & Redning | Three drones, six pilots (2017) | No | Association | `56843a39` |
   | Østjyllands Brandvæsen | Drone team at Station Aarhus City | No | Own page | `4a2d2032` |
   | Midt- og Sydsjællands Brand & Redning (volunteers) | Donation for one drone with thermal camera | No | Foundation page | `23dc0336` |
   | Region Hovedstaden with Region Nordjylland | Autonomous AED drone (Everdrone) in Aalborg, from Jun 2022 | Autonomous launch, no dock word ⚠ | Trade press | `547e3fab` |
   | 71 municipalities | 223 DJI drones (TV 2, Jan 2025); Aarhus 15 | No | Press | `aeb61362` |
   | Home Guard | 16 new pilots, system not named | No | Trade press | `9474228a` |
   | Private oil and gas site, Copenhagen area | Azur Skeyetech drone-in-a-box, 2021 | **Yes (Azur, not DJI)** | Trade press | `e77c2287` |

   **No public-safety dock in Denmark found** on any saved page ⚠. The only dock found is private and not DJI `e77c2287`.
2. **DJI dealers:**
   - Droner.dk: "Danmarks eneste DJI Dock certificeret forhandler" (12 Oct 2023), DJI Dock with Matrice 30T; markets to "Politi og beredskab" `b31a2e24`, `6b2d9ba6`. ⚠ No public-body award to Droner.dk found.
   - DJI Store Nordic: "Den danske forhandler af de kinesiske droner" (TV 2) `aeb61362`.
   - Who sold Rigspolitiet's 2021 drones: the award notice gives no winner in its fields ⚠ `d4c4307a`.
3. **Competitors and dock networks:**
   - Upteko (Danish): BRS UAVs via DALO, contract 25 Mar 2024 `229e56a0`; FPV sets through the DPS, 2026 `8e3efb58`.
   - Globe (Germany): police border drone `4c569012`.
   - Everdrone (Sweden): AED drone trial `547e3fab`. ⚠ End of trial not found (Ingeniøren headline "Akutberedskab opgiver at fragte hjertestartere med droner", Apr 2023, paywalled, not saved).
   - Azur Drones (France): dock at a private site `e77c2287`.
   - DBOX (Lithuania, dock maker): lists Denmark among its countries, no Danish customer named `5d1934a9`; a case at DI's conference `81060543`.
   - **Switching windows:** the DALO and police UAS DPS (2025), military UAS, third-country clause `b462a90f`. ⚠ No contract end dates found.
4. **Bodies, events, media:** DI Droner (industry association in Dansk Industri) `a8bd7f4f`; Dronekonference 2026 `81060543`; International Drone Show with UAS Denmark Test Center `9a691ea9`; Danske Beredskaber `56843a39`; media: Securityworldmarket `4c569012`, Dansk Politi `6595d07a`, TV 2 `aeb61362`, Ingeniøren (paywalled ⚠). Strategy: Trafikstyrelsen's draft "Sikker sameksistens" strategy for civil drones `5ffa4c68` (⚠ consultation end date not on the saved text).
5. **Parliament:**
   - REU 782 (2022-23, corrected 8 Oct 2025): Chinese drones `a3a88882`, `c7922fd3`.
   - REU 711 and 712 (2022-23): drones at the German border; a "dronekoncept" with larger drones `f46ee4b4`, `44bb8d94`.
   - REU 814 (2023-24): no register of police drone use `516bbdc6`.
   - REU 56 (2016-17) and REU 86 (2017-18): legal basis `4de4940d`, `54ae14ae`.
   - FOU 1 (2025-26): Copenhagen Airport drones, counter-drone, not DFR `e4523ce8`. Rigspolitiet (25 Jun 2026): over 7,000 reports since 22 Sep 2025; detection and "nedtagningsudstyr" bought `afbfd7d2`.
   - No Folketinget answer with a current police or fire fleet count or drone budget found ⚠.
6. **Price benchmarks** (TED values; VAT not stated on the page ⚠):
   - Beredskabsstyrelsen, 10 UAVs with EO/IR camera: 1123490 DKK, purchase `229e56a0`.
   - Upteko FPV call-off: 470250 EUR for fifty sets `8e3efb58`.
   - DALO and police UAS DPS: 24000000 EUR estimate; categories above and below "410 thousand EUR" per contract `b462a90f`.
   - Rigspolitiet UAV tender (Oct 2021): TED's search API gives a total value of 33,000,000 that is not on the saved page ⚠ `b08554b7`.
   - No dock price, rental or drone service price found on a Danish public page ⚠.
7. **Dealer channel:** police and BRS buy through TED, now through DALO's DPS `b462a90f`, `229e56a0`; municipalities buy DJI widely `aeb61362`. No DJI Enterprise dealer framework with a public body found ⚠.

## J. Gaps and owner decisions
1. **Faroe Islands and Greenland: out?** Both are outside the EU and outside the rescue law; their police and prison units are reached through Rigspolitiet and Danmarks Fængsler `d8952a14`, `e0472406`, `a8b2c288`, `4ae62d0c`. Recommendation: out.
2. **Who buys for Beredskabsstyrelsen now?** FMI's page still names BRS among its customers, and BRS's 2024 UAVs came through DALO; but BRS moved to the new Ministeriet for Samfundssikkerhed og Beredskab, which is building its own buying function in 2026 `5d8b5564`, `229e56a0`, `85e9c6bf`. Ask BRS or the ministry before treating FMI as the BRS buyer.
3. **Ingeniøren paywall story.** Ingeniøren (1 Sep 2026) reports that two agencies bought more DJI drones despite PET and CFCS warnings, and (Aug 2026) how authorities manage their Chinese drones ⚠. These name DJI buyers. Add them by hand as pasted text, or leave them out?
4. **Tender and parliament connectors for DK:** udbud.dk (its public search answers JSON) and ft.dk through the ODA API (oda.ft.dk works without the Cloudflare check), plus TED for DK, in Settings › Data sources ⚠ (not set up).
5. **Approve the Danish word list** in H; remove "dronestation", "dok", "førsterespons" and "first responder" from the app list unless a Danish page shows them; add dronen, dronerne, droneberedskab, fjernpilot, statsluftfartøjer, DJI Dock, drone-dockingstation.
6. **politi.dk** did not answer plain curl from this machine on 5 Nov 2026. Should we spend Firecrawl credits on police news and unit pages?
7. **Fire service merger.** The expert panel wants "Færre og større redningsberedskaber" `fa5f8467`, and a beredskabslov bill was in hearing `354753d3`. Recheck the list of 32 before importing ⚠.
8. **Not reached:** which 19 services are shared and their members; the other two private ambulance operators; signing limits in the other 28 fire services and in large cities; internal police signing limits; Militærpolitiet; Datatilsynet drone guidance; dock site permits; the list of § 26 state-flight agreements; Rigspolitiet's dronevejledning; the supplier of the 2021 police drones; the Everdrone trial end; prison site count; CVR rows; job ads.
9. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not usable (do not cite):
- Main text dropped by the normal save, replaced by text saves: `2e63116a` brs.dk det kommunale redningsberedskab (replaced by `0abe0e77`); `6b535701` brs.dk Kystredningstjenesten, cookie text only (replaced by `8864982c`).
- Not needed: `dc2b77bb` Folketinget REU 906 (a speech draft).
- Thin but cited: TED notices `b08554b7`, `d4c4307a`, `1099150f`, `440384bd` hold only buyer, date and CPV.

## Full page ids
Every id cited above, in full (sorted):
```
00fd3c06-5650-4bc1-acaf-e0554126f3d5 026d7cd2-0dc0-425e-9053-65a3c7a578be
0abe0e77-97c5-4745-ba3c-2cb3059b7381 0c9570c5-796a-40a5-95e3-44d8db89f5a5
0d83bd62-1825-4833-b61e-752c17790bac 1099150f-2811-457e-a0bd-711bfcb3133e
19e89fec-3bf8-41d3-8661-dcb7987548f5 1e4e0c39-aea9-416d-86f2-c7de2ab236a8
1ea5f7aa-f062-4bcb-b4c1-36b7185ff14e 2009899f-74c8-4be9-9653-623cbb1a9cb6
229e56a0-d905-4695-8f58-44f8ecf1988e 23dc0336-a6f6-456a-b9c4-d4c6ae31ce98
26bab75d-7b2d-427f-9680-12ce34f491b6 29b5ba30-c2fb-4c15-9803-8877ffea85b9
2e63116a-60c8-45f0-a111-2af575a335c4 2e9dcf0a-aed3-4e74-8e4e-a7dc3eadeb91
354753d3-420f-47e1-83d4-eb925e0e292a 387cefe7-56a3-4a02-af1a-6f3028d0bd1c
3aaaa1ea-1f18-49c4-bda5-709c040c2549 3c282633-bd02-49b5-bb87-2146dbd687ae
4215f1fd-d63c-4324-ab1c-2a605e3a97a3 4364d41e-1499-48be-b000-e931b3d108b4
440384bd-678b-4ab2-9bcc-4b7397a28f7e 44bb8d94-86aa-44b4-aa53-32fba584ea79
474889d6-b0d8-4de6-9d47-99257c5d69a6 47a34b0d-fb43-4485-9241-e86d9a6c61f8
4a2d2032-59ab-41d7-ad7b-c92282abc980 4ae62d0c-c8df-4c6f-acdf-c3c47e8be5f4
4c569012-1c71-44d6-b75c-f976db695baa 4c8896e6-1578-48d2-bcf4-03da004f59eb
4d983948-3dc4-42f6-93e3-ad1efad97603 4de4940d-d84b-4c8c-bef3-1247257a18e8
4eb4f396-dc2f-4bc0-bb25-6447149f2b8f 516bbdc6-3c21-42c4-9e2d-438069ae5fed
53ed12da-d269-4db1-8129-fd67f3191296 547e3fab-cdb0-4947-8bfb-5952fcf6206d
54ae14ae-2cb2-4b01-8d71-83c9967fdcc1 55ac7d8b-f397-4f16-bf99-2703ba74a6b1
56843a39-37c2-4d96-ad33-fba9bdc344b4 596d9f3e-87ac-4c64-adf0-bb8f75da3dcf
5ab9255f-014c-4676-a1f6-2e2a128bf38c 5d1934a9-f601-41de-9647-a18a43f4eb52
5d8b5564-55ca-44d2-ae5b-ce2ba04ee79d 5ffa4c68-f050-45df-90f6-05f6e7022099
62bcde73-864e-4bff-8623-2353cf692c46 6595d07a-a580-44b3-852f-10974a55b6c2
666c1afc-9364-4618-aed7-6100093fc6b5 6b2d9ba6-3ade-40cc-8c8d-d523ee8176f0
6b535701-e5ed-473e-887e-7c90536e1f20 711ba333-6370-4bf2-b1c0-9591fbd851be
715797a5-a635-4ca1-bca2-67d180a338ef 7224609b-e7b5-4139-ad5f-6d626a7fd20c
76d7560d-1914-4a8a-b3c8-a49a67846e71 77838c03-3430-4f21-ad18-f7650af27d3d
805570a8-f566-49fd-b3b3-e0368cddcf3e 81060543-1301-4ac5-8428-540a0188218e
832fa251-00c3-4577-9d16-9adf5fafcdd5 85e9c6bf-6221-4830-8efd-fc5fd7b8f73a
878d2315-661e-4fcc-9bf3-c99981a6c31a 884c0918-0131-400d-8e59-559e88673dff
8864982c-011f-4087-8fd3-1035e6a3a064 89ea4061-ed30-44f2-bbe0-216b9b28e0b1
8e3efb58-d98f-417e-b388-afa7b2e29577 8e96990d-db27-49b5-beb4-6278732b49ae
901058b8-1050-425f-8705-c352fc1c84fa 91ad0622-fc38-4a63-aaee-345a19a31f87
9474228a-90ec-4a63-b73e-7e54b588be45 962f861f-42f8-4a2f-b1be-61baefae7dd0
9a691ea9-4ebc-4f4b-b6f6-f3350a265b95 9bf66fcc-5396-48ef-8203-eec50a9792b4
a3a88882-d881-456a-91f5-4edd0722cee8 a5c83c83-af0f-47ff-a707-cc305471cf5f
a8b2c288-4bbd-4f3e-a644-cd8cee42ff4b a8bd7f4f-7e74-46d4-894c-f528a3308983
ac6bf627-a773-428d-8b32-1f354d382a86 aeb61362-8822-4fa8-890b-5d7750e37f34
afbfd7d2-58a9-41aa-812e-7cc95c5c3b12 b08554b7-85db-4b06-8d98-8a614d18e074
b31a2e24-5c69-49eb-a2fe-60a57e0ab184 b462a90f-5cf8-4255-8ab3-88b49d635b10
b4c199e0-f82f-442d-9597-c48f90945be4 b5f88653-c741-435c-be28-c61f74e94e16
b6d89179-134d-4043-93ec-a2c29dcdc20f bebc202c-891f-4187-aaa3-f786c7c0d0fe
bfc531e5-e780-4249-a61d-856396508523 c206f1a8-fc4d-4104-84a5-6277f08e93d0
c4a8ec3d-8c3e-4879-9db0-463fb4ab613e c7922fd3-b4f3-4cb3-9630-fb2397c7ebf9
c9f1500d-8aaa-4d46-8263-b99f2b9ec143 cc227bcb-b9bb-4e54-98fa-db47133a551d
d070fc8c-28dd-4a34-b02f-e2fbaac10ba3 d1272187-a671-407b-bda5-aafe3be72600
d4c4307a-3bf4-4164-93ae-7414354a34af d78216b6-25cd-4ca5-8b3b-b5a88d38154b
d8952a14-dd15-4b04-8ed9-9e5a6ab694e1 dc2b77bb-98cb-4263-ac14-57501e2e8428
deb262e6-52cc-4583-ad46-3b0f536794ea e0472406-b026-47e4-be70-a1fb78f5d135
e25ec32e-a3f0-4538-b5b3-4ef06c033773 e3ab4202-b3a9-478f-b1dc-a5ee8eb20bd5
e4523ce8-6559-4e87-ac23-480ee5656946 e5b18f61-65d7-43b8-b9c7-bad65d0a6f94
e6259cc6-7e6b-4646-b331-5006d8e4bca5 e6a4da4c-3b3d-427f-80e8-546d11201313
e77c2287-e5e6-4d84-b529-c4ef800e2142 eb7a3609-c108-4e19-804b-19f7b18dcf38
f309782f-b620-4171-9aa3-8a9a674deda8 f46ee4b4-af39-4a1a-b2bb-87f566333d1f
fa5f8467-b3c9-424d-9834-cf1abf96922c fafa9e2a-e9e5-4701-b9d5-f3734fb204b7
fc3db650-fa09-4f62-8107-7b9fe7249143 ffda225d-b84e-4056-8181-f79e0322029e
```
