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
| S-local-25 | **Champion and buying roles, one meaning each:** `champion.buying_role` CHECK becomes decision_maker / budget_holder / influencer / end_user (economic_buyer → budget_holder, user → end_user, coach and champion cleared with an audit note); `champion.status` becomes suggested / confirmed / former (champion → confirmed, lost → former, candidate / engaged → suggested only if the four champion criteria hold). Suggestion is computed (job verified ≤ 12 months, Confirmed `person_role` proof, buying role Decision maker or Influencer, a public appearance in 12 months); a person confirms. `lead_gate` requires a Confirmed champion. `champion_role` kept, shown as Program role. Design: `docs/design/champion-and-buying-roles.md` | 9.6, 9.8, 9.12, 9.7 (Authority), FR-CHAMP-3, FR-SIG-9 | next | **superseded** by S-local-33 (owner decision 3, 10 Nov 2026: one contact status field) |
| S-local-26 | **Dock vendor Unknown (no migration):** `claim.value.vendor` for a `dock_deployment` may be `Unknown` (a person's choice on the review screen, like a stage); a vendor named elsewhere on the same saved page may be picked, its sentence added as a second proof (`add_evidence`); the undated same-fact check for docks also matches the vendor. Unknown is never DJI (no lead), scores Clarity 2. Screens: "Dock · Vendor unknown" chip, **Dock vendor** column (Accounts) and key figure (account page), Accounts quick view **Dock vendor unknown**, Next best action **Verify dock vendor**. Reader: `mentionsDock` lets the AI give vendor Unknown only on words that name a dock; prompt reader-v2 defines a dock and its synonyms (EN/NL/FR/DE) | 9.12, 9.7 (Clarity), FR-SIG-6/12, owner decision 2 | current | **approved** (owner, 3 Nov 2026: "Dock sure, flag DJI not sure") |
| S-local-27 | **Agency types for every public-safety segment:** `account_dfr_profile.agency_type` and `rank_ladder.agency_type` CHECKs gain `border_guard`, `coast_guard`, `customs`, `military_police`, `port_authority`, `airport_operator`, `municipality`, `regional_government`, `environment_agency`, `forestry` (existing values unchanged; gendarmeries stay `police_national`, prisons `corrections`, rescue NGOs `search_and_rescue`). `AGENCY_TYPES`, name patterns and screen labels follow; SCUBA unchanged | FR-UNIV-2, FR-ACCT-3, owner decision 17 | wave 2 research | **applied** (owner approved the Norway plan, 3 Nov 2026: `20261103170000_s_local_27_agency_types.sql`) |
| S-local-28 | **Agency type for rail infrastructure:** `account_dfr_profile.agency_type` and `rank_ladder.agency_type` CHECKs gain `infrastructure_manager` (term from Directive 2012/34/EU art. 3(2), "infrastructure manager"; reference not checked on a saved page). `AGENCY_TYPES` and screen words follow; SCUBA unchanged. Only Belgian row waiting: Infrabel (`scripts/seed/universe/eu/held/be-infrastructure.json`: Drone-in-a-Box at strategic sites, Chamber answer 56-1118). Energy and water operators (Elia, Fluxys, ORES, SWDE, Aquafin) are not included until public ownership is shown on an official page; if the owner wants them, the standard terms are "transmission system operator" (Directive (EU) 2019/944) and "water supplier" (Directive (EU) 2020/2184) | FR-UNIV-2, owner decision 16 | wave 1 research (Belgium) | **draft** (3 Nov 2026, waiting for the owner) |
| S-local-29 | **AI-suggested name matches and zone towns:** `mention` gains `ai_suggested_account_id` (FK account), `ai_suggestion_kind` (text CHECK match / new_agency / too_vague / not_an_agency), `ai_suggestion_reason`, `ai_suggestion_run_id` (FK ai_run), set only by RPC `set_mention_ai_suggestion` (never sets `resolved_*`). New table `account_area` (the municipalities a police or fire zone covers, from an official list, with its `source_item`), searched only by new function `find_account_candidates(name, country, limit)` (alias similarity + town word similarity, country-scoped); `add_mention` never links by town. AI step `match` (own switch and prompt). After the reader, code searches each unmatched name and a small match call picks one candidate or none with a reason; a person approves in Match review | FR-SRC-9, FR-ACCT-7/8, G.5 matching, FR-SIG-9, owner decision 10 (changed 4 Nov 2026) | reader fix (4 Nov 2026) | **draft** (4 Nov 2026, waiting for the owner) |
| S-local-30 | **A dock counts only where its fact is (no inheritance from the parent):** `v_dfr_account_profile.dji_dock_proven` checks only the account's own Confirmed DJI `dock_deployment` facts (today it also reads the parent's, so all 20 units under the Norwegian Police Service show a DJI dock: 28 accounts in Europe instead of 9). New column `parent_dji_dock_proven` (the parent has one) shown on the child as context only ("DJI dock at parent: …"): it never counts toward Priority, Leads, Accounts › Has a dock or any total. `lead_gate` and `leads/rules/qualification.ts` drop the parent fallback (parity test updated); the lead and its anchor fact sit on the account that holds the fact, and a champion found at a unit (e.g. POD, PFT, Oslo) is recorded at that unit and backs the parent's lead through the Leads page. `children_dji` unchanged. Effect: Leads "one step away" 6 → 4 (POD and PFT leave). Changes rule 9.12's text "(or at its parent body, applied to the unit named in the evidence)", which is removed from `docs/rules.md` | 9.12, owner decision (10 Nov 2026: "1", show but don't count) | current | **applied** (owner approved 10 Nov 2026: `20261110120000_s_local_30_dock_no_inheritance.sql`; DB test in `tests/db/p7-leads-briefs.test.ts`) |
| S-local-31 | **Countries and country profile:** `country` (iso2 pk, name, region, eu, eea, languages, `priority_override` + reason + by/at). `country_fact` (country, section `basics/procurement/approvers/thresholds/money_band/flight/chinese_drones/buying_window`, label, fact, means_for_us, `source_item_id` + quote checked on the saved page, status proposed/accepted/rejected, decided_by/at). `framework` (country, name, who_can_buy, value, term, `framework_holder_account_id`). View `v_country_market` (accounts, with a dock, DJI Verified / not Verified / maker not named / competitor, open dock tenders, computed priority per rule 9.14). `rule_version 'country_priority'`. RPCs `propose_country_fact`, `decide_country_fact`, `set_country_priority` (approver). Seeded from `docs/research/<cc>/` and `market.json` as **proposals** only | 9.14, decision 4, V7, owner decisions 10 Nov 2026 (`docs/v7-build-plan.md`) | V7-5 | **approved** (owner, 10 Nov 2026: "go ahead and build it phase by phase") |
| S-local-32 | **Resellers and competitors:** `account.kind` CHECK gains `reseller`; `account_relationship.rel_type` gains `resells_in` / `resells_for`. Competitors stay `kind='vendor'` + `DEFAULT_LEAD_PARAMS.dockVendors`; competitor docks come from `dock_deployment` facts. View `v_country_resellers` | V7, owner decisions 10 Nov 2026 (`docs/v7-build-plan.md`) | V7-5 | **approved** (owner, 10 Nov 2026: "go ahead and build it phase by phase") |
| S-local-33 | **Contact status replaces champion status and buying role (supersedes S-local-25):** `champion` (person × account) gains `contact_status` text CHECK (`champion`, `decision_maker`, `drone_advocate`, `not_relevant`), `contact_status_origin` (manual/ai), `research_answer_id`, `contact_status_set_by`, `contact_status_set_at`. Backfill from old values: buying_role champion → champion; economic_buyer → decision_maker; coach / influencer / user → drone_advocate; status lost → not_relevant; else null ("Not set"). DB check: `contact_status='champion'` needs a Verified proof-of-involvement fact for the person at that account (same check that guarded Candidate today). `champion.status` and `buying_role` stop being written (kept read-only for history; forward-only migrations). RPC `set_contact_status` (member+, audited, shows "Set by hand"). AI proposes via `research_answer` field `contact_status` (reader v4). View `v_contact_list` (status, email state, role last confirmed, Former from closed employment, where to meet). `lead_gate` and `leads/rules/qualification.ts` read contact status (rule 9.12, decision 2); parity test updated | 9.6, 9.8, 9.12, decisions 2 + 3, V7, owner decisions 10 Nov 2026 (`docs/v7-build-plan.md`) | V7-2 | **applied** (10 Nov 2026, `20261110201500_s_local_33_contact_status.sql` + `20261110202000_s_local_33_contact_list_series.sql`): columns `contact_status`, `contact_status_origin`, `contact_status_research_answer_id`, `contact_status_set_by`, `contact_status_set_at` (+ CHECKs: origin set iff status set; origin ai needs the answer); `evidence_claim_id` now optional; backfill (8 decision_maker, 21 champion; one bulk audit row); trigger `champion_contact_status_guard` + `contact_has_proof()` (Verified person_role/appearance fact of the person **at that account**); RPCs `add_contact` (create or update a contact with a status) and `set_contact_status` (`evidence.write`, audited, optional `p_research_answer_id` → origin ai); `lead_gate` reads contact status and now also requires a valid unsuppressed work email (parity with `approachable.ts`, hint `no_valid_email`); `v_dfr_account_profile.candidate_count` and `v_stale_records` count Champion/Decision maker contacts, `v_event_accounts` / `v_community_reach` `is_champion` = status Champion; view `v_contact_list` (+ `next_series_id`). Approved by owner 10 Nov 2026 |
| S-local-34 | **MQL and the Leads board:** no new status values (`lead.status='qualified'` reads MQL). View `v_lead_board`: Researching (candidates, one step away), Ready to contact (MQL, not in a campaign), In outreach (campaign contact Ready/Running), Replied, Meeting booked (both empty until lemlist is connected), Handed to sales (open FlytForce/Argus deal via `crm_link`, read-only), Not now (disqualified) | 9.12, V7, owner decisions 10 Nov 2026 (`docs/v7-build-plan.md`) | V7-4 | **approved** (owner, 10 Nov 2026: "go ahead and build it phase by phase"); **applied** 11 Nov 2026 (`20261111090000_s_local_34_lead_board.sql`: view `v_lead_board` with `lead_state` mql/candidate/one_step_away/disqualified, `missing`, `board_column`; precedence Handed to sales > In outreach > Ready to contact > Not now > Researching; one step away = Tier 1/2 with exactly one of dock / approachable champion missing. `20261111091000_s_local_34_qualify_approver_only.sql`: `lead.qualify` removed from member per the V7 plan › Permissions, so `qualify_lead` / `disqualify_lead` refuse a member. Parity: `leads/rules/board-column.ts`, `tests/db/s-local-34-lead-board.test.ts`) |
| S-local-35 | **Signals and change history:** view `v_signal` (one row per signal from `v_account_timeline`, `register_record` Money/Waiver matched or "(not matched)", new dock facts, competitor facts, stage moves, people, events; type, account, country, agency type, review state, rule fired, priority per rule 9.15). Table `account_change` (account, field, from, to, source, by, at) written by nightly job `detect_changes` (job switch, advisory lock, `job_run`) for derived values (tier, stage, evidence, priority). Table `signal_summary` (signal key, text, cited claim ids, ai_run_id). `rule_version 'signal_priority'` (30 / 90 days, cap 10) | 9.15, decision 6, V7, owner decisions 10 Nov 2026 (`docs/v7-build-plan.md`) | V7-3 | **approved** (owner, 10 Nov 2026: "go ahead and build it phase by phase"); **applied** 10 Nov 2026 (`20261111001000_s_local_35_signals.sql`): + `account_derived_snapshot` (diff base; first run records the baseline only), `rule_version 'signal_priority'` gains `recentDays` 30 (how new a dock fact, stage move or contact move must be for "act this week"), helper `stage_rank()`, RPC `detect_account_changes(run, priorities)` (service role / `collector.manage`), job switch `detect_changes`. "Check needed" = a fact whose sources disagree |
| S-local-36 | **Watch and notifications:** `account_watch` (user, account), `notification` (user, kind, ref, title, created_at, read_at) written by `detect_changes` for watched accounts, new docks, opened tenders, review backlog. RPCs `watch_account`, `unwatch_account`, `mark_notifications_read`. RLS: own rows only | V7, owner decisions 10 Nov 2026 (`docs/v7-build-plan.md`) | V7-3 | **approved** (owner, 10 Nov 2026: "go ahead and build it phase by phase"); **applied** 10 Nov 2026 (`20261111002000_s_local_36_watch_notifications.sql`): + `notification.dedupe_key` (one row per person and event), permission `account.watch` (all roles), job RPC `write_notifications(since)` (service role only); bell and Mark all as read in the app shell |
| S-local-37 | **Saved views:** `saved_view` (owner, page, name, filters jsonb, shared, created_at). Accounts segments and campaign Audience. RPCs `save_view`, `delete_view` (soft) | V7, owner decisions 10 Nov 2026 (`docs/v7-build-plan.md`) | V7-2 | **approved** (owner, 10 Nov 2026: "go ahead and build it phase by phase"); **applied** 10 Nov 2026 (`20261110183700_s_local_37_saved_views.sql`, + `archived_at` soft delete, permission `view.save`) |
| S-local-38 | **Events: participation, meetings, outcome:** `event_participation` (edition, decision undecided/go/no_go, kind visit/exhibit/talk/sponsor/not_attending, owner, budget, decided_by/at). `event_meeting` (edition, person, account, at, owner, goal, status). View `v_event_outcome` (cost, accounts met, activity since, inbound = later facts or warm-path rows). Meetings appear on the account Activity tab via `v_account_timeline` | FR-EVT, V7, owner decisions 10 Nov 2026 (`docs/v7-build-plan.md`) | V7-6 | **approved** (owner, 10 Nov 2026: "go ahead and build it phase by phase"); **applied** 10 Nov 2026 (`20261110213000_s_local_38_events.sql`; permission `event.plan` for all roles; RPCs `set_event_participation`, `add_event_meeting`, `set_event_meeting_status`; CHECKs: Go never with not_attending, No-Go only with not_attending, budget needs currency; `v_event_outcome` definitions in its view comment; `v_account_timeline` + meeting branch, origin `meeting`) |
| S-local-39 | **Outreach, screens and data only:** `outreach_playbook` + `outreach_playbook_version` (steps jsonb email/wait, subject, body, variables, attachments → resource, talking points, saved_by); `resource` + `resource_version` (private bucket `resources`, kind report/battlecard/case_study, latest flag); `campaign` (name, audience `saved_view_id`, playbook, schedule jsonb, sender, status draft/ready/running/paused/stopped); `campaign_contact` (campaign, person, computed sending state needs email / opted out / EU blocked / ready); `messaging_cell` (country, segment police/fire/other, playbook, suggested_by, confirmed_by — built early in V7-5); `compliance_signoff` (region `eu_eea`, signed_by, signed_on, document). **No `outreach`, `activity` or lemlist tables; no sending.** Launch stays blocked | decision 18, NFR-5, V7, owner decisions 10 Nov 2026 (`docs/v7-build-plan.md`) | V7-8 (messaging_cell V7-5) | **approved** (owner, 10 Nov 2026: "go ahead and build it phase by phase"); **applied** 10 Nov 2026 (`20261110183900_s_local_39_outreach.sql`; `messaging_cell` applied 11 Nov 2026 in V7-5c, `20261111120000_s_local_39_messaging_cell.sql`, RPCs `set_messaging_cell` / `confirm_messaging_cell` on `outreach.write`; also `campaign.audience_account_id` for "Add to outreach" from one account, `outreach_playbook.fits_view_id`, `resource.campaigns_get`, permissions `outreach.write` / `compliance.signoff`) |
| S-local-40 | **Sources tree, members, reports:** `feed` gains `level` (europe/country/account), `applies_to` jsonb, `trust` (primary/strong/weak), `notify` (accepted/every_page/never), `schedule` (inherit/daily/weekly/monthly/manual); view `v_source_tree`. `app_user_invite` (email, role, invited_by; first Google sign-in with that email gets the role). `market_report` (name, covers, version, built_at, file in private bucket, status ready/proposed, `changes_md`) | V7, owner decisions 10 Nov 2026 (`docs/v7-build-plan.md`) | V7-7 (market_report V7-5) | **applied** (market_report with V7-5; the rest 11 Nov 2026, `20261111150000_s_local_40_sources_tree_invites.sql`: feed `level` / `applies_to` / `trust` / `notify` / `schedule` with backfill (account_id → account, country → country, else europe; register → primary, else strong; cadence 1 → daily, discovery/researcher feeds → manual, else inherit), `create_feed` / `set_feed_settings` extended in place (old signatures dropped), `feed_schedule_cadence()`, view `v_source_tree`, `app_user_invite` + `invite_member` / `cancel_invite` (user.manage), `handle_new_auth_user()` applies an open invite. The runner now saves with `feed.trust`; the scheduler skips `schedule = manual`. Test `tests/db/s-local-40.test.ts`). Approved by owner 10 Nov 2026 ("go ahead and build it phase by phase") |
| S-local-41 | **Evidence words renamed in data:** `claim.confidence` and `claim.confidence_override` values `confirmed` → `verified`, `unverified` → `single_weak_source`, `contradicted` → `sources_disagree` (`likely` unchanged). One migration: drop CHECKs, update rows, re-add CHECKs, `create or replace` `recompute_confidence()` and every view / RPC / `lead_gate` that compares these strings (≈15 migrations' worth of objects), `rule_version` params that name labels. TS: `claims/rules/confidence.ts` and all callers, words.ts, tests and parity tests; `npm run db:types`. Audit note per changed row is skipped (bulk rename, one audit_log entry for the migration) | 9.2, decision 7, V7, owner decisions 10 Nov 2026 (`docs/v7-build-plan.md`) | V7-1 (before any V7 screen reads labels) | **applied** (10 Nov 2026, `20261110130000_s_local_41_evidence_words.sql`): rows + both CHECKs + `claim.confidence` default (`single_weak_source`); redefined `recompute_confidence()`, `lead_gate()`, `create_champion()`, view `v_dfr_account_profile` (same columns); `create_edition()`, `set_edition_dates()`, `v_event_reach` untouched (their `confirmed` is edition status); no `rule_version` params named labels; one bulk `audit_log` row. Approved by owner 10 Nov 2026 ("go ahead and build it phase by phase") |
| S-local-42 | **Assign owner RPC (no DDL on tables):** `set_account_owner(p_account_ids uuid[], p_owner uuid)` for the V7 Accounts bulk bar: any role, ≤ 200 accounts, owner must be an active user, one audit row per changed account; plus `rule_version 'freshness'` (6 / 12 months, rule 9.5). `account.owner_user_id` is Appendix G | 9.11, 9.5, V7-2 | V7-2 | **applied** (10 Nov 2026, `20261110233000_v7_2_accounts_owner_freshness.sql`; covered by the V7 go-ahead) |
| S-local-43 | **AI text fields (V7-10):** `ai_run.step` / `prompt_version.step` CHECKs gain `signal_summary`, `contact_summary`, `country_summary`, `event_why_go`, `personal_fields` (`account_brief` was there); `ai_switch` step rows for the six text steps; job switch `ai_text`; permission `ai.write` (approver, admin). Cache tables (RLS select `TO authenticated`, no direct writes): `account_brief` (account, `fields` jsonb summary / why_now / what_to_say / playbook / open_questions, `cited_claim_ids`, `input_hash`, ai_run, prompt version, built_at), `contact_summary` (person), `country_summary` (country, cites `country_fact` ids), `event_why_go` (edition, cites `event_presence` / `event_appearance` ids); `signal_summary` (S-local-35) gains `input_hash`, `prompt_version_id`, `text` nullable. `campaign_contact` gains `opening_line`, `why_now`, `personal_status` (proposed / approved), `personal_origin`, cited ids, input hash, ai_run, set_by / set_at; `v_campaign_contact.sending_state` adds `needs_approval` (Ready needs approved lines; TS twin `outreach/rules/sending-state.ts`). RPCs `save_ai_text` (service role or `ai.write`), `save_personal_fields` (service role or `outreach.write`; never overwrites an approved pair), `approve_personal_fields`, `reject_personal_fields` (`outreach.write`), all audited. Reader v4 contact status: `research_answer` CHECK lets an accepted `contact_status` row have no claim; `set_contact_status` marks the AI suggestion accepted by the person (and refuses one that proposes another status); `v_review_queue` leaves `contact_status` rows out | FR-AIC-1..11, 9.13, field contract (secura-intelligence-ui), V7 owner decisions 10 Nov 2026 (`docs/v7-build-plan.md` › AI features in scope) | V7-10 | **applied** 11 Nov 2026 (`20261111170000_s_local_43_ai_text.sql`, `20261111171000_s_local_43_contact_status_answers.sql`); approved under the V7 go-ahead (owner, 10 Nov 2026: "go ahead and build it phase by phase") |
| S-local-44 | **Program members (draft, 11 Nov 2026):** `account_relationship.rel_type` gains `program_member` (from = the force or service, to = the body that runs the national program, e.g. NPCC Drones Programme); a link needs a quoted page (`evidence_claim_id` or source item + quote), added by a person or accepted from an AI suggestion. Docks never pass along it (S-local-30 unchanged). Shown under Related accounts | Owner, 11 Nov 2026 (UK: NPCC and its trial forces) | approved 11 Nov 2026 | 
| S-local-45 | **Stage v2 (11 Nov 2026):** stage only goes up (highest Verified stage since the newest dated Ended; order = stated event date, else publish date, never the saved day; an undated Ended is held for a person); `stage` fact value gains `scope` (`dock` \| `drones`); `v_dfr_account_profile` gains Dock stage and Expansion columns; `account_change.field` gains `dock_stage`; `v_signal` gains `expansion` | Owner, 11 Nov 2026 (stage-wording analysis of 3,632 quotes) | approved 11 Nov 2026 |
| S-local-47 | **Web-search watch per account (draft, 12 Nov 2026, owner decision 20):** `feed` CHECK `(kind = 'account_watch') = (account_id is not null)` becomes "an account watch has an account; only an account watch or a `site` feed may have one"; unique index one `site` feed per account; `create_feed` returns the existing `site` feed for an account as it does for watches | Owner, 12 Nov 2026 (radar: Firecrawl web search per account) | **approved and applied** 17 Nov 2026 with the audit fix plan (owner decision 25; `20261118151000`) |
| S-local-48 | **Precomputed signals and review counts (draft, 12 Nov 2026, performance review):** `v_account_timeline`, `v_signal` and `nav_counts()` read materialized views refreshed by a job (`refresh_read_model()`, job route + after every review action), behind thin views with the same names and the same read check. Overrides schema.md G.8 "no cache or materialized views" for these three reads only | CLAUDE.md "Lists … < 1 s", NFR performance | perf | **applied** (12 Nov 2026, go-ahead in session: "Do this"; migrations `20261112130000_s_local_48_read_model.sql`, `…140000_refresh_backoff`, `…141000_forced_refresh_waits`) |
| S-local-49 | **Precomputed account profile (draft, 12 Nov 2026, performance review):** `v_dfr_account_profile` reads `private.mv_dfr_account_profile`, rebuilt first by `refresh_read_model()`; `refresh_account_profile()` (about 1 s) after a person sets a profile value; grouped reads `account_countries()` and `agency_type_counts(country)` replace two load-everything loops | CLAUDE.md "Lists … < 1 s" | perf | draft, migration written (`20261112150000_s_local_49_profile_read_model.sql`), **not applied**, waiting for approval |
| S-local-51 | **Auto-accept with Undo (draft, 17 Nov 2026, owner decision 23):** `auto_accept_batch`; `accept_batch_id` on `research_answer`, `claim`, `claim_evidence`, `lead`, `employment`, `person_email`, contact status history; `research_answer.status` gains `undone` (never re-proposed); `Auto-accept` app_user (role approver); `undo_accept_batch`, `keep_accept_batch`, `keep_all_for_account`, `begin_accept_batch`; job switches `auto_accept`, `auto_accept_facts`, `auto_accept_contacts`, `auto_accept_names`, `auto_qualify`, `radar`, `ai_extract`; `v_ai_acceptance` gains undo rate | Owner, 17 Nov 2026 ("start the auto accept and undo later so that the MQL is always there") | **applied** 18 Nov 2026 (`20261118100000_s_local_51_auto_accept.sql`, fix `20261118101000_s_local_51_email_prev.sql`; owner approved: "yes") |
| S-local-52 | **Pre-read check + BOAMP connector (18 Nov 2026, owner decision 24):** `v_ai_reader_queue` leaves out pages the pre-read check skipped (`ai_run` reader, status `skipped`, goal `pre-read check`); `rule_version` gains rule `pre_read` (skipNoise, sameTitleDays 14, minTitleChars 24, skipDelivery); `feed.adapter` CHECK gains `boamp` | Owner, 18 Nov 2026 ("go ahead with all of these 5 changes") | **approved and applied** 18 Nov 2026 (owner: "Approve both"; `20261118130000`) |
| S-local-53 | **Images and video (18 Nov 2026, owner decision 24):** `source_item.capture_kind` gains `image`, `video`; `source_item.parent_item_id` (an image has a parent, a stored file and `secura://image/<hash>`; same origin root, tier and primary flag as its page); `add_source_item` v4 (parent); `set_item_origin` moves a page's images with it; `page_media` + `record_page_media` / `set_page_media_status`; private bucket `media`; AI step `vision` (switch row off); `rule_version` `media`; `v_ai_reader_queue` reads videos, never images; images left out of `v_unread_pages` / `v_saved_pages` | Owner, 18 Nov 2026 (images "Full proof, can auto-accept"; video "Transcript + key frames") | **approved and applied** 18 Nov 2026 (owner: "Approve both"; `20261118140000`) |
| S-local-54 | **Reader queue order and retries (17 Nov 2026, owner decision 25):** `v_ai_reader_queue` is newest first, leaves out a page after 3 failed reader runs, and queues a page again when its read has been `running` for over 30 minutes; the worker reads 10 newest + 10 oldest per job | Owner, 17 Nov 2026 (audit fix plan, point 2) | **approved and applied** 17 Nov 2026 (`20261118152000`) |
| S-local-55 | **Lead without email (17 Nov 2026, owner decision 25):** `lead_gate` and `v_lead_board` drop the valid-email check; an email in `v_suppression_effective` (opt-out) still blocks (hint `suppressed_email`). Rule 9.12 v2 | Owner, 17 Nov 2026 ("we dont need email to set someone as champion or decision maker, we can find email later") | **approved and applied** 17 Nov 2026 (`20261118153000`) |
| S-local-56 | **Fit + Intent replaces SCUBA (17 Nov 2026, owner decision 25):** `account_dfr_profile.fit_score` / `intent_score` (0–100), `score` CHECK 0–100 (average), `save_account_score` (audited tier change; person, Auto-accept user or service role); `rule_version 'scoring'` (weights, cut-off 60); `score_weights` / `tier_cutoffs` closed; `save_scuba_suggestion`, `set_scuba_part`, `scuba_recalc` dropped; `scuba_manual` left unused. Rule 9.7 v2 | Owner, 17 Nov 2026 (plan approval; tier rule A chosen after the dry run) | **approved and applied** 17 Nov 2026 (`20261118160000`) |
| S-local-57 | **Coverage indexes (18 Nov 2026, performance only):** `feed_hit (account_hint_id, found_at desc)` and `mention (resolved_account_id)`, partial on not null, so `v_account_coverage` (Research page) stops timing out now that every account is searched | Follow-up to owner decision 25 (no data or behaviour change; flagged to the owner in the session report) | **applied** 18 Nov 2026 (`20261118161000`) |
| S-local-58 | **Partners list (18 Nov 2026, owner):** `partner` (account_id, partner_type, region, website_item_id, crm_link_id), partners from secura.flytbase.com/partners and the Argus sync; `event_presence.role` gains `organiser`; `v_event_partners`; Partners page in the sidebar | Owner, 18 Nov 2026 (partner-led event marketing, Milestone first) | **approved** 18 Nov 2026; applied 18 Nov 2026 (`20261118170000_s_local_58_partners.sql`) |
| S-local-59 | **Second reader reason (18 Nov 2026, owner: "make the second reviewer reliable"):** `research_answer.verifier_reason` (text + CHECK: `wrong_entity`, `not_in_text`, `overstated`, `irrelevant`; null for ok) and `verifier_run_id` (the second reader's `ai_run`, so a verdict knows its prompt version); `set_answer_verdict` gains `p_reason` and `p_run_id` (defaults null, old callers unchanged) | Owner, 18 Nov 2026 (second reader v2 plan) | **approved** 18 Nov 2026, applied to dev (`20261118180000_s_local_59_verifier_reason.sql`) |
| S-local-60 | **Events redesign (18 Nov 2026, manager brief via the owner):** `event_series.segments` (text[] ⊆ dfr, ssp); `event_participation.decision` gains `maybe` (Attending Yes / Maybe / No); `event_edition.venue`, `organiser_email`, `cfs_deadline`, `cfs_url`; RPCs `set_series_segments`, `set_edition_details` (evidence.write), `set_event_attending` (event.plan), all audited; `set_event_participation` accepts `maybe` (signature unchanged) | Owner, 18 Nov 2026 (Events redesign boards V10_*) | **approved** 18 Nov 2026, applied to dev (`20261118190000_s_local_60_events_redesign.sql`) |
| S-local-62 | **Accounts attending, Customer and Open deal (18 Nov 2026, owner):** `v_event_accounts` gains `has_open_deal` (linked to an Argus / FlytForce company row with `crm_status = open_deal`, not gone); columns appended, nothing else changes | Owner, 18 Nov 2026 ("yes do that") | **approved** 18 Nov 2026, applied to dev (`20261118230000_s_local_62_event_accounts_open_deal.sql`) |
| S-local-63 | **Proof on each event appearance, and Pending review for research rows (18 Nov 2026, owner):** `event_appearance` gains `source_item_id` + `words` (the saved page and its exact words that show the person, the event and the role); `add_appearance` takes them and quote-checks; `review_status` (`pending` / `kept` / `undone`) on `event_appearance` and `event_presence` for rows written by research loaders, with `keep_event_rows` / `undo_event_rows`; backfill of the 2,066 existing appearances | Owner, 18 Nov 2026 ("how can I be sure that whatever research u did is proper"; "Write up B") | **applied** 18 Nov 2026 (owner: "1 approved"; `20261118240000_s_local_63_event_proof_review.sql`; backfill dry run only, waiting for the owner) |
| S-local-64 | **MQL gate checks the DJI dock's stage and age (18 Nov 2026, owner, remediation plan Phase 1 item 3):** `rule_version 'lead'` v1 (`dockMaxMonths` 24, `dockStages` pilot/deployed/expanded, `futureIntentPhrases` = the app's stage-word list); `has_future_intent_words(text, text[])`, `lead_dock_problem(claim)`; `lead_gate` refuses a planned, not-live or old dock (hints `dji_dock_not_live`, `dji_dock_too_old`); `v_lead_board.missing` gains the same keys; key `scuba_tier` renamed `tier` | Owner, 18 Nov 2026 (pre-approved with the Phase 1 plan) | **applied** to dev (`20261119020000_s_local_64_lead_dock_age.sql`) |
| S-local-65 | **Nightly data checks (18 Nov 2026, owner, remediation plan Phase 2 item 1):** table `data_check` (key, pipeline step, sql/ts, last run, row count, sample ≤ 50 rows `{kind, id, account_id, label, detail}`, error, rule version; 20 seeded rows; RLS read `evidence.write`, no anon); `rule_version 'data_checks'` v1 (sample size, similarity floor, join gap, stuck-run hours, drone CPV, overdue factor, never-run days, tender form-label patterns); RPCs `run_data_check(key, params)` (16 SQL checks, one call each) and `record_data_check(key, count, sample, error)` (4 checks computed in TS where the word list or rule lives only in TS), service role or `collector.manage`, audited; job switch `data_checks` | Owner, 18 Nov 2026 (pre-approved with the Phase 2 plan) | **applied** to dev (`20261119010000_s_local_65_data_checks.sql`, `20261119011000_s_local_65_duplicate_by_month.sql`) |
| S-local-66 | **Schedules for the jobs that never ran; switches that really stop (18 Nov 2026, owner, remediation plan Phase 2):** `rule_version 'radar'` v5 = v4 + `jobCadenceHours` (detectChanges 24, aiText 6, aiQuality 24, aiDrift 720); `job_switch` rows `account_scoring` and `radar_upkeep` (on) so `set_job_switch` can stop them. No table or RPC change | Owner, 18 Nov 2026 (pre-approved with the Phase 2 plan) | **applied** to dev (`20261119030000_s_local_66_job_schedules.sql`) |
| S-local-67 | **Rule 9.4 v3: when a proof joins a fact; one group per AI fact (19 Nov 2026, remediation plan Phase 3 item 1):** `rule_version 'claim_key'` v1 (`undatedJoinMonths` 12; rule name added to `rule_version_rule_check`); RPC `rekey_ai_answer_groups(p_dry default true)` (service role or `collector.manage`, audited per row, internal body `rekey_ai_answer_groups_run` not callable by clients) gives open AI suggestions that shared a group key by accident their own key; run once in the migration (6,942 open rows: 4,935 ungrouped `ai:<run>:row`, 2,007 in 595 keys shared across accounts). No table change; no fact changed | Owner, 18 Nov 2026 (pre-approved with the Phase 3 plan) | **applied** to dev (`20261119040000_s_local_67_fact_join_rules.sql`) |
| S-local-69 | **Disqualify an account that is not an MQL (18 Nov 2026, owner):** `lead.champion_id`, `first_signal_claim_id`, `qualified_by_user_id` nullable for a disqualified row only (CHECK); `lead.disqualify_undone_at` / `_by` / `disqualify_undo_note`; RPCs `disqualify_account(account, reason, note)` (closes the open MQL, else records a disqualified row with no MQL) and `undo_disqualify(lead, note)` (`lead.qualify`, people only, audited); `qualify_lead` refuses the Auto-accept user while a disqualification is in force (hint `disqualified`); `v_lead_board` ignores undone disqualifications | Owner, 18 Nov 2026 ("disqualify must also work on an account that is not an MQL"; pre-approved) | **applied** to dev (`20261119060000_s_local_69_disqualify_account.sql`) |
| S-local-50 | **Researcher RAG index, skills, auto-approve (12 Nov 2026, owner decision 22):** `vector` extension; `search_chunk` (derived text chunks + tsvector + `vector(1024)`, CRM pages never) with `search_chunk_replace(_many)` / `search_chunk_set_embeddings` / `search_index_set_cursor` (service role) and `search_chunks()` (hybrid RRF, runs as the caller); `search_index_state`; `agent_skill` + `save_agent_skill` / `set_agent_skill_status` (audited, one live per name); `chat_thread.auto_approve_radar` + `set_thread_auto_approve` (owner only, audited); job switch `search_index`; `rule_version 'search'` | Owner, 12 Nov 2026 ("RAG over the database… system prompts, skill files… limited to the radars' sources") | **applied** (12 Nov 2026; `20261112160000`, `…161000`, `…162000`, `…163000`; applied one by one so the unapproved S-local-49 stays unapplied) |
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

### S-local-44 — Program members (a force taking part in a national program)

- **Status:** approved by the owner 11 Nov 2026 ("approve S-local-44").
- **Need:** the National Police Chiefs' Council (NPCC) is not a parent organisation: it runs the national **NPCC Drones Programme** (Home Office money, leads Supt Taryn Evans and Chris Stagg) whose DFR trials happen *in* independent forces (Norfolk at the University of East Anglia, Hampshire in Southampton, West Midlands in Coventry, Kent at Gravesend, the Met in central London; "six forces now using DFR, another eight in the pipeline"). Today the app has only `parent_account_id` (ownership; docks never pass along it, S-local-30) and `account_relationship` types for vendors (`integrator_for`, `dsp_for`, `uses_vendor`, `partner_case_study`, resellers). Nothing records that a force is in a program, so (a) the program's reach is invisible (one program lead touches 14 forces), and (b) trial facts get filed on the NPCC instead of the force (the Norwich DJI Dock 2 was proposed on the NPCC; moved by hand to Norfolk Constabulary on 11 Nov 2026).
- **Change:**
  - `account_relationship.rel_type` CHECK gains `program_member`: `from_account_id` = the participating force or service, `to_account_id` = the account that runs the program (NPCC). `since` / `until` from the page's own words only (S-local-12 rule), else empty.
  - Proof: the link stores `evidence_claim_id` → a `membership` claim on the force (claim type exists: `membership`, value `summary` = the program name as written), with its quote and page, so it carries the usual evidence label (Verified / Likely / Single weak source).
  - RPC `add_program_member(p_member uuid, p_program_account uuid, p_claim_id uuid)`: `authorize('account.write')`, checks both accounts are active and in the same country or the program account is national, idempotent on (from, to, rel_type), audited. `end_program_member(p_id, p_until, p_reason)` for a force that leaves. No deletes.
  - AI: the reader may propose a `membership` fact ("Norfolk Constabulary was chosen by the NPCC to lead a trial of DFR"); a person accepts it, then the link is offered on the Review page ("Add as program member"). The AI links nothing.
- **Never:** a dock, stage or money fact passes along a program link. A force's dock still needs its own page (rule 9.12 and S-local-30). A program link never adds SCUBA points or makes a lead.
- **Screen words:** Related accounts (Salesforce / HubSpot "Related accounts" list on the account record); the relation shown as "Program member" / "Program" (Salesforce Nonprofit Cloud Program Management: Program, Program Engagement). On the NPCC account: a "Program members" list with each force, its stage and its own dock evidence; on a force: "Program: NPCC Drones Programme" with the proof line.
- **RLS / RPC impact:** no new table; the CHECK change and two RPCs, with role-refusal and anon tests.
- **Rule parity impact:** none (no derived value reads the link). Markets counts are unchanged.
- **Migration / backfill:** additive CHECK change. Backfill by hand from accepted facts: Norfolk, Hampshire and Isle of Wight, Thames Valley, West Midlands, Kent, Metropolitan Police (pages `0473df3e`, `2c0e754f`, `f5fb91c4`, `80a16b9c`), each only with a quote naming the force and the NPCC trial or program.


- **Built 11 Nov 2026:** migrations `20261111210000_s_local_44_program_members.sql` (RPCs) and `20261111211000_s_local_44_rel_type_fix.sql` (the CHECK list set explicitly: the first migration's regex found no values once Postgres stored the list as one array literal, so it changed nothing). Changes from the draft:
  - Proof is an **Initiative** fact on the force (`initiative`, value `title` = the program words as the page writes them), not `membership`, which is a person fact.
  - Permission `record.merge` (approver/admin, like the parent picker); `account.write` does not exist. Audit field `program_member` on both accounts, `end_program_member` on the member.
  - A fact with no supporting page is refused (`no_proof`).
  - Screen: Related accounts shows "Program: <account>" with the proof fact and its evidence label, plus Add program / End for approvers. The program account gets a "Program members" list (each member's own stage and dock facts).
  - Not built: the "Add as program member" offer on the Review page after accepting an Initiative fact (the manual form covers it). DB test `tests/db/s-local-44-program-members.test.ts`.
- **Backfill (11 Nov 2026, as p3-test-approver):** Norfolk Constabulary, Hampshire Constabulary and Thames Valley Police (NPCC press release `0473df3e`, Primary → Verified), Cheshire Constabulary (London Assembly answer `80a16b9c`, weak → Single weak source). Left for the owner: West Midlands Police (the release says only "in planning"), Kent Police and the Met (pages name the places Gravesend and central London, not the forces).

### S-local-45 — Stage v2: only goes up, Dock stage and Drone stage, Expansion

- **Status:** approved by the owner 11 Nov 2026 ("yes to all three", plus four answers in the plan session).
- **Need:** the stage-wording analysis (3,632 stage quotes, `docs/research/logs/stage-v2-2026-11-11/`) showed (a) later plans for more ("plans to build 14 more") kept being filed as a lower stage, (b) the column called "Dock stage" was really the stage of any drone use, (c) facts were ordered by a date that could be the day we saved the page.
- **Rule 9.3 v2 (replaces "never below live", migration 20261111200000):**
  - Order key = the date the words state, else the page's publish date. A fact with only the saved day has no order key.
  - `lastEnded` = the newest Ended with an order key. An Ended with no order key ends nothing; it is listed for a person ("Ended, date to check").
  - Candidates = non-Ended facts with an order key after `lastEnded` (by month; same month: Ended wins). With no `lastEnded`, facts with no order key count too (only the highest matters).
  - Stage = the highest ladder value among candidates (Expanded > Deployed > Procurement > Pilot > Intent); anchor = the newest fact at that stage. No candidates and a `lastEnded` → Ended.
  - **Expansion:** when the stage is Deployed or Expanded, the highest lower fact dated after the earliest fact at the current stage (newest on a tie) is shown as "Expansion: <stage>". It never changes the stage.
- **Scope:** `claim.value.scope` on `stage` facts: `dock` (the dock / drone-in-a-box / DFR programme) or `drones` (any drone use; missing = drones). Set by code from the proof quote's words (`stageScopeFromWords`, dock words shared with the word sort), changeable by a person on the fact page (locks). **Dock stage** = the rule over `scope = dock` facts; **Drone stage** = the rule over all stage facts. A dock fact alone does not set Dock stage ("Not known yet").
- **Columns** (added at the end of `v_dfr_account_profile`, `stage` unchanged in name and now the Drone stage): `dock_stage`, `dock_stage_anchor_claim_id`, `dock_stage_event_date`, `expansion_stage`, `expansion_claim_id`, `dock_expansion_stage`, `dock_expansion_claim_id`, `stage_held_ended`.
- **Signals:** `account_change.field` gains `dock_stage`; "stage moved up" signals read `dock_stage`. New `v_signal` type `expansion` from the Dock stage expansion; Priority (rule 9.15) when the account has a Verified DJI dock fact.
- **Where Dock stage is used:** Accounts list column and filter, account key field (with Drone stage beside it), stage rail, Signals and Priority. SCUBA is unchanged.
- **Backfill:** `scripts/dev/backfill-stage-scope.ts` writes `scope` on accepted stage facts from their proof quotes through the audited write path (actor job), skipping facts a person set; dry run first; before/after stage list for the owner.
- **Parity:** `claims/rules/stage.ts` ↔ the view, tested in `tests/db/s-local-45-stage-v2.test.ts`.

### S-local-46 — Framework buyers (which agencies buy through a framework, and which of them have docks)

- **Status:** draft for owner approval (QA review 11 Nov 2026: "no clear mechanism for knowing if agencies in a framework also have drones").
- **Need:** `framework` (S-local-31/32) holds who can buy only as free text (`who_can_buy`) and the supplier as `framework_holder_account_id`. Nothing links a framework to the agencies that buy through it, so the Procurement tab and the country page cannot say "3 of the agencies on this framework have a Verified DJI dock", and an account page cannot say "can buy through framework X".
- **Change:**
  - New table `framework_member` (owned by `markets`): `id uuid`, `framework_id → framework`, `account_id → account` (the buyer), `basis text CHECK (named_on_page | eligible_by_type)`, `source_item_id` + `quote` (the words that name the buyer or the eligible group), `status text CHECK (proposed | accepted | rejected)` + `reject_reason`, `captured_via (manual | ai_extract | import)`, `since` / `until` from the page's own words only (S-local-12), `created_by`, timestamps. Unique open row per (framework, account).
  - RPCs `propose_framework_member` (`evidence.write`; quote must be on the saved page, checked in the app with `checkQuote` like country facts) and `decide_framework_member` (`country.decide`; rejection needs a reason code). Audited. No deletes; `end_framework_member(p_id, p_until, p_reason)`.
  - `eligible_by_type`: when a framework's words say "all police forces in <country>", a person may add every account of that agency type in that country in one action. The rows are proposed, then accepted in one confirm (the bulk accept is shown first, never automatic).
  - View `v_framework_buyers`: per framework, accepted buyers with `dji_dock_proven`, `dock_stage` and tier from `v_dfr_account_profile`.
- **Never:** a dock, stage or money fact passes along the link (S-local-30). Being on a framework adds no SCUBA points and makes no lead; it only shows how an agency can buy.
- **Screen words:** "Buyers" (procurement: framework agreement buyers / contracting authorities, OCDS `parties.roles = buyer`); the column "Buyers with a Verified DJI dock"; on the account Procurement tab a "Frameworks" list ("Can buy through"). Statuses Pending review / Accepted as elsewhere.
- **RLS / RPC impact:** one table with RLS (`authenticated` read; writes only through the RPCs), anon and role-refusal tests; merge functions re-point `framework_member.account_id` (accounts CLAUDE.md merge rule).
- **Rule parity impact:** none (no derived value reads it). Markets counts unchanged.
- **Migration / backfill:** additive. No automatic backfill: buyers are proposed from framework pages already saved (`scripts/research/framework-mentions.mts` can list candidate names as proposals for review).

### S-local-47 — Web-search watch per account (the radar's web lane)

- **Status:** **approved** 17 Nov 2026 with the audit fix plan (owner decision 25), applied as drafted (`20261118151000`). Drafted 12 Nov 2026. The owner chose "Firecrawl web search per account" as a radar lane from day one (owner decision 20).
- **Need:** the radar runs two watches per account: the news watch (`kind = account_watch`, Google News) and a web-search watch (`kind = site`, lane `agency_site`, Firecrawl: `site:<domain> <drone words>`, `"<name>" <drone word>`, `"<name>" <dock word>`). The P9b CHECK `(kind = 'account_watch') = (account_id is not null)` lets only the news watch carry the account, so a `site` feed cannot say which account it searches for, and its pages lose the account hint.
- **Change:**
  - Replace that CHECK with two: `kind <> 'account_watch' or account_id is not null` (a news watch still needs its account) and `account_id is null or kind in ('account_watch', 'site')` (only these two kinds may name one).
  - `create unique index feed_one_site_watch_per_account on feed (account_id) where kind = 'site'`.
  - `create_feed`: for `p_kind = 'site'` with an account, return the existing one (as for `account_watch`).
  - The S-local-40 CHECK `(level = 'account') = (account_id is not null)` is unchanged; site watches are created with level `account`.
- **Never:** a site watch writes only what every feed writes (`source_item`, `feed_hit` with the account as a hint, its `job_run`). It links nothing; the hint is shown on the page card, never a match.
- **Screen words:** the lane is the existing "Agency site"; the feed name "Web: <account>" next to "Watch: <account>".
- **RLS / RPC impact:** none new; `create_feed` keeps `collector.manage` or the service role. DB test: a site feed with an account is accepted, a second one for the same account returns the first, a `topic` with an account is still refused.
- **Rule parity impact:** none.
- **Merge:** `merge_account` does not touch feeds (checked 12 Nov 2026), so a merged-away account keeps its watches; the radar skips every feed whose account has `merged_into_id` set or a Never block (`radarDueLists`), and the winner keeps its own two watches. No change to the merge function.
- **Migration / backfill:** additive. No backfill; the radar's upkeep (`ensureSiteWatches`) creates the feeds once approved.

### S-local-48 — Precomputed signals and review counts (read model)

- **Status:** **applied** 12 Nov 2026 on the go-ahead in session ("Do this"). Raised by the dashboard performance review; plan `~/.claude/plans/bro-there-are-many-stateful-elephant.md`.
- **As built (differs from the draft below; checked against Supabase and PostgREST docs):**
  - **Where the views live:** the materialized views are in the non-exposed `private` schema (`private.mv_account_timeline`, `private.mv_signal`, `private.mv_nav_counts`). `v_account_timeline` and `v_signal` are `security_invoker` views over them, gated by `authorize('evidence.write') or is_service_role()`. Materialized views can't carry RLS, and this layout trips neither Supabase lint 0016 nor lint 0010.
  - **Logic in one place:** the old views were renamed `v_account_timeline_live` / `v_signal_live`, and the `nav_counts()` body moved to `nav_counts_live()`. **Logic changes edit the `_live` objects**, then run `select public.refresh_read_model(true)`.
  - **Refresh key:** the unique key for `REFRESH … CONCURRENTLY` is a `row_number()` column (`rm_id`), since the timeline has no proven natural key.
  - **Schedule:** pg_cron job `read-model` (every 20 s, `select public.refresh_read_model(false)`). This is the first pg_cron job in the project and is pure SQL; HTTP jobs stay on Railway cron. There is no job route and no app trigger.
  - **When it is due** (no trigger, read from `audit_log`, with the new index `audit_log_at_idx`):
    - a person's change (`actor_source = 'ui'`) and the last build is at least max(30 s, 2 × its duration) old;
    - any other change and at least max(3 min, 4 × the duration);
    - always after 10 min.

    The back-off (`…140000`) came after a burst of DB-test writes kept it rebuilding back to back. Builds took 7–45 s under load, about 5 s when quiet.
  - **Forced refresh:** `refresh_read_model(true)` waits for a running build, then rebuilds (`…141000`). The nightly `detect-changes` job forces one before it reads, and again before `write_notifications`.
  - **Logging and switch:** each build writes a `job_run` row `read_model`, and the kill switch is `job_switch` `read_model`. Cron ticks are in `cron.job_run_details`.
  - **Results (dev, `npm run perf:queries`):**
    - `nav_counts` 13.7 s (timeout) → 0.42 s
    - `v_signal` 1,000 rows 17.7 s (timeout) → 0.57 s
    - Dashboard Priority 7.8 s → 0.46 s
    - account timeline 2.4 s → 0.50 s
    - 11 of 12 reads are under 1 s (was 5 of 12); the one still over is the Accounts list profile page at 1.2 s, outside this change.
  - **Tests:** the DB tests that check logic read the `_live` objects. `tests/db/s-local-48-read-model.test.ts` covers the anon gate, parity of `v_signal` with `v_signal_live` after a refresh, `not_due` and the kill switch.
- **Need:** the Dashboard, Signals and the sidebar time out (Postgres stops a query after about 8 s). Measured 12 Nov as the DB-test approver, and the same with the service role, so RLS is not the cause:
  - `v_signal` first 1,000 rows: over 9.5 s, timeout.
  - `v_account_timeline`: 8.6–13 s for 5,093 rows.
  - `nav_counts()`: 2–13.7 s, and it runs on every page.

  The rows are few. The cost is the stacking. `v_signal` reads `v_account_timeline`, which reads `v_tender_list` → `v_dfr_account_profile`, `v_waiver_list`, `v_stale_records`, `v_event_accounts` and `v_claim_dates`. `v_signal` then reads `v_tender_list`, `v_waiver_list` and `v_dfr_account_profile` again, so one Signals request builds the profile 3+ times. Each piece takes about 1 s on its own, and filters (`origin`, `priority`, `country_code`) are not pushed through the `UNION ALL`. Even `v_account_timeline where origin = 'stale'` takes 3 s. App-side batching (shipped the same day) cut the number of reads but cannot make these views fast.
- **Change:**
  - Keep today's bodies as `v_account_timeline_live` and `v_signal_live` (security invoker, unchanged SQL). They stay the one definition, and the parity test uses them.
  - Add three materialized views. Each gets the unique index that `REFRESH … CONCURRENTLY` needs:
    - `mv_account_timeline`: `select * from v_account_timeline_live`. Unique `(origin, kind, ref_id, account_id)`; index `(account_id, occurred_at desc)`.
    - `mv_signal`: the `v_signal_live` body, with its `facts` and `events` steps reading `mv_account_timeline`, so the timeline is built once. Unique `(signal_key)`; indexes `(country_code, occurred_at desc)` and `(occurred_at desc) where priority`.
    - `mv_nav_counts`: one row, today's `nav_counts()` body plus `refreshed_at`.
  - `revoke all on` the three materialized views `from anon, authenticated`.
  - `v_account_timeline` and `v_signal` become `select m.* from mv_… m where (select public.authorize('evidence.write'))`. That is the same check every source table's read policy uses (P3-6 loop, `register_record_read`), so a reader sees exactly what they see today. Names and columns don't change, so no app query changes.
  - `nav_counts()` returns the `mv_nav_counts` row.
  - `refresh_read_model()`:
    - `security definer`, fixed `search_path`, `set statement_timeout = '120s'`.
    - Takes `job_begin('read_model')` (advisory lock + `job_run` row + switch `read_model`), refreshes the three views in order with `REFRESH MATERIALIZED VIEW CONCURRENTLY`, then calls `job_finish`.
    - If a refresh is already running, it sets a `dirty` flag and returns. The running refresh does one more pass before it finishes, so changes made during a refresh are not lost.
    - Callable by `service_role` and by any active user (`authorize('evidence.write')`). It writes no fact; it only recomputes derived rows.
- **When it refreshes (no pg_cron in this project):**
  1. `POST /api/jobs/read-model` (JOB_SECRET) every 2 minutes: the radar worker on the dev laptop for now, the Railway cron later, like the other job routes.
  2. Server actions that change what a signal or count shows call it in `after()`, once the response is sent. That covers: accept or reject an AI suggestion, a claim or evidence change, triage of a tender or waiver, a bid stage change, match / create / dismiss a name, merge, block or unblock, a contact status change, an event appearance. A person's own change shows within one refresh (about 15–20 s today), and their click is not slowed down.
- **Shown on screen:** the Dashboard line under the title already says when facts and tiers were last updated. It gains the read-model time from `job_run`, using the existing words for that line (no new label).
- **Never:** the read model is derived data only. It is never a fact, never written by a person, and a job never edits a human decision through it (CLAUDE.md "Derived values"). Pending review rows stay Pending review.
- **RLS / RPC impact:**
  - Materialized views can't carry RLS. They are closed to `anon` and `authenticated`, and readable only through the gated views.
  - DB tests: anon reads nothing; an inactive user reads nothing; an approver reads the same `signal_key` set from `v_signal` as from `v_signal_live` after a refresh.
- **Rule parity impact:** none. The rule 9.15 columns are computed by the same SQL. The existing parity test (`tests/db/s-local-35-36-signals.test.ts`) runs against `v_signal_live`, plus a new check that `v_signal` equals it after a refresh.
- **Edge cases:**
  - Merge or block between two refreshes: the old row shows until the next refresh, which the merge/block action triggers.
  - A failed refresh keeps the last good rows and logs `job_run` failed. Pages stay up.
  - A changed view body (a new rule) ships with the same migration change to the `_live` view and a forced refresh in that migration.
  - The `refresh_read_model` timeout (120 s) is far above today's ~15–20 s build.
- **Not included:** `v_dfr_account_profile`, `v_tender_list`, `v_unread_pages` and `v_resolve_queue` stay live views. Their own pages need them right after an edit (a hand-set SCUBA part, a triage click), and each is 1–2.5 s. If they stay over 1 s once the database is no longer contended, they get their own entry.
- **Migration / backfill:** one forward-only migration. It renames the bodies to `_live`, creates and fills the three materialized views (first refresh inside the migration), and replaces the views and `nav_counts()`. It also adds the switch row, regenerates `src/shared/db/types.ts`, and adds `npm run perf:queries` (`scripts/dev/time-queries.mts`) to the exit gate.

### S-local-49 — Precomputed account profile

- **Status:** draft for approval (12 Nov 2026). The migration is written (`supabase/migrations/20261112150000_s_local_49_profile_read_model.sql`) and **not applied**.
- **Need:** the Accounts list is already paged (100 rows) but still times out. Sorting and counting a page builds `v_dfr_account_profile` for all ~12,600 accounts (1–1.6 s on a quiet database, past the 8 s timeout under load). Since S-local-48, every remaining timeout in the dev log comes from it or from loops that read every row: Accounts, DFR profile, countries, lead states.
- **Change (same pattern as S-local-48):**
  - **Logic in one place:** rename the view to `v_dfr_account_profile_live`. Views built on it (`v_tender_list`, `v_waiver_list`, `v_stale_records`, `v_signal_live`) keep reading it live, since dependencies follow the view's id.
  - **The copy:** `private.mv_dfr_account_profile` (`select * from …_live`), unique on `account_id` (checked: 12,579 rows, 12,579 distinct, no nulls), with indexes on tier, country, parent, name and created_at.
  - **The old name:** a gated `security_invoker` view `v_dfr_account_profile` with every column in the old order. Same check as S-local-48: `authorize('evidence.write')` or the service role.
  - **`refresh_read_model()`** rebuilds the profile first.
  - **`refresh_account_profile()`** rebuilds only the profile, in about 1 s. It is called synchronously at the end of the actions where a person sets a profile value: SCUBA part, owner, agency type, confidence override, accept or reject suggestions. "A person always wins" therefore shows on the next screen; everything else follows the cron.
  - **`account_countries()`:** distinct live countries for the Scope menu, replacing 13 sequential pages of `account`.
  - **`agency_type_counts(country)`:** a grouped count for Markets, replacing paging every profile row of the country.
- **SQL functions that read the profile** (checked in the database): `account_overview` and `accounts_by_ids` (reads for pages), and `detect_account_changes` (nightly job, which forces a refresh first). None enforces a business rule. `lead_gate` / `qualify_lead` do not read it, so rule 9.12's database check stays live.
- **Freshness:** a profile value changed by a job or an accepted fact shows within one refresh (30–60 s); a hand-set value shows at once. The account's `open_answers` count follows the cron, unless the action refreshes the profile.
- **RLS / RPC impact:** same as S-local-48. The copy is in the non-exposed `private` schema and anon is refused. DB tests that check logic read `v_dfr_account_profile_live`.
- **Rule parity impact:** none. Same SQL.

### S-local-50 — Researcher RAG index, skills, auto-approve (owner decision 22)

- **Status:** applied on dev, 12 Nov 2026, approved with the plan "Researcher agent v2". Migrations `20261112160000_s_local_50_search_skills.sql`, `20261112161000_s_local_50_index_cursor.sql`, `20261112162000_s_local_50_replace_many.sql`, `20261112163000_s_local_50_vector_text.sql`. Applied with `supabase db query -f` + `migration repair`, not `db push`, because S-local-49 (`20261112150000`) is still waiting for approval. **When S-local-49 is pushed later, use `supabase db push --include-all`** (a newer migration is already applied).
- **Need:** the Researcher had no search over page text (only `ilike` on names) and no way to answer from what the radar saved.
- **Change:**
  - `create extension vector` (schema `extensions`).
  - `search_chunk`: `entity_kind` (page, claim, account, person, event, tender, country_fact, kundli, suggestion), `entity_id`, `chunk_no`, `account_id`, `country`, `language`, `title`, `text`, generated `tsv` (`simple` config on `f_unaccent(lower(title + text))`), `embedding vector(1024)`, `embed_model`, `content_hash`, `status` (the evidence word, the page tier, or `pending_review`), `published_on`, `source_item_id`. GIN on `tsv`, HNSW (cosine) on `embedding`, unique (`entity_kind`, `entity_id`, `chunk_no`).
  - Writes only through service-role RPCs: `search_chunk_replace`, `search_chunk_replace_many` (one round trip per batch), `search_chunk_set_embeddings`, `search_index_set_cursor`. `search_index_state` keeps each kind's cursor.
  - `search_chunks(p_query, p_embedding, p_filters, p_k, weights, p_rrf_k)`: full-text and vector candidates fused by reciprocal rank (Supabase hybrid-search pattern), `security invoker`, so RLS applies. Filters: country, account, kinds, statuses.
  - `agent_skill` (`name` kebab-case, `version`, `description`, `body_md` ≤ 40,000 characters, `status` draft / live / retired, `origin` seed / created / installed / manual, `source_url`, `created_by`), with a unique live version per name. `save_agent_skill` (new version; live retires the old one) and `set_agent_skill_status`, both audited.
  - `chat_thread.auto_approve_radar boolean default false` and `set_thread_auto_approve` (only the thread's owner; audited).
  - `job_switch 'search_index'`; `rule_version 'search'` (rrfK 50, weights 1/1, k 10, embedModel bge-m3, 1024 dimensions, chunk 3,200 characters, overlap 400).
- **Never:** a chunk is derived data, never a fact or proof; CRM pages are never indexed; rejected facts and decided suggestions are removed from the index; skills cannot add tools or change approvals; auto-approve never covers record changes.
- **RLS / RPC impact:** `search_chunk`, `search_index_state` and `agent_skill` are readable by active users (`authorize('evidence.write')`), closed to anon, and written only through the RPCs. DB test `tests/db/s-local-50-search-skills.test.ts`.
- **Edge cases:**
  - An embedder outage stores chunks without vectors (keyword search still finds them); `npm run index -- --embed-pending` fills them.
  - Changing the embedding model means a full re-index (`--full`), never mixed vectors (each chunk records `embed_model`).
  - The first fix (`…163000`): the indexer sends vectors as text, which the first `search_chunk_replace` ignored, so existing rows were cleared for re-embedding.


### S-local-51 — Auto-accept with Undo (owner decision 23)

- **Status:** **applied on dev 18 Nov 2026**: `20261118100000_s_local_51_auto_accept.sql` and the fix `20261118101000_s_local_51_email_prev.sql` (applied with `supabase db query -f` in one transaction + `migration repair`, not `db push`, because S-local-49 `20261112150000` is still unapplied; use `db push --include-all` when it is). Approved 18 Nov 2026 (owner: "yes", after the V8 redesign report). Plan: `~/.claude/plans/fluttering-cooking-codd.md` (part C).
- **As built (differences from the text below):**
  - **Batch id transport:** a transaction-local `set_config` does not survive between PostgREST calls, so the job sends the batch id in the request header `x-accept-batch` (PostgREST's `request.headers`); `app.accept_batch` still works inside SQL. `current_accept_batch()` returns it only when the batch is `pending` and was opened by the signed-in user, so a person cannot tag rows (DB-tested).
  - **No RPC body was copied to add the column:** BEFORE triggers on `research_answer` (status → accepted/edited), `claim`, `claim_evidence`, `lead`, `person_email` (insert, status change), `employment` (insert, `last_verified_at` change) and `champion` (contact status) set `accept_batch_id` from `current_accept_batch()`; a person's later write sets it back to null (a person always wins). `write_audit()` (same signature) stamps `audit_log.accept_batch_id` and writes `actor_source = 'job'` for batch writes. Re-created functions: `write_audit`, `propose_answer` (`undone` like `rejected`), `set_job_switch` (also callable by the service role, audited `job`, for the undo-rate pause), `nav_counts`.
  - **"Contact status history row":** no such table exists. `champion.contact_status_accept_batch_id` carries the batch that set the status last; the previous status (with origin, answer, set by/at, proof fact) is kept in `audit_log` (field `contact_status_prev`). Same pattern for job checks (`verification_prev`) and email statuses (`status_prev`, the fix migration).
  - **Per-item Keep / Undo:** `auto_accept_item_review(batch_id, kind, ref_id, review_state kept|undone, reviewed_by/at, reason)` and view `v_auto_accept_item` (one row per item: `fact` = claim, `contact_status` = champion, `email` = person_email, `employment`, `name` = mention, `lead`; built from the tagged rows and audit rows; owner-run, filtered to `authorize('evidence.write')`). Item RPCs are `undo_accept_item(p_batch_id, p_kind, p_ref_id, p_reason)` and `keep_accept_item(p_batch_id, p_kind, p_ref_id)` (not `undo_accept_item(p_answer_id, …)`: emails, job checks, names and MQLs have no answer id). A batch becomes `undone` when no item is pending and at least one was undone, else `kept`. `finish_accept_batch(p_batch_id)` (Auto-accept user only) stores the item count; batches with 0 items are left out of counts and lists.
  - **Undo details:** removing the batch's evidence (remove_evidence logic) and archiving a fact left with no proof; an MQL is closed with `disqualify_reason = 'undone'` (CHECK gains `undone`; undoing a batch with an MQL needs `lead.qualify`, so a member gets 42501); undoing a fact, contact status, email or job check also closes the batch's MQL; a name link is undone only when no suggestion moved with it was accepted by a person or kept (`hint name_in_use`; batch Undo then keeps that item), the mention returns to its earlier resolution and the moved suggestions return under the name. An email the batch added is set to `risky` (no hard delete); a job the batch added is ended.
  - **Names:** the job calls `link_mention(…, p_add_alias => false)`, so an undone link leaves no alias behind.
  - **Members have `proposal.review`** (all three roles do), so "members without proposal.review are refused" is tested as: anon refused; a member refused for a batch holding an MQL (needs `lead.qualify`); a member cannot open a batch; a member's header with a batch id does not tag.
  - **Emails:** no reader step proposes emails today (no `research_answer` email rows), so the job does not accept emails; Undo still restores any email the batch tagged.
  - **Not undone:** `set_stage_scope` on an existing fact that only got new proof (the scope follows its proof words) and `save_scuba_suggestion` (recomputed from the facts that remain).
  - `auto_accept` is on, `auto_accept_contacts` off, the others on (`radar`, `ai_extract` rows added). Auto-accept user: `auto-accept@flytbase.com`, created by `scripts/dev/create-auto-accept-user.ts` (password `AUTO_ACCEPT_PASSWORD`, server env only).
- **Need:** the owner wants MQLs to appear without waiting for review, and to keep or undo what was added automatically from each account instead of the Review queue. Today `authorize()` refuses a job with no user, `decide_answer` refuses a decided row, and nothing ties together the rows one accept creates, so an accept cannot be undone.
- **Change:**
  - **Actor:** one `app_user` named `Auto-accept` (role `approver`, active) with a matching auth user. The job signs in as it and calls the existing RPCs (`create_claim`, `add_evidence`, `decide_answer`, `set_contact_status`, `add_person_email`, `verify_employment`, `link_mention`, `qualify_lead`). `authorize()`, RLS and `write_audit` are unchanged; `audit_log.actor_source = 'job'`.
  - `auto_accept_batch`: `id`, `account_id`, `run_ref` (the `job_run` id), `created_at`, `review_state` (`pending` / `kept` / `undone`, CHECK), `reviewed_by`, `reviewed_at`, `undo_reason`, `items` (count). One batch per account per run.
  - `accept_batch_id uuid null references auto_accept_batch` on `research_answer`, `claim`, `claim_evidence`, `lead`, `employment`, `person_email` and the contact status history row. Set from a session setting (`set_config('app.accept_batch', …, true)`) read by the existing write RPCs, so their signatures do not change.
  - `begin_accept_batch(p_account_id, p_run_ref)` → batch id; only the `Auto-accept` user may call it.
  - `research_answer.status` CHECK gains `undone`; `propose_answer` treats `undone` like `rejected`.
  - `undo_accept_batch(p_batch_id, p_reason)` (requires `proposal.review`, one transaction): removes `claim_evidence` rows of the batch from claims the batch did not create; archives claims the batch created (`update_claim_triage` logic, never a hard delete); restores the previous contact status from `audit_log.old_value`; ends employment checks and email statuses the batch set; closes the batch's lead with reason `undone` (`disqualify_lead` logic); sets the batch's answers to `undone`; unlinks names the batch linked (`unlink_mention` logic) when nothing else was accepted under them; marks the batch `undone`. Every step writes `audit_log`.
  - `undo_accept_item(p_answer_id, p_reason)`: the same for one item of a batch.
  - `keep_accept_batch(p_batch_id)` and `keep_all_for_account(p_account_id)` (require `proposal.review`): set `kept`, audited.
  - `job_switch` rows: `auto_accept` (master), `auto_accept_facts`, `auto_accept_contacts`, `auto_accept_names`, `auto_qualify`, plus `radar` and `ai_extract` (missing today). `auto_accept_contacts` starts **off** until reader v4 passes the gate.
  - `v_ai_acceptance` gains `undone` and `kept` counts; `rule_version 'ai_budget'` v5 adds `pauseAboveUndoRate` 0.30.
  - `nav_counts()` gains `accounts_pending_auto` (accounts with a pending batch).
- **Never:** the job never creates an account or a person, never marks a brief Ready, never sends anything, and never re-decides a name a person linked, created or dismissed.
- **RLS / RPC impact:** `auto_accept_batch` readable by active users (`authorize('evidence.write')`), closed to anon, written only through the RPCs. DB test `tests/db/s-local-51-auto-accept.test.ts`: accept then undo restores claim, evidence, contact status, email, employment and lead exactly; undone answers are not re-proposed; switches stop the job; anon and members without `proposal.review` are refused.
- **Edge cases:**
  - A person accepted more evidence on a fact the batch created → Undo removes only the batch's evidence and keeps the fact (it is no longer the batch's alone).
  - A person changed the contact status after the batch → Undo leaves the person's value (a person always wins).
  - The MQL already moved to Contacted → Undo asks for confirmation in the page and records the reason.
  - Two batches touched the same fact → each Undo removes only its own rows.

### S-local-52 — Pre-read check and BOAMP connector (owner decision 24)

**Why.** On 18 Nov 2026 the AI reader queue held 9,279 pages, 4,957 of them word-sort noise. In the previous 14 days the reader read 1,491 noise pages, and 1,085 saved pages repeated a headline already saved. Dock Radar 2.0 skips these before paying for a read (owner: copy it).

**What.**
- `v_ai_reader_queue` keeps its columns and leaves out a page with a reader `ai_run` of status `skipped` and goal `pre-read check`. Other skipped runs still come back.
- Rule name `pre_read` is added (the same `rule_version_rule_check` pattern as S-local-50), with version 1 params `{skipNoise: true, sameTitleDays: 14, minTitleChars: 24, skipDelivery: true}`. Without the row the worker does no check.
- `feed.adapter` CHECK gains `boamp` (France BOAMP open data). ENAC / ILT / CASA permit lists use the existing `list_page`, AusTender is OCDS config, and DJI Case Planet is a `feed_url` feed: none of these needs a schema change.

**Never.** A skipped page is not hidden or deleted. It stays in Unread and Read with AI still reads it (manual twin, FR-AIC-1).

**Code.** `extraction/rules/pre-read.ts` (+ test) and `extraction/server/worker.ts`. After apply, add `boamp` to `REGISTER_ADAPTERS` / `BUILT_ADAPTERS` (`tenders/rules/vocab.ts`) and its connector name.

**Migration** `20261118130000_s_local_52_pre_read_boamp.sql`.

### S-local-53 — Images and video (owner decision 24)

**Why.** Owner, 18 Nov 2026: "we need image and video reading also for our radars". An image counts as full proof and can be auto-accepted. For video, the radar reads the transcript plus key frames.

**What.**
- `capture_kind` gains `image` and `video`, and `source_item` gains `parent_item_id`. CHECK: an image has a parent, a stored file and the address `secura://image/<hash>`.
- `add_source_item` v4 takes the parent. An image gets its parent's origin root, tier and primary-publisher flag, so it is never a second origin under rule 9.1. A video is its own origin (its own publication) and passes the website block check.
- `set_item_origin` moves a page's images with the page.
- The `page_media` table (read with `evidence.write`, nothing for anon) and the security-definer, audited RPCs `record_page_media` / `set_page_media_status`.
- A private bucket `media`, with the same policies as `snapshots`.
- Step `vision` in the `ai_run` / `prompt_version` CHECKs. Its `ai_switch` row is created **off**.
- `rule_version 'media'` (per-page limits).
- `v_ai_reader_queue` reads videos and never images (keeping S-local-52's exclusion). Images are left out of `v_unread_pages` and `v_saved_pages`.

**Rules.**
- An image may prove only a dock's vendor and model (and software seen on a screen): never a stage, count or date.
- Its words are the description built from the vision answer, which names a dock only when the model identified one ("a drone dock (maker not visible)" otherwise) and never contains an address.
- Video files and frames are deleted after reading.
- The reader uses images only from reader prompt v5, which goes live through the eval gate like every prompt.

**Code.** evidence `rules/media*.ts`, `rules/video-text.ts`, `server/media/*`; extraction `rules/vision.ts`, `rules/image-answers.ts`, `server/media-step.ts`, `server/page-images.ts`, `prompts/vision/v1.md`, `prompts/reader/v5.md`. After apply, run `npm run db:types`, then remove the narrow casts in `evidence/server/media/pending-schema.ts` and `extraction/server/page-images.ts`, and add `vision` to `AI_RUN_STEPS` with its feature words.

**Migration** `20261118140000_s_local_53_media.sql`.



### S-local-54 — Reader queue order and retries (owner decision 25)

- **Status:** approved 17 Nov 2026 (audit fix plan `~/.claude/plans/magical-painting-toast.md`, point 2).
- **Need:** the queue was oldest first, so new radar finds waited behind a 9,214-page backlog; a page whose read failed came back in every job without limit; a read stuck at `running` hid its page forever.
- **Change:** `v_ai_reader_queue` (no new columns): order `fetched_at desc`; leave out pages with 3 or more `failed` reader runs (still readable by Read with AI); a `running` run older than 30 minutes no longer hides the page. `extraction/server/worker.ts` reads half the job newest first, half oldest first.
- **RLS / RPC impact:** none (security_invoker view, unchanged grants).

### S-local-55 — Lead without email (owner decision 25)

- **Status:** approved 17 Nov 2026 (audit fix plan, point 8).
- **Need:** `lead_gate` required a `person_email` with status `valid`; nothing in the app writes one automatically, so no account could become an MQL (0 emails in dev, 17 Nov 2026).
- **Change:** `lead_gate` and `v_lead_board` drop the valid-email condition. An email that has opted out (`v_suppression_effective.email`) still blocks (`lead_gate` hint `suppressed_email`). Every other 9.12 check is unchanged. TS twin: `leads/rules/approachable.ts` (`email_opted_out`).
- **Never:** sending still needs an email; nothing is sent today (decision 18).
- **RLS / RPC impact:** none new. DB test `tests/db/p7-leads-briefs.test.ts` (no valid email still qualifies).


### S-local-56 — Fit + Intent replaces SCUBA (owner decision 25)

- **Status:** approved 17 Nov 2026 (audit fix plan); tier rule A (Tier 2 = Fit or Intent at the cut-off) chosen by the owner after the dry run (11 Tier 1, 2,896 Tier 2, 9,615 Tier 3 on 12,522 accounts).
- **Need:** 96% of accounts were never scored (nothing scored in bulk); SCUBA needed a size no account has and is a sales score; the owner wants a marketing score.
- **Change:** see the table row. TS rule `accounts/rules/fit-intent.ts` (table tests); server `accounts/server/scoring.ts`; the radar's daily `scoring` lane re-scores every account.
- **RLS / RPC impact:** `save_account_score` checks `evidence.write` unless service role; audited. DB test `tests/db/s-local-56-fit-intent.test.ts`. Tests that need a Tier 1 agency use `setScore` (helpers).
- **Kept for now:** `fit_override` (Tier set by hand, read by the view) and the `scuba_tier` key in `lead_gate` hints / `v_lead_board.missing` (screen words say "Tier 1 or 2").


### S-local-58: Partners list and partner event presence (owner, 18 Nov 2026)

- **Status:** approved by the owner 18 Nov 2026 ("okay to organisers", "also use the partner list from the secura website", "yes ok go ahead").
- **Need:** partner-led event marketing: "for all the events we are finding we also have to find if our partners are also there", "where do our partners go", Milestone first (joint marketing). The owner asked for a **Partners** list with its own page in the sidebar.
- **Where partners come from (both):**
  1. The public partner list at https://secura.flytbase.com/partners, saved as a `source_item` (the proof of each partnership).
  2. Argus (the CRM), read-only, through the existing nightly CRM sync (`crm_link`, decision 8): records Argus marks as partners are matched to or created as partner accounts, and the Partners page shows the Argus fields we already sync. Owner, 18 Nov 2026: "we need partner data from argus".
- **Change:**
  - A partner is an `account` (kind `vendor`, `si`, `dsp` or `other`) plus one row in a new table `partner`: `account_id` (unique), `partner_type` (text + CHECK: `technology`, `reseller`, `integrator`, `distributor`, `other`), `region`, `website_item_id` (the saved partners-page item, nullable), `crm_link_id` (nullable), `notes`, `created_by`, timestamps; at least one of `website_item_id`, `crm_link_id`. Audited.
  - Partner accounts are created with `create_account()` from the saved partners page or the CRM sync (mentions before records). They are never agencies: no leads, no Fit + Intent score, left out of the account lists by default.
  - `event_presence.role` gains `organiser` (only this one; the owner agreed 18 Nov 2026). Today: exhibitor, presenter, delegation, sponsor.
  - A view `v_event_partners` (edition, partner account, role, people from `event_appearance` employed at the partner) and a partners count on `v_event_reach`.
  - A **Partners** page (`/partners`, sidebar under Accounts): list (name, type, region, source, events count, next event) and a partner page (events attended with role and people, and our accounts at the same edition). The Events edition page gets a Partners section. Screen words: Partners, Partner, Exhibitors, Sponsors, Speakers, Organiser.
- **Never:** Argus data never goes into an AI prompt (decision 8). The research agents use public pages only as event evidence. Partners are never leads (decision 2).
- **RLS / RPC impact:** RLS on `partner` like `account` (read: authenticated; write only through `add_partner()` / `update_partner()`, `authorize('accounts.write')`, `write_audit`). The presence RPC accepts `organiser`. DB tests for anon and authenticated.
- **Follow-up, applied 18 Nov 2026** (`20261118200000_s_local_58_event_accounts_no_partners.sql`): `v_event_accounts` leaves out accounts with a `partner` row, so partner people and presences no longer count as our accounts at an edition (`v_event_reach.accounts`, the edition's our-accounts list). Found by the partner research (batch rest).

### S-local-60: Events redesign: DFR / SSP, Attending Maybe, edition details (owner-approved, 18 Nov 2026)

- **Status:** approved by the owner 18 Nov 2026 ("nice this is good go ahead", after the Events boards V10_* in the V8 canvas and the S-local-60 list in chat). Applied to dev.
- **Need:** the manager's Events brief (18 Nov 2026): every events view splits DFR and SSP; each card has Attending Yes / Maybe / No; the event page shows venue, organiser, organiser email and the call for speakers (deadline + link to the event's own page).
- **Change:**
  - `event_series.segments text[] not null default '{}'`, CHECK `segments <@ {dfr, ssp}`. A series is the recurring event; DFR = drone first responder (public safety), SSP = security service providers. Set by a person; empty = not set yet.
  - `event_participation.decision` CHECK gains `maybe`. Attending Yes = `go`, Maybe = `maybe`, No = `no_go`, Not set = `undecided`. `set_event_participation` accepts `maybe` (same signature).
  - `event_edition.venue` (≤ 200), `organiser_email` (the organiser's published address, never a private one, NFR-4), `cfs_deadline date`, `cfs_url` (http/https).
  - RPCs: `set_series_segments(series, segments[])` and `set_edition_details(edition, venue, organiser_email, cfs_deadline, cfs_url)` (`evidence.write`, like `set_edition_dates`); `set_event_attending(edition, decision)` (`event.plan`, changes only the decision; No sets kind Not attending, Yes / Maybe clear it). All security definer, fixed search_path, `write_audit`.
- **Never:** no existing RPC signature changes (the research loaders keep working). AI never sets segments or attending.
- **RLS:** unchanged (new columns on tables already under RLS; writes only through the RPCs).

### S-local-59: Second reader reason and run (owner-approved, 18 Nov 2026)

- **Status:** approved by the owner 18 Nov 2026 ("approved"); applied to dev the same day (`20261118180000_s_local_59_verifier_reason.sql`, types regenerated). DB test `tests/db/s-local-59-verifier-reason.test.ts` (7 pass).
- **Need:** second reader v2 (`prompts/verifier/v2.md`, owner-agreed plan 18 Nov 2026) gives each Wrong or Not supported a reason. Auto-accept, the review screen and the gate need to count it, and a verdict must say which prompt version gave it so v2 can recheck what v1 checked.
- **Change:**
  - `research_answer.verifier_reason text` with CHECK in (`wrong_entity`, `not_in_text`, `overstated`, `irrelevant`): the FR-SIG-8 reject reasons the second reader can judge from one page. Not `duplicate` (needs the account's facts; code does it, Part A) and not `outdated` (freshness is rule 9.5, code).
  - `research_answer.verifier_run_id uuid references ai_run(id)`, nullable.
  - `set_answer_verdict(p_answer_id, p_verdict, p_note, p_reason default null, p_run_id default null)`: a reason only with `wrong` / `not_supported` (else 22023); setting a verdict clears an old reason; still only on `proposed` rows; still `evidence.write` unless service role. Old two- and three-argument calls behave as today.
  - No backfill: v1 verdicts keep a null reason and a null run.
- **Never:** the reason is a hint, like the verdict; it never rejects a suggestion, sets confidence or changes a status (FR-SIG-9). A person's reject reason stays in `research_answer.reason`.
- **RLS / RPC impact:** no new table or policy; the columns follow `research_answer`'s RLS. DB test: a reason with ok is refused, a reason is stored with wrong, a new verdict clears the old reason, anon cannot call it.


### S-local-61: Job checks dated by their proof; CRM names matched by an alias key (owner-approved, 18 Nov 2026)

- **Status:** approved by the owner 18 Nov 2026 with the Phase 1 plan (remediation plan, artifact 9ZquEphqb3WJxE7tR6PGLQ; owner chose "page date" and "both" for the Verify job button). Migration `20261118220000_s_local_61_job_check_dates.sql`.
- **Need:** 0 MQLs: none of the 29 contacts' jobs was verified and no screen could verify one; `verify_employment` stamped today even from an old page. CRM suppression was empty and "PZ Westkust" / "Police of Cyprus" did not match their agencies.
- **Change:**
  - `verify_employment(p_employment_id, p_claim_id default null, p_reason default null) returns timestamptz` replaces the two-argument version. With a fact (`person_role` / `appearance`, this person at this job's agency, not archived, sources not disagreeing) the date is the fact's newest supporting page's publish date, else its event date; undated → refused. Without a fact the date is today and a person must give a note (where they checked); the service role and the Auto-accept user need no note. `last_verified_at` never moves backwards. Audited with the reason and the page.
  - `job_check_date(claim)`, internal `stamp_job_check(...)` and `verify_job_from_proof(champion)`; trigger `champion_job_from_proof` (after insert / contact_status change to Champion or Decision maker) checks the contact's job from `contact_has_proof`. Back-fill for every current contact.
  - `rule_version 'crm_match'` v1 (abbreviations, stop words), `crm_name_key(text, jsonb)` (twin of `crm/rules/name-key.ts`), `crm_match_params()`, `match_crm_links` v4: step 2b links on exactly one same-key alias in the same country (or no country), audit reason "alias key match"; returns `keyed`.
- **Never:** no job check is dated later than its proof; no automatic link below a unique key match; the CRM stays read-only.
- **RLS / RPC impact:** no new table or policy. `verify_employment` keeps `evidence.write`. DB test `tests/db/s-local-61-job-checks.test.ts`.

### S-local-62: Accounts attending shows Customer and Open deal (owner-approved, 18 Nov 2026)

- **Status:** approved by the owner 18 Nov 2026 ("yes do that", after the proposal in chat). Applied to dev.
- **Why:** the edition page said "Our accounts attending" but listed every account in the app at the event, and an open deal in FlytForce or Argus was not shown at all.
- **Change:** `v_event_accounts.has_open_deal` = exists a `crm_link` for the account with `kind <> 'contact'`, `crm_status = 'open_deal'`, `gone_at is null`. Read-only CRM data (owner decision 8); no write path, no new table.
- **Screens:** the table is renamed **Accounts attending**, with Status tags Customer / Open deal / MQL / Champion / Tier 1–2, sorted in that order, and quick views All / Customers / Open deals / MQLs (`?accounts=`). Event cards add "N customers · N open deals · N MQLs".
- **Known gap:** on 18 Nov 2026 almost no CRM company rows are matched to an account (FlytForce: 111 live customers, 0 matched; 329 open deals, 2 matched), so the tags stay rare until CRM name matching (S-local-61) links them.


### S-local-63: Proof on each event appearance, and Pending review for research rows (owner, 18 Nov 2026)

- **Status:** approved by the owner 18 Nov 2026 ("1 approved"). **Applied to dev 18 Nov 2026** (`20261118240000_s_local_63_event_proof_review.sql`, types regenerated). DB test `tests/db/s-local-63-event-proof.test.ts`. Backfill script `scripts/research/backfill-appearance-proof.mts`: dry run only, `--write` waits for the owner.
- **As built:**
  - `keep_event_rows(p_appearance_ids uuid[], p_presence_ids uuid[])` and `undo_event_rows(p_appearance_ids, p_presence_ids, p_reason)` (two id lists, one per table). Only pending rows change; a second decision is refused (P0001, hint `already_reviewed`); the Auto-accept user is refused (AI does not keep or undo); at most 500 rows a call. Audit field `review_status`.
  - The words check is in the app (`checkQuote`), as for `add_event_presence`: the saved text is in Storage, so SQL checks the page exists and the words are not empty. A page needs its words and words need their page (CHECK + `proof_pair`); pending needs a page (`pending_needs_page`).
  - `add_appearance` is idempotent when called with a page: an existing row gets the page and words if it had none, and a row the caller wrote and no person kept becomes pending when the caller asks for pending (loader re-runs and the backfill). A call without a page still answers a duplicate with the unique violation (the Add attendee form says "already listed"). An undone row is returned unchanged by both add RPCs.
  - Views: undone rows leave `v_event_accounts` (so `v_event_reach` and `v_account_timeline_live`), `v_event_partners`, `v_champion_profile` and `v_contact_list`. `v_event_accounts.pending` (row from a pending row), `v_event_reach.pending` (accounts known only from pending rows; still counted in `accounts`), `v_event_partners` now carries the appearance's page and words and gains `review_status`, `row_id`.
  - The backfill's two-page note goes in the topic as "(event on another page)" (no notes column). Appearances with no page naming the person cannot be pending (pending needs a page) and stay as they are; the dry run counts them.
- **Need:** the owner asked "how can I be sure that whatever research u did is proper, did it run thru the apps pipeline". Today:
  - `event_appearance` (person × edition × role) stores **no page**. The proof is indirect: a person mention on one saved page and an event mention on another. On 18 Nov 2026, 1,188 of 2,066 appearances (58%) have the person and the event on the same saved page; 878 (42%) have them on two different pages (usually two pages of the same event site). Nobody can click an appearance and see the line that proves it.
  - The role (speaker, panellist, attendee, organiser) and the agency are the researcher's reading; only the name, title words and event name are quote-checked.
  - Research rows are written as the approver, so they count as accepted without a person ever reviewing them.
  - `event_presence` already has `source_item_id` + `words` (quote-checked), so only the review part applies to it.
- **Change:**
  1. `event_appearance` gains `source_item_id uuid references source_item` and `words text` (both nullable for rows a person adds by hand without a page; required for rows written by a research loader). The words must show the person's name and the role or the session they are in (for example "Panel: … Moderator: Jan Jansen, Politie"). `add_appearance` gains `p_source_item_id` and `p_words` and refuses words that are not on the page's saved text, the same check as `add_event_presence` (`checkQuote` in the app; the SQL twin agrees, FR-SIG-6).
  2. `review_status` text + CHECK (`pending`, `kept`, `undone`) on `event_appearance` and `event_presence`, default `kept` (a person's own entry is kept at once). Research loaders write `pending`. Pending rows show on screens with the standard **Pending review** word; they still list on the event and the account (marked), and `v_event_accounts` / `v_event_reach` count them separately (`pending` column) so counts never pretend they were reviewed.
  3. RPCs `keep_event_rows(p_ids uuid[])` and `undo_event_rows(p_ids uuid[], p_reason text)` (`authorize('evidence.write')`, audited). Undo removes the row from every list and count; an undone row is never written again by a loader (same as a rejected suggestion, precedence ladder rule 4). A person's Keep or Undo is final.
  4. Screens (V7 kit, existing words only): on the edition page, the account's Events and the contact's Events, each pending row shows its page link and the words, with **Keep** and **Undo**; a **Keep all** per edition for an approver. A count of pending event rows on the Review queue.
  5. **Backfill** (a script, dry run first, then the owner's go): for each existing appearance, find the saved page(s) already mentioning the person and the event; where one page names both, store it with the words around the name (quote-checked); where they are on two pages, store the person's page and mark the row `pending` with note "event on another page"; every backfilled research row starts `pending`. Report counts before writing.
  6. Loaders (`load-events-people.mts`, `load-partner-events.mts`) send `source_item_id` + `words` per appearance and write `pending`; the research method doc requires the words to name the person and show the role.
- **Never:** no row is deleted by this change; undo hides and blocks, it does not erase. AI does not keep or undo. CRM data is not involved.
- **RLS / RPC impact:** columns follow the tables' existing RLS; new RPCs are security definer with fixed `search_path`, `authorize`, `write_audit`. DB tests: anon refused, words not on the page refused, pending vs kept counts, undo hides and blocks re-adding.
- **Effort:** one migration, the two loaders, three screen sections, one backfill script, tests. About half a day of build, then the backfill dry run for the owner.


### S-local-64: The MQL gate checks the DJI dock's stage and age (owner-approved, 18 Nov 2026)

- **Status:** pre-approved by the owner 18 Nov 2026 with the remediation plan Phase 1 (item 3). Migration `20261119020000_s_local_64_lead_dock_age.sql`, applied to dev.
- **Need:** a Verified DJI `dock_deployment` fact made a lead whatever its age, and a dock that was only planned ("will install a DJI Dock") counted, because a dock fact has no stage of its own (`claim_types.dock_deployment.hasStage = false`; `claim.stage` is null on all 14 Verified DJI dock facts on 18 Nov 2026). The stage lives on `stage` facts; the account's **Dock stage** (rule 9.3 v2, S-local-45) is computed from the ones about the dock.
- **Owner decisions (18 Nov 2026):** the dock fact's newest supporting proof page (publish date; else `claim.event_date`; undated → does not count) must be at most 24 months old; only Dock stage Pilot, Deployed or Expanded counts; Intent, Procurement, Ended and future-worded dock rows never count.
- **As built:**
  - `rule_version 'lead'` v1 (rule name added to `rule_version_rule_check` with the S-local-61 do-block): `dockMaxMonths` 24, `dockStages` [pilot, deployed, expanded], `futureIntentPhrases` (a copy of `DEFAULT_FUTURE_INTENT_PHRASES`, claims/rules/stage.ts; the DB test fails when the two differ).
  - `has_future_intent_words(text, text[])`: twin of `futureIntentPhrases` (NFKC, accents and case folded, whole words).
  - `lead_dock_problem(claim_id)` → `dji_dock_not_live` | `dji_dock_too_old` | null. Not live: every supporting quote has future-intent words, or the agency's Dock stage (the precomputed `v_dfr_account_profile.dock_stage`) is known and not in `dockStages`. Too old: newest proof date older than `dockMaxMonths`, or none. Not live is checked first.
  - **Assumption to confirm with the owner:** when the agency has no Dock stage yet (no stage fact about the dock), the dock fact's own words decide: a dock fact that is not worded as a plan counts as in use. On 18 Nov 2026 this applies to 4 of the 14 Verified DJI dock facts (Cambridgeshire Constabulary, Rijkswaterstaat, Port Authority of Barcelona, Bodzanowice Volunteer Fire Brigade).
  - `lead_gate` refuses with hint `dji_dock_not_live` / `dji_dock_too_old`; the Tier hint is renamed `tier` (was `scuba_tier`).
  - `v_lead_board`: the dock is the best Verified DJI dock of the agency (passes, else too old, else not live; newest proof; id); `missing` has `confirmed_dji_dock`, `dji_dock_not_live` or `dji_dock_too_old`, then `approachable_champion`, then `tier`. Columns unchanged.
  - The Dock stage is read from the precomputed profile (refreshed by `refresh_read_model`, about 30 s after a person's change), so the gate and every screen use the same value.
- **TS twin:** `leads/rules/qualification.ts` (`dockLiveProblem`, `dockProofDate`, `leadCandidate`, `LeadMissingPart`), params read from the same rows in `leads/server/queries.ts` (`loadLeadParams`; the job check uses `recheck.employmentMonths`, and the contact's job is now picked like `lead_gate` does, `currentJob`).
- **Open leads:** none on dev on 18 Nov 2026 (0 leads), so no MQL fails the new gate. Nothing is disqualified automatically.
- **RLS / RPC impact:** no new table or policy. The two functions are `security definer` with a fixed `search_path`, executable by authenticated and service_role only. DB test `tests/db/s-local-64-lead-dock-age.test.ts` (planned dock refused, 30-month-old dock refused, Pilot dock accepted, Intent dock refused, parity TS ↔ SQL).

### S-local-65: Nightly data checks (owner-approved, 18 Nov 2026)

- **Status:** pre-approved by the owner with the remediation plan's Phase 2 ("Add the 20 nightly checks. Each one lists what it found in the Review queue."). Applied to dev 18 Nov 2026.
- **Need:** problems found by hand in the 18 Nov data audit (dock facts with no dock word, unmatched CRM customers, overdue searches, stuck AI runs …) should be found by the app every night and shown to a person.
- **Schema:** `data_check` (one row per check; `key` text PK, `id` uuid for the audit trail, `node` = pipeline step, `computed_in` sql | ts, `last_run_at`, `row_count`, `sample` jsonb array ≤ 50, `error`, `rule_version_id`). RLS: select for signed-in users with `evidence.write`; no anon; no direct writes. `rule_version` rule `data_checks` v1. `job_switch` row `data_checks`.
- **RPCs:** `run_data_check(p_key, p_params)` runs the SELECT in `data_check_sql(p_key)` (internal) with `$1` = the job's params (test-data markers from `checks/rules/test-data.ts`) and `$2` = the rule params; stores the count and the first 50 rows by name; a failing check stores its error and returns null (never hides the others). `record_data_check(p_key, p_row_count, p_sample, p_error)` stores a TS-computed result. Both: service role or `collector.manage`, only their own kind of key, `write_audit` when the count changes or the check fails.
- **Checks in TS (one definition):** dock words (`dockWordsIn`), dock makers (`DOCK_PRODUCTS` + `KNOWN_DOCK_VENDORS`, service companies out, Unknown allowed), future words (`futureIntentPhrases`), overdue watches (the radar's own `radarDueLists` band and cadence).
- **Job:** radar worker lane `checks` (once per 24 h; runs only on `job_begin` outcome `started`, so the switch really stops it); by hand `scripts/radar/run-data-checks.mts`.
- **Screen:** Review queue › Data quality (`/review?tab=checks`, drawer `&check=<key>`).
- **Follow-up `20261119011000`:** Duplicate live facts groups by the claim key's parts (account, person, type, stage, event month, dock maker).
- **Test:** `RUN_DB_TESTS=1 npx vitest run tests/db/s-local-65-data-checks.test.ts`.

### S-local-66: Schedules for the jobs that never ran; switches that really stop (owner-approved, 18 Nov 2026)

- **Status:** pre-approved by the owner with the remediation plan's Phase 2. Applied to dev 18 Nov 2026.
- **Need:** `detect_changes` (stage-move signals, account History, notifications, stored priority), `ai_text` (AI summary lines), `ai_quality` (the 70% acceptance and undo-rate auto-pause) and `ai_drift` existed only as `/api/jobs/*` routes that nothing called (last runs: 10 Nov, 10 Nov, never, never). And `job_begin` returns a run id with outcome `disabled` when a job is switched off, so callers that checked only the id ran a switched-off job (radar heartbeat, worker scoring lane, upkeep).
- **Schema:** `rule_version 'radar'` v5 = v4 + `jobCadenceHours` `{ detectChanges: 24, aiText: 6, aiQuality: 24, aiDrift: 720 }` (same defaults in `collectors/rules/radar.ts`; detect_changes also runs as soon as a newer `account_scoring` success exists; drift monthly as PRD 15.2 says, since it re-runs the test set with the model). `job_switch` rows `account_scoring` and `radar_upkeep` (enabled; `set_job_switch` refuses an unknown job).
- **Code:** `withJob(db, job, fn, opts)` (`src/shared/jobs.ts`): job_begin, the work only on outcome `started`, always job_finish succeeded / failed with the error. Radar worker lanes `changes`, `aitext`, `aiquality`, `aidrift` (and `scoring`, `checks`, upkeep, heartbeat on `withJob`); the `radar` switch pauses every lane, `feeds` the feed lanes, `feed_<lane>` leaves that lane's feeds out without a run row.

### S-local-67: Rule 9.4 v3, when a proof joins a fact; one group per AI fact (owner-approved, 18 Nov 2026)

- **Status:** pre-approved with the remediation plan's Phase 3; applied to dev 19 Nov 2026 (`20261119040000_s_local_67_fact_join_rules.sql`). Rule fixes only: no existing fact is changed (the clean-up is the next Phase 3 step).
- **Why:** an undated proof joined up to five facts of the same kind with no date, value or age check (a 2026 pilot page joined a 2021 pilot, any tender the newest tender, any role any role); a year-only date combined with every fact that year; a dock with no site combined with any site; "DJI" ≠ "DJI Enterprise"; and every ungrouped AI row of a run shared the key `ai:<run>:row`, so different facts merged in review.
- **Changes:**
  - `rule_version 'claim_key'` v1 `{ undatedJoinMonths: 12 }`, read by `claims/server/write/steps.ts` › `loadFactJoinParams` (defaults `DEFAULT_FACT_JOIN_PARAMS` in `claims/rules/fact-join.ts`; parity in `tests/db/s-local-67-fact-join.test.ts`).
  - `rekey_ai_answer_groups(p_dry boolean default true) returns jsonb` (`{dry, ungrouped, shared_across_accounts}`): status `proposed` rows only. `ai:<run>:row` → `ai:<run>:<account | m-mention>:row-<id>`; a key shared by open rows of two or more accounts / pending names → `<key>:<account | m-mention>`. Each change → `audit_log` (`research_answer`, field `group_key`, actor `job`). Service role or `collector.manage`. Run it again after the radar worker restarts, for rows the old reader code wrote in between.
- **New keys from code:** `ai:<run>:<account | m-mention>:<group | row-N>` (`extraction/rules/group-key.ts` › `aiGroupKey`), second reader `…:<missed-question>[:<person>]`.


### S-local-68: One rule for what a proof quote may be: form labels and the dock's maker (owner-approved, 18 Nov 2026)

- **Status:** pre-approved with the remediation plan's Phase 3 (items 2 and 4). Migration `20261119050000_s_local_68_proof_quote_rule.sql`. Rule fixes only: no existing fact, proof or suggestion is changed (the clean-up is a later Phase 3 step).
- **Why:** (item 2) the vendor fallback took the first sentence naming the maker anywhere on the page (an advert, another agency, a ban story) as a dock's maker proof; (item 4) tender form labels ("Address for submission…", "A contract/lot is awarded: Yes") passed the quote check and became proof. The label list lived only in `rule_version 'data_checks'`, read only by the nightly check.
- **Changes:**
  - `rule_version 'proof_quote'` v1 `{ boilerplate: [the four S-local-65 patterns], dockMakerWindowChars: 300 }` (defaults `DEFAULT_PROOF_QUOTE_PARAMS` in `claims/rules/proof-quote.ts`).
  - `rule_version 'data_checks'` v2 = v1 without `boilerplate`; `data_check_params()` adds the live `proof_quote` list, so `data_check_sql('boilerplate_quote')` reads the one list unchanged.
- **Readers of the rule:** extraction `checkAnswerSet` (reason `boilerplate_quote`, logged with the run like other quote misses; a dock maker only from a sentence about this dock, else "Unknown"), loaded by `extraction/server/proof-quote-params.ts` (reader, second reader) and the research import; claims `judgeQuote` / `quoteOnPage` (fact form), `createFactFromProofWith` / `addProofToFactWith` (Accept, Auto-accept, added proofs: plain error); accounts `accept-core.ts` vendor proof (`dockMakerMentions`).

## S-local-70 (18 Nov 2026): English for every text that is not English — **approved by the owner, 18 Nov 2026**
- **Why:** owner, 18 Nov 2026: "everything that is not English should be shown in English as the visual hierarchy first and below it the original language text", for contact titles, quotes, facts and saved-page snippets. Today English exists only for open AI suggestions (`research_answer.words_en`), accepted proofs (`claim_evidence.quote_translation`) and whole pages (`source_item_translation`). Contact titles, country facts and older quotes have none, and there is no write path to change a stored title (only `add_employment` / `end_employment`).
- **Design:** one shared, derived cache keyed by the original text, never by the record, so the original stays the proof and nothing that is proof is rewritten ("true to sources"). Like `source_item_translation` it is a reading aid: deleting it loses nothing.
- **Changes** (migration `20261119070000_s_local_70_text_translation.sql`):
  - Table `text_translation` (owned by `extraction`): `text_hash` (pk; sha256 of the original after NFKC, trimmed, whitespace collapsed), `original`, `english` (null when the text is already English), `is_english` boolean, `model`, `ai_run_id` → `ai_run`, `created_at`. RLS: read for authenticated users with `evidence.write`; no direct writes.
  - RPC `save_text_translations(p_rows jsonb, p_model text, p_ai_run_id uuid)` (security definer, service role or `evidence.write`): upserts a batch, writes **one** `audit_log` row per batch (entity `text_translation`, count, run), so thousands of cached lines do not flood the log.
- **Who writes:** the radar worker's new `translating` lane (`runTextTranslateJob`, job switch `text_translate`, the `translate` AI switch and the monthly budget apply): contact titles first, then country facts, proofs and open suggestions with no English, about 40 short texts per call, the model marks text that is already English.
- **Who reads:** `getEnglish(texts)` (extraction server); screens show the English first with the AI mark and the original under it (`QuoteText`).
- **Never:** the English is never proof, never quoted as evidence, never sent back into a reader prompt as the page's words.

### S-local-69: Disqualify an account that is not an MQL (owner-approved, 18 Nov 2026)

- **Status:** pre-approved by the owner (18 Nov 2026: "Disqualify must also work on an account that is NOT an MQL yet"). Applied to dev (`20261119060000_s_local_69_disqualify_account.sql`).
- **Need:** `disqualify_lead` needs a lead id, so an account that was never an MQL could not be marked "never a target" / competitor customer / out of scope, and `auto_qualify` checked only for an open lead (a person's disqualification, or an undone automatic MQL, did not stop the next run).
- **PRD refs:** rule 9.12 ("The owner qualifies or disqualifies with a reason"); precedence ladder 3-4; owner decision 23 (an undone suggestion is never proposed again).
- **Change:**
  - `lead.champion_id`, `first_signal_claim_id`, `qualified_by_user_id` nullable; CHECK `lead_mql_parts_check`: all three set unless `status = 'disqualified'`. A row with `qualified_by_user_id` null was disqualified while never an MQL; its `qualified_at` is the row's creation time (so `v_lead_board`'s newest-row order is unchanged).
  - `lead.disqualify_undone_at`, `disqualify_undone_by`, `disqualify_undo_note` (CHECK: only on a disqualified row). The row stays (no hard deletes).
  - RPC `disqualify_account(p_account_id, p_reason, p_note)` → lead id: `lead.qualify` (approver/admin), refuses the Auto-accept user (42501), reasons = the existing five (Other needs a note; `undone` never), agency or parent body only, not merged; closes the open MQL through `disqualify_lead`, else keeps a person's disqualification already in force, else inserts a disqualified row; audited.
  - RPC `undo_disqualify(p_lead_id, p_note)`: `lead.qualify`, people only, audited (`disqualify_undone_at`); refuses an undone automatic MQL (hint `undone_batch`).
  - `qualify_lead`: the Auto-accept user is refused (hint `disqualified`) while any disqualification of the account is in force. A person's Qualify is unchanged.
  - `v_lead_board`: the newest-lead CTE ignores undone disqualifications (S-local-64 body otherwise unchanged).
- **Test:** `tests/db/s-local-69-disqualify-account.test.ts`.
