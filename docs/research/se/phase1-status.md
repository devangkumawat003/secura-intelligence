# Sweden (SE): Phase 1 status

Updated 6 Nov 2026 (resumed after the RAM pause). One script at a time; no helper agents.

| # | Layer | Status |
| --- | --- | --- |
| 1 | Accounts | **Done**: 364 new accounts imported through the app (505 SE accounts in all) |
| 2 | Buying process | **Done**: `buying-process.md`, `buying-tracks.md`, `thresholds.json` (10 bands) from country-map C/D/E |
| 3 | Official records | **Partly done**: TED re-searched (85 SE drone/UAS notices since 2024; 4 new saved in `se-l3-ted`); decisions, budgets and permits rely on Phase 0 pages |
| 4 | Market and media | **Partly done**: Phase 0 block I covers rules, privacy, parliament, training, events, media, dealers, competitors; added the 16 Feb 2026 Riksdag protocol and a job-ads check (no DFR job ad). Google News answered 503 all session |
| 5 | Google News per account | **Not done**: Google News answers HTTP 503 (also by plain curl), so `gnews.mts` cannot run yet |
| 6 | Check | **Done for money and dock quotes**: 57 of 57 quotes found on their saved pages (`scripts/research/se-quote-check.mts`) |
| 7 | Read and review | **Partly done**: AI reader ran on 72 drone-relevant pages (11 feeds); 63 certain facts accepted, 0 rejected; `evidence.md` built from the database. Law and list pages (about 100) not read by the AI (no DFR facts expected); people rows left for the owner |

## Counts
Feeds: 21 (16 Phase 0 + se-l1-lists, se-l3-ted, se-l4-news, se-l4-riksdag; plus none for gnews yet). Pages: 177 in research feeds. Suggestions waiting: 76. Accepted claims: 31 (from 63 accepts).

## Layer 1: accounts imported (6 Nov 2026)
| File | Rows | Batch |
| --- | --- | --- |
| `se-regions.json` (21 regions minus Gotland; ambulance buyers; regional_government) | 20 | fd4b70ab |
| `se-military.json` (Försvarsmakten, FMV, Hemvärnet → FM, Militärpolisbataljon 1 → FM) | 4 | ef7226df |
| `se-civil-protection.json` (21 länsstyrelser) | 21 | eb77c57f |
| `se-police.json` (Säkerhetspolisen) | 1 | a748c9b3 |
| `se-coast-guard.json` (Kustbevakningen) | 1 | e9712ea6 |
| `se-customs.json` (Tullverket) | 1 | 2697014d |
| `se-prisons.json` (Kriminalvården) | 1 | e8d06a6e |
| `se-search-rescue.json` (SSRS, Frivilliga Flygkåren) | 2 | d70704e4 |
| `se-environment.json` (Naturvårdsverket, HaV, Skogsstyrelsen) | 3 | d78746f0 |
| `se-ems.json` (SOS Alarm Sverige AB) | 1 | 61026f90 |
| `se-ports-airports.json` (Swedavia AB + 10 airports → Swedavia; 8 port companies) | 19 | bfb2672c |
| `se-municipalities.json` (all 290 kommuner, orgnr + kommunkod) | 290 | 05498e37 |

Accounts per segment (all SE): police 9 (Polismyndigheten, 7 regions, Säpo) · fire 131 · civil protection 22 (MCF + 21 länsstyrelser) · SAR 3 (Sjöfartsverket, SSRS, FFK) · EMS 21 (20 regions + SOS Alarm; Region Gotland sits in municipalities) · coast guard 1 · customs 1 · prisons 1 · military 4 · ports and airports 19 · municipalities 290 · environment/forestry 3. Total 505.

- Register numbers: state agencies from SCB Myndighetsregistret (`27f5c539`); kommuner and regions from SKR open data (`79ae6bc4`, `14cc0d40`), codes cross-checked with SCB 2026 (`12a79234`). Region = län of the register postal town or of the kommunkod; blank otherwise (Swedavia, airports, ports, SSRS, FFK, SOS Alarm, Hemvärnet, MP battalion).
- Look-alikes: 172 rows came back as "needs a decision" (sister units: länsstyrelser, kommuner, regions; and Region Stockholm ~ Polisregion Stockholm, FMV ~ Sjöfartsverket, Kustbevakningen ~ Hemvärnet, Skogsstyrelsen ~ MCF, Stockholms Hamn ~ Polisregion Stockholm). All decided New with a written reason (own organisationsnummer / kommunkod) via `scripts/research/se-decide-new.mts`. No exact same-name match came up, so none is left for the owner.
- Habo kommun (0643, Jönköpings län) and Håbo kommun (0305, Uppsala län): kept both; the English names carry the län because the import folds å → a.
- Parents checked: Hemvärnet and Militärpolisbataljon 1 → Försvarsmakten; the 10 airports → Swedavia AB; police regions → Polismyndigheten. No `setParentAction` fix needed.
- Not included (each `-not-included.json` says why): Kriminalvården's prison sites (list loads by script), JRCC (page not fetchable), AISAB (no name on its saved page), ~40 more riksintresse ports (operator not confirmed on a page), non-Swedavia airports, Sveaskog.

## Layer 2
- `thresholds.json`: LOU 100 000 / 700 000; LUF and LUFS direct award 1 200 000; EU thresholds 1 589 140 (state) / 2 451 816 (others) / 4 903 632 (LUF, LUFS) / works 61 340 804 / bilaga 2 8 513 250; LUFS security exemptions 200 000 000. All quotes found on their saved pages.

## Layer 3–4 findings this session
- TED (Swedish buyers, drone/UAS words or CPV 35613000/34711200, since 2024): 85 notices. In-scope ones: police UAS frameworks `02f3f9f5`, `2ca6e126`; Sjöfartsverket UAS + dock `a4afcc26`; Kustbevakningen `026aa253`; Region Stockholm "Drönare till AISAB" `c01f59aa`, `bc146940`; Kammarkollegiet security services incl. drones `bca31183`, `b0b0e2cf`; **new:** Länsstyrelsen i Västmanlands län, DIS for drone photography (Jan 2024) `65fb7db4`; Ulricehamns kommun mapping/drone consultants `7282045b` (not DFR). Many others are utilities' line inspections (not in scope).
- Riksdag: protocol 2025/26:71 "Måndagen den 16 februari" holds the interpellation 2025/26:302 answer with the national roll-out decision `7a9656e5` (resolves the ⚠ day in the country map).
- Job ads (JobTech API, "drönare"): no police, fire or rescue drone job ad open on 6 Nov 2026.

## Dock facts (vendor sorted)
- **DJI (weak, not confirmed):** Malmö police "remote-piloted drones with DJI Dock" — only a UK dealer `ce55efaf`; dealer offer "DJI Dock 3 med Matrice 4TD" `c75cea03`. Police fly DJI M30 / M300/350 (no dock word) `fbf50ab4`, `5425f3e8`.
- **Vendor not stated:** police "Drone in a box", Malmö, Helsingborg, Norrköping, Södertälje `09f3f87a`; "nio drönarstationer" (Malmö) `4cca00d4`; Sjöfartsverket "automatiserad dockningsstation" tender `a4afcc26`.
- **Competitor:** Everdrone AED bases (VGR "Sex operativa drönarbaser" `e92394fa`; Region Stockholm `bc146940`).
- No Confirmed DJI dock claim in Sweden yet.

## Top accounts
1. Polismyndigheten (+ Polisregion Syd, Öst, Stockholm, Väst) — national DFR roll-out, docks in 4 cities.
2. Sjöfartsverket — dock framework (deadline 6 Nov 2026).
3. Region Stockholm and Västra Götalandsregionen — AED drone services (Everdrone, competitor).
4. Kustbevakningen, Tullverket — UAS frameworks.
5. Södertörns brandförsvarsförbund (drone competence centre) and Räddningstjänsten Storgöteborg.

## Review pass (6 Nov 2026)
- Accepted 41 facts on Polismyndigheten (stages, tenders, the heliguy DJI Dock Malmö dock fact), 22 on 11 other accounts (Sjöfartsverket intent + dock tender, Tullverket, VGR, MCF grants, Länsstyrelsen Västmanland DIS, RSG, SSRS, SOS Alarm, Försvarsmakten money, Ulricehamn tender).
- Left (rule): plain-drone "dock" rows (DJI M30/M300, rule 5); counter-drone rows for Säpo, Kustbevakningen, Försvarsmakten (rule 9); second reader "wrong" rows (rule 7); "skal/ska inngå" future procurement (rule 3); Södertälje deployed (second reader wrong); VGR "6 drönarbaser" (no dock word); Vinnova total and kommun-aggregate money (rule 6); Bollebygd/Svenljunga geodata framework (buyer not certain); all people rows (rule 8).
- Counts: 505 accounts · 9 with an accepted fact · 31 accepted claims (stage 23, dock 1, tender 7) · 76 suggestions waiting.

## Gaps
- Google News blocked (503) → layers 4 (news) and 5 not run.
- Annonsdatabaser (e-Avrop, Mercell/TendSign, Visma) for below-threshold tenders: behind login (see manual-sources.md).
- Prison site list, JRCC, more port operators, AISAB.
- About 100 law/list pages never read by the AI reader (`NEVER_READ=1 read-unread.mts se` would read them; low value).
- Layer 5 (`gnews.mts se se-gnews-a 0 9999`, start with ONLY_IDS_FILE = the 215 non-municipality accounts) when Google News answers again.

## Owner decisions
- Phase 0 J list stands: Sjöfartsverket dock tender (deadline today); confirm the police dock maker (records request); Ds 2025:29; approve the word list.
- Choices made here: regions typed regional_government (they are the ambulance buyers); Kriminalvården as one account; ports limited to 8 named operators.
