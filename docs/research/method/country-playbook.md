# Country playbook: the steps for every country

Written after Belgium (wave 1) and Norway (wave 2), 3 Nov 2026; Phase 0 added 5 Nov 2026. Owner decisions 16 and 17 in `CLAUDE.md`. Everything goes through the app's own pipeline: pages are saved with `sweep.sh` / `pdf-save.mts`, the reader proposes, and accounts come from the universe import. Nothing is written straight to the database.

## Phase 0 first: the country groundwork (required)
Belgium and Norway share the same broad structure (EU/EEA procurement law, tenders, state-flight rules). But who buys, how money moves, the small-purchase limits, the permissions, the native words and which sources can be read all differ. Norway was first run on Belgium's steps, and its real picture only came from researching the country from scratch. So every country starts with Phase 0:
1. Answer every question in `phase0-country-groundwork.md`, from the country's own official sources, and write `<cc>/country-map.md`. Worked examples: `../no/country-map.md`, `be-country-map.md`.
2. Note what each source's robots.txt says; it does not stop us (owner, 5 Nov 2026). Sources behind a login, paywall or bot check, and keys, go to `<cc>/manual-sources.md`.
3. The owner reads the country map and approves the native word list (block H).
4. Only then does Phase 1 start: the seven layers below. Layers 1 and 2 are then mostly done by Phase 0. Layers 3–4 run in parallel, then 5–7 in order.

## Phase 1: the seven layers

## Accounts in scope (owner decision 17)
- Police and fire
- Civil protection and emergency management
- Search and rescue, including mountain and water rescue
- Ambulance and EMS
- Coast guard and border guard
- Customs
- Prisons
- Military police and gendarmerie
- Ports and airports
- Municipalities and cities
- Forestry and environment

Agency types are in `src/modules/accounts/rules/agency-type.ts` (S-local-27).

## The seven layers
| # | Layer | Output | Check before moving on |
| --- | --- | --- | --- |
| 1 | **Accounts**: official list per segment | `scripts/seed/universe/eu/<cc>-<segment>.json` (+ `-not-included.json`), then the import | Every row has a proof page and its national register number. The region comes from the register address or stays blank. All rows are imported through the app. |
| 2 | **Rules and buying process** | `docs/research/<cc>/buying-process.md`, `<cc>/buying-tracks.md`, `<cc>/thresholds.json` | Every money band's quote is on its saved law page (code check) |
| 3 | **Official records**: tenders, frameworks, decisions, budgets, permits | Pages in `research:<cc>:*`; a findings file | Docks split into DJI / competitor / vendor not stated, each with page ids |
| 4 | **Market and media**: rules, privacy, parliament, training, events, media, dealers, competitors, jobs, projects | Pages; a findings file | Named speakers only from public pages |
| 5 | **Google News per account** (`gnews.mts <cc> gnews-a/b`) | Pages tied to each account | Runs only after layer 1 is imported |
| 6 | **Check**: every money band and dock vendor quote against the saved page | Pass/miss list | 100% found, or the line is marked ⚠ |
| 7 | **Review and report**: the owner reviews suggestions; the evidence file is built from the database (`export-country.mts <cc>`) | `<cc>/evidence.md`, `<cc>/manual-sources.md`, `research-log.md` | Totals match the database |

## Source families (worked in this order)
1. Official account list
2. Decision records
3. Tenders and central buyers
4. Drone rules for state flight
5. Privacy and oversight
6. Parliament questions
7. Training body
8. Associations and events
9. Trade and local media
10. DJI dealers and integrators

Belgian extras go on top: dock sites (roof and building permits), camera or flight approvals, frameworks, insurance, software, budgets and plans, funding, job ads, EU projects, Wayback.

The owner's country register (`Country sources.md`) gives the starting links per country.

## Dock words
Search each source family with the dock aliases, in the country's own language:
- **Norwegian:** dronehangar, dronestasjon, droneboks, drone-i-boks, «droner som første respons»
- **Dutch / French:** drone-in-a-box, DIAB, dronehaven, station d'accueil
- **English (UK pages, 11 Nov 2026):** drone-in-a-box, DIAB, DFR, rooftop boxes, "boxes on the roof", weatherproof box / drone hubs, "remote box", Automated Deployment System, "drone launch sites", "take-off and landing boxes", "on a rooftop", "in a box". Pages often describe the dock without the word "dock"; these count as dock evidence (the app's word sort flags them).
- **Every language:** DJI Dock 2/3/4, Matrice 3D/3TD, 4D/4TD, 5D/5TD (dock-only aircraft = a DJI dock, owner 11 Nov 2026), BVLOS, DFR

## Money bands: how to find them
- The EU/EEA thresholds are the same everywhere; each country's regulation states them in its own currency. **Below the threshold, each country has its own bands**, and those are what we need.
- Save the full law text from the official legislation site (lovdata.no, wetten.overheid.nl, gesetze-im-internet.de, legifrance.gouv.fr…). Quote the article.
- Check the last 24 months for changes. Norway changed its floor from NOK 100,000 to NOK 500,000 on 1 Jul 2026, and its EEA thresholds on 21 Apr 2026.
- Cover separately:
  - classic sectors, for state and for other buyers
  - utilities, for ports and airports
  - defence and security, for police, customs, coast guard and military
  - whether volunteer rescue organisations count as public buyers
- Each band in `<cc>/thresholds.json` carries the amount, procedure, publication, law, article, date in force, page id and quote, so the check can be run by code.

## Account import: what we learned in Norway
- **Real values only.** The agent filled some regions from its own knowledge, and they had to be redone.
  - The region now comes from the body's own register address (Norway: brreg), mapped to the county by the statistics office's list (SSB 104).
  - A child unit with no register record of its own (e.g. an airport run by Avinor) uses its own sub-unit, found by name under the parent. Otherwise it stays blank.
  - Never use the parent's number for a child: the first Norway pass put every prison in the prisons directorate's county.
- **Run it through the app:** `scripts/research/import-universe.mts upload <csv…>`, then `approve <batchId…>`. That is the screen's own upload, check and approve, signed in as the delegated test approver.
- **Parents first.** Import a file whose rows are parents of another file first (Norway: military before coast guard). Within a file, parents come before children.
- **Look-alike rows** come back as "needs a decision". Two kinds:
  - Sister units from the same official list match each other once the first ones are added (Region South ~ Region North, Stranda ~ Strand).
  - Different bodies with the same place name (Stavanger Airport ~ Stavanger Prison).
  
  Each is added as New with a written reason, and an exact same-name match is left for the owner. After approving, re-check parents: a child approved before its parent has no parent, and gets it through the account page's **Set parent account** action (`setParentAction`).
- **Small transient misses happen.** One register lookup failed (Ringsaker). Re-check every blank.

## Portal rules (robots and terms)
Owner, 5 Nov 2026: "we dont care about robots.txt we just have to get the info". Record what robots.txt says in the source map, then fetch anyway.

Each data feed is read politely, at about 1 request per second. Logins, paywalled bodies (Wayback copy only) and bot checks we would have to solve stay out; those sources go to `<cc>/manual-sources.md` for an owner decision.

## Running it
- Each parallel agent gets its own saved-search slugs and its own output file. Agents share `$CLAUDE_JOB_DIR/tmp/<cc>/COMMON.md`, which holds the rules, tools and segment list.
- Agents: A accounts, B buying process, C official records, D market and media.
- Firecrawl budget per country is about 250–400 credits. Norway's layers 1–4 used 313 credits by the account's own count (1,000 → 687). The agents' own estimates add up to only about 150, so watch the account balance, not the estimates.
- Prefer our own fetch, the PDF tool and Google News, which are free. Firecrawl search is about 2 credits a call.
- The WebSearch tool is capped per session and shared by all agents, so `sweep.sh search` comes first.

## Layer 7 in the app: read, match, review
Run these in order, as the delegated test approver:
1. `scripts/research/read-unread.mts <cc>`: read every page still in To do › Read new pages.
2. `scripts/research/link-names.mts <cc> <map.json>`: link the waiting names a person has decided, as `[name as read, account's native name, add alias?]`. Don't add an alias for a generic word or a sentence fragment.
3. Add missing bodies through the universe import first. Norway was missing its 110 centres and PST.
4. `scripts/research/review.mts show/accept`: accept only certain facts, following `review-rules.md`. Never reject; leave people rows for the owner.
