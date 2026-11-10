# claims — spec (verbatim from PRD v0.3.1)

> **Role names:** where the PRD text below says "lead" as a *role* (e.g. "a lead or admin"), read **approver**. Renamed by owner decision, 29 Oct 2026.

### 8.3 Claims and verification (SIG) [v0.2]

| ID | Requirement |
| --- | --- |
| FR-SIG-1 | A claim holds: claim type, subject agency, optional subject person, value, DFR stage (for stage claims), event date and its precision, owner, next action, due date, status. [V1] |
| FR-SIG-2 | Every evidence row stores the exact quote in the original language, about 30 characters before and after it (so the app can highlight it in the saved page), an optional translation, and a stance (supports or contradicts). One page can give a claim more than one quote, for example one that supports and one that contradicts. [V1] [v0.2] |
| FR-SIG-3 | Confidence is computed from evidence by rule 9.1 and stored. A lead or admin may override it; an override is stored separately and shown as manual. [V1] |
| FR-SIG-4 | A new claim whose key (9.4) matches an existing claim is offered as a merge; a person decides. [V1] |
| FR-SIG-5 | Evidence with stance "contradicts" sets confidence to Contradicted and shows both quotes side by side until a person resolves it. [V1] |
| FR-SIG-6 | AI-extracted evidence is kept only if its quote appears in the source item's saved snapshot. Both sides are normalised first (Unicode NFKC, collapsed whitespace, straight quote marks, hyphenation joined). A quote that still does not match is rejected and logged with the run. Port the pattern of Voyager's `quoteInDoc` and `acceptFact`. [V1] [v0.3] |
| FR-SIG-7 | The signal queue lists claims with no owner or no confidence decision, oldest first, with the count in the menu badge. [V1] |
| FR-SIG-8 | **Review queue.** [V1] [v0.3] Every AI proposal (mention, claim, evidence quote, copy link, kundali claim) waits in the Review queue, grouped by source page, with its quote highlighted in the saved text. The owner accepts, edits or rejects it. A rejection takes a reason code (wrong entity, not in text, overstated, outdated, irrelevant, duplicate). [S-8, S-9 pending] |
| FR-SIG-9 | **What AI may never do.** [V1] [v0.3] AI never sets or overrides confidence, never marks a copy link as final, never creates an account, person or edition, never changes champion status, brief status or lead status, and never sends anything. It writes proposals only. |
| FR-SIG-10 | **AI provenance.** [V1] [v0.3] Every AI proposal records the run, model and prompt version that produced it, so acceptance rates can be compared across prompts and models. [S-8 pending] |
| FR-SIG-11 | **Copy suggestions.** [V1] [v0.3] AI suggests when a page copies, translates or summarises an earlier page, naming the root. The owner confirms before the origin link counts for rule 9.1. [S-1 pending] |
| FR-SIG-12 | **Structured claim values.** [V1] [v0.3] Each claim type has a fixed set of fields for its `value` (for example `dock_deployment`: vendor, model, count, site). AI output that does not fit the claim type's fields is rejected before it reaches the queue. [S-7, S-12 pending] |

*Acceptance:* a claim cannot reach Confirmed without at least one evidence row that has a quote. An AI quote that is not in the saved page never reaches the Review queue. An AI proposal cannot change confidence until a person accepts it. [v0.3]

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
