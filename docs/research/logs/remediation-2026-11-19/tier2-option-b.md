# Tier 2 = option B (owner decision 19 Nov 2026), S-local-88

## The rule (rule 9.7 v3)

- **Tier 1:** Fit ≥ 60 and Intent ≥ 60. Unchanged.
- **Tier 2:** Intent ≥ 60, or Fit ≥ 60 with Intent > 0. Rule A also let Fit ≥ 60 alone into Tier 2.
- **Tier 3:** everything else.
- **Tier set by hand:** `fit_override` (S-local-79) still wins in every reader, and scoring never writes it.

The Intent bar is a param, `tier2IntentAboveWithFit` (exclusive, 0). A negative value would bring back rule A.

## What changed

| Where | Change |
| --- | --- |
| `src/modules/accounts/rules/fit-intent.ts` | New `tierOf(fit, intent, params)` holds the one definition, and `scoreFitIntent` uses it. New param `tier2IntentAboveWithFit` (default 0, required in `scoringParamsSchema`). `tierOf` is exported from `@/modules/accounts`. |
| `supabase/migrations/20261120000000_s_local_88_tier2_option_b.sql` | `rule_version 'scoring'` v1 closed; v2 = v1's weights + `tier2IntentAboveWithFit: 0`. `save_account_score` (same signature) computes the option B tier from the rule version it is given (if the param is missing it uses 0, the same as the TS loader's default). Applied to dev. `db:types` regenerated: no signature change from this migration (the regen also picked up another agent's `future_intent_parity`). |
| `v_lead_board` / `v_lead_standing` / `lead_gate` / lists | No change needed. They all read the stored `coalesce(fit_override, tier)`. |
| Score card | The help text now reads the param: `SCORE_CARD_WORDS.cutoff(cutoff, intentAboveWithFit)` gives "Tier 1 when Fit and Intent are both 60 or more. Tier 2 when Intent is 60 or more, or Fit is 60 or more and Intent is above 0. Tier 3 otherwise." `ACCOUNT_TIER_WORDS[2]` now reads "High Intent, or high Fit with some Intent." The Settings › Scoring hint and the tiers line are updated too. |
| Docs | `docs/rules.md` 9.7 has a v3 note. `CLAUDE.md` rules-index row 9.7 (only that row). `docs/schema-changes.md` S-local-88. `src/modules/accounts/CLAUDE.md` (the "Tier 2 is unchanged" line is replaced). |

## Verification

- **TS boundary tests:** `fit-intent.test.ts`, table-driven.
  - Fit 60 + Intent 0 gives 3. Fit 60 + Intent 1 gives 2. Fit 0 + Intent 60 gives 2. Fit 59 + Intent 1 gives 3. Fit 60 + Intent 60 gives 1.
  - The rule A param (-1) and a raised bar (10) both work.
  - The schema refuses params without the field.
- **SQL parity:** `tests/db/s-local-88-tier2-option-b.test.ts`.
  - The SQL tier equals `tierOf` over an 11-point boundary grid.
  - The live row carries the param.
  - A hand-set tier survives a re-score to computed Tier 3.
- **Existing DB tests still pass:** `s-local-56-fit-intent`, `s-local-79-tier-override` and `s-local-34-lead-board` (4 files, 13 tests).
- **Unit tests:** `vitest src/modules/accounts src/shared` gives 488 passed.
- **eslint:** clean on the accounts module, `words.ts` and the new test.
- **tsc:** no errors from these files. The only errors are TS5097 in other agents' `docs/research/logs/remediation-2026-11-19/autoaccept-preview-scripts/*`.

## Re-score (dev, 19 Nov 2026)

How it ran:
- Through `scoreAllAccountsJob` inside `withJob(db, "account_scoring")`, the same code and lock as the radar's `scoring` lane.
- Then `refresh_account_profile()`, so the lists show the new tiers.
- `job_run` 6207de58: 12,524 scored, 2,472 changed tier, 0 failed, 361 s.

| Tier (computed) | Before (rule A) | After (option B) |
| --- | ---: | ---: |
| Tier 1 | 12 | 12 |
| Tier 2 | 2,896 | 476 |
| Tier 3 | 9,615 | 12,036 |
| Not scored | 1 | 0 |

**Effective tiers (hand-set included):** 11 / 2,897 / 9,615 before; 12 / 477 / 12,035 after. One account is set by hand (Tier 2); it stays Tier 2, while its computed tier is 3.

**Why accounts moved:**
- **2,437 moves came from the rule change.** Each had Fit ≥ 60 and Intent 0, so it went from Tier 2 to Tier 3. 2,440 accounts now sit in Tier 3 with Fit ≥ 60 and no Intent.
- **35 moves came from data that changed since the last nightly run (18 Nov).** These are new or cleaned-up facts and country-priority changes, not the rule. Rule A would have given the same tier.
  - 22 went from Tier 3 to Tier 2. Their Fit rose 10–28 points, so the change is in Fit (country priority or a proven programme).
  - 4 went from Tier 2 to Tier 1: Norwegian Police Service, Croatian Mountain Rescue Service, Metropolitan Police Service and Rijkswaterstaat. Their Intent went up.
  - 3 went from Tier 1 to Tier 2: Cambridgeshire Constabulary (Intent 60 → 2), Hamburg Police (60 → 55) and Midt-Norge 110 (72 → 56).
  - 4 went from Tier 2 to Tier 3: Natural England, Ringsaker, Levanger and Forestry and Land Scotland. Their Fit fell by 25.
  - 2 are DB-test leftovers in "ZZ" (`npm run db:remove-test-data` clears them).
- **Tier 2 now:** all 476 computed Tier 2 accounts have Fit ≥ 60 and Intent from 1 to 59. Every account with Intent ≥ 60 also has Fit ≥ 60, so it is Tier 1.

### DJI-dock accounts (Verified DJI `dock_deployment`, 16 on dev)

All 16 are still Tier 1–2, and none dropped a tier.

| Account | Before → after | Fit / Intent |
| --- | --- | --- |
| Metropolitan Police Service (GB) | 2 → **1** | 88 / 82 |
| Croatian Mountain Rescue Service (HR) | 2 → **1** | 86 / 91 |
| Rijkswaterstaat (NL) | 2 → **1** | 66 / 60 |
| Norwegian Police Service (NO) | 2 → **1** | 100 / 64 |
| Lipowa Municipality (PL) | 3 → **2** | 68 / 53 |
| Kristiansandsregionen brann og redning IKS (NO) | 2 → 2 | 94 / 35 |
| Swedish Police Authority (SE) | 2 → 2 | 92 / 58 |
| Port Authority of Barcelona (ES) | 2 → 2 | 84 / 42 |
| Bohemian Switzerland NP, Tatra Volunteer Mountain Rescue, Sant Josep de sa Talaia, Police zone CARMA, British Transport Police, Police zone Westkust, Calabria Region, Bodzanowice Volunteer Fire Brigade | 1 → 1 | |

The five changes in this table come from new or changed facts since the last nightly run, not from option B. Rule A would have given the same tiers.

### Lead board (`v_lead_board`)

- **One step away:** 18 before, **19** after. Lipowa Municipality joined: it moved from Tier 3 to Tier 2, so the only part it is missing is an approachable champion.
- **The 4 accounts that moved from Tier 2 to Tier 1** (Norwegian Police, Croatian Mountain Rescue, Metropolitan Police, Rijkswaterstaat) stay one step away, still missing an approachable champion.
- **No board account dropped to Tier 3.** The 8 Belgian zones missing a Verified DJI dock stay Tier 2.
- **MQL:** 0 before and after. Every board row is still missing a dock or a champion.

## Notes

- The radar worker under launchd still runs yesterday's TS code until it restarts. That is harmless: `save_account_score` decides the stored tier in SQL from the live v2 row, and the old schema ignores the new key. So the nightly lane already saves option B tiers. Restarting the worker only updates the Intent bar shown in its in-memory tier, which nothing stores.
- `scripts/dev/score-dry-run.mts` uses `scoreFitIntent`, so its main counts now follow option B. Its "Option A/B/C" lines are kept for comparison.
