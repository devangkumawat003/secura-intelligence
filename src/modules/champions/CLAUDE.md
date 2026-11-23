# Module: champions

**Purpose:** champions (person × agency × program), their status ladder, still-in-role checks, the `/champions` operating table, and the Champion profile (the PRD's per-person "kundali").

**FR / rules:** FR-CHAMP-1..8, FR-KUND-1..5, rules 9.6 (buying roles) and 9.8 (promotion), NFR-3, G.2 `champion`, G.4 "Candidate only from a Confirmed claim".

**Tables owned (PRD 14.4):** `champion`, view `v_champion_profile` (the Champion profile; the PRD name `v_kundali` is retired). `person`, `person_email` and `employment` belong to `people`.
**V7 contact status (rule 9.6, S-local-33):** `champion.contact_status` (champion / decision_maker / drone_advocate / not_relevant; null = "Not checked yet") replaces `status` and `buying_role` (kept read-only for history). Written only by `add_contact()` and `set_contact_status()` (member+, audited; origin ai only with the `research_answer` a person confirms; origin rule (S-local-96) only from the Auto-accept job in a batch with `p_basis_claim_id`, the accepted fact it rests on, never over a person's status or lower; the rule is extraction `rules/contact-status-rule.ts`; screens say "Added automatically"). Champion needs a Verified person_role/appearance fact of the person at that account (trigger, hint `no_verified_proof`). View `v_contact_list` (one row per person at an account; blocked people left out).
**Routes:** `/contacts` (`ContactsListPanel`), `/contacts/[id]` + `/activity` + `/history` (`ContactRecordPanel`), `/people/[id]` redirects to `/contacts/[id]`; `AccountContactsPanel({ accountId })` for the account page's Contacts tab. Files: `rules/contacts.ts` (+ test), `server/contacts.ts`, `server/contact-actions.ts`, `server/contact-panels.tsx`, `ui/contact-actions.tsx`; DB test `tests/db/s-local-33-contact-status.test.ts`.
**DB functions owned:** `add_contact()`, `set_contact_status()`, `contact_has_proof()`, `create_champion()` (Confirmed proof fact required, DB), `set_champion_roles()`, `promote_champion()` and `mark_champion_lost()` (approver/admin, reason required). `end_employment()` / `move_person()` (people) also close records.

**Allowed imports:** `@/shared/*` and other modules' `index.ts` only (`@/modules/people/server` for `getPersonCore` / `getPersonJobs` and `@/modules/blocking/server` for `getActiveBlock` / `blockAction` on the Contact record; `@/modules/claims` for `factSentence`, `plainDate` and vocab; `@/modules/admin/server` for `listAppUsers` / `getCurrentAppUser`; `@/modules/accounts/server` for `refreshScuba`, called after every champion change via `@/shared/rescore`; `@/modules/crm` + `@/modules/crm/server` for hiding CRM-linked agencies in the list, S-local-15: `listHiddenCrmAccountIds`, `HiddenCrmLine`, `?showCrm=1`). Inside this module use relative imports. Others import `@/modules/champions`. S-local-63: `@/modules/events/server` (`EventRowProof`, `EventRowReview`, `PendingReviewMark`, pending appearances on the contact's Events).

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

**Org chart (V9_AccContacts, 18 Nov 2026):** `rules/org-units.ts` (+ table test) groups contacts by their own title: leadership (top-rank word at the start), a place (a town/region of the account's country written in the title, longest match, never one in the account's name), or a function (Logistics and procurement, Dispatch, IT). No unit → counted, not drawn; 12 per unit, then "+N more". Rendered by `ui/org-chart.tsx` (`AccountOrgChart`, server-friendly, exported from `server.ts`). No schema field holds a unit; nothing is stored. `AccountContactsPanel` takes `status` (quick view: status or `none` = Not checked yet), `title`, `icon`, `action`. `listAccountContacts` is per-request cached.

**Remediation plan Phase 2 (19 Nov 2026):** the module's plain-error helper falls back to `plainError` (`@/shared/db-errors`): unknown codes and statement timeouts never show the database text.

## S-local-95 (19 Nov 2026): page speed
- `/contacts` (`listContacts`): the quick-view counts and the Account filter options come from RPC `contact_list_summary(p_country)` (groups `(contact_status, tier, n)` + distinct accounts, one jsonb), run in parallel with the page query. It no longer reads every contact. `countContactViews` takes rows or groups with `n` (same rule, tested).
- Index `event_appearance_person_idx` speeds up `v_contact_list`'s next-event lookup (~300 → ~90 ms per call).

## Decision 30 (23 Nov 2026): one table pattern
- Contacts list: Name (frozen) · Status · Title · Account (country under) · Dock (`DockAtAccountCell` from `@/modules/accounts/server`, with `getDockSummaries`) · Email · Role last confirmed · Next event.

**Decision 30 (23 Nov 2026):** the Champions list (`ui/champions-list-view.tsx`) is a kit `DataTable` (Person frozen, job title / country / time since checked as `CellSub`). Rows are no longer clickable as a whole; the person's name is the link.
