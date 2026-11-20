# Undated priority editions: find the real dates (owner, 20 Nov 2026)

Owner's choice: "Find the real dates". 33 High / Medium editions have only a year (`undated-editions.json`: edition id, title, year, city, country, website, the saved pages already linked). 30 are 2026 editions that still count as upcoming though most already happened. Set each edition's dates from a page that states them, so finished ones leave the upcoming lists. No rule change.

## Per edition

1. Read the linked saved pages first (`page-text.mts <id>`). If one states the dates of **this edition** (day and month, this year), use it.
2. Else find the event's official page for that edition (organiser's site first; then the organiser's press release or a recap). WebFetch or `web-search.mts` to find it, then save it (`save-web-picks.mts`, `AUTO_READ=0`, `COUNTRY=<cc>`, `FEED=events`) and check its saved text with `page-text.mts`.
3. Set the dates with the app's own action as the delegated approver: `set_edition_dates(p_edition_id, p_start, p_end, p_city, p_url, p_source_item_id)`. Signed in like `scripts/research/keep-research-rows.mts` does. Pass `p_source_item_id` of the saved page that states the dates, `p_city` only when that page names it (else null, the old city stays), `p_url` the edition's official page.
   - The RPC sets status past / confirmed itself from the dates.
   - A one-day event: `p_end` = `p_start`.
4. Write a TSV row per edition in `undated-dates.tsv`: edition id, title, start, end, city, page id, the exact words on the page that give the dates, outcome (set | not found | not held).

## Rules

- Dates only when a saved page states them, in its own words (decision 10). The words must be on the saved page's text.
- Right edition: the 2026 page for the 2026 edition. Never copy a date from another year's edition, and never guess from "usually in June".
- If the page says the 2026 edition was cancelled or not held, don't set dates; write "not held" with the words, and leave it for the owner.
- If no page states the dates, leave the edition as it is and write "not found" with what you checked.
- No LinkedIn, logins, paywalls or bot-check solving; Wayback copy as the last resort.
- One script at a time, in the foreground. Do not change app code or migrations. Temporary helper scripts in `scripts/research/` are fine; delete them when done.
- Plain words, no em or en dashes in prose.

## Tools

```bash
R="npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs"
$R scripts/research/page-text.mts <id> [id…] [--out dir]
$R scripts/research/web-search.mts <cc|-> "<query>" ["<query>"…]
COUNTRY=<cc> FEED=events AUTO_READ=0 $R scripts/research/save-web-picks.mts <picks.tsv>   # url<TAB><TAB>lang
```

Final reply: counts (set, of which now past; not found; not held), any that look odd, and the TSV path.
