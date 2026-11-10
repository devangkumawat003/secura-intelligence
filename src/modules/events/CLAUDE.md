# Module: events

**Purpose:** events and communities where champions show up: event series and editions, a person's appearances at editions, communities and memberships.

**FR / rules:** FR-EVT-1..7 (FR-EVT-5 and FR-EVT-7 pulled into V1 by owner decision 15, P9e), FR-KUND-2 (speaking and community facts are appearance / membership rows, never `kundali.*` claims).

**Tables owned:** `event_series`, `event_edition`, `event_appearance`, `community`, `community_membership`. **RPCs used:** `add_appearance`, `create_community`, `add_membership` (series/editions are created by `create_event_series` / `create_edition` from matched names, owned by the evidence resolve flow).

**Allowed imports:** `@/shared/*`, `@/modules/evidence/server` (`saveWebSource`, `saveTextSource`, `addEventFromSource`, `getSavedPage`, `getSnapshotText`), `@/modules/extraction` (`checkQuote`, P9e). Others use `@/modules/events` (client-safe: vocab, pure format helpers, types) or `@/modules/events/server` (`PersonEventsPanel`, `getPersonAppearances`, `getPersonMemberships`).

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
