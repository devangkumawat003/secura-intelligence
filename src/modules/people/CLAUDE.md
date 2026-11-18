# Module: people

**Purpose:** a person exists once: their work emails, their jobs (employment history with levels and "last checked in role"), the person page `/people/[id]`, and the country rank lists that set seniority levels.

**FR / rules:** FR-CHAMP-1, FR-CHAMP-6, FR-CHAMP-7, FR-CHAMP-8 (by hand, journey 6.4), NFR-4 (work emails only), S-local-3 (rank ladders).

**Tables owned:** `person`, `person_email`, `employment`, `rank_ladder`, `rank_ladder_step`. **RPCs used:** `add_person_email`, `set_email_status`, `verify_employment`, `set_employment_level`, `end_employment`, `move_person`, `save_rank_ladder`, `approve_rank_ladder`, `retire_rank_ladder`. `champion` belongs to `champions`; appearances and communities to `events`.

**Allowed imports:** `@/shared/*`, `@/modules/claims` (`factSentence`, vocab), `@/modules/accounts` (`AGENCY_TYPE_LABELS`), `@/modules/champions/server` (person-page panels), `@/modules/events/server` (`PersonEventsPanel`), `@/modules/crm/server` (`IntroducersPanel`, person page › Who can introduce them, P6c), `@/modules/admin/server` (roles). Others use `@/modules/people` (client-safe: level rules, ladder schema) or `@/modules/people/server`.

**Rules:**
- People are created only by `create_person()` from a matched name or approved import row. "Moved to another organisation" picks an existing organisation; it never creates one.
- `last_verified_at` lives only on `employment` (warning after 12 months, threshold is a rule param).
- A level set by hand always wins: automation never overwrites it (`set_employment_level` returns false).
- Ending a job (or moving) closes the person's champion record at that agency (`end_employment`, DB).
- Work emails only (NFR-4). A merged person redirects to the surviving record.
- `employment.seniority_tier` is deprecated; read `seniority_level` / `seniority_source`.

## Layout

- `rules/` (client-safe): `level.ts`, `ladder.ts`.
- `server/person/`: queries, `"use server"` actions, `PersonPagePanel`, plain errors, formatting. `ui/person/`: the person page views.
- `server/ladders/`: `refreshEmploymentLevels`, ladder actions, `LaddersPanel` (Settings › Rank lists, `/settings/rank-lists`). `ui/ladders/`: list and editor.

## Rank ladders

Schema change S-local-3 (approved 30 Oct 2026). Migration `20261030100000_p6a_people_champions.sql`.

**What it is:** a *rank list* (`rank_ladder` + ordered `rank_ladder_step`) per country, optionally per agency type, that maps each rank to one of five levels: `agency_head`, `command_staff`, `unit_lead`, `operator`, `civilian` (on screen: `LEVEL_WORDS`). Status is `draft` → `approved` → `retired`. At most one approved list per country + agency type (DB unique index). An approved list is never edited in place: `save_rank_ladder` on it makes a new draft. Lists are typed in by hand for now (`drafted_via = 'manual'`); AI drafting comes later.

**A job's level** (`employment.seniority_level`, `seniority_source`, `ladder_step_id`):
1. **Set by hand** (`manual`) always wins. Automation never overwrites it: `refreshEmploymentLevels` skips it and `set_employment_level` returns `false` if asked.
2. **Rank list** (`ladder`): the approved list for the agency's country and `account_dfr_profile.agency_type`, else the country-wide one (`pickLadder`). `levelFromLadder` matches the job title and native title against each rank's title, English title and aliases, as whole phrases, ignoring case and accents; the longest phrase wins, a tie goes to the rank listed first.
3. **Title pattern** (`title_pattern`): `levelFromTitle`, a multilingual starter list (en/pt/es/fr/de/nl) ported from the old champions seniority tiers (executive → agency head, senior leader → command staff, manager → unit lead, officer → operator) plus civilian staff (analyst, procurement, IT, communications, administrator…). First pattern in list order wins, so specific phrases ("deputy chief", "chefe de divisão", "procurement") come before the words they contain.
4. Otherwise no level ("Level not known").

`deriveLevel({ title, titleNative, ladderSteps })` runs 2 → 3. The level is never required for champion status (principle 2).

**Code:**
- `rules/level.ts`: `SENIORITY_LEVELS`, `LEVEL_SOURCES`, `normaliseTitle`, `levelFromLadder`, `levelFromTitle`, `deriveLevel` (+ `level.test.ts`).
- `rules/ladder.ts`: `LADDER_STATUSES`, `pickLadder`, `splitList`, `ladderDraftSchema` (editor ↔ server, Zod) (+ `ladder.test.ts`).
- `server/ladders/refresh.ts`: `refreshEmploymentLevels({ employmentIds?, countryCode? }) → { updated }`. Loads current jobs in scope, the approved lists for their countries, derives levels and calls `set_employment_level` only when level, source or rank changes; clears an automatic level that no longer matches. Runs as the signed-in user (RLS + audited RPC), never the service role.
- `server/ladders/actions.ts`: `saveLadder`, `approveLadder` (then re-checks the country), `retireLadder` (reason required), `recheckCountryLevels`. Typed `{ ok, message }` results in plain words; `42501` → "Only an approver or admin can approve a rank list."
- `server/ladders/queries.ts`: `listLadders`. `panels.tsx`: `LaddersPanel` (Settings › Rank lists, `/settings/rank-lists`). Views: `ui/ladders/`.

**Permissions:** saving needs `evidence.write`; approving and retiring need `ladder.approve` (approver, admin). The Approve / Retire buttons only show for approvers and admins; the RPC is the real check.

**Verify:** `npx vitest run src/modules/people`.

## V7-11a (10 Nov 2026)
- The legacy Blade person page (`PersonPagePanel`, person/jobs/emails/facts views, `fields`, `LevelChip`, `PersonPageSkeleton`) was unused (`/people/[id]` uses the contacts record) and is deleted; `PersonNotFound` and Settings › Rank lists (`LaddersView`, `LadderEditor`) are in the kit.

**Remediation plan Phase 2 (19 Nov 2026):** the module's plain-error helper falls back to `plainError` (`@/shared/db-errors`): unknown codes and statement timeouts never show the database text.

**People the AI finds (19 Nov 2026, S-local-71, extraction):** the AI links a name to a person only at the same account (current or past job) or, in the same country, at its parent body or one of its units (`matchPerson`, extraction `rules/person-match.ts`); otherwise the name waits as a person mention and its suggestions carry `research_answer.person_mention_id`. `create_person` from that mention, or `link_mention` to a person, gives the waiting suggestions the person (`follow_person_mention`); `dismiss_mention` rejects them. No person is created automatically.
