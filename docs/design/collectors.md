# Collectors: feeds as tools → saved pages → a person decides

**Status:** design, for P9b (feeds) and P10b (research agent). Nothing here is built yet except the pure back-off rule (`src/modules/collectors/rules/backoff.ts`). Revised 31 Oct 2026 after live tests of Google News RSS, the TED API and GDELT (see "What we tested").
**PRD refs:** FR-SRC-4, FR-SRC-5, FR-SRC-7, FR-SRC-9, FR-SRC-10, FR-SRC-11, FR-SRC-12, FR-SRC-13, FR-AIC-5, FR-AIC-9, FR-AIC-10, NFR-4, NFR-6. Schema needs go through **S-10** and **S-local-13c** in [schema-changes.md](../schema-changes.md).
**Pattern source:** Dock Radar's tender radar (`src/server/tender/*`, `src/lib/tender/*`, `src/app/api/tender-radar/[id]/route.ts`) and its LinkedIn back-off (`src/server/latestArticlesScheduler.ts`). We copy the shape and fix the bugs listed at the end.

## In plain English

We don't crawl the web ourselves to *find* pages. Google News, the EU tender database (TED), Norway's tender database (Doffin) and others have already indexed it. A **feed** asks one of them a fixed question, such as "what's new about Politiet and drones, in Norwegian?", and gets back a list of links. We then fetch and save **only those pages**, exactly as if a person had pasted the link.

Each feed is written **once, as a tool**. Two things call it:

- the **scheduler** calls it widely and cheaply: every agency, its own language, every week;
- the **research agent** (P10b) calls it with judgment, for one agency: "the article mentions a contract, so search the tenders for Politidirektoratet".

Nothing is decided by a machine. Saved pages wait in To do, the page reader proposes answers, and a person accepts them. You can see every feed and every agent run in the app (**Research** in the menu).

## Architecture

```
                 ┌──────────────── tools (plain code, no AI) ─────────────────┐
                 │  news_search(query, language, country)                     │
                 │  tender_search(register, buyer?, words?, country, since)   │
                 │  site_search(domain, query)                                │
                 │  feed_read(feed_url, since)                                │
                 │  open_and_save(url)        ← the only tool that saves      │
                 │  read_saved(source_item_id)                                │
                 └────────▲────────────────────────────────────▲──────────────┘
                          │ fixed queries, on a schedule       │ chosen queries, with judgment
                ┌─────────┴──────────┐               ┌─────────┴──────────┐
                │ Scheduler (P9b)    │               │ Research agent     │
                │ every agency,      │               │ (P10b) one agency, │
                │ wide, cheap        │               │ on click or for    │
                │                    │               │ priority agencies  │
                └─────────┬──────────┘               └─────────┬──────────┘
                          └──────────► saved pages ◄───────────┘
                                   (source_item, same path as a pasted URL)
                                              │
                         page reader → checks → To do / agency review → a person
```

- **One implementation per feed.** Budgets, back-off, logging, blocking and the save path live in the tool, so both callers get them.
- **One agent, many playbooks.** Different kinds of research ("find dock evidence", "find who leads", "date a stage") are playbooks for the same agent, not separate agents. Separate agents would each run an AI loop to do what a plain function does: more cost, less predictable, harder to test against the gold set. We split the agent only if one playbook set grows too large to evaluate, and only on the gold-set scores.
- **The agent never proposes facts.** It finds and saves pages. Facts come only from the page reader on saved pages, through the checks, to a person (FR-SIG-9).

## The four lanes

| Lane | Answers | Tool behind it | Cost | Notes |
| --- | --- | --- | --- | --- |
| **1. Official registers** | Money, procurement stage, dates (the strongest proof) | `tender_search`: **TED v3** (EU, no key), **Doffin** (Norway, free key), SAM.gov (US); later aviation approvals (FAA / UK CAA / EASA) | Free | Search by buyer name and drone/UAV classification codes, plus words. A notice is saved as a text page with its TED/Doffin URL (`saveTextSource`) |
| **2. News** | Docks, stage, who leads, new agencies | `news_search`: **Google News RSS** per query × language × country. Fallback with the same queries: **Firecrawl `/search`** (already in our stack, searches and scrapes in one call) or **Serper** | Free; fallback ≈ $1–7 per 1,000 searches | Google News links are Google redirect addresses; they are resolved to the publisher's URL in batches before `open_and_save` |
| **3. The agency's own website** | Primary evidence | `site_search` (`site:politiet.no drone` through lane 2) or `feed_read` on the agency's newsroom RSS | Free | The domain is on the account; a newsroom feed URL is kept on the account's feed row |
| **4. Deep research** | Gaps the lanes miss | The research agent using the tools above (P10b) | Tokens per run, within budget | See "The research agent" |

Partner case studies (DJI Enterprise, partner sites) are lane 3 with the partner's domain, matched to agencies afterwards by the names on the page.

### Account watch: how a feed knows what to look for about one agency

A topic search ("drone dock police") finds agencies we don't know yet. It misses news about agencies we track when the article uses words we didn't search for: Politiet's Dock 3 article said "droner" and "Dock 3". So lane 2 runs two kinds of feed:

| | **Topic feed** (the net) | **Account watch** (the hook) |
| --- | --- | --- |
| Query | Native topic words × country | The agency's names × native words × vendor words |
| Finds | New agencies → **New agencies** box | News about agencies already in our universe |
| Links a page to an agency | Afterwards, by the names on the page | A hint from the start ("found while searching for Politiet"), still confirmed by the names on the page |

**Query template for an account watch** (pure rule, `collectors/rules/queries.ts`, table-tested):

1. **Names:** `account.name` plus `account_alias` rows in the agency's language(s) (e.g. "Politiet", "Oslo politidistrikt").
2. **Native words:** the keyword list for that language from `rule_version` `keywords` (FR-SRC-4: from real headlines, never machine-translated), e.g. NO `drone, droner, dronestasjon`; DE `Drohne, Drohnen, Drohnenstation`.
3. **Vendor words:** `DJI`, `Dock 2`, `Dock 3`, and competitor names (Skydio, Flock, BRINC), because a competitor dock is evidence too (owner decision 2).
4. **Language and country** from the account, never English by default (PRD principle 7).

Example for Politiet:

```
"Politiet" (drone OR droner) (dock OR dronestasjon)     hl=no gl=NO
"Politiet" "DJI"                                        hl=no gl=NO
site:politiet.no drone
```

A page found by an account watch stores the account as a **hint** on its page row (S-10). The hint is shown on the card and given to the page reader. It never links the page to the agency by itself.

**How often:** weekly by default; every 3 days for Tier 1/2 agencies and "could become a lead" agencies; every 2 weeks for Tier 3 (params in `rule_version`). 303 agencies × about 2 queries per week is roughly 600 feed calls a week, paced to stay under Google's rate limits.

### Keywords that grow (a person approves)

Every accepted fact has a quote. Each week, words that appear in accepted quotes for a language but are not in its keyword list (e.g. "dronestasjon", "Drohnenstation") are **suggested** as new keywords on Settings › Keywords. A person approves them, which writes a new `rule_version` version. Machines never add a keyword on their own.

## What we tested (31 Oct 2026)

| Option | Test | Result |
| --- | --- | --- |
| Google News RSS | `politiet drone`, `hl=no gl=NO` | 100 results. First hit: **politiet.no, "Politiet tar i bruk droner som første respons"** (22 Jun 2026), primary evidence. Also NRK "Droneprosjekt i politiet". Noise too (crime, drone bans) |
| | `Polizei Drohne Dock`, `hl=de gl=DE` | 5 results |
| | Article links | Opaque Google addresses. Resolving them needs a second call to Google; one call per link gets rate-limited, batches work (per the decoder libraries) |
| TED v3 API (`POST api.ted.europa.eu/v3/notices/search`) | Free text drone / UAV / "unmanned aerial" + `buyer-country=NOR` | Works with no key. Returns buyer, title, date, PDF and HTML links |
| GDELT DOC 2.0 | Norwegian and German police-drone queries | 0 articles, then throttled even with 7-second gaps. **Not used** as a main source |

Not tested yet: Doffin's API (free key needed), Firecrawl `/search`, Serper. Paid news APIs with entity recognition (NewsAPI.ai, Perigon, Webz.io) and ready-made monitors (Parallel Monitor API, Exa Monitors / Websets) are parked: we try them only if the recall check shows Google News RSS missing too much.

## The flow (one feed run)

```
           scheduler (per feed cadence)  or  research agent (one tool call)
                  │
                  ▼
   ┌─────────────────────────────┐   switch off? budget left?        no ─► job_run: skipped / stopped: budget
   │ start run                   │   advisory lock free?             no ─► job_run: skipped (already running)
   │  - job_run row (running)    │   back-off says skip?             yes ─► job_run: skipped (cooldown)
   └─────────────┬───────────────┘
                 ▼
   ASK THE INDEX  (Google News RSS / TED / Doffin / site search) ── fail ─► reasons[] ─► nextBackoffState ─► alert?
                 │ links (+ title, date, snippet)
                 ▼
   drop links already saved (normalised URL) · drop blocked websites (Never)
                 ▼
   open_and_save(url)  — fetch (Firecrawl when the page needs JavaScript) → clean → hash
                 ▼
   READABLE?  (pure rule, see "Health checks")  no ─► saved, flagged "may not have saved properly"
                 ▼
   add_source_item(...)   ← the SAME RPC a pasted URL uses (FR-SRC-5, FR-SRC-10)
     same URL + same hash → existing item (no new row, no new card)
     same URL + new hash  → new item, supersedes_item_id → old
                 ▼
   page row: feed, account hint, word sort, judge score   (S-10)
                 ▼
   WORD SORT  (pure, keyword lists per language, FR-SRC-4)
     relevant | maybe | noise           ← noise is KEPT, hidden by default
                 ▼
   AI JUDGE  (relevance only, 0–3, prompt "relevance/vN", FR-AIC-9) — a hint
     AI off / over budget / model down → score stays empty; page still lands (FR-AIC-2)
                 ▼
   To do ① "Read new pages" / the agency's review  ── a person: Add · Watch · Dismiss (reversible)
```

### Precise rules

1. **One way in.** `open_and_save` calls `saveWebSource` / `saveTextSource` and `add_source_item`, exactly like the paste form. A feed writes only `source_item` rows, its page rows and its `job_run` row (FR-SRC-10). It never writes `account`, `person`, `event_edition`, `mention` or `claim` (FR-SRC-9).
2. **Word sort first, always.** Pure and deterministic. It decides only the *default view*: `noise` pages are hidden from To do but kept and searchable. Nothing is ever deleted.
3. **AI judge second, a hint only.** One prompt, one job: relevance 0–3 (0 = unrelated, 1 = drones in passing, 2 = drone programme, 3 = docked/automated programme at a fixed site) with a one-line reason. It never extracts facts (FR-AIC-9) and never throws.
4. **The prompt version is stored with every score.** When the live judge prompt changes, undecided pages are re-judged (in budget, oldest first). A re-judge never changes a person's decision.
5. **A person decides.** Add / Watch / Dismiss are reversible statuses, each change audited. A Dismiss or Watch is final for automation: a re-judge or re-fetch of the same content never moves the page back into the inbox.
6. **Budgets** (FR-SRC-12): per feed and for the agent, per run and per month (searches, pages, credits, tokens). A run that hits a cap stops and records `stopped: budget`.
7. **Run bookkeeping:** every run has a `job_run` row (running → succeeded / failed / skipped) with rows in/out, cost and stop reason (S-10). A run where any request hard-failed is **failed**, never "succeeded with zero".
8. **One run per feed at a time:** `pg_try_advisory_lock(hash(feed_id))`; if taken, the run is `skipped`.
9. **Switches** (FR-AIC-5): global, per lane, per feed, plus the agent and the AI judge as separate steps (`job_switch`). Switching off stops new runs; saved pages stay.
10. **Capacity before coverage** (FR-SRC-7): a new feed is switched on only while To do and agency review keep up.
11. **Yield** (FR-SRC-11): per feed, pages fetched / reviewed / turned into at least one accepted fact, cost. Four runs under the threshold (PROPOSED 5%) → flagged for switch-off.

## Fetching rules (owner direction, 31 Oct 2026)

The owner said data comes first: "we don't care [about site terms], we have to get the data, that's our top priority". So the collectors:

- **may** fetch public pages whatever a site's terms or robots.txt say, and may use paid providers (Firecrawl, ScraperAPI) that rotate proxies and render JavaScript;
- **never** log in or use an account anywhere, including LinkedIn;
- **never** break a paywall or captcha ourselves (a provider may fetch it; otherwise we skip the page);
- **keep** rate limits and back-off, to avoid getting banned;
- **keep** NFR-4 / GDPR: people data stays professional and public, whatever the fetch method.

**Not in force yet (1 Nov 2026):** this direction is not recorded in the root `CLAUDE.md`, which still says "respect robots.txt". So the Firecrawl fallback in `openAndSave` asks the site's robots.txt first (`server/robots.ts`, rule `rules/robots.ts`) and refuses a disallowed page with the reason. If the owner records the direction, that one check is the switch to remove.

### Firecrawl (v2, 1 Nov 2026)

- `POST /v2/search`: `country` (upper-case; Firecrawl defaults to US, so we always send it when known) + `location` (the country's name); no `lang` (the query is written in the language); `recent` → `tbs: qdr:y`. Results under `data.web[]`; about 1 credit per result. Firecrawl's `gov` category is **US .gov sites only** whatever the country (tested: a Norwegian query returned US cities), so it is not used.
- `POST /v2/scrape`: `onlyMainContent`, markdown, `location { country, languages }` (renders as a visitor from that country), `parsers: [{ type: "pdf", maxPages: 40 }]` (PDFs cost 1 credit a page; a longer PDF is saved with "(first 40 of N pages)" in its title), saved under `metadata.url` (the final address after redirects, not `sourceURL`). Default 2-day cache kept.
- Limits seen on our plan: about 14 requests a minute (429 → `IndexError`, the run stops with the reason).
- Not used yet: the `news` source (dated news results; could replace the Google News lane, an owner decision), `includeDomains`, monitors, crawl/map.

**Pending:** NFR-6 is a hard constraint in `CLAUDE.md` ("Hard constraints, never break") and in the PRD. This direction must be recorded there as an owner decision, with the three "never" lines above, before P9b builds any feed that relies on it. Until then, the feeds in this design that need it (Google News RSS, `site:` searches against sites whose terms forbid bots) stay behind their switches, off.

## Health checks: how we know the feeds work

Three questions, each with its own check.

**A. Is it running?**
- **Failed runs alert** (rule 7): first failure, every 7 days while failing, always on a block.
- **Sudden drop:** pages per run below 30% of the feed's own 4-week median alerts even when the run "succeeded" (pure rule `isSuddenDrop`). This catches a feed that quietly returns nothing.
- **Readable text:** a saved page with too little text, or with markers such as "enable JavaScript", "subscribe to read" or a cookie wall, is flagged "This page may not have saved properly" and counted per feed (pure rule `readability` in `evidence`, shared with the paste path).

**B. Is what it brings right?**
- **Trust level from the source catalogue:** a page from a known website pre-fills its tier from `source.default_tier`; a person can change it (manual wins).
- **Weekly sample of what was hidden:** 5% of pages sorted as noise or dismissed are shown to a person ("Did we throw anything away?"). A real find there means the word lists or the judge need fixing.
- **Yield per feed and per website**, not only per lane.

**C. Are we missing things?** (recall, the big one)
- **Known-pages check:** the 30-agency gold set lists, per feed, the pages and notices it should find (e.g. Politiet's "tar i bruk droner" page, a Politidirektoratet tender). Each week a feed reports "found 27 of 30" and the misses. A miss is either a query problem (fix the template or keywords) or a coverage problem (the source isn't indexed: add a lane).
- **Coverage map:** agencies × months since their last saved page × which lanes were checked. Tier 1/2 agencies with nothing new in 6 months become research-agent tasks.
- **DJI cross-check:** agencies named in DJI Enterprise and partner case studies but with no dock fact are probable misses.

## The research agent (P10b)

A tool loop on the AI provider, with the tools above and a budget per run.

- **Triggers:** a **Research** button on an agency; a schedule for Tier 1/2 and "could become a lead" agencies; a gap from the coverage map.
- **Playbooks** (`src/modules/extraction/playbooks/*.md`, versioned in `prompt_version`, editable in Settings › Prompts): "find dock evidence", "date a stage", "find who leads", "check a vendor claim", and `kundli/v1`. Each playbook starts from the account-watch query template and then refines: other aliases, native words, follow a link to the agency's own announcement or the tender behind a news story.
- **Budget per run:** max searches, pages and tokens (`rule_version`). The run stops at the first cap and says which.
- **Output:** saved pages, plus a step-by-step trace (`ai_run` + `ai_run_step`, S-local-13c). It never proposes facts.
- **Gold-set check:** a run on a gold agency must find at least its audited pages.

## What you see in the app

One menu item, **Research**, with two tabs, plus a tab on each agency. Words come from `src/shared/ui/words.ts`; no scores, rule numbers or ids on screen.

**Research › Feeds** (FR-SRC-11's Collectors tab, moved here):

```
Feeds                                              Pages this week   Turned into facts   Status
─────────────────────────────────────────────────────────────────────────────────────────────
News per agency (303 agencies, own language)       142               9                   ● Running · Mon 06:00
EU tenders (TED)                                    11               3                   ● Running · daily
Norway tenders (Doffin)                              2               1                   ● Running · daily
Agency websites                                     38               4                   ◐ Waiting · 2 sites blocking us (48 h)
Trade press                                         57               2                   ● Running · daily
DJI partner case studies                             6               2                   ○ Off
```

Opening a feed shows its runs, the pages it found, cost, its switch, pages that may not have saved properly, and **Missed**: gold-set pages it should have found. A feed flagged for switch-off says so in plain words.

**Research › Runs** (the agent's work, live while it runs):

```
Politiet · "Find dock evidence" · started by <person> · 31 Oct 14:02 · 4 min · $0.18
─────────────────────────────────────────────────────────────────────────────
 1  Searched news (Norwegian): "Politiet" droner dock          → 23 results
 2  Opened politiet.no — "Politiet tar i bruk droner…"        ✓ saved
 3  Opened NRK — "Droneprosjekt i politiet"                    ✓ saved
    Skipped 18: crime stories, drone bans                       [show]
 4  Why next: "Article mentions a contract → look for the tender"
 5  Searched tenders (Doffin): Politidirektoratet drone        → 1 notice  ✓ saved
 6  Stopped: every question has a page
 ─────────
 Result: 3 pages saved → 7 proposed answers waiting in Politiet's review   [Open review]
```

**Agency › Research tab:** the same runs for one agency, the **Research** button, "Last researched 3 days ago", and the agency's watch queries (editable by a person; a hand-edited query is locked from automation).

## Page state machine (one collected page)

```
                 fetched
                    │ add_source_item (new or existing item)
                    ▼
               ┌─────────┐   word sort = noise   ┌────────┐
               │ landed  │──────────────────────►│ hidden │ (kept; "Show hidden" shows it)
               └────┬────┘                       └───┬────┘
                    │ judge ok / judge failed         │ person: Add / Watch
                    ▼                                 │
          ┌──────────────────┐ prompt version changed │
          │ to read (Unread) │◄──── re-judge ─────────┤ (undecided only)
          └──┬──────┬──────┬─┘                        │
       Add   │ Watch│      │ Dismiss                  │
             ▼      ▼      ▼                          │
         ┌─────┐ ┌────────┐ ┌───────────┐             │
         │added│ │watching│ │ dismissed │◄────────────┘
         └──┬──┘ └───┬────┘ └─────┬─────┘
            └────────┴─── undo ───┴──► to read   (audited; a person only)
```

`source_item` is immutable (G.4), so the feed, account hint, word sort, judge score/version and the Add/Watch/Dismiss status live in a separate page row keyed by `source_item_id` (S-10).

## Back-off when a site blocks us

Per feed and per website, after every run: `nextBackoffState(state, run, now)` (`@/modules/collectors`).

- `run` is `clean`, `failed` with **all** failure reasons, or `skipped_cooldown`.
- Restriction markers (any reason, `_`/`-` read as spaces): 429, too many requests, rate limit, restricted, temporarily blocked, checkpoint, captcha, login wall, auth wall, access denied, 403 forbidden.
- On a restriction: strike + 1, cooldown `min(24 · 2^(strikes−1), 168)` hours → 24, 48, 96, 168 h.
- Alerts: first failure of a streak; every 7 days while still failing; always on a restriction.
- A `skipped_cooldown` run changes nothing. Only a `clean` run clears strikes, cooldown and streak.
- Back-off still applies under the owner's fetching direction: it is what keeps us from being banned.

## Dock Radar bugs we avoid

| Dock Radar did | What went wrong | We do |
| --- | --- | --- |
| Upserted notices per portal on `(source, source_id)` | The same tender from two portals became two rows, two cards | Key on `normalizeUrl` + cleaned-text `contentHash` through `add_source_item`; copies link to the root with `origin_item_id` (FR-SRC-6). One page, one card. |
| A failed judge/translate/fetch was stored and never tried again | Pages sat unjudged forever | A failure lands the page anyway in Unread, shown as "not judged"; the next run re-judges undecided pages within budget. |
| Dismiss/Watch were one-way status writes | No undo; a mis-click lost a notice from every view | Statuses are reversible with an audited undo. |
| Judge prompt not versioned per row | No way to know which pages were scored by an old prompt | Prompt version stored on every score; re-judge undecided pages when it changes. |
| Back-off: a cooldown-skipped run looked "clean" | Strikes reset; cooldown never grew past 24 h | `skipped_cooldown` changes nothing; only a clean run clears. |
| Back-off checked only the first failure reason | A captcha behind a timeout was missed | Every reason is checked. |
| A run with zero results from a broken scraper reported success | 76 days of silent zero | A hard failure makes the run `failed`; a sudden drop alerts even on success. |

## Open decisions

| Needed by | Decision |
| --- | --- |
| P9b start | Record the fetching direction as an owner decision in `CLAUDE.md` and the PRD (NFR-6), with the three "never" lines |
| P9b | Fallback search provider when Google News RSS breaks: Firecrawl `/search` (in stack) or Serper |
| P9b | Budgets per feed (searches and pages per run and per month) |
| P9b | Which registers after TED and Doffin (SAM.gov, FAA, UK CAA, council agendas) |
| P10b | Agent budget per run; which agencies get scheduled research |
| Later | Whether a paid news API or a ready-made monitor is worth it, decided on the recall numbers |
