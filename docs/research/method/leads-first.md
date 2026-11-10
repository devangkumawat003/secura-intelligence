# Leads-first pass: strongest accounts and their evidence first (owner, 7 Nov 2026)

Owner: "do it fast find the stronges accounts fist and find its evidence first". You work a list of countries **one after another**. For each country, do the fast pass below. The full account list (all segments, layers 2–7 in full) comes later, not now.

Read once before you start:
- `docs/research/method/agent-rules.md`: the hard rules, tools, and "Reuse Phase 0, don't redo it".
- `docs/research/method/review-rules.md`.

**RAM: 16 GB laptop.** ONE script at a time. No helper agents or forks. No background jobs.
**Firecrawl:** limited credits. Use the free paths first: our own fetch through `sweep.sh save`, Google News `--engine news` (it may answer 503), `pdf-save`, Wayback.

## Per country (about 30–45 minutes each)
1. **Read the Phase 0 map** `docs/research/<cc>/country-map.md`:
   - **I** (market context: drone and dock users, dealers, competitors)
   - **B** (accounts)
   - **C** (who buys)
   - **G** (sources)
   - **H** (native words)
   - **J** (gaps)
2. **Pick the strongest accounts, at most 15.**
   - Order: any dock (DJI first, then maker not named, then competitor), then DFR or drone-station trials, then drone tenders and frameworks, then large drone fleets.
   - Add the national police, the national fire or civil-protection body and the capital city's fire service, even with no drone fact yet.
3. **Import those accounts** through the app's universe import, parents first:
   - Write `scripts/seed/universe/eu/<cc>-leads.json` in the `no-*.json` format, with an official proof page, the exact native name, and the register number where easy.
   - Build the CSV with `scripts/seed/make-universe-eu.ts`, then run `scripts/research/import-universe.mts upload` and `approve`.
   - Skip bodies that already exist (check the database first).
   - The region comes only from a register address, or stays blank.
4. **Get the evidence for each account:**
   - Check that the Phase 0 page ids exist as saved pages. Save any page that's missing: `./scripts/research/sweep.sh save <cc> <cc>-leads <url> --lang xx --account <id>`.
   - Run 2–4 searches per top account with the native dock and drone words: `sweep.sh search <cc> <cc>-leads "…" --engine news`. Also a web search for the top 3 accounts only.
   - Aim to turn any dock into a **Confirmed** claim: one Primary page (the agency's own page, a council paper, an award notice), or two Strong pages from different origins. Name the maker only from the page's own words.
5. **Read and review:**
   - `scripts/research/read-unread.mts <cc>`.
   - Accept only certain non-people facts, with `npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/review.mts show|accept`.
   - Never reject. People rows go to the owner.
6. **Write `docs/research/<cc>/leads.md`:**
   - the strongest accounts, ranked
   - each account's dock or drone evidence, with page ids and the exact native words (plus English)
   - each fact's strength in the app
   - the named people seen on pages
   - the next step to a lead (a Confirmed DJI dock plus a champion)
   - gaps
   
   Then add one line per country to the table in `/Users/flytbasemacbookm5-1/Git/secura-intelligence/docs/research/leads-first-runs.md`. Create it if it's missing, with columns: Country | Accounts imported | Top account | Best dock evidence (strength) | Next step | Done at.

## Rules that stay
- Every fact needs a saved page and its exact words.
- A plain drone is never a dock.
- Counter-drone is not DFR.
- "Will" and "plans" are Intent, never Deployed.
- No LinkedIn, Facebook or Instagram. No logins. Never solve a bot check.
- No Apollo.
- No commits. No edits under `src/`.
- Don't edit `country-map.md` or `manual-sources.md`.
- Feed slugs: `<cc>-leads`, and `<cc>-leads-web` for web searches.

## When your list is done
Reply with one table, one row per country (top account, best dock evidence and strength, next step), plus the owner decisions.
