# SSP account research brief (23 Nov 2026)

You research a batch of private security companies (SSP accounts in Secura Intelligence). Secura is FlytBase's
public-safety and security business: we sell drone dock software (FlytBase) and care most about **DJI Docks**.
For each company in your input file, find and record, with proof:

1. **Website** (confirm the address; fix it if the input is wrong or empty).
2. **LinkedIn company page address.**
3. **Drone operations**: drones, docked drones (drone-in-a-box), autonomous drones, counter-drone, ground robots.
4. **Docks**: every dock they run, sell or trial. Maker and model. **DJI Dock 1/2/3/4 matters most**, but record every dock (Skydio, Percepto, Nokia, Azur, Hextronics, Heisha, Airobotics, Sunflower, Asylon, Nightingale, DroneHub, "maker not named").
5. **Dock software** (FlytBase, DJI FlightHub 2, DroneDeploy, Nokia, Skydio Remote Ops, Percepto, Azur, UgCS, Avisight…).
6. **Our partners**: any link to a company in `input/partners.json` (our partner list) or to FlytBase/Secura itself.
7. **Annual revenue**: the newest figure, with its source.

"No evidence found" is a valid, useful answer. Never guess. Never fill a field from memory.

## Rules (binding)

- **Proof or nothing.** Every finding needs the page address, an **exact quote copied from that page** (verbatim, in
  the page's own language; add an English translation if not English), and the page's date if it shows one
  (publish date, or "no date on page"). Do not paraphrase inside `quote`.
- **Dates only from the page's words.** Never write "since" from a publish date.
- **Dock words needed.** A dock finding needs dock words (dock, docking station, drone-in-a-box, DIAB, drone box,
  hangar, nest, rooftop box, "in a box", dronehaven, dronebox, laadstation, station d'accueil, Drohnenstation…).
  An aircraft name alone (Matrice 3D/3TD, 4D/4TD, 5TD) is NOT a dock; record it under drones with the maker.
  A dock whose page names no maker: maker "Unknown". A dealer or integrator (Heliguy, Coptrz, iRed, Colena) is never
  the maker.
- **Who runs it.** Say whether the company itself operates the drone/dock, sells or resells it, trials it, or only
  writes about it (a blog post about drones is "writes about", not "operates"). Name the client or site if the page does.
- **Partners.** Match partner names from `input/partners.json` exactly (e.g. Heliguy, Coptrz, Citymesh, Skeye,
  DroneDivision, Milestone Systems, Genetec, Dedrone, Hexagon, DJI, Aloft, Airdata, Avigilon, Heisha, Hextronics,
  LUGN, Groupe Protec, MSS Security, Titan Protection, ExoDrone, Securitas Spain, Securiton, Ambos Security…). DJI as a
  drone maker counts only when the page shows a relationship (dealer, partner, enterprise programme), not just "uses
  DJI drones" (that goes under drones). **FlytBase is us** (Secura = FlytBase): record FlytBase use under software
  and set `uses_flytbase`, never as a partner. The input's `crm` field shows links our CRM already has: report them,
  don't re-research them.
- **LinkedIn**: take the address only from a link on the company's own website (footer, contact page) or a search
  result URL. **Never open or scrape linkedin.com with Firecrawl, curl, WebFetch or any tool** (owner, 23 Nov 2026:
  the lead checks LinkedIn in Claude in Chrome afterwards). Record how you found it; leave `url` null if not seen.
  A personal profile is not a company page. Country-specific pages (e.g. "G4S UK") beat the global group page.
- **Pages you cannot fetch** (bot wall, 403, JavaScript-only shell, empty text, Wayback has nothing): list them in
  `needs_browser` with what you hoped to find there. The lead opens them in Claude in Chrome afterwards. Keep going
  with the other sources; don't stop on a blocked site.
- **Parent and regional bodies**: record the company's parent organisation (group) as the page names it, and any
  regional branches or regional companies the firm's own site lists (name, city/region, page address), in `structure`.
- **Revenue**: newest year first. Use the best source you can reach and label it:
  - `filing`: official filed accounts (BE: NBB CBSO consult.cbso.nbb.be / kbopub; GB: Companies House
    find-and-update.company-information.service.gov.uk filing history, "Turnover"; NL: KvK-filed jaarrekening if public).
  - `annual_report`: the company's or group's own annual report (say if it is the group's figure, `scope: "group"`).
  - `ranking`: a published ranking (SDM Top 100, SSI Installation Top 100, Security Magazine/Robert H. Perry top guard
    firms, Facilities Management top 50, Dutch top beveiligingsbedrijven lists…), marked company-supplied.
  - `press`: a news article stating the figure.
  - Euro, dollar or pound as stated, with the fiscal year. Employees count is NOT revenue (record separately if seen).
  - If `known_revenue` already exists, check whether a newer year exists; keep the old one if not.
- **Native language first.** Search in the country's language too (NL: drone, dronebeveiliging, drone-in-a-box,
  dronehaven, dronebox, dronedock, autonome drone; FR: drone, station d'accueil, drone autonome, télésurveillance par
  drone; DE: Drohne, Drohnenstation; EN: drone, dock, DIAB, drone-in-a-box, autonomous drone, rooftop drone, drone patrol,
  "drone as a first responder", "remote drone").
- **Thorough means**, for each company, at least:
  1. the homepage (and its links), services / solutions pages, news / blog / press pages, an "innovation" or
     "technology" page if it exists, the contact/footer for LinkedIn;
  2. a site search: `site:<domain> drone`, `site:<domain> dock`, plus the native word;
  3. web searches: `"<name>" drone`, `"<name>" "DJI Dock"`, `"<name>" drone-in-a-box` (or native alias),
     `"<name>" drone security <country>`, `"<name>" revenue <year>` / `omzet` / `chiffre d'affaires` / `turnover`;
  4. open every promising result (news, case studies, partner pages, DJI/dealer case pages, YouTube titles) and quote it;
  5. for groups: look for the group's drone programme and which country companies run it.
  Record every query in `searches` and every page you read in `pages_read` (with ok / blocked / empty).
- **Polite pace**: about 1 request per second per site. No logins, no paywalled article bodies, never solve a bot
  check. If a site blocks you, try the Wayback copy (`https://web.archive.org/web/2026/<url>`) and say so.

## Tools

- Web search: the local SearXNG (free, no limit):
  `curl -s "http://127.0.0.1:8080/search?q=<url-encoded query>&format=json" | python3 -I -c "import json,sys; [print(r['url'],'|',r.get('title',''),'|',(r.get('content') or '')[:200]) for r in json.load(sys.stdin)['results'][:10]]"`
  You may also use WebSearch if available.
- Page reading: WebFetch, or the local Firecrawl:
  `curl -s -m 90 -X POST http://127.0.0.1:3012/v2/scrape -H 'Content-Type: application/json' -d '{"url":"<url>","formats":["markdown","links"]}'`
  (check `data.metadata.statusCode`; a Cloudflare/403/"enable JavaScript" page is a failure, not content).
  Plain `curl -sL -A "Mozilla/5.0"` also works for many sites.
- **Memory is tight (16 GB laptop):** use only curl, python3 -I one-liners and the web tools. **Do not run npm, npx,
  tsx or node.** No background jobs. Never write `until ! pgrep -f …` loops.
- Read only: you change nothing in the database or the codebase. You write exactly one file: your output file.

## Output

Write `docs/research/private-security/dossier-2026-11-23/out/<same name as your input file>`: a JSON array, one
object per input company, in input order. **Rewrite the file after each company** so work survives an interruption
(if the file already exists, keep the companies already done and continue from the next one).

```json
{
  "account_id": "<from input>",
  "name": "<from input>",
  "country": "<from input>",
  "website": { "url": "https://…", "status": "ok | blocked | not found | changed", "note": "" },
  "linkedin": { "url": "https://www.linkedin.com/company/…" , "found_via": "website footer | contact page | search result", "found_on": "<page url>" },
  "revenue": [ { "amount": 123400000, "currency": "EUR", "fiscal_year": 2024, "scope": "company | group", "basis": "filing | annual_report | ranking | press", "source_url": "", "quote": "", "note": "" } ],
  "employees": { "value": "", "source_url": "", "quote": "" },
  "drone_operations": [ { "kind": "drones | docked_drones | autonomous_drones | counter_drone | ground_robots", "role": "operates | sells | resells | trial | writes_about", "summary": "one plain sentence", "maker": "", "model": "", "client_or_site": "", "quote": "", "quote_en": "", "source_url": "", "page_date": "" } ],
  "docks": [ { "maker": "DJI | Unknown | <maker>", "model": "", "role": "operates | sells | resells | trial | writes_about", "client_or_site": "", "status_words": "the page's own words about status (deployed, pilot, plans…)", "quote": "", "quote_en": "", "source_url": "", "page_date": "" } ],
  "dji_dock": "yes | no evidence found | unclear",
  "software": [ { "name": "", "quote": "", "source_url": "" } ],
  "uses_flytbase": false,
  "partners": [ { "partner": "<exact name from partners.json>", "relation": "plain words", "quote": "", "source_url": "", "page_date": "" } ],
  "other_drone_suppliers": [ { "name": "", "relation": "", "quote": "", "source_url": "" } ],
  "crm_known": ["<copied from input crm>"],
  "structure": { "parent": { "name": "", "quote": "", "source_url": "" }, "regional_bodies": [ { "name": "", "place": "", "source_url": "" } ] },
  "needs_browser": [ { "url": "", "why": "blocked | javascript | empty", "looking_for": "" } ],
  "searches": ["<every query>"],
  "pages_read": [ { "url": "", "result": "ok | blocked | empty | 404" } ],
  "gaps": "what you could not check and why",
  "summary": "two or three plain sentences: what this company does with drones and docks, and what we found"
}
```

When done, reply with a short report only: companies done, how many with drones, docks, DJI docks, partners,
LinkedIn found, revenue found, and any site that blocked you. No page dumps.
