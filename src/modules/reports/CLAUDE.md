# Module: reports

**Purpose:** `/reports` (P12, PRD 15.2): Weekly output, Claim quality, AI and collectors. Read only.

**FR / rules:** PRD 15.2 (reports), 3.3 (metrics), NFR-12 (paged reads).

**Tables owned:** none. Reads `audit_log` (triage rows; approvers and admins only, so a member sees 0 there), `research_answer`, `lead`, `brief`, `claim`, `v_dfr_account_profile`, `ai_run`, `ai_switch`, `v_feed_health`, every multi-row read through `selectAll`.

**Allowed imports:** `@/shared/*` only.

**Layout:** `rules/weeks.ts` (`weekStart`, `lastWeeks`, `countByWeek`; tested), `server/queries.ts` (`getWeeklyOutput`, `getClaimQuality`, `getAiReport`), `ui/reports-view.tsx` (tabs), `ui/panels.tsx` (`ReportsPanel`). Words `REPORT_WORDS`.

**Honest gaps (shown on screen):** sample precision is "not measured" (the second-person sample review is not built); sent / replies / meetings are "on hold" (owner decision 1).

**Verify:** `npx vitest run src/modules/reports`; smoke `/reports`, `/reports?tab=quality`, `/reports?tab=ai`.
