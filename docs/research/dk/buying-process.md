# How a Danish public-safety body buys a drone or a dock (process map)

Denmark · 6 Nov 2026 · Phase 1, layer 2. Built on the Phase 0 map (`country-map.md`, blocks C, D, E) plus law and rule pages saved on 6 Nov 2026. Every line cites a page saved in the app; ids are `source_item` ids (first 8 characters), opened with `./scripts/research/sweep.sh show dk <full id> ["<words>"]` (full ids at the end of this file). ⚠ = not confirmed on a saved page, or our reading. Money is DKK (kr.) excluding moms (VAT). Every money band is also in `thresholds.json`, and each band's quote was found on its saved page by code (`check-money.md`, 22 of 22).

Saved searches: `dk-b-law` (Research DK · Phase 1 B: procurement law texts), `dk-b-rules` (buyers' own purchasing and delegation rules), `dk-b-frame` (frameworks and central purchasing), plus the Phase 0 sources `p0-a-law`, `p0-b-law`, `p0-b-kfst`, `p0-b-central`, `p0-b-beredskab`, `p0-b-politi`, `p0-b-region`, `p0-b-ted`.

Abbreviations: UBL = udbudsloven (LBK nr. 116 af 03/02/2025) `47a34b0d`; TBL = tilbudsloven (LBK nr. 1410 af 07/12/2007) `715797a5`; FVB = forsyningsvirksomhedsbekendtgørelsen (BEK nr. 1078 af 29/06/2022) `91ad0622`; FSB = bekendtgørelse om forsvars- og sikkerhedsområdet (BEK nr. 1077 af 29/06/2022) `474889d6`, status "GÆLDENDE" `4498d7cb`; KFST = Konkurrence- og Forbrugerstyrelsen; DPS = dynamisk indkøbssystem (dynamic purchasing system); SKI = Staten og Kommunernes Indkøbsservice A/S; § 60-selskab = joint municipal body under kommunestyrelsesloven § 60.

Main saved law texts: UBL `47a34b0d` (and the 2023 consolidation `5ab9255f`); KFST thresholds 2026–27 `e25ec32e` and 2024–25 `75e2471b`; TBL `715797a5`; FVB `91ad0622`; FSB `474889d6`, `4498d7cb`; udbud.dk advert order BEK nr. 1572 af 30/11/2016 `878d2315`; Klagenævnet for Udbud law LBK nr. 448 af 08/05/2025 `f309782f`; Cirkulære om indkøb i staten CIR1H nr. 9978 af 10/10/2025 `b39b51b8`; beredskabsloven LBK nr. 1741 af 19/12/2025 `e0472406`; kommunestyrelsesloven `387cefe7`; bill L 11 (2026-27) `4d983948`.

## The organisations in one picture

```
STATE (rules, money, central buyers)
  Folketinget ── votes the finanslov; police money set by the 2026–2030 agreement (§ 11.23)
  Erhvervsministeriet / KFST ── procurement law, thresholds, udbud.dk rules, guidance
  Finansministeriet / Økonomistyrelsen (Statens Indkøb) ── state purchasing circular: obligatory central agreements for state bodies
  SKI (55 % state, 45 % KL) ── central agreements for state, regions and municipalities
  Justitsministeriet ── Rigspolitiet (buys for all police: Koncernindkøb), Danmarks Fængsler
  Ministeriet for Samfundssikkerhed og Beredskab ── Beredskabsstyrelsen (BRS); own buying function being built in 2026
  Forsvarsministeriet / FMI (DALO) ── buys for Forsvaret, Hjemmeværnet (and BRS, per FMI's own page ⚠); runs the UAS DPS with Rigspolitiet
  Skatteministeriet ── Administrations- og Servicestyrelsen buys for Toldstyrelsen
  Trafikstyrelsen ── § 26 agreement for state drone flights (police, fire, regions)
          │
REGION (5 to 31 Dec 2026, 4 from 1 Jan 2027) ── regionsråd; ambulances (own and tendered), AMK
          │
MUNICIPALITY (98) ── kommunalbestyrelse adopts budget (2nd reading by 15 Oct); økonomiudvalg prepares
  Single-municipality fire service ── buys as the municipality
  Joint fire service (§ 60-selskab, 19 of 32) ── beredskabskommission (mayors) adopts budget and large buys;
        beredskabsdirektør/-chef runs daily business within limits (Fyn 2 mio. kr., HBR 5 mio. kr.)
  Joint purchasing: SKI (obligatory and voluntary agreements), VIF and other municipal groups
          │
VOLUNTEERS (not public buyers on their own, see below) ── DSRS (association), frivillige brandværn, Hjemmeværnet's volunteers (inside Defence)
```

## The money bands (in force 6 Nov 2026, DKK excl. moms)

| Band | Amount | What the buyer must do | Where it is published | Law and article | In force | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Outside the procedures | under 500.000 | No procedure from UBL. General administrative-law principles apply: "til en værdi på under 500.000 kr., er kommunen forpligtiget til at følge almindelige forvaltningsretlige principper". Own rules may ask for offers lower down: Albertslund "Indhente tilbud for indkøb over" "100.000,- kr." | Nowhere | UBL § 11 (a contrario); buyers' own rules | 1 Jan 2016 | Norddjurs `e3ab4202`, Albertslund `fc3db650` |
| Afsnit V: market terms | 500.000 up to the EU threshold, no clear cross-border interest | Contracts "som har en anslået værdi på mindst 500.000 kr." (§ 11) must be bought "på markedsmæssige vilkår" (§ 193): e.g. "gennemfører en markedsafdækning og på grundlag af" it gets one offer, "indhenter to eller flere tilbud", or advertises; document it (§ 193, stk. 4) | No duty (an advert on the buyer's site or udbud.dk is one option) | UBL §§ 11, 193 | 1 Jan 2016 | `47a34b0d`; Norddjurs practice `e3ab4202` |
| Afsnit IV: clear cross-border interest | Below the EU threshold, any value with "klar grænseoverskridende interesse" | Must "annoncere kontrakten" (§ 191), set a procedure and award criteria (§ 192) | udbud.dk (BEK 1572/2016 § 10: "udbudslovens afsnit IV skal ordregivere annoncere" ... "på www.udbud.dk") | UBL §§ 10, 191, 192 | 1 Jan 2016; BEK 1572 from 1 Jul 2018 | `47a34b0d`, `878d2315` |
| EU threshold, state buyers (Afsnit II) | 1.044.400 and above (supplies and services) | EU procedures | TED (+ udbud.dk) | UBL § 6, stk. 1, nr. 2, § 9 | 1 Jan 2026 (2024–25: 1.064.177) | `e25ec32e`, `75e2471b` |
| EU threshold, regions, municipalities, § 60 fire services, public-law bodies | 1.611.360 and above | EU procedures | TED (+ udbud.dk) | UBL § 6, stk. 1, nr. 3, § 9 | 1 Jan 2026 (2024–25: 1.644.638) | `e25ec32e`, `75e2471b` |
| Defence-area buyers, goods in annex III of 2014/24 | 1.044.400 | Classic EU procedures | TED | UBL § 6, stk. 2 | 1 Jan 2026 | `e25ec32e` |
| Utilities (ports, airports, energy, water, transport) | 3.222.720 and above | Utilities procedures (qualification systems, negotiated procedure with notice) | TED | FVB § 1 | FVB 1 Jul 2022; amount 1 Jan 2026 (2024–25: 3.296.717) | `91ad0622`, `e25ec32e`, `75e2471b` |
| Defence and security (directive 2009/81) | 3.222.720 and above | Restricted or negotiated procedure, competitive dialogue, DPS | TED | FSB § 1 | FSB 1 Jul 2022; amount 1 Jan 2026 | `474889d6`, `4498d7cb`, `e25ec32e` |
| Lots exempt from the EU rules | under 596.800 per lot, at most 20 % of all lots | May be awarded outside Afsnit II/III | — | UBL § 8, stk. 2 | 1 Jan 2026 (the LBK prints 596.408) | `47a34b0d`, `e25ec32e` |
| Works (a dock's site or building works, if bought as works) | TBL: two "underhåndsbud" above 300.000; no underhåndsbud above 3 mio. (licitation); EU from 40.313.840 | TBL afsnit I procedures | Licitation advert; TED above the EU threshold | TBL § 12, stk. 3–4; UBL § 6, stk. 1, nr. 1 | TBL 1 Jul 2007; EU amount 1 Jan 2026 | `715797a5`, `e25ec32e` |
| Internal limit, joint fire service (Beredskab Fyn) | over 2.000.000 | "Økonomiske dispositioner vedrørende beløb på mere end kr. 2.000.000" and "investeringer, der ligger udenfor det vedtagne budget" go to the beredskabskommission | Commission minutes | Direktionsinstruks (internal rule) | Dec 2025 | `deb262e6` |
| Internal limit, joint fire service (Hovedstadens Beredskab) | up to 5 mio. | The director may "disponere og underskrive aftaler til en økonomisk værdi på op til 5 mio. kr."; above that the bylaws' signing rules (board) | Board papers | Ledelsesinstruks § 2, stk. 3 (board paper of 5 Jan 2022) | Jan 2022 ⚠ (later version not checked) | `c16ff26d` |

Notes on the bands:
- **Thresholds come from the Commission, not from the LBK text.** LBK 116/2025 still prints the 2022–23 values (998.019 and 1.541.715 kr. in § 6) and says buyers "skal anvende de til enhver tid gældende tærskelværdier" (§ 9) `47a34b0d`. The current values are on KFST's page: "Vareindkøb: 1.044.400 kr. 1.611.360 kr." `e25ec32e`.
- **State vs other buyers.** "Statslige ordregivere: Ordregivere, der er en del af" ... "den statslige forvaltning" (§ 24, nr. 33) `47a34b0d`. So Rigspolitiet, Danmarks Fængsler, Toldstyrelsen's buyer, BRS, Naturstyrelsen and FMI use 1.044.400 kr.; regions, municipalities and § 60 fire services use 1.611.360 kr. `e25ec32e`.
- **Renting and leasing are supply contracts:** public supply contracts are contracts on "køb, leasing eller leje med eller uden" ... "forkøbsret af varer" (§ 24, nr. 26) `47a34b0d`. A rented dock counts like a bought one. Open-ended leases are valued at "den anslåede månedlige værdi multipliceret med 48" (§ 36) `47a34b0d`.
- **Value includes options.** Albertslund's own slide: "Kontraktsum inkl. optioner!" `fc3db650`.
- **Below 500.000 kr.** Nothing is published and no procedure is set by law. This is where a single drone, or one dock bought outright by a fire service, can sit ⚠ (our reading: list prices for one dock are near or under this line; not on a saved page).
- **Complaints.** Klagenævnet for Udbud: "Hvis klagen vedrører overtrædelse af EU's udbudsdirektiver, er klagegebyret på 20.000 kr."; 10.000 kr. for TBL or Afsnit IV cases `e6a4da4c`.

### What changed in the last 24 months, and what is only proposed
- **In force:**
  - New EU thresholds from 1 Jan 2026 (state 1.064.177 → 1.044.400; others 1.644.638 → 1.611.360; utilities and defence 3.296.717 → 3.222.720) `e25ec32e`, `75e2471b`. The values went down slightly (SDR and euro conversion).
  - UBL re-consolidated as LBK nr. 116 of 3 Feb 2025, with "§ 6 i lov nr. 1668 af 30. december 2024" `47a34b0d`; bill L 11 of 7 Oct 2026 amends "lovbekendtgørelse nr. 116 af 3. februar 2025", so it is still the current text `4d983948`.
  - New state purchasing circular, CIR1H nr. 9978 of 10 Oct 2025, "Cirkulæret træder i kraft den 10. oktober 2025. Samtidig ophæves cirkulære af 13. juni 2023" `b39b51b8`.
  - Klagenævnet law re-consolidated, LBK nr. 448 of 8 May 2025 `f309782f`.
  - No change found to the 500.000 kr. floor (§ 11) or to FVB/FSB since 1 Jul 2022 ⚠ (BEK 1077 shows "GÆLDENDE" `4498d7cb`; BEK 1078's status page did not load, needs JavaScript).
- **Proposed or adopted elsewhere, not in force:**
  - **Bill L 11 (2026-27)**, "Fremsat den 7. oktober 2026" `4d983948`: § 11 to cover all "offentlige kontrakter" from 500.000 kr. (works too); new § 193 a: works "med en anslået værdi på mindst 5 mio. kr. eksklusive moms" need at least three offers or an advert; TBL repealed ("Lov om indhentning af tilbud i bygge- og anlægssektoren ... ophæves"); most parts "træder i kraft den 1. juli 2027" `4d983948`. For drones and docks (supplies) the 500.000 kr. floor does not move.
  - **EU defence and security directive changed** (KFST, 3 Nov 2026): "For vare- og tjenesteydelseskontrakter stiger tærskelværdien fra 432.000 euro til 2 mio. euro"; frameworks "forlænges fra syv til ti år"; open procedure, DPS and innovation partnership allowed; the Danish order update "forventes at træde i kraft i begyndelsen af det nye år" `0c9570c5`, `00fd3c06`. Until then FSB with 3.222.720 kr. applies.
  - **New EU procurement directives proposed** (Sep 2026); EU aim to finish "inden udgangen af 2027" `9bf66fcc`.

## Every way to buy

### 1. Below 500.000 kr.: outside the procedures
- No procedure from UBL; sound administration (Norddjurs `e3ab4202`). Municipal rules may still ask for offers: Albertslund from 100.000 kr. `fc3db650`. Only two municipal rules read ⚠.
- Paper trail: invoice, budget line; for a joint fire service, the beredskabschef's own decision inside the budget (Fyn: up to 2.000.000 kr. `deb262e6`; HBR: up to 5 mio. kr. `c16ff26d`).
- Example: TrygFonden gave Beredskabsforbundet Region Sjælland "209.601 kr." (2021) to buy "en drone samt et termisk kamera" for the volunteers at Midt- og Sydsjællands Brand & Redning `23dc0336` (a grant, route 9).

### 2. Afsnit V and IV: below the EU threshold
- **2a. Afsnit V (500.000 kr. to the EU threshold, no cross-border interest):** market terms, one of the three ways in § 193; written documentation; the buyer notes why there is no cross-border interest (Norddjurs asks for "et dokumenterbart notat") `47a34b0d`, `e3ab4202`.
- **2b. Afsnit IV (clear cross-border interest):** advert on udbud.dk, own procedure, award criteria, standstill `47a34b0d`, `878d2315`. A dock purchase from a foreign maker or dealer may count as cross-border ⚠ (our reading; the buyer decides case by case).

### 3. EU procedures (Afsnit II, FVB, FSB)
- From 1.044.400 kr. (state) or 1.611.360 kr. (others): open, restricted, negotiated procedure with notice, competitive dialogue, innovation partnership (§ 73) `47a34b0d`, `e25ec32e`.
- Example: Rigspolitiet's drone supply tender, TED 22 Oct 2021, award 24 Dec 2021 (value and winner not on the saved notices ⚠) `b08554b7`, `d4c4307a`.

### 4. Framework agreements and central purchasing
- **Rules:** a framework "kan højst have en løbetid på 4 år" (§ 95, stk. 2); the notice must say which "ordregivere der skal kunne gøre brug af rammeaftalen" (§ 96); buying through an "indkøbscentral" frees the buyer from its own tender (§ 119) `47a34b0d`.
- **State bodies are bound to central agreements.** The circular: "De statslige institutioner skal i forbindelse med indkøb i prioriteret rækkefølge: 1) Anvende forpligtende centralt koordinerede aftaler, herunder forpligtende centralt koordinerede aftaler, der er indgået af SKI", then voluntary central or SKI agreements, then own agreements (§ 3) `b39b51b8`; Økonomistyrelsen: "Frivillige centralt koordinerede aftaler, fx frivillige SKI-aftaler" `e0d5c366`. Central agreements are made by "Økonomistyrelsen samt af Staten og Kommunernes Indkøbsservice A/S (SKI)" (§ 2) `b39b51b8`.
- **SKI** "hjælper stat, kommuner og regioner med at skabe konkurrence og afløfte udbudspligten"; "55 pct. af SKI er ejet af staten og 45 pct. af KL" `8ada82ad`. Municipalities buy "via SKI" (forpligtende or frivillige aftaler) or "via VIF", and "Der kan være miniudbud indenfor SKI" `fc3db650`. ⚠ No SKI or Statens Indkøb agreement for drones or docks found (SKI's agreement list is a script app; Phase 0 and this pass).
- **Police:** "Rigspolitiet gennemfører på vegne af hele politiet løbende en række udbudsforretninger" (contact "Rigspolitiet Koncernindkøb") `a5c83c83`. The 12 districts do not buy on their own ⚠ (our reading).
- **Customs:** "Indkøb til Skatteforvaltningen foretages af Administrations- og Servicestyrelsen samt Udviklings- og Forenklingsstyrelsen" `d1272187`.
- **Defence:** FMI buys "for hele Forsvarsministeriets koncern, såsom Forsvarskommandoen, Hjemmeværnet og Beredskabsstyrelsen" `5d8b5564`; for BRS since the 2025 ministry move: open ⚠ (BRS's 2024 UAVs came through DALO `229e56a0`).
- **Fire services buy together:** Frederiksborg's tank trucks from an "udbud, som vi har lavet sammen med 11 andre beredskaber" `666c1afc`.

### 5. Dynamic purchasing system
- DALO and the Danish National Police: "Dynamic Purchasing System for Unmanned Aerial Systems", estimated 24000000 EUR, under directive 2009/81; Category 1 "UAS contracts approximately over 410 thousand EUR", Category 2 under; "DALO and the Danish National Police reserve the right to deny applicants that are third-country economic operators admission to the DPS" (24 Jun 2025) `b462a90f`. Call-off: fifty FPV sets from Upteko, 470250 EUR (concluded 2 Jun 2026) `8e3efb58`. Only these two buyers may call off ⚠ (the notice names them; no other user listed). No dock words in the notice.

### 6. Joint buying and in-house
- Joint fire services are § 60 bodies and buy in their own name; a § 60 agreement that limits councils' powers needs "godkendelse fra Ankestyrelsen" `387cefe7`, `e0472406`.
- In-house: "Loven gælder ikke, når en ordregiver indgår" a contract with a body it controls (§ 12) `47a34b0d`. ⚠ No drone example found.

### 7. Rental, leasing and drone as a service
- Leasing and renting are supply contracts under the same bands (§ 24, nr. 26; § 36) `47a34b0d`.
- Trekantbrand: "Fællesskabet skal som udgangspunkt lease større anskaffelser"; leases that touch the municipalities' borrowing limits need the councils (bylaws 2025) `026d7cd2`. Kommunestyrelsesloven: the minister may require that "leasingaftaler, som udgør en særlig forpligtelse" go to the council `387cefe7`.
- ⚠ No Danish drone-as-a-service contract found.

### 8. Innovation procurement
- Innovationspartnerskab (§ 73) when the buyer needs something not "allerede er tilgængelig på markedet" `47a34b0d`. ⚠ No drone or dock case found.

### 9. Grants and donations
- TrygFonden drone donation to fire volunteers, 209.601 kr. `23dc0336`. BMVI: 0 drones planned `19e89fec`. ISF: Denmark out (retsforbehold) `3c282633`. ⚠ No gift rule read.

### 10. Defence and security, and the exemption
- FSB applies to military equipment and sensitive security purchases (directive 2009/81) `474889d6`. The UAS DPS of DALO and the police runs under it `b462a90f`.
- FMI may buy outside EU rules "efter den traktatbaserede undtagelse i TEUF art. 346", and uses an "accelereret anskaffelsesproces" (answer of 14 Oct 2025) `53ed12da`.
- A plain police or fire drone is not military equipment ⚠ (our reading); Rigspolitiet's 2021 tender was a TED supply notice `b08554b7`.

### 11. Exceptions: urgency, single supplier, compatible add-ons
- Negotiated procedure without notice "på grund af manglende konkurrence af tekniske årsager", or for "tvingende grunde" (§ 80) `47a34b0d`.
- Supplementary deliveries from the original supplier when a change of supplier would cause "teknisk uforenelighed", normally at most 3 years (§ 81) `47a34b0d`. This is the route for adding docks of the same make to an existing network ⚠ (our reading).
- Brand names only with "eller tilsvarende" (bill text restating today's rule) `4d983948`.

### 12. Complaints and control
- Klagenævnet for Udbud (fees 20.000 / 10.000 kr.) `e6a4da4c`; e.g. Arcturus UAV Inc. against FMI, case 23/14083 (22 Feb 2024) `b5f88653`.

## Step by step: a joint fire service (§ 60-selskab)
1. **Risk-based plan (RBD):** the plan fixes "dimensionering, herunder køretøjer, materiel"; BRS gives an opinion; revised at least once per municipal term (BEK nr. 1211 af 13/10/2025) `0d83bd62`. A drone line appears here (Frederiksborg: "Udskiftning af luftdrone" `666c1afc`).
2. **Budget:** the commission drafts it "inden 1. juni", sends it to the members by 15 June, and "Budgettet godkendes af Beredskabskommissionen" (Fyn) `2009899f`; Trekantbrand by 1 July `026d7cd2`. The municipalities' own budgets: second reading by 15 Oct `ffda225d`.
3. **Who signs:** the director within the budget (Fyn up to 2.000.000 kr. `deb262e6`; HBR up to 5 mio. kr. `c16ff26d`); Nordjyllands Beredskab sends "Større investeringer der ikke er i overensstemmelse med vedtagne anlægsbudget" to the board `596d9f3e`.
4. **Buy:** under 500.000 kr. own rules; 500.000 kr. to 1.611.360 kr. § 193 market terms; above, EU procedure or an SKI/joint framework (bands above).
5. **Fly:** § 26 agreement with Trafikstyrelsen for state drone flights (BEK nr. 527 af 20/05/2025) `884c0918`.

## Police and other state agencies
- Rigspolitiet buys for all police `a5c83c83`; money in finanslov § 11.23, 2026–2030 agreement names "styrkelse af politiets dronekapacitet" `eb7a3609`. State threshold 1.044.400 kr.; FSB 3.222.720 kr. for security buys; the UAS DPS with DALO `b462a90f`. Bound by the state purchasing circular `b39b51b8`.
- Danmarks Fængsler, Toldstyrelsen (via Administrations- og Servicestyrelsen `d1272187`), Naturstyrelsen, Miljøstyrelsen: state buyers, same bands ⚠ (no own purchasing rule read).

## Regions and EMS
- The regions plan the prehospital services, "herunder ambulanceberedskabet" (sundhedsloven § 169) `805570a8`. "Alle regioner har siden 2020 haft ambulancedriften i udbud"; "Der er i dag 3 private leverandører" `7224609b`. Regions use the non-state threshold 1.611.360 kr. `e25ec32e`. From 1 Jan 2027, four regions `b6d89179`.

## Airports and ports
- Utilities threshold 3.222.720 kr. (FVB) `e25ec32e`, `91ad0622`. Naviair tendered a "National drone platform" (TED, 10 Jul 2026) `e6259cc6`. Which ports and airports count as contracting entities under FVB depends on ownership and rights ⚠ (municipal self-governing ports and municipal ports are public; port and airport companies may fall under FVB as public undertakings or holders of special rights; not checked per body) `62bcde73`.

## Forsvaret, Hjemmeværnet, military police
- FMI/DALO buys; FSB or TEUF art. 346 `5d8b5564`, `53ed12da`. "Hjemmeværnet er en frivillig militær beredskabsorganisation" `77838c03` and is bought for by FMI `5d8b5564`. Militærpolitiet: no own page saved ⚠.

## Volunteer rescue bodies: are they public buyers?
- UBL binds state, regional and municipal authorities, public-law bodies and groups of them (§ 24, nr. 28); a public-law body ("offentligretligt organ") is set up to meet needs in the general interest (not industrial or commercial), is a legal person, and is more than half publicly financed or controlled (§ 24, nr. 27) `47a34b0d` (paraphrased: the two-column PDF splits these sentences).
- **DSRS:** "Dansk Søredningsselskab er en almen nyttig forening" `76d7560d`. ⚠ Its public financing share is not on a saved page, so whether it is a public-law body is open; treat it as a private buyer until checked.
- **Hjemmeværnet's volunteers** are part of a state organisation; the buyer is FMI, not the volunteers `77838c03`, `5d8b5564`.
- **Frivillige brandværn and Beredskabsforbundet:** buy with grants (TrygFonden `23dc0336`); no procurement duty found ⚠.

## Who to know at each layer (sales view)
- Joint fire service: beredskabsdirektør/-chef (signs within the limit), the commission's chair (a mayor) for larger buys `deb262e6`, `c16ff26d`, `e0472406`.
- Police: Rigspolitiet Koncernindkøb `a5c83c83`. Defence and the UAS DPS: FMI/DALO `b462a90f`.
- Municipalities: the purchasing unit ("Udbud og Indkøb") and the SKI agreements in use `fc3db650`.

## Gaps
- No SKI, Statens Indkøb or joint municipal framework for drones or docks found ⚠.
- Signing limits read for 3 of 32 fire services (Fyn, HBR, Nordjylland without amount) plus Trekantbrand's leasing rule; HBR's limit is from Jan 2022 ⚠.
- Municipal purchasing rules: two read (Norddjurs, Albertslund).
- BEK 1078's current status page did not load (retsinformation needs JavaScript); the PDF is saved.
- DSRS financing (public-law body test) not checked.
- Who buys for BRS after the move to the new ministry: open.

## Full page ids
00fd3c06-5650-4bc1-acaf-e0554126f3d5 026d7cd2-0dc0-425e-9053-65a3c7a578be 0c9570c5-796a-40a5-95e3-44d8db89f5a5 0d83bd62-1825-4833-b61e-752c17790bac 19e89fec-3bf8-41d3-8661-dcb7987548f5 2009899f-74c8-4be9-9653-623cbb1a9cb6 229e56a0-d905-4695-8f58-44f8ecf1988e 23dc0336-a6f6-456a-b9c4-d4c6ae31ce98 387cefe7-56a3-4a02-af1a-6f3028d0bd1c 3c282633-bd02-49b5-bb87-2146dbd687ae 4498d7cb-dbc4-4c44-b240-ab50bb433cfb 474889d6-b0d8-4de6-9d47-99257c5d69a6 47a34b0d-fb43-4485-9241-e86d9a6c61f8 4d983948-3dc4-42f6-93e3-ad1efad97603 53ed12da-d269-4db1-8129-fd67f3191296 596d9f3e-87ac-4c64-adf0-bb8f75da3dcf 5ab9255f-014c-4676-a1f6-2e2a128bf38c 5d8b5564-55ca-44d2-ae5b-ce2ba04ee79d 62bcde73-864e-4bff-8623-2353cf692c46 666c1afc-9364-4618-aed7-6100093fc6b5 715797a5-a635-4ca1-bca2-67d180a338ef 7224609b-e7b5-4139-ad5f-6d626a7fd20c 75e2471b-1f78-48a3-8c35-a4b9aeb8551a 76d7560d-1914-4a8a-b3c8-a49a67846e71 77838c03-3430-4f21-ad18-f7650af27d3d 805570a8-f566-49fd-b3b3-e0368cddcf3e 878d2315-661e-4fcc-9bf3-c99981a6c31a 884c0918-0131-400d-8e59-559e88673dff 8ada82ad-a139-434d-b56a-fb25bd42d9e0 8e3efb58-d98f-417e-b388-afa7b2e29577 91ad0622-fc38-4a63-aaee-345a19a31f87 9bf66fcc-5396-48ef-8203-eec50a9792b4 a5c83c83-af0f-47ff-a707-cc305471cf5f b08554b7-85db-4b06-8d98-8a614d18e074 b39b51b8-e1a7-4f34-9bdd-51aa686d115a b462a90f-5cf8-4255-8ab3-88b49d635b10 b5f88653-c741-435c-be28-c61f74e94e16 b6d89179-134d-4043-93ec-a2c29dcdc20f c16ff26d-b36b-4ed1-8fd4-85b42dcc5e40 d1272187-a671-407b-bda5-aafe3be72600 d4c4307a-3bf4-4164-93ae-7414354a34af deb262e6-52cc-4583-ad46-3b0f536794ea e0472406-b026-47e4-be70-a1fb78f5d135 e0d5c366-f0ef-4032-85dd-8fcd3fdf42f6 e25ec32e-a3f0-4538-b5b3-4ef06c033773 e3ab4202-b3a9-478f-b1dc-a5ee8eb20bd5 e6259cc6-7e6b-4646-b331-5006d8e4bca5 e6a4da4c-3b3d-427f-80e8-546d11201313 eb7a3609-c108-4e19-804b-19f7b18dcf38 f309782f-b620-4171-9aa3-8a9a674deda8 fc3db650-fa09-4f62-8107-7b9fe7249143 ffda225d-b84e-4056-8181-f79e0322029e
