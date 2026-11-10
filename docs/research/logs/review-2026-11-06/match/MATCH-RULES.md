# Delegated Match review pass, Europe (6 Nov 2026)

Owner (6 Nov 2026), after the accept pass: "go ahead and do match review also." The same owner rule applies: only what is 100% correct; never reject, dismiss or block anything.
Read `../RULES.md` too (the accept tests). Repo: /Users/flytbasemacbookm5-1/Git/secura-intelligence.

Tools (all run the app's own actions, signed in as the delegated test approver; one node process at a time, the laptop has little RAM):
```
SP=/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/0ee0eced-86cf-4e9a-8dee-a3356b18affe/scratchpad
L="npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/link-names.mts"   # run from the repo root
$L <cc> <map.json> --dry          then without --dry     link names (Match review › Match)
$SP/r.sh dumpacc <ids file> <earlier dump>             waiting facts on these accounts; facts already reviewed are marked (seen)
$SP/r.sh people "<name>"                               people we already have with that name, and their jobs
$SP/r.sh acceptmany <tsv>                              accept facts (4th column = person, see step 3)
./scripts/research/sweep.sh show <CC> <page id> [words]   read a saved page around some words
```

## Step 1: link names (input `names-<cc>.txt`)
Each name shows the candidates (score, English and native name, kind, domain, country, id) and up to 3 places where it was read.
Link a name to an account only when you are certain it is the same organisation:
- The same name, its official translation, or its official abbreviation, in the same country. Or the page's words make it certain (the domain matches, or the town and the service are named).
- **A unit inside an agency** ("Drohnengruppe der Landespolizei", "the drone unit of X Police") may be linked to that agency, but only when no account exists for the unit itself and the words make the parent certain.
- **Never link these:**
  - a separate legal body to a look-alike: a foundation and a company with the same brand, a Police and Crime Commissioner and the force, a municipality and its fire service, a region and its police, a ministry and its agency;
  - a generic spelling ("Politie", "the police", "Feuerwehr", "fire brigade", "Zone de police", "brannvesenet");
  - a name from another country;
  - a merged account.
- No account fits: leave the name (a person decides whether to create one). **Never create accounts.**
- `addAlias` (the third value) is `true` only when the raw text is a proper, official name of that exact account that people would search for. Use `false` for units, abbreviations that could mean something else, inflected or garbled forms, and when in doubt.

Write `map-<cc>.json` as `[["<raw name exactly as after NAME>", "<account id>", false], …]`. Run `--dry`, check every line says `would link`, then run it for real into `link-<cc>.log`.
Note: `link-names` links **every** waiting mention of that raw name in the country. If one spelling means different agencies on different pages, leave it.

## Step 2: review what moved
Put the linked account ids (one per line) in `linked-<cc>.txt` and run `dumpacc linked-<cc>.txt ../dump-<cc>.txt > moved-<cc>.txt`. Review the facts not marked `(seen)` with the `../RULES.md` tests. Accept them with `acceptmany` into `accept2-<cc>.tsv` / `.log`.

## Step 3: people ("Who is this?") and docks with no vendor
- **People.** A people fact that passes rule 8 but has no person used to fail with "Match the person first". Now add a 4th TSV column:
  - First run `$SP/r.sh people "<full name>"`. If the same person is already there (same name, and a job at this agency or an obvious one), use `{"existingId":"<id>"}`.
  - Otherwise use `{"fullName":"<full name exactly as on the page>"}`. The app checks the name is on the saved page and then creates the person from it.
  - The 3rd column is the edits (`{}` if none).
  - One fact must hold **one** person: leave facts that mix two people.
  - Also retry the people facts the first pass left only because they had no person. They are in `../accept-<cc>.log` (NOT ACCEPTED · Match the person first) and in `../report-<cc>.md` (rule 8).
- **Dock with no vendor** ("Give the dock vendor"). If the dock itself passes rule 5:
  - edit `{"vendor":"DJI"}` (or the maker the page names) when the saved page names that maker for this dock;
  - otherwise edit `{"vendor":"Unknown"}`. That is the owner's rule: "dock sure, DJI not sure".
  - Retry the refused dock facts in `../accept-<cc>.log`.
- Tender title and grant programme refusals stay for the owner. A title can't be typed unless it is in the words.

## Report
Write `match-report-<cc>.md`:
- names linked (name → account), names left with a short reason
- facts accepted after linking
- people added or matched, docks accepted with vendor
- totals
Return the totals and anything the owner should decide, for example a name that needs a new account, or an ambiguous spelling.
