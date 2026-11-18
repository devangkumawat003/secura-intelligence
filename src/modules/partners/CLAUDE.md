# Module: partners

**Purpose:** Secura's partners (resellers, system integrators, distributors, technology and other partners) and the events they attend, for partner-led event marketing (S-local-58, owner 18 Nov 2026: "where do our partners go", Milestone first). A partner is an `account` of kind `vendor`, `si`, `dsp` or `other` plus one `partner` row. Partners are never agencies and never leads (decision 2).

**Tables owned:** `partner`. **Views owned:** `v_event_partners`. **Column added elsewhere:** `v_event_reach.partners` (events module's view, S-local-58). Migration `20261118170000_s_local_58_partners.sql`.

**RPCs:** `add_partner(account, type, region, website_item_id, crm_link_id, notes)` (permission `accounts.write`; idempotent per account: a second call only fills a missing source and keeps a person's type, region and notes; refuses agencies and rows with neither the saved partners page nor a CRM row; a CRM row must be linked to the account first with `confirm_crm_link`), `update_partner(partner, type, region, notes, reason)` (null = unchanged, empty clears; audited per field). A merged partner account moves its row to the winner (trigger `account_partner_follow_merge`), or keeps it on the loser with `merge_kept_on_loser` when the winner is a partner already.

**Allowed imports:** `@/shared/*`, `@/modules/crm` (`CRM_SYSTEM_WORDS`, `CRM_STATUS_WORDS`), `@/modules/events` (`editionTitle`). Others use `@/modules/partners` (client-safe: vocab, pure rules) or `@/modules/partners/server` (`PartnersListPanel`, `PartnerRecordPanel`, queries incl. `getPartnersByEdition`). The accounts module imports `PARTNER_ACCOUNT_KINDS` to keep partners out of the accounts list; the events module reads `getEditionPartners` / `getPartnersByEdition` for its cards and the edition side column (S-local-60).

**Rules:**
- Vocab (`PARTNER_TYPES`, `PARTNER_ACCOUNT_KINDS`) must match the DB CHECK lists exactly.
- `parseWebsitePartners(text)` reads the partner directory of https://secura.flytbase.com/partners as the app saves it (country heading, "Selected<N> partners · <Region>", role words, name; the repeated logo name is skipped; a partner listed in two countries counts once with `alsoIn`). Role words → type: Reseller → reseller, System integrator → integrator, Master distributor → distributor, everything else (BVLOS advisory, Partner, Solution provider) → other. `countryCodeFor` maps the English country name to ISO-2.
- `accountKindFor(type)`: integrator → `si`, other → `other`, the rest → `vendor`.
- `partnerSource`: website | crm | both. `groupByEdition` (newest first, undated last), `isUpcoming`, `nextEdition`.
- Partners never get an `account_dfr_profile` (create_account makes none for these kinds), so no Fit + Intent score and `lead_gate` refuses them (it needs a Tier 1/2 profile). The accounts list leaves partner kinds out unless a kind is chosen (`applyListFilters`).
- CRM data never goes into an AI prompt (decision 8). The partner intake makes no AI call.

**Screens (V7 kit):** `/partners` (sidebar under Accounts: Name, Type, Region, Source, Events, Next event; filters Type / Region / Source / Search in the URL; 50 a page, sorted by name), `/partners/[id]` (header, status line = source and CRM status, key fields Type / Region / Source / Events, Notes, Events table: edition, role, people, our accounts at the same edition (from `v_event_accounts`, partners left out)), and the Partners section on `/events/[id]` (Overview). Words: `PARTNER_WORDS` in `src/shared/ui/words.ts`; roles use `EVENT_WORDS.presenceRoles` / `appearanceRoles`.

**Intake scripts** (delegated approver, dry run by default, `--write`; output in `docs/research/partners/intake-load.txt`):
- `scripts/research/partners-from-website.mts`: saves the partners page, parses it, links a same-name partner account, holds any candidate scoring 0.4 or more for the owner, otherwise mention → `create_account()` → `add_partner()`.
- `scripts/research/partners-from-crm.mts`: `crm_link` rows of kind `partner` (live). Links by the row's own link, then website domain, then the same name as a partner account; holds candidates ≥ 0.4; otherwise saves the CRM row as a `crm` source item (never read by the AI reader or indexed), mention → `create_account()`; then `confirm_crm_link` + `add_partner(crm_link_id)`. Other pods (octane, spectrum) only link to partner accounts we already hold unless `--all-pods`; Argus fixture rows are left out.
- `scripts/research/load-partner-events.mts <docs/research/partners/<partner>-events.json>`: event editions (same join guard as `load-events-people.mts`), the partner's presence (organiser included) and its people's appearances, each word quote-checked.

**Verify:** `npx vitest run src/modules/partners`; DB: `RUN_DB_TESTS=1 npx vitest run tests/db/s-local-58-partners.test.ts`.
