# Target events to the end of 2027: verify and complete (owner, 20 Nov 2026)

The owner is building a report for their manager to approve which events Secura goes to. For every target event the report needs these fields, each proven by a saved page or stated as "none found" / "not announced" with the pages checked:

1. **Partners attending**, next and last edition.
2. **Priority partners attending** (Milestone Systems, Genetec), next and last edition.
3. **Our accounts attending**, and which of them are **Tier 1 or Tier 2**.
4. **Agenda: drone tracks.** Is there a session, track or panel on drones, DFR (drone as first responder), drone autonomy (autonomous, BVLOS, remote operations), or docked drones (dock, drone-in-a-box, drone station)?
5. **Website** of the event (the organiser's own site).
6. **Call for speakers**: the page, or "not announced".
7. **Cadence**: annual, every two years (biennial), irregular, or one-off, in the event's own words where possible.

The owner: "we have to be critical in the data we get for the events". Check what the app already holds, not only what is missing. A wrong row is worse than an empty one.

## Your packet

`packet-<n>.json`: one entry per series. `group: "window"` = the app already holds an edition between 20 Nov 2026 and 31 Dec 2027 (`next`). `group: "recurring"` = no such edition in the app yet (`next: null`); the last edition and signals are strong, so a 2027 edition may exist. Each entry carries what the app holds today for `next` and `last` (dates, status, city, url, website, cfs, partners, priorityPartners, accounts, tier12 names, sessions, figures) and `flags` from the audit (`cadence_mismatch`, `no_website`, `next_undated`…). `partners.json` lists our partners (`name` = exact account name).

## Per series, in this order

**Step 0. Is it a target at all?** For `recurring` series: does it repeat (an earlier edition, "annual", "2nd edition", a 2027 date)? If it was a one-off (a single ceremony, launch, roundtable, training day, project meeting), write `"verdict": "one_off"` with the page, and stop there. Also stop with `"verdict": "not_an_event"` (a webinar series, a news item), `"closed"` (members or agencies only, no companies; quote the words), or `"duplicate_of": "<series name>"` when the same event is in your packet or the app under another name.

**Step 1. Next edition until 31 Dec 2027.** Official site first, then the organiser's press release. If the site names the edition and its year, add it (`<p>-<cc>-events.json`, an `events` entry with `"join": true`, year, city and dates only if the page states them). If the app's next edition already has dates, **check them against the official page** and report any mismatch. If nothing is announced for 2027, write `"next": "not_announced"` with the pages checked. Never take a year, city or date from another edition or from "usually in June".

**Step 2. Website.** The organiser's own site for the event (not 10times, eventseye, a ticket shop or a listing). Load it as a `website` detail on the next edition (else the last) with `load-edition-details.mts`. If the app's website is wrong (a listing site, another event, a dead site), say so in findings.

**Step 3. Cadence.** Look for the event's own words ("annual", "every two years", "biennial", "jährlich", "alle zwei Jahre", "co dwa lata", "vartannat år"…), else the dates of its editions on the official site (2023, 2025, 2027 = biennial). Write `<p>-cadence.json` (shape below). Cadence from the edition history alone is `"basis": "editions"` and lists the years and the page.

**Step 4. Call for speakers.** The page for the next edition ("call for papers", "call for speakers", "call for abstracts", "become a speaker", "Referent werden", "appel à communications"…). Load it as `cfs_url` (and `cfs_deadline` if the page writes a full date) with `load-edition-details.mts`. If none: `"cfs": "none_found"` with the pages checked.

**Step 5. Agenda: drone tracks.** Read the programme of the next edition (if published) and the last edition. Keep every session, panel, track or workshop whose own words are about drones / UAS / UAV / RPAS, DFR, docked drones, drone autonomy / BVLOS / remote operations, drones in public safety or security, or counter-drone. Write each to `<p>-sessions.json` with every speaker. Then record **for each edition you checked** an entry in `<p>-agenda.json`: whether the programme is published, whether you read it, and how many drone sessions it has, **including zero**. "Agenda checked, no drone sessions" is a finding the report needs; "agenda not published" is another. Do not leave it blank. Sessions already in the app (`sessions` count) need not be re-added.

**Step 6. Partners, Milestone and Genetec**, next and last edition: exhibitor lists, sponsor pages, floor plans, Milestone's and Genetec's own events pages and press releases. One `<p>-partner-<slug>.json` per partner found (`load-partner-events.mts`). **Check every existing Milestone / Genetec row in your packet** (`priorityPartners`): open the page it came from (`v_event_partners` row → `source_item_id`, read with `page-text.mts`) and confirm the page shows that partner at **that edition**. Report any row that does not hold up.

**Step 7. Our accounts**, next and last edition: speakers, panellists, moderators, exhibitors (a police / fire / civil protection stand), delegations, attendees with proof. `events-roster.mts <cc>` gives the account names; `account-lookup.mts` when unsure. Loader `load-events-people.mts`. For the next edition, look for announced speakers and exhibitors.

## Files you write (this folder, prefix = your packet, e.g. `p3-`)

- `<p>-<cc>-events.json`, `<p>-partner-<slug>.json`, `<p>-sessions.json`, `<p>-figures.json` (only if you meet a figure on the way): same shapes as `docs/research/logs/event-profiles-2026-11-20/BRIEF.md`.
- `<p>-details.json`: `load-edition-details.mts` shape: `{ "details": [{ "edition": "<id>", "item": "<page id>", "field": "website|cfs_url|cfs_deadline", "value": "...", "words": "the page's words" }] }`; for an edition not in the app yet use `"event": { "series": "<exact series name>", "year": 2027, "name": "<event name on the page>" }`.
- `<p>-cadence.json`: `{ "cadence": [{ "series": "<id>", "cadence": "annual|biennial|irregular|one_off", "basis": "words|editions", "item": "<page id>", "words": "the page's words", "years": [2023, 2025] }] }`.
- `<p>-agenda.json`: `{ "agenda": [{ "series": "<id>", "edition": "<id or null>", "year": 2027, "published": true, "read": true, "droneSessions": 0, "topics": ["drones","dfr","drone_autonomy","docked_drones"], "item": "<agenda page id or null>", "note": "e.g. programme PDF not online yet" }] }`.
- `<p>-verdicts.json`: **one entry per series in your packet**, the report's source:
  ```json
  { "series": [{ "id": "", "name": "", "verdict": "target|one_off|not_an_event|closed|duplicate", "duplicateOf": null,
      "next": { "status": "in_app|added|not_announced", "edition": "<id or null>", "year": 2027, "start": null, "end": null, "city": null, "item": "<page id>", "datesChecked": "match|mismatch|not_on_page|added", "note": "" },
      "website": { "value": "", "item": "", "status": "found|in_app|wrong_in_app|none_found" },
      "cadence": { "value": "annual|biennial|irregular|one_off", "basis": "words|editions", "item": "" },
      "cfs": { "status": "found|none_found|closed", "url": null, "deadline": null, "item": "" },
      "agenda": { "next": "published|not_published|not_checked", "last": "published|not_published|not_checked", "droneSessions": { "next": 0, "last": 0 }, "topics": [] },
      "partners": { "next": [], "last": [] }, "priorityPartners": { "next": [], "last": [], "checked": "ok|wrong:<reason>" },
      "accounts": { "next": [], "last": [], "tier12": { "next": [], "last": [] } },
      "audience": "one line in the page's terms: who attends (e.g. 'police and fire chiefs, emergency managers')", "audienceItem": "",
      "problems": ["any wrong or doubtful row in the app, with its id"] }] }
  ```
  `accounts` lists account names (found now plus those already in the app). `audience` is one plain sentence from the official site's own description of who attends; the report's synopsis is built from it.
- `<p>-findings.md`: one line per series (what was done, what is missing and why), then searches run (Firecrawl count), load results, odd things for the owner.
- `<p>-progress.md`: append one line after each series. If you run out of room, the next run starts from this file.

## Loading

Load as you go: dry run, fix SKIPs, then `--write`, per file; keep each loader's output in `<p>-load.txt` (append). **Do not load** `<p>-cadence.json`, `<p>-agenda.json`, `<p>-verdicts.json` or `<p>-sessions.json`: the main session loads those.

## Rules

Read `docs/research/method/events-research.md` fully first, then `docs/research/logs/event-profiles-2026-11-20/BRIEF.md` (tools, file shapes, rules: they all apply here).
- Evidence or nothing: every date, figure, session, name, title, role, website and call for speakers from a saved page, in its words. Save every page you use (`save-web-picks.mts`, `AUTO_READ=0`, `COUNTRY=<cc>`, `FEED=events`), read it with `page-text.mts`.
- Official site first. Listing sites (10times, eventseye, allevents…) only as the last source for dates, and say so.
- Never write past a loader CHECK line. Use the existing series name (`"join": true`).
- FlytBase / NestGen / Secura are us: never a research row.
- No LinkedIn, no logins, no paywalls, no solving bot checks. Event apps (Swapcard, Brella, Grip…) and closed lists go to `docs/research/<cc>/manual-sources.md` (append a row).
- Do not delete or change rows directly; report wrong rows in `problems`. Do not change app code or migrations.
- Standard words only (Speaker, Panellist, Moderator, Chair, Exhibitor, Sponsor, Delegation, Attendee). Plain words, no em or en dashes in prose.
- RAM (16 GB laptop, 3 agents at once): one script at a time, in the foreground, long timeout. No background jobs.

## Tools (repo root)

```bash
R() { npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs "$@"; }
R scripts/research/events-roster.mts <cc> docs/research/logs/event-audit-2026-11-20/<cc>-roster.json
R scripts/research/web-search.mts <cc|-> "<query>" ["<query>"…]
COUNTRY=<cc> FEED=events AUTO_READ=0 R scripts/research/save-web-picks.mts <picks.tsv>   # url<TAB>account name or empty<TAB>lang
R scripts/research/page-text.mts <id> [id…] [--out dir]
R scripts/research/account-lookup.mts …
COUNTRY=<cc> R scripts/research/load-events-people.mts <file.json> [--write]
R scripts/research/load-partner-events.mts <file.json> [--write]
R scripts/research/load-edition-details.mts <file.json> [--write]
R scripts/research/load-edition-figures.mts <file.json> [--write]
R scripts/research/set-edition-dates.mts <file.json> [--write]
```

Rosters from today's earlier run are in `docs/research/logs/event-profiles-2026-11-20/<cc>-roster.json`; reuse them. WebSearch and WebFetch are fine for looking; a page counts only once saved.

## Final reply

Short: series per verdict; next editions added / not announced / dates mismatched; websites, call for speakers and cadence found; agendas checked (with and without drone sessions); Milestone / Genetec found and any existing row that failed the check; accounts found (Tier 1–2); failures. The details are in your files.
