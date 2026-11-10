Continue the Belgium market study (owner decision 16 in CLAUDE.md) for every public authority other than police and fire.

## Context
- Police zones, the Federal Police and fire zones are done. Read these first:
  - docs/research/method/blueprint.md
  - docs/research/research-log.md
  - docs/research/be/evidence.md
  - docs/research/be/buying-process.md
  - docs/research/be/buying-tracks.md
  - docs/research/be/manual-sources.md
  - the memory files universe-from-scratch, delegated-review-belgium, dock-aliases, true-to-sources and apollo-people-rules
- The agency list comes from scripts/seed/universe/eu/be.json. Every row has an official proof_url, the exact native name and a checked_on date.
- Tools are in scripts/research/: sweep.sh (feed, search, save, show, feeds), pdf-save.mts, gnews.mts, lblod-save.mts and export-be.mts.

## Goal
For each group below, find every Belgian body that buys, runs or plans drones or docks, how it buys, and the proof.

| Group | Examples to verify | Agency type |
| --- | --- | --- |
| Civil protection | Civiele Bescherming / Protection civile (FPS Interior), operational units | emergency_management |
| Crisis management | National Crisis Centre (NCCN); provincial governors and their emergency planning services | ministry_of_interior / emergency_management |
| Search and rescue, water rescue | MRCC Oostende, Defence SAR, Red Cross rescue services | search_and_rescue |
| Ambulance and EMS | 112 centres, Red Cross Flanders, Croix-Rouge de Belgique | ems |
| Prisons | FPS Justice, Directorate-General Penitentiary Institutions (already ran a drone-in-a-box tender) | corrections |
| Defence (civil support and SAR only) | Belgian Defence | ministry_of_defence. Flag before adding. |
| Customs | AAD&A (FPS Finance) | no type fits |
| Coast guard and maritime | Kustwacht partners, MDK, Scheepvaartpolitie | check |
| Ports and airports | Port of Antwerp-Bruges, North Sea Port, Port of Liège, Port of Brussels; Brussels, Liège, Charleroi, Ostend and Antwerp airports | no type fits |
| Regional agencies | Agentschap Natuur en Bos, De Vlaamse Waterweg, SPW, Wegen en Verkeer, Brussels Mobility | no type fits |
| Public-owned critical infrastructure | Infrabel, Elia, Fluxys, De Watergroep, SWDE, Vivaqua | no type fits |
| Municipalities | Only those with drone evidence. Ask before adding the full list of 581. | no type fits |

Leave out private companies and private security; that is a separate study.

## Steps
1. **Agency list.**
   - For each group, build `scripts/seed/universe/eu/be-<group>.json` in the be.json format.
   - Each row needs an official proof page (government register or the body's own site), the exact native name, a status check, and a `parent` where one exists.
   - Rows you cannot prove go in `be-<group>-not-included.json` with the reason.
   - Run `make-universe-eu.ts` to write the CSV. The owner uploads it at /imports/universe. **Never write accounts any other way.**
2. **Missing agency types.** When no existing type fits (customs, ports, airports, regional agencies, infrastructure, municipalities), do not invent one and do not force a wrong one.
   - Draft an S-n entry in docs/schema-changes.md that lists the needed types with the standard term for each.
   - Keep those rows in their JSON files and stop them there until the owner approves.
3. **Sources.**
   - Create one saved search per group: `sweep.sh feed BE <group-slug> "<name>"`.
   - Search in Dutch, French and German, and in English where relevant.
   - Search every dock alias (drone-in-a-box, dronehaven, DIAB, station d'accueil, docking station, Dock 2/3, M4TD…) and plain drone words, each combined with the body's name.
   - Cover TED (buyer name and drone CPV codes), Lokaal Beslist, deliberations.be, the body's own site, annual reports, board decisions, parliament questions, press and trade press.
   - Save every useful page with `sweep.sh save` (or `pdf-save.mts` for PDFs). Use a Wayback copy when a page is blocked.
4. **Rescan what we already have.** Search all 1,519 saved Belgian pages for these bodies' names before searching the web. Several are already there: the prisons tender, the Port of Limburg dock, Civil Protection at DroneVision.
5. **Buying process.** Add a section per group to ../buying-process.md: who decides and signs, which law applies, and the money bands. Look for:
   - the law of 17 June 2016: classic sectors, and the special sectors rules for ports, airports, energy, water and rail
   - the law of 13 August 2011 on defence and security procurement
   - central purchasing (FORCMS, the federal frameworks)
   
   For every amount and procedure, save the law's own text, then quote the article and its date in force. Check for changes in the last 24 months and add the date you checked. Mark any band without a found source as not confirmed.
6. **Findings.**
   - Docks: vendor, model, count, site and stage, with DJI kept apart from competitors (Citymesh/Nokia, Skydio and others).
   - Drone teams, tenders and approvals.
   - People named on public pages: role and organisation only.
7. **Review.** Use the delegated-review rules: link names and accept only suggestions that are 100% certain, as p3-test-approver. Leave everything else for the owner.

## Rules (never break)
- Every value needs the page's own words. An event date needs the words that state it.
- The AI proposes and a person decides. No auto-accept and no direct writes to accounts, people or claims.
- Only public, professional information about people. No LinkedIn and no Facebook collection.
- Paywalls only through a Wayback copy. Read bot-checked portals through their own data feed, politely; never solve or forge the check.
- Counter-drone systems are not drones-as-first-responder (DFR). A plain drone is never a dock fact.
- Don't invent labels, headings or status words (CLAUDE.md hard requirement).
- Never commit. Keys stay in .env.local.
- Web searches are capped at 200 per session, and Firecrawl may be out of credits. When a limit is hit, stop cleanly and write down exactly where each group stopped.

## Output
- `docs/research/be/other-authorities.md`: per group, the bodies found, the evidence table (as in ../evidence.md) and the buying process, with page ids.
- Updated ../buying-process.md, research-log.md and ../manual-sources.md (every source we could not fetch, with the reason).
- Re-run export-be.mts so ../evidence.md matches the database.
- A final report: what was added, what waits for the owner (CSV uploads, the S-n entry, flagged rows), and where each group stopped.
