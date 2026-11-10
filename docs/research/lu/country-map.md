# Luxembourg: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show LU <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage (the police and CGDIS PDFs are in columns, so some sentences come out in pieces).

Amounts are EUR excluding VAT ("hors TVA") unless a line says otherwise. Legilux (legilux.public.lu) is a JavaScript app: every law address returns the same short shell, so no law text was saved from it. Laws are cited through the parliament files (wdocs-pub.chd.lu) and the procurement portal (marches.public.lu) instead.

## Summary
- **No dock found in Luxembourg, DJI or competitor.** No saved page shows a dock, drone-in-a-box or dock-only aircraft at a Luxembourg public body. The only dock text is a Belgian DJI dealer's marketing for "Belgium and Luxembourg" (DJI Dock 3 with Matrice 4TD, for private sites) `81a90bf9`. Confidence that no public-safety dock exists today: medium ⚠ (no news sweep yet).
- **CGDIS (fire and rescue) flies DJI drones by hand.** In 2015 "le fournisseur en question, Ziegler, a livré les drones, fabriqués par le chinois DJI" (Le Quotidien, undated ⚠) `3fe3db67`; a German drone-unit list shows "CGDIS GIS GATO (M350, M300, M30T, Avata 2, Magirus TAF35C)" `832fed0d` (weak source). The drone group GATO was set up "den 19. November 2020" as the 10th specialised group of CGDIS `60b60710`.
- **The police have flown drones since early 2024, in the service Support aérien.** "Depuis début 2024, la Police a intégré l'usage ... de drones comme outil complémentaire à ... l'hélicoptère de police"; the project, "initié en 2023", brought "l'acquisition de deux drones actuellement ... en service"; the aim is "d'étendre progressivement ... le champ d'application des drones dans les ... opérations de sécurité publique" `0e0e8092`. Brand not stated ⚠.
- **Chinese-drone policy line: none found.** No law, circular or parliamentary answer on DJI or Chinese drones was found ⚠. Government drone talk in 2025 and 2026 is about counter-drone and the Findel airport closure of 18 Sep 2026 `638dcd45`, `f1cc1e11`.
- **Police, Army and CGDIS drones are state aviation under DAC supervision.** Bill 7680, "adopté par la Chambre des Députés en sa séance publique du 9 mars 2023", applies the 1948 air law "aux aéronefs privés ainsi qu'aux aéronefs d'Etat" `7b2d0ad8`; the government had said this state aviation covers "der Police Grand-Ducale, der Arméi an dem Corps Grand-Ducal d'Incendie et de Secours (CGDIS)" `64694eac`.
- **Recommendation: two national buyers, police and CGDIS, and no DJI dock lead today.** Both already fly drones, and CGDIS flies DJI `3fe3db67`, `0e0e8092`. A first dock would most likely come as a CGDIS GATO project or a police Support aérien extension, and below 79.000 EUR a buyer may negotiate "sans aucune autre justification" `ae5087af`. EU thresholds: 140.000 EUR (central state) and 216.000 EUR (others) `63a8cd2c`.

## A. Country basics

### A1. Languages
- Laws and procurement pages are in French `ae5087af`, `68c922d0`; parliament answers come in French or Luxembourgish (QP 6656 is in Luxembourgish) `64694eac`; the CGDIS magazine mixes French and Luxembourgish `60b60710`. Government news also in German and English ⚠ (only French copies saved). The language law was not saved ⚠.
- Search French, German and Luxembourgish; the Luxembourgish forms "Dronen" and "Drone" are on saved pages `64694eac`, `60b60710`.

### A2. Levels of government
| Level | Native word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | État, ministères, administrations | 1 | Yes. Police, Army, customs, prisons, DAC are state bodies ⚠ (structure not saved) | `0e0e8092`, `a2689f60` |
| Fire and rescue | Corps grand-ducal d'incendie et de secours (CGDIS) | 1 | Yes: its board must "arrêter le budget annuel et d'approuver les ... plans pluriannuels d'investissements" | `ae0aca63` |
| Municipalities | communes | 100 | Yes ⚠ (communal law not saved) | `403721bb` |
| Inter-municipal bodies | syndicats de communes | not counted ⚠ | Yes: the Interior circular is addressed "aux syndicats de communes" | `68c922d0` |
| Cantons | cantons | not a budget level ⚠ | No ⚠ | none |

- 100 communes after the 2023 mergers: "le nombre des communes luxembourgeoises sera réduit à 100" (first vote 8 Feb 2023, Grosbous-Wahl and Bous-Waldbredimus) `403721bb`.

### A3. Reforms in the last 5 years
- 2018: CGDIS created ("Avec la réforme instituant le CGDIS en 2018") `3fe3db67`.
- 2023: down to 100 communes `403721bb`.
- 9 Mar 2023: state aviation bill 7680 adopted `7b2d0ad8`.
- End 2025: a new national drone law and regulation in force (bill 7790), with penalties and fees `a4388b7f`, `fb123166`.
- 8 May 2026: a drone committee set up "par arrêté du Gouvernement en Conseil du 8 mai 2026", to help draft "la stratégie nationale en matière de drones" `f1cc1e11`.
- Pending: bill 8653 on police helicopter missions flown by a private operator, Conseil d'État opinion of 21.4.2026 `494cfbc4`.

### A4. EU, EEA or neither, and which EU rules apply
- EU member. Procurement under "la loi du 8 avril 2018 sur les marchés publics" `5a548523`; EU drone rules apply `ccc2ccba`, `fb123166`.

## B. The accounts, per segment
| Segment | Bodies | Count | Separate buyer? | Proof |
| --- | --- | --- | --- | --- |
| Police | Police grand-ducale (national); drones in the "service Support aérien" | 1 | Yes ⚠ (whether it buys through the Interior ministry: not saved) | `0e0e8092` |
| Fire, rescue, EMS, civil protection | CGDIS; drone group GATO; kit at "CIS Luxembourg", "CIS Berdorf" and "CSL Lintgen" | 1 | Yes (own board and budget) | `ae0aca63`, `60b60710` |
| Air rescue | Luxembourg Air Rescue (LAR) | 1 | Private ⚠; party to a 2018 airspace agreement with Army, ANA and Police | `64694eac` |
| Army | Armée luxembourgeoise; buyer "MAEE-Direction de la Défense" | 1 | Yes | `a2689f60`, `e25ac1a3` |
| Customs | Administration des douanes et accises | 1 | ⚠ not saved | none |
| Prisons | Administration pénitentiaire | 1 | ⚠ not saved | none |
| Border guard, coast guard | none; the police have a boat for the Moselle | 0 | n/a | `0e0e8092` |
| Airport | lux-Airport, ANA, DAC | 1 each | ⚠ legal form not saved | `f1cc1e11` |
| Municipalities | communes | 100 | Yes ⚠ | `403721bb` |
| Forestry, environment | Administration de la nature et des forêts | 1 | ⚠ not saved | none |
| National protection | Haut-Commissariat à la Protection nationale (HCPN); Cellule d'évaluation interministérielle (drones) | 1 | Coordination body ⚠ | `b19f3389`, `638dcd45` |

- Official lists: the commune count is from the government `403721bb`; no downloadable register of communes and public bodies was saved ⚠.
- Drone operators registered at the DAC: "24 entités publiques" among 2.195 operators (2022) `ccc2ccba`; 4 144 operators by 13 March 2025 `277d1ca4`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
- **Police:** project "initié en 2023", drones in service "depuis début 2024" in the service Support aérien `0e0e8092`. Who signs and which budget article: not found ⚠. Political owner: the Minister for Internal Affairs, Léon Gloden, who answers police questions `b19f3389`.
- **CGDIS:** the need comes from the field: "Bei enger Nofuerderung duerch ... de COS" (when the incident commander asks for a drone) `60b60710`; in 2015 "le capitaine Georges Comes" was "en charge du projet" `3fe3db67`; the board adopts the budget and multi-year investment plans `ae0aca63`. Signing limits inside CGDIS: not found ⚠.
- **Army:** buyer MAEE-Direction de la Défense, EU tender, award on price `a2689f60`.
- **Communes:** the Interior ministry tells communes the 79.000 EUR band `68c922d0`; council and college roles not saved ⚠.
- **Champions:** CGDIS "Sektiounschef" of GATO `60b60710`; police "les membres ... du service Support aérien" `0e0e8092`. Only one name: Georges Comes (older article, may be out of date) `3fe3db67`.
- A sample of signing limits across bodies: not done ⚠.

## D. How the money flows
- **CGDIS:** "il soit prévu que le CGDIS soit financé à parts égales par l'État et les communes", but in practice "cela n'est pas le cas" `7ca389e7`. Spending 2023: investments 21.0 M EUR of "Total des dépenses" 170.4 M EUR (2021: 16.5 of 133.5; 2022: 19.7 of 152.1) `ae0aca63`.
- **Police, Army:** state budget ⚠ (budget law not saved).
- **Budget calendar:** CGDIS board items in 2023 show the budget and multi-year plans being adopted `ae0aca63`; state calendar ⚠.
- **Grants, EU funds, provider-funded models:** none found ⚠.

## E. Buying routes and money bands
- **Law:** loi modifiée du 8 avril 2018 sur les marchés publics and its règlement grand-ducal `5a548523`, `ae5087af`.
- **Bands:**
  - Below 79.000 EUR: "procédure négociée" or restricted procedure without notice "sans aucune autre justification" (art. 151 of the règlement, raised by "Règlement grand-ducal du 29 mai 2024") `ae5087af`, `68c922d0`.
  - 79.000 to 144.986,80 EUR: the same procedures with at least three candidates `ae5087af`.
  - EU thresholds 2026/2027: supplies and services 140.000 EUR (central authorities) and 216.000 EUR (others); works 5.404.000 EUR `63a8cd2c`.
  - Utilities (Book III): supplies and services 432.000 EUR `1c909939`.
  - Small lots inside an EU-level purchase: below 80.000 EUR for supplies or services, up to 20 % of the total `5a548523`.
  - Normal procedures: "procédure ouverte" and "procédure restreinte avec publication d'avis"; exceptions: "procédure négociée" and "procédure restreinte sans publication d'avis" `5fabba71`.
- **Award examples:** Army micro drones, award notice 396278-2023, 258 620,69 EUR, winner Tworx B.V. `a2689f60`; Army anti-drone jammers, 664104-2023, 524 890,00 EUR, winner MC2 Technologies `e25ac1a3` (counter-drone, not DFR).
- Defence rules, frameworks, central purchasing, leasing, gifts, complaints: not researched ⚠.

## F. Permissions to fly drones and docks
1. **State aircraft:** bill 7680 gives the DAC the task "assurer la sécurité et la sûreté de l'ensemble des activités aériennes étatiques" `7b2d0ad8`; state aviation includes Police, Army and CGDIS drones `64694eac`. Publication date in the Mémorial and any state-drone regulation ⚠.
2. **Register:** the DAC registers operators (2.195 in 2022, 24 public) `ccc2ccba`; not public ⚠. Police access to the register was debated in bill 7790 `fb123166`.
3. **Training:** the Army follows "NATO STANAG 4670" `64694eac`; the Luxembourg Drone Center (from 2 May 2025) is open to "opérateurs publics (administrations, communes, etc.)" `277d1ca4`, `e7a53715`.
4. **BVLOS and docks:** "Une autorisation opérationnelle pour toute opération relevant de la catégorie SPÉCIFIQUE" (BVLOS included) `a4388b7f`. No rule names docks ⚠.
5. **Airspace:** "Ces zones sont les seules légalement applicables" (Geoportail zones) `a4388b7f`; "Letter of Agreement between Luxembourg Armed Forces, ANA, LAR, Police Grand-Ducale" (2018) `64694eac`.
6. **Privacy:** GDPR applies; face recognition from drone images is in principle banned (art. 9 GDPR) `64694eac`. CNPD drone guidance not saved ⚠.
7. Local dock-site permits, civil operators, public records, permit times: not found ⚠.
8. **Chinese drones:** no policy found ⚠.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). The `*.public.lu` and `gouvernement.lu` sites share one robots file: it blocks a few named SEO bots and, for everyone, addresses with a query string (`/*?*`) and search and shop paths.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Parliament, bills | wdocs-pub.chd.lu (PDFs) | Chambre des Députés | Questions, answers, bill files | Free | No robots file (`404`) | PDF per document | `64694eac`, `f1cc1e11` | Saved search + PDF save | None |
| 1 | Parliament | chd.lu | Chambre des Députés | Search, dossier and question pages | Free | Blocks `/*/dossier/*`, `/*/question/*`, search and agenda paths | ⚠ | none | Manual | None |
| 2 | Law | legilux.public.lu | Journal officiel ⚠ | Mémorial A, consolidated laws | Free | Blocks `/search`, `/eli/etat/adm/`, `/reg_ue/`, `/dir_ue/`, `/*.docx` and some single acts | JavaScript app; open data ⚠ | none saved | Manual or Wayback | ⚠ |
| 2 | Law (open data) | data.public.lu | Government ⚠ | Data sets | Free | No robots file (`404`) | Download ⚠ | none | ⚠ | ⚠ |
| 3 | Thresholds, procedures | marches.public.lu | Ministry of Mobility and Public Works ⚠ | Rules, thresholds | Free | Shared `public.lu` file | None | `63a8cd2c` | Proof pages | None |
| 3 | Tenders | pmp.lu (redirects to pmp.b2g.etat.lu) | State ⚠ | National notices | Free ⚠ | Allows all | ⚠ | not searched | Tender connector ⚠ | ⚠ |
| 3 | Tenders (EU) | TED | EU Publications Office | Notices above the EU thresholds | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `a2689f60` | Tender connector | None |
| 4 | Government news | gouvernement.lu, dac.gouvernement.lu | Government, DAC | Press releases | Free | Shared `public.lu` file | RSS ⚠ | `638dcd45`, `a4388b7f` | Newsroom feed ⚠ | None |
| 4 | Circulars | maint.gouvernement.lu | Ministry of Internal Affairs | Circulars to communes | Free | Shared `public.lu` file | PDF | `68c922d0` | Proof pages | None |
| 4 | Communes | syvicol.lu | Syvicol ⚠ | Copies of QPs on communes | Free | Blocks search only | PDF | `7ca389e7` | Manual | None |
| 5 | Agency reports | police.public.lu, 112.public.lu | Police, CGDIS | Annual reports, magazine | Free | Shared `public.lu` file | PDF | `0e0e8092`, `ae0aca63`, `60b60710` | Manual, yearly | None |
| 6 | Training | drone-center.lu, men.public.lu | Ministry of Education ⚠ | Courses | Free | drone-center.lu: robots.txt answers an HTML page (no file); men.public.lu shared file | None | `e7a53715` | Manual | None |
| 7 | Media | lequotidien.lu | Le Quotidien | News | Free | WordPress default (`/wp-admin/`) | Google News | `3fe3db67` | Saved search | None |
| 7 | Media | rtl.lu | RTL | News | Free | Blocks `/actu/`, ad and hidden-video paths | Google News | none | Saved search | None |
| 7 | Media | lessentiel.lu | L'essentiel | News | Free | **Blocks story and video paths for ClaudeBot, Claude-Web and anthropic-ai** | Google News | none | Saved search | None |
| 7 | Media | virgule.lu | Virgule | News | Free | **Forbids ClaudeBot, Claude-Web and anthropic-ai** (`Disallow: /`) | Google News | none (DJI story seen only in a search snippet) | Saved search | None |
| 7 | Media | paperjam.lu | Paperjam | Business news | Partly paid ⚠ | **ClaudeBot only on dossier, know-how, hub and guide paths**; all else blocked | Google News | none | Saved search | None |
| 8 | Dealers | drone-parts-center.com | Drone Parts Center (BE) | Products, blog | Free | Allows ClaudeBot and anthropic-ai; blocks cart, checkout, account | None | `81a90bf9` | Lead only | None |
| 9 | Associations | drohneneinheit.de | Private site (DE) ⚠ | List of drone units | Free | WordPress default | None | `832fed0d` | Lead only | None |
| 10 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | No robots file (`404`) | Wayback API | none used | Fallback in the collectors | None |

Families not covered: communal council minutes (100 commune sites), budgets, grants, complaints body, job ads ⚠.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** French, Luxembourgish and English as seen on pages.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): `LU` is not in `COUNTRY_LANGUAGE`. `languageForAgency` does split LU agencies by name, but its French patterns ("police locale", "zone de police", "police fédérale", "pompiers", "service d'incendie", "protection civile") match neither "Police grand-ducale" nor "Corps grand-ducal d'incendie et de secours", so both national buyers fall back to the English list. There is no Luxembourgish (`lb`) list. The French list has "aéronef sans pilote", but Luxembourg laws write "aéronefs sans équipage à bord".

1. **Drone:** drone, drones (fr) `0e0e8092`; Dronen, Drone (lb) `64694eac`, `60b60710`; "aéronefs sans équipage à bord" `7b2d0ad8`, `ccc2ccba`; "Micro UAS" `a2689f60`.
2. **Dock:** only "DJI Dock 3" and "drone-in-a-box" on the Belgian dealer page `81a90bf9`. No French or Luxembourgish dock word seen on a Luxembourg page ⚠; use the French list.
3. **DFR:** not seen ⚠.
4. **DJI as written:** M350, M300, M30T, Avata 2 `832fed0d`; DJI Dock 3, Matrice 4TD `81a90bf9`.
5. **Suppliers seen:** Tworx B.V. `a2689f60`; MC2 Technologies `e25ac1a3`; Ziegler `3fe3db67`.
6. **Agencies:** Police grand-ducale, service Support aérien `0e0e8092`; CGDIS, GATO "Groupe d'Appui Technologique Opérationnel", CIS, COS `60b60710`; Armée luxembourgeoise `a2689f60`; communes, syndicats de communes `68c922d0`.
7. **Procurement:** procédure ouverte, procédure restreinte avec / sans publication d'avis, procédure négociée `5fabba71`; marchés publics de faible envergure `5a548523`; "Avis d'attribution de marché" `a2689f60`.
8. **Decision and budget:** conseil d'administration, plans pluriannuels d'investissements `ae0aca63`; arrêté du Gouvernement en Conseil `f1cc1e11`.
9. **Permission:** autorisation opérationnelle, catégorie SPÉCIFIQUE `a4388b7f`; aéronefs d'Etat `7b2d0ad8`.
10. **Counter-drone (keep apart):** "brouilleurs anti-drones" `e25ac1a3`; "Clear the Sky" `f1cc1e11`; Cellule d'évaluation interministérielle (drones) `638dcd45`.
11. **Events:** none seen ⚠.

Suggested additions: `LU: "fr"` in `COUNTRY_LANGUAGE`; "grand-ducale" and "incendie et de secours" in the French name patterns; "aéronefs sans équipage à bord" in the French drone list; a small `lb` list (Dronen, Drone).

## I. Market context
1. **Users:** CGDIS GATO, DJI, hand-flown `3fe3db67`, `832fed0d`, `60b60710`; police Support aérien, two drones, brand ⚠ `0e0e8092`; Army, 12 micro UAS (2023) `a2689f60`; 24 public operators registered (2022) `ccc2ccba`. Docks: none ⚠.
2. **DJI dealers:** Drone Parts Center (Nivelles, BE) offers DJI Dock 3 in "Belgium and Luxembourg" `81a90bf9`; Ziegler supplied the CGDIS DJI drones in 2015 `3fe3db67`. A Luxembourg-based dealer: not found ⚠.
3. **Competitors:** Tworx (Army micro drones, brand ⚠) `a2689f60`. No dock network seen ⚠.
4. **Training, strategy:** Luxembourg Drone Center `277d1ca4`; national drone strategy in progress `f1cc1e11`, `277d1ca4`.
5. **Parliament:** QP 6656 (2022, detection, state aviation) `64694eac`; QP 6782 (2022, operators) `ccc2ccba`; QP 2760 (2025: "39 appels relatifs à des vols de drones" to the police in 2025) `b19f3389`; QP 4604 (Aug 2026, Findel, counter-drone) `f1cc1e11`.
6. **Prices:** Army 12 micro UAS 258 620,69 EUR excl. VAT, a purchase (about 21 552 EUR each, our sum ⚠) `a2689f60`; ten anti-drone jammers 524 890,00 EUR excl. VAT `e25ac1a3`. No dock price ⚠.

## J. Gaps and owner decisions
1. **Approve the recommendation:** two national accounts (Police grand-ducale, CGDIS) plus the Army as a non-lead; no DJI dock lead today. Phase 1 would be a Google News watch on both plus the yearly reports.
2. **Approve the word list** in H and the suggested changes (LU to French, the two name patterns, "aéronefs sans équipage à bord", a small Luxembourgish list). Today both national buyers are searched in English.
3. **Legilux is a JavaScript app.** Decide: open data (data.public.lu), Wayback copies, or pasting by hand for the procurement law, its règlement, the CGDIS law of 27 March 2018 and Mémorial A517.
4. **Confirm the CGDIS fleet and any dock plan.** Only an undated article and a weak German list name DJI `3fe3db67`, `832fed0d`; read newer Honnertzwielef112 issues or ask CGDIS.
5. **Police drone brand:** not stated in the 2024 report `0e0e8092`; check the 2025 report when out, or ask.
6. **Gaps (not reached):** pmp.lu drone notices; signing limits; state budget lines; customs, prisons, forestry; the answers to QP 3005 and QP 4604; CNPD drone guidance; Parrot newsroom on the Army; the virgule.lu DJI security story (Nov 2026).
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `f7501043` 112.public.lu GATO magazine PDF: holds another PDF's text (pdf-save clash, 6 Nov 2026). It holds the Liechtenstein police annual report. Use `60b60710`.
- `f2a014a7`, `70c88ee9`, `89b8ded4` TED API saves (165384-2023, 396278-2023, 664104-2023): titles and CPV only, no drone words. Use the PDF saves `a2689f60`, `e25ac1a3`.

## Full page ids
Every id cited above, in full (sorted):
```
0e0e8092-e9f1-406c-8abf-c30b8ec261eb 1c909939-2be9-4543-bd8c-78fa10db2c88
277d1ca4-1d8d-4e8f-849d-57cfb76bc541 3fe3db67-d8e1-4161-af54-8e6466b3d1ab
403721bb-3133-40b5-a53f-97bc9857be90 494cfbc4-8a0e-437e-b50d-52ff97f957a7
5a548523-2064-487d-bff8-ae64c8f5e404 5fabba71-72ae-45ce-851d-90406344965c
60b60710-198a-40d4-9845-d096c4797f10 638dcd45-3f94-4936-99d3-141f6db808c7
63a8cd2c-5b92-44e3-a5b8-b168807a88a5 64694eac-8389-45de-bd43-9de12ac7ed42
68c922d0-394e-4697-bc60-d3693cbebd86 70c88ee9-c064-4092-b7fc-8e7669d84d0c
7b2d0ad8-ca62-40bf-b1de-f71f0b3b243d 7ca389e7-44ae-461f-9036-458096811436
81a90bf9-3a7c-4e15-8b47-389461eb5606 832fed0d-601d-4218-8dde-94ba38ef3a1d
89b8ded4-5522-4477-86d4-937058ea45fb a2689f60-da42-4f37-b194-64e8859ce8d9
a4388b7f-d9f8-4cb3-84f8-cdba03810ee2 ae0aca63-97a8-4015-b362-29193bc13e7b
ae5087af-af0d-49d1-b348-414ef518a2bf b19f3389-62fb-46db-9d80-0ef4d11de632
ccc2ccba-6e46-497c-9bcb-95908e27af37 e25ac1a3-f7dd-4109-8010-84c7e87e75a2
e7a53715-7280-4515-913e-e9b55ddd360a f1cc1e11-e11c-458f-8eb6-86095dd31029
f2a014a7-25a4-403c-b4f1-b80474ed7d37 f7501043-b457-4faa-8faa-60cd28ce5fa8
fb123166-461c-4827-9721-b0aa1bbb72e2
```
