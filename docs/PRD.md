# Secura Marketing Intelligence (Secura Dock Radar): Product Requirements Document v0.3.1

29 October 2026 · @Bhim

## 0. Document control

| Field | Value |
| --- | --- |
| Product | Secura Marketing Intelligence (named "Secura Dock Radar" in the Secura marketing plan) |
| Program | Secura DFR (Drone as First Responder), Channel 02: Outbound and champion intelligence |
| Owner | Author of this document |
| Sponsor | Director, Business Development **[OPEN: confirm name]** |
| Primary consumer | Secura pod BD owner (Rohan Pisipati, EU) and Secura marketing channel owners |
| Status | **v0.3 draft for review.** Nothing in this PRD is built yet unless tagged [REUSE]. Appendix G (database) is unchanged from v0.2.2; requirements that need a schema change are marked **[S-n pending]** |
| Parent plan | Secura Go-to-Market Map, final flow agreed 28 October 2026 |
| Base system | **Standalone app (Option B, decided 29 October 2026)**: own repo and Supabase project. Voyager is a reference and a future read-only sync source (section 14) [v0.2.1] |
| Audience | (1) Director of BD and Secura team, to agree scope. (2) Ashish, to agree how it relates to Voyager. (3) A coding agent, to build it |

### 0.1 How to read this document

Sections 1–7 cover **why** and **who**. Sections 8–9 cover **what**. Sections 10–15 cover **how**. Sections 16–20 cover **risks, plan and build order**. Appendix G is the database specification. Section 10.6 explains the role of scrapers, collectors and AI. [v0.3] Requirements are numbered `FR-<module>-<n>` (functional) and `NFR-<n>` (non-functional).

Each choice still to be made is tagged **[DECISION]** with a recommendation. All [DECISION] and [OPEN] items are collected in section 19.

### 0.2 Legend

| Tag | Meaning |
| --- | --- |
| **[V1]** | In the first release |
| **[V2]** / **[LATER]** | Planned after V1 |
| **[REUSE]** | Exists in Voyager and is used as-is (Voyager build only) |
| **[ADAPT]** | Exists in Voyager but needs changes for public safety |
| **[NEW]** | Does not exist anywhere yet |
| **[DECISION]** | A choice the sponsor must make; a recommendation is given |
| **[OPEN]** | A fact or input still missing |
| **[ASSUMPTION]** | Treated as true until confirmed |
| **[v0.2]** | Changed or added in v0.2 |
| **[v0.2.1]** | Changed or added in v0.2.1 |
| **[v0.3]** | Changed or added in v0.3 |
| **[v0.3.1]** | Changed or added in v0.3.1 |
| **[S-n pending]** | Needs schema change S-n, proposed for review and not yet written into Appendix G |

### 0.3 Revision history

| Version | Date | Change |
| --- | --- | --- |
| 0.1 | 29 October 2026 | First draft, from the working sessions, the Voyager PRD, the Voyager IA review and the Secura marketing plan |
| 0.3.1 | 29 October 2026 | Human control and AI alignment: the app works fully with AI switched off; people and AI share one write path; no auto-accept; off switches per step and source; a test set of known answers and a go-live gate for every prompt or model change. Voyager comparison updated from a second code read. Sections 0.5 (rows 35–40), 2.3, 3.2, 7.2, 8.11, 9.13, 10.6, 10.7, 12, 13, 15.2, 16, 18, 19, 20 |
| 0.3 | 29 October 2026 | AI-first collection with human quality control: Firecrawl and ScraperAPI collectors, AI extraction and the Review queue move into V1. New lead definition (a DJI Dock plus a champion we can approach). Rules 9.2 and 9.3 corrected. Schema changes proposed separately, not applied. See 0.5 |
| 0.2.2 | 29 October 2026 | Design pass over every table (Appendix G.0): one hierarchy, survivorship rule, `rule_version` replaces `rule_change`, hand-off exclusive arc, brief `outcome_stage`, `v_suppression_effective`, dated relationships and memberships, program on leads, JWT role for RLS, audit lineage. Sections 0.4 (row 24), 8.4, 8.8–8.10, 9.4, 9.9, 10.2, 13, 14.4 and Appendix F–G updated. Tagged [v0.2.2] |
| 0.2.1 | 29 October 2026 | Architecture decided: standalone app (Option B), modular monolith, generic `account` with per-program profiles (`organization` renamed), RPC + RLS write path kept. Sections 0.4 (rows 20–23), 1, 5, 7.2, 8.4, 10, 14, 18, 19, 20 and Appendix G updated. Tagged [v0.2.1] |
| 0.2 | 29 October 2026 | Feasibility review applied. Smaller V1. New data model (claims and evidence, person identity, dated employment). Full standalone schema. Database-level security, jobs and identity rules. Corrections to the inherited Voyager gaps. See 0.4 |

### 0.4 What changed in v0.2

This version applies a feasibility review of v0.1, a sales, marketing and engineering review of the Voyager PRD, a database review, and research on how comparable platforms model their data (Attio, Twenty, Atomic CRM, HubSpot, Salesforce, People Data Labs, UserGems, Common Room, Wikidata, GovSpend).

| # | Improvement | Why | Where |
| --- | --- | --- | --- |
| 1 | **V1 cut to the core loop:** signal → champion → brief → outcome. Hand-offs, scoring weights, learning reports and five of the seven languages move to V2 | One researcher produces 4–6 briefs a week. Verification time is the bottleneck, not tooling | 7.1, 20 |
| 2 | **Claims and evidence replace separate signal, evidence and kundali tables.** Every fact is a `claim` with one or more quoted `claim_evidence` rows (the Wikidata pattern: statement + references + rank) | One evidence model for agencies and people. It avoids a table that points at three different parents | 10, G |
| 3 | **Confidence is computed, not typed.** `source_item.origin_item_id` links copies to the original press release. Rule 9.1 counts distinct origins | Makes "ten copies of one press release count as one source" enforceable | 9.1, 9.4 |
| 4 | **Person identity is separate from the job.** `person`, `person_email` and `employment` (with start date, end date and `last_verified_at`) | Champions move between agencies, and about 20% change jobs each year (UserGems). One-row-per-contact-per-account loses that history | 8.5, G |
| 5 | **A champion is a relationship, not a person type.** `champion` = person × agency, carrying champion role, buying role and status (the HubSpot, Salesforce and Attio pattern) | An SI consultant can be an Influencer at two agencies at once | 8.5 |
| 6 | **Multilingual organisation matching.** An `org_alias` table plus `pg_trgm` and `unaccent` | Agencies often have no own domain or share a government one. Native names must resolve to one record | 8.4, G.5 |
| 7 | **Brief readiness and claim confirmation enforced in the database** with CHECK constraints and RPC functions | The rules hold for the app, scripts and AI agents alike | 9.10, G.4 |
| 8 | **Row-level security on every Secura table from day one.** Writes only through audited RPC functions | Secura stores names and statements of public officials, under GDPR in the EU | NFR-9, G.6 |
| 9 | **`job_run` table, kill switch per job, no overlapping runs** | Voyager's scheduler state lives only in memory, and its key pipeline steps are manual scripts | 12, G.7 |
| 10 | **Status columns use `text` + CHECK, not Postgres enum types** | Values will change after the dry run, and enum values are hard to remove | G.4 |
| 11 | **Structured campaign metadata.** Region, wing and motion are stored as columns, not only parsed from the `DR_SEC_` name | Campaign names are a fragile source of reporting truth | 15.3 |
| 12 | **No placeholder money in Secura reporting.** Voyager's $4,499 default deal value is labelled as an estimate and excluded from Secura totals | Estimated pipeline must not be shown as real opportunity value | 15.4 |
| 13 | **Keep / change / retire / undecided status for every reused Voyager behaviour** | An as-built document cannot tell a coding agent which behaviour is approved | 11.1 |
| 14 | **Inherited gap #1 corrected.** The pod classifier already matches many native terms (polícia, polizei, feuerwehr, bombeiros, guardia civil). GNR still misses because "guarda nacional" is absent. That is a one-line fix | v0.1 overstated the gap | 17 |
| 15 | **Full standalone schema** with example rows, ownership matrix, RLS matrix, identity and merge rules, and volumes | So the build-on-Voyager versus standalone decision can be made on real designs | 14, Appendix G |
| 16 | **One ingestion path for every entry point.** Land raw → extract mentions → resolve → claims → views. Five entry points: pasted URL, CSV import, scheduled collector, webhook, AI agent | v0.1 said "match or create" but never said where unmatched names wait or who creates a record | 10.4 |
| 17 | **Accounts are created only from a resolved mention or an approved import row**, through one function that records which source created them. Webhooks never create accounts | Every account traces to a source; no silent duplicates from replies or imports | 8.4 |
| 18 | **Events split into series and editions.** `event_series` holds what repeats (name, organiser, cadence, usual month); `event_edition` holds one year's dates, city and status. Next year's edition can exist as "expected" | Events recur every year. Dates belong to an edition, and ranking belongs to the series. Same pattern as schema.org `EventSeries` and Wikidata series and editions. Voyager's `conferences` table has the flaw this fixes | 8.7, G |
| 19 | **The evidence layer is defined as five tables with five jobs** (where we look, what we fetched, who it names, what we believe, why we believe it), with two separate branches leaving every page: identity (`mention`) and truth (`claim_evidence`). Source items are versioned and immutable; origins always point to the root; quotes are anchored with prefix and suffix; one page can give a claim several quotes | Names must never count as proof, and evidence must point at the exact text it quoted. Patterns from W3C PROV, W3C Web Annotation, nanopublications and Wikidata | 9.1, 10.5, G |
| 20 | **[v0.2.1] Option B decided: standalone app** with its own repo (`secura-intelligence`) and Supabase project. No Voyager link in V1 | Independent pace, and a model not bent around Voyager's account and contact tables | 14, 19 |
| 21 | **[v0.2.1] Modular monolith.** One Next.js app; one folder per module with its own spec, rules and a single public entry; lint blocks imports into another module's internals | Each coding-agent task needs one folder and one spec, not the whole repo; services would add network calls and contracts with no scale need | 14.4, 20.1 |
| 22 | **[v0.2.1] `organization` renamed `account`, and DFR fields split out.** `account` holds only facts true of any organisation; `agency_type`, `size_band`, `tier` and `score` move to `account_dfr_profile`; claims carry `program`, and claim type `dfr_stage` becomes `stage` | Secura will run programs beyond DFR. A new program adds its own profile table and rules without touching DFR | 5, 10, G |
| 23 | **[v0.2.1] RPC + RLS write path confirmed** for the standalone build (no ORM that bypasses RLS) | Rules hold for the app, scripts and V2 agents alike | 14.5, G.4, G.6 |
| 24 | **[v0.2.2] Design pass over every table.** One hierarchy; manual-wins survivorship with lineage; versioned rules (`rule_version`, per program); hand-offs with real foreign keys; brief outcome split from brief status; suppression that also covers Secura's own open leads and expires stale manual rows; dates on relationships and memberships; one open lead per account and program; role in the JWT for RLS | Every derived value (confidence, score, tier, champion status, brief outcome) now follows one pattern: computed, cached, separately overridable, and tagged with the rule version that made it | G.0, G |

### 0.5 What changed in v0.3

The owner's job changes from typing every fact to checking what AI finds. Collectors fetch pages, AI proposes names, claims and quotes, and the owner accepts, edits or rejects each proposal. Nothing AI writes counts as true until a person accepts it.

| # | Change | Why | Where |
| --- | --- | --- | --- |
| 25 | **AI extraction moves from V2 to V1.** AI proposes mentions, claims, quotes, copy links and kundali claims; the owner reviews them in a new Review queue | One owner cannot type every fact. Checking is faster than writing, and the database already refuses claims without a quote | 2.3, 7.1, 7.2, 8.3, 10.6 |
| 26 | **Firecrawl and ScraperAPI are the V1 collectors.** Firecrawl crawls DJI partner sites and saves clean page text; ScraperAPI runs saved native-language searches and fetches pages that block plain requests | V1 needs automated fetching. Voyager has both tools but never uses Firecrawl and never saves ScraperAPI output | 8.2, 11.2, 12 |
| 27 | **New lead definition:** an agency with a Confirmed DJI Dock and at least one champion we can approach. What the marketing plan calls a lead (interest shown, entered the CRM) is now called a **pipeline entry** | The intelligence output must be countable before outreach starts | 3.3, 5, 9.12, 15.1 |
| 28 | **Radar yield and cost caps.** Each collector reports what share of its pages produced an accepted claim, and what it cost. Low-yield collectors switch off first | AI can create Voyager's 1,074-unread problem in a week | FR-SRC-11, FR-SRC-12, NFR-10 |
| 29 | **AI quality is measured.** Acceptance rate per source, claim type and prompt version, reported weekly | The owner's review is the quality gate; its results show whether AI is helping | NFR-14, 15.2 |
| 30 | **Rule 9.3 corrected:** an agency's stage is its most recent Confirmed stage, not the highest-ranked one | v0.2 let a 2022 "Ended" claim outrank a 2026 "Deployed" claim | 9.3 |
| 31 | **Rule 9.2 corrected:** a contradiction overrides support only from an equal or higher tier | One weak blog could block a claim backed by a primary source, and AI stance tagging would make this frequent | 9.2 |
| 32 | **Quote check uses normalised text** (Unicode form, whitespace, quote marks) | Exact matching rejects correct AI quotes because of line breaks and smart quotes | FR-SIG-6 |
| 33 | **Section 10.6: role of scrapers, collectors and AI**, with the Voyager comparison and the patterns to port | Voyager automates first and lets people catch up; Secura proposes first and lets people decide | 10.6 |
| 34 | **Schema changes proposed, not applied.** Appendix G stays as v0.2.2 until the proposals are reviewed | The owner reviews database changes before they are written | 19 |
| 35 | **[v0.3.1] Manual first, AI optional.** Every step AI does can be done by a person on the same screen, with the same result. With all AI switched off, every V1 journey still completes | AI will fail, run out of budget or be switched off. Research must never stop because of it | 2.3, 8.11, 10.7, NFR-17 |
| 36 | **[v0.3.1] One write path.** AI proposals and manual entries go through the same functions and rules; only `captured_via` differs | A separate AI path is where Voyager's unchecked writes come from | 8.11, 9.13 |
| 37 | **[v0.3.1] No auto-accept.** Nothing AI proposes counts until a person accepts it; there is no "AI decides" mode | Voyager's next-step "AI decides" mode and meeting extraction write without a person | 8.11 |
| 38 | **[v0.3.1] Off switches at three levels:** all AI, each AI step, each source | A misbehaving step can be stopped without stopping the others | 8.11, 12 |
| 39 | **[v0.3.1] Test set and go-live gate.** About 50 dry-run pages with known answers, kept in the repo. A new prompt or model goes live only if it scores at least as well as the live one | Voyager tracks prompt versions but never measures AI accuracy against known answers | 10.7, FR-AIC-7, FR-AIC-8 |
| 40 | **[v0.3.1] One prompt, one job.** Separate, versioned prompts for names, claims, copies and kundali drafts | Voyager's legacy radar runs one 392-line prompt that scores and extracts in a single call | 9.13, 10.7 |

## 1. Executive summary

Secura Marketing Intelligence finds the drone champions inside public safety agencies, proves why each one matters now, and gives Secura a short list of verified people to reach. It is the intelligence layer under Secura's outbound channel, and later the data source for three other marketing channels.

Secura sells a DFR platform to police, fire, ministries of interior and ministries of defence. It reaches agencies **through the drone champions inside them**: the people researching, evaluating or running DFR programs.

**Lead [v0.3]:** an agency that has a DJI Dock (a Confirmed claim) and at least one champion we can approach (verified email, recently verified in role, not suppressed). Leads are the intelligence output. What the marketing plan counts as its outcome (interest shown, entered the CRM) is called a **pipeline entry** here (9.12, 15.1).

The product does six things:

1. **Lists the universe** of target agencies by region.
2. **Collects and verifies claims** of DFR adoption. Collectors fetch pages, AI proposes claims with quotes, and the owner accepts or rejects them. Every accepted claim carries quoted evidence, a DFR stage and a computed confidence. [v0.3]
3. **Finds champions** through proof of involvement, not job titles.
4. **Builds a kundali** (profile) for each high-value champion, from verified claims.
5. **Produces a champion brief** per person, ready for a hand-crafted email, with an owner and a next action.
6. **Feeds other channels** [V2]: events to Thought leadership, communities to Peer learning, SIs to Partnerships, competitor customers to Inbound.

**V1 scope [v0.3]:** DJI partner case studies as the seed, fetched by Firecrawl and ScraperAPI; AI-proposed mentions, claims and quotes, reviewed by the owner; claims with quoted evidence; candidate champions with dated employment; leads; kundalis for Tier 1 champions (AI draft, owner verifies); five-question briefs; outcomes from replies and meetings.

**Build decision [v0.2.1]:** a standalone app with its own Supabase project (Option B, section 14), built as a modular monolith. Accounts are generic, so Secura can add programs beyond DFR. DFR-specific fields sit in a per-program profile.

**The one-sentence product:** *"Show me which public safety drone champions to talk to, prove why now with verified evidence, and tell every Secura channel where those champions are."*

## 2. Problem statement and background

Secura cannot yet see which public safety agencies are moving on DFR, or who inside them drives it. Research done by hand produces unverified, duplicated data.

### 2.1 The problem

| Pain (today) | Consequence |
| --- | --- |
| Manual research returns news that is copied, overstated or out of date | Duplicate records and wrong facts reach outreach |
| By the time a tender is public, the agency has written its requirements | Secura competes on terms shaped by someone else |
| Voyager reads public safety accounts through an industrial lens (GNR: pod "Spectrum", Fit "Unscored", 6 of 7 contacts without a tier) | Secura accounts are mis-routed and unscored |
| A person in Voyager is a contact with a seniority tier, tied to one account, with no job history | No way to tell who will advocate for Secura, or follow them when they move |
| Voyager's news radar scored 1,077 articles and 1,074 were never triaged (19 September 2026) | More signals than people read. Volume without owners is waste |
| Thought leadership, Peer learning and Partnerships each wait on champion data | Their 2027 plans are built on guesses |

### 2.2 Why now

- **Secura launches on 16 November 2026**, with the Dronestars event on 7 November. Outbound needs a target list from launch.
- **Dock Radar V1 is a priority-1 item** in the agreed marketing plan (28 October 2026).
- **The 2027 event roadmap** is to be built from "the events where our champions already speak and attend".

### 2.3 Product principles

1. **Evidence or nothing.** No claim enters without a source link and a supporting quote.
2. **Champions, not titles.** A person counts because of their role in a DFR program, proven by a source.
3. **Timing over volume.** Every claim says how close the agency is to buying. Fewer, sharper signals beat more.
4. **Every claim has an owner and a next action.** A flagged signal nobody acts on is a defect.
5. **Machines collect and propose, humans decide.** [v0.3] Collectors fetch, AI proposes names, claims and quotes, and the owner accepts, edits or rejects. AI output is a proposal until a person accepts it. The owner's job is quality control.
6. **One definition per rule**, in one module, enforced in the database where possible. [v0.2]
7. **Native language first.** Search and read in the agency's own language; never trust a translated keyword.
8. **Capacity before coverage.** [v0.2] No new source is added unless the triage and review queues are at 100% coverage. [v0.3]
9. **Every collector earns its place.** [v0.3] Each collector shows its yield (pages that produced an accepted claim) and its cost. The weakest switch off first.
10. **Manual first, AI optional.** [v0.3.1] The app works end to end with AI switched off. AI makes the owner faster; it is never the only way to do a step, and it never has the last word.

## 3. Goals, non-goals and success metrics

### 3.1 Goals

| ID | Goal | Release |
| --- | --- | --- |
| G1 | Maintain a **universe list** of target agencies per region, with parent bodies | V1 seed, V2 full |
| G2 | Capture **verified claims** of DFR adoption, each with quoted evidence, event date, DFR stage and computed confidence | V1 |
| G3 | Maintain a **live champion database**: people tied to a DFR program by evidence, with dated employment | V1 |
| G4 | Build a **kundali** for every champion at a Tier 1 account | V1 |
| G5 | Produce a **champion brief** per champion, with an owner and next action | V1 |
| G8 | Turn agencies with a DJI Dock and a reachable champion into **leads** (9.12) [v0.3] | V1 |
| G9 | Let AI do the first pass of research, with every finding **reviewed by a person** before it counts [v0.3] | V1 |
| G6 | **Feed the other channels**: events, communities, SIs and competitor customers | V2 [v0.2] |
| G7 | **Learn from outcomes**: which signals and sources led to replies, meetings and leads | V1 logging, V2 reporting [v0.2] |

### 3.2 Non-goals

- Replacing Lemlist as the sender or FlytForce as the deal system.
- Automated sending. Every email is hand-crafted in V1. AI drafting is [V2].
- AI deciding what is true. [v0.3] AI proposes; only a person accepts a claim, links a copy or creates a record.
- Auto-accepting AI output, in any release. [v0.3.1] Bulk actions are allowed; silent acceptance is not.
- Crawling everything. [v0.3] Collectors run only on listed sources and saved searches, within a budget.
- The SSP program and non-public-safety verticals.
- Collecting private or non-professional personal data (NFR-4).
- Statistical learning of score weights in V1. [v0.2] At 4–6 briefs a week, about 100 briefs in six months is too few.

### 3.3 Success metrics

The north-star metric for Secura Marketing Intelligence is **leads** [v0.3]: agencies with a Confirmed DJI Dock and at least one approachable champion (9.12). The marketing plan's outcome, **pipeline entries** (interest shown, entered the left of the CRM pipeline), is tracked as the downstream result. Targets are **[OPEN]** until the dry run gives a baseline.

| Metric | Definition | Target |
| --- | --- | --- |
| **Leads** [v0.3] | Agencies meeting rule 9.12, qualified by the owner | [OPEN] |
| **Pipeline entries** [v0.3] | Leads that showed interest and entered the left of the CRM pipeline (the marketing plan's outcome) | [OPEN] |
| AI acceptance rate [v0.3] | Share of AI proposals accepted as-is or after an edit, per source, claim type and prompt version | ≥ 70% per source [PROPOSED] |
| Review coverage [v0.3] | Share of AI proposals accepted, edited or rejected within 7 days | 100% [PROPOSED] |
| Cost per accepted claim [v0.3] | Collector and AI cost divided by accepted claims, per source | [OPEN] |
| Champion briefs per week | Briefs that pass the five-question check (9.10) | [OPEN], baseline 4–6 by hand |
| Verified champions | Champions with status Candidate or higher and a Confirmed evidence claim | [OPEN] |
| Claim precision | Share of Confirmed claims still Confirmed after a second person reviews a sample | ≥ 90% [PROPOSED] |
| Triage coverage | Share of new claims given a confidence decision and an owner within 7 days | 100% [PROPOSED] |
| Time to brief | Hours from first claim to Ready brief | [OPEN] |
| Reply rate on briefed outreach | Genuine replies per champion emailed, compared with Voyager's DR_ campaigns | Higher than DR_ baseline [PROPOSED] |
| Hand-offs used | Hand-offs marked Used by the receiving channel | [V2] |

**Attribution:** attribute by email address, never by domain alone, and only for campaigns in the Secura roster (15.3).

## 4. Users and personas

| Persona | Who | Primary jobs | Primary surfaces |
| --- | --- | --- | --- |
| **Intelligence owner** | Author of this PRD | Review AI proposals (accept, edit, reject), confirm evidence, qualify leads, finish kundalis and write briefs [v0.3] | Review queue, Signal queue, Leads, Champions, Briefs |
| **Sponsor** | Director, Business Development | Agree scope, settle decisions, review weekly output and the precision sample | Briefs, Reports |
| **Secura BD owner** | Rohan Pisipati (EU) **[OPEN: owners for NA, GCC and other regions]** | Send crafted outreach, work replies, book meetings | Briefs, Inbox |
| **Channel owners** | Thought leadership, Peer learning, Partnerships, Inbound | Plan their channel from hand-offs | Hand-offs [V2] |
| **Voyager owner** | Ashish (Growth Lead) | Agree data model and shared rules | Settings, data model |
| **AI extraction worker** [v0.3] | A server worker calling the chosen model (11.3) | Propose mentions, claims, quotes, copy links and kundali claims from saved pages | Writes proposals only (10.6) [V1] |
| **AI agent** | Claude through an MCP server | Ad-hoc research and drafting on request | MCP tools [V2] |

### 4.1 Roles and permissions

Enforced by row-level security and RPC functions, not only in the app. [v0.2]

| Action | member | lead | admin |
| --- | --- | --- | --- |
| Add source items, claims, evidence, people, candidate champions | ✅ | ✅ | ✅ |
| Accept, edit or reject AI proposals [v0.3] | ✅ | ✅ | ✅ |
| Qualify or disqualify a lead [v0.3] | ✅ | ✅ | ✅ |
| Switch a collector on or off; change its budget [v0.3] | ❌ | ✅ | ✅ |
| Override a computed confidence to Confirmed | Suggest only | ✅ | ✅ |
| Promote a candidate to Champion | Suggest only | ✅ | ✅ |
| Mark a brief Ready and assign an owner | ❌ | ✅ | ✅ |
| Mark a hand-off Used or Not useful [V2] | ✅ | ✅ | ✅ |
| Change source tiers, stage rules, keywords or score weights | ❌ | ❌ | ✅ |

**[DECISION]** Whether the intelligence owner is a lead (can confirm alone) or a member (needs a second person). Recommendation: lead, with a weekly sample reviewed by the sponsor.

## 5. Glossary

These words mean exactly the following in code, UI and conversation.

| Term | Meaning |
| --- | --- |
| **DFR** | Drone as First Responder: a drone launched to an incident, often from a dock, ahead of or alongside responders |
| **Agency** | Any public safety body. Stored as an `account` with `kind = agency`, plus an `account_dfr_profile` row [v0.2.1] |
| **Parent body** | The body above an agency that may hold the budget, such as a city or a Ministry of Interior |
| **Account** [v0.2.1] | Any organisation: agency, parent body, SI, DSP, vendor, association, enterprise. One `account` row per real organisation. Replaces "Organisation" (`organization`) from v0.2 |
| **Program** [v0.2.1] | A line of business Secura researches for. Today only `dfr`. Claims and champions carry a program; each program has its own stage ladder, scoring and account profile |
| **Account profile** [v0.2.1] | The program-specific fields of an account, in its own table (`account_dfr_profile` for DFR: agency type, size band, tier, score) |
| **Universe** | The full list of target agencies per region, built before any signal is seen |
| **Claim** [v0.2] | One dated fact about an agency or a person: a DFR stage, a role, a tender, a kundali field. Replaces "signal" in the data model; the UI still calls stage and tender claims "signals" |
| **Signal** | A claim that an agency is moving on DFR (claim types `stage`, `tender`, `grant`, `initiative`, with `program = dfr`) |
| **Anchor claim** | The Confirmed claim that sets an agency's current DFR stage |
| **Source item** [v0.2] | One fetched page or document, with its tier and, if it copies another page, a link to the original |
| **Import batch** [v0.2] | One uploaded CSV file. Its rows are kept raw until a person approves the preview |
| **Mention** [v0.2] | An organisation, person or event exactly as a source wrote it ("GRT", "Cmdr. M. Costa", "IETF 2026"), before it is matched to a record |
| **Resolve** [v0.2] | Matching a mention to an existing record, sending it for review, or proposing a new record |
| **Event series** [v0.2] | A recurring event as a whole, such as "Iberian Emergency Tech Forum". Holds what stays the same every year |
| **Event edition** [v0.2] | One occurrence of a series, such as the 2026 edition: its dates, city and status (expected, confirmed, past) |
| **Evidence** | One quote from one source item supporting or contradicting a claim |
| **Origin** [v0.2] | The earliest source of a piece of news. Copies share an origin and count once |
| **Source tier** | Primary, Strong or Weak (9.1) |
| **Confidence** | Confirmed, Likely, Unverified or Contradicted, computed from evidence (9.2) |
| **DFR stage** | Intent, Pilot, Procurement, Deployed, Expanded, Ended (9.3) |
| **Person** [v0.2] | A human, once, whatever organisation they work for today |
| **Employment** [v0.2] | A person in a job at an organisation, with start date, end date and last-verified date |
| **Champion** | A person in a DFR role at one agency (person × agency). Status Candidate → Engaged → Champion → Lost |
| **Champion role** | Researching, Evaluating or Running: the person's relation to the DFR program |
| **Buying role** | Champion, Coach, Influencer, Economic buyer or User (9.6) |
| **Proof of involvement** | Evidence that a person worked on DFR: quoted, filmed, tagged, speaking, signing |
| **Kundali** | A profile of one champion, built from claims. Not the same as Voyager's **Kundli**, which profiles a company |
| **Champion brief** | A one-page answer to the five brief questions for one champion (9.10) |
| **Watchlist** | Agencies or people not ready for outreach, re-checked on a schedule |
| **Hand-off** | A record sent to another Secura channel [V2] |
| **Suppression list** | Customers, open deals, do-not-contact and opted-out addresses. Never cold-emailed |
| **Lead** [v0.3] | An agency with a Confirmed DJI Dock claim and at least one approachable champion (9.12). Created when the owner qualifies it |
| **Approachable** [v0.3] | A champion with status Candidate or higher, a valid email, employment verified within 12 months, and neither the agency nor the email suppressed |
| **Pipeline entry** [v0.3] | A lead that showed interest and entered the left of the CRM pipeline. What the marketing plan calls a lead |
| **Collector** [v0.3] | A scheduled job that fetches pages for one source: a Firecrawl crawl, a ScraperAPI search, or a public API |
| **AI proposal** [v0.3] | A mention, claim, quote, copy link or kundali claim written by AI and waiting for review. It counts for nothing until accepted |
| **Review queue** [v0.3] | The page where the owner accepts, edits or rejects AI proposals, grouped by source page |
| **Yield** [v0.3] | The share of a collector's pages that produced at least one accepted claim |

## 6. User journeys and core loop

Every journey ends in a champion brief that becomes outreach, or (V2) a hand-off to another channel. In V1, AI does the first pass on every page and the owner reviews it. [v0.3]

### 6.1 The core loop

```mermaid
flowchart LR
  A[Collectors fetch pages<br/>Firecrawl · ScraperAPI] --> B[AI proposes names,<br/>claims and quotes]
  B --> RQ{Owner reviews<br/>accept · edit · reject}
  RQ --> C[Resolve agency and person]
  C --> D[Confidence computed, owner set]
  D --> E[Champion: person × agency]
  E --> L[Lead: DJI Dock +<br/>approachable champion]
  L --> F[Kundali for Tier 1]
  F --> G[Brief: five questions]
  G --> H[Outreach via Lemlist]
  H --> I[Activity: replies, meetings]
  I --> J[Pipeline entry]
  I -.->|status| E
  RQ -.->|acceptance rate, yield| A
  J -.->|monthly review| A
```

### 6.2 Journey: DJI partner case study to champion brief [V1]

| Step | What happens | Who |
| --- | --- | --- |
| 1. Seed | List every DJI enterprise partner and dealer per region as a source. Firecrawl crawls each partner site for public safety case studies; ScraperAPI runs saved native-language searches. Each page becomes a `source_item` [v0.3] | Owner sets up; collectors run |
| 2. Extract | AI proposes the agency, its DFR stage, the DJI Dock and drones used, every person named, and the exact quote for each. Quotes not found in the saved page are dropped [v0.3] | AI worker |
| 2b. Review | The owner accepts, edits or rejects each proposal in the Review queue, with the quote highlighted in the page [v0.3] | Owner |
| 3. Resolve | Match the agency through name, aliases and domain, or create it. Match each person, or create them with an employment row. Check the suppression list | Owner (AI proposes the match) |
| 4. Verify | Find a primary source (agency site, council minutes, regulator record). Confidence recomputes when evidence is added | Owner |
| 5. Champions | For each named person, confirm they are still in the role (`last_verified_at` within 12 months). Set champion role and buying role | Owner |
| 5b. Lead | When the agency has a Confirmed DJI Dock claim and an approachable champion, it appears as a lead candidate. The owner qualifies it (9.12) [v0.3] | Owner |
| 6. Kundali | For Tier 1 agencies, AI drafts kundali claims from saved pages (drone work, team, statements); the owner verifies each [v0.3] | AI worker, then owner |
| 7. Brief | Answer the five questions, assign an owner and next action | Owner, then BD owner |
| 8. Outreach | BD owner sends a hand-crafted email from a Secura Lemlist campaign | BD owner |
| 9. Outcome | Replies and meetings arrive as activity; brief and champion status update automatically | System |

### 6.3 Journey: intent signal to champion [V2]

A grant, pilot, tender or council item names an agency. The owner verifies it, sets its stage, and looks for the person driving it (quoted official, signatory, speaker). At Intent or Pilot, the champion is Researching or Evaluating and the brief leads with education and shaping requirements. If a tender is open, the brief records the deadline and quiet-period rules.

### 6.4 Journey: champion moves to a new agency [V2] [v0.2]

The re-verify job finds that a champion's employment `last_verified_at` is older than 12 months, or a new claim places the person at another agency. The owner closes the old employment row (end date), sets the old champion record to Lost, and opens a new employment row. If the new organisation is a target agency, a `person_role` claim at the new agency enters the signal queue. The person keeps their history.

### 6.5 Journey: hand-off to another channel [V2]

| Found while profiling | Goes to | Used for |
| --- | --- | --- |
| An event where a champion spoke or attended | Thought leadership | 2027 event roadmap, organiser relationships |
| A community a champion belongs to | Peer learning; Thought leadership | Which communities to join; advisory seats |
| An SI or DSP delivering a dock or DFR program | Partnerships | Star partner per integration type |
| A CAD, RTCC, VMS or ShotSpotter system in an agency's stack | Partnerships | Integration priorities |
| An agency running AirHub, DroneSense or Axon | Inbound | Comparison and alternative pages |
| A champion's own words about what they value | Positioning | Language for the positioning document |

In V1, events and communities are still recorded (they feed kundalis); only the automatic hand-off and channel views wait for V2.

### 6.6 Walkthrough: one URL, from paste to rows [V1] [v0.2]

The intelligence owner pastes a DJI partner case study: *"How Tagus Regional Guard trialled docked drones"*, published by Skyline Integrations. Example data.

| Step | What the owner does | What is written |
| --- | --- | --- |
| 1. Land | Pastes the URL | `source_item` itm-101: URL, publisher, publish date, language, tier Strong (from the source), saved text snapshot. If the URL already exists, the existing item opens instead |
| 2. Mentions | Reviews the names AI proposed, highlighted in the page; adds any it missed [v0.3] | `mention` rows: organisation "Tagus Regional Guard"; organisation "Skyline Integrations"; person "Commander Maria Costa, Drone Unit"; event "Iberian Emergency Tech Forum 2026" |
| 3. Resolve accounts | Sees one result per mention: matched, review or new | "Skyline Integrations" matches acc-003 by domain and links automatically. "Tagus Regional Guard" scores 0.52 against the alias "Guarda Regional do Tejo", so it goes to review. The owner confirms the match, and the English name is added as an alias |
| 4. Resolve people | Same | No match for Maria Costa. The owner approves "create": `person` per-002, plus an `employment` row at acc-002 with the title as written |
| 5. Resolve event | Same | Series "Iberian Emergency Tech Forum" exists. The 2026 edition exists, so it links to it. If it didn't, the owner would create the edition from the series |
| 6. Claims | Reviews the claims AI proposed, each with its quote; accepts, edits or rejects [v0.3] | `claim` clm-002 (acc-002 at Pilot, May 2026) + `claim_evidence` with the quote. `claim` for Maria Costa's role. `event_appearance`: per-002 × 2026 edition × speaker |
| 7. Recompute | Nothing | Confidence for clm-002 is Likely: one Strong origin. It appears in the Signal queue with the next action "find a primary source" |

Nothing in steps 3–5 creates a record without the owner seeing it. Exact matches link automatically. Everything else is one click: confirm, pick a different match, or create.

### 6.7 A week in the life

- **Daily, 30–60 minutes.** [v0.3] Clear the Review queue: accept, edit or reject what AI proposed overnight.
- **Monday.** Clear the signal queue: every new claim gets an owner and a confidence decision. Qualify new lead candidates.
- **Tuesday to Thursday.** Champion research and kundalis for the week's Tier 1 agencies; briefs written.
- **Friday.** Briefs marked Ready go to the BD owner. The sponsor reviews a sample of Confirmed claims.
- **Weekly.** [v0.3] Check AI acceptance rate and collector yield and cost; pause what is not earning its place.
- **Monthly.** Review which claims and sources led to replies, meetings and pipeline entries. Log any rule change.

## 7. Scope and information architecture

### 7.1 Scope by release [v0.2]

| Area | V1 | V2 | Later |
| --- | --- | --- | --- |
| Universe | Agencies found through DJI partner case studies | Full universe per target region, CSV import | All competitor-served agency types |
| Sources | DJI partner case studies via Firecrawl crawls; saved native-language searches via ScraperAPI; pasted URLs; existing tender and waiver radars [v0.3] | Grants, initiatives, GCC and US procurement, native-language news | Regional search engines, LinkedIn monitoring (where permitted) |
| Verification | AI proposes mentions, claims, quotes and copy links; the owner reviews; quote check on normalised text; computed confidence [v0.3] | Sampled automatic re-verification | — |
| People | Person, email, dated employment, still-in-role check | Job-move detection | Relationship mapping across agencies |
| Champions | Candidate champions with role labels; AI proposes proof of involvement from page text [v0.3] | Proof of involvement from video and posts | — |
| Leads [v0.3] | Lead candidates from rule 9.12; owner qualifies | Lead re-check when a dock or champion claim changes | — |
| Kundali | Tier 1 champions: AI draft, verified by hand [v0.3] | — | Kept fresh by scheduled re-checks |
| Outreach | Hand-crafted email per brief | AI draft per brief, human edits | Routing through network intros |
| Hand-offs | Events and communities recorded | Hand-off records, channel views, weekly digest | Automatic channel feeds |
| Learning | Outcome logged per brief; rule changes logged; AI acceptance rate and collector yield weekly [v0.3] | Monthly report by claim type, source and stage | Weights adjusted from outcomes |
| Languages | English plus the first region's language | Portuguese, Spanish, French, German, Dutch, Arabic | — |

### 7.2 Pages [v0.2]

| Page | Route [PROPOSED] | What it shows | Release |
| --- | --- | --- | --- |
| Review queue [v0.3] | `/review` | AI proposals waiting for a decision, grouped by source page, with each quote highlighted in the saved text; accept, edit or reject with a reason; count in the menu badge. First item in the menu. [v0.3.1] An **Unread pages** tab lists saved pages that AI has not processed (AI off, failed or over budget), to be read and marked up by hand with the same tools | V1 |
| Signal queue | `/signals` | Claims with no owner or no confidence decision, oldest first; count in the menu badge | V1 |
| Leads [v0.3] | `/leads` | Lead candidates (rule 9.12) and qualified leads, with the dock claim, the approachable champion and the outcome | V1 |
| Champions | `/champions` | Every candidate and champion, by role, stage, agency and owner | V1 |
| Briefs | `/briefs` | Briefs by status: Draft, Ready, Sent, Replied, Meeting, Lead | V1 |
| Account | `/accounts/:id` | Any account. When it has a DFR profile: DFR stage tile with anchor claim, champions, evidence with "sources disagree" box | V1 |
| Universe | `/accounts?program=dfr&kind=agency` | Every target agency by region and type, with stage and coverage | V1 as a list filter |
| Resolve queue | `/resolve` | Mentions waiting for a match decision (`v_resolve_queue`) | V1 |
| Hand-offs | `/handoffs` | Events, communities, SIs and competitor customers per channel | V2 |
| Sources [v0.3] | `/sources` | Source catalogue with tier, cadence, language and kill switch; a Collectors tab with each run, pages fetched, pages reviewed, yield, AI acceptance rate and cost | V1 |

[v0.2.1] Routes have no `/secura` prefix because the whole standalone app is Secura. (For the record, a Voyager build would have put them under `/voyager/secura/*`.)

## 8. Functional requirements

Format: **FR-ID**, the requirement and its release tag. *Acceptance* follows each module.

### 8.1 Universe (UNIV)

| ID | Requirement |
| --- | --- |
| FR-UNIV-1 | One `account` row per target agency, with type, region, country, size band and parent body. [V1] |
| FR-UNIV-2 | Agency types: police (local, national), ministry of interior, fire, ministry of defence, plus emergency management and SAR, corrections, campus public safety, EMS. [V1] |
| FR-UNIV-3 | Each agency shows its DFR stage, the confidence of that stage, the number of candidate champions and the date of its last claim (from `v_dfr_account_profile`). [V1] |
| FR-UNIV-4 | Import a regional list of agencies (CSV), resolving each through names, aliases and domain, with no duplicates. [V2] |
| FR-UNIV-5 | Agencies with no claim for 180 days move to the watchlist view. [V2, threshold OPEN] |

*Acceptance:* importing the same agency twice, once with its native-language name and once in English, yields one organisation with two aliases.

### 8.2 Sources and collection (SRC)

| ID | Requirement |
| --- | --- |
| FR-SRC-1 | A source catalogue records each source's name, type, default tier, region, language, cadence, owner, last run and kill switch. [V1] |
| FR-SRC-2 | V1 sources: DJI partner and dealer lists and their public safety case studies; saved native-language searches; pasted URLs; existing tender and waiver radars. [V1] [v0.3] |
| FR-SRC-3 | V2 sources: grants, government initiatives, GCC and US procurement portals, native-language news. [V2] |
| FR-SRC-4 | Keywords are kept per language in one place, built from real headlines, never machine-translated. Every change is logged in `rule_version`. [V1] |
| FR-SRC-5 | Every fetched page becomes one `source_item` with its normalised URL, publish date, language, content hash and a saved text snapshot. A source item is never edited. Fetching the same URL again with the same content returns the existing item; with changed content it creates a new item that points to the old one (`supersedes_item_id`). Nothing collected skips the signal queue. [V1] [v0.2] |
| FR-SRC-6 | A source item that copies, translates or summarises another is linked to the **root** original through `origin_item_id`, with its `derivation` (copy, translation, summary). A page published by the agency itself is marked `is_primary_publisher`. [V1 by hand, V2 assisted by content hash and semantic match] [v0.2] |
| FR-SRC-7 | A new source or collector is switched on only while triage coverage and review coverage (3.3) are both 100%. [V1] [v0.2] [v0.3] |
| FR-SRC-8 | A CSV upload (agency list, speaker list, exhibitor list) creates an `import_batch` and one raw `import_row` per line. A column-mapping step lets the owner map columns to fields. A preview shows each row as matched, review or new before anything is written. [V1] [v0.2] |
| FR-SRC-9 | Every route into the app (10.4) produces mentions before it produces records. No collector, import or agent writes directly to `account`, `person` or `event_edition`. [V1] [v0.2] |
| FR-SRC-10 | **Collectors.** [V1] [v0.3] Firecrawl crawls each listed DJI partner site (limited to the paths set on the source) and returns clean page text, which becomes the saved snapshot. ScraperAPI runs each saved search (query, language, country) and fetches result pages that block plain requests. Every fetched page enters through the same path as a pasted URL (FR-SRC-5). A collector writes only `source_item` rows and its `job_run` row. [S-10 pending] |
| FR-SRC-11 | **Yield and switch-off.** [V1] [v0.3] For each collector, the Sources page shows pages fetched, pages reviewed, pages that produced at least one accepted claim (yield), AI acceptance rate and cost. A collector whose yield stays under the threshold for four runs is flagged for switch-off. [threshold OPEN, PROPOSED 5%] |
| FR-SRC-12 | **Cost caps.** [V1] [v0.3] Each collector and the AI worker have a per-run and a monthly budget. A run stops when it reaches its cap and records why in `job_run`. [amounts OPEN] [S-10 pending] |
| FR-SRC-13 | **Content hash on cleaned text.** [V1] [v0.3] The content hash used for "same page, same content" is taken from the cleaned main text, not the raw HTML, so timestamps and page furniture do not create new versions. [S-11 pending] |

*Acceptance:* ten articles copying one press release produce ten source items with one shared origin, and count as one independent source. A collector run that hits its budget stops and records `stopped: budget`. [v0.3]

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

### 8.4 Account resolution and classification (ACCT) [v0.2.1]

| ID | Requirement |
| --- | --- |
| FR-ACCT-1 | Resolve every agency to one account by domain, then by alias match (`pg_trgm` similarity on `unaccent`ed names, within country). Matches below a threshold go to a review list, never auto-merged. [V1] [v0.2] |
| FR-ACCT-2 | Link an agency to its parent body through `parent_account_id`, the only place hierarchy is stored. `account_relationship` holds the other links (integrator, DSP, vendor, case-study partner), each with `since` and `until`. [V1] [v0.2.2] |
| FR-ACCT-3 | Suggest an agency's `agency_type` from its name in any language ("Polícia", "Feuerwehr", "Guarda Nacional", "Bomberos", …), using one pattern list owned by the `accounts` module. The owner confirms it. [V1] [v0.2.2] |
| FR-ACCT-4 | Check every agency and email against `v_suppression_effective` before a brief can be marked Ready. That view combines manual suppression rows that have not expired with every account that has an open Secura lead in the same program. Customer and open-deal rows need a source and a verified date, and expire after 90 days [PROPOSED] so they are re-checked. [V1] [v0.2.2] |
| FR-ACCT-5 | Score each agency 0–15 and assign a tier (9.7), stored on `account_dfr_profile` with the per-dimension breakdown and the `rule_version` that computed it. A lead or admin may set `fit_override`; it is stored separately, shown as manual, and audited. [V1] [v0.2.2] |
| FR-ACCT-6 | Merging two accounts sets `merged_into_id` on the loser. Every reference still resolves through it. Nothing is deleted. [V1] [v0.2] |
| FR-ACCT-10 | When sources disagree on an account or person field, the value is chosen by one survivorship rule: a manual edit wins and locks the field; otherwise a Primary source beats Strong and Weak; otherwise the most recent wins. Every field change is audited with the source item it came from. [V1] [v0.2.2] |
| FR-ACCT-7 | An account is created only by `create_account()`, called from an unmatched mention or an approved import row. The text as written becomes its first alias, and `created_from_item_id` / `created_from_import_row_id` records the source. [V1] [v0.2] |
| FR-ACCT-8 | Webhooks and scheduled jobs never create accounts or people. An activity whose email matches no person goes to `activity_quarantine` for review. [V1] [v0.2] |
| FR-ACCT-9 | Before creating, the owner sees the top three candidate matches with their scores. Creating a record while a candidate scores above 0.6 needs a reason, which is audited. [V1] [v0.2] |

*Acceptance:* every account row has a non-null `created_from_item_id` or `created_from_import_row_id`, or was created by an admin with an audited reason.

### 8.5 People and champions (CHAMP) [v0.2]

| ID | Requirement |
| --- | --- |
| FR-CHAMP-1 | A person exists once. Emails are separate rows with verification status and source. Jobs are `employment` rows with start date, end date, title (and native title) and `last_verified_at`. [V1] |
| FR-CHAMP-2 | A champion record is person × agency, linked to the employment row that places the person there (or, for an outside influencer, to their own employer). It holds champion role, buying role, status, program and evidence claim. [V1] |
| FR-CHAMP-3 | Status ladder: Candidate → Engaged → Champion → Lost. Only a Confirmed claim creates a Candidate. A genuine reply sets Engaged automatically. [V1] |
| FR-CHAMP-4 | Proof of involvement types: quoted in an article, named in a case study, speaking, filmed, posting, signing a document. [V1] |
| FR-CHAMP-5 | Track people outside the agency who influence it: SI staff, DSP staff, consultants, association leaders. [V1] |
| FR-CHAMP-6 | Before a brief is Ready, the champion's employment must have `last_verified_at` within 12 months. [V1, threshold OPEN] |
| FR-CHAMP-7 | Job titles in any language map to a seniority tier, which is never required for champion status. [V1] |
| FR-CHAMP-8 | When a person moves, close the old employment row, mark the old champion Lost, and open a new employment row (journey 6.4). [V1 by hand, V2 detected] |

*Acceptance:* a person with only a job title and no Confirmed claim cannot be saved as a Candidate.

### 8.6 Kundali (KUND)

| ID | Requirement |
| --- | --- |
| FR-KUND-1 | A kundali covers: current role and program, tenure, past drone work, team, public statements, speaking history, communities, network paths. [V1] |
| FR-KUND-2 | Each kundali field is a claim (`kundali.*`) or comes from an event appearance or community membership, so it carries its source link and date. The kundali is the view `v_kundali`. Speaking and community facts are stored only as appearance and membership rows (each backed by an `appearance` or `membership` claim), never also as `kundali.*` claims. The `kundali.*` types are statement, past_work, team and network_path. [V1] [v0.2.2] |
| FR-KUND-3 | Required for Tier 1 agencies; optional otherwise. [V1] |
| FR-KUND-4 | Pull company-level context from Voyager's Kundli dossier where one exists. [Voyager build only] |
| FR-KUND-5 | AI drafts kundali claims from collected sources; they enter the Review queue and a person verifies each. [V1] [v0.3] |

### 8.7 Events and communities (EVT)

| ID | Requirement |
| --- | --- |
| FR-EVT-1 | Record each **event series** (name, aliases, organiser, cadence, usual month, usual city, website, relevance tier) and each **edition** (series, year or label, start and end dates, date precision, city, country, status, URL). Dates live on the edition, never on the series. [V1] [v0.2] |
| FR-EVT-2 | A one-off event is a series with cadence "one_off" and one edition, so every appearance can be counted at series level. [V1] [v0.2] |
| FR-EVT-3 | Record each appearance as person × edition × role (speaker, panellist, attendee, exhibitor, organiser), with the topic and an evidence claim. [V1] |
| FR-EVT-4 | Event data enters as mentions (10.4) from agenda and speaker pages, speaker or exhibitor CSVs, and articles. The series is resolved by name and alias; the edition by series + year. A missing edition is created from its series with one click. [V1] [v0.2] |
| FR-EVT-5 | For each annual series, next year's edition can be created as "expected", with month precision copied from the series' usual month, so the event roadmap can plan before dates are announced. When the organiser publishes dates, the edition becomes "confirmed". [V2] [v0.2] |
| FR-EVT-6 | Record each community (name, type, platform) and each membership (person, role). [V1] |
| FR-EVT-7 | Rank event series and communities by the number of distinct Tier 1 champions linked to them across all editions, with the latest edition shown. [V2] |

*Acceptance:* the same speaker list imported for 2025 and 2026 creates one series, two editions and one person, with two appearances.

### 8.8 Briefs and outreach (BRIEF)

| ID | Requirement |
| --- | --- |
| FR-BRIEF-1 | A brief answers the five questions in 9.10. The database refuses any status other than Draft while an answer is blank. [V1] [v0.2] |
| FR-BRIEF-2 | Every brief has an owner, a next action and a due date. [V1] |
| FR-BRIEF-3 | The angle ties to the champion's own words, the DFR stage and Secura positioning. [V1] |
| FR-BRIEF-4 | A Ready brief pushes the champion's verified email to a Secura Lemlist campaign. Each send is an `outreach` row. [V1] |
| FR-BRIEF-5 | AI drafts an email from the brief; a person edits before sending. [V2] |
| FR-BRIEF-6 | A brief has two separate fields. `status` (Draft, Ready, Archived) is set by people. `outcome_stage` (None, Sent, Replied, Meeting, Lead) is set only from activity, counts genuine replies only, and never moves backwards. A webhook can never change `status`. [V1] [v0.2.2] |

### 8.9 Hand-offs (HAND) [V2]

| ID | Requirement |
| --- | --- |
| FR-HAND-1 | Saving an event series, community, SI relationship, integration or competitor link, or a champion quote for positioning, creates a hand-off for the matching channel (6.5). Each hand-off points to exactly one of those records through a real foreign key. [V2] [v0.2.2] |
| FR-HAND-2 | Each channel sees its own hand-off list with evidence and linked champions. [V2] |
| FR-HAND-3 | A channel owner marks a hand-off Used or Not useful, with a reason. [V2] |

### 8.10 Outcomes and learning (LOOP)

| ID | Requirement |
| --- | --- |
| FR-LOOP-1 | Each lead stores its brief, champion and first signal claim, so outcomes trace back to sources. [V1] |
| FR-LOOP-2 | A monthly report shows replies, meetings and leads by claim type, source, stage, region and agency type. [V2] |
| FR-LOOP-3 | Keywords, source tiers, stage ladders, score weights and metric definitions are stored as versions in `rule_version`, per program, each with its parameters, reason, author and validity dates. A change closes the current version and opens a new one. Every computed confidence, score and funnel count records the version it used. [V1] [v0.2.2] |
| FR-LOOP-4 | **Lead (replaces v0.2.2).** [V1] [v0.3] A lead is an agency that meets rule 9.12: a Confirmed DJI Dock claim and at least one approachable champion. The Leads page lists agencies that meet the rule as candidates; the owner qualifies or disqualifies each (with a reason). Only one open lead per account and program. [S-6 pending] |
| FR-LOOP-5 | **Lead progress.** [V1] [v0.3] A qualified lead moves forward only from activity: Qualified → Contacted → Interested (genuine reply) → Meeting → Pipeline entry, or Disqualified at any point with a reason. It never moves backwards. A pipeline entry is the marketing plan's outcome. [S-6 pending] |
| FR-LOOP-6 | **Lead re-check.** [V2] [v0.3] When the dock claim becomes Contradicted or the champion stops being approachable, an open lead is flagged for re-check. |

### 8.11 AI control and alignment (AIC) [v0.3.1]

| ID | Requirement |
| --- | --- |
| FR-AIC-1 | **Manual parity.** Every step AI performs (find names, propose claims and quotes, suggest copies, suggest matches, draft kundali claims) has a manual way to do it on the same screen, producing the same rows. [V1] |
| FR-AIC-2 | **Works with AI off.** With every AI switch off, journeys 6.2 and 6.6 complete end to end: pages land, the owner marks names and quotes, claims get confidence, champions, leads and briefs are created. New pages wait in the Unread pages tab. [V1] |
| FR-AIC-3 | **One write path.** AI and people write through the same RPC functions and the same rules. Rows differ only in `captured_via` (manual or ai_extract) and their AI run reference. There is no write function that only AI can call. [V1] [S-8 pending] |
| FR-AIC-4 | **No auto-accept.** No setting, job or role makes an AI proposal count without a person's accept or edit. Bulk accept is allowed only as an explicit action on proposals the owner has on screen, and each accepted row records who accepted it. [V1] [S-9 pending] |
| FR-AIC-5 | **Off switches.** Three levels: all AI; each AI step (names, claims, copies, matches, kundali drafts); each source. Switching off stops new proposals; existing proposals stay reviewable. Changing a switch is audited. [V1] |
| FR-AIC-6 | **Visible origin.** Every claim, evidence row, mention and kundali claim shows whether a person or AI wrote it, and who accepted it. Every list can be filtered by origin. [V1] |
| FR-AIC-7 | **Test set.** About 50 saved pages from the dry run, each with the owner's correct answers (names, claims, stages, quotes), kept in the repo under `src/modules/extraction/evals/`. Every interesting rejection from the Review queue can be added as a new case. [V1] |
| FR-AIC-8 | **Go-live gate.** A new prompt version or model becomes live only if it scores at least as well as the live version on the test set (10.7). The check runs in the build pipeline; a change that scores lower cannot be merged as live. The model version is pinned, never "latest". [V1] |
| FR-AIC-9 | **One prompt, one job.** Each AI step has its own prompt with a version label (for example `names-v1`, `claims-v1`, `copies-v1`, `kundali-v1`). No prompt both judges relevance and extracts facts. [V1] |
| FR-AIC-10 | **Auto-pause.** A source or prompt version whose acceptance rate stays under the threshold for two weeks is paused automatically, with a Slack alert; the owner can resume it. [V1] [threshold PROPOSED 70%] |
| FR-AIC-11 | **Graceful failure.** If the model is down, slow or over budget, pages still land and move to Unread pages. No AI failure blocks a manual action. [V1] |

*Acceptance:* with all AI switched off, the owner takes one DJI partner case study from paste to a Ready brief. A prompt change that scores lower on the test set fails the build. No AI proposal changes a confidence, status or lead until a person accepts it.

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
| **Has a DJI Dock** | At least one **Confirmed** `dock_deployment` claim at the agency (or at its parent body, applied to the unit named in the evidence) with vendor DJI. Model (Dock 1, 2, 3) and count are recorded when the source states them [S-7 pending] |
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

## 10. Data requirements and model

### 10.1 Principles

1. **Additive only.** In a Voyager build: new tables and views only; never edit Voyager's sync mirrors or derived fields.
2. **Evidence is a first-class row.** Every claim points to quoted evidence rows.
3. **Identity is a UUID.** Domains, names and emails are match keys, never identity. Merges redirect (`merged_into_id`); nothing is deleted. [v0.2]
4. **People are separate from jobs.** Person, email and employment are separate tables with dates. [v0.2]
5. **Every write goes through an RPC function** that checks the role and writes the audit log. [v0.2]
6. **Idempotent ingestion**, keyed on natural keys: (normalised URL, content hash) for source items, (source system, source id) for activity. [v0.2]
7. **Nothing is dropped.** Unmatched items go to a review list.
8. **Typed columns for anything used in joins, filters, permissions or metrics.** JSONB only for the variable `value` of a claim and raw webhook payloads. [v0.2]
9. **Generic core, one profile per program.** [v0.2.1] `account`, `person`, `claim` and `champion` are program-neutral. Program-specific fields live in `account_<program>_profile` (today `account_dfr_profile`), and program-specific rules (stage ladder, score) are chosen by the `program` column. Adding a program adds tables and rule modules; it never changes DFR's.

### 10.2 Entities

Full columns, keys and example rows are in **Appendix G** and the interactive Schema Atlas (https://claude.ai/artifact/SXBTyECXzuxJyKpBwNwWNK).

| Domain | Tables | V1? |
| --- | --- | --- |
| Sources & evidence | `source`, `source_item`, `claim`, `claim_evidence` | V1 |
| Accounts [v0.2.1] | `account`, `account_alias`, `account_relationship`, `account_dfr_profile`, `suppression` | V1 |
| People | `person`, `person_email`, `employment` | V1 |
| Ingestion [v0.2] | `import_batch`, `import_row`, `mention`, `activity_quarantine` | V1 |
| Champions & network | `champion`, `event_series`, `event_edition`, `event_appearance`, `community`, `community_membership` | V1 |
| Briefs & outcomes | `brief`, `outreach`, `activity`, `lead` | V1 |
| Hand-offs & learning | `handoff` [V2], `rule_version` [V1] [v0.2.2: replaces `rule_change`] | Mixed |
| Team & operations | `app_user`, `audit_log`, `job_run` | V1 |
| Views | `v_dfr_account_profile` [v0.2.2: renamed from `v_agency_profile`], `v_signal_queue`, `v_kundali`, `v_funnel`, `v_resolve_queue`, `v_suppression_effective` [v0.2.2] | V1 |
| Views | `v_event_series_rank` | V2 |

### 10.3 Mapping to Voyager (reference, and a future read-only sync) [v0.2.1]

Option B is decided, so nothing below is used in V1. The mapping stays as the spec for a later one-way, read-only sync from Voyager (suppression, outcomes) once manual upkeep stops scaling (14.5).

| Secura table | Voyager object to use instead | Status [v0.2] |
| --- | --- | --- |
| `account` | `dr_account` (+ `dr_company_master`) | Reuse; add `sec_agency_profile` for agency fields |
| `account_alias` | `dr_account_xref` | Reuse; add native-language aliases |
| `account_relationship` | `dr_account_hierarchy`, `dr_company_relationships` | Reuse |
| `suppression` | `argus_accounts`, FlytForce deals, `dr_contact_block` | Reuse; schedule the refresh (gap 10) |
| `person`, `person_email`, `employment` | `dr_crm_contact` (one row per person per account, no history) | **Change:** add `sec_person` linked to one or more `dr_crm_contact` rows, plus `sec_employment` |
| `source_item`, `claim`, `claim_evidence` | `dr_signal`, radar `articles` (no tier, stage or quote) | New `sec_` tables; radars write into `source_item` |
| `event_series`, `event_edition`, `event_appearance` | `conferences` (one row per edition, no series link), `conference_contacts` | **Change:** add `sec_event_series`; treat each `conferences` row as an edition linked to a series |
| `outreach`, `activity` | Lemlist push, `dr_activity`, `lemlist_events` | Reuse |
| `lead` | FlytForce deals, `mv_crm_account_outbound_facts` | Reuse; exclude the $4,499 default |
| `audit_log` | `dr_crm_audit` | Reuse |
| `app_user` | Voyager users and roles | Reuse |
| `job_run` | none (gap 16 in the Voyager PRD) | New |

**Decided [v0.2.1]:** Secura has its own Supabase project.

### 10.4 How data enters the app [v0.2]

Every piece of data takes the same five steps, whatever route it arrives by. This is the land → clean and match → publish pattern (often called bronze → silver → gold): raw input is stored untouched, matching happens in a middle step, and only matched records reach the tables the app uses.

```mermaid
flowchart LR
  subgraph IN[Entry points]
    U[Pasted URL]
    C[CSV upload]
    J[Scheduled collector<br/>Firecrawl · ScraperAPI]
    A[AI extraction worker · V1]
    W[Webhook]
  end
  U --> SI[source_item<br/>raw page + snapshot]
  J --> SI
  C --> IR[import_batch + import_row<br/>raw rows]
  SI --> M[mention<br/>names as written]
  IR --> M
  A -->|proposed| M
  M --> R{Resolve}
  R -->|exact domain / alias| L[Link to existing record]
  R -->|score 0.4–0.6| Q[Review list]
  R -->|no match| N[Propose new]
  Q --> L
  Q --> N
  N -->|create_account / create_person / create_edition| REC[(account · person · event_edition)]
  L --> REC
  REC --> CL[claim + claim_evidence]
  CL --> V[Views: signal queue, agency profile, kundali]
  W --> ACT{Email matches a person?}
  ACT -->|yes| AC[activity]
  ACT -->|no| AQ[activity_quarantine]
```

#### Entry points

| Entry point | Example | Lands in | Who triggers it | Release |
| --- | --- | --- | --- | --- |
| Pasted URL | A DJI partner case study, an agency press release, an event agenda | `source_item` | Intelligence owner | V1 |
| CSV upload | A regional agency list, a conference speaker or exhibitor list | `import_batch` + `import_row` | Intelligence owner | V1 |
| Scheduled collector | Firecrawl partner-site crawls, ScraperAPI saved searches, tender and waiver scans [v0.3] | `source_item` | `pg_cron` job | V1 |
| Webhook | Lemlist sent, replied, bounced; calendar meeting held | `activity`, or `activity_quarantine` | Lemlist, calendar | V1 |
| AI extraction worker [v0.3] | Extraction from a saved page | `mention` (status "proposed"), proposed claims and evidence | Queue worker, on each new source item | V1 |

#### The five steps

1. **Land.** The raw input is stored and never edited. A URL becomes one `source_item`, unique on the normalised URL, with a text snapshot. A CSV becomes one `import_batch` with one `import_row` per line, stored as raw JSON.
2. **Mention.** Every organisation, person and event in the input is recorded **as written**, with its context: country, title, role, year. In V1 the AI worker proposes them from each saved page, and each proposal needs its text to appear in the snapshot; the owner reviews them and adds any that were missed, or maps CSV columns. [v0.3]
3. **Resolve.** Each mention is matched (G.5):
   - accounts by exact domain, then alias similarity within the country;
   - people by email, then LinkedIn URL, then name + organisation;
   - events by series alias, then edition year.

   An exact match links automatically. A score between 0.4 and 0.6 goes to the review list. No match is shown as "propose new".
4. **Record.** New records are created only by the create functions, from a mention or approved import row (FR-ACCT-7). The mention keeps the id it resolved to, so the path from source to record is always traceable.
5. **Claim.** The owner writes the facts the input supports as claims with quoted evidence. Confidence is recomputed. The views update.

Webhooks skip steps 2–5. They match by email to an existing person. If the email matches nobody, the event waits in `activity_quarantine` until someone links it or dismisses it.

#### Where work runs

| Work | Runs in | Why |
| --- | --- | --- |
| Review, resolve, approve | The app, through RPC functions | Every decision needs a person [v0.3] |
| Collectors | `pg_cron` → server job, recorded in `job_run` | Already how Voyager's radars run |
| Webhook ingest | API route → insert, idempotent on (source system, source id) | Must answer in seconds |
| AI extraction [V1] [v0.3] | Supabase Queues (`pgmq`) → worker | Slow and retryable; kept out of any web request or open transaction |

### 10.5 The evidence layer [v0.2]

Five tables carry evidence. Each answers a different question, has a different writer, and changes differently. They feed each other in one direction only.

#### Five tables, five jobs

| Table | The question it answers | In plain terms | Comparable standard | Who writes it | Changes after it is written? |
| --- | --- | --- | --- | --- | --- |
| `source` | *Where do we look?* | A catalogue entry: "DJI partner case studies, Strong, monthly" | — | Admin | Settings only, rarely |
| `source_item` | *What did we fetch?* | One saved version of one page | W3C PROV *entity*; `origin_item_id` ≈ PROV *wasQuotedFrom*; `supersedes_item_id` ≈ *wasRevisionOf* | Owner, collectors | **Never.** A changed page is a new item |
| `mention` | *Who or what does it name?* | "GRT", "Cmdr. M. Costa", "IETF 2026", exactly as written, then matched to a record | Entity-resolution layer | Owner, AI agent (proposed) | Only its resolution |
| `claim` | *What do we believe is true?* | "Tagus Regional Guard is at Pilot, May 2026" | Nanopublication *assertion*; Wikidata *statement* | Owner, AI agent (Unverified) | Owner, next action and status; confidence is computed |
| `claim_evidence` | *Why do we believe it?* | The exact sentence on that page that supports or contradicts the claim | Nanopublication *provenance*; Wikidata *reference*; W3C Web Annotation *text quote selector* | Owner, AI agent (quote must be in the snapshot) | Never edited; added or removed |

#### How they connect

```mermaid
flowchart LR
  S[source<br/>where we look] -->|1 : many| SI[source_item<br/>what we fetched]
  SI -->|copies point to root| SI
  SI -->|1 : many| M[mention<br/>who it names]
  M -->|resolve| R[(account · person · event_edition)]
  SI -->|1 : many| E[claim_evidence<br/>why we believe it]
  C[claim<br/>what we believe] -->|1 : many| E
  R -->|subject of| C
  E -->|tier + origin + stance| CF{{recompute_confidence}}
  CF --> C
  C --> V[champion · brief · signal queue · agency profile · kundali]
```

**Two branches leave every page:**

- **Identity branch** (`mention`): who the page is about. It decides *which record*.
- **Truth branch** (`claim_evidence`): what the page proves. It decides *how sure we are*.

They are kept apart on purpose. A page can name ten people and prove nothing about them. And one sentence can prove a fact about an agency the page only names in passing. If names counted as evidence, every mention would raise confidence.

**Cardinality:**

- `claim` ↔ `source_item` is **many-to-many**. One claim is backed by quotes from several pages; one page backs several claims.
- `claim_evidence` is the join, and it carries the quote. The quote belongs to the pair, not to the page or the claim.
- One page can give one claim several quotes. Evidence rows are unique on (claim, source item, quote hash).

**How a page feeds confidence.** The claim stores nothing from the page. A trigger on `claim_evidence` calls `recompute_confidence(claim_id)`, which reads three things:

1. the tier of each linked source item;
2. how many distinct origins they come from (9.1);
3. whether any row has stance "contradicts".

It writes the label to `claim.confidence`. The same rule exists as a pure TypeScript module, and a parity test checks that the two agree.

#### Worked trace (example data)

1. Source `src-01` (DJI case studies) produces item `itm-101`, the Skyline case study about Tagus Regional Guard.
2. Item `itm-103`, a Portuguese news article, copies it. Its `origin_item_id` is `itm-101` and its derivation is "translation".
3. Both pages carry mentions of "Tagus Regional Guard" and "GRT". Both resolve to organisation `acc-002`.
4. Claim `clm-002` ("acc-002 at Pilot, May 2026") gets two evidence rows, one quote from each page.
5. Two quotes, but both have origin `itm-101`, so they count as one Strong source. Confidence: **Likely**, not Confirmed.
6. `clm-002` sits in the signal queue with the next action "find a primary source".
7. The owner pastes the GRT press release (`is_primary_publisher`, tier Primary) and adds a quote from it. The trigger recomputes the confidence to **Confirmed**, and the agency profile now shows stage Pilot.

#### Design decisions

| Decision | Solves | Worsens | Change it when… |
| --- | --- | --- | --- |
| Separate `mention` (identity) from `claim_evidence` (truth) | Names never count as proof; matching can be redone without touching evidence | One more table and one more step per page | Reviewers spend over 20% of their time working out which name a quote refers to → add an optional `mention_id` on evidence |
| The quote lives on the claim × item join | Many-to-many backing; one page supports several claims with different quotes | More joins on the claim page | Not at these volumes (under 10,000 claims) |
| Confidence computed by a trigger and cached on `claim` | One rule used everywhere; the queue reads one column | Two copies of rule 9.1 (SQL and TypeScript) that must stay in step | A recompute takes over 100 ms, or the rule needs data from other tables → nightly job plus on-demand recompute |
| Origins point to the root, with a derivation type | "Ten copies count as one source" is enforceable | In V1 a person must mark copies | Over 30% of items are copies → V2 suggests copies by content hash and pgvector similarity |
| Source items are immutable and versioned (URL + content hash) | Evidence always points to the text it quoted, even if the page changes or disappears | More rows for pages fetched again | Snapshot storage passes the Supabase free tier → keep only versions that have evidence |
| Quotes and mentions anchored with prefix and suffix | The app can highlight the quote; the AI quote check is a normalised text search (FR-SIG-6) [v0.3] | Three more text columns | Not needed; it costs almost nothing |

**Weakest point:** the person capturing mentions and quotes, not the database. Year-one volumes (G.8) are under 50,000 rows per table, which one Postgres instance handles without caching or partitioning. [v0.3] With AI extraction in V1, the weakest point becomes the owner's review time: the AI worker pauses when the Review queue passes its limit (12). Quote anchoring is what makes AI proposals safe to review quickly.

### 10.6 Role of scrapers, collectors and AI [v0.3]

Scrapers fetch, collectors decide what to fetch, AI proposes what a page says, and a person decides what is true. Each layer writes to one place and is forbidden from writing to the next.

```mermaid
flowchart LR
  S[Scrapers<br/>Firecrawl · ScraperAPI] -->|clean page text| SI[(source_item)]
  C[Collectors<br/>sources · saved searches · budgets] -->|what to fetch| S
  SI --> AI[AI worker<br/>one page per call]
  AI -->|proposals + quotes| RQ[Review queue]
  RQ -->|accept · edit| T[(mention · claim · claim_evidence)]
  RQ -->|reject + reason| X[Kept for metrics]
  T --> CF{{recompute_confidence}}
```

| Layer | Tool | Writes | Never writes |
| --- | --- | --- | --- |
| Scraper | Firecrawl (crawl partner sites, return clean text); ScraperAPI (search results, pages that block plain requests) | Nothing directly; returns pages to the collector | Anything |
| Collector | A scheduled job per source (12) | `source_item`, `job_run` | Mentions, claims, records |
| AI worker | The chosen model (11.3), via a queue | Proposals: mentions, claims, evidence quotes, copy links, kundali claims, each with run, model and prompt version | Confidence, records, statuses, leads, outreach |
| Owner | The Review queue | Accepted and edited proposals; records through the create functions | — |

#### How Voyager does it today (from two code reads, 29 October 2026)

Voyager runs two kinds of AI. The **legacy Dock Radar** (news scoring, LinkedIn parsing, company classification, waiver PDF extraction, Kundli findings) writes AI output straight into data. The **newer Voyager features** (account brief, next-step angle, task context, re-engagement plans, meeting extraction) have versioned prompts and proof checks, but nothing that measures accuracy or tracks rejections. [v0.3.1]

| | Voyager | Secura |
| --- | --- | --- |
| What a radar produces | Scored articles, CRM signals, Slack posts and new companies and contacts, automatically | Saved pages only, then AI proposals waiting for review |
| Who decides a fact is true | The model's on-topic flag and score | A person, with rule 9.1 |
| When signals reach accounts | At scoring time, before any review; dismissing does not undo it | Only after a person accepts a proposal |
| AI writing data | About 25 places, mostly without a quote check (news scoring, auto-filled companies and contacts, tender fit, meeting facts, the Engine writing accounts, MCP agents changing stages) | Proposals only; quote check on every claim and evidence row |
| Firecrawl and ScraperAPI | Firecrawl unused; ScraperAPI output never saved | Both are V1 collectors; every page is saved |
| LinkedIn | Puppeteer with stored cookies | Not collected unless the platform's terms allow it (NFR-6) |
| Agents (MCP) | Public by default; can write stages | Scoped token; proposals only [V2] |
| Prompt design [v0.3.1] | Legacy: one 392-line prompt (`src/lib/scoring-prompt.ts`) scores relevance and extracts companies, people, industry and summary in one call. Newer: single-task prompts | One prompt per job (FR-AIC-9) |
| Model choice [v0.3.1] | One shared helper (`src/lib/llm.ts`); model set by a setting (Gemini by default), changeable with nothing to compare against | Pinned model; changes only through the go-live gate (FR-AIC-8) |
| Prompt versions [v0.3.1] | Legacy: none. Newer: labels (`brief-v4`, `angle-v1`, `task-context-v1`, `reengage-v2`) with cached output tied to the version | Version labels on every prompt, recorded on every proposal |
| Proof check [v0.3.1] | Legacy: none. Newer: quote must be in the source (`quoteInDoc`, `acceptFact`); cited ids must exist (`validateBrief`, `validateAngle`) | Quote check on every AI claim and evidence row (FR-SIG-6) |
| Human approval [v0.3.1] | Legacy: none; on-topic output becomes signals, companies, contacts, Slack posts. Newer: mixed; meeting notes become tasks and facts automatically, next steps auto-accept in "AI decides" mode; outreach drafts need approval | Every proposal needs a person; no auto-accept (FR-AIC-4) |
| Rejection tracking [v0.3.1] | `drop_reason` records why the system dropped an item, not why a person rejected it | Reason code on every rejection (FR-SIG-8) |
| Accuracy testing [v0.3.1] | Tests check the rule code with fixed inputs; none measure AI accuracy against known answers. A 10% audit sample of what the word filter drops | Test set of known answers and a go-live gate (FR-AIC-7, FR-AIC-8) |
| Detect and correct [v0.3.1] | No acceptance rate, auto-pause or second-person sample of AI output | Acceptance rate, auto-pause, monthly sample (NFR-1, NFR-14, FR-AIC-10) |

#### Patterns to port from Voyager (standalone build copies the pattern, not the database)

| Pattern | Voyager code | Secura use |
| --- | --- | --- |
| Tender fetch → judge → human promote | `src/server/tender/fetchTed.ts`, `fetchFts.ts`, `fetchBoamp.ts`; `src/lib/tender/relevance.ts`; `src/lib/tender/match.ts` | Tender collector; the relevance score becomes a sort order in the Review queue, never a fact |
| News collectors and prefilter | `src/lib/google-news-rss.ts`, `newsapi.ts`, `free-sources.ts`, `url-fingerprint.ts`, `signal-lexicon.ts` | V2 news collectors; output lands as `source_item` only |
| Quote must be in the source | `quoteInDoc`; `acceptFact` / `acceptStatedDate` (`src/lib/tasks/meetingTasks.ts`) | FR-SIG-6 |
| Cited ids must exist | `validateBrief` (`src/lib/ai/brief.ts`), `validateAngle` (`src/lib/nextstep/angle.ts`) | AI kundali drafts (FR-KUND-5); brief drafts [V2] |
| Prompt version labels with cached output tied to the version [v0.3.1] | Newer Voyager prompts (`brief-v4`, `reengage-v2`) | Every Secura prompt (FR-AIC-9) |
| Schedulers with kill switches and backoff | Voyager's in-process schedulers | Collectors, with `job_run` persistence added |

**Not to copy:** signals written before review; a public MCP endpoint; the "already emailed" list kept in a local file; the free-sources foreign-key bug; tables with no writer (`dock_fleet`); [v0.3.1] one prompt doing several jobs; a model chosen by a setting with no test; any "AI decides" mode; AI writes to account fields or tasks without a person.

**Build new (nothing in Voyager to copy):** [v0.3.1] rejection reason codes, acceptance rates, auto-pause, the test set and the go-live gate.

### 10.7 Human control and AI alignment [v0.3.1]

People stay in control in two ways: every AI step has a manual twin that does the same job, and AI only changes through a measured loop.

#### A manual twin for every AI step

| Step | Manual way | AI way | When AI is off |
| --- | --- | --- | --- |
| Find pages | Paste a URL | Collectors (Firecrawl, ScraperAPI) are not AI and keep running | Unchanged |
| Find names | Highlight a name in the saved page | `names-vN` proposes | Page waits in Unread pages; the owner highlights |
| Claims and quotes | Select the quote, pick claim type and fill its fields | `claims-vN` proposes | The owner selects quotes |
| Copies | Pick the original from a search of saved pages | `copies-vN` suggests | The owner marks copies |
| Match records | Pick from the top three candidates | Rule-based (name similarity, domain), not AI | Unchanged |
| Kundali | Add kundali claims | `kundali-vN` drafts | The owner writes them |
| Brief and email | The owner writes | Email draft [V2] | Unchanged |

#### The alignment loop

| Layer | Mechanism | Where |
| --- | --- | --- |
| **Prevent** | One page per call; one prompt per job; closed lists and fixed fields; quote required; stage-word rule in every prompt | 9.13, FR-SIG-6, FR-SIG-12, FR-AIC-9 |
| **Detect** | Reason code on every rejection; acceptance rate by source, claim type and prompt version; auto-pause; monthly second-person sample that includes accepted AI proposals | FR-SIG-8, NFR-14, FR-AIC-10, NFR-1 |
| **Correct** | Weekly: the top rejection reason becomes a prompt fix, tested on the test set; new mistakes join the test set | FR-AIC-7, FR-AIC-8 |

#### The test set and the go-live gate

- **A case** holds one saved page (text and tier) and the owner's correct answers: the names, the claims with their fields, stage and event date, and the quote for each.
- **Built** by the owner during the dry run (about 50 pages, in the first region's languages); the sponsor spot-checks 10 cases. [PROPOSED]
- **Scored per prompt version:** precision (share of AI proposals that match a correct answer), recall (share of correct answers the AI found), quotes found in the page (must be 100%), overstated stages (must be 0).
- **First go-live pass mark:** precision ≥ 80% and recall ≥ 70%. [PROPOSED]
- **Gate:** a new prompt or model goes live only if it matches or beats the live version on precision and recall, with every quote found and no overstated stage. The result is stored with the version.
- **Drift check:** the live version is re-run on the test set monthly, so a silent change at the model provider shows up.

#### Weekly routine (about 30 minutes)

1. Check acceptance rate and yield on the Sources page.
2. Read the top rejection reason and five examples of it.
3. Change the prompt, run it on the test set, and make it live only if it passes the gate.
4. Add new mistakes to the test set.

#### Who controls what

| Control | Who |
| --- | --- |
| Switch AI off or on (all, per step, per source) | lead, admin |
| Make a prompt version or model live | admin, through the gate |
| Add cases to the test set | owner |
| Resume an auto-paused source or prompt | lead |
| Accept, edit or reject proposals | owner (member and above) |

## 11. Integrations and external sources

### 11.1 Voyager behaviour Secura would depend on [v0.2]

Voyager's PRD is an as-built record. For each behaviour Secura depends on, the Voyager owner marks a status, so a coding agent knows which behaviour is approved.

| Voyager behaviour | Secura use | Status [DECISION with Ashish] |
| --- | --- | --- |
| Identity sweep and merge chains | Agency matching | Keep; add native-language aliases |
| Pod classifier | Routing to Secura | Change: add "guarda nacional" and agency-type rules |
| Fit frozen at import | Scoring | Change: editable, fed from the Secura tier |
| People tiers (English title patterns) | Seniority | Change: multilingual patterns |
| Stage derived from activity | Champion Engaged, brief status | Keep, with one meeting definition (gap 4) |
| $4,499 default deal value | Pipeline value | Change: label as estimate; exclude from Secura totals |
| Attribution from campaign name prefix | Secura reporting | Change: structured campaign fields |
| Auth as a feature flag; public webhook and MCP | Security | Change: launch blocker for Secura |
| News radar 0–100 score | Input to the queue | Undecided (questions for Ravi and Ashish, section 19) |

### 11.2 External sources

| Type | Examples to verify | Region | Release |
| --- | --- | --- | --- |
| DJI partners | DJI enterprise dealer and partner lists; public safety case studies | Global | V1 |
| Procurement | TED, Find a Tender, BOAMP; SAM.gov; Saudi Etimad; other GCC portals | EU, UK, US, GCC | V1 existing; V2 new |
| Grants | US federal public safety grant programs; EU funding programs | US, EU | V2 |
| Government initiatives | Council agendas, ministry announcements, national vision documents | All | V2 |
| Regulators | FAA waivers and COAs; European aviation authorities; GACA | US, EU, GCC | V1 US; V2 others |
| Communities | DRONERESPONDERS; other public safety UAS groups | Global | V1 |
| Events | Public safety and drone event sites, speaker and exhibitor lists | Global | V1 |
| Video and social | YouTube, LinkedIn (permitted methods only) | Global | V2 |

**Collection tools [v0.3]**

| Tool | Used for | Writes | Release |
| --- | --- | --- | --- |
| Firecrawl | Crawling each DJI partner site within its listed paths; turning any fetched page into clean text for the snapshot | `source_item` (through the collector) | V1 |
| ScraperAPI | Saved native-language searches (query, language, country); fetching pages that block plain requests | `source_item` (through the collector) | V1 |
| Public APIs | TED, Find a Tender, BOAMP, FAA waiver lists | `source_item` | V1 existing |

Both paid tools run only on listed sources and saved searches, within budgets (FR-SRC-12), and only where site terms allow automated access (NFR-6). **[OPEN: accounts, plans and monthly budgets]**

### 11.3 AI models [V1] [v0.3]

| Task | Model | Rule |
| --- | --- | --- |
| Extract mentions, claims, quotes and dates from a page | [DECISION] Choose on a test set of about 50 dry-run pages: the model with the highest acceptance rate at an acceptable cost | Keep a proposal only if its quote appears in the saved snapshot; closed vocabularies (9.13) |
| Suggest copies and translations of earlier pages | Same | The owner confirms before the origin counts (FR-SIG-11) |
| Draft kundali claims | Same | Every claim cites a saved page and quote; a person verifies [V1] |
| Draft an email from a brief | Same | A person edits and sends; never auto-sent [V2] |
| Translate native-language sources | Same | Keep the original quote beside the translation |

## 12. Background jobs and cadence

In V1 most work is a weekly human rhythm. Every scheduled job runs on `pg_cron` or the app scheduler, records each run in `job_run`, has its own kill switch, and takes an advisory lock so two runs never overlap. [v0.2] Long enrichment or AI work never holds a database transaction open.

| Job | Cadence | V1 | V2 | Kill switch |
| --- | --- | --- | --- | --- |
| Tender and waiver collection | Existing schedules | Reuse (writes `source_item`) | Add DFR keywords | Existing switches |
| DJI partner site crawl (Firecrawl) [v0.3] | Weekly | ✅ | ✅ | `SECURA_PARTNER_CRAWL_DISABLED` |
| Saved searches (ScraperAPI) [v0.3] | Weekly | ✅ | ✅ | `SECURA_SEARCH_DISABLED` |
| AI extraction worker [v0.3] | On each new source item, through Supabase Queues (`pgmq`) | ✅ | ✅ | `SECURA_AI_DISABLED` (all AI) and one switch per step: `SECURA_AI_NAMES_DISABLED`, `SECURA_AI_CLAIMS_DISABLED`, `SECURA_AI_KUNDALI_DISABLED` [v0.3.1] |
| AI copy suggestions [v0.3] | On each new source item, after extraction | ✅ | ✅ | `SECURA_AI_COPIES_DISABLED` |
| Collector yield and cost report [v0.3] | Weekly | ✅ | ✅ | — |
| Auto-pause check [v0.3.1] | Daily | ✅ | ✅ | `SECURA_AUTOPAUSE_DISABLED` |
| Test-set run [v0.3.1] | On every prompt or model change (build pipeline); monthly drift check on the live version | ✅ | ✅ | — |
| Grant and initiative scan | Weekly | — | Scheduled | `SECURA_GRANTS_DISABLED` |
| Confidence recompute | On evidence change (trigger) | ✅ | ✅ | — |
| Still-in-role reminders | Daily | ✅ | ✅ | `SECURA_REVERIFY_DISABLED` |
| Stale-stage check | Nightly | ✅ | ✅ | `SECURA_STALE_DISABLED` |
| Signal weight decay | Nightly | — | ✅ | `SECURA_DECAY_DISABLED` |
| Lemlist webhook ingest | Real time | ✅ (idempotent on source id) | ✅ | — |
| Quarantine sweep (re-match unmatched activity after new people are added) | Hourly | ✅ | ✅ | `SECURA_QUARANTINE_SWEEP_DISABLED` |
| Create next year's "expected" editions for annual series | Monthly | — | ✅ | `SECURA_EXPECTED_EDITIONS_DISABLED` |
| Hand-off digest | Weekly, Friday | — | Slack post | `SECURA_HANDOFF_DIGEST_DISABLED` |

Failed runs retry with backoff up to three times, then mark `failed` and show in Settings with their error. [v0.3] Collector and AI runs also stop at their budget cap and record the stop reason. The AI worker pauses itself when the Review queue holds more than a set number of unreviewed proposals [PROPOSED: 200], so AI never outruns review.

## 13. Non-functional requirements

| ID | Requirement |
| --- | --- |
| NFR-1 | **Accuracy.** At least 90% of a monthly sample of Confirmed claims and Candidates pass review by a second person. [PROPOSED] |
| NFR-2 | **Provenance.** 100% of claims, champions and kundali fields trace to quoted evidence with a source link and date. |
| NFR-3 | **Freshness.** No brief goes out on a champion last verified more than 12 months ago. **DB** |
| NFR-4 | **Privacy.** Store only professional, publicly stated information: role, organisation, public statements, public appearances. No home addresses, private social accounts or personal life details. Personal (non-work) emails are not stored. |
| NFR-5 | **Data protection.** EU and UK champions fall under GDPR. Lawful basis (likely legitimate interest), retention period and opt-out handling need legal sign-off **before any EU outreach**. Opt-outs go to `suppression` immediately. **[OPEN, blocker for EU]** |
| NFR-6 | **Platform terms.** No automated scraping of sites whose terms forbid it. Firecrawl and ScraperAPI run only on listed sources and saved searches, respecting robots.txt. No LinkedIn collection unless the platform's terms allow it. [v0.3] **[OPEN: confirm Voyager's LinkedIn approach]** |
| NFR-7 | **Languages.** Store and show native-language sources with the original quote beside any translation. V1: English plus the first region's language. [v0.2] |
| NFR-8 | **Auditability.** Every change to a confidence, stage, status, score or rule is logged with actor, source (ui, job, ai_agent, webhook) and time. |
| NFR-9 | **Security.** [v0.2] Auth required on every page. Sign-in restricted to the company domain. Row-level security on every table. The browser uses only the `anon` key with RLS. The service-role key is used only by server jobs and the webhook. The Lemlist webhook checks a shared secret. The MCP server requires a token. |
| NFR-10 | **Cost.** Paid enrichment and AI runs show their cost before running. Free tiers wherever possible. [v0.3] Firecrawl, ScraperAPI and the AI model each have a per-run and monthly cap; spend is shown per collector on the Sources page. **[OPEN: amounts]** |
| NFR-11 | **Explainability.** Every score, tier, stage and confidence shows the rule and evidence behind it. |
| NFR-12 | **Performance.** [v0.2] List pages respond in under 1 second at the volumes in G.8. Every list query is paged; no page depends on more than 1,000 rows from one request. |
| NFR-13 | **Metric versioning.** [v0.2] Each funnel and KPI definition has a version and an effective date in one registry (`rule_version`, [v0.2.2]), so historical reports stay readable after a rule changes. |
| NFR-14 | **AI quality.** [v0.3] Acceptance rate per source, claim type and prompt version is reported weekly. A source or prompt under 70% accepted for two weeks running is paused until fixed. [PROPOSED] |
| NFR-15 | **AI traceability.** [v0.3] Every AI proposal can be traced to the page, run, model and prompt version that produced it. [S-8 pending] |
| NFR-16 | **AI cannot outrun review.** [v0.3] Unreviewed AI proposals older than 7 days count against review coverage (3.3); the AI worker pauses above its queue limit (12). |
| NFR-17 | **Manual parity.** [v0.3.1] With all AI switched off, every V1 journey completes end to end, and no page or button depends on an AI response. Tested before each release. |
| NFR-18 | **Gated AI changes.** [v0.3.1] No prompt or model reaches production without passing the test-set gate (FR-AIC-8). The model id is pinned. |

## 14. Technical architecture

### 14.1 Options

| Option | What it means | For | Against |
| --- | --- | --- | --- |
| **A. Module in Voyager** | `sec_` tables in Voyager's Supabase, pages under `/voyager/secura`, same repo | Reuses identity, Lemlist, activity, outcomes, auth; one source of truth | Inherits Voyager's gaps (section 17); depends on Voyager's backlog; needs a person layer added (10.3) |
| **B. Standalone app — chosen [v0.2.1]** | Own repo and Supabase project, 32 tables + 7 views (Appendix G) | Clean public-safety model; person identity and RLS designed in from day one; independent pace | Rebuilds identity, outreach tracking and activity; two CRMs to keep in step; Lemlist webhook must feed both |
| **C. Manual first, then A or B** | Run the dry run and first month in a sheet with exactly the Appendix G fields | Starts now with no engineering; proves the rules and volumes | Data must be loaded later; no automatic outcome tracking at first |

**Decision [v0.2.1]: Option B.** Secura is a standalone app, with its own repo (`secura-intelligence`) and its own Supabase project. It is built as a modular monolith (14.4).

The manual dry run (C) still runs first as phase 0 of 20.2, on 2–3 agencies, using the Appendix G fields. Appendix G is the build spec.

### 14.2 Stack

[v0.2.1]

| Layer | Choice |
| --- | --- |
| App | Next.js 16 (App Router), React 19, TypeScript strict, Node 22 |
| UI | Tailwind 4 and shadcn/ui; TanStack Table for list pages |
| Data access | `@supabase/ssr` and supabase-js. Reads go through RLS-protected tables and views; writes go only through RPC functions (G.4). No ORM that bypasses RLS |
| Schema | SQL migrations with the Supabase CLI (`supabase/migrations/`); TypeScript types generated from the database |
| Validation and tests | Zod at every server boundary; Vitest for rule modules and the SQL/TS parity tests; RLS tests with the anon and authenticated keys |
| Jobs | `pg_cron` calling server jobs, recorded in `job_run` (12, G.7); Supabase Queues (`pgmq`) for AI extraction in V1 [v0.3] |
| Collection [v0.3] | Firecrawl API, ScraperAPI |
| AI [v0.3] | One model provider for extraction and drafts (11.3); prompts stored in the repo with a version number |
| Extensions | `pg_cron`, `pg_trgm`, `unaccent`, `btree_gist` (exclusion constraints, [v0.2.2]); `pgvector` in V2 |
| Hosting | Railway (one service), Supabase (own project) |
| Other | Lemlist for sending, Slack for alerts, MCP server for agents [V2] |

No other new infrastructure. At the volumes in G.8 (under 50,000 rows per table, fewer than 10 users), one Postgres needs no cache, queue service, search engine or read replica.

### 14.3 Implementation patterns

- Each rule (source tier, confidence, stage, tier, brief readiness, still-in-role) is one **pure module** with a table-driven test. Where the database also enforces a rule, a test checks that the two agree.
- Human decisions are never overwritten by a job. Overrides are stored separately and shown as manual.
- Every write goes through one guarded RPC function that checks the role and writes the audit log.
- Every scheduled job has a kill switch, an advisory lock, and persists its runs.
- A module imports only `src/shared/*` and other modules' `index.ts`. A lint rule fails the build otherwise. Each table has one owning module (G.3). [v0.2.1]

### 14.4 Code layout: modular monolith [v0.2.1]

One app and one deploy, split into modules that match the FR groups. One module is one folder and one agent task.

```
src/
  app/                    routes only: thin pages that call a module's index.ts
  modules/
    accounts/             account, account_alias, account_relationship, account_dfr_profile, suppression, v_suppression_effective, v_dfr_account_profile (FR-UNIV, FR-ACCT)
    people/               person, person_email, employment (FR-CHAMP-5/6)
    evidence/             source, source_item, mention, resolve queue (FR-SRC, 10.4–10.5)
    claims/               claim, claim_evidence, confidence and stage rules, signal queue (FR-SIG)
    champions/            champion, kundali view (FR-CHAMP, FR-KUND)
    events/               event_series, event_edition, event_appearance, community, community_membership (FR-EVT)
    briefs/               brief, readiness rule (FR-BRIEF)
    outreach/             campaign, outreach, activity, activity_quarantine, lead, Lemlist webhook (FR-BRIEF-4/6, FR-LOOP)
    imports/              import_batch, import_row (CSV path in 10.4)
    collectors/           [v0.3] Firecrawl and ScraperAPI clients, saved searches, budgets, yield (FR-SRC-10 to 13)
    extraction/           [v0.3] AI worker, prompts (versioned, one per job), quote check, proposal writer, Review queue (FR-SIG-6, 8 to 12)
      evals/              [v0.3.1] test set cases and the scoring runner used by the go-live gate (FR-AIC-7, 8)
    leads/                [v0.3] lead rule 9.12, Leads page, lead progress (FR-LOOP-4 to 6)
    admin/                app_user, rule_version, job_run, audit viewer
    <module>/
      CLAUDE.md           purpose, FR IDs, tables owned, allowed imports, how to verify (20–40 lines)
      spec.md             the module's FR rows and acceptance, copied from this PRD
      index.ts            the only public entry: server actions, queries, types
      rules/              pure functions + table-driven tests (14.3)
      server/             RPC calls and queries
      ui/                 components
  shared/                 Supabase clients, auth, permissions, audit helpers, identity helpers, UI kit
supabase/migrations/      SQL: tables, CHECKs, RLS, RPCs, triggers, pg_cron jobs
```

### 14.5 Architecture decisions [v0.2.1]

| Decision | Solves | Worsens | Change it when… |
| --- | --- | --- | --- |
| Standalone app and Supabase (Option B), no Voyager link in V1 | Independent pace; person identity, RLS and the claim model designed in from day one | Identity, outreach and activity rebuilt; suppression and existing-customer data kept by hand; two CRMs | More than about 20 briefs a week, or a suppression miss reaches a customer → add the read-only Voyager sync in 10.3 |
| Modular monolith with lint-enforced module boundaries | One deploy; one definition per rule; each agent task fits one folder and one spec | Parts cannot be deployed or scaled separately | A second team owns a module, or a job slows the pages → extract that module behind its `index.ts` |
| Generic `account` + one typed profile table per program | New programs need no change to DFR tables or rules; SIs, DSPs and agencies are all accounts; typed columns keep CHECKs and indexes | One extra join on DFR pages; each program needs a migration and a rule set | More than about 5 programs, or program fields must be added without a deploy → one `account_program` table with typed core columns and JSONB attributes |
| Writes only through RPC functions, RLS on every table | Rules hold for the app, scripts and V2 agents; the browser can only do what a policy allows | Business logic split between SQL and TypeScript (parity tests needed); RPCs are slower to change than app code | An RPC needs data from outside the database, or parity tests break more than once a month → move that rule to a server job that calls one narrow RPC |

**Weakest point:** what Option B leaves manual. With no Voyager link, the suppression list and existing-customer status are kept by hand. That is what breaks first, either as briefs pass about 20 a week or the first time a stale suppression list lets a customer through. The next move is the one-way, read-only Voyager sync (10.3), keyed by domain and email.

## 15. Analytics and reporting

### 15.1 The Secura funnel

| Stage | Counted as |
| --- | --- |
| Universe | Agencies in the universe |
| Dock confirmed [v0.3] | Agencies with a Confirmed DJI Dock claim |
| Champion found | Agencies with at least one Candidate |
| **Lead** [v0.3] | Agencies qualified under rule 9.12: DJI Dock plus an approachable champion |
| Briefed | Leads with a Ready brief |
| Contacted | Briefed champions emailed from a Secura campaign |
| Replied | Genuine replies (out-of-office, bounces and unsubscribes excluded) |
| Meeting | First held meeting per agency (one definition, section 17 gap 4) |
| **Pipeline entry** [v0.3] | Agency entered the left of the CRM pipeline (the marketing plan's "lead") |

Each count links to the list behind it. Definitions are versioned (NFR-13).

### 15.2 Reports

| Report | Audience | Cadence | Content | Release |
| --- | --- | --- | --- | --- |
| Weekly output | Sponsor, BD owner | Weekly | Claims triaged, briefs Ready, sent, replies, meetings | V1 |
| Claim quality | Intelligence owner, sponsor | Monthly | Sample precision, Contradicted count, stale stages, tier mix | V1 |
| AI and collectors [v0.3] | Intelligence owner, sponsor | Weekly | Proposals made, accepted, edited, rejected (by reason); acceptance rate by source, claim type and prompt version; collector yield; cost per accepted claim; [v0.3.1] test-set score of each live prompt and the monthly drift check; switches currently off | V1 |
| What works | Sponsor, channel owners | Monthly | Replies, meetings and leads by claim type, source, stage, region, agency type | V2 |
| Channel hand-offs | Channel owners | Monthly | Hand-offs sent, used, not useful, with reasons | V2 |

### 15.3 Campaign metadata and attribution [v0.2]

- Secura campaigns are named `DR_SEC_<Region>_<Country>` so people can read them.
- Reporting **does not** depend on parsing the name. Each campaign has a stored record with region, country, wing (`secura`) and motion, set when the campaign is created.
- Attribution: by email address, never by domain alone, and only for campaigns in the Secura roster.

**[DECISION]** New `secura` wing (recommended) or the ABM wing (`DR_VP_PublicSafety_<Persona>`).

### 15.4 Pipeline value [v0.2]

Secura reports count leads, meetings and pipeline entries, not dollars, in V1. If pipeline value is shown, any deal using Voyager's $4,499 default is labelled "estimate" and excluded from totals.

## 16. Constraints, assumptions, dependencies and risks

### 16.1 Hard constraints

- No outreach without a Confirmed signal and a Ready brief.
- No AI proposal counts as true, creates a record or changes a status until a person accepts it. [v0.3]
- Emails are hand-crafted.
- Only public, professional information about people (NFR-4).
- No EU outreach before legal sign-off (NFR-5).
- Voyager build: never edit Voyager's sync mirrors or derived fields.

### 16.2 Assumptions

- [ASSUMPTION] One intelligence owner runs V1. With AI doing the first pass, the owner's time shifts from typing to reviewing; hours and briefs per week are re-measured in the dry run. [v0.3]
- [ASSUMPTION] AI proposals are accepted often enough (about 70%) that reviewing is faster than writing. **Tested on about 50 dry-run pages before the build.** [v0.3]
- [ASSUMPTION] DJI partner case studies name public safety agencies often enough to seed V1. **Tested in the dry run before any schema is built.** [v0.2]
- [ASSUMPTION] Secura pod BD owners will send outreach from briefs.

### 16.3 Dependencies

| Dependency | Needed for | Owner |
| --- | --- | --- |
| Positioning document | Brief angles and emails | Secura marketing |
| Legal view on GDPR for EU champions | Any EU outreach | [OPEN] |
| BD owners for regions beyond EU | Brief ownership | Sponsor |
| Voyager changes (Option A): pod classifier, editable Fit, multilingual tiers, auth, structured campaign fields | Routing, scoring, security, reporting | Ashish |
| Apollo and Hunter credits | Champion emails | Voyager |
| Firecrawl and ScraperAPI accounts and budgets [v0.3] | V1 collectors | Sponsor |
| AI model provider key and budget [v0.3] | V1 extraction | Sponsor |

### 16.4 Risks

| Risk | Effect | Mitigation |
| --- | --- | --- |
| Signal overload (Voyager: 1,074 untriaged articles) | Nothing gets acted on | Capacity-before-coverage principle; FR-SRC-7; triage coverage metric |
| Overstated stages ("plans to" read as deployed) | Wrong angle; lost credibility | Stage rule 9.3; quote required |
| Copied news counted as independent confirmation | False Confirmed claims | Origins (9.1, FR-SRC-6) |
| Champions who have moved on | Wasted outreach | Dated employment; still-in-role check enforced before Ready |
| Wrong agency merges | Corrupted records | No auto-merge below threshold; merges redirect, never delete |
| Champion data exposed | Legal and brand risk | RLS on every table, auth, webhook secret, MCP token (NFR-9) |
| DJI-only seed misses agencies using other vendors | Biased universe | Non-DJI anchor signals in V2 |
| Two CRMs drift apart (Option B) | Conflicting truth | Decide A or B at the gate; if B, define which system owns each field |
| Voyager backlog delays changes (Option A) | V1 slips | Option C first; Option B as fallback |
| Timeline: launch in 18 days | Nothing built for launch | Only Phase 0 (manual) is promised for launch |
| AI invents or overstates facts [v0.3] | False claims reach briefs | Quote check on normalised text; closed vocabularies; review before anything counts; 9.13 |
| AI outruns review [v0.3] | A new unread backlog, as in Voyager | Worker pauses above its queue limit; review coverage metric; capacity before coverage |
| Scraper and AI spend grows unnoticed [v0.3] | Budget overrun | Per-run and monthly caps; cost per accepted claim reported weekly |
| Sites block crawlers or forbid automated access [v0.3] | Gaps in coverage; legal risk | NFR-6; listed sources only; ScraperAPI only where terms allow |
| Lead definition depends on DJI Docks [v0.3] | US agencies, which face restrictions on Chinese-made drones, rarely qualify; agencies before deployment are not leads | Treat them as prospects; confirm the definition with the Director (19) |
| Rubber-stamping [v0.3] | The owner accepts AI proposals without reading | Sponsor's monthly precision sample (NFR-1) covers accepted AI proposals; acceptance rate near 100% is itself a warning |
| Manual flow decays [v0.3.1] | When AI is down, nobody can work; manual screens break unnoticed | Manual parity (FR-AIC-1, NFR-17); the AI-off end-to-end test runs before every release |
| A prompt fix breaks something else [v0.3.1] | Accuracy drops on cases that used to work | Test set and go-live gate (FR-AIC-7, FR-AIC-8) |
| Model provider changes behaviour [v0.3.1] | Silent drop in accuracy | Pinned model id; monthly drift check on the test set |

## 17. Known gaps inherited from Voyager (Option A)

Sources: Voyager PRD (28 October 2026), Voyager IA review (29 October 2026), and a codebase check (29 October 2026). Gaps 1–4 and 11 must be fixed before Secura results are reported from Voyager.

| # | Gap | Effect on Secura | Fix needed |
| --- | --- | --- | --- |
| 1 | **[v0.2 corrected]** The pod classifier (`src/lib/crm/pod.mjs`) already matches polícia, polizei, gendarmerie, guardia civil, feuerwehr, bombeiros, brandweer and pompiers, but not "guarda nacional" | GNR still lands in Spectrum | Add "guarda nacional" (and "guarda") patterns, or classify by agency type |
| 2 | Fit is frozen at import and cannot be edited | Secura accounts show Unscored | Editable Fit, fed from the Secura tier |
| 3 | People tiers use English title patterns | Non-English champions are unlayered (GNR: 6 of 7) | Multilingual title patterns |
| 4 | Stage counts a #cbn Circleback note as a meeting; the Meetings tile needs a transcript tied to a calendar invite | Stage says "Meeting held" while meetings show 0 | One meeting definition |
| 5 | Drill links from Home, Performance and Conferences ignore their filter | Reports open the unfiltered list | Companies page reads the drill filter |
| 6 | Merging and labelling run as manual scripts | New finds never become accounts unless someone runs them | Schedule them with kill switches |
| 7 | Region and pod owner models are not reconciled | Secura accounts may route to the wrong owner | Choose pod ownership for Secura |
| 8 | 1,074 of 1,077 scored articles never triaged; 1,509 identity reviews unworked | Matching backlog may hide agencies | Review sprint for public safety accounts |
| 9 | News signals have no stage, source tier or event date; AI extraction is not quote-checked | Overstated or stale news looks current | Sections 9.1–9.5, FR-SIG-6 |
| 10 | Argus and Kundli stamps refresh only on a manual run | Suppression list can miss new customers | Schedule the refresh |
| 11 | Auth is a feature flag; Lemlist webhook and MCP can be public; RLS off on 21+ tables | Champion data could be exposed | Auth on, webhook secret, MCP token, RLS on Secura tables |
| 12 | **[v0.2]** A contact is one row per person per account, with one title and no job history | Champions who move lose their history; one person appears as unrelated rows | `sec_person` and `sec_employment` (10.3) |
| 13 | **[v0.2]** $4,499 default deal value feeds pipeline totals | Estimated value reads as real | Label and exclude (15.4) |
| 14 | **[v0.2]** Attribution and wing come from parsing campaign names | Renamed campaigns break reports | Structured campaign fields (15.3) |

## 18. Release plan and milestones

```mermaid
flowchart LR
  P0["Phase 0 · Dry run by hand<br/>now → 16 Nov"] --> G1{{"Gate: Secura launch"}}
  G1 --> P1["V1 manual in sheet<br/>16 Nov → mid Dec"] --> G2{{"Gate: Rules proven<br/>+ decide A or B"}}
  G2 --> P2["V1 build incl. collectors,<br/>AI extraction, Review queue<br/>~5–8 weeks"] --> G3{{"Gate: V1 live"}}
  G3 --> P3["V2: hand-offs, new sources,<br/>AI email drafts"]
```

| Gate | Criteria |
| --- | --- |
| Secura launch (16 Nov) | Dry run done on 2–3 agencies; time per step logged; rules in section 9 tried by hand; DJI seed assumption checked |
| Rules proven | Sample precision ≥ 90%; triage coverage 100%; brief baseline known; volumes measured; A or B decided (**done: B, v0.2.1**); GDPR answer for EU; AI tested on about 50 dry-run pages, with an acceptance rate and model chosen [v0.3]; the test set saved with known answers and the first prompts passing its pass mark [v0.3.1] |
| V1 live | All V1 acceptance tests pass; RLS policy tests pass; first briefs sent from the app; outcomes update automatically; AI acceptance rate measured on live sources; every collector under budget [v0.3]; the AI-off end-to-end test passes; every live prompt passed the go-live gate [v0.3.1] |

**Effort (agent-assisted, after the rules are proven) [v0.2]:**

| Scope | Estimate |
| --- | --- |
| V1 as defined in 7.1, Option A | about 2–3 weeks, plus Voyager changes owned by Ashish |
| **V1 as defined in 7.1, Option B (standalone) — chosen [v0.2.1]** | about 4–6 weeks (identity, outreach and activity rebuilt) |
| Collectors, AI extraction and Review queue, added to V1 [v0.3] | about 1–2 more weeks [PROPOSED] |
| V2 | open-ended; depends on which sources can be reached |

## 19. Open questions

**Decisions**

- [x] Option A (in Voyager), B (standalone), or C (manual first)? **Decided v0.2.1: B, standalone, with its own Supabase; C stays as the phase-0 dry run** (14.1)
- [ ] Which program comes after DFR, and when? It sets the second account profile. (10.1) [v0.2.1]
- [ ] Which region first? This may be set by the GDPR answer: EU outreach is blocked until legal signs off. (NFR-5)
- [ ] Who owns briefs outside Europe? (9.11)
- [ ] Balance between DJI partner seeding and intent signals. (7.1)
- [ ] New `secura` wing or the ABM wing? (15.3)
- [ ] Can the intelligence owner confirm alone, or does a second person confirm? (4.1)
- [ ] Score weights and tier cut-offs after the dry run. (9.7)
- [ ] Which AI model extracts claims and drafts kundalis? Now a V1 decision, chosen on dry-run pages. (11.3) [v0.3]
- [ ] **Lead definition** [v0.3]: confirm with the Director that a lead is "an agency with a DJI Dock and a champion we can approach", and that the marketing plan's outcome is reported as pipeline entries. (9.12)
- [ ] Do docks from other vendors count toward a lead, or DJI only? (9.12) [v0.3]
- [ ] Monthly budgets for Firecrawl, ScraperAPI and the AI model. (NFR-10) [v0.3]
- [ ] Yield threshold for switching off a collector (PROPOSED 5%) and acceptance threshold for pausing a source (PROPOSED 70%). (FR-SRC-11, NFR-14) [v0.3]
- [ ] Test-set size, languages and first pass mark (PROPOSED 50 pages; precision ≥ 80%, recall ≥ 70%). Who spot-checks the owner's answers? (10.7) [v0.3.1]
- [ ] **Schema change proposals S-1 to S-17** [v0.3], marked [S-n pending] in this PRD. Appendix G stays at v0.2.2 until they are reviewed.
- [ ] Status (keep, change, retire, undecided) for each Voyager behaviour in 11.1. (Ashish)
- [ ] What is the right pitch for SIs, and what do current partners value? (6.5)

**Missing facts**

- [ ] Sponsor's name and the V1 deadline.
- [ ] Lead targets per month once a baseline exists.
- [ ] GDPR lawful basis, retention and opt-out process for EU champions.
- [ ] Which procurement, grant and regulator sources are reachable per region.
- [ ] How Voyager collects LinkedIn data today, and whether Secura may use it.
- [ ] Where resellers fit for Secura.
- [ ] Do personal networks around a champion count as a path in, and where is the line?
- [ ] Review capacity: how many AI proposals and claims a week can one person review? (from the dry run) [v0.3]

**For Ravi and Ashish**

- [ ] How DocRadar's 0–100 news score works, how the 50+ threshold was chosen, and what share of 50+ accounts were real fits.
- [ ] Which sources and personas produced actual meetings.
- [ ] Whether the Voyager team can take gaps 1–4 and 11 before Secura reporting starts.

## 20. Build playbook

Build the rules before the radars. A working signal queue and champion record matter more than more sources.

### 20.1 Files to give a coding agent

| File | Contents |
| --- | --- |
| Root `CLAUDE.md` | Hard constraints, principles and the module map (14.4) [v0.2.1] |
| `docs/PRD.md` | This document |
| `docs/rules.md` | Section 9, verbatim, as the single source of each rule |
| `docs/glossary.md` | Section 5, verbatim; agents use these words in code |
| `docs/schema.md` | Appendix G, verbatim |
| `src/modules/<module>/spec.md` and `CLAUDE.md` | One per module: FR IDs, acceptance, tables owned, allowed imports [v0.2.1] |

### 20.2 Build order [v0.2]

| Phase | Build | Verify |
| --- | --- | --- |
| **0. Manual dry run** | Journeys 6.2 and 6.3 by hand on 2–3 real agencies, in a sheet with the Appendix G fields. [v0.3.1] Save about 50 of the pages with the correct answers as the test set | Time per step logged; every claim has a quote; claims per week measured; test set saved |
| **1. Rules** | Pure modules for 9.1–9.5, 9.7, 9.10 and the still-in-role check, with table-driven tests | A test for every row of each rule table |
| **2. Spine** | Accounts, aliases, DFR profiles, people, employment, source items, claims, evidence; RLS; audit; RPC writes | Same URL twice → one source item; copies share an origin; a member cannot set Confirmed; RLS test with the anon key returns nothing |
| **3. Signal queue** | Queue page, evidence entry, computed confidence, stage, agency page | No claim can be Confirmed without a quote; two copies of one press release do not confirm |
| **3b. Collectors and AI** [v0.3] | Firecrawl and ScraperAPI collectors with budgets; AI extraction worker on Supabase Queues; quote check; Review queue; yield and acceptance reporting | An AI quote not in the saved page never reaches review; an AI proposal cannot change confidence; a run stops at its budget; the worker pauses above its queue limit; [v0.3.1] with all AI off, journey 6.2 completes end to end; a prompt that scores lower on the test set fails the build |
| **4. Champions and kundali** | Champion record, role labels, kundali view | A title-only person cannot be saved as a Candidate; a moved person keeps history |
| **5. Leads, briefs and outcomes** [v0.3] | Lead rule 9.12 and Leads page, brief page, readiness check, suppression check, push to Lemlist, webhook ingest, lead progress | A brief with a blank answer cannot leave Draft; a genuine reply sets Replied and Engaged; a duplicate webhook stores one activity |
| **6. Hand-offs** [V2] | Hand-off records, channel views, weekly digest | Saving an event creates a Thought leadership hand-off |
| **7. V2 sources** | Grants, initiatives, GCC and US procurement, native-language news | Each source writes only through the queue |
| **8. AI email drafts** [v0.3] | Email drafts from Ready briefs (extraction and kundali drafts moved to 3b) | A draft cites only accepted claims; nothing is sent without a person |

### 20.3 Example prompt for an agent

> "Read `docs/secura/rules.md` section 9.1 and `docs/secura/schema.md` (claim, claim_evidence, source_item). Implement `src/modules/claims/rules/confidence.ts` as a pure function that takes a list of evidence rows (tier, origin id, stance, quote) and returns a confidence label. Write a table-driven test that covers every row of 9.1 and 9.2, including that two strong items with the same origin return Likely, not Confirmed. No database access. Show me the failing tests first."

> [v0.3] "Read PRD sections 9.13 and FR-SIG-6. Implement `src/modules/extraction/rules/quoteCheck.ts`: given a saved page's text and a proposed quote with prefix and suffix, normalise both (NFKC, collapsed whitespace, straight quotes, joined hyphenation) and return found or not found with the match position. Port the idea of Voyager's `quoteInDoc`. Write table-driven tests with real cases: line breaks inside a quote, smart quotes, a Portuguese quote with accents, and a paraphrase that must fail."

### 20.4 Lessons from Voyager to apply

1. **Ship the core before any radar.** Discovery without triage produced 1,074 untriaged articles.
2. **One definition per rule**, in one module, enforced in the database where it can be.
3. **One owner model.** Store user ids, not display names.
4. **No manual scripts in the critical path.** Schedule them with kill switches.
5. **Auth and RLS on from day one.**
6. **People are not rows on an account.** Model the person, then their jobs. [v0.2]
7. **AI proposes, people decide.** [v0.3] Voyager lets AI write signals and companies before anyone reads them. Secura keeps every AI output as a proposal until accepted.
8. **Every collector shows its yield and cost.** [v0.3] A source that produces nothing accepted is switched off.
9. **One prompt, one job.** [v0.3.1] Voyager's legacy radar scores and extracts in one 392-line prompt; Secura splits every job into its own versioned prompt.
10. **Test the AI, not only the rules.** [v0.3.1] Voyager's tests check rule code with fixed inputs; none measure AI accuracy. Secura keeps a test set of known answers and gates every prompt change on it.
11. **Build the manual path first.** [v0.3.1] Every AI step is added on top of a working manual screen, never instead of one.

## Appendices

### Appendix A: Champion brief template

```markdown
# Champion brief: <Name>, <Title>, <Agency>
Owner: <BD owner> · Next action: <action> · Due: <date> · Status: Draft

1. Account and why them
   <Agency, parent body, type, size, tier and score>
2. Trigger and what it means
   <Claim, event date, DFR stage, confidence, source link + quote>
3. Champion
   <Champion role, buying role, proof of involvement, kundali highlights>
4. Angle
   <Tie to their own words + Secura positioning>
5. Path in
   <Warm intro / shared event / partner / cold, with names>
```

### Appendix B: Kundali template

| Field | Claim type | Source required |
| --- | --- | --- |
| Current role and program | `person_role` + employment | Yes |
| Tenure | from employment `start_date` | Yes |
| Past drone work | `kundali.past_work` | Yes |
| Team | `kundali.team` | Yes |
| Public statements | `kundali.statement` | Yes, verbatim |
| Speaking history | `event_appearance` | Yes |
| Communities | `community_membership` | Yes |
| Network paths | `kundali.network_path` | Yes |

### Appendix C: Keyword starter set

From the marketing plan: "drones in police", "drones saving lives", "new DFR trial". To add from real headlines in each language: "drone as first responder", "DFR program", "drone pilot program", "BVLOS waiver", "drone unit", "drone dock", "real-time crime center drone". **[OPEN]** native-language sets per market. Every addition is a `rule_version` row.

### Appendix D: Events and communities to check

Starting points only, all **[OPEN: verify relevance and dates]**: DRONERESPONDERS, the Emergency Tech Show, World Police Summit, Intersec, Milipol, GITEX, IACP, Commercial UAV Expo, Xponential, EDR Houston (already seeded in Voyager).

### Appendix E: Related documents

| Document | What it is |
| --- | --- |
| Secura Go-to-Market Map (28 October 2026) | The marketing plan this product serves; Channel 02 |
| Dock Radar / Voyager PRD v1.0 (28 October 2026) | The base system's as-built PRD (`docs/PRD/dock-radar-voyager-PRD.md`) |
| Voyager Information Architecture (29 October 2026) | Site map, Account page, data lineage |
| Secura Schema Atlas (29 October 2026) | Interactive view of Appendix G with example rows: https://claude.ai/artifact/SXBTyECXzuxJyKpBwNwWNK |

### Appendix F: Frameworks and reference designs

Signal-based selling; MEDDICC (champion and economic buyer); account-based marketing tiering; public sector procurement cycles.

Data-model patterns adopted in v0.2, with their source:

| Pattern | Seen in | Used for |
| --- | --- | --- |
| Small core + views | Atomic CRM (Supabase), Twenty | 32 tables with 7 views for the screens [v0.2.2] |
| Records vs list entries | Attio | Champion as a thin entry over a person |
| Roles on the relationship | HubSpot association labels, Salesforce contact roles | Buying role on `champion`, not on `person` |
| Dated employment with source counts | People Data Labs, UserGems | `employment` with `last_verified_at` |
| Statements with references and rank | Wikidata | `claim` + `claim_evidence` + computed confidence |
| Signal with a verified contact | GovSpend, Starbridge, GovWin | Every brief ties a claim to a champion |
| Generic audit table | Supabase `supa_audit`, Voyager `dr_crm_audit` | `audit_log` |
| Entities derived, quoted and revised from other entities | W3C PROV (`wasDerivedFrom`, `wasQuotedFrom`, `hadPrimarySource`, `wasRevisionOf`) | `source_item.origin_item_id`, `derivation`, `is_primary_publisher`, `supersedes_item_id` |
| Text quote selector (exact text + prefix + suffix) | W3C Web Annotation Data Model | Quote and mention anchoring |
| Assertion + provenance kept as separate parts | Nanopublications | `claim` vs `claim_evidence` |
| Series and editions | schema.org `EventSeries` / `superEvent`; Wikidata and ConfIDent | `event_series`, `event_edition` |
| Land → clean and match → publish | Medallion (bronze, silver, gold) pipelines | 10.4 ingestion path |
| Field-level survivorship with lineage [v0.2.2] | Master-data management (Profisee, Reltio, Dun & Bradstreet golden records) | `account.locked_fields`, `audit_log.source_item_id`, G.5 |
| Exclusive arc instead of `ref_table` / `ref_id` [v0.2.2] | Postgres polymorphic-association guidance | `handoff`, `mention` |
| Validity ranges with no overlaps (slowly changing dimension, type 2) [v0.2.2] | Data-warehouse practice; Postgres exclusion constraints | `rule_version`, `employment`, `account_relationship`, `community_membership` |
| Role in the token + one `authorize()` function [v0.2.2] | Supabase custom claims and RBAC guide | G.6 |
| Hashed suppression after erasure [v0.2.2] | Irish DPC Apple decisions; certified-senders guidance | `suppression.email_hash` |
| Lifecycle stage separate from status [v0.2.2] | HubSpot lifecycle stage vs lead status | `brief.status` vs `outcome_stage`; `lead` |

### Appendix G: Database specification (standalone, Supabase) [v0.2]

#### G.0 Design review by area [v0.2.2]

A system-design pass over every table: what each group does, how it feeds the next, and what was changed. Scale is not the concern. Every table stays under 50,000 rows with fewer than 10 users (G.8), so one Postgres needs no cache, partitioning or materialized views. **The risks are correctness and having one source of truth.**

```mermaid
flowchart LR
  ING[Ingestion<br/>import_batch · import_row · mention · activity_quarantine] -->|resolve or create| ACC[Accounts<br/>account · alias · relationship · dfr profile · suppression]
  ING -->|resolve or create| PPL[People<br/>person · email · employment]
  EVD[Evidence<br/>source · source_item · claim · claim_evidence] -->|about| ACC
  EVD -->|about| PPL
  EVD -->|proves| CHN[Champions & network<br/>champion · events · communities]
  PPL --> CHN
  CHN --> OUT[Briefs & outcomes<br/>brief · outreach · activity · lead · campaign]
  OUT -->|open lead suppresses| ACC
  CHN --> HND[Hand-offs<br/>handoff]
  RV[Rules<br/>rule_version] -.->|version used| EVD
  RV -.->|version used| ACC
  RV -.->|version used| OUT
  OPS[Team & operations<br/>app_user · audit_log · job_run] -.->|who, what, when| ACC
```

| Area | What it does | Changes in v0.2.2 |
| --- | --- | --- |
| **Ingestion** | Holds raw input and the names in it until they are matched | Linking a quarantined activity keeps the quarantine row (`status = linked`, `activity_id`) instead of moving it, so the trail survives. `mention.resolved_*` was already an exclusive arc (one nullable FK per target, CHECK exactly one) |
| **Evidence** | Where we look, what we fetched, what we believe and why (10.5) | `claim_key` includes the program. CHECK that a claim has a subject account or person. `confidence_rule_version` records the rule used |
| **Accounts** | One golden record per organisation, its names and links, program fields, and who must not be emailed | Hierarchy only in `parent_account_id` (`parent_of` removed from relationships). Survivorship rule with `locked_fields` (FR-ACCT-10). `score_rule_version` on the DFR profile. `until` on relationships. `v_suppression_effective` adds open leads; manual customer and open-deal rows need a source and expire; opt-outs keep `email_hash` |
| **People** | Each human once, their addresses, their jobs over time | `last_verified_at` lives only on `employment` (removed from `champion`). Exclusion constraint: no overlapping jobs for the same person and account; at most one current job per person and account |
| **Champions & network** | A person's role in a program at an agency, and where they show up | Speaking and community facts are stored once, as appearance or membership rows backed by a claim. `until` on memberships. Each champion status value is set by one RPC only |
| **Briefs & outcomes** | The deliverable, what was sent, what happened, the result | `brief.status` (manual) split from `outcome_stage` (derived, forward only). `outreach.campaign_id` replaces the text name. Only `activity.reply_class` can change, through an audited RPC. `lead` gets `program`, `rejected_reason`, and one open lead per account and program |
| **Hand-offs** | Records sent to other channels | `ref_table` / `ref_id` replaced by an exclusive arc with real foreign keys |
| **Rules** | The thresholds and ladders every computed value uses | `rule_version` replaces `rule_change`. Versions per rule and program with validity dates; no overlaps. Computed values record the version they used |
| **Team & operations** | Who can act, what changed, whether jobs ran | Role carried in the JWT by Supabase's custom access token hook; policies call `authorize()`. `audit_log` gets `source_item_id` (field lineage) and `reason` |

**Program dimension (v0.2.1), checked.** `program` sits on every program-specific fact: `claim`, `champion`, `brief`, `lead`, `rule_version`. It is not on `account`, `person`, events or communities, which are shared by every program. Program-specific views are named for the program (`v_dfr_account_profile`).

**One soft-delete vocabulary.** Identity tables use `merged_into_id`. Workflow tables use an `archived` or `dismissed` status. The only hard delete is `erase_person()`.

| Decision | Solves | Worsens | Change it when… |
| --- | --- | --- | --- |
| Manual-wins survivorship with lineage in the audit log | Conflicting sources settle the same way every time; a person's correction is never overwritten | Each write RPC must check `locked_fields` | Sources conflict on over 10% of account fields → add per-field source columns |
| One hierarchy (`parent_account_id`) | One answer to "who is the parent body" | Cannot show a joint body with two parents | A real agency needs two parents → move all hierarchy into `account_relationship` |
| `v_suppression_effective` = unexpired manual rows + own open leads | Option B's weakest point (14.5) gets automatic cover from Secura's own pipeline; stale rows force a re-check | Expired rows need re-verifying | A suppression miss reaches a customer, or briefs pass about 20 a week → the read-only Voyager sync (10.3) |
| Exclusive arc on `handoff` | Real foreign keys; merges re-point safely; no orphans | One column per target type | A sixth target type → one join table per type |
| `rule_version` per rule and program, with validity dates | Every confidence, score and metric names its rule; old reports stay readable; each program has its own ladder | Recompute must look up the current version | Rules change more than weekly → cache the current version in the app |
| Brief `status` (manual) split from `outcome_stage` (derived) | Webhooks never overwrite a person's decision; the funnel reads one column | Two fields to explain | Not at this size |
| Role in the JWT + `authorize()` in policies | Fast, consistent RLS; one permission function | A role change applies at the next token refresh (up to 1 hour) | Instant revocation is needed → read `app_user` in write policies |
| Hashed opt-out emails | Opt-outs survive erasure, with regulator precedent (Irish DPC) | Must be disclosed; needs legal sign-off | Legal says no → drop the opt-out at erasure |

**Weakest point:** derived values stored next to manual ones: confidence, score, tier, champion status and brief outcome. They now share one pattern: computed, cached, separately overridable, tagged with a rule version. What breaks first as programs and rules multiply is **the SQL trigger and the TypeScript rule module drifting apart**. The answer is the parity tests already in 14.2, with `rule_version.params` as the only place thresholds live.

#### G.1 Entity relationship diagram

```mermaid
erDiagram
  source ||--o{ source_item : produces
  source_item ||--o{ source_item : "copies (origin, root)"
  source_item ||--o| source_item : "supersedes (new version)"
  source_item ||--o{ claim_evidence : quoted_in
  claim ||--|{ claim_evidence : backed_by
  account ||--o{ claim : about
  person ||--o{ claim : about
  account ||--o{ account : "parent / merged_into"
  account ||--o{ account_alias : known_as
  account ||--o| account_dfr_profile : "DFR profile"
  account ||--o{ account_relationship : from
  account ||--o{ suppression : blocked
  person ||--o{ person_email : has
  person ||--o{ employment : works_as
  account ||--o{ employment : employs
  person ||--o{ champion : is
  account ||--o{ champion : at_agency
  employment ||--o{ champion : placed_by
  claim ||--o{ champion : proves
  champion ||--o{ brief : subject_of
  claim ||--o{ brief : triggers
  brief ||--o{ outreach : sent_as
  person_email ||--o{ outreach : to
  outreach ||--o{ activity : results_in
  person ||--o{ activity : by
  account ||--o{ lead : becomes
  brief ||--o{ lead : produced
  import_batch ||--|{ import_row : contains
  source_item ||--o{ mention : contains
  import_row ||--o{ mention : contains
  mention }o--o| account : resolves_to
  mention }o--o| person : resolves_to
  mention }o--o| event_edition : resolves_to
  source_item ||--o{ account : created
  event_series ||--|{ event_edition : occurs_as
  event_edition ||--o{ event_appearance : has
  person ||--o{ event_appearance : appears
  activity_quarantine }o--o| person : linked_later
  activity_quarantine |o--o| activity : became
  campaign ||--o{ outreach : sent_from
  champion ||--o{ lead : produced
  handoff }o--o| event_series : about
  handoff }o--o| community : about
  handoff }o--o| account : about
  handoff }o--o| account_relationship : about
  handoff }o--o| claim : about
  rule_version ||--o{ claim : "confidence rule"
  rule_version ||--o{ account_dfr_profile : "score rule"
  source_item ||--o{ audit_log : "field lineage"
  community ||--o{ community_membership : has
  person ||--o{ community_membership : member
  app_user ||--o{ claim : owns
  app_user ||--o{ brief : owns
  app_user ||--o{ audit_log : acted
```

#### G.2 Tables

Every table also has `created_at`, `created_by`, `updated_at`. All ids are `uuid` (`gen_random_uuid()`).

**Sources & evidence**

| Table | Columns | Keys and constraints |
| --- | --- | --- |
| `source` | id, name, source_type, default_tier, region, language, cadence, owner_user_id, last_run_at, kill_switch | `source_type` CHECK (partner_case_study, news, tender, regulator, agency_site, council_minutes, event_site, community); `default_tier` CHECK (primary, strong, weak) |
| `source_item` | id, source_id, url, title, publisher, publish_date, language, tier, is_primary_publisher, origin_item_id, derivation, supersedes_item_id, content_hash, snapshot_path, fetched_at | UNIQUE (normalised url, content_hash); FK origin_item_id → source_item (always the root: trigger rejects a target that itself has an origin); `derivation` CHECK (copy, translation, summary), required when origin_item_id is set; FK supersedes_item_id → source_item; no UPDATE grants after insert; index on content_hash |
| `claim` | id, claim_type, program, subject_account_id, subject_person_id, value (jsonb), stage, event_date, date_precision, claim_key, confidence, confidence_override, confidence_rule_version, status, owner_user_id, next_action, due_date | [v0.2.2] CHECK at least one of subject_account_id / subject_person_id; `claim_type` CHECK includes appearance and membership, and `kundali.*` only statement, past_work, team, network_path; FK confidence_rule_version → rule_version; `confidence` set only by the recompute function; `program` CHECK (dfr) [v0.2.1]; CHECK stage set only when claim_type = stage; stage must be on the program's ladder (9.3 for dfr, checked by the RPC); index on (claim_key), (subject_account_id, claim_type), (status, created_at) |
| `claim_evidence` | id, claim_id, source_item_id, quote, quote_prefix, quote_suffix, quote_hash, quote_translation, stance, captured_by, captured_via | UNIQUE (claim_id, source_item_id, quote_hash); `quote` NOT NULL and non-empty; `stance` CHECK (supports, contradicts); `captured_via` CHECK (manual, ai_extract); insert and delete only; trigger recomputes the claim's confidence |

**Ingestion** [v0.2]

| Table | Columns | Keys and constraints |
| --- | --- | --- |
| `import_batch` | id, file_name, import_kind, column_map (jsonb), row_count, status, uploaded_by, approved_by, approved_at | `import_kind` CHECK (agency_list, speaker_list, exhibitor_list, contact_list); `status` CHECK (uploaded, mapped, previewed, approved, discarded) |
| `import_row` | id, batch_id, row_number, raw (jsonb), status, error | UNIQUE (batch_id, row_number); `status` CHECK (pending, matched, review, new, skipped, error); raw never edited |
| `mention` | id, source_item_id, import_row_id, entity_kind, raw_text, text_prefix, text_suffix, normalised_text, context (jsonb: country, title, role, year), resolved_account_id, resolved_person_id, resolved_edition_id, resolution, match_score, proposed_by, resolved_by | CHECK exactly one of source_item_id / import_row_id; `entity_kind` CHECK (account, person, event); `resolution` CHECK (proposed, auto_linked, review, linked, created, dismissed); CHECK resolved id matches entity_kind; index (resolution, created_at) |
| `activity_quarantine` | id, received_at, source_system, source_id, email, payload (jsonb), status, linked_person_id, activity_id, resolved_by | UNIQUE (source_system, source_id); `status` CHECK (open, linked, dismissed); linking creates the `activity` row and keeps this row with `status = linked` and `activity_id` set [v0.2.2] |

**Accounts** [v0.2.1: renamed from Organisations; DFR fields moved to `account_dfr_profile`]

| Table | Columns | Keys and constraints |
| --- | --- | --- |
| `account` | id, kind, canonical_name, native_name, country_code, region, parent_account_id, domain, owner_user_id, locked_fields (text[]), merged_into_id, created_from_item_id, created_from_import_row_id | [v0.2.2] `parent_account_id` is the only hierarchy; a trigger rejects cycles; `locked_fields` lists fields a person has edited (survivorship, FR-ACCT-10); `kind` CHECK (agency, parent_body, si, dsp, vendor, association, enterprise, other); trigram index on unaccent(canonical_name); inserted only by `create_account()` |
| `account_dfr_profile` [v0.2.1] | account_id, agency_type, size_band, tier, score, score_breakdown (jsonb), score_rule_version, fit_override | PK and FK account_id → account; [v0.2.2] `score`, `tier` and `score_breakdown` written only by the recompute function; FK score_rule_version → rule_version; `fit_override` set only by a lead or admin, audited; `agency_type` NOT NULL, CHECK (FR-UNIV-2 list); `score` 0–15; `tier` CHECK (1, 2, 3); allowed only when the account's kind is agency or parent_body (RPC check); written by `set_dfr_profile()` |
| `account_alias` | id, account_id, alias, language, alias_type, source_item_id | UNIQUE (account_id, lower(unaccent(alias))); trigram index on unaccent(alias) |
| `account_relationship` | id, from_account_id, to_account_id, rel_type, evidence_claim_id, since, until | [v0.2.2] `rel_type` CHECK (integrator_for, dsp_for, uses_vendor, partner_case_study), no `parent_of` (hierarchy is `parent_account_id`); CHECK until ≥ since; UNIQUE (from, to, rel_type) WHERE until IS NULL |
| `suppression` | id, account_id, email, email_hash, reason, source, verified_at, expires_at | CHECK (account_id, email or email_hash is set); `reason` CHECK (customer, open_deal, do_not_contact, opt_out); [v0.2.2] `source` and `verified_at` NOT NULL and `expires_at` required (default verified_at + 90 days [PROPOSED]) when reason is customer or open_deal; `email_hash` = sha256 of the lower-cased email, kept after `erase_person()` for opt-outs |

**People**

| Table | Columns | Keys and constraints |
| --- | --- | --- |
| `person` | id, full_name, native_name, linkedin_url, country_code, merged_into_id | Index on lower(unaccent(full_name)) |
| `person_email` | id, person_id, email, status, verified_by, verified_at | UNIQUE lower(email); `status` CHECK (valid, risky, bounced) |
| `employment` | id, person_id, account_id, title, title_native, unit, seniority_tier, start_date, end_date, last_verified_at, verified_by_claim_id | CHECK end_date ≥ start_date; partial index on current rows (end_date IS NULL); [v0.2.2] exclusion constraint: no overlapping date ranges for the same person, account and title (`btree_gist`); UNIQUE (person_id, account_id) WHERE end_date IS NULL; the only home of `last_verified_at` |

**Champions & network**

| Table | Columns | Keys and constraints |
| --- | --- | --- |
| `champion` | id, person_id, agency_account_id, employment_id, champion_role, buying_role, status, program, evidence_claim_id, owner_user_id | UNIQUE (person_id, agency_account_id, program) [v0.2.1]; [v0.2.2] no `last_verified_at` (read from `employment`); `status` changed only by its RPCs: candidate by `create_champion()`, engaged by the webhook, champion and lost by a lead; `evidence_claim_id` NOT NULL and must be Confirmed when created (RPC) |
| `event_series` [v0.2] | id, name, aliases (text[]), organiser_account_id, event_type, cadence, usual_month, usual_city, usual_country_code, website, relevance_tier | `cadence` CHECK (annual, biennial, irregular, one_off); `event_type` CHECK (conference, expo, webinar, roundtable, summit); trigram index on name |
| `event_edition` [v0.2] | id, series_id, edition_label, year, start_date, end_date, date_precision, city, country_code, status, url | UNIQUE (series_id, edition_label); `status` CHECK (expected, confirmed, past, cancelled); `date_precision` CHECK (day, month); CHECK end_date ≥ start_date |
| `event_appearance` | id, edition_id, person_id, role, topic, evidence_claim_id | UNIQUE (edition_id, person_id, role); `role` CHECK (speaker, panellist, attendee, exhibitor, organiser) |
| `community` | id, name, community_type, platform, url | |
| `community_membership` | id, community_id, person_id, role, since, until, evidence_claim_id | [v0.2.2] UNIQUE (community_id, person_id) WHERE until IS NULL; CHECK until ≥ since; `evidence_claim_id` points to a `membership` claim |

**Briefs, outreach & outcomes**

| Table | Columns | Keys and constraints |
| --- | --- | --- |
| `brief` | id, champion_id, program, trigger_claim_id, q1_account_why, q2_trigger, q3_champion, q4_angle, q5_path_in, path_type, status, outcome_stage, owner_user_id, next_action, due_date | CHECK (status = 'draft' OR all five answers non-empty); Ready set only by an RPC that also checks `v_suppression_effective` and still-in-role; [v0.2.2] `status` CHECK (draft, ready, archived), set by people; `outcome_stage` CHECK (none, sent, replied, meeting, lead), set only by the activity RPC and never moved backwards; `program` copied from the champion |
| `outreach` | id, brief_id, person_email_id, channel, campaign_id, lemlist_lead_id, subject, sent_at, sent_by_user_id | `channel` CHECK (email, linkedin, intro); [v0.2.2] FK campaign_id → campaign (replaces the text `lemlist_campaign`), required when channel = email |
| `activity` | id, occurred_at, activity_type, person_id, account_id, outreach_id, source_system, source_id, reply_class, payload (jsonb) | UNIQUE (source_system, source_id); append-only (no DELETE; [v0.2.2] UPDATE only of `reply_class`, through an audited RPC); `account_id` records the account at the time of the activity, on purpose |
| `lead` | id, account_id, program, champion_id, brief_id, first_signal_claim_id, status, rejected_reason, crm_deal_ref, qualified_by_user_id | `status` CHECK (new, accepted, rejected); [v0.2.2] a lead means sales-accepted; UNIQUE (account_id, program) WHERE status IN ('new', 'accepted'); `rejected_reason` NOT NULL when rejected |
| `campaign` [v0.2] | id, lemlist_campaign_id, name, region, country_code, wing, motion | UNIQUE lemlist_campaign_id; reporting joins on this, not on the name |

**Hand-offs, learning & operations**

| Table | Columns | Keys and constraints |
| --- | --- | --- |
| `handoff` [V2] | id, kind, target_channel, event_series_id, community_id, account_id, account_relationship_id, claim_id, champion_count, status, reason | `status` CHECK (new, used, not_useful); [v0.2.2] exclusive arc: real FKs to each target, CHECK exactly one is set (replaces `ref_table` / `ref_id`) |
| `rule_version` [v0.2.2] | id, rule, program, version, params (jsonb), reason, changed_by, valid_from, valid_to | Replaces `rule_change`. `rule` CHECK (source_tiers, confidence, stage_ladder, score_weights, tier_cutoffs, keywords, metric_definitions); UNIQUE (rule, program, version); exclusion constraint: no overlapping (valid_from, valid_to) per rule and program; current version = `valid_to IS NULL`; insert only, except closing `valid_to` |
| `app_user` | id (= auth.users.id), email, display_name, role, region, active | `role` CHECK (member, lead, admin); [v0.2.2] copied into the JWT by the custom access token hook (G.6) |
| `audit_log` | id, entity_table, entity_id, field, old_value, new_value, actor_user_id, actor_source, source_item_id, reason, at | Insert only; index (entity_table, entity_id, at desc); [v0.2.2] `source_item_id` records which page a field value came from (lineage); `reason` required for overrides and for creates that ignore a strong match (FR-ACCT-9) |
| `job_run` | id, job, started_at, finished_at, status, rows_in, rows_out, error | Index (job, started_at desc) |

**Views:** `v_dfr_account_profile` (stage, anchor claim, confidence, candidate count, last claim, stale flag), `v_signal_queue` (claims with no owner or decision, age, independent-origin count), `v_kundali` (kundali claims + appearances + memberships per champion), `v_funnel` (section 15.1 counts, versioned), `v_resolve_queue` [v0.2] (mentions in review, oldest first, with top three candidates), `v_event_series_rank` [v0.2] (distinct Tier 1 champions per series across editions, latest edition), `v_suppression_effective` [v0.2.2] (unexpired manual suppression rows, plus every account with an open lead, per program).

#### G.3 Ownership: who writes each table

| Table | Written by | Never written by |
| --- | --- | --- |
| `source`, `rule_version` | Admin (UI); a rule change closes the current version and inserts the next [v0.2.2] | Jobs, AI agents |
| `suppression` [v0.2.2] | Owner and BD owner (UI); `erase_person()` (keeps `email_hash` for opt-outs) | Webhooks, AI agents |
| `handoff` [V2] [v0.2.2] | Create RPCs for its target records; channel owners (status) | AI agents |
| `source_item` | Collection jobs, owner (UI), AI agent [V2] | — |
| `import_batch`, `import_row` | Owner (upload, map, approve) | Edits to `raw` after upload |
| `mention` | Owner (UI), AI agent [V2] (status "proposed" only), resolve RPC | Webhooks |
| `activity_quarantine` | Lemlist webhook, calendar sync; owner (link or dismiss) | — |
| `event_series`, `event_edition` | Owner (UI) through create RPCs; expected-editions job [V2] (status "expected" only) | Webhooks, AI agents |
| `claim`, `claim_evidence` | Owner (UI), AI agent [V2] (as Unverified only) | Webhooks |
| `claim.confidence` | Recompute function only | Anyone directly |
| `account`, `account_alias`, `person`, `employment` | Owner (UI) through RPCs; merge RPC | Webhooks |
| `account_dfr_profile` [v0.2.1] | Owner (UI) through `set_dfr_profile()`; score recompute | Webhooks, AI agents |
| `champion` | Owner (UI); webhook RPC (status Engaged only) | AI agents |
| `brief` | Owner and BD owner (UI) for `status` and answers; activity RPC for `outcome_stage` only [v0.2.2] | AI agents (V2 may write a draft field only); webhooks never write `status` |
| `outreach` | Push RPC | — |
| `activity` | Lemlist webhook, calendar sync, owner (notes) | Edits after insert |
| `lead` | BD owner (UI); meeting RPC | — |
| `audit_log`, `job_run` | RPCs and jobs only | UI directly |

#### G.4 Rules enforced in the database

| Rule | How |
| --- | --- |
| Brief cannot leave Draft with a blank answer | CHECK constraint on `brief` |
| Brief Ready only if not suppressed and champion verified within 12 months | `set_brief_ready()` RPC |
| Candidate only from a Confirmed claim | `create_champion()` RPC |
| Confidence follows 9.1 and 9.2 | Trigger on `claim_evidence` calls `recompute_confidence(claim_id)` |
| Evidence must have a quote | NOT NULL + CHECK (length(trim(quote)) > 0) |
| A quote is stored once per claim and page | UNIQUE (claim_id, source_item_id, quote_hash) on `claim_evidence` |
| Origins always point to the root original | Trigger on `source_item` rejects an `origin_item_id` whose row has its own origin |
| A fetched page is never changed | No UPDATE grant on `source_item`; changed content is a new row with `supersedes_item_id` |
| AI-extracted quotes exist in the page | `add_evidence()` RPC checks that prefix + quote + suffix occur in the snapshot when `captured_via = ai_extract` |
| Webhook delivered twice is stored once | UNIQUE (source_system, source_id) on `activity` |
| One hierarchy, no cycles [v0.2.2] | `parent_account_id` only; trigger walks the parents and rejects a cycle |
| No overlapping jobs [v0.2.2] | Exclusion constraint on `employment` (person, account, title, date range) with `btree_gist`; one current job per person and account |
| No overlapping rule versions [v0.2.2] | Exclusion constraint on `rule_version` (rule, program, validity range) |
| One open lead per account and program [v0.2.2] | Partial unique index on `lead` |
| A hand-off points to exactly one record [v0.2.2] | CHECK on the five nullable FKs of `handoff` |
| A claim has a subject [v0.2.2] | CHECK on `claim` |
| Brief outcome only moves forward [v0.2.2] | `record_outcome()` RPC compares stage order before writing |
| Survivorship [v0.2.2] | Write RPCs skip fields in `account.locked_fields` unless the actor is a person; every change writes `audit_log.source_item_id` |
| Stale customer and open-deal suppression [v0.2.2] | CHECK requires `verified_at` and `expires_at`; `v_suppression_effective` ignores expired rows and a daily job lists them for re-check |
| Status and type values | `text` + CHECK lists, changed by migration |
| Every write audited | All write RPCs insert into `audit_log` |

#### G.5 Identity, merge and deletion

- **Survivorship** [v0.2.2]: when sources disagree on an account or person field, a manual edit wins and locks the field (`locked_fields`); otherwise a Primary source beats Strong and Weak; otherwise the most recent wins. The audit log records the source item behind every value, so lineage is visible per field. This is the field-level survivorship used in master-data management tools.
- **Accounts:** match by exact domain, then by alias similarity (`similarity(unaccent(a), unaccent(b)) ≥ 0.6` within the same country [PROPOSED]). Matches between 0.4 and 0.6 go to a review list. Nothing below 0.4 is suggested.
- **People:** match by exact email, then by LinkedIn URL, then by name + current organisation (review only).
- **Events:** match the series by name and aliases (same similarity thresholds), then the edition by year or label. A year with no edition offers "create edition from series", copying the series' usual city and month.
- **Every create** goes through `create_account()`, `create_person()` or `create_edition()`, which take the mention or import row as input, record it on the new row and in the mention, and write the audit log.
- **Merge:** the losing row gets `merged_into_id`; all foreign keys are re-pointed in one transaction by `merge_account()` / `merge_person()`; aliases and emails move to the winner; the merge is audited. The losing row is kept.
- **Deletion:** no hard deletes of accounts, people, claims or activity. An opt-out removes the person's emails from outreach (suppression) but keeps the audit trail. A GDPR erasure request is handled by a separate `erase_person()` RPC that blanks personal fields and keeps ids. For an opted-out person it keeps only `suppression.email_hash`, so they are never emailed again. The Irish DPC accepted the same pattern in its Apple decisions, provided it is disclosed. **[OPEN: legal sign-off]** [v0.2.2]

#### G.6 Row-level security

RLS is enabled on every table. No table is readable with the `anon` role.

| Role | Read | Write |
| --- | --- | --- |
| `authenticated` member | All Secura tables except `audit_log` detail | Only through RPCs; cannot set Confirmed, Champion or Ready |
| `authenticated` lead | All | Through RPCs, including Confirmed override, Champion, Ready |
| `authenticated` admin | All | Through RPCs, including `source` and `rule_version` (score weights, tiers, ladders, keywords) |
| `service_role` | All | Collection jobs and the Lemlist webhook only, from the server |
| MCP agent [V2] | Scoped token | Insert `source_item`, `mention` (resolution "proposed"), `claim` (Unverified) and `claim_evidence` (`captured_via = ai_extract`, quote checked); nothing else |

Policies use `(select auth.uid())`, not `auth.uid()` per row, and are scoped `TO authenticated`, following Supabase's RLS performance guidance. Each policy has a test run with the `anon` and `authenticated` keys.

**Where the role comes from** [v0.2.2]. Supabase's custom access token hook copies `app_user.role` into the JWT when a token is issued. Policies and RPCs call one function, `authorize('<permission>')`, which reads the role from the token and checks a permission table. Policies never query `app_user` row by row. A role change takes effect at the next token refresh (up to 1 hour). Revoking a user also sets `app_user.active = false`, which the write RPCs check directly.

#### G.7 Jobs

`job_run` records every run. Each job takes `pg_try_advisory_lock(<job id>)` and exits as `skipped` if another run holds it. Retries: three, with exponential backoff. A job that has not succeeded in twice its cadence shows red in Settings.

#### G.8 Expected volumes (first 12 months) [PROPOSED, to be replaced by dry-run numbers]

| Table | Rows | Growth driver |
| --- | --- | --- |
| `account` | 500–2,000 | Universe imports per region |
| `account_dfr_profile` [v0.2.1] | 400–1,800 | One per agency or parent body in the DFR universe |
| `person` / `employment` | 1,000–5,000 | Names found in sources |
| `source_item` | 5,000–20,000 | Collection jobs |
| `claim` | 2,000–10,000 | Extraction (V2 AI raises this) |
| `claim_evidence` | 5,000–30,000 | Quotes |
| `champion` | 200–1,000 | Verified people |
| `brief` | 200–400 | 4–6 a week per owner |
| `mention` | 10,000–50,000 | About 3–10 per source item or import row |
| `import_row` | 2,000–20,000 | Agency and speaker lists |
| `event_series` / `event_edition` | 50–150 / 150–500 | About 3 editions per series kept |
| `activity` | 5,000–20,000 | Sends, opens, replies |
| `rule_version` [v0.2.2] | 20–100 | A few versions per rule per program |
| `suppression` | 100–1,000 | Customers, open deals, opt-outs |

These volumes are small for Postgres. No partitioning is needed. Indexes listed in G.2 cover the list pages. Every list is paged under the 1,000-row PostgREST limit.

#### G.9 Example rows

[v0.2.2] The Atlas matches v0.2.2: `account` with `account_dfr_profile`, program on claims, champions, briefs and leads, and the G.0 changes.

Three example rows per table, with clickable links between them, are in the Secura Schema Atlas: https://claude.ai/artifact/SXBTyECXzuxJyKpBwNwWNK. All names and figures there are invented.
