# Montenegro: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show ME <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are EUR (Montenegro uses the euro, ⚠ not stated on a saved page). Montenegrin pages write thousands with dots and decimals with a comma (5.000,00 eura); this file writes 5,000 EUR. VAT (PDV) is stated only where the page states it. Laws are cited from the Službeni list Crne Gore as published on sluzbenilist.me (the gazette's own site, PDF downloads). The government's own sites (gov.me, ujn.gov.me, cejn.gov.me) did not answer from this laptop, nor through Firecrawl; one gov.me page was saved as a Wayback copy.

## Summary
- **No police, fire or rescue dock is in use in Montenegro, but the interior ministry is buying DJI drones and DJI's fleet software.** The MUP's May 2026 tender (above 40,000 EUR with VAT) asks for two thermal drones for 18,350 EUR and "„FlightHub 2 Pro“ licence za upravljanje i nadzor dronova putem cloud sistema" (ETV, 24 May 2026) `f2464c76`. FlightHub 2 is DJI's platform (our knowledge ⚠), so this is a DJI buyer. A dock is not in the tender ⚠.
- **Police and the rescue directorate already fly a drone fleet.** "Cjelokupna flota dronova Uprave policije i Direktorata za zaštitu i spašavanje" watched for fires day and night (Aug 2026) `9d473d99`; the rescue directorate's "Dron timovi su svakodnevno na terenu" (2023) `b0227cf4`; traffic police in Bar use "policijskih dronova" (Jul 2026) `775dd579`.
- **One buyer for police and civil protection: the MUP**, in open procedures on the e-procurement system: "Nabavka dronova" (31 Dec 2024, open procedure, estimated 41,320 EUR, CPV 35613000) `245c56e8` and a counter-drone system that "mora detektovati preko 90% dronova proizvođača DJI" (Dec 2022, 50,000 EUR) `4c9ef940`.
- **Montenegro already applies the EU drone rules, and state drones are outside them.** The ACV rule takes over EU 2019/947 and has applied since 1 Jan 2024; it does not apply to drones "dok pod kontrolom i odgovornošću države obavljaju vojne, carinske ili policijske aktivnosti, aktivnosti traganja i spašavanja, protivpožarne aktivnosti, aktivnosti nadzora granice, aktivnosti obalne straže" `d9147289`. No policy against Chinese drones was found ⚠.
- **Money bands:** simple purchases (jednostavne nabavke) up to 5,000 EUR a year, and from 5,000 EUR to below 20,000 EUR for goods and services (40,000 EUR for works); public procurement from 20,000 EUR `bcc09798`. A DJI drone pair at 18,350 EUR is a simple purchase; the MUP still ran the 2026 package as a public tender `f2464c76`.
- **Recommendation: Montenegro is the clearest DJI buyer of the three, through one account (MUP: Uprava policije and Direktorat za zaštitu i spašavanje).** It flies drones daily, buys DJI-specific software, and runs small open tenders every year or two `f2464c76`, `245c56e8`, `9d473d99`. Pitch a dock as the next step for fire watch and coastal traffic, through a DJI dealer that bids on MUP tenders ⚠ (dealer not yet known). There is no Confirmed DJI dock lead in Montenegro today ⚠.

## A. Country basics
### A1. Languages
- Montenegrin pages are written in Latin script, some in Cyrillic: the gazette `bcc09798`, the ACV `d9147289`; parliament pages also in Cyrillic ("Црна Гора и Европска унија") `588af6cb`. The 2007 constitution's language clause was not read ⚠.
- For search: Montenegrin and Serbian in Latin script, Cyrillic as a second form ⚠ (our judgement).

### A2. Levels of government
| Level | Native words | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | Vlada, ministarstva; MUP with Uprava policije and Direktorat za zaštitu i spašavanje | 1 | Yes: MUP buys for both | `245c56e8`, `9d473d99` |
| Local | "opštini, gradu, Glavnom gradu i Prijestonici, kao jedinicama lokalne samouprave"; below them "mjesnoj zajednici i gradskoj opštini" | ⚠ count not on a saved page | Yes ("jedinica lokalne samouprave" is a buyer in the procurement law) | `4d55310c`, `bcc09798` |

### A3. Reforms in the last 5 years (since Nov 2021)
- New local self-government law, adopted 4 Sep 2026 (gazette number seen on sluzbenilist.me, not in the saved PDF ⚠) `4d55310c`.
- Procurement law amended: Sl. list CG 3/23 and 11/23 ⚠ (not read), 98/26 (adopted 2 Jul 2026; simple purchases now set by the ministry, "Način sprovođenja postupka i monitoring, realizacija nabavke iz člana 26 stav 1 tač. 1, 2 i 3") `f6800ece`, and a second 2026 amendment (accessibility in specifications, adopted 4 Sep 2026; it lists the law as "br. 74/19, 3/23, 11/23 i 98/26") `a5e1c9b4`.
- Drone rule: EU-based rule in force from 1 Jan 2024, replacing the 2016 national rule (Sl. list CG 11/16) `d9147289`; amended (Sl. list CG 24/23, 117/23 and 75/25 listed); the transition for drones without EU class marks extended to 11 Jan 2027 `65bb4b91`. A new Zakon o vazdušnom saobraćaju (Sl. list CG 52/26) is the base of the 2026 change `65bb4b91`.

### A4. EU, EEA or neither, and which EU rules apply
- **Neither; candidate since 2010.** "Evropski savjet dodjeljuje Crnoj Gori status kandidata" (17 Dec 2010) `f35757c5`; the SAA ("Sporazum o stabilizaciji i pridruživanju") entered into force in May 2010 `f35757c5`; accession talks began in June 2012 ("jun 2012") `f35757c5`; Montenegro got a positive interim benchmark report on the rule of law (IBAR) in June 2024 `f35757c5`.
- **Procurement chapter closed provisionally:** "Privremeno zatvoreno poglavlje 5" (June 2025) `f35757c5`. EU thresholds for 2026 to 2027 are published by the finance ministry (Wayback copy of gov.me) `7064b64d`; the law has a class for buys at or above "vrijednosnih razreda Evropske unije" `bcc09798`.
- **TED is not the main notice board.** Montenegrin notices run on the Crnogorski elektronski javni nabavki system (CEJN; the law calls it "elektronski sistem javnih nabavki (u daljem tekstu: ESJN)") `bcc09798`, `40611068`. TED holds only some EU-run and large notices for Montenegro (seen in a TED search, not saved ⚠).
- **Aviation:** under the ECAA, "Crna Gora obavezna da primjenjuje zakonodavstvo Evropske unije u oblasti sigurnosti vazduhoplovstva"; EASA working arrangement signed in Cologne, 26 Feb 2015 `fe14d6e6`. The drone rule applies EASA AMC and GM `d9147289`.
- **Energy Community:** Montenegro is a contracting party ⚠ (the saved page holds statistics only) `5fc6ea77`.

## B. The accounts, per segment
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | MUP, Uprava policije; Odjeljenje bezbjednosti (e.g. Bar) with traffic police | MUP buys | `775dd579`, `245c56e8` |
| Fire, rescue, civil protection | MUP, Direktorat za zaštitu i spašavanje; "OKC 112"; local protection and rescue services ("lokalnim službama") | MUP buys; local services ⚠ | `b0227cf4`, `9d473d99` |
| Air unit | Avio-helikopterska jedinica (aircraft for fire watch) | ⚠ | `b0227cf4` |
| Army | Vojska Crne Gore (command centre shares fire coordinates) | Yes ⚠ | `b0227cf4` |
| Prisons | Uprava za izvršenje krivičnih sankcija (UIKS), Spuž | Yes ⚠ | `55c6c5bb` |
| Customs, border, coast guard | named only in the drone rule's exclusions ("carinske", "nadzora granice", "obalne straže") | ⚠ | `d9147289` |
| Ambulance, ports, airports, forestry | Not read ⚠ | ⚠ | |
| Municipalities | opština, grad, Glavni grad (Podgorica), Prijestonica (Cetinje) | Yes | `4d55310c` |

### What counts as an account
- **Accounts now:** MUP (Uprava policije and Direktorat za zaštitu i spašavanje as one buyer) `245c56e8`, `9d473d99`.
- **Accounts to qualify:** UIKS (counter-drone need) `55c6c5bb`; the Glavni grad and coastal towns (fire, tourism) ⚠.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
1. **Need:** fire watch and traffic; the minister ("Šaranović") put the whole fleet on day and night fire watch `9d473d99`.
2. **Tender:** the MUP's procurement officer runs an open procedure on the e-procurement system: "Vrsta postupka: Otvoreni postupak", "Datum objave: 2024-12-31", "Procijenjena vrijednost nabavke: 41320 EUR", "CPV: 35613000" `245c56e8`. The 2026 package was "javni oglas" with bids open until "5. juna" `f2464c76`.
3. **What they ask for (2024):** a sub-950 g drone ("Masa: maksimalno 950 grama") with thermal camera, 40-minute flights and "GNSS pozicioniranje: GPS, GLONASS, BeiDou, GALILEO" `245c56e8`. The spec fits a DJI Mavic 3 class drone ⚠ (our reading; no make named).
4. **What they ask for (2026):** "dva drona" with a "termalnom kamerom rezolucije 640×512", "laserskim modulom", "FlightHub 2 Pro" licences, LTE support `f2464c76`.
5. **Signing and budget inside the MUP:** not on a saved page ⚠.

### Champions and where they speak (C11)
- The interior minister "Šaranović" `9d473d99`; the MUP's procurement officer "Marina Marković" `245c56e8`. No drone unit head named on a saved page ⚠.

## D. How the money flows
1. **Sources:** the state budget for the MUP ⚠ (budget lines not read).
2. **Calendar:** not read ⚠.
3. **Budget line:** not read ⚠.
4. **Grants:** Interreg VI-A IPA Croatia, Bosnia and Herzegovina, Montenegro exists (see the Croatian map) ⚠; no Montenegrin drone grant found ⚠.
5. **Free or provider-funded models:** not found ⚠.
6. **Where published:** CEJN (cejn.gov.me) ⚠ (not reachable); copies on nabavke.com (private aggregator) `245c56e8`, `4c9ef940`; news `f2464c76`.

## E. Buying routes and money bands
1. **Law:** Zakon o javnim nabavkama, Sl. list CG 74/2019 (adopted 17 Dec 2019) `bcc09798`, amended 3/23, 11/23, 98/26 and again in Sep 2026 `a5e1c9b4`, `f6800ece`.
2. **Simple purchases (čl. 26, 27):** class 1: goods, services and works "do 5.000,00 eura" a year; class 2: goods and services from 5,000 EUR to below 20,000 EUR; class 3: works from 5,000 EUR to below 40,000 EUR; the ministry sets how they are run `bcc09798`, `f6800ece`. "Naručilac ne smije da vrši podjelu predmeta nabavke kojom se izbjegava primjena ovog zakona" `bcc09798`. Below 5,000 EUR a direct deal on an invoice is allowed and need not go through CEJN (Institut alternativa, 2022 data) `40611068`.
3. **Bands above it:** public procurement from 20,000 EUR (goods, services) and 40,000 EUR (works); a class at or above the EU thresholds `bcc09798`; EU values for 2026 to 2027 from the finance ministry `7064b64d`.
4. **Utilities and defence:** defence and security buys with elements of čl. 176 are outside the law (2026 wording) `f6800ece`. Sector buyers not read ⚠.
5. **Frameworks and central purchasing:** the law allows "centralizovana javna nabavka" `bcc09798`. No drone framework found ⚠.
6. **Joint buying:** not read ⚠.
7. **Rental and drone-as-a-service:** not found ⚠.
8. **Innovation procurement:** not found ⚠.
9. **Donations:** not found ⚠.
10. **Urgency:** not read ⚠.
11. **Changes in the last 24 months:** 98/26 (Jul 2026) and the Sep 2026 amendment `f6800ece`, `a5e1c9b4`.
12. **Complaints:** not read ⚠.

## F. Permissions to fly drones and docks
1. **State drones:** the ACV rule does not apply to UAS "dok pod kontrolom i odgovornošću države obavljaju vojne, carinske ili policijske aktivnosti, aktivnosti traganja i spašavanja, protivpožarne aktivnosti, aktivnosti nadzora granice, aktivnosti obalne straže ili slične aktivnosti" `d9147289`. So police and rescue drones, and a police or fire dock, sit outside the civil rule. What rule they fly under: not found ⚠.
2. **Registration:** EU 2019/947 operator registration with the ACV (in the rule's annex) `d9147289` ⚠ (annex not read in full).
3. **Operator approval and training:** open, specific and certified categories as in the EU rule; LUC holders ⚠ (in the annex, not in the saved pages) `d9147289`.
4. **BVLOS and docks:** the rule includes the EU standard scenarios "za operacije koje se izvode van vidnog polja (BVLOS)" `d9147289`. No rule names docks ⚠.
5. **Airspace:** ACV "ODOBRAVANJE LETOVA" service seen in the site menu only ⚠.
6. **Camera and privacy:** not read ⚠.
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** ACV under the EU rule `d9147289`, `6b840f0b`.
9. **Public records:** none found ⚠.
10. **Dock permit time:** unknown ⚠.
11. **Policy on Chinese drones (DJI): none found.**
    - The MUP buys DJI's "FlightHub 2 Pro" licences (2026) `f2464c76`.
    - Its counter-drone tender is built around DJI: "Sistem mora detektovati preko 90% dronova proizvođača DJI u fazi leta" `4c9ef940`.
    - Its 2024 drone spec asks for BeiDou positioning among others `245c56e8`.
    - No law, guidance or parliament decision against Chinese drones was found ⚠. **So a DJI lead is possible in Montenegro today.**

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Laws | sluzbenilist.me | Službeni list Crne Gore | Gazette acts with status, PDF download | Free | **Forbids ClaudeBot, anthropic-ai, Claude-Web** | `/propisi/<id>/download` PDF | `bcc09798`, `65bb4b91` | Proof pages | None |
| 1 | Accounts | gov.me (MUP, finance ministry) | Government | Bodies, thresholds | Free | No answer | None | `7064b64d` (Wayback) | Universe import ⚠ | Network access ⚠ |
| 3 | Tenders | cejn.gov.me (CEJN) | Ministarstvo finansija ⚠ | All notices | Free | No answer | ⚠ | none read directly | Tender connector ⚠ | Network access ⚠ |
| 3 | Tenders | nabavke.com | Private aggregator | Copies of CEJN notices | Free (some paid ⚠) | No robots file (`404`) | None | `245c56e8`, `4c9ef940` | Lead only | None |
| 3 | Rules | ujn.gov.me | Finance ministry ⚠ | Consolidated law | Free | No answer | PDF | none | ⚠ | Network access ⚠ |
| 6 | Permission | caa.me | Agencija za civilno vazduhoplovstvo | Drone rule, EASA ties | Free | Drupal default, `Crawl-delay: 10` | PDF | `d9147289`, `6b840f0b` | Proof pages | None |
| 8 | Parliament | skupstina.me | Skupština Crne Gore | Laws, EU pages | Free | **Forbids ClaudeBot, anthropic-ai, Claude-Web** | None | `588af6cb` | Saved search ⚠ | None |
| 8 | EU | eu.me | Ministry of European Affairs ⚠ | EU chronology | Free | WordPress default | None | `f35757c5` | Proof pages | None |
| 11 | News | etv.me; cdm.me; rtnk.me; bokanews.me; rtcg.me; Google News | Media | MUP drone stories | Free | etv, rtnk allow all; cdm `403`; **bokanews and rtcg forbid ClaudeBot** (rtcg also anthropic-ai, Claude-Web) | Google News RSS | `f2464c76`, `775dd579`, `9d473d99` | Saved search; Google News | None |
| 12 | Dealers | not found ⚠ | | | | | | none | ⚠ | |
| 13 | Competitors | not found ⚠ | | | | | | none | ⚠ | |
| 14 | Job ads | not searched ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of gov.me pages | Free | not checked ⚠ | Wayback API | `7064b64d` | Fallback | None |

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Montenegrin pages (Latin script, ijekavian).

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): `ME` is not in `COUNTRY_LANGUAGE`, so Montenegro falls back to the English words, and the app sorted the saved MUP drone pages as noise (e.g. `f2464c76`, `9d473d99`). The Croatian list (`hr`) would catch dron, dronovi and "bespilotne letjelice" `775dd579`, but not "bespilotni vazduhoplov" `245c56e8`. Map `ME` to `hr` and add the vazduhoplov forms, or approve a Montenegrin list (owner).

1. **Drone:** dron, dronovi, dronova, dronove `9d473d99`, `f2464c76`; bespilotne letjelice (dronove) `775dd579`; bespilotnih letjelica `f2464c76`; "Bespilotni vazduhoplov", "UAS (dron)" `245c56e8`; sistem bespilotnih vazduhoplova `d9147289`; dron timovi `b0227cf4`.
2. **Dock:** none seen ⚠.
3. **DFR:** no phrase found ⚠.
4. **DJI as written:** "dronova proizvođača DJI" `4c9ef940`; "FlightHub 2 Pro" `f2464c76`.
5. **Competitors:** none seen ⚠.
6. **Agencies:** Ministarstvo unutrašnjih poslova, Uprava policije, Direktorat za zaštitu i spašavanje `9d473d99`; Odjeljenje bezbjednosti `775dd579`; OKC 112, Avio-helikopterska jedinica `b0227cf4`; Uprava za izvršenje krivičnih sankcija `55c6c5bb`; jedinica lokalne samouprave, Glavni grad, Prijestonica `4d55310c`.
7. **Procurement:** jednostavne nabavke, vrijednosni razredi, procijenjena vrijednost, naručilac `bcc09798`; otvoreni postupak, službenik za javne nabavke `245c56e8`; javni oglas, tenderska dokumentacija `f2464c76`; neposredni sporazum, CEJN `40611068`.
8. **Decision and budget:** not seen ⚠.
9. **Permission:** otvorena kategorija ("otvorenoj kategoriji") `6b840f0b`; LUC, van vidnog polja (BVLOS) `d9147289`.
10. **Counter-drone (keep apart, not DFR):** "sistema za detekciju i neutralizaciju dronova" `4c9ef940`.
11. **Events:** not seen ⚠.

Suggested Montenegrin list (owner to approve): drone: dron, dronovi, dronova, "bespilotna letjelica", "bespilotne letjelice", "bespilotni vazduhoplov", "bespilotnih vazduhoplova"; dock: "DJI Dock", "FlightHub" ⚠ (software, not a dock); agency: policija, "Uprava policije", "Direktorat za zaštitu i spašavanje", MUP.

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | MUP (police and rescue) | Drone fleet on fire watch with thermal imaging (Aug 2026) | ⚠ make; no dock | News quoting the minister | `9d473d99` |
   | MUP 2026 tender | Two thermal drones for 18,350 EUR; FlightHub 2 Pro licences; package above 40,000 EUR with VAT | DJI software; no dock | News (ETV) | `f2464c76` |
   | MUP 2024 tender | Sub-950 g thermal drone kit, 41,320 EUR, open procedure | Make not named; no dock | Tender copy (aggregator) | `245c56e8` |
   | Direktorat za zaštitu i spašavanje | Daily drone teams on fire prevention (2023) | ⚠; no dock | News quoting MUP | `b0227cf4` |
   | Uprava policije, Bar | Traffic drones (Jul 2026) | ⚠; no dock | News quoting police | `775dd579` |
   | MUP counter-drone (not DFR) | Detection and neutralisation set, 50,000 EUR (Dec 2022), aimed at DJI drones | Counter-drone | Tender copy | `4c9ef940` |

   **No DJI Dock or competitor dock in service at a public body was found** ⚠.
2. **DJI dealers:** not found on a saved page ⚠ (shops seen in search only).
3. **Competitors and dock networks:** none found ⚠.
4. **Bodies, events, media:** Institut alternativa (procurement watchdog) `40611068`.
5. **Parliament:** not searched ⚠.
6. **Price benchmarks:** two thermal drones 18,350 EUR (VAT not stated for this lot ⚠) `f2464c76`; 2024 drone kit estimate 41,320 EUR `245c56e8`; counter-drone set 50,000 EUR `4c9ef940`. No dock price found ⚠.
7. **Dealer channel:** the 2024 and 2026 winners were not found ⚠.

## J. Gaps and owner decisions
1. **Who won the MUP drone tenders** (2024 and 2026) `245c56e8`, `f2464c76`: the winner is likely a DJI dealer and the way in for a dock. CEJN did not answer from this laptop; check by hand.
2. **gov.me, cejn.gov.me and ujn.gov.me do not answer** from this laptop or Firecrawl: owner to check from another network, or paste pages.
3. **The state-drone rule:** the ACV rule excludes police, SAR and firefighting drones; ask the MUP which rule they fly under.
4. **Word list:** map `ME` to `hr` plus "bespilotni vazduhoplov" forms, or approve a Montenegrin list (block H).
5. **Gaps (not reached):** the number of local units, Uprava policije's structure (centri bezbjednosti), customs, border police and coast guard drones, UIKS, budget calendar and lines, complaints body, DJI dealers, parliament questions, privacy rules, job ads.
6. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `ec99352b` RTCG story on traffic drones: the saved text is an ad-block notice and the site menu, no story.
- Every other ME page's text was checked against its address: no mismatch found.

## Full page ids
Every id in this file, in full (sorted):
```
245c56e8-e993-46d4-8923-5c649dd62052 40611068-60c5-4659-8882-2a01757e704e
4c9ef940-544e-40cb-a56d-daf91cc4689c 4d55310c-8163-487a-8cf9-52b7854c37e0
55c6c5bb-0c30-40d4-b1c6-e7d7ed763596 588af6cb-7e39-401a-acd0-34031f514c4c
5fc6ea77-d176-43a0-b896-2f086786b397 65bb4b91-edf7-4d62-92c9-4ba5b0f1d05b
6b840f0b-0fde-4468-aa00-d4e7ab9b322d 7064b64d-7d1e-4908-aae8-ebb12fd0971c
775dd579-9410-4a2c-88c7-55210ec44971 9d473d99-7a56-496c-a032-ff98a45b22c7
a5e1c9b4-548b-4b79-80a5-c08b5c9dc59a b0227cf4-7f6e-41a6-aa00-f9b3b36890ff
bcc09798-9005-4acd-9269-3100c190b2d2 d9147289-397a-4759-9ebc-9a84bdc8e7b3
f2464c76-d078-4c2c-826e-1c3c95fb9720 f35757c5-9beb-4e60-915f-626557db755a
f6800ece-51f8-4a75-925b-6e3e0fc73d74 fe14d6e6-ae33-4674-95f2-0a98eb1e1988
ec99352b-e2bf-4e92-bb79-2f24045c1576
```
