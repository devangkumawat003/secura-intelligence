# Module: admin

**Purpose:** the team, roles and permissions, rule versions, job runs, the audit viewer and (from P9) the AI and collector switches.

**FR / rules:** PRD 4.1 (roles), NFR-8 (audit), NFR-9 (auth, domain), NFR-13 / FR-LOOP-3 (`rule_version`), section 12 / G.7 (`job_run`), G.6 (role in JWT, `authorize()`).

**Tables owned:** `app_user`, `role_permission`, `audit_log`, `job_run`, `rule_version`, `job_switch` (P6c: kill switch per job; `set_job_switch` needs `collector.manage`, audited). **Job RPCs (P6c, PRD 12 / G.7):** `job_begin(job)` → `{run_id, outcome started | disabled | already_running}` (transaction advisory lock, fails stale running rows > 60 min), `job_finish(run_id, status, rows_in, rows_out, error)`. Service role or `collector.manage`. First user: the `crm_sync` job.
**DB functions owned:** `authorize()`, `custom_access_token_hook()`, `write_audit()`, `set_user_role()`, `guard_auth_user_domain()`, `handle_new_auth_user()`, `allowed_email_domain()`.

**Allowed imports:** `@/shared/*` only. Nothing else imports this module's internals. Use `@/modules/admin` (the `index.ts`).

**Rules:**
- Role changes go only through `set_user_role()` (admin, audited). Never update `app_user` directly.
- The JWT `user_role` claim is the role source. `authorize()` falls back to `app_user` only when the claim is missing.
- `audit_log` and `rule_version` are insert-only (`rule_version` may only close `valid_to`).
- `isAllowedEmail()` must stay in step with `guard_auth_user_domain()`.

**Settings section (ux-audit § 3.12, 2 Nov 2026):** `src/app/(app)/settings/layout.tsx` = the "Settings" h1 + `SettingsNav` (Blade vertical `Tabs`, bordered, one tab per page with an icon; a select below the m breakpoint) beside the page. Items and the active-item rule: `ui/settings-nav-items.ts` (`SETTINGS_NAV`, `activeSettingsHref`, tested). Pages: `/settings/profile` (default; `/settings` redirects), `members`, `imports`, `data-sources`, `scoring`, `rank-lists`, `ai`, `ai/logs`, `ai/prompts`, `integrations`; old `/settings/registers` and `/settings/ladders` redirect. Each page starts with `SettingsPageTitle`. Words: `SETTINGS_WORDS` / `AI_FEATURE_WORDS` in `src/shared/ui/words.ts`. Profile shows the token role only as a warning when it differs from the record. Server actions revalidate `revalidatePath("/settings", "layout")`.

**Verify:** `npm test -- admin`, then sign in → Settings › Profile shows your role (no warning when the session role matches).

## P12 (2 Nov 2026): admin console

- Settings › **Audit log** (`/settings/audit`, `AuditLogPanel`, `server/console.ts` › `getAuditPage`: newest first, 50 a page, filter by record type and changed-by source; approvers and admins, as RLS `audit.read`; record links via `recordHref`), **Jobs** (`/settings/jobs`, `getJobsPage`: every `job_switch` with its last run and failures in 7 days; switch through `setJobSwitchAction` → `set_job_switch`), **Rule versions** (`/settings/rules`, `getRuleVersions`, read only: params, reason, validity, Live). Group "Administration" in `SETTINGS_NAV`.
- `rls_report()` (S-local-24, migration `20261102180000_p12_rls_report.sql`, service role only) feeds `tests/db/rls-sweep.test.ts`.
