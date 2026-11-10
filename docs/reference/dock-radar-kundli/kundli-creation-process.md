# Kundli Creation Process — Point A to Point B

**Quality is non-negotiable. Every company, regardless of size, signal strength, or geography, receives the same standard of research and writing. A Kundli is never a DB dump. It is a researched intelligence document.**

---

## What is a Kundli?

A Kundli is a per-company intelligence document that gives FlytBase a complete picture of a prospect — who they are, what they are doing with drones today, where FlytBase fits their stack, and exactly who to contact and why. The name comes from the Indian astrological birth chart (kundli) — a complete map of a subject at a point in time.

Kundlis live as native Google Docs in the shared Drive folder:
`DR - Priorities Outreach - <COUNTRY> / <Persona> / <Company Name>`

They are linked to the Priorities Outreach modal in dock-radar via the `kundli_jobs` Supabase table. When a Kundli is complete, the modal shows **"Kundli ready → Open Doc"** and any new contacts found during research appear in **"Discovered in Kundli"** with a one-click Promote button.

**Reference Kundli (gold standard format):** Belgian Police CARMA — [https://docs.google.com/document/d/1nKPd-W_M1cmRGWZuutpA6CxNY5Te9PWmcXj543xFk-U/edit](https://docs.google.com/document/d/1nKPd-W_M1cmRGWZuutpA6CxNY5Te9PWmcXj543xFk-U/edit)

---

## Point A — Trigger

The process begins when we say: **"Let's start with Kundli creation for [Country]."**

---

## Step 1 — DB Query & Full Company Inventory

Pull every `campaign_included = true` company for the target country from `multi_sources_companies_import`. Run this from the `dock-radar` project directory (not `/tmp`).

For each company, extract:
- `company_name`, `role` (Buyer/Reseller/SI/DSP/Others), `city`, `website`, `linkedin`
- `dock_models`, `dock_verified`, `dock_signal_strength` or `dock_capability`
- `dealer_tier`, `r1`/`b1`/`p1` scores from inside `org_intel.reseller_profile` / `buyer_profile` / `dsp_si_profile`
- `employee_count`, `annual_revenue`, `founded_year` from `org_intel`
- All `stakeholders.contacts` — names, titles, emails, LinkedIn URLs, email verification status, source
- `notes` — any prior claude/comet/channel_intel notes
- `review_notes` — any prior evidence review notes
- `verifications` — evidence URLs, dock_models_found, validated flag

**Output:** A complete list of every company that will be worked on, with no omissions.

---

## Step 2 — Priority Ordering & User Approval

Sort companies into a priority order based on signal strength. Present the full ordered list to the user **before any Kundli work begins**.

Priority factors (in order):
1. `dock_signal_strength = active_seller` or `dock_capability = integrates`
2. `dock_verified = true` with confirmed dock_models
3. Persona weight: Buyers > SIs > Resellers (enterprise_authorized > authorized > listed)
4. Score: `b1`, `r1`, `p1` — higher = earlier
5. Employee count and revenue — larger = more opportunity
6. Contact quality — verified emails for decision-makers = higher priority

**Flags to surface to the user before starting:**
- Any company that appears misclassified (e.g. media website, no actual drone business)
- Any company with DB hygiene issues (wrong LinkedIn, wrong website, wrong entity, duplicate contacts)
- Any company where the website and DB data conflict (wrong country, wrong city)
- Companies with `dealer_tier: "unknown"` despite confirmed enterprise activity

**The user reviews and approves the ordered list. Work does not start until the user says "good to go."**

**Critical:** Priority rank determines processing order only — not research depth, section length, or effort. A rank-8 low-score Reseller receives exactly the same number of searches, the same section depth, and the same contact deep-dive as the rank-1 Buyer. Any implicit reduction in effort based on score or rank is a quality failure.

---

## Step 3 — Company-Level Research (Every Company, No Exceptions)

**One company at a time.** Complete Steps 3–7 for a single company before starting the next. Do not batch-research multiple companies in parallel.

### 3a. Web Research — Minimum 2 searches per company

Run at least 2 WebSearch queries. For Buyers and high-signal SIs/Resellers, run 4–6 searches and WebFetch the company website, any DJI case study pages, and relevant press releases.

Example search patterns:
- `"[Company Name] DJI Dock deployment [country] 2024 2025"`
- `"[Company Name] autonomous drone inspection [vertical]"`
- `"[Company Name] FlytBase OR DJI enterprise partnership"`
- `"[Company Name] revenue employees CEO founded"`

**What to look for:**
- Confirmed dock deployments (site, date, hardware, software used, results)
- Named personnel — especially drone programme leads, technical directors, CEOs not in DB
- Revenue and financials (cross-check Apollo with D&B, ZoomInfo, Kompass — Apollo frequently undercounts)
- Strategic partnerships (DJI tier, integrators, government contracts, other software used)
- Competitor software already in use (FlightHub 2, UgCS, DroneDeploy — this is critical context)
- Verticals served and customer references or case studies
- News, awards, tenders, contracts from the last 24 months
- Trade show attendance or presentations (Unvex, TECNOSEC DRONExpo, INTERGEO, etc.)

### 3b. DB Data Verification

Before writing, verify key DB fields are accurate:
- **Apollo employee counts are often severely wrong** — cross-check with D&B, ZoomInfo, Kompass, or the company website. A 3-employee Apollo entry for a company with 4 offices and 25 years of history is always wrong.
- **Apollo revenue figures are often entity-level, not group-level** — flag this in the Kundli DB hygiene section
- **LinkedIn slugs** — the DB LinkedIn field is often the wrong entity from Apollo enrichment. Verify against the company website or search directly
- **Dealer tier vs. actual DJI status** — DB may show "enterprise_authorized" but a company could actually be "Gold Partner" or "Master Distributor"; always verify from their website or DJI dealer listing
- **Industry classification** — Apollo often returns wrong industry (e.g. "airlines/aviation" for a drone services company, "professional training" for an inspection SI)

### 3c. DB Contact Review

For every contact in `stakeholders.contacts`:
- Note which have `email_status: verified` vs `unknown` vs `role_inbox`
- Identify the highest-value contact for the FlytBase conversation (drone programme lead > innovation > procurement > CEO)
- Check for contact duplicates across DB sources (same person added by lemlist + apollo + claude_ai_manual — flag in §1.4)
- Note any contacts with role_inbox emails (cau.aesa@..., info@...) — not personal contacts, treat as routing only

### 3d. Parent Company & Subsidiary Research

Every company, regardless of size, gets a corporate hierarchy check. This is non-optional — decision-making authority, budget control, and technology mandate often sit at parent level, not the entity being outreached.

**Searches to run:**

- `"[Company Name]" parent company OR acquired OR subsidiary OR group`
- `"[Company Name]" holding OR owner OR invested OR backed`
- Check ACRA / Companies House / local registry for ultimate beneficial owner or group structure
- Check LinkedIn "About" → "Company type" and "Parent company" fields
- For non-English companies: check local registry in native language if LinkedIn/web results are sparse

**What to document in §3.1 (Corporate Profile table):**

| Field | Detail |
|-------|--------|
| Parent company | Name, country, brief description — or "Independent / no parent identified" |
| Subsidiaries | Known subsidiaries (especially in other geographies) |
| Group revenue | If parent is public or group figures available — materially different from entity-level revenue |
| Decision locus | Where technology/software decisions are made (local entity vs. group HQ) |

**Why it matters for FlytBase:**

- A deal with a subsidiary may cascade to the parent's other entities (multiplier)
- Parent company may already have a FlytBase relationship or a competing software mandate
- Budget authority for enterprise software often requires parent-level sign-off
- Parent acquisition / ownership change is a trigger event for re-evaluation of all vendor relationships

### 3e. Partner Ecosystem Research

Any company operating in the drone autonomy domain is working with multiple partners — hardware vendors, software platforms, connectivity providers, integration partners, data analytics vendors. This intelligence is equally important as the company's own profile. It reveals: what's already in the stack (competitive context), who has influence over technology decisions (route-to-market), and where FlytBase fits or competes.

**This step is mandatory for all personas: Buyers, Resellers, DSPs, SIs.**

**Searches to run:**

- `"[Company Name]" partner OR partnership OR integrated with OR powered by`
- `"[Company Name]" DJI OR Auterion OR senseFly OR Skydio OR Percepto OR Wingtra` (hardware partners)
- `"[Company Name]" FlightHub OR UgCS OR DroneDeploy OR AirHub OR PIX4D OR Auterion Suite` (competing software)
- `"[Company Name]" Vodafone OR Ericsson OR Nokia OR AWS OR Microsoft Azure` (connectivity / cloud)
- Check LinkedIn "Affiliated pages" and the company's own "Partners" or "Ecosystem" page
- Check press releases for MOU, integration, channel, and reseller announcements

**What to document in §3.3 (Key partnerships and competitive context):**

For each identified partner, note:
1. Partner name and relationship type (software vendor / hardware OEM / connectivity / distribution / SI / co-sell)
2. Whether the partner is a FlytBase competitor, complementary, or neutral
3. Depth of relationship (certified integration vs. informal mention vs. co-marketing)
4. Whether the partnership constrains or enables a FlytBase conversation

**Specifically flag:**

- **Competing autonomy software already deployed** — FlightHub 2, UgCS, DroneDeploy, Auterion, Skydio Cloud, Percepto, Iris Automation. These change the pitch from "greenfield" to "displacement."
- **System integrators they work with** — An SI that already has a FlytBase relationship is an in-road; an SI that's tied to a competitor platform is a blocker.
- **Data/analytics partners** — Pix4D, DroneDeploy, DJI Terra, Bentley — these indicate the output pipeline and whether FlytBase's mission data integrations are relevant.
- **Connectivity partners** — 5G/LTE providers for BVLOS C2 links; relevant to FlytBase's network-agnostic architecture pitch.

**Why it matters for FlytBase:**

- Partner ecosystem reveals who has influence over their technology stack — influence the influencer
- Existing software partner = potential displacement pitch or co-existence story depending on depth
- Partner network = alternative route-to-market if direct outreach stalls
- Multi-partner complexity (e.g. buyer using 3 drone hardware vendors + 2 software platforms) is FlytBase's strongest pitch — the unified fleet management layer

### 3f. Cross-Reference Check

- Is this company connected to any other company already Kundli'd? (subsidiary, parent, sister entity, known integrator partner)
- If yes, link to the related Kundli using its full Google Docs URL from the memory file

---

## Step 4 — Write the Kundli

Write the Kundli as a markdown file at `/tmp/research-doc-v0/<company-slug>.md`.

**Every section and every subsection is mandatory. No section is skipped.**

### Full 9-Section Structure

```
# Company Name

**Persona:** [Role] · **Country:** [Country] · **Status:** [1-line factual status with key signal] · **Score:** [r1/b1/dealer_tier/dock_signal] · **Date:** YYYY-MM-DD

---

## 1. Executive Summary

[Company Name] ([city]; [founded year]; [employees]; [revenue if known]; [website]) is a [specific description].

[2–3 sentences of the most important research findings — real facts, not DB rephrasing.]

### 1.1 Public-source operational evidence

[Bullet list of confirmed deployment evidence, partnerships, certifications, press. Every bullet ends with an inline source link.]

### 1.2 Key discrepancy / intel question

[The most important open question that must be resolved before outreach. Analyse 2–3 interpretations where applicable. This is the intelligence gap that the first call should close.]

### 1.3 Strategic implication for FlytBase

[Specific, researched assessment of what opportunity exists, what the pitch is, what obstacles exist. Must be tailored to this exact company — never a generic template sentence.]

### 1.4 DB hygiene caught

| Issue | Detail |
|-------|--------|
| [field name wrong] | [what it should be] |
| ... | ... |

[If no hygiene issues, write: "No DB hygiene issues identified."]

---

## 2. Internal History (FlytBase / FlytForce CRM)

[Pull from FlytForce MCP. If disconnected, state: "FlytForce MCP authentication currently disconnected — internal history unavailable."]

[Note outreach_exclude_reason, campaign_included status, and any prior engagement visible from the DB row.]

---

## 3. Organisation Deep Dive

### 3.1 Corporate profile

[Company background, structure, subsidiaries, key facts in a table.]

| Field | Detail |
|-------|--------|
| HQ | ... |
| Founded | ... |
| Employees | ... |
| Revenue | ... |
| [Other relevant fields] | ... |

### 3.2 Drone / dock capability evidence table

| Use case | Hardware | Software | Authorisation | Source / confidence |
|----------|----------|----------|---------------|---------------------|
| [confirmed deployment] | [hardware] | [software — this is critical] | [regulatory status] | [source URL — HIGH/MEDIUM/LOW] |

[If no confirmed deployments: "No confirmed dock deployment found as of [date]. [Signal source] only."]

### 3.3 Key partnerships and competitive context

[Named partners, integrators, upstream distributors, competitive software in use. The software context is especially important — FlightHub 2, UgCS, PIX4D, AirHub, DroneDeploy already in their stack changes the FlytBase pitch entirely.]

### 3.4 [Key person #1 — primary contact] — deep-dive

**Title:** [exact title]
**Email:** [email or pattern-inferred note]
**LinkedIn:** [URL or not confirmed]
**Source:** [where this contact was found]

[2–3 sentences on why they are the right first contact, what they own, and the specific angle to use when reaching out.]

### 3.5 [Key person #2 — secondary contact or decision-maker] — deep-dive

[Same format as 3.4]

### 3.6 Scale and replication potential

[How big is this account if the relationship develops? Multi-site deployments, group-level expansion, channel multiplier potential, LatAm/geographic expansion through this partner.]

### 3.7 LinkedIn voice

[What the company posts about. Relevant posts found during research. Whether drone/dock content is publicly broadcast or absent. Note if automated LinkedIn post collection was not run.]

---

## 4. Budget & Investment Signals

### 4.1 Capital Allocation Evidence

For each source found, document:

| Field | Detail |
|-------|--------|
| Source type | annual report / shareholder letter / earnings call / investor day / press release / bond prospectus / job posting / LinkedIn |
| Amount | [if stated] |
| Exact purpose | [what the budget covers — verbatim where possible] |
| Approval date | [when the budget was approved or announced] |
| Timeline | [FY2026? 3-year program? Ongoing?] |
| URL | [direct source link] |
| Exact quote | [the specific sentence from the source] |

[If no direct budget found: "No public capital allocation evidence found for drone/inspection/digital transformation. Reason: [private company / no IR page / no relevant filings found]"]

### 4.2 Buying Window Assessment

[Is this budget currently open — approved but not yet fully spent? Is it tied to a named initiative that FlytBase fits (autonomous inspection, O&M technology, digital twin, drone fleet)? How long does the window likely stay open?]

**Urgency score:**
- **HOT** — budget window open now, named initiative, active vendor evaluation signal
- **WARM** — budget approved, no named vendor yet, initiative underway
- **COLD** — historical/completed spend, unclear timeline, or no budget signal found

### 4.3 Budget Holder

[Who approved or announced this budget? Board? CFO? VP Operations? Innovation Director?]

| Field | Detail |
|-------|--------|
| Name | [if identifiable from public source] |
| Title | [exact title] |
| Source | [where this was found] |
| In existing contacts? | Yes / No |
| Recommended first contact | [based on budget ownership — this person or their direct report] |

---

## 5. Ownership-Type Signal Sources

[Classify the company by ownership type — this determines WHERE to find budget signals.]

### 5.1 Company Ownership Classification

| Type | This company is... |
|------|-------------------|
| ☐ Public (listed) | → SEC EDGAR / Companies House / ASX / local regulatory equivalents |
| ☐ Private | → Annual accounts filings / trade press / LinkedIn exec posts / job postings |
| ☐ Government-owned / SOE | → Parliamentary filings / ministry announcements / national budget documents |
| ☐ VC/PE-backed | → Funding round announcements / use-of-proceeds / fund portfolio updates |
| ☐ Subsidiary of public group | → Parent group annual report — look for segment-level CapEx tables |

### 5.2 Source Audit

[For the ownership type identified above, list EVERY source checked — with URL and outcome (found / not found / no relevant content).]

| Source | URL checked | Outcome |
|--------|-------------|---------|
| [e.g. SEC 10-K 2024] | [URL] | Found: $40M O&M tech CapEx / Not found / Access denied |
| ... | ... | ... |

### 5.3 Non-English Sources

[For non-English markets, list non-English searches run and findings.]

| Language | Query run | Outcome |
|----------|-----------|---------|
| [Spanish / French / German / etc.] | [query] | [outcome] |

---

## 6. Account Status & Expansion Posture

### 6.1 Qualifying questions to resolve

[Numbered list of specific questions the first call must answer — the intelligence gaps that change the outreach strategy.]

1. ...
2. ...

### 6.2 Expansion vectors

[Numbered list of specific expansion opportunities — multi-site, group deals, channel cascade, geographic, vertical extension.]

1. ...
2. ...

### 6.3 Suggested ownership

[Who at FlytBase should own this account — Iberia team, enterprise, partnerships, product. Who is the first contact and what route (email / LinkedIn / via partner).]

---

## 7. People to Contact

### 7.1 All stakeholders in dock-radar

| Name | Role | Email | LinkedIn | Source / quality |
|------|------|-------|----------|-----------------|
| **[Name]** | [Title] | [email] ✓/*(pattern-inferred)* | [LinkedIn URL] | [source; seniority; verified/unknown] |

[Every contact from stakeholders.contacts should appear here. Note source (lemlist / apollo / claude_ai_manual / gemini) and email_status.]

### 7.2 Top engagement priorities

[Numbered, with a sentence of reasoning per contact. Why this person first, what to say, what to avoid.]

### 7.3 LinkedIn collection summary

[Whether automated LinkedIn post collection was run. If not, state this and note that it is deferred. If run, summarise post count, keyword hits, and content themes.]

---

## 8. Strategic Assessment

### 8.1 Account status

[One paragraph: first-touch prospect / existing customer / existing partner / misclassified. Score and what it means in practice.]

### 8.2 The [N] plays this Kundli surfaces

**Play 1 — [Short name]:**
[Specific action, target contact, deal structure, timeline, outcome. Name the company's existing software if being displaced. Name the FlytBase feature or integration being pitched.]

**Play 2 — [Short name]:**
[Same format]

### 8.3 Risks

[Bullet list: specific risks to the FlytBase opportunity — DJI relationship lock-in, competitor incumbency, procurement model, headcount limitations, regulatory blockers, contact gaps. Not generic risks — specific to this company.]

### 8.4 Suggested ownership

[Repeat from §6.3 if different after full analysis, otherwise confirm.]

---

## 9. [Country/Vertical] Presence

[Table of all related Kundlis for other companies in the same country batch, with the connection described.]

| Related Kundli | Connection |
|----------------|------------|
| [Company](full Google Docs URL) | [specific relationship — shared integrator, parent group, upstream distributor, competing for same client] |

---

*Generated: YYYY-MM-DD · Sources: [Source 1](url), [Source 2](url), ..., dock-radar multi_sources_companies_import ([source method] [date]).*
```

### Quality rules that are never broken

1. **Every factual claim has an inline source link** — no naked assertions
2. **No DB field is copy-pasted as a "finding"** — if the only source is the DB, state it as "DB data, unverified externally"
3. **Apollo employee counts must be cross-checked** — a single Apollo figure is not sufficient; verify against D&B, Kompass, ZoomInfo, or the company website
4. **The FlytBase strategic position is specific to this company** — it references actual findings from research, names the competitor software already in use, and names the exact contact and pitch angle
5. **Contacts section names the right person with reasoning** — not just a list dump
6. **Software context is mandatory** — if a company uses FlightHub 2, UgCS, PIX4D, DroneDeploy, or any other drone platform, this must be documented in §3.3 and addressed in §6.2
7. **If web research finds nothing** — write explicitly: "Extensive search returned no external evidence of dock activity. [Contact name] to qualify before deeper outreach." That is honest and useful. An empty template is not.
8. **Section 1.4 DB hygiene is never skipped** — if there are no issues, write "No DB hygiene issues identified." If there are issues, document them so they can be actioned

---

## Step 5 — Upload to Google Drive

Run from `/tmp/research-doc-v0/`:

```bash
node /Users/flytbaselabs/dock-radar/scripts/research-doc-v0/upload-to-drive.mjs \
  <filename>.md "<Company Name>" --country="<Country Name>" --persona=<Buyer|Reseller|SI|DSP|Others>
```

The script automatically:
1. Converts markdown → HTML → native Google Doc
2. Places it in `DR - Priorities Outreach - <COUNTRY> / <Persona> /` in the shared Drive
3. **Inserts a `kundli_jobs` row** in Supabase (`status=done`, `drive_doc_url` set, `company_id` resolved by name lookup)
4. The Priorities Outreach modal immediately shows **"Kundli ready → Open Doc"**

**Verify:** Confirm the output shows both:
- `webViewLink: https://docs.google.com/document/d/...`
- `[supabase] ✅ Registered in kundli_jobs`

If the registration shows `⚠ No DB match` — the company_id lookup failed (usually a name accent or punctuation mismatch). Register manually:

```javascript
// In dock-radar directory:
node -e "
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const now = new Date().toISOString();
sb.from('kundli_jobs').insert({
  company_id: '<UUID from DB>',
  company_name: '<Exact DB company_name>',
  persona: '<Buyer|Reseller|SI|DSP>',
  country: '<COUNTRY_CODE_MAP value e.g. SPAIN, USA, NETHERLANDS>',
  status: 'done', progress_pct: 100,
  current_step: 'Uploaded via upload-to-drive.mjs',
  drive_doc_id: '<id from webViewLink URL>',
  drive_doc_url: '<full webViewLink URL>',
  completed_at: now, started_at: now, created_at: now, updated_at: now
}).then(r => console.log(r.error || 'OK'));
"
```

**Important — country field format:** `kundli_jobs.country` must match what the dashboard KUNDLI_COUNTRY_MAP expects:
- Spain → `SPAIN`, Netherlands → `NETHERLANDS`, Belgium → `BELGIUM`
- USA → `USA`, Canada → `CANADA`, France → `FRANCE`
- The upload script handles this mapping automatically from the `--country` flag

---

## Step 6 — Contact Backfill to Priorities Outreach Modal

After the `kundli_jobs` row exists, write every **net-new contact** found during research to `kundli_findings.new_contacts`. This makes them appear in the **"Discovered in Kundli"** section of the Priorities Outreach modal with a one-click Promote button.

**What counts as net-new:** Any named person identified during research (web search, WebFetch, press release, LinkedIn) who does **not already appear** in `stakeholders.contacts` for that company. Check by name match first — if an existing contact is only missing a LinkedIn URL or email you found, update `stakeholders.contacts` directly instead of adding a duplicate to `kundli_findings`.

**For each net-new contact, perform these three checks before writing:**

### 6a. FlytForce MCP lookup

Call the FlytForce MCP to check whether this person or their company has any internal CRM history:

```
mcp__claude_ai_FlytForce__search_everything  →  query: "<contact name> <company name>"
mcp__claude_ai_FlytForce__get_account_emails →  for the company (use company_id from DB)
```

**If a record is found:**
- Use FlytForce's email in preference to any inferred or Apollo-sourced email — it has been touched by the BD team and is the most reliable
- Capture phone number if present
- Write a one-line `crm_context` summary, e.g.:
  - `"FlytForce: deal in Prospect stage · 2 Lemlist sequences sent Jan 2025 (no reply)"`
  - `"FlytForce: email confirmed as cto@company.com · no prior deal"`

**If no record:**
- Write `crm_context: "FlytForce: no prior record"`

### 6b. Apollo email reveal

Skip if step 6a already provided a confirmed email.

For each contact that still has no email, call Apollo via Bash (reuses the existing helper):

```bash
cd /Users/flytbaselabs/dock-radar && node --input-type=module << 'EOF'
import { readFileSync } from 'fs';
const env = readFileSync('.env.local', 'utf8');
for (const line of env.split('\n')) {
  const eq = line.indexOf('='); if (eq < 0) continue;
  const k = line.slice(0, eq).trim(), v = line.slice(eq+1).trim().replace(/^["']|["']$/g, '');
  if (k && !process.env[k]) process.env[k] = v;
}
const { revealEmailViaApollo } = await import('./scripts/research-doc-v0/lib-findings.mjs');
const email = await revealEmailViaApollo(
  { name: 'CONTACT_NAME', linkedinUrl: 'LINKEDIN_URL_OR_NULL', orgName: 'COMPANY_NAME' },
  process.env.APOLLO_API_KEY
);
console.log(JSON.stringify({ email }));
EOF
```

Replace `CONTACT_NAME`, `LINKEDIN_URL_OR_NULL` (can be `null`), and `COMPANY_NAME` with actual values. Apollo uses LinkedIn URL as primary signal and falls back to name + org matching.

If `email` is returned, use it. If null, fall back to pattern inference (e.g. `firstname.lastname@company.com`) based on the format of existing verified contacts at the same company. Leave `null` only if no pattern is derivable.

### 6c. Write to kundli_findings

Full schema for each contact entry — `phone` and `crm_context` are optional, include only if found:

```json
{
  "new_contacts": [
    {
      "name": "Full Name",
      "title": "Exact title from source",
      "email": "email@company.com",
      "phone": "+34 606 164 638",
      "linkedin_url": "https://linkedin.com/in/...",
      "evidence_url": "https://source-url.com/article",
      "crm_context": "FlytForce: no prior record"
    }
  ]
}
```

**Update via:**
```javascript
sb.from('kundli_jobs')
  .update({ kundli_findings: { new_contacts: [...] }, updated_at: now })
  .eq('company_id', '<UUID>')
  .eq('status', 'done')
```

**This step is part of Point B — the Kundli is not complete until new contacts are visible in the modal.**

---

## Step 7 — Update the Cross-Link Memory

Add the company's Drive URL to:
`/Users/flytbaselabs/.claude/projects/-Users-flytbaselabs-dock-radar/memory/feedback_kundli_cross_links_must_be_full_urls.md`

Format:
```
- Company Name → https://docs.google.com/document/d/<id>/edit
```

This ensures future Kundlis for other companies in the same batch can cross-reference this one with correct, working links.

---

## Point B — Kundli Complete

A Kundli is fully complete at Point B when **all of the following are true:**

- [ ] Web research conducted (minimum 2 searches per company; 4–6 for high-signal Buyers and SIs)
- [ ] **Parent company / subsidiary research completed** — §3.1 Corporate Profile documents parent entity, subsidiaries, decision locus, or confirms "independent"
- [ ] **Partner ecosystem research completed** — §3.3 documents all known partners: hardware OEMs, software platforms (esp. competitors), connectivity, SI/integrator, data analytics
- [ ] Apollo employee/revenue data cross-checked against D&B, Kompass, or ZoomInfo where material
- [ ] All 7 sections written with every subsection populated (no blanks, no "N/A" without explanation)
- [ ] Every factual claim has an inline source link
- [ ] Competitor software context documented in §3.3 (what they currently use instead of FlytBase)
- [ ] DB hygiene issues documented in §1.4
- [ ] FlytBase strategic position in §1.3 and §6.2 is specific to this company — not a template
- [ ] File uploaded to Drive — `webViewLink` confirmed
- [ ] `kundli_jobs` row registered in Supabase — `[supabase] ✅ Registered` confirmed
- [ ] **New contacts written to `kundli_findings.new_contacts`** — FlytForce MCP checked, Apollo email reveal attempted, `phone` + `crm_context` included where found — visible in the Priorities Outreach modal "Discovered in Kundli" section
- [ ] Drive URL added to the cross-link memory file

---

## Batch Completion

After all companies in a country are done:

1. **Spot-check** the Priorities Outreach modal at `localhost:3000` — verify 3–5 companies show "Kundli ready", "Discovered in Kundli" contacts where applicable, and the Open Doc link works
2. **Commit** any script changes made during the batch to Git and push to `main`
3. **Update** the `project_research_doc_generator_status.md` memory file with the completed country and any deferred items (DB hygiene actions, contacts needing enrichment, misclassified companies to exclude)

---

## What a Kundli is NOT

- ❌ A reformatted DB export — every section must have research findings beyond the DB
- ❌ A list of contacts with no context — every contact needs a sentence on why they matter
- ❌ A generic FlytBase pitch that could apply to any company
- ❌ A document that says "low priority" and stops there — even low-priority companies get the full structure
- ❌ A document uploaded to Drive and kundli_jobs without the researcher having read anything about the company beyond the DB
- ❌ A document with `kundli_findings` left empty — if no new contacts were found, write `{ "new_contacts": [] }` explicitly to confirm the check was done

---

*Document owner: Kundli research process · Last updated: 2026-05-08*
