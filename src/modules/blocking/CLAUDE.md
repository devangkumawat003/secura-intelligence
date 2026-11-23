# Module: blocking

**Purpose:** "rejected things stay rejected" (owner decision 6, 30 Oct 2026; S-local-8 as approved with changes). Two strengths: **Block** (soft: a thing that comes back waits in To do › Came back) and **Never** (hard: dropped silently, only counted). Blockable: people, organisations, name spellings, websites. Anyone can block or unblock; every change is audited. A block is never deleted; Unblock stamps `undone_*`.

**Tables owned:** `block_list`, `block_hit`, view `v_came_back` (migration `20261030140000_p6b_scuba_blocking.sql`). `mention.blocked_by_id` belongs to evidence but is written by `add_mention`.

**Where blocks bite (all inside the DB, no writer can skip them):**
- `add_mention`: a name matching an active block (name spelling of that kind; person/account by id, name or — for accounts — any alias) is stored as `dismissed` with `blocked_by_id`, never auto-linked. Never → counted only. Block → counted + a waiting `block_hit` (Came back card).
- `add_source_item` (web pages): a Never website (or a parent domain) raises P0001 hint `website_never`; a Block website saves the page plus a waiting hit.
- `champion` insert: refused for a blocked person (hint `person_blocked`; the champions module maps the message).

**RPCs (writes):** `block_thing(target_kind, strength, reason, note, person_id, account_id, entity_kind, text)` (re-blocking the same thing changes its strength; one active row), `unblock(block_id, note)` (waiting hits go through), `decide_block_hit(hit_id, 'kept_blocked'|'let_through')` (let through → the mention goes to `review`).

**Code:**
- `rules/normalise.ts`: `blockNorm` / `blockDomain` (TS twins of `f_block_norm` / `f_block_domain`, table tests + DB parity test), `unaccent`, `websiteMatches`.
- `rules/vocab.ts`: closed lists (match the CHECKs), `formatDay`, `blockTargetHref`, `blockedByLine`. `rules/target.ts`: `BlockTarget`, `ActiveBlock`, `targetLabel`.
- `server/queries.ts`: `listBlocks(params)` (100 per page, active only unless `showUndone`), `parseBlockListParams`, `getActiveBlock(target)` (websites via `find_website_block`, so subdomains count), `getBlockById`, `listCameBack(limit)`.
- `server/actions.ts` (`"use server"`): `blockAction`, `unblockAction`, `decideCameBackAction`, `getActiveBlockAction`. Zod, plain errors, typed results. They do **not** refresh: the client calls `router.refresh()` and `requestNavCountsRefresh()`.
- `server/panels.tsx`: `BlockedPagePanel` / `BlockedPageSkeleton` (`/blocked`), `CameBackSection` (To do).
- `ui/block-button.tsx`: `BlockButton({ target, current?, size })` — not blocked: tertiary "Block" menu (Block / Never) → modal with required reason + optional note; blocked: `BlockChip` (who/when/why tooltip) + "Change to Never/Block" + "Unblock". Done-in-place confirmation (`BLOCK_DONE_WORDS`). `current` undefined = the button looks its state up itself (`getActiveBlockAction`).
- `ui/blocked-list-view.tsx` (Dock Radar operating table), `ui/came-back-cards.tsx` (Keep blocked · Let it through · Unblock, done in place; refresh after the confirmation fades so the step can hide itself).

**Entries:** `@/modules/blocking` (client-safe: `BlockButton`, `BlockChip`, types, key rules; also re-exports the `"use server"` `blockAction` / `unblockAction`, which client code receives as references only) and `@/modules/blocking/server` (queries, actions, panels).

**Placements (other modules):** account page masthead (accounts module), person masthead (`people/ui/person/person-view.tsx`), saved page masthead for web pages (`evidence/ui/pages/page-view.tsx`), Match names card ("Never show this name again" + More › "Block this name"), add-a-name result and website-Never save message (evidence).

**Words:** `BLOCK_STRENGTH_WORDS`, `BLOCK_TARGET_WORDS`, `BLOCK_REASON_WORDS`, `BLOCK_DONE_WORDS` in `src/shared/ui/words.ts`. Never show ids, keys or rule numbers.

**Allowed imports:** `@/shared/*` only.

**Verify:** `npx vitest run src/modules/blocking`, then `RUN_DB_TESTS=1 npx vitest run tests/db/p6b-blocking.test.ts`.

**Known DB gap:** a Never website's `hit_count` is bumped right before `add_source_item` raises, so the raise rolls the count back; Never website refusals are not counted yet (needs a migration change).

**S-local-16b (1 Nov 2026):** `block_list.country_code`. A name-spelling block made from a mention carries its country (`BlockTarget.country`, `block_thing(p_country)`); an account block takes the account's country. `find_mention_block(kind, text, target, country)` matches names and aliases only in that country (a block with no country, or a mention with no country, still matches). Test: `tests/db/country-scope.test.ts`.

**Decision 30 (23 Nov 2026):** the Blocked list (`ui/blocked-list-view.tsx`) is a kit `DataTable` (What frozen, kind / unblocked / last came back as `CellSub`), newest first; Unblock unchanged.
