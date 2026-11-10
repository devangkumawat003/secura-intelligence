# Delegated review rules (every country; first used for Norway, 3 Nov 2026)

Repo: /Users/flytbasemacbookm5-1/Git/secura-intelligence. Read the root CLAUDE.md (AI rules, owner decisions 2, 10, 17) and the memory note
/Users/flytbasemacbookm5-1/.claude/projects/-Users-flytbasemacbookm5-1-Git-secura-intelligence/memory/delegated-review-belgium.md (same rules, now Norway).

Tool, which runs the app's own review screen code, signed in as the delegated test approver:
  R=npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/review.mts
  $R show <accountId>                       every waiting fact of one account, grouped exactly as on its Review page
  $R accept <accountId> <id,id,…> ['{"field":"value"}']   accept one fact, using all of its ids as listed on "ids:"
  ./scripts/research/sweep.sh show NO <full page id> [words]   read the saved page around the words, when you need context
Each call takes 20–60 s. Accept one fact per call, passing all of its ids together (fact rows plus the date row).

## Step 0: coverage (owner, 4 Nov 2026)
Before and after every review pass, run `scripts/research/coverage.mts <cc>` (read-only).
- Write its "never read by the AI reader" total as the first line of the report.
- A page the AI never read has no suggestions, so it can't be reviewed.
- The To do "unread" list is not the same thing: it also holds pages the AI read and found nothing on.
- If pages are never read, read them first with `NEVER_READ=1 scripts/research/read-unread.mts <cc>`.

## Accept only when you are 100% sure. Otherwise leave it waiting. Never reject.
Accept a fact only if all of these hold:
1. The words are about THIS account (the agency named, or certain from the page). A national page about "politiet" belongs to Politiet, not to a district, unless the words name the district.
2. The value is inside the words, and the words support it exactly.
3. **Stage words:** "skal", "planlegger", "vil", "jobber med å få", "plans", "will", "test" are never Deployed. A test or trial is Pilot; a plan is Intent. "tok i bruk", "operativ drift", "i bruk", "brukes daglig" are Deployed.
   - The stage fact is about drones (or DFR/docks) at this agency. A stage about something else (a counter-drone system, a ban, an incident with a hobby drone) is left.
4. **Dates:** accept a date only when the words state the date ("I juni 2023"). Otherwise accept the fact without its date: pass only the fact's ids, not the date row's id.
5. **Dock facts:**
   - The words must name a dock: drone-i-boks, dronehangar, dronestasjon, dronebokser, Dock, drone in a box.
   - A plain drone (DJI Mini, Matrice, M30T, "droner") is NEVER a dock fact: leave it.
   - The vendor and model must be in the words ("DJI Dock 2"). Nokia, Equipnor, ELEFUN, Everdrone and Aviant are competitors and are accepted as written (they are evidence, not leads).
   - A count needs the number in the words.
6. **Money (tender/grant):** the buyer is this account and the amount, title and dates are in the words. A framework where this account is a named buyer counts.
7. **Second reader** "wrong" or "not_supported": leave it.
8. **People ("people" question):** leave all of them for the owner.
9. **Counter-drone** (detection, jamming, Aeroscope, drone bans, illegal hobby flights near airports or prisons) is not DFR: leave it.
10. Do not edit values unless the edited value is exactly in the words.

If an accept fails, note the message and move on.

## Output
Write your report file (path in your task) with one line per account:
- accepted: the facts in short, each with its page id
- left: each with the rule number that kept it

Also report the totals.
