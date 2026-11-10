# Country research: shared rules and tools (owner, 6 Nov 2026: "start these now")

You run **Phase 1 for one country** in the Secura Intelligence app at `/Users/flytbasemacbookm5-1/Git/secura-intelligence`. The country is done the way Norway was. Norway is the worked example:
- `docs/research/no/`: buying-process.md, buying-tracks.md, thresholds.json, evidence.md, champion-check-2026-11-05.md
- `scripts/seed/universe/eu/no-*.json`

Everything flows through the app pipeline. Every page is saved as a `source_item`, every source is a feed, the AI reader proposes, and a person decides.

## Read first
1. `CLAUDE.md`: the project rules, especially the Hard constraints and owner decisions 16 and 17.
2. `docs/research/method/country-playbook.md`: the seven layers. Follow it.
3. `docs/research/method/review-rules.md`: delegated review.
4. Your country's Phase 0 map, `docs/research/<cc>/country-map.md`, and `<cc>/manual-sources.md`. **Another session wrote these and may still be editing them. Do not edit them.** Put your notes in your own files.

## Reuse Phase 0, don't redo it (owner, 6 Nov 2026)
Owner: "the structure of contries are done you dont have to start agains for that you can check per country in research folder". The Phase 0 map `docs/research/<cc>/country-map.md` already holds the country's structure, with saved page ids. Build on it:
- **Layer 1 (accounts):** take the bodies and lists from section **B**, and the proof pages it cites. Only fetch what is still needed for import rows: a register number, an exact native name, a missing list page.
- **Layer 2 (buying process):** write `buying-process.md`, `buying-tracks.md` and `thresholds.json` from sections **C, D and E**, and from their saved law pages. Don't research the law again. Only run the code quote check against the saved page ids, and save a law page only if E lacks it or the quote fails.
- **Layers 3–4:** work the sources in section **G** with the words in section **H**. Use section **I** for the market and section **J** for the known gaps. Don't rediscover sources or words; add only new ones you find.
- If `thresholds.json` already exists in `docs/research/<cc>/`, it came from Phase 0: check it and extend it, don't rewrite it.

## Scope: all segments are accounts (decision 17)
- police
- fire
- civil protection and emergency management
- search and rescue, including mountain and water rescue
- EMS and ambulance
- coast guard and border guard
- customs
- prisons
- military police and gendarmerie
- ports and airports
- municipalities and cities
- forestry and environment

Agency types: `src/modules/accounts/rules/agency-type.ts`.

## Layers, in this order. Write status as you go.
1. **Accounts:**
   - Check what already exists in the database for your country (some countries already have police and fire), and what is in `scripts/seed/universe/eu/<cc>*.json`.
   - Build each missing segment as `scripts/seed/universe/eu/<cc>-<segment>.json` (plus `-not-included.json`), in the same format as `no-*.json`.
   - Every row needs: an official proof page, the exact native name, the national register number where one exists, and a parent where one exists. The region comes only from a register address, otherwise blank. Never invent values.
   - Make the CSVs with `scripts/seed/make-universe-eu.ts`, the same way as Norway (read that script).
   - Import them with `npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/import-universe.mts upload <csv…>`, then `approve <batchId…>`. Parents first.
   - Look-alikes: add as New with a written reason, except exact same-name matches, which you leave for the owner. Afterwards fix any missing parents through `setParentAction` (see how Norway did it in `scripts/research/`).
   - Large lists: if a list is very large (all municipalities in Germany, about 10,700), take the list the country map names as the buying level (for example districts and cities, or the bodies that run fire and EMS). Write down the choice.
2. **Buying process:**
   - Write `docs/research/<cc>/buying-process.md`, `buying-tracks.md` and `thresholds.json`, in Norway's format.
   - Every money band comes from the official law text, saved as a page, with the article quoted, the date in force, and a check of the last 24 months.
   - Cover separately:
     - classic sectors, for state buyers and for other buyers
     - utilities
     - defence and security
     - frameworks and central buyers, and who may call off from them
     - small purchases and internal rules
3. **Official records:**
   - tenders (the national portal and TED)
   - frameworks
   - council and board decisions
   - budgets
   - flight permits
   
   Search with the native dock and drone words: every alias, DJI Dock 2/3, Matrice 4TD/3TD, drone-in-a-box, DFR. Sort docks into DJI, competitor, or vendor not stated.
4. **Market and media:**
   - drone rules for state flights
   - privacy
   - parliament questions
   - training bodies
   - associations and events (named speakers)
   - trade and local media
   - DJI dealers and integrators
   - competitors
   - job ads
   - EU and research projects
5. **Google News per account:** `scripts/research/gnews.mts <cc> …`, after layer 1 is imported (read the script for its arguments).
6. **Check:** every money band and dock-vendor quote against the saved page, done by code. Mark misses with ⚠.
7. **Read and review:**
   - `scripts/research/read-unread.mts <cc>`
   - `scripts/research/review.mts show/accept`: accept only certain facts. Never reject. Leave people rows for the owner.
   - Then `npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/evidence-country.mts <cc>` for the evidence tables, into `docs/research/<cc>/evidence.md`.

## Tools
- **Sweep** (all saving goes through the app's own path, with Wayback fallback):
  ```
  ./scripts/research/sweep.sh feed   <cc> <slug> "<name>" [--tier primary|strong|weak]
  ./scripts/research/sweep.sh search <cc> <slug> "<query>" [--engine news] [--lang xx] [--limit 10]
  ./scripts/research/sweep.sh save   <cc> <slug> <url> [<url>…] [--lang xx] [--account <account id>]
  ./scripts/research/sweep.sh show   <cc> <item id> [grep words]
  ./scripts/research/sweep.sh feeds  <cc>
  ```
- **PDFs:** `COUNTRY=<cc> ACCOUNT=<id> … scripts/research/pdf-save.mts` (read the script header).
- **Review:** `npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/review.mts list|show|accept …`. It works for any country. Pass `accept` the `ids:` line exactly as `show` printed it.
- **Run each feed slug one process at a time.** A second process on the same slug is refused with "already_running". Use your own slugs, always starting with your country code.
- **The page reader** runs on every save. It needs the local AI proxy at http://127.0.0.1:8793, which is already running. Do not start or stop it. Ten agents share it, so if saves get slow or reads fail, keep going: unread pages can be read later with read-unread.
- **Firecrawl:** the owner has plenty of credits. Use it freely for search and fetching, but prefer the free paths first (our own fetch, Google News with `--engine news`).
- **The WebSearch tool** is capped and shared by every agent, so use `sweep.sh search` instead.

## Waiting for a script
Never write `until ! pgrep -f "x.mts …"` or `while pgrep -f …` loops. They match their own shell and never end. Run the script in the foreground with a long timeout, or wait on `$!`, or use `pgrep -f "[x].mts …"`.

## Hard rules
- Owner's words: "no we need real info and all should flow thru the app pipeline". Every fact needs a saved page and its exact words.
- robots.txt is recorded, not obeyed. Fetch at about 1 request per second.
- No logins. Paywalled articles only through the Wayback copy. Never solve or forge a bot check or CAPTCHA.
- No LinkedIn, Facebook or Instagram collection. People: names and titles from public pages only, never contact details.
- No Apollo. Paid people enrichment needs the owner's yes on the credit count, so propose it and don't run it.
- The AI proposes and a person decides. You may accept only 100%-certain non-people facts, following `review-rules.md`.
- Stage words: "will", "plans to" (and the native equivalents) never produce Deployed. A plain drone is never a dock. Counter-drone is not DFR.
- No invented labels. No commits. Never commit `.env*`. Do not edit app code under `src/` or migrations. If a script needs a small country fix, make it take a `COUNTRY` setting, as Norway's did.
- Don't touch other countries' accounts, feeds or files.

## Output (in `docs/research/<cc>/`, plus a status file)
- **`phase1-status.md`, kept up to date:**
  - a layer-by-layer table: done, partly done, or not done
  - counts: accounts per segment, feeds, pages, suggestions, accepted facts
  - the top accounts, and any DJI dock found (with page ids)
  - gaps
  - owner decisions
- buying-process.md, buying-tracks.md, thresholds.json, evidence.md
- **Your final reply:** a short summary. Accounts imported per segment, money bands found, dock facts (DJI or competitor, with page ids), top accounts, owner decisions, and what is left.
