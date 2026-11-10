# Prompt: run the full research for a new region

Paste everything below the line into a new Claude Code session opened in this repo (`secura-intelligence`). Replace `[REGION]` and the country list. The example is the Middle East around Saudi Arabia.

---

Run the Secura Intelligence market study for **[REGION: the Gulf and Middle East]**, the same way Europe was done. The study covers public-safety drones, drones as first responders (DFR) and **DJI Docks** country by country. All of it lives in this app's database: every page is a saved `source_item`, every source is a feed, the AI reader proposes facts, and a person decides.

**Countries, in this order (largest market first):** Saudi Arabia (sa), United Arab Emirates (ae), Qatar (qa), Kuwait (kw), Oman (om), Bahrain (bh), Jordan (jo), Egypt (eg), Iraq (iq).

## Read first, fully
1. `CLAUDE.md`: the project rules, especially the Hard constraints and owner decisions 2, 16 and 17.
2. `docs/research/method/country-playbook.md`: the seven layers.
3. `docs/research/method/phase0-country-groundwork.md`: the Phase 0 question list, blocks A–J.
4. `docs/research/method/agent-rules.md`: the shared rules and tools every agent follows.
5. `docs/research/method/leads-first.md`: the fast "strongest accounts first" pass.
6. `docs/research/method/people-and-champions.md`: the Apollo people search and the champion check.
7. `docs/research/method/review-rules.md`: delegated review.
8. Worked examples:
   - `docs/research/no/` (Norway, complete)
   - `docs/research/gb/` and `docs/research/es/` (champion checks and leads)
   - `docs/research/phase1-runs.md` (how the runs were tracked)

## The order of work
1. **Phase 0, per country.** Answer `phase0-country-groundwork.md` blocks A–J into `docs/research/<cc>/country-map.md`, with saved page ids, plus `<cc>/manual-sources.md`. Native language first (Arabic; English where the bodies publish in English). Cover:
   - who the public-safety bodies are, at every level
   - how a drone is asked for, approved and bought (C)
   - the money flows (D)
   - the procurement law and money bands from the official law text (E)
   - flight permits for state drones (F)
   - the source map (G)
   - the native search words, taken from real pages (H)
   - the market: drone and dock users, DJI dealers, competitors (I)
   - gaps (J)
2. **Leads-first pass, per country.** Follow `leads-first.md`:
   - import the 15 strongest accounts through the app
   - save and verify their dock evidence
   - accept only certain facts
   - write `<cc>/leads.md` and a row in `docs/research/leads-first-runs.md`
3. **Champion check** for accounts with a DJI dock:
   - Pages first, following `people-and-champions.md` steps 1, 7, 8 and 9.
   - **Apollo:** propose a credit count per country and wait for my yes before spending anything.
4. **Full Phase 1, per country** (all segments, layers 1–7), following `agent-rules.md`.

## Region notes (check every one on real pages; do not assume)
- **Segments (decision 17):**
  - police (national and emirate or regional police, e.g. Dubai Police, Abu Dhabi Police)
  - civil defence (the fire and rescue role in the Gulf)
  - Red Crescent and ambulance (EMS)
  - coast guard and border guard
  - customs and prisons
  - military police
  - ports and airports
  - municipalities and emirate governments
  - environment agencies, for wildlife and protected areas
  
  National-security bodies count only for public-safety drone work. Counter-drone stays separate.
- **Procurement portals:**
  - Saudi Arabia: Etimad, the Government Tenders and Procurement Law (and its regulations), and EXPRO.
  - UAE: the federal procurement portal plus each emirate's own (Dubai eSupply, Abu Dhabi).
  - Qatar: Monaqasat.
  - Kuwait: CAPT.
  - Oman: Esnad and the Tender Board.
  - Bahrain: the Tender Board.
  - Jordan: JONEPS.
  - Egypt: the e-tenders portal.
  
  Record what each needs (login, robots.txt, terms) in `manual-sources.md`.
- **Flight rules:**
  - Saudi Arabia: GACA.
  - UAE: GCAA, plus each emirate's authority (e.g. Dubai DCAA).
  - Qatar: QCAA.
  
  Note any state-drone exemption, and any national rule on drone makers or the origin of equipment, with the exact words and the date.
- **Known DFR and dock activity to verify:** Dubai Police drone-box / DFR programme, Abu Dhabi Police, Saudi Civil Defence and Public Security drones, NEOM. Name the maker only from the page's own words.
- **Languages:** Arabic first. Never translate a keyword yourself; take it from a real page or headline.

## Hard rules (unchanged from Europe)
- Every fact needs a saved page and its exact words. The AI proposes and a person decides. Accept only 100%-certain non-people facts. Never reject. People rows go to me.
- A plain drone is never a dock. Counter-drone is not DFR. "Will" and "plans" are Intent, never Deployed.
- No LinkedIn or Facebook collection, no logins, never solve a bot check. Paywalls only through the Wayback copy. robots.txt is recorded, not obeyed. Fetch at a polite pace, about 1 request/s.
- People: names and titles only, never contact details.
- No invented labels. No commits. No edits under `src/` or migrations. Scripts take a `COUNTRY` setting.

## Machine limits (owner: 16 GB RAM)
- **At most about 3 agents at once**, including other sessions. Each runs **one script at a time**, with no helper forks.
- **Never write `until ! pgrep -f "x.mts …"` wait loops.** They match their own shell and never end. Run scripts in the foreground with a long timeout, or wait on `$!`.
- Check `vm_stat` before adding agents. Keep compressed memory under about 6 GB.
- **Firecrawl credits are limited.** Free paths first: our own fetch via `sweep.sh save`, Google News `--engine news`, `pdf-save`, Wayback. Firecrawl rate-limits at about 10 searches a minute, so pause on a 429.
- Keep the AI proxy running (`npm run ai:proxy`). The reader is the bottleneck, at 1–3 minutes per page, so read the key pages first.

## Tracking and reporting
- Keep `docs/research/region-[name]-runs.md` up to date: each country's state (running, paused or finished), where it stopped, its next step and its agent id. Record every pause, stop and resume, and the owner decisions.
- After each country, report:
  - accounts imported
  - money bands found
  - the best dock evidence and its strength (DJI, competitor, or vendor not stated, with page ids)
  - the top accounts
  - the champions
  - owner decisions
- End with a lead table: country, account, DJI dock, strength, champion, economic buyer, and what's missing.
