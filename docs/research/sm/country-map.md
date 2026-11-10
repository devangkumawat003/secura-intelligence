# San Marino: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show SM <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words, in Italian. Amounts are EUR; no saved page says whether they include VAT ⚠. San Marino is small, so this map is short on purpose.

## Summary
- **No public-safety drone, dock or DJI found in San Marino.** The only drone line: at Rallylegend (Oct 2026) "scendono in campo anche quattro operatori-piloti impegnati con i droni", next to a control room shared by the organiser and "Gendarmeria e Polizia Civile" `8a27a822`. Whose pilots they are is not clear ⚠. Plain drones, no dock.
- **Small buys go to a negotiation with three firms:** the "trattativa privata" is "effettuata ... con almeno tre imprese", and may be used "per la fornitura e somministrazione beni o servizi di importo compreso tra euro 501,00 ed euro 5.000,00" (DD 26/2015, art. 17, coordinated text of 22/03/2018) `48db1158`. Newer changes (DD 61/2021, DD 87/2023, Regolamento 6/2023) are listed `9d1c5660`; whether they moved these bands ⚠.
- **Not EU:** the EU Council approved "l'Acord d'associació amb Andorra i San Marino" `1679c921`; the agreement was signed in Brussels with San Marino's foreign minister "Luca Beccari" `7c12258b`. Customs arrangement with the EU or Italy: not on a saved page ⚠.
- **Chinese-drone policy line: none found** ⚠.
- **Recommendation: one account, Gendarmeria, on Google News watch (Polizia Civile as a second only if a drone appears); no DJI dock lead.**

## A. Country basics
1. **Language and acts:** Italian. Laws are promulgated by "Noi Capitani Reggenti" `a6f6f0e1`; government decisions are "Delibera del Congresso di Stato" `2c19a9b4`.
2. **Levels:** the State and its "Aziende Autonome ed Enti Pubblici" `2c19a9b4`. The Castelli as buyers: ⚠.
3. **Reforms:** a "Registro Unico" of suppliers by "Decreto Delegato 26 maggio 2023 n.87" `9d1c5660`; its rules in "REGOLAMENTO 6 luglio 2023 n.6" `cc2a0d97`; the list of buyers updated by "Delibera del Congresso di Stato n.13 del 04/04/2025" `2c19a9b4`.
4. **EU status:** see Summary `1679c921`, `7c12258b`.

## B. The accounts, per segment
- **Police:** Gendarmeria `4e5bd3d2` and Polizia Civile, with the "Guardia di Rocca in supporto" `8a27a822`.
- **Fire:** "Vigili del fuoco", with "militi volontari" at events `8a27a822`. Protezione Civile: a "Servizio di Protezione Civile" exists `ad4bd356`; how it is organised ⚠.
- **Buyers:** central "Stazioni Appaltanti per la fornitura e somministrazione di beni e servizi trasversali per la PA, Aziende Autonome ed Enti Pubblici" `2c19a9b4`; AASS buys for itself `9d1c5660`. Which one buys for the police: ⚠.
- Other segments: ⚠.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
1. **Steps in the law:** a "fase deliberativa" with "piani di approvvigionamento", then a "Fase di aggiudicazione" (DD 26/2015, coordinated text) `48db1158`.
2. **Who signs:** the "Sindaci di Governo" or office heads "muniti di apposita delega" sign supply contracts `48db1158`. Real drone example: none ⚠.

## D. How the money flows
- ⚠ Not reached (budget not saved).

## E. Buying routes and money bands
From the coordinated text of DD 26/2015 (updated to 22/03/2018) `48db1158`; later changes ⚠:
- Up to "euro 500,00": negotiation with one firm.
- "tra euro 501,00 ed euro 5.000,00": "trattativa privata" with at least three firms.
- Up to "euro 15.000,00": the contract is an exchange of letters; above it, a signed contract.
- Above "euro 50.000,00": a bid deposit ("cauzione") is due.
- Larger buys: "asta pubblica" or "licitazione privata" `48db1158`, `cc2a0d97`. Suppliers are listed in the "Registro Unico"; the three-firm rule applies only when at least three firms are in it (Regolamento 6/2023, art. 11) `cc2a0d97`.

## F. Permissions to fly drones and docks
1. **Law:** "Legge 29 luglio 2014 n.125", amended by "DECRETO DELEGATO 5 luglio 2018 n.81" `a6f6f0e1`. "Il Direttore Generale stabilisce e mantiene un programma di sicurezza dello Stato (SSP)" `a6f6f0e1`.
2. **Remote pilots are in the law:** a sanction for anyone "essendo titolare di licenze per mezzi aerei a pilotaggio remoto" who flies impaired `a6f6f0e1`.
3. State drones, BVLOS, docks, airspace shared with Italy (ENAC): ⚠. The CAA and ENAC agreement of 2 Dec 2021 is a scanned PDF ⚠.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Law | bollettinoufficiale.sm | State | Official bulletin | Free | robots.txt answers `403` | PDF per act | `cc2a0d97` | PDF save | None |
| 2 | Parliament, law | consigliograndeegenerale.sm | Consiglio Grande e Generale | Laws, decrees | Free | robots.txt answers `403` | PDF | `b01b558d` (title only) | Manual | ⚠ |
| 3 | Procurement | gov.sm | State | Buyer lists, rules | Free | No robots file (`404`) | None | `2c19a9b4` | Proof pages | None |
| 4 | Procurement | aass.sm | AASS | Rules list, tenders | Free | Blocks `/wcm/` only | PDF | `9d1c5660` | Proof pages | None |
| 5 | Law (copy) | osla.sm | OSLA (business association) | Coordinated texts | Free | `Crawl-delay: 10`; Drupal default | PDF | `48db1158` | Lead only | None |
| 6 | Aviation | smar.aero | CAA ⚠ | Decrees, agreements | Free | Blocks plugins and admin only | PDF | `a6f6f0e1` | PDF save | None |
| 7 | Police | gendarmeria.sm | Gendarmeria | Menu, news | Free | robots.txt answers `403` | None | `4e5bd3d2` (menu only) | Manual | None |
| 8 | Media | sanmarinortv.sm | San Marino RTV | News | Free | Allows all | Google News | `8a27a822` | Saved search | None |

Families not covered: budgets, tenders for drones, grants, dealers, competitors, events, job ads ⚠.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Italian only. **Compared with the app's lists:** `SM` is not in `COUNTRY_LANGUAGE`, so San Marino falls back to English; adding `SM: "it"` gives the Italian list (drone, droni, UAV, a pilotaggio remoto; polizia, vigili del fuoco, protezione civile...). "Gendarmeria" and "Polizia Civile" are not in it.

1. **Drone:** droni `8a27a822`; "mezzi aerei a pilotaggio remoto" `a6f6f0e1`.
2. **Dock, DFR:** none seen ⚠.
3. **Agencies:** Gendarmeria, "Polizia Civile", "Guardia di Rocca", "Vigili del fuoco" `8a27a822`.
4. **Procurement:** "trattativa privata", "asta pubblica", "licitazione privata", "Stazione Appaltante" `48db1158`; "Registro Unico" `cc2a0d97`.

## I. Market context
1. **Users:** none proven ⚠. Rallylegend drones (Oct 2026), owner unclear `8a27a822`.
2. DJI dealers, competitors, prices: none found ⚠.

## J. Gaps and owner decisions
1. **Approve the recommendation:** one account (Gendarmeria) on Google News watch; no Phase 1 wave unless a signal appears.
2. **Approve the word list** in H and add `SM: "it"`, plus "Gendarmeria" and "Polizia Civile" as agency words.
3. **Gaps:** the current bands after 2021 and 2023 (the coordinated text is from 2018); who buys for the police; Protezione Civile; state drone rules and the airspace deal with Italy; customs arrangement.
4. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- None: every saved San Marino page is cited above (two are thin: `b01b558d` title only, `4e5bd3d2` and `ad4bd356` menus only).

## Full page ids
Every id cited above, in full (sorted):
```
1679c921-b5eb-4529-ad85-8d802e5a4bc1 2c19a9b4-fc22-44ae-9920-ac31d2bc83c4
48db1158-1514-48e5-856a-ec97cb60fbdd 4e5bd3d2-2e0b-4f45-b04f-95200e637eda
7c12258b-b18f-44d4-b024-10a2086dafc0 8a27a822-b4e8-49ca-9d46-2e8c1a9b70a1
9d1c5660-4c49-42f4-bd5b-f88cb1a6572c a6f6f0e1-664a-41ef-bf9d-c0d5991248f6
ad4bd356-8d44-43af-a89f-ead4b5f2dfe7 b01b558d-5b5c-4bf9-bc47-1f2b4947f8d4
cc2a0d97-52e4-4c12-90f9-37321351c013
```
