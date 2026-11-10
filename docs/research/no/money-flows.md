# How public money reaches Norwegian public-safety bodies, and who decides how it is spent on drones

Wave 2, Norway · 5 Nov 2026 · Saved search `money-flows` ("Research NO · How public money reaches Norwegian agencies (budgets, grants, funding)"). Every fact cites a saved `source_item` (first 8 characters). Open one with `./scripts/research/sweep.sh show NO <full id>`. Lines marked ⚠ need a second source or the full document.


## 1. State agencies (Politiet, Tolletaten, Kriminalomsorgen, DSB/Sivilforsvaret, Kystverket, HRS, Miljødirektoratet, NVE)

**Money map:** Stortinget votes chapters and posts → the ministry sends each agency a tildelingsbrev (allocation letter) and supplementary letters during the year → the agency head holds budget authority and can delegate it in writing (see `ebdfee4c` in buying-process.md).

**Which post pays for a drone or a dock**
- Finansdepartementet's chart of accounts (R-101) says post 01 Driftsutgifter covers "alle ordinære driftsutgifter til lønn, varer og tjenester". Post 45 covers "store utstyrsanskaffelser av investeringsmessig karakter". On where the line between them falls: "Post 01 bør brukes ved utstyrsanskaffelser og anskaffelser der det foregår rutinemessige utskiftninger … Post 45 skal brukes ved store utstyrsanskaffelser" `22b09094`.
- For police, post 01 explicitly includes equipment: "Lønn til tilsette, våpen, køyretøy, verneutstyr, uniformer, IT m.m. er driftsrelaterte innsatsfaktorar som er budsjetterte under posten" (Prop. 1 S (2025–2026), kap. 440 post 01) `9c87bc02`.
- **So drones and docks for police are normally paid from kap. 440 post 01.** The proof: the NOK 30.3M drone money in the 2025 nysaldering went on post 01: "Departementet forslår derfor å auke løyvinga på kap. 440, post 01 med 30,3 mill. kroner til investeringar i materiell" (Prop. 15 S (2025–2026), heading "Midlar til dronar") `94ce2a20`.

**Flexibility rules (R-110, Finansdepartementet, 12 May 2025)** `1ad3a942`
- An agency can move up to 5% of post 01 to post 45 under the same chapter (point 2.5).
- An agency can overspend post 01 and post 21 by up to 5% for investment ("utstyrsanskaffelser" included), against savings over the next three years (point 2.6). Forsvarsdepartementet is excluded.
- Unused post 01 money carries over up to 5%. Posts marked "kan overføres" carry over in full. Example: police post 45 got NOK 16.305M carried from 2025 to 2026 (supplementary letter no. 5) `1f175820`.
- Order authority (bestillingsfullmakt) under kap. 440 post 01: NOK 250M in 2026 `9c87bc02`.

**Police, the actual figures**

| | 2024 accounts | 2025 budget | 2026 | 2027 proposal | Source |
|---|---|---|---|---|---|
| Kap. 440 post 01 Driftsutgifter | 22,369M | 24,035M | 25,386M proposed; 26,104M after RNB | 26,122M | `9c87bc02`, `d45a17cb`, `e45d4923` |
| Kap. 440 post 21 FoU | – | – | 19.25M (new post) | 19.96M | same |
| Kap. 440 post 45 Større utstyrsanskaffingar | 29.1M | 34.1M (2025 accounts: 34.4M) | 37.3M proposed; 55.95M after carry-over and RNB | 680.1M | same |

- The 2027 jump in post 45 is not equipment: NOK 500M goes to "trinn 1 av programmet heilskapleg digitalisering", and Schengen IT moves from post 46 into post 45 `e45d4923`.
- Stortinget's 2026 decision on the justice chapters `446f6460`.

**The NOK 30.3M (2025 nysaldering), checked against the Prop.**
- Press release 21 Nov 2025: "30,3 millioner kroner i nysalderingen for investeringer i materiell til politiets dronekapasitet. Pengene brukes i år." The context is drone incidents: "det er avgjørende at politiets evne til å løse oppdrag knyttet til dronehendelser økes" `b42b07aa`.
- The Prop. text: "Den tryggleikspolistiske situasjonen krev at politiets evne til å løyse oppdrag knytt til dronehendingar må aukes" → kap. 440 post 01 `94ce2a20`. Prop. 15 S (2025–2026), Innst. 75 S, adopted (Stortinget page `be7018b8`).
- The minister's answer of 2 Dec 2025 says buying will involve risk assessments of "etterretningstrusselen fra Kina" `bd90c625`. This matters for DJI.
- ⚠ The money is framed as drone-incident capacity (detection and investigation, likely counter-drone), not DFR. Nothing says it paid for docks.

**Revised budget 2026 (RNB):** +NOK 105M to post 01 "til å håndtere den sikkerhetspolitiske situasjonen", with Oslo and Nordland (Andøya) given particular weight. Not drone-specific. Prop. 96 S (2025–2026), Innst. 450 S, adopted 19 Jun 2026 `d45a17cb`. POD: "RNB-midlane gjeld berre for inneverande år, men dei gir eit auka handlingsrom til kortvarige tiltak som til dømes overtid, vikariat og anskaffingar" `eb040a9d`.

**2026 tildelingsbrev:** ⚠ The budget pages (§ 6, p. 32 onward) of the main letter are still unread. The regjeringen.no PDF returns HTTP 403 to our fetch, and the saved copy `4d7919f3` holds only pages 1–15. The figures above come from the Prop. and from supplementary letter no. 8, which has the full 2026 budget frame as an annex `d45a17cb`.

**Other state bodies (Prop. 1 S (2025–2026), JD)** `9c87bc02`
- **DSB, kap. 451 post 45:** NOK 145.6M (2026). It covers Nødnett, plus "utgifter til større utstyrsanskaffingar til Sivilforsvaret". DSB also has post 23, NOK 53.8M, for UCPM missions, refunded by the EU.
- **HRS, kap. 455 post 45:** NOK 16.3M for "kjøp og vedlikehald av utstyr til Hovudredningssentralen". Post 01 is NOK 290.0M.
- **Kriminalomsorgen, kap. 430 post 45:** NOK 61.7M (2026 proposal). It covers "IKT-løysingar, maskiner og teknisk utstyr … anna utstyr til fengsla".
- **PST, kap. 444 post 45:** NOK 82.3M.
- **EU money through the police budget:** kap. 440 post 48 BMVI, NOK 282.1M (2026), including "81 mill. kroner til tiltak for å auke tryggleiken langs grensa mot Russland". EU refunds it later through kap. 3440 post 08. This is a possible channel for border drones.
- ⚠ Tolletaten (FIN), Kystverket (NFD), Miljødirektoratet (KLD) and NVE (EMD) sit in other ministries' Props, which were not saved this round. The same post 01/45 rules apply to them (R-101 `22b09094`).

## 2. Municipalities (and IKS fire services, 110 centres)

**Income**
- Free income (skatt + rammetilskudd) is "om lag 72 prosent (77 prosent når en inkluderer momskompensasjon)" of the sector's income. Councils spend it with no state earmarks. The rest is øremerkede tilskudd, gebyrer and momskompensasjon `7891a3a8`.
- Grønt hefte shows how the rammetilskudd is split between municipalities `ee6c6e83`.
- No earmarked state grant for fire services was found. Fire is paid from free income.

**Who must pay for fire and rescue:** "Kommunen skal sørge for etablering og drift av et brannvesen" (brann- og eksplosjonsvernloven § 9). Municipalities may share one through an agreement (same section). Fees exist only for feiing and tilsyn (§ 28) `0b49360b`.

**IKS fire services: the cost-sharing key**
- KBR (Kristiansandsregionen brann og redning IKS): "Utgiftene fordeles % vis etter innbyggertall pr 01.01. året før". For 2026, Kristiansand pays 78.30%, Vennesla 10.35%, Lillesand 7.77% and Birkenes 3.59%, on a fire budget of NOK 151.4M.
- KBR's investment budget for vehicles and technical equipment is NOK 2.0M (2026) rising to 6.75M (2029), mostly financed by loans ("Bruk av lån") `2b71fa9c`.
- GBR (Grenland brann og redning IKS): the investment budget is built on 10-year replacement plans from the owner municipalities. For 2026 it holds NOK 11.35M: fire engines, boats and "Diverse prosjekter" of 2.0M. No drone line is named `9b2e79d6`.
- IKS ownership shares follow population (GBR selskapsavtale) `9cf83c37`.

**110 centres:** Midt-Norge 110-sentral IKS splits shares by population, reset every 4 years ("første gang 1.1.2027"). The shares cover "dekning av selskapets utgifter til løpende drift og fornyelse av materiell og utstyr". The company may borrow up to a total of NOK 5M `7a56f812`. DSB decides which municipalities form each 110 region `91a8e7c7`.

**Investment and borrowing (kommuneloven)**
- Loans only "innenfor de rammene som kommunestyret … selv har vedtatt". The item must have "hjemmel i en bevilgning i investeringsbudsjettet" (§ 14-14).
- Loans may finance "varige driftsmidler" the municipality will own (§ 14-15). There is no loan for the VAT part that is refunded `6c4fabb9`.
- A dock bought outright is a typical investment-budget line, financed by loan. A drone service paid per month sits in the operating budget.

**National grant: Statsforvalteren's prosjektskjønn (new channel, not in buying-process.md)**
- Part of the state skjønnsmidler goes to "prosjekt som gir utvikling og innovasjon (prosjektskjønn)". Only municipalities can apply, and projects with transfer value to other municipalities are favoured `634279e1`.
- All grants are public in the Prosjektskjønn database, which every Statsforvalter publishes `9ea47817`. **This is a source to track.** Read through the portal's own list feed (title search for "dron"), it gives 2 projects:
  - **Ringebu kommune, 34-26-0042 (2026–2029), "Droner i brann- og redningstjenestene":** NOK 900,000 granted, with Røros, Os and Holtålen. The application budget: "900 000 skjønnsmidler (utstyr, kurs, operasjons manual) - 300 000 egeninnsats", and it lists "kr 1200000 Forskningsrådet" as other funding `2f1516dc`. This is the municipal side of the SINTEF project (section 8).
  - **Skien kommune, 38-20-0008 (2020), "Beredskap og drone":** applied for 250,000 "til innkjøp av en større drone", with five Telemark municipalities. The portal lists 50,000 granted `daa87e87`.
- A news report on the Ringebu grant (Dølen, 2 Apr 2026) is paywalled. Only the masthead was saved `e5d734e6`.

**KOSTRA (SSB)**
- Table 11997 gives, per municipality, gross operating spend per inhabitant on function 338 (prevention) and 339 (beredskap). Example 2025: Halden 1,826 kr, Moss 1,331 kr. It also gives FTEs per 1,000 inhabitants `0b531ed6`.
- KOSTRA shows operating spend and staffing only. It does not show equipment items, so it cannot reveal drone buys.
- A ranking of 357 municipalities runs from Masfjorden 9,533 kr per inhabitant down to Bærum 1,043 kr `c0933847`.

**Crowdfunding shows the money gap:** Ofoten Brann IKS ran a SpareBank 1 "Spleis" collection for a drone because "økonomien strekker ikke til" `dfa4b599`.

## 3. Counties (fylkeskommuner) and Statsforvalteren

- Counties: no county money for fire or rescue drones was found.
- Statsforvalteren's money role is the skjønnsmidler above. The office splits them, often after an application, as ordinary skjønn, restskjønn (unforeseen events) or prosjektskjønn `634279e1`.

## 4. Hospital trusts, ambulance and air ambulance

- **Who must provide:** the regional health trust (RHF) must provide "medisinsk nødmeldetjeneste, luftambulansetjeneste og ambulansetjeneste med bil og eventuelt med båt" (spesialisthelsetjenesteloven § 2-1a) `699ad9b4`.
- **How RHFs are paid:** each RHF gets a fixed part (basisramme, resultatbasert finansiering, grants) and an activity part (ISF refunds and polyclinic refunds). The RHF then splits the money between its hospital trusts (HF) by board decision, as in Helse Sør-Øst's board case 130-2025 `1e1bbc3c`. Board authority over the budget comes from helseforetaksloven (`91c6c707`, in buying-process.md).
- **Air ambulance:** Luftambulansetjenesten HF is owned by the four RHFs, and "tjenesten er fullt ut offentlig finansiert av eierne". Stiftelsen Norsk Luftambulanse is "fullt ut finansiert av midler fra enkeltpersoner og støttebedrifter" `0c1f1967`, `fffbd87c`.
- **Drone money in health:**
  - Forskningsrådet gave "nær 24 millioner kroner" to Aero Aid, a project to carry medical samples by drone. It is led by Aviant (a competitor dock maker) and involves trusts in all four regions (Helgelandssykehuset, Helse Fonna, Vestre Viken, St. Olavs) `949f5f9b`, `a44401c5`.
  - SINTEF is the research partner `fcc0334b`.
- ⚠ No RHF innovation-fund grant for drones was found. Helse Sør-Øst's innovation page was not saved.

## 5. Forsvaret, Kystvakten, Heimevernet

- **New for 2027:** "Regjeringen foreslår 100 millioner kroner i forsvarsbudsjettet til å starte opp et nytt nasjonalt droneprogram i 2027" (7 Oct 2026) `8730cb0e`. A commentary on the defence budget `69c1f7c3`.
- Forsvarsmateriell runs "Droneprogram Land" with the Army and FFI (24 Sep 2026) `a91ac111`.
- **Heimevernet:** "vi ikke kjøper inn droner til Heimevernet for flere hundre millioner her og nå, men heller etablerer samarbeid med industrien". The model is contracts where suppliers commit to scale up production `9beb15ae`.
- Forsvaret's investment chapter is kap. 1760. It is excluded from the R-110 overspend rule in point 2.6 `1ad3a942`.
- ⚠ The long-term plan (langtidsplan) and the kap. 1760 tables were not saved. How a small drone buy is posted inside Forsvaret is not confirmed.

## 6. Avinor and ports

- **Avinor:** "Avinor-modellen innebærer at Avinor i størst mulig grad skal være selvfinansierende". Profitable airports pay for the loss-making ones. Samferdselsdepartementet, as owner, sets return demands and takes dividends `a84e6164`. A drone at Avinor is bought from Avinor's own income, decided by the company.
- **Ports:** Kystverket's grant for "investering i effektive og miljøvennlige havner" holds just over NOK 133M in 2026. It goes to "eiere og operatører av havner og havneanlegg som er allment tilgjengelige", covering at most 80% of eligible costs and at most EUR 5M per project `494a3c65`. It targets logistics and green shift. ⚠ No drone project was found under it.

## 7. Volunteer rescue organisations

**State money**
- **Norsk Tipping surplus, paid 2026 (from the 2025 surplus):** Røde Kors NOK 365.8M, Redningsselskapet 225.7M and Norsk Folkehjelp 27.8M; 619.3M in total. Stortinget has agreed these three get "ein årleg fast del" `86436070`.
- **JD grant through HRS, kap. 455 post 71 (FORF and its member organisations):** NOK 89.5M (2026). "Hovudredningssentralen tildeler tilskot for eitt år av gongen". The post also covers insurance, Nødnett subscriptions and diver training `9c87bc02`.
- **The regulation for that grant** lets the money pay for "kurs og kompetanseutvikling, utstyr …" (§ 4). ⚠ Its text still names JD as the body that receives applications and reports (§§ 6–7), while the Prop. names HRS `25211e7f`.
- **Redningsselskapet's own state grant, kap. 455 post 73:** NOK 150.7M (2026) `9c87bc02`.
- **Momskompensasjon:** VAT refund on goods and services for organisations registered in Frivillighetsregisteret. Local branches apply through their central body (e.g. Norges Røde Kors). A new regulation applies from the 2026 round `f3ff146a`.

**Private foundations**
- **Gjensidigestiftelsen:**
  - NOK 117M to the volunteer rescue service in 2020–2024, for "innkjøp av utstyr og materiell" among other things `f334576b`.
  - A further NOK 30M to FORF for 2026–2028, covering equipment, Nødnett terminals, transport and communications gear `774e8979`.
  - It does **not** fund public bodies: "Offentlige organer og institusjoner kan ikke tildeles midler". A public body can only take part through a volunteer organisation's project, and it cannot fund "lovpålagte offentlige oppgaver" `289b9535`.
  - So a fire service cannot get this money. Røde Kors, Norsk Folkehjelp and other FORF members can.
- **Sparebankstiftelser:**
  - Sparebankstiftelsen (DNB) publishes each grant as a page under `sparebankstiftelsen.no/tildelinger/`, for example "Termisk drone": Eidanger Jeger og Fiskerlag, 50,000 kr `5f520073`. **This is a source to track** (search the list for "drone").
  - A post from Suldal Røde Kors on Facebook (15 Dec 2025) says Sparebankstiftelsen SR-Bank gave "200.000 kroner" to its drone project. ⚠ It was found in search results only and was not saved, because Facebook is not collected. Check it in srstiftelsen.no's "Tildelte gaver" list.
- **Stiftelsen Dam:** a project page "Drone, en hjelpende hånd i søk og redning" (Norsk Folkehjelp) was saved, but its body did not load `43c2d419`. ⚠ The amount is not known.

## 8. Research and innovation money

- **Norges forskningsråd, public-sector innovation:**
  - SINTEF's "Droner i brann- og redningstjenesten", NOK 21.5M (21,500 thousand kr) `65d294f3`. It runs 2026–2029 with Røros, Holtålen, Os and Ringebu, Midt-Norge 110-sentral IKS, Tiepoint and AirDodge. It is coordinated with Interreg's Green Flyway 2.0 `d84e4740`.
  - News report: drones to "rykke ut først", with "fire-fem ladestasjoner" planned in Midt-Gudbrandsdalen with MGBR `3ff8f615`.
  - Aero Aid, about NOK 24M (health, section 4).
- **Interreg:** Green Flyway (Norway–Sweden, since 2019) co-ran Beredskapsuka with drones on Røros (Sep 2025) `2ab9151a`.
- **EU UCPM through DSB:** Norwegian preparedness bodies can apply via DSB's international section. Track 1 pays 95% (up to EUR 750,000) and KAPP pays 90% (up to EUR 1M) `cc171e03`.
- **BMVI:** through police kap. 440 post 48 (section 1).
- **StartOff (DFØ) for fast innovation buys was closed in the 2024 budget.** Forskningsrådet now funds similar work `2e7d8e12`.
- **The state drone white paper** asks public bodies to bring drones into their projects and services, and to buy drone services `89b6a60c`.
- ⚠ No Innovasjon Norge grant to a public-safety drone user was found (only supplier grants). No KS innovation fund for drones was found.

## What changed in the last 24 months

- **Nov 2025:** NOK 30.3M for police drone capacity on kap. 440 post 01, to be used in 2025 `94ce2a20`.
- **2026 budget:** kap. 441 POD folded into kap. 440. A new post 21 for police research (19.25M) `9c87bc02`.
- **Jan 2026:** Forskningsrådet funded the SINTEF fire-drone project (21.5M) `65d294f3` and Aero Aid (about 24M) `949f5f9b`.
- **Apr 2026:** Ringebu's prosjektskjønn of 900,000 for fire drones `2f1516dc`.
- **Jun 2026:** RNB +105M to police for the security situation `d45a17cb`. Norsk Tipping paid 619.3M to the three rescue organisations `86436070`.
- **Oct 2026:** Gjensidigestiftelsen +30M to FORF `774e8979`. The 2027 budget proposes a 100M national defence drone programme `8730cb0e` and police post 45 at 680.1M, mostly for digitalisation `e45d4923`.

## What could not be found or fetched

- **Police tildelingsbrev 2026, pp. 16–43:** the regjeringen.no PDF returns 403; only pages 1–15 are saved (`4d7919f3`).
- **Prosjektskjønn portal:** readable only through its own list feed (POST `/offentlig/ProjectList`, read at about 1 request per second). Application PDFs are at `/pdf/<documentId>`. Add it to manual-sources.md as a feed to set up.
- **Paywalled or not collected:** Dølen (Ringebu grant), Kommunal Rapport (partial copy only), and the Facebook posts (Suldal Røde Kors / SR-Bank; Hordaland Røde Kors drone gift).
- **Not reached this round:** Prop. 1 S for Forsvaret (kap. 1760, langtidsplan), NFD (Kystverket), FIN (Tolletaten), KLD and EMD, and the Helse Sør-Øst innovation fund pages.
- **Not saved:** srstiftelsen.no "Tildelte gaver" and the Sparebankstiftelsen Nordvest grant list.
- **Not found:** any county grant for drones; any national DSB grant for fire-service equipment; any Innovasjon Norge or KS grant to a public-safety drone user.
