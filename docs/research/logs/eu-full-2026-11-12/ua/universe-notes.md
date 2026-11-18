# Ukraine (UA): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 115 accounts imported (every batch row decided), all parents linked at import, worklist written (115 ids, all new). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`. Gaps below can be filled by a later feed slice (`b10/ua/feed.py` resumes from its state file in the scratchpad).

## Scope
Civil public-safety buyers only, government-controlled territory (map §B). Military units (військові частини of ДПСУ, ЗСУ, Національна гвардія, the police assault brigade) are left out, as the map does.

## Before this run
- 10 UA accounts from `ua-leads.json`: Національна поліція України, ГУНП в Київській області, Департамент патрульної поліції, ДСНС, ГУ ДСНС у Чернігівській області, 1 ДПРЗ ГУ ДСНС у Житомирській області, ДПСУ, КП "Муніципальна варта" (Kherson), виконкоми Ковельської and Нововолинської міських рад.

## Sources (feed `ua-full-uni`, tier primary)
Prozorro is the register of buyers. No single official list of police or ДСНС regional bodies exists on a saved page (map §B ⚠), so the rows come from the buyers themselves.

| Page | What | Saved id |
| --- | --- | --- |
| Prozorro public API extract: (1) every procuring entity in the public tender feed `public-api.prozorro.gov.ua/api/2.5/tenders` for tenders modified 9–12 Nov 2026 (626 pages, 13,171 entities), filtered to the 98 bodies used, with legal name, ЄДРПОУ (UA-EDR), region and one tender; (2) Prozorro search results (`prozorro.gov.ua/api/search/tenders`) for 20 bodies not in that window | `14944c44-7d26-4d49-a263-3d449de9fc64` |

Each row's proof URL is the buyer's own Prozorro tender page; its notes give the ЄДРПОУ where the feed had it (search results carry no code).

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `ua-municipalities.json` | 20 | `f54a0171-3e5b-4a95-907c-55ee6e4fca8b` | Executive committees or city councils of 19 oblast centres + Київська міська рада |
| `ua-regional.json` | 19 | `8ada7c7c-d98b-4690-9411-9d0f9436e3b4` | Обласні державні адміністрації (also the ОВА under martial law) |
| `ua-national.json` | 3 | `40342bf6-3871-475e-abad-23500f70b9a2` | Державна митна служба, ДУ "Генеральна дирекція ДКВС", Головний центр капітального будівництва, реконструкції та закупівель ДПСУ (parent ДПСУ) |
| `ua-police.json` | 24 | `56900108-14dd-494a-b068-a59e01d40950` | ГУНП in 23 oblasts + ГУНП у місті Києві (parent Національна поліція України) |
| `ua-fire.json` | 23 | `e00bff73-ed6c-4009-b05e-046adc1dd6c7` | ГУ ДСНС in 22 oblasts + м. Київ (parent ДСНС) |
| `ua-ems.json` | 22 | `eb5eaa6b-429f-40c7-8318-060f4a6fb709` | Oblast centres of emergency medical care and disaster medicine (21 oblasts + Kyiv city) |
| `ua-environment.json` | 1 | `b8270d0d-d3df-4e02-ba51-d9394898a680` | ДСГП "Ліси України" |
| `ua-ports-airports.json` | 3 | `b394313a-0df0-4e22-8521-d1a9ad39fa80` | ДП "АМПУ", ДП "Міжнародний аеропорт "Бориспіль"", КП Міжнародний аеропорт "Київ" (Жуляни) |
| **Total** | **115** | | |

UA now has 125 accounts, 52 with a parent.

### Cuts and choices
- **Municipalities:** cut at the city councils of the oblast centres under government control (map §A counts 1,469 communities). The executive committee is used where it is the buyer, the council otherwise (Dnipro, Ternopil, Kharkiv, Kyiv). Lviv and Cherkasy not found in the feed window. Donetsk, Luhansk and Simferopol are occupied.
- **ГУ ДСНС for Донецька, Івано-Франківська, Рівненська, Тернопільська, Чернівецька:** the directorate did not buy in the window; its exact name is in its own unit's buyer name ("… загін Головного управління ДСНС у Рівненській області"), and the native name is that name in the nominative. Said in each row.
- **ГУНП в АР Крим та м. Севастополі** left out (occupied territory).
- **Native names:** Prozorro all-caps names written with capitals fixed, words unchanged; the regional-body names use the standard form seen in mixed case for the same body.
- **Region:** the oblast from the Prozorro buyer address where given (regional rows), else blank.
- **Not included:** `scripts/seed/universe/eu/ua-not-included.json` (8 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (about 100 rows): ГУНП ~ ГУНП в Київській області 0.71–0.86; ГУ ДСНС ~ ГУ ДСНС у Чернігівській області 0.68–0.87; executive committees ~ Executive Committee of Kovel City Council 0.60–0.75; oblast administrations and EMS centres ~ each other (up to 0.825); State Customs Service ~ State Emergency Service 0.571.
- **Left for the owner:** nothing.

## Parent fixes
- None needed. Міністерство внутрішніх справ not found as a buyer, so Національна поліція, ДСНС and ДПСУ stay without a parent.

## Gaps (to do)
- ГУ ДСНС у Київській області; Закарпатська, Запорізька, Івано-Франківська, Кіровоградська, Миколаївська ОДА; КМДА; Львів and Черкаси city; Odesa and Cherkasy EMS centres were not matched; МВС.
- State fire-rescue units (ДПРЗ) under each directorate, if the owner wants them.
