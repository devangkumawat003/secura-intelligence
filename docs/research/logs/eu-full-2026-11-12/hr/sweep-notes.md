# Croatia (HR): full sweep, 12 Nov 2026

**Where I stopped (PAUSED by the owner, 12 Nov ~13:20 IST):** no feed run left open (one `hr-full-web` run closed with `unstick2.mts`).
- **Part 1:** TED done. Firecrawl records queries: 9 of 32 done (`rec-1.tsv`); resume with `REQ='vatrog|policij|MUP|civiln|HGSS|gorsk|županij|zatvor|kaznion|park|hitn|luk[aei]|zračn|carin|šum|obran' <S>/run.sh rec hr` (it skips the queries already in `rec-1.tsv`).
- **Part 2 web:** 68 of 320 accounts done (`web-1.tsv`: all 20 police administrations, fire brigades up to Požega). Resume with `MAX_SAVES=2 MAXSEC=3300 <S>/run.sh web hr` (it skips ids already in `web-1.tsv`).
- **Part 2 Google News:** not done. news.google.com answered 503 (12 Nov morning), so no account searched; the one failed line is in `gnews-503.log` (do not pass it to SKIP_LOGS). Run: `AUTO_READ=0 PLACE_UNICODE=1 ONLY_IDS_FILE=docs/research/logs/eu-full-2026-11-12/hr/worklist.txt npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/gnews.mts hr hr-full-gn 0 60 | tee -a docs/research/logs/eu-full-2026-11-12/hr/gnews-1.log` (then 60 120, …).
- `<S>` = `/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/bb3ffde3-9d5e-42c4-92ac-f0ada646972a/scratchpad/hr/sw`. A killed run: `CC=hr npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs <S>/unstick2.mts <slug>`.
- Not started: reading saved pages, `deep-candidates.tsv`, `manual.md`; countries SI, RS, BA, AL, MK, XK, ME (native names and the HR-style query generator ready in `<S>`: `names-<cc>.tsv`, `genq.py`).
- Firecrawl so far: about 77 searches (68 web, 9 records), about 150 page saves. The shared plan answered 429 for long stretches (up to 10 min per search).

Brief: `../BRIEF-sweep.md`. Worklist: 320 accounts (128 gradovi, 73 fire brigades, 22 EMS, 20 police administrations, 20 prisons, 20 counties, 19 parks, 10 port authorities, 5 airports, customs, MORH, Hrvatske šume).
Feeds: `hr-full-rec` (primary) 81dd84c7, `hr-full-gn` (strong) 66ef08b8, `hr-full-web` (strong) a308eb6a.
Helper scripts (own copies): scratchpad `hr/sw/` (web.mts, rec.mts, ted.sh, genq.py, names-hr.tsv, q-hr.tsv).

## Part 1: country records (§G)

| §G row | What I searched | Outcome |
| --- | --- | --- |
| 3 TED | TED API v3, `buyer-country=HRV AND (CPV 35613000/34711200/34711100 OR FT~dron/dronova/bespilotne/bespilotna/bespilotnih)`: 184 notices | Saved new: MUP drone insurance result 268980-2026 `7cd6f650` ("Usluga osiguranja bespilotnih letjelica/dronova srednjeg i velikog dometa"); **MUP open tender 718660-2026 (16 Oct 2026) `96504b7a`**: pollution-control vessels with "LOT-0005: Bespilotne letjelice, tip 1", "LOT-0006: Bespilotne letjelice, tip 2"; MUP large-drone maintenance result 691364-2024 `afd0f780`; HGSS 376636-2020 `ac1ff88d` and 601613-2020 `8cbc2668` ("Oprema za bespilotne sustave"); Zadarska županija insurance 312282-2025 `2cdae6f0` (noise); NP Kornati aerial/underwater survey 61917-2020 `eb0aa834` (drone survey services). Already saved: `bb7c0460` (17069-2026), `fc5b5af8`, `cdba77d4`. Not saved: MUP C-UAS notices (counter-drone, not DFR), agriculture ministry, geodetic, school and university notices (not account types). No dock word in any notice. |
