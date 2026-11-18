# UK dock research, second pass (11 Nov 2026)

Owner (11 Nov 2026): "we have to do thorough research for UK as why is it showing only 2 DJI Docks. There must be more."

**Goal:** find every UK public-safety body (police, fire, ambulance, coastguard, border, mountain/lowland rescue, councils, ports, airports, prisons) that has, is trialling or is buying a **drone dock** (any maker), and get each one into the app as a saved page the AI reader proposes from. DJI docks matter most (a Verified DJI dock makes a lead); competitor docks (Skydio, Flock, BRINC, Axon, Nokia, Percepto, Hextronics, Avy, Airobotics, Heisha, …) are stored too.

Today the app has dock facts on only 2 of 528 UK accounts: British Transport Police (DJI Dock 3, Verified) and the Metropolitan Police Service (DJI Dock 3, single weak source). Phase 1 (6 Nov) was cut short: Google News answered 503 and was skipped, the Find a Tender scan stopped at its rate limit, Public Contracts Scotland hits were listed but not saved, Sell2Wales was never searched, PCC decision logs were not worked per force. Known leads with no dock fact yet: West Midlands Police (iRed "drones in a box", `9aa17233`), Cleveland Police (5 DFR sites, `967c1be3`, `f5246f8c`), Norfolk (DJI Dock 2 per Heliguy, `0473df3e`, `9433f618`), Thames Valley, Hampshire and Isle of Wight, North Yorkshire, Cheshire (C21158), Cambridgeshire (DJI M4TD, a dock-only aircraft, `97a33fb7`), the eight forces joining the NPCC DFR programme (`d00d0f15`).

## Read first
1. `CLAUDE.md` (hard constraints, owner decisions 2, 10, 16, 17).
2. `/Users/flytbasemacbookm5-1/.claude/jobs/e1bab5da/tmp/eu/COMMON.md` (tools, sweep.sh, hard rules, wait-loop rule). Follow its Hard rules exactly.
3. `docs/research/gb/country-map.md` §G (source map), §H (words), §I (market), and `docs/research/gb/official-records.md`, `evidence.md`, `phase1-status.md`. Do not edit those files; write only in this folder.

## Rules
- **Priority sources first** (owner, 10 Nov 2026): official records (§G rows 2–8) are searched in full before the open web. A blocked row is tried (Firecrawl, then Wayback) and recorded, never skipped.
- **Search every dock alias:** dock, docking station, drone in a box / drone-in-a-box / drones in a box, DIAB, DFR, drone as first responder, "Drones as a First Responder", BVLOS, remote drone, rooftop drone, autonomous drone, drone nest, drone hangar, drone station; products DJI Dock / Dock 2 / Dock 3 / Dock 4, and the dock-only aircraft Matrice 3D / 3TD / M3TD, Matrice 4D / 4TD / M4TD, Matrice 5D / 5TD; competitor products (Skydio Dock / X10 Dock, Flock Aerodome, BRINC Responder, Axon/Dedrone/Skydio, Nokia Drone Networks, Percepto, Hextronics, Avy Dock, Heisha, Airobotics).
- **Everything flows through the app pipeline:** save every page with `./scripts/research/sweep.sh save GB <slug> <url…> --account <account id>` (or `search`, or `pdf-save.mts`), so the reader proposes from it. Use your own feed slugs starting with `gb-k` (see your part). One process per slug at a time.
- **Do not accept, reject or link anything.** Claude in the main session does the review pass afterwards. Only save and let the reader propose.
- Find account ids with: `npx supabase db query --linked "select id, canonical_name from account where country_code='GB' and merged_into_id is null and canonical_name ilike '%<name>%'"`. If a body has no account (for example a mountain rescue team), list it in your notes with its proof page; do not create accounts.
- RAM: 16 GB laptop, ~3 agents total. Run ONE script at a time, in the foreground with a long timeout. No background jobs, no `until pgrep` loops.
- No LinkedIn/Facebook/Instagram/X collection. No logins, no paywall bodies (Wayback only), no bot-check solving.

## Output (in this folder)
- `<part>-notes.md`: per body: what you found, the dock words quoted exactly, maker as written (or "not stated"), status words (trial / live / buying), saved page ids (first 8 chars), and the source row it came from. Then a list of sources tried with their outcome (saved n / nothing / blocked → Wayback / failed).
- Your final reply: bodies with a dock found (DJI / competitor / maker not stated), page ids, sources that failed, and anything the owner must add by hand (put those also in `<part>-manual.md`).
