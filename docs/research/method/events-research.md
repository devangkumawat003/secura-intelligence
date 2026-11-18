# Events research, per country (owner, 18 Nov 2026)

Owner's ask: "search for events per country and find if the accounts we have attend those events, if yes who is the person who attended. Also search if they are speakers at the event or panelist or attendees. Search the web properly. We want to know if our accounts are present at those events or not."

Why: events are where Secura goes to market itself (targeted marketing). We need to know which events our accounts' people speak at, sit on panels at or attend, so we can pick events and meet them there.

Scope: **every account we hold in the country, whatever the tier** (owner: the tier list is changing). Every public-safety segment (decision 17). Events in the country **and** events abroad where the country's people show up.

Earlier work to reuse: Belgium plan `~/.claude/plans/belgium-events-speakers-relationship-map.md`, Belgium results `docs/research/be/people-events.md`, each country map's events row (§10 and the "Events" lines).

## Rules that never bend

- **Evidence or nothing.** Every event, person, role and account presence comes from a page saved in the app (`source_item`). The name, the role and the organisation must be in the page's words. The loader checks the words against the saved text and skips anything not found.
- **No guessing the role.** Speaker, panellist, moderator, organiser, exhibitor, sponsor, delegation or attendee only when the page says so. A name on a programme without a role word = speaker only if it sits in the speakers / programme list; otherwise leave it out.
- **Attendee needs proof too:** a delegation article, the agency's own news ("our drone team visited…"), a council or college decision approving the trip, a photo caption naming the person, a registration list published by the organiser, or a press recap. "The public included police and fire services" is not an attendee row for any account; write it in the notes.
- **Right person, right agency.** Full name + the agency on the same page. A namesake or a former job is not a match. When the page names a person but not the agency, leave the person out.
- **Dates only when the page states them** (decision 10). Otherwise leave start/end empty and give the year from the edition label.
- **No LinkedIn, no logins, no paywalls, no solving bot checks.** Event apps, LinkedIn posts and closed pages go to `docs/research/<cc>/manual-sources.md` for the owner.
- **Exhibitors are companies.** Our agencies are rarely exhibitors. Record competitor exhibitors (Skydio, BRINC, Flock Safety, Axon, Parrot, DJI dealers) in the events file as notes, not as presences on our accounts.
- Plain words in files; standard labels only (CLAUDE.md hard requirement). No em or en dashes in prose.

## RAM rules (16 GB laptop)

- One script at a time, in the foreground, with a long timeout. No background jobs.
- Never write `until ! pgrep -f "x"` loops (they match themselves). Use `pgrep -f "[x]"` if you must check.
- Use `AUTO_READ=0` when saving pages: the radar's reader lane reads them later.

## Tools (all from the repo root)

```bash
R="npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs"
$R scripts/research/events-roster.mts <cc> docs/research/logs/events-2026-11-18/<cc>-roster.json   # our accounts, aliases, current people
COUNTRY=<cc> FEED=events AUTO_READ=0 $R scripts/research/save-web-picks.mts <picks.tsv>             # save pages: url<TAB>account canonical name or empty<TAB>lang
$R scripts/research/web-search.mts <cc|-> "<query>" ["<query>"…]                                  # Firecrawl web search (owner approved for events research, 18 Nov 2026)
$R scripts/research/page-text.mts <id> [id…] [--out dir]                                            # the saved text the quote check uses
COUNTRY=<cc> $R scripts/research/load-events-people.mts <data.json>            # dry run: shows what would be added, skips words not on the page
COUNTRY=<cc> $R scripts/research/load-events-people.mts <data.json> --write    # writes through the app's own actions as the delegated approver
```

Web search: use `web-search.mts` (Firecrawl; the owner approved it for this research on 18 Nov 2026, so it is the main search tool) and WebSearch while the session allows it; WebFetch to look at a page before saving it. Search in the country's own languages first, then English. Batch several queries per `web-search.mts` call. Log the number of Firecrawl searches in the findings file. Save every page you use as evidence with `save-web-picks.mts`; a page you only looked at is not evidence.

## Steps per country

1. **Roster.** Run `events-roster.mts`. Read the accounts (names, native names, aliases, types, regions) and the current people.
2. **Event list.** Find the events the country's public-safety people go to:
   - national and regional police, fire, civil protection, emergency management, search and rescue, EMS, border and coast guard, customs, prisons, ports and airports, municipal safety congresses and study days;
   - drone and UAS fairs and conferences in the country;
   - the organisers' sites: federations, unions, training academies, ministries, universities, drone associations;
   - vendor and integrator customer days (DJI dealers, Citymesh-type operators, local integrators);
   - events abroad where the country's people show up: Milipol, Interschutz, GPEC, Enforce Tac, European Police Congress, Security & Policing, EENA, Amsterdam Drone Week, Commercial UAV Expo, CEPOL / Europol events, World Police Summit, Intersec, IACP, Xponential, NestGen (Secura's own; registrations are in the NestGen connector);
   - the country map's events row.
   Search terms in the native language: congress / conference / study day / symposium / seminar / fair / expo + drone / UAS / police / fire / rescue / civil protection, and "speaker", "panel", "programme", "agenda". Keep the editions 2024, 2025, 2026 and any announced 2027.
3. **Pages per edition.** For each event that fits (public-safety audience, or drone/UAS content), find and save the programme, agenda, speakers, panels, moderators, exhibitors, sponsors, delegations, the post-event press recap and the photo gallery captions.
4. **Reverse search.** For accounts with a drone program or a named drone lead, and for every person in the roster: search "<person> + speaker / panel / conference / congress (native words)" and "<agency> + congress / conference / visit / delegation". This finds events step 2 missed. Save every page that shows an appearance.
5. **Match.** Read each saved page (`page-text.mts`). For each named person and agency, match to the roster: account by its canonical name (use the exact `name` from the roster), person by full name. New people at our accounts are allowed when the page has full name + agency + role (they are created through the app's own action as the delegated approver; the event page is their first proof).
6. **Load.** Write `docs/research/logs/events-2026-11-18/<cc>-events.json` in the loader's shape:
   ```json
   {
     "events":      [{"key":"dv25","item":"<full 36-character page id>","name":"<event name exactly as on the page>","year":2025,"city":"Liège","country":"BE","start":"2025-05-20","end":"2025-05-20"}],
     "people":      [{"key":"tuts","item":"<page id>","name":"<name exactly as on the page>","fullName":"Nicolas Tuts","country":"BE","account":"<roster canonical name>","titleWords":"<title words exactly as on the page>","title":"<title>","verified":true}],
     "appearances": [{"person":"tuts","event":"dv25","role":"speaker|panellist|attendee|exhibitor|organiser","topic":"<short topic from the page>","item":"<page id that shows the appearance>","words":"<the page's words naming the person and showing the role>"}],
     "presences":   [{"event":"dv25","account":"<roster canonical name>","role":"exhibitor|presenter|delegation|sponsor","item":"<page id>","words":"<the page's words that show it>"}]
   }
   ```
   - Moderators go in as `panellist` with topic "moderator: …".
   - **Appearance proof (S-local-63):** every appearance carries `item` + `words`: the exact words on that saved page that **name the person and show the role or session** (for example "Panel: drones in policing. Moderator: Jan Jansen, Politie"). A name alone is not enough. The loader quote-checks them; words not on the page skip the row. With no `words`, the loader takes the person's own page (`people[].item`) and the words around their name; give the words yourself whenever the role is not on that line.
   - **Pending review:** the loader writes every appearance and presence as Pending review. A person keeps or undoes each one on the event page (or the account, contact and partner pages). An undone row is never written again.
   - `verified: true` only when the page is dated within the last 12 months.
   - The dry run prints CHECK when an event name would join an existing series with a different name (the app joins fuzzy matches ≥ 0.6). Same event → add `"join": true` to that event; a different event → use the page's fuller name. Never write past a CHECK.
   - Run the dry run, fix every SKIP you can (exact words), then run `--write`. Keep both outputs in `docs/research/logs/events-2026-11-18/<cc>-load.txt`.
7. **Write the findings** to `docs/research/<cc>/events.md`:
   - **Events**: one row per event series: name, organiser, cadence, usual month, city, audience, editions found, saved page ids.
   - **Our accounts at events**: one row per account × edition × person: account, person, title, event edition, role, page id.
   - **Not found**: events checked with no account of ours named, and accounts searched with no event found (counts, plus the notable ones).
   - **Competitors exhibiting**, **Manual sources** (what you could not fetch), **Searches run** (count by language).

## What to report back

Counts (events found, editions, pages saved, accounts present, people, by role), the top events by number of our accounts present, anything that failed to load and why, and the path of the findings file.
