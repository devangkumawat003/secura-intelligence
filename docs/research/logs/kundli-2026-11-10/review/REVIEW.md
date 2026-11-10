# Review after the Kundli run, 10 Nov 2026 (16 Europe leads)

Owner (10 Nov 2026): every page the Kundli research saved goes through the app: read by the reader, names matched (Match review), suggestions reviewed and accepted only when correct. "Just make sure that everything is correct."
The standing delegated-review rules apply unchanged: **accept only what is 100% correct; never reject, dismiss or block anything; never create accounts.**
Read, in this order:
1. `docs/research/logs/review-2026-11-06/RULES.md`: the accept tests (rules 1–10). Ignore its "How to accept" paths; use the tools below.
2. `docs/research/logs/review-2026-11-06/match/MATCH-RULES.md`: the Match review tests and the "Who is this?" / dock-vendor steps. Ignore its tool paths; use the tools below.
3. The agency's Kundli `docs/research/eu/kundli/<slug>.md`, written today from the same saved pages. Its §1.4 "DB hygiene caught" names pending suggestions that are wrong, and §3.2/§4.1 say which facts the pages really support. Use it to find the page and the words; the accept test is still the page's own words (rules 1–10), never the Kundli's prose.

## Tools (run from the repo root, one at a time, in the foreground; never `until pgrep` loops; 16 GB laptop)
```
R=/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/17d36f3d-66c0-4588-9688-4622ffa62cc3/scratchpad/r.sh
L="npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/link-names.mts"
$L <cc> <map.json> --dry      then without --dry    link names (Match review › Match). Target = account id.
$R dumpacc <ids file>                                every waiting fact on these accounts, grouped as on the Review page
$R people "<name>"                                   people we already have with that name, and their jobs
$R acceptmany <tsv>                                  accept facts: accountId<TAB>ids[<TAB>{edits}[<TAB>{person}]]
sh scripts/research/kundli-dr.sh page <itemId> [maxChars]   the saved text of a page
```
Name lists (only names read on today's pages for these agencies): `names-<cc>.txt` in this folder.
Note: link-names links **every** waiting mention of that raw name in the country. If the same spelling could mean another agency on another page, leave it.

## Order
1. Match review: for each `names-<cc>.txt`, write `map-<cc>.json`, dry run, run for real into `link-<cc>.log`. Link to any account the rules allow, not only the 16 leads.
2. Facts: `dumpacc` on the agencies' ids (and any account you linked names to) into `dump-<batch>.txt`. Judge every waiting fact, the old ones too. Write `accept-<batch>.tsv` with a `# <account> #n <why>` comment above each line, run `acceptmany` into `accept-<batch>.log`. A fact that fails with "Match the person first" gets the 4th column (MATCH-RULES step 3).
3. Report `report-<batch>.md`: names linked and left (why), facts accepted per agency (short, page id), facts left by rule number, people added, and anything the owner must decide (strong DJI dock or champion facts you had to leave, wrong suggestions the Kundli caught, accounts that seem missing).
