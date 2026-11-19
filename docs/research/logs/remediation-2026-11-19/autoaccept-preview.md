# Auto-accept preview, 19 Nov 2026 (dry run only)

The owner asked: "When can I turn on Auto-accept so my queued data starts acting on accounts?"

**Short answer: not yet, for two reasons.**

1. **It would be wrong too often.** Across everything it would accept today, 10.0% of the rows fall in a kind the owner's criteria say to reject (13.6% of facts have at least one such row). Measured against the recorded review decisions, 23.5% of what it would accept was not accepted by the reviewer (the earlier figure was 29.2%). No question, and only one country × question slice, meets the owner's bar of ≤ 5% wrong on ≥ 20 rows.
2. **As it is built, it stops after two runs.** Each run takes the 25 accounts with the oldest open AI suggestion. Nearly every account keeps at least one suggestion Auto-accept skips, so the same 25 accounts stay at the front of the list. Run 1 accepts 164 facts on 24 accounts, run 2 accepts 7 more, and from run 3 on it accepts nothing. That is 171 of the 2,156 facts it could accept, on 25 of 955 accounts. Names stall the same way: none of the 50 oldest names would link, so it never reaches the 374 names that would.

The one slice that meets the bar is **Sweden · money** (33 rows, 16 facts). It is small, and checking it by hand turns up weak rows (see Recommendation). The best order is: fix the account and name selection first, then tighten stage and dock, then switch on one slice at a time.

Nothing was switched on and nothing was written. Every number comes from read-only replays of the job's own planning code. Method and caveats are at the end.

## What one dry run does today

`scripts/dev/auto-accept.mts --preview` (dry run, with the facts, names and qualify switches assumed on; the contact-status switch stays as stored): **would accept 164 facts on 24 accounts, link 0 of 50 names, 0 contact statuses.** Of the 50 names it looked at, 48 have no match and 2 are generic. On the 25 accounts, 619 groups were left for review: second reader disagrees 175, conflict 189, not buildable 141, no person 51, date only 50, not a dock 13.

The full replay (`planAccountFacts` logic over all **1,426 accounts with open AI suggestions**, 7,938 proposed facts) finds:

| | Count |
| --- | ---: |
| Facts Auto-accept would accept | 2,156 (2,968 rows incl. their date rows) on 955 accounts |
| … stage / money / people / dock | 1,552 / 392 / 196 / 16 |
| Facts left for review | 5,782: second reader disagrees 2,086 · conflict 1,338 · not buildable 1,246 · no person 580 · date only 383 · not a dock 149 |
| Contact-status suggestions open | 0 (nothing for `auto_accept_contacts` to do) |
| Pending names with parked suggestions | 3,797: would link 374 (881 parked suggestions behind them) · no match 3,045 · generic name 216 · several matches 155 · no country 7 |

## Starvation: what the 25-account limit reaches

Simulated run after run, where each run accepts every eligible fact on the 25 accounts with the oldest open AI suggestion. The suggestions it skips stay open, so those accounts keep their place:

| Run | Accounts in the window | … with something to accept | Facts accepted | Accounts reached so far |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 25 | 24 | 164 | 24 |
| 2 | 25 | 1 | 7 | 25 |
| 3 and later | 25 | 0 | 0 | 25 |

- 955 accounts have something to accept. Auto-accept reaches 25 of them (2.6%), and 171 of the 2,156 facts (7.9%).
- New suggestions arrive with newer dates, so they never reach the window either.
- Names: the 50-name window holds names that never link (48 have no match), so the 374 names that would link are never looked at. The 881 parked suggestions behind them stay parked.
- The fix belongs in `accountsWithOpenAi` / `pendingNames` (`src/modules/extraction/server/auto-accept.ts`): skip accounts and names already planned with nothing eligible (for example, remember the last plan per account and its newest suggestion time), or order by newest suggestion. That is an app-code change, so it was not made here.

## Wrong rate, global, against the earlier 29.2%

| Measure | Would accept | Wrong | Wrong % |
| --- | ---: | ---: | ---: |
| Recorded review decisions, 18 Nov (the 29.2%): frozen test set, rules of 18 Nov | 3,171 | 925 | **29.2%** |
| Same frozen test set, today's rules (dock-word rule of 19 Nov etc.) | 3,155 | 905 | 28.7% |
| Test set rebuilt today (today's rows, second-reader verdicts and decisions, window to 20 Nov), today's rules | 2,943 | 691 | **23.5%** |
| Owner's acceptance criteria, today's would-accept rows (row in a reject kind, or its page is) | 2,968 rows | 298 | **10.0%** of rows · 13.6% of facts |
| Owner's acceptance criteria, rows in a review kind (a person must judge) | 2,968 rows | 726 | 24.5% |
| Second reader: rows never checked (verdict empty) | 2,968 rows | 10 | 0.3% |
| Second reader: rows the second reader added itself ("missed"; no independent check) | 2,968 rows | 532 | 17.9% |

How to read the decisions number: every "wrong" in the review decisions is a suggestion the reviewer **left** (looked at the account and did not accept it). None of them is a **rejection**: 0 of 691. A left row is weak evidence of "not accepted", not proof it is false. The criteria number is the stricter, row-level judgement.

Today's would-accept rows that have a decided twin (the same page, field and value, or the same page and words, decided by a person): 237 accepted twins and 2 rejected twins. 621 of the rows were left by Claude on accounts it reviewed.

## Per country × question

Cells with at least 20 would-accept rows. A row is a research_answer row in a fact Auto-accept would accept, including the fact's date row. Columns:

- **Wrong % (criteria)**: rows whose kind, or whose page's kind, is "reject" in `criteria-2026-11-18.json`.
- **Needs a person %**: rows in a "review" kind.
- **Wrong % (review decisions)**: false-accept rate of today's rule on the rebuilt test set for that cell (n = rows the rule would accept there). These are cases from the 553 accounts Claude reviewed, not the same rows as the other columns.
- **Unchecked %**: second-reader verdict empty.
- **Added by second reader %**: rows the second reader found itself.

| Country | Question | Accounts | Facts | Rows | Wrong % (criteria: reject kinds) | Needs a person % (criteria: review kinds) | Wrong % (review decisions, n) | Unchecked by second reader % | Added by second reader % | Owner rule (≤ 5% wrong, ≥ 20 rows) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| PL | money | 43 | 80 | 190 | 0.5% | 61.6% | 55.0% (20) | 2.1% | 28.9% | fails: decisions |
| NO | money | 19 | 53 | 144 | 2.1% | 23.6% | 23.3% (365) | 1.4% | 32.6% | fails: decisions |
| BE | money | 11 | 48 | 92 | 0.0% | 29.3% | 73.2% (41) | 0.0% | 63.0% | fails: decisions |
| GB | money | 30 | 48 | 77 | 3.9% | 28.6% | 19.7% (66) | 0.0% | 27.3% | fails: decisions |
| NL | money | 11 | 21 | 36 | 0.0% | 38.9% | 30.6% (49) | 0.0% | 13.9% | fails: decisions |
| IT | money | 15 | 19 | 35 | 5.7% | 28.6% | 50.0% (6) | 0.0% | 65.7% | fails: criteria, decisions not measured (n<20) |
| SE | money | 15 | 16 | 33 | 0.0% | 3.0% | 1.7% (58) | 0.0% | 57.6% | **meets** |
| FR | money | 7 | 9 | 23 | 0.0% | 47.8% | 50.0% (8) | 0.0% | 34.8% | fails: decisions not measured (n<20) |
| HR | money | 2 | 10 | 22 | 0.0% | 59.1% | 60.6% (33) | 0.0% | 59.1% | fails: decisions |
| LU | money | 1 | 6 | 22 | 0.0% | 50.0% | 87.5% (24) | 0.0% | 27.3% | fails: decisions |
| BE | people | 44 | 99 | 104 | 1.9% | 8.7% | 15.4% (149) | 0.0% | 60.6% | fails: decisions |
| GB | people | 17 | 37 | 57 | 3.5% | 1.8% | 17.7% (62) | 0.0% | 10.5% | fails: decisions |
| NO | people | 9 | 20 | 21 | 0.0% | 14.3% | – (0) | 0.0% | 66.7% | fails: decisions not measured (n<20) |
| GB | stage | 137 | 275 | 318 | 8.8% | 12.6% | 19.6% (184) | 0.3% | 1.9% | fails: criteria, decisions |
| BE | stage | 79 | 199 | 230 | 17.0% | 33.9% | 24.0% (459) | 0.4% | 26.1% | fails: criteria, decisions |
| SE | stage | 113 | 189 | 222 | 9.0% | 10.4% | 18.2% (44) | 0.0% | 2.3% | fails: criteria, decisions |
| NO | stage | 64 | 132 | 161 | 16.8% | 19.3% | 24.3% (292) | 0.0% | 15.5% | fails: criteria, decisions |
| NL | stage | 81 | 125 | 152 | 13.8% | 11.8% | 17.4% (109) | 0.0% | 2.0% | fails: criteria, decisions |
| IT | stage | 77 | 126 | 148 | 8.1% | 20.3% | 38.5% (13) | 0.0% | 4.1% | fails: criteria, decisions not measured (n<20) |
| DE | stage | 63 | 91 | 124 | 11.3% | 19.4% | 27.3% (55) | 0.0% | 0.0% | fails: criteria, decisions |
| ES | stage | 58 | 100 | 114 | 7.9% | 39.5% | 17.6% (34) | 0.0% | 0.0% | fails: criteria, decisions |
| PL | stage | 53 | 73 | 105 | 29.5% | 13.3% | 25.0% (24) | 1.0% | 8.6% | fails: criteria, decisions |
| FR | stage | 23 | 36 | 47 | 23.4% | 21.3% | 30.4% (23) | 0.0% | 8.5% | fails: criteria, decisions |
| DK | stage | 10 | 32 | 41 | 26.8% | 12.2% | 52.9% (51) | 0.0% | 0.0% | fails: criteria, decisions |
| IE | stage | 15 | 24 | 31 | 19.4% | 12.9% | 42.4% (33) | 0.0% | 0.0% | fails: criteria, decisions |
| PT | stage | 11 | 19 | 29 | 0.0% | 34.5% | 0.0% (19) | 0.0% | 0.0% | fails: decisions not measured (n<20) |
| FI | stage | 16 | 22 | 27 | 7.4% | 37.0% | 17.9% (78) | 0.0% | 3.7% | fails: criteria, decisions |
| CH | stage | 11 | 17 | 24 | 25.0% | 25.0% | 20.0% (65) | 0.0% | 4.2% | fails: criteria, decisions |

68 more country × question cells have fewer than 20 rows each (339 rows together, 48 of them in reject kinds = 14.2%); they are in the JSON.

### Totals by question (all countries)

| Question | Accounts | Facts | Rows | Wrong % (criteria) | Facts with a wrong row % | Needs a person % | Wrong % (review decisions, n) | Unchecked % | Added by second reader % |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stage | 884 | 1552 | 1880 | 13.9% | 16.8% | 20.9% | 22.2% (1690) | 0.2% | 6.6% |
| money | 209 | 392 | 825 | 3.0% | 5.4% | 37.0% | 26.7% (951) | 0.7% | 37.5% |
| people | 100 | 196 | 229 | 3.1% | 3.6% | 12.2% | 16.5% (243) | 0.0% | 38.4% |
| dock | 13 | 16 | 34 | 14.7% | 25.0% | 0.0% | 35.6% (59) | 0.0% | 32.4% |
| All questions | 955 | 2156 | 2968 | 10.0% | 13.6% | 24.5% | 23.5% (2943) | 0.3% | 17.9% |


### Names (would link), by country

| Country | Pending names looked at | Would link | Parked suggestions behind them |
| --- | ---: | ---: | ---: |
| IT | 496 | 61 | 126 |
| GB | 337 | 44 | 114 |
| DE | 344 | 42 | 98 |
| ES | 225 | 27 | 70 |
| SE | 254 | 27 | 70 |
| BE | 281 | 25 | 56 |
| NL | 353 | 24 | 64 |
| PL | 145 | 15 | 31 |
| NO | 196 | 13 | 24 |
| FR | 142 | 12 | 27 |
| FI | 172 | 9 | 14 |
| IE | 40 | 7 | 9 |
| IS | 24 | 7 | 12 |
| CZ | 49 | 7 | 20 |
| DK | 57 | 6 | 12 |
| PT | 48 | 6 | 13 |
| RO | 41 | 5 | 8 |
| HR | 29 | 5 | 11 |

Names have no criteria kinds and no second reader, so the three measures do not apply to them. Two checks instead:

- **Same spelling decided by a person**: 21 of the 374 would-link names have another mention with the same spelling and country that a person linked, created or dismissed. 20 agree, and 1 does not (GB "Gloucestershire Police": a person linked that spelling to a different account).
- **Hand check of 40 random would-link names** (Claude's judgement): about 6 of 40 (15%) go to the wrong account. "Royal Navy" → Royal Navy Police. "Preston" → Preston Prison. "ASL Lecce" (the health authority) → Lecce. "Polizia Locale del Comune di Serrone" → La Spezia Local Police. Two regional civil-protection departments (Italy) → the national Civil Protection Department. Most of the rest are correct translations or spelling variants ("Havenbedrijf Rotterdam" → Port of Rotterdam Authority, "UME" → Military Emergencies Unit). **Names do not meet the 5% bar.**

## Recommendation

**Do not switch on Auto-accept yet.** Do these first, in this order:

1. **Fix the window (app code, needs approval).** As built, Auto-accept stops after about 171 facts on 25 accounts and links no names. Make `accountsWithOpenAi` and `pendingNames` skip accounts and names with nothing eligible, or rotate through them. The switch-on decision only matters after this.
2. **Stage is the main source of wrong accepts:** 1,552 of the 2,156 facts, with 13.9% of rows in reject kinds and 16.8% of facts. The leading reject kinds among stage would-accepts: no drone named in the words or title (150 rows: insurance tenders, road-works awards, rescue-vehicle notices, a cancelled tender read as stage **Ended**), counter-drone systems or sightings (53), drone light shows (7), drone-delivery projects (7), article publish times used as the event date (24 date rows). A stage fact should not be accepted automatically unless its own words name a drone (the same test `looksLikeDock` already makes for docks), and counter-drone, delivery and light-show words should block it. Separately, 237 stage rows sit in an accept kind but carry a different stage than that kind sets (for example "trial" read as Deployed). Check these before any stage slice goes on.
3. **Dock (16 facts) is not ready.** 14.7% of rows are in reject kinds: a service provider given as the maker (Skyflow, Everdrone), a drone count given as a dock count, a site with no dock words. The decisions measure gives 35.6%. Dock facts feed MQLs, so keep them manual.
4. **Money and people are close on the criteria, not on the decisions.** Money: 3.0% reject, but 37% of rows are tender details or values where no drone is named (a "review" kind), and the decisions measure gives 26.7%. People: 3.1% reject, 12.2% review, decisions 16.5%.

**Slices that meet ≤ 5% wrong with ≥ 20 rows on all three measures: Sweden · money only** (33 rows, 16 facts on 15 accounts; criteria 0% reject and 3% review; decisions 1.7% of 58; 0% unchecked, though 57.6% of its rows were added by the second reader itself). A hand read of its 33 rows: every value is on its page. But about 5 rows are weak for this product: grants for parcel- and food-delivery drone trials (Umeå, Torsby, Norrtälje), Swedish Customs credited with the Police Authority's UAS framework tender, and a LONA grant for photographing rest stops. If the owner wants a first switch-on after step 1, this is the only slice that qualifies. It is small and money facts do not make MQLs, so it adds little.

Close, but not qualifying:
- **Portugal · stage**: 29 rows, 0% reject, 0% on 19 decision cases (one short of 20); 34.5% of rows are in review kinds (mostly BASE contract notices).
- **Norway · people**: 21 rows, 0% reject, no decision cases.
- **Belgium · people**: 104 rows, 1.9% reject, but decisions 15.4%.
- **UK · people**: 57 rows, 3.5% reject, but decisions 17.7%.

## Ten wrong would-accepts (all from today's replay)

| # | Account (country) | Would accept | Words on the page | Why it is wrong (criteria kind) |
| ---: | --- | --- | --- | --- |
| 1 | Masovian Voivodeship Office (PL) | stage **Ended** | "Postępowanie/cześć postępowania zakończyła się unieważnieniem" (ezamowienia.gov.pl) | A procurement was cancelled. No drone named, yet it would set the programme to Ended (stage: no drone named) |
| 2 | State Fire Service Headquarters (PL) | stage Intent | "…dostawa jednego fabrycznie nowego lekkiego samochodu rozpoznawczo ratowniczego" (TED 600834-2026) | A light reconnaissance-rescue vehicle, not a drone (stage: no drone named) |
| 3 | Province of Noord-Holland (NL) | stage Procurement | "Na een vrij zwaar aanbestedingstraject rolde Boskalis uiteindelijk als beste uit de bus." | Road-works contract (N241); no drone (stage: no drone named) |
| 4 | Dundee City Council (GB) | stage Intent | "The council is issuing a tender for the show…" | A Christmas drone light show (stage: light show; the words name no drone) |
| 5 | armasuisse (CH) | stage Procurement | "…ein Drohnenabwehrsystem gegen Mini- und Mikrodrohnen zu beschaffen." | Counter-drone system (stage: counter-drone or drone sightings) |
| 6 | Darlington Borough Council (GB) | stage Intent | "A councillor has welcomed Amazon's plans … to offer deliveries by drone." | Amazon parcel delivery, not the council's own drones (stage: delivery or medical transport) |
| 7 | Lisburn and Castlereagh City Council (GB) | stage date 9 Jun 2026 | "14:44, 09 Jun 2026Updated 14:48, 09 Jun 2026" | The article's publish time, not when the event happened (date: article publish time) |
| 8 | Reutlingen District (DE) | dock count 2 | "…kommen deshalb im Landkreis Reutlingen für 12 Monate zwei Drohnen zum Einsatz." | Two drones given as a dock count (dock: count of drones given as docks) |
| 9 | Reutlingen District (DE) | dock maker "Skyflow Network GmbH" | "…der Firma Skyflow Network GmbH, dem beauftragten Dienstleister." | The words call it the contracted service provider (dock: maker is a service provider) |
| 10 | Durham County Council (GB) | dock site "Morrison Busty low-carbon depot" | "…drone technology to inspect over 5,000 solar panels at the Morrison Busty low-carbon depot" | The words name no dock; it is where the inspection was flown (dock: site, words name no dock) |

Every row above passed the quote check and the second reader (verdict ok, or added by the second reader for 8 and 9). The second reader is not catching these kinds.

## Method

- **Dry run.** `npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/auto-accept.mts --preview`. Reads only: no job_run, no batch, no write. It signs in as the Auto-accept user only to call the read RPCs `top_account_matches` / `find_mention_block`, as the dry run itself does.
- **Full replay, facts** (`autoaccept-preview-scripts/plan-all.mts`): the exact steps of `planAccountFacts` (`loadOpenAnswers` → `groupAnswers` → `conflictingGroupKeys` → `draftFromGroup` → `factEligibility`), run over every account in the job's order with the service-role client, selects only. On the first 25 accounts it gives the same 164 facts as the dry run.
- **Full replay, names** (`names-all.mts`): the job's name step (`nameAutoLink` with the same RPCs and audit check) over all 3,797 pending names with parked suggestions.
- **Criteria** (`classify.ts`): the criteria page's own sorter is not in the repo, so its 98 kind descriptions were rebuilt as word patterns. They use the app's dock words (`dockWordsIn`), drone words (`wordSort`), product list (`productOf`) and service-company list. **Calibration**: run over all 23,385 AI suggestions saved before 19 Nov, its counts track the criteria counts on most kinds (no drone named 812 vs 788; dock kinds within about 10%; tender details for drones 1,158 vs 874 on 12% more rows). It finds too few of some reject kinds: research or test-bed 67 vs 205, role is a name 63 vs 229, helicopters 9 vs 43, counter-drone 181 vs 249, delivery 53 vs 86. It finds too many of others: reported speech 412 vs 304, publish time 330 vs 327 after fixes. A hand check of 40 random stage rows it put in accept kinds found about 4 that belong in reject kinds (a draft border regulation, a company's own tests, an airspace service, a planned flight shown as Deployed). **So the criteria wrong % is more likely low than high**, by roughly 5 to 10 points on stage. Full calibration table: `calibration` in the JSON.
- **Decisions**: `scripts/dev/eval-from-decisions.mts` was re-run through 20 Nov into the scratchpad (the repo's frozen files were not touched), then `score-decisions.mts` and a per-cell split. Reviewer `p3-test-approver@flytbase.com` (Claude's delegated review, 3–17 Nov). The owner's 28 decisions (devang.kumawat@, 1–18 Nov) are too few to score separately.
- **Second reader**: the worst verdict per fact is already a gate in `factEligibility` (Wrong / Not supported never pass), so would-accept rows are only ok, "missed" (added by the second reader) or empty.

## Files

- `docs/research/logs/remediation-2026-11-19/autoaccept-preview.json`: every would-accept row with its kind, page kind, verdict, twin and "left" flag; per-cell numbers (all cells, including those under 20 rows); the starvation simulation; all would-link names with their candidates and person-decision checks; the criteria calibration; global decision scores.
- `docs/research/logs/remediation-2026-11-19/autoaccept-preview-scripts/`: the read-only scripts used (copies; paths inside point to the session scratchpad and the repo).
