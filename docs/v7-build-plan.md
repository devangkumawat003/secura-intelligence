# Plan: build the V7 design in the real app (UI + database + AI text fields)

## Context

The V7 prototype (59 boards plus V7_ReviewAccount, canvas artifact 9Cf9mCJMfSvg4np9oebbKz, source files in the scratchpad `fresh14/project/`) is the agreed design. The real app is still the older Blade dark/lime UI, with different pages (Inbox, To do, Tenders, Waivers, Champions…). This plan turns the app into V7: same screens, same words, same filters and actions, backed by real data, plus the database changes V7 needs and the AI text fields V7 shows.

**User decisions, 10 Nov 2026**
- **Out of scope:**
  - the AI agent: the V7 Ask screen, today's Researcher chat and Ask (kept as they are), and Kundli generation (the research agent);
  - RAG / vector search;
  - database indexing work.
- **In scope:** every other V7 feature, including the non-agent AI: page reader, second reviewer and translate (already built), plus the new AI-written text fields.
- **Design kit:** our own small component kit built from the `secura-intelligence-ui` skill. **Blade is removed.**
- **Pages not in V7** stay working at their old addresses but leave the sidebar ("hidden pages"): Inbox, To do, Champions, Briefs, Tenders, Waivers, Saved pages, Imports, Reports, Blocked, Researcher.
- **Outreach:** Campaigns, Playbooks and Resources are built as screens and data only. **No lemlist calls**: no push, no webhook, no sending.

**Where an agent button sits in V7**
- "Ask agent to find", "Research this country" and the top-bar "Ask about any account or contact" open the **existing Researcher** with the question pre-filled. The Researcher itself is not changed.
- The Kundli bar shows existing `kundli_doc` versions and keeps today's Generate trigger exactly as it is. The V7 "Generating Kundli" progress screen and the PDF export are not built.

## Owner decisions this plan needs (asked in phase V7-0, before any code)

**Answered 10 Nov 2026:** 1 yes, update all; 2 Champion **or** Decision maker qualifies an MQL; 3 one Contact status field replaces champion status and buying roles (S-local-33, supersedes S-local-25); 4 accepted as written; 5 accepted; 6 all four signal types count (new Verified DJI dock, dock tender open/closing ≤ 30 days, stage up to Pilot/Procurement/Deployed, Champion/Decision maker move or waiver issued/expiring ≤ 90 days); 7 renamed on screen **and in data** (S-local-41). Recorded in CLAUDE.md decision 18 and `docs/rules.md` 9.2, 9.5, 9.6, 9.12, 9.14, 9.15.

1. **CLAUDE.md conflicts.** CLAUDE.md is updated to match the 10 Nov decisions:
   - outreach screens are in, sending stays off;
   - V7 sidebar and words;
   - kit instead of Blade, light theme;
   - Tenders and Waivers pages hidden, their content in Signals, Procurement and Country.
2. **Rule 9.12 wording.** (answered above) V7 says the approachable contact is a **Champion or Decision maker**; rule 9.12 says champion status Candidate+. Is a Decision maker enough for an MQL?
3. **Contact status ladder.** V7 has Champion / Decision maker / Drone advocate / Not relevant; today there are champion statuses and buying roles, and the S-local-25 draft is pending. Proposal: a new contact status on the person-at-account, mapped as below; the champion table is kept.
4. **Country Priority rule.** V7 rule: High = 2 or more Verified DJI docks and no binding rule; Medium = 1 or more DJI docks and no ban for police or fire; Low = everything else. A manual override is labelled "Set by hand". Hand-set Verified docks count (memory `hand-set-verified-counts`).
5. **Freshness bands.** V7: Fresh under 6 months, Ageing 6–12, Stale over 12. Rule 9.5 has only Stale at 12.
6. **Signal Priority rule** ("act this week"), and which signal types count.
7. **Evidence words.** On screen only: Confirmed → Verified, Likely → Likely, Unverified → Single weak source, Contradicted → Sources disagree. Data values stay as they are.

---

## Architecture choices

- **Kit:** `src/shared/kit/`, React 19 server-friendly components with CSS Modules and one token file.
  - **Fonts and colours:** Public Sans via `next/font/google`, weights 400/500/600. Colours: ground `#FBFBFA`, surface `#FFF`, ink `#1A1D21`, muted `#5E646E`, hairline `#E6E6E3`, fill `#F1F1EE`, act `#B45309`, ai `#3B5BA9`.
  - **Text sizes:** headline 40/44, section 20/28, body 15/22, small 13/18. 8-pt spacing.
  - **Components:**
    - Buttons and controls: `Button` (one primary amber per region, text buttons for the rest, controls at least 44px), `Pill` (AI / Priority / Role only), `Tabs` (route-based links).
    - Page structure: `PageHeader`, `StatusLine`, `KeyFields` (4), `Section`, `RightRail`, `Breadcrumb`.
    - Lists and tables: `QuickViews` (chips with counts), `FilterBar` (labelled `Select`, `Search`, Clear), `DataTable` (hairline rows, `?` header tooltips, "How to read this table" collapsible, sort note, row select + bulk bar, 50 a page, empty state "No rows match these filters." + Clear filters), `TreeTable`.
    - Overlays: `Drawer`, `Modal`, `ChoiceModal`, `Toast` (one provider).
    - Evidence and status: `EvidenceLine` (Verified / Likely / Single weak source / Sources disagree + "Set by hand"), `StageRail`, `Timeline` (grouped by year, newest first, undated last), `QuoteBlock` (original + English, collapsible), `AiText` (AI mark + cited facts; shows "Not written yet" when empty).
    - Specialised: `Stepper`, `KanbanBoard`, `TileMap` and `StackedBar` (built per the dataviz skill, ink tints, validated palette).
  - **Interactivity** only in small `"use client"` leaves (filters, modals, drawer, toast). Pages stay Server Components.
  - **All filters live in the URL** (`searchParams`), so lists page on the server (at most 1,000 rows a request, 50 shown) and links can be shared.
- **Scope menu** ("Showing All countries / <country>") is a cookie read on the server. Every list query takes `scopeCountry`.
- **Words:** each V7 screen gets its section in `src/shared/ui/words.ts`, every label copied from the V7 boards; the CLAUDE.md "no invented labels" rule applies. New vocabulary added: MQL, Signals types, evidence words, freshness, contact status, the Outreach words.
- **Routes (new):**
  - `/dashboard` (`/` redirects here)
  - `/signals` (drawer via `?signal=`)
  - `/leads` and `/leads?view=board`
  - Accounts: `/accounts`; `/accounts/[id]` plus `/contacts`, `/activity`, `/procurement`, `/sources`, `/history`; `/accounts/[id]/kundli`; `/accounts/[id]/review` (exists, restyled)
  - Contacts: `/contacts`; `/contacts/[id]` plus `/activity`, `/history` (backed by person + employment; today's `/people/[id]` redirects)
  - Markets: `/markets`, `/markets/messaging`, `/markets/reports`; `/countries/[cc]` plus `/procurement`, `/flight-rules`, `/market`, `/sources`
  - Events: `/events`, `/events/series/[id]`, `/events/[editionId]` plus `/programme`, `/exhibitors`, `/attendees`, `/meetings`, `/outcome`
  - Outreach: `/outreach/campaigns`, `/outreach/campaigns/new/[step]`, `/outreach/playbooks`, `/outreach/playbooks/[id]`, `/outreach/resources`
  - Review: `/review` (tabs: AI suggestions, Match review, Processing errors, Came back, Added by hand)
  - `/add-page`
  - Settings: `/settings/ai`, `/settings/sources`, `/settings/sources/new`, `/settings/members`; today's other settings pages stay and are reachable from Settings.
- **Hidden pages** keep their routes. They are removed from `src/shared/ui/nav.ts`, and an "Other pages" list in Settings links to them. Old redirects (`/review`→`/todo#read` and others) are replaced by the new pages.

## Database changes (drafted as S-local-31 … S-local-40 in `docs/schema-changes.md`, built only after approval)

All follow the data rules:
- writes only through `security definer` RPCs with `authorize()` + `audit_log`;
- RLS `TO authenticated`, with an anon/auth test for every policy;
- text + CHECK, never enums;
- thresholds in `rule_version`;
- one owning module;
- `npm run db:types` after each migration.

| S-n | What | Tables / views / RPCs | Module |
|---|---|---|---|
| S-local-31 | Countries and country profile | `country` (iso2, name, region, eu, eea, languages, `priority_override` + reason + by/at). `country_fact` (country, section `basics/procurement/approvers/thresholds/money_band/flight/chinese_drones/buying_window`, label, fact, means_for_us, `source_item_id` + quote, status proposed/accepted, decided_by). `framework` (country, name, who_can_buy, value, term, `framework_holder` → account). View `v_country_market` (accounts, with a dock, DJI Verified / not Verified / maker not named / competitor, open dock tenders, computed priority). `rule_version 'country_priority'`. RPCs `propose_country_fact`, `decide_country_fact`, `set_country_priority`. Seeded from `docs/research/<cc>/` as **proposals** (each with a saved page and quote), reviewed by a person. | accounts (new `markets` module, see below) |
| S-local-32 | Resellers and competitors | `account.kind` gains `reseller`. `account_relationship.rel_type` gains `resells_in` / `resells_for`. Competitors stay `kind='vendor'` + the vendor list parameter; competitor docks come from `dock_deployment` claims. View `v_country_resellers`. | accounts |
| S-local-33 | Contact status | `contact_status` (person_id, account_id, status `champion/decision_maker/drone_advocate/not_relevant`, origin manual/ai, `research_answer_id`, set_by, set_at). An AI proposal arrives as a `research_answer` field `contact_status`; Confirm status = `set_contact_status` RPC, shown as "Set by hand". View `v_contact_list` (status, email state, role last confirmed, where to meet). Rule 9.12 is updated only if decision 2 says yes. | champions / people |
| S-local-34 | MQL and the Leads board | No new status values; `lead.status='qualified'` reads **MQL** on screen. View `v_lead_board` puts each account in a column: Researching (candidates and one step away), Ready to contact (MQL, not in a campaign), In outreach (campaign contact Ready/Running), Replied, Meeting booked, Handed to sales (open FlytForce/Argus deal via `crm_link`, read-only). Replied and Meeting booked stay empty with "Cards arrive when lemlist reports a reply" (lemlist not connected). Not now = disqualified. | leads |
| S-local-35 | Signals and change history | View `v_signal`: one row per signal from `v_account_timeline`, `register_record` (Money / Waiver, matched or "(not matched)"), new dock facts, competitor facts, stage moves, people and events. It carries type, account, country, agency type, review state, the rule that fired, and priority from `rule_version 'signal_priority'`. Table `account_change` (account, field, from, to, source, by, at), written by a nightly `detect_changes` job (job switch, advisory lock, `job_run`) for derived values (tier, stage, evidence, priority); it feeds the History tabs and "Stage moved" signals. Table `signal_summary` (signal key, text, cited claim ids, ai_run_id) for the AI line. | recommendations |
| S-local-36 | Watch and notifications | `account_watch` (user, account). `notification` (user, kind, ref, title, created_at, read_at), written by the same nightly job for watched accounts, new docks, opened tenders and the review backlog. RPCs `watch_account`, `mark_notifications_read`. | admin |
| S-local-37 | Saved views | `saved_view` (owner, page, name, filters jsonb, shared, created_at). Used as Accounts "segments" and as the campaign Audience. RPCs `save_view`, `delete_view`. | admin |
| S-local-38 | Events: participation, meetings, outcome | `event_participation` (edition, decision undecided/go/no_go, kind visit/exhibit/talk/sponsor/not_attending, owner, budget, decided_by/at). `event_meeting` (edition, person, account, at, owner, goal, status). View `v_event_outcome` (cost from budget, accounts met, activity since, inbound requests = count of later facts or warm-path rows). A meeting also appears on the account's Activity tab via `v_account_timeline`. Programme = `event_appearance` speakers; exhibitors = `event_presence`. | events |
| S-local-39 | Outreach, screens only | `outreach_playbook` (name, fits, status) + `outreach_playbook_version` (version, steps jsonb: email/wait, subject, body, variables, attachments → resource, talking points, saved_by). The name keeps clear of the research playbooks. `resource` + `resource_version` (file in a new private bucket `resources`, kind report/battlecard/case_study, latest flag). `campaign` (name, audience `saved_view_id`, playbook, schedule jsonb, sender, status draft/ready/running/paused/stopped). `campaign_contact` (campaign, person, sending state computed: needs email / opted out / EU blocked / ready). `messaging_cell` (country, segment police/fire/other, playbook, suggested_by code, confirmed_by). `compliance_signoff` (region `eu_eea`, signed_by, signed_on, document). **No `outreach`, `activity` or lemlist tables, and no sending.** Launch stays blocked; the four "Before launch" checks are computed, with lemlist always "Not connected". | new `outreach` module |
| S-local-40 | Sources tree, members, reports | `feed` gains `level` (europe/country/account), `applies_to` jsonb, `trust` (primary/strong/weak), `notify` (accepted/every_page/never), `schedule` (inherit/daily/weekly/monthly/manual); view `v_source_tree` (pages read, with facts, last run). `app_user_invite` (email, role, invited_by); the first Google sign-in with that email gets the role. `market_report` (name, covers, version, built_at, file in a private bucket, status ready/proposed, `changes_md`). The Europe report generator (`scripts/research/report-eu`) uploads a version. | collectors, admin, reports |

## AI features in scope (single model calls, no agent)

Each new step follows the AI rules:
- prompt file `src/modules/extraction/prompts/<step>/v1.md` plus a `prompt_version` row;
- its own switch in `ai_switch`, an `ai_run` row, budgets;
- a pinned model and a strict JSON output with Zod;
- a gold set in `src/modules/extraction/evals/` and the eval gate.

**Field contract** (skill `references/field-contract.md`): the AI writes words only from **accepted** facts and cites claim ids. A sentence without a valid citation is dropped (the `validateBrief` pattern). "Why now" needs a fact less than 12 months old. Output is cached, is never a fact, and is regenerated when the cited facts change. Every one shows the AI mark. With AI off it shows "Not written yet", and every screen still works. The `ai_run.step` CHECK gains the new step names.

| Step | Where it shows | Output |
|---|---|---|
| `account_brief` (already in the CHECK, not built) | Account Overview: Summary (30 words or fewer), Why reach out now, What to say (cites a playbook from the messaging matrix), Open questions (3 or fewer); Accounts list Next step wording | `account_brief` cache table (account, fields jsonb, cited claim ids, ai_run_id, built_at); part of S-local-35 |
| `signal_summary` | Signals drawer "why it matters", Dashboard Priority rows | `signal_summary` (S-local-35) |
| `contact_summary` | Contact Overview Summary | the same cache pattern, keyed by person |
| `country_summary` | Country Overview and Procurement Summary | cache keyed by country, cites `country_fact` ids |
| `event_why_go` | Events "Why go", Edition Overview | cache keyed by edition, cites presence and appearance facts |
| `personal_fields` | Playbook preview and campaign contacts: Opening line, Why now | stored per campaign_contact, **approved by a person** before status Ready |
| Contact status proposal | Contacts "Proposed by AI" | added to the existing page-reader output as a `research_answer` field (reader prompt v4, gated on the gold set) |

Existing AI that V7 re-surfaces, with no behaviour change:
- page reader: Add page, the "What happens next" copy;
- second reviewer: the ReviewAccount column and the "Second reviewer disagrees" chip;
- translate: the English line on quotes;
- AI switches: the Settings › AI agent tables, which read `ai_switch`, `prompt_version` and `job_switch` live. The Ask and Kundli rows show their current state and are not edited.

---

## Phases (each one: build → exit gate → owner dogfood → next)

Added to `docs/build-phases.md` as V7-0 … V7-11.

**V7-0: Decisions and docs, no code**
- Ask the 7 owner decisions above.
- Update CLAUDE.md (owner decisions 1, 5 and 13 and the UI stack), `docs/design.md` (the new kit, replacing Blade), `docs/glossary.md`, and `docs/rules.md` (9.5 freshness, 9.12 if changed, new country and signal priority rules).
- Draft S-local-31 to 40.
- Save the decisions to memory.

**V7-1: Kit and shell**
- Build `src/shared/kit/*` and its tokens. Add a kit gallery at `/settings/kit` (dev only).
- Replace the shell:
  - Sidebar groups: Work (Dashboard, Signals), CRM (Leads, Accounts, Contacts, Events), Market (Markets), Enablement (Outreach), Footer (Review queue, Settings, user).
  - Top bar: breadcrumb, "Ask about any account or contact" (opens the existing Researcher), Add page, notifications bell.
  - Scope menu.
- Blade stays installed for now. `BladeRoot` wraps only the hidden pages through a `(legacy)` route group, so both run side by side.
- Researcher: today it docks into the old shell's right column. It is mounted in the new shell as a drawer with ⌘J unchanged.
- Move `globals.css` to light.

**V7-2: Accounts and Contacts**
- Accounts list:
  - quick views With a dock / In FlytForce / Tier 1 / Tier 2 / All;
  - Country, Agency type, Dock stage and Owner filters, plus Search;
  - all V7 columns;
  - bulk bar (Assign owner, Add to campaign, Export CSV);
  - Add account modal, which goes through the existing `create_account` path into Match review;
  - saved views (S-local-37).
- Account record:
  - header, status line, Kundli bar (existing docs), 4 key fields;
  - tabs Overview, Contacts, Activity (from `v_account_timeline`; Dock / Money / Stage filter), Procurement (from `register_record`, `bid`, `country_fact`, `framework` and resellers; S-local-31 and 32 land here), Sources (saved pages + counts by kind), History (`audit_log` + `account_change`);
  - Watch;
  - Find a champion, which goes to Contacts;
  - Add to outreach, which goes to campaign step 1 with this account.
- `/accounts/[id]/kundli`: the existing kundli_doc as the 9-section document with its contents. Sections not written show "The other sections fill in when generated".
- Contacts list and contact record (S-local-33): Confirm status, Block (the existing block RPC), Overview, Activity and History.
- Reused:
  - `accounts/server/queries.ts`: `listAccounts`, `getAccountCore`, `getAccountClaims`, `getDockStanding`, `getAccountPeople`, `getAccountRelations`;
  - `recommendations/server/queries.ts`: `getAccountTimeline`, `getPriorityAccounts`;
  - `recommendations/rules/next-action.ts` and `priority.ts`;
  - `crm` (In FlytForce);
  - `blocking` (`BlockButton` logic).

**V7-3: Signals and notifications**
- `v_signal`, the `detect_changes` job, `account_change`, notifications, watch (S-local-35 and 36).
- Signals list:
  - quick views and filters, Export;
  - drawer: key fields, quote, rule, the AI line slot, the right next action from `nextBestAction`, Open full record;
  - Money rows open the tender drawer with the Bid/No-Bid section on the existing `bid` RPCs (`create_bid`, `advance_bid`, `set_bid_details`).
- The bell dropdown, plus mark as read.

**V7-4: Leads**
- `v_lead_board` (S-local-34).
- Leads list:
  - quick views MQL / One step away / Candidates / Disqualified;
  - columns Account, SCUBA tier, Evidence, Missing, Next step, Owner;
  - the Qualify modal uses the existing `qualifyLeadAction` and `disqualifyLeadAction` with V7 words.
- Board with the six columns plus "Not now". Read-only; every move is already written to History.

**V7-5: Markets and Countries**
- S-local-31 and 32.
- Countries tab:
  - quick views by Priority;
  - TileMap and StackedBar;
  - the table, Export;
  - Set priority by hand (approver).
- Country record, 5 tabs:
  - **Overview:** basics, agency-type counts;
  - **Procurement rules:** money bands, who decides, frameworks, open dock tenders;
  - **Flight rules:** rule rows with "What it means for us";
  - **Market:** accounts with a dock by maker, competitors, resellers;
  - **Sources:** `v_source_tree` filtered to the country.
- Add and accept country facts through a form, with quotes. A loader script turns `docs/research/be|no/*.md` and the Europe `market.json` into proposals.
- Messaging matrix: cells with code suggestions, Edit cells, confirm.
- Reports: the `market_report` list, Build report (runs the generator script server-side as a job), the "What changed" text.

**V7-6: Events**
- S-local-38.
- Events list: upcoming editions with Go/No-Go, and series. Add event modal → `create_edition` (existing).
- Series record and its Add edition.
- Edition record with 6 tabs:
  - **Overview:** Set participation;
  - **Programme:** speakers, "Add programme as a page" goes to Add page;
  - **Exhibitors:** `event_presence`;
  - **Attendees:** add attendees → `event_appearance`;
  - **Meetings:** add meeting;
  - **Outcome:** Event ROI.
- One header action per tab, which settles the V7 inconsistency: "Decide Go/No-Go" on every tab, with participation inside Overview.
- Reused: `events/server` queries, `v_event_accounts`, `v_event_reach`.

**V7-7: Review queue, Add page, Settings**
- Review queue tabs:
  - **AI suggestions:** `listReviewQueue`;
  - **Match review:** `listMatchCards`, with a Match drawer: candidates by `similarity`, link / create / dismiss through the existing resolve actions. The V7 modal was not designed, so it follows the Drawer template.
  - **Processing errors:** `listProcessingErrors`, Retry / Retry all through the existing re-fetch;
  - **Came back:** `listCameBack`, decisions;
  - **Added by hand:** `source_item` with `captured_via=manual`.
- Review one account: restyle `accounts/ui/review`. Chips by question type and "Second reviewer disagrees"; Accept; Reject with the six reason codes (existing `decide_answer`).
- Add page: four tabs (Web address / Pasted text / File / Team note) on the existing evidence capture actions.
- Settings:
  - **AI agent:** the live switches, the agents table read from `ai_switch` and `prompt_version`, scheduled jobs from `job_switch`, Switch all AI off;
  - **Research sources:** the tree on S-local-40, Run now, Pause all research;
  - **Add source:** form → `feed` RPCs;
  - **Members:** invite, roles, an explanation table;
  - **Other pages:** links to the hidden pages.

**V7-8: Outreach (screens and data only)**
- S-local-39.
- Campaigns list:
  - a banner: lemlist not connected; EU blocked until GDPR sign-off;
  - "Connect lemlist" is disabled, with that text;
  - "Record GDPR sign-off" is in Settings, for admins.
- 4-step wizard (Audience from saved views → Playbook → Schedule → Review and launch). The checks are computed and Launch stays blocked; Save as draft.
- Playbooks list and the Playbook editor: steps, waits, subject/body, variable chips, attachments from Resources, talking points, Save version, Version history, live preview.
- Resources: upload into the private bucket, versions, Used by.

**V7-9: Dashboard**
- 4 KPIs (MQLs, One step from qualified, Priority signals, Open dock tenders).
- The Priority signals widget.
- By country (top 5).
- Leads one step away.
- Waiting for you (the review counts).
- Upcoming editions.
- Kundli status.
- Each widget has at most 5 rows and links to its list.

**V7-10: AI text fields**
- The six new steps in the AI table above, plus reader v4 with contact status.
- Prompts, Zod schemas, citation validator (reusing the `validateBrief` pattern in `briefs/` and the quote check in `extraction/rules/grounding.ts`), cache tables, regeneration on accepted-fact change (a job with a switch and a budget).
- Gold sets and the eval gate per step.
- The AI-off path shows "Not written yet".
- "Signal summary" turns Live in Settings.

**V7-11: Hidden pages, Blade removal, hardening**
- Restyle every hidden page and the Researcher UI to the kit, look only with no behaviour change. That is about 134 Blade files, mostly in evidence, claims, people, collectors, researcher and crm.
- Remove `@razorpay/blade`, styled-components, `blade-root.tsx` and `src/types/styled.d.ts`.
- Update `scripts/smoke/render.ts` with every new route at 1440 and 390 px.
- Run the UI/UX Pro Max pre-delivery checklist (44px controls, tabular numbers, focus, contrast).

## Edge cases to handle (walked through per screen during the build)

- **Unmatched records:**
  - a tender or waiver with no account shows "(not matched)" and links to Match review, never to a made-up account;
  - unreviewed rows show "Pending review" and never count in KPIs.
- **Merged accounts** (`merged_into_id`): links redirect to the survivor; counts exclude merged rows.
- **A parent body's dock** never counts for an MQL (S-local-30); the Market tab shows it as context.
- **Hand-set Verified facts** count toward country Priority, labelled "Set by hand".
- **Sources disagree:** shown as its own evidence value, never as Verified.
- **No date in the quote:** "seen in an article from …", never "since".
- **Scope filter set to a country with no data:** every list shows its empty state, not an error.
- **Filters:**
  - a filter that leaves 0 rows shows the "No rows match" empty state with Clear;
  - after paging, the URL keeps all filters.
- **AI off:** every AI field shows "Not written yet"; review, qualify, add page, campaigns and bids still work.
- **Permissions:**
  - Member: no Qualify, no Set priority, no confidence override (buttons hidden and RPC refuses);
  - Approver: those three are allowed;
  - Admin: settings, sources, members and the GDPR record.
- **Contacts:** a contact without a verified work email is "Skipped: needs an email" in a campaign. An EU/EEA contact is blocked while there is no GDPR sign-off. A suppressed contact is never listed as Ready.
- **Blocked people and agencies:** Block keeps them out of suggestions, and a reappearance goes to Came back. Never means silently dropped and only counted.
- **Countries without profile facts:** the tabs show "Not found yet", and the "Research this country" button opens the Researcher.

## Verification

- **Every phase:** `npm run check` (typecheck, lint, test, build) and `npm run smoke:render` against the dev server with the new routes.
- **Database:** migrations applied to dev with `npm run db:push`, then `npm run db:types`. `npm run test:db` covers new RLS anon/auth tests for every new table, RPC refusals by role, and parity tests: country priority TS ↔ `v_country_market`, signal priority TS ↔ `v_signal`, lead board column TS ↔ `v_lead_board`.
- **Rules:** table-driven tests for country priority, freshness bands, signal priority, the lead board column, contact status mapping, campaign "Before launch" checks and the citation validator.
- **AI:** `npm run eval -- --gate` per new step on its gold set (precision, recall, 100% citations valid, 0 uncited sentences). `npm run test:e2e` (AI-off) extended to Dashboard, Accounts, Signals, Leads and Review.
- **Click-through against V7:** a Playwright script, `scripts/e2e/v7-clickthrough.ts`.
  - It opens each route, clicks every quick view, dropdown, tab, modal and drawer, and checks no dead links (no `href="#"`), no console errors and no horizontal overflow at 390 px.
  - It is run against the dev data with the Norwegian Police Service as the test account (`Ctrl`-click compare with the V7 board screenshots).
- **Owner dogfood checklist** per phase, from the V7 board list.

## Not in this plan

- Ask / Researcher changes.
- Kundli generation and its progress screen and PDF.
- RAG, embeddings and search indexing.
- Any lemlist call, webhook, sending, reply sync or lead progress from activity.
- S-local-29 (AI match suggestions) stays a separate draft.
- The open data issues from the 10 Nov audit are separate data fixes: Lipowa dock model, Hamburg agency type, source tiers, FlytForce links, names, waiver counts, Finnmark.
