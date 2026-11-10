# People search (Apollo) and champion check, per country

Owner approval, 7 Nov 2026 ("Go ahead"): run the Apollo people search and the champion check for the countries that finished Phase 1. **Your country's credit cap is in your brief.** Never go over it.

The worked example is **Norway**:
- `docs/research/no/people-roles.md`
- `docs/research/no/champion-check-2026-11-05.md`
- the "Norway run" note in the memory file `apollo-people-rules.md`

Also read `docs/research/method/agent-rules.md` (hard rules), and your country's `docs/research/<cc>/country-map.md` §C (who proposes, approves and buys) and `evidence.md` (top accounts and dock facts).

## Rules (owner, binding)
- **Pages first, Apollo for the gaps.**
- **Names and titles only.** Never store or write emails, phones, LinkedIn URLs or photos. Drop them as soon as a result arrives: write only name, title, employer, Apollo id and current job titles to your files.
- **Apollo is a weak source.** Every job stays "not verified" until a public page confirms it.
- **No LinkedIn, Facebook or Instagram collection.**
- **The AI proposes and a person decides.** Never accept people rows in review.
- **RAM is limited (16 GB):** ONE script at a time, no helper agents or forks.
- **Firecrawl has limited credits.** Use the free paths first: Google News `--engine news`, our own fetch. Google News sometimes answers HTTP 503. If it does, use the web search (people-web) for the top people only.

## Steps
1. **Roles.** Write `docs/research/<cc>/people-roles.md`, the roles from the buying process in native titles, like Norway's. Cover:
   - fire chief and deputy
   - drone lead or drone coordinator
   - police drone unit lead
   - head of operations
   - procurement lead, when an account has docks or tenders
   - the emergency lead of a municipality or region
   - the leads at national bodies
2. **Apollo free search** (no credits). Use `mcp__claude_ai_Apollo_io__apollo_mixed_people_api_search`:
   - `person_titles` set to the native titles, `person_locations` set to the country, `include_similar_titles: false`, `per_page: 100`, all pages.
   - Add one search per drone keyword ("drone", "UAS", "RPAS", plus the native word) with `include_similar_titles: true`, and one with `q_organization_domains_list` for the key agencies' domains.
   - Save the raw results to `your scratchpad folder, e.g. `<scratchpad>/<cc>/apollo/search.json``.
   - Big results land in tool-result files. Parse them with python; don't read them into context.
3. **Match** each employer to the country's accounts. Dump them with a small read-only script, the same way as Norway (`v_dfr_account_profile` plus `account_alias`).
   - Apollo often lists a fire chief under the municipality. Map to the town's fire service account by name.
   - Check odd matches by hand.
   - Drop retired people ("pensjonert", "retired", "a.D." and similar) and employers outside public safety.
4. **Pick at most the cap**, ranked:
   1. drone titles
   2. people at accounts with a dock or drone fact (from `evidence.md`)
   3. fire and police chiefs and heads of operations
   4. national bodies
   5. municipal emergency leads
5. **Enrich** with `apollo_people_bulk_match`, at most 10 ids per call, ids only. The owner approved the cap, so don't ask again per batch.
   - Before the first call, check the balance with `apollo_usage_stats_credit_usage_stats`.
   - Extract only name, title, employer and current jobs into `enriched.json` (the loader's format: apollo_id, full_name, title_enriched, title, employer, employer_enriched, account, account_id, roles).
   - Check the file holds no "@" or "linkedin" before going on.
6. **Load** into the app.
   - Dry run first: `COUNTRY=<cc> npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/load-apollo-people.mts <enriched.json>`
   - Then add `--write`.
7. **Champion research**, for every loaded person plus the people named on the saved pages (`question = people` research answers on the country's accounts):
   1. Create the feed once: `./scripts/research/sweep.sh feed <cc> people-voice "People: champion records (news and web per person)"`
   2. Build `people.json` as `[{name, agency (canonical account name), title, lang, group, en}]`. `lang` is the native code: de, sv, da, fi, is, fr, it or en. Set `en: false` for local people.
   3. Run `COUNTRY=<cc> … scripts/research/people-voice.mts people.json news.jsonl` (Google News). If it returns 503, run `people-web.mts` for the top 30 people only.
   4. Triage: keep only results where the person's surname and a drone word appear together. Never keep social media.
   5. Save the picks: `save-web-picks.mts <tsv: url, account name, lang>` and `save-news-picks.mts news.jsonl picks.txt`, both with `COUNTRY=<cc>`. The reader runs on each save.
   6. Scan every saved country page for each name next to a drone word: `npx tsx … scripts/research/people-on-pages.mts <cc> people.json on-pages.json`
8. **Champion check.** Write `docs/research/<cc>/champion-check-<date>.md` in Norway's format:
   - Champion, Candidate and Not a champion tables, each with the drones quote and its page id, the person's power, and what is missing.
   - Code-check the key quotes against the saved pages.
   - Find a page from the last 12 months confirming the current job for the top champions.
   - Note people who have moved jobs.
   - Name the best path to a lead: a Confirmed DJI dock plus an approachable champion.
9. **Report** to the coordinator: credits used and left; people loaded; the champions with their accounts; new docks or buying signals; owner decisions.
