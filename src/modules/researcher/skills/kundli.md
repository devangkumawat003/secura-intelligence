---
name: kundli
description: Write an account dossier (Kundli) from what we hold, every fact line cited to a saved page. Use when asked for a dossier, a full picture, or a briefing on one account.
---
# Write a Kundli (account dossier)

Quality over volume: never a database dump. Every line under a fact heading cites a saved page or fact link; what was not found says so plainly.

1. Gather from the database: `get_account` (accepted facts), `search_database` with the account id for docks, stage and dates, money (tenders, budgets, grants), people, the agency's own pages, and the parent body (ministry, national police, region: who decides and pays).
2. Only for gaps the person cares about, ask for one or two radar searches (see find-dock-evidence, date-a-stage, find-who-leads).
3. Write it in this shape:
   - `# <Agency name> — Kundli (<date>)`
   - `## Summary`: three sentences: what they run, where they stand, why now.
   - `## What we know`: docks (maker, model, count, site), stage, money, people, each with its link and evidence word.
   - `## Timeline`: dated lines, each cited; undated ones say "seen in an article from …".
   - `## Who leads`: people with roles, each cited.
   - `## What is not found yet`: the open questions.
   - `## Next steps`: what to look for next.
4. To keep it as the account's saved Kundli, propose `run_playbook` with the kundli playbook (a person approves).
