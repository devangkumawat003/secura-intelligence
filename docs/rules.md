# Secura Marketing Intelligence — Business rules

> Extracted verbatim from [PRD.md](./PRD.md) v0.3.1 (section 9). Do not edit here without editing the PRD; the PRD is the source of truth.

## 9. Business rules catalogue

Each rule lives in one pure module with a table-driven test. Where marked **DB**, the database enforces it too. Thresholds marked [PROPOSED] are tested in the dry run.

### 9.1 Source tiers and the confirmation rule

| Tier | Examples | Alone enough to confirm? |
| --- | --- | --- |
| **Primary** | The agency's own site or press release, procurement portal, regulator database, government gazette, council minutes, the person's own post, our team's signed note (S-local-81), a FlytForce call, meeting or deal note (S-local-82/85; never emails) | Yes |
| **Strong** | Established national or trade press with a named author; a DJI partner case study naming the agency; since S-local-81 every other page, pasted text or file (blogs, aggregators, forums included) | Yes, since 9.1 v6 (owner decision 28, 23 Nov 2026); before: needed one more independent origin |
| **Weak** | Only a host the owner lists in `weakHosts` (empty today; S-local-81), and CRM carrier items | Never; a lead to check only |

**Rule:** a claim is Confirmed with one Primary source, or Strong sources from **two different origins**. [v0.2]

**Origin** of a source item = `coalesce(origin_item_id, id)`: the root original, or the item itself if it copies nothing. All items with the same origin count as one source, at the tier of the best item among them. A copy of a copy points to the root, never to the middle copy (enforced by a trigger). [v0.2]

> **v2, S-local-72 (19 Nov 2026, remediation plan Phase 3 item 3):** the tier and origin are decided once, when a page is saved (`add_source_item`; params `rule_version 'source_tiers'` v3; TS twin `evidence/rules/source-tier.ts`). **Tier:** a page on an agency account's own domain (or a sub-domain; a Wayback copy by the address it archived) is Primary; a page on a listed vendor, reseller or service-provider host is Strong (`vendorTier`, v3, owner 19 Nov 2026: it counts like news, as in the table above, and is never Primary); every other page keeps the tier its save path asked for. Portal domains that host every body of a state (`notOwnDomains`, e.g. gov.ie) are never one agency's own site. **Origin:** the same cleaned text at another address (≥ 600 bytes, fewer than 10 addresses sharing it), a new version of the same address, or the same document (`.pdf`, `.docx` …) at another query string is the same publication: one origin. A video embedded in a page takes the page's origin, like its images. Rows saved before v2 are corrected only by `correct_source_items` (dry run by default; the write needs an approver and a reason).

> **v4, S-local-81 (owner decision 19 Nov 2026; replaces owner decision 9, "team notes are always Weak and never prove a fact on their own"):** **a signed team note is Primary**: one team note alone makes a fact Verified, like any Primary origin. It must still be signed (`written_by`, a signed-in author; never "the agency's own page") and counts once per origin. **Nothing is Weak by default:** a page, pasted text or file whose save path asks for Weak is saved Strong (the floor); a page is Weak only when its host is on the owner's `weakHosts` list (`rule_version 'source_tiers'` v4, empty; checked before the vendor list and the agency's own site), so Weak stays possible only by an explicit owner choice. CRM carrier items stay Weak and are never proof (as before: never read by the AI, never indexed). Images keep their page's tier. Rows saved Weak before v4 (548 web pages, 14 pasted texts, 2 team notes on 19 Nov 2026) are re-judged by `correct_source_items` (dry run first; the write needs an approver and a reason). An approver can still set any fact's label by hand (`confidence_override`, S-local-11), e.g. for a fact backed only by a Weak host.

> **v5, S-local-82 + S-local-85 (owner decisions 19 Nov 2026):** a **FlytForce call, meeting or deal note** (`capture_kind` `crm_call` / `crm_note`, address `secura://crm-call|crm-note/<record id>`; never an email) is **Primary**: "one FlytForce record is enough, it makes a fact verified". It is never "the agency's own page" (`is_primary_publisher` false) and unsigned. Each record is its own origin; an edited record is a new version of the same origin; a "[Signal]" summary of a call we saved is not saved (one call, one source). The page reader keeps only agency facts (dock, stage, money, dates) and people's role, proof type and champion role from them (`extraction/rules/crm-scope.ts`). TS twin `decideSourceTier` (reason `crm_record`); SQL `source_tier_decide_many` v4 and `add_source_item` v9. Items saved Strong under S-local-82 were re-tiered by `correct_crm_record_tiers` (audited). CRM carrier items (`crm`) stay Weak.

> **v6 (owner decision 28, 23 Nov 2026: "any one source is also good from now on"):** **one Strong origin makes a fact Verified**, like one Primary origin (`rule_version 'confidence'` v2, `strongOriginsToConfirm` 1; was 2 in v1). Weak still never confirms. Contradiction (9.2) is unchanged: a contradicting origin of equal or higher tier still makes Sources disagree, a lower one only sets disputed. Likely now appears only if the parameter is raised again. Every live fact was relabelled the same day (`cleanup_recompute_labels`, audited: 2,043 facts Likely → Verified, 3 held by a person's override) and every account re-scored. Migration `20261123010000_confidence_one_source.sql`; TS default `DEFAULT_CONFIDENCE_PARAMS` follows.

### 9.2 Confidence labels

**Words (owner decision 7, 10 Nov 2026, V7):** the labels are renamed on screen **and in data**: Confirmed → **Verified** (`verified`), Likely → **Likely** (`likely`), Unverified → **Single weak source** (`single_weak_source`), Contradicted → **Sources disagree** (`sources_disagree`). The data rename ships as S-local-41; until it is applied the stored values keep their old names. Elsewhere in these rules "Confirmed" means Verified, "Unverified" means Single weak source and "Contradicted" means Sources disagree.

| Label | Computed when | Allowed use |
| --- | --- | --- |
| Verified (was Confirmed) | Meets 9.1 and every counted evidence row has a quote | Briefs and outreach |
| Likely | One Strong origin | Watchlist; re-check |
| Single weak source (was Unverified) | Weak sources only (since S-local-81 only an owner-listed weak host or a CRM carrier is Weak; a team note is Primary) | Research lead; never outreach |
| Sources disagree (was Contradicted) | Contradicting evidence from an origin of **equal or higher tier** than the best supporting origin [v0.3] | Held until a person resolves it |

Contradicted takes precedence over all others. [v0.3] A contradiction from a lower tier than the best support (a weak blog against an agency press release) does not change the label; the claim shows a **disputed** flag and both quotes side by side. AI-proposed evidence counts only after a person accepts it. [S-9, S-14 pending] A manual override is stored in `confidence_override` and shown as manual.

### 9.3 DFR stage ladder

First match wins, from the top. Only a source saying the program **is operating** sets Deployed; "will", "plans to" and "aims to" never do.

| # | Stage | Set when | Champion role | Brief approach |
| --- | --- | --- | --- | --- |
| 1 | Ended | Program stopped or contract lapsed | Running (past) | Learn why; win back |
| 2 | Expanded | More docks, sites or agencies added to a live program | Running | Expansion, add-on, displacement |
| 3 | Deployed | Operating DFR or dock program, confirmed | Running | Add-on or displacement |
| 4 | Procurement | RFI, RFP or tender published; budget line approved | Evaluating | Meet the spec; respect quiet period |
| 5 | Pilot | Trial or proof of concept announced or running | Evaluating | Win the pilot; shape requirements |
| 6 | Intent | Vision document, council discussion, grant application, conference interest | Researching | Educate; be the first credible voice |

**Stage v2: the stage only goes up (owner decision, 11 Nov 2026, S-local-45; replaces "most recent Confirmed" and "never below live").**
- **Order key:** the date the page's words state (S-local-12), else the page's publish date. The day we saved the page is never used to order facts.
- **Ended:** the newest Verified Ended with an order key ends the stage. An Ended with only a saved day ends nothing; it is listed on the account as "Ended, date to check" until a person gives the date from the page. A Verified fact in a later month restarts the stage; in the same month the Ended wins.
- **Stage** = the highest Verified stage (Expanded > Deployed > Procurement > Pilot > Intent) among the facts after the last Ended. A later lower fact never lowers it (Pilot after Procurement stays Procurement: bought for a trial). With no Ended, a fact with no order key still counts. Likely facts show, labelled, but never set the stage. The anchor is the newest fact at that stage (freshness, 9.5).
- **Expansion:** when the stage is Deployed or Expanded, a lower fact dated in a later month than the first fact at the current stage is the next round and shows as "Expansion: Intent / Pilot / Procurement / Deployed". It never changes the stage. When the new sites are live, an Expanded fact moves the stage.
- **Dock stage and Drone stage:** each stage fact says what it is about (`value.scope`): the dock or DFR programme (`dock`), or drones in general (`drones`, the default). Code sets it from the proof quote's words (`stageScopeFromWords`: the shared dock words, dock products by name and installed-drone phrases; never an aircraft name alone, owner 19 Nov 2026); a person can change it on the fact page, which locks it. **Dock stage** = this rule over the dock facts; **Drone stage** = over all stage facts. A dock fact alone does not set a Dock stage ("Not known yet"). Dock stage is what the Accounts list, the account key field, the stage rail, Markets, Signals and Priority use; SCUBA is unchanged.
- Code: `claims/rules/stage.ts` (`currentStage`, `dockStage`), `claims/rules/stage-scope.ts`; SQL: `v_dfr_account_profile` (`stage`, `dock_stage`, `expansion_*`, `dock_expansion_*`, `stage_held_ended`; migration `20261111220000_s_local_45_stage_v2.sql`); parity `tests/db/s-local-45-stage-v2.test.ts`.

### 9.4 Claim key and deduplication [v0.2]

> **v2, owner decision 25 (17 Nov 2026):** a dated `dock_deployment` or `stage` proof joins an existing fact of the same account, person, claim type and stage whose stated date is in the same month (year, for a year-precision date); docks also need the same maker and a compatible site (`claims/server/write/steps.ts` › `findDatedTwin`). Two Strong sources on one fact make it Verified (9.1). Other claim types keep the suggestion below. Existing duplicates: `scripts/dev/combine-twins.mts`.

> **v3 (19 Nov 2026, remediation plan Phase 3 item 1, S-local-67):** when a new proof joins an existing fact instead of making a new one (`claims/rules/fact-join.ts`, used by `claims/server/write/steps.ts`).
> - **Undated proof** (the page states no date for the fact): it joins only a fact that (1) has no stated date either, a dated fact never takes an undated proof; (2) says the same thing: docks the same maker, the same model when both name one, the same site (no site joins only no site) and the same count when both give one; tenders the same reference when both give one, else the same title; grants the same programme; initiatives the same title; waivers the same reference; people the same role title; stages the same stage; and (3) has a proof page seen within `undatedJoinMonths` (12, `rule_version 'claim_key'`) of the new page (publish date, else the day saved). Otherwise a new fact is created with the new values. A 2026 page about a pilot no longer joins a 2021 pilot; a tender no longer joins the newest tender; a role no longer joins any role.
> - **Dated proof** (docks and stages, v2 above): only within the stated month. A year-only date never combines, and a fact whose own date is year-only never takes a proof. Docks: the same maker (folded; a known maker named in the value counts as that maker, so "DJI Enterprise" = "DJI"), the same model when both name one, and the same site, where a dock with no site combines only with a dock with no site. Every fact in the month is looked at (was the first 10).
> - **AI suggestion groups:** each reader row with no group is its own fact, and every group key carries its agency (`extraction/rules/group-key.ts`). Before, all ungrouped rows of one run shared one key, so different people's or docks' facts merged in review and the first row won. Rows of one key about different people never make one fact (`groupAnswers`).

> **v4 (19 Nov 2026, owner, S-local-78): the same dock.** v3 split the same dock over spelling (the owner's review of the 49 planned dock splits found about half false). For `dock_deployment` only (`claims/rules/fact-join.ts` › `sameDock`, used by the write path and the clean-up planner):
> - **Model:** one key from the product list (`@/shared/dock-models`), only when the words name a dock product: "DJI Dock 3" = "DOCK3" = "Dock 3" = "DJI DJI Dock 3" = "DJI DOCK 3 / MATRICE 4TD"; "Dock1" = DJI Dock 1. An aircraft alone ("M4TD", "Matrice 3DT", "M30 Dock Version", "5TD") is **no model** (owner, 19 Nov 2026: an aircraft is not a dock), and so is a bare "DJI Dock" (no generation). No model is compatible with any model.
> - **Maker:** the maker key ("DJI Enterprise" = "DJI"); a dock model names its maker when the maker is Unknown. No maker given at all is compatible. **Unknown vs a named maker** is the same dock only with the same dock model (or neither names one) and the same place (or neither names one).
> - **Site:** folded, articles dropped (`siteStopWords`), then words that name no particular place (`genericSiteWords`: "selected police buildings", "the capital", "brannstasjoner", "recinto portuario", "OSP", "Puerto"…) and the agency's own name ("Calabria" for Calabria Region) dropped; both lists are `rule_version 'claim_key'` v2 params. The same place = the words of one are all in the other ("Kooy Sluis" ⊂ "de Kooy Sluis in Den Helder", "Vresse" ~ "Vresse-sur-Semois", "Feuerwache 4 - Schwabing" ~ "Schwabing") or one is the other's initials ("NPČS"). An empty or generic site joins a named one. Different places are different docks (Leeds vs Selhurst; Moen vs Kuurne; Schwabing vs Ramersdorf; Affligem vs Halle). The same roof written in two languages is not matched by words.
> - **Count:** never decides (counts change in a rollout); the fact keeps the newest stated count.
> - **Dates:** an undated dock proof also joins a **dated** dock fact of the same dock (a dock described again without a date is the same dock); a dock named by the same place or the same dock model ignores the 12-month window; a dock known only by its maker (or a generic site) keeps it. Stages and other types keep v3.
> - Clean-up dry run, 19 Nov 2026: dock splits 48 → 15 (11 accounts).

- **Key** = account + program + claim type + event month. [v0.2.2]
- A matching key **suggests** a merge; it never merges automatically. Two different pilots at one agency in the same month are possible.
- Copies of the same news are handled at the source-item level (`origin_item_id`), not by the claim key.
- Before the key check, URL normalisation and content hash catch exact duplicates: the same URL with the same hash is the same item. Semantic (pgvector) matching is [V2].

### 9.5 Freshness

- Every claim stores the **event date**, separate from the source's publish date.
- A Deployed stage with no evidence newer than 12 months shows as "stale" and enters the queue for a re-check. [PROPOSED]
- **Freshness bands (owner decision 5, 10 Nov 2026, V7):** a fact's age is measured from its known date (S-local-12): **Fresh** under 6 months, **Ageing** 6–12 months, **Stale** over 12 months. Cut-offs live in `rule_version 'freshness'` (`freshMonths: 6`, `staleMonths: 12`).
- Signal weight halves every 6 months with no new evidence. [V2, PROPOSED]


**Owner override (30 Oct 2026, S-local-12): dates true to the sources.** A claim's `event_date` exists only together with `date_quote` (the words on a saved page that state it) and that page, which must be proof for the claim. A date without a year, or relative words ("now", "nå", "derzeit", "on Thursday", "last week"), is **not** a stated date. Without one, the claim's **seen date** is the earliest supporting page's publish date, else the day it was saved. The **known date** is the stated date, else the seen date. Rules that order or age claims (9.3 current stage, SCUBA Urgency) use the known date. Screens say "since <date>" only for a stated date, otherwise "seen in an article from <date>" / "seen on a page saved <date>".
### 9.6 Contact status (owner decision 3, 10 Nov 2026, V7; replaces buying roles)

One field per person at an account. It replaces the buying roles below and the champion ladder in 9.8 (S-local-33, supersedes S-local-25).

| Contact status | Meaning | Set when |
| --- | --- | --- |
| Champion | Runs or pushes the drone or dock program and can carry Secura inside the agency | A person sets it; needs at least one Verified proof-of-involvement fact for this person at this account (**DB**) |
| Decision maker | Decides or signs off the purchase (was Economic buyer) | A person sets it |
| Drone advocate | Flies, trains or advises on drones; worth knowing, not the buyer (was Coach, Influencer, User) | A person sets it |
| Not relevant | Not a target (was Lost, or judged not relevant) | A person sets it |

AI may propose a status (page reader, `research_answer` field `contact_status`); it counts only after a person confirms it and then shows "Set by hand". A person who has left the account shows as **Former** from the closed employment record, not from this field; they stay a contact at their new account.

Migration of existing rows: Champion → Champion; Economic buyer → Decision maker; Coach, Influencer, User → Drone advocate; Lost → Not relevant; Candidate / Engaged with no buying role → no status (shown as "Not set").

<details><summary>Superseded: PRD buying roles</summary>

| Role | What they do |
| --- | --- |
| Champion | Influences the decision and pushes for Secura |
| Coach | Gives inside information but will not push |
| Influencer | Shapes opinion: technical advisor, consultant, SI, association leader |
| Economic buyer | Signs off on the money |
| User | Flies the drones; may have no say in buying |

</details>

### 9.7 Agency score and tier [PROPOSED]

> **v2, owner decision 25 (17 Nov 2026), replaces SCUBA:** Fit (0–100: segment from the agency type, level national / regional / local from the agency type unless a person set the size, country priority 9.14, proven drone programme) and Intent (0–100: per kind of buying signal the strongest fact, points × evidence factor × recency; DJI dock, dock tender, pilot or procurement, expanded, intent, deployed, grant, waiver, Champion or Decision maker known). Tier 1 = Fit and Intent ≥ cut-off (60), Tier 2 = one of them, Tier 3 = neither. Pure rule `accounts/rules/fit-intent.ts`; weights in `rule_version 'scoring'`. Live 17 Nov 2026 (S-local-56, tier rule A chosen by the owner after the dry run `scripts/dev/score-dry-run.mts`); every account is re-scored daily by the radar's `scoring` lane.

> **v3, owner decision 19 Nov 2026 (Tier 2 = option B, S-local-88):** Tier 1 = Fit ≥ cut-off **and** Intent ≥ cut-off (unchanged). Tier 2 = Intent ≥ cut-off, **or** Fit ≥ cut-off **and** Intent > 0 (`tier2IntentAboveWithFit`, 0; a negative value would be rule A). Tier 3 = the rest. Under rule A every well-fitting agency with no buying signal at all was Tier 2. One definition: `tierOf` in `accounts/rules/fit-intent.ts`; `save_account_score` computes the same from the same `rule_version 'scoring'` v2 params (parity test `tests/db/s-local-88-tier2-option-b.test.ts`). A tier set by hand (`fit_override`, S-local-79) always wins; scoring never changes it.

Five dimensions, each scored 0–3 with a cited claim, total out of 15. Weights are a [DECISION] after the dry run, and every change is logged in `rule_version`.

| Dimension | 0 | 3 |
| --- | --- | --- |
| DFR stage | No signal | Pilot or Procurement |
| Evidence strength | Weak only | Primary source |
| Scale | Single small unit | National agency or ministry |
| Champion found | None | Confirmed champion with kundali |
| Path in | Cold only | Warm intro, shared event or partner |

**Tiers:** Tier 1 = 11–15 (full kundali, personal outreach). Tier 2 = 7–10 (light research). Tier 3 = 0–6 (watchlist).

### 9.8 Champion promotion (superseded by 9.6 contact status, V7)

Kept for history. From V7 the ladder below is replaced by the contact status in 9.6; "Engaged" and lead progress from replies return only when outreach activity is connected.

1. **Candidate:** at least one Confirmed proof-of-involvement claim. **DB**
2. **Engaged:** a genuine reply or a held meeting (from activity). Set automatically.
3. **Champion:** has influence, a personal win, and has acted for Secura internally, as judged by the BD owner (lead or admin only).
4. **Lost:** left the role (employment closed) or said no.

### 9.9 Suppression

No brief is Ready for an agency that is an existing Secura or FlytBase customer, has an open deal, has an open Secura lead in the same program, or carries do-not-contact, or for an email that has opted out. **DB** (checked against `v_suppression_effective` in the RPC that sets Ready) [v0.2.2]

With no Voyager link (Option B), customer and open-deal rows are entered by hand. Each needs a source and a verified date, and expires after 90 days [PROPOSED] so it must be re-checked. Opt-outs keep a one-way hash of the email, so they survive a GDPR erasure. **[OPEN: legal sign-off and privacy-notice wording]**

### 9.10 Brief readiness (the five questions)

1. **Who is the account, and why them?**
2. **What is the trigger, and what does it mean** (stage and timing)?
3. **Who is the champion** (role, kundali)?
4. **What is the angle**, tied to something they said or did?
5. **What is the path in:** warm intro, shared event, partner or cold?

Any blank answer keeps the brief in Draft. **DB** (CHECK constraint)

### 9.11 Ownership

Every agency has one owner, stored as a user id (never a display name). Default: the Secura BD owner for its region. The owners outside EU are [OPEN].

### 9.12 Lead qualification [v0.3]

> **v2, owner decision 25 (17 Nov 2026):** the approachable contact needs no email ("we can find email later"); an email that has opted out (`v_suppression_effective`) still blocks. `lead_gate` / `v_lead_board` (S-local-55) and `leads/rules/approachable.ts` agree.

A lead is an agency that **has a DJI Dock and that we can approach**. Both parts are checked from data, then a person qualifies it.

| Part | Rule |
| --- | --- |
| **Has a DJI Dock** | At least one **Confirmed** `dock_deployment` claim at the agency itself with vendor DJI. A parent body's dock does not count; screens show it only as context ("DJI dock at parent") (S-local-30, owner decision 10 Nov 2026). Model (Dock 1, 2, 3) and count are recorded when the source states them [S-7 pending] |
| **We can approach** | At least one contact at the agency with contact status **Champion or Decision maker** (owner decision 2, 10 Nov 2026, V7; before V7: champion status Candidate or higher), a `person_email` with status valid, employment `last_verified_at` within 12 months, and neither the agency nor the email in `v_suppression_effective` |
| **Qualified by** | The Auto-accept job when `lead_gate` passes and `auto_qualify` is on (owner decision 23, 17 Nov 2026), shown as "Qualified automatically" with Undo; otherwise the owner, on the Leads page. Disqualifying or undoing takes a reason (wrong unit, dock decommissioned, champion unreachable, existing relationship, undone, other) |
| **Disqualify any account** | (S-local-69, owner, 18 Nov 2026) An approver or admin can disqualify an account that is not an MQL (never a target, a competitor's customer, out of scope) with the same reasons (`disqualify_account`). It shows as Disqualified on the Leads board and the account's Lead qualification card. While a person's disqualification (or an undone automatic MQL) is in force, the Auto-accept job never qualifies the account (`qualify_lead` hint `disqualified`); a person can still Qualify by hand. Undo (`undo_disqualify`, a person only) lifts a person's disqualification; an undone automatic MQL stays final |

**Dock maker (owner decision, 11 Nov 2026).** Every `dock_deployment` fact records a vendor:
- **A dock must be named (owner decision, 19 Nov 2026; replaces "dock-only aircraft count as a DJI dock" of 11 Nov 2026).** "Don't treat dock aircraft as docks; [a dock] should have the name dock or dock-related words." A `dock_deployment` fact needs words that name a dock: a dock word in any language we hold (`@/shared/dock-words`, built from saved pages), a dock product by name (DJI Dock 1–4, Skydio Dock…; `@/shared/dock-models`) or a drone installed at a fixed place (owner, 18 Nov 2026). An aircraft that flies from a DJI dock (Matrice 3D / 3TD, 4D / 4TD, 5TD, M30 Dock Version) never proves a dock by itself ("2 x DJI M4TD drones" is drones). When the words also name a dock, the aircraft tells the maker (`DJI`) and may stand as the model. Same rule in the dock check (extraction `dock-identity`), auto-accept (`looksLikeDock`), the stage scope (Dock stage) and Priority. Phrases that contain a dock word but are no drone dock (the Port of Antwerp-Bruges "DronePortal", a laptop or USB docking station) are left out (`DOCK_FALSE_FRIENDS`).
- **Maker not named → vendor `Unknown`.** When the page has dock words (rule 5 of the review rules) but names no maker, the fact is recorded with vendor `Unknown`. It counts as "Dock, maker not named", never as a DJI dock, and it is upgraded only when a page names the maker. A dealer or integrator (iRed, Colena / Heliguy, Coptrz) is never the vendor.
- A plain drone (M30T, M300, Mavic) is still never a dock.

**Progress after qualification:** Qualified → Contacted → Interested → Meeting → Pipeline entry, set only from activity, never backwards; Disqualified at any point with a reason (FR-LOOP-5). A pipeline entry is what the marketing plan calls a lead.

**Why a DJI Dock:** the V1 seed (DJI partner case studies) produces exactly this evidence, and a dock in place means the agency already runs or tests docked operations. Agencies with other dock brands, or at Intent and Pilot without a dock, stay as prospects and are not leads. **[OPEN: confirm with the Director; see 19]**

**Screen word (V7):** a qualified lead is shown as **Marketing qualified lead (MQL)**; `lead.status='qualified'` is unchanged in data.

**One standing, every reader (S-local-77, 19 Nov 2026).** The parts an account still misses are worked out once, in `v_lead_standing` (every account with any part: Tier 1/2, a lead row, a Verified DJI dock of its own, a Champion or Decision maker; any other account misses all three), and read by the Leads list and board (`v_lead_board`), Priority accounts, the Signals next step, the nightly change check and the Dashboard. **One step away** = exactly one part missing, at any tier: a Tier 3 or unscored account with a live Verified DJI dock and an approachable contact is one step away, missing Tier 1 or 2. TS twin `leads/rules/board-column.ts`; the Leads page's own check (`leadCandidate`) is the TS twin of the parts.

### 9.13 AI proposals [v0.3]

| Rule | Detail |
| --- | --- |
| Proposals, not facts | Every AI output is a proposal until it is accepted, by a person or by the Auto-accept job (owner decision 23). Rejected and undone proposals are kept, with their reason, for the quality metrics |
| Quote or nothing | An AI claim or evidence row needs a quote that appears in the saved page after normalisation (FR-SIG-6). No quote, no proposal |
| Closed vocabularies | AI picks claim types, stages, roles and stances only from the lists in this PRD; a value outside the list is rejected before review |
| One page at a time | AI reads one saved page per call and proposes only what that page states. It never combines pages into a fact |
| Stage words | "Will", "plans to", "aims to" and their equivalents in other languages never produce Deployed (9.3); the prompt and the review screen both show this rule |
| Measured | Acceptance rate per source, claim type and prompt version, weekly (NFR-14). A prompt change is a new prompt version |
| Same path as people [v0.3.1] | AI writes through the same functions and rules as a person (FR-AIC-3). A rule that applies to people applies to AI |
| Auto-accept with Undo [owner decision 23, 17 Nov 2026; replaces "No auto-accept"] | The Auto-accept job accepts suggestions that passed the quote check and belong to an account, through the same RPCs as a person (signed in as the `Auto-accept` user), and may qualify an MQL when `lead_gate` passes. Names link automatically only with exactly one same-country candidate ≥ 0.6 that no person dismissed; no account or person is created automatically. Every batch stays in the account's **Added automatically** list until a person keeps or undoes it; an undone suggestion is never proposed again. Separate audited switches: `auto_accept`, `auto_accept_facts`, `auto_accept_contacts`, `auto_accept_names`, `auto_qualify` |
| Undo-rate auto-pause [owner decision 23] | Replaces the acceptance-rate auto-pause: when more than 30% of reviewed batches for a source or prompt are undone over two weeks, auto-accept pauses for it and Slack is alerted |
| Gated changes [v0.3.1] | A new prompt or model goes live only through the test-set gate (FR-AIC-8) |
| No backlog pause [owner decision 19, 11 Nov 2026] | The page reader does not pause when many suggestions wait for review (the FR-AIC-10 queue limit is removed). Cost budgets, off switches and the auto-pause under the acceptance threshold still apply |

### 9.14 Country priority (owner decision 4, 10 Nov 2026, V7)

| Priority | Rule |
| --- | --- |
| High | 2 or more accounts in the country with a Verified DJI `dock_deployment` fact, and no binding flight or procurement rule that blocks DJI docks |
| Medium | 1 or more accounts with a DJI dock fact, and no ban on DJI for police or fire |
| Low | Everything else |

Hand-set Verified dock facts (`confidence_override`) count and are labelled "Set by hand". An approver can set a country's priority by hand with a reason (`country.priority_override`), shown as "Set by hand by X on date"; the computed value stays visible. A parent body's dock counts once, at the account that holds the fact (S-local-30). Cut-offs live in `rule_version 'country_priority'`. Pure rule `markets/rules/country-priority.ts`, parity with `v_country_market`.

### 9.15 Signal priority (owner decision 6, 10 Nov 2026, V7)

A signal is **Priority** (shown in amber, "act this week") only when it has been reviewed and is one of:

| Signal | Rule |
| --- | --- |
| New Verified DJI dock | A Verified DJI `dock_deployment` fact that happened within 30 days |
| Dock tender open or closing | A tender that mentions drones or docks was published within 30 days, or its deadline is 30 days away or less |
| Stage moved up | An account's Dock stage moves to Pilot, Procurement or Deployed (S-local-45) |
| Expansion at a DJI dock account | A plan, tender or pilot for more after the Dock stage went live, at an account with a Verified DJI dock fact, that happened within 30 days (S-local-45) |
| Champion or waiver change | A Champion or Decision maker joins or leaves an account; a waiver is issued or expires within 90 days |

**When it happened, not when we saved it (S-local-77):** a fact is dated by its stated event date, else the publish date of its first proof page; never the day it was saved or accepted. An undated fact is never "new". A tender is dated by its own publish date (not the day we first saw it), a waiver by its issue date. Every window ends today: a date after today is never recent. Unreviewed rows ("Pending review") are never Priority. At most 10 Priority signals show per person; the rest roll up by type and country. Windows (30 and 90 days, cap 10) live in `rule_version 'signal_priority'`. Pure rule `recommendations/rules/signal-priority.ts`, parity with `v_signal`.

### 9.16 Radar schedule (owner decision 20, 12 Nov 2026)

Every account is searched again on a set cadence by the radar worker. Params in `rule_version 'radar'`; code `collectors/rules/radar.ts` (`radarBand`, `watchCadenceDays`, `watchQueryLimit`, `isDue`, `dueOrder`).

| Band | Accounts | Searched every | Searches per run |
| --- | --- | --- | --- |
| priority | Tier 1–2, a lead, or a Verified DJI dock fact | 1 day | all template searches |
| tier3 | Tier 3 | 7 days | first 6 |
| other | not scored | 14 days | first 3 |

**Only priority accounts search Google News one by one** (`newsWatchBands`, owner 12 Nov 2026 after Google blocked the first test); Tier 3 and unscored accounts are covered by the **country news searches** (one set of about ten per country and language with at least 20 accounts, `countryNewsQueries`, feeds "News: <CC> (<lang>)") and their own web watch. Country sources and registers run daily. The band is read from the account's current values each time the due list is built, so an account speeds up as soon as it is scored or a dock is verified. Merged-away and Never-blocked accounts are skipped. A news search opens only items published since the last run (two days of overlap; first run one year back), newest first, at most 10. Google News calls are at least 1.5 s apart and Firecrawl stays at 12 calls a minute (the plan allows 15), shared by every caller in the process. A Google block (429 or its 503 page) pauses Google for 15 minutes and the feed's remaining searches go to **Firecrawl news** (no strike for a block it routed around); a Firecrawl 429 waits for the minute to reset and tries once more. A decoded Google link is never decoded again in the same process. No proxies: blocks are never worked around (owner, 12 Nov 2026). Nothing the radar saves is a fact until a person accepts it.
