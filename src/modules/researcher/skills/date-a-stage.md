---
name: date-a-stage
description: Find the dated words for an agency's drone programme stage (pilot start, procurement, go-live, expansion, end). Use when someone asks since when, or when a stage has no date.
---
# Date the stage

Goal: words on a page that give a full date (day or month with a year) for a stage. A date shown on screen needs those words; otherwise say "seen in an article from <date>".

1. `search_database` with the agency name and pilot / trial / launch / tender words (and the native ones); read the hits with dates in their text, not only a byline.
2. A register notice (kind tender) has publication and deadline dates: `search_database` with `kinds: ["tender"]` and the buyer's name.
3. If nothing dated is held, ask for: `radar_news_search` `"<agency name>" <native drone word> <native pilot or launch word>`, then `radar_web_search` `site:<agency domain> <native drone word>` (press releases carry dates).
4. Report the stage with its date words quoted, or say the date is not stated.
