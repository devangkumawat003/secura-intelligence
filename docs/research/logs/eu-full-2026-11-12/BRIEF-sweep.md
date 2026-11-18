# Brief: sweep every account of one country (owner, 12 Nov 2026)

Owner (12 Nov 2026): "until now only high signal accounts were researched in europe. I want you to do full research on all the accounts we have in europe … thorough research … use as much firecrawl credits you like."

You run the **sweep (tier 1)** for the country (or countries) named in your task. Each account in the worklist gets searched, and the search is recorded in the app even when it finds nothing. Accounts where a drone or dock turns up are listed for a deeper pass that another agent runs later.

## Read first
1. `CLAUDE.md`: Hard constraints, AI rules, owner decisions 2, 16 and 17.
2. `docs/research/method/agent-rules.md`: Tools, Waiting for a script, Hard rules. **Follow its Hard rules exactly.**
3. `docs/research/<cc>/country-map.md`:
   - §G (source map, the priority sources)
   - §H (native words)
   - §I (market)
   - §J (gaps)
   
   Also read `<cc>/manual-sources.md`, plus `<cc>/phase1-status.md`, `<cc>/records-findings.md` and `<cc>/leads.md` where they exist, so you know what was already searched. **Do not edit any of these files.**
4. Dock aliases and maker rules: `docs/research/logs/review-2026-11-06/RULES.md`. A DJI dock-only aircraft (Matrice 3D/3TD, 4D/4TD, 5D/5TD) counts as a DJI dock.

## Your worklist
- `docs/research/logs/eu-full-2026-11-12/<cc>/worklist.txt`: account ids, one per line.
- `worklist.csv`: the same accounts with id, agency_type and name, sorted police → fire → civil protection / SAR → border / customs → ports and airports → EMS → prisons → environment → regional → municipalities.

These accounts have never been researched (no AI suggestion, no matched name).

## Part 1: country records first (priority sources, no compromise)
- Make the feed `<cc>-full-rec`:
  ```
  ./scripts/research/sweep.sh feed <CC> <cc>-full-rec "Full research 12 Nov: official records" --tier primary
  ```
- For **every row of §G** that could hold a trace of these account types, search the whole country **once** with the §H native dock and drone words:
  - tender portal and TED
  - frameworks
  - council and board decisions
  - budgets and grants
  - flight permits, waivers and registers
  - parliament
- Use the access the map records: the source's own search URL (save the results page and the hits), `sweep.sh search <CC> <cc>-full-rec "site:<host> <words>" --lang xx --limit 20`, or `pdf-save.mts` for long PDFs.
- Save every hit that is about a public body using drones or docks. Use `--account <id>` when the body is in the worklist or already in the app.
- Earlier runs searched some rows already (see `phase1-status.md` / `records-findings.md`). **Re-run them anyway with every dock alias and the dock-only aircraft names**, and focus on what those runs missed.
- A blocked row: try `save` (it falls back to Firecrawl, then Wayback). If all three fail, record it as blocked. Never skip a row silently.

## Part 2: per account
1. **Google News for every account in the worklist:**
   ```
   ./scripts/research/sweep.sh feed <CC> <cc>-full-gn "Full research 12 Nov: Google News" --tier strong
   ONLY_IDS_FILE=docs/research/logs/eu-full-2026-11-12/<cc>/worklist.txt npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/gnews.mts <cc> <cc>-full-gn 0 9999 2>&1 | tee -a docs/research/logs/eu-full-2026-11-12/<cc>/gnews-1.log
   ```
   - Run it in the foreground with the longest timeout (600000 ms).
   - For a long list, run it in slices (`0 100`, `100 200`, …) so each call ends within the timeout.
   - If it stops part-way, resume with `SKIP_LOGS=<the log files>`.
   - For a country whose language the app does not map, use `QUERY_LANG` / `NATIVE_WORDS` / `NATIVE_LANG` / `NEWS_EDITION` as Iceland and Liechtenstein did. Read the script header first.
   - On 429 or 503, wait and continue later. Do the Firecrawl step meanwhile.
2. **One Firecrawl web search per account** (feed `<cc>-full-web`, tier strong): `"<native name>"` plus the native drone and dock words, for example `"<name>" (drone OR drohne OR dock OR "DJI")`. Use the native language from §H:
   ```
   ./scripts/research/sweep.sh search <CC> <cc>-full-web "<query>" --lang xx --limit 8 --account <id>
   ```
   - Write a small loop script **in your scratchpad** (never under `src/` or `scripts/`) that runs sweep.sh for one account at a time, in the foreground, and logs `<id>\t<name>\t<results>\t<saved>` to `<cc>/web-1.tsv`. Resume from that file.
   - Big municipality lists (hundreds of communes): still one search per account, but keep it short and run municipalities last.
3. **Read what was saved.** Grep the logs and `./scripts/research/sweep.sh show <CC> <id> <words>`. For every account where a page mentions a dock (any maker), a DFR / BVLOS / remote-drone trial, a drone tender, framework or award, or a named drone unit, add it to `<cc>/deep-candidates.tsv` with these columns:

   account id | name | what (dock DJI / dock maker not named / competitor dock / DFR trial / drone tender / drone unit) | page ids (first 8 chars) | exact words

## Rules
- Use only your own feed slugs: `<cc>-full-rec`, `<cc>-full-gn`, `<cc>-full-web`. Never run two processes on the same slug.
- **ONE script at a time, in the foreground.**
  - No background jobs.
  - No `until pgrep` or `while pgrep` loops.
  - No helper agents.
  
  Ten agents share a 16 GB laptop.
- The page reader runs on every save, through the local AI proxy at http://127.0.0.1:8793 (already running; do not start or stop it). If reads fail, keep saving. The main session runs `read-unread` later.
- Firecrawl: no credit cap (owner, 10 Nov 2026). Count your searches and saves in your notes.
- **Do not accept, reject, link or create anything in the app.** No account creation either: if a relevant body has no account, list it in your notes with its proof page.
- No LinkedIn, Facebook, Instagram or X. No logins. Paywalls only through the Wayback copy. Never solve a bot check. No Apollo. People: names and titles only, never contact details.
- No edits under `src/`, no migrations, no commits, no edits to other countries' files.

## Output (in `docs/research/logs/eu-full-2026-11-12/<cc>/`)
- **`sweep-notes.md`, kept up to date as you go, with a "Where I stopped" line at the top:**
  - Part 1: each §G row, what you searched and the outcome: found (saved ids) / nothing / blocked / not applicable (why)
  - Part 2: accounts searched (Google News, web), pages saved, failures
  - the dock and drone accounts found, with page ids and the exact native words plus English
  - bodies with no account (with proof page)
  - the Firecrawl count
- `deep-candidates.tsv`
- `manual.md`: sources we cannot fetch that the owner should add by hand.
- **Your final reply:** counts (accounts searched, pages saved), dock accounts by maker with page ids, deep candidates count, blocked sources, owner decisions.

## Added 12 Nov 2026 by the main session (applies to every agent)
- **Never kill processes you did not start.** No `pkill`, `killall` or `kill` matching a script name or pattern. Ten agents and the main session's reader queues share this laptop, and a broad kill stopped another agent's web loop twice today.
- To stop your own hung script, kill only its exact PID: take it from `$!`, or from `pgrep -f` with your own unique script name.
- Do not touch the `read-unread.mts` processes or the AI proxy.
