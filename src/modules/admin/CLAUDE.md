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

## S-local-37 (10 Nov 2026): saved views

- `saved_view` (owner, page accounts/contacts/leads/signals/events, name, filters = list URL params without `page`, shared, archived_at). RLS: owner sees own + shared (+ any view used as a campaign audience, S-local-39). RPCs `save_view` (same owner/page/name overwrites), `delete_view` (soft; owner or admin), both audited; permission `view.save` (all roles). Migration `20261110183700_s_local_37_saved_views.sql`.
- Server: `listSavedViews(page)`, `getSavedView(id)` (`@/modules/admin/server`). Client: `SavedViewsMenu({ page, basePath, views })` (`@/modules/admin`), actions `saveViewAction` / `deleteViewAction`, rules `cleanFilters` / `viewHref`.
- Settings › Administration › **GDPR sign-off** (`/settings/compliance`, page panel from the outreach module).

**V7-3 Watch and notifications (10 Nov 2026, S-local-36).** Tables `account_watch`, `notification` (RLS own rows). RPCs `watch_account`, `unwatch_account`, `mark_notifications_read(ids | null)` (permission `account.watch`, audited), `write_notifications(since)` (service role; called by the recommendations `detect_changes` job). Exports: `WatchButton({accountId})` (server, render in `<Suspense>`; for the account record header), `WatchToggle`, `setWatchAction`, `isWatching`. The bell and "Mark all as read" live in `src/shared/shell` (shared cannot import modules).

## V7-7 (11 Nov 2026): Settings in the kit, member invites (S-local-40)
- `src/app/(app)/settings/layout.tsx` = `SettingsFrameKit` (`ui/settings-nav-kit.tsx`, CSS `ui/settings-layout.module.css`): kit sub-navigation listing every settings page (`SETTINGS_NAV`, now with Research sources `/settings/sources`, AI agent `/settings/ai`, AI features moved to `/settings/ai/features`); a scrolling row of links on phones. Legacy page bodies stay Blade; `SettingsPageTitle` is now the page's h1. `/settings` redirects to `/settings/ai`.
- `src/shared/ui/settings-kit-header.tsx`: `SettingsKitHeader` (Settings h1 + Research sources / AI agent / Members tabs). `ui/settings-v7.tsx`: `SettingsAiView` (agents table from `ai_switch` + live `prompt_version`; Ask and Kundli read-only, Page reader and Second reviewer switchable; every step switch; scheduled jobs from `job_switch` with Run now for `feeds` and the CRM syncs; Switch all AI off), `SettingsMembersView` (members + role change for admins, roles table, invite form, pending invites).
- Table `app_user_invite` (email, role, invited_by, accepted_at/accepted_user_id, cancelled_at/by; one open invite per email; RLS select = `user.manage`). RPCs `invite_member(email, role)` (admin, company domain only, not an existing member), `cancel_invite(id)`; `handle_new_auth_user()` gives the first sign-in with an invited email the invited role and marks the invite accepted.
- Actions `server/settings-actions.ts`: `setAiSwitchFormAction` (→ extraction `setAiSwitchAction`), `runJobNowFormAction` (→ collectors `runDueFeedsAction`, crm `syncNowAction`), `inviteMemberAction`, `cancelInviteAction`, `setRoleFormAction`. These Settings composers import `@/modules/extraction/server`, `@/modules/collectors/server`, `@/modules/crm/server` (V7-7 exception to "shared only").
- Words: `V7_SETTINGS_WORDS` in `src/shared/ui/words-v7-admin.ts`.

## V7-11a (10 Nov 2026): no Blade
- `SettingsPageTitle` = kit `PageHeader`; Profile, Audit log, Jobs, Rule versions in kit (`FilterBar`, `DataTable`, `Pager`, `Disclosure`). The Blade `SettingsNav`, `TeamView`/`TeamPanel` and `RoleForm` were unused and are deleted (Members lives in `settings-v7.tsx`).

## Remediation plan Phase 2 (19 Nov 2026): honest Jobs page
- `server/latest-runs.ts` › `latestRunsByJob(db, jobs, { failedSince? })`: the newest `job_run` per job (one query each on `job_run_job_started_idx`; `feeds` = newest `feed:%` run), plus failures since a date. `getJobsPage` and Settings › AI agent's scheduled jobs use it (they read the newest 1,000 runs of all jobs, which the 20-second read model filled, so other jobs showed "never run"). JOB_INFO names every `job_switch` row (radar, ai_extract, data_checks, auto-accept switches …).
- Jobs board (`jobs-catalog.ts`): Web search shows `feed_agency_site` (the real gate in `feed_run_begin`) and `firecrawl`; Page reader shows the `reader` AI switch and `ai_extract` (the radar's reading lane); new cards Data quality checks (`data_checks`), AI quality check (`ai_quality`), AI drift check (`ai_drift`), Account scoring (`account_scoring`, no switch row). Words `V8_JOBS_WORDS.cards.*`, `switchNames` (never a raw job key on screen).
- Status (`jobs-board.ts`): Off when any switch is off; a lane's last run ignores skipped rows (one feed's cooldown says nothing about the lane); a job's 'skipped' row is **Skipped** (new status word), except job_begin's "switched off" row once the switch is on again (Idle). Card errors pass `plainErrorText` (`@/shared/db-errors`).
- Members: a failed pending-invites read says "Could not load the pending invites" instead of "No pending invites".

**Decision 30 (23 Nov 2026):** Settings tables (AI agent, steps, scheduled jobs, members, invites, roles, auto-accept switches, Jobs recent runs, Audit log) freeze their first column; dated tables stay newest first.
