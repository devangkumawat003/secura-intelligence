# PRD analysis — what we are building

Analysis of [PRD.md](./PRD.md) v0.3.1 (29 October 2026). Written 29 October 2026, before any code exists.

## 1. The product in one paragraph

Secura Marketing Intelligence (marketing name "Secura Dock Radar") is an internal, **evidence-first research CRM** for Secura's public-safety DFR (Drone as First Responder) sales. It finds the drone champions inside police, fire and ministry agencies. It proves with quoted evidence why each one matters now, and it gives the BD owner a short list of verified people to reach, each with a one-page brief. Collectors fetch pages and AI proposes names, claims and quotes. **A person accepts, edits or rejects every proposal.** Nothing AI writes counts until a person accepts it, and the app works end to end with AI switched off.

**North-star metric:** *leads*. A lead is an agency with a **Confirmed DJI Dock claim** and **at least one approachable champion** (rule 9.12). What marketing calls a "lead" is a *pipeline entry* here.

## 2. The core loop

```
pages land (paste URL · CSV · Firecrawl/ScraperAPI collectors)
  → source_item (immutable snapshot, origin = root original)
  → mentions (names exactly as written; person-marked or AI-proposed)
  → resolve (domain / alias similarity → link · review · create)
  → claims + claim_evidence (exact quote, stance)
  → confidence computed (rule 9.1/9.2: 1 Primary or 2 Strong distinct origins)
  → champion (person × agency, from a Confirmed claim)
  → lead (Confirmed DJI Dock + approachable champion; owner qualifies)
  → kundali (Tier 1) → brief (five questions, Ready only if not suppressed + verified ≤12 mo)
  → Lemlist outreach → activity (webhook) → outcome / lead progress → pipeline entry
```

## 3. What makes this product different (the non-negotiables)

| Principle | What it means in code |
| --- | --- |
| Evidence or nothing | `claim_evidence.quote` NOT NULL. Confidence comes from evidence, never typed in |
| Distinct origins | Copies point to the root (`origin_item_id`). Ten copies count as one source |
| AI proposes, people decide | AI writes proposals only. It never sets confidence, statuses, records or leads, and nothing is auto-accepted |
| Manual first | Every AI step has a manual twin on the same screen. The AI-off end-to-end test runs before each release |
| One write path | All writes go through audited RPCs under RLS. AI and people use the same functions; only `captured_via` differs |
| Derived ≠ manual | Computed values are cached, overrides are stored separately, and each value is tagged with its `rule_version` |
| One rule, one place | A pure TS module plus the DB enforcement, kept in step by parity tests |
| Capacity before coverage | No new source while the review or triage queue is behind. The AI worker pauses above its queue limit |

## 4. Size of the system

- **~33 tables + 7 views** (Appendix G; `campaign` is in G.2 but missing from the 10.2 list).
- **13 modules** in a modular monolith: accounts, people, evidence, claims, champions, events, briefs, outreach, imports, collectors, extraction (+ evals), leads, admin.
- **10 V1 pages:** `/review`, `/signals`, `/leads`, `/champions`, `/briefs`, `/accounts` (+ `/accounts/:id`, universe filter), `/resolve`, `/sources`, settings.
- **Integrations:** Supabase (hosted), Firecrawl, ScraperAPI, an OpenAI-compatible LLM, Lemlist (push + webhook), Slack (alerts).
- **Volumes:** under 50k rows per table and fewer than 10 users. Correctness matters far more than scale.

## 5. Decisions taken for this build (29 Oct 2026)

| Topic | Decision |
| --- | --- |
| Architecture | Standalone app, modular monolith (PRD Option B) |
| Database | **Hosted** Supabase project. Migrations in `supabase/migrations/`, applied with `npx supabase db push`. Use a separate dev/test project for tests |
| AI provider | **Provider-agnostic, OpenAI-compatible** client (OpenAI, Gemini's OpenAI-compatible endpoint, Codex or others). Base URL, key and **pinned** model id come from env. The eval gate compares models |
| Schema changes v0.3 (S-n) | Build on Appendix G v0.2.2. Each needed S-n change is drafted in [schema-changes.md](./schema-changes.md) and approved before its migration |
| Build order | Phases in [build-phases.md](./build-phases.md): skeleton → foundations → manual loop → integrations → AI on top → polish. A dogfood gate after every phase |

## 6. Problems and inconsistencies in the PRD

Each is resolved in the phase where it first matters. None blocks Phase 1.

| # | Issue | Proposed resolution | Phase |
| --- | --- | --- | --- |
| 1 | `lead.status` in G.2 is `(new, accepted, rejected)`, but FR-LOOP-4/5 want Qualified → Contacted → Interested → Meeting → Pipeline entry, plus Disqualified with a reason | Draft S-6: replace the status list, keep one open lead per account + program | P7 |
| 2 | G.3/G.6 label AI writers "[V2]", but v0.3 moves AI extraction to V1 | Draft S-8/S-9: proposal state, `ai_run` provenance (run, model, prompt version), `accepted_by` | P10 |
| 3 | `brief.outcome_stage` has the value `lead`, which now clashes with the new meaning of "lead". The `/briefs` page lists "Draft, Ready, Sent, Replied, Meeting, Lead", mixing `status` and `outcome_stage` | Rename the outcome value to `pipeline_entry` (or similar). The UI shows status and outcome as two columns | P7 |
| 4 | Kill switches are env vars (section 12), but FR-AIC-5 needs per-source and per-step switches, each change audited | A DB `switch` table (audited, lead/admin). Env vars stay as hard "off" overrides | P9 |
| 5 | `campaign` is missing from the 10.2 entity list; "32 tables" is stale | Follow G.2 | P8 |
| 6 | The S-1 to S-17 details are not in the PRD. Only references exist (S-1, 6–12, 14, 15) | Draft per phase | — |
| 7 | FR-SRC-2 / section 12 refer to "existing tender and waiver radars", which are Voyager's. Standalone has none | Treat as a port (TED/FTS/BOAMP pattern) after V1 core. Not in the V1 phases | Later |
| 8 | Stack says Node 22; this machine runs Node 24 | `engines: node >=22` | P1 |
| 9 | Example prompts in 20.3 use `docs/secura/*`, but 20.1 says `docs/*` | Use `docs/*` | — |
| 10 | Rule 9.12 needs a `dock_deployment` claim type with structured value fields, but G.2's `claim_type` list is not fully spelled out | Draft S-7/S-12: a claim-type registry with a Zod schema per type | P5 |
| 11 | Rule 9.3 v0.3 ("most recent Confirmed") and rule 9.2 v0.3 ("equal or higher tier contradiction") change the view and trigger logic from v0.2.2 | Draft S-14/S-15 with the rule modules | P2/P3 |
| 12 | FR-SRC-13 (hash on cleaned text) and FR-SRC-10/12 (collector budgets, `job_run.stop_reason`) | Draft S-10/S-11 | P3/P9 |
| 13 | FR-SIG-11 copy suggestions need a proposal state on the origin link | Draft S-1 | P10 |
| 14 | Auth: "sign-in restricted to the company domain" with no method given | Supabase Auth (Google OAuth or email OTP), with the domain enforced server-side in a before-user-created hook and `app_user.active` | P1 |
| 16 | PRD "Kundali" (per champion) vs Dock Radar "Kundli" (per account) | Kundli = account dossier (manual click); PRD kundali → Champion profile view. See docs/design/intelligence-artifacts.md | P6/P10 |
| 17 | Outreach scope | Owner decision 29 Oct: outbound → inbound; scope ends at Qualified; P8 on hold | — |
| 15 | Jobs: `pg_cron` "calling server jobs" while the app is hosted on Railway | pg_cron → `pg_net` HTTP call to a secured route handler (shared secret), or a Railway cron. The job writes `job_run` | P9 |

## 7. Open decisions that block a later phase (from PRD section 19)

| Decision / fact | Blocks | Default until answered |
| --- | --- | --- |
| Can the intelligence owner confirm alone (approver, PRD "lead") or need a second person (member)? | P3 roles | Owner is `approver` (PRD recommendation; role renamed 29 Oct 2026) |
| First region and its language | P4 keywords, P11 test set | English + one language, configurable |
| Score weights and tier cut-offs | P6 | Seeded as `rule_version` v1 from 9.7 as written |
| Lead definition (DJI only?) | P7 | DJI only, as in 9.12; the vendor is a parameter |
| Lemlist account, campaigns, `secura` wing | P8 | Fixtures and webhook simulation |
| Firecrawl / ScraperAPI / AI budgets and keys | P9, P10 | Low placeholder caps in `rule_version`/settings |
| Yield and acceptance thresholds | P11 | 5% yield, 70% acceptance (PROPOSED) |
| Test set (≈50 dry-run pages with answers) | P11 gate | A handful of seed cases from the Atlas examples |
| GDPR legal sign-off | Any EU outreach (not the build) | Outreach push disabled for EU until signed off |
| BD owners outside EU | P7 brief ownership | Single owner |

## 8. Risks for the build itself

- **SQL ↔ TS rule drift.** Confidence, stage, score and readiness live in both. Parity tests are mandatory from P3.
- **Hosted DB in tests.** Tests write to a real project. Use a dedicated dev project, unique test ids and cleanup, and never point tests at production.
- **Scope creep into V2.** Hand-offs, AI email drafts, job-move detection, expected editions and the MCP agent are out of the V1 phases.
- **AI before manual.** Phases 4–7 must ship a complete manual loop before Phase 10 adds AI (PRD 20.4 #11).
