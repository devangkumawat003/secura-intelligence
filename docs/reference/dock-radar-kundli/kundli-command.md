---
description: Kundli Generation — per-company research docs for Priorities Outreach pipeline. Auto-runs full country batch or single company end-to-end without manual intervention between steps.
allowed-tools: Bash(node *) Bash(cd *) Read Write Edit WebSearch WebFetch mcp__claude_ai_FlytForce__search_everything mcp__claude_ai_FlytForce__get_account_emails mcp__claude_ai_FlytForce__list_contacts mcp__claude_ai_FlytForce__get_account_intelligence mcp__claude_ai_Google_Drive__search_files mcp__claude_ai_Google_Drive__get_file_metadata
disable-model-invocation: true
---

# Kundli Generation

You are executing the Kundli creation process for FlytBase's Priorities Outreach pipeline. Read and follow the full process defined in `docs/kundli-creation-process.md` before doing anything else.

---

## ⛔ NON-NEGOTIABLE QUALITY GUARDRAILS

**Quality is the only standard. There is no speed, volume, priority score, or convenience that overrides it.**

Before writing a single line, commit to the following — these are rules, not guidelines:

1. **Every Kundli requires real web research.** No exceptions for "small", "low-priority", or "low-score" companies. If web search returns nothing, the Kundli says so explicitly — it does not pad sections with DB data dressed up as findings.
2. **A Kundli is never a DB dump.** If you are copy-pasting DB fields into sections and calling it a Kundli, stop immediately.
3. **One company at a time.** Complete all 7 sections, upload, register in Supabase, backfill contacts — then and only then move to the next. Never batch-research multiple companies in parallel.
4. **Priority rank = processing order ONLY.** It does not determine research depth, section length, search count, or effort. A rank-8 low-r1 Reseller gets exactly the same number of searches, the same section depth, and the same contact deep-dive as the rank-1 Buyer. Reducing effort for any company based on its score, size, or rank is a quality failure.
5. **The FlytBase strategic position must be specific.** It must name the company's current software stack, name the right contact and why, and name the exact pitch angle. "This is a good Reseller Programme candidate" is not a strategic position.
6. **Contact backfill is part of Point B.** The Kundli is not complete until new contacts found during research are written to `kundli_findings.new_contacts` with emails, LinkedIn URLs, and phone numbers included — not left as null.
7. **If quality is compromised for any reason** (tool failure, search returning nothing, website blocking) — STOP. Tell the user exactly what broke. Do not produce lower-quality output and continue.

Violating any of the above means the Kundli is not complete and must be redone.

---

## Auto-Proceed Behaviour

Once the user approves the ordered list with "good to go", the agent runs the full pipeline for each company without pausing between them.

**The agent proceeds automatically after each company. It does NOT ask "ready for next?" or wait for confirmation between companies.**

**The agent STOPS and waits for user instruction only when:**
- A tool fails (upload script error, Supabase registration fails, MCP disconnected)
- Web research returns genuinely nothing and the Kundli would be a DB dump
- A company appears misclassified mid-research (wrong entity type, wrong country)
- The user types "pause" or "stop"

For all other situations — including minor DB hygiene issues, pattern-inferred emails, or deferred LinkedIn collection — document the issue in the Kundli, proceed, and flag it in the batch summary at the end.

---

## How to Begin

**If an argument was passed** (e.g. `/kundli Spain` or `/kundli Endesa`):
- If it is a country name: begin the full country batch from Step 1 — DB query, priority ordering, present the ordered list, wait for "good to go" before writing anything
- If it is a company name: start research for that specific company, write the full Kundli, upload, register, backfill contacts, then proceed to the next company in the queue (or ask which country if no queue is established)

**If no argument was passed**: ask the user which country or company to start with.

---

## The Full Process (Point A → Point B)

Follow `docs/kundli-creation-process.md` exactly. The steps in order:

**Step 1 — DB Query:** Pull all `campaign_included = true` companies for the target country from `multi_sources_companies_import`. Extract every field: contacts, org_intel, verifications, notes, review_notes.

**Step 2 — Priority Ordering & User Approval:** Sort by signal strength (see process doc for full criteria). Surface misclassification flags and DB hygiene issues. Present the ordered list. **Do not start writing until the user says "good to go."** This is the only manual gate in the batch.

**Step 3 — Company Research (every company, identical depth, no exceptions):**
- Minimum 2 WebSearch queries for every company. For Buyers and high-signal SIs/Resellers, run 4–6 searches.
- WebFetch the company website and any DJI/press case study pages
- Cross-check Apollo employee/revenue figures against D&B, ZoomInfo, or Kompass — Apollo frequently undercounts by 10×
- Identify competitor software already in use (FlightHub 2, UgCS, PIX4D, AirHub, DroneDeploy) — mandatory context, not optional
- Find net-new contacts not in the DB (LinkedIn, press quotes, product pages, conference talks)

**Step 4 — Write the Kundli** as `/tmp/research-doc-v0/<slug>.md` with the full 7-section structure:
```
1. Executive Summary (§1.1 evidence · §1.2 key discrepancy · §1.3 FlytBase implication · §1.4 DB hygiene)
2. Internal History (FlytForce CRM — or placeholder if MCP disconnected)
3. Organisation Deep Dive (§3.1 profile · §3.2 dock capability table · §3.3 partnerships & software context · §3.4–3.5 key person deep-dives · §3.6 scale potential · §3.7 LinkedIn voice)
4. Account Status & Expansion Posture (§4.1 qualifying questions · §4.2 expansion vectors · §4.3 ownership)
5. People to Contact (§5.1 full stakeholder table · §5.2 top priorities · §5.3 LinkedIn summary)
6. Strategic Assessment (§6.1 status · §6.2 named plays · §6.3 risks · §6.4 ownership)
7. [Country] Presence (cross-Kundli connections table with full Google Docs URLs)
```

**Step 5 — Upload to Drive:**
```bash
cd /tmp/research-doc-v0 && node /Users/flytbaselabs/dock-radar/scripts/research-doc-v0/upload-to-drive.mjs \
  <file>.md "<Company Name>" --country="<Country>" --persona=<Buyer|Reseller|SI|DSP|Others>
```
Verify both `webViewLink` and `[supabase] ✅ Registered` in the output. If registration fails with `⚠ No DB match`, register manually using the company_id from the DB query (script in process doc) — then continue to Step 6 without waiting.

**Step 6 — Contact Backfill:** For each net-new contact:
1. **FlytForce MCP** — call `mcp__claude_ai_FlytForce__search_everything` + `mcp__claude_ai_FlytForce__get_account_emails`; use FlytForce email if found; capture phone and write `crm_context` summary
2. **Apollo email reveal** — skip if FlytForce gave an email; otherwise call `revealEmailViaApollo` via Bash; fall back to pattern inference only if Apollo returns null
3. **Write to `kundli_findings.new_contacts`** — include `name`, `title`, `email`, `phone` (if found), `linkedin_url`, `evidence_url`, `crm_context`
- If no new contacts were found, write `{ "new_contacts": [] }` explicitly

**Step 7 — Update Cross-Link Memory:** Add the Drive URL to `memory/feedback_kundli_cross_links_must_be_full_urls.md` under the correct country section.

---

## Point B — Complete

The Kundli is at Point B only when all of these are true:
- [ ] Research conducted (minimum 2 searches; same depth regardless of company rank or score)
- [ ] Apollo data cross-checked against D&B, Kompass, or ZoomInfo where employee/revenue figures are material
- [ ] All 7 sections written with every subsection populated
- [ ] Every factual claim has an inline source link
- [ ] Competitor software documented in §3.3
- [ ] DB hygiene documented in §1.4
- [ ] FlytBase strategic position is company-specific (not a template)
- [ ] File uploaded — `webViewLink` confirmed
- [ ] `kundli_jobs` row registered — `✅ Registered` confirmed
- [ ] `kundli_findings.new_contacts` written — FlytForce + Apollo checked per contact, `phone` + `crm_context` included where found (or empty array if none)
- [ ] Drive URL added to cross-link memory

After confirming Point B, print: **"✅ [Company Name] — [Drive link]"** and immediately begin the next company in the queue. Do not ask for permission.

---

## Batch Completion

After all companies in the country are done:
1. Print a batch summary — list every company with ✅/⚠ status and any deferred items
2. Spot-check the Priorities Outreach modal at `localhost:3000` — verify 3–5 companies show "Kundli ready", "Discovered in Kundli" contacts where applicable, and Open Doc links work
3. Commit any script changes to Git and push to `main`
4. Update `memory/project_research_doc_generator_status.md` with the completed country and deferred items

---

## Key Reference Files

- Full process doc: `docs/kundli-creation-process.md`
- Gold-standard reference Kundli: [Belgian Police CARMA](https://docs.google.com/document/d/1nKPd-W_M1cmRGWZuutpA6CxNY5Te9PWmcXj543xFk-U/edit)
- Cross-link memory: `memory/feedback_kundli_cross_links_must_be_full_urls.md`
- Upload script: `scripts/research-doc-v0/upload-to-drive.mjs`
- Output directory: `/tmp/research-doc-v0/`
