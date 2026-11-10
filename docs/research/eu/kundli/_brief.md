# Brief: a Kundli in Dock Radar's format for one European lead (owner, 10 Nov 2026)

The owner asked for a Kundli for each of the 16 top leads in the Europe report (agencies where a saved page names a DJI dock and that are not in FlytForce), made "the same method Dock Radar uses", with targeted web search, every page saved into the app. The format and the quality bar come from Dock Radar: read `docs/reference/dock-radar-kundli/kundli-creation-process.md` in full before you start (Step 3 research and Step 4 the 9 sections; skip its Google Drive, FlytForce and Apollo steps). The Belgian Kundlis of 4 Nov 2026 are worked examples of the depth wanted: read `docs/research/be/kundli/pz-westkust.md` before you write. This brief says what changes for Secura.

## Who we are and what we look for
- **Secura** is FlytBase's public-safety business. It sells drone-as-first-responder (DFR) and remote drone programmes built on the **DJI Dock** (Dock 1, Dock 2, Dock 3; aircraft Matrice 30/30T, Matrice 3D/3TD, Matrice 4D/4TD) with FlytBase software.
- A **lead** is an agency with a proven DJI Dock and an approachable champion. Skydio, Flock Safety, BRINC and Axon are competitors; non-DJI boxes (Nokia, Percepto, Airobotics, Hextronics, Heisha, Azur Drones, Avy, DroneMatrix, Sky-Watch, Citymesh networks) are competitor docks. A provider-owned, provider-flown dock network is not the same as the agency running its own dock: say which it is.
- Dock words in every language: dock, docking station, drone-in-a-box, DIAB, dronebox, dronehangar, dronehaven, dronestation, Drohnenstation, Dockingstation, Drohnen-Box, stacja dokująca, dokovací stanice, estación base, estación de acoplamiento, stazione di ricarica, base autonoma, hangar, droneskap, dronestasjon, M3TD, M4TD, M30. A plain drone (Mavic, Matrice on its own) is **not** a dock.
- The report's dock evidence for your agency is in the context pack. It may be wrong: a trade post, a DJI dealer's marketing piece, a one-off demo, or a page about another agency. Testing that evidence is the first job.

## Your tools (run from the repo root)
`scripts/research/kundli-dr.sh`:
- `context <accountId> <out.md>` is already done: read `docs/research/eu/kundli/_context/<slug>.md`. It has every accepted fact with its quote and saved page, the people, the AI suggestions still pending review, tenders, waivers, events, every saved page linked to the agency.
- `search <accountId> <lang> <query>`: a Firecrawl web search, about 2 credits each. Use the country's own language first (native language first; Spain: es and ca for the Balearics; Italy: it; Poland: pl; Czechia: cs; Slovakia: sk; Croatia: hr; Norway: no; Iceland: is; Netherlands: nl; Germany: de), then `en`.
- `save <accountId> <lang> <url>`: opens the page in full and saves it to our database (our fetch, then Firecrawl, then a Wayback copy). It prints `[saved <id>]`. LinkedIn is refused. PDFs work.
- `pdf <accountId> <lang> <url>`: a PDF in full (every page, extracted with pdftotext) saved at the PDF's own address. **Use it for every PDF longer than 40 pages, and whenever `save` prints a title with "(first N of M pages)"**: a cut PDF is not a finished source (owner, 10 Nov 2026: no compromise on official sources). Then read the right part with `page <id> <maxChars>` and grep.
- `page <itemId> [maxChars]`: the saved text of a page. Read it before you cite it.
Run ONE command at a time, in the foreground. No background jobs, no `until pgrep` wait loops (the laptop has 16 GB RAM and other agents run beside you).

## Priority sources first: the country's source map (owner, 10 Nov 2026, no compromise)
Owner: "all our saved sources per country are priority sources. Other sources will also be searched but these sources must be searched ... these searches should be completed first as these are our primary sources ... these should not be compromised anytime."

1. **Before any open-web search**, open your country's source map: section **G. The source map** in `docs/research/<cc>/country-map.md`, plus `docs/research/no/sources.md` for Norway and `docs/research/gb/official-records.md` for the UK. Also read the **H. Words** section for the native search words, and `docs/research/<cc>/manual-sources.md` for what is known to be unreachable.
2. **Every row of that map that could hold a trace of your agency must be searched for your agency**: tenders and awards (national portal, TED), decisions and minutes (council, board, ministry, the agency's parent), budgets and grants, flight permits and registers (the aviation authority's lists, decrees, waivers), laws only where they name the agency, parliament questions, official lists of bodies, the agency's own site and press pages. Use the access the map records: the source's own search URL or API (save the results page with `save`), a Firecrawl `site:<host>` search with the native words, or the map's download. Save and read every hit you will cite.
3. A row is skipped only when it plainly cannot apply to this agency type (say why in one line). A blocked source is not skipped: try `save` (it falls back to Firecrawl and then the Wayback copy); if all fail, record it as blocked.
4. **Only after every applicable row has an outcome** do the open-web searches below. They are required too, and they come second.
5. In **§5.2 Source Audit**, list every row of the country source map first, under a line "Country source map (priority sources)", one line each: Source | What you searched (URL or query) | Outcome: found (saved ids) / not found / blocked / not applicable (why). Then the open-web searches. "Not searched" is never an outcome. A Kundli whose §5.2 does not cover the whole country source map is not finished.

## Research (Dock Radar step 3, adapted)
1. Read the context pack and the saved pages that matter (`page <id>`). Also grep `docs/research/<cc>/*.md` and `docs/research/logs/` for the agency's name: earlier research notes, not sources.
2. Then the open web: run **at least 8 open-web searches**; there is no upper limit and no Firecrawl credit cap (owner, 10 Nov 2026: "You are allowed to use Fire Crawl as much as you want"). Keep searching until every question below has an answer or you have checked the obvious places. Cover:
   - docks and vendor: which dock, how many, where, who flies it, whose it is (owned, leased, lent for a trial, a dealer demo);
   - stage and dates (pilots, go-lives, expansions, ended);
   - money: council, board or ministry decisions, budgets, grants (EU funds, national programmes), tenders and awards. Use the country's procurement portal and TED (`ted.europa.eu`), the agency's or municipality's own decisions and minutes;
   - who leads: the drone unit lead, the chief, the mayor or board, the people on file; check that each person still holds the role;
   - parent body and structure: who decides and who pays;
   - partners and competitors: the DJI dealer or integrator, the software, competitor docks nearby;
   - events and talks (conference speakers, trade press interviews).
3. **Save every page you will cite** with `save`, then read it with `page`. A search snippet is never a source. Typically 5–15 new pages. Save official pages (the agency, the council, the ministry, procurement notices) whenever they exist: one official page turns a single news story into a verified fact.
4. If a page names people at the agency with their role, save it even if you cite it only in §7: the app's reader will propose those people for review.

## Truth rules (never broken)
- **Every factual sentence ends with an inline source** written as `([host, date](url))`. The page must be in our database: either in the context pack or saved by you. At the end, list every source with its full saved id.
- **Dates:** state an event date only when the page's words state it ("in March 2025"). Otherwise write "seen in an article from 12 May 2025". For a page with no publish date, write "page with no date, saved 10 Nov 2026". Never write "since" without words that say it.
- **Stage words:** "will", "plans to", and their equivalents in every language (zal, gaat, wird, soll, plant, va, prévoit, intende, prevede, planea, prevé, ma zamiar, planuje, plánuje, skal, ætlar) never mean deployed. Use the stage ladder: Intent (Evaluating), Pilot, Procurement, Deployed, Expanded, Ended.
- **Pending suggestions are not facts.** Use one only after reading its page, and say "(not yet reviewed in the app)".
- **People:** public, professional information only: name, role, public statements, public appearances. **No emails, phone numbers, private social accounts or personal details.** We do not look up emails (no Apollo reveal), and LinkedIn is not collected. In the people tables write "Work contact: not collected (names and titles only)". A champion who moved to another agency is still an asset; say where they went.
- **CRM:** do not look anything up in Argus or FlytForce. In §2 write exactly: "To be filled from Secura's CRM link table by the main session." The main session adds it.
- **No invented labels.** Use Dock Radar's headings below exactly, and plain words elsewhere. No slogan-style titles.
- If the research finds nothing new, say so plainly (Dock Radar rule 7). Never pad.
- **Do not accept, reject, link or create anything in the app.** You only search, save and read. The main session runs the reader and the review afterwards.

## The document (Dock Radar's 9 sections, adapted)
Write `docs/research/eu/kundli/<slug>.md`:

```
# <Agency name as in the context pack>

**Agency type:** <agency type as in the context pack> · **Country:** <country> · **Status:** <one factual line with the key signal> · **Stage in the app:** <stage> · **SCUBA tier:** <tier> · **Date:** 2026-11-10

## 1. Executive Summary
<2–3 paragraphs: who they are (area, municipalities, size if a page states it, website), then the most important findings.>
### 1.1 Public-source operational evidence
### 1.2 Key discrepancy / intel question
### 1.3 Strategic implication for Secura
### 1.4 DB hygiene caught
<Our database: wrong or missing website, aliases, wrong stage (see the note below), people filed at the wrong agency, merged zones, pending suggestions that are wrong. Table: Issue | Detail. If none: "No DB hygiene issues identified.">
## 2. Internal History (Secura CRM)
To be filled from Secura's CRM link table by the main session.
## 3. Organisation Deep Dive
### 3.1 Corporate profile   (table: Area served | Municipalities | Parent body / decision locus | Headcount if stated | Budget if stated | Website)
### 3.2 Drone / dock capability evidence table   (Use case | Hardware | Software | Authorisation (camera permission, waiver) | Source / confidence HIGH/MEDIUM/LOW)
### 3.3 Key partnerships and competitive context
### 3.4 <Key person #1> — deep-dive   (Title · Work contact: not collected · Source · why they are the first contact and the angle)
### 3.5 <Key person #2> — deep-dive
### 3.6 Scale and replication potential   (more sites, neighbouring agencies, national or regional frameworks the dock could be bought under)
### 3.7 Public voice   (what the agency and its people say in public: press, its own site, talks. LinkedIn is not collected; say so)
## 4. Budget & Investment Signals
### 4.1 Capital Allocation Evidence   (table per source: Source type | Amount | Exact purpose | Approval date | Timeline | URL | Exact quote)
### 4.2 Buying Window Assessment   (end with **Urgency score: HOT / WARM / COLD** and why)
### 4.3 Budget Holder   (table: Name | Title | Source | In our people list? | Recommended first contact)
## 5. Ownership-Type Signal Sources
### 5.1 Ownership classification   (government body, volunteer association, public company: which council, board or ministry decides and pays)
### 5.2 Source Audit   (table: every source you checked: Source | URL or query | Outcome: found / not found / blocked)
### 5.3 Non-English Sources   (table: Language | Query | Outcome)
## 6. Account Status & Expansion Posture
### 6.1 Qualifying questions to resolve
### 6.2 Expansion vectors
### 6.3 Suggested ownership
## 7. People to Contact
### 7.1 All people on file   (table: Name | Role | Buying role (Champion / Economic buyer / Influencer / User) | Source | Last verified)
### 7.2 Top engagement priorities
### 7.3 LinkedIn collection summary   ("Not collected; LinkedIn is done by hand by the owner" plus anything in docs/research/logs/<cc>-linkedin-*.md, clearly labelled as the owner's log)
## 8. Strategic Assessment
### 8.1 Account status
### 8.2 The <N> plays this Kundli surfaces
### 8.3 Risks
### 8.4 Suggested ownership
## 9. <Country> Presence
<Table: Related Kundli | Connection. Other agencies in the same country with a dock or a drone programme (from the context pack, `docs/research/<cc>/` and the other Kundlis in `docs/research/eu/kundli/`; link those by relative path). Connections: same dealer, same region, same framework, neighbouring agency, same national programme.>

---
*Generated: 2026-11-10 · Sources:*
<numbered list: [host, date](url) — saved <full id>>
```

**On the stage:** the app's stage is the most recent Confirmed stage fact, and its date is often the oldest page's date. So an older stage can show while newer pages say something else. If your sources show a different current stage, say so in §1.2 and §1.4 with the pages. Do not change the app.

## Writing
Before you write, load the `human-writing` skill. Write plainly, like a researcher briefing a colleague: short sentences, quotes in the original language with an English translation, no filler, no hype. Be specific to this agency: name its provider, its people and its money, never a template. Depth must match Dock Radar's CARMA standard: every section and subsection filled, or "not found" with what you checked.

## When you finish
Reply with at most 120 words:
- the file path;
- dock found (vendor, sites) or not;
- the current stage your sources show;
- the first contact;
- country source map: rows searched / found / blocked / not applicable;
- open-web searches run, pages saved, credits used;
- anything that broke.

Do not edit any other file. Do not accept, reject or link anything in the app.
