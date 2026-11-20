# Module: tenders

**Purpose:** the Tenders page (P9c, owner decision 13): every tender notice from the data sources a person switched on, for an account or not. Planning notices; Open → Bid/No-Bid (module `bids`); Awarded → awarded supplier and technologies mentioned (DJI → lead candidate, competitor → renewal window); Cancelled.

**Screen words:** only from `TENDER_WORDS` in `src/shared/ui/words.ts`, each with its named convention (OCDS, TED / eForms, Find a Tender, Shipley, Salesforce, technographics, ux-audit § 2b). Never coin a label (owner, 2 Nov 2026).

**FR / rules:** owner decision 13, S-local-20 (`docs/schema-changes.md`), FR-SRC-2, FR-SRC-9 (mentions before records), NFR-6 (terms check before a register runs).

**Tables owned:** `register_record` (one per register `source_item`, code-parsed, idempotent), views `v_tender_list`, `v_bid_board` (with `bids`). RPCs: `record_register_item` (job or `evidence.write`), `set_register_feed`, `confirm_register_terms` (collector.manage; the UI lives in `collectors`, Settings › Data sources). Migrations `20261101210000_s_local_20_21_tenders_bids.sql`, `20261101211000_p9c_ted_feed_defaults.sql`, `20261101223000_p9c_tender_list_triage.sql`.

**Allowed imports:** `@/shared/*`, `@/modules/crm` (`CrmChips`, `CRM_SYSTEMS`), `@/modules/bids` (Server Actions, client-safe), `@/modules/collectors` (`TriageButtons`). Others import `@/modules/tenders` (rules, vocab, `RegisterFields`) or `@/modules/tenders/server` (queries, panels, `summarizeTenders` for the Researcher).

**Rules (never break):**
- A register record is **not a fact**. Facts (stage, dock, person, winning supplier) still come only from accepted suggestions on the account's review. The board links there; it never writes a claim.
- The buyer's account comes only from a name a person matched (or created) on that same page: `v_tender_list` takes the page's account mention with the same spelling (accents and case aside) or similarity ≥ 0.6, linked first. Another organisation on the page is never taken as the buyer. Collectors never write a mention.
- A dock maker is shown only with the notice's own words around it (`findDockWords`); a drone maker without a dock word is not a dock ("DJI Matrice 30" ≠ "DJI Dock"). Award notices name the **winning supplier** (often an integrator), never treated as the dock maker.
- Amounts: numeric amount + currency only from register data (code). The `tender` claim keeps text amounts (grounding).
- Hidden by default, like the rest of the app: notices sorted as noise (no drone words) and notices a person dismissed (`page_triage`); "Show hidden (N)"; the menu count and the insight strip leave them out.
- Nothing here writes to Argus or FlytForce (owner, 1 Nov 2026).

**Rules (pure, tested in `rules/tenders.test.ts`):** `laneOf` / `dayDiff` / `daysLeft` (UTC calendar days; open with deadline ≤ 14 days = closing soon; passed deadline with no award = closed), `findDockWords` / `isDjiDock`, `tenderInsights` (lanes, needs a bid decision, buyers not matched, new this week, wins by supplier over 12 months with the docks those notices name).

**Server:** `getTendersPage(filters)` (≤ 1,000 rows, filters in the URL: `lane`, `country`, `accounts=in|out`, `dock=1`, `new=1`, `hidden=1`, `q`; plus "Tenders found on other pages" from `research_answer` `tender.*` suggestions on non-register pages), `getAccountTenders`, `summarizeTenders` (Researcher `get_tenders`), `loadNoticesWith(db, sourceItemIds)` (register title + CPV codes by page, with the caller's client; the Auto-accept money guard, 19 Nov 2026). Panels: `TendersPanel`, `TendersTabsBar`, `AccountTendersPanel` (shown only when the account has tenders).

**UI** (UI/UX audit, 2 Nov 2026; owner: Kanban like Dock Radar, Trello/Jira board):
- `ui/tenders-view.tsx`: Notices · Bids as Blade `TabNav` (`NextNavLink` from `src/shared/ui/next-nav-link.tsx`), then the filter bar, the board, **Awarded suppliers** (Blade `Table`) and **AI suggestions: tenders**. `AccountTendersCard` = the same cards in a grid.
- `ui/filters.tsx`: the Accounts pattern (`ListView` + `ListViewFilters`): quick views with counts (All · Act now · Bid/No-Bid pending · Planning · Unmatched buyers · Added this week = `?view=`), filter chips Country · Buyer · Technology mentioned · Source · Hidden, search in the bar (≥ 1024 px) or under it. Old `?dock=1` / `?new=1` links still work.
- `ui/board.tsx`: columns Planning · Act now · Open · Closed · Awarded · Cancelled at 272 px in one row, inside a frame that scrolls sideways on its own (the page never does); empty columns start collapsed to a 56 px strip (expand / collapse buttons); each column scrolls on its own (`max-height: calc(100dvh - 300px)`), 20 cards then "Show more". Below 768 px: a Status picker and one column. **No drag and drop.**
- `ui/tender-card.tsx`: status badge in words + "More actions" menu (View notice for every notice of the procedure, Save for later, Dismiss; Blade `ActionList` takes only `ActionListItem` / `ActionListSection` children, so no fragments or `false`), `PageTitleLink` title (2 lines, left aligned; English when translated, "Original title" under it), buyer + Tier + country on one line, badges (compact money `compactMoney`, Technologies mentioned, Source: AI only as the exception), awarded supplier on one line, one primary action (Bid/No-Bid or the bid stage).
- **Data on the board:** one card per procedure (`groupNotices`: country + buyer + title; the newest notice leads, "N notices"); hidden by default when dismissed or low relevance (no drone words, or the relevance check scored 0–1, reason shown under Show hidden; Save for later keeps it); English title from `source_item_translation` (`v_tender_list.title_en`, migration `20261102090000`). New register notices get the relevance check and, for a non-English title, a translation on save (`registerExtras` in `collectors/server/save.ts`); older ones via `POST /api/jobs/register-extras?limit=N` (`backfillRegisterExtras`).

**Backfill:** `npx tsx --env-file=.env.local scripts/backfill-register-records.ts [--dry]` re-reads every saved TED notice without a record from TED by its number (idempotent).

**Verify:** `npx vitest run src/modules/tenders`; DB `RUN_DB_TESTS=1 npx vitest run tests/db/p9c-tenders-bids.test.ts`; smoke `/tenders`, `/tenders?lane=awarded`.

## S-local-101 (19 Nov 2026): the tender list reads the precomputed account list
- `v_tender_list` takes its four account fields (`account_id`, `account_name`, `tier`, `crm_systems`) from `v_dfr_account_profile` (the precomputed list behind the Accounts page) instead of the live `v_dfr_account_profile_base`. The next-step query (open, undecided, not noise, by account; Dashboard, Accounts, Leads) went from ~1.3 s to ~25 ms inside Postgres. Same rows and columns (all 1,050 rows compared before/after).
- Which account a tender belongs to is still read live (the mention lateral). A buyer matched to an **existing** account shows at once; a buyer matched to a **brand-new** account shows unmatched until the list refreshes (~30 s). `tests/db/p9c-tenders-bids.test.ts` calls `refresh_account_profile()` for that case.
