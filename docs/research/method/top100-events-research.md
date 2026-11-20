# Top 100 events: official exhibitor and speaker lists, every detail (owner, 19 Nov 2026)

Owner's words: "Take the list of top 100 events we have and then research them thoroughly. Go to their official websites and get the proper exhibitor and speaker list. Exhibitors will have our partners. Speakers will have our accounts. List only the accounts we have in our app. For exhibitors we have to find Milestone and Genetec in all those 100 top events, dated or non dated; we just need the next edition list of exhibitors from today. Also every detail we need for those 100 events should be complete. I need real data. If you are not able to find anything let me know."

Why: the earlier partner pass searched the partners' own sites and news, not each event's exhibitor list, so it missed, for example, Milestone at ISC West.

**The list** (owner's choice "50 + 50", 19 Nov 2026): `docs/research/logs/event-scale-2026-11-19/top100.tsv`. It has two halves:
- the 50 series with the most of our accounts at any edition (plain count);
- the 50 biggest by exhibitors and attendees, taken alternately, plus Milipol, GPEC and SICUR, which have no size figure yet.

Our own event (NestGen / FlytBase) is left out.

## Rules that never bend

The rules of `events-research.md` and `event-scale-research.md` apply:
- every row comes from a page saved in the app;
- the words are copied from the saved text;
- no LinkedIn, logins, paywalls or bot-check solving;
- one script at a time in the foreground, at most 3 agents.

Event apps and directories behind a login are **flagged, not read**: write them in your notes under "Could not get".

## Per event, in this order

1. **The next edition from today (19 Nov 2026).** This is the first edition that has not ended. If the app has no row for it, use `event` {series, year, name} and the loaders add it from the page.
2. **Website.** Save the official site's home page or the next edition's page, and give a `website` detail.
3. **Every detail of the next edition** (`batch-<n>-details.json`, shape in `event-scale-research.md`):
   - `start_date` and `end_date`, `venue`, `organiser`;
   - `cfs_url` and `cfs_deadline` when a call is published;
   - size figures (`batch-<n>-figures.json`): the last edition's reported attendees and exhibitors, and the next edition's expected ones.
4. **Exhibitors of the next edition** (the official exhibitor list or floor plan directory; Firecrawl renders JavaScript directories):
   - **Milestone and Genetec, for every event.** Open the directory's own search for each name (for example the directory URL with `?search=milestone` or the A–Z letter page), save that page, and record the result:
     - **exhibiting**, with the words: the list entry, and the booth if shown;
     - **not in the list**: the list is published and the name is not on it; give the URL you checked;
     - **list not published yet**, or **list behind a login**.
   - **Every other partner** in `docs/research/logs/event-scale-2026-11-19/partners-roster.json` (174 partners, aliases included). Read the full exhibitor list once, compare it with the roster, and record each partner you find. Partners are companies: exact company name, or an alias on the roster.
   - A partner that is a sponsor or presents a session counts too (role `sponsor`, or `speaker` with `partnerPresents`).
5. **Speakers of the next edition.** If that programme is not out yet, use the latest edition whose programme is published, and record it on that edition. Read the full speaker list. For each speaker's organisation, check it is an account in the app:

   ```bash
   $R scripts/research/account-lookup.mts <cc|-> "<organisation as on the page>" ["…"]
   ```

   - Only EXACT, ALIAS, or a clearly identical organisation (same agency, same country) counts. **List only accounts we have in the app.** A speaker whose organisation is not an account is left out.
   - Partners' own speakers count as partner people (partner files below).

## Output files (all in `docs/research/logs/event-scale-2026-11-19/`)

- `top100-b<n>-details.json`, `top100-b<n>-figures.json`: shapes as in `event-scale-research.md`.
- `top100-b<n>-partner-<partner-slug>.json`: one per partner found, in the shape `load-partner-events.mts` reads:

  ```json
  {"partner": "Milestone Systems", "events": [{"key": "iscw27", "item": "<page id>", "name": "ISC West 2027", "year": 2027, "role": "exhibitor", "words": "Milestone Systems Booth 12057", "booth": "12057"}]}
  ```

  Use `joinSeries` with the exact series name from `top100.tsv` so the row lands on the right series.
- `top100-b<n>-people-<cc>.json`: speakers at our accounts, in the shape `load-events-people.mts` reads (see `events-research.md` step 6). The events carry `"joinSeries"`-style exact names, or `"join": true` when the dry run prints CHECK for the same event. Use one file per country of the accounts (the loader's COUNTRY).
- `top100-b<n>-status.md`: **one row per event**, the owner reads this:

  | Event | Next edition | Website | Dates | Venue | Organiser | Speakers list | Our accounts speaking | Exhibitor list | Milestone | Genetec | Other partners | Could not get |

  Write "Exhibiting (booth)", "Not in list (URL)", "List not published yet", or "Behind login" in the Milestone and Genetec columns. Never leave a cell empty: write what you checked.

## Checks before you finish

Run every dry run and fix every SKIP:
- `load-edition-details.mts`;
- `load-edition-figures.mts`;
- `load-partner-events.mts <file>`;
- `COUNTRY=<cc> load-events-people.mts <file>`.

Don't run `--write`. The lead session loads and approves.
