# Major events: batch brief (owner, 23 Nov 2026)

Plan: `~/.claude/plans/major-events-coverage.md`. Owner: "I want every edition of them recorded from 2024 onwards", "check if any of our SSP accounts were there", "check their agenda and get drone and other things", "get their regional events also, like ISC has East and West". Worked example: the ISC pass (`docs/research/logs/isc-2026-11-23/`).

Read first: `CLAUDE.md` (true to sources, no invented labels, no em or en dashes in prose), `docs/research/method/events-research.md`, `docs/research/method/partner-events-research.md`.

## Per series, in this order

1. **Series and regional editions.**
   - Find the organiser and its own list of events. Each separately named show (for example ISC West, ISC East, ISC Brasil) is its own series.
   - The same show moving city stays one series.
   - Check the app first. Never make a second series of a show already there; use `joinSeries` or `join`.
   - If a show was renamed, join the old series and note the new name.
2. **Editions 2024, 2025, 2026 and the next announced edition.**
   - Dates, city, venue and website, only from the organiser's own site or a Wayback copy of it.
   - Dates only from the page's words. If the page gives a year only, the edition gets the year only.
   - Calendar sites are not proof.
   - Loaders: `load-edition-details.mts` (event rows add the edition, plus start_date, end_date, website and venue) and `set-edition-dates.mts`. If the date checker does not read a range such as "12 en 13 april", use `set-edition-dates.mts` with the page's exact words.
3. **Who was there (each edition).**
   - Save the exhibitor list, floor plan, sponsor page, speaker list and programme. Exhibitor-detail or invite pages (for example `*.nvytes.co` "X is exhibiting at …") count as proof.
   - Run `scripts/research/match-event-lists.mts <page ids…> --json <out>`. It lists candidates among the 159 SSP accounts, every partner and the Tier 1-2 DFR accounts.
   - Confirm each candidate on the page. Same legal name or website; a namesake is dropped (Securitas is not Securitas Technology; a group name stays on the group account; never guess a branch).
   - Load confirmed rows:
     - Partners: `load-partner-events.mts`.
     - Accounts: `load-events-people.mts` (`present`). Every quote-checked row is written kept (owner, 23 Nov 2026: "approve them also"); Undo stays on each row.
   - Priority partners are checked by name too, even if the script misses them: Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions.
4. **Agenda (each edition with a published programme).**
   - Record sessions on these topics, each with its title, track, date, speakers (organisation as written) and the page's words:
     - drones, dfr, docked_drones, drone_autonomy, public_safety_drones, security_drones, counter_drone
     - remote_monitoring, ai_video_analytics, perimeter_critical_infrastructure (S-local-110, being applied now; if the loader refuses them, keep the rows in the file and say so)
   - Load with `load-event-sessions.mts`. Record the agenda check (published with N sessions, not published, none on the programme) with `load-cadence-agenda.mts`.
5. **Competitors** (Skydio, BRINC, Flock Safety, Axon, and DJI resellers that are not our partners): note them per edition in the batch note. Never load them as our accounts.

## Tools and rules

- One script at a time, foreground, long timeout, no background jobs.
- Set `R="npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs"`.
- **Search:** `FIRECRAWL_BASE_URL=http://127.0.0.1:3012 $R scripts/research/web-search.mts <cc|-> "<query>" …` uses the self-hosted Firecrawl; cloud Firecrawl is out of credits. WebSearch and WebFetch may find candidates, but evidence must be a page saved in the app.
- **Save:** `FIRECRAWL_BASE_URL=http://127.0.0.1:3012 COUNTRY=<cc> FEED=events AUTO_READ=0 $R scripts/research/save-web-picks.mts <picks.tsv>`. The TSV format is url, then an empty column, then lang, separated by tabs.
- **Pages that save as empty shells** (Messe Frankfurt, NürnbergMesse and similar): `scripts/research/save-rendered-picks.mts` forces the Firecrawl render through the same save path (batch 2).
- **Read:** `$R scripts/research/page-text.mts <id>`. Never use a block page or an empty shell as evidence.
- **Load:** dry run every load first, fix every skip, then `--write`. Use full 36-character page ids, and only page words in `words`.
- Never edit `src/` or `supabase/`.
- No LinkedIn or Facebook collection, no logins, no paywalls, no bot-check solving. Sightings we cannot prove go in `docs/research/partners/manual-sources.md` under the batch's heading.
- FlytBase and NestGen are ours: never record them.

## Output per batch

`docs/research/major-events/batch-<n>/`: the input JSON files, the load logs, and `notes.md`. The notes give, per series:

- the editions loaded (dates, city, page)
- our accounts and partners present per edition (role, booth, page)
- the agenda sessions by topic
- competitors seen
- what could not be proven and why

Final report under 300 words.
