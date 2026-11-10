# Module: researcher

**Purpose:** the Researcher chat (P10d, owner decision 12): an AI agent on every page and at `/researcher` that searches the web, opens and saves pages, reads them and answers from the app's data, and proposes every change as an approval card that a person approves.

**FR / rules:** FR-AIC-1 (manual twin: every write card runs a screen's action), FR-AIC-3 (one write path), FR-AIC-4 (no auto-accept), FR-AIC-5 (switch `chat`), FR-AIC-10 (budgets), FR-SIG-9 (AI writes nothing itself), NFR-4/NFR-6.

**Tables owned (S-local-17, `20261101170000_s_local_17_researcher_chat.sql`):** `chat_thread`, `chat_message`; RPC `chat_save`. Runs and steps go to `ai_run` / `ai_run_step` (extraction) with step `chat`.

**Allowed imports:** `@/shared/*`; client-safe entries `@/modules/accounts`, `@/modules/extraction`, `@/modules/leads`, `@/modules/collectors`; server entries `@/modules/accounts/server`, `@/modules/collectors/server`, `@/modules/evidence/server`, `@/modules/extraction/server`, `@/modules/leads/server`, `@/modules/briefs/server`, `@/modules/todo/server`. Others import `@/modules/researcher` (rules) or `@/modules/researcher/server` (route handler, panels, dock).

**Files**
- `rules/write-tools.ts`: the 11 write tools (Zod input, description, card title, output type). Pure, client-safe; the route and the approve action share them.
- `rules/compact.ts`: caps tool outputs for the model's context (rows, strings, depth, total characters). `rules/page-context.ts`: the screen from the path. Both tested.
- `server/tools.ts`: `researcherTools({ db, onTrace, spent, perTurnUsd })`. Reads over the data (`search_accounts`, `get_account`, `get_review`, `get_inbox`, `get_page`, `get_leads`, `get_run`, `plan_region`) with the person's client; the web (`web_search`, `site_search`, `news_search` only when the news lane is on, `tender_search`, `open_and_save`, `read_saved`) through `researcherWebTools` (collectors: feed rows with the service client, the reader runs on new pages); AI jobs (`read_page`, `translate_page`) as the person. Each call is traced; paid tools refuse above the turn's budget. Write tools have **no execute**.
- `server/agent.ts`: `researcherChatResponse(req)` (session via `getClaims` → 401; 10 turns a minute; switch `chat`; monthly budget; live prompt `chat-v1` + "where the person is" from `server/context.ts`; `streamText` with `isStepCount(12)`; `ai_run` per turn; the conversation saved in `toUIMessageStreamResponse({ onEnd })` with `generateMessageId` (no id → the save fails); `consumeStream()` so a closed tab still finishes and saves).
- `server/approve.ts` (`"use server"`): `approveToolCallAction({ tool, input })` re-validates the input and calls the existing action (`createAccountsFromPendingNamesAction`, `linkMentionAction`, `dismissPendingNameAction`, `acceptAnswerGroupAction`, `rejectAnswerGroupAction`, `setResearchStatusAction`, `qualifyLeadAction`, `disqualifyLeadAction`, `createBriefAction`); discovery and playbooks run in `after()` and need approver/admin. Those actions call `refresh()`, which only works inside a Server Action: that is why writes never run in the route.
- `server/threads.ts`: `listThreads`, `loadThreadMessages`, `saveThread`.
- UI: `ui/chat.tsx` (`useChat` + `DefaultChatTransport`, body `{ route }` read at send time; `sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls`; steps strips `ui/steps-strip.tsx` (consecutive tool calls in one line, Show steps for detail); approval cards `ui/approval-card.tsx` → `addToolOutput`; `ui/markdown.tsx` renders the few forms it writes, app links in place), `ui/dock.tsx` (top-bar button, ⌘J, Blade Drawer without overlay; hidden on `/researcher`), `ui/page-view.tsx` + `ui/panel.tsx` (`/researcher?c=<thread>`).

**Never:** the model writes nothing; CRM data never reaches it; a write card runs only on a person's click, as that person, through the same action as the screen; no LinkedIn, public work information only (prompt + collectors).

**Verify:** `npx vitest run src/modules/researcher`; `RUN_DB_TESTS=1 npx vitest run tests/db/s-local-17.test.ts`; with the dev server and `npm run ai:proxy`: `npx tsx --env-file=.env.local scripts/dev/try-researcher.ts "What is waiting in my inbox?"`.

**UX audit (1 Nov 2026, `docs/design/researcher-ux-audit.md`):** the conversation is a `role="log"` with one polite status region (Thinking / Working / Waiting for your approval / Answer ready); labelled multi-line composer (Enter sends, Shift+Enter new line); scroll follows only at the bottom ("Latest" otherwise); answers carry "Researcher · time" (server `messageMetadata` on start) with Copy / Regenerate; approval cards show "Finishing the answer…" while the stream ends and only the newest waiting card has the primary; an approved discovery or playbook shows `ui/run-card.tsx` (polls `runProgressAction` in `server/ui-actions.ts`, which also gives `contextLabelAction` for the panel's "Looking at: …"); `/researcher` uses a conversation picker below the l breakpoint and a 760 px reading column. The render smoke opens the panel (`/inbox#researcher-panel`) and a stored conversation.

**Side panel (audit 1 Nov 2026):** `ui/dock.tsx` docks as a right column from 1280 px (`useAssistantPanel` from `@/shared/ui/assistant-panel`: the shell gives the page a right margin while open; 400 px, 440 px from 1440 px), a labelled region (Tab reaches the page; Escape closes unless it closes a menu inside); below 1280 px a Blade Drawer with overlay, `isLazy={false}`, first focus in the message box. The chat stays mounted while closed; the open conversation's id is in sessionStorage and its messages reload from the server (`threadMessagesAction`); one menu: New conversation, Open on the full page, Recent (`recentThreadsAction`); the top-bar button shows "Working…" / "Needs your approval" while closed (`onStateChange` from the chat).

## P9c (1 Nov 2026): tenders and bids

- Read tool `get_tenders` (`lane`, `country`, `accounts`): the Tenders board in lines with tender ids (`summarizeTenders` from `@/modules/tenders/server`).
- Write tool `decide_bid` (`tenderId`, `decision` bid | no_bid, `reason` required for no_bid): approval card → `createBidAction` + `advanceBidAction` from `@/modules/bids`. Bid values and documents never reach the model; nothing goes to a CRM.

## P11b (2 Nov 2026): priority accounts

- Read tool `get_priority_accounts` (optional `account` id): Priority accounts with buying signals and the next best action (`getPriorityAccounts`, `getAccountTimeline` from `@/modules/recommendations/server`, now an allowed import). It recommends; every action is still a person's click.
- P9e: read tool `get_events` (`summarizeEvents` from `@/modules/events/server`, an allowed import).
