# Delegated review pass, Europe (6 Nov 2026)

Owner (6 Nov 2026): "do a pass on the app review section for European countries and accept the suggestions that are 100% correct. Don't reject anything wrong."

Repo: /Users/flytbasemacbookm5-1/Git/secura-intelligence. Background: root `CLAUDE.md` (AI rules, owner decisions 2, 10, 16, 17), `docs/research/method/review-rules.md`, `docs/research/be/prompts/review-champions.md` (the people test, rule 8 below, replaces "leave all people").

## Your input
`dump-<cc>.txt` in this folder: every waiting fact of every account, grouped exactly as on the account's Review page.
Each fact starts with `#n <question> · second reader: <verdict> · {fields}`, then the page, then each row (field = value · words · EN), then `ids:`.
In `dump-be.txt`, facts marked `(old)` were already left by the 4 Nov pass; skip them unless you are sure they pass.

Read a saved page around the words when you need context (one call takes 20–60 s, use it only when the dump is not enough):
```
./scripts/research/sweep.sh show <CC> <full page id> [words]
```

## Accept only when you are 100% sure. Otherwise leave it waiting. Never reject, never dismiss.
1. **Right account.** The words are about this agency: it is named, or the page makes it certain. A national page about "the police" belongs to a district or local force only if the words name it.
2. **Value in the words.** The value is inside the quoted words and the words support it exactly. Never edit a value unless the edited value is also in the words.
3. **Stage words.** "will", "plans to", "aims to", "intends", "is considering" and the native equivalents (skal, planlegger, vil, zal, plant, wil, gaat, va, prévoit, envisage, wird, plant, soll, kommer att, aikoo, …) are never Deployed. A test, trial, pilot or "proefproject" is Pilot; a plan is Intent. Deployed needs words that the drones are in use now (in use, operational, deployed, tok i bruk, zet in, in gebruik, utilise, en service, im Einsatz, i drift, käytössä…). The stage must be about drones, DFR or docks at this agency.
4. **Dates.** Accept a date only when the words state it ("in June 2025"). Otherwise accept the fact without its date row: pass only the fact's ids, not the id shown as `(date row: …)`.
5. **Dock facts.** The words must name a dock: drone-in-a-box, dock, docking station, hangar/dronehangar, dronestasjon, dronebox, dronehaven, station d'accueil, Drohnenstation/Dockingstation, drone launched from a box or roof station. A plain drone (Mavic, Matrice, M30T, "three drones") is never a dock. Vendor and model only as written ("DJI Dock 2"). Competitor docks (Skydio, Nokia, Citymesh, DroneMatrix, Sky-Hero, Everdrone, Aviant, Flock, BRINC, Axon, Percepto, Hextronics, …) are accepted as written. A count needs the number in the words.
6. **Money** (tender, grant, framework, budget): the buyer is this account (a framework counts if this account is a named buyer), and the amount, title and dates are in the words.
7. **Second reader** said wrong / not_supported: leave it.
8. **People.** Accept only when all hold: the full name is in the words, spelled as on the page, one clear person; the role or title is in the words and the words tie them to THIS agency; they hold the role now (leave "former", "ex-", "retired", "left", "voormalig", "ancien", "tidligere", "ehemalig", "f.d."…, judge with the page date); the proof type (quoted, speaking, filmed, posting, signing, named in case study) matches the words (a quote needs their own words in quotes; speaking needs a talk/panel/presentation); a spokesperson stays a spokesperson; a likely namesake or a different agency: leave. Never accept a private email, phone number, home town or family detail.
9. **Counter-drone** (detection, jamming, Aeroscope, drone bans, illegal hobby flights near airports, prisons, festivals) is not DFR: leave the stage or dock fact. A person's role in a C-UAS unit may still pass rule 8.
10. Unsure for any reason: leave it.

## How to accept
Write `accept-<cc>.tsv` in this folder, one fact per line:
`<accountId><TAB><id,id,…>[<TAB>{"field":"value"}]` (edits only when rule 2 allows). Put a `# <account> #n <short why>` comment line above each.
Then run (signed in as the delegated test approver, through the app's own accept action):
```
/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/0ee0eced-86cf-4e9a-8dee-a3356b18affe/scratchpad/r.sh acceptmany docs/research/logs/review-2026-11-06/accept-<cc>.tsv > docs/research/logs/review-2026-11-06/accept-<cc>.log 2>&1
```
If an accept fails, note the message and move on (do not retry with different values).

## Report
Write `report-<cc>.md`: one line per account with accepted facts (short, with page id), and a count of facts left by rule number. Totals at the top. Return the totals and anything the owner should look at (strong DJI dock or champion facts you had to leave, odd failures).

## Owner decisions, 11 Nov 2026 (apply to every country)
- **Dock-only aircraft = DJI dock.** A page naming a DJI Matrice 3D/3TD, 4D/4TD or 5D/5TD (any spelling in `DOCK_ONLY_AIRCRAFT`) passes rule 5 without the word "dock": accept with vendor `DJI` and the aircraft as the model.
- **Maker not named → vendor `Unknown`.** A fact that passes rule 5 (dock words on the page) but names no maker is accepted with the edit `{"vendor":"Unknown"}`. It counts as "Dock, maker not named", never as DJI. A dealer or integrator (iRed, Colena / Heliguy, Coptrz) is never the vendor: use `Unknown`, or `DJI` only when the words name DJI.
- **Dock words also include descriptions (rule 5):** drones in weatherproof / rooftop boxes, "boxes on the roof", a "remote box" or Automated Deployment System, drone hubs, drone launch sites, take-off and landing boxes, a drone "situated on a rooftop" and flown from the control room. A page with these words passes rule 5 (vendor `Unknown` unless the maker is named).
- Rules 2, 3 and 7 still apply: a count still needs the number of docks in the words; "will / plans" is still never Deployed; a second-reader "wrong" is still left.
