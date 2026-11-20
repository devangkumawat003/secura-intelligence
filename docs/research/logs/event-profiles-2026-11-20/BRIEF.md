# Full event profile for 160 events (owner, 20 Nov 2026)

The owner wants each event on the Events board to carry a full profile. This run covers 160 event series: the 103 with an upcoming edition (any priority) and the 57 without one where most of our accounts went. The owner: "the more we find the better but 100 to 150 should be done". Breadth first: every series in your packet gets steps 1 to 3 before you go deep on any one.

## Per series, for the next edition and the last past edition

1. **Dates, 100%.** Start and end date of the **last edition** and the **next edition**, each from a saved page that states them in its own words.
   - Next edition missing from the app: find it on the event's **official site** first (then the organiser's press release). If the site names the edition and its year, add it through `load-events-people.mts` (an `events` entry with year, city, start, end on that page). If the organiser has not announced it, write "not announced" in your findings with the pages you checked.
   - An edition in the app without dates: `set-edition-dates.mts`. Right edition only (the 2025 page for the 2025 edition); never a date from another year, never "usually in June".
2. **Scale and footfall.** Attendees, exhibitors, speakers, countries, from a page that states them (official site, press release, recap): `load-edition-figures.mts`. `basis`: reported (after the event), expected (before), typical ("every year over…"). `bound`: exact, at_least ("over", "more than"), about, up_to.
3. **Agenda: drone sessions.** Read the agenda / programme of the next edition (if published) and the last edition. Keep every session, panel, track or workshop whose own words are about: drones, UAS / UAV / RPAS, DFR (drone as first responder), docked drones (dock, drone-in-a-box, drone station), drone autonomy (autonomous drones, BVLOS, remote operations), drones in public safety (police, fire, rescue, civil protection, border, coast guard), drones in security (perimeter, site security), counter-drone / C-UAS. Write each to `<packet>-sessions.json` (shape below) with **every speaker in it** (agencies, partners, DJI, vendors, competitors), name, job title and organisation as the page gives them. A session counts only when its title, track or description has the drone words; no guessing from a speaker's employer.
4. **Partners, Milestone and Genetec**, at both editions: exhibitor lists, sponsor pages, floor plans, partner pages, Milestone's and Genetec's own events pages and press releases. `partners.json` lists our 175 partners; Milestone Systems and Genetec are the priority partners. One `<packet>-partner-<slug>.json` per partner found (loader `load-partner-events.mts`).
5. **Our accounts at both editions**: speakers, panellists, moderators, exhibitors (a police / fire / civil protection stand), delegations, attendees with proof. Use `events-roster.mts <cc>` for the account names of that country; `account-lookup.mts` when unsure. Loader `load-events-people.mts` (people, appearances, presences), one file per country.
6. **Next edition's announced speakers and exhibitors** (any organisation that is one of our accounts or partners) when published.

## Inputs (this folder)

- `packet-<n>.json`: your series. Each has `id`, `name`, `website`, `country`, `boardPriority`, and every `editions[]` with `id`, `year`, `start`, `end`, `city`, `url`, `status`, `partners`, `milestone`, `genetec`, `accounts`, `tier12`, `speakers`, `figures` (what the app holds today). Skip what is already there and proven; fill what is missing.
- `partners.json`: our partners (`name` is the exact account name to use).

## Files you write (this folder, prefix = your packet, e.g. `p3-`)

- `<p>-<cc>-events.json`: `load-events-people.mts` shape (`docs/research/method/events-research.md` step 6).
- `<p>-dates.json`: `{ "dates": [{ "edition": "<id>", "start": "yyyy-mm-dd", "end": "yyyy-mm-dd", "city": "only if the page names it", "url": "official page", "item": "<saved page id>", "words": "the page's words giving the dates" }] }`.
- `<p>-figures.json`: `{ "figures": [{ "edition": "<id>", "item": "<page id>", "metric": "attendees|exhibitors|speakers|sessions|countries|floor_space", "value": 12000, "bound": "at_least", "basis": "reported", "unit": "m2 only for floor_space", "words": "over 12,000 attendees" }] }`. For an edition not in the app yet use `"event": { "series": "<exact series name>", "year": 2027, "name": "<event name on the page>" }` instead of `edition`.
- `<p>-partner-<slug>.json`: `load-partner-events.mts` shape (read its header).
- `<p>-sessions.json` (loaded later by the main session, after the new table exists; just write it):
  ```json
  { "sessions": [{ "edition": "<id>", "event": { "series": "<name>", "year": 2027 },
      "title": "the session title as written", "track": "track name or null", "date": "yyyy-mm-dd or null",
      "topics": ["drones","dfr","docked_drones","drone_autonomy","public_safety_drones","security_drones","counter_drone"],
      "item": "<saved agenda page id>", "words": "the title and the line that shows the drone topic, as on the page",
      "speakers": [{ "fullName": "", "title": "", "organisation": "", "role": "speaker|panellist|moderator|chair", "account": "exact account name if ours, else null", "words": "name with title/org as on the page", "item": "<page id if not the session page>" }] }] }
  ```
  Use `edition` when the edition is in the app, else `event`. `topics` only those the session's words support.
- `<p>-findings.md`: one row per series: last edition (dates, page), next edition (dates or "not announced", page), attendees (figure, page), drone sessions (count, titles), Milestone / Genetec (next, last), other partners, our accounts (count, Tier 1–2), gaps (agenda not published, page blocked, logged to manual sources). Then: searches run (Firecrawl count), load results, odd things for the owner.
- Append to `<p>-progress.md` after each series (one line: series, done / partial, what is missing). If you run out of room, the next run starts from this file.

## Order of work

For each series: steps 1 to 3 (dates, scale, agenda). Then a second pass for steps 4 to 6. Load as you go: dry run, fix SKIPs, then `--write`, per file. Keep each loader's output in `<p>-load.txt` (append).

## Rules (read `docs/research/method/events-research.md` fully first)

- Evidence or nothing: every date, figure, session, name, title and role from a saved page, in its words; the loaders quote-check.
- Save every page you use (`save-web-picks.mts`, `AUTO_READ=0`, `COUNTRY=<cc>`, `FEED=events`), then read it with `page-text.mts`. Official site first, then organiser press releases, agency news, programme PDFs, trade press. Listing sites (10times, eventseye, allevents…) only as the last source for dates, and say so in findings.
- Never write past a loader CHECK line. Use the existing series name for an existing event (`joinSeries` / `"join": true` as the loader asks).
- FlytBase / NestGen / Secura are us: never a research row.
- No LinkedIn, no logins, no paywalls, no solving bot checks. Event apps (Swapcard, Brella, Grip…), closed lists and LinkedIn posts go to `docs/research/<cc>/manual-sources.md` (append a row). If a site blocks plain fetches, Firecrawl fetches it (save-web-picks does this); last resort the Wayback Machine copy.
- Standard words only (Speaker, Panellist, Moderator, Chair, Exhibitor, Sponsor, Delegation, Attendee). Plain words, no em or en dashes in prose.
- Do not change app code or migrations. Temporary helper scripts in `scripts/research/` only if needed; delete them when done.

## RAM rules (16 GB laptop, 3 agents at once)

One script at a time, in the foreground, long timeout. No background jobs, no `pgrep` loops.

## Tools (repo root)

```bash
R() { npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs "$@"; }
R scripts/research/events-roster.mts <cc> docs/research/logs/event-profiles-2026-11-20/<cc>-roster.json
R scripts/research/web-search.mts <cc|-> "<query>" ["<query>"…]
COUNTRY=<cc> FEED=events AUTO_READ=0 R scripts/research/save-web-picks.mts <picks.tsv>   # url<TAB>account name or empty<TAB>lang
R scripts/research/page-text.mts <id> [id…] [--out dir]
R scripts/research/account-lookup.mts …                     # read its header for usage
COUNTRY=<cc> R scripts/research/load-events-people.mts <file.json> [--write]
R scripts/research/load-partner-events.mts <file.json> [--write]
R scripts/research/load-edition-figures.mts <file.json> [--write]
R scripts/research/set-edition-dates.mts <file.json> [--write]
```

WebSearch and WebFetch are fine for looking; a page only counts once saved.

## Final reply

Short: series done / partial; last and next edition dates set (and how many "not announced"); figures added; drone sessions found (count, top events); Milestone / Genetec found (next, last); our accounts found (new, Tier 1–2); failures. The details live in your findings file.
