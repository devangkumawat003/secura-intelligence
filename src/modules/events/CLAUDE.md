# Module: events

**Purpose:** events and communities where champions show up: event series and editions, a person's appearances at editions, communities and memberships.

**FR / rules:** FR-EVT-1..7 (FR-EVT-5 and FR-EVT-7 pulled into V1 by owner decision 15, P9e), FR-KUND-2 (speaking and community facts are appearance / membership rows, never `kundali.*` claims).

**Tables owned:** `event_series`, `event_edition`, `event_appearance`, `community`, `community_membership`. **RPCs used:** `add_appearance`, `create_community`, `add_membership` (series/editions are created by `create_event_series` / `create_edition` from matched names, owned by the evidence resolve flow).

**Allowed imports:** `@/shared/*`, `@/modules/evidence/server` (`saveWebSource`, `saveTextSource`, `addEventFromSource`, `getSavedPage`, `getSnapshotText`), `@/modules/extraction` (`checkQuote`, P9e), `@/modules/partners/server` (`getEditionPartners`, `getPartnersByEdition` for the cards and the edition side column, S-local-58/60). Others use `@/modules/events` (client-safe: vocab, pure format helpers, types) or `@/modules/events/server` (`PersonEventsPanel`, `getPersonAppearances`, `getPersonMemberships`).

**Rules:**
- Vocab (`APPEARANCE_ROLES`, `COMMUNITY_TYPES`, `EDITION_STATUSES`) must match the DB CHECK lists exactly.
- Dates live on the edition, never on the series (FR-EVT-1).
- "Add event" picks a saved edition, or adds a new one from a source (S-local-11): a web page, pasted text, **a file** (PDF/Word/text, ≤ 15 MB) or a team note. The source is saved first, the event name must appear in its text (quote check), then the evidence module creates the mention → series/edition (`addEventFromSource`), then `add_appearance`. No event without a saved source.
- Proof is optional in the RPC but every item without a fact shows "No proof yet". A proof fact must be about the same person (DB-checked).
- All writes are `"use server"` actions (`server/actions.ts`): session → Zod → RPC with the user's client → plain error (`server/errors.ts`).

## Layout

- `rules/vocab.ts`, `rules/format.ts` (pure, tested: `editionDate`, `editionTitle`, `placeAndDate`, `membershipPeriod`).
- `server/queries.ts`, `server/actions.ts` (`searchEditionsAction`, `searchCommunitiesAction`, `addAppearanceAction`, `addAppearanceFromSourceAction` (web / pasted text / team note, JSON input), `addAppearanceFromFileAction(formData)` (a File can't travel as JSON: FormData, Zod-checked, then the evidence module's `saveFileSource`), `addMembershipAction`), `server/panels.tsx` (`PersonEventsPanel({ personId, personName, proofFacts })`: the caller passes the person's facts as proof options so this module never reads `claim`).
- `ui/person-events-view.tsx` (lists + Add event / Add community modals, done-in-place confirmations), `ui/fields.tsx`.

**Verify:** `npx vitest run src/modules/events`.

**Files (P6a+, 30 Oct 2026):** "A file" is the fifth choice in Add event. A scan or photo has no readable text and is refused (no AI yet). If the event name is not in the file's text, the file stays saved and the person is told to fix the name. Done words: "Added Commercial UAV Expo 2026 and their role there. The file is in Saved pages."

## P9e (2 Nov 2026): Events, owner decision 15

Migration `20261102140000_p9e_events.sql` (S-local-23c).
- **`event_presence`** (owned here): an account at an edition (exhibitor, presenter, delegation, sponsor) with the saved page and its words. RPC `add_event_presence` (evidence.write, idempotent, audited). The words are checked against the saved page with `checkQuote` before the call. `merge_account` re-points it.
- **`set_edition_dates`**: the organiser published dates → Confirmed (or Past), day precision, audited. **Add next edition (expected)** uses `create_edition` with status `expected` (month from the event's usual month, FR-EVT-5).
- **Views:** `v_event_accounts` (every account at an edition, through its people (appearance → current job) or itself, with tier, champion, open lead, customer flags), `v_event_reach` and `v_community_reach` (plain counts across editions: champions with Tier 1 apart, leads, customers, target accounts = Tier 1/2, people; next and latest edition). No weighted score.
- **Screens:** `/events` (`EventsPanel`: Events | Communities tabs, sorted by Tier 1 champions → champions → leads → target accounts; each count opens the event page), `/events/[id]` (`EventPagePanel`: editions with status, Set dates, Add account, Attendees with Champion / Lead / Customer / Tier badges), words `EVENT_WORDS`. Event rows also feed Buying signals (`v_account_timeline`, origin `event`).
- **Server:** `server/reach.ts` (`listEventReach`, `listCommunityReach`, `getEventPage`, `summarizeEvents` for the Researcher's `get_events`), `server/reach-actions.ts` (`addExpectedEditionAction`, `setEditionDatesAction`, `searchAccountsForEventAction`, `addEventPresenceAction`).
- **Test:** `tests/db/p9e-events.test.ts` (PRD § 8 acceptance, presence, reach, merge).

## V7-6 (10 Nov 2026): Events screens, S-local-38

Migration `20261110213000_s_local_38_events.sql`. Permission `event.plan` (member, approver, admin).
- **Tables owned (new):** `event_participation` (one per edition: decision undecided/go/no_go, kind visit/exhibit/talk/sponsor/not_attending, owner, budget + currency, note, decided_by/at; CHECKs: Go never with Not attending, No-Go only with Not attending, a budget needs a currency) and `event_meeting` (edition, person, account, meet_at, owner, goal, status planned/held/cancelled). RLS read `event.plan`; writes only through RPCs.
- **RPCs:** `set_event_participation` (upsert, audited old → new), `add_event_meeting` (account defaults to the contact's one open job; else P0001 "choose the account"), `set_event_meeting_status` (audited). Reused: `create_edition`, `set_edition_dates`, `add_appearance`, `addEventFromSource` (evidence module).
- **Views:** `v_event_outcome` (Event ROI per edition; exact definitions in the view comment and `spec.md`). `v_account_timeline` (recommendations module) gained a meeting branch: kind `event_meeting`, origin `meeting`, status = meeting status (never `pending_review`).
- **Screens (V7 kit, boards V7_Events, V7_Series, V7_Edition*):** `/events` (`EventsListPanel`: Upcoming editions with Why go (AiText, null until V7-10) and Go/No-Go; Series with Cadence, Editions, Our accounts last time, and plain counts Champions / Leads / Customers at the latest edition, each linking to `/events/<edition>/attendees?view=…`; Add event modal = save a page / pasted text / team note → `addEventFromSource`), `/events/series/[id]` (`SeriesRecordPanel`, Add edition = `create_edition` Expected + optional `set_edition_dates`), `/events/[id]` + `/programme` `/exhibitors` `/attendees` `/meetings` `/outcome` (`EditionRecordPanel`, one header action "Decide Go/No-Go" on every tab; participation details on Overview). The Scope country cookie filters both lists (edition country, else the series' usual country). An old `/events/<series id>` link redirects to `/events/series/<id>`; `/events?tab=communities` redirects to `/events/communities` (legacy Blade view, listed in Settings › Other pages).
- **Files:** `rules/v7.ts` (+ test: past/upcoming, previous edition, Go/No-Go text, ROI state, returning contacts), `server/v7-queries.ts`, `server/v7-actions.ts` (`decideGoNoGoAction`, `addMeetingAction`, `setMeetingStatusAction`, `addAttendeeAction`, `addEditionAction`, `addEventAction`, `searchContactsForEventAction`), `server/v7-panels.tsx`, `ui/v7-forms.tsx`, `ui/v7-loading.tsx`. Words: `V7_EVENT_WORDS` in `src/shared/ui/words.ts`.
- **Reads outside the module:** `claim` (dock_deployment vendors for "With a dock" and the Exhibitors Dock column), `app_user` (owner names), `person` / `employment` / `account` (pickers, names).
- **Known gaps:** `merge_account` / `merge_person` do not re-point `event_meeting` (views resolve a merged account to its winner); "Call for speakers closes" has no data yet ("Not found"); Add event has no file upload (use the contact page); "Add programme as a page" links to `/add-page` (built in V7-7).
- **Test:** `tests/db/s-local-38-events.test.ts`.

**V7-9 (10 Nov 2026):** `getUpcomingEditionsWithReach(scope, limit)` (server entry) gives the Dashboard the next upcoming editions with champions and open-lead accounts attending.

## V7-11a (10 Nov 2026)
- `/events/communities` = `CommunitiesPanel` → `ui/communities-view.tsx` (kit `DataTable`). The legacy Blade `events-view.tsx`, `person-events-view.tsx` and `fields.tsx` (and `EventsPanel`, `EventPagePanel`, `PersonEventsPanel`) were unused and are deleted.

## S-local-58 (18 Nov 2026): partners at events
- `event_presence.role` gains `organiser` (`PRESENCE_ROLES`, `EVENT_WORDS.presenceRoles`); `add_event_presence` accepts it through the CHECK.
- `v_event_reach` gains `partners` (distinct partner accounts across the series' editions, from `v_event_partners`, owned by the partners module).
- The edition Overview shows a Partners section (`EditionPartnersSection` from `@/modules/partners/server`).
- Loader: `scripts/research/load-partner-events.mts` (partner presence + people from `docs/research/partners/<partner>-events.json`); `load-events-people.mts` accepts presence role `organiser`.

## Events redesign (18 Nov 2026): manager brief via the owner, S-local-60
Migration `20261118190000_s_local_60_events_redesign.sql`. Boards V10_Events* (V8 canvas, page "Events").
- **Schema:** `event_series.segments` (dfr / ssp, set by a person), `event_participation.decision` gains `maybe`, `event_edition.venue`, `organiser_email`, `cfs_deadline`, `cfs_url`. RPCs `set_series_segments`, `set_edition_details` (evidence.write), `set_event_attending` (event.plan; only the decision changes, owner / budget / note stay). All audited.
- **/events** = `EventsPanel` (`server/v8-panels.tsx`): segments All / DFR / SSP (`?seg=`), views List / Calendar / Series (`?view=`), filters Partner attending (`?partners=with`), Attending (`?attending=`), search (`?q=`); Calendar `?month=YYYY-MM`; List `?undated=1` shows editions without a date. Cards: DFR / SSP toggles (`SegmentToggles`), dates, series line, Partners attending (technology partners first, from `getPartnersByEdition` in the partners module), speakers, our accounts, Attending select. The old `EventsListPanel` is removed.
- **Edition page:** header has Attending, Open website, Decide Go/No-Go (secondary); segment tags, status and partner chips under the title. Overview = Details (Edit details modal: segment, venue, organiser email, call for speakers), call-for-speakers strip (Apply to speak), Overview (AI Why go), Our participation, Our accounts attending, Editions of the series; side column Partners attending → Speakers → Exhibitors.
- **Files:** `rules/v8.ts` (+ test: month grid, bar lanes, ordinals, call-for-speakers state, date range), `server/v8-queries.ts`, `server/v8-actions.ts`, `server/v8-panels.tsx`, `ui/v8-controls.tsx`, `ui/events-v8.module.css`. Words: `EVENTS_V8_WORDS` in `src/shared/ui/words-v8-events.ts`.
- **Test:** `tests/db/s-local-60-events-redesign.test.ts`.
- **S-local-62 (18 Nov 2026):** `v_event_accounts.has_open_deal` (Argus / FlytForce open deal). The edition Overview table is **Accounts attending** (every account in the app at the edition), with Status tags Customer / Open deal / MQL / Champion / Tier, sorted by `accountRank` and filtered by `?accounts=` (`rules/v8.ts`: `parseAccountFilter`, `keepAccount`). Cards show customers · open deals · MQLs.

## S-local-63 (18 Nov 2026): proof on each appearance, Pending review
Migration `20261118240000_s_local_63_event_proof_review.sql`.
- **Schema:** `event_appearance.source_item_id`, `.words`, `.review_status`; `event_presence.review_status` (`REVIEW_STATUSES` in `rules/vocab.ts`). `add_appearance` / `add_event_presence` take `p_review_status` (pending needs a page); `keep_event_rows` / `undo_event_rows` (evidence.write, final, audited). Every read of the two tables leaves out `review_status = 'undone'` (here and in champions, crm warm paths, briefs, AI-text inputs); the views do the same.
- **Files:** `rules/proof.ts` (`wordsAroundName`, the loaders' and the backfill's fallback words; tested), `server/review-queries.ts` (`getEditionPendingRows`, `getAccountPendingRows`, `listEditionsWithPendingRows`, `countPendingEventRows`), `server/review-actions.ts` (`keepEventRowsAction`, `undoEventRowsAction`, `keepAllEventRowsAction` approver/admin), `server/review-panels.tsx` (`EditionPendingCard`, `AccountPendingEventsCard`, `PendingEventRowItem`), `ui/event-review.tsx` (Keep, Undo modal, Keep all), `ui/event-proof.tsx` (`EventRowProof`, `PendingReviewMark`). Words `EVENT_REVIEW_WORDS` in `words-v8-events.ts` (S-local-51's Pending review / Keep / Undo / Keep all).
- **Used by:** accounts (record), champions (contact Events), partners (partner page), todo (Review queue › Events) through `@/modules/events/server`.
- **Loaders:** `load-events-people.mts` and `load-partner-events.mts` send `p_source_item_id` + `p_words` per appearance (JSON `item`, `words`; else the person's page and `wordsAroundName`) and write pending. Backfill: `scripts/research/backfill-appearance-proof.mts` (dry run; `--write` after the owner's go).
- **Test:** `RUN_DB_TESTS=1 npx vitest run tests/db/s-local-63-event-proof.test.ts`.

**Remediation plan Phase 2 (19 Nov 2026):** `listOwnerOptions` throws on a failed read (was: an empty owner select); `plainEventsError` falls back to `@/shared/db-errors`.

## Remediation plan Phase 5 item 1 (19 Nov 2026)
- `server/v7-queries.ts`: series, editions and Go/No-Go rows are read once per request (`eventsBase`, React `cache`); `upcomingOf` gives the upcoming editions in scope. `getUpcomingEditionsWithReach` (Dashboard) uses only those plus attendance for the editions shown, no longer the whole `getEventsList` (series attendance for every series).
