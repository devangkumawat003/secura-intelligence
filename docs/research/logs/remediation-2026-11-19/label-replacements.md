# Label replacements: proposal for owner approval

**Date:** 19 Nov 2026. **Plan item:** remediation plan Phase 5 item 6 ("Replace the invented labels and hide technical text").
**Status:** Owner decision 19 Nov 2026: Part A and Part B approved and applied (STEP 2, 19 Nov 2026), except rows 29 (Leads board columns stay) and 34 (Money stays). Part C kept as the owner's 30 Oct wording. The corrected `V7_LEAD_WORDS.howToRead` is applied.
Where the build differs from a row: rows 23–24 say **"Reviewed, newest first"** / "N signals, newest first" (not "Last 7 days": Priority signals use a 30-day window, 90 for waivers, so "last 7 days" would be false); T1/T2 drop the percentage entirely (no tooltip); T9 shows the tier only (the list rows carry no Fit / Intent); T15 takes the account's name (exact, else the one name that contains it, or a pasted account address) instead of a type-ahead picker.

**How this was made:** I read every `words*.ts` file, `labels.ts`, `columns.ts`, and swept the inline JSX strings (titles, headers, labels, field names, empty states) on the V7 sidebar screens: Dashboard, Signals, Leads, Accounts, Contacts, Events, Markets, Outreach, Review queue and Settings. Hidden pages were swept for question-style headings only (Part C). Each proposal names the product or practice it comes from (CLAUDE.md hard requirement). If no standard term fits, the row says **remove the heading**.

**When the owner approves:** only the label **values** change. Keys stay the same (`whyNow`, `why_now`, `one_step_away`, …), so the database columns, AI prompts, URLs (`?view=one_step_away`) and other agents' code keep working.

---

## Part A. Invented or banned labels

### A1. Account record › Overview (`/accounts/[id]`)

| # | Where | Current | Proposed | Source of the term | Why |
|---|---|---|---|---|---|
| 1 | `src/shared/ui/words.ts:1493` `V7_ACCOUNT_WORDS.sections.whoToContact` (Summary card row) | Who to contact | **Primary contact** | Salesforce Contact Roles ("Primary"), HubSpot association label "Primary contact" | Question-style label, listed by the owner. The row shows the single top contact. |
| 2 | `words.ts:1494` `sections.whyNow` | Why reach out now | **Trigger event** | Trigger-event selling (standard B2B sales practice); also the Champion Brief's own "trigger" question (rule 9.10) | Contains the banned phrase "Why now". Alternative: **Buying signals** (§ 2b, 6sense / ZoomInfo), but that word already names a list on the same page. |
| 3 | `words.ts:1495` `sections.whatToSay` (+ comment at `:1429`) | What to say | **Talking points** | Sales enablement (Highspot, Gong, Salesforce Sales Programs "talking points"); this app already uses "Talking points for calls" in the playbook editor | Question-style label. |
| 4 | `words.ts:1497` `sections.whereToMeet` | Where to meet | **Next event** | HubSpot Marketing Events; this app's Partners list already uses "Next event" (`words.ts:2060`) | Question-style label. The row shows the contact's next event. |
| 5 | `words.ts:1499` `sections.gaps` | Gaps to verify | **Missing data** | Data-quality convention; the `secura-intelligence-ui` skill Part 4 names "Missing data"; the account Procurement tab already has a "Missing data" section | Coined phrase. |
| 6 | `words.ts:1503` `sections.stillToFind` (Contacts tab card) | Still to find | **Missing data** | Same as row 5 | Coined phrase. Uses the same word as row 5. |
| 7 | `words.ts:1505` `sections.otherLevels` (line under Activity) | Same list, other levels | **remove the heading** (keep the two links "<Country> activity" and "Signals") | No standard term fits | Coined phrase. The links explain themselves. |
| 8 | `words.ts:1509` `sections.researchedWith` (Sources tab) | Researched with | **Data sources** | Airbyte / Fivetran "Data sources"; already this app's Settings › Data sources | Coined phrase. |
| 9 | `words.ts:1514` and `:1211` `askAgent` (Missing data, Still to find, contact Next step) | Ask agent to find | **Ask Researcher** | The AI chat's name (owner decision 12); button pattern of Microsoft "Ask Copilot" and Salesforce "Ask Einstein" | "Agent" is an engine word. The link opens `/researcher`. |
| 10 | `src/modules/accounts/server/v7-panels.tsx:2030` (History tab, first table) | Computed changes | **Field history** | Salesforce Field History Tracking | Coined phrase. |
| 11 | `v7-panels.tsx:2137` (History tab, second table) | History | **Audit log** | Salesforce / GitHub "Audit log"; Settings › Audit log in this app | The table title repeats the tab name. It is the audit log for this account. |
| 12 | `words.ts:1544` `historyColumns.what` | What changed | **Field** | Salesforce Field History columns: Date, Field, User, Original value, New value | Question-style header. "From" / "To" can stay. |

### A2. Contacts (`/contacts`, `/contacts/[id]`)

| # | Where | Current | Proposed | Source of the term | Why |
|---|---|---|---|---|---|
| 13 | `words.ts:1189` `V7_CONTACT_WORDS.columns.whereToMeet` and `:1203` `keyFields.whereToMeet` | Where to meet | **Next event** | Same as row 4 | Question-style label. |
| 14 | `words.ts:1209` `warmPath` (contact Activity rows) | Warm path | **Warm introduction** | LinkedIn Sales Navigator / Affinity; § 2b "Warm introductions" | § 2b already replaced "Ways in" with this term, but this key was missed. |
| 15 | `words.ts:1180` `proposedByAi` / `proposedByAiInline` | Proposed by AI | **AI suggestion** | § 2b (Salesforce Einstein, HubSpot AI "suggestions") | Keeps one word for AI proposals everywhere. |
| 16 | `words.ts:190` `PROFILE_ITEM_WORDS["kundali.network_path"]`; `src/modules/accounts/ui/labels.ts:58`; `src/modules/claims/ui/quote/form-model.ts:39` (claims module, outside my scope: the owner of claims changes it) | Who knows them | **Warm introductions** | § 2b (LinkedIn Sales Navigator) | Question-style label. |

### A3. Leads and Dashboard

| # | Where | Current | Proposed | Source of the term | Why |
|---|---|---|---|---|---|
| 17 | `words.ts:1700` `V7_LEAD_WORDS.quickViews.one_step_away` | One step away | **1 criterion missing** | § 2b Qualification column (MEDDIC / BANT "qualification criteria") | Listed by the owner. § 2b already defines this word. |
| 18 | `words.ts:1700` `quickViews.candidate` | Candidates | **Would qualify** | § 2b Qualification column | "Candidates" is used in other places to mean match candidates and champion candidates. |
| 19 | `words.ts:1734–1739` `summary(...)`, `emptyAll` | "… one step away, N candidates." / "No account is a candidate or one step away yet." | "… **1 criterion missing**, N **would qualify**." / "No account would qualify or has 1 criterion missing yet." | Rows 17–18 | Same words as the quick views. |
| 20 | `words.ts:1809` `ACCOUNT_LEAD_WORDS.headline.oneStep` (account Lead qualification card) | One step away: X. | **1 criterion missing: X.** | Row 17 | Same word. |
| 21 | `words.ts:1854` `V7_DASHBOARD_WORDS.kpi.oneStep` | One step from qualified | **1 criterion missing** | Row 17 | Same word. |
| 22 | `words.ts:1880` `oneStepTitle` | Leads one step away | **Leads: 1 criterion missing** | Row 17 | Same word. |
| 23 | `words.ts:1856` `kpi.priorityNote` | New facts to act on this week | **Last 7 days** | Salesforce relative date "Last 7 days" | Echoes the retired badge "Act this week" (skill Part 4: "Priority, not Act this week"). |
| 24 | `words.ts:1869` `prioritySub(n)` | N signals to act on this week | **N signals in the last 7 days** | Salesforce relative date | Same as row 23. |
| 25 | `words.ts:1871` `whatHappened` (Dashboard Priority table) | What happened | **Description** | Salesforce Activity / Task "Description" | Question-style header. |
| 26 | `words.ts:1872` `whyItMatters` (Dashboard) and `:1628` (Signals drawer) | Why it matters | **Insight** | Salesforce Einstein "Account Insights", HubSpot AI "insights" | Listed by the owner. It is the AI-written line. |
| 27 | `words.ts:1884` `waitingTitle` | Waiting for you | **Review queue** | The sidebar's own name for the same place; review-queue convention (§ 2b) | Slogan-style title. The card links to the Review queue. |
| 28 | `words.ts:1007` `PRIORITY_WORDS.actions.find_champion` (Next step / Next best action) | Research: Find who leads | **Research: Find champion** | MEDDIC "Champion" | "Who leads" is question-style. |
| 29 | `words.ts:1743–1751` `V7_LEAD_WORDS.board.columns` (Board view) | Researching, Ready to contact, In outreach, Replied, Meeting booked, Handed to sales, Not now | **Optional.** HubSpot Lead status: **New**, **Open**, **Attempted to contact**, **Connected**, **Meeting booked**, **Sales accepted**, **Bad timing** | HubSpot Lead status values; "Sales accepted" from the SAL stage of the marketing funnel | These came from the approved V7 board. Only "Not now" reads coined. Owner's choice: keep them, or switch only "Not now" → "Bad timing", or switch all of them. |

### A4. Signals (`/signals`)

| # | Where | Current | Proposed | Source of the term | Why |
|---|---|---|---|---|---|
| 30 | `words.ts:1586` `V7_SIGNAL_WORDS.actThisWeek` | Priority: act this week | **Priority** | Salesforce / HubSpot Priority picklist; skill Part 4 ("Priority, not Act this week") | Listed by the owner. |
| 31 | `words.ts:1576` `quickViews.check_needed` and `:1582` `types.check_needed` (+ `typeHelp` `:1581`, `signals-view.tsx:135`) | Check needed | **Sources disagree** | Rule 9.2 evidence word (V7) | Coined phrase. The type is raised exactly when a fact's status is `sources_disagree`. |
| 32 | `words.ts:1582` `types.stage_moved` | Stage moved | **Stage change** | Salesforce Opportunity Stage History ("stage change") | A small fix that matches the CRM wording. |
| 33 | `words.ts:1582` `types.people` | People | **Job change** | ZoomInfo / UserGems "job change" signals | The type is "a Champion or Decision maker joined or left". |
| 34 | `words.ts:1576/1582` `money`, also `:1519–1520` account Activity filters, `:987` `AI_MONITORING_WORDS.factTypes.money` | Money | **Budget** | BANT "Budget" | **Optional.** "Money" is plain English but not a CRM term. These are tenders and grants. |
| 35 | `words.ts:1579` `columns.what` | What changed | **Description** | Salesforce Activity "Description" | Question-style header. Same word as row 25. |
| 36 | `words.ts:1629` `reviewRecord` | Open in the review list | **Open in Review queue** | The sidebar's name | There is no page called "review list". |

### A5. Events (`/events`, edition and series pages)

| # | Where | Current | Proposed | Source of the term | Why |
|---|---|---|---|---|---|
| 37 | `words.ts:920` `AI_FEATURE_WORDS.event_why_go.label` (Settings › AI features) | Why go | **Event summary** | Same pattern as the existing "Contact summary", "Country summary", "Signal summary" (Salesforce Einstein / HubSpot AI record summaries) | Listed by the owner. The edition page already titles this section "Overview". |
| 38 | `words.ts:1253` `col.whyGo`, `:1323` `whyGo` | Why go | **Summary** (or delete the keys: nothing renders them since the V8 Events list) | Row 37 | Not on screen today. Fix it so the word does not come back. |
| 39 | `words.ts:1258` `col.lastTime` | Our accounts last time | **Target accounts attending** (or delete: not rendered) | § 2b Events row; ABM target-account attendance (Demandbase, Terminus) | Listed by the owner. |
| 40 | `words.ts:1263` `col.agenciesThere` (series page editions table, `events/server/v7-panels.tsx:118`) | Agencies there | **Accounts attending** | Cvent / HubSpot Marketing Events "attending"; CRM "Account"; V8 already says "Accounts attending" (`words-v8-events.ts:76`) | Listed by the owner. |
| 41 | `words.ts:1295` `kfAgenciesLastTime` (series key field) | Agencies last time | **Accounts attending** (note: "Last edition") | Row 40 | Same word as row 40. "Last edition" is already the column word. |
| 42 | `words.ts:1267` `col.whatShowed` (Exhibitors tab) | What they showed | **Quote** | Citation tools; "Quote on the saved page" in the Review queue | Listed by the owner. The cell holds the words from the saved page. |
| 43 | `words.ts:1324` `participation` (edition Overview section) | Our participation | **Participation** | Event marketing (exhibit, sponsor, speak, attend) | The "Our" makes it read like a slogan. |
| 44 | `words.ts:1325` `howTakePart` (row label + Go/No-Go form `events/ui/v7-forms.tsx:69`) | How will we take part? | **Participation type** | Event marketing participation types (Exhibitor / Sponsor / Speaker / Attendee) | Question-style label. |
| 45 | `words.ts:1316` `kfContactsExpected` | Our contacts expected | **Contacts attending** | Cvent / HubSpot "Attendees / attending" | Same pattern as row 40. |
| 46 | `words.ts:1355` `targetExpected` (Attendees tab card) | Target accounts expected | **Target accounts attending** | § 2b Events row (ABM) | § 2b already defines this word. |
| 47 | `words.ts:1365` `whoToMeet` (Meetings tab side list) | Who to meet | **Target accounts** | ABM "Target accounts" (CLAUDE.md example) | Listed by the owner. The list holds accounts that exhibited last time. |

### A6. Review queue and the account review screen (another agent is editing these files: send them the approved words)

| # | Where | Current | Proposed | Source of the term | Why |
|---|---|---|---|---|---|
| 48 | `src/modules/accounts/ui/review/labels.ts:61` `REVIEW_LABELS.gaps` | What is still missing | **Missing data** | Row 5 | Listed by the owner. |
| 49 | `review/labels.ts:151` `QUESTION_LABELS.people`; `words.ts:987` `factTypes.people`; `src/modules/evidence/ui/pages/ai-suggestions-card.tsx:7` | Who leads | **Champion** | MEDDIC "Champion" | Listed by the owner. (`V7_REVIEW_WORDS.account.questions` already says "People".) |
| 50 | `review/labels.ts:152`; `words.ts:987` | When | **Date** | Standard field name | Question-style. `V7_REVIEW_WORDS` already says "Date". |
| 51 | `src/shared/ui/words-v7-admin.ts:70` `account.disagrees`; `review/labels.ts:109` `FACT_REVIEW_WORDS.secondDisagrees` | Second reviewer disagrees | **Flagged by verification** | § 2b (content moderation / QA "flagged") | § 2b already replaces "second reader" wording. |
| 52 | `words-v7-admin.ts:71` `cols.second`; `review/labels.ts:90` `filters.second` | Second reviewer | **Verification** | § 2b; Settings › AI features already calls this step "Verification" (`words.ts:908`) | One name for the step everywhere. |
| 53 | `words-v7-admin.ts:72` `verdict.missed`; `review/labels.ts:168–171` `VERDICT_LABELS` | Found by the second reader / Second reader agrees | **Found by verification** / **Verification agrees** | § 2b; `SUGGESTION_WORDS.verdict` (`words.ts:435`) already uses these | One wording. |

### A7. Markets (`/markets`, `/countries/[cc]`)

| # | Where | Current | Proposed | Source of the term | Why |
|---|---|---|---|---|---|
| 54 | `src/modules/markets/rules/vocab.ts:22` `SECTION_WORDS.approvers`; `markets/ui/forms.tsx:134`; `markets/server/panels.tsx:574` | Who decides | **Approvers** | Skill Part 4 Procurement sections ("Approvers"); procurement approval authority | Question-style label. The section key is already `approvers`. |
| 55 | `panels.tsx:728` docks table column (+ How-to `:735`) | What it means for us | **Next step** | Salesforce Opportunity "Next Step" | The cell shows "the next step written on that fact". |
| 56 | `forms.tsx:131` Add a fact field (`means_for_us`) | What it means for us | **Implications** | Market-research and SWOT write-ups ("Implications") | Slogan-style label. |
| 57 | `forms.tsx:172`, `panels.tsx:597` (frameworks) | Who can buy | **Eligible buyers** | Framework-agreement terms (e.g. UK Crown Commercial Service "eligible buyers") | Question-style label. |
| 58 | `forms.tsx:181`, `panels.tsx:599` (frameworks) | Holders | **Suppliers** | Framework agreements ("suppliers on the framework"), OCDS `suppliers` | "Holders" is not the procurement word. |
| 59 | `panels.tsx:812` Resellers column | What the sources say | **Brands** | Channel / distribution "brands carried" | Question-style header. The cell says "Resells DJI". |
| 60 | `panels.tsx:889` section title | Also used | **remove the heading** | No standard term fits | Coined phrase. The three links explain themselves. |

### A8. Outreach

| # | Where | Current | Proposed | Source of the term | Why |
|---|---|---|---|---|---|
| 61 | `src/modules/outreach/rules/playbook.ts:15` `VARIABLES.why_now.label`; `outreach/ui/personal-lines.tsx:23`; `outreach/ui/wizard.tsx:157, 176` | Why now | **Trigger event** | Same as row 2 | Contains the banned phrase. The variable key `why_now` stays. |
| 62 | `words.ts:921` `AI_FEATURE_WORDS.personal_fields.label`; `personal-lines.tsx:14` modal title; `wizard.tsx:148` | Opening line and Why now | **Opening line and Trigger event** | Row 61; "Opening line" is standard cold-email wording | Listed by the owner. |
| 63 | `outreach/ui/playbook-editor.tsx:144` | Fits | **Audience** | lemlist / HubSpot lists and segments; the campaign wizard's own step name | "Fits" is a coined field name. The field picks a saved view. |
| 64 | `outreach/ui/resource-actions.tsx:31` | Campaigns get | **Version used** | Content-management versioning (Highspot, Seismic) | The label reads as half a sentence. |

### A9. Settings › Research sources and Add source

| # | Where | Current | Proposed | Source of the term | Why |
|---|---|---|---|---|---|
| 65 | `words-v7-admin.ts:211` `form.watch` | Watch for, in the source's language | **Keywords** (hint: "In the source's language") | Settings › Data sources already says "Keywords" (`words.ts:696`); Google Alerts search terms | One word for one field. |
| 66 | `words-v7-admin.ts:165` `sourceCols.lane` | Lane | **Type** | Fivetran / Airbyte connector "type"; ux-audit principle 7 lists "lane" as an engine word | Engine word on a screen sales also opens. |

### A10. Words that are not on a V7 screen today (fix so they cannot come back)

| # | Where | Current | Proposed | Source of the term | Why |
|---|---|---|---|---|---|
| 67 | `src/modules/accounts/ui/columns.ts:24` (unused Blade-era column; only its test imports the file) | Way in | **Warm introduction** | § 2b (LinkedIn Sales Navigator, Affinity) | Explicitly banned. |
| 68 | `src/modules/crm/rules/vocab.ts:84` `WAY_IN_WORDS.set`; action messages `accounts/server/score-actions.ts:47,55,57`, `crm/server/actions.ts:22,58,61,63` | Way in set / "Way in and next step saved." / "Used as the way in." | **Warm introduction set** / "Warm introduction and next step saved." / "Used as the warm introduction." | § 2b | Explicitly banned. |

---

## Part B. Technical text on screen

| # | Where | Current | Proposed rendering | Source / existing pattern | Why |
|---|---|---|---|---|---|
| T1 | Review queue › Match review: `src/modules/todo/ui/review-queue.tsx:227` with `words-v7-admin.ts:62` `match.similarity` (another agent's file) | Match 77% | **Strong match** (score ≥ 0.6) / **Possible match** (0.4–0.6). The % moves under "Technical details" | Match-review tools (Informatica MDM, Talend) group scores into match / possible match; thresholds from CLAUDE.md › Matching | Raw score. design.md §7: raw scores never appear on screen. |
| T2 | `evidence/ui/resolve/match-cards.tsx:266, 330, 353`, `strong-match-modal.tsx:38`, `todo/match-review-strip.tsx:121`, `imports/ui/batch-view.tsx` (`alikePercent`) | (92% alike) | Same words as T1 | T1 | Same raw score, on hidden pages. |
| T3 | Account › Sources tab "Source type" chart and column: `accounts/server/v7-panels.tsx:1855` `kindLabel`; `words.ts:212` `CAPTURE_WORDS` (no image/video entries, so `internalSourceLabel` says "Saved text") | image / video (raw capture kind) | **Image** / **Video** (add both to `CAPTURE_WORDS`) | Zotero item types; decision 24 words ("images and video") | A raw database value is on screen. |
| T4 | Account › History: `v7-panels.tsx:2014–2016` `whatChanged` and `accounts/server/v7-queries.ts:327–343` `plainValue` | "Fact: claim type", "Account: owner user id", values such as `dock_deployment`, `sources_disagree`, "claim type: dock_deployment; stage: deployed; confidence: likely" | Field = its existing screen word (claim_type → **Fact type**, contact_status → **Status**, owner_user_id → **Owner**, confidence_override → **Evidence (set by hand)**, fit_override → **Tier (set by hand)**, set_parent → **Parent account**). Values go through the existing vocabularies (`CLAIM_TYPE_LABELS`, `CONFIDENCE_WORDS`, stage words, contact status). A whole-record row reads **Created** / **Archived** with the fact sentence. Raw field and value under "Technical details" | Salesforce Field History (Field, Original value, New value) | Snake_case and raw keys are on screen. |
| T5 | History "Source" column fallback `v7-panels.tsx:2123` (prints `h.source`, e.g. `webhook`) and "By" = **Code** (`:2129`) | webhook / Code | **Integration** / **Automation** | HubSpot property source "Integration"; Salesforce "Automated Process" user | Raw enum value; "Code" is a design-review word, not a product word. |
| T6 | Contact › History `champions/server/contact-panels.tsx:628` | "owner user id changed", "contact status changed" | Same field words as T4 ("Owner changed", "Status changed") | T4 | Snake_case on screen. |
| T7 | Account Activity rows of unknown kinds `v7-panels.tsx:1175`; related-account link type fallback `:1065` | "stale stage", "resells in" (key with `_` replaced) | Map through `PRIORITY_WORDS.kind` / `relationshipLabel`; anything not mapped shows **Other** | Existing vocab maps | Raw keys leak when a new kind is added. |
| T8 | Researcher approval card `researcher/ui/approval-card.tsx:39, 55`; steps strip `researcher/ui/steps-strip.tsx:40` | "Reason: wrong entity", raw tool names | Reasons through `REJECT_REASON_LABELS` / `LEAD_WORDS.disqualify` ("About another agency or person"); tool steps through the strip's word map, fallback **Working** | Existing vocab maps | Raw codes on a card the person must approve. |
| T9 | Accounts list Tier cell `v7-panels.tsx:210` (a bare "73" under "Tier 1"); Leads list `leads/server/v7-panels.tsx:124` and account Details note `v7-panels.tsx:926` ("Score 73"); `words.ts:1721` `V7_LEAD_WORDS.tier` ("Tier 1 · 73", not rendered) | Tier 1 · 73 / Score 73 | **Tier 1**, with **Fit 72, Intent 65** under it (or nothing) | `SCORE_WORDS` (HubSpot Fit, 6sense / Demandbase Intent), owner decision 25 | Since decision 25 there are two scores. A single unnamed number means nothing. |
| T10 | AI error messages that reach toasts and cards: `extraction/server/ai-text/generate.ts:152`, `research/ask.ts:20`, `research/discovery.ts:58`, `research/agent.ts:105`, `translate.ts:25, 49, 91`, `text-translations.ts:128`, `reader.ts:119`, `verifier.ts:84` | "No model is set (AI_MODEL_AGENT).", "On a laptop, start it with npm run ai:proxy." | **"AI is not set up for this step. An admin sets it in Settings › AI features."** The env var name or command goes under "Technical details" (or only to the server log) | Settings words ("Not configured", `words.ts:842`) | Env var names and shell commands on screen. |
| T11 | Settings › Research sources › Scheduled jobs `words-v7-admin.ts:186` `startHint` | Start it on the laptop with npm run radar. | **"Not running. Ask an admin to start it."**; the command under "Technical details" | Same pattern as T10 | Shell command on screen. |
| T12 | Settings › AI › Skills empty state `researcher/ui/skills-panel.tsx:38` | Run npm run skills:seed, or ask the Researcher to write one. | **"No skills yet. Ask the Researcher to write one."** | Same pattern as T10 | Shell command on screen. |
| T13 | Jobs / Monitoring message `extraction/server/quality.ts:143–144` | The live reader prompt has no recorded score yet: run npm run eval once. | **Not evaluated yet** | `AI_MONITORING_WORDS.noScore` (`words.ts:967`) | Shell command; the screen word already exists. |
| T14 | Settings › AI › Prompts `extraction/ui/ai-settings-view.tsx:90` | eval: precision 92%, recall 88%, quotes found 100%, overstated 0 (40 cases, date) | **Test-set score: Precision 92%, Recall 88%, Quotes found 100%, Overstated stages 0** | `AI_MONITORING_WORDS` (ML evaluation metrics, PRD 10.7) | "eval:" is a dev word. Same words as Settings › Monitoring. |
| T15 | Settings › Add source, level "One account": `words-v7-admin.ts:208` `accountPlaceholder`; error `collectors/server/source-actions.ts:60` | Account id from its address (/accounts/…) / "Give the account (its id from the account address)." | An **account search picker** (type a name, pick from the list), the same one as "Add program" ("Start typing; pick a name from the list", `words.ts:1944`) or "Parent account" (`PARENT_WORDS.searchLabel`) | Existing picker in this app | The form asks a person to paste a UUID. |
| T16 | Markets › Add a fact / Add framework: `markets/ui/forms.tsx:111` `PAGE_HINT`; error `markets/server/actions.ts:34` | "The saved page's id or its Pages link." / "Paste the page id from its Pages record." | **Saved page: its web address** (the server finds the saved page by its address, as the Events form already does: "Saved page (its address or link)", `words.ts:1081`), and never mention the id | Existing Events form | The form asks for a UUID. |
| T17 | Settings › Rule versions `admin/ui/console-views.tsx:118–136` | Raw rule keys as headings (`radar`, `pre_read`, `ai_budget`, `scoring`) and params as a raw JSON block | Rule names in words (**Radar schedule**, **Pre-read check**, **AI budgets**, **Scoring**…), params as labelled rows (name, value); the JSON under "Technical details" | CLAUDE.md decision 5 ("technical words only inside a collapsed Technical details") | Rule keys and JSON on screen. This page is admin-only, so it ranks below the others. |
| T18 | Saved page highlight tooltip `evidence/ui/pages/panels.tsx:48` | AI suggestion: vendor = DJI | **AI suggestion: Maker: DJI** (field through `FIELD_LABELS`) | `accounts/ui/review/labels.ts:184` `FIELD_LABELS` | Raw field key and `=` sign. |

---

## Part C. Question-style labels on hidden pages and forms (owner's own words from 30 Oct; owner decides)

On 30 Oct (decision 5, design.md §7) the owner chose "Who published this?" and "What is this?" as the one question on the Save page and Select text forms. The 2 Nov hard requirement bans question-style labels in general. These rows let the owner pick: keep the 30 Oct questions, or move to field names.

| # | Where | Current | Proposed | Source of the term |
|---|---|---|---|---|
| C1 | `V7_ADD_PAGE_WORDS.publisher` (`words-v7-admin.ts:111`), `V7_EVENT_WORDS.publisher` (`words.ts:1403`), `PUBLISHER_CHOICES` | Who published this? | **Publisher** | Zotero / citation "Publisher"; OCDS `publisher` |
| C2 | `evidence/ui/pages/page-view.tsx:438` | What is this? | **Record type** | Salesforce "Record type" |
| C3 | `evidence/ui/resolve/create-organisation-form.tsx:103, 116` | What kind of agency? / What kind of organisation? | **Agency type** / **Account type** | Salesforce Account "Type"; this app's "Agency type" filter |
| C4 | `evidence/ui/resolve/create-event-form.tsx:146, 184` | How often does it happen? / Which year's event? | **Cadence** / **Edition** | Already V7 Events words (`col.cadence`, Edition) |
| C5 | `words.ts:1396–1404` `whereFrom`, `textFrom`, `howKnow` | Where is the event from? / Where is this text from? / How do you know? | **Source** | § 2b "Source" |
| C6 | `claims/ui/quote/existing-claim-form.tsx:127, 138`, `claims/ui/quote/date-choice.tsx:95`, `claims/ui/claim/edit-fact.tsx:161`, `claims/ui/quote/new-claim-form.tsx:294`, `claims/ui/claim/claim-actions.tsx:110, 138`, `claims/ui/claim/evidence.tsx:123` (claims module: its owner makes the change) | Which fact? / Does this page agree? / How exact? / Which page says when? / Who? / Who follows this up / Not relevant — why? / Remove this proof — why? | **Fact** / **Stance** (Agrees / Disagrees) / **Date precision** / **Date source** / **Contact** / **Owner** / **Reason** / **Reason** | Standard field names; "Owner" (Salesforce) |
| C7 | `evidence/ui/resolve/strong-match-modal.tsx:28` | Is it really a different one? | **Possible duplicate** | Salesforce duplicate alert "Possible duplicate" |
| C8 | `briefs/ui/briefs-view.tsx:206` | Ready? | **Readiness** | Checklist convention |
| C9 | `evidence/ui/resolve/create-organisation-form.tsx:135` | Find it | **Search** | Standard |

---

## Part D. Notes for the owner

1. **The design sources still use these words.** The `secura-intelligence-ui` skill (Part 6: "Who to contact / Why reach out now / What to say / Where to meet … Gaps to verify", "Ask agent to find", the "Why now" variable; Part 2: "Act this week" as an allowed pill), `docs/design.md` and `src/modules/accounts/CLAUDE.md` (V7-2 section) all name the old labels. After approval I will update the skill text and those docs with the same table, or they will bring the words back.
2. **Owner words left alone:** Kundli, Came back, Act now (Tenders board), Added automatically, Keep / Undo, Go/No-Go. § 2b records each one as the owner's choice.
3. **No key renames.** `whyNow`, `why_now`, `one_step_away`, `check_needed`, `event_why_go`, `kundali.network_path` and the column `campaign_contact.why_now` all stay. AI prompts read the keys, not the labels, so no prompt changes and no eval gate are needed.
4. **Files I will not edit** (per my brief): `src/modules/claims/**` (rows 16 and C6), `src/shared/kit/**`, `scripts/**`. The Review queue rows (A6, T1) are in files another agent is editing. I will send them the approved words, or change only the values after a check, then run `tsc`.
5. **Wrong copy found during the sweep (not a label):** `words.ts:1732–1733` `V7_LEAD_WORDS.howToRead` still says an approachable champion needs "a verified work email". Rule 9.12 v2 (decision 25) dropped that. Proposed text: "An approachable contact is a Champion or Decision maker whose role was confirmed in the last 12 months and who is not on the suppression list. An opted-out email still blocks." `V7_LEAD_WORDS.description` ("an approachable champion, qualified by the owner") can then say "a Champion or Decision maker" for the same reason.
6. **Optional rows:** 29 (Leads board columns) and 34 (Money → Budget) change approved V7 board words. They are listed so the owner can decide; they are not required by the rule.
