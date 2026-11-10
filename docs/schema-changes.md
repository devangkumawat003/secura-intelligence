# Schema change proposals (S-n)

[schema.md](./schema.md) (PRD Appendix G, v0.2.2) is the approved database spec. PRD v0.3/v0.3.1 refers to changes S-1 to S-17 that are **proposed, not applied**. Their details are not in the PRD.

**Rule:** no migration may go beyond Appendix G until its S-n entry below is `approved` by the owner. A phase that needs a change drafts it here first, then waits for approval.

## Status

| S-n | Need (from PRD references) | FR / rule | Phase | Status |
| --- | --- | --- | --- | --- |
| S-1 | AI copy suggestion: origin link held as a proposal until the owner confirms | FR-SIG-11 | P10 | not drafted |
| S-6 | Lead status ladder Qualified → Contacted → Interested → Meeting → Pipeline entry, Disqualified + reason | FR-LOOP-4/5, 9.12 | P7 | **applied** (31 Oct 2026, `20261031160000_p7_leads_briefs.sql`): `lead.status` CHECK holds the whole ladder, but only `qualified` and `disqualified` are set (scope ends at Qualified); `disqualify_reason` list + note for `other`; one open lead per account + program (partial unique index); `qualified_on` records tier, dock fact and champion; `brief_id` link |
| S-7 | `dock_deployment` claim type (vendor, model, count, site) | 9.12 | P5 | **applied, no DDL**: type already in the claim CHECK; fields validated by `claims/rules/claim-types.ts` |
| S-8 | AI provenance: run, model, prompt version on every proposal; `captured_via` on mentions and claims | FR-SIG-10, FR-AIC-3, NFR-15 | P10 | not drafted |
| S-9 | Proposal state + accepted_by/rejected reason code; AI evidence counts only after acceptance | FR-SIG-8, FR-AIC-4, 9.2 | P10 | not drafted |
| S-10 | **Feeds and page triage:** `feed` + `feed_query` (account watch, topic, register, site), `feed_hit` (which feed found which page, account hint), `page_triage` (word sort, judge score + prompt version, readable flag, Add/Watch/Dismiss), `job_run` gains feed, cost, stop reason (see entry below and `docs/design/collectors.md`) | FR-SRC-4, FR-SRC-10, FR-SRC-11, FR-SRC-12 | P9b | **applied** (31 Oct 2026, `20261031170000_p9b_feeds.sql`, on the owner's "build the complete phase" go-ahead of the same day): `feed` (+ `source_url`, `note`, `last_reasons`), `feed_query`, `feed_hit`, `page_triage` (+ `judged_at`), `job_run.feed_id / cost_usd / stop_reason`, switches `feeds` / `feed_register` / `feed_news` (off) / `feed_agency_site` (off), views `v_feed_health`, `v_hidden_pages`, `v_account_coverage`, `v_unread_pages` extended; RPCs `create_feed`, `set_feed_queries`, `set_feed_enabled`, `set_feed_settings`, `feed_run_begin` / `feed_run_finish`, `record_feed_hit`, `record_judge_score`, `set_page_triage` / `undo_page_triage`. The `ai_run_step` addition was applied with P10a |
| S-11 | Content hash taken from cleaned main text | FR-SRC-13 | P3 | **applied as logic, no DDL**: app hashes `cleanText()` (evidence/rules/content-hash.ts) before `add_source_item` |
| S-12 | Structured `claim.value` per claim type (fixed fields, validated) | FR-SIG-12 | P5 | **applied as app-side validation, no DDL** (`validateClaimDraft`, used by every write path incl. the P10 AI writer) |
| S-14 | Contradiction overrides only from equal-or-higher tier; `claim.disputed boolean` computed by `recompute_confidence()` | 9.2 | P3 | **applied** (migration 20261029140300, approved 29 Oct 2026) |
| S-15 | Current stage = most recent Confirmed stage by event date (`v_dfr_account_profile`) | 9.3 | P3 | **applied as view logic, no new columns** (migration 20261029140500) |
| S-2–5, S-13, S-16, S-17 | Not referenced in the PRD text. Ask the owner for the originals | — | — | unknown |
| S-local-1 | Audited switch table (all AI / per step / per source), env vars as hard override | FR-AIC-5, section 12 | P9 | not drafted |
| S-local-2 | Rename `brief.outcome_stage` value `lead` (clashes with the v0.3 lead definition). Outcome tracking is on hold (owner, 29 Oct) | FR-BRIEF-6 | on hold | **column created with the renamed value** (`pipeline_entry`, P7 migration); nothing sets it. `brief.cited_claim_ids` + `v_brief_stale` added for the frozen-at-Ready rule (owner decision 3) |
| S-local-3 | Country/agency rank ladders: `rank_ladder` + `rank_ladder_step` (5 levels: agency head, command staff, unit lead, operator, civilian/external → Dock Radar CXO / BU head / Operational); `employment.seniority_level`, `seniority_source` (ladder / title pattern / manual), `ladder_step_id` | FR-CHAMP-7 | P6a (manual), P10 (AI drafts) | **approved** (owner, 30 Oct 2026) |
| S-local-4 | `kundli_run`: account, prompt_version, status, cost, document, linked source_items, proposal counts | intelligence-artifacts design | P10 | not drafted |
| S-local-5 | `prompt_version`: step, version, body, model id, status draft/live/retired, gate result, created_by | FR-AIC-8/9, owner request | P10 | not drafted |
| S-local-6 | `account_brief` cache: account, facts hash, prompt version, bullets with cited claim ids, dropped count | intelligence-artifacts design | P10 | not drafted |
| S-local-7 | `brief.cited_claim_ids` + `stale_since` (Champion Brief frozen at Ready) | intelligence-artifacts design | P7 | not drafted |
| S-local-8 | `block_list` with two strengths: **Block** (soft: if it comes back it waits in To do › Came back) and **Never** (hard: silently dropped, counted). Blockable: people, organisations, name spellings, websites. Email-first keys, undo by block id, a Blocked page in the sidebar, anyone can unblock | FR-SRC-8, FR-SRC-9, FR-SIG-9, FR-AIC-4 | P6b (+ P9 imports, P10 AI) | **approved with changes** (owner, 30 Oct 2026): came-back items live in To do, not on the Blocked page — **applied** as `block_list` (target person / account / name_spelling / website, strength block / never) + `block_hit` + `mention.blocked_by_id`, checks inside `add_mention` / `add_source_item` / champion insert (`20261030140000_p6b_scuba_blocking.sql`). The DDL sketch below is superseded by that migration |
| S-local-9 | **SCUBA** replaces the PRD 9.7 score parts: Scale, Clarity, Urgency, Budget, Authority, each High/Med-High/Med/Low = 3/2/1/0, total 15, Tier 1 = 11–15 / 2 = 7–10 / 3 = 0–6; each part suggested from facts with the reason, a person can set any part (manual wins); one-line next step; `path_in` kept as a field. Storage: `account_dfr_profile.score_breakdown` (computed parts) + `scuba_manual` jsonb + `path_in`, `next_step`; rule_version `score_weights` v2 = SCUBA params. Lead gate: Tier 1 or 2 to qualify (P7) | 9.7, FR-ACCT-5, 9.12 | P6b, P7 | **approved** (owner, 30 Oct 2026) — **applied** (`20261030140000_p6b_scuba_blocking.sql`: `scuba_manual`, `path_in`, `next_step`, `scored_at`; RPCs `save_scuba_suggestion`, `set_scuba_part`, `set_way_in`; `score_weights` v2) |
| S-local-10 | **Warm paths from the Argus CRM:** `crm_link` (CRM company or contact ↔ account / person, kind customer / partner / prospect / contact, CRM status, account manager, `company_crm_id`, `mention_id` = the name waiting in Match names, work-only `details`, `last_synced_at`, `gone_at`; unique on system + kind + CRM id); `account_dfr_profile.reference_ok` (+ `_by`, `_at`, audited); `warm_path` (target account/person, connector account/person, link type, strength strong / medium / weak / nearby, words, evidence refs, status suggested / used / not_useful / gone, reason, rule_version; unique on target × connector × link type; not_useful never re-suggested); suppression rows with `source = 'crm:argus'`; `source_item.capture_kind` gains `crm` (one carrier item per CRM company, S-local-11 pattern, instead of the first draft's `import_batch.import_kind = crm_sync`); `job_switch` + `job_begin` / `job_finish` (job rules, admin-owned, reused by P9); `add_mention` callable by the service role (like `add_source_item`); `v_dfr_account_profile` gains `warm_path_strength`, `way_in`; `merge_account` / `merge_person` re-point the two tables; `rule_version` allows `warm_path_weights` (v1). RPCs `upsert_crm_links`, `mark_crm_links_gone`, `set_crm_link_mention`, `link_crm_from_mentions`, `sync_crm_suppression`, `refresh_warm_paths`, `use_warm_path` (sets `path_in`), `dismiss_warm_path`, `set_reference_ok`, `set_job_switch` | 9.9, 9.10 (Q5 path in), FR-ACCT-7/8, NFR-4, NFR-6, PRD 12 / G.7 | P6c | **approved** (owner, 30 Oct 2026: "go ahead start p6c") — applied (`20261030190000_p6c_crm_warm_paths.sql`); design docs/design/crm-sync.md |
| S-local-15 | **FlytForce as a second CRM, silent matching, per-CRM lead policy, hide in lists** (owner, 31 Oct 2026): `crm_link.crm_system` ∈ {argus, flytforce} (no default); `crm_status` gains `prospect`, `inbound`, `none`; `candidate_account_id` + `candidate_score` (a similar name waiting for a person), `rejected_account_ids` (a person's "not the same", never re-suggested), `pod`, `industry`; `mention_id` deprecated (CRM names no longer go to To do). New table `crm_system` (system, label, `suppress_policy` won_and_open / deals_and_leads / all, `hide_by_default`; RPC `set_crm_policy`, `collector.manage`, audited). `suppression.reason` gains `other_crm`. `job_switch` rows `crm_sync_argus`, `crm_sync_flytforce`. RPCs `match_crm_links(system)` (exact domain → exact name/alias in country → candidate ≥ 0.6; never creates a record), `confirm_crm_link`, `reject_crm_link`; `upsert_crm_links` v2 (+ pod, industry), `sync_crm_suppression` v2 (+ other_crm). Views `v_account_crm`; `v_dfr_account_profile` and `v_review_queue` gain `crm_systems`. `merge_account` re-points candidates | 9.9, FR-ACCT-8, NFR-4 | P6c+ | **approved** (owner, 31 Oct 2026, plan go-ahead-and-tellme-smooth-sun) — applied (`20261031100000_p6c_second_crm.sql`, then `20261031110000`, `20261031120000` (`crm_link.matched_at`, incremental matching), `20261031130000`) |
| S-local-16 | **Parked suggestions, bulk creation, discovery runs:** `research_answer.account_id` nullable + `mention_id` (one of the two), `propose_answer` v2, `repoint_parked_answers`, `adopt_pending_mentions`, re-pointing in `link_mention` / `create_account`, rejection in `dismiss_mention`, `create_accounts_from_mentions`, view `v_pending_names`, `ai_run.goal` / `params`, steps `discovery` / `ask`, `job_switch` `firecrawl`, `nav_counts.inbox` | FR-AIC-4, FR-ACCT-7, FR-SRC-9 | P10c | **applied** (1 Nov 2026, `20261101120000_s_local_16_parked_suggestions.sql`, owner go-ahead the same day) |
| S-local-16b | **English and country:** `research_answer.words_en`, `propose_answer` with `p_words_en`, `source_item_translation` + `save_page_translation`, step `translate` (`20261101130000_translations.sql`); `v_pending_names` with English name, website, type, parked questions and `create_accounts_from_mentions` naming the account in English with the page's spelling as native name (`20261101140000`); `add_mention` v4: an AI-read name with no country never links by spelling alone (`20261101150000`); `block_list.country_code`, country-scoped name and account blocks, `find_mention_block` / `block_thing` with a country (`20261101160000`) | FR-SIG-6, FR-ACCT-7, owner decision 6 | P10c | **applied** (1 Nov 2026, owner: "Politiet alone: which agency is it?", "always show me the English") |
| S-local-17 | **Researcher chat:** `chat_thread` (owner, title, context, cost, tool calls, turns) and `chat_message` (UI message parts, upsert by SDK id); RLS own threads, approvers/admins (`audit.read`) read all; RPC `chat_save`; steps `chat` in `ai_run`, `prompt_version`, `ai_switch` | FR-AIC-3, FR-AIC-4, FR-AIC-10 | P10d | **applied** (1 Nov 2026, `20261101170000_s_local_17_researcher_chat.sql`, owner go-ahead on the chat plan) |
| S-local-18 | **Accounts overview:** `v_dfr_account_profile` + `created_at`, `dji_dock_proven` (confirmed DJI `dock_deployment` on the account or its parent), `open_answers`; `account_overview(p_show_blocked, p_show_crm)` (security invoker: pipeline counts, pending / new / stale / no owner, by stage, tier, country, added per week); index on open research answers. Also: the leftover P6d `propose_answer` (14 args) dropped, it made calls without `p_mention_id` / `p_words_en` ambiguous | FR-UNIV-3, 9.12 | P10d | **applied** (1 Nov 2026, `20261101180000`, `20261101195000`; owner go-ahead on the Accounts page plan) |
| S-local-19 | **Group by parent:** `v_dfr_account_profile` + `child_count`, `children_pending`, `children_dji`, `children_best_tier` (direct units, not merged); `accounts_by_ids(uuid[])` (security invoker, setof the view) so the list can sort, page and count a computed set of top-level accounts | FR-UNIV-3, FR-ACCT-2 | P10d | **applied** (1 Nov 2026, `20261101200000_s_local_19_account_tree.sql`; owner "yes" to the Group by parent plan) |
| S-local-20 | **Register sources and records (Tenders, Waivers):** `feed` (kind `register`) gains `register_kind` tender / waiver, `adapter` `ted` / `ocds` / `rss_atom` / `list_page` / `faa_part107`, `authority`, `config` jsonb, `terms_checked_by` / `_at` (no separate source table: one switch per source) so a person adds a country in Settings; `register_record` (one per `source_item`: kind, register source, reference, buyer / operator name + `mention_id` → account via matching, country, lifecycle, dates, numeric value + currency, CPV, winning supplier, waiver sections, equipment words, dock words with their quote, `parsed_by` code / ai_suggestion); `tender` claim value gains `lifecycle`, `supplier`, `awardDate`, `contractEnd` (amount stays text; numbers only from register data). Views `v_tender_list` (register records + Researcher / reader tender suggestions and facts), `v_tender_insights` | FR-SRC-2, FR-SRC-7, FR-SRC-9, NFR-6, owner decision 13 | P9c | **applied** (1 Nov 2026: `20261101210000_s_local_20_21_tenders_bids.sql`, `20261101211000_p9c_ted_feed_defaults.sql`, `20261101223000_p9c_tender_list_triage.sql`; the buyer's account is resolved in `v_tender_list` from the page's matched mention, no `mention_id` column) |
| S-local-21 | **Bids:** `bid` (tender `register_record`, account, program, stage Undecided → No bid / Bid → Preparing → Submitted → Won / Lost / Withdrawn, bidder secura / partner + partner name, owner, Q&A and submission deadlines, bid value + currency, reason code, note; nothing is written to or linked from Argus / FlytForce) + `bid_document` (own private bucket `bid_documents`, file type, uploaded by); RPCs `create_bid`, `advance_bid`, `set_bid_owner`, `attach_bid_document`; view `v_bid_board`; `nav_counts.bids_due` (in-app deadline alerts; Slack later) | owner decision 13 | P9c | **applied** (1 Nov 2026: `20261101210000`, `20261101212000_p9c_bid_details_defaults.sql`; permissions `bid.write`, `bid.close`; nothing written to Argus / FlytForce) |
| S-local-22 | **Waiver fact type:** `claim.claim_type` CHECK + `waiver` (value: authority, reference, sections, type tags, issued, expires, equipment, responsible role); `research_answer` money/dock questions gain `waiver.*` fields; public-safety operator rule in `rule_version` | owner decision 13, 9.3, NFR-4 | P9d | **approved** (owner, 1 Nov 2026); migration with P9d |
| S-local-23 | **AI quality, stale records, priority, events:** (a, P11a) view `v_ai_acceptance`; table `ai_alert` + RPCs `raise_ai_alert` (service role) / `resolve_ai_alert`; `set_ai_switch` callable by the service role (audited as `job`); `prompt_version.owner_reviewed_by` / `_at` (Kundli gate); (b, P11b) `rule_version` rules `recheck`, `priority`; view `v_stale_records`; `lead_gate` refuses stale employment; `stage_stale` reads `recheck.stageMonths`; view `v_account_timeline`; `nav_counts` key `stale` (added, then removed in `20261102141000`: too slow per navigation, unused); (c, P9e) `event_presence` (account × edition × role, evidence claim) + `research_answer` question `event`; (d, P9d) `rule_version` rule `operator_classes` | FR-AIC-6/7/8/10, 9.5, FR-CHAMP-6, FR-LOOP-6, FR-EVT-3/5/7 | P11a, P11b, P9e, P9d | **approved** (owner, 2 Nov 2026, plan `replicated-drifting-seahorse`) |
| S-local-24 | **RLS sweep:** `rls_report()` (security definer, service role only): every public table with `relrowsecurity` and its policies' roles, for `tests/db/rls-sweep.test.ts` | NFR-9, PRD § 18 | P12 | **approved** (owner, 2 Nov 2026, same plan) |
| S-local-25 | **Champion and buying roles, one meaning each:** `champion.buying_role` CHECK becomes decision_maker / budget_holder / influencer / end_user (economic_buyer → budget_holder, user → end_user, coach and champion cleared with an audit note); `champion.status` becomes suggested / confirmed / former (champion → confirmed, lost → former, candidate / engaged → suggested only if the four champion criteria hold). Suggestion is computed (job verified ≤ 12 months, Confirmed `person_role` proof, buying role Decision maker or Influencer, a public appearance in 12 months); a person confirms. `lead_gate` requires a Confirmed champion. `champion_role` kept, shown as Program role. Design: `docs/design/champion-and-buying-roles.md` | 9.6, 9.8, 9.12, 9.7 (Authority), FR-CHAMP-3, FR-SIG-9 | next | **draft** (2 Nov 2026, waiting for owner sign-off) |
| S-local-26 | **Dock vendor Unknown (no migration):** `claim.value.vendor` for a `dock_deployment` may be `Unknown` (a person's choice on the review screen, like a stage); a vendor named elsewhere on the same saved page may be picked, its sentence added as a second proof (`add_evidence`); the undated same-fact check for docks also matches the vendor. Unknown is never DJI (no lead), scores Clarity 2. Screens: "Dock · Vendor unknown" chip, **Dock vendor** column (Accounts) and key figure (account page), Accounts quick view **Dock vendor unknown**, Next best action **Verify dock vendor**. Reader: `mentionsDock` lets the AI give vendor Unknown only on words that name a dock; prompt reader-v2 defines a dock and its synonyms (EN/NL/FR/DE) | 9.12, 9.7 (Clarity), FR-SIG-6/12, owner decision 2 | current | **approved** (owner, 3 Nov 2026: "Dock sure, flag DJI not sure") |
| S-local-27 | **Agency types for every public-safety segment:** `account_dfr_profile.agency_type` and `rank_ladder.agency_type` CHECKs gain `border_guard`, `coast_guard`, `customs`, `military_police`, `port_authority`, `airport_operator`, `municipality`, `regional_government`, `environment_agency`, `forestry` (existing values unchanged; gendarmeries stay `police_national`, prisons `corrections`, rescue NGOs `search_and_rescue`). `AGENCY_TYPES`, name patterns and screen labels follow; SCUBA unchanged | FR-UNIV-2, FR-ACCT-3, owner decision 17 | wave 2 research | **applied** (owner approved the Norway plan, 3 Nov 2026: `20261103170000_s_local_27_agency_types.sql`) |
| S-local-28 | **Agency type for rail infrastructure:** `account_dfr_profile.agency_type` and `rank_ladder.agency_type` CHECKs gain `infrastructure_manager` (term from Directive 2012/34/EU art. 3(2), "infrastructure manager"; reference not checked on a saved page). `AGENCY_TYPES` and screen words follow; SCUBA unchanged. Only Belgian row waiting: Infrabel (`scripts/seed/universe/eu/held/be-infrastructure.json`: Drone-in-a-Box at strategic sites, Chamber answer 56-1118). Energy and water operators (Elia, Fluxys, ORES, SWDE, Aquafin) are not included until public ownership is shown on an official page; if the owner wants them, the standard terms are "transmission system operator" (Directive (EU) 2019/944) and "water supplier" (Directive (EU) 2020/2184) | FR-UNIV-2, owner decision 16 | wave 1 research (Belgium) | **draft** (3 Nov 2026, waiting for the owner) |
| S-local-29 | **AI-suggested name matches and zone towns:** `mention` gains `ai_suggested_account_id` (FK account), `ai_suggestion_kind` (text CHECK match / new_agency / too_vague / not_an_agency), `ai_suggestion_reason`, `ai_suggestion_run_id` (FK ai_run), set only by RPC `set_mention_ai_suggestion` (never sets `resolved_*`). New table `account_area` (the municipalities a police or fire zone covers, from an official list, with its `source_item`), searched only by new function `find_account_candidates(name, country, limit)` (alias similarity + town word similarity, country-scoped); `add_mention` never links by town. AI step `match` (own switch and prompt). After the reader, code searches each unmatched name and a small match call picks one candidate or none with a reason; a person approves in Match review | FR-SRC-9, FR-ACCT-7/8, G.5 matching, FR-SIG-9, owner decision 10 (changed 4 Nov 2026) | reader fix (4 Nov 2026) | **draft** (4 Nov 2026, waiting for the owner) |
| S-local-30 | **A dock counts only where its fact is (no inheritance from the parent):** `v_dfr_account_profile.dji_dock_proven` checks only the account's own Confirmed DJI `dock_deployment` facts (today it also reads the parent's, so all 20 units under the Norwegian Police Service show a DJI dock: 28 accounts in Europe instead of 9). New column `parent_dji_dock_proven` (the parent has one) shown on the child as context only ("DJI dock at parent: …"): it never counts toward Priority, Leads, Accounts › Has a dock or any total. `lead_gate` and `leads/rules/qualification.ts` drop the parent fallback (parity test updated); the lead and its anchor fact sit on the account that holds the fact, and a champion found at a unit (e.g. POD, PFT, Oslo) is recorded at that unit and backs the parent's lead through the Leads page. `children_dji` unchanged. Effect: Leads "one step away" 6 → 4 (POD and PFT leave). Changes rule 9.12's text "(or at its parent body, applied to the unit named in the evidence)", which is removed from `docs/rules.md` | 9.12, owner decision (10 Nov 2026: "1", show but don't count) | current | **applied** (owner approved 10 Nov 2026: `20261110120000_s_local_30_dock_no_inheritance.sql`; DB test in `tests/db/p7-leads-briefs.test.ts`) |
| S-local-11 | **Sources that are not web pages:** `source_item.capture_kind` (web / pasted_text / file / team_note), `captured_from`, `file_path` + `file_type` (files), `written_by` (team notes); non-web items use `url = normalized_url = secura://<kind>/<content_hash>` (CHECK), team notes forced Weak, not primary, signed (CHECK + RPC); new columns immutable (guard trigger); `add_source_item` v2 with optional capture params. Migration `20261030120000_source_capture_kinds.sql` | FR-SRC-9, 9.1, FR-EVT-1/2/4, FR-CHAMP-4 | P6a+ | **approved** (owner, 30 Oct 2026, with the 'five ways in' plan) — applied |
| S-local-12 | **Dates true to the sources:** `claim.date_quote`, `claim.date_source_item_id` (CHECK: an event date needs its words and its page; the page must be proof for the fact, checked in `set_claim_date`; removing that proof clears the date), `claim.locked_fields` (a person's edit is never overwritten). View `v_claim_dates` (stated / seen / known date). RPCs `set_claim_date`, `update_claim_fields`. Existing dates without words were cleared | 9.3, 9.4, 9.5, FR-SIG-2 | P6d | **approved** (owner, 30 Oct 2026, account-first plan) — applied (`20261030160000_p6d_dates_research.sql`) |
| S-local-13 | **Account-first research:** (a) `account.research_status` + `researched_at`, RPC `set_research_status`; (b) `research_answer` (one proposed field per row: question, field, value, words, page, offsets, origin manual/import/ai, verifier verdict, status, reason, claim on accept) + RPCs `propose_answer` / `decide_answer`, view `v_review_queue`, `nav_counts.review`; (c, P10a) `prompt_version`, `ai_run`; (d, P10b) `kundli_doc` | FR-AIC-1..11, FR-SIG-8..12, FR-SRC-9 | P6d, P10a, P10b | **approved** (owner, 30 Oct 2026); (a)(b) applied in `20261030160000_p6d_dates_research.sql`; (c) + `ai_run_step` applied in `20261031150000_p10a_ai_reader.sql`; (d) applied in `20261101090000_p10b_research_agent.sql` (`kundli_doc`: account, ai_run, version, body_md, cited `source_item_ids`, playbook, model, prompt version; RPC `save_kundli_doc`; view `v_account_research`) |
| S-local-14 | **Universe import (agency CSV):** `import_row` gains `parsed`, `match_account_id`, `match_score`, `match_kind`, `blocked_by_id`, `account_id`, `decided_by`, `decided_at`, `decision_reason` (+ CHECKs); unique index `account_one_per_import_row` on `account(created_from_import_row_id)`; views `v_import_row`, `v_import_batch`; RPCs `create_import_batch`, `add_import_rows`, `check_import_rows`, `decide_import_row`, `approve_import_rows`, `discard_import_batch` (+ internal `import_match_row`, `import_finish_batch`). Rows are matched directly (not as mentions) so 300 names don't flood Match names; agencies are still created only by `create_account(p_import_row_id)` | FR-SRC-8, FR-ACCT-7/8, 10.4 | P6d | **approved** (owner, 30 Oct 2026, account-first plan step 1.4) — applied (`20261030170000_p6d_universe_import.sql`) |

## Template

```markdown
### S-n — <short title>

- **Status:** draft | approved | applied (migration file) | rejected
- **Need:** <what breaks or is missing without it>
- **PRD refs:** <FR / rule / section>
- **Change:** <tables, columns, CHECKs, indexes, RPCs, views>
- **DDL sketch:**
  ```sql
  -- ...
  ```
- **RLS / RPC impact:** <who may write it; which RPC>
- **Rule parity impact:** <TS rule modules and parity tests to update>
- **Migration / backfill:** <steps, reversible?>
```

## Entries

### S-local-20 — Register sources and records (Tenders, Waivers)

- **Status:** approved 1 Nov 2026 (owner: "if they are all good go ahead", after the self-review below was applied).
- **Need:** a tender or waiver today is only a text page plus free-text claim fields. The pages need lanes (early / open / closing soon / closed / awarded), deadline countdowns, value sums, winning suppliers and expiry windows across every agency, including names we do not hold yet. The owner also wants to add new registers (e.g. Canada) from Settings without code.
- **Self-review fixes (1 Nov 2026):**
  1. No separate `register_source` table. It repeated `feed` (country, URL, switch, budgets, back-off), and two switches for one source would disagree. Register settings are columns on `feed`.
  2. Award notices name the **winning supplier** (often an integrator), not the dock maker. Supplier and "dock named in the notice" are separate fields; a dock name needs its quote.
  3. Amounts stay text in the claim (the grounding check `valueInWords` cannot find "300000000" in "inntil 300 millioner kroner"). Numeric amount + currency only in `register_record`, from the register's structured data.
  4. The page lists Researcher / reader tender suggestions and facts too, not only register rows.
  5. The register code reuses the buyer `mention` the reader recorded for the same page (same page + same spelling) instead of adding a second.
- **Change:**
  - `feed` gains `register_kind` (tender / waiver), `adapter` (`ted`, `ocds`, `rss_atom`, `list_page`, `faa_part107`), `authority`, `config` jsonb (query words, CPV codes, list selectors), `terms_checked_by` / `terms_checked_at`. CHECK: a register feed with an adapter cannot be enabled before the terms check (NFR-6). Existing TED feeds get `adapter = 'ted'`, `register_kind = 'tender'`, terms checked by the migration with a note (TED API is open data).
  - `register_record`: one per register `source_item` (unique), fields parsed by **code**; `parsed_by = 'ai_suggestion'` marks rows whose fields came from an AI reading of page text ("From page text, not register data").
  - `lifecycle` (tender): `early` / `open` / `closed` / `awarded` / `cancelled`. "Closing soon" is computed (open, deadline ≤ 14 days).
  - The buyer / operator is a `mention` (mentions before records); the account comes from the mention's decision. Unknown names park as in S-local-16.
  - `tender` claim value gains optional `lifecycle`, `supplier`, `awardDate`, `contractEnd` (app-side Zod).
- **DDL sketch:**
  ```sql
  alter table public.feed
    add column register_kind text check (register_kind in ('tender', 'waiver')),
    add column adapter text check (adapter in ('ted', 'ocds', 'rss_atom', 'list_page', 'faa_part107')),
    add column authority text,
    add column config jsonb not null default '{}'::jsonb,
    add column terms_checked_by uuid references public.app_user (id),
    add column terms_checked_at timestamptz,
    add constraint feed_register_shape check ((adapter is null) = (register_kind is null) and (adapter is null or kind = 'register')),
    add constraint feed_register_terms check (adapter is null or not enabled or terms_checked_at is not null);
  create table public.register_record (
    id uuid primary key default gen_random_uuid(),
    source_item_id uuid not null unique references public.source_item (id),
    feed_id uuid references public.feed (id),
    kind text not null check (kind in ('tender', 'waiver')),
    reference text,
    party_name text not null,            -- buyer (tender) or operator (waiver)
    country text check (country ~ '^[A-Z]{2}$'),
    lifecycle text check (lifecycle in ('early', 'open', 'closed', 'awarded', 'cancelled')),
    published_on date, deadline_at timestamptz, awarded_on date,
    issued_on date, expires_on date,
    amount numeric, currency text check (currency ~ '^[A-Z]{3}$'),
    cpv_codes text[] not null default '{}',
    supplier_name text,
    waiver_sections text[] not null default '{}',
    dock_words jsonb not null default '[]'::jsonb,   -- [{vendor, words}] found by code, each with its quote
    parsed_by text not null check (parsed_by in ('code', 'ai_suggestion')),
    created_at timestamptz not null default now(),
    check (kind = 'tender' or lifecycle is null)
  );
  ```
- **RLS / RPC impact:** read `TO authenticated`; writes through `set_register_feed` (approver/admin, `collector.manage`, audited) and `record_register_item` (service role / job, right after `add_source_item`, idempotent on `source_item_id`). A changed notice is a new `source_item` (supersedes) and a new record; views show the newest per root.
- **Rule parity impact:** pure rules `tenders/rules/lane.ts` (ported from Dock Radar `laneOf` / `dayDiff`), `rules/dock-words.ts`, `rules/insights.ts`; table tests.
- **Migration / backfill:** forward only. Backfill `register_record` for existing TED `source_item`s by re-parsing the saved body (`parsed_by = 'code'`).

### S-local-21 — Bids

- **Status:** approved 1 Nov 2026. Self-review flagged that Argus / FlytForce already track deals; the owner chose full bid tracking here and **nothing goes to Argus or FlytForce** (owner, 1 Nov 2026: "we will figure those out later"). The CRM connection stays read-only (owner decision 8).
- **Need:** Secura or a partner bids on open tenders. The owner wants the decision, the work and the result tracked next to the tender.
- **Change:** `bid` (unique per `register_record` + program), stage text + CHECK, forward-only transitions in `advance_bid` (except Withdrawn from any open stage); reason code required on `no_bid` / `lost` / `withdrawn` (`not_a_fit`, `no_dji_option`, `too_short`, `price`, `partner_declined`, `other` + note). `bid_document` stores files in its own private bucket `bid_documents` (the `snapshots` bucket is readable by every member; bid files are readable by members through a signed URL from the server, never public) (internal work product, never a `source_item`, never sent to AI). Bid value is internal and never reaches a prompt. Deadline alerts are in-app (Inbox section + menu badge `bids_due`; Slack later). When the public award arrives, the winning supplier is proposed as a fact; a mismatch with our Won / Lost is flagged on the bid, never changed.
- **RLS / RPC impact:** read `TO authenticated`; `create_bid` / `set_bid_owner` any member; `advance_bid` to Won / Lost / Withdrawn approver or admin; all audited. The Researcher gets a `propose_bid_decision` write tool (approval card only).
- **Rule parity impact:** `bids/rules/stage.ts` (allowed transitions) with a table test and a parity test against `advance_bid`.
- **Migration / backfill:** none; new tables.

### S-local-22 — Waiver fact type

- **Status:** approved 1 Nov 2026; migration ships with P9d.
- **Coverage note:** the FAA public list holds Part 107 waivers only. Many police programmes fly under COAs (public aircraft), which are not published; the Waivers page says "public FAA waivers only".
- **Change:** add `waiver` to the `claim.claim_type` CHECK; Zod value `{ authority, reference, sections[], typeTags[] (bvlos, multi_uas, over_people, night, other), issued?, expires?, equipment?, responsibleRole? }`. The responsible person is linked only as a `person_role` proposal (public professional role only, NFR-4). Public-safety operator classifier words live in `rule_version` (`operator_classes`).

### S-10 — Feeds and page triage

- **Status:** **applied** 31 Oct 2026 (`20261031170000_p9b_feeds.sql`) after the owner's go-ahead to build the complete phase. Differences from the sketch: `feed.source_url` (the register name, a site domain or an RSS address), `feed.last_reasons`, `page_triage.judged_at`, `set_feed_settings`, `feed_run_begin` / `feed_run_finish` wrapping `job_begin` / `job_finish`, `v_hidden_pages` (noise and decided pages, so `nav_counts.unread` stays right without a change) and `v_account_coverage`. `ai_run_step` was applied with P10a.
- **Need:** P9b feeds must know what to ask for each agency (account watch), record which feed found which page and for which agency (a hint, never a link), and keep a person's Add / Watch / Dismiss decision. `source_item` is immutable (G.4), so none of this can live on it. `job_run` has no cost or stop reason, so budgets (FR-SRC-12) and yield (FR-SRC-11) can't be reported.
- **PRD refs:** FR-SRC-4 (keywords per language), FR-SRC-7 (capacity before coverage), FR-SRC-9 (mentions before records), FR-SRC-10, FR-SRC-11, FR-SRC-12, FR-AIC-5, FR-AIC-9.
- **Change:**
  - New table `feed`: one row per feed. `kind` (account_watch | topic | register | site | feed_url), `lane` (register | news | agency_site), `name`, `account_id` (required for account_watch, null otherwise), `source_id` (optional, the catalogue row for a register or website), `language`, `country`, `cadence_days`, `budget_run`, `budget_month`, back-off state (`strikes`, `cooldown_until`, `failing_since`, `last_alert_at`), `enabled`, `last_run_at`. UNIQUE (account_id) WHERE kind = 'account_watch'.
  - New table `feed_query`: `feed_id`, `query`, `language`, `country`, `origin` (template | manual), `locked` (a person's edit; the template never rewrites it), `retired_at`. Queries are rows, not JSON (they are listed and edited).
  - New table `feed_hit`: `feed_id`, `source_item_id`, `job_run_id`, `account_hint_id` (the agency a watch was searching for; shown as a hint, never used as a link), `found_at`. UNIQUE (feed_id, source_item_id).
  - New table `page_triage`: one row per `source_item` reached by a feed. `word_sort` (relevant | maybe | noise), `judge_score` (0–3, null = not judged), `judge_reason`, `judge_prompt_version` text, `readable` (bool) + `readable_note`, `status` (to_read | added | watching | dismissed), `decided_by`, `decided_at`. Pasted pages have no row and keep today's Unread behaviour.
  - `job_run` gains `feed_id`, `cost_usd numeric(10,4)`, `stop_reason` (budget | searches_cap | pages_cap | tokens_cap | cooldown | switch_off | lock_taken | error).
  - `job_switch` rows: `feeds` (all), `feed_register`, `feed_news`, `feed_agency_site`, `relevance_judge`, `research_agent`.
  - RPCs: `create_feed`, `set_feed_queries` (locks manual queries), `set_feed_enabled` (audited), `record_feed_hit` (service role, called after `add_source_item`), `set_page_triage(p_item, p_status, p_reason)` and `undo_page_triage` (audited, a person only; a decided page is never moved by a job), `record_judge_score` (service role; never changes `status`).
  - Views: `v_feed_health` (per feed: pages this week, turned into facts, cost, status, unreadable count), `v_unread_pages` extended to hide `noise` and decided pages.
- **DDL sketch:**
  ```sql
  create table public.feed (
    id uuid primary key default gen_random_uuid(),
    kind text not null check (kind in ('account_watch','topic','register','site','feed_url')),
    lane text not null check (lane in ('register','news','agency_site')),
    name text not null check (length(trim(name)) > 0),
    account_id uuid references public.account (id),
    source_id uuid references public.source (id),
    language text, country text,
    cadence_days integer not null default 7 check (cadence_days between 1 and 90),
    budget_run integer, budget_month integer,
    strikes integer not null default 0, cooldown_until timestamptz,
    failing_since timestamptz, last_alert_at timestamptz,
    enabled boolean not null default false,
    last_run_at timestamptz,
    created_at timestamptz not null default now(), created_by uuid default auth.uid(),
    check ((kind = 'account_watch') = (account_id is not null))
  );
  create unique index feed_one_watch_per_account on public.feed (account_id) where kind = 'account_watch';

  create table public.page_triage (
    source_item_id uuid primary key references public.source_item (id),
    word_sort text not null check (word_sort in ('relevant','maybe','noise')),
    judge_score smallint check (judge_score between 0 and 3),
    judge_reason text, judge_prompt_version text,
    readable boolean not null default true, readable_note text,
    status text not null default 'to_read' check (status in ('to_read','added','watching','dismissed')),
    decided_by uuid references public.app_user (id), decided_at timestamptz,
    check ((status = 'to_read') = (decided_by is null))
  );
  ```
- **RLS / RPC impact:** read for authenticated users; writes only through the RPCs. Feed setup and switches need `collector.manage`; triage needs `evidence.write`; `record_feed_hit` / `record_judge_score` are service-role only (jobs). All audited with `write_audit`.
- **Rule parity impact:** new pure rules in `collectors/rules/` (`queries.ts`, `isSuddenDrop`, word sort) and `evidence/rules/` (`readability`), each table-tested. `nextBackoffState` already exists; the SQL back-off columns store its state.
- **Migration / backfill:** additive (new tables, columns, functions), reversible by dropping them. Backfill: one disabled `account_watch` feed per existing account, with template queries, so the owner switches feeds on in batches (FR-SRC-7).
- **S-local-13c addition, `ai_run_step`:** one row per research-agent step: `ai_run_id`, `step_no`, `tool`, `input` text, `result_count`, `saved_item_ids uuid[]`, `skipped` jsonb (raw list of skipped links with reason, a raw payload), `why_next` text, `cost_usd`. UNIQUE (ai_run_id, step_no). Written only by the agent job (service role); read for authenticated users. Feeds the Research › Runs screen.

### S-local-8 — Block list: rejected things stay rejected

- **Status:** proposed, awaits owner. No migration until approved.
- **Need:** when a person dismisses a name on a page, or removes a person from an agency, the next AI run (P10), CSV import (P9) or `add_mention` auto-link brings the same name straight back. People stop trusting the queue and re-reject the same things. Pattern copied from Dock Radar's `dr_contact_block` + `crm_delete_contact` + `blockList.mjs`, with two fixes (below).
- **PRD refs:** FR-SRC-8 (CSV import), FR-SRC-9 (mentions before records), FR-SIG-8/9 (AI proposals only; rejection reasons), FR-AIC-4 (no auto-accept; a person decides), Dock Radar pattern 6 in the P5b plan.
- **Change:**
  - New table `block_list`, one row per block, with exactly one scope:
    - `account_email`: account + normalised email (preferred key for a person).
    - `account_name`: account + normalised name. **Fallback only**, used when the person has no email, so a namesake with a different email is not blocked (Dock Radar keyed on email first but its look-up also matched on name, which blocked namesakes).
    - `item_mention`: source_item + normalised mention text (a name dismissed on one page is never re-proposed for that page).
  - Columns: `reason` (closed list, reuses the rejection reasons: wrong entity, not in text, outdated, irrelevant, duplicate, removed from agency), `note`, `blocked_by`, `blocked_at`, `undone_by`, `undone_at`. A block is never deleted; undo stamps `undone_*`.
  - **Undo by block id** (`unblock(p_block_id)`), never by matching timestamps (Dock Radar reset xrefs by "decided_at = blocked_at", which un-rejected unrelated rows decided in the same second).
  - Normalisation is one function shared by SQL and TS: email = `lower(btrim(email))`; name/text = `f_unaccent(lower(...))` with whitespace collapsed (same as `add_mention`'s `v_norm`). A TS twin in `evidence/rules` with a parity test.
  - Where it is checked (all server-side, inside the RPC, so no writer can skip it):
    - **P10 AI proposal writer**: a proposed mention or person matching an active block is not queued; logged with the run as `blocked`.
    - **P9 CSV import**: the preview shows the row as "blocked (by X on date)"; it is not written unless a person unblocks.
    - **`add_mention` auto-link**: never auto-links a mention to a blocked (account, person) pair; it goes to `review` with the block shown.
    - **P6 person creation** (`create_person` / add to agency): refuses with the block's who/when and offers "Unblock and add" (approver or admin).
  - RPCs: `block_person(p_account_id, p_person_id, p_reason, p_note)` (writes the email key, or the name key if no email), `block_mention(p_source_item_id, p_text, p_reason)`, `unblock(p_block_id, p_note)`, and `is_blocked(...)` used by the writers above.
- **DDL sketch:**
  ```sql
  create table public.block_list (
    id uuid primary key default gen_random_uuid(),
    scope text not null check (scope in ('account_email', 'account_name', 'item_mention')),
    account_id uuid references public.account (id),
    source_item_id uuid references public.source_item (id),
    key_norm text not null check (length(key_norm) > 0),
    reason text not null check (reason in (
      'wrong_entity', 'not_in_text', 'outdated', 'irrelevant', 'duplicate', 'removed_from_agency')),
    note text,
    blocked_by uuid not null references public.app_user (id),
    blocked_at timestamptz not null default now(),
    undone_by uuid references public.app_user (id),
    undone_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    check ((scope in ('account_email', 'account_name')) = (account_id is not null and source_item_id is null)),
    check ((scope = 'item_mention') = (source_item_id is not null and account_id is null)),
    check (scope <> 'account_email' or key_norm = lower(btrim(key_norm))),
    check ((undone_at is null) = (undone_by is null))
  );
  -- one ACTIVE block per key; history of undone blocks is kept
  create unique index block_list_active_account_uq
    on public.block_list (account_id, scope, key_norm) where undone_at is null and account_id is not null;
  create unique index block_list_active_item_uq
    on public.block_list (source_item_id, key_norm) where undone_at is null and source_item_id is not null;

  alter table public.block_list enable row level security;
  create policy block_list_read on public.block_list for select to authenticated
    using ((select public.authorize('evidence.write')));
  -- no insert/update/delete policies: writes only through the RPCs below

  create or replace function public.block_person(
    p_account_id uuid, p_person_id uuid, p_reason text, p_note text default null)
  returns uuid language plpgsql security definer set search_path = '' as $$ ... $$;
  -- email key if the person has one (person_email), else 'account_name' with the normalised full_name;
  -- write_audit('block_list', id, 'block', ...)

  create or replace function public.block_mention(
    p_source_item_id uuid, p_text text, p_reason text, p_note text default null)
  returns uuid language plpgsql security definer set search_path = '' as $$ ... $$;

  create or replace function public.unblock(p_block_id uuid, p_note text default null)
  returns void language plpgsql security definer set search_path = '' as $$ ... $$;
  -- approver/admin only; sets undone_by/undone_at on THAT row; write_audit(..., 'unblock', ...)

  create or replace function public.is_blocked(
    p_account_id uuid, p_email text, p_name text, p_source_item_id uuid, p_mention_text text)
  returns uuid  -- the active block id, or null
  language sql stable security definer set search_path = '' as $$ ... $$;
  -- email match first; the name key is checked ONLY when p_email is null/empty
  ```
- **RLS / RPC impact:** read for `evidence.write` holders; writes only via `block_person` / `block_mention` (`evidence.write`) and `unblock` (approver or admin). All three audited with `write_audit`. `add_mention`, `create_person` (P6), the import commit (P9) and the AI proposal writer (P10) call `is_blocked` inside their transaction.
- **Rule parity impact:** new pure `blockKey` / `normaliseBlockText` in TS (evidence rules) mirroring the SQL normalisation, with a parity test (Dock Radar found JS `trim()` and PG `btrim()` differ on Unicode whitespace). `add_mention` tests gain "blocked pair never auto-links".
- **Migration / backfill:** additive (new table + functions), reversible by dropping them. Optional backfill: existing `mention.resolution = 'dismissed'` rows become `item_mention` blocks with reason `irrelevant`, `blocked_by` = the resolver. Phases: P6 (people: `account_email` / `account_name`, person creation, Unblock and add), P10 (AI proposals: `item_mention` checks in the writer).

### S-local-16 — Parked suggestions (nothing the AI finds is lost)

- **Status:** applied 1 Nov 2026 (`20261101120000_s_local_16_parked_suggestions.sql`), owner go-ahead for the "run-ready set".
- **Need:** the reader dropped every suggestion for an agency it could not match, and a page was never re-read after a person matched the name. Discovery runs over a region find mostly unknown agencies, so this lost the whole result.
- **Change:** a suggestion belongs to an account OR to a pending name (`mention_id`). A person's decision on the name (`link_mention`, `create_account`, bulk `create_accounts_from_mentions`) re-points the parked rows (`repoint_parked_answers`; an identical open row on the account wins) and the same spelling on other pages follows (`adopt_pending_mentions`). `dismiss_mention` rejects them (`irrelevant`). `v_pending_names` groups pending account mentions by spelling and country with the parked count and the best match score. Bulk creation holds back strong matches (> 0.6) as `needs_review`. `ai_run.goal` / `params` and the steps `discovery` / `ask` carry a geography run; `nav_counts.inbox` = accounts pending review + pending names + processing errors.
- **Never:** the AI creates no account; parked rows are not reviewable until a person decides the name; nothing is deleted (dismissal rejects with a reason, audited).

### S-local-17 — The Researcher chat

- **Status:** applied 1 Nov 2026 (`20261101170000_s_local_17_researcher_chat.sql`), owner go-ahead on the chat plan ("take a premade chat SDK and connect it to these tools").
- **Need:** the researcher was a form. The owner wants a chat agent on every page and a full page, that searches, opens, saves and reads on its own and asks before every change, with its conversations kept.
- **Change:** `chat_thread` (created_by, title, context jsonb, cost_usd, tool_calls, turns, last_message_at) and `chat_message` (thread, SDK message id, position, role, parts jsonb, metadata); RLS: own threads, approvers and admins read all, nothing for anon, no direct writes. `chat_save(thread, title, context, messages, cost, tool_calls)` creates the thread on its first turn (audited), refuses anyone but its owner, upserts the messages by id. Each turn is an `ai_run` with step `chat` and one `ai_run_step` per tool call; the `chat` prompt is a `prompt_version` (Settings › AI) with its own switch.
- **Never:** the chat writes no record itself. Write tools have no server execution: the person's Approve click runs the same server action a screen button runs.

### S-local-16b — English renderings and country-scoped names

- **Status:** applied 1 Nov 2026 (`20261101130000`, `20261101140000`, `20261101150000`, `20261101160000`).
- **Change:** see the status row. Cases: "Politiet" on politiet.no gets country NO from the website ending; an AI-read "Politiet" with no country waits in Match review instead of linking to whichever Politiet we hold; a name blocked as Danish does not drop the Norwegian one; an account block matches only in the account's country; a block with no country still matches everywhere, and a mention with no country is still caught (a person's block wins when in doubt).

### S-local-29 — AI-suggested name matches and zone towns

- **Status:** draft 4 Nov 2026, waiting for the owner. Plan: `~/.claude/plans/pasted-content-id-ed80-you-are-whimsical-teapot.md`.
- **Need:** every reader call carried 400 account names (about 7,000 of 9,300 tokens; 39 of 256 Belgian accounts). Names spelled differently from a saved alias wait in Match review with no help (242 Belgian names, 598 parked suggestions on 4 Nov). Police zones are often named after a town ("Schotense politie" is zone KASTZE), which no spelling match finds.
- **Change:**
  - AI step `match` (the match call: unmatched names + their candidates → a label or none, kind, reason) added to the step CHECKs of `ai_run`, `ai_switch` and `prompt_version`, with its own switch and prompt `match-v1`.
  - `mention`: `ai_suggested_account_id uuid references account`, `ai_suggestion_kind text check (in ('match','new_agency','too_vague','not_an_agency'))`, `ai_suggestion_reason text`, `ai_suggestion_run_id uuid references ai_run`. RPC `set_mention_ai_suggestion(p_mention_id, p_account_id, p_kind, p_reason, p_run_id)`: `evidence.write`, only on a mention still `proposed` or `review`, the account must be in the mention's country, audited (`ai_agent`). It never touches `resolution` or `resolved_*`.
  - `account_area` (id, account_id, place_name, place_type text check ('municipality'), source_item_id not null, valid_from, valid_to, created_by, created_at): RLS read for authenticated, none for anon; writes only via `add_account_area` (`account.write`, audited, idempotent on account + folded name). Trigram index on the folded place name.
  - `find_account_candidates(p_name, p_country, p_limit default 5)`: `stable security definer`, `authorize('evidence.write')`, country-scoped like `top_account_matches`; per account the best of alias `similarity` and area `word_similarity(place, name)`, with the matched words and whether it came from an alias or a town.
- **Never:** the AI links nothing; a person's Approve runs the existing `link_mention`. `add_mention` and its exact-alias auto-link are unchanged and never read `account_area`. A town is never an alias, so a municipality can still be its own account.
- **RLS / RPC impact:** new table with tests (anon none, authenticated read); new mention columns readable as the rest of `mention`.
- **Rule parity impact:** pure `keepCandidateChoice` (TS) only accepts an account id that the search returned for that name; the RPC re-checks the country.
- **Migration / backfill:** additive, reversible by dropping the columns, table and functions. Backfill: Belgian zone towns from the official zone lists (script `scripts/research/import-areas.mts be`, `--dry` first).

