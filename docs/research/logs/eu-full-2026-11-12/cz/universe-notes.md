# Czechia (CZ): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 273 accounts imported (every batch row decided), 1 parent set afterwards, worklist written (275 ids: 273 new + HZS hl. m. Prahy and Statutární město Kladno, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 9 CZ accounts from `cz-leads.json` and `cz-leads-2.json`: Ministerstvo vnitra, Policie ČR, HZS ČR, HZS hl. m. Prahy, Vězeňská služba ČR, Statutární město Kladno, Městská policie Kladno, Statutární město Ústí nad Labem, Správa NP České Švýcarsko.

## Sources (feed `cz-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| RPP "seznam orgánů veřejné moci" open data (`rpp-opendata.egon.gov.cz/odrpp/datovasada/ovm.json`, 19,570 bodies, with IČO and categories) | Extract of categories KO11 obce s rozšířenou působností (205), KO103 statutární města (26, all also ORP), KO12 kraje a hl. m. Praha (14), KO111 HZS krajů (14), KO120 krajská ředitelství policie (14), plus named national bodies | `fe4e1f9f-7744-4ef2-b8c3-f1143b489810` (extract, pasted text at the dataset address; the 45 MB file itself not saved) |
| ARES REST API, seat address per IČO | Name, seat address and kraj of all 275 selected bodies (used for the region) | `5f446761-9a51-4736-8293-ce2026d494f2` |
| ARES records, one per body not in the OVM list | 14 ZZS, Horská služba ČR o.p.s., 5 airports, Lesy ČR | 21 pages, e.g. ZZS Praha `924ee0ee`, Letiště Praha `146363ba`, Lesy ČR `e3fd5ee0` |
| mocr.mo.gov.cz structure page; vp.mo.gov.cz | Vojenská policie (no IČO of its own) | `be1dbf31`, `bb00d16f` |

Every row has its IČO in the notes (except the Vojenská policie). Region = the kraj of the ARES seat address (the Ministerstvo obrany has none in ARES: blank).

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `cz-regional.json` | 14 | `5de38dff-479a-448b-a69a-3954baed3fb3` | 13 kraje + Hlavní město Praha (kraj and obec, one account) |
| `cz-national.json` | 4 | `86c12e20-e609-41e7-9cc6-7b0b0038ca19` | Ministerstvo obrany, Vojenská policie (parent MO), Generální ředitelství cel, Záchranný útvar HZS ČR (parent HZS ČR) |
| `cz-police.json` | 14 | `367ade2d-f0a0-4431-8d90-afafeb4e5200` | 14 krajská ředitelství policie (parent Policie ČR) |
| `cz-fire.json` | 13 | `20e7986c-19c6-4542-93e7-6c86b9069998` | 13 HZS krajů (Praha existed; parent HZS ČR) |
| `cz-ems.json` | 14 | `fc15a2e4-dbd5-499e-9236-a71c27abf584` | 14 zdravotnické záchranné služby (parent: the founding kraj) |
| `cz-search-rescue.json` | 1 | `3c454fa6-b3b4-4c22-89fc-dc6fff4d5751` | Horská služba ČR, o.p.s. |
| `cz-ports-airports.json` | 5 | `0ae8d6e7-cb80-42cb-b708-51df9f87d692` | Letiště Praha, Brno, Ostrava, Karlovy Vary, East Bohemian Airport (Pardubice) |
| `cz-environment.json` | 5 | `24d2cec1-64c4-4a61-a852-d62fabbbc237` | AOPK ČR, Správa KRNAP, NP Šumava, NP Podyjí, Lesy ČR |
| `cz-municipalities.json` | 203 | `3368c3e5-176c-41ef-96fe-58fa818fbd94` | The 205 ORP minus Kladno and Ústí nad Labem (existing) |
| **Total** | **273** | | |

CZ now has 282 accounts, 47 with a parent.

### Cuts and choices
- **Municipalities: the 205 obce s rozšířenou působností (ORP)**, the legal tier that carries delegated state administration (RPP category KO11); all 26 statutární města are in it. 6,053 smaller obce left out. They run JSDH units and buy small drones (map §B), but this pass stops at the ORP level.
- **Native names:** as the RPP register writes them ("Město Kuřim", "Statutární město Brno"). 7 names written all in capitals ("MĚSTO BROUMOV", "HLAVNÍ MĚSTO PRAHA", "STATUTÁRNÍ MĚSTO LIBEREC") had their capitalisation fixed, words unchanged; one ("město Otrokovice") got a capital first letter. ARES names for ARES-only bodies, kept as written ("LETIŠTĚ BRNO a.s.", "EAST BOHEMIAN AIRPORT a.s.").
- **English names** of municipalities are the place name alone, matching the existing "Kladno".
- **Not included:** `scripts/seed/universe/eu/cz-not-included.json` (12 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (all distinct register bodies with their own IČO):
  - Ústecký kraj ~ Statutární město Ústí nad Labem 0.682; Jihomoravský ~ Moravskoslezský kraj 0.607
  - Záchranný útvar HZS ČR ~ HZS ČR 0.6
  - 10 KŘP, 13 HZS krajů and 7 ZZS ~ their kraj or HZS Praha 0.40–0.58
  - Horská služba ~ HZS ČR 0.714; Lesy ČR ~ Policie ČR 0.611; 3 national parks ~ NP České Švýcarsko
  - Hradec Králové ~ its kraj 0.682; Karlovy Vary ~ its kraj 0.65; 9 other towns ~ a kraj or Ústí nad Labem
- **Left for the owner:** nothing.

## Parent fixes
| Account | Parent | Source |
| --- | --- | --- |
| Zdravotnická záchranná služba Středočeského kraje | Středočeský kraj | § 8 (1) zákona 374/2011 (page 69dffd5c); not linked at import |

All other parents were set at import (KŘP → Policie ČR, HZS krajů and Záchranný útvar → HZS ČR, ZZS → kraj, Vojenská policie → Ministerstvo obrany).

## Gaps (to do)
- Městská policie of the other cities (only Kladno is split out): they are departments of the obec, which is the account.
- Water-rescue associations (VZS ČČK branches, about 50 in ARES): no national body chosen.
- Obce below ORP level (6,053) if the owner wants JSDH buyers.
