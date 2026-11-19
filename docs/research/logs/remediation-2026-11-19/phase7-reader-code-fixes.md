# Phase 7: reader dates and stages fixed in code, go-live test fixed (19 Nov 2026)

## 1. Code fixes (reader checks)
- **Ungrouped dates** (`extraction/rules/answer-check.ts`): the orphan-date check looked a copied row up with `indexOf`, which always returned -1, so a date with no group was never refused. Each kept row now keeps its group key, and an ungrouped date is refused as `date_without_fact`.
- **Strict dates** (`grounding.ts`):
  - A date is kept only when its own words state it with its year, at the value's precision or finer.
  - Month names added for tr, pl, cs, sk, hu, ro, hr, sl, sr, bg, uk, el, fi, et, lv and lt.
  - Year-first dates are read when they carry a year mark and a lower-case month.
  - "listopad" (November in some languages, October in others) is read as its year only.
  - `isBareDate`: a dateline or heading on its own ("October 19, 2026", "May 8, 2026 - Red Deer, Alberta") is refused with detail `bare_date`.
  - Every refusal records its reason in `ai_run.dropped`.
- **Stage cap** (`claims/rules/stage.ts`):
  - `stageCapForWords` reads the quote and the page sentence around it (`sentenceAround`). Future words cap the stage at Intent; trial, test, exercise or demonstration words (`DEFAULT_TRIAL_PHRASES`, after `TRIAL_FALSE_FRIENDS` are blanked) cap it at Pilot.
  - It runs on every stage row before the dock-count rule, whether the row is in a dock group, alone, or a second reader's missed row.
  - The review screen's Accept path (`accounts/rules/answers.ts` `draftFromGroup`) uses the same cap.

## 2. Scorer 2 and test set 2 (owner-approved)
- **`evals/score.ts`** (scorer 1 is still available with `--scorer 1`):
  - Only the case's own agency is scored (`goldAgencyMatches`, using `agency.aliases`).
  - "Overstated" counts only dock or DFR-scope stages (`stageScopeFromWords`).
  - A date counts as matched when it is the gold date at a coarser precision ("2024" for gold "2024-05").
  - New count `rejectedProposed`: rows the reader proposes that a person had rejected (`mustNot` rows).
- **Scores are compared like with like:**
  - Every stored score records `scorer` and `goldVersion`.
  - `passesGate` and `set_prompt_live` refuse to compare scores across scorers or test sets: S-local-86, migration `20261119235500_s_local_86_prompt_gate_same_scale.sql`, applied to dev, DB test `tests/db/s-local-86-prompt-gate.test.ts` passes.
  - `npm run eval` on the live version re-baselines it when its stored score was made with a different scorer or test set.
  - A run with a failed page is not recorded.
  - New flags: `--concurrency N` and `--limit N`.
- **Test set 2** (`gold/cases.json` version 2): 120 pages. The 17 audited pages keep their rows (aliases added). 103 pages come from the review decisions made 1–13 Nov, built by `scripts/dev/eval-build-from-decisions.mts`:
  - 38 countries.
  - Pages per question: dock 20, money 20, people 20, date 21, stage 86.
  - 240 expected rows.
  - 0 `mustNot` rows: of the 86 rejected rows, none fell on the selected pages.
  - Build log: `phase7-test-set-build.json`.

## 3. Eval results
- **Scorer 1, the old 17 pages, the same captured model outputs scored by the old and the new code (3 runs each):**

  | Prompt | Code | Precision | Recall | Overstated | Invented dates |
  |---|---|---|---|---|---|
  | v1 | before | 0.276 | 0.522 | 4.33 | 5.67 |
  | v1 | after | 0.279 | 0.522 | 4.33 | 5.00 |
  | v7 | before | 0.307 | 0.449 | 4.67 | 2.33 |
  | v7 | after | 0.309 | 0.449 | 4.67 | 2.00 |

  The captured outputs are in `phase7-eval/captured-runs-scorer1/`.
- **Scorer 2 on test set 2:** the first set of runs was lost to the network outage (113 of 120 pages failed with "fetch failed"; logs in `phase7-eval/outage-tries/`). The runs were restarted at 08:50 IST and run detached. Progress is in `phase7-eval/runner-v1.log` / `runner-v7.log`, one log per run in `eval-<v1|v7>-try<n>.log`; a run with any failed page is not counted and is run again.
- **To finish:**
  1. Average the three counted runs of each prompt and record the averages on the versions (the live v1 is re-baselined; nothing goes live):
     ```
     npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/eval-record-average.mts <id> <log1> <log2> <log3>
     ```
     - v1 id: `1a9b80e6-4761-4a99-ac62-034ba9f854fa`
     - v7 (DB reader-v6) id: `3a46a5b6-cc98-4dca-8414-f55068c557b2`
  2. Compare the two averages on every gate number.

## Interim (first counted run, test set 2, scorer 2)
- v7 run 1: precision 0.43, recall 0.563, quotes found 0.989, overstated 2, invented dates 24.
- **Quotes found is below 100% for the first time.** Every scored row passed `checkQuote`, so the misses come from a difference between `checkQuote` and the scorer's folded-substring check (`foldForMatch` + `includes`) on some of the new pages. A row on the page is being counted as not found.
- **Fix before using quotes found as a gate number:** make the scorer use `checkQuote`.
- **Invented dates are not comparable with the 17-page numbers:** the new pages hold only 21 gold date rows.
