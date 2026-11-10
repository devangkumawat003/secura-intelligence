# Malta: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show MT <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage (the law PDFs print margin notes inside the text).

Amounts are EUR. The procurement regulations count values "net of VAT" `8f25d9c2`. Every gov.mt site (police, Transport Malta, Department of Contracts, Home Affairs, parliament) answers plain fetches with a Cloudflare block page (HTTP `403`). Those pages were saved through the app's own Firecrawl fallback in `sweep.sh save`, or from Wayback copies; nothing was done against the block page itself.

## Summary
- **No public-safety dock found in Malta, DJI or competitor.** No saved page shows a dock, drone-in-a-box or dock-only aircraft at a Maltese public body. The only dock lead is a Maltese firm, Ataria, which says in a search snippet that it combines "a DJI Dock 3 automated drone" with a fish-farm patrol service ⚠ (its page saved as an empty JavaScript shell). Confidence that no public-safety dock exists today: medium ⚠ (parliament not read).
- **Police: two tethered drones and a surveillance van, EU funded, awarded 2025.** "CT3021/2025 - Procurement Of Two Tethered Unmanned Aircraft System (UAS) Including One Surveillance Van for The Malta Police Force", "Awarded to: E.J. BUSUTTIL LIMITED", "Awarded value: 603744.20 EUR" `30792f67`; "EU funding: Yes" `7df42696`. The funds briefing lists it at "€674,100 (excl. VAT)" in the 2021 to 2027 period `0a9037d2`. Tethered, so not a dock. The slide's picture is labelled "DJI Inspire 3" `0a9037d2` (a picture caption, not proof of the brand bought ⚠).
- **The police already own a drone:** the 2023 police magazine speaks of "remarkable investments, including an Unmanned Aerial Vehicle (UAV)" `ecb810af`. A volunteer-led "Drone SAR Project" works with the police 3D unit `32df9d76`.
- **Biggest drone contract: medical delivery, not public safety.** The Health ministry framework "CT2021/2026" for "Transportation Services by Drone" was estimated at 998400 EUR `7ed4aa85`; a consortium of "Seasus, Ataria ( www.ataria.mt) and ADLC" says it won and plans to launch "in Q1 2027" `ab260fbf` (winner's own post).
- **Chinese-drone policy line: none found** ⚠. No Maltese law, circular or parliamentary answer on DJI or Chinese drones was reached.
- **Recommendation: three national accounts on watch (Malta Police Force, Civil Protection Department, Armed Forces of Malta), no DJI dock lead today.** All buy through the Department of Contracts or its Sectoral Procurement Directorate `8f25d9c2`, `fedb247e`. Watch TED and eTenders for CPV 35613000 `7df42696` and Google News; Ataria is the one local dock operator to keep an eye on ⚠.

## A. Country basics
1. **Languages:** laws are saved in English `8f25d9c2`, `a2e31c07`; Maltese versions exist ⚠ (not saved). The CPD promises information "in both Maltese and English" `63b80177`; Maltese news uses "drone" and "Protezzjoni Ċivili" `fef0487a`. Language law not saved ⚠.
2. **Levels of government:**
   - State: departments, agencies and authorities are contracting authorities in the schedules of S.L. 601.03 `8f25d9c2`.
   - Regions: "There shall be six regions as established in the ... Eleventh Schedule" (Cap. 363, art. 37A, added 2011) `87d86266`.
   - Local Councils: own procurement under "the Local Government Procurement" regulations, S.L. 363.186 `87d86266`; S.L. 601.03 says "Councils shall follow the regulations made under the Local Government Act" `8f25d9c2`. Count: 68 ⚠ (not counted from the Second Schedule).
   - Gozo: "Ministry for Gozo/Permanent Secretary's Office" is its own buyer `8f25d9c2`.
3. **Reforms:** Local Government Act heavily amended by Act XIV of 2019 `87d86266`; procurement regulations amended up to "Legal Notices 361 of 2024, 47 and 110 of 2025" `8f25d9c2`; new EU thresholds "as of 01 January 2026" `fedb247e`.
4. **EU member.** S.L. 601.03 transposes "Directive 2014/24/EU" `8f25d9c2`; drone rules are the EU ones, "Commission Implementing Regulation (EU)2019/947" `a4b4908d`.

## B. The accounts, per segment
| Segment | Body | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | Malta Police Force; buyer name "Police Department" | Yes (Schedules 1 and 16) | `8f25d9c2`, `7df42696` |
| Fire, rescue, civil protection | Civil Protection Department, with "a fleet of over one hundred fire and rescue appliances and five firefighting and rescue vessels" | Yes | `63b80177`, `a2e31c07` |
| Military, coast guard, sea SAR | Armed Forces of Malta | Yes | `8f25d9c2` |
| Customs | Customs Department | Yes | `8f25d9c2` |
| Prisons | Correctional Services Agency | Yes | `8f25d9c2` |
| Ambulance, EMS | Mater Dei Hospital (Ministry for Health) | Yes | `8f25d9c2` |
| Volunteer SAR | Malta Rescue Corps and Emergency Fire & Rescue Unit (Drone SAR Project) | NGO, grant funded | `32df9d76` |
| Transport, airport | Transport Malta (TM-CAD); Malta International Airport ⚠ | TM yes ⚠ | `a4b4908d` |
| Environment | Environment and Resources Authority | Yes | `8f25d9c2` |
| Municipalities | Local Councils, six Regional Councils | Yes, own rules | `87d86266` |

## C. The buying hierarchy: how a drone gets asked for, approved and bought
1. **Who runs the tender depends on value:** below the threshold a department runs a "departmental call for tenders"; at or above it the Department of Contracts runs it `8f25d9c2`. For Schedule 16 bodies (police, CPD, AFM, customs, prisons) the Sectoral Procurement Directorate runs open or restricted calls "Above € 10,000 till € 750,000" `fedb247e`, `8f25d9c2`.
2. **Real example:** the police tethered UAS was "Published on behalf of:Police Department" by the Department of Contracts, "EU funding: Yes" `7df42696`; it sits in the police list of 2021 to 2027 fund projects `0a9037d2`. Who wrote the case: ⚠.
3. **Signing:** the "Head of the Contracting Authority" may give a direct contract up to 5,000 EUR; delegation to a "senior official" is capped at "(€5,000) during a period of one calendar year" `8f25d9c2`. Above 10,000 EUR a direct order needs "the prior written approval of the Minister" `8f25d9c2`.
4. **CPD** is "a department of Government headed by the Director General" `a2e31c07`; DG in 2021: "Emmanuel Psaila" `fef0487a`. Current DG ⚠.
5. **Champions:** not named ⚠. Political owner of police, CPD and AFM: the Home Affairs minister, "Byron Camilleri" in 2021 `8c5bf335`; current minister ⚠.

## D. How the money flows
1. State bodies are paid from the national budget ⚠ (budget not saved). Local Councils: Part VI "Finance" of Cap. 363 `87d86266`.
2. **EU funds are the drone money so far:** the police tethered UAS shows "EU funding: Yes" `7df42696` and appears in a "BMVI & ISF" information session `0a9037d2`. The volunteer Drone SAR Project was paid by the "Voluntary Organisations Project Scheme (VOPS)" `32df9d76`.
3. Budget calendar, grants, provider-funded models: ⚠.

## E. Buying routes and money bands
- **Law:** Public Procurement Regulations, S.L. 601.03 (Legal Notice 352 of 2016, as amended) `8f25d9c2`. Local Councils: S.L. 363.186 `87d86266` (text ⚠).
- **Bands** (S.L. 601.03, Part III) `8f25d9c2`:
  - Up to 5,000 EUR: "a minimum of three (3) quotations", publication on the platform, or "a direct contract at the discretion of the Head of the Contracting Authority".
  - Quotations above 5,000 EUR must go on the e-procurement platform.
  - 10,000 EUR up to the departmental limit: "a departmental call for tenders".
- **Thresholds from 1 Jan 2026** (all "Excluding VAT") `fedb247e`: departmental procurement "Less than €140,000 excl. VAT"; central bodies "From €140,000 Previously was € 143,000"; Local Councils "From € 216,000 Previously was € 221,000"; works "From € 5,404,000"; utilities "Less than €432,000 excl. VAT". The consolidated S.L. 601.03 still prints the old 143,000 EUR `8f25d9c2`.
- **Central purchasing bodies:** "Department of Contracts" and "Malta Information Technology Agency (MITA)" `8f25d9c2`.
- **Market consultation:** "contracting authorities may conduct market consultations" before a procedure `8f25d9c2`.
- **Complaints:** the "Public Contracts Review Board" `8f25d9c2`.
- **Frameworks:** the Health drone transport framework `7ed4aa85`; no public-safety drone framework ⚠. Rental, donations, drone-as-a-service: ⚠.

## F. Permissions to fly drones and docks
1. **Regulator:** Transport Malta, "TM-CAD" on its drone page `a4b4908d`; its drone pages cover "Light UAS Operator Certificate (LUC)", "Geographical Zones" and "Remote Identification" `65ff2044`.
2. **Specific category:** "you, as drone operator, need an operational authorisation from the National Aviation Authority" unless a standard scenario applies `a4b4908d`.
3. **Every flight is filed:** requests go "online at tmcad.idronect.com"; low-risk flights "do not exceed the maximum altitude of 60m" and are approved automatically `a4b4908d`. Insurance is compulsory because of the airspace, "all of it being controlled" `a4b4908d`.
4. **Police enforce:** "Law Enforcement Officers may conduct checks" on registration and flights `a4b4908d`.
5. **State aircraft:** whether police, CPD or AFM drones are exempt: not found ⚠. BVLOS and dock rules, privacy (IDPC): ⚠.
6. **Chinese drones:** no policy found ⚠.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). All gov.mt hosts answer even robots.txt with the Cloudflare `403` page.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Law | legislation.mt | Government of Malta | Consolidated laws as PDF | Free | Blocks only `Sogou web spider` | PDF per law (`/eli/.../eng/pdf`) | `8f25d9c2` | Proof pages | None |
| 2 | Tenders | etenders.gov.mt | Department of Contracts | CfT workspaces, awards | Free (view) | robots.txt answers an HTML page (no file) | None | `7df42696` | Tender connector ⚠ | None |
| 3 | Tenders (EU) | TED | EU Publications Office | Notices above the EU thresholds | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `30792f67`, `7ed4aa85` | Tender connector | None |
| 4 | Rules, thresholds | contracts.gov.mt | Department of Contracts | Policy notes, circulars | Free | `403` (Cloudflare) | PDF | `fedb247e` | Firecrawl save | None |
| 5 | Agency pages | pulizija.gov.mt, homeaffairs.gov.mt | Police, Home Affairs | Projects, magazine, CPD | Free | `403` (Cloudflare) | PDF | `32df9d76`, `ecb810af`, `63b80177` | Firecrawl save; yearly | None |
| 6 | Flight rules | transport.gov.mt | Transport Malta | Drone rules, news | Free | `403` (Cloudflare) | None | `a4b4908d` | Firecrawl save | None |
| 7 | EU funds | fondi.eu | Funds and Programmes Division ⚠ | Fund briefings | Free | No robots file (`404`) | PDF | `0a9037d2` | Proof pages | None |
| 8 | Parliament | parlament.mt, pqs.parlament.mt | House of Representatives | PQs, papers laid | Free | `403` (Cloudflare) | ⚠ | none | Manual | ⚠ |
| 9 | Media | timesofmalta.com | Times of Malta | News | Free | Allows all; blocks search, login, archive search | Google News | `8c5bf335` | Saved search | None |
| 10 | Media | lovinmalta.com | Lovin Malta | News | Free | **Forbids ClaudeBot, Claude-Web and anthropic-ai** (`Disallow: /`) | Google News | `701e6303` | Saved search | None |
| 11 | Media (Maltese) | one.com.mt | ONE | News | Free | `403` (Cloudflare challenge) | Google News | `fef0487a` | Saved search | None |
| 12 | Media | maltatoday.com.mt, independent.com.mt; newsbook.com.mt, tvmnews.mt | Press | News | Free | `403`; no answer | Google News | none | Manual or Wayback | None |
| 13 | Dealers | dickens.com.mt | Dickens | DJI catalogue, prices | Free | Allows all except account and sign-in | None | `e5e03a72` | Lead only | None |
| 14 | Operators | ataria.mt, seasus.com | Ataria, Seasus | Use cases, news | Free | Allow all | None | `ab260fbf` | Lead only | None |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | No robots file (`404`) | Wayback API | `37c6226f` | Fallback in the collectors | None |

Families not covered: budgets, local council minutes, training bodies, events, job ads, privacy oversight ⚠.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** English for law, tenders and most news; Maltese in some news.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): `MT` is not in `COUNTRY_LANGUAGE`, so Malta falls back to the English list (drone, drones, UAV, UAS, unmanned aircraft; police, fire department...). That fits the tenders and English news. There is no Maltese (`mt`) list.

1. **Drone:** drone, drones `32df9d76`; "Unmanned Aerial Vehicles (UAV)", "Unmanned Aircraft System (UAS)", "Tethered Unmanned Aircraft System" `28095a75`, `30792f67`; "underwater drone", "remote operative vehicle" `8c5bf335`; in Maltese text: drone, drones, "drone van" `fef0487a`; "dron" ⚠ (headline only).
2. **Dock:** none seen on a Maltese public page ⚠; "DJI Dock 3" only in the Ataria snippet ⚠.
3. **Agencies:** "Police Department" `7df42696`; "Civil Protection Department" `63b80177`; in Maltese: "Protezzjoni Ċivili" `fef0487a`; "PULIZIJA" `0a9037d2`.
4. **Procurement:** "departmental call for tenders", "call for quotations", "direct contract", "Departmental Contracts Committee", "Public Contracts Review Board" `8f25d9c2`; "Sectoral Procurement Directorate" `fedb247e`; the CPV code "35613000-Unmanned aerial vehicles" `7df42696`.
5. **Permission:** "operational authorisation", "Light UAS operator certificate (LUC)" `a4b4908d`.
6. **Counter-drone (keep apart):** "Counter-Unmanned Aircraft System (C-UAS)" `8b4904cf`.

Suggested change: add `MT: "en"` to make the fallback explicit, and "tethered" next to the English drone words; a Maltese list only if the owner wants Maltese news.

## I. Market context
1. **Users:**
   - Police: tethered UAS plus van, 2025 `30792f67`; one UAV by 2023 `ecb810af`; a drone flown "over the man's Xewkija field" in a Gozo drugs case `701e6303` (weak source).
   - CPD: an underwater drone, "part of a €105,000 investment in new equipment" `8c5bf335`. No aerial CPD drone on a saved page ⚠.
   - AFM: "an IAI Heron system has been assembled and partially tested" (2021) `94078330` (weak source); counter-drone training "Counter-Unmanned Aircraft System (C-UAS)" `8b4904cf`.
   - Volunteers: Drone SAR Project "Led by the Malta Rescue Corps (MRC)" `32df9d76`.
2. **DJI dealer:** Dickens, "Authorised DJI distributor", Matrice 400 combo at "€12,924.00incl. VAT" `e5e03a72`; it won the University of Malta UAV tender, "Awarded value: 357184.76 EUR" `28095a75`.
3. **Other winners:** E.J. Busuttil (police tethered UAS) `30792f67`; "Joseph Cachia and Son Limited", "Awarded value: 178000 EUR" (Sintegram remote capture, 2023) `86be2e20`. Brands ⚠.
4. **Competitors and dock networks:** none found ⚠. Ataria (Gozo) runs an "ADaaS Platform" `ab260fbf` and a DJI Dock 3 service ⚠ (snippet only).
5. **Prices** (VAT basis on TED not stated ⚠): police tethered UAS plus van 603744.20 EUR `30792f67`; UoM UAVs 357184.76 EUR `28095a75`; health drone framework estimate 998400 EUR `7ed4aa85`.

## J. Gaps and owner decisions
1. **Approve the recommendation:** three national accounts (Malta Police Force, CPD, AFM) on Google News and TED watch; no DJI dock lead today.
2. **Approve the word list** in H: keep English, add `MT: "en"` and "tethered"; decide whether a small Maltese list is worth it.
3. **gov.mt behind Cloudflare:** parliament (PQs) is the main hole. Decide: Firecrawl saves page by page, or paste PQ answers by hand.
4. **Ataria:** its site is a JavaScript app; a person should check whether its DJI Dock 3 work touches any public body ⚠.
5. **Gaps (not reached):** police drone unit name and brand; state aircraft rules; budget lines; AFM, customs and prisons drone buys; the Local Council count; any line on Chinese drones.
6. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `1561deed` Times of Malta, police drone demo 2014: login and comments shell, no article body.
- `b40fa796` ataria.mt use cases: JavaScript shell, 211 characters.
- `9a1684be` eTenders workspace for CT2021/2026: title only.
- `dff209bf`, `681e5433`, `1ffff18c`, `3b45d069`, `5ce2b45a` TED notices 2017, 2021 and 2023: title, buyer and CPV only.
- `d083b863` TED contract notice for the police tethered UAS (2025): the award notice `30792f67` is cited.
- `293a00bf`, `2bf7a5ca`, `15733afe`, `893c215e`, `41695268` news leads read but not needed above (AFM drone strategy paper 2016, fisheries drones, health drone trials, Transport Malta reminder).

## Full page ids
Every id cited above, in full (sorted):
```
0a9037d2-975a-46b3-bf18-5aab151b8429 1561deed-1afd-4250-b553-d193249deef4
15733afe-181b-41d9-a8d9-82658a7a6175 1ffff18c-5b33-4c23-8ea6-d2024c797dbb
28095a75-9378-4210-9fa4-76f432427daa 293a00bf-f7c6-45f9-919e-d57973b60e91
2bf7a5ca-3832-4bfb-ac96-4b8806e08ca7 30792f67-2cd3-4c3e-aad7-91c41614fc0d
32df9d76-2e34-465b-8957-88e4a8f73667 37c6226f-a738-476b-b980-293441e2ffff
3b45d069-ead9-418b-9373-276923b4a6be 41695268-1462-4f6d-b5c1-5697acc2cc8d
5ce2b45a-792f-4598-b40e-216bb6a21190 63b80177-61b5-4204-9cc4-2bb886d69213
65ff2044-ecaa-4113-891e-3a9a71fd85d5 681e5433-7b03-40ca-8a05-b5c797349738
701e6303-6338-4c37-85e8-1a1cde8a6954 7df42696-a868-4dd1-b241-82076c13072a
7ed4aa85-489f-4010-b59e-4f6d64cab2a4 86be2e20-60c8-4b8e-b8e7-2bf284553fad
87d86266-4e5f-45a8-83e4-0480ca984d67 893c215e-59ac-4b0b-a41f-315870cd8075
8b4904cf-d12d-464b-99ce-4b7fae3efc9e 8c5bf335-865d-412e-a932-7b96141f64ab
8f25d9c2-4c20-44a1-b6b2-d433091ba0d3 94078330-0e54-4da9-b28d-c810a3393c52
9a1684be-6ffa-46a0-b59e-8abec5ffe7a8 a2e31c07-8e7c-47ca-8803-ae4ec078203f
a4b4908d-33c2-4bf1-9bcb-ba3c3841218f ab260fbf-8ae0-4fae-92a2-03341d516002
b40fa796-b460-4e8e-9aa0-5e07b256d0ff d083b863-18e2-4c93-b77f-0520978bbda9
dff209bf-3892-4bf6-a67e-02af4ad6a5ca
e5e03a72-dff4-4026-957e-ae18b6204450 ecb810af-c997-4016-ba39-aa4d3479500a
fedb247e-2f1b-4898-ae91-8fc3c00633a2 fef0487a-1c49-4969-94aa-68329ac4614e
```
