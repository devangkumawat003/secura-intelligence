# Module: waivers

**Purpose:** `/waivers` (P9d, owner decision 13): Certificates of Waiver issued to public-safety operators, read as buying signals: who is cleared to fly beyond visual line of sight, at night or over people, and until when.

**FR / rules:** owner decision 13, PRD 11.2 (regulators: FAA waivers, V1 US), S-local-22 (`waiver` claim type), S-local-23d (`operator_classes`), FR-SRC-7 (capacity before coverage), NFR-4 (public professional information only).

**Tables owned:** none (records are `register_record` kind `waiver`, owned by tenders/collectors). **View:** `v_waiver_list` (migration `20261102160000_p9d_waivers.sql`): operator matched to an account through the certificate page's mention (as `v_tender_list`), tier, CRM, way in, triage. **Rule:** `rule_version 'operator_classes'` (include / exclude words).

**Allowed imports:** `@/shared/*`, `@/modules/collectors` (`certificateFacts`), `@/modules/extraction` (`checkQuote`), `@/modules/claims/server` (`createFactFromProof`), `@/modules/evidence/server` (`getSavedPage`, `getSnapshotText`). Others import `@/modules/waivers` (rules) or `@/modules/waivers/server`.

**Rules (pure, `rules/waivers.test.ts`):** `isPublicSafetyOperator(name, classes)` (whole-word include phrases, any exclude word wins: a company or a school never counts); `PART_107_SECTIONS` (14 CFR Part 107 section titles), `splitSections`, `sectionTitle`, `typeTags` (bvlos · multi_uas · over_people · night · other, derived, never stored).

**Server:** `getWaiversPage({ filter, page })` (filters Issued in the last 30 days · Expiration date: next 90 days · Technologies mentioned · Unmatched operators · In your accounts; insight counts), `summarizeWaivers` (Researcher `get_waivers`), `addWaiverFactAction` (the manual twin: a matched operator's certificate becomes a `waiver` fact with the certificate's "Waiver Number: …" words as proof, `checkQuote` on the saved text, `createFactFromProof`). UI `ui/waivers-view.tsx`, words `WAIVER_WORDS`.

**Collection** lives in collectors: `rules/faa.ts` (`parseFaaWaiverList` by the FAA's column ids, `certificateFacts`, `faaConfigSchema` `maxPages` 10 / `firstRunDays` 90), `server/faa.ts` (`waiverSearchFaa`: list pages newest first until the last sync; public-safety only; the Certificate PDF's text via unpdf is the saved Primary page; the list's columns are the record), runner branch `faa_part107`.

**Never:** the FAA lists Part 107 waivers only; police COAs are not public, so absence proves nothing (the page says so). A waiver record is register data, not a fact, until a person adds it. Only the responsible person's name as the FAA prints it; nothing private.

**Verify:** `npx vitest run src/modules/waivers src/modules/collectors/rules/faa.test.ts`; `RUN_DB_TESTS=1 npx vitest run tests/db/p9d-waivers.test.ts`.

**Decision 30 (23 Nov 2026):** `/waivers` is a kit `DataTable`: Operator (frozen; account link, operator name or Unmatched under) · Waiver number (View certificate under) · Regulations waived (type tags, sections under) · Issued · Expiration date (Expired under) · Technologies mentioned · Dock · Tier · Actions (Add as fact). `WaiversPanel` reads `getDockSummaries` and renders `DockAtAccountCell` per account (new import: `@/modules/accounts/server`), handed to the client view as `dockCells`.
