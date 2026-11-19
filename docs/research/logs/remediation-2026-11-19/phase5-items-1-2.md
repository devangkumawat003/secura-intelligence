# Remediation plan Phase 5, items 1 and 2 (19 Nov 2026)

S-local-79, migration `supabase/migrations/20261119180000_s_local_79_accounts_read_model_tier_override.sql` (applied to dev, types regenerated).

## Item 1: load times (dev, signed in as the DB-test approver, full stream incl. all Suspense sections)

| Page | Before | After |
|---|---|---|
| /dashboard | 5.6–10.3 s | 1.9–3.2 s (one 4.1 s run under radar load) |
| /accounts (opens on With a dock) | 3.4–4.5 s | 1.9–2.4 s |
| /accounts?view=all / dock / flytforce / tier1 / tier2 | 3.4–3.9 s | 1.6–2.6 s |
| /accounts?view=tier1&stage=pilot | 2.5 s | 0.5–1.3 s |
| /settings/profile (shell only) | 2.4–3.6 s | 0.3–1.1 s |
| /accounts/<id> Overview with the Score card | not timed before | about 3.2 s |

Causes found and fixed:
- Scope menu (`src/shared/shell/scope.ts`, every page): 13 sequential pages of account rows, about 2.4 s → `account_countries()` (S-local-49).
- Dashboard leads widget, about 5.4 s: `listLeads` read `v_lead_board` twice in sequence → `getLeadSummary` (one read, leads module).
- Dashboard editions widget, about 5.5 s: built the full events list with attendance for every series → upcoming editions only (`upcomingOf`, events module).
- With a dock: id list from `claim`, then `in()` → precomputed `has_dock` column.
- Quick-view counts: five filter contexts + five counts → one RPC `account_view_counts`.
- `filterContext` reads and the hidden-CRM count now run in parallel.
- Timeouts: Accounts list and every Dashboard widget use `readOrTimeout`; a statement timeout shows `TimeoutNotice` ("This took too long. Try again." + Retry = `router.refresh()`).

## Item 2: Score card, Re-check score, Set by hand

- Account Overview › Score (`accounts/server/score-card.tsx`): Tier, Fit "N / 100", Intent "N / 100", the reasons from `score_breakdown.items` per part (bars, linked to the fact), Last scored date.
- Re-check score → `recheckScoreAction` (any user with evidence.write).
- Set by hand (approver/admin) → `setTierByHandAction` → RPC `set_account_tier` (confidence.override, refuses the Auto-accept user, reason ≥ 3 chars, audited as field `fit_override`; null = back to the computed tier) → `refresh_account_profile()`.
- Shown as "Set by hand by X on date. Computed: Tier N. <reason>" from `tier_set_by_hand` (audit_log, readable by members). Scoring (`save_account_score`) never touches `fit_override`.

DB test `tests/db/s-local-79-tier-override.test.ts`: 5/5 pass (anon/member refused, approver set + reset, audited, member reads who set it, scoring keeps it, Auto-accept user refused when AUTO_ACCEPT_PASSWORD is set, counts = list filters, has_dock).

## Tier 2: alternatives for the owner (dev, 19 Nov 2026; rule not changed)

12,523 scored accounts; 531 with any Intent; 14 with a Verified DJI dock.

| Rule | Tier 1 | Tier 2 | Tier 3 | Tier 2 with no buying signal (Intent 0) | Tier 1–2 with a Verified DJI dock |
|---|---|---|---|---|---|
| A, today: Fit ≥ 60 or Intent ≥ 60 | 12 | 2,896 | 9,615 | 2,441 | 14 |
| B: (Fit ≥ 60 and Intent > 0) or Intent ≥ 60 | 12 | 455 | 12,056 | 0 | 14 |
| C: (Fit ≥ 60 and Intent ≥ 20) or Intent ≥ 60 | 12 | 130 | 12,381 | 0 | 12 |
| D: (Fit ≥ 60 and Intent ≥ 40) or Intent ≥ 60 | 12 | 15 | 12,496 | 0 | 11 |

B removes every no-signal Tier 2 and keeps all 14 DJI-dock accounts lead-eligible; C and D drop 2 and 3 of them to Tier 3.
