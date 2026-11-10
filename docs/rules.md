# Secura Intelligence — Business rules

> Extracted verbatim from [PRD.md](./PRD.md) v0.3.1 (section 9). Do not edit here without editing the PRD; the PRD is the source of truth.

## 9. Business rules catalogue

Each rule lives in one pure module with a table-driven test. Where marked **DB**, the database enforces it too. Thresholds marked [PROPOSED] are tested in the dry run.

### 9.1 Source tiers and the confirmation rule

| Tier | Examples | Alone enough to confirm? |
| --- | --- | --- |
| **Primary** | The agency's own site or press release, procurement portal, regulator database, government gazette, council minutes, the person's own post | Yes |
| **Strong** | Established national or trade press with a named author; a DJI partner case study naming the agency | Needs one more independent origin |
| **Weak** | Blogs, aggregators, vendor marketing, AI-generated pages, forums | Never; a lead to check only |

**Rule:** a claim is Confirmed with one Primary source, or Strong sources from **two different origins**. [v0.2]

**Origin** of a source item = `coalesce(origin_item_id, id)`: the root original, or the item itself if it copies nothing. All items with the same origin count as one source, at the tier of the best item among them. A copy of a copy points to the root, never to the middle copy (enforced by a trigger). [v0.2]

### 9.2 Confidence labels

| Label | Computed when | Allowed use |
| --- | --- | --- |
| Confirmed | Meets 9.1 and every counted evidence row has a quote | Briefs and outreach |
| Likely | One Strong origin | Watchlist; re-check |
| Unverified | Weak sources only | Research lead; never outreach |
| Contradicted | Contradicting evidence from an origin of **equal or higher tier** than the best supporting origin [v0.3] | Held until a person resolves it |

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

An agency's current stage is its **most recent Confirmed** stage claim by event date (`v_dfr_account_profile`). [v0.3] The ladder order above breaks ties only between claims in the same month, and decides which words set a stage. A 2022 "Ended" never outranks a 2026 "Deployed". Likely stage claims show, labelled, but do not set the stage. [S-15 pending]

### 9.4 Claim key and deduplication [v0.2]

- **Key** = account + program + claim type + event month. [v0.2.2]
- A matching key **suggests** a merge; it never merges automatically. Two different pilots at one agency in the same month are possible.
- Copies of the same news are handled at the source-item level (`origin_item_id`), not by the claim key.
- Before the key check, URL normalisation and content hash catch exact duplicates: the same URL with the same hash is the same item. Semantic (pgvector) matching is [V2].

### 9.5 Freshness

- Every claim stores the **event date**, separate from the source's publish date.
- A Deployed stage with no evidence newer than 12 months shows as "stale" and enters the queue for a re-check. [PROPOSED]
- Signal weight halves every 6 months with no new evidence. [V2, PROPOSED]


**Owner override (30 Oct 2026, S-local-12): dates true to the sources.** A claim's `event_date` exists only together with `date_quote` (the words on a saved page that state it) and that page, which must be proof for the claim. A date without a year, or relative words ("now", "nå", "derzeit", "on Thursday", "last week"), is **not** a stated date. Without one, the claim's **seen date** is the earliest supporting page's publish date, else the day it was saved. The **known date** is the stated date, else the seen date. Rules that order or age claims (9.3 current stage, SCUBA Urgency) use the known date. Screens say "since <date>" only for a stated date, otherwise "seen in an article from <date>" / "seen on a page saved <date>".
### 9.6 Buying roles

| Role | What they do |
| --- | --- |
| Champion | Influences the decision and pushes for Secura |
| Coach | Gives inside information but will not push |
| Influencer | Shapes opinion: technical advisor, consultant, SI, association leader |
| Economic buyer | Signs off on the money |
| User | Flies the drones; may have no say in buying |

### 9.7 Agency score and tier [PROPOSED]

Five dimensions, each scored 0–3 with a cited claim, total out of 15. Weights are a [DECISION] after the dry run, and every change is logged in `rule_version`.

| Dimension | 0 | 3 |
| --- | --- | --- |
| DFR stage | No signal | Pilot or Procurement |
| Evidence strength | Weak only | Primary source |
| Scale | Single small unit | National agency or ministry |
| Champion found | None | Confirmed champion with kundali |
| Path in | Cold only | Warm intro, shared event or partner |

**Tiers:** Tier 1 = 11–15 (full kundali, personal outreach). Tier 2 = 7–10 (light research). Tier 3 = 0–6 (watchlist).

### 9.8 Champion promotion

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

A lead is an agency that **has a DJI Dock and that we can approach**. Both parts are checked from data, then a person qualifies it.

| Part | Rule |
| --- | --- |
| **Has a DJI Dock** | At least one **Confirmed** `dock_deployment` claim at the agency itself with vendor DJI. A parent body's dock does not count; screens show it only as context ("DJI dock at parent") (S-local-30, owner decision 10 Nov 2026). Model (Dock 1, 2, 3) and count are recorded when the source states them [S-7 pending] |
| **We can approach** | At least one champion at the agency with status Candidate or higher, a `person_email` with status valid, employment `last_verified_at` within 12 months, and neither the agency nor the email in `v_suppression_effective` |
| **Qualified by** | The owner, on the Leads page. Disqualifying takes a reason (wrong unit, dock decommissioned, champion unreachable, existing relationship, other) |

**Progress after qualification:** Qualified → Contacted → Interested → Meeting → Pipeline entry, set only from activity, never backwards; Disqualified at any point with a reason (FR-LOOP-5). A pipeline entry is what the marketing plan calls a lead.

**Why a DJI Dock:** the V1 seed (DJI partner case studies) produces exactly this evidence, and a dock in place means the agency already runs or tests docked operations. Agencies with other dock brands, or at Intent and Pilot without a dock, stay as prospects and are not leads. **[OPEN: confirm with the Director; see 19]**

### 9.13 AI proposals [v0.3]

| Rule | Detail |
| --- | --- |
| Proposals, not facts | Every AI output is a proposal until a person accepts or edits it. Rejected proposals are kept, with their reason, for the acceptance metrics |
| Quote or nothing | An AI claim or evidence row needs a quote that appears in the saved page after normalisation (FR-SIG-6). No quote, no proposal |
| Closed vocabularies | AI picks claim types, stages, roles and stances only from the lists in this PRD; a value outside the list is rejected before review |
| One page at a time | AI reads one saved page per call and proposes only what that page states. It never combines pages into a fact |
| Stage words | "Will", "plans to", "aims to" and their equivalents in other languages never produce Deployed (9.3); the prompt and the review screen both show this rule |
| Measured | Acceptance rate per source, claim type and prompt version, weekly (NFR-14). A prompt change is a new prompt version |
| Same path as people [v0.3.1] | AI writes through the same functions and rules as a person (FR-AIC-3). A rule that applies to people applies to AI |
| No auto-accept [v0.3.1] | AI output never counts without a person's accept or edit (FR-AIC-4) |
| Gated changes [v0.3.1] | A new prompt or model goes live only through the test-set gate (FR-AIC-8) |

