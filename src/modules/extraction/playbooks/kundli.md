# Playbook: write the Kundli (the agency dossier)

Adapted from Dock Radar's Kundli process (docs/reference/dock-radar-kundli) for public-safety agencies. Quality over volume: a Kundli is never a database dump; every line under a fact heading cites a saved page as `[page:<id>]`, and what was not found says so plainly.

Research (run the first three playbooks' first queries, then follow leads):
1. Dock evidence: `"<agency name>" (<native drone words>) (<native dock words>)`, then the vendor query.
2. Stage and dates: pilots, go-lives, expansions, with the words that date them.
3. Money: `tender_search` `drone` for the country; grants and budget lines in the news.
4. Who leads: named people with a drone-programme role, public statements, public appearances.
5. The agency's own site: `site:<agency domain> <native drone word>`.
6. Parent body and structure: ministry, national police, region — who decides and pays.

Then write the document in this shape (markdown):
- `# <Agency name> — Kundli (<date>)`
- `## Summary` — three sentences: what they run, where they stand, why now.
- `## What we know` — bullets: docks (maker, model, count, site), stage, money, people, each with its page citation.
- `## Timeline` — dated bullets, each cited.
- `## Who leads` — people with roles, each cited; public information only.
- `## What is not found yet` — the open questions, plainly.
- `## Next steps for the researcher` — what to look for next (no citation needed).
