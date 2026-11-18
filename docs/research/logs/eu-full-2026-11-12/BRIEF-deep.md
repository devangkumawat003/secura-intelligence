# Brief: deep pass on accounts the sweep flagged (owner, 12 Nov 2026)

Owner (12 Nov 2026): full research on every European account, tiered.
- The sweep (tier 1) searched every account.
- Accounts where it found a dock, a DFR / BVLOS trial, a drone tender or framework, or a named drone unit now get **Kundli-depth research** (tier 2).

## Read first
1. `docs/research/eu/kundli/_brief.md`: **the method. Follow it in full.** That means:
   - priority sources first, with a §5.2 Source Audit over the whole country source map
   - at least 8 open-web searches
   - PDFs saved in full
   - truth rules and the document format
   
   Only the date line changes: use the day you write.
2. `docs/reference/dock-radar-kundli/kundli-creation-process.md` (step 3 and step 4), and the worked example `docs/research/be/kundli/pz-westkust.md`.
3. `docs/research/logs/review-2026-11-06/RULES.md`: dock aliases and maker rules. A DJI dock-only aircraft counts as a DJI dock. A dealer is never the vendor. No maker named means "Unknown".
4. Your task lists the accounts: the rows of `docs/research/logs/eu-full-2026-11-12/<cc>/deep-candidates.tsv`. Also read that country's `sweep-notes.md`.

## Steps per account
1. Make the context pack:
   ```
   ./scripts/research/kundli-dr.sh context <accountId> docs/research/eu/kundli/_context/<slug>.md
   ```
   Skip this if it already exists and is from today.
2. Research as `_brief.md` says, with `kundli-dr.sh search | save | pdf | page`.
3. Write `docs/research/eu/kundli/<slug>.md`. **If a Kundli for this agency already exists, add a dated "Update 12 Nov 2026" section** rather than rewriting it.
4. Note one line per account in `docs/research/logs/eu-full-2026-11-12/<cc>/deep-notes.md`:

   account | verdict (DJI dock owned / DJI dock trial / dealer demo / competitor dock / maker not named / drones only / nothing) | key page ids | next step

## Order
1. DJI dock
2. Dock with maker not named
3. Competitor dock
4. DFR trial
5. Drone tender or framework
6. Drone unit

## Rules
- **ONE command at a time, in the foreground.**
  - No background jobs.
  - No `until pgrep` loops.
  - No helper agents.
  
  Ten agents share a 16 GB laptop.
- **Do not accept, reject, link or create anything in the app.** The main session runs the review. Do not run `kundli-save.mts`; the main session saves the Kundlis after review.
- No LinkedIn, Facebook, Instagram or X. No logins. Paywalls only through the Wayback copy. Never solve a bot check. No Apollo. People: names and titles only.
- CRM section: "To be filled from Secura's CRM link table by the main session."
- No edits under `src/`, no commits.

## Your final reply
One row per account (verdict, key page ids), the Kundli files written, and owner decisions.
