# Auto-accept: money guard and checked-only, 19 Nov 2026 (remediation plan Phase 7)

Follows `autoaccept-fixes.md`. The master switch `auto_accept` is still **off** (checked after the last replay). Nothing was accepted, linked or written; there is no schema change. The replay only reads.

**Short answer.**
- Money facts are now accepted only when they are money for drones. The guard takes out 160 of the 396 money facts the job would have accepted, including the Oslo window-cleaning tender and the helicopter tenders.
- A group is accepted only when the second reader said ok to every row. The old group verdict let "ok + not checked" through as ok; it now reads as not checked.
- **No slice meets ≤ 5% wrong on ≥ 20 rows with the rule as built.** Sweden · money still has 0% wrong, but it drops to 12 rows. The reason is that rows the second reader found itself ("missed") now wait for a person. If the owner counts those rows as checked, Sweden · money is back to 22 rows, 0% by the criteria and 0% on 39–49 decision cases, so it **meets**.

## What changed

1. **Money guard.** Pure rule: `src/modules/extraction/rules/money-guard.ts` › `moneyGuard`, called by `factEligibility` for money facts. Skip reason `money_words`, with the finer reason as `detail`. It sits next to `stage-guard.ts` and follows the same pattern.
   - **What counts as drones:**
     - the stage guard's `namesDrone`: the word sort's drone lists in every language, dock words, drone products;
     - unmanned-aircraft phrases the lists miss: "Non-piloted aircraft", "unmanned aircraft system", *bezzałogowy statek powietrzny*, *bespilotna letjelica*, *onbemand vliegtuig* and similar;
     - the notice's subject or its CPV codes 35613000 / 35613100 / 34711200.
   - **Counter-drone money counts** (owner). "Drone interceptiemiddelen" and "Dronedetectiesysteem" pass.
   - **The notice's subject** is the register record's title (`register_record`, via the new `@/modules/tenders/server` › `loadNoticesWith`). On a tender register page (TED, Doffin, e-Zamówienia, TenderNed, Find a Tender …) it is the page title. On any other page, the title is used only to refuse a fact, never to find a drone the words leave out.
   - **Refused, in this order:**
     - crewed aircraft. This means helicopters and planes, also when a drone is named next to them, since a person judges those. "Unmanned aircraft" and its translations are masked first, so "UNMANNED AIRCRAFT SYSTEM (UAS)" is a drone.
     - light show and delivery (the stage guard's own patterns);
     - other uses: cleaning, mapping or surveying, farming, spraying or wildlife, filming, inspecting buildings or networks, underwater drones;
     - research;
     - no drone named;
     - a tender title or programme whose own words name no drone, unless the notice itself is for drones;
     - an amount that is a whole budget ("total budget", "begroting 2026" …), or one where neither its own words nor its tender, programme or notice name a drone (`general_budget`).
   - **Tested:** `money-guard.test.ts`, 42 table rows taken from the replay's real rows: Oslo, Polizeihelikopter 2.0, the Garda Air Support Unit, NPAS, Ceredigion, Altea's *Planes de Sostenibilidad* (Spanish "planes" means plans), Fryslân's meadow-bird drones, the FI Border Guard notice that passes by its subject, a notice that passes by CPV code alone, and Polish and Portuguese unmanned-aircraft tenders.
2. **Checked only.** `factEligibility` now accepts a group only when its verdict is `ok`.
   - No verdict gives the skip `not_checked`, detail `unchecked`.
   - A row the second reader found itself (`missed`) also gives `not_checked`, detail `found_by_second_reader`, because nobody else checked it. That follows "every row has a second-reader verdict (ok)". Counting `missed` as checked is a one-line change if the owner wants it (see below).
3. **`worstVerdict` fix.** The fix is in `src/modules/accounts/rules/answers.ts` › `worstVerdictOf`, which is exported and tested.
   - The order is now Wrong > Not supported > not checked > Found by verification > Agrees.
   - Before, rows with no verdict were skipped, so a group with one ok row and one unchecked row read as ok.
   - `fact-clusters.ts` used the same reduce over groups and now uses `worstVerdictOf` too.
   - Side effect on the review screen: a group that is only partly checked now shows the existing "Not checked" line, where before it showed "Agrees".
4. **Inputs.**
   - `accounts/server/accept-core.ts` › `planAccountFacts` loads the notices for money groups and passes them to `factCandidateOf(g, accountId, conflicts, notices)`. The candidate carries `pageUrl` and `notice`.
   - `extraction/evals/decisions-score.ts` › `eligibilityOf` / `currentRuleDecisions` take the same optional `notices` map.

## What the new rules took out

The job would have accepted 1,322 facts after the earlier fixes. With the new rules it accepts **941 facts on 567 accounts** (stage 683, money 147, people 111). Rotation still reaches all of them in 58 runs (52 facts in run 1).

| Reason (of the 1,322) | Facts |
| --- | ---: |
| not checked: found by the second reader (money 153, people 86, stage 55) | 294 |
| money: no drone named | 89 |
| money: other use | 9 |
| not checked: no verdict | 3 |
| money: helicopters or planes | 2 |
| money: delivery | 2 |
| money: research | 1 |
| conflict (a new suggestion since the last replay) | 1 |

The money guard on its own, before the checked-only rule, takes out 160 of the 396 money facts:

| Reason | Facts |
| --- | ---: |
| no drone named | 142 |
| other use | 12 |
| helicopters or planes | 3 |
| delivery | 2 |
| research | 1 |

With the final rule, `general_budget` refused nothing in today's data. Its first version also refused tender values like "Wartość zamówienia: 285000 PLN" that sit next to a drone title, so I changed it: an amount now follows its tender, programme or notice.

I hand-read about 30 refusals. Most are right to wait for a person:
- RF detection for prisons, which names no drone;
- *Planlagte anskaffelser, Politispesifikt*;
- "Overdekt Drijvende Dokken" (floating docks);
- the Norwegian Financial Mechanism programme budget;
- the Natura 2000 fund for "mezzi, attrezzature e tecnologie";
- a fawn rescue funded by farmers.

Some are correct facts held back, which errs on the safe side:
- grant programmes on news pages where only the headline names the drone (Ceredigion, Riga's 5G4LIVES, the Icelandic Coast Guard's EMSA funding);
- the "Supply of Emergency Response, Rescue Equipment" framework.

## Wrong %, by question (all countries)

The measures are the same as before:
- **criteria**: rows in a reject kind;
- **decisions**: the false-accept rate on the rebuilt review decisions. "Before" is the `autoaccept-fixes.md` run.

| Question | Accounts | Facts | Rows | Wrong % (criteria) | Before | Needs a person % | Wrong % (decisions, n) | Before (n) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stage | 481 | 683 | 792 | 0.5% | 0.5% | 4.9% | 19.2% (463) | 14.7% (740) |
| money | 92 | 147 | 342 | 0.9% | 2.7% | 33.9% | 20.4% (457) | 26.0% (863) |
| people | 72 | 111 | 140 | 4.3% | 3.1% | 12.1% | 24.2% (161) | 16.9% (237) |
| All | 567 | 941 | 1274 | 1.0% | 1.7% | 13.5% | 20.4% (1081) | 20.3% (1840) |

**Read the decisions column with care: it cannot judge the checked-only rule fairly.** In the decision files:
- 1,281 of the 1,379 cases with no verdict were **accepted** by the reviewer, and only 19 were left. They were decided before the second reader's backfill, so they never got a verdict.
- The left rows were still open, so the backfill checked them.

Requiring a verdict therefore removes mostly-correct cases and keeps the left ones. That is why stage rises from 14.7% to 19.2%, and BE · stage from 13.8% on 210 cases to 70.8% on 24. The rule did not get worse; the sample changed.

To measure the guards on their own, I also scored the decisions with unchecked and found-by-second-reader cases counted as checked (variant `guards` below):
- money: 26.0% → **18.1%** (701 cases);
- stage and people: unchanged at 14.7% and 16.9%.

## Wrong %, country × question (cells with ≥ 20 rows)

### As built (checked = every row ok)

| Country | Question | Accounts | Facts | Rows | Wrong % (criteria) | Before | Needs a person % | Wrong % (decisions, n) | Before (n) | Owner rule (≤ 5%, ≥ 20) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| GB | stage | 103 | 173 | 188 | 1.1% | 1.0% | 4.3% | 12.9% (85) | 12.2% (90) | fails: decisions |
| SE | stage | 72 | 106 | 118 | 0.0% | 0.0% | 0.0% | 19.0% (21) | 15.4% (26) | fails: decisions |
| NL | stage | 52 | 65 | 78 | 0.0% | 0.0% | 6.4% | 6.0% (50) | 6.9% (58) | fails: decisions (closest) |
| IT | stage | 41 | 56 | 64 | 0.0% | 0.0% | 1.6% | 0.0% (4) | 0.0% (6) | not measured (n<20) |
| NO | stage | 32 | 48 | 62 | 0.0% | 0.0% | 0.0% | 25.8% (66) | 18.0% (128) | fails: decisions |
| DE | stage | 37 | 45 | 57 | 0.0% | 0.0% | 5.3% | 25.0% (32) | 23.5% (34) | fails: decisions |
| BE | stage | 31 | 42 | 49 | 0.0% | 0.0% | 6.1% | 70.8% (24) | 13.8% (210) | fails: decisions (sample, see above) |
| ES | stage | 30 | 42 | 43 | 2.3% | 2.3% | 23.3% | 37.5% (8) | 37.5% (8) | not measured (n<20) |
| PL | stage | 19 | 23 | 29 | 0.0% | 0.0% | 0.0% | 8.3% (12) | 8.3% (12) | not measured (n<20) |
| PL | money | 30 | 41 | 112 | 0.0% | 0.5% | 57.1% | 100.0% (4) | 55.0% (20) | not measured (n<20) |
| NO | money | 8 | 21 | 47 | 0.0% | 0.0% | 8.5% | 25.6% (160) | 22.2% (311) | fails: decisions |
| GB | money | 12 | 17 | 30 | 0.0% | 3.9% | 40.0% | 16.7% (54) | 19.7% (66) | fails: decisions |
| BE | money | 5 | 13 | 21 | 0.0% | 0.0% | 19.0% | 93.8% (16) | 73.2% (41) | not measured (n<20) |
| NL | money | 6 | 13 | 21 | 0.0% | 0.0% | 23.8% | 26.1% (23) | 32.6% (46) | fails: decisions |
| GB | people | 16 | 31 | 51 | 3.9% | 3.5% | 2.0% | 18.6% (59) | 17.7% (62) | fails: decisions |
| BE | people | 22 | 38 | 41 | 2.4% | 1.9% | 4.9% | 30.1% (73) | 16.1% (143) | fails: decisions |

Sweden · money is now 12 rows (0% criteria, 0% on 28 decision cases), below the 20-row bar. 49 smaller cells hold 263 rows, 7 of them in reject kinds.

### If a row the second reader found ("missed") counts as checked, guards measured alone (variant `guards`)

| Country | Question | Accounts | Facts | Rows | Wrong % (criteria) | Before | Needs a person % | Wrong % (decisions, n) | Before (n) | Owner rule (≤ 5%, ≥ 20) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| GB | stage | 104 | 176 | 191 | 1.0% | 1.0% | 4.2% | 12.2% (90) | 12.2% (90) | fails: decisions |
| SE | stage | 73 | 107 | 119 | 0.0% | 0.0% | 0.0% | 15.4% (26) | 15.4% (26) | fails: decisions |
| BE | stage | 49 | 75 | 84 | 0.0% | 0.0% | 6.0% | 13.8% (210) | 13.8% (210) | fails: decisions |
| NL | stage | 53 | 67 | 80 | 0.0% | 0.0% | 6.3% | 6.9% (58) | 6.9% (58) | fails: decisions (closest) |
| NO | stage | 36 | 57 | 73 | 0.0% | 0.0% | 0.0% | 18.0% (128) | 18.0% (128) | fails: decisions |
| IT | stage | 43 | 58 | 66 | 0.0% | 0.0% | 1.5% | 0.0% (6) | 0.0% (6) | not measured (n<20) |
| DE | stage | 37 | 45 | 57 | 0.0% | 0.0% | 5.3% | 23.5% (34) | 23.5% (34) | fails: decisions |
| ES | stage | 30 | 42 | 43 | 2.3% | 2.3% | 23.3% | 37.5% (8) | 37.5% (8) | not measured (n<20) |
| PL | stage | 19 | 23 | 29 | 0.0% | 0.0% | 0.0% | 8.3% (12) | 8.3% (12) | not measured (n<20) |
| PL | money | 35 | 55 | 160 | 0.0% | 0.5% | 58.8% | 100.0% (4) | 55.0% (20) | not measured (n<20) |
| NO | money | 12 | 33 | 87 | 0.0% | 0.0% | 4.6% | 17.3% (284) | 22.2% (311) | fails: decisions |
| BE | money | 9 | 36 | 69 | 0.0% | 0.0% | 11.6% | 66.7% (27) | 73.2% (41) | fails: decisions |
| GB | money | 17 | 22 | 37 | 0.0% | 3.9% | 35.1% | 15.9% (63) | 19.7% (66) | fails: decisions |
| NL | money | 7 | 15 | 23 | 0.0% | 0.0% | 21.7% | 23.3% (30) | 32.6% (46) | fails: decisions |
| SE | money | 7 | 8 | 22 | 0.0% | 0.0% | 0.0% | 0.0% (49) | 0.0% (54) | **meets** |
| HR | money | 3 | 10 | 22 | 0.0% | 0.0% | 4.5% | 38.1% (21) | 60.6% (33) | fails: decisions |
| BE | people | 44 | 99 | 104 | 1.9% | 1.9% | 8.7% | 16.1% (143) | 16.1% (143) | fails: decisions |
| GB | people | 17 | 37 | 57 | 3.5% | 3.5% | 1.8% | 17.7% (62) | 17.7% (62) | fails: decisions |
| NO | people | 11 | 22 | 23 | 0.0% | 0.0% | 17.4% | – (0) | – (0) | not measured |

With `missed` counted as checked but the decisions measured as built (variant `missed`), Sweden · money also meets: 22 rows, 0% on 39 cases. The full cells for all three variants are in `autoaccept-money-checked.json`.

## Which slices meet ≤ 5% wrong

- **As built: none.** Sweden · money is still clean, but it has only 12 rows once found-by-second-reader rows wait for a person.
- **If the owner counts found-by-second-reader rows as checked: Sweden · money**, as before (22 rows, 0% / 0%). The caveat from the preview still holds: a few rows are delivery-trial grants, and Swedish Customs is credited with the Police Authority's framework.
- **Closest: Netherlands · stage.** 6.0–6.9% on 50–58 cases.
- **Money got cleaner but no cell passes.**
  - The criteria wrong rate is now 0% in every money cell with ≥ 20 rows (before: 3.9% in GB and 5.7% in IT).
  - By decisions, money is 18.1% instead of 26.0% on the guards alone.
  - What is left wrong is mostly not topic. Of the 48 "left" money rows in NO, the 40 I read are all real drone tenders: the Police *Dronesystemer* framework 24/187342 and Doffin 2021-311301 / 2021-336915, seen on several pages and accounts. The reviewer accepted one copy and left the rest. That is the duplicate problem the previous report found for stage, and it needs the same next step: hold out rows that repeat an accepted fact before counting them wrong.
  - PL money has 57% "needs a person" by the criteria. These are reference, portal and deadline rows that the criteria sorter judges row by row, while the guard judges the whole tender.

## Questions for the owner

1. **Found-by-second-reader rows.** Should they count as checked? The second reader found them itself and the quote check passed, but nobody else read them. As built they wait for a person: 294 facts, including 153 money facts. Counting them as checked is one line in `factEligibility`, and it puts Sweden · money back over the bar.
2. **Image-proved facts carry no verdict**, because the second reader checks only page proposals. Under checked-only they will always wait for a person. That changes nothing today, since docks are person-only, but it matters when docks reopen.

## Files

- **Rules (pure, tested):**
  - `src/modules/extraction/rules/money-guard.ts` (+ `money-guard.test.ts`);
  - `rules/auto-accept.ts`: `not_checked`, `money_words`, `FactCandidate.pageUrl` / `notice` (tests updated);
  - `rules/stage-guard.ts`: `LIGHT_SHOW`, `DELIVERY` and `RESEARCH` are now exported for the money guard, with the same patterns;
  - `src/modules/accounts/rules/answers.ts`: `worstVerdictOf` (+ tests in `answers.test.ts`);
  - `rules/fact-clusters.ts`.
- **Inputs:**
  - `src/modules/accounts/server/accept-core.ts`;
  - `src/modules/tenders/server/notices.ts` › `loadNoticesWith` (exported from `@/modules/tenders/server`);
  - `src/modules/extraction/evals/decisions-score.ts` (+ test updated).
- **Exports:** `@/modules/extraction` › `moneyGuard`, `namesDroneForMoney`, `isTenderRegisterUrl`, `DRONE_CPV_CODES`.
- **Docs:** `src/modules/extraction/CLAUDE.md` (S-local-89 section), `src/modules/accounts/CLAUDE.md` (group verdict), `src/modules/tenders/CLAUDE.md`.
- **Data and scripts:**
  - `autoaccept-money-checked.json` (cells, reach and refusals for the `strict`, `missed` and `guards` variants);
  - `autoaccept-money-checked-scripts/` (`plan-all`, `analyze`, `notices`, `tables`), saved as `.txt`. To run them, copy to `scripts/dev/.tmp-*.mts`. The copies used for this run were deleted.

## Method and checks

- **Replay** (`plan-all`): `loadOpenAnswers` → `groupAnswers` → `conflictingGroupKeys` → `loadNoticesWith` → `factCandidateOf` → `factEligibility`, over all 1,436 accounts with open AI suggestions. It uses the service role and only selects. It runs on fresh rows (24,013 AI rows, read 19 Nov). 293 money groups have a register notice.
- **Classification and decisions:** the preview's `classify.ts` and the decision files rebuilt on 19 Nov, both unchanged. The decision money pages got their notices too (183 of 688 pages).
- **Checks:**
  - `tsc --noEmit`: clean, apart from the preview's copied scripts under `docs/` (as before);
  - `eslint` on every changed file: clean;
  - `vitest` on extraction, accounts and tenders: 1,353 passed, 1 failed. The failure is `rules/research.test.ts` › Kundli citations, in Kundli code another session is editing (`kundli-doc.ts` modified, `kundli-doc.test.ts` new). It is not part of this change;
  - `auto_accept` is off; `auto_accept_facts`, `auto_accept_names` and `auto_qualify` are stored on in dev, as before.
