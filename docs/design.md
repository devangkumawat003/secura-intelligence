# Secura Marketing Intelligence — design system

## 0. V7 kit (owner decision 18, 10 Nov 2026) — current

**This section is the design system.** Blade was removed in V7-11 (11 Nov 2026); sections 1–7 below are kept as history only (their words and page patterns still inform screens, their Blade mechanics no longer apply).

**Sources of truth, in order:** the `secura-intelligence-ui` skill (`.claude/skills/secura-intelligence-ui/`, incl. `references/field-contract.md`), the V7 design canvas (artifact 9Cf9mCJMfSvg4np9oebbKz, 59 boards + V7_ReviewAccount), then [v7-build-plan.md](./v7-build-plan.md).

**Where it lives:** `src/shared/kit/` — React 19 server-friendly components, CSS Modules, one token file. `"use client"` only for small interactive leaves (filters, modal, drawer, toast). Gallery at `/settings/kit` (dev only).

> **Owner decision 26 (19 Nov 2026): the Secura design system from the Secura website replaces the values below.** Paper `#F5F4EE` ground and sidebar with a hairline between them, white 6px cards with `#DCDBD1` lines and no shadows, ink `#0E1A13`, lime `#A3E635` primary button (night label), lime-deep `#3F6212` for Priority text and focus, Instrument Sans + JetBrains Mono capitals (buttons, tabs, table headers, labels, tags), square buttons and controls, tabs and quick views as joined square boxes (selected one filled night dark green, never lime), object colours from the website's pin palette, forest-to-lime series ramp. No background grid. Values: `src/shared/kit/tokens.css`; rules: the `secura-intelligence-ui` skill. The table below is the V7 history.

| Token | Value |
| --- | --- |
| Font | Public Sans (`next/font/google`), weights 400 / 500 / 600; tabular numbers in tables and counts |
| Text sizes | headline 40/44, section 20/28, body 15/22, small 13/18 (max three sizes besides the headline per screen) |
| Spacing | 8-pt scale |
| Canvas / ground / surface | `#ECECEA` (frame and sidebar) / `#FBFBFA` (content panel) / `#FFFFFF` (cards) |
| Ink / muted | `#1A1D21` / `#5E646E` |
| Hairline / fill | `#E6E6E3` / `#F1F1EE` |
| Act (amber) | `#B45309` — only Priority and the one primary button per screen |
| AI | `#3B5BA9` — the AI mark and AI-written text |
| Brand | `--brand #1E3A5F` (Secura navy) — brand mark, active tab |
| Object colours (17 Nov 2026) | `--c-<object>` ink + `--c-<object>-soft` tint for dashboard, signals, ask, leads, accounts, contacts, events, markets, outreach, review, settings. Used on the object's sidebar icon, card icon tile, KPI number and wash, charts and `Tag tone` |
| Evidence / freshness dots | `DotWord`: Verified and Fresh green, Likely blue, Ageing ochre, Stale and Sources disagree red, Single weak source grey |
| Ordered series | `--seq-1` … `--seq-5` navy-to-light-blue ramp (`INK_TINTS` in the kit), the tile map |
| Radius | controls 10px, cards 14px, content panel 20px |
| Shadow | `--shadow-card` on cards, `--shadow-active` on the active nav item and segmented control, `--shadow-panel` on the content panel |
| Soft tints | `--ok-soft`, `--warn-soft`, `--danger-soft` — count badges and change chips only |

**Rules (from the skill):**
- Controls at least 44px; visible focus; contrast AA.
- **Card UI (12 Nov 2026, signed off with colour 17 Nov 2026):** the frame is a grey canvas with the sidebar on it; the page sits in one rounded content panel. Dashboard tiles, charts and widgets are white `Card`s (14px radius, hairline + soft shadow) in a `CardGrid`. One level only: never a card inside a card. List and record pages keep hairline rows and sections inside the panel; a table may sit in a `Card flush`.
- Sidebar: a 20px line icon per top-level item (`src/shared/shell/icons.tsx`, no icon library), the active item is a white rounded item with `--shadow-active`, sub-menus hang off a guide line (`children` in `nav-v7.ts`), counts are `CountBadge`s (warn tone = waiting on a person). Icons only in the sidebar and card titles.
- KPIs are `StatCard`s (label, 32px number, note). A `ChangeChip` (↑/↓ %) shows only when the earlier value is known; never an invented delta.
- Charts: `BarChart` (vertical, SVG) and `BarList` (horizontal) take their card's object colour (`--tone`, from the icon in the card title; navy when none), the newest bar in full colour, earlier bars at 45%; each carries a hidden data table.
- **A card takes the colour of the icon in its title.** Give every Dashboard and widget card an object icon. Never pick a colour by hand in a page; pass `tone` or an icon and let the kit colour it. No raw hex outside `tokens.css`.
- Quick views are a segmented control (grey track, white selected item).
- **Tabs are the same segmented control (owner, 17 Nov 2026):** record tabs (Account, Contact, Edition, Country), page tabs (Markets, Outreach, Settings, Reports) and toggles (Leads List / Board) are separate tabs on a grey track with the selected tab white, as on Add page. No underlined tab bars anywhere.
- **Every table sits in a card (owner, 17 Nov 2026):** a `DataTable` draws its own card (`title`, `icon`, `action` give it a title row); a `Section` that holds a table becomes that table's card, its heading the card's title row; a hand-built `<table>` goes inside `TableCard`. Inside a `Card` the table runs flush. No bare tables on the content panel.
- **On/off is a switch (owner, 17 Nov 2026):** every on/off control (AI agents, AI switches, jobs) is the kit `Switch` (track, knob, and the word On or Off), never a "Switch on / Switch off" text button.
- Pills only for the AI mark, Priority and the role tag; badges, change chips and `Tag tone` (object colour: signal type, contact status, item kind) are the only other tinted marks.
- Empty data says so plainly: "Not found yet", "No rows match these filters."
- **List pages:** Quick views (chips with counts) → labelled filters (Country, Agency type, Dock stage, Owner) + Search + Clear. Filters live in the URL. 50 rows a page; "How to read this table" collapsible; `?` header tooltips.
- **Record pages:** header → status line → 4 key fields → tabs (Overview first, History last) → right rail.
- **Evidence words:** Verified / Likely / Single weak source / Sources disagree, plus "Set by hand by X on date".
- **AI text:** always marked AI, cites accepted facts, shows "Not written yet" when absent; numbers and rows never come from AI.
- **Standard labels only (owner, 19 Nov 2026; remediation plan Phase 5 item 6; table `docs/research/logs/remediation-2026-11-19/label-replacements.md`).** Every label names its product or practice. Approved replacements, never bring the old words back:
  - Account Overview: **Primary contact**, **Trigger event**, **Talking points**, **Next event**, **Missing data** (were Who to contact, Why reach out now, What to say, Where to meet, Gaps to verify / Still to find). Sources tab: **Data sources** (Researched with). History tab: **Field history** and **Audit log** (Computed changes, History), column **Field** (What changed).
  - Leads / Dashboard: **1 criterion missing**, **Would qualify** (One step away, Candidates), **Insight** (Why it matters), **Description** (What happened / What changed), **Review queue** (Waiting for you), **Priority** (Priority: act this week), **Research: Find champion**.
  - Signals types: **Sources disagree** (Check needed), **Stage change** (Stage moved), **Job change** (People).
  - Events: **Event summary** / **Summary** (Why go), **Accounts attending** (Agencies there, Agencies last time), **Target accounts attending** (Our accounts last time, Target accounts expected), **Contacts attending**, **Quote** (What they showed), **Participation**, **Participation type** (How will we take part?), **Target accounts** (Who to meet).
  - Contacts and people: **Next event**, **Warm introduction(s)** (Way in, Warm path, Who knows them), **AI suggestion** (Proposed by AI); review question **Champion** and **Date** (Who leads, When); **Verification**, **Flagged by verification**, **Found by verification** (Second reader / Second reviewer).
  - Markets: **Approvers** (Who decides), **Next step** / **Implications** (What it means for us), **Eligible buyers** (Who can buy), **Suppliers** (Holders), **Brands** (What the sources say); "Also used" has no heading.
  - Outreach: **Trigger event** (the Why now variable; key `why_now` unchanged), **Audience** (Fits), **Version used** (Campaigns get). Settings › Add source: **Keywords**, column **Type** (Lane).
  - Technical text: name matches read **Strong match / Possible match / Weak match** (`matchStrength`, never a %), History values go through `accounts/rules/history-words.ts`, no bare score under a tier, no env var names, shell commands, ids or JSON on screen (JSON only under "Technical details"). Forms ask for a name or a web address, never an id.
  - Kept on purpose (owner, 19 Nov 2026): the 30 Oct form questions ("Who published this?", "What is this?" …), the Leads board columns, and "Money".

**Components (V7-1 first set):** Button, Pill, Tabs, PageHeader, StatusLine, KeyFields, Section, RightRail, Breadcrumb, QuickViews, FilterBar, DataTable, Drawer, Modal, ChoiceModal, Toast, EvidenceLine, Timeline, QuoteBlock, AiText. Added when first needed: Stepper (V7-8), KanbanBoard (V7-4), TileMap + StackedBar (V7-5, per the dataviz skill), TreeTable (V7-7). Card UI (12 Nov 2026): Card, CardGrid, StatCard, ChangeChip, CountBadge, BarChart, BarList.

---

# History: the Blade design system (removed in V7-11)

**System:** [Razorpay Blade](https://github.com/razorpay/blade) (`@razorpay/blade`, docs: https://blade.razorpay.com). Decided 29 Oct 2026.
**Theme:** dark only. **Brand colour:** `#A3E635` (Secura lime), via `createTheme({ brandColor })`.
**Where it lives:** `src/shared/ui/blade-root.tsx` (provider, theme, SSR style registry). Shared primitives are in `src/shared/ui/*` and module views in `src/modules/<m>/ui/*`.

## 1. Setup facts (read before writing UI)

| Fact | Consequence |
| --- | --- |
| Blade runs on **styled-components v5** and ships **no `"use client"`** markers | Import Blade **only in files that start with `"use client"`**. Pages and layouts stay Server Components that fetch data and pass plain props to client views |
| SSR styles come from a `ServerStyleSheet` registry + `compiler.styledComponents` | Don't remove either, or pages flash unstyled |
| `SideNavLink`/`Link` with `as` pass the target as **`to`** (React Router style) and `href: undefined` | Use the `NextNavLink` adapter in `app-shell.tsx`. Never pass `next/link` directly as `as` |
| Blade `Link` sizes its text to `width: max-content` (centred), so long link text never wraps and spills out of cards | A global override in `blade-root.tsx` (`GlobalStyle`, targets `[data-blade-component="link"] .content-container`) lets links wrap, left-aligned. Don't wrap links per call site. **Re-check after any Blade upgrade** |
| Blade declares React Native libraries as required peers | `.npmrc` sets `legacy-peer-deps=true`. Install web peers explicitly |
| No Tailwind | Layout with Blade `Box` (`display`, `gap`, `padding`, responsive objects). Only the reset lives in `globals.css` |
| Fonts | `@razorpay/blade/fonts.css`: Inter (text) and TASA Orbiter (headings) |
| Known noise | `motion() is deprecated` console warning comes from Blade's bundled code. Ignore it |
| Button colour rules (runtime error if broken) | `tertiary` takes only `primary` / `white` / `transparent`. For a destructive action use `variant="secondary" color="negative"`, usually on the confirm step, not the opener |

## 2. Brand and colour rules

- **Lime is the primary action colour.** One `variant="primary"` button per area. Everything else is `secondary` or `tertiary`. Blade puts **black text on lime** automatically. Never put white text on lime.
- Generated palette (dark): primary bg `hsl(83 78% 55%)`, hover `hsl(83 78% 50%)`, links/active `hsl(83 91% 62%)`, subtle fill `hsla(83 78% 55% / 0.09)`.
- Always use Blade tokens (`surface.text.gray.muted`, `feedback.text.positive.intense`, …), never raw hex. The only exceptions are the brand constant in `blade-root.tsx` and the pre-hydration background in `globals.css`.
- Colour is never the only signal. Every badge has a text label, and AI origin also shows an icon.

### Semantic mapping (same meaning everywhere)

| Secura meaning | Blade colour | Example |
| --- | --- | --- |
| Confirmed · succeeded · accepted · active | `positive` | Confidence badge, job status |
| Likely · informational | `information` | Confidence badge |
| Unverified · draft · none · inactive | `neutral` | Confidence badge, brief status |
| Contradicted · failed · destructive · validation error | `negative` | Confidence badge, job failed, Disqualify |
| Disputed · stale · over budget · needs re-check · auto-paused | `notice` | Flags next to a label |
| Brand / selected / role | `primary` (lime) | Role badge, active filter |
| **Written by AI** | `neutral` badge + `SparklesIcon` + text "AI" | Origin marker (FR-AIC-6) |

## 3. What Blade already gives us (use as-is)

Blade covers the standard states (default, hover, active/pressed, focus-visible, disabled, loading; validation `error`/`success` + help text) for:

**Inputs:** Button, ButtonGroup, Link, TextInput, TextArea, PasswordInput, Dropdown + SelectInput / AutoComplete (search, multi-select, "no results"), Checkbox (indeterminate), Radio, Switch, DatePicker (single and range), TimePicker, FileUpload (drag-over, uploading, error), CounterInput, SegmentedControl, QuickFilters, ChipGroup.
**Display:** Table (sorting, row selection with bulk bar, sticky header, pagination, density, loading, footer, toolbar), Card, Badge, Tag, Counter, Indicator, Avatar/AvatarGroup, Amount (tabular numbers), InfoGroup (label/value), List, Divider, Accordion, Collapsible, Tooltip, Popover, Charts (Line, Area, Bar, Donut, **Sankey**).
**Feedback and overlays:** Alert, Toast, Modal, Drawer, BottomSheet, Skeleton, Spinner, ProgressBar, EmptyState, AnnouncementBanner, SpotlightPopoverTour.
**Navigation:** SideNav (count suffix, collapse, mobile drawer), TopNav, Tabs (with counters), Breadcrumb, Pagination, StepGroup.

## 4. Gaps: states and components Blade does not have

These are what a dashboard and CRM like Secura needs beyond Blade. Each is **composed from Blade primitives** (no new styling system) and built in the phase that first needs it.

### 4.1 Missing component *states* on existing Blade components
| Blade component | Missing state Secura needs | How we build it | Phase |
| --- | --- | --- | --- |
| Badge | **Manual override** marker (a computed value overridden by a person) | Badge + small "manual" Tag + tooltip with who/when/why | P5 |
| Badge | **Stale** and **disputed** qualifiers on top of a confidence label | Second `notice` Badge, or an Indicator dot + tooltip | P5 |
| Switch | **Locked by environment** (env kill switch forces off) | `isDisabled` + lock icon + tooltip "forced off by SECURA_*" | P9 |
| Switch | **Auto-paused** (system turned it off, lead can resume) | `notice` Badge "auto-paused" + "Resume" button | P11 |
| Table row | **Proposal row states**: pending → editing → accepted / rejected (kept, greyed, with reason) | Row-level Badge + inline edit form + muted row style | P10 |
| Table | **"Queue cleared"** success empty state (different from "no results for filters") | EmptyState with positive copy; separate filtered-empty variant | P4 / P5 |
| Table | **Keyboard row focus + shortcuts** (`J/K`, `A` accept, `R` reject, `E` edit) | Roving tabindex + key handler + shortcut hint bar | P10 |
| Button | **Confirm-with-reason** (reject reason code, disqualify reason, create-despite-match reason) | Modal with required SelectInput/TextArea; submit disabled until filled | P4 / P7 / P10 |
| SelectInput / AutoComplete | **Candidate with similarity score** + "needs reason above 0.6" | ActionListItem with score Badge in `trailing`; a reason field appears when chosen | P4 |
| DatePicker | **Date precision** (day / month / year) for event dates | DatePicker + SegmentedControl for precision | P5 |
| Card | **Selected / linked** state when a card is the active record in a split view | Card `isSelected` (Blade supports) + lime border | P4 |

### 4.2 Missing *components* (Secura-specific, composed from Blade)
| Component | Purpose (PRD) | Built from | Phase |
| --- | --- | --- | --- |
| **ConfidenceBadge** | Confirmed / Likely / Unverified / Contradicted + disputed, stale and manual flags (9.2, NFR-11) | Badge + Tooltip ("why": tiers, origins, rule version) | P5 |
| **StageChip** | Intent → Pilot → Procurement → Deployed → Expanded → Ended; Likely shown dashed (9.3) | Tag / Badge + Tooltip | P5 |
| **OriginMarker** | Manual vs AI, accepted by whom (FR-AIC-6) | Badge + `SparklesIcon` + Tooltip | P5 |
| **QuoteHighlighter** | Highlights mentions/quotes in a saved page; states: AI-proposed, accepted, selected, hovered, contradicting, overlapping (FR-SIG-2, 10.5) | Custom `<mark>` spans using Blade tokens + Popover actions | P4 |
| **TextSelectionToolbar** | Select text in a saved page → "Mark as mention" / "Use as quote" (manual twin of AI, FR-AIC-1) | Popover anchored to selection + Buttons | P4 |
| **EvidenceCard** | Quote with prefix/suffix, source tier, origin root, stance, translation under the original (NFR-7) | Card + Badge + Link | P5 |
| **SourcesDisagree** | Supporting vs contradicting quotes side by side (FR-SIG-5) | Two-column Box of EvidenceCards + Alert | P5 |
| **SplitReviewLayout** | Saved page on the left, proposals/claims on the right, synced scroll to highlights | Box grid + sticky panels | P4 / P10 |
| **ResolveCandidateList** | Top-3 matches with scores, link / pick / create (FR-ACCT-9) | List/Card + Radio + Badge scores | P4 |
| **ScoreBreakdown** | 5 dimensions × 0–3, total /15, tier, rule version, override (9.7) | InfoGroup + ProgressBar + Badge | P6 |
| **BriefReadinessChecklist** | 5 questions + suppression + still-in-role; each ok / missing / blocked with reason (9.9, 9.10) | List with status icons + Alert | P7 |
| **Timeline** | Employment history, activity, audit trail (current vs past) | StepGroup (vertical) + Badges | P6 / P8 |
| **FunnelChart** | Universe → Dock confirmed → … → Pipeline entry (15.1) | Bar chart or Sankey + counts linking to lists | P8 / P12 |
| **KpiTile** | Count + delta + link (queue sizes, acceptance rate, yield, cost) | Card + Heading + Amount/Text + Badge delta | P8 / P11 |
| **RuleVersionTag** | "confidence v1" on every computed value (NFR-11, NFR-13) | Tag + Tooltip | P5 |
| **SwitchRow** | AI/collector switch with last change, actor, state (FR-AIC-5) | Switch + InfoGroup + Badge | P9 |
| **DiffView** | AI proposal vs the owner's edit (acceptance metrics, FR-SIG-8) | Two Text blocks with change marks | P10 |
| **QueueCounter in nav** | Review and Signals counts in the menu (7.2) | SideNavLink `titleSuffix={<Counter/>}` | P5 / P10 |

### 4.3 Icons (2 Nov 2026)

There is one icon family: **Blade icons only**. Don't add another library, and don't type glyphs (✓ ← →) into labels. **One meaning always has one icon.** Action buttons take theirs from `ACTION_ICONS` in `src/shared/ui/action-icons.ts`:

| Intent | Icon | Examples |
| --- | --- | --- |
| accept | Check | Accept, Approve, Yes same, Looks right, Add as proof |
| reject | Close | Reject, Dismiss, Decline, Not relevant |
| add | Plus | Add, Add event / person / email |
| edit | Edit | Edit, Change, Set by hand |
| save | Save | Save, Save draft |
| remove | Trash | Remove, Throw away |
| run | Play | Run, Run now, Process now |
| refresh | Refresh | Sync now, Re-check, Recalculate |
| undo | Rotate counter-clockwise | Undo, Back to draft, Bring it back |
| search | Search | Search, Find proof |
| upload / download | Upload / Download | Upload and check / a document |
| block / never / unblock | Slash / EyeOff / Unlock | Block, Never, Unblock |
| qualify / disqualify | Award / UserX | Leads |
| confirmChampion / dropChampion | UserCheck / UserMinus | Champions |
| markReady / archive | CheckCircle / Folder | Briefs |
| ai | Sparkles | Ask the researcher, Plan the research |
| review | ListChecks | Review (n), Show in To do |
| previous / next / expand / collapse / back | ChevronLeft / ChevronRight / ChevronDown / ChevronUp / ArrowLeft | Pagers, More details, Back |
| external | ExternalLink (on the **right**) | Every link that opens a new tab |

- **Leave these without an icon:** Cancel, Close, Clear filters, Clear all, and suggestion chips. This keeps the main action standing out.
- **Icon position:** icons go on the left. Next and new-tab links put theirs on the right. An icon next to text is decoration. An icon-only button always has an `accessibilityLabel`.
- **Menu:** every item has an icon and a label, and no two items share an icon (`ICONS` in `app-shell.tsx`).
- **Status badges:**
  - Proven: CheckCircle
  - Probably true: Check
  - Not proven yet: HelpCircle
  - Sources disagree or A weaker source disagrees: AlertTriangle
  - Set by hand: Lock
  - Origin: Sparkles for AI, User for a person
- **Empty states:** every `EmptyState` gets `asset={<EmptyStateIcon icon={…} />}`, using:
  - CheckCircle when everything is done
  - Search when nothing matches a search or filter
  - otherwise the icon of what would be listed
- **Not used:** inline muted "nothing yet" lines, Alerts (Blade draws their icon), stage chips and card headers.

## 5. Page patterns

- **List page:** PageHeader (title, description, one primary action) → QuickFilters/filters → Table (paged ≤ 1,000 rows; loading skeleton; empty vs filtered-empty; error with retry).
- **Record page:** Breadcrumb → header with key badges (stage, confidence, tier) → Tabs (Overview, Evidence, People, Activity, Audit) → side panel for next action and owner.
- **Review page:** SplitReviewLayout + keyboard shortcuts + sticky bulk bar.
- **Forms:** server action + `useActionState`; Blade validation states for field errors; primary button `isLoading` while pending; Toast on success; Alert for page-level failure.
- **Loading and navigation feedback (owner, 19 Nov 2026: "the data comes but the UI doesn't feel stuck").** Every section folder and record folder has a `loading.tsx` that renders the kit `PageSkeleton` (list or record), so a move to another page shows its frame at once (prefetched in production). A tab, quick view, pager or filter keeps the route, so no `loading.tsx` runs: every link in the kit's Tabs, QuickViews, Pager, Breadcrumb and the sidebar carries `<LinkPending />` (`useLinkStatus`), and client controls that navigate in a transition call `useReportPending(isPending)`. While anything is pending the shell shows a 2px lime bar above the content and dims the old content to 0.6 (both after 150 ms; static under reduced motion). New navigating links in kit components: add `<LinkPending />` inside the `<Link>`. Sections inside a page still stream in their own `<Suspense>`.

## 6. Organisation reference: Dock Radar (Voyager)

The owner asked (29 Oct 2026) that Secura pages **look and are organised like Dock Radar / Voyager** (`~/Git/dock-radar`, routes under `/voyager`, frame in `src/components/crm/Shell.tsx`), because the team already knows it. We copy the *organisation*, not the data model or Voyager's hand-written CSS: everything is rebuilt in Blade.

### 6.1 Sidebar (Voyager: grouped, eyebrow headings, badge only on queues)
| Group (eyebrow) | Items | Badge |
| --- | --- | --- |
| — | Home *(dashboard, P12)* | — |
| Today's work | Review, Signals, Resolve | queue counts (P4/P5/P10) |
| Records | Accounts, Champions, Leads, Briefs | — |
| Discovery | Sources | — |
| Footer | Settings, sign out | — |

The top bar holds a breadcrumb ("← Back · View · context") like Voyager's `.vtop`. A ⌘K search arrives in P12.

### 6.2 Account page `/accounts/[id]` (Voyager `companies/[id]`: masthead + tiles + chips + two-column section cards, **no tabs**)
```
← All accounts                                                    [⋯ actions]
AGENCY · PORTUGAL · NATIONAL POLICE                                     (eyebrow)
Guarda Regional do Tejo                                                    (H1)
grt.pt · part of Ministério da Administração Interna · aliases: GRT, Tagus Regional Guard
[Stage: Pilot][Confidence][Tier 1 · 12/15][Champions 2][Lead: Qualified][Last claim 14d][Owner]  (key-figure tiles)
[Pilot · since May 2026][DJI Dock ✓ Confirmed][Owner: Rohan | No owner ⚠]   (standing strip)
⚠ Sources disagree (2)  → side-by-side quotes                                 (rifts)
+---------------------------------+  +-----------------------------------+
| Next action & owner             |  | DFR profile & score breakdown     |
| Champions & people (by role)    |  | Claims & evidence (signals)       |
| Lead & briefs                   |  | Activity timeline                 |
| Events & communities            |  | Kundali highlights                |
| Relationships (parent, SI, DSP) |  | Notes · audit trail               |
+---------------------------------+  +-----------------------------------+
```
- The ⋯ menu holds Add claim, Add person, Mark copy, Merge, Set owner and Override tier (approver+). Each opens a Blade Modal.
- Section cards follow the Voyager frame: a title, an ⓘ "about" line, actions on the right, and skeleton, error-with-retry and empty states. They collapse to one column under ~1100px.

### 6.3 Leads board `/leads` (Voyager Deals board `/voyager/board`)
```
Pipeline · DFR · EU            Leads                               48 agencies
[applied chips]  [Region v][Agency type v][Tier v][Owner v][search][Card shows v]
|Candidates 12 |Qualified 9 |Contacted 6 |Interested 3 |Meeting 2 |Pipeline entry 1|
|Rule 9.12 met |Owner said  |Emailed     |Genuine reply|Held      |In CRM          |
|+------------+|            |            |             |          |                |
||GRT [T1]    ||  …         |            |             |          |                |
||DJI Dock 2×3||            |            |             |          |                |
||Cmdr M.Costa||            |            |             |          |                |
||rohan · 14d ||            |            |             |          |                |
|+N more →     |   Exited: |Disqualified|                                          |
```
- Columns follow FR-LOOP-5: **Candidates** (rule 9.12 met, not yet qualified), then Qualified, Contacted, Interested, Meeting and Pipeline entry, with a separate "Exited" row for Disqualified. Each column head shows a stage-colour top border, a count linking to the filtered list, and a caption.
- A card shows the agency name with a tier chip, the dock evidence (vendor, model, count), the approachable champion, the owner, days in stage (warm after 30d, hot after 90d) and the country.
- **Difference from Voyager:** progress after Qualified moves **only from activity** (FR-LOOP-5), so you can't drag a card forward. The only drags are Candidate → Qualified (qualify) and any → Disqualified, which opens a reason modal.
- Clicking a card opens a QuickView Drawer (facts, dock claim, champion, recent activity, "Open account →"). A Board / Table toggle is available.

### 6.4 Accounts list `/accounts` (Voyager Companies classic)
```
Universe · DFR · All regions
Accounts 1,214                                          [Show as: Table | Board by stage]
[☆ saved views: Tier 1 EU | No champion yet | Stale stages]
[search][Region v][Country v][Agency type v][Stage v][Confidence v][Tier v][Owner v][+Filter][Export]
[bulk bar when selected: Set owner · Add to watchlist · Clear]
+ 1–100 of 1,214 · Ordered by tier ----------------------------------------------+
|[] Account | Type | Country | Stage (+conf.) | Tier/Score | Champions | Last claim | Owner | In stage |
+--------------------------------------------------------------------------------+
                      ← Previous   page 1 of 13   Next →
```
- Clicking a row navigates to the account page (no drawer). Lists are paged at 100 per page. Density can be toggled.

### 6.5 Shared patterns borrowed
- **Page header:** a small uppercase eyebrow ("Universe · DFR"), an H1 with a muted count, and actions on the right.
- **Above every list,** in this order: a saved-views chip row, applied-filter chips, then a filter bar.
- **Feedback** is inline (Alert) wherever a Toast is not needed.
- **Section cards** always have loading, error and empty states.

## 6b. UX audit, 1 Nov 2026

The owner's end-to-end test found the app hard to use (data not interconnected, To do overwhelming, no visible origin of findings). The audit, the target model ("AI finds, you confirm"), the per-screen verdicts, the cases catalogue and the ranked roadmap are in [design/ux-audit-2026-11.md](./design/ux-audit-2026-11.md). Nothing from it is built yet; the owner picks packages from its section 7.

## 7. Words on screen and the To do flow (owner decision, 30 Oct 2026)

The owner found Review / Resolve / Signals confusing: database words, no clear order, too many decisions. Fix:
- **One "To do" inbox** (`/todo`) replaces the three menu items: ① **Read new pages** → ② **Match names** → ③ **Check facts**. One card per item, one sentence, 1–3 big buttons, the card leaves when done, menu badge updates at once. Old routes redirect (`/review` → `#read`, `/resolve` → `#match`, `/signals` → `#check`).
- **Menu:** Today → To do · Records → Accounts, Champions, Leads, Briefs · Library → Saved pages · Discovery → Sources · Settings.
- **Saving a page asks one question:** "Who published this?" (The agency itself / News or trade press / Blog, vendor or forum).
- **Selecting text asks one question:** "What is this?" (An organisation / A person / An event / A fact). A fact is entered with a guided form, and an existing same fact is offered first ("Add this as proof").
- **Merging** only exists for the same fact entered twice. Different kinds of facts are never combined, and the screen says so.

| Code / docs | On screen |
| --- | --- |
| claim / evidence / quote | fact / proof |
| supports / contradicts | agrees / disagrees |
| mention / resolve | name / match |
| triage / override | follow-up / set by hand |
| Confirmed / Likely / Unverified / Contradicted | Proven / Probably true / Not proven yet / Sources disagree |
| disputed | a weaker source disagrees |
| Primary / Strong / Weak | Agency's own source / Trusted press / Weak source |
| Intent / Pilot / Procurement / Deployed / Expanded / Ended | Thinking about it / Testing (pilot) / Buying / Using it / Expanding / Stopped |
| snapshot / origin / derivation | saved text / original page / copy · translation · summary |

Source of truth: `src/shared/ui/words.ts` (labels) and `@/modules/claims` `factSentence` / `proofExplanation` (sentences). Rule numbers, FR ids, phase names, hashes and raw scores never appear on screen.

### 7.1 "Done in place" confirmations (30 Oct 2026)
When you finish a card in a list (To do: Looks right ✓, Not relevant, Yes same, Add as new…), the **card itself turns into a short green confirmation** that names what happened ("Matched "GRT" to Guarda Regional do Tejo."), stays **3.5 s**, then fades (160 ms) and collapses (200 ms) so the list closes up. Hovering or focusing it pauses the countdown; ✕ closes it at once; with reduced motion it simply disappears after the wait; screen readers hear it once (`role="status"`). No message at the top of the list.
Use `useDoneItems` + `DoneCard` from `src/shared/ui/done-card.tsx` for every card list; messages live in `DONE_WORDS` (`src/shared/ui/words.ts`). (Guidance: ui-ux-pro-max success-feedback, toast-dismiss 3–5 s, exit-faster-than-enter, reduced-motion, contextual live status.)

### 7.1b People and warm-path words (30 Oct 2026)
- Levels: Agency head · Command staff · Unit lead · Operator · Civilian staff (`LEVEL_WORDS`); source "From the country's rank list" / "Guessed from the job title" / "Set by hand".
- Champion statuses: Possible champion · In touch · Champion · No longer a champion (`CHAMPION_STATUS_WORDS`). The per-person view of accepted facts is the **Champion profile**.
- Buying roles use **sales names** (owner, 30 Oct 2026, MEDDICC-style): Internal advocate · Coach · Influencer · Economic buyer · End user (`BUYING_ROLE_WORDS`). Every Buying role field (card line, selects, table header, filter) has a **?** (`FieldHelp` in `src/shared/ui/field-help.tsx`, hover/focus/click) listing all five with their meaning (`BUYING_ROLE_HELP`). "Internal advocate" is the PRD's "Champion" buying role, renamed so it never clashes with the Champion status. Reuse `FieldHelp` / `LabelWithHelp` for any field whose choices need explaining.
- Warm paths (P6c): **Warm path available** (a person can introduce us), **Nearby customer** (a peer agency to mention, nobody to introduce), the card is **Ways in**, buttons **Use as way in** / **Not useful**. (History: "Way in" / "Ways in" are retired; the word is **Warm introduction**, 19 Nov 2026, § 0.)

### 7.1c Sources that are not web pages (30 Oct 2026)
- "Add a page" asks **What are you adding?** A web page · Pasted text · Our team's note. Add event asks **Where is the event from?** Already saved · A web page · Pasted text · Our team saw it.
- Instead of a link, these sources show **Pasted text · from Event app agenda** / **Our team's note · written by X** / **Uploaded file** (`CAPTURE_WORDS`, `internalSourceLabel`).

### 7.2 Logo (30 Oct 2026)
- **Logo** = the Secura wordmark (lime "secura" + red dot, dark-mode artwork) with **"Intelligence"** under it, sized to the 56px header bar in the sidebar (wordmark 88px wide; the block shares the header's bottom divider): `<BrandLogo />` in `src/shared/ui/brand-logo.tsx` (sizes small / medium / large). Used top-left in the sidebar (links to To do), in the mobile top bar, and on the sign-in card. The top bar no longer shows the product name.
- **Assets** in `public/brand/`: `secura-wordmark.webp` (wordmark only, 480×119, 2×) and `secura-logo-dark.webp` (full logo incl. "by flytbase"). Sources: owner-supplied `secura-logo-dark.webp` / `secura-logo-on-light.webp`.
- **App icon:** `src/app/icon.png` (512) and `apple-icon.png` (180): the lime "s" with the red dot on the app's dark background, rounded square. Next serves them automatically; the default favicon was removed.
