# Module: champions

**Purpose:** champions (person × agency × program), their status ladder, still-in-role checks, the `/champions` operating table, and the Champion profile (the PRD's per-person "kundali").

**FR / rules:** FR-CHAMP-1..8, FR-KUND-1..5, rules 9.6 (buying roles) and 9.8 (promotion), NFR-3, G.2 `champion`, G.4 "Candidate only from a Confirmed claim".

**Tables owned (PRD 14.4):** `champion`, view `v_champion_profile` (the Champion profile; the PRD name `v_kundali` is retired). `person`, `person_email` and `employment` belong to `people`.
**DB functions owned:** `create_champion()` (Confirmed proof fact required, DB), `set_champion_roles()`, `promote_champion()` and `mark_champion_lost()` (approver/admin, reason required). `end_employment()` / `move_person()` (people) also close records.

**Allowed imports:** `@/shared/*` and other modules' `index.ts` only (`@/modules/claims` for `factSentence`, `plainDate` and vocab; `@/modules/admin/server` for `listAppUsers` / `getCurrentAppUser`; `@/modules/accounts/server` for `refreshScuba`, called after every champion change via `@/shared/rescore`; `@/modules/crm` + `@/modules/crm/server` for hiding CRM-linked agencies in the list, S-local-15: `listHiddenCrmAccountIds`, `HiddenCrmLine`, `?showCrm=1`). Inside this module use relative imports. Others import `@/modules/champions`.

**Rules:**
- `champion.status` changes only through its RPCs: Candidate by `create_champion()` (Confirmed proof claim required), Engaged from replies is ON HOLD (owner decision 1), Champion and Lost by an approver or admin; Lost also when employment closes. `canTransition()` is the TS twin.
- Nothing leaves Lost. When a person moves (FR-CHAMP-8, journey 6.4) close the old employment, mark the old champion Lost and create a new champion record.
- `last_verified_at` lives on `employment`, never on `champion` (G.2 v0.2.2). `checkStillInRole()` reads it; threshold is a `rule_version` param (default 12 months, OPEN).
- Seniority levels live in the `people` module (rank lists + title patterns) and are never required for champion status (FR-CHAMP-7).
- AI never changes champion status; it only proposes kundali claims for review (FR-KUND-5).
- Kundali speaking and community facts are appearance / membership rows only, never `kundali.*` claims (FR-KUND-2).
- Vocab lists (`CHAMPION_STATUSES`, `CHAMPION_ROLES`, `BUYING_ROLES`, `PROOF_TYPES`) must match the DB CHECK lists exactly.
- A blocked person (P6b) cannot get a champion record (DB trigger, hint `person_blocked`, shown in plain words).
- SQL mirrors of `canCreateCandidate`, `canTransition` and `checkStillInRole` get parity tests.

**Files:**
- `rules/`: `vocab.ts`, `promotion.ts`, `still-in-role.ts`, `group.ts` (group-by for the table), each with a `*.test.ts`.
- `server/`: `queries.ts` (`getPersonChampions`, `getChampionProfile`, `listChampions`, `parseChampionListParams`), `actions.ts` (create / roles / promote / lost), `errors.ts` (+ test; `not_confirmed`, 23505, 42501 in plain words), `panels.tsx` (`PersonChampionsPanel`, `ChampionProfilePanel`, `ChampionsListPanel`), `selects.ts`, `format.ts`, `types.ts`.
- `ui/`: `person-champions-view.tsx`, `champion-profile-view.tsx`, `champions-list-view.tsx`, `bits.tsx`, `skeletons.tsx`.
- DB tests: `tests/db/p6a-people-champions.test.ts`.

**Verify:** `npx vitest run src/modules/champions`.
