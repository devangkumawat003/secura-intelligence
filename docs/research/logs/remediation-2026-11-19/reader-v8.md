# Reader v8: v7's precision with v1's recall (19 Nov 2026)

Owner, 19 Nov 2026: "wait for better AI first". Goal: a reader prompt that keeps v7's precision and low overstatement, gets v1's recall back, and passes the gate against live v1. Scorer 3, test set 2 (120 pages), three-run averages. Nothing was made live; that stays with an admin, through the gate.

## Result: no draft passes; both stay drafts

| Version (file) | Runs | Precision | Recall | Quotes found | Overstated | Invented dates | Gate vs live v1 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| **v1 (live)** `1a9b80e6…` | 3 | **0.429** | **0.659** | 1 | 2.333 | 0 | (baseline) |
| v7 (DB `reader-v6`) `3a46a5b6…` | 3 | 0.447 | 0.564 | 1 | 1.333 | 0 | fails: recall |
| v8 (DB `reader-v7`) `73894816…` | 1 | 0.372 | 0.633 | 1 | 5 | 0 | fails: precision, recall, overstated |
| v9 (DB `reader-v8`) `f8dc54a2…` | 3 | 0.393 | 0.648 | 1 | 2.667 | 0 | fails: precision, recall, overstated |

v9 runs: 0.405 / 0.636 / 3 · 0.402 / 0.671 / 3 · 0.373 / 0.636 / 2 (precision / recall / overstated); the average is recorded on the draft (`reader-v8/record-average-v9.log`). v8 was stopped after one run: precision 0.372 was 0.04 under the lowest v1 run (0.412) and overstated 5 was over twice live's, far outside the run-to-run spread (v1 0.412–0.438, v7 0.439–0.453), so two more runs could not change the verdict. Its single run was recorded on the draft by `npm run eval` itself.

Gate used: `set_prompt_live` (S-local-86): precision, recall and quotes ≥ live; overstated and invented dates ≤ live. (`passesGate` in `evals/score.ts` is stricter: overstated must be 0, which live v1 fails too.)

**In one line:** v9 gets v1's recall back on every question except people and dates (stage 81 vs 79, dock 33 vs 29, money 33 vs 31). But each stage row it wins costs about two extra rows, so precision ends up below both v1 and v7. The test set as it stands (one or two reviewer-accepted stages per page, no Unknown-vendor rows) does not let any prompt in this family beat v1 on precision and recall together.

## 1. Diagnosis: what v7 loses against v1

Method: the three counted logs of each version (`phase7-eval/eval-v1-try{1,2,3}.log`, `eval-v7-try{1,2,3}.log`), parsed per gold row. A row "lost" means v1 found it in at least 2 more runs out of 3 than v7. Raw outputs in `phase7-eval/raw/` were read for the zero-output pages. The scripts are in `reader-v8/analysis/`.

Gold rows found per run (average of 3):

| Question | Gold rows | v1 found | v7 found |
| --- | ---: | ---: | ---: |
| stage | 110 | 79.3 | 64.0 |
| people | 56 | 29.3 | 22.7 |
| dock | 47 | 29.3 | 24.0 |
| money | 49 | 31.0 | 34.7 |
| date | 24 | 18.7 | 15.3 |
| **total** | **286** | **188.7** | **161.3** |

v7 loses 43 gold rows (v1 ≥ 2 runs more) and gains 13 (mostly money: tender titles, references, deadlines).

### Lost rows by pattern, and the v7 rule behind each

1. **Dock model reformatted (8 rows).** v7 says "Give `model` as the dock ("Dock 3")". The model then writes "Dock 3" where the page says "DJI Dock 3" or "DJI DOCK3", and the test set (built from what reviewers accepted) keeps the page's own form. Dock model precision fell from 0.72 (v1) to 0.29 (v7): about 9 near-miss rows per run, each one a lost match plus an extra.
2. **Dock counts written as words (3 rows).** "Zwei Dockingstationen", "Zwei Drohnendocks", "trzech stacji dokujących": v7 gives no count. Its strict count rule plus "a wrong row costs more than a missing one" makes the model leave out numbers that are not digits.
3. **One stage per programme (17 stage rows).** v7 allows "ONE stage row per programme". The test set often has two or three stages on one page (an earlier pilot plus today's use, deployed plus expanded, deployed plus a plan). v7 drops the second stage (Hellenic Fire Service deployed + expanded, Bern deployed + expanded, Tatra deployed + intent, Gard deployed + intent). Because one row has to cover the whole programme, it also picks a long passage that mixes stages ("har gått fra test til operativ virkelighet. Nå … skaleres opp"), and the code's trial-word cap then turns an expansion into a pilot. On its own this rule cost precision: v7 removed 17 stage extras and 15 stage matches per run, and stage rows are about 60% right, above the page average.
4. **"A wrong row costs more than a missing one" (zero-output pages).** With this sentence, v7 returns nothing for the agency on pages that clearly name its drone work: a quoted sergeant's view of DFR (Devon & Cornwall: 0 rows in 2 of 3 runs, v1 always gave the role), a conference agenda talk (NSW Police, 3 of 3 runs dropped), a tender notice, a rescue service's fair stand. It is the main cause of the people and money-name losses.
5. **Agency naming (pages scored as empty).** Scorer 2+ scores only the case's own agency, so a name that does not match costs every row on the page. v7's "the fullest form the page uses" gives names with a leading article ("Le Service d'incendie…", "The Malta Police Force", "De lokale politiezone…", "The Swedish Defence Materiel Administration"). It also gives the facts to an inner department ("U.O.A. Politiche della Montagna…", "pelastuslaitos", a tender's "Police Department" publisher) instead of the body the page names, and it leaves out a national police coordinating body as an "association". Affected: Malta Police (0 rows in 2 of 3 runs), Gard, Kymenlaakson, Calabria (3 pages), NPCC, Devon & Cornwall.
6. **Role cut short (about 3 rows).** "Never … an organisation as the role" makes v7 cut "coördinator drones bij Rijkswaterstaat" to "coördinator drones" and "director de Seguridad Corporativa del Port de Barcelona" to its first words.
7. **Plans read as purchases.** "Intent … (or `procurement` for a purchase being made)" turns "planuoja … numato įsigyti" (plans to buy) into procurement (ID Vilnius, State Fire and Rescue Service LV).
8. **Maker named as builder.** "auprès du constructeur Azur Drones" became vendor Unknown (the service-provider rule was read too widely).
9. **championRole running (2 rows)** (Alberta RCMP, Politiet): lost on purpose, see below.

### v1 false positives that v7 avoids (keep these rules)

Extra rows per run by field, v1 → v7: people.role 59.7 → 43.0, stage 53.3 → 36.3, people.proofType 39.3 → 22.0, people.championRole 17.0 → 1.0, tender.estimatedValue 15.7 → 8.0. Over 86 (page, row) pairs v1 proposes in at least 2 more runs than v7:
- **championRole**: v1 gives "running" to anyone quoted (14 pairs; 17 extras per run for 2.3 matches). v7's "being quoted or confirming something is not running it" removes nearly all of them. Kept.
- **proofType quoted** for reported speech and for people of other bodies (17 pairs). v7's "only words in quotation marks" and "only people who work at this agency". Kept.
- **Roles of people from other bodies** (a county official on a fire-brigade page, vendor staff, a 15-row list of "Trekkers"). Kept.
- **Stages for counter-drone, rules, light shows, planned demonstrations, and future wording read as deployed** (19 pairs). The v7 "no stage row for" list and the future-word list. Kept.
- **Estimated values of other lots, whole budgets, re-formatted numbers** (9 pairs). v7's Money section. Kept.

### v7 extras that v1 does not have

- `dock.vendor = Unknown`: 7.7 extra rows per run. This is the owner's rule (11 Nov 2026: no maker named → vendor Unknown), so it stays; the test set has no Unknown rows (built from decisions on 1–13 Nov, when v1 was live and did not propose them). About 2 points of precision against v1, whatever the prompt.
- `tender.portal = TED` from "TED notice 572880-2026" lines: 6.3 per run. The test set keeps portals as addresses ("mtender.gov.md", "https://permalink.mercell.com/…").

### Overstated stages

| Version | Run 1 | Run 2 | Run 3 | Pages |
| --- | --- | --- | --- | --- |
| v1 | 2 | 3 | 2 | Civil Guard ("used DJI Dock 3 … for motorsport event security", 3/3), Rijkswaterstaat Kooy Sluis ("werkt … met een DJI Dock 2", 3/3), Dublin Fire Brigade ("launches the DJI M3TD from a Dock 2", 1/3) |
| v7 | 2 | 1 | 1 | Civil Guard 3/3, Rijkswaterstaat 1/3 |

Both repeating pages have dock rows but **no stage row** in the test set, so any dock-scope deployed is counted as overstated. The words read as real use, so these look like gaps in the test set, not reader errors. No prompt change targets them.

v8 run 1: 5 (Rijkswaterstaat 1, Civil Guard 1, Tatra 85a60e 2: "stacje dokujące … dron nie musi być przywieziony" during a trial, Hampshire 1: "the DFR capability was deployed in response to a request" during the trial). v9: 3, 3, 2 = 2.667 (Rijkswaterstaat 3/3, Civil Guard 3/3, Hampshire 1, Tatra 85a60e 1). The two test-set gaps alone give 2 per run. v9's trial rule cut the trial pages from 3 to 2 over three runs, so v9 ends 0.33 above live.

## 2. What changed in v8 (from v7)

Two drafts, both from v7, as the brief allowed. Files: `src/modules/extraction/prompts/reader/v8.md`, `v9.md`. DB drafts (labels run one behind the file names because file v7 is DB `reader-v6`):

| File | DB label | prompt_version id | Status |
| --- | --- | --- | --- |
| v8.md | reader-v7 | `73894816-7877-4cd8-8411-e2ceb604244e` | draft (one run recorded by `npm run eval`) |
| v9.md | reader-v8 | `f8dc54a2-0d3b-4acb-a2a4-410a06617f7f` | draft (average of 3 runs recorded) |

Kept from v7 unchanged in both: the future-word rule ("will", "plans to" … never give deployed or expanded) and its word list; the date rule (year in the same words, never the publish date, never more exact than the words); words-only (exact passage, value inside it); the 19 Nov owner dock rules (a dock aircraft or drone alone is not a dock, the dock word list, Unknown vendor when no maker is named, service providers are not makers); the "no stage row for" list (counter-drone, rules, light shows, helicopters, delivery…); the people rules (only this agency's staff, `quoted` only for quotation marks, `championRole` strict); the Money section; the images section exactly as in v7. The user message and schema are unchanged: both drafts are versions ≥ 5, so production sends the page only plus images (`READER_IMAGES_FROM_VERSION` = 5); the eval sends the page only, the same for every version.

**v8 (from v7), one change per pattern in § 1:**
1. "A wrong row costs more than a missing one" replaced with "Report every value the words show … A page that names the agency's drone work … always gets rows." (pattern 4)
2. Stages: "ONE stage row per programme" replaced with "a stage row for each stage the words state … each with the shortest passage that states it". `expanded` covers fleets that grew and programmes scaled up to more districts. "(or procurement for a purchase being made)" removed: a plan to buy is `intent`, a published tender is `procurement`. (patterns 3, 7)
3. Dock model "exactly as the words write it, maker included … never shorten or reformat it"; the aircraft→dock mapping only when the words name the aircraft and not the dock. (pattern 1)
4. Dock counts: a number written as a word is given as a whole number. (pattern 2)
5. A company the words call the maker / manufacturer / builder is the vendor. (pattern 8)
6. Agencies: names without a leading article, one agency under one name; departments inside a region / municipality / wellbeing area go under the body; on a tender notice, the body the drones are for; national police or fire coordinating bodies are agencies. (pattern 5)
7. Role "exactly and fully as written … never cut the title short". (pattern 6)

Every example in the prompt is neutral (Kent Police, Brandweer Amsterdam-Amstelland, Lisbon Municipal Police…), checked against the 120 test-set pages so that no gold page's words leak into the prompt.

**v9 (from v8), after v8's first run** (stage extras doubled to 109 per run, overstated 5):
1. "Give each stage value at most ONCE per programme": many incidents make one `deployed` row, several plans one `intent` row. A second stage only for a different stage of the programme (pilot that ended + regular operations, deployed + expanded, procurement + deployed). Next to a stronger stage, `intent` only for a decided next step (more drones/sites, a purchase, a launch with a date), never hopes or goals.
2. Flights and real incidents during a trial are part of the `pilot`, no `deployed` row, unless the words say the trial is over.
3. `tender.portal` is the portal's address or domain; the bare word "TED" in a notice line is not a portal.

## 3. Runs

All in `docs/research/logs/remediation-2026-11-19/reader-v8/`: `eval-v8-try1.log`, `eval-v9-try{1,2,3}.log`, raw model output per page in `raw/<label>-try<n>/<case>.json` (re-score with `npm run eval -- --from-raw <dir>`), `runner-v8.log`, `runner-v9.log`, `run-evals.sh` (copy of the phase 7 runner, `--concurrency 3`), `record-average-v9.log`, and the analysis scripts in `analysis/` (`parse.py` reads a log; `fields.py v1,v7,v9` found/extra per field; `diff.py v1 v9` gold rows lost and gained; `show.py <label> <case>`; `zero.py` pages with no rows for the agency). Runs took about 25 minutes each because the verifier eval shared the proxy.

Per field, average per run (found / extra; gold rows in brackets):

| Field | v1 | v7 | v9 |
| --- | --- | --- | --- |
| stage (110) | 79.3 / 53.3 | 64.0 / 36.3 | 81.0 / 93.3 |
| people.role (31) | 17.3 / 59.7 | 13.3 / 43.0 | 14.0 / 52.3 |
| people.proofType (19) | 10.7 / 39.3 | 10.0 / 22.0 | 9.7 / 32.0 |
| people.championRole (6) | 2.3 / 17.0 | 0.0 / 1.0 | 0.3 / 3.7 |
| date (24) | 18.7 / 24.0 | 15.3 / 22.7 | 14.3 / 25.7 |
| dock.model (17) | 10.3 / 4.0 | 4.3 / 10.7 | 10.0 / 3.3 |
| dock.vendor (12) | 8.3 / 3.7 | 10.0 / 13.7 | 10.3 / 12.3 |
| dock.site (13) | 7.7 / 2.3 | 9.7 / 4.0 | 9.7 / 8.0 |
| dock.count (5) | 3.0 / 3.3 | 0.0 / 2.0 | 3.3 / 3.0 |
| money, all fields (49) | 31.0 / 44.7 | 34.7 / 44.1 | 32.7 / 52.7 |

What worked (keep in any next draft): dock model as written (found 4.3 → 10.0 and extras 10.7 → 3.3; best precision of the three); counts written as words (0 → 3.3); agency names without articles and departments under their body (pages with no rows for the agency fell, e.g. Malta, Gard, Kymenlaakson). What did not: allowing several stages per programme. Even with "each stage value at most once", v9 gives per run about 20 duplicates of a stage the page already holds, 23 intent rows for hopes and goals, and 19 deployed rows the test set does not hold. "Report every value" also brought back about 10 people extras per run (proofType 22 → 32, role 43 → 52).

## 4. Remaining misses

Gold rows v1 finds in at least 2 more of 3 runs than v9 (17; v9 gains 14 the other way):
- **Award dates and award notices** (Directorate of Defence LU, Ministry of Interior BG, Port of Koper): "Contract concluded: 2025-11-03", "Date de conclusion du marché 19/06/2023" and their procurement stage, title and reference. On the Luxembourg page v9 names the army the drones are for ("Armée luxembourgeoise") instead of the contracting authority, which is v8's tender-notice rule backfiring. The Malta page expects the body the drones are for, the Luxembourg page the authority, so the test set itself is split on this.
- **People** (7): championRole running (Alberta RCMP, Politiet; dropped on purpose, v1's championRole is 12% right), a sergeant quoted on DFR (Devon & Cornwall, still 1/3), an agenda talk (NSW, `speaking`), short titles the test set keeps short ("beredskabschef", "korpschef", "szef sekcji cybertech", "Polizeipräsident"). Against v7's "never cut the title short" rule, the test set mixes both forms ("beredskabschef" vs "Moree Police Inspector").
- **Single rows:** a grant amount (LV), a portal written as an address inside a longer URL (Moldsilva), "DJI Dock 3" where the test set has "Dock 3" (Politiet 491f).

Not found by v1, v7 or v9 in any run: 46 of the 286 gold rows. They are mostly:
- agenda talks (`speaking`) and their short titles (York Regional Police, NSW);
- championRole rows (Hamburg, Alberta, NSW);
- values the test set writes another way: portals as full `https://` addresses (ID Vilnius, Mercell), "DOCK3" / "DOCK4", "Dock 2" where the page also says "DJI Dock 2";
- stage rows on pages where each version picks another stage (Federal Ministry of the Interior AT: deployed + pilot + 2019-08; Safety Region Midden- en West-Brabant; Grand Ducal Police).

Still missed by v9 alone: Paris Fire Brigade Azur Drones / Skeyetech (v9 gives Unknown; v1 found them in 2 of 3 runs).

## 5. What would move this forward

1. **The test set, before more prompt drafts.** Three things in test set 2 make a v7-style prompt look worse than it is. These are for the owner to decide, not changes made here:
   - No `dock.vendor = Unknown` rows, though the owner's rule asks for them: about 7.7 extra rows per run for v7/v9, about 2 points of precision.
   - Several pages with dock rows but no stage row (Civil Guard, Rijkswaterstaat Kooy Sluis), which count as overstated in every version.
   - Tender pages split between the contracting authority and the body the drones are for.

   A reviewer pass on the rows that v9 proposes and the test set lacks (stage rows above all) would show which of them are right.
2. **If one more draft is wanted** (the brief allowed two, both used): v9's non-stage changes (dock model as written, word counts, names without articles, departments under their body, maker as builder, portal as address) plus v7's stage section unchanged ("ONE stage row per programme", trials are pilot). Without the tender rule and without "report every value". Estimated from the per-field counts above: recall about 0.59, precision about 0.43–0.44. That beats v7 but still falls short of v1's recall, so on this test set the gate would still fail on recall.
3. Nothing was made live; live v1 is unchanged.
