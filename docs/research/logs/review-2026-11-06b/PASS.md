# Second delegated review pass, Europe (6 Nov 2026, afternoon)

Owner (6 Nov 2026): "go in the app review section and do a pass on it and start accepting facts which you are 100% sure about. Match names accordingly." Then: "go ahead" with these defaults:
- Europe only. Skip what this morning's pass already judged.
- Never reject, dismiss, block or create anything. Unsure → leave it waiting for the owner.

Repo: /Users/flytbasemacbookm5-1/Git/secura-intelligence (run everything from the repo root).
**Read first, in full:** `../review-2026-11-06/RULES.md` (the 10 accept tests) and `../review-2026-11-06/match/MATCH-RULES.md` (name linking, people column, dock vendor). They apply unchanged. Only the file names and tool paths below are different.

## Tools
One node process at a time (the laptop has 16 GB; other agents run in parallel).
```
SP=/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/e4a629e2-0cbf-4ed4-9d7b-a259cb1c5583/scratchpad
$SP/link.sh <cc> <map.json> --dry                    then without --dry: link names (Match review › Match)
$SP/r.sh dumpacc <ids file> <earlier dump>           waiting facts on these accounts; already-reviewed facts marked (seen)
$SP/r.sh people "<full name>"                        people we already have with that name, and their jobs
$SP/r.sh acceptmany <tsv>                            accept facts (columns: accountId, ids, edits json, person json)
./scripts/research/sweep.sh show <CC> <page id> [words]   read a saved page around some words (20–60 s)
```

## Inputs (this folder)
- `names-<cc>.txt`: every name waiting in Match review, with candidates and where it was read. A name that already appears as `=== NAME "<same text>"` in `../review-2026-11-06/match/names-<cc>.txt` was judged and left this morning: skip it unless you are now certain.
- `new-<cc>.txt`: only the waiting facts this morning's pass did not see.

## Steps per country
1. **Names.** Write `map-<cc>.json` per MATCH-RULES step 1. `--dry` first, check every line says `would link`, then run it for real into `link-<cc>.log`. If no name is certain, skip to step 3.
2. **What moved.** Put the linked account ids in `linked-<cc>.txt`, then `$SP/r.sh dumpacc linked-<cc>.txt new-<cc>.txt > moved-<cc>.txt`. Facts already in `new-<cc>.txt` are marked (seen); you review them in step 3. Also skip facts whose ids appear in this morning's `../review-2026-11-06/dump-<cc>.txt` or `../review-2026-11-06/match/moved-<cc>.txt`.
3. **Facts.** Review every fact in `new-<cc>.txt` and the unseen ones in `moved-<cc>.txt` with the RULES.md tests (people: 4th column per MATCH-RULES step 3; dock with no maker: vendor edit per MATCH-RULES step 3). Write `accept-<cc>.tsv` with a `# <account> #n <short why>` line above each fact, then `$SP/r.sh acceptmany accept-<cc>.tsv > accept-<cc>.log 2>&1`. Do not retry a refused accept with different values.
4. **Report.** Write `report-<cc>.md`:
   - totals: names linked / left, facts accepted / left, with the rule number for each left fact;
   - one line per accepted fact (account, what, page id);
   - **For the owner:** strong DJI dock or champion facts you had to leave and why; names that need a new account; ambiguous spellings; odd failures.

Return the totals per country and the "For the owner" items.
