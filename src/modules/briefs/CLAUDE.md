# Module: briefs

**Purpose:** the champion brief: five answers, owner, next action and due date; the readiness rule; brief status and outcome stage.

**FR / rules:** FR-BRIEF-1..6, rules 9.9 (suppression) and 9.10 (five questions), FR-CHAMP-6 / NFR-3 (still in role), G.2 `brief`, G.4 (`brief` CHECK, `set_brief_ready()`, `record_outcome()`), Appendix A (template).

**Tables owned (PRD 14.4):** `brief` (+ view `v_brief_stale`), P7 migration `20261031160000_p7_leads_briefs.sql`. `outreach`, `activity` and the Lemlist webhook belong to `outreach` (on hold).
**DB functions owned:** `create_brief`, `update_brief`, `set_brief_ready`, `set_brief_status`; `record_outcome()` (on hold) would be called by the activity RPC.

**Allowed imports:** `@/shared/*` and other modules' `index.ts`, plus `@/modules/admin/server` (user names) in the server layer. Inside this module use relative imports. Readiness inputs stay plain: suppression and still-in-role are computed in `server/queries.ts` and passed to the rule. Others import `@/modules/briefs` (rules) or `@/modules/briefs/server` (queries, actions, panels).

**Rules:**
- Readiness (`briefReadiness`): five non-blank answers (9.10), owner + next action + due date (FR-BRIEF-2), not suppressed (9.9, `v_suppression_effective`), champion employment verified ≤ 12 months (FR-CHAMP-6, threshold OPEN). One problem per issue, stable codes: `blank_answer:<key>`, `missing_owner`, `missing_next_action`, `missing_due_date`, `suppressed`, `champion_not_verified`.
- Parity: the DB CHECK (`status = 'draft' OR all five answers non-empty`) and `set_brief_ready()` (suppression + still-in-role) must agree with `briefReadiness`; a parity test covers both once the SQL exists.
- `status` (draft/ready/archived) is set by people only. Draft → Ready needs approver/admin and passing readiness; Ready → Draft by approver/admin; any member may archive; Archived is terminal. Webhooks never change `status`.
- `outcome_stage` (none < sent < replied < meeting < lead) is set only from activity, counts genuine replies only, and never moves backwards. `lead` is pending rename (S-local-2).
- No outreach without a Confirmed signal and a Ready brief (16.1). AI never changes brief status.
- Vocab lists must match the DB CHECK lists exactly.

**Files:** `rules/vocab.ts`, `rules/readiness.ts`, `rules/outcome.ts`, `rules/prefill.ts`, `rules/account-brief.ts` (each with a `*.test.ts`), `index.ts`, `server.ts`, `server/{types,queries,actions,panels}`, `ui/briefs-view.tsx`.

**Verify:** `npx vitest run src/modules/briefs`.

## P7: Champion Brief and Account Brief (31 Oct 2026, owner decision 3)

- **Pre-fill** (`rules/prefill.ts`, pure): `prefillBrief(input)` writes the five answers from accepted facts (dock, stage, money, the champion's role facts and public statements, appearances, groups, way in / warm-path suggestions). Every line names its fact and quote; `citedClaimIds` lists what it used. `guessPathType` from the way-in words. `renderBriefMarkdown` = Appendix A. `server/queries.ts › prefillForLead` loads the input (facts with the best supporting quote by tier, profile, current job, warm paths, appearances, memberships).
- **Account Brief** (`rules/account-brief.ts`, pure): `accountBrief(facts)` → cited bullets (dock, stage, money, people, initiatives, a "sources disagree" warning); `validateBrief` drops uncited bullets and unknown citations. Shown on the account page; never stored.
- **Lifecycle:** `createBriefAction({ leadId })` (one brief per lead, lead must be qualified) → `updateBriefAction` (draft only) → `setBriefReadyAction` (approver/admin; the database checks blanks, owner/next action/due date, agency + champion email suppression, job checked ≤ 12 months, then freezes `cited_claim_ids` = the pre-fill's current citations) → `setBriefDraftAction` (approver/admin) · `archiveBriefAction` (any member, terminal). `v_brief_stale` = a cited fact updated after `ready_at` or archived; shown as "Stale", never auto-edited.
- **Readiness on screen** (`getBrief` → `briefReadiness`) uses the same inputs as `set_brief_ready`; the Mark Ready button is disabled until it passes, and the RPC's hint is turned into the same plain message.
- **UI:** `/briefs` list (status, stale, owner, next action, due; `?create=<leadId>` creates and redirects), `/briefs/[id]` editor (five TextAreas, path type, owner, next action, due date; Ready? card; the pack as text). `AccountBriefCard` on the account page.
- **Test:** `tests/db/p7-leads-briefs.test.ts` (member cannot Ready; blank, missing owner, suppression, unverified job each refused by hint; frozen citations; stale; archived is final).

**Decision 30 (23 Nov 2026):** `/briefs` is a kit `DataTable`: Account (frozen, opens the brief) · Champion · Status (Stale under) · Dock · Owner · Next action (due under) · Updated. `BriefsListPanel` reads `getDockSummaries` and renders `DockAtAccountCell` (new import: `@/modules/accounts/server`).
