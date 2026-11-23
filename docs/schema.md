# Secura Marketing Intelligence — Database specification

> Extracted verbatim from [PRD.md](./PRD.md) v0.3.1 (Appendix G). Do not edit here without editing the PRD; the PRD is the source of truth.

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
