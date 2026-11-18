# checks — spec (S-local-65, pre-approved by the owner with the remediation plan, 18 Nov 2026)

Source: remediation plan artifact (Phase 2 item 1: "Add the 20 nightly checks. Each one lists what it found in the Review queue.") and `docs/schema-changes.md` › S-local-65.

| Key | Step | Title | Definition | In |
| --- | --- | --- | --- | --- |
| lead_contact_unverified | contacts | Lead-board accounts with no champion on a verified job | `v_lead_board.approachable_contacts = 0` | SQL |
| crm_unmatched | crm | CRM customers or open deals not matched to an account | `crm_link` customer live or open deal, not gone, no account, pod Secura or none | SQL |
| crm_not_suppressed | crm | CRM customers or open deals not suppressed (was "Suppression empty while live customers exist") | matched live customer / open deal whose account is not in `v_suppression_effective` | SQL |
| dock_no_dock_word | checks | Dock facts with no dock word in any proof | live dock fact, every supporting quote has no `dockWordsIn` hit | TS |
| dock_maker_unknown | checks | Dock maker not on the maker list | vendor not a dock maker (service company, funder, unknown name); Unknown allowed | TS |
| future_words_only | checks | Dock / Deployed / Expanded facts proven only by future-tense words | every supporting quote has `futureIntentPhrases` | TS |
| fact_undated_no_key | writefact | Facts with no date and no key | live, `event_date` and `claim_key` null | SQL |
| fact_duplicate | writefact | Duplicate live facts | > 1 live fact per account, person, type, stage, event month, dock maker | SQL |
| fact_pages_year_apart | writefact | Facts joining pages over a year apart | supporting pages' publish dates > `joinGapDays` (365) apart | SQL |
| verified_same_content | confidence | Verified from two Strong pages with the same content | computed Verified, no Primary, ≥ 2 Strong pages, < 2 distinct content hashes | SQL |
| boilerplate_quote | confidence | Boilerplate proof quotes | a supporting quote matches a `boilerplate` pattern (the one list in `rule_version 'proof_quote'`, S-local-68; `data_check_params()` adds it to `$2`) | SQL |
| tender_unread | queue | Drone tender notices skipped or unread | register record with CPV `droneCpv`, no successful reader run, not superseded | SQL |
| watch_overdue | due | Account watches overdue | due account watch, last run > `overdueFactor` × cadence ago, or never run `neverRunDays` after creation | TS |
| register_no_hits | registers | Register feeds with zero hits after running | enabled register feed, has run, no `feed_hit` | SQL |
| own_page_below_primary | addsource | Agency's own pages below Primary | web page whose host = an account's domain, tier not Primary (Wayback copies left out) | SQL |
| same_content_urls | addsource | Same content under several URLs with no origin | one content hash, > 1 normalised URL, no `origin_item_id` | SQL |
| name_low_similarity | names | Linked names with low similarity | account mention linked / auto-linked with `match_score` < `lowSimilarity` (0.6) | SQL |
| accepted_unchecked | verifier | Accepted suggestions unchecked or marked wrong | accepted / edited `research_answer` with no verdict, or wrong / not supported | SQL |
| ai_run_stuck | queue | AI runs stuck over 2 hours | `ai_run` running for more than `stuckRunHours` | SQL |
| test_data | screens | Test data present | accounts in ZZ or named "E2E …", pages on test-run addresses | SQL |

Never: a check changes a record; a check result counts as a fact. The Review queue lists what was found; a person fixes it on the record's own screen.
