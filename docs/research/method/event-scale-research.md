# Event size research: attendance, exhibitors, speakers (owner, 19 Nov 2026)

Owner's ask: "For all the events we have can we also get the scale and footfall of those events if shown anywhere online. Also make sure that data is also ran thru the app pipeline so every number should come from a saved page."

Why: to choose events, marketing needs to know how big each one is (people through the door, exhibitors, speakers, countries), next to which of our accounts and partners go there.

Storage: S-local-90 (`event_edition_figure`, proposed in `docs/schema-changes.md`). The loader `scripts/research/load-edition-figures.mts` quote-checks every row and writes Pending review. Research only produces the figures file. **Nothing is written to the database except saved pages.**

## Rules that never bend

- **A number only from a saved page.** Find the page, save it with `save-web-picks.mts`, read the saved text with `page-text.mts`, and copy the words **from the saved text**, never from a search snippet or your memory. A page you only looked at is not proof.
- **The words hold the number and what it counts**, as on the page: "Avec plus de 200 exposants et plus de 4.000 visiteurs attendus". Keep them short (one sentence or one table line), copied exactly, with the page's own spelling, punctuation and number format.
- **Who said it.** Use the organiser's own site, its press releases or post-show report, the venue, or trade press quoting the organiser. **Never** event-listing aggregators' own estimates (10times, EventsEye, AllEvents, Conferenceindex, eventbrite "interested" counts and the like): their numbers are guesses. Agency news ("our team joined 3,000 colleagues at…") is fine.
- **People at the event.** Online viewers, registrations, social media reach, "members", newsletter readers and hall capacity ("limited to 120 places") are not attendance: leave them out. A "registered participants" figure stated after the event may go in as attendees with basis reported.
- **No LinkedIn, no logins, no paywalls, no solving bot checks.** A PDF post-show report is fine if it opens without a login.
- Plain words in files; no em or en dashes in prose. No new labels.

## What to record per figure

| field | values |
| --- | --- |
| `metric` | `attendees` (visitors, delegates, participants, trade visitors, attendees), `exhibitors` (exhibitors, stands, companies exhibiting), `speakers`, `sessions` (sessions, talks, workshops), `countries`, `floor_space` |
| `value` | an integer, digits as on the page turned into a number (4.000 → 4000, 12 000 → 12000, 2.5k → 2500 only if the page writes 2.5k) |
| `bound` | `exact` (no qualifier), `at_least` (over, more than, 4,000+, plus de, über, mehr als, ruim, ponad), `about` (around, approximately, nearly, almost, circa, rund, environ, ongeveer, około), `up_to` (up to, jusqu'à, bis zu) |
| `basis` | `reported`: stated after that edition took place ("welcomed", "attracted", "kamen", "ont visité", a post-show report). `expected`: the organiser's forecast for that edition ("expected", "erwartet", "attendus", "verwacht"). `typical`: a yearly or general claim with no edition named ("every year more than 10,000 visitors", "the largest show with 600 exhibitors") |
| `unit` | floor space only: `m2` or `sq_ft` |

- A range ("3,000 to 5,000 visitors") is two rows: `at_least` 3000 and `up_to` 5000, same words.
- **Which edition.** The edition the words are about. A 2026 page saying "in 2025, 12,000 visitors" is the 2025 edition, basis reported. A `typical` figure goes on the edition whose page states it. When the edition is not in your batch, give `event` instead of `edition` (below); the loader creates the edition from that page through the app's own action.
- Several figures from one page are several rows. The same figure on two pages: keep the organiser's page.

## Steps per series (your batch file lists series, editions and candidate lines)

1. **Candidates first (free).** Each edition may carry `candidates`: lines from pages already saved in the app that have a number next to a size word. Read the full page (`page-text.mts <item>`), check what the number counts and which edition, and record the good ones. Many are noise (dates, phone numbers, programme times, "Welcome Address to Delegates"): skip those.
2. **Search.** For series still without an attendance figure: one or two Firecrawl searches, in the event's language first, then English:
   - `"<event name>" visitors exhibitors` and the native words (Besucher Aussteller, visiteurs exposants, bezoekers standhouders, uczestników wystawców, visitatori espositori, …);
   - `"<event name>" facts and figures` / `post show report` / `Rückblick` / `bilan` / `terugblik` / `Abschlussbericht`;
   - the organiser's site "about" page.
   Small events (study days, seminars, webinars, a college's training day) rarely publish a number: one search, then move on and list them under Not found.
3. **Save** the pages you will quote: picks file `url<TAB><TAB>lang`, then `COUNTRY=<cc or xx> FEED=event-scale AUTO_READ=0 $R scripts/research/save-web-picks.mts <picks.tsv>`. Use the series' country code; `xx` for international events with no single country.
4. **Read** each saved page with `page-text.mts <id>` and copy the words.
5. **Write** the figures file (below) as you go, so nothing is lost if you stop.

## Tools (from the repo root)

```bash
R="npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs"
$R scripts/research/web-search.mts <cc|-> "<query>" ["<query>"…]                       # Firecrawl search, read-only, up to 10 results per query
COUNTRY=<cc|xx> FEED=event-scale AUTO_READ=0 $R scripts/research/save-web-picks.mts <picks.tsv>   # save pages (our fetch → Firecrawl → Wayback)
$R scripts/research/page-text.mts <id> [id…] [--out dir]                                # the saved text the quote check uses
```

RAM (16 GB laptop): one script at a time, in the foreground, with a long timeout. No background jobs, no `pgrep` loops. Batch several queries per `web-search.mts` call and several URLs per picks file.

## Figures file: `docs/research/logs/event-scale-2026-11-19/batch-<n>-figures.json`

```json
{
  "figures": [
    {"edition": "<edition id from the batch>", "item": "<36-character page id>", "metric": "attendees", "value": 4000, "bound": "at_least", "basis": "expected", "words": "plus de 4.000 visiteurs attendus"},
    {"event": {"series": "<series id>", "year": 2024, "name": "<event name exactly as on the page>"}, "item": "<page id>", "metric": "exhibitors", "value": 450, "bound": "exact", "basis": "reported", "words": "450 exhibitors from 30 countries"},
    {"edition": "<edition id>", "item": "<page id>", "metric": "floor_space", "value": 20000, "bound": "exact", "basis": "typical", "unit": "m2", "words": "20,000 m2 exhibition hall"}
  ]
}
```

## Notes file: `docs/research/logs/event-scale-2026-11-19/batch-<n>-notes.md`

- **Found:** series with at least one figure (count), and the ten largest by attendees.
- **Not found:** each series with no figure, one line: name, what you searched.
- **Left out:** numbers you saw but did not use and why (aggregator estimate, online viewers, capacity, login page).
- **Searches run** (Firecrawl count) and **pages saved** (count).

## Event details, same pass (owner, 19 Nov 2026: "Website, Organiser, Speaker slots ... why is this data not added to app per event")

Storage: S-local-93 (`event_edition_detail`, proposed). The same rules apply: a value only from a saved page, words copied from the saved text.

| field | value | words must show |
| --- | --- | --- |
| `website` | the event's own official site, as a URL (the edition's page if it has one, else the series' home page) | the event name, from a page **on that site** that you saved (the saved page's domain must be the website's domain). Not an aggregator, not a news article |
| `organiser` | the organiser's name as on the page | "organised by", "organisateur", "Veranstalter", "organizator", a footer imprint naming the event's organiser, or the organiser's own page announcing it |
| `venue` | the venue name as on the page | the venue name (and city if written there) |
| `cfs_url` | the call for speakers / papers / abstracts page | the call words ("call for speakers", "call for papers", "appel à communications", "Call for Abstracts", "Referenten gesucht"), from that page or a page linking it with the URL written |
| `cfs_deadline` | ISO date `YYYY-MM-DD` | the deadline as written ("Deadline: 15 January 2026", "avant le 7 mai 2026"). Only with a year on the page |

Details file: `docs/research/logs/event-scale-2026-11-19/batch-<n>-details.json`

```json
{
  "details": [
    {"edition": "<edition id>", "item": "<page id>", "field": "website", "value": "https://www.enforcetac.com/en", "words": "Enforce Tac 2026"},
    {"edition": "<edition id>", "item": "<page id>", "field": "organiser", "value": "NürnbergMesse GmbH", "words": "Veranstalter: NürnbergMesse GmbH"},
    {"edition": "<edition id>", "item": "<page id>", "field": "cfs_deadline", "value": "2026-01-15", "words": "Call for speakers closes on 15 January 2026"}
  ]
}
```

- Use `event` instead of `edition` (as in the figures file) only when the detail is for an edition not in your batch.
- One website per series is enough: give it on each edition of the series that the site covers.
- Speaker slots: record a call only when the page says it is open or gives a deadline; a past call is fine with its deadline (the screen shows "Closed on …").

## Owner priority, 19 Nov 2026: a website for every event, and the 2026 and 2027 dates

"We need website for every one of them." "For all the events we have we have to find their dates, at least the 2026 and 2027 events, as it shows expected for many of them and 2026 is about to end."

Order of work for **every series in your batch, including the ones you already did**:
1. **Website** (field `website`): the event's own official site, saved in the app, on every edition of the series it covers. If an event has no site of its own, the organiser's page about that event is its website (for example the federation's page for its annual congress): that page's address is the value, and the words are the event's name on it.
2. **Dates** (fields `start_date`, `end_date`, ISO days) for the **2026 edition** and the **2027 edition**:
   - 2026 editions marked "expected" have happened or are about to: find the real dates (the programme, the organiser's news, the post-event report);
   - **2027:** if the organiser has announced the next edition's dates, record them with `event` (series id, year 2027, the event name as on the page), because most series have no 2027 edition in the app yet. The loader adds the edition from that page;
   - the words must write the date with its year: "20 to 22 October 2026", "du 18 au 20 novembre 2025", "1.–3. Juni 2027", "September 1–3, 2026". A one-day event has only `start_date`.
3. Then size figures and the other details, as before.

When a page gives both dates in one phrase, give that same phrase as the words of both rows.

## Website: which page counts (19 Nov 2026, after ISC West got a press release on securityindustry.org)

1. The event's **own official site**. Use its home page or the next edition's page, for example https://www.iscevents.com/isc/en-us.html. Find it from the organiser's page, not from news.
2. Only when the event has no site of its own, use the **organiser's** page about the event (the federation, ministry or academy that runs it).
3. **Never** use:
   - a press release or news article on someone else's site (trade press, an association newsroom that is not the organiser, a participant agency's news);
   - an aggregator, a Wayback copy, or a social media page.
4. On the event's own site, prefer the home page or the edition page to a PDF or a news post on that site.
