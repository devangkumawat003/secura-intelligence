# Reader test set 3 (19 Nov 2026)

The owner made three decisions on 19 Nov 2026 about the reader test set (`src/modules/extraction/evals/gold/cases.json`). This round applies them, scores live v1 and the drafts v7 and v9 again on the new set, and records the averages. Nothing was made live and nothing was committed. The AI proxy and the radar were not touched. No model was called: every score is a re-score of saved raw outputs (`--from-raw`).

## Result

| Version | Precision | Recall | Quotes found | Overstated | Invented dates | Gate vs live v1 (`set_prompt_live`) |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **v1 (live)** `1a9b80e6…` | **0.434** | **0.623** | 1 | 0.333 | 0 | baseline (re-baselined on set 3) |
| v7 (DB `reader-v6`) `3a46a5b6…` | 0.476 | 0.558 | 1 | 0 | 0 | **fails** on recall (0.558 < 0.623) |
| v9 (DB `reader-v8`) `f8dc54a2…` | 0.425 | 0.667 | 1 | 0.667 | 0 | **fails** on precision (0.425 < 0.434) and overstated (0.667 > 0.333) |

Each figure is the average of 3 runs (scorer 3, test set 3, 120 pages). The averages are recorded on each version (`reader-test-set-3/record-average-v{1,7,9}.log`), and the stored score lists the re-scored folders under `fromRaw`. Live v1's set-2 average is kept under `previous`.

Per run (precision / recall / overstated):
- v1: 0.444 / 0.618 / 0 · 0.420 / 0.628 / 1 · 0.439 / 0.622 / 0
- v7: 0.482 / 0.586 / 0 · 0.475 / 0.539 / 0 · 0.472 / 0.549 / 0
- v9: 0.441 / 0.655 / 1 · 0.428 / 0.688 / 1 · 0.407 / 0.658 / 0

The same runs on set 2 (re-scored the same way first, as a check) gave exactly the recorded set-2 averages: v1 0.429 / 0.659 / 2.333, v7 0.447 / 0.564 / 1.333, v9 0.393 / 0.648 / 2.667. So the move from set 2 to set 3 comes only from the test set.

**In one line:** set 3 removes most of the overstated count (the two test-set gaps) and credits the owner's Unknown-vendor rule. v7's precision lead grows, but its recall gap stays at 0.065. v9 now beats v1 on recall by 0.044. It misses on precision by 0.009 and on overstated by one row over three runs. **v9 is the close one.**

## 1. What changed (test set 2 → 3)

Same 120 pages in the same order (saved raw outputs still line up by case index). 286 → 304 expected rows. `version: 3`. Build script: `reader-test-set-3/build-set-3.mts`. It checks every added row twice before writing: its words must be on the saved page (`checkQuote`), and the app's own `checkAnswerSet` must keep the row with the same value (not refused, not re-tagged by the stage cap). All 18 passed. The build log, with the page, words and reason for every change: `reader-test-set-3.json`.

### Decision 1: dock words with no maker named → `dock.vendor = Unknown` (11 rows)

| Case | Agency | Words (short) |
| ---: | --- | --- |
| 4 | Politiet | "DFR bygger på forhåndsplasserte droner i såkalte «drone-i-boks»-løsninger." |
| 10 | Alberta RCMP | "RCMP "nested" each drone inside a drone box on a building rooftop …" |
| 22, 52, 91 | München Fire Department (3 pages) | "… speziellen Dockingstationen der Feuerwachen in Schwabing und Ramersdorf …" and the like |
| 59 | Bohemian Switzerland NP | "Drony čekají na vzlet ve speciálních dokovacích stanicích." |
| 88 | British Transport Police | "… operationalise a remote ‘drone in a box’ capability …" |
| 111 | Tatra Volunteer Mountain Rescue (podcast page) | "… zakończyło testy nowych stacji dokujących dla dronów." |
| 89 | Port of Koper | "Nakup brezpilotnih zrakoplovov z avtomatskim vzletanjem in pristajanjem iz fiksne platforme …" (tender) |
| 94 | Rijkswaterstaat (year plan) | "… gaan we testen met het gelijktijdig gebruiken van meerdere droneboxen." |
| 105 | Safety Region Twente | "… z’n drone met docking station op het droneplatform wordt geparkeerd." (decided plan) |

I checked each page for a maker (DJI, Skydio, Azur/Skeyetech, IDI, Everdrone and others): none is named. Planned and tendered docks are included because set 2 already holds dock rows on plan and tender pages (Iceland "hyggst", ID Vilnius). Pages left out are listed in § 4.

### Decision 2: the agency's dock or drones in use, no stage row → the stage the words support (7 rows)

| Case | Agency | Stage | Words (short) |
| ---: | --- | --- | --- |
| 17 | Rijkswaterstaat (Kooy Sluis) | deployed | "Daar werkt Rijkswaterstaat … met een DJI Dock 2, onder meer voor incidentmanagement op weg en water." |
| 28 | Civil Guard | deployed | "Spain's Guardia Civil used DJI Dock 3 and the Matrice 4D Series for motorsport event security …" |
| 64 | Fire and Rescue Corps (SK) | pilot | "Testy se prováděly společně s příslušníky Hasičského záchranného sboru SR …" (trial) |
| 111 | Tatra (podcast page) | pilot | "… zakończyło testy nowych stacji dokujących dla dronów." (trial) |
| 111 | Tatra (podcast page) | deployed | "… nasz śmigłowiec nie może działać, wtedy korzystamy z tego, co mogą drony." (drone use, not the dock trial) |
| 113 | Paris Fire Brigade (opex360 page) | deployed | "« La BSPP devient ainsi la première unité … à déployer une solution autonome en zone urbaine »" |
| 11 | Alberta RCMP (agenda page) | pilot | "Analyzing the K Division Drone as a First Responder Trials" (trial) |

No row comes from future or plan words. Trials are always pilot. The code's stage cap (future → intent, trial → pilot, with the page sentence) keeps every row as given.

### Decision 3: a purchase run by one body for another → the agency the drones are for (3 cases)

| Case | Before | After (account on dev) | Why |
| ---: | --- | --- | --- |
| 90 | Directorate of Defence | **Luxembourg Army** (alias "Armée luxembourgeoise") | "Fourniture de douze drones Micro UAS pour les besoins de l’Armée luxembourgeoise" (owner's case) |
| 50 | Swedish Defence Materiel Administration | **Swedish Home Guard** (aliases "Hemvärnet", "Home Guard") | "FMV has procured RPAS (drones) for the Home Guard on behalf of the Swedish Armed Forces" |
| 106 | Swedish Defence Materiel Administration | **Swedish Home Guard** | the Norwegian copy of case 50 |

Each contracting body is now a different agency (not an alias), so scorer 3 leaves its rows out. That is the owner's "mark the contracting authority as other agency". The Armed Forces (the Home Guard's parent) is also left out as a separate agency, by scorer 2's rule that units and parents are separate agencies. Malta already follows this rule and is unchanged. I checked every other tender and purchase case (Kystverket, Kustbevakningen, ANEPC, Valsts policija, ID Vilnius, Päästeamet, Cyprus, Kosovo, Montenegro MoI, Politiet, Készenléti Rendőrség, Bulgaria MoI, IGP Moldova, Romanian police, Luka Koper, ORFK, PPA). In each one the buyer is the agency itself, its own unit, or the page does not name another body the drones are for (§ 4).

### What each version does with the new rows (found in 3 runs)

- **Unknown vendors:** v7 and v9 find 8 of the 11 in nearly every run (v7 finds BTP in only 1 of 3, v9 finds Tatra in 2 of 3). v1 finds none, because v1 never proposes Unknown. No version finds the three planned or tendered ones (89 Koper, 94 Rijkswaterstaat, 105 Twente).
- **New stage rows:** Civil Guard, Paris and Alberta-agenda are found by all three versions. Kooy Sluis: v1 and v9 3/3, v7 1/3. Tatra pilot: v7 3/3, v9 2/3, v1 0/3. Tatra deployed: v1 and v9 2/3, v7 0/3. Fire and Rescue Corps pilot: no version, no run.
- **Re-filed cases:** Luxembourg moves 4 matched rows from v1 and v7 (which name the Directorate) to v9 (which names the army). The Home Guard pages change little.

Overstated rows left on set 3:
- v1, run 2: Dublin Fire Brigade "launches the DJI M3TD from a Dock 2". This was a demonstration, and the gold stage is pilot.
- v9, run 1: Hampshire "the DFR capability was deployed in response to a request", during the festival trial.
- v9, run 2: Tatra "ended" from "zakończyło testy" (finished the tests). See § 4, item 9.

## 2. Gate verdict

`set_prompt_live` needs precision, recall and quotes found ≥ live, and overstated and invented dates ≤ live, on the same scorer and test set.
- **v7 fails** on recall: 0.558 against 0.623. It would need about 20 more matched rows. Not close.
- **v9 fails** on precision (0.425 against 0.434) and overstated (0.667 against 0.333). It passes recall, quotes and invented dates. **Close:** precision is 0.009 short, and overstated is one row more over three runs. v1 itself scores 0 or 1 per run, so that one row is within run-to-run noise.

### The single prompt change the diagnosis supports (not drafted)

**In v9, give no `intent` row when the same programme already has a stronger stage on the page.** That means dropping v9's "next to a stronger stage, intent only for a decided next step". v7 behaves this way, and the reader-v8 diagnosis found v9's version of the rule gives about 23 intent rows per run for hopes and goals.

Measured on the set-3 logs: v9 gives 37 intent extras per run (v1 16.3, v7 7.0). 32.3 of them sit on pages where the same run also gives a stronger stage, against only 8.7 intent matches there. Removing those rows gives an estimated 194.0 matched of 435.9 proposed per run: **precision ≈ 0.445, recall ≈ 0.638**, both above v1 (0.434 / 0.623). This is an estimate from the logs, not a run.

It does not touch overstated. v9's two rows are both trial pages: a "deployed" sentence without trial words (Hampshire), and "ended" for a finished trial (Tatra). The code's trial cap covers only deployed and expanded. So after this change the gate could still fail on overstated by a single row, depending on the runs.

The alternative in the reader-v8 report (v9's non-stage changes plus v7's whole stage section) no longer fits set 3. v7's stage section finds about 19 fewer stage rows per run (68.3 against 87.7), which puts recall near 0.60, under v1.

## 3. Code change: averages from saved outputs (with tests)

`scripts/dev/eval-record-average.mts` already parsed `--from-raw` logs (same score block), but it had three gaps. I moved the log reading into `src/modules/extraction/evals/record-average.ts` (pure) with `record-average.test.ts` (10 tests):
- The stored average now lists the re-scored folders under `fromRaw`, so a score says it did not come from fresh model runs.
- Every log must name the version being recorded (its `Eval: <label>` line), and the same saved outputs can never count twice (a run and its own re-score included).
- **Bug fixed:** the `previous` kept when re-baselining a live version was chosen by comparing the scorer only. Re-baselining v1 from set 2 to set 3 would have thrown away the set-2 average and kept the old scorer-1 score. `previousForRebaseline` now compares scorer, test set and pages.

Checks: `npx vitest run src/modules/extraction` 1,017 passed. `tsc --noEmit` and `eslint` are clean on the changed files. The module `CLAUDE.md` Phase 7 section notes test set 3 and the script change.

## 4. Flagged, not changed (outside the three decisions)

1. **DJI named but no `dock.vendor = DJI` row** (maker named, so not decision 1): 38 Iceland (DJI Dock 3), 64 Fire and Rescue Corps (DJI Dock 2), 82 GNR ("DJI Dock 2" on the page, gold model "Dock 2"), 96 Tatra (DJI Dock 3), 107 Port of Barcelona (DJI Dock 3). These probably miss a vendor row each.
2. **IDI Automated Deployment System** (Hampshire 117, NPCC 46): the page names a maker for the box, so it is not Unknown. Neither case has a dock row. Maybe `vendor = IDI`.
3. **Docks I could not settle:** 44 Kristiansand ("stasjonær drone … på taket"; the "hangar" sentence is about Midt-Norge), 62 North Denmark ("dronehangaren i Aalborg"; Everdrone is named as the project's drone firm, but not as the maker), 77 Rijkswaterstaat (research sprints on an "onbeheerde dronebox"), 110 ORFK (a "vezetékes dokkoló", a tethered docking unit on a vehicle).
4. **ID Vilnius (42):** a tender for 12 drone "bazinių stočių" (base stations). `mentionsDock` does not know that word, so an Unknown vendor row would be refused (`bad_choice`). It is a candidate dock word for the owner. Its buyer, the municipal IT company, runs the pilot "for Vilnius City Municipality services", which could be a decision-3 case. Left unchanged.
5. **NPCC (46, 66):** drones in use, but they are Hampshire, Thames Valley and West Midlands drones in NPCC-led and NPCC-funded programmes. No stage row was added, because these are not clearly the NPCC's own drones.
6. **Bodzanowice (25):** a DJI Dock 3 "arrived" (dotarły). That is a delivery, not use, so no stage row was added. Readers give procurement in 8 of 10 runs.
7. **Tender pages with no stage row** (not "in use", so not decision 2): 33 Moldsilva, 75 Készenléti Rendőrség, 83 Romanian police ("intenţionează achiziţionarea" → intent), 95 Cyprus. Readers give procurement or intent in 8–10 of 10 runs, which costs about 3 extras per run for every version.
8. **Home Guard (50, 106):** the pages also say the Home Guard "is now the first to widely use" drones. Deployed is a possible second stage, but the case already has a stage row. **Paris (113):** "envisage d'utiliser ses drones … pour livrer des défibrillateurs" is a possible intent row. **Calabria (99):** a decree that mentions the use of Fly Kart drones and adding 2 more to the fleet, with no stage row and squashed words.
9. **What "ended" means:** case 62 (North Denmark) holds `ended` for "forsøgsordningen afsluttet" (the trial scheme ended). On Tatra (111), v9 reads "zakończyło testy" the same way and is counted as overstated. The owner should decide whether a finished trial is `ended` or stays `pilot`.
10. **Scorer limitation:** stage rows match on value only, not on words or scope. On a page that now holds a drone-use `deployed` (Tatra 111), a dock-trial `deployed` would match it.
11. **Unchanged buyers:** 26 ANEPC buys for its own Força Especial de Proteção Civil (a unit), so it stays under ANEPC. On 68 Montenegro MoI and 78 Bulgaria MoI the page does not name the body the drones are for, so both are left as they are.

## 5. Files

All under `docs/research/logs/remediation-2026-11-19/`:
- `reader-test-set-3.md` (this report) and `reader-test-set-3.json` (the build log: every row added or re-filed, with its page, words and reason).
- `reader-test-set-3/build-set-3.mts` (the build), `rescore.sh` (the nine `--from-raw` re-scores), `set2-check/` and `set3/` (the eval logs), `record-average-v{1,7,9}.log`.
- `reader-test-set-3/analysis/`: `parse.py`, `fields.py`, `diff.py` (copied from reader-v8 and pointed at `set3/`), `stage_extras.py`, `totals.py`, `intent_next_to_stronger.py`, `by_decision.py`.
- Code: `src/modules/extraction/evals/gold/cases.json` (version 3), `src/modules/extraction/evals/record-average.ts` (+ test), `scripts/dev/eval-record-average.mts`, `src/modules/extraction/CLAUDE.md`.

## 6. Reader v10: the single change, run with the model (added 19 Nov 2026)

The coordinator asked for the change in § 2 to be drafted and run.

**What v10 is.** `src/modules/extraction/prompts/reader/v10.md` is v9 with exactly one sentence replaced, plus its title line (`diff v9.md v10.md` shows two lines):
- **Before (v9):** "Next to a stronger stage, give `intent` only for a decided next step the words name (more drones, docks or sites, a purchase, a launch with a date), never for hopes, goals, what drones "could" do or what a project wants to find out."
- **After (v10):** "Never give an `intent` row for a programme that already has a stronger stage row on the page (`pilot`, `procurement`, `deployed`, `expanded` or `ended`): the plans, next steps, hopes and goals of a programme that is already under way get no stage row. `intent` is only for a programme whose words show nothing stronger than a plan."

**How it was run.**
- Seeded as a draft with `scripts/dev/draft-reader-prompt.mts v10`: prompt_version `df485b5f-a96b-4629-9202-45603a840723`. Its DB label is `reader-v9`, because labels run one behind the file names.
- Scored 3 times with the model on test set 3: `npm run eval -- --prompt df485b5f… --concurrency 3 --save-raw …`. All 3 runs counted and no page failed.
- Logs and raw outputs are in `reader-v10/`: `eval-v10-try{1,2,3}.log`, `raw/v10-try{1,2,3}/`, `runner-v10.log`, `run-evals.sh`.
- The three-run average is recorded on the draft (`reader-v10/record-average-v10.log`).
- Nothing was made live and `set_prompt_live` was not called.

| Version | Precision | Recall | Quotes found | Overstated | Invented dates | `set_prompt_live` vs live v1 |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **v1 (live)** | **0.434** | **0.623** | 1 | 0.333 | 0 | baseline |
| v9 | 0.425 | 0.667 | 1 | 0.667 | 0 | fails: precision, overstated |
| **v10** `df485b5f…` | **0.444** | **0.626** | 1 | 0.667 | 0 | **would refuse: overstated 0.667 > 0.333** (precision, recall, quotes and invented dates all pass) |

v10 per run (precision / recall / overstated): 0.438 / 0.632 / 1 · 0.445 / 0.612 / 1 · 0.450 / 0.635 / 0.

**What the change did** (per run, against v9; analysis with the `reader-test-set-3/analysis/` scripts on the v10 logs):
- Intent extras fell from 37.0 to 8.3. Next to a stronger stage they fell from 32.3 to 4.0.
- Stage extras overall fell from 90.7 to 61.7, and proposed rows from 477 to 428.
- The cost: gold intent rows found fell from 12.7 to 5.0 (v1 finds 11.3). Matched rows fell from 202.7 to 190.3.
- Precision matches the § 2 estimate (0.445). Recall came in under it (0.626 against the estimate of 0.638), because v10 also leaves out some intent rows the test set holds next to a stronger stage, and a few on intent-only pages.
- On recall, v10 is now only 0.003 above v1, so recall is inside run-to-run noise (v10's own runs range from 0.612 to 0.635).

**Why the gate fails: one page, one reading.**
- Both of v10's overstated rows (runs 1 and 2) are the same row: Tatra Volunteer Mountain Rescue (case 111, podcast page), `ended` from "Tatrzańskie ochotnicze pogotowie ratunkowe zakończyło testy nowych stacji dokujących dla dronów." ("finished testing new docking stations").
- The test set holds `pilot` and `deployed` there, so `ended` counts as overstated.
- This is the open question in § 4 item 9. Case 62 (North Denmark) holds `ended` for "forsøgsordningen afsluttet" (the trial scheme ended). So the test set itself reads "a finished trial" both ways.
- If the owner decides a finished trial stays `pilot` (or `deployed` when use goes on), this is a reader error. A prompt or code rule ("a finished trial is not `ended` unless the words say the programme stopped") would remove it. The code's trial cap covers only deployed and expanded today.
- If the owner decides a finished trial is `ended`, then the Tatra page needs an `ended` row. With that row, v10 would have 0 overstated and the gate would pass.
- Nothing else is overstated in any v10 run: the Hampshire trial row (v9's other one) does not come back.

So no draft passes `set_prompt_live` yet. **v10 is one owner decision away:** what `ended` means for a finished trial. v10 stays a draft.

## 7. A finished trial is Pilot: test set 4, the Ended cap, reader v11 (added 19 Nov 2026)

Owner decision, 19 Nov 2026: a finished trial or test is Pilot, not Ended. Ended means the programme itself stopped.

### Test set 4 (one row)

- Case 62 (Prehospital Services North Denmark Region) held `stage = ended` on "Med forsøgsordningen afsluttet, kan vi også begynde at kigge ind i de fremtidige perspektiver i forhold til brug af droner." It is now `pilot`.
- The row passes `checkQuote`, and `checkAnswerSet` keeps it as `pilot`.
- Changing a row needs a new version, because the like-with-like check compares `goldVersion`: a set-3 score must not compare with a score on the changed set. `gold/cases.json` is now version 4 (same 120 pages and order, 304 rows).
- Built by `reader-test-set-3/build-set-4.mts`, with the change appended to `reader-test-set-3.json`.
- Noted, not changed: the page's title says the North Denmark drone service ended ("Slut med nordjysk hjertestarter-drone"). Under the owner's rule the row follows its words, which name the trial scheme.

### Code: an Ended on trial words is capped to Pilot

- `stageCapForWords("ended", words)` (claims `rules/stage.ts`) returns `pilot` (why `trial`) when the words hold a trial or test word, false friends blanked first.
- It runs on the row's words plus the page sentence in `checkAnswerSet`, and on the quote in accounts `draftFromGroup`, so the AI check and a person's Accept agree.
- Without a trial word, or on future words only, Ended stays Ended.
- Danish compounds added to `DEFAULT_TRIAL_PHRASES`: "forsøgsordning*", "forsøgsprojekt*", "forsøgsperiode*", "afprøvning*", and Norwegian "forsøksordning*". Bare "forsøg" is left out because it also means "an attempt".
- Tests (`stage.test.ts`):
  - 11 Ended-on-trial-words cases → Pilot (en, pl "zakończyło testy", de "Testphase abgeschlossen", da, no, nl, fr, es);
  - 5 that stay Ended (programme stopped, use ended, contract ended, a court trial, drone pilots);
  - future words never move an Ended.
- One test at each caller: `answer-check.test.ts` (retagged `ended → pilot`) and accounts `answers.test.ts` (`draftFromGroup`).
- Checks:
  - `npm test`: 4,517 passed;
  - tsc: no errors in `src/` or in the changed scripts (15 errors remain, all in other sessions' scratch and log scripts);
  - eslint clean on the changed files;
  - no SQL copy of the trial list or the cap exists, so no parity test was affected.
- Known edge: "the programme was stopped after the pilot project" holds a trial word, so it is read as Pilot.

### Scores on test set 4 (scorer 3, average of 3 runs)

| Version | Source | Precision | Recall | Quotes found | Overstated | Invented dates | `set_prompt_live` vs live v1 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| **v1 (live)** | raw re-score, **recorded** (re-baselined; set-3 score under `previous`) | **0.434** | **0.623** | 1 | 0.333 | 0 | baseline |
| v7 | raw re-score, not recorded | 0.476 | 0.558 | 1 | 0 | 0 | — (fails recall) |
| v9 | raw re-score, not recorded | 0.426 | 0.668 | 1 | 0.333 | 0 | — (fails precision) |
| v10 `df485b5f…` | raw re-score with the new code, **not recorded** (as asked) | 0.446 | 0.628 | 1 | **0** | 0 | — (would pass every line, but its recorded score is still on set 3) |
| **v11** `f54e98bb…` | 3 model runs, **recorded** | 0.445 | **0.616** | 1 | 0 | 0 | **refuses: recall 0.616 < 0.623** |

- v11 per run (precision / recall / overstated): 0.456 / 0.641 / 0 · 0.431 / 0.612 / 0 · 0.449 / 0.595 / 0.
- v10 on set 4, per run: 0.441 / 0.635 / 0 · 0.447 / 0.615 / 0 · 0.450 / 0.635 / 0.

**v11.**
- `prompts/reader/v11.md` is v10 plus one line under `ended`: "A finished trial or test is `pilot`, never `ended`; `ended` only when the words say the programme stopped." Plus its title line.
- Seeded as draft `f54e98bb-93f5-47b0-9d75-6bbacf3a7052` (DB label reader-v10).
- Logs, raw outputs and the recorded average are in `reader-v11/` (`eval-v11-try{1,2,3}.log`, `raw/`, `runner-v11.log`, `record-average-v11.log`).
- Nothing was made live and `set_prompt_live` was not called.

**What happened.**
- Overstated is now 0 for v10 and v11. v10's Tatra `ended` ("zakończyło testy") is capped to pilot by the new code, so v11's sentence adds little: `ended` extras fell from 3 to 1 over three runs.
- v11's recall is 0.007 under v1. The gap is not on stages: v11 finds as many stage rows as v10 (77.0 against 77.7). It finds fewer dates (14.0 against 16.7) and proof types (10.0 against 12.0), which its one-line change does not touch. Its runs span 0.595–0.641, so the gap is within run-to-run noise.
- The same prompt family minus that line (v10), re-scored from its own saved outputs with the new code, passes every line on set 4: 0.446 / 0.628 / 1 / 0 / 0 against 0.434 / 0.623 / 1 / 0.333 / 0.

**Where the gate stands.**
- `set_prompt_live` refuses v11 on recall.
- It would accept v10 only once v10's set-4 average is recorded. Run: `scripts/dev/eval-record-average.mts df485b5f-a96b-4629-9202-45603a840723 reader-test-set-3/set4/eval-v10-try{1,2,3}.log`. The logs are in place and a dry run gives the numbers above.
- I did not record it, as asked. Recording it and making v10 live is the coordinator's and an admin's call.

Files: `reader-test-set-3/set4/` (12 raw re-score logs), `record-average-v1-set4.log`, `build-set-4.mts`, `reader-v11/`, `prompts/reader/v11.md`, claims `rules/stage.ts` (+ tests), extraction `answer-check.test.ts`, accounts `answers.test.ts`, and the module `CLAUDE.md` notes (claims, extraction).
