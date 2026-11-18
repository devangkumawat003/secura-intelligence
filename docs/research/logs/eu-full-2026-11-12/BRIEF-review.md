# Brief: delegated review of one country's new AI suggestions (owner, 12 Nov 2026)

The owner asked for full research on every European account, with review set to **"accept 100%-certain only"**. That repeats the 6 Nov owner instruction: "accept the suggestions that are 100% correct. Dont reject anything wrong", plus "do match review also". You do that review for the countries named in your task, through the app's own accept action, signed in as the delegated test approver.

## Read first
1. `docs/research/logs/review-2026-11-06/RULES.md`: **the rules**. Follow them exactly. They include the owner's 11 Nov dock-maker decisions:
   - A DJI dock-only aircraft counts as a DJI dock.
   - If the words name no maker, the vendor is "Unknown".
   - A dealer is never the vendor.
2. The Finland pass of today is the worked example: `docs/research/logs/eu-full-2026-11-12/fi/review-fi.md` and `fi/accept-fi.tsv`.
3. The country's `sweep-notes.md` in this folder, for its known wrong-body hits (for example, UK pages about Newport, Rhode Island). Never accept those.

## Steps per country
1. The main session wrote `<cc>/dump-<cc>.txt`: every waiting fact on every account with a new suggestion since the run began. If the file is missing or older than the country's last `== <cc> end` line in `<cc>/read-1.log`, make a fresh one:
   ```
   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/review.mts dump <cc> 2026-11-11T18:30:00Z > docs/research/logs/eu-full-2026-11-12/<cc>/dump-<cc>.txt
   ```
2. Work through every fact. A fact marked `(old)` was already left by an earlier pass; skip it unless it plainly passes. A second-reader "wrong" or "not supported" is always left (rule 7).
3. When the dump isn't enough, read the page around the words:
   ```
   ./scripts/research/sweep.sh show <CC> <page id> <words>
   ```
   Use it most for every **dock** fact and every **person**.
4. Write `<cc>/accept-<cc>.tsv` in the format the RULES file gives, with a `#` comment line above each row saying why. Then run:
   ```
   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/review.mts acceptmany docs/research/logs/eu-full-2026-11-12/<cc>/accept-<cc>.tsv > docs/research/logs/eu-full-2026-11-12/<cc>/accept-<cc>.log 2>&1
   ```
   If an accept fails (for example "Give the tender title"), note it and move on. Never type a value that isn't in the words.
5. **Match review:**
   ```
   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/names-dump.mts <cc>
   ```
   This lists the waiting names and their candidates. Link only names you are 100% sure of: the exact agency, the right country, and not a generic spelling ("Politie", "the police"). Use `scripts/research/link-names.mts <cc> <map.json>`; read its header first. Leave everything else.
6. Write `<cc>/review-<cc>.md`, using Finland's layout:
   - totals
   - accepted facts, one line each with the page
   - facts left, counted by rule
   - "For the owner": strong DJI dock or champion facts you had to leave, and odd failures

## Rules
- **Never reject or dismiss anything.** Only accept or leave.
- Do not create accounts or people other than through the accept action's own "Who is this?" path, and only for people who pass rule 8.
- **Agency checks (rule 1):**
  - Counter-drone is never DFR.
  - Military drones are never public-safety DFR.
  - A plain drone is never a dock.
  - "Will" or "plans" is never Deployed.
  - A national page about "the police" does not belong to a district force unless the words name that force.
- Run ONE script at a time, in the foreground. No background jobs and no helper agents. **Never kill processes you did not start.**
- No edits under `src/`, no commits.

## Your final reply
Per country:
- facts accepted, by type (dock, stage, money, people)
- every dock accepted (account, maker, page)
- names linked
- refused by the app
- what the owner should look at
