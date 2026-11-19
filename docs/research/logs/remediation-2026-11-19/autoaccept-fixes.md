# Auto-accept fixes before switch-on, 19 Nov 2026 (remediation plan Phase 7)

Follows `autoaccept-preview.md`. The master switch `auto_accept` is still **off** (checked after the last dry run). Nothing was accepted, linked or written to research data; the only database change is the S-local-89 bookkeeping table, views and RPC, and a dry run writes nothing to them (0 rows after the preview run).

**Short answer.** The job no longer stalls, and the stage facts it accepts are much cleaner by the owner's criteria: 0.5% of stage rows in a reject kind, down from 13.9%. By the review decisions, though, it is still 14.7% wrong on stage and 20.3% overall. So **Sweden · money is still the only slice that meets ≤ 5% wrong on ≥ 20 rows**. Docks and names now wait for a person by code, whatever the switches say.

## What changed

1. **Rotation (S-local-89).** Each run used to take the 25 accounts (and 50 names) with the oldest open suggestion. Skipped suggestions stay open, so the same accounts came back every time. Now the job records each account and name it looks at, with the newest open suggestion it saw then. The next run takes, in this order:
   1. accounts that just had a name linked;
   2. accounts it has not looked at since their newest suggestion, oldest first;
   3. the rest, the one looked at longest ago first.
   
   An account it could not act on goes to the back until a newer suggestion arrives. Pure rule: `extraction/rules/auto-accept-queue.ts` › `rotationOrder`. The job reads `v_auto_accept_accounts` / `v_auto_accept_names` and records with `record_auto_accept_looks` (service role only). Dry runs record nothing.
2. **Stage guard.** Pure rule: `extraction/rules/stage-guard.ts` › `stageGuard`, called by `factEligibility`. A stage fact is accepted automatically only if all of these hold:
   - Its own words name a drone. That means the word sort's drone lists in every language, now shared as `@/shared/drone-words`; the stage scope's dock words; an installed drone; or a drone product. The page title is used only to refuse a fact, never to supply a drone the words leave out.
   - The words do not read as a reject kind of `criteria-2026-11-18.json`: counter-drone or sightings, delivery, light show, helicopters or planes, research or test-bed, rules or no-fly zones, network.
   - The words do not read as a review kind: a council decision or permission, or words the patterns cannot sort.
   - The stage is not higher than the first matching accept kind allows. The kinds are checked in the criteria sorter's order. A short list of use verbs allows Deployed. Ended and Expanded come only from dock / DFR or drone-team words.
   
   The patterns are the preview's `classify.ts` patterns, with two fixes:
   - `\w` was lost in plain string literals in the delivery pattern.
   - Picking the highest stage over all matching kinds let agency names lift a trial to Deployed: "Feuerwehr" and "brandweer" match the incident words. The rule now takes the first match.
   
   A few missing words were added: Portuguese and Spanish *aquisição* / *adquisición* / *contratado*, and German *setzte … ein*.
3. **Date guard.** `autoAcceptDateProblem` checks the date the fact would be saved with. Its own words must state that date with its year, and must not be a publish or update time, a timestamp or a bare dateline. This catches example 7, which `isBareDate` missed because the words are glued together ("…2026Updated…").
4. **Docks and names are manual (owner policy).** `AUTO_ACCEPT_POLICY` in `rules/auto-accept.ts`:
   - dock facts get the skip reason `person_only`;
   - the names step does not run, even with `auto_accept_names` on. Note that this switch, `auto_accept_facts` and `auto_qualify` are stored **on** in dev. Only the master switch is off.
   
   The contact-status lane is unchanged. For when docks are allowed again, `dockRowsProblem` now checks each dock row on its own:
   - a service company given as the maker is refused;
   - a count whose own words name no dock is refused ("zwei Drohnen");
   - a site whose own words name no dock is refused.
   
   Before this, a dock word anywhere in the group was enough. The S-local-68 / `dock-identity` reader rules already refuse a service company as maker, and a group with no dock words at all, but only on new reads. Old open rows still had these problems.
5. **One candidate builder.** `accounts/server/accept-core.ts` › `factCandidateOf` builds the job's input the way the accept path builds the fact:
   - the stage after `stageCapForWords`;
   - the date `draftFromGroup` would store;
   - each row's canonical field, value and words.
   
   `extraction/evals/decisions-score.ts` › `eligibilityOf` mirrors it.

## The ten wrong examples from the preview

All ten are refused on today's data. They are also table tests, in `stage-guard.test.ts` and `auto-accept.test.ts`.

| # | Account | Now |
| ---: | --- | --- |
| 1 | Masovian Voivodeship Office (stage Ended, cancelled procurement) | stage words: no drone named |
| 2 | State Fire Service HQ (rescue vehicle) | stage words: no drone named |
| 3 | Province of Noord-Holland (road works) | stage words: no drone named |
| 4 | Dundee City Council (Christmas show tender) | stage words: no drone named |
| 5 | armasuisse (Drohnenabwehrsystem) | stage words: counter-drone |
| 6 | Darlington (Amazon deliveries) | stage words: delivery |
| 7 | Lisburn and Castlereagh (date "14:44, 09 Jun 2026Updated …") | date words: publish time |
| 8 | Reutlingen (dock count "zwei Drohnen") | person only; with docks allowed: the count's own words name no dock |
| 9 | Reutlingen (maker Skyflow Network GmbH) | person only; with docks allowed: a service company is not the maker |
| 10 | Durham (dock site where the inspection was flown) | person only; with docks allowed: the site's own words name no dock |

## Reach: five simulated runs, 25 accounts each

Replay of today's data (`plan-all.mts.txt`, the job's own `factCandidateOf` + `factEligibility`, 1,432 accounts with open AI suggestions). Each run accepts every eligible fact on the accounts it takes and records a look.

| Run | Old order: facts | Old order: accounts reached | Rotation: accounts with something to accept | Rotation: facts | Rotation: facts so far | Rotation: accounts reached |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 110 | 23 | 23 | 110 | 110 | 23 |
| 2 | 0 | 23 | 21 | 94 | 204 | 44 |
| 3 | 0 | 23 | 17 | 37 | 241 | 61 |
| 4 | 0 | 23 | 14 | 54 | 295 | 75 |
| 5 | 0 | 23 | 11 | 31 | 326 | 86 |

- With the old order the job now stops after **one** run: the new guards leave even fewer accounts in the first 25 with anything to accept.
- With rotation, every eligible fact is reached in **58 runs**: 1,322 facts on 660 accounts. At the radar's 10-minute cadence that is about 10 hours, or several days of the radar running. The dry run of the job itself (`scripts/dev/auto-accept.mts --preview`) gives the same first run: 110 facts on 23 accounts.
- **Names:** none are looked at, because of the policy. If names were allowed, rotation over 50 names a run would reach the 374 linkable names in 76 runs (3 in the first 5 runs). The old order reached none. The rotation for names is built and tested, but not run.

## What the guards took out

Of the 2,156 facts the job would have accepted in the preview, 1,299 are still accepted. With new suggestions since then, the total is 1,322. 857 are now refused:

| Reason | Facts |
| --- | ---: |
| stage: no drone named in its own words | 432 |
| stage: needs a person (council or permission, or words not sorted) | 247 |
| stage: counter-drone or sightings | 65 |
| date: publish time | 33 |
| stage: higher than its words carry | 26 |
| stage: delivery | 17 |
| dock: person only | 16 |
| stage: research or test-bed | 10 |
| stage: light show | 6 |
| stage: helicopters or planes | 4 |
| stage: network | 1 |

I hand-read samples of the "no drone named" and "needs a person" refusals. Most are right to hold:
- tender form labels;
- window-cleaning, vehicle and road contracts;
- consultations;
- words where the drone is only in the title ("questo innovativo strumento").

Some are correct facts held back. This errs on the safe side, since a person still sees them:
- "Polisen har fattat beslut om kamerabevakning med hjälp av drönare över …" reads as sightings ("drönare över").
- Spanish "intentando" reads as a plan.
- Tender dates next to "Publisert" read as publish times, though the criteria accept a notice date.
- A few use sentences in languages the patterns cover less well.

## Wrong %, by question (all countries)

The measures are the same as in the preview:
- **criteria**: rows in a reject kind;
- **decisions**: the false-accept rate on the rebuilt test set of review decisions. A "left" row counts as wrong. None of these rows is a rejection.

| Question | Accounts | Facts | Rows | Wrong % (criteria) | Before | Facts with a wrong row % | Needs a person % | Wrong % (decisions, n) | Before (n) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stage | 505 | 731 | 843 | 0.5% | 13.9% | 0.5% | 4.7% | 14.7% (740) | 22.2% (1690) |
| money | 209 | 396 | 822 | 2.7% | 3.0% | 4.5% | 36.0% | 26.0% (863) | 26.7% (951) |
| people | 99 | 195 | 226 | 3.1% | 3.1% | 3.6% | 11.9% | 16.9% (237) | 16.5% (243) |
| dock | 0 | 0 | 0 | – | 14.7% | – | – | – | 35.6% |
| All | 660 | 1322 | 1891 | 1.7% | 10.0% | 2.2% | 19.2% | 20.3% (1840) | 23.5% (2943) |

## Wrong %, country × question (cells with ≥ 20 rows)

| Country | Question | Accounts | Facts | Rows | Wrong % (criteria) | Before | Needs a person % | Wrong % (decisions, n) | Before (n) | Owner rule (≤ 5%, ≥ 20) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| GB | stage | 104 | 177 | 193 | 1.0% | 8.8% | 4.1% | 12.2% (90) | 19.6% (184) | fails: decisions |
| SE | stage | 73 | 107 | 119 | 0.0% | 9.0% | 0.0% | 15.4% (26) | 18.2% (44) | fails: decisions |
| BE | stage | 49 | 75 | 84 | 0.0% | 17.0% | 6.0% | 13.8% (210) | 24.0% (459) | fails: decisions |
| NL | stage | 53 | 67 | 80 | 0.0% | 13.8% | 6.3% | 6.9% (58) | 17.4% (109) | fails: decisions (closest) |
| NO | stage | 34 | 54 | 70 | 0.0% | 16.8% | 0.0% | 18.0% (128) | 24.3% (292) | fails: decisions |
| IT | stage | 43 | 58 | 66 | 0.0% | 8.1% | 1.5% | 0.0% (6) | 38.5% (13) | not measured (n<20) |
| DE | stage | 36 | 44 | 55 | 0.0% | 11.3% | 5.5% | 23.5% (34) | 27.3% (55) | fails: decisions |
| ES | stage | 31 | 43 | 44 | 2.3% | 7.9% | 22.7% | 37.5% (8) | 17.6% (34) | not measured (n<20) |
| PL | stage | 19 | 23 | 29 | 0.0% | 29.5% | 0.0% | 8.3% (12) | 25.0% (24) | not measured (n<20) |
| PL | money | 43 | 84 | 201 | 0.5% | 0.5% | 59.7% | 55.0% (20) | 55.0% (20) | fails: decisions |
| NO | money | 19 | 50 | 130 | 0.0% | 2.1% | 23.8% | 22.2% (311) | 23.3% (365) | fails: decisions |
| BE | money | 11 | 48 | 92 | 0.0% | 0.0% | 29.3% | 73.2% (41) | 73.2% (41) | fails: decisions |
| GB | money | 30 | 48 | 77 | 3.9% | 3.9% | 28.6% | 19.7% (66) | 19.7% (66) | fails: decisions |
| NL | money | 11 | 21 | 36 | 0.0% | 0.0% | 38.9% | 32.6% (46) | 30.6% (49) | fails: decisions |
| IT | money | 15 | 19 | 35 | 5.7% | 5.7% | 28.6% | 50.0% (6) | 50.0% (6) | fails: criteria; decisions n<20 |
| HR | money | 3 | 16 | 34 | 0.0% | 0.0% | 38.2% | 60.6% (33) | 60.6% (33) | fails: decisions |
| SE | money | 15 | 16 | 33 | 0.0% | 0.0% | 3.0% | 0.0% (54) | 1.7% (58) | **meets** |
| FR | money | 6 | 8 | 20 | 0.0% | 0.0% | 50.0% | 50.0% (8) | 50.0% (8) | not measured (n<20) |
| BE | people | 44 | 99 | 104 | 1.9% | 1.9% | 8.7% | 16.1% (143) | 15.4% (149) | fails: decisions |
| GB | people | 17 | 37 | 57 | 3.5% | 3.5% | 1.8% | 17.7% (62) | 17.7% (62) | fails: decisions |
| NO | people | 9 | 20 | 21 | 0.0% | 0.0% | 14.3% | – (0) | – (0) | not measured |

53 more cells have fewer than 20 rows: 311 rows together, 20 of them in reject kinds (6.4%). They are in `autoaccept-fixes.json`.

## Which slices meet ≤ 5% wrong

- **Meets: Sweden · money only**, as before: 33 rows, 0% criteria, 0% on 54 decision cases. The preview's caveat still holds. A hand read of these rows found about 5 weak ones: delivery-trial grants, and Swedish Customs credited with the Police Authority's framework.
- **Closest on stage: Netherlands · stage.** 0% criteria and 6.3% needs-a-person, but 6.9% on 58 decision cases, so it does not meet the bar. Italy · stage and Poland · stage are at 0% / 0–8%, but on fewer than 20 decision cases.
- **Stage is now clean by the criteria but not by the decisions.** Every large stage cell is at 0–1% criteria-wrong, yet 12–24% decision-wrong. Every one of the 109 stage "wrongs" (and all 373 overall) is a row the reviewer **left**, not one it rejected (0 rejections). A left row is weak evidence of "wrong": the reviewer may have taken another page's proof of the same fact. I have not checked which it is. Even so, the owner's bar is not met by these numbers.
- **Money did not move.** The guard is for stage only, by design. 36% of money rows are tender details where the criteria say a person must judge. Examples: "Fasade- og vindusvask med droner" (Oslo window cleaning), and helicopter maintenance tenders.

## Recommendation

1. Keep `auto_accept` off. If the owner wants a first slice, Sweden · money is still the only one that qualifies (small, and it makes no MQLs).
2. Next step for stage: check the 109 "left" stage rows in the decisions set against the facts the reviewer accepted on the same account. If they are duplicates of an accepted fact, the duplicate check should hold them out, not the stage guard. Then re-measure NL, GB and BE stage.
3. Money needs the same kind of topic guard before any money slice beyond Sweden: refuse tenders whose words name no drone, a helicopter, or a non-public-safety use.
4. Names and docks stay manual until the owner reopens them. When docks reopen, the per-row dock checks are already in place (tested on examples 8 to 10).

## Files

- Rules (pure, tested):
  - `src/modules/extraction/rules/stage-guard.ts` (+ test);
  - `src/modules/extraction/rules/auto-accept-queue.ts` (+ test);
  - `src/modules/extraction/rules/auto-accept.ts`: policy, `dockRowsProblem`, new skip reasons `person_only` / `stage_words` / `date_words` with `detail`. Tests updated.
- Shared lists: `src/shared/drone-words.ts`. The drone words moved out of `collectors/rules/keywords.ts`, same words; collectors now reads them from there.
- Job: `src/modules/extraction/server/auto-accept.ts` (views, rotation, looks, names policy).
- Accounts: `src/modules/accounts/server/accept-core.ts` (`factCandidateOf`, skip detail).
- Eval mirror: `src/modules/extraction/evals/decisions-score.ts` (eval functions take an optional policy).
- Schema: `supabase/migrations/20261120010000_s_local_89_auto_accept_rotation.sql`, applied to dev; `src/shared/db/types.ts` regenerated; DB test `tests/db/s-local-89-auto-accept-rotation.test.ts` (5 pass); entry in `docs/schema-changes.md`.
- Docs: `src/modules/extraction/CLAUDE.md`, `src/modules/collectors/CLAUDE.md`, `src/modules/accounts/CLAUDE.md`.
- Data and scripts: `autoaccept-fixes.json` (cells, reach, refusals, remaining reject rows). The replay scripts are in `autoaccept-fixes-scripts/`, saved as `.txt` so the repo's lint and tsc skip them: the preview's copied `.mts` files already fail both.

## Method

- **Replay:** `plan-all.mts.txt` runs `loadOpenAnswers` → `groupAnswers` → `conflictingGroupKeys` → `factCandidateOf` → `factEligibility` over all 1,432 accounts with open AI suggestions. It uses the service-role client and selects only. It also runs `factEligibility` with docks allowed, to test the dock rows.
- **Classification and decisions:** the preview's `classify.ts` and decision files (rebuilt 19 Nov), unchanged. The criteria measure uses the same sorter whose patterns the stage guard now partly applies. On stage the two are not independent, so the 0.5% says only that the guard does what the sorter says. The decisions measure is the independent one.
- **Simulation:** each run takes `rotationOrder(…, 25)` over the remaining open rows, accepts every eligible fact on those accounts, and records the newest open suggestion it saw. The old order is simulated the same way.
- **Verification:**
  - `tsc --noEmit`: clean, apart from the preview's copied scripts under `docs/`;
  - `eslint` on the changed files: clean; one stale suppression pruned on `server/auto-accept.ts`;
  - `npm run lint`: errors only in `docs/research/logs/**` script copies;
  - `vitest`: full suite 4,222 passed;
  - DB test: 5 passed.
