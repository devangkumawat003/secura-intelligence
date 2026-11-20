# Priority events × target accounts (owner, 19 Nov 2026)

Owner's ask: for the **priority events** (High and Medium on the Events board), find out whether any of our **target accounts** are there, as speaker, panellist, moderator, exhibitor, sponsor, delegation or attendee, and who the person is. The owner approved this plan on 19 Nov 2026: database first, then the event's own website, then other public pages (news, agency newsrooms, programme PDFs, partner pages), and flag what we cannot fetch.

## Inputs (this folder)

- `packet-<a|b|c>.json`: your event series. Each has `id`, `name`, `website`, `usual_country_code` and `editions` (`id`, `when`, `url`, `accounts` = our accounts already linked, `targets` = target accounts already linked).
- `targets.json`: the 816 target accounts (Tier 1 or 2; this includes every MQL and every Verified DJI dock account): `id`, `name` (canonical), `native`, `country`, `tier`, `mql`, `dji`.
- `priority-events.json`: the 85 High / Medium editions and the target accounts already linked to each.

## What to do per series

1. Pick the editions to research: the **upcoming** one (programme, speakers, exhibitors if already published) and the **most recent past** one (full programme, speaker list, exhibitor list, delegations, press recap). Skip an edition when the database already shows good coverage, but still check the speaker list once for missed targets.
2. Find the pages, on the event's official site first: programme / agenda, speakers, panels, moderators, exhibitors, sponsors, partners, official delegations, press recap, photo captions. Then other public pages: agency news ("our drone team presented at…"), organiser press releases, programme PDFs, Genetec / Milestone event pages. Search in the event's language first, then English.
3. Save every page you use as evidence (`save-web-picks.mts`, `AUTO_READ=0`). Use `page-text.mts` to read the saved text; the loader quote-checks against it.
4. Match names to our accounts (any account we hold, not only targets; the report singles out targets). Use the exact canonical `name` from `targets.json` or from `events-roster.mts <cc>`. Use `account-lookup.mts` when unsure. Right person, right agency, on the same page.
5. Write a loader file per country of the accounts you matched: `<packet>-<cc>-events.json` (loader shape in `docs/research/method/events-research.md` step 6). For an existing edition use the event name so it joins the existing series; the dry run prints CHECK when a join needs `"join": true` (same event) or a fuller name (different event). Never write past a CHECK.
6. Dry run, fix SKIPs, then `--write`, with `COUNTRY=<cc>`. Keep both outputs in `<packet>-<cc>-load.txt`.

## Rules (from docs/research/method/events-research.md; read it fully first)

- Evidence or nothing: event, person, role, account presence all from a saved page, in the page's words.
- No guessing roles. Attendee needs proof (delegation article, agency news, council decision, published registration list, photo caption, press recap).
- Exhibitors are mostly companies. Competitor exhibitors (Skydio, BRINC, Flock Safety, Axon, Parrot, DJI dealers) go in the findings notes only. A police / fire / civil protection stand at a fair is a presence (`exhibitor`) on that account.
- Dates only when the page states them. FlytBase / NestGen / Secura are us: never a research row.
- No LinkedIn, no logins, no paywalls, no solving bot checks. Event apps (Swapcard, Brella, Grip, etc.), closed attendee lists and LinkedIn posts go to `docs/research/<cc>/manual-sources.md` (append a row) for the owner.
- If a site blocks plain fetches, Firecrawl fetches it (save-web-picks does this); last resort is the Wayback Machine copy.
- Plain words, standard labels only (Speaker, Panellist, Moderator, Exhibitor, Sponsor, Delegation, Attendee). No em or en dashes in prose.
- Do not change app code or migrations. Only the tools below, plus files in this folder and `docs/research/<cc>/manual-sources.md`.

## RAM rules (16 GB laptop, 3 agents at once)

One script at a time, in the foreground, long timeout. No background jobs, no `pgrep` loops.

## Tools (repo root)

```bash
R="npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs"
$R scripts/research/events-roster.mts <cc> docs/research/logs/priority-events-2026-11-19/<cc>-roster.json
$R scripts/research/web-search.mts <cc|-> "<query>" ["<query>"…]
COUNTRY=<cc> FEED=events AUTO_READ=0 $R scripts/research/save-web-picks.mts <picks.tsv>     # url<TAB>account canonical name or empty<TAB>lang
$R scripts/research/page-text.mts <id> [id…] [--out dir]
$R scripts/research/account-lookup.mts …    # read its header for usage
COUNTRY=<cc> $R scripts/research/load-events-people.mts <data.json>            # dry run
COUNTRY=<cc> $R scripts/research/load-events-people.mts <data.json> --write
```

WebSearch and WebFetch are fine for looking; a page only counts once saved. Log the number of Firecrawl searches.

## Output

`<packet>-findings.md` in this folder:
- **Target accounts at priority events**: one row per account × edition × person: account, country, tier / MQL / DJI dock, person, title, edition, role, page id. Mark rows that were already in the database before today.
- **Other accounts of ours found** (not targets), same columns, short.
- **Checked, no target account found**: each series / edition checked, which pages were read.
- **Manual sources**: what you could not fetch, and where you logged it.
- **Competitors at these events**, **Searches run** (Firecrawl count, by language), **Load results** (written, skipped and why).

Your final reply: counts (series checked, pages saved, target accounts found new vs already known, people, by role), the top events by target accounts, failures. Keep it short; the details live in the findings file.
