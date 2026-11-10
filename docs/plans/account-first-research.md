# Account-first research, true to the sources: what we are changing

*Approved by the owner on 30 Oct 2026. Phases P6d → P9a → P10a → P10b → P9b → P11; leads (P7) come after P10a.*

## In one page: what changes

| Today | After this plan |
| --- | --- |
| Pages arrive one by one; you review **every page, name and fact** in three inboxes | You review **one agency at a time**: one screen with the five questions that decide a lead |
| Research starts from whatever pages come in | Research starts from a **known universe of agencies**, plus a **discovery lane** that finds new agencies and fresh news |
| A fact's date is typed freely and shown as "since …" | A date exists **only with the page's own words**; otherwise "seen in an article from …" |
| Code checks that a quote is on the page | Code checks **every value** (date, count, vendor, person, city) is inside its words on the page |
| Missed facts are invisible (no DJI dock → silently not a lead) | A **second AI reader** flags what the first missed or got wrong; empty questions show as **gaps** |
| A fact can't be edited after it's created | **Edit a fact**; your edits lock the field and are never overwritten |
| AI quality is unmeasured | A **gold set of 30 audited agencies** measures what AI gets right **and what it misses**; no prompt or model goes live without passing it |
| Facts can quietly go stale | Champions and stages carry a **re-check date**; nothing expired becomes a lead |
| Long titles spill out of their cards | Text always stays inside its box, checked automatically on every page |

**What does not change:** AI never decides what is true; every fact keeps its proof; everything still works with AI switched off; blocking, scoring (SCUBA) and champions work as before.

## The five questions per agency
1. Does it run drone docks, and whose (DJI or other)?
2. What stage is it at (thinking, testing, buying, using, expanding, stopped)?
3. Is money moving (tender, contract, grant, budget)?
4. Who leads the drone work, and in what role?
5. When: only dates a page states; otherwise "seen in a page from …".

## Who does what
| Part | What it is | Can it make something true? |
| --- | --- | --- |
| Collectors and feeds | Code on a schedule: tender portals, aviation approvals, council agendas, grants, vendor news, trade press, saved news searches, conference pages, job posts (never LinkedIn) | No |
| AI page reader | One plain AI call per saved page; fills the five-question form with the exact words for every value | No (proposals only) |
| AI second reviewer | A second plain AI call that marks each answer OK / Wrong / Not supported / Missed | No |
| AI research finder | A small agent with fixed tools (search, open and save a page, read a saved page) that decides **where to look** for an agency, and powers Kundli | No (its pages go to the reader) |
| Code checks | Words on the page? Value inside its words? Otherwise dropped and logged | No (filters only) |
| **You** | Accept, edit or reject on the agency review screen; qualify leads | **Yes, only you** |

---

# Technical plan: account-first research with checked AI, built in six steps

## Context
Testing the real data (Politiet, Hamburg, NSW) showed the page-by-page design is safe but costly:
- every item is reviewed across three inboxes
- facts that span pages get lost
- missed facts silently become lost leads (Politiet's DJI Dock 3)
- dates were invented (publish dates shown as "since")
- text overflows its cards

The owner approved the direction in plain words:
- start from a known **universe** of agencies, plus a **discovery** lane for new ones
- research **per agency, by five questions**
- every value needs **words on a saved page**, checked by code and by a second AI reviewer
- review **one agency at a time**
- quality measured on a **gold set**
- AI built as plain model calls for reading and checking, plus a small tool-using agent only for *finding* pages

This plan turns that into code, in six steps. Each step is usable on its own and follows CLAUDE.md:
- writes only through RPCs, with RLS and audit
- AI writes proposals only, never facts
- manual parity: everything works with AI off
- one prompt per job
- the build phase rules apply (one step at a time, owner dogfood sign-off between steps)

**Schema changes:** S-local-12 and S-local-13 below are logged in `docs/schema-changes.md`. Approving this plan approves them.

---

## Step 1 — Foundations (no AI) · phase **P6d**

### 1.1 Dates true to the sources (S-local-12)
- **Migration:**
  - `claim.date_quote text` and `claim.date_source_item_id uuid → source_item`
  - CHECK `event_date is null or (date_quote is not null and date_source_item_id is not null)`
  - existing event dates without a date quote are set to null (dev data is re-seeded)
- **RPCs:** `create_claim` and a new `update_claim_fields` take the date quote. The DB checks that the quote's page is one of the claim's evidence pages.
- **Known date** = `coalesce(event_date, seen_date)`, where `seen_date` = earliest supporting `coalesce(publish_date, fetched_at::date)`.
  - Views `v_dfr_account_profile` and `v_signal_queue` expose `seen_date` and `date_stated`.
  - Current stage (9.3) and SCUBA Urgency use the known date.
  - Claim key (9.4) uses the known-date month.
  - TS twins: `claims/rules/stage.ts`, `claims/rules/claim-key.ts`, `accounts/rules/scuba.ts`, with parity tests.
- **Rule module** `claims/rules/fact-when.ts` + table test. `factWhen()` returns the only allowed phrasing:
  - "since 18 Jun 2026" (stated)
  - "seen in an article from 9 Feb 2026"
  - "seen on a page saved 30 Oct 2026"
  
  Every screen uses it (account chip and Facts card, fact page, To do, Champion profile, SCUBA reasons).
- **Date grounding rule** `extraction/rules/grounding.ts` (pure, shared by the form, imports and AI):
  - parses a date only from the selected words: multilingual month names in EN/PT/ES/FR/DE/NL/NO/SV, plus numeric formats
  - a date without a year is not stated
  - relative words (now/nå/derzeit/currently/on Thursday/last week/voortaan…) → none
- **Fact form:** "When did this happen?" offers "The page says when" (select the words) or "The page doesn't say" (the default).

### 1.2 Edit a fact
- RPC `update_claim_fields(p_claim_id, p_value, p_stage, p_event_date, p_date_quote, p_date_source_item_id, p_reason)`:
  - Zod-validated value against `CLAIM_VALUE_SCHEMAS`
  - writes `locked_fields`, so automation never overwrites a hand-edited field
  - audited
- Fact page: **Edit** with the same guided fields. "Set by hand by X on date" appears per field.

### 1.3 Text inside its box + plain words
- `src/app/globals.css`: `body { overflow-wrap: anywhere; }`.
- Blade `Box` text wrappers next to chips and buttons get `minWidth="0"`.
- Shared `src/shared/ui/page-title-link.tsx`: clamps to 2 lines, full title in a tooltip. Used by every proof line (accounts, claims, champions, evidence, todo).
- Account Facts card: fact sentence as the title; tier chip via `TIER_WORDS` ("Trusted press"); date via `factWhen`.
- Add a **Playwright overflow check** to `scripts/smoke/render.ts`. Every page at 1440 px and 390 px fails on any element with `scrollWidth > clientWidth + 1` inside a card, or horizontal page scroll.

### 1.4 Universe + research status (S-local-13a)
- `account.research_status` ('not_researched' | 'researching' | 'researched'), plus `researched_at`.
- SCUBA shows **"Not researched yet"** instead of a tier while there is no accepted fact.
- **Universe import** (completes the P9 import screen for this one kind): CSV `name, country, agency_type, domain, source_list`.
  - Goes through `import_batch` / `import_row` → preview → approve → `create_account` from approved rows (the PRD-sanctioned path), with matching against existing accounts.
  - Seed lists: the owner's 303; US/UK official lists later (owner provides or approves sources).

### 1.5 Agency review screen (no AI yet; works on manual and imported proposals)
- **New table `research_answer`** (S-local-13b): one row per proposed field. It holds:
  - `account_id`, `question` (dock | stage | money | people | date), `field`, `value jsonb`
  - `words`, `source_item_id`, `quote_start`/`quote_end`, `person_id?`
  - `origin` (manual | import | ai), `ai_run_id?`, `verifier_verdict?` (ok | wrong | not_supported | missed), `verifier_note?`
  - `status` (proposed | accepted | edited | rejected), `reason?`, `decided_by`, `decided_at`, `claim_id?` (set on accept)
- **RPCs:**
  - `propose_answer` (any origin; runs the grounding check in SQL via the stored offsets; the code check runs in the app before it)
  - `accept_answer` → calls the existing `create_claim` / `add_evidence` / `create_champion`, with the same write path and `captured_via` set from the origin
  - `reject_answer(reason)`, using the existing rejection reasons; a rejected item goes on the block list so it's never re-proposed
  - `edit_and_accept`
- **UI:** `/accounts/[id]/review`, plus a **Review** button on the account page.
  - Five question rows: known / new / proving words / verifier flag; Accept · Edit · Reject; Accept all for agreed items.
  - A contradictions panel (reuses `findDisagreements`).
  - A gaps panel ("no start date stated", "no second source").
  - **Impact preview:** `suggestScuba` before/after, giving "Tier 2 → Tier 1 if accepted".
- **To do becomes:**
  - **Agencies with changes**, ranked: lead-deciding changes first, then by SCUBA impact, then age.
  - **New agencies** box: unmatched account mentions, with Add to universe / Match / Not relevant / Block.
  - **Unassigned pages**.
  - **Came back**.
  - The old ① ② ③ steps stay reachable as "All items" for power use.

**Step 1 verification:**
- unit tests: `fact-when`, `grounding` with multilingual fixtures, stage/claim-key/SCUBA parity
- DB tests: date CHECK, the date quote must be on an evidence page, `update_claim_fields` locks fields, the `research_answer` lifecycle, `accept_answer` creates the same rows as the manual path
- `smoke:render` passes with the overflow check
- `npm run seed:real` is rebuilt on the new model (Step 1.6)

### 1.6 Rebuild the real seed truthfully
- `scripts/seed/real/real-data.ts` is rewritten from a **full read** of each page:
  - dates only with `dateQuote` (e.g. Alberta "Launched on June 18, 2026", York "beginning in May 2026", Medicine Hat "August 14, 2026"); all others are "seen"
  - the missed facts added: Politiet DJI Dock 3 ~14 stations + 300M NOK contract + stage expanded; Hamburg DJI Dock 3 ×2 pilot + Sebastian Krause; NSW 2 roof docks as a note, no maker
  - BTP recorded as "demonstrated", with no deployed claim
  - over-reach removed: no city taken from a hotel name, no paraphrased topic, no Ronge quote as Rogne proof
- An independent reader re-audits the six audited agencies in the OK / WRONG / NOT SUPPORTED form. Zero WRONG or NOT SUPPORTED before it loads.
- Loaded **as proposals** into the agency review screen, through `propose_answer` with origin import. The owner accepts them, which proves the review flow end to end.

---

## Step 2 — Import research JSON · phase **P9a**
- **One answer format for every source:** `extraction/rules/answer-schema.ts` (Zod).
  - `AnswerSet = { account: {name, country, nameWords, sourceUrl}, answers: [{question, field, value, words, sourceUrl}], notStated: [{question, field, reason}] }`.
  - Exported as JSON Schema (`z.toJSONSchema`) for outside tools and the AI.
- `/imports/research`: upload a JSON file (many AnswerSets).
  - Each `sourceUrl` is fetched and saved through `saveWebSource` (or attached as a pasted-text source).
  - The **grounding checks** run per field: words on the saved text (`checkQuote`), value inside its words (`grounding.ts`), person name in role words, date rule.
  - Failures are reported per row and never stored as answers.
  - Passing rows → `propose_answer` (origin import).
- The owner's existing research pipeline can emit this format directly.
- **Verification:** import the six audited agencies as JSON → same proposals as Step 1.6; a doctored file (wrong date, a city not on the page) → those fields rejected with reasons.

---

## Step 3 — AI page reader + second reviewer · phase **P10a**
- **Provider:** `src/modules/extraction/server/provider.ts`.
  - One OpenAI-compatible client, raw `fetch`, no SDK unless streaming is needed. Two wire shapes behind the same `complete({ model, system, user, schema })` call, chosen by `AI_WIRE_API` = `chat` (default; `/chat/completions` with `response_format: json_schema`, strict) or `responses` (`/responses` with `text.format` json_schema, `store: false`). Both return the same Zod-parsed object plus tokens in/out.
  - Env (Zod-validated in `src/shared/server-env.ts`, all optional): `AI_BASE_URL`, `AI_API_KEY`, `AI_WIRE_API`, `AI_MODEL_READER`, `AI_MODEL_VERIFIER`, model ids pinned. Missing env → AI steps are off with a plain note.
  - **Production guard** (pure rule `extraction/rules/provider-guard.ts`, table-driven test): when `NODE_ENV=production`, the `AI_BASE_URL` host must not be `localhost`, `127.0.0.1`, `::1` or end in `chatgpt.com`; startup fails with a plain message. `ai_run` records the base-URL host and model id (never the key).
  - **Owner decision 30 Oct 2026, local dev only:** a developer may run a Codex/ChatGPT proxy that reads `~/.codex/auth.json` (e.g. `codex-oauth-proxy` on `http://localhost:9879/v1`) and set `AI_BASE_URL` to it with `AI_API_KEY=local`, `AI_WIRE_API=responses` (the Codex backend speaks the Responses API; structured output through chat-completions translation is not guaranteed). Personal laptop only: never on Railway, never a shared token, never for the gold-set score that gates go-live (that runs on the production model). Production uses a real API key. OpenAI's Sign in with ChatGPT terms allow plan usage only for personal, locally hosted apps.
- **Prompts:** files `src/modules/extraction/prompts/reader/v1.md` and `verifier/v1.md`, plus a `prompt_version` table (S-local-13c) with status draft | live | retired, eval score and approved_by.
  - Settings › Prompts: view, draft and compare.
  - Go live only through the eval gate.
- **Runs:** `ai_run` table (S-local-13c): step, prompt_version_id, model, source_item_id, account_id, tokens_in/out, cost, status, error, created proposals, dropped fields with reasons.
- **Page reader** (one call per saved page, no tools):
  - Input: prompt + page text + the account universe hint (names to match) + closed vocabularies.
  - Output: `AnswerSet[]` (one per agency named).
  - The same grounding checks as Step 2 run; then `propose_answer` (origin ai).
  - New agency names → `add_mention` → New agencies box.
- **Second reviewer** (one call per page, different prompt, optionally a different model):
  - Input: page text + the reader's answers.
  - Output per answer: ok / wrong / not_supported, with a note, plus a `missed[]` list (each with words).
  - Missed items run through the grounding checks and become proposals flagged "found by the reviewer".
  - Disagreements are flagged on the review screen.
- **Worker:** route handler `/api/jobs/extract`, triggered by pg_cron every 5 min. Job rules:
  - kill switch (global / step / source)
  - `pg_try_advisory_lock`, `job_run` row, 3× retry with back-off
  - per-run and monthly budgets
  - pauses above 200 open proposals
  - no transaction held during the AI call
  - pages are picked oldest first among pages marked Add (or relevance ≥ 2)
- **Gold set** `src/modules/extraction/evals/gold/`:
  - 30 agencies chosen with the owner, pages saved, expected answers audited by hand (the same audit form)
  - `npm run eval` scores per field: precision, **recall**, 100% words found, 0 overstated stages, 0 invented dates
  - CI gate: a prompt or model goes live only if it is ≥ the live version
- **Auto-pause:** a step or source under 70% acceptance for two weeks pauses, with a Slack alert (FR-AIC-10).
- **Verification:**
  - unit tests for the provider (mocked), schema, grounding and the run writer
  - `npm run eval` on the gold set, with the score recorded in `prompt_version`
  - a live run on the six audited agencies: Politiet's DJI Dock 3 must be proposed (recall), no invented dates
  - with AI switched off, every manual path still works

---

## Step 4 — AI research assistant (finds pages) + Kundli · phase **P10b**
- **Agent:** `src/modules/extraction/server/research/agent.ts`, a tool loop on the same provider.
  - **Tools (fixed):**
    - `search(query, language, country)` (ScraperAPI search, or a configured search API; respects the source rules)
    - `open_and_save(url)` (= `saveWebSource`: robots.txt, back-off, LinkedIn excluded)
    - `read_saved(item_id)`
    - `note(lead)`
  - **System prompt + playbooks:** `src/modules/extraction/playbooks/*.md` (versioned in `prompt_version`, editable in Settings): "find dock evidence", "date a stage", "find who leads", "check a vendor claim".
  - **Budget per run:** max searches, pages and tokens.
  - **Output:** the saved pages, which then flow to the page reader (Step 3). The agent itself never proposes facts.
- **Triggers:**
  - a **Research** button on an agency (sets research_status = researching)
  - a schedule for priority agencies (Tier 1/2 or "could become a lead")
  - a weekly "what's new" sweep over the saved searches
- **Kundli:** the same agent with the `kundli/v1` playbook (seed `docs/reference/dock-radar-kundli/`). It writes a dated dossier (`kundli_doc` table, S-local-13d) whose sections link to saved pages. Its facts arrive only through the reader → review.
- **Verification:** a research run on one gold agency finds at least the audited pages; budgets stop runs; every opened page is saved; robots.txt and LinkedIn rules hold (unit and integration tests).

---

## Step 5 — Collectors and discovery feeds · phase **P9b**
- Build `docs/design/collectors.md`:
  - the `collectors` module, scheduled runs, budgets, back-off (`nextBackoffState` exists), yield and switch-off
  - S-10 is applied with this step
- **Adapters, in this order** (each writes only saved pages via `saveWebSource`, or `saveTextSource` for API records rendered to text with their URL):
  1. Tender portals: TED, Find a Tender (OCDS), BOAMP, SAM.gov. Keyword + CPV filters, newest since last run.
  2. Aviation approvals: FAA waivers/COAs, UK CAA approvals, EASA operator lists.
  3. Trade-press RSS (DroneLife, DroneXL, Dronewatch, Dronemagasinet…) and vendor newsrooms (DJI Enterprise, Skydio, Flock, Brinc).
  4. Saved news searches per language/country (ScraperAPI); DJI partner sites (Firecrawl, allowed paths only).
  5. Council agendas (Legistar API for listed cities), grant award lists, conference agendas, public job boards (never LinkedIn).
- A cheap word sort (no AI) → relevant / maybe / noise. The relevance judge (`relevance/v1`) scores 0–3.
- Pages flow to the page reader; new agency names go to the **New agencies** box.
- **Sources page:** per collector runs, yield, cost, last run, kill switch.
- **Verification:**
  - adapter tests on recorded fixtures
  - one live run per adapter in dev
  - same page twice → saved once
  - a blocked site backs off and alerts
  - a run over budget stops with its reason

---

## Step 6 — Freshness and (owner's call) sampling · phase **P11**
- `rule_version` params `recheckMonths` (champion employment, stage).
- A daily job flags expired facts and champions → To do "Re-check" on the agency review screen; the research assistant can be asked to re-verify.
- The P7 lead gate refuses expired items.
- **Sampling (only if the owner approves):** per field, when the gold-set precision stays ≥ 98% for 4 weeks, that field's proposals can be accepted after a 10% sample review. Lead-deciding fields (DJI dock, stage, champion) **never** skip a person. This changes the "no auto-accept" rule, so it needs an explicit owner decision recorded in CLAUDE.md.

---

## Where P7 (leads) fits
After **Step 3** (recommended: leads built on checked data). P7 adds:
- the suppression rule
- lead rule 9.12 (Proven DJI dock + approachable champion + SCUBA Tier 1/2 + nothing expired)
- the Leads page, Qualify / Disqualify with reason
- the Account Brief (`account-brief/v1`, cited lines only)
- the Champion Brief frozen at Ready

---

## Files and modules touched (representative)
- **claims:** `rules/fact-when.ts`, `rules/stage.ts`, `rules/claim-key.ts`, `server/write/actions.ts` (date quote, edit), `ui/quote/new-claim-form.tsx`, `ui/claim/*` (Edit)
- **extraction:** `rules/grounding.ts`, `rules/answer-schema.ts`, `server/provider.ts`, `server/reader.ts`, `server/verifier.ts`, `server/research/agent.ts`, `prompts/*`, `playbooks/*`, `evals/*`
- **accounts:** `ui/review/*` (new review screen), `rules/scuba.ts` (known date, impact preview), research_status
- **todo:** agencies-with-changes list, New agencies box, Unassigned pages
- **imports:** universe CSV, research JSON
- **collectors:** module + adapters
- **shared:** `ui/page-title-link.tsx`, `globals.css`, `words.ts` (new words)
- **migrations:** S-local-12, S-local-13a–d, S-10
- **docs:** `build-phases.md` (P6d, P9a, P10a, P10b, P9b, P11 and P7 placement), `rules.md` 9.5 (dates), `CLAUDE.md` owner decision 10 (account-first, AI roles), `design.md` (review screen)

## How work is split
- Each step: I write the migration and contracts (types, RPC signatures, barrels) first.
- Then parallel agents work on disjoint folders (e.g. Step 1: claims dates + edit / accounts review screen / overflow + plain words / seed rebuild).
- Then integration and the full gate: `npm run check`, `test:db`, `smoke:render` with the overflow check, and `npm run eval` from Step 3.
- The owner signs off each step before the next.

## Decisions still open (needed by the step shown)
- **Step 1:** whether the old ① ② ③ screens stay as "All items" (proposed: yes); add a rail/transit agency type (Network Rail).
- **Step 1.4:** which official universe lists to load first (US / UK / others).
- **Step 3:** AI key, reader and verifier models; which 30 agencies form the gold set.
- **Step 4:** which search API (ScraperAPI search, or another) and the per-run budgets.
- **Step 6:** whether sampling is ever allowed.
