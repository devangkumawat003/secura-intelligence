# Module: todo

**Purpose:** the To do inbox (`/todo`), the app's home page. Since P6d it is **account-first** (owner decision 10): agencies with changes come first, then new agencies and pages no agency is on yet. The old three steps (① Read new pages → ② Match names → ③ Check facts) live on, collapsed, under "All items" for power use.

**Owns no tables and no business rules.** It composes other modules' sections and frames them. One local read: `server/queries.ts` › `listAgenciesWithChanges` reads `v_review_queue` directly because `listReviewQueue` was not yet exported from `@/modules/accounts/server` when P6d was built. **Swap it for that export** once it exists.

**Composition (`ui/panel.tsx`, Server Component), top to bottom:**
- Header: eyebrow "Today", H1 "To do" + muted total waiting (`todoTotal`).
- "Add a page": `PasteUrlCard` (`@/modules/evidence/server`).
- `#agencies` **Agencies with changes**: `v_review_queue`, one row per agency (name, country, "N new", "Could change the lead" when `lead_answers > 0`, "N doubted on a second look" when `flagged_answers > 0`), opens `/accounts/[id]/review`. Ranked lead answers → flagged → oldest (`rankReviewQueue`, pure + tested; SQL orders the same way).
- `#new-agencies` **New agencies**: organisation names waiting in the resolve queue (`listNewAgencyCards`, evidence). Cards are the Match names card in its `variant="new-agency"`: "Named on <page> on <date>", **Add to the universe** (create-organisation form), **It's an existing one** (close matches + search), **Not relevant**, **Block** menu (Block / Never: set the name aside, then block the spelling).
- `#unassigned` **Unassigned pages**: the newest 300 saved pages with no organisation name on them (matched or waiting; set-aside names don't count), unread pages included (`listUnassignedPages`, evidence). Each opens the page to mark names.
- `#came-back` **Came back** (`CameBackSection`, blocking): shown only while something waits.
- `#all` **All items** (collapsed by default; `?show=all` opens it): the old steps `#read` / `#match` / `#check` with their sections (`ReadPagesSection`, `MatchNamesSection`, `CheckFactsSection`). `?show=read|match|check` opens All items with that step in full and the others as headings. Old links to `/todo#read|match|check` (the `/review`, `/resolve`, `/signals` redirects, page view, fact page) are turned into `?show=<step>#<step>` on the client by `AllItemsFrame`.
- Every section: 5 cards by default, `?show=<id>` gives it 50; each in its own `SectionErrorBoundary` + `<Suspense>`.

**Counts and the badge:** `nav_counts()` returns `review` (open answers across agencies) + `unread` + `resolve` + `signals` + `came_back`. Menu badge = `todoTotal` = review + unread + resolve + signals + cameBack (`src/shared/nav-counts.ts`, `src/shared/ui/app-shell.tsx`). Section headings show their own totals (agencies, new names, unassigned pages). Sections call `requestNavCountsRefresh()` after an action.

**Files:** `ui/steps.ts` (section/step words, limits, `parseShow`, `stepMode`, `allItemsOpen`, `todoTotal`, `rankReviewQueue`; pure + tested in `steps.test.ts`), `ui/todo-view.tsx` (Blade, client: header, frames, `AllItemsFrame`, `AgenciesWithChanges`), `ui/panel.tsx` (server), `server/queries.ts` (`getTodoCounts`, `listAgenciesWithChanges`).

**Words:** plain English only. Shared nouns from `@/shared/ui/words.ts`; this page's titles and one-liners live in `ui/steps.ts`. Never show rule numbers, FR ids, phase names, table names or internal codes on screen.

**Allowed imports:** `@/shared/*`, `@/modules/evidence/server`, `@/modules/claims/server`, `@/modules/blocking/server` (sections and their data only), `@/modules/crm` + `@/modules/crm/server` (S-local-15: Agencies with changes hides agencies in a CRM hidden by default, `v_review_queue.crm_systems`; `?showCrm=1` shows them with a `HiddenCrmLine`). S-local-63: `@/modules/events/server` (`countPendingEventRows`, `listEditionsWithPendingRows`, the Review queue › Events tab).

## Design note (P6d): text never leaves its box
- `body { overflow-wrap: anywhere }` (globals.css and the Blade global style in `shared/ui/blade-root.tsx`): long words and URLs break, and flex children with text can shrink.
- A page title on a card is always `PageTitleLink` (`@/shared/ui/page-title-link`): at most two lines with an ellipsis, the full title in a tooltip and for screen readers; `href` = internal `/pages/[id]`, else the web address in a new tab; internal sources (`secura://…`) show their plain label.
- A Blade `Box` holding text next to chips or buttons gets `minWidth="0px"` (and `flex="1"`), so it shrinks instead of pushing past the card.
- Guard: `npm run smoke:render` ends with an overflow pass (Playwright, 1440 and 390 px): fails on sideways page scroll or any element whose content is wider than its box while `overflow-x` is visible. Textless parts inside `aria-hidden` decoration (a checked Blade Switch thumb) are ignored (P6c). `SMOKE_ONLY=/settings,/accounts?x=1` limits a run to those pages; each spill is reported with its opening tag and nearest landmark. Needs `playwright` + `npx playwright install chromium`; `SMOKE_SKIP_OVERFLOW=1` skips it.

**Verify:** `npx vitest run src/modules/todo`.

## P10c (1 Nov 2026): the Inbox is the home; To do stays as "Manual steps"

- `/inbox` (`ui/inbox-panel.tsx` server, `ui/inbox-view.tsx` client): **Pending review** (accounts with AI suggestions, `listAgenciesWithChanges`, Review (n)), **Match review** (`MatchReviewStrip` from `@/modules/evidence/server`, data from `server/inbox.ts` › `listPendingNames` on `v_pending_names`: one card per pending name and country with its pages, parked suggestions, suggested agency type; Add · Existing… · Not relevant; checkboxes, Approve selected, Add all shown; a name scoring > 0.6 against an account we hold is held as "Needs a look"), **Processing errors** (`listProcessingErrors`: page_triage rows that did not save properly), **Came back** (blocking). Header buttons: Ask the researcher (`/research?show=ask`), Add source (`/todo#add`). An "AI is paused" banner reads `getAiSettings()`.
- Menu: Inbox (Today, badge = `nav_counts.inbox`); To do moved to Library as "Manual steps" (the manual twin, FR-AIC-2).
- Words: `INBOX_WORDS`, `SUGGESTION_WORDS`, `ORIGIN_WORDS` (standard CRM / review vocabulary, `docs/design/ux-audit-2026-11.md` § 2b).
- Allowed imports gain `@/modules/accounts` (`suggestAgencyType`) and `@/modules/extraction/server` (`getAiSettings`).

**P10d:** `listPendingNames` and `listProcessingErrors` are exported from the server entry (the Researcher reads the Inbox through them); the Inbox header button opens `/researcher`; pending names keep only real agency types as the suggestion.

## P11b (2 Nov 2026)

- Inbox gains **Priority accounts** (first section, `PriorityAccountsSection`) and **Stale records** (`StaleRecordsSection`), both from `@/modules/recommendations/server` (an allowed import from P11b). Pending review has the **Source** filter (`?origin=`, FR-AIC-6, P11a).

## V7-7 (11 Nov 2026): Review queue `/review`

`/review` no longer redirects to To do. `ui/review-queue.tsx` (`ReviewQueueView`, server; boards V7_Review*) with quick-view tabs and counts (`server/review-queue.ts` › `getReviewTabCounts`; Scope country applied where the view has one):
- **AI suggestions** (default): `listReviewQueue({ page, country, sort: "most" })` from `@/modules/accounts/server`, one row per account → `/accounts/[id]/review`; Start review opens the first.
- **Match review** (`?tab=match`): `listMatchCountries` (v_pending_names per country); Start matching opens the **Match drawer** (`&match=<name_key>&mc=<country|none>`, `getPendingName`: pages, parked count, candidates by `top_account_matches` within the country, ≥ 0.4) with Link / Create account (agency type; reason when a close match exists) / Dismiss (reason) → `server/review-actions.ts` adapters over evidence `linkPendingNameAction`, `createAccountsFromPendingNamesAction`, `dismissPendingNameAction`; Next name.
- **Processing errors** (`?tab=errors`): collectors `listUnreadableBySource` (grouped by the feed that found them); Retry / Retry all → collectors `retryUnreadablePagesAction` (approver/admin, ≤ 10 a click; a readable copy is saved as a new page and the old one is dismissed with an audited reason); a source opens a drawer with its pages (`&source=`).
- **Came back** (`?tab=came-back`, the bell links here): blocking `listCameBack` + Keep blocked / Let it through (`decideCameBackFormAction` → `decideCameBackAction`).
- **Added by hand** (`?tab=by-hand`): `listAddedByHand` = `source_item` with `created_by` set and no `feed_hit` (no `captured_via` column on `source_item`). No country filter (pages have none).
Words: `V7_REVIEW_WORDS` (`src/shared/ui/words-v7-admin.ts`, re-exported from `words.ts`). Allowed imports gain `@/modules/accounts/server`, `@/modules/collectors/server`, `@/modules/admin/server` (user names).

**S-local-65 (18 Nov 2026):** Review queue tab **Data quality** (`?tab=checks`, drawer `&check=<key>`): `DataQualityTable` and `countDataCheckIssues` from `@/modules/checks/server` (an allowed import), words `DATA_CHECK_WORDS`. The tab count is the number of checks that found something or failed.

## Remediation plan Phase 5 item 5 (19 Nov 2026, S-local-80): one count of what is pending review
- **One count.** `getReviewCounts(scope)` (`@/shared/review-counts`, RPC `review_counts(p_country)`, per-request cache) feeds the sidebar badge (`v7-shell.tsx` › `FooterWithCounts`), the bell (one line per tab, `reviewCountLines`), every Review queue tab and the Dashboard's Pending review card. Pure helpers and units in `src/shared/review-count-lines.ts` (tested); words `REVIEW_COUNT_WORDS` (`src/shared/ui/words-review-counts.ts`).
- **Units per tab, all in the Scope country:** AI suggestions = accounts with open AI suggestions (the column shows each account's suggestions; the header says "117 accounts with 1,602 AI suggestions pending review."); Added automatically = accounts with pending Auto-accept items; Match review = names (spelling + country); Processing errors = unreadable pages (country of the first source that found the page, `v_unreadable_page`); Came back = blocked items (block's country, else the blocked account's); Events = speakers, attendees and exhibitors pending review (edition's country). **Badge = the sum of those six tabs** (accessible name lists each part). Added by hand has no count (a list, not a queue); Data quality keeps its own count (checks with findings, all countries, not in the badge).
- **Each list reads with the same filter** as its count: `listReviewQueue({ country })`, `listAutoAcceptAccounts({ scope })`, `listMatchCountries(scope)`, `listUnreadableBySource(scope)` (now `v_unreadable_page`), `listCameBack(100, scope)`, `listEditionsWithPendingRows(scope)`.
- **Errors are not zeros.** A failed count returns `{ ok: false }`: the tabs show no number and a banner "Could not count what is pending review. Try again.", the badge shows "!" with that label, the bell and Dashboard say it.
- **Added automatically tab** (`?tab=auto`, `AddedAutomaticallyTable` from accounts): paged 50 a page (was capped at 1,000 batches), Keep all asks first (modal). `/pending-review` redirects here.
- **Next after each decision.** Match review: after Link / Create / Dismiss the drawer keeps `?match=<key>`; when that name no longer waits it opens the next name in the same country (`firstPendingNameKey`), or says "That was the last name in this country." with "Next country: <name>". Account review: header "Next account" and, when nothing is left, "Every suggestion on this account is reviewed." with "Next account: <name>" (`nextReviewAccount`, same scope and order as the queue).
- `getReviewTabCounts` is removed. `nav_counts()` / `getNavCounts` stay for the To do and Inbox pages and the bell's tender line.

## Decision 30 (23 Nov 2026): Review queue tables
- Every tab's first column is frozen (`frozen: true`); Data quality's table lives in the checks module and is unchanged here.
- **Added automatically** (`AddedAutomaticallyTable` from accounts): one row per account, Account (frozen, "N facts ▾" → `?open=<accountId>`, page kept) · Country · Facts · Items · Includes · Newest · Actions (Keep all). The open account's facts are child rows, grouped like its card (`groupAutoAcceptItems`), each with one Keep / Undo for all its items. Only the open account's items are read.

## Decision 30 (23 Nov 2026): To do and Inbox tables
- `AgenciesWithChanges` (To do › Agencies with changes and Inbox › Pending review) is a kit `DataTable`: Account (frozen) · Country · Dock · Pending review · Qualification (Would qualify) · Flagged by verification · Actions (Check changes). `dockCellsFor(ids)` (`ui/panel.tsx`) renders accounts' `DockAtAccountCell` on the server.
- Inbox › Processing errors: Page (frozen) · Reason · Added · Actions (Paste the text instead).
