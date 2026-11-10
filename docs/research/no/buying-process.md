# How a Norwegian public-safety body buys a drone or a dock (process map)

Norway · 3 Nov 2026, merged on 5 Nov 2026 with the deep research on buying routes · Every line cites a page saved in the app. The ids are `source_item` ids (first 8 characters); open one with `./scripts/research/sweep.sh show NO <full id>`. Lines marked ⚠ still need a check against a second source or the full document. Money is NOK excluding VAT. Saved searches: `procurement-law` (Research NO · Procurement law and thresholds (lovdata, DFØ)), `buying-process` (Research NO · How Norwegian agencies buy (roles, steps, central buyers)) and `buying-routes` (Research NO · Every way a Norwegian public body can buy (procedures, frameworks, rental, innovation)). The money bands are also in `thresholds.json` for the check agent. How to watch each route: `buying-tracks.md` (same route numbers).

Abbreviations: LOA = anskaffelsesloven, FOA = anskaffelsesforskriften, FOSA = forskrift om forsvars- og sikkerhetsanskaffelser, IKS = interkommunalt selskap, DPS = dynamic purchasing system (dynamisk innkjøpsordning).

Main saved law texts: LOA `b0e6d3d7`, FOA `261790a1`, forsyningsforskriften `2930ad50`, FOSA `8280bd50`, klagenemndsforskriften `5d076cd8`, offentleglova `4b2ede2a`, kommuneloven `6c4fabb9`, bestemmelser om økonomistyring i staten `ebdfee4c`.

## The organisations in one picture

```
STATE (rules, money, central buyers)
  Stortinget ── votes the state budget          Ministries ── send each agency its tildelingsbrev (allocation letter)
  Nærings- og fiskeridepartementet ── procurement law and thresholds (DFØ guides, runs Doffin)
  Samferdselsdepartementet / Luftfartstilsynet ── state drone rule (in force 15 Jul 2026)
  Justis- og beredskapsdepartementet ── Politiet (POD + 12 districts + special units), HRS, DSB, Sivilforsvaret
  Politiets fellestjenester (PFT) ── central purchasing body: NOK 300M police drone framework (2025)
  Forsvarsmateriell ── buys for Forsvaret (incl. Kystvakten, Heimevernet, military police); Forsvaret also has its own drone DPS (route 4)
  Sykehusinnkjøp HF ── buys for all hospital trusts
  DFØ / Statens innkjøpssenter ── common state agreements, obligatory for civil state bodies unless opted out; no drone agreement
          │
MUNICIPALITY (decides and pays for fire and rescue)
  Kommunestyre ── økonomiplan + årsbudsjett, delegeringsreglement
  Formannskap ── prepares budget, decides delegated matters
  Kommunedirektør ── runs procurement within the budget
  Purchasing partnership / host municipality ── tenders and frameworks for member municipalities (route 3)
  Brannsjef ── leads the fire service (often daglig leder of an IKS)
          │
INTER-MUNICIPAL FIRE SERVICE (IKS)
  Representantskap (owner municipalities) ── adopts budget, økonomiplan, investeringsplan
  Styre ── proposes budget          Daglig leder / brann- og redningssjef ── spends within the budget
          │
FLIGHT AND COORDINATION
  Luftfartstilsynet ── declaration or operating permit   Lufttrafikktjeneste (Avinor etc.) ── 5 km airport zone
  HRS ── permission to fly in search-and-rescue areas    Innsatsleder ── permission in other incident areas
```

## The money bands (in force 3 Nov 2026, NOK excl. VAT)

| Band | Amount | What the buyer must do | Where it is published | Law and article | In force | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Outside the rules | under 500,000 | Nothing from procurement law; neither the basic principles nor other rules apply. Other rules still apply (impartiality, the state's financial rules), and **most municipalities' own purchasing rules still ask for three written quotes from 100,000** (Kristiansund `6e4babb9`, Lindesnes `5779f7fa`, Senja `7c34d03e`; corrected 5 Nov 2026) | Nowhere | LOA § 2 (1st para); FOA § 1-1 | 1 Jul 2026 (lov 6 Mar 2026 nr. 8; forskrift 14 Apr 2026 nr. 617). Before: 100,000 | LOA `b0e6d3d7`, FOA `261790a1`, DFØ `1f534ca1`, NFD press release `5b8f664d` |
| Part I only | 500,000 to 1.3M | Basic principles (LOA § 4) and Part I. No own procedure rules. Keep a protocol of the main facts (FOA § 7-1 (3)) | No duty to publish | FOA § 5-1, § 7-1 | 1 Jul 2026 (lower edge) | DFØ `42df45d4`, FOA `261790a1` |
| National threshold (Part II) | 1.3M up to the EEA threshold | Open or restricted competition (FOA § 8-3); notice in Doffin (FOA § 8-17) | Doffin | FOA § 5-1 (2) a, § 8-3, § 8-17 | ⚠ date the 1.3M figure took effect not found. DFØ says "I dag er den nasjonale kunngjøringsplikten i anskaffelsesforskriften 1,3 millioner kroner" | FOA `261790a1`, DFØ `1f534ca1`, DFØ `42df45d4` |
| EEA threshold, state bodies (Part III) | 1.63M and above | EU procedures (FOA § 13-1); notice in Doffin, which forwards it to TED (§ 21-1) | Doffin + TED | FOA § 5-3 (1) a | 21 Apr 2026 (forskrift 21 Apr 2026 nr. 623). 2024–2025: 1.49M | FOA `261790a1`, amending rule `54a419d0`, NFD `cb249291`, NFD 2024 `1eb5f84b` |
| EEA threshold, other buyers (municipalities, IKS, hospital trusts) | 2.5M and above | Same as above | Doffin + TED | FOA § 5-3 (1) b | 21 Apr 2026. 2024–2025: 2.3M | same |
| Utilities (airports, ports, energy) | Part I from 500,000; Part II from 5M (goods and services) | Utilities procedures; Doffin + TED from 5M; qualification schemes allowed (forsyningsforskriften ch. 13, route 4) | Doffin + TED | Forsyningsforskriften § 1-1 (e: "havner og lufthavner"), § 1-7, § 5-2 (1) a | 500,000: 1 Jul 2026; 5M: 21 Apr 2026 (2024–2025: 4.6M) | `2930ad50`, `54a419d0`, `cb249291`, `1eb5f84b`, DFØ `42df45d4` |
| Defence and security (FOSA) | Part I from 500,000; Part II above 5M (goods and services) | Restricted or negotiated procedures (§ 5-1); protocol from 500,000 (§ 3-11) | Doffin + TED above 5M | FOSA § 2-1, § 2-2, § 3-11 | 5M: 21 Apr 2026; 500,000: 25 Jul 2026 (forskrift 23 Jun 2026 nr. 1254) | FOSA `8280bd50`, `54a419d0`, DFØ `42df45d4` |
| Defence sector internal rules (RAF) | from 300,000 | Internal purchasing rules for the defence sector; part III covers buys exempt under EEA article 123 or 36. Forsvaret uses the DFØ common agreements "så langt det er mulig og hensiktsmessig" (pkt. 4-11) | — | RAF (internal rule, not law) | 1 Jan 2026 | `d48736c6` |

Notes on the bands:
- **Value is the whole contract,** options included, excl. VAT (FOA § 5-4 (1)) `261790a1`. A contract with a stated total counts in full; a service contract without a total counts as at most 48 months of payments, open-ended leasing as monthly × 48 (FOA § 5-4 (10), (12)) `261790a1` (corrected 5 Nov 2026). For a framework or a dynamic purchasing system: the maximum value of all contracts expected over its life (§ 5-4 (5)). Splitting a contract to avoid the rules is banned (§ 5-4 (4)).
- **Public access.** Public bodies follow offentleglova for access to procurement papers; bodies outside offentleglova must give access to goods and services contracts of at least NOK 11.6M (FOA § 7-3) `261790a1`.
- **FOSA scope.** FOSA covers "forsvarsmateriell" (made for military use) and "gradert materiell" (material for security purposes that holds or needs classified information) (FOSA § 1-3, § 4-1 f and h) `8280bd50`. A plain police or fire drone is not defence material. The PFT police drone framework was run under the ordinary rules: its TED notice gives "Legal basis: Directive 2014/24/EU" `f6c80c10`. Forsvarsmateriell says some of its buys are exempt (war material, material essential for defence) and some are classified and not published `3ee71fba`.
- **Rental and leasing are goods contracts.** "varekontrakt: kontrakt om kjøp, avbetalingskjøp, leasing eller leie, med eller uten rett til kjøp, av varer" (FOA § 4-1 b) `261790a1`. So renting a drone or a dock falls under the same bands as buying one.
- **Who is bound.** State, county and municipal bodies, bodies governed by public law, and groups of them (LOA § 2) `b0e6d3d7`. An IKS fire service is one of these and buys in its own name (see route 5).
- **Basic principles** (competition, equal treatment, predictability, verifiability, proportionality) still apply from 500,000 (LOA § 4). Their repeal is passed but "i kraft fra den tid Kongen bestemmer" `b0e6d3d7`. So they are in force today.
- **New since 1 Jul 2026:** LOA § 5d lets any buyer set security and preparedness requirements "i alle ledd av en anskaffelsesprosess" `b0e6d3d7`. LOA § 5o names "konkurranse med forhandling, innovasjonspartnerskap eller konkurransepreget dialog" as ways to buy innovation `b0e6d3d7`. Both are in force (lov 6 Mar 2026 nr. 8, i kraft 1 Jul 2026) `b0e6d3d7`.

### What changed in the last 24 months, and what is only proposed
- **In force 21 Apr 2026:** new EEA thresholds for 2026–2027 (1.63M state, 2.5M others, 5M utilities and FOSA, 62.9M works). Fixed by NFD on 21 Apr 2026 ("Forskriften trer i kraft 21. april 2026") `cb249291`, `54a419d0`.
- **In force 1 Jul 2026:** the law change (Prop. 147 L (2024–2025), Innst. 38 L (2025–2026), passed 5 Feb 2026; lov 6 Mar 2026 nr. 8). The floor rose from 100,000 to 500,000; the government had proposed 300,000 and Stortinget raised it. Social rules moved into the law (§§ 5a–5p), with a new duty to have a published procurement strategy (§ 5a) and a new section on security and preparedness (§ 5d) `1f534ca1`, `5e5a1663`, `5b8f664d`.
- **Not in force:** repeal of the basic principles in LOA § 4. Lovdata: "Oppheves ved lov 6 mars 2026 nr. 8 (i kraft fra den tid Kongen bestemmer)" `b0e6d3d7`. It waits for new simplified national rules below the EEA thresholds (NOU 2023: 26 part 3 `536d9888`; NFD: "Opphevingen av § 4 … vil først tre i kraft når nytt, nasjonalt anskaffelsesregelverk er på plass" `5b8f664d`).
- **Only signalled:** that the national notice duty for goods and services will later match the EEA thresholds, and a 3M national notice duty for works (Prop. 147 L point 5.4, as reported by DFØ `1f534ca1`). ⚠ No draft regulation found.
- **EU level:** NFD consults (deadline 2 Dec 2026) on the Commission's proposal for a new procurement regulation, COM(2026) 590 of 9 Sep 2026 `77decc82`.

## Every way to buy

Twelve routes, numbered as in `buying-tracks.md`. Each says when it applies, who decides, the public trail, real examples and whether it is in force.

### 1. Below NOK 500,000: outside procurement law

**When it applies.** LOA § 2: the law applies to contracts "med en anslått verdi som er lik eller overstiger 500 000 kroner eksklusive merverdiavgift" `b0e6d3d7`. In force 1 Jul 2026; before that the floor was 100,000 (DFØ: "fra 1. juli 2026 hevet fra 100 000 til 500 000 kroner") `e9e65130`.

**What still applies.**
- Administrative law: "Forvaltningsloven og kravet om forsvarlig saksbehandling gjelder imidlertid … Reglene om habilitet skal ivaretas for alle anskaffelser" (DFØ) `f1a97aa1`. DFØ adds that "god forretningsskikk, internkontroll og etterprøvbarhet gjelder fortsatt" and that a buyer must be able to document the buy was done properly `e9e65130`.
- **State bodies:** økonomireglementet. Every order must be confirmed by someone with budget authority ("Bestilling av varer og tjenester skal bekreftes av ansatt som har budsjettdisponeringsmyndighet", point 5.3.3) `ebdfee4c`. Civil state bodies must also use DFØ's common agreements unless they opted out ("fravalg") (footnote to 5.3.2) `ebdfee4c`.
- **Municipalities and county councils:** the council must adopt "regler for økonomiforvaltningen (økonomireglement)" (kommuneloven § 14-2 d) `6c4fabb9`. Most also have an innkjøpsreglement.
- DFØ suggests using the room below 500,000 for pilots: "en pilot, et proof of concept, en demonstrator eller en avgrenset utprøving", and direct buys from start-ups `e9e65130`.

**Real internal rules (all saved; all still written for the old 100,000 floor):**
- Kristiansund kommune innkjøpsreglement (dated 06.04.2021): "Alle anskaffelser fra 5000 kroner skal dokumenteres"; "Ved anskaffelser fra 100 000 til 500 000 kroner skal det forespørres minst tre skriftlige tilbud fra tre ulike leverandører"; over 500,000 the purchasing service must be contacted first; over 1,300,000 notice on Doffin through Mercell `6e4babb9`. Kristiansund is also host municipality for a purchasing partnership (Hustadvika takes part) `73af91d7`.
- Lindesnes kommune: under 100,000 "helt unntatt"; from 100,000 to 1.3M "Et tilstrekkelig antall tilbydere (minimum tre) skal forespørres"; requests "primært … via EU-Supply"; protocol and all bids archived `5779f7fa`.
- Senja kommune: "under kr 1 300 000 (det må sendes tilbudsforespørsel til minst tre leverandører)"; a protocol for buys between 100,000 and 1,300,000 `7c34d03e`. It still names 2,200,000 as the EEA threshold, which is out of date (today 2.5M, FOA § 5-3 (1) b `261790a1`).
- So yes: municipalities set their own limits and they are often stricter than the law. ⚠ I found no municipal or IKS rule already rewritten for the 500,000 floor. Many rules on the web are older than 1 Jul 2026, so each buyer's current rule has to be read before assuming "no rules below 500,000".

**Gifts and sponsored kit below the line** (see route 9): Moss kommune sends gifts over 100,000 to the formannskap `f0b85c10`.

**Who decides.** Whoever has purchasing or budget authority under the delegation rules: in Lindesnes "alle ansatte i kommunen med myndighet til å foreta innkjøp" `5779f7fa`; in the state, the holder of budsjettdisponeringsmyndighet `ebdfee4c`.

**Public trail.** No notice. What exists: the order, the invoice and, where the internal rule requires it, a protocol filed in the archive (Lindesnes: "registreres og arkiveres i kommunens sak- og arkivsystem") `5779f7fa`. Those papers are public records under offentleglova (see route 12), so they can show up in a public journal.

**Real example.** Ofoten Brann IKS crowdfunded a drone with a NOK 150,000 limit "til innkjøp og opplæring av mannskapene" (closed 18 Jul 2020, 9,500 raised; the money goes to "OFOTEN INTERKOMMUNALE BRANN OG REDNINGSVESEN IKS") `dfa4b599`. Small drone buys like this sit well under 500,000.

**In force:** yes.

---

### 2. Part I (500,000 to 1.3M) and the procedures above it

#### 2a. Part I only: 500,000 up to 1.3M

- **When it applies.** Part I applies to every buy under the regulation (FOA § 5-1 (1)); Part II starts at "minst 1,3 millioner kroner" (§ 5-1 (2) a) `261790a1`. DFØ: between 500,000 and 1.3M a buy "kan gjennomføres uten å følge detaljerte prosedyreregler" `f1a97aa1`.
- **Duties:** keep documentation for important decisions and record "Vesentlige forhold … i en protokoll" (FOA § 7-1 (1) and (3)) `261790a1`. DFØ: competition is the main rule; "Noen ganger kan det være tilstrekkelig med å innhente tilbud fra tre leverandører"; invite "tre til syv" in a large market, or post a voluntary notice on Doffin; direct award only exceptionally, e.g. when there is only one supplier `f1a97aa1`.
- **Who decides:** the budget holder (kommunedirektør, daglig leder of the IKS, or state agency head) under the delegation rules. ⚠ varies per body.
- **Public trail:** none by law. A voluntary Doffin notice is possible `f1a97aa1`. The protocol is a public record.
- **Example:** NRBR bought its DJI Matrice 210 RTK in 2018 after two years of project work, with Andøya Space Center holding "det fly-operative ansvaret" `09f24ebd`. ⚠ the price and procedure are not stated.
- **In force:** yes (lower edge since 1 Jul 2026).

#### 2b. The national procedure (Part II): 1.3M up to the EEA threshold

- **When it applies.** FOA § 5-1 (2) a `261790a1`. Only two procedures: "åpen tilbudskonkurranse eller begrenset tilbudskonkurranse" (§ 8-3), with dialogue (negotiation) allowed inside them (§ 9-3) `261790a1`.
- **Exceptions from Part II** (no notice needed), FOA § 5-2 (1) `261790a1`: (a) only one supplier in the market; (b) an unusually good offer far below market price; (c) unforeseen circumstances mean the buy cannot wait for an open or restricted competition; (d) strictly necessary extra work; (e) after a failed competition; (g) cover purchases. Part I and the principles still apply.
- **Notice:** "Konkurransen skal kunngjøres i Doffin" (§ 8-17 (1)) `261790a1`.
- **Protocol:** full list of contents in § 10-5 `261790a1`.
- **Example:** Bergen brannvesen, Doffin 2020-351074, "skal kjøpe en drone med termisk kamera til bruk i beredskap SAR" (search snippet only; the notice page needs JavaScript and was not saved). ⚠
- **In force:** yes. ⚠ the date the 1.3M figure took effect is not on a saved page (also flagged in the money bands).

#### 2c. The EEA procedures (Part III): from 1.63M (state) or 2.5M (municipalities, IKS, health trusts)

Thresholds: FOA § 5-3 (1) a and b `261790a1`. Choice of procedure, FOA chapter 13 `261790a1`:

| Procedure | When allowed | Rule |
| --- | --- | --- |
| Åpen or begrenset anbudskonkurranse (open, restricted) | Always | § 13-1 (1) |
| Konkurranse med forhandling etter forutgående kunngjøring (competitive with negotiation) and konkurransepreget dialog (competitive dialogue) | Only when § 13-2 is met: off-the-shelf needs adapting; design or innovative solutions; complexity or risk makes negotiation necessary; specs cannot be set by a standard; or only unacceptable bids came in | § 13-1 (2), § 13-2 |
| Innovasjonspartnerskap (innovation partnership) | To "utvikle og anskaffe innovative varer, tjenester eller bygge- og anleggsarbeider" | § 13-1 (3), § 26-8 |
| Konkurranse med forhandling uten forutgående kunngjøring (negotiated without notice) | Only § 13-3: failed open/restricted competition; goods made only for research; winners of a design contest; extreme urgency (see route 11); cover purchases | § 13-1 (4), § 13-3 |
| Anskaffelse uten konkurranse (no competition) | Only § 13-4: only one supplier for artistic, technical or exclusive-rights reasons; compatible add-on goods (normally max three years); repeat services announced in the first contract; commodity exchange; insolvency sales | § 13-1 (5), § 13-4 |

- **Public trail:** Doffin, which forwards to TED (§ 21-1); an award notice within 30 days of signing (§ 21-6 (1)) `261790a1`. Prior information notices are allowed (§ 21-3) `261790a1`.
- **Real drone examples (all saved from TED):**
  - PFT, PST and Forsvarsmateriell "Drone systems", negotiated with prior call, NOK 300M `0aeb71e3`, award `f6c80c10`. PFT first ran a "Market survey - Drone systems" (published 26/06/2024) `1445e06b`.
  - Innlandet fylkeskommune, "Drones and drone equipment", open procedure, framework without reopening, NOK 8M `b26d2b0f`.
  - Statnett (utility rules, Directive 2014/25/EU), "Framework agreement for supply and service of drones", negotiated, NOK 35M `527907c1`.
- **In force:** yes (thresholds from 21 Apr 2026, see the money bands).

---

### 3. Framework agreements and central purchasing bodies

**When it applies.** Any buyer may buy "fra" or "gjennom innkjøpssentraler" (FOA § 7-8 (1)). When it buys through one, it "anses … å ha overholdt forskriften", but it stays responsible for the parts it runs itself, such as call-offs (§ 7-8 (2)) `261790a1`. Hiring a central purchasing body needs no tender (§ 7-8 (3)) `261790a1`. Frameworks run for at most four years unless special reasons apply (§ 26-1 (4)) `261790a1`.

**The key limit: only named buyers may call off.** "Bare de oppdragsgiverne som er klart identifisert i kunngjøringen … kan tildele kontrakter under rammeavtalen" (FOA § 26-1 (3)) `261790a1`. DFØ: a buyer that is not clearly identified and still calls off may be making an illegal direct award; a partnership can use a register of members, but only members who had joined at the time of the notice may use the framework `1e69a4cd`.

**Call-offs (avrop and minikonkurranse).**
- One supplier: call off on the framework's terms (§ 26-2) `261790a1`.
- Several suppliers: either a ranking key set in advance, or a mini-competition among the framework suppliers in writing, with a deadline, sealed bids and the framework's award criteria (§ 26-3) `261790a1`. DFØ calls these "minikonkurranser" `1e69a4cd`.
- **Record:** a protocol is needed only when the competition is reopened ("gjelder plikten til å føre protokoll bare når oppdragsgiveren gjenåpner konkurransen", § 10-5 (3) and § 25-5 (3)) `261790a1`. There is no duty to publish an award notice for contracts under a framework (§ 21-6 (2)) `261790a1`. So call-offs are mostly invisible in Doffin and TED; they show up only in the buyer's own archive or annual reports.

**The bodies, one by one.**

| Body | What it buys | Can a fire service call off? | Source |
| --- | --- | --- | --- |
| **PFT** (Politiets fellestjenester) | NOK 300M drone framework, lot 3 DFR NOK 150M; PFT is "Central purchasing body … intended for other buyers" | **No.** The notice names only PFT, PST and Forsvarsmateriell as buyers | `0aeb71e3`, `f6c80c10` |
| **Forsvaret / Forsvarsmateriell** | Its own dynamic purchasing system for buying **and hiring** drones (route 4); RFIs for leasing multicopters and for Coast Guard UAS | No (defence route) | `788141d5`, `84f78de4`, `24eeb1fe` |
| **Sykehusinnkjøp HF** | Buys for all health trusts `006825c2`; ran a "Market dialogue on drone services for the Norwegian health service" (2023/1256, CPV 60445000 aircraft operating services) | No (health trusts only) | `3a0a46b8` |
| **DFØ, Statens innkjøpssenter** | Common state agreements (PCs, phones, AV, travel, vehicle hire…). **No drone agreement, in force or in preparation.** Obligatory for civil state bodies unless opted out | No (state only) | `9f8cbe39`, `ebdfee4c` |
| **Municipal purchasing partnerships** | Frameworks for member municipalities and sometimes their IKS | Only if the IKS is named in the notice (§ 26-1 (3)) | below |

Defence sector bodies other than Forsvaret must use the DFØ agreements unless they opted out; Forsvaret uses them "så langt det er mulig og hensiktsmessig" (RAF pkt. 4-11) `d48736c6`.

**Municipal purchasing partnerships (real ones, saved).**
- A 2021 report for NFD: about 70% of municipalities take part in 36 formal partnerships `8a11298d`. Its list includes Samordna innkjøp i Nordland (SIIS, 25 municipalities), Innkjøpssamarbeidet i Kongsbergregionen (12), Felles innkjøpskontor for Nord-Gudbrandsdal (12), INSS (10), Nord-Troms innkjøpstjeneste (10), Innkjøpsamarbeidet Bergen kommune, Grenlandkommunenes innkjøpsenhet (GKI), Nedre Romerike Innkjøpsamarbeid (NRI) and Nordmøre Interkommunale Innkjøp (NII) `8a11298d`. Bergen's partnership is the one "felles for kommune og statlige virksomheter" `8a11298d`.
- **OFA IKS** (Offentlig fellesinnkjøp på Agder): owned by all Agder municipalities and the county council, founded 2023; runs tenders and manages frameworks for its members; one of its frameworks is "Brannmannsbekledning: Vernebekledning og vernefottøy" (2025.02.17 to 2029/02/16) `8844f8a3`.
- **NRI**: Aurskog-Høland, Enebakk and Nittedal, an administrative host-municipality cooperation with Nittedal as host; over 100 frameworks, over NOK 350M a year `6f7a9f3e`.
- **Kristiansund** as host for Hustadvika and others: "etter påmelding blir kjørt felles konkurranser for medlemskommunene" `73af91d7`.
- **Molde** Stab for anskaffelser: shared service for Aukra, Molde and Rauma, "I tillegg leveres også tjenester til Nordmøre og Romsdal brann og redning IKS" `91557b8c`. This is a real case of a fire IKS buying through a municipal purchasing unit.
- **Telemark innkjøpssamarbeid** lists frameworks for member municipalities `2ea40773`.
- Private advisers also run tenders for fire services: Drammensregionens Brannvesen IKS used Innkjøpskontoret for a tanker truck in 2025 `08197ffc`; Innkjøpskontoret says it only works for public buyers `7bc60774`. This is advice, not a central purchasing body.
- ⚠ "Innkjøpssamarbeidet i Vestfold" (VOIS), IKA Kongsberg and "KomRev" as purchasing partnerships: VOIS and Kongsbergregionen appear in the 2021 report `8a11298d`; "KomRev" is a municipal audit company, not a purchasing partnership ⚠ (not checked on a saved page).
- ⚠ No municipal partnership framework for drones was found.

**In force:** yes.

---

### 4. Dynamic purchasing systems and qualification schemes

**Dynamic purchasing system (dynamisk innkjøpsordning, DPS).**
- **When it applies:** for goods and services "som ikke trenger særlige tilpasninger … for eksempel hyllevarer"; fully electronic; any supplier may apply to join at any time; no fee (FOA § 26-4) `261790a1`. Set up by a restricted procedure and announced in Doffin and TED (§ 26-5) `261790a1`. Each buy invites all admitted suppliers with at least 10 days to bid, and each award is announced (§ 26-7 (1), (3), (5)) `261790a1`. DFØ: suits fast-moving markets where it "ikke er hensiktsmessig å låse kontrakten til én eller få leverandør over flere år" `0b6f4d0e`.
- **Real drone example:** Forsvaret v/Forsvarets logistikkorganisasjon, "2023021252 DPS - Drone Systems (RPAS)": "establish a procurement scheme for the procurement and hire of drones", restricted procedure, main CPV 66114000 financial leasing services, estimated NOK 600M, 120 months, published 20/09/2024, marked "Dynamic purchasing system, also usable by buyers not listed in this notice" `788141d5`. Forsvarsmateriell's RFI for Coast Guard UAS (published 22/12/2025) tells suppliers to join "the existing DPS for Drones" `24eeb1fe`. ⚠ which other buyers may use it is not stated on the saved page.
- **Public trail:** the DPS notice, then one award notice per contract.
- **In force:** yes.

**Qualification schemes (kvalifikasjonsordning).**
- **When it applies:** only under the utilities rules (forsyningsforskriften chapter 13), so for ports, airports and energy companies. Suppliers may apply at any time; the scheme is announced; contracts are then awarded by restricted, negotiated or dialogue procedure inviting only qualified suppliers (§§ 13-1 to 13-3) `2930ad50`. The ordinary FOA has no such scheme.
- **Example:** BKK AS, "Qualification - Framework agreement helicopter services for Purchasing power West", Directive 2014/25/EU (published 2026) `c788c292`. ⚠ Avinor's 2026 qualification scheme for security screening equipment was seen only on Doffin and a third-party site, not saved.
- **In force:** yes.

---

### 5. Joint buying, IKS and host municipalities

**When it applies.**
- Several buyers may buy together and are then jointly responsible (FOA § 29-1) `261790a1`. Buyers from different EEA states may also buy jointly (§ 29-2) `261790a1`.
- Municipalities may cooperate through an IKS, a host municipality (vertskommune), a company or other forms; "Om samarbeidet omfattes av reglene om offentlige anskaffelser vurderes ut fra reglene om offentlige anskaffelser" (kommuneloven § 17-1) `6c4fabb9`.
- **Host municipality:** a municipality may let a host municipality perform tasks and decide matters that are not of principle (kommuneloven § 20-2), or set up a joint elected board (§ 20-3) `6c4fabb9`.
- **IKS:** the IKS is its own buyer under LOA § 2 `b0e6d3d7`; its budget and investment plan are set by the representantskap (IKS-loven) `856717f0`.

**Who decides.** Each participant's council signs the cooperation agreement; the host municipality or IKS then runs the tender. DFØ recommends every public body consider some form of purchasing cooperation `b072abd8`.

**Public trail.** One notice listing all buyers (Doffin/TED); the cooperation agreement in each council's papers.

**Real examples.**
- PFT + PST + Forsvarsmateriell drone framework `0aeb71e3`.
- Kystverket + Sjøfartsdirektoratet + Statens strålevern + Kystvakten RPAS framework (Doffin 2018-316594) `15cac48b`.
- Nordic level: Finland, Sweden, Norway and Denmark signed a technical agreement on 22 Oct 2025 to prepare joint buying of drones; separate Nordic buys of micro drones through the NSPA partnership and of mini drones through the Danish defence ministry's frameworks (regjeringen.no, 23.10.2025) `9f542f20`. This is the defence route; "forbereder" means it is prepared, not done.
- ⚠ The Asker og Bærum brann og redning IKS host-municipality agreement PDF is a scanned image and could not be read.

**In force:** yes.

---

### 6. In-house and "utvidet egenregi" (buying from your own IKS or company)

**When it applies.** The law does not apply when the buyer contracts with a separate entity that (a) it controls like its own unit, (b) does more than 80% of its activity for the controlling buyers, and (c) has no direct private ownership (FOA § 3-1) `261790a1`. Several municipalities may share that control (§ 3-2), if all are represented in the governing bodies and jointly steer strategy and key decisions `261790a1`. Pure public-public cooperation without a new entity is also outside the law when less than 20% of the activity is for others (§ 3-3) `261790a1`. DFØ's example: "tre kommuner kjøper arkivtjenester fra et interkommunalt arkivselskap som de sammen kontrollerer" `2a544186`. The conditions must hold for the whole contract period `2a544186`.

**What this means for drones.** Owner municipalities can buy drone or DFR services from their own fire IKS without a tender, and the IKS can buy back from its owners (§ 3-1 (3)) `261790a1`. But when the IKS itself buys the drone or dock from a company, it must follow the normal rules: the in-house exemption covers only the public-public link.

**Who decides.** The councils (cooperation agreement or IKS selskapsavtale) and the IKS bodies.

**Public trail.** No notice. Trail: the cooperation agreement, selskapsavtale and budget papers.

**Example.** ⚠ No drone service bought in-house from an IKS found on a saved page. Midt-Norge 110-sentral IKS is a partner in the SINTEF Røros hangar project `d84e4740`, which shows IKS bodies are already the units that run shared drone work.

**In force:** yes.

---

### 7. Rental, leasing and drone-as-a-service

**When it applies.**
- Renting or leasing a drone or dock is a goods contract (FOA § 4-1 b) `261790a1`.
- Value of leasing and rental (§ 5-4 (10)) `261790a1`: fixed term up to 12 months, the total value; fixed term over 12 months, the total value "inkludert anslått restverdi"; no fixed end, "den månedlige verdien multiplisert med 48".
- Value of service contracts without a fixed total price (§ 5-4 (12)) `261790a1`: up to 48 months, the total value; open-ended or **over 48 months, "den månedlige verdien multiplisert med 48"**.
- So the line "a service contract over 4 years counts in full" (from the research brief) is only true when the contract states a total price (§ 5-4 (1)). Without one, the count stops at 48 months of payments. A framework counts at the maximum value of all expected call-offs (§ 5-4 (5)).
- **Flight responsibility:** an operator may not lend its operating permit. A service is legal when the operator holding the permit "har kontroll over og være ansvarlig for flygingen", flies under its own manual and holds the insurance; or the buyer gets its own permit and buys support services (Luftfartstilsynet) `cd5ad92a`. This is the legal basis for drone-as-a-service.

**Who decides.** The buyer, under the bands above.

**Public trail.** Same as a purchase: Doffin from 1.3M, TED above the EEA threshold.

**Real examples.**
- Kristiansandsregionen brann og redning IKS: DFR project where "KBR som har det faglige ansvaret og er sluttbruker og UAS Norway som har det flyoperative ansvaret" `91e4d2c0`.
- NRBR: drone owned by the fire service, Andøya Space Center holds "det fly-operative ansvaret" `09f24ebd`.
- Finnmark fylkeskommune: "up to three remote-operated drones … The drones shall be procured and owned by the county, while the aircraft operative service shall be provided for three years", open procedure, TED 411667-2025 `a3409b7b`.
- Forsvaret's DPS covers "procurement and hire of drones" `788141d5`; Forsvarsmateriell asked the market about "procurement/leasing of Multicopter RPAS" (published 06/11/2024) `84f78de4`.
- Sykehusinnkjøp's 2023 market dialogue is about drone **services** (aircraft operating services) `3a0a46b8`.

**In force:** yes.

---

### 8. Innovation procurement

**Innovasjonspartnerskap (innovation partnership).** A procedure under FOA § 13-1 (3) for solutions that do not exist on the market; development in phases with milestones; the buyer may stop after each phase; it may buy the result without a new competition if price and quality targets are met (§ 26-8) `261790a1`, DFØ `22ea19f2`. Value counts R&D plus the expected purchase (§ 5-4 (6)) `261790a1`. DFØ's example is avalanche warning over roads in Troms fylkeskommune, "varsle nødetater" `22ea19f2`. ⚠ No drone or dock innovation partnership in Norway found on a saved page.

**Førkommersielle anskaffelser (pre-commercial procurement, PCP).** Buying R&D services only, exempt under FOA § 2-5 when the buyer does not both keep all the results and pay all the cost `261790a1`, DFØ `d23fff90`. Several suppliers compete through phases; "Minst to konkurrerende leverandører beholdes helt til siste fase"; the later purchase is a separate tender `d23fff90`. DFØ says "Forskningsrådet tilbød tidligere finansiering" for PCP (page updated 6 Mar 2026) `d23fff90`; Forskningsrådet's own page describes the scheme `4a5404fe`. ⚠ whether Forskningsrådet still calls for PCP funding in 2026 is unclear ("tidligere").

- **Drone example:** Sykehuset Innlandet got PCP pre-project money from Forskningsrådet to study drone transport of blood samples, held a market dialogue with nine companies in September 2020, and applied for NOK 10M for a main project (Anbud365, 13 Oct 2020) `b59e9a9f`. ⚠ the outcome is not on a saved page.

**Nasjonalt program for leverandørutvikling / innovativeanskaffelser.no.** Its security page lists "Droner til overvåkning og logistikk" (Nordic Unmanned) `4408c137`, `0d1b6b7c`, and a Kystverket sensor project; NRI is listed as an actor `6f7a9f3e`. ⚠ None of these is a fire, police or dock buy.

**DFØ "innovative anskaffelser" below 500,000.** Pilots, proofs of concept and direct buys from start-ups `e9e65130` (route 1). This is the lightest route for a first dock pilot.

**Avinor.** ⚠ Avinor's own drone programme page was found but not saved; no Avinor drone tender found.

**In force:** yes.

---

### 9. Research projects, grants and donations

**Research projects.**
- R&D services are exempt (FOA § 2-5) `261790a1`; goods made only for research may be bought without notice in Part III (§ 13-3 c) `261790a1`.
- SINTEF "Droner i brann- og redningstjenesten" (2026–2029, Norges forskningsråd): U-space over Røros so "Midt-Norge 110-sentral IKS og det lokale brannvesenet kan eksperimentere med bruk av droner utplassert i hangarer"; partners include Røros, Holtålen, Os and Ringebu kommuner `d84e4740`.
- "Aero-aid – Drones for a more efficient Norwegian healthcare service" got NOK 24M from Forskningsrådet; Vestre Viken takes part (12 Jan 2026) `545f71a9`.
- ⚠ NORCE (a research centre) ran an open TED procedure for a UAV in 2024 (152790-2024); seen in the TED listing only, not saved.
- ⚠ No EU-funded project that ended with a Norwegian fire or police dock was found.

**Grants that pay for kit.** The JD grant to rescue volunteers may pay for "utstyr" (forskrift om tilskudd til frivillige organisasjoner i redningstjenesten § 4) `25211e7f`; the 2026 Norsk Tipping money to Røde Kors, Redningsselskapet and Norsk Folkehjelp `86436070`.

**Donations and gifts.**
- A gift is not a procurement (no mutual contract, FOA § 4-1 a: "gjensidig bebyrdende avtale") `261790a1`.
- **Municipalities** set their own gift rules. Moss kommune (adopted 10 May 2022): gifts over 100,000 go to the formannskap; accepted gifts over 100,000 go into the investment budget and are capitalised; "Hovedregelen er at kommunens tjenester ikke skal finansieres gjennom gaver" `f0b85c10`.
- **Police:** the justice minister wrote in 2009 that under rundskriv G-120/91 "kan etaten motta gaver i form av utstyr, men ikke i form av lønnsmidler eller personelløkning", with conditions such as no strings attached and no future budget ties `4010d3b7`. ⚠ whether G-120/91 is still the rule in 2026 is not checked.
- **Crowdfunding:** Ofoten Brann IKS `dfa4b599` (route 1).
- **Who decides:** the council or formannskap (municipality), POD (police) `4010d3b7`.
- **Public trail:** council papers, gift register, or the fundraiser page.

**In force:** yes (exemptions); gift rules are internal.

---

### 10. Defence and security (FOSA) and the exemptions

**When it applies.** FOSA covers "forsvarsmateriell", "gradert materiell" and linked works and services (§ 1-3 (1)) `8280bd50`. Part I from 500,000 (§ 2-1 (1), endret ved forskrift 23 juni 2026 nr. 1254, i kraft 25 juli 2026); Part II above 5M for goods and services (§ 2-2 (1)) `8280bd50`. Above that, "begrenset anbudskonkurranse eller konkurranse med forhandling etter forutgående kunngjøring" (§ 5-1 (1)) `8280bd50`. Protocol from 500,000 (§ 3-11 (1)) `8280bd50`.

**Exemptions.**
- FOSA does not apply to contracts exempt under EEA article 123, intelligence contracts, state-to-state contracts and some R&D (§ 1-3 (2)) `8280bd50`.
- The ordinary rules do not apply to buys "erklært hemmelige" or needing special security measures, or where the rules would stop the buyer protecting essential security interests, unless milder measures such as confidentiality duties are enough (FOA § 2-2) `261790a1`.
- Forsvarsmateriell: exempt buys are "i hovedsak krigsmateriell og materiell som er uunnværlig for forsvarsformål"; classified buys are not announced and suppliers are contacted directly `3ee71fba`.
- Defence sector internal rules (RAF, 1 Jan 2026) apply from 300,000; part III covers buys exempt under article 123 or 36 `d48736c6`.

**What it means for drones.** A police or fire drone is not defence material: the PFT framework uses "Directive 2014/24/EU" `f6c80c10`, and so does Forsvaret's own drone DPS `788141d5`. FOSA matters only for military UAS.

**Who decides.** Forsvarsdepartementet orders, Forsvarsmateriell buys `3ee71fba`.

**Public trail.** Doffin/TED above 5M; nothing for classified buys `3ee71fba`.

**Example.** Forsvarsmateriell "Framework Agreement - Small Tactical Unmanned Aerial System" (negotiated, 2026; found in the TED listing, ⚠ not saved). Saved: Coast Guard UAS RFI `24eeb1fe`.

**In force:** yes.

---

### 11. Exceptions: urgency, single supplier, and the intention notice

**Urgency.**
- Part II: unforeseen circumstances mean the buy "ikke kan utsette" (FOA § 5-2 (1) c) `261790a1`. DFØ: this means "force majeure-lignende forhold som jordskjelv, pandemi, oversvømmelser, brann og lignende"; "Dårlig planlegging kan ikke begrunne bruk av bestemmelsen"; there must be a causal link `4419a0f0`.
- Part III: negotiated without notice when deadlines cannot be met "som følge av forhold som ikke skyldes oppdragsgiveren, og som oppdragsgiveren ikke kunne forutse. Kontraktens omfang skal ikke være større enn strengt nødvendig" (§ 13-3 e) `261790a1`. This is the "extreme urgency" case; the words "ekstrem hastesituasjon" are not in FOA.
- FOSA: "ved nødsituasjon som oppstår som følge av krise" (§ 5-3 e) `8280bd50`.

**Single supplier.** Part II: "bare kan inngå med en bestemt leverandør i markedet" (§ 5-2 (1) a); Part III: competition "umulig av tekniske årsaker" or exclusive rights, only "når det ikke foreligger rimelige alternativer" and not caused by tailoring the documents (§ 13-4 b) `261790a1`. Add-on goods for compatibility (§ 13-4 c). This is the route a buyer would use to add docks to an existing dock network.

**The intention notice is voluntary, not a duty.** "kan han … kunngjøre at kontrakten vil bli inngått ved å publisere en intensjonskunngjøring" (FOA § 8-18, § 21-5) `261790a1`. It protects the buyer: no KOFA fine (LOA § 12) and no court ruling "uten virkning" (LOA § 13) if the contract is signed no earlier than ten days after the notice `b0e6d3d7`.

**Who decides.** The buyer; the reason goes in the protocol (§ 25-5 (2) e) `261790a1`.

**Public trail.** The intention notice in Doffin (and TED above the threshold), if used; the protocol.

**Example.** ⚠ Doffin 2024-110631 "TR-24-15 Intensjonskunngjøring - Dronetransport av varer" (a drone grocery-delivery demonstration) was found but needs JavaScript and was not saved. TED shows Forsvarsmateriell awards negotiated without a call (e.g. 615469-2025, aircraft parts; listing only, ⚠ not saved).

**In force:** yes.

---

### 12. Complaints and control

**KOFA (Klagenemnda for offentlige anskaffelser).**
- An advisory board that can also fine illegal direct awards (klagenemndsforskriften § 1) `5d076cd8`.
- Complaint deadline: "senest seks måneder etter at kontrakt ble inngått" (§ 6) `5d076cd8`.
- Fee: 1,000 for illegal direct awards, 8,000 in other cases (§ 13) `5d076cd8`.
- Fine: up to 15% of the contract value; cannot be appealed but can be taken to court within two months; lapses two years after signing (LOA § 12) `b0e6d3d7`.
- DFØ: "Norge har ingen tilsynsmyndighet"; enforcement mostly by suppliers complaining; Riksrevisjonen and municipal audit do some checks; a complaint to KOFA does not stop the signing `bc77b720`.

**Courts.** Tingretten, no conciliation (LOA § 8); interim injunction only before signing (§ 9); damages (§ 10); "uten virkning" only for contracts at or above the EEA thresholds (§ 13) `b0e6d3d7`. Suppliers may also complain to ESA `bc77b720`.

**Protocol duty.** Part I: § 7-1 (3); Part II: § 10-5; Part III: § 25-5; FOSA: § 3-11 `261790a1`, `8280bd50`.

**Access to papers (offentleglova).** Procurement papers follow offentleglova (FOA § 7-3) `261790a1`. Bids and the protocol may be withheld "til valet av leverandør er gjort" (offentleglova § 23 (3)) `4b2ede2a`. After the award they can be requested. Bodies outside offentleglova must give access to goods and services contracts of at least 11.6M (FOA § 7-3) `261790a1`. eInnsyn's robots.txt forbids automatic collection (see `buying-tracks.md`), so requests are manual.

**In force:** yes.

## Step by step: from idea to drone in the air (municipal or IKS fire service)

| # | Step | Who | What document it leaves (trackable) | Source |
| --- | --- | --- | --- | --- |
| 1 | **Risk picture.** The municipality must make a risk and vulnerability analysis so the fire service fits its tasks, and send it to the central supervisory authority (DSB) | Kommune / brannvesen | ROS-analyse; documentation under § 10 | Brann- og eksplosjonsvernloven §§ 9–10 `0b49360b` |
| 2 | **Need and proposal.** The fire chief or the drone project lead proposes. At KBR: tiny drones (40 crew trained), thermal drones (5 BVLOS pilots), then "drone i boks" (DFR) | Brannsjef, project lead | Case paper (saksfremlegg) to the board or council | KBR `3280704a`, Brann & Redning `91e4d2c0` |
| 3 | **Budget (IKS).** The fire chief puts the budget to the board; the board proposes; the **representantskap** adopts budget, four-year økonomiplan and investeringsplan; then each owner council votes its share | Brann- og redningssjef → styre → representantskap → kommunestyrer | "Budsjett og økonomiplan … vedtatt av representantskapet" | GBR budget 2026–2029 `9b2e79d6`; KBR case 27 Nov 2025 `2b71fa9c`; IKS-loven §§ 7, 18 `856717f0` |
| 3b | **Budget (own municipal fire service).** The kommunestyre itself adopts the økonomiplan and årsbudsjett (investment part separate); the formannskap prepares | Kommunestyre, formannskap | Økonomiplan / årsbudsjett, investeringsbudsjett | Kommuneloven §§ 14-2, 14-4, 14-5 `6c4fabb9` |
| 4 | **Who may buy.** The kommunestyre delegates by a delegeringsreglement (adopted each term). Example Elverum: "Kommunedirektøren gis myndighet til å foreta offentlige anskaffelser og inngå avtaler … innenfor vedtatt budsjett" (adopted 12 Dec 2024). In an IKS the daglig leder "har anvisningsrett innenfor rammen av vedtatte budsjetter"; the company is bound by the daglig leder and the board chair together (GBR) | Kommunedirektør / daglig leder | Delegeringsreglement; selskapsavtale | Kommuneloven §§ 5-3, 5-14 `6c4fabb9`; Elverum `cac1b75c`; GBR selskapsavtale `9cf83c37` |
| 5 | **Procedure.** Under 500,000: free (no procurement law). 0.5–1.3M: Part I, protocol, no notice. 1.3–2.5M: Doffin notice. 2.5M+: Doffin and TED | Kommunedirektør / daglig leder | Protocol; Doffin notice; TED notice | See the money bands and routes 1–2 |
| 6 | **Or a framework.** A buyer may buy through a central purchasing body only if it is named in that body's notice (FOA § 7-8 (1) b, § 26-1 (3)) Call-offs need no award notice, and a protocol only when competition is reopened (§ 21-6 (2), § 25-5 (3)), so they are mostly invisible (added 5 Nov 2026). See route 3 | Buyer + central body | The framework notice lists the buyers | FOA `261790a1` |
| 7 | **Award.** Award notice in Doffin (and TED above the EEA threshold) | Buyer | Award notice with the winner | FOA § 21-1 `261790a1`; TED example `f6c80c10` |
| 8 | **Register and declare.** Register as operator on flydrone.no; write procedures and a risk assessment; send the declaration to Luftfartstilsynet (drones under 25 kg) and start flying | Brannvesen | Declaration to Luftfartstilsynet (not public) | Statsluftfart rule §§ 18–19 `7f37ef2b`; Dronemag `3e3627b7` |
| 9 | **Permit for a dock (BVLOS).** Anything outside the declared category (BVLOS over 250 g, which a dock needs) requires an operating permit in the specific category, based on SORA | Brannvesen / police, Luftfartstilsynet | Operasjonstillatelse | Statsluftfart rule §§ 26–27, 31–32 `7f37ef2b`; guidance `54711d48`. ⚠ "a dock needs § 32" is our reading; the rule does not name hangars |
| 10 | **Airspace and incidents.** Within 5 km of an airport, permission from the local air traffic unit; in an incident area, from the incident commander; in a search-and-rescue area, from HRS | ATS unit, innsatsleder, HRS | Logged with ATS/HRS; drone flights in rescue operations published in HemsWX | Statsluftfart rule §§ 12–14 `7f37ef2b`; HRS guidelines 8 May 2024 `76c939ed` |

Real example of steps 2 and 8–9: KBR runs "drone i boks" with UAS Norway holding the flight-operations responsibility ("UAS Norway som har det flyoperative ansvaret") `91e4d2c0`. Research example: SINTEF's project (2026–2029, funded by Norges forskningsråd) sets up U-space over part of Røros so Midt-Norge 110-sentral IKS and the local fire service can test drones in hangars `d84e4740`.

## Police and other state agencies

- **Money.** Stortinget votes; the ministry sends each agency a tildelingsbrev, published on the ministry's site. All commitments must be approved by someone with budget authority ("budsjettdisponeringsmyndighet"); the agency head has it and may delegate it in writing (Bestemmelser om økonomistyring i staten, 1.5 and 2.5.2.1) `ebdfee4c`.
- **Police 2026 letter.** The 2026 tildelingsbrev to Politiet (19 Dec 2025): "Politiet må videreutvikle dronekapasiteten i takt med den teknologiske utviklingen og vurdere hvilken kapasitet politiet skal ha, også knyttet til antidronekapasitet", and orders a national centre against illegal drone flying `4d7919f3`. ⚠ Only the first 15 of 43 pages were saved; the budget and authority sections (pp. 32–39) are not read.
- **Extra money 2025.** NOK 30.3M in the 2025 nysaldering, checked against Prop. 15 S (2025–2026): "auke løyvinga på kap. 440, post 01 med 30,3 mill. kroner til investeringar i materiell", because "politiets evne til å løyse oppdrag knytt til dronehendingar må aukes" `94ce2a20`. It went on post 01, not post 45, and is framed as handling drone incidents (likely counter-drone), not DFR (corrected 5 Nov 2026; see `money-flows.md`).
- **Central buyer: PFT.** TED 769513-2025 (published 20 Nov 2025): "Drone systems", estimated NOK 300M, negotiated with prior call, buyers Politiets fellestjenester (group leader, "Central purchasing body … intended for other buyers"), PST and Forsvarsmateriell. 2 years + 1 + 1. Run on EU-Supply (buyer profile eu.eu-supply.com) `f6c80c10`. Contract notice `0aeb71e3`; PFT first ran a "Market survey - Drone systems" (published 26 Jun 2024) `1445e06b`. **Only the three named buyers may call off**, so fire services cannot use it (FOA § 26-1 (3)) `261790a1` (route 3).
  - Lot 1 drone systems, NOK 120M: Equipnor AS, ELEFUN AS, AMKVO AB (contracts 1 Oct 2025).
  - Lot 2 indoor drones, NOK 30M: ArmaTech i Kungsbacka AB, HeatSec AS (15 Oct 2025).
  - Lot 3 "Drone as the first response", NOK 150M: Equipnor AS, ELEFUN AS, Nokia Solutions and Networks Norge AS (1 Oct 2025).
- **Use of it.** POD, 22 Jun 2026: a national DFR pilot, "droner er plassert i automatiserte hangarer på utvalgte bygg", covering about 23% of the population, to be widened through the pilot period to 2028; flown by pilots at Politiets nasjonale beredskapssenter, used as a local resource by the district `7ca4cb8a` (same text `4dcb8237`). All three lot 3 suppliers are competitor docks or DJI resellers; ⚠ which dock is in the hangars is not stated on this page.
- **Other state agencies** (Tolletaten, Kriminalomsorgen, Kystverket, DSB, Sivilforsvaret, Miljødirektoratet, NVE) buy for themselves under the state thresholds (1.63M EEA). Example: Kystverket ran its own RPAS framework in 2018 together with Sjøfartsdirektoratet, Statens strålevern and Kystvakten (Doffin 2018-316594, open procedure) `15cac48b`. ⚠ No 2024–2026 drone purchase found yet for Tolletaten, Kriminalomsorgen, DSB, Sivilforsvaret, Miljødirektoratet or NVE.
- **DFØ common state agreements** (Statens innkjøpssenter) cover PCs, phones, travel, AV and similar, and are obligatory for civil state bodies unless they opt out ("fravalg") `ebdfee4c`. There is no drone agreement, in force or in preparation `9f8cbe39`.

## Hospital trusts and EMS

- The regional health trusts (RHF) and hospital trusts (HF) are run by their boards: "Styret skal fastsette budsjett og planer for foretakets virksomhet"; matters of major importance go to the foretaksmøte (helseforetaksloven §§ 28, 30) `91c6c707`.
- **Sykehusinnkjøp HF** buys "på vegner av alle helseføretak i Noreg"; owned 25% each by the four RHFs `006825c2`. As "other buyers", trusts use the 2.5M EEA threshold.
- ⚠ No drone or dock framework found at Sykehusinnkjøp. Health drones are active: Sykehusinnkjøp held a market dialogue on drone services in 2023 (TED 538470-2023) `3a0a46b8`; Forskningsrådet gave about NOK 24M to Aero Aid (Aviant, sample transport, all four regions) `949f5f9b`, `545f71a9` (corrected 5 Nov 2026). Sykehuset Innlandet prepared a pre-commercial procurement on drone transport of blood samples in 2020 `b59e9a9f` (route 8). So health trusts have tested and asked the market; no tender yet.

## Airports and ports

- Airports and ports are utilities: forsyningsforskriften applies to "havner og lufthavner" (§ 1-1 e, § 1-7), from 500,000, with EEA threshold 5M for goods and services `2930ad50`. The decision sits with the company's own bodies (board, CEO). ⚠ No Avinor or port drone purchase saved yet.
- Avinor and other air traffic units also matter as a **permission step**: flying within 5 km of an airport needs the local air traffic unit's permission (state drone rule § 12) `7f37ef2b`.

## Forsvaret, Kystvakten, Heimevernet, military police

- Forsvarsmateriell buys for Forsvaret under LOA, FOA and FOSA; announced buys are on Doffin; classified buys are not announced and it contacts suppliers directly `3ee71fba`.
- Forsvarsmateriell is a named buyer on the PFT drone framework `f6c80c10`. Forsvaret also buys and hires drones through its own dynamic purchasing system (NOK 600M, 120 months, from Sep 2024) `788141d5`, and Forsvarsmateriell points Coast Guard UAS suppliers to it `24eeb1fe` (route 4). ⚠ Whether Heimevernet or the military police call off from the PFT framework, and who else may use the DPS, is not stated.
- Defence sector internal rules (RAF) apply from 300,000 (in force 1 Jan 2026) `d48736c6`.

## Volunteer rescue organisations

- Procurement law binds a "offentligrettslig organ": made to meet general needs, a separate legal person, and **mainly financed** by public bodies, or under their control, or with more than half the board appointed by them (FOA § 1-2 (2)) `261790a1`.
- Their money: Røde Kors NOK 365.8M, Redningsselskapet 225.7M, Norsk Folkehjelp 27.8M in 2026 from Norsk Tipping's surplus (total 619.3M) `86436070`; plus the grant to rescue volunteers (kap. 455 post 71, NOK 89.5M in 2026, paid out by HRS per the Prop. `9c87bc02`; the regulation text still names JD), which may pay for "utstyr" (forskrift 10 Dec 2020 nr. 2679 § 4) `25211e7f`.
- ⚠ Not confirmed for any of the three whether they meet the "mainly financed" test, so whether their drone buys fall under procurement law is open. They decide through their own boards and local branches.
- **Buying from them:** civil protection, fire and rescue and ambulance services bought from ideelle organisasjoner (CPV 75250000, 75252000, 75222000, 85143000…) are outside the law (FOA § 2-4 g) `261790a1`. A municipality buying a rescue service, drone flights included, from Røde Kors or Norsk Folkehjelp can use it. ⚠ No such drone deal found.

## Who to know at each layer (sales view)

| Layer | Role | Why they matter |
| --- | --- | --- |
| Need | Drone project lead, beredskapsleder | Writes the case: the real champion (KBR's project lead and beredskap head `91e4d2c0`, `3280704a`) |
| Proposal | **Brannsjef** / brann- og redningssjef; politimester / POD for police | Puts it into the budget proposal |
| Decision (IKS) | **Styre**, then **representantskap** | Adopts the investeringsplan that funds the buy |
| Decision (municipality) | Formannskap, kommunestyre; kommunedirektør buys | Budget and delegation |
| Central buyer | **PFT** (police), Forsvarsmateriell, Sykehusinnkjøp | One framework opens many units; PFT's lot 3 is DFR, open only to PFT, PST and Forsvarsmateriell; Forsvaret has its own drone DPS |
| Municipal purchasing | Purchasing partnerships and host-municipality purchasing units (OFA IKS, NRI, Molde's Stab for anskaffelser) | Run tenders and frameworks for members; Molde's unit also serves Nordmøre og Romsdal brann og redning IKS `8844f8a3`, `6f7a9f3e`, `91557b8c` (route 3) |
| Flight | Luftfartstilsynet; HRS; local air traffic unit | Declaration, BVLOS permit, permission to fly |
| Money from others | Norges forskningsråd, county governors' project grants (prosjektskjønn, e.g. Ringebu NOK 900,000 `2f1516dc`), the volunteer grant through HRS, Norsk Tipping, savings-bank foundations | Pays pilots and equipment |
