# Brief: V8 redesign boards for Secura Marketing Intelligence (every screen)

All paths below are under the scratchpad
`/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/c47d5b27-e025-40ef-8ad5-0ff48b4ba7ab/scratchpad`
(called `$S`). The repo is `/Users/flytbasemacbookm5-1/Git/secura-intelligence`.

## What the owner asked for (17 Nov 2026)

These are the owner's own words.
- "I don't mean we change our current layout and design, we just need some colors." The colours are approved.
- "Every type of table we have has to sit in a defined container. It can't stay there without one."
- "Do it the way the V7 design canvas was done."

V7 was built with a Python generator: one kit of shared building blocks, plus page scripts that write one `.dc.html` artboard per screen. We are doing the same again as **V8**.

## Inputs

1. **`$S/gen8/kit8.py`** holds the shared building blocks. Read it fully first, and import it with `sys.path.insert(0, "$S/gen8")`. **Do not edit kit8.py.** If you need a new block, define it in your own generator file in the same style: inline styles, kit tokens, no raw new colours.
   - `screen(...)` draws the frame.
   - `table(...)` always returns a flush card. **Never write a bare `<table>`.** Use `table()` for every grid of rows and columns, including small ones on record pages.
   - Other blocks: `card`, `stat`, `grid`, `views`, `filters`, `keyfields`, `tabs`, `record_header`, `drawer`, `section`, `two`, `rel`, `bars`, `columns_chart`, `stacked`, `tag(text, tone)`, `dot(text, kind)`, `prio`, `AI`, `badge`, `added_automatically`, `L`, `sub`, `ailine`, `write`.
2. **`$S/all/<route>.jpg`** are today's real screens, 1440 wide and cut at 2400px, with the colours already applied. File names are the route with ids replaced by `id` (for example `accounts_id_activity.jpg` is `/accounts/<id>/activity`). **Open each screenshot with the Read tool before you draw that screen.** The board must keep that screen's layout:
   - the same sections, order, headings and column names;
   - the same buttons and words.
3. **`$S/v7ref/gen7.py`, `gen7b.py` and `pages.py`** are the V7 page scripts. Use them as the model for how a page script is written.
4. **Rules:**
   - `/Users/flytbasemacbookm5-1/Git/secura-intelligence/.claude/skills/secura-intelligence-ui/SKILL.md`: read Part 2 (Colour) and Part 4 (names).
   - The **no invented labels** rule in the repo's `CLAUDE.md`. Every heading, column, button and status word must already exist on the screenshot, in `src/shared/ui/words.ts`, or be a standard CRM, marketing or procurement term. No slogans.

## What changes on every board, compared with the screenshot

- **Tables:** every table goes in a card via `table(title=..., tone=...)`. When the screenshot shows a heading above a table, that heading becomes the card's title row and the heading outside is dropped. Links such as "All signals" go in `action=`.
- **Object colours (`tone`):**
  - each card gets the tone of its object: `dashboard`, `signals`, `ask`, `leads`, `accounts`, `contacts`, `events`, `markets`, `outreach`, `review` or `settings`;
  - KPI tiles use `stat(..., tone=)`;
  - charts use `bars(rows, tone)` and `columns_chart(..., tone)`.
- **Coloured words:**
  - evidence words through `dot()`: `verified`, `likely`, `weak` (Single weak source), `disagree`;
  - freshness through `dot()`: `fresh`, `ageing`, `stale`;
  - contact status tags: Champion `tag(..,'leads')`, Decision maker `'accounts'`, Drone advocate `'contacts'`, Not relevant plain `tag(..)`;
  - signal type tags: `'signals'`;
  - job and run states: `dot(...,'ok'|'failed'|'off'|'running')`.
- **Amber** (`.pri` button, `prio()`) appears at most once per screen, as today.
- **Decision 23 (auto-accept with Undo)** appears only where the brief for your group says.
- **Content:**
  - Use the real names, numbers and dates from the screenshots.
  - Where a screenshot shows an empty table, fill the board with rows built from real records seen in other screenshots (any `$S/all/*.jpg`), so the design shows a filled state. Never invent agencies or people.
  - If nothing real fits, keep the empty state and its exact wording.
- **Sidebar:** `screen(title, active, crumbs, content, h, sub_active=)`.
  - `active` is the sidebar name as it is written there (`'Accounts'`, `'Settings'`, `'Review queue'`…). Hidden pages pass `None`.
  - For Outreach pages, pass `sub_active='Campaigns'` and so on.
  - Board file names: `V8_<Name>.dc.html`, short CamelCase, unique. Links between boards use those names.

## Output (your group only)

1. Write `$S/gen8/gen_<group>.py`. Running it writes your boards into `$S/canvas8/project/`.
2. Run `python3 $S/gen8/gen_<group>.py`, then measure:
   `NODE_PATH=/Users/flytbasemacbookm5-1/Git/secura-intelligence/node_modules node $S/gen8/measure.cjs V8_A.dc.html V8_B.dc.html ...`
   - It prints each board's height. Re-run your script with `h=` set to the measured height, rounded up to the next 10.
   - Any `OVERFLOW` must be fixed.
   - Add `--shot` to save previews to `$S/gen8/preview/`. Look at a few with Read to catch broken layout; three to five previews is enough.
3. Write `$S/gen8/manifest_<group>.json`: a list, in the order the screens should appear, of
   `{"file": "V8_X.dc.html", "title": "<sidebar section> · <screen name>", "route": "/accounts/[id]", "h": <height>, "plan": "<2–4 short plain sentences: what changes on this screen compared with today>"}`.
   - Write the plan in plain words, for example: "Contacts table moves into a card. Champion and Decision maker tags take their colours. Evidence shows a coloured dot."
4. Do not publish anything. Do not touch `canvas.json`, other groups' files or the repo.

Reply with: the list of boards (file, height), anything you could not draw and why, and any label you were unsure about.
