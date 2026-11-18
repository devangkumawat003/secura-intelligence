# Bulgaria (BG): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 414 accounts imported (every batch row decided), all parents linked at import, 27 English names corrected afterwards, worklist written (414 ids, all new; there was no earlier BG worklist). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 6 BG accounts from `bg-leads.json`: Министерство на вътрешните работи, ГДНП, ГДГП, ГДПБЗН, Агенция „Митници“, Община Бургас.

## Sources (feed `bg-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| МВР "Областни дирекции на МВР" | СДВР + 27 ОДМВР | `e0de02c0` |
| ГДПБЗН "Териториални звена" (Wayback copy of 20 Apr 2026) | СДПБЗН + 27 РДПБЗН | `7d656b5b` |
| ГДГП "За дирекцията" + 7 РДГП pages | "функционират 7 Регионални дирекции “Гранична полиция”"; Бургас, Драгоман, Елхово, Кюстендил, Русе, Смолян, Аерогари | `58edbe6d`; `8f3419b6`, `47b509f0`, `f1eaed24`, `053bc61f`, `41b84b22`, `bae13e46`, `0433092e` |
| МЗ "Центрове за спешна медицинска помощ (ЦСМП)" | 27 ЦСМП (the plain save `782e4ce2` kept only the title; the page text is saved as pasted text) | `ca12d3b6-38c4-4057-94b9-f924a92942a2` |
| НСИ ЕКАТТЕ 2025, JSON archive (ek_obl, ek_obst) | 28 области and 265 общини with codes and NUTS3 | `60d41ef3-981e-44b6-b0e9-025de8c3682e` (extract, pasted text at the zip address) |
| TED notice search API v3, buyer-country BGR (135 buyer names) | Names and ЕИК/БУЛСТАТ of ОДМВР, РДПБЗН, ЦСМП, областни администрации, ГДИН, МО, Военна полиция, ИАГ and РДГ, the six state forest enterprises, ИАРА, ports, Летище Пловдив | `792da84b-59b1-4f0c-8423-24acde2afebf` (extract, pasted text at the API address) |
| pss-bg.bg (Phase 0) | ПСС при БЧК | `7426c52a` |

Register numbers: ЕИК/БУЛСТАТ from the body's own TED notices is in the notes where a notice names it alone (21 ОДМВР, 9 fire directorates, 22 ЦСМП, 11 regional administrations, national bodies). EKATTE codes for every община and област.

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `bg-national.json` | 6 | `64de797a-a170-4f7b-a786-8e727dae69be` | Министерство на отбраната, Служба „Военна полиция“, ГДИН, Изпълнителна агенция по горите, ИАРА, Планинска спасителна служба към БЧК |
| `bg-regional.json` | 28 | `10fe19cf-b41f-44a9-86ec-c75acfa5cfe9` | 28 областни администрации |
| `bg-police.json` | 28 | `de241b2d-c044-4a02-aa1c-7004a4cdbe32` | СДВР + 27 ОДМВР (parent МВР) |
| `bg-fire.json` | 28 | `5ae05f7f-df88-4740-b515-db3c5732e1f4` | СДПБЗН + 27 РДПБЗН (parent ГДПБЗН) |
| `bg-border.json` | 7 | `65889b03-5417-4897-a37f-8afc8e04c1e3` | 7 РДГП (parent ГДГП) |
| `bg-ems.json` | 27 | `81657ae2-28bf-4c41-9dac-fe5c41561f60` | 27 ЦСМП |
| `bg-ports-airports.json` | 4 | `295c7269-a3cb-4678-ab8e-188dbb87e7e0` | ДП „Пристанищна инфраструктура“, ИА „Морска администрация“, ИА „Проучване и поддържане на река Дунав“, Летище Пловдив ЕАД |
| `bg-forestry.json` | 22 | `2827c09d-cee1-4ac8-9fd2-44ff6a335786` | 6 state forest enterprises (СЗДП, СЦДП, СИДП, ЮЗДП, ЮЦДП, ЮИДП) + 16 регионални дирекции по горите (parent ИАГ) |
| `bg-municipalities.json` | 264 | `a3206049-7e49-4d8d-8064-07655559c855` | All 265 общини minus Община Бургас (existing) |
| **Total** | **414** | | |

BG now has 420 accounts, 82 with a parent.

### Cuts and choices
- **Municipalities: all 265 общини, no cut** (map §A2: each has its own budget and buyer; Burgas bought drones for its fire directorate). 3,041 кметства and the city districts left out.
- **Regional administrations:** all 28 (the governor's office, name in the TED form "Областна администрация - област X"); 11 confirmed on TED. The capital's is written "област София-град" (EKATTE: "София (столица)"; noted in the row).
- **Two общини named Бяла** (Варна and Русе): the province is added in brackets to tell them apart ("Община Бяла (Варна)").
- **Native names:** list pages give the short forms (ОДМВР, РДПБЗН, ЦСМП); the full form is the one the bodies use on TED, capitals fixed and „…“ quotes as in the existing ГДПБЗН and ГДГП accounts.
- **Region:** "област X" from EKATTE (общини, области) or the province the directorate serves (ОДМВР, РДПБЗН). Blank for national bodies, РДГП, ЦСМП and TED-only rows.
- **English names of the 27 ЦСМП** were imported with the Cyrillic town by mistake and corrected the same day through the account edit RPC (`update_account_fields`, reason recorded; the old name stays as a former alias).
- **Not included:** `scripts/seed/universe/eu/bg-not-included.json` (9 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason: 244 общини ~ Община Бургас; 27 fire directorates ~ ГДПБЗН 0.60–0.73; 7 РДГП ~ ГДГП; ОДМВР, ЦСМП, regional administrations and forest bodies that matched each other on shared words (highest: two forest enterprises 0.846, ОДМВР Разград ~ Благоевград 0.755).
- **Left for the owner:** nothing.

## Parent fixes
- None needed: ОДМВР and СДВР → МВР, РДПБЗН and СДПБЗН → ГДПБЗН, РДГП → ГДГП, РДГ → ИАГ were linked at import.

## Gaps (to do)
- National park directorates (Рила, Пирин, Централен Балкан): no TED notice of their own.
- Airports Sofia, Varna, Burgas (concessionaires), Ruse, Gorna Oryahovitsa; port operating companies.
- ГДИН prisons and district services not split.
