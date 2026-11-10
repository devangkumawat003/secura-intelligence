# How a Luxembourg public-safety body buys a drone or a dock (process map)

Luxembourg · 6 Nov 2026 · Every line cites a page saved in the app. Ids are `source_item` ids (first 8 characters); open one with `./scripts/research/sweep.sh show LU <full id>`. ⚠ = not yet checked against a saved page. Money is EUR excluding VAT ("hors TVA"). Saved searches: `lu-law` (Research LU · Legilux and law texts), `lu-tenders` (pmp.lu and TED), plus the Phase 0 sources (`p0-a-*`). Money bands for the check: `thresholds.json`. How to watch each route: `buying-tracks.md` (same route numbers).

Main saved law texts (all from data.legilux.public.lu, the Journal officiel's own file store; legilux.public.lu itself is a JavaScript app):
- Loi modifiée du 8 avril 2018 sur les marchés publics, consolidated to 20 Aug 2023: PDF `30de68cb` (all 104 pages; an earlier 40-page save is `fc633c9e`); the HTML copies `622e9bda` (consolidated) and `52bc2609` (2018 original) were saved cut short (about 5 700 characters), so article quotes are checked against the PDF
- Règlement grand-ducal d'exécution modifié du 8 avril 2018, consolidated to 11 Jun 2024 `c011a0fc`
- Règlement grand-ducal du 29 mai 2024 (art. 151: 60 000 → 79 000) `0ce7af17`
- Avis of 24 Nov 2025 on the 2026/2027 EU thresholds (Mémorial A517) `e6af0b20`
- Loi du 26 décembre 2012 sur les marchés publics de la défense et de la sécurité `33262de0`
- Loi modifiée du 27 mars 2018 portant organisation de la sécurité civile et création du CGDIS, consolidated to 1 Jan 2025 `3589da99`
- marches.public.lu threshold pages (Phase 0): Livre I `ae5087af`, Livre II `63a8cd2c`, Livre III `1c909939`, procedures `5fabba71`

Abbreviations: CGDIS = Corps grand-ducal d'incendie et de secours; RGD = règlement grand-ducal; Book I/II/III = Livre I (all purchases), II (above EU thresholds), III (utilities) of the 2018 law.

## The organisations in one picture

```
STATE (rules, money)
  Chambre des Députés ── votes the state budget law; parliament questions
  Ministère de la Mobilité et des Travaux publics ── procurement law, thresholds, marches.public.lu, pmp.lu; Commission des soumissions (art. 159)
  Ministère des Affaires intérieures ── Police grand-ducale; tutelle of CGDIS; communes (circulars on the 79 000 band)
  Ministère des Affaires étrangères et européennes ── Direction de la défense ── buys for the Armée (TED buyer "MAEE-Direction de la Défense")
  HCPN ── national crisis coordination (Centre National de Crise)
  DAC ── state aviation supervision, drone operator register
        │
NATIONAL OPERATORS (each buys for itself)
  Police grand-ducale ── Direction générale (Findel) + 4 regional directorates; drones in Support aérien (SUPA, part of UGAO)
  CGDIS ── one national fire, rescue and ambulance body: établissement public, own board and budget; drones in the GATO group
  Armée luxembourgeoise ── buys through the Direction de la défense
  Administration des douanes et accises, Administration pénitentiaire, ANF, AEV, AGE ── state administrations
  lux-Airport (S.A.), ANA (state), Société du Port de Mertert (S.A., port authority)
        │
COMMUNES (100) ── no fire service of their own since 2018; co-fund CGDIS and sit on its board by zone
```

## The money bands (in force 6 Nov 2026, EUR excl. VAT)

| Band | Who | What the law allows | Article | Page |
| --- | --- | --- | --- | --- |
| below 79 000 | every public buyer | negotiated or restricted procedure without notice, no other justification | RGD 2018 art. 151 (as amended 29 May 2024) | `c011a0fc`, `0ce7af17`, `ae5087af` |
| 79 000 to 144 986,80 (2026) | every buyer (central authorities only up to 140 000) | the same procedures, with at least three candidates | law art. 20 (3): "quatorze mille euros … valeur cent de l'indice", indexed under art. 160 | `30de68cb`, `ae5087af` |
| from 144 986,80 up to the EU threshold | sub-central buyers (communes, CGDIS) | open procedure as the rule (art. 18), or restricted with notice; national notice on pmp.lu (art. 10) | law art. 10, 18, 19 | `30de68cb` |
| ≥ 140 000 | central state authorities (ministries, administrations: Police, customs, prisons, Army via Défense) | Book II EU procedures; TED | law art. 52; avis 24 Nov 2025 | `e6af0b20`, `ae5087af` |
| ≥ 216 000 | sub-central buyers (communes, CGDIS, public establishments) | Book II EU procedures; TED | law art. 52 | `e6af0b20` |
| ≥ 432 000 | utilities (airport and port operators for those activities, art. 95) | Book III | law art. 98 | `e6af0b20`, `30de68cb` |
| ≥ 5 404 000 | works, all buyers | Book II | law art. 52 | `e6af0b20` |
| lots < 80 000 | inside an EU-level purchase | up to 20 % of the value may skip Book II | law art. 53 (5) | `30de68cb` |
| defence and security | Army, Défense; sensitive security purchases | loi du 26 décembre 2012 from the directive 2009/81/CE thresholds (amount for 2026/27 not on a saved page ⚠); below them, the 2018 law Book I | 2012 law art. 8; 2018 law art. 59 | `33262de0`, `30de68cb` |

Which bodies are "central": the 2018 law defines "autorités publiques centrales" as the buyers in annex I of directive 2014/24 `30de68cb`; marches.public.lu says these are "les ministères et les administrations" `ae5087af`. Whether CGDIS (an établissement public, art. 3 of its law `3589da99`) counts as sub-central is our reading ⚠; its EU tenders are on TED as a separate buyer.

### What changed in the last 24 months
- **11 Jun 2024:** the no-justification band rose from 60 000 to 79 000 euros (RGD 29 May 2024, art. 1: "les termes « 60 000 euros » sont remplacés par ceux de « 79 000 euros »") `0ce7af17`.
- **1 Jan 2026:** EU thresholds fell: supplies and services 143 000 → 140 000 (central), 221 000 → 216 000 (sub-central); works 5 538 000 → 5 404 000 `63a8cd2c`, `e6af0b20`.
- **Every 1 Jan:** the art. 20 (3) band moves with the consumer price index (art. 160) `30de68cb`; 144 986,80 for 2026 `ae5087af`. The 2025 value is not saved ⚠.
- 7 Aug 2023: the law was last amended (consolidated version 20 Aug 2023) `30de68cb`; no newer amendment of the law is listed in Legilux's data (SPARQL, 6 Nov 2026).

## Every way to buy

### 1. Below 79 000: negotiated purchase without justification
- Any buyer may use "procédure négociée" or "procédure restreinte sans publication d'avis" below 79 000 `c011a0fc`, `ae5087af`. No notice is published (law art. 10 a, b) `30de68cb`.
- Splitting is limited: for spending "au cours d'une même année et pour un même objet" that was foreseeable, all purchases of the same kind from one supplier are added up (art. 20 (1) a) `30de68cb`.
- A starter drone kit, a few hand-flown drones, or a first dock with a short service contract would usually fall here. CGDIS's own drones were never seen on TED (77 CGDIS notices since 2024, none for drones, TED search 6 Nov 2026), which fits this band ⚠.

### 2. From 79 000 to 144 986,80: three candidates
- Same two procedures, with at least three candidates invited or admitted (art. 20 (3)) `30de68cb`. Central authorities may not use this above 140 000 `ae5087af`.

### 3. National open procedure: up to the EU threshold
- The open procedure is the rule (art. 18 (1): "en règle générale … par la procédure ouverte") `30de68cb`; a notice comes first (art. 10) and is published on the portail des marchés publics (pmp.lu) ⚠ (the publication rule is in the RGD; the pmp.lu listing shows "LU.OUV" national open notices `413cd057`).

### 4. EU procedures (Book II)
- From 140 000 (central) or 216 000 (sub-central) for supplies and services `e6af0b20`. Procedures: open, restricted, competitive negotiation, competitive dialogue, innovation partnership (art. 63–69) `30de68cb`.
- Examples: Army "Fourniture de douze drones Micro UAS" (TED 165384-2023, award 396278-2023, 258 620,69 EUR, Tworx B.V.) `a2689f60`; Army "Fourniture de Micro UAS" (TED 462816-2026, published 6 Jul 2026) `4d2672f7`.

### 5. Framework agreements and central purchasing
- Frameworks are allowed under Book I and II; call-offs only between the buyers "clairement identifiés à cette fin dans l'avis" and the framework's suppliers (art. 22 (2)) `30de68cb`.
- Central purchasing bodies may be used (art. 23) `30de68cb`. No Luxembourg drone framework or central drone purchase was found ⚠. CGDIS runs its own frameworks (pagers, respiratory kit, medical supplies on TED) (TED search, 6 Nov 2026).

### 6. Joint purchases
- Two or more buyers may buy together (art. 24, "marchés conjoints occasionnels") `30de68cb`. Police and Army already share the H145M helicopters ("hélicoptère Airbus H145M - Police/Armée" on the SUPA page) `3ec3d4fb`.

### 7. In-house and public-to-public
- Contracts between public buyers under control or cooperation conditions fall outside the law (art. 8, 9) `30de68cb`. CGDIS acts for the communes by law (art. 71) `3589da99`, so communes do not buy fire drones themselves.

### 8. Rental, leasing, drone-as-a-service
- A service contract follows the same bands. The police plan to fly helicopter missions with a private operator (bill 8653) `494cfbc4`; no drone service contract was found ⚠.

### 9. Research, pilots, grants and gifts
- Research and experimentation purchases may use the negotiated procedure whatever the amount in Book I (art. 20 (1) c: "à des fins de recherche, d'expérimentation, d'étude ou de mise au point") `30de68cb`.
- The CGDIS board decides on accepting gifts ("l'acceptation et le refus de dons et de legs", art. 18) `3589da99`.
- EU funds: the police list ISF and BMVI national programmes on their site ⚠ (page not saved).

### 10. Defence and security
- Army and Défense buy under the 2012 defence law above the 2009/81 thresholds `33262de0`; secret purchases are excluded (2018 law art. 60) `30de68cb`. Army drone tenders so far went to TED as normal supply notices `a2689f60`.

### 11. Exceptions: urgency, single supplier
- Book I: urgency, a single supplier for technical or exclusive-rights reasons, research (art. 20 (1) c–f) `30de68cb`. Book II: negotiated without notice (art. 64) `30de68cb`. Adding docks to an existing dock network could use the single-supplier ground ⚠.

### 12. Complaints and control
- The Commission des soumissions watches that procurement rules are followed (art. 159) `30de68cb`. Courts and the procedure for review: not researched ⚠.

## CGDIS: who decides
- CGDIS is "un établissement public à caractère administratif", under the minister's tutelle, with "l'autonomie financière et administrative" (art. 3) `3589da99`.
- The board decides, subject to the minister's approval, "l'arrêt du budget annuel et des prévisions budgétaires pluriannuelles" and "les plans pluriannuels d'investissement" (art. 18) `3589da99`.
- The director general leads with six functional directors (art. 20) `3589da99`; "La Direction des moyens logistiques est en charge de la préparation, de l'exécution et du suivi des marchés publics pour le compte du CGDIS" `3589da99`.
- Four zones de secours by law (art. 14: Sud, Centre, Nord, Est); the communes of each zone elect two board members `3589da99`.
- Money: state and communes, plus a special tax (art. on recettes, "l'impôt spécial dans l'intérêt des services de secours") `3589da99`; 50/50 in principle, not in practice `7ca389e7`.
- The drone group GATO's missions include "l'exploration et la reconnaissance à distance du site d'intervention par voie aérienne" `b294ad34`.

## Police grand-ducale
- National body under the Minister for Internal Affairs `b19f3389`; the Support aérien (SUPA) flies two Airbus H145M helicopters and, since 2024, drones; SUPA is part of the UGAO `3ec3d4fb`. The 2025 annual report says SUPA moves in 2026 into rented space in Luxembourg Air Rescue's hangar 3 at Findel with "des zones de stockage dédiées aux drones" `b2c128fe`.
- As a state administration it is a central authority: EU procedures from 140 000 `ae5087af`.

## Communes
- Same law and bands; the Interior ministry tells communes the 79 000 band `68c922d0`. Fire and rescue is CGDIS's job, so a commune drone would be for other work (roads, building surveys). No commune public-safety drone was found ⚠.

## Airports and ports
- lux-Airport (S.A.) and the Port de Mertert company are utilities for their airport and port activity (art. 95), Book III from 432 000 `30de68cb`, `e6af0b20`.

## Who to know at each layer (sales view)
- CGDIS: the GATO section head (Sektiounschef) and the Direction des moyens logistiques (buying) `60b60710`, `3589da99`.
- Police: SUPA (operators, observers, remote pilots), UGAO.
- Names: owner review only; no new names collected in Phase 1.
