# Event synopses: why Secura should attend (owner, 20 Nov 2026)

The owner wants a report that makes the case for which events Secura (FlytBase's public-safety drone-dock business: DJI Dock software for police, fire, rescue, civil protection and security firms) should attend. Every event gets a short synopsis that builds the case for going, or says plainly why the case is weak. Readers: Secura marketing, sales and leadership, who know drones but not this dataset.

## Input

`synopsis-input-<a|b>.json`: one record per upcoming event, already sorted High, Medium, Low.
- `next`: the upcoming edition. `last`: the previous edition (evidence of who goes).
- Each has `partners` ("(priority)" = Milestone or Genetec), `accounts` (our accounts there, with Tier), `tier12`, `droneSessions` (agenda sessions on drones, DFR, docked drones, drone autonomy, public-safety or security drones, counter-drone; with up to 5 speakers each).
- `scale` (with the edition year it comes from), `cadence`, `cfs` (call for speakers, or null).

## Output

`synopses-<a|b>.json`: `{ "<event id>": "<synopsis>", ... }`, one entry for every event in your input, nothing else.

## How to write each synopsis

- 2 to 4 sentences, 35 to 75 words. Lead with the strongest reason to go, in this order of weight: Tier 1–2 accounts attending (name the strongest one or two), Milestone or Genetec there, drone sessions on the agenda (name the most relevant session or a speaker from an agency), scale, other partners. Then one sentence on what to do or what is missing.
- Use only what the record says. Never invent attendance, sessions, people, numbers or dates. When the upcoming edition has nothing yet and the last one does, say so with the year ("In 2026, ..."): last edition is evidence, not a promise.
- Where the evidence is thin, say exactly what is missing ("No agenda or exhibitor list published yet"; "None of our accounts found there so far"). A Low event can get a short, honest synopsis: one or two sentences.
- Name things: account names, session titles (quote them as written, in their own language if that is how they appear), partner names, figures with their year.
- Where a call for speakers is open, say so: speaking is the best way in.
- Write for a colleague: plain, specific, active voice, confident where the data is clear.
- Do not write: em dashes or en dashes (use a full stop, comma or colon); "not X, but Y" reveals; "no X, no Y" lists; questions answered by the next words; stock phrases ("unparalleled", "unlock", "game-changer", "in today's", "a must-attend", "don't miss", "key opportunity", "perfect platform"); exclamation marks; invented labels or slogans.
- FlytBase, NestGen and Secura are us: never a reason to attend.
- Tier 3 or untiered accounts may be named but carry less weight than Tier 1–2.

## Examples of the voice (illustrative, not real data)

- "The Norwegian Police Service (Tier 1) and Avinor (Tier 2) both spoke here in 2026, and the agenda ran 28 drone sessions, including a DFR track. The 2027 programme is not out yet. Book meetings with the police drone unit before the agenda fills."
- "Genetec exhibits, but none of our accounts has been found at any edition, and the agenda has no drone sessions. Worth attending only for the partner."

Check your file parses as JSON and covers every id in your input before you finish. Reply with one line: the count written.
