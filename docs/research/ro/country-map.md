# Romania: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show RO <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are RON (lei) as printed. Romanian pages write thousands with dots or spaces (270.120 lei, 26 960 556 lei) and decimals with a comma; TED records print plain digits (13896446.28 RON). "fără TVA" means without VAT. Laws were read from the Portal Legislativ (legislatie.just.ro), which serves the consolidated text with each change marked "(la <date>, ... a fost modificat de ...)". Plain fetches from this laptop to most Romanian state hosts (legislatie.just.ro, anap.gov.ro, e-licitatie.ro, onac.gov.ro, insse.ro, politiadefrontiera.ro, politiaromana.ro, anp.gov.ro) timed out or did not resolve; the app saved legislatie.just.ro through its Firecrawl fallback, the others failed (block J). No AI reading: every page was saved with the reader off.

## Summary
- **No police, fire or rescue dock is in service in Romania; the first public dock plan is a local police one.** Poliția Locală Suceava asked the council in Aug 2026 to turn a "pachet drone profesionale" line into "un sistem integrat de monitorizare aeriană automatizată cu stație server de procesare date și platformă de andocare", with 250.000 de lei added (news, before the 28 Aug vote) `0c57c6b0`. The maker is not named and the vote result is not on a saved page ⚠. A DJI dealer (Dibalcris) already offers DJI Dock 3 for rent to public bodies under the name "Drone as First Responder" ("drona ca prim respondent") `22e83812`. No competitor dock (Skydio, Nokia, others) at a Romanian public body was found; Nokia's dock is only reported by a dealer blog `e8297919` ⚠.
- **Public-safety bodies fly DJI, and the official line is that the risk is managed, not banned.** IGSU (fire and civil protection) told G4Media in 2023 that DJI "zborurile nu se execută în spații aeriene restricționate (...) astfel de sisteme se regăsesc și în alte țări membre UE" `a98f62ce`; the defence ministry uses its DJI drones "fără conectare la rețeaua INTERNET", and the CSAT answer repeated that `a98f62ce`. ISU București-Ilfov received a "DJI Matrice 30T" (2023) `2b4a1251`, ISU Harghita a "DJI Matrice 30T" (2025) `3b8ff358`, and the 40 Salvamont services "DJI Mavic 3T" drones (2026) `c6c11ed9`. No law or order against Chinese drones was found ⚠. A 2021 emergency ordinance limits public tenders to firms from the EU, EEA, GPA states and EU candidates, which news read as excluding Chinese companies `8c655e19`; how it treats a DJI dealer registered in Romania is not on a saved page ⚠.
- **The Interior Ministry has a central drone buyer: the Inspectoratul General de Aviație (IGAv).** OUG 110/2023 names IGAv "unitate de achiziții centralizată pentru achiziția centralizată de sisteme de aeronave fără pilot la bord" and lets it sign "acorduri-cadru centralizate" from which MAI bodies call off `185184f2`; Parliament approved it by Legea 112/2025 `48bbcd9c`. IGAv's 2025 to 2026 tender (estimated 13896446.28 RON) was awarded in Sep 2026 for 5333000 RON to six firms, all for fixed-wing and VTOL aircraft, not docks `0a392e40`.
- **Drones of police, gendarmerie, border police and IGSU are state aircraft, registered by the military aviation authority.** The Air Code counts as state aircraft those of "apărării, ordinii publice, securității naționale și managementului situațiilor de urgență" and customs `f36b44a9`. IGSU certified its first 12 UAS operators and registered its drones "ca aeronave de stat" on 30 Sep 2025 `15f8ba16`. State drone flights count as authorised when planned with the defence ministry "prin Statul Major al Forțelor Aeriene" (HG 859/2021) `925e91b0`. No rule names docks or drone-in-a-box ⚠.
- **The Border Police has the largest fleet and the next big buy.** 38 aircraft, 115 certified operators, and "240 de sisteme UAS cu rază lungă, medie și scurtă de acțiune, precum și 24 de sisteme Counter-UAS" planned under "Readiness 2030" (Nov 2025) `840ec003`. Its 2025 framework for 12 to 112 drones went to MARCTEL-S.I.T. `6fe0d827`, `0b005dd4`.
- **Money bands (2026, without VAT):** direct purchase under 270.120 lei for supplies and services, with three offers above 140.000 lei and a public notice above 200.000 lei; EU thresholds from 1 Jan 2026: 698 460 lei (140 000 EUR) for central bodies and 1 077 624 lei (216 000 EUR) for county and local councils `80a4a175`. A DJI Dock 3 set is sold for about 55,000 to 97,000 lei (dealer prices; not on a saved page in usable form) ⚠, so one dock fits a direct purchase.
- **Recommendation:** start with Poliția Locală Suceava (dock line in the 2026 budget) `0c57c6b0` and the local police services that already fly drones (Cluj-Napoca, Slobozia) `cb25c280`, `bcfee477`, reached through the Romanian DJI Enterprise dealers. For the national bodies, track IGAv's central frameworks `185184f2`, the Border Police's 240-drone buy `840ec003` and the ISU county inspectorates that county councils equip `2b4a1251`, `3b8ff358`. There is no Confirmed DJI dock lead in Romania today ⚠.

## A. Country basics
### A1. Languages
- Romanian is the language of every saved official page (laws, ministries, TED notices) `80a4a175`, `185184f2`, `15f8ba16`.
- Hungarian: county councils and the Hungarian press in Harghita and Covasna write about the fire service in Hungarian ("Hargita Megyei Katasztrófavédelmi Felügyelőség", "Kovászna Megye Tanácsa") `3b8ff358`, `554dea7a`. The legal rule (minority language where a minority is over 20% of a UAT) is in the Administrative Code, not saved ⚠.
- For search: Romanian first; Hungarian for Harghita, Covasna and Mureș ⚠ (our judgement).

### A2. Levels of government
| Level | Romanian word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | ministere (MAI, MApN, Ministerul Sănătății) | 1 | Yes: IGPR, IGJR, IGPF, IGSU, IGAv each tender themselves | `0a392e40`, `a0becf8a`, `425fa12c`, `0c50d653` |
| Counties | județ, consiliul județean | 41 plus București | Yes: county councils buy drones for their ISU `2b4a1251`, `3b8ff358`; EU threshold 1 077 624 lei for "consiliul județean, consiliul local" `80a4a175` | `22307b40` |
| Towns and communes | municipiu, oraș, comună | 103 municipii, 216 orașe, 2.862 de comune (3.181 UAT) | Yes: Arad, Nanov, Suceava, Cluj-Napoca, Slobozia buy drones | `22307b40`, `cf6ab449`, `4981f566` |
| State bodies in the county | inspectoratul județean (police, gendarmerie, ISU) | one per county ⚠ | Some tender themselves: IJJ Bihor `a4ec4978` | `9ea0cdfc`, `701dfa73` |

The counts of communes, towns and municipalities are from a news report on a Funky Citizens study (Nov 2026); INS SIRUTA did not load (block J) `22307b40`.

### A3. Reforms in the last 5 years (since Nov 2021)
- OUG 110/2023 (in force from its publication in "MONITORUL OFICIAL nr. 1112 din 11 decembrie 2023") gave MAI a legal frame to fly drones for itself and other ministries and made IGAv the central drone buyer; approved by Legea 112/2025 ("MONITORUL OFICIAL nr. 583 din 23 iunie 2025") `185184f2`, `48bbcd9c`.
- Legea 73/2025 on control of national airspace (published "MONITORUL OFICIAL nr. 462 din 19 mai 2025") lets authorities detect, take over or destroy drones: "noncinetice: detectarea aeronavei fără pilot la bord, preluarea controlului sau neutralizarea" and "cinetice: imobilizarea sau distrugerea aeronavei fără pilot la bord" `cf5ed6b7`. This is counter-drone, not DFR.
- Procurement: Legea 208/2022 set the direct purchase limits (in force "la 10-09-2022") `80a4a175`; new EU thresholds apply "de la 1 ianuarie 2026" `80a4a175`.
- A merger of communes and towns is discussed (120 towns under the population floor) but not decided `22307b40` ⚠.

### A4. EU, EEA or neither, and which EU rules apply
- EU member: Legea 98/2016 applies the EU thresholds set by "Regulamentele delegate (UE) nr. 2025/2150, nr. 2025/2151, nr. 2025/2152" `80a4a175`; TED carries Romanian notices `0a392e40`.
- EU drone rules (2019/947, 2019/945) apply to civil drones; the MAI guide for civil drones follows "celor două regulamente UE" `c0cf0e86`. State drones fall under the Air Code and military aviation rules instead `f36b44a9`, `6379296c` (block F).

## B. The accounts, per segment
### National bodies
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | Inspectoratul General al Poliției Române (IGPR); "Direcția generală de poliție a municipiului București și inspectoratele județene de poliție" | Yes: IGPR tendered drones (2019, 2023, 2024) `94731ecc`, `0d9e3ec9`, `951eef3a`; DGPMB bought 8 drone systems `24fa7ddc` | `9ea0cdfc` |
| Gendarmerie | Inspectoratul General al Jandarmeriei Române; Direcția Generală de Jandarmi a Municipiului București; Brigada Specială de Intervenție; "inspectoratele de jandarmi județene" | Yes: UM 0260 (IGJR) framework `425fa12c`; IJJ Bihor `a4ec4978` | `701dfa73` |
| Border police and coast guard | Inspectoratul General al Poliției de Frontieră (IGPF); territorial inspectorates; Garda de Coastă (Mangalia) | Yes: IGPF framework 2025 `a0becf8a` | `9e0b8a99`, `840ec003` |
| Fire, rescue, civil protection | IGSU and the county ISU; "42 de centre operaționale și peste 280 subunități operative"; SMURD inside the ISU | Yes: IGSU frameworks (CBRN drones, underwater drones) `0c50d653`, `ca51fd5a` | `339f850a` |
| Air unit | Inspectoratul General de Aviație al MAI (IGAv) | Yes, and central buyer for MAI drones | `185184f2`, `c7719c23` |
| Mountain rescue | 40 public Salvamont services (county and local), with Salvamont România | County or local public services ⚠ | `c15270a4`, `c6c11ed9` |
| Local police | Poliția Locală of each town (Suceava, Cluj-Napoca, Slobozia) | Town budget | `0c57c6b0`, `cb25c280`, `bcfee477` |
| Forestry and nature | Romsilva and its national park administrations (Munții Rodnei); Ocolul Silvic de Regim Gheorgheni; Garda Națională de Mediu | Yes: TED notices | `535a896e`, `78832ed8`, `391b9989` |
| Customs | Autoritatea Vamală Română ⚠ (customs.ro answered with an error) | ⚠ | |
| Prisons | Administrația Națională a Penitenciarelor (anp.gov.ro timed out) ⚠ | ⚠ | |
| Ambulance | Serviciile de ambulanță județene and SABIF, under the Ministry of Health ⚠ (search results only) | ⚠ | |
| Military police | Poliția militară (MApN) ⚠ not read. Military buyers (UM 01144, UM 0251, UM 02512) buy drones on TED; kept apart | Defence buyers | |
| Airports and ports | CNAB (Otopeni, Băneasa) plans counter-drone systems (news, Aug 2026, not saved) ⚠ | ⚠ | |

### What counts as an account
- **Accounts now:** IGPR, DGPMB and the county police inspectorates `9ea0cdfc`; IGJR, DGJMB, Brigada Specială and the county gendarmerie inspectorates `701dfa73`; IGPF `9e0b8a99`; IGSU and the county ISU `339f850a`; IGAv `185184f2`; the 40 Salvamont services `c15270a4`; local police of the 103 municipalities `22307b40`.
- **Accounts to qualify:** county councils that buy for their ISU (Ilfov, Harghita, Covasna) `2b4a1251`, `3b8ff358`, `554dea7a`; Romsilva park administrations `535a896e`.
- **Not accounts (central buyers):** IGAv as framework holder `185184f2`; ONAC (onac.gov.ro timed out) ⚠.
- **Official lists:** none saved. INS SIRUTA (insse.ro) and the police and prison unit lists timed out (block J) ⚠. The county count rests on the 41 counties plus București `22307b40`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### MAI bodies (police, gendarmerie, border police, IGSU)
1. Need: the unit writes the need; the Jandarmeria tender says "Numărul dronelor utilizate în prezent nu acoperă necesarul unităților Jandarmeriei Române" and rests on "adrese a IGPR cu numărul 221667 din 19 martie 2024" (news quoting the caiet de sarcini) `391b9989`.
2. Plan: the buyer's procurement office keeps "programul anual al achizițiilor publice și, dacă este cazul, strategia anuală de achiziții" (HG 395/2016 norms) `6b89a98d`. Market consultation is allowed for "domenii cu un rapid progres tehnologic" `6b89a98d`; the Jandarmeria consulted the market on ten drones in Nov 2023 `c734ae85`.
3. Money: state budget ("Fondurile sunt asigurate de la bugetul de stat") `391b9989`, EU funds (Interreg ROHU for IJJ Bihor `a4ec4978`; "EU Anti Fraud Program" for DGPMB `24fa7ddc`; FSI for the MAI counter-drone project `143b0cfb`).
4. Buy: own tender on SEAP and TED, or a call-off from IGAv's central framework: "Structurile/Instituțiile beneficiare încheie contracte de achiziție publică subsecvente în baza acordurilor-cadru semnate de inspectoratul general" `185184f2`.
5. Fly: MAI units fly drones under 25 kg themselves; 25 to 150 kg only "dacă pot asigura mentenanța cu personal tehnic ingineresc de aviație", else with IGAv `185184f2`.
6. Who signs at which amount inside MAI: not on a saved page ⚠.

### Towns and local police
- The local police asks; the council votes the money in the budget or in a budget amendment, "rectificării bugetului general" (Suceava, Aug 2026) `0c57c6b0`. Slobozia planned "aproximativ 30 mii de euro pentru o dronă" for its local police (Feb 2025) `bcfee477`; Cluj-Napoca bought one "în valoare 40.000 de euro" (May 2026) `cb25c280`.

### County councils for the ISU
- County councils pay for ISU drones: Ilfov handed ISU București-Ilfov a "DJI Matrice 30T" `2b4a1251`; Harghita's council paid for a DJI Matrice 30T for ISU Harghita ("Hargita Megye Tanácsának támogatásával") `3b8ff358`; Covasna's council financed a "DJI Mavic 2 Enterprise" `554dea7a`.

### National drone plans (C10)
- IGAv: framework for remotely piloted aircraft (2 sets) and a 3-aircraft VTOL system, awarded 2026 `0a392e40`.
- Border police: 240 UAS and 24 counter-UAS under Readiness 2030 `840ec003`.
- MAI and SAFE: "7.800 de sisteme de drone şi antidrone", "223 milioane de euro prin programul SAFE", moved from MAI to work with other states (news, Jul 2026) `476ac066`.
- IGSU: CBRN drone framework (estimated 12600000 EUR, awarded to OPTOELECTRONICA 2001) `a609ed64`; first certified UAS operators `15f8ba16`.
- No national plan for docks or DFR found ⚠.

### Champions and where they speak (C11)
- ISU Harghita: "Tiberiu Căluşer, a megyei műveleti központ vezető altisztje" presented the drone; "Vasile-Radu Monoranu ezredes", the new county commander `3b8ff358`.
- ISU București-Ilfov: "Colonel Dr. fiz. Irinel Alexandru PRECUP" `2b4a1251`.
- Covasna: "Adrian Simtea megyei tűzoltóparancsnok" `554dea7a`.
- Border police: the specialised UAS structure trains and licenses operators; 12 instructors `840ec003`.
- Events: Salvamont hosts a world mountain rescue congress in Romania (Oct 2026) `aa38b2db`.

## D. How the money flows
1. **Sources:** state budget for MAI bodies `391b9989`; county and town budgets for ISU gifts and local police `2b4a1251`, `0c57c6b0`; EU funds: Interreg Romania-Hungary `a4ec4978`, EU anti-fraud `24fa7ddc`, Internal Security Fund `143b0cfb`, PNRR for commune drones (news) `391b9989`; EU border drone money (130 milioane de euro package, Romania selected) `b3b00542`; SAFE `476ac066`.
2. **Calendar:** the local budget law (Legea 273/2006) was not saved ⚠; budget amendments (rectificare) are buying moments `0c57c6b0`.
3. **Budget line:** Suceava puts the dock in the investment list ("obiectiv de investiții") `0c57c6b0`.
4. **Grants:** OUG 110/2023 lets beneficiaries pay from "fonduri externe nerambursabile, rambursabile și/sau alte surse legale de finanțare" `185184f2`.
5. **Donations and free models:** Philip Morris sponsored two VTOL drones for the Border Police (Apr 2024) `9e0b8a99`; of 38 Border Police aircraft, "4 au intrat în dotare prin donații, 2 prin contracte de sponsorizare, iar una prin contract de comodat" `840ec003`; Vodafone gave Salvamont drones worth "150.000 de euro" `c6c11ed9`. Dibalcris rents DJI Dock 3 "fără investiția de achiziție a echipamentului" `22e83812`.
6. **Where published:** SEAP and TED notices; council papers; MAI project pages `143b0cfb`.

## E. Buying routes and money bands
1. **Law:** Legea 98/2016 privind achizițiile publice `80a4a175`; norms HG 395/2016 `6b89a98d`; remedies Legea 101/2016 `1dab0274`; MAI drone central buying OUG 110/2023 `185184f2`.
2. **Small-purchase limit (art. 7 alin. 5 and 7):** "achiziționa direct produse sau servicii în cazul în care valoarea estimată a achiziției, fără TVA, este mai mică de 270.120 lei" (works 900.400 lei) `80a4a175`. Below it: one offer up to 140.000 lei; "minimum trei operatori economici" from 140.000 lei; a SEAP catalogue or notice above "200.000 lei, fără TVA"; direct payment under "9.000 lei" `80a4a175`.
3. **Bands (2026, without VAT):**

   | Band | Supplies and services | Works | Procedure | Proof |
   | --- | --- | --- | --- | --- |
   | Direct purchase | under 270.120 lei | under 900.400 lei | One offer to 140.000 lei; three offers above; notice above 200.000 lei | `80a4a175` |
   | National | 270.120 lei to EU threshold | 900.400 lei to EU threshold | "procedurii simplificate" | `80a4a175` |
   | EU, central bodies | 698 460 lei (140 000 EUR) | 26 960 556 lei (5 404 000 EUR) | EU procedure, TED | `80a4a175` |
   | EU, county and local councils | 1 077 624 lei (216 000 EUR) | as above | EU procedure, TED | `80a4a175` |

4. **Utilities and defence:** sector rules (Legea 99/2016) and defence rules not saved ⚠. Military buyers (UM 01144, UM 0251) publish drone frameworks on TED (not saved; seen in the TED search) ⚠.
5. **Frameworks and central buyers:**
   - **IGAv** for MAI drones (OUG 110/2023, art. 20) `185184f2`; first award 5333000 RON (STARC4SYS, AUTONOMOUS FLIGHT TECHNOLOGY R&D SRL, TEHNOPRO ENGINEERING SRL, STIMPEX, BlueSpace TECHNOLOGY, AVI AIRCRAFT) `0a392e40`.
   - **IGPF:** framework "minim 12 cpl. și maxim 112 cpl." drones, largest call-off "7.983.193,00 lei fără TVA" `a0becf8a`; awarded to MARCTEL-S.I.T. (1721160 RON, Dec 2025) `0b005dd4`.
   - **Jandarmeria (UM 0260):** framework of at most 15 sets ("15 cpl."), largest call-off "1.250.000,00 lei fără TVA" (2024) `425fa12c`; cancelled 8 Aug 2024 (news) `391b9989`.
   - **IGSU:** CBRN drone framework "min 3, max 18" `0c50d653`, award `a609ed64`; underwater drones "41 complete" (not aerial) `ca51fd5a`.
   - **ONAC** (national central buyer): page timed out ⚠.
   - None of these notices names a dock ⚠.
6. **Joint buying:** county councils buy and hand drones to the ISU `2b4a1251`, `3b8ff358`.
7. **Rental and drone-as-a-service:** Dibalcris offers DJI Dock 3 rental "cu personal tehnic sau fără personal tehnic, în stație fixă sau mobilă" `22e83812`. Whether a state body may let a civil firm fly for it: OUG 110/2023 has MAI fly for other ministries itself `185184f2`; no rule on outside operators found ⚠.
8. **Innovation procurement:** "parteneriat pentru inovare" is a procedure in Legea 98/2016 `80a4a175`; no drone use found ⚠.
9. **Donations:** accepted by the Border Police and Salvamont `840ec003`, `c6c11ed9`; who decides is not stated ⚠.
10. **Urgency and single supplier:** "procedura de negociere fără publicarea prealabilă" exists `80a4a175`; drone use not found ⚠.
11. **Changes in the last 24 months:** EU thresholds from 1 Jan 2026 `80a4a175`; OUG 110/2023 approved 2025 `48bbcd9c`. No pending bill found ⚠.
12. **Complaints:** "Consiliul Național de Soluționare a Contestațiilor ... organism independent cu activitate administrativ-jurisdicțională" `1dab0274`; its decision portal (portal.cnsc.ro) not read ⚠.
13. **Third countries:** a 2021 ordinance allows only firms from the EU, EEA, states that ratified the WTO procurement agreement and EU candidates to bid (news) `8c655e19`; the ordinance text was not saved ⚠.

## F. Permissions to fly drones and docks
1. **State aircraft:** "aeronave de stat - în cazul aeronavelor înmatriculate în România: aeronavele deținute de instituțiile statului din sistemul național de apărare, ordine publică și securitate națională" used for defence, public order, national security and emergency management, "precum și aeronavele utilizate pentru servicii vamale" (Air Code art. 3 pct. 10; base text of 2020 as saved) `f36b44a9`. A drone is "aeronavă fără echipaj de zbor la bord" `f36b44a9`.
2. **Registration:** state UAV registration follows "Legea nr. 21/2020 privind Codul Aerian, Ordinul ministrului apărării naţionale nr. M.18/2021" and "Dispoziţia nr. SMFA-43/2016" (military aviation authority AAMN) `6379296c`. IGSU registered its drones "ca aeronave de stat" in Sep 2025 `15f8ba16`. The register is not public ⚠.
3. **Operator approval and training:** IGSU: "primele 12 cadre militare ... certificării calificărilor și autorizării ca operatori UAS" `15f8ba16`; Border Police: "115 polițiști de frontieră au obținut certificarea" `840ec003`; MAI flight operation per OUG 110/2023 `185184f2`.
4. **BVLOS and docks:** BVLOS is defined in the MAI guide as "un tip de operațiune UAS care nu se efectuează în VLOS" (civil rules) `c0cf0e86`. State drone flights are authorised with "planificări de zbor la Ministerul Apărării Naționale prin Statul Major al Forțelor Aeriene sau a unui plan de zbor" or in reserved airspace (HG 859/2021, art. 6) `925e91b0`. No rule names a dock, stație de andocare or drone-in-a-box ⚠.
5. **Airspace:** ROMATSA's procedure covers "aeronavelor fără pilot la bord, civile şi de stat, în zonele de control de aerodrom" `b97d7e84`; geographic zones: AAMN points to caa.ro `6379296c` (caa.ro answers with a code check page, block J).
6. **Camera and photo permits:** civil filming flights need "unui aviz din partea Ministerului Apărării Naționale" through the AEROFOTO application, except open-category flights outside restricted zones `36ef6479`. OUG 110/2023 limits what MAI may do with captured data: it "nu reprezintă temei juridic pentru prelucrarea informațiilor de interes captate" `185184f2`. The data protection authority (ANSPDCP) was not read ⚠.
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** AACR issues the operational authorisation in the specific category ("autorizație de operare(de la AUTORITATEA AERONAUTICĂ CIVILĂ ROMÂNĂ)") `c0cf0e86`.
9. **Public records:** TED and SEAP notices; IGSU press releases `15f8ba16`. Military authority records are not public ⚠.
10. **Dock permit time:** unknown ⚠. MApN filming permits must be asked "cu cel puțin 7 zile lucrătoare înainte" `36ef6479`.
11. **Policy on Chinese drones (DJI): none found.**
    - IGSU (2023): DJI flights are not in restricted airspace and such systems are used in other EU states `a98f62ce`.
    - MApN (2023): "MApN le utilizează în activități de supraveghere în locații unde nu există infrastructură critică, în regim de lucru independent, fără conectare la rețeaua INTERNET"; the CSAT answer repeats this `a98f62ce`.
    - Buyers of DJI named by G4Media: the Prosecutor General's office for the DNA, IGSU, the Iași Border Police inspectorate, MApN and UM 01751, all through "Survey Topo Solutions SRL din Cluj-Napoca" `a98f62ce`. Survey Topo Solutions also won the Nanov commune drone `4981f566`.
    - 2021 ordinance on third-country bidders (news) `8c655e19`.
    - Not reached: parliament questions on DJI ⚠. **So a DJI lead is possible in Romania today.**

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "No answer" means the host timed out from this laptop.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Laws | legislatie.just.ro | Ministerul Justiției | Consolidated laws, ordinances, HG | Free | No answer | Plain HTML per act (saved via Firecrawl) | `185184f2`, `80a4a175` | Proof pages | None |
| 1 | Accounts | insse.ro (SIRUTA); politiaromana.ro; anp.gov.ro | INS; IGPR; ANP | UAT list; police units; prisons | Free | No answer (all three) | SIRUTA download ⚠ | none saved | Universe import | Manual or another network ⚠ |
| 1 | Accounts | igsu.ro; mai.gov.ro | IGSU; MAI | Structure, press releases | Free | igsu.ro blocks `/*?*`, `/resources`; mai.gov.ro blocks `/wp-admin/` | None | `339f850a`, `15f8ba16`, `9e0b8a99` | Newsroom feed | None |
| 2 | Decisions | Council papers (Suceava, Cluj) | Primării | Hotărâri, budget lists | Free | Not checked ⚠ | PDF | via news `0c57c6b0` | Saved search ⚠ | None |
| 3 | Tenders | TED, buyer country ROU | EU Publications Office | EU notices and awards | Free | Blocks dashboard, login, `/web/`, `/documents/` | Search API | `0a392e40`, `a0becf8a`, `a4ec4978` | Tender connector | None |
| 3 | Tenders | e-licitatie.ro (SEAP/SICAP) | ADR ⚠ | All Romanian notices, direct purchases | Free | No answer | Open data on data.gov.ro ⚠ | none saved | Tender connector ⚠ | ⚠ |
| 3 | Complaints | cnsc.ro, portal.cnsc.ro | CNSC | Decisions | Free | No answer | PDF | none | Manual | None |
| 4 | Thresholds | anap.gov.ro | ANAP | Threshold notices, guidance | Free | No answer | None | Law text used instead `80a4a175` | Proof pages | None |
| 5 | Grants | mai.gov.ro project pages; mfe.gov.ro | MAI; MIPE | FSI, POR projects | Free | as row 1 | None | `143b0cfb` | Saved search | None |
| 6 | Permission | caa.ro, uas.caa.ro; aamn.roaf.ro; romatsa.ro; defense.ro | AACR; AAMN; ROMATSA; MApN | Civil and state UAS rules, geozones, AEROFOTO | Free | caa.ro serves a code check page; romatsa.ro no `*` group | PDF | `6379296c`, `b97d7e84`, `36ef6479` | Proof pages | Manual for caa.ro |
| 7 | Privacy | dataprotection.ro (ANSPDCP) | ANSPDCP | Opinions, fines | Free | Not checked ⚠ | None | none | ⚠ | None |
| 8 | Parliament | cdep.ro; senat.ro | Camera Deputaților; Senat | Questions, answers | Free | cdep.ro no answer; senat.ro no robots file (`404`) | PDF per answer | none on drones (two saves off topic) | Saved search ⚠ | None |
| 9 | Training | IGSU, Border Police pages | MAI | Operator certification | Free | as row 1 | None | `15f8ba16`, `840ec003` | Lead only | None |
| 10 | Events | Salvamont congress; county council pages | Salvamont; CJ | Events, handovers | Free | Not checked ⚠ | None | `aa38b2db`, `2b4a1251` | Event pages | None |
| 11 | News | g4media.ro; mediafax.ro; hotnews.ro; jurnalul.ro; libertatea.ro; Hungarian maszol.ro, kvmt.ro; Google News | Media | Drone buys, prices, DJI line | Free | g4media and mediafax `403` to curl; hotnews blocks `/wp-admin/`; jurnalul forbids ClaudeBot, anthropic-ai, Claude-Web; libertatea crawl-delay 3 for ClaudeBot and a captcha page on fetch; news.google.com forbids anthropic-ai, ClaudeBot, Claude-Web | Google News RSS | `a98f62ce`, `391b9989`, `3b8ff358` | Saved search; Google News | None |
| 12 | Dealers | landtech.ro; dibalcris.ro; gnex.ro; appia-droneshop.ro; dronaprofesionala.ro; dronshop.ro; skygrid.ro | Dealers | DJI Dock offers, rental | Free | landtech allows anthropic-ai; dibalcris blocks `/wp-admin/`; gnex no `*` group; appia allows all; dronshop allows all | None | `22e83812`, `0b31dbfb`, `7cc0b491` | Lead only | None |
| 13 | Competitors | dronshop.ro (Nokia blog); skylinedrones.ro | Dealers | Nokia dock, drone-in-a-box offers | Free | dronshop allows all | None | `e8297919`, `7db13a6b` | Lead only | None |
| 14 | Job ads | not searched ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | not checked ⚠ | Wayback API | the app found no usable copy for anap.gov.ro, onac.gov.ro, insse.ro | Fallback in the collectors | None |

Other hosts: customs.ro forbids ClaudeBot, anthropic-ai and Claude-Web (and the save failed); sicap.ai (a private tender mirror) has `Disallow: /`; aviatie.mai.gov.ro and salvamontromania.ro have no robots file (`404`).

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Romanian pages, plus Hungarian pages from Harghita and Covasna.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Romanian (`ro`) list and `RO` is not in `COUNTRY_LANGUAGE`, so Romania falls back to the English words. Romanian pages write dronă, drone and aeronave fără pilot la bord (items 1 and 2 below); only the plural drone overlaps with English. The Hungarian (`hu`) list exists and would fit the Harghita and Covasna pages (drón, tűzoltó, katasztrófavédelmi) `3b8ff358`, `554dea7a`.

1. **Drone:** dronă, drone, dronele, dronei `0c57c6b0`, `8eabbe08`; aeronave fără pilot la bord `185184f2`; sistem de aeronavă fără pilot la bord `cf5ed6b7`; vehicule aeriene fără echipaj uman la bord `0a392e40`; dispozitive de zbor fără pilot `a0becf8a`; UAS, UAV `15f8ba16`, `425fa12c`; operator UAS `15f8ba16`.
2. **Dock:** "platformă de andocare", "platformă fixă de andocare" `0c57c6b0`; stație de andocare ⚠ (search results only); "stație autonomă" `22e83812`; drone-in-a-box `0b31dbfb`; "stație andocată" `22e83812`; DJI Dock 3 `22e83812`.
3. **DFR:** "Drone as First Responder", "drona ca prim respondent" `22e83812` (a dealer page).
4. **DJI as written:** "DJI Matrice 30T" `2b4a1251`; "DJI Mavic 3T" `c6c11ed9`; "DJI Mavic 2 Enterprise" `554dea7a`; Matrice 4D, Matrice 4TD `22e83812`.
5. **Competitors and dock players:** Nokia Drone Networks (dealer blog only) `e8297919`. Framework winners (dealers or makers, not dock makers): MARCTEL-S.I.T. `0b005dd4`; NERAMO DISTRIBUTION `24fa7ddc`, `1ac8c6a1`; OPTOELECTRONICA 2001 `a609ed64`; STARC4SYS, TEHNOPRO ENGINEERING SRL, BlueSpace TECHNOLOGY `0a392e40`; SURVEY TOPO SOLUTIONS `4981f566`.
6. **Agencies:** Inspectoratul General al Poliției Române, inspectoratele județene de poliție `9ea0cdfc`; Poliția Locală `0c57c6b0`; inspectoratele de jandarmi județene, Brigada Specială de Intervenție `701dfa73`; Inspectoratul General pentru Situații de Urgență `15f8ba16`; Inspectoratul pentru Situații de Urgență `2b4a1251`; Poliția de Frontieră `840ec003`; Gărzii de Coastă `9e0b8a99`; Salvamont `c15270a4`; Inspectoratul General de Aviație `185184f2`. Hungarian: Katasztrófavédelmi Felügyelőség, tűzoltóság `3b8ff358`.
7. **Procurement:** achiziție directă, procedură simplificată `80a4a175`; acord-cadru, contract subsecvent `425fa12c`; unitate de achiziții centralizată `185184f2`; consultarea pieței `6b89a98d`; anunț de participare ⚠ (search results only); caiet de sarcini `391b9989`; contestație `1dab0274`.
8. **Decision and budget:** rectificării bugetului, obiectiv de investiții, Consiliul Local `0c57c6b0`; programul anual al achizițiilor publice `6b89a98d`; proces verbal de predare-primire `2b4a1251`; sponsorizare `9e0b8a99`; comodat `840ec003`.
9. **Permission:** aeronave de stat `f36b44a9`; înmatriculare `15f8ba16`; autorizație de operare `c0cf0e86`; plan de zbor, planificare de zbor `925e91b0`; aviz `36ef6479`; BVLOS, VLOS `c0cf0e86`; zone geografice `6379296c`.
10. **Counter-drone (keep apart, not DFR):** C-UAS `143b0cfb`; noncinetice, cinetice `cf5ed6b7`; Counter-UAS `840ec003`; antidronă ⚠ (search results only).
11. **Events:** congres `aa38b2db`.

Suggested Romanian list (owner to approve): drone: dronă, drone, dronele, "aeronave fără pilot la bord", "vehicule aeriene fără echipaj uman la bord", UAS; dock: "platformă de andocare", "stație de andocare", "stație autonomă", drone-in-a-box, "DJI Dock"; DFR: "prim respondent"; agency: poliția, jandarmeria, "situații de urgență", ISU, pompieri, Salvamont, "Poliția de Frontieră" ⚠.

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Poliția Locală Suceava | Budget line changed to an automated system with a "platformă de andocare" (Aug 2026) | **Dock planned**, maker unknown ⚠ | News on a council paper | `0c57c6b0` |
   | Poliția Locală Cluj-Napoca | One drone, 40,000 EUR, 52 minutes flight (May 2026) | No dock | News | `cb25c280` |
   | Poliția Locală Slobozia | Plan for a drone of "aproximativ 30 mii de euro" (2025) | No dock | News | `bcfee477` |
   | ISU București-Ilfov | DJI Matrice 30T from the county council (Oct 2023) | DJI, no dock | Official (CJ Ilfov) | `2b4a1251` |
   | ISU Harghita | DJI Matrice 30T, "meghaladja az 55 ezer lejt", county council money (Oct 2025) | DJI, no dock | News (Hungarian) | `3b8ff358` |
   | ISU Covasna | DJI Mavic 2 Enterprise from the county council (Dec 2021) | DJI, no dock | Official (county council) | `554dea7a` |
   | IGSU | 12 certified operators, state registration (Sep 2025); CBRN drone framework (2026) | No dock | Official | `15f8ba16`, `a609ed64` |
   | Poliția de Frontieră | 38 aircraft, 240 more planned; 2 VTOL drones sponsored (2024) | No dock | Official (MAI) and news | `840ec003`, `9e0b8a99` |
   | DGPMB (Bucharest police) | 8 aerial video systems, 832000 RON (2024) | No dock | Official (TED) | `24fa7ddc` |
   | IJJ Bihor | Thermal drones, 192255 RON (2026) | No dock | Official (TED) | `1ac8c6a1` |
   | Salvamont (40 services) | About 200 drones; DJI Mavic 3T from Vodafone (2026) | DJI, no dock | News | `c6c11ed9`, `c15270a4` |
   | Comuna Nanov | One drone for risk zones, Survey Topo Solutions (2023) | No dock | Official (TED) | `4981f566` |

   **No DJI Dock or competitor dock at any public body was found** ⚠.
2. **DJI dealers and integrators:** Survey Topo Solutions (Cluj-Napoca), named as DJI's distributor for IGSU, the Border Police and MApN `a98f62ce`; Dibalcris (Dock 3 rental for institutions) `22e83812`; landtech.ro, gnex.ro, appia-droneshop.ro, dronaprofesionala.ro sell DJI Dock 3 `0b31dbfb`, `7cc0b491`, `96d1bd29`, `1c1ae804`; NERAMO DISTRIBUTION won police and gendarmerie drone contracts (makes not on the notices ⚠) `24fa7ddc`, `1ac8c6a1`.
3. **Competitors and dock networks:** none active at a public body ⚠. Nokia's drone-in-a-box is promoted on a dealer blog `e8297919`; Skyline Drones offers "Drone in a Box" generically `7db13a6b`.
4. **Bodies, events, media:** Salvamont congress `aa38b2db`; media: G4Media `a98f62ce`, Jurnalul `391b9989`, Profit.ro `840ec003`, maszol.ro `3b8ff358`.
5. **Parliament:** no drone question was read; the two saved cdep.ro pages are off topic ⚠.
6. **Price benchmarks** (VAT as stated): DGPMB 832000 RON for 8 systems (about 104,000 RON each, our arithmetic ⚠) `24fa7ddc`; the Jandarmeria's 2024 plan "297.500 de lei cu TVA" per drone (news) `391b9989`; IGPR 2023: "Cele șase drone ar fi costat 777.478 lei" (news) `0d9e3ec9`; ISU Harghita's Matrice 30T "meghaladja az 55 ezer lejt" `3b8ff358`. Dock: gnex.ro shows "66.550,00RON" and "Fără TVA:55.000,00RON" in its product list, but the saved text does not tie the price to the Dock 3 line ⚠ `7cc0b491`; landtech lists "97.490,00 lei (TVA inclus)" for Dock 3 with Matrice 4D (search result only) ⚠.
7. **Dealer channel:** national frameworks go to integrators (MARCTEL-S.I.T., OPTOELECTRONICA 2001, NERAMO) `0b005dd4`, `a609ed64`, `24fa7ddc`; small buys go to DJI dealers by direct purchase ⚠.

## J. Gaps and owner decisions
1. **Suceava dock:** did the council vote the 250.000 lei on 28 Aug 2026, and which dock (DJI Dock 3 or other)? Read the council decision on primariasv.ro ⚠ `0c57c6b0`.
2. **SEAP/SICAP (e-licitatie.ro)** timed out from here and Firecrawl failed: direct purchases (achiziții directe) under 270.120 lei are where a single dock would be bought. Use the SEAP open data on data.gov.ro, or another network?
3. **State hosts that time out** (anap.gov.ro, onac.gov.ro, insse.ro, politiadefrontiera.ro, politiaromana.ro, anp.gov.ro, cnsc.ro): try from a Romanian network, or paste by hand. See `manual-sources.md`.
4. **Approve a Romanian word list** (block H) and `RO: "ro"`; today Romanian pages are searched with English words.
5. **IGAv as MAI's central drone buyer:** ask IGAv (or watch TED) whether a framework for docks is planned `185184f2`.
6. **Gaps (not reached):** the ordinance text on third-country bidders; customs, prisons, ambulance, military police, ports and airports; the ISU and IPJ county lists; Legea 273/2006 budget calendar; ANSPDCP; parliament questions on drones; job ads; who signs at which amount inside MAI.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `583e5f33` libertatea.ro article on MApN, DNA and IGSU DJI drones: a "Distinct Captcha" page, unusable.
- `1541eb9f`, `239d3187` cdep.ro questions 91B/2021 and 2426A/2021: not about drones.
- `12761f4d`, `ceed38bc` IGSU TED notices 2023, `3f01db4a` DGPMB 2023, `9f57edff` IGPR 2020, `119a8491` Arad 2022 award: title and buyer only (very short records); the IGPR 2019 `94731ecc`, Arad 2022 `cf6ab449` and Rodna `535a896e` notices are cited only for the buyer.
- `d4f8f984`, `81249fd1` UM 0929 / UM 0991 "Sistem integrat de drone pentru intervenție contrateroristă" (G2COMINT, 3540000 RON): a counter-terrorism military unit, kept apart.
- `3243b5ea` radioromania.ro on IGSU underwater drones (not aerial).
- `19ebcd17` trans.info on road police radar drones (IPJ Bihor, 2022): short news copy, kept as a lead.
- `38ca2c2a`, `5b99f795` (IGAv calls of Oct 2025 and Feb 2026), `87b2bb96` (the first IGAv award notice) and `86db6bfb` (the Jandarmeria 2024 award notice): earlier notices of the procedures cited through `0a392e40` and `425fa12c`; `436a900d` (Radio Free Europe copy of the G4Media story, cited through `a98f62ce`).
- `b3b00542` is cited in D1; `e8297919` and `7db13a6b` in I3.
- Every RO page's text was checked against its address: no mix-up found.

## Full page ids
Every id in this file, in full (sorted):
```
0a392e40-7036-4a24-91f4-2ad1c23d99eb 0b005dd4-71d5-46a8-99d0-cfa162030659
0b31dbfb-869d-4045-9344-cdacc0c35425 0c50d653-a7c5-4334-98f3-203c63caf62d
0c57c6b0-aeb9-4da1-a65f-1265086c4219 0d9e3ec9-6d8f-4831-866b-b273fa39ffe1
119a8491-7a8c-4517-91c8-b6b522bb8ee2 12761f4d-3ab0-4533-b540-e4d63ef0c878
143b0cfb-fa24-42cc-bc69-71a58b655207 1541eb9f-e3b4-4eeb-ace0-dc474eb4e5c8
15f8ba16-7afd-4ec1-a385-74a8f377898b 185184f2-b3d5-4e23-923f-813b1b245f3e
19ebcd17-0d2c-48b5-b990-a98539485644 1ac8c6a1-1392-47c4-ab2a-a79f252ff4e7
1c1ae804-96a4-4f12-b8e1-5123f739dc01 1dab0274-a36c-4d88-8bf9-bbbf7134326c
22307b40-e5e5-47e8-bcab-d4c2d63c6c53 22e83812-32ab-4f7a-b3cd-5606a0ffa50e
239d3187-a1ec-48b7-8a91-9b896f601300 24fa7ddc-c335-4e78-b7dc-7991c486fe27
2b4a1251-ff80-43da-8958-481886c7017f 3243b5ea-3f41-4a26-96e5-30f5faf6f0a7
339f850a-3da8-452b-a7e9-e40f4ef4c57d 36ef6479-53c5-45e2-bc08-7bc8e1c4b24e
38ca2c2a-6dfe-40bc-8c27-574ec0331e6f 391b9989-b4b8-44f6-8047-08eec3876fe4
3b8ff358-22c2-49ee-8c2a-42752973c2fe 3f01db4a-e7cb-42c7-a480-25ce787cdd46
425fa12c-5799-4d86-8f35-016eb9a36091 436a900d-c5db-4f80-be26-4d89f5833097
476ac066-a3d9-467e-842a-2b0d58504d5a 48bbcd9c-984f-492b-95bb-27e206bfd2e5
4981f566-73b8-4d87-87d0-334ca97f928c 535a896e-0e1d-4ff5-942d-0ceac6a6c885
554dea7a-3636-4169-9c9c-2aeebd8c2fc9 583e5f33-5690-4264-a31f-a08aa3d6e4cd
5b99f795-51d6-40fa-9629-479f7ecda1bb 6379296c-2e34-4d5b-8fc0-d8b65af2c2eb
6b89a98d-64c4-4b38-923b-21dcfe5fa1df 6fe0d827-67e6-45dd-a50a-731dec1a39f3
701dfa73-1157-4640-8b8d-59032b061ea2 78832ed8-69b7-460b-899f-aeddc9accb98
7cc0b491-5ce8-4e41-9e6e-c1c368009dc6 7db13a6b-7019-4244-b4eb-9d4a94047807
80a4a175-b156-4843-a231-9c7aa82382a3 81249fd1-e230-4a61-9d08-b3d0fa6d0164
840ec003-5822-4bd6-bbca-08ad341f1146 86db6bfb-8e64-4a87-a78a-de33273417a3
87b2bb96-ff07-4113-863e-340b7d307ac3 8c655e19-5b3b-4a65-bf0f-8dbb0f420e51
8eabbe08-7879-4d3a-bf04-2e4625b644b9 925e91b0-bc9c-49f8-91fc-53d08d9d3312
94731ecc-8bca-4473-bef1-f6d70a637d8f 951eef3a-c98a-47b6-8c12-afec1c6acadc
96d1bd29-3ddf-40ff-8e37-ab0d3f37017e 9e0b8a99-e9e4-4a22-9c8b-addf153e1dd6
9ea0cdfc-3376-4ecc-809c-df8a6334e14f 9f57edff-fdf4-42a5-b27c-5fcb89cade51
a0becf8a-807a-4add-ac20-5cffe8b60ca1 a4ec4978-cbb5-49b8-9362-83681ea729a3
a609ed64-b9ed-4afc-8e84-330d309330e8 a98f62ce-dcb9-4e51-844e-081d4db2f756
aa38b2db-02f0-42da-a558-5da99fd552a6 b3b00542-f29d-43f9-96bd-5afc190b84a8
b97d7e84-9f51-49e4-b163-56354f39a765 bcfee477-c8bd-4a51-9d43-eef529bb1b5e
c0cf0e86-ea0e-4dbd-8033-38d1e92736ba c15270a4-9fd8-4e74-b898-b7c853ef9336
c6c11ed9-9a41-4bb3-9222-9b97551bbc79 c734ae85-665d-490d-9bdb-159e9e53af10
c7719c23-bbed-4166-9c53-b0575ca2431d ca51fd5a-ebbf-4f8f-84ce-e7214e9cd1b6
cb25c280-dbe1-4511-9af4-3ee9e181a0e2 ceed38bc-1116-4700-a091-3bb90f78539f
cf5ed6b7-f820-4eb5-936a-56c373a21e87 cf6ab449-7284-49f4-a02a-a297dca49dfe
d4f8f984-bb53-4ebc-adc1-374a5d462b32 e8297919-4a35-42a3-a7d7-e5d72a4d012a
f36b44a9-cbbe-4ae7-afd8-9db08a19462e
```
