# Brief: a Kundli in Dock Radar's format for one Belgian agency (owner, 4 Nov 2026)

The owner asked for a Kundli "the same manner as Dock Radar does, same in depth", using Firecrawl, for the 25 Belgian agencies where we have a champion. The format and the quality bar come from Dock Radar: read `docs/reference/dock-radar-kundli/kundli-creation-process.md` in full before you start. This brief says what changes for Secura.

## Who we are and what we look for
- **Secura** is FlytBase's public-safety business. It sells drone-as-first-responder (DFR) programmes built on the **DJI Dock** (Dock 2, Dock 3; drone Matrice 3D/3TD, Matrice 4D/4TD) with FlytBase software.
- A **lead** is an agency with a proven DJI Dock and an approachable champion. Skydio, Flock Safety, BRINC and Axon are competitors. In Belgium, Citymesh runs a provider-owned dock network ("drone-in-a-box", often Nokia or DJI boxes, often flown by Citymesh pilots). The police watchdog (COC/Organe de contrôle) ruled Brussels' civilian-piloted police drone flights illegal in 2025. That is why agencies that fly docks with their own pilots and keep their own video matter.
- Dock words in every language: dock, docking station, drone-in-a-box, DIAB, dronebox, dronehaven, dronestation, station d'accueil, boîte à drone, hangar, Dock 2, Dock 3, M3TD, M4TD. A plain drone is **not** a dock.

## Your tools (run from the repo root)
`scripts/research/kundli-dr.sh`:
- `context <accountId> <out.md>` is already done: read `docs/research/be/kundli/_context/<slug>.md`. It has every accepted fact with its quote and saved page, the people, the AI suggestions still pending review, tenders, waivers, events, every saved page linked to the agency, and the app's own short Kundli.
- `search <accountId> <lang> <query>`: a Firecrawl web search, about 2 credits each. Use `nl`, `fr` or `de` first (native language first), then `en`.
- `save <accountId> <lang> <url>`: opens the page in full and saves it to our database (our fetch, then Firecrawl, then a Wayback copy). It prints `[saved <id>]`. LinkedIn is refused.
- `page <itemId> [maxChars]`: the saved text of a page. Read it before you cite it.

## Research (Dock Radar step 3, adapted)
1. Read the context pack and the saved pages that matter. Also grep `docs/research/be/*.md` and `docs/research/logs/` for the agency's name: earlier research notes, not sources.
2. Run **at least 6 and at most 15 searches**, and spend **at most 60 Firecrawl credits**. Cover:
   - docks and vendor;
   - stage and dates (pilots, go-lives, expansions);
   - money: council and police-council decisions, budgets, tenders, grants. Use Lokaal Beslist (`lokaalbeslist.vlaanderen.be`), deliberations.be, the zone's site on politie.be/police.be, TED;
   - who leads: the drone team, the korpschef/chef de corps, the mayor or police college, the people on file;
   - parent body and structure: the municipalities, the police college/council, the governor, the federal side;
   - partners and competitors: Citymesh, Nokia, DroneMatrix, Skydio, the DJI dealer, the software;
   - events and talks.
3. **Save every page you will cite** with `save`, then read it with `page`. A search snippet is never a source. Typically 5–15 new pages.

## Truth rules (never broken)
- **Every factual sentence ends with an inline source** written as `([host, date](url))`. The page must be in our database: either in the context pack or saved by you. At the end, list every source with its full saved id.
- **Dates:** state an event date only when the page's words state it ("in March 2025"). Otherwise write "seen in an article from 12 May 2025". For a page with no publish date, write "page with no date, saved 3 Nov 2026". Never write "since" without words that say it.
- **Stage words:** "will", "plans to", "zal", "gaat", "wil", "prévoit", "va" never mean deployed. Use the stage ladder: Intent (Evaluating), Pilot, Procurement, Deployed, Expanded, Ended.
- **Pending suggestions are not facts.** Use one only after reading its page, and say "(not yet reviewed in the app)".
- **People:** public, professional information only: name, role, public statements, public appearances. **No emails, phone numbers, private social accounts or personal details.** We do not look up emails (no Apollo reveal), and LinkedIn is not collected. In the people tables write "Work contact: not collected (names and titles only)". A champion who moved to another agency is still an asset; say where they went.
- **CRM:** do not look anything up in Argus or FlytForce. In §2 write exactly: "To be filled from Secura's CRM link table by the main session." The main session adds it.
- **No invented labels.** Use Dock Radar's headings below exactly, and plain words elsewhere. No slogan-style titles.
- If the research finds nothing new, say so plainly (Dock Radar rule 7). Never pad.

## The document (Dock Radar's 9 sections, adapted)
Write `docs/research/be/kundli/<slug>.md`:

```
# <Agency name as in the context pack, without the zone number>

**Agency type:** <police zone / rescue zone / federal body / port> · **Country:** Belgium · **Status:** <one factual line with the key signal> · **Stage in the app:** <stage> · **SCUBA tier:** <tier> · **Date:** 2026-11-04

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
### 3.6 Scale and replication potential   (more sites, neighbouring zones, shared frameworks such as Antwerp's)
### 3.7 Public voice   (what the agency and its people say in public: press, its own site, talks. LinkedIn is not collected; say so)
## 4. Budget & Investment Signals
### 4.1 Capital Allocation Evidence   (table per source: Source type | Amount | Exact purpose | Approval date | Timeline | URL | Exact quote)
### 4.2 Buying Window Assessment   (end with **Urgency score: HOT / WARM / COLD** and why)
### 4.3 Budget Holder   (table: Name | Title | Source | In our people list? | Recommended first contact)
## 5. Ownership-Type Signal Sources
### 5.1 Ownership classification   (government body: which council, college or ministry decides and pays)
### 5.2 Source Audit   (table: every source you checked: Source | URL or query | Outcome: found / not found / blocked)
### 5.3 Non-English Sources   (table: Language | Query | Outcome)
## 6. Account Status & Expansion Posture
### 6.1 Qualifying questions to resolve
### 6.2 Expansion vectors
### 6.3 Suggested ownership
## 7. People to Contact
### 7.1 All people on file   (table: Name | Role | Buying role (Champion / Economic buyer / Influencer / User) | Source | Last verified)
### 7.2 Top engagement priorities
### 7.3 LinkedIn collection summary   ("Not collected; LinkedIn is done by hand by the owner" plus anything in docs/research/logs/be-linkedin-*.md, clearly labelled as the owner's log)
## 8. Strategic Assessment
### 8.1 Account status
### 8.2 The <N> plays this Kundli surfaces
### 8.3 Risks
### 8.4 Suggested ownership
## 9. Belgium Presence
<Table: Related Kundli | Connection. Link the other files in this folder by relative path (e.g. `pz-carma.md`). Connections: shared drone team, same province, same provider, same framework, neighbouring zone.>

---
*Generated: 2026-11-04 · Sources:*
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
- searches run, pages saved, credits used;
- anything that broke.

Do not edit any other file. Do not accept, reject or link anything in the app.
