# Review prompt: Belgium accounts and people (4 Nov 2026)

Paste everything below the line into a new Claude Code session opened in this repo.

---

You are reviewing AI suggestions for the **Belgian accounts** in Secura Intelligence (repo: /Users/flytbasemacbookm5-1/Git/secura-intelligence). The owner wants you to accept **only the facts that are 100% correct**, and to leave everything else waiting for them. That includes facts about **people**: the champion search, which needs a person's role and their public statements about drones.

## Step 0: check coverage first
```
npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/coverage.mts be
```
It prints, per research source: pages saved, pages **never read by the AI reader**, pages still in To do, pages with suggestions waiting, and pages with accepted facts.
- A page that was never read has no suggestions yet, so you can't review it.
- Write the total as the first line of your report: "Pages never read by the AI at start: N".
- Run it again at the end and write that total too.

## Read first
1. The root `CLAUDE.md`: AI rules, and owner decisions 2, 10, 16 and 17.
2. `docs/research/method/review-rules.md`: the delegated review rules. Follow them, with the Belgian words and the people rules below.
3. The memory note `/Users/flytbasemacbookm5-1/.claude/projects/-Users-flytbasemacbookm5-1-Git-secura-intelligence/memory/delegated-review-belgium.md`.

## Tools (they run the app's own review code, signed in as the delegated test approver, so the audit shows that user)
```
R="npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/review.mts"
$R list be                                  accounts with suggestions waiting, most first
$R show <accountId>                         every waiting fact for one account, with the words, English, page and ids
$R accept <accountId> <id,id,...> ['{"field":"value"}']   accept one fact; pass all of its ids together
./scripts/research/sweep.sh show BE <page id> [words]     read the saved page around the words when you need context
```
Each call takes 20 to 60 seconds. Accept one fact per call. Never reject and never dismiss: rejections stay with the owner. Other sessions are still saving and reading pages, so run `$R list be` again at the end and pick up the new accounts.

## Accept only when every test holds
1. **Right account.** The words are about this agency: the zone, fire zone or federal body is named, or the page makes it certain. A national page about "de politie" or "la police" belongs to the Federal Police only if the words say so.
2. **Value in the words.** The value is inside the quoted words, and the words support it exactly. Never edit a value unless the edited value is also in the words.
3. **Stage words.**
   - These are never Deployed: "zal", "plant", "wil", "gaat", "overweegt", "va", "prévoit", "envisage", "will", "plans to".
   - A test, trial or "proefproject" is Pilot. A plan is Intent (Evaluating).
   - These are Deployed: "zet in", "in gebruik", "operationeel", "wordt ingezet", "utilise", "en service".
   - The stage must be about drones, DFR or docks at this agency.
4. **Dates.** Accept a date only when the words state it ("in juni 2025"). Otherwise accept the fact without its date row.
5. **Dock facts.**
   - The words must name a dock: drone-in-a-box, dronebox, dronedock, dronehaven, dronestation, "station d'accueil", Dock, or a drone launched from a box or a roof station.
   - A plain drone (Mavic, Matrice, M30T, "drie drones") is never a dock.
   - The vendor and model are accepted only as written. Citymesh, Nokia, DroneMatrix, Sky-Hero and Skydio are competitors, accepted as written.
   - A count needs the number in the words.
6. **Money.** For a tender, grant or framework: the buyer is this account, and the amount, title and dates are in the words.
7. **Second reader.** If the second reader said "wrong" or "not supported", leave it.
8. **People** (owner, 4 Nov 2026: people may now be accepted when 100% correct). Accept a person fact only if all of these hold:
   - The full name is in the words, spelled as on the page, and it's clearly one person (not "the commissioner" with no name).
   - The role or title is in the words, and the words tie the person to **this** agency.
   - The words show the person holds the role now. Leave it if they say "voormalig", "ex-", "gewezen", "ancien", "retired", "left", or describe a past role. Use the page date to judge.
   - Proof type (quoted, speaking, filmed, posting, signing, named in case study) matches what the words show. A quote needs the person's own words in quotes. Speaking needs a talk, panel or presentation.
   - A spokesperson's role is accepted as "woordvoerder" or "spokesperson" only. Never upgrade it to drone lead.
   - Same name at a different agency, or a likely namesake: leave it.
   - Only professional details. Never accept a private email, a phone number, a home town or family details.
9. **Counter-drone** (detection, jamming, drone bans, illegal hobby flights over festivals, prisons or airports) is not DFR. Leave the stage or dock fact. A person's role in a C-UAS office may still be accepted as their role, if test 8 holds.
10. **Match review (names).** If a fact waits on an unmatched name, link it only when the page makes the agency or person certain (`scripts/research/link-names.mts be <map.json>`, then a `--dry` check first). Never link a generic spelling ("Politie", "Zone de police") as an alias.

If an accept fails, note the message and move on.

## Report
Write `docs/research/logs/review-be-2026-11-04.md`. The first line is the step 0 count. Then list each account on its own line:
- **accepted:** each fact in short, with its page id;
- **left:** each fact with the test number that kept it.

Then add a section **People accepted**: name, agency, role, proof type, page id.

End with the totals: accounts reviewed, facts accepted, facts left (by test number), people accepted. No em or en dashes in the file.
