# UX audit: from "do it yourself" to "the AI finds, you confirm"

**Date:** 1 Nov 2026. **Status:** audit and proposal, nothing built yet. **Owner decisions taken for this audit:** the AI reads every new page automatically; Home is centred on suggestions per account; the report comes first and the owner picks what to build.
**Method:** four code traces of every screen and of the matching, merge, duplicate and conflict paths; the ui-ux-pro-max checklist (accessibility, feedback, progressive disclosure, navigation, forms, empty states, undo) applied per screen; the existing design system (`docs/design.md`: Blade, dark, lime) kept as is.

---

## 1. Diagnosis in one paragraph

Three things make the app feel like "10,000 different things":

1. **The AI's work and the page are never shown together.** "Read with AI" answers with one line of text. Pending AI findings are never drawn on the saved page. No link anywhere opens a page at the words a fact came from: every `/pages/[id]` link is bare and the page route reads no parameters (`src/modules/evidence/ui/pages/panels.tsx`; `src/modules/accounts/server/review.ts` line 186; `src/modules/claims/ui/claim/evidence.tsx` line 76). On the account page the quote under a fact opens the live external site, not the saved copy (`src/modules/accounts/ui/account-view.tsx`, the `PageTitleLink` without `href`).
2. **There are two roads to a fact and the UI leads with the long one.** By hand: open page, select the agency name, "What is this?", save, "Match now" (which leaves the page for the whole queue), come back, select the sentence, "A fact", kind, organisation, fields, date, save, then "Looks right" in Check facts: 14 to 18 clicks. The one-click road (the agency review screen, Accept per finding) is hidden behind a count on "Agencies with changes".
3. **Too many queues, cards and engine words.** To do has seven sections and about twenty verbs; the account page has twelve cards and about twenty-five actions; Settings has eight unordered cards. Screens say SCUBA, Tier, Kundli, playbook, lane, index, gold set, judge, word sort, DFR profile, universe, second reader, Came back, news lane, Appendix A, `v_champion_profile`, "P1 migration". The AI origin is worded four ways (From AI, Suggested by AI, Source AI, AI hint) and is missing from most screens.

The data to fix all three already exists. The gaps are wiring and words.

---

## 2. The target model: "AI finds, you confirm"

Seven principles. Every screen below is judged against them.

1. **Suggestions, not pages.** The unit of work is an *AI suggestion*: one proposed answer (dock, stage, money, who leads, date) with its words, its page, the second reader's verdict and the checks that passed. A person never sees "unread pages" as work. A page with no findings is listed on the agency, not in the inbox.
2. **Every value shows where it came from, and the proof is one click away.** One origin marker with one wording everywhere: **Source AI** · **Import** · **Manual**, plus "accepted by X". Clicking the proof opens the saved page scrolled to the highlighted words.
3. **Confidence is the list of checks that passed**, in words: *Words are on the page · Value is inside the words · Date has a year · Second reader agrees · Trusted press · Two independent sources.* The badge (Proven, Probably true) is the summary; the list is one hover away.
4. **One home, one number.** Home lists agencies with suggestions pending review, the most lead-relevant first. The menu badge is the number of agencies, not answers.
5. **The page viewer shows proof; it is not a data-entry form.** The default right panel is "AI suggestions for this source", each finding highlighted in the text. Selecting text to manual entry stays as the manual twin, below.
6. **Every number is a link; every name is a link.** "N answers proposed" goes to those answers. "Turned into facts 9" goes to the nine facts. A champion's name goes to the person.
7. **Engine words stay in Settings and Research.** Playbook, lane, cadence, judge, prompt version, eval never appear on Home, agencies, leads or briefs.


### 2b. Vocabulary: standard terms only

The first draft of this audit coined labels ("could change a lead", "what we know", "why now", "found by", "doubted by the second reader"). That was a mistake: it continued the app's habit of inventing plain-English words instead of using the ones people already know from CRMs, review tools and reference managers. Every label in this report now comes from a named convention. Where the owner chose a word on 30 Oct 2026 that differs from the standard, the row says so and recommends the standard.

| Concept | Label to use | Convention it comes from | Replaces |
| --- | --- | --- | --- |
| The organisation record | **Account** (with **child accounts**, **parent account**) | Salesforce, HubSpot, Pipedrive | Agency, unit, parent body |
| The person record | **Contact**; a confirmed advocate is a **Champion** | Salesforce / HubSpot (Contact); MEDDIC (Champion) | People |
| Champion statuses | **Identified → Engaged → Confirmed → Lost** | MEDDIC / sales methodology | Possible champion, In touch, Champion, No longer a champion |
| A saved page or document | **Source** (library: **Sources**) | Zotero, Notion, Perplexity, journalism | Saved page |
| Source trust level | **Primary source / Secondary source / Low-quality source** | Journalism and academic sourcing | Agency's own source / Trusted press / Weak source |
| Something the AI proposes | **AI suggestion**, status **Pending review / Approved / Rejected** | Salesforce Einstein and HubSpot AI ("suggestions"), GitHub suggested changes, approval workflows | Finding, answer, proposal; Accept |
| Where a value came from | **Source: AI / Import / Manual** | Salesforce field history and HubSpot property source ("AI", "Import", "Manual entry") | Found by AI, Imported, Added by a person |
| The work queue | **Inbox** (menu), **Review** (per account) | Gmail / Jira / HubSpot inbox; moderation and data-quality "review queue" | To do, Home, Findings screen |
| Whether a suggestion makes the account a lead | **Qualification** column: **Would qualify / 1 criterion missing** | MEDDIC / BANT "qualification criteria"; Salesforce lead status (Open → Qualified) | Could change a lead, Could become a lead |
| Lead states | **Lead status: Not qualified / Qualified / Disqualified** | Salesforce and HubSpot "Lead status" | Ready to qualify, Almost there |
| Automated checks on a suggestion | **Validation** (passed 5/5; **Failed validation**) | Data-quality and form validation | Checks that passed, Refused by the checks |
| The second model's doubt | **Flagged by verification** | Content moderation and QA ("flagged for review") | Doubted by the second reader, Second reader agrees |
| Confidence of a fact | **Verified / Likely / Unverified / Conflicting** | Fact-checking, Wikidata, the PRD's own Confirmed / Likely / Unverified / Contradicted | Proven / Probably true / Not proven yet / Sources disagree (owner's 30 Oct words) |
| Programme stage | **Evaluating / Pilot / Procurement / Deployed / Expanding / Churned** | Customer lifecycle and procurement vocabulary | Thinking about it / Testing / Buying / Using it / Expanding / Stopped (owner's 30 Oct words) |
| Unmatched names | **Match review** (records: **Unmatched**) | Data-integration match review (Informatica, Talend, Salesforce duplicate rules) | Match names, Names the AI could not match |
| Two records for one thing | **Potential duplicates → Merge** | Salesforce "Potential duplicates", HubSpot "Manage duplicates" | Possible duplicates, Combine |
| Pages that failed to process | **Processing errors** | Import and ETL tools | Pages the AI could not read |
| Facts on a record | **Facts** (section) with **View in source** | Evidence and citation tools ("view source", "cite") | What we know, see the words |
| Timing and intent | **Buying signals** | 6sense, ZoomInfo, Bombora ("intent / buying signals") | Why now |
| Who can introduce us | **Warm introductions** | LinkedIn Sales Navigator, Affinity ("warm intro", relationship strength) | Ways in |
| Exclusion from outreach | **Do not contact** (list: **Suppression list**) | Salesforce / HubSpot "Do Not Contact", email marketing suppression lists | Never email |
| Watching an account for news | **News alerts** (Alerts on / Alerts off) — done 1 Nov 2026 | Google Alerts, Mention, Meltwater | Watch, Agency watch |
| Keep a page but hide it from the queue | **Save for later** — done 1 Nov 2026 | Pocket, Slack, Gmail ("save for later") | Watch, Watching |
| Tier 3 meaning | **Not a lead yet** — done 1 Nov 2026 | Lead status vocabulary | Watch list |
| AI quality page (P11a, 2 Nov 2026) | **Monitoring**; **Approval rate** by **prompt version** / **fact type** / **source**; **Reviewed · Approved · Rejected**, **Top rejection reason**; **Alerts** with **Resolve**; **Paused (approval rate below threshold)**; **Test-set score** (**Precision, Recall, Quotes found, Overstated stages, Invented dates**); **Automatic checks: Passed / Failed**; **Mark trial reviewed** | LangSmith / Datadog Monitoring and Alerts; PagerDuty Resolve; ML evaluation metrics; PRD 10.7 test set | Quality, acceptance |
| Ranked accounts (P11b, owner decision 14) | **Priority accounts**; **Priority: High / Medium / Low**; **Buying signals**; **Qualification: Would qualify / N criteria missing**; **Next best action** (Write the Champion Brief · Qualify · Bid/No-Bid decision · Review suggestions · Verify contact · Research: Find dock evidence · Research: Find who leads) | ABM priority accounts; Salesforce / HubSpot Priority picklist; 6sense / ZoomInfo buying signals; MEDDIC qualification; Salesforce Einstein Next Best Action; Shipley Bid/No-Bid | Why now, Act now / This week / Watch |
| Events (P9e, owner decision 15) | **Events**, **Event**, **Edition**, **Attendees**, **Speaker / Panelist / Attendee / Exhibitor / Organizer**, account roles **Exhibitor / Presenter / Delegation / Sponsor**; status **Expected / Confirmed / Past / Cancelled**; columns **Champions (Tier 1) · Leads · Customers · Target accounts attending · People**; **Add next edition (expected)**, **Set dates**, **Add account**; tab **Communities** (**Members**) | Cvent / Bizzabo / HubSpot Marketing Events; ABM target-account attendance (Demandbase, Terminus); PRD FR-EVT-5 statuses | Events to target, Who you can meet there |
| Waivers (P9d) | **Waivers**; **Certificate of Waiver**, **Waiver number**, **Operator**, **Regulations waived** (14 CFR Part 107 section titles, e.g. "Operation over human beings"), **Issued**, **Expiration date**; **Expiration date: next 90 days**; **Technologies mentioned**; **Unmatched operators**; **View certificate**; **Add as fact**; connector **FAA Part 107 waivers** | FAA certificate wording and 14 CFR Part 107 titles; Salesforce relative dates; § 2b technographics, match review, warm introductions | Cleared to fly, renewal window |
| Reports and admin (P12) | **Reports**: **Weekly output · Claim quality · AI and collectors** (PRD 15.2 names); **Yield**; Settings › **Audit log** (Who · Record · Field · Change · Reason), **Jobs**, **Rule versions** (Live) | PRD 15.2; Salesforce / GitHub "Audit log"; Vercel / GitHub Actions "Jobs"; FR-LOOP-3 | — |
| Out-of-date records (P11b) | **Stale records**; lead row **Flagged** with the reason | CRM data hygiene ("stale"); § 2b Flagged | Re-check |
| Origin filter on lists (P11a) | **Source: All sources / AI / Import / Manual** | § 2b "Source: AI / Import / Manual" (Salesforce field history, HubSpot property source) | — |
| A name on an account's pages that differs from the record | **Same agency, link it** (moves its AI suggestions and keeps the spelling as an alias) — done 1 Nov 2026 | Data-integration match review | (none: suggestions were on hold, out of sight) |
| Hand-made additions | **Manual entry** | CRM data-entry convention | Add by hand |
| Research by the assistant | **Research run**, **Research**; the choice is the **Research goal**; Kundli stays (owner, 1 Nov 2026) | Common | playbook, "N answers proposed" |
| A fact that is out of date | **Stale** | CRM data hygiene | (same) |
| Tender notice lifecycle (P9c, 2 Nov 2026) | **Planning / Open / Closed / Awarded / Cancelled**; date view **Closing date: next 14 days** | OCDS stages (planning); TED / eForms notice types (prior information notice, contract award notice); UK Find a Tender statuses and "Closing date"; Salesforce relative date "Next 14 days" | Early notice, Closing soon, Shape the spec |
| Tender fields | **Buyer**, **Closing date**, **Published**, **Awarded supplier**, **Contract end**, **View notice** | Find a Tender, OCDS (`buyer`, `contractPeriod`) | Winning supplier, Deadline, Notice on the register |
| Products a notice names | **Technologies mentioned** | ZoomInfo / HG Insights technographics | Dock named in the notice, Names a dock |
| Tender KPIs | **Bid/No-Bid pending**, **Planning notices**, **Unmatched buyers**, **Added this week**, **Awarded suppliers (last 12 months)** | Shipley; OCDS; § 2b Match review; Find a Tender | Needs a bid decision, Buyers not in your accounts, Who wins |
| Where a tender row came from | **Source: Integration** (data source) / **Source: AI** | HubSpot property source; § 2b | Register data, From page text |
| Notice with no drone words | **Low relevance** | Search relevance scoring | Hidden: no drone words |
| Bid stages | **Bid/No-Bid pending → Bid / No bid → Proposal → Submitted → Closed won / Closed lost / Withdrawn**; buttons name the target stage | Shipley Bid/No-Bid; Salesforce opportunity stages and Path | Preparing, We bid, Start preparing, Won, Lost |
| Bid fields and analysis | **Owner, Bidder, Partner, Clarification deadline, Submission deadline, Bid amount, Files, Closed lost reason / No-bid reason, Win rate, Win/loss, Loss reasons, Open bids** | Salesforce (Amount, Files, Closed Lost Reason, Open opportunities); procurement (clarification deadline); win/loss analysis | Who bids, Questions deadline, Our bid value, Bid documents, In progress, Results |
| No-bid / loss reasons | **Poor fit, Requirements not met, Insufficient time, Price, Partner declined, Other** | Shipley no-bid criteria; Salesforce Closed Lost Reason | Not a fit, No DJI option, Not enough time |
| Where tender notices come from (Settings) | **Data sources**, **Connector** (Find a Tender (UK), TED (EU), OCDS API, RSS / Atom), **Publisher, API endpoint, Notice URL template, Source ID, Keywords, Sync frequency, Sync now, Last sync failed**, **Terms of use: Reviewed / Not reviewed**, **Mark as reviewed** | Airbyte / Fivetran connectors; OCDS `publisher`; compliance review | Registers, Kind of source, Authority or portal, Release package address, Run every, Run now, Check terms |
| Open notices closing within 14 days (Tenders board column) | **Act now** | Owner's word (2 Nov 2026), from Dock Radar's Tender Radar board; keep the owner's word | Open · Closing date: next 14 days |
| A blocked thing that reappears | **Came back** | Owner's word (30 Oct); the closest standard is "Reappeared"; keep the owner's word | — |

Words that already follow a convention stay: Lead, Brief, Owner, Next step, Due date, Stage, Score, Tier, Import, Settings, Blocked, Tenders, Notices, Bids.

---

## 3. Screen by screen

Each block: what it shows now, what is wrong, what it should be, a mockup where the layout changes, the files, the size (S = hours, M = a day, L = two to four days).

### 3.1 Menu and shell

**Now.** Today › To do; Records › Accounts, Champions, Leads, Briefs; Library › Saved pages, Blocked; Discovery › Research; Settings. One badge on To do that adds five queues (answers + unread + names + facts + came back), so the number is large and not actionable. Research has no icon (the icon map is keyed `/sources`). The To do description promises "read → match → check", which the page does not show first.

**Should be.**

```
TODAY        Home ●12          (12 = agencies with suggestions pending review)
RECORDS      Agencies · People · Leads · Briefs
LIBRARY      Saved pages · Blocked
ENGINE       Research · Settings
```

Breadcrumb with a true back target (an account, a fact, a feed), not always "To do". Focus moves to the main region after navigation.
**Files:** `src/shared/ui/nav.ts`, `src/shared/ui/app-shell.tsx`, `nav_counts` (migration). **Size:** S.

### 3.2 Home (today "To do")

**Now.** Header, an "Add a page" form with four radio types at the top, "Agencies with changes" (counts only), "New agencies", "Unassigned pages", "Came back", then "All items" collapsed, inside which ① Read new pages ② Match names ③ Check facts are collapsed again. About twenty verbs on one screen. "Agencies with changes" hides that these are AI findings; the Check facts card shows no quote, page or agency, so "Looks right ✓" is asked blind; the feed hint "while looking for X" is plain text.

**Should be.** One table of agencies with suggestions pending review, three small strips for the only machine work a person must do, and "Add a page" as a button that opens a drawer.

```
INBOX                                                  [+ Add source]
12 accounts have suggestions pending review · 3 would qualify

Account                 Suggestions        Qualification  Source          Pending   
─────────────────────────────────────────────────────────────────────────────────────
Politiet (NO)  Tier 1   dock 2 · stage 1   Would qualify  Monitoring · AI      2 days   [Review 3]
Polizei Hamburg (DE)    who leads 2        —              Import          1 day    [Review 2]
Tagus Regional Guard    money 1 · date 1   —              Research run       4 h      [Review 2]
…

▸ Match review (4)                      ▸ Processing errors (2)                ▸ Came back (1)
▸ Potential duplicates (1)              ▸ 5 accounts hidden: in FlytForce · Show
```

- Sorted by: would qualify → Tier → age. One button per row. A row disappears when its findings are decided.
- "Match review" is the pending-name card: *Probably Politiet (92% alike) · 4 findings · Yes, same / It's new / Not relevant.* The findings are parked under the name, not thrown away (see case B3).
- "Processing errors": the reason (cookie wall, JavaScript, PDF, AI paused) and *Try again* / *Paste the text instead*.
- A banner when the AI is paused: "The AI is paused: monthly budget used. 14 pages wait." with a link to Settings › Automation.
- Empty state: "Nothing waiting. The AI reads new pages as they arrive; feeds run on their cadence." with the last run time.

**Files:** `src/modules/todo/ui/{todo-view,panel,steps}.tsx`, `src/modules/todo/server/queries.ts`, `src/modules/evidence/ui/todo/*`, `src/modules/evidence/ui/pages/paste-url-card.tsx`. **Size:** L.

### 3.3 Review screen (today "agency review", `/accounts/[id]/review`)

**Now.** The shortest path in the app: one click per finding, Accept all agreed, Effect on the score, Where sources disagree, What is still missing. But the page link carries no anchor, "Match the person first" sends you to the whole Match names queue, and the words are a copy, not the live page. Verdict words are engine words ("Second reader agrees", "Not supported", "flag").

**Should be.** A split screen: findings on the left, the saved page on the right, scrolled and highlighted to the selected finding.

```
← Politiet                      Review · 3 pending                      [Accept all agreed (2)]

┌─ Docks ──────────────────────────────┐  ┌─ politiet.no · Politiet tar i bruk droner … ────┐
│ ● 1 DJI Dock 3 at Bergen             │  │ … Politiet har tatt i bruk DJI Dock 3 som er den │
│   Source: AI · Monitoring: Politiet      │  │ ▌konkrete plattformen for første respons i      │
│   Validation: words on page ✓ value in   │  │ ▌Bergen politidistrikt. Dronene vil …            │
│   words ✓ agency's own site ✓        │  │                                                  │
│   second reader agrees ✓             │  │ (the highlighted words scroll into view;         │
│   [Accept] [Edit] [Reject]           │  │  other findings on this page are tinted lighter) │
├─ Stage ───────────────────────────────┤  │                                                  │
│ ○ Using it (deployed) · 22 Jun 2026   │  │                                                  │
│   Flagged by verification:       │  │                                                  │
│   "the words say 'skal ta i bruk'"    │  └──────────────────────────────────────────────────┘
│   [Accept] [Edit] [Reject]            │   Source type: Secondary ▾  · Open original · Other pages (2)
├─ Who leads ───────────────────────────┤
│ ○ Jørgen Lunde Rogne · leder for …    │
│   Person not matched: [Jørgen Lunde   │
│   Rogne ▾ 2 close matches] [New]      │
└───────────────────────────────────────┘
 Effect on the score: Tier 2 → Tier 1 if you accept these.   Where sources disagree (0)
```

- Keyboard: J/K move, A accept, R reject, E edit. Accepting scrolls to the next finding.
- "Found on 2 pages" groups identical findings into one card with two highlights (case D1).
- Person matching happens inline (candidates in a popover), never a queue jump (case C2).
- Verdict words: **Second reader agrees** / **Flagged by verification: <reason>** / **Source the second reader**. Flagged findings are collapsed under "Flagged (n)" with *Reject all flagged*.
- "Failed validation (n)" lists what the AI proposed that failed a check, with the reason, so the person sees the system working (case E3).

**Files:** `src/modules/accounts/ui/review/*`, `src/modules/accounts/server/review.ts` (add `quote_start`, `quote_end`, `ai_run_id` to `ANSWER_COLUMNS`), `src/modules/accounts/server/review-actions.ts` (keep the offsets on accept), the page viewer as an embeddable component. **Size:** L.

### 3.4 Saved page viewer (`/pages/[id]`)

**Now.** Masthead (back to To do, title, tier, Open the original, Read with AI, Block), the text on the left, "Names on this page" and "Facts from this page" on the right. No link to the agency the page is about. Pending AI findings are not shown. "Read with AI" returns a line of text and nothing on the page changes. "Match now" leaves the page. Selecting text is the first thing the page invites.

**Should be.**

```
← Politiet (account)                    SOURCE · Secondary source · added by Monitoring: Politiet, 31 Oct
Politiet tar i bruk droner som første respons                          [Open original] [Block site] [⋯]
AI read this page on 31 Oct: 3 findings (2 accepted, 1 waiting) · 1 failed validation

┌─ The page ──────────────────────────────────┐  ┌─ AI suggestions ───────────────────┐
│ … har tatt i bruk ▌DJI Dock 3▐ som er …      │  │ ● DJI Dock 3 at Bergen · approved → fact    │
│ … ▌Jørgen Lunde Rogne▐, leder for …          │  │ ○ Using it · 22 Jun 2026 · pending [Review] │
│                                              │  │ ○ J. L. Rogne leads · pending [Review]      │
│ (names: dotted · facts: solid · findings:    │  │ ✕ "4 drones" as a dock count · failed validation:     │
│  tinted; click a card to scroll here)        │  │   value not in the words                    │
│                                              │  ├─ Names on this page (3) ───────────────────┤
│                                              │  ├─ Manual entry ──────────────────────────────┤
│                                              │  │ Select text in the page to add a name or a │
│                                              │  │ fact the AI missed.                        │
└──────────────────────────────────────────────┘  └─────────────────────────────────────────────┘
```

- URL contract: `?answer=<id>` (a finding), `?evidence=<id>` (a proof), `?s=&e=` (offsets) open the page scrolled to the words; the range is checked against the saved text and falls back to `checkQuote` when the text moved.
- Three highlight layers with their own Blade tokens: names (dotted underline), proof (solid underline), AI findings (tinted background); a selected one gets the lime outline.
- "Read with AI" (kept, for a re-read) updates the right panel in place and highlights.

**Files:** `src/modules/evidence/ui/pages/{page-view,panels,segments}.tsx`, `src/modules/evidence/server/pages/queries.ts` (new `listPageFindings(itemId)` on `research_answer_item_idx`), `src/modules/extraction/ui/read-with-ai-button.tsx`. **Size:** L (the URL contract and scroll alone: S).

### 3.5 Account page

**Now.** Masthead (Review (N), Block), six key figures, a standing strip, a disagreement band, then twelve cards: Facts, Relationships, Score, Warm introductions, Lead, Account Brief, Do not contact, Research, Watch, DFR profile, People, Activity. About twenty-five actions. No list of pages about this agency; fact quotes open the live site; "N answers proposed" has no link; the Kundli is raw markdown; cited pages are unnamed "saved page" links.

**Should be.**

```
← Accounts                                                                      [⋯ Block · Merge · Set owner]
AGENCY · NORWAY · NATIONAL POLICE
Politiet (Norwegian Police Service)   politiet.no · child accounts: Oslo politidistrikt, Bergen …
[Using it · since 22 Jun 2026] [Verified DJI dock] [Tier 1 · 12/15 ?] [2 champions] [Lead status: Qualified-ready] [Owner: Bhimrao]

▶ 3 suggestions pending review                                                       [Review]

┌─ Facts ─────────────────────────────┐ ┌─ Buying signals ──────────────────────────────────┐
│ ● Politiet has 1 DJI Dock 3 at Bergen       │ │ Score   Tier 1 · 12/15 · suggested from   │
│   Proven · AI · approved by Devang  │ │         facts (Authority set by hand)   ▸ │
│   politiet.no, 22 Jun 2026  → View in source │ │ Lead    Ready to qualify: DJI dock + J.L.  │
│ ● Politiet is using drones (22 Jun 2026)    │ │         Rogne (job checked 3 Oct)       ▸ │
│   Verified · Manual                │ │ Brief   none yet                        ▸ │
│ ○ Tender: inntil 300 millioner kroner       │ │ Warm intro Anna worked at Bremen Police    ▸ │
│   Likely · Import · 1 source       │ │ Do not contact  none           ▸ │
│ ⚠ Sources disagree on the dock count (2 vs 3)│ └────────────────────────────────────────────┘
├─ People ───────────────────────────────────┤ ┌─ Research ─────────────────────────────────┐
│ Jørgen Lunde Rogne · leder for droneprogram│ │ Monitoring on · every 3 days · last run 31 Oct   │
│ Champion: Identified · role verified 3 Oct       │ │ Sources for Politiet (6) · all processed      │
│ …                                           │ │ Last research run: 7 steps, 1 page saved ▸ │
└─────────────────────────────────────────────┘ │ Kundli v2 (rendered) · 4 pages cited        │
                                                │ [Run research ▾ playbook]                   │
                                                └────────────────────────────────────────────┘
```

- Four cards instead of twelve. "Buying signals" rows are one line each and open on click (Score breakdown, Qualify, Brief, Warm introductions, Do not contact).
- Every fact line: origin marker, confidence, the page and date, "see the words" → the highlight.
- "Pages about Politiet" lists every saved page linked to the agency with who saved it (person / feed / agent) and whether the AI read it.
- Units and the parent are links; a dock proven on the parent shows "via Politiet" on the unit.

**Files:** `src/modules/accounts/ui/{panels,account-view}.tsx`, the cards it composes (`scuba-card`, `WaysInPanel`, `AccountLeadCard`, `AccountBriefCard`, `SuppressionCard`, `ResearchCard`, `WatchCard`). **Size:** L.

### 3.6 Fact page (`/claims/[id]`)

**Now.** The sentence, confidence, "When", Edit, "What would make this proven", Proof in Agrees / Disagrees columns, Follow-up, and a "More" accordion with "Technical details" (claim type, program, claim key, rule version). Proof links open the page at the top. "Find more proof" goes to all saved pages. The person is plain text.

**Should be.** Proof cards link to the highlighted words. "Find more proof" opens saved pages filtered to this agency, with "Ask the assistant to look" (the research agent with the matching playbook). "Technical details" becomes "Checks" in words. The person is a link. "Combine with the same fact entered twice" stays.
**Files:** `src/modules/claims/ui/claim/*`, `src/modules/claims/server/read/claim-page.ts`. **Size:** M.

### 3.7 Agencies list (`/accounts`)

**Now.** "Universe · DFR", "Read-only in this phase", a column named "Claims", "Tier 1 · 12/15" with no explanation, no sort, no lead / champion / brief / findings columns.

**Should be.** Agency · Country · Stage (with origin) · Score (? help: "SCUBA: Scale, Clarity, Urgency, Budget, Authority, 0–3 each") · Champions · Lead · Pending review · Last page · Owner. Sortable. Saved views (Tier 1 EU, No champion yet, Pending review). Plain header: "Agencies".
**Files:** `src/modules/accounts/ui/accounts-list-view.tsx`, `src/modules/accounts/server/queries.ts` (`v_dfr_account_profile` gains lead and findings counts). **Size:** M.

### 3.8 People and champions

**Now.** The person page shows the same facts three times (Facts about this person, Champion profile, Events and communities) with no explanation; "Technical details" shows `v_champion_profile` and `kundali.*`; no link to the leads or briefs the person is on; the champions list shows levels without their source.

**Should be.** One "Facts about this person" list with origin and proof links; the Champion profile is that list grouped (role, statements, past work, team, network), with a one-line explanation; "Leads and briefs" card; the level chip carries its source in lists too; a person alias is learned when a spelling is matched (case C2).
**Files:** `src/modules/people/server/person/panels.tsx`, `src/modules/champions/ui/champion-profile-view.tsx`, `src/modules/champions/ui/champions-list-view.tsx`. **Size:** M.

### 3.9 Leads

**Now.** Champions and the dock sentence are dead text although their ids are in the data; "Marketing intelligence", "suppression", "Pipeline entry" wording; "Almost there" names the missing part without a way to fix it.

**Should be.** Champion → person, dock sentence → fact → highlight; "Almost there" rows end with the next step as a button: *Check the job* (person), *Find a dock page* (research), *Score the agency* (score card). Plain words: "Not approachable: do not contact (customer)".
**Files:** `src/modules/leads/ui/leads-view.tsx`, `src/modules/leads/server/queries.ts`. **Size:** S.

### 3.10 Briefs

**Now.** Pre-filled text and a person's edits look the same; cited facts are invisible; "The lead" links to `/leads`; the due date is typed; the pack is raw markdown; "Appendix A", "frozen".

**Should be.** Each pre-filled line carries a fact chip (click → highlight) and a different tint until edited; a DatePicker; the pack rendered; "The lead" opens the lead row; words: "This brief is locked to the facts it cites; it says Stale if one changes."
**Files:** `src/modules/briefs/ui/briefs-view.tsx`, `src/modules/briefs/rules/prefill.ts` (return per-line citations). **Size:** M.

### 3.11 Research

**Now.** Engine vocabulary (lane, index, gold set, judge, word sort, cadence, playbook); one long metadata line per feed; counts that do not link; switches duplicated with Settings › AI; an alert that quotes an internal decision; run steps say "saved page" with no title.

**Should be.** Plain names: "News about agencies", "Tender notices (EU register)", "Agency websites". Each count links: pages → the pages, "turned into facts 9" → the facts, "N answers proposed" → the Review screen. One Switches place (Settings › Automation) linked from here. Run steps name the page titles. The news-lane alert says only: "News feeds are off until the owner switches them on."
**Files:** `src/modules/collectors/ui/*`, `src/shared/ui/words.ts`. **Size:** M.

### 3.12 Settings

**Now.** Eight unordered cards (You, Team, Rank lists, Scores, Import agencies, Import research, AI, CRM sync); "Role in token", "Custom Access Token hook", "P1 migration"; eval metrics on screen; AI runs list counts but never the dropped rows.

**Should be.** Five groups: **You** · **Team** · **Automation** (every switch: AI steps, feeds, CRM sync, each with who changed it and when, plus budgets and usage) · **AI quality** (prompts, eval, runs with their refused rows and reasons) · **Data** (imports, rank lists, scores, CRM). Imports get a back link and a menu entry under Data.
**Files:** `src/app/(app)/settings/page.tsx`, `src/modules/admin/ui/settings-views.tsx`, `src/modules/extraction/ui/ai-settings-view.tsx`, `src/modules/crm/ui/sync-settings-view.tsx`. **Size:** M.

**Done (2 Nov 2026).** A Settings section with a Blade vertical-tabs sub-navigation, one page per item: Account › Profile · Workspace › Members · Data › Imports, Data sources, Scoring, Rank lists · AI › AI features, Logs, Prompts · Integrations › CRM. Labels follow GitHub / Linear / HubSpot / OpenAI settings conventions (`SETTINGS_WORDS`, `AI_FEATURE_WORDS`): Extraction, Verification, Relevance scoring, Usage & limits, Failed validation, Exclude from leads, Recalculate scores, Recalculate warm introductions. Technical values (provider URL, models) sit under "Technical details"; the token role shows only as a warning when it differs.

### 3.13 Saved pages, Blocked, Imports

- **Saved pages:** add who saved it (person / feed / agent), the agencies it is about, and the AI read status ("read, 3 findings" / "not read: cookie wall"). **S.**
- **Blocked:** "Came back n times" links to the pages; one explainer card: *Three ways something is kept out: Block / Never (names, sites, people), Do not contact (suppression: customers, opt-outs), Hidden because it is in a CRM (lists only).* **S.**
- **Imports:** in the menu under Settings › Data, with a back link; the format card hides field names behind "Technical details". **S.**

---

## 4. The live highlight (the feature asked for)

**What exists.** A finding stores its words and offsets (`research_answer.words`, `quote_start`, `quote_end`, `source_item_id`); the offsets come from `checkQuote` on the full saved text, so they are exact. Proof stores the quote with 30 characters before and after (`claim_evidence.quote`, `quote_prefix`, `quote_suffix`); a date stores its words (`claim.date_quote`). Names store the text and context (`mention.raw_text`, `text_prefix`, `text_suffix`). The viewer already splits the text into spans with `data-start` offsets and scrolls to a name on request.

**What is missing, and the smallest change for each.**

| Gap | Where | Change | Size |
| --- | --- | --- | --- |
| The page route reads no parameters | `src/modules/evidence/ui/pages/panels.tsx` | Accept `?answer=`, `?evidence=`, `?s=&e=`; load the words; check `text.slice(s, e)` equals them, else `checkQuote`; pass a `focus` range to the viewer; scroll on mount | S |
| Review drops the offsets | `src/modules/accounts/server/review.ts` lines 50–74, 186 | Add `quote_start`, `quote_end`, `ai_run_id` to the select; build the page link as `/pages/<id>?answer=<id>` | S |
| Accepting a finding throws the location away | `src/modules/accounts/server/review-actions.ts` line 93 | Fill the prefix and suffix from the snapshot at the finding's offsets (30 characters each) so the proof is found again even when the quote repeats | S |
| Proof spans carry no id | `src/modules/evidence/ui/pages/page-view.tsx` | Add `data-quotes` on proof spans; scroll like `selectMention` | S |
| No "AI suggestions for this source" | `src/modules/evidence/server/pages/queries.ts` | New read on `research_answer` by `source_item_id` (any status), plus the latest reader and second-reader runs with their refused rows | M |
| Fact page and account card links do not highlight | `src/modules/claims/ui/claim/evidence.tsx` line 76, `src/modules/accounts/ui/account-view.tsx` ~390 | `/pages/<id>?evidence=<id>`; give the account card an `href` to the saved page | S |
| Three highlight layers | `src/modules/evidence/ui/pages/segments.ts` | Names dotted, proof solid, findings tinted, selected outlined; Blade tokens only | S |

Together these are R1 below: one to two days, and the single biggest trust gain.

---

## 5. Automation that makes "AI first" true

- **Read every new page at once.** After `add_source_item` in the paste path, the import, the feeds and the agent, call the reader for that page (in the request for a pasted page, with a spinner "The AI is reading this page"; in the runner for feeds, where the page is already in hand). Today nothing reads a page until `POST /api/jobs/extract` runs, and nothing schedules it.
- **Schedule the jobs.** One hourly trigger for `/api/jobs/feeds`, `/api/jobs/extract` and nightly `/api/jobs/crm-sync` (Railway cron or pg_cron with pg_net). Today the repo has no schedule.
- **Unread must mean "nobody has seen the findings".** Today a page the AI read drops out of Unread because the AI's own name marks count as "read". Count only person-made marks, or use the findings state.
- **Noise pages stay out of the reader queue** (`v_ai_reader_queue` does not exclude them today).
- **The menu badge counts agencies waiting** (`nav_counts` gains `agencies_waiting`; the five-queue sum goes).

---

## 6. The cases: what happens today, what should happen

Each case: trigger → today (file) → target → where the person sees it → size. Cases that need schema are marked.

### A. A normal day

| # | Case | Today | Target | Seen at | Size |
| --- | --- | --- | --- | --- | --- |
| A1 | A feed or the agent saves pages overnight | Pages wait until the extract job runs; nothing is scheduled | Each page is read as it is saved; by morning Home shows "Politiet · 3 findings · source: Monitoring" | Home row | M |
| A2 | A person pastes a URL | 14–18 clicks by hand, or "Read with AI" with a one-line result | Save → read → the page opens with the findings highlighted and the agency linked | Page viewer | M |
| A3 | A research JSON or CSV import | Rows naming an unknown agency end as `waiting_for_match` and their answers are not stored; the file must be imported again (`imports/server/research-actions.ts`) | Findings park under the pending name (B3) and the import is done once | Home › Match review | M (schema) |
| A4 | Reviewing | The review screen exists; the page is a copy of the words | Review screen with the live page; one click per finding | Review screen | L |
| A5 | A fact becomes Proven; a lead appears; a brief is written | Leads and briefs show counts and dead text | The lead row says which fact and which person, with links; the brief shows fact chips | Leads, Briefs | S |
| A6 | Undo | Only Dismiss / Watch (Research › Hidden) and brief status can be undone; a rejected finding stays rejected; an accepted one is archived from the fact page | Every decision is reversible where it was made, with the audit line shown | Everywhere | M |

### B. An agency name is found on a page

| # | Case | Today | Target | Seen at | Size |
| --- | --- | --- | --- | --- | --- |
| B1 | The name equals an alias (any language, accents ignored) | `add_mention` auto-links; the reader proposes | Same, and the finding says "matched by the name 'Politiet'" | Finding card | S |
| B2 | The page is on the agency's own website | The exact-domain match is never used: no caller passes the host | The reader and the save path pass the page's host; `politiet.no` links to Politiet before any name match | Finding card | S |
| B3 | A spelling or language variant ("Oslo politidistrikt", "Norwegian Police", "Politiet (Norwegian Police Service)") | Similarity ≥ 0.4 → waits in Match names; **the reader throws its findings away** (`ai_run.dropped`: "the agency is not matched yet") and never re-reads the page; the AI sees only canonical names (`universeHint`), no aliases or native names | (a) The AI sees canonical + native + aliases per country. (b) Findings park under the pending name: `research_answer.account_id` becomes nullable with a `mention_id`, one of the two required (S-local-16). (c) Home shows "Probably Politiet (92% alike) · 4 findings · Yes, same / It's new / Not relevant". (d) "Yes, same" learns the alias (today's `link_mention` does) **and re-points the parked findings**; no re-read. (e) "It's new" creates the agency from the name and re-points the same way. (f) Below 0.4 the name waits the same way | Home › Match review | L (schema) |
| B4 | The same unknown name on two pages | Two Match names cards | One pending-name card with both pages' findings; one decision | Home | S (with B3) |
| B5 | The name is blocked | `dismissed`; the reader wrongly reports "waits in To do" | Never: findings dropped silently and counted on the block. Block: the name waits in Came back with its findings parked. The reader says "blocked" | Blocked, Home › Came back | S |
| B6 | The agency is in a CRM set to hide, or is suppressed | Lists hide it behind `?showCrm=1`; suppression only blocks the lead gate | Findings still land; Home hides CRM-hidden rows behind "N hidden · Show"; a suppressed row says "Do not contact" and never shows under "would qualify" | Home | S |
| B7 | A parent body or a unit | The reader has no notion of units; a parent's dock counts for the lead gate but not for the dock chip; suppression does not inherit | The reader returns `unitOf`; the finding says "unit of Politiet"; the chip says "Proven DJI dock (via Politiet)"; suppression on a parent covers its units; units are links on the account page | Finding card, account masthead | M |

### C. Duplicates and merging

| # | Case | Today | Target | Seen at | Size |
| --- | --- | --- | --- | --- | --- |
| C1 | The same agency created twice (English and native name, or two countries) | The create check compares only the canonical name against aliases (> 0.6 needs a reason); native names and other countries are not checked; **no merge screen** (`merge_account` exists in SQL only); `merge_account` does not move `lead`, `kundli_doc`, `feed`, `feed_hit`, `ai_run`; the loser's domain and native name are not carried over | A duplicate finder (same domain; similar names in the same country; same native name) feeds Home › Potential duplicates and an account notice "Is this the same as X?". A **Merge** screen: pick the winner, preview what moves (facts, people, pages, findings, leads, briefs, feeds, Kundli), reason required, audited. `merge_account` extended to the newer tables and carries the loser's domain / native name when the winner has none. Afterwards the same facts are offered "Combine" | Home, account page, Merge screen | L |
| C2 | The same person twice (moved jobs, a different spelling) | No person aliases; exact-name matching; the reader passes no agency so the matching bonus never applies; `merge_person` has no UI | `person_alias` learned on "Yes, same"; the reader passes the agency; inline candidates on the finding; a Merge screen for people; "Moved to another organisation" stays | Review screen, person page | M (schema) |

### D. The same fact more than once

| # | Case | Today | Target | Seen at | Size |
| --- | --- | --- | --- | --- | --- |
| D1 | Two pages state the same fact | Two findings cards; on accept an undated twin merges silently, a dated one creates a second fact and the fact page offers "Combine" | One card "Found on 2 pages" → one fact with two proofs, both highlightable | Review screen | M |
| D2 | A copied press release (ten outlets, one origin) | Copies count as separate origins until a person marks the copy (`set_item_origin`); two copies can make a fact Proven on their own | Near-duplicate detection on save (shared sentences ≥ 80%) proposes "copy of X" on the page and on the finding; a person confirms; confidence counts the root only | Page viewer, finding card | M |
| D3 | A page re-saved with changed text | The new version is read again and proposes the same facts; rejections, names and copy links stay on the old version; old and new count as two origins | On save, carry names, rejections and the copy link to the new version (located with `checkQuote` on the new text); dedupe findings by URL; one origin per URL | Page viewer (version strip) | M |
| D4 | The same wrong fact again | "Never again" covers the exact agency + field + value + page; an accepted-then-archived fact is proposed again on re-read | A rejection "wrong" or "not in the text" covers the value for that agency on any page; archived facts are remembered as rejected values | Review screen | S |

### E. Sources disagree, or the AI is flagged

| # | Case | Today | Target | Seen at | Size |
| --- | --- | --- | --- | --- | --- |
| E1 | Two findings disagree (2 vs 3 docks; deployed vs pilot) | Flagged on review and the account band; kept out of Accept all; two unproven facts with different stages are not flagged on the account page | One card with both findings and both pages' highlights side by side; accepting one makes the other "disagrees" proof automatically (contradicting proof is manual today); the stage ladder picks the most recent proven stage and says so | Review screen, account "Facts" | M |
| E2 | The second reader says Wrong / Not supported | A red flag; excluded from Accept all; still acceptable one by one | Collapsed under "Flagged (n)" with the reason; "Reject all flagged"; accepting one asks for a reason | Review screen | S |
| E3 | The AI found a date without a fact, or a value not in the words | Dropped into `ai_run.dropped` with a reason; never shown | "Failed validation (n)" on the page's AI card and in Settings › AI quality, each with the reason and words; "Manual entry" next to it | Page viewer, Settings | S |

### F. When the machine cannot do it

| # | Case | Today | Target | Seen at | Size |
| --- | --- | --- | --- | --- | --- |
| F1 | A page did not save properly (cookie wall, JavaScript, PDF) | Flagged on the feed page only | Home › Processing errors, with the reason, "Try again", "Paste the text instead" | Home | S |
| F2 | AI off, over budget, model down | Pages silently stay unread | Home banner "The AI is paused: <reason>. N pages wait."; the manual path still works | Home | S |
| F3 | A feed or site blocks us | The feed row says "Waiting until <date>" | Same; alerts under Settings › Automation; nothing on Home | Research, Settings | S |

### G. People and freshness

| # | Case | Today | Target | Seen at | Size |
| --- | --- | --- | --- | --- | --- |
| G1 | A champion changed job, or the job is 12 months unverified | The brief's readiness list and the lead's "Almost there" name it, with no link | "Job not checked for 13 months · Check" links to the person; "Ask the assistant" runs the "find who leads" playbook | Leads, Briefs | S |
| G2 | A fact goes stale (Deployed with nothing newer in 12 months) | Not shown | "Facts" marks it stale with "Re-check" (runs the agent); Home › Stale facts (n) | Account, Home | M (P11) |

**Schema proposals this implies (for the owner to approve):** S-local-16 parked findings (`research_answer.mention_id`, nullable `account_id`), `person_alias`, `merge_account` coverage of `lead` / `kundli_doc` / `feed` / `feed_hit` / `ai_run`, near-duplicate marks on `source_item`, `nav_counts.agencies_waiting`.

---

## 7. Ranked roadmap

| Rank | Package | What it delivers | Days |
| --- | --- | --- | --- |
| R1 | **Trust** | URL highlight contract and scroll; review, fact and account links carry it; offsets kept on accept; account quotes open the saved page; one origin wording everywhere; "Checks that passed" list | 1–2 |
| R2 | **Home** | Findings per agency; badge = agencies; Add a page in a drawer; the three strips (names, unreadable pages, came back); AI-paused banner | 2–3 |
| R3 | **Review screen** | Split layout with the live page; synced highlight; Flagged and Refused sections; inline person match; keyboard | 3–4 |
| R4 | **Automation** | Read on save; scheduled jobs; unread semantics; noise out of the reader queue | 1 |
| R4b | **Matching that never loses work** | Parked findings (S-local-16) and re-point on match; aliases and native names shown to the AI; domain matching used; person aliases; blocked names reported as blocked; one pending-name card per name | 2–3 |
| R4c | **Duplicates and merging** | Duplicate finder; Merge screens for agencies and people; `merge_account` coverage; "Found on 2 pages"; copy detection on save; carry-over on re-saved pages | 2–3 |
| R5 | **Account and records** | Account page in four cards; agencies list columns and sort; people page dedupe; leads and briefs links; brief fact chips | 3 |
| R6 | **Engine screens** | Research words and links; Settings in five groups; the exclusion explainer | 2 |
| R7 | **Polish** | Research icon; breadcrumb back targets; date pickers; rendered Kundli; empty states with one action; focus after navigation; reduced motion | 1 |

Recommended order: R1 → R4 → R2 → R3 → R4b → R5 → R4c → R6 → R7. R1 and R4 alone make the app feel like the AI is doing the work; R2 and R3 make it the only way of working.

---

## 8. Checklist applied (ui-ux-pro-max)

| Rule | Fails today | Covered by |
| --- | --- | --- |
| Progressive disclosure | To do (7 sections), account (12 cards), Settings (8 cards) | R2, R5, R6 |
| Navigation: badge semantics, back behaviour, deep links | Badge sums five queues; back always To do; no deep link to a quote | R1, R2, R7 |
| Forms: error recovery, date input | "Match now" leaves the page; due date typed | R3, R7 |
| Empty states with one action | Several lists end in a plain sentence | R7 |
| Undo for destructive or bulk actions | Only Dismiss / Watch and brief status | A6 (R2–R5) |
| Accessibility: labels on icon buttons, focus after route change, contrast of muted text | A few icon-only buttons; focus stays on the link; muted text close to the 4.5:1 line in places | R7 |
| Overflow menus instead of crowded toolbars | Account masthead and cards | R5 |
| Contextual live status (a badge change announces a meaning) | Done cards exist; the menu badge announces a bare number | R2 |
