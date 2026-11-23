---
name: secura-intelligence-ui
description: Design rules for the Secura Marketing Intelligence app (FlytBase/Secura public-safety drone-dock lead intelligence) — the dashboard that turns verified research (Kundlis, accounts, champions, events, signals) into next steps for sales, marketing and BD. Use this skill whenever designing, reviewing, critiquing or building ANY screen, mockup, artboard, component or copy for Secura Marketing Intelligence, Dock Radar, the Kundli view, the Today/signals feed, account pages, people/champion views, events, or the rules/AI control screens — and whenever the user says a design looks cluttered, ugly, or "forgot the rules". Read it before writing any UI code for this product, even for small changes.
---

# Secura Marketing Intelligence — UI rules

The app is an intelligence layer over verified research. Users are a technical owner (researcher) and non-technical sales, marketing and BD people. They must be able to open any screen, trust what they see without knowing how the data is stored, and know what to do next.

Three non-negotiables sit under everything:

1. **Humans can always see and undo.** A fact appears once it is accepted, by a person or by the Auto-accept job (owner decision 23, 17 Nov 2026). Everything accepted automatically shows in the account's **Added automatically** list, with Keep and Undo, until a person decides.
2. **Code decides.** Layout, numbers, dates, stages, tiers, freshness, ordering, and whether a field shows at all.
3. **AI writes.** Only the words inside fixed fields, only from verified facts, always marked as AI-written.

If a design choice breaks one of these, it is wrong no matter how it looks.

## How to use this skill

1. Read the whole file before designing.
2. Before writing markup, write a 5-line plan: the screen's one job, the single headline, what is Level 1 vs Level 2, which fields come from code/AI/human, where the one accent is spent.
3. Build.
4. Run the **review checklist** at the bottom and remove one thing before shipping.
5. To build screens, start from `assets/kit.py`: it holds the sidebar shell, top bar, and the list, record, dashboard, report and drawer templates used in the v5 prototype. Change the kit, not individual screens, so every page stays consistent.
6. Current screens are built with `assets/kit2.py`, `assets/account_template.py` and `assets/kundli_template.py`.
7. For field definitions read `references/field-contract.md`. For the sources behind each rule read `references/sources.md`.

## Part 1 — Structure rules (from research)

1. **Stable layout.** Code owns the layout. The same object always shows in the same place. AI never adds, moves or hides fields. (NN/g, Generative UI: changing interfaces force relearning.)
2. **Design the constraints.** Every field has a contract: owner (CODE / AI / HUMAN / FACT), allowed values, and must / should / never show. No field without a contract.
3. **Three levels.** Scan (one screen) → Evidence (why we believe it) → Dossier (full Kundli). Being on Level 1 says "this matters". The way to the next level is always obvious.
4. **Built for a glance.** Use position and length (a stage rail, a bar) for magnitude. Colour is for one thing only.
5. **Lists support find, compare, open, act.** Open a record in a side panel so the list stays visible.
6. **Citations are not trust.** The evidence line is written by code in plain words ("Official record, 2 sources, checked 4 Nov"), styled apart from AI text. Never show page ids, claim ids or review trails at Level 1.
7. **Depth by role.** Sales sees plain evidence lines; the researcher opens Evidence for pages and reviewers. Same screen, deeper layer.
8. **Answer first.** "Ask" is a helper, not the home. Its answers return as the app's existing cards.
9. **Users' words.** Labels follow the field contract; test new labels with sales/BD before shipping.
10. **The rules are the AI's context.** When AI output is wrong, fix the field contract or rule, not the screen.
11. **Objects first.** Six objects: Account, Person, Event, Fact, Signal, Next step. Every screen is a view of these.
12. **Type sets the hierarchy.** Max three text sizes per screen besides the single headline. Within one glance it is clear where to look first.
13. **Open on a summary.** Level 1 answers: Is everything okay? What is the main number? What is my status? What needs attention now?
14. **Counts in cards, lists one click away.** "5 people, 2 at upcoming events". Name at most 2 people; the rest behind "+3 more".
15. **Big lists: presets, quick filters, saved views.** Results show before any filtering. No big filter panel up front.
16. **Only what needs action is live.** Signals update during the day; tiers, stages and freshness update once daily and say "Updated 07:00".

## Part 2 — Visual rules (anti-clutter)

The failure mode of this product is clutter: every section in a box, chips on everything, uppercase labels, badges, dots between words. Avoid it deliberately.

> **Secura design system (owner decision 26, 19 Nov 2026) replaces the type, colour, corner, shadow and tab rules below.** Source: the Secura website (`~/Git/secura-website`, `src/styles/tokens.css` and `design-handoff/styleguide/`). Light "paper" theme only; the website's background grid is not used. Where this section and the older text disagree, this section wins.
> - **Grounds:** paper `#F5F4EE` page and sidebar, white `#FFFFFF` cards; a 1px `--hairline #DCDBD1` line separates the sidebar from the page and the top bar from the content. No rounded content panel.
> - **Ink:** `--ink #0E1A13`, `--ink-body #4E5951` paragraphs, `--muted #5B665E` labels, `--faint #9AA29C`.
> - **Lime is the one brand colour:** `--act` lime `#A3E635` fill with a night `#0B110D` label for the one primary button; lime marker on the current nav item. Never lime text on paper or white: Priority text is `--prio` (lime-deep `#3F6212`), its dot `--prio-dot` (`#65A30D`). Focus ring `--focus` (lime-deep).
> - **Type:** Instrument Sans (400/500/600) for every sentence and headline, headlines at 500 with negative tracking; JetBrains Mono (400/500) in capitals with 0.08em tracking for buttons, tabs, table headers, group labels, tags and badges. Sizes: headline 40/44, section 22/28, body 15/22, small 13/18, label 11, button 12, KPI 36.
> - **Corners:** square buttons, controls and framing panels (`--radius 0`); tags 4px; cards and tiles 6px; dialogs 14px; pills only for chips (quick views) and toggles, never a button.
> - **Depth from lines:** no shadows on cards, nav or tabs; `--shadow-pop` only on things that float (menus, dialogs, the mobile sidebar).
> - **Buttons:** secondary = transparent with a `--line-control #C9CDC4` border that turns ink on hover; primary = lime; text buttons = mono capitals with a lime underline on hover.
> - **Tabs** are clickable square boxes joined in a row (mono capitals, `--line-control` border; the current one filled night with paper text; owner, 19 Nov 2026: "clickable boxes, not underlined"). **Quick views** (and the Add page kind picker) are the same joined square boxes. **Selected boxes, tabs and the current step are filled night (dark green), never lime** (owner, 19 Nov 2026); lime stays for the primary button and the sidebar's current-item marker.
> - **Object colours stay** (decision 21) but come from the website's integration-map pin palette (`--pin-*`), darkened with ink until they pass 4.5:1: Dashboard indigo, Signals red, Ask violet (= the AI mark), Leads lime-green, Accounts blue, Contacts teal, Events orange, Markets cyan, Outreach purple, Review queue amber-brown, Settings slate.
> - **Ordered series and the map:** forest-to-lime ramp `--seq-1..5`. Evidence dots: Verified/Fresh lime-strong, Likely blue, Ageing amber, Stale/Sources disagree critical red.

> **Tables (owner decision 30, 23 Nov 2026) replace the table rules here and in decision 26.** One pattern, Dock Radar 2.0's Organizations table: sentence-case 14px muted headers (not mono capitals), no lines between columns, the first column frozen with the only vertical line, one value per cell with an optional grey line under it (`CellSub`), "4+" for minimums (`AtLeast`), child rows under a record ("3 sites ▾", `ExpandLink` + `DataTable.subRows`), evidence shown only as an exception ("Sources disagree", "Likely"), the age under the date instead of a Freshness column. Filters: one row, search first, the label inside each box. Design canvas: artifact KfrxD9V2szwH6XeSiZhStg.

**Containers (card UI, 12 Nov 2026, signed off 17 Nov 2026)**
- Frame: grey canvas (`--canvas`) holding the sidebar; the page sits in one rounded content panel (`--ground`, 20px radius).
- Dashboard tiles, charts and widgets are white cards (`Card`, `StatCard`, 14px radius, hairline + `--shadow-card`) laid out with `CardGrid`. List and record pages keep hairline rows; **every table sits in a card** (owner, 17 Nov 2026): `DataTable` draws its own card, a `Section` holding a table becomes its card with the heading as the title row, a hand-built table goes in `TableCard`. On/off controls are the kit `Switch`.
- Never nest a card inside a card.
- Shadows: `--shadow-card` on cards, `--shadow-active` on the active nav item and the selected quick view, stronger shadows only on floating layers (side panel, menu, dialog).

**Type**
- One family: Public Sans (fallback: system-ui). Weights 400, 500, 600 only.
- Scale: headline 40/44, section 20/28, body 15/22, small 13/18. Nothing else.
- Sentence case everywhere. No ALL-CAPS labels, no tracked-out eyebrows.
- No label above content when the content explains itself ("Bart Ramaekers, drone lead" needs no "WHO" label).

**Colour** (tokens; owner, 17 Nov 2026: "keep our layout, add colour", not Dock Radar's colours)
- Neutrals: `ground #FBFBFA`, `surface #FFFFFF`, `ink #1A1D21`, `muted #5E646E` (4.5:1+ on white), `hairline #E6E6E3`, `fill #F1F1EE`.
- **One colour per object** (`--c-<object>` ink + `-soft` tint): Dashboard navy, Signals rose, Ask blue (the AI blue), Leads green, Accounts blue, Contacts teal, Events violet, Markets olive, Outreach plum, Review queue orange-brown, Settings slate. The object's colour goes on its sidebar icon, its card's icon tile, its KPI number and soft wash, its charts and its tags. A card takes the colour of the icon in its title.
- `brand #1E3A5F` (Secura navy): brand mark and active tab.
- `act #B45309` (hazard amber) stays ONLY for Priority and the single primary button on a screen.
- `ai #3B5BA9` stays the small "AI" mark.
- Evidence and freshness words carry a coloured dot (`DotWord`): Verified and Fresh green, Likely blue, Ageing ochre, Stale and Sources disagree red, Single weak source grey.
- Ordered series (stage bars, the map) use the navy-to-blue ramp `--seq-1..5`, not greys.
- Colour never carries meaning alone: every dot, tag and bar has its word.

**Tabs** (owner, 17 Nov 2026)
- Every set of tabs is the segmented control: separate tabs on a grey track, the selected tab white with a soft shadow (the Add page pattern). No underlined tab bars.

**Badges and marks**
- Allowed: the "AI" mark, "Priority", a person's role tag (Champion / Decision maker, in its object colour). Nothing else is a pill.
- Tinted marks besides those: `CountBadge` (sidebar and bell counts; warn tone = waiting on a person) and `ChangeChip` (↑/↓ against a known earlier value, never invented).
- Icons: 20px line icons in the sidebar and in card titles only (`src/shared/shell/icons.tsx`).
- CODE / AI / HUMAN ownership tags are a design-review overlay, OFF by default.
- Meta goes on its own muted line or comma-separated; do not chain "A · B · C · D".
- No arrows appended to link text. No emoji. No numbered markers unless content is a real sequence.

**Spacing**
- 8-pt grid. Section gap 40–56. Row padding 16–20. Content max width 1120, left-aligned.
- Every dated list (activity, sources, history, signals) is sorted newest first by default, undated items last, and says so under the table.
- One primary button per screen region; secondary actions are text buttons.

**Copy**
- Plain verbs, sentence case, specific. Buttons say what happens ("Write to Simon", not "Submit").
- Empty or missing data says so plainly: "Not found yet", "No event known", "Not enough evidence yet".

## Part 3 — Scale rules

The data grows without limit: every agency of every type in every country, each able to change on any day. These keep the app usable as it grows.

17. **Scope is one control, everywhere.** Europe › region › country › province. The scope button in the top bar filters every screen and count. A new country is a row in the tree, never a new screen.
18. **Three rings of attention.** Watched (every agency, searched on a schedule), Qualified (a rule fired on an accepted fact), Working (someone owns it). Lists open on Qualified; Watched is one tap away.
19. **Signals are ranked and capped.** Priority shows at most ten per person. The rest roll up ("14 accounts moved to Pilot in Germany"); a roll-up opens into rows.
20. **Counts before rows.** Any list over fifty opens on counts by type and country, then rows. Fifty rows a page.
21. **One shell per object.** Headline, status line, key facts, sections, Changes. New data fills the shape; no screen is designed per country.
22. **Everything keeps a change log.** Every object has a Changes tab: what, from, to, source, by code or by a person. Freshness is recomputed nightly from it. Code changes can be undone by a person.
23. **Silence has a reason.** Every scope shows coverage: accounts never searched, pages never read, suggestions waiting. "No signal" must be distinguishable from "nobody looked".
24. **Same words in every country.** Stage, tier, evidence, freshness, champion mean the same everywhere. Local words live inside facts and quotes, never in labels.
25. **Lists do work in bulk.** Assign, snooze, add to sequence, export on many rows at once, with one table component.
26. **Views belong to people.** My accounts, my countries, my saved views. Same app, different rows.

## Part 4 — Naming conventions

Use the names people already know from CRM and sales-intelligence software. Never invent a term when a standard one exists.

| Use | Not |
|---|---|
| Dashboard | Home, Today |
| Signals | Alerts, what changed |
| Accounts, Account record | Agencies, Kundli (Kundli is the dossier document, not the screen) |
| Contacts, Contact record | People, person page |
| Account status: In FlytForce (with detail: open deal, contacts only, deal lost), Has a dock, No dock yet | Monitored, Qualified, Active, rings, watched |
| Country (filter: “Showing: All countries”) | Territory, scope, country tree |
| Tasks, My tasks | Next steps, actions this week |
| Priority | Act this week |
| Primary contact, Trigger event, Talking points, Next event, Missing data (account Overview) | Who to contact, Why reach out now, What to say, Where to meet, Gaps to verify (owner-approved 19 Nov 2026) |
| Insight (AI line), Description (signal), Review queue | Why it matters, What happened, Waiting for you |
| 1 criterion missing, Would qualify (Leads, § 2b) | One step away, Candidates |
| Warm introduction(s), Champion, Verification, Strong match / Possible match | Way in, Who knows them, Who leads, Second reader / Second reviewer, Match 77% |
| Accounts attending, Target accounts (attending), Participation type, Event summary | Agencies there, Who to meet, How will we take part?, Why go |
| Activity (tab) | Timeline |
| Procurement (tab), sections: Purchase history, Procurement rules: <country>, Approvers, Buying window, Related records, Missing data | Buying, Money, question-style headings |
| Sources (tab) | Evidence |
| History (tab) | Changes, change log |
| Reports: Territory coverage, Data quality, Research tasks, Event results | Data health, is the silence real |
| Playbooks | Talk tracks |
| Records: Tenders, Permissions, Funding | Official paper trail |
| Settings: Automation and AI | Rules |
| Related accounts | Connections |

Page structure is also standard: page header (title, one-line context, actions on the right), then filter bar, then summary tiles or a summary table, then the records table with select-all, bulk actions and pagination. Record pages: header, status line, key fields, tabs, related lists.

## Part 5 — Information architecture (binding for every screen)

**Shell.** Left sidebar (territory switcher at top; groups; Settings and user at bottom) + top bar (breadcrumb, search and Ask, notifications) + content. No top navigation bar.

**Sidebar.**
- Work: Dashboard, Signals, Tasks
- CRM: Accounts, Contacts, Events
- Market: Tenders, Permissions, Funding, Competitors, Dealers
- Enablement: Playbooks
- Research: Territories, Research tasks, Data quality
- Insights: Reports
- Footer: Settings

**Every page is one of five templates.**
1. List page: page header (name, one-line summary, primary action) → saved views + filters + search → up to 4 summary tiles → table (select, bulk actions, sort, 50 rows a page). Row click opens a preview drawer; the name opens the record.
2. Record page: record header (name, type and territory, owner, actions) → status line → 4 key fields → tabs (Overview first, History last) → tab content + related lists on the right.
3. Dashboard: header with territory and refresh time → 4 KPIs → widgets of at most 5 rows, each linking to its list.
4. Report: header (period, territory, export) → filters → bar or line chart → the data table behind it.
5. Drawer: title, status line, key fields, primary action, "Open full record". No tabs.

**Record tabs.** Account: Overview, Contacts, Activity, Procurement, Sources, History. Contact: Overview, Activity, History. Event: Overview, Programme (speakers, moderators), Exhibitors, Attendees, Meetings, Outcome. Tender, Competitor, Dealer: Overview, then Accounts or History. Territory: Overview, Procurement rules, Flight rules, Market, Sources.

**The AI layer must be visible on every working page.** Signals and Dashboard rows carry an AI Insight line; task rows say when a draft is ready; account lists show an AI-worded next step; upcoming events carry an AI event summary; record Overviews open with an AI summary and the trigger event; Ask sits in the top bar and the sidebar and answers with a short AI paragraph plus database rows. AI text is always marked "AI", and numbers and rows never come from the AI.

**Simplicity checks.** Cards hold Dashboard tiles, charts and widgets (one level, no card in a card); tables are hairline rows inside one card. Prefer a one-sentence summary to stat tiles. One "Filter" control, not a row of chips. No bulk-action bar until rows are selected. Record headers: name, context line, status line, then key fields.

**SCUBA tier on Accounts.** A SCUBA tier column (Tier 1–3 with the score underneath, or "Not scored"), a SCUBA tier filter, Tier quick views, and default sort by tier then score. Tier and score are computed by code from verified records, never by the AI. A tier change is a signal.

**Contact status words:** Champion (spoke in favour of drones in public and can influence buying), Decision maker (can influence buying, no pro-drone statement found yet), Drone advocate (spoke in favour, no say in buying), Not relevant. Explain these with a ? help icon on the column header and a collapsed "What the champion statuses mean" under the table.

**Explaining columns:** never a legend block above a table. Put a small ? icon with a tooltip on any column header that needs it, and one collapsed "How to read this table" below the table.

**Filters on list pages:** a row of "Quick views" (pills with counts, plain words) and below it labelled dropdowns (Country, Agency type, Dock stage, Owner) plus Search and Clear. Never a lone "Filter" link.

**Never:** two pages for one list (use saved views); a page title that is a sentence; filters as tabs; a drawer with tabs.

## Part 6 — The app (current scope; overrides the Part 5 sitemap)

Sidebar: Home, Ask, Leads, Accounts, Contacts, Events, Outreach; Settings at the bottom (Research sources, AI agent).

**Home** gathers everything: the week's headline ("3 things to do this week") and a one-line status; the Ask box with suggested jobs; Priority items (description, AI insight, source, one action); Kundlis (ready, changed since, generating); a By country table (accounts, signals, Kundlis, review backlog); and a side column for the Review queue (AI suggestions), Upcoming editions with champions flagged, Tenders, and Gaps. Every block links to its full page.

**Account record ≠ Kundli.** Two different things:
- **Account record**: the live page for one agency. Header + status line, then a Kundli bar, then tabs: Overview, Contacts, Activity, Procurement, Sources, History. Overview opens with four fields from the brief: Primary contact / Trigger event / Talking points / Next event, the timeline diagram (gaps dashed), champions with contact details and next event, and Missing data.
- **Kundli**: a dossier the agent generates on demand from a button on the account (Generate Kundli, Regenerate). It has a web view (contents on the left, 9 sections: executive summary, internal history, organisation deep dive, budget and investment signals, ownership and signal sources, account status and expansion, people to contact, strategic assessment, country presence; each section notes its PDF pages) and a 19–30 page PDF. It records when it was generated and from how many records, and says when records changed since. While generating, show the agent's steps, budget used, and what it found so far; the user can leave the page.

Leads lists qualified accounts; Accounts lists every monitored agency with a Kundli column (Ready, date / Generate).

**Missing data and per-country rules.** Every section on a record shows where its data comes from with a small status: Found in records, From the country profile, Partly known, Not found yet. A section with no data shows an empty state that says what is missing and offers "Ask Researcher" (or "Research this country"); it is never hidden and never filled with a guess. A Missing data section lists everything unknown for the record. Rules that depend on the country (procurement bands, flight rules, permissions) are pulled from that country's profile, labelled with the country and the date checked, and change automatically when the account's country differs. If the profile has no rules yet, say so. If which rule set applies depends on an unknown fact (e.g. central vs sub-central buyer in the UK), show the likeliest set and flag the check.

**Leads board.** Leads has two views, List and Board (a toggle, not two pages). Board columns track our progress, not the dock stage or the FlytForce deal stage: Researching → Ready to contact → In outreach → Replied or meeting booked → Handed to sales, plus Not now off to the side. Cards move automatically (contact found, added to lemlist, reply synced, deal created in FlytForce); anyone, including the agent when it takes a qualifying action, can also move a card, and every move goes to the account History with a reason. After Handed to sales, FlytForce is the source of truth; the card shows its deal stage read-only. Event attendance is a tag on the card, not a column.

**Outreach runs through lemlist.** The app does not send email. Outreach is an app-level page that tracks people in outreach across all accounts. On an account, "Add to outreach" picks the lemlist campaign for the agency type and fills personal fields (why_now, first_line, one_pager_link, next_event) from the account, which the user approves. lemlist sends, follows up and tracks; opens, replies and bounces sync back to the Outreach page and the account History. Sequence steps and sending days live in lemlist, not in the app.

**Research sources are hierarchical, shown as one tree table.** Fixed columns at every level (Name, Type, Schedule, Next run, Status, Action); connector lines (├ └ │) and a chevron show depth: Europe › (Europe sources group, each country) › country jobs › job sources; level rows have a light fill; the action is always in the last column (Add source on levels, Run now on jobs, Edit on sources). Page-wide actions (Add source, New job, Pause all research) sit in the page header; shared defaults in a small table below. Settings › Research sources is one expandable hierarchy: Europe (its sources for every country) › each country › its scheduled jobs › the sources each job checks (own and "from Europe"), plus a "Switched off" group. Each level shows counts in its header; closed countries still show their sources in one line. An account is researched with its country's sources plus all Europe sources; a country can switch an inherited source off for itself only. Each source has: name, type, what it watches for (in the source's language), schedule (daily / weekly / monthly / by hand / off), access notes (blocked, needs a key, slow, publisher reservation needing a decision), last check, on/off. Each country shows its research schedule as a Scheduled jobs table (job, what it covers, runs, next run, last run, on/off, Run now): e.g. daily, weekly, monthly checks, full re-research every 90 days, manual-check reminders. One line under it holds shared rules: active hours, budget per run, findings go to review, pause all. Never describe schedules in prose. Add source is a form: name, address, level, type, watch-for words, applies to (all accounts / agency types / one account), schedule (inherit or custom with start and end dates), trust level, notify. New findings always go to review first. The account Sources tab says which sources it is researched with and links to Settings.

**Outreach has three tabs.** Campaigns (lemlist connection, campaign table with status Draft / Ready / Running / Paused / Stopped and the action for that status in the last column: Finish setup, Start, Pause, Resume, Stop; New campaign is a 4-step wizard with a stepper (Audience, Playbook, Schedule, Review and launch). Split of responsibility: the playbook owns what is sent (steps, waits, emails, attachments); the campaign owns who receives it and when (audience, sending days and hours, sender, start). Step 2 picks a playbook from cards, with one marked Recommended for this audience and a Preview link; the campaign never edits content and a Campaign summary panel on the right; Audience shows the contacts added, each with its sending state (e.g. skipped: needs an email). A playbook is a reusable email sequence; a campaign sends one playbook to a list of contacts on a schedule; say this in one line on the Campaigns and Playbooks tabs; people in campaigns). Playbooks (a standard sequence editor: steps list on the left with Wait steps between, the selected email in the middle with Subject, Body, Insert variable and Attachment, and a live preview for a real contact on the right; talking points for calls are a collapsed section; every save is a new version, with a choice to switch running campaigns at their next email or keep the version they started with; version history). Resources (one-pagers and case studies; upload a new version; campaigns set to always-latest use it from their next email; version history). Variables appear as blue chips with plain names (First name, Opening line, Trigger event), never as code or double braces.

**Ask is an agent, not a search box.** A frontier model with tools over the whole database (accounts, contacts, events, records, Kundlis, territory profiles, saved pages), web search and page saving within daily limits, and the team's skill files (Kundli writer, champion check, review rules, country research, procurement rules, outreach playbook, field definitions). The Ask page shows: the conversation; each answer's tool steps (collapsible, with counts); the AI answer first, then database rows, then "I can do next" actions; numbered citations to accepted records in a side panel; any record change as a proposal waiting for approval. The agent may draft, create tasks and save views; it never accepts facts, sends messages or deletes. Agent settings holds the model, system prompt, skills, tools with access levels and limits, and a run log.

**Events are series with editions.** A series (organiser, cadence, typical month) has many editions (year, date, place, programme, exhibitors, our contacts present, outcome). The Events page shows upcoming editions first, then the series list. A series page lists its editions and the contacts who come back across them. An edition page has previous/next edition links. Counts like "events attended" count editions.

Tenders, permissions, funding, competitors, dealers and territory rules are timeline entries or Agency context, never pages. Sparse leads keep the same layout and show gaps plainly. 

## Review checklist (run before every ship)

- [ ] Within one glance, is it clear where to look first? (12)
- [ ] Does the first view answer: okay? main number? status? what needs attention? (13)
- [ ] Can people go broad → specific at their own pace; is "more" obvious? (3)
- [ ] Do cards show counts instead of long lists? (14)
- [ ] On full-data screens, are common views a tap away? (15)
- [ ] Is only actionable data live, the rest still with an update time? (16)
- [ ] Is every field in the field contract with the right owner? (2)
- [ ] Is all AI text marked, and the evidence line separate from it? (6)
- [ ] Does the layout stay the same whatever the AI writes? (1)
- [ ] Any box inside a box? Any ALL-CAPS label? Any "A · B · C" chain? Remove.
- [ ] Is the accent used for one thing only?
- [ ] Would this screen still work with 10,000 accounts and 45 countries? If rows are unbounded, add counts first and a cap. (19, 20)
- [ ] Are all names from the Part 4 table? Does the page follow the standard page or record structure?
- [ ] Is this one of the Part 6 pages? Can someone scan an account Overview and know who, why, how and where in ten seconds? Is the Kundli kept as a generated document, not a page tab?
- [ ] Which of the five templates is this page? Does it sit in the sidebar where Part 5 says?
- [ ] Remove one more element. Does the screen still work? Then leave it out.
