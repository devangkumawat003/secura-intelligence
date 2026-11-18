---
name: find-who-leads
description: Find the named people with a role in an agency's drone programme (programme lead, unit head, a chief quoted about drones), as the page spells them. Use when asked who to talk to or who the champion could be.
---
# Find who leads

Goal: a person named on a page with the words that give their drone-programme role. Public, professional information only: role, organisation, public statements, public appearances. Never social profiles, never personal details.

1. `search_database` with `kinds: ["person"]` and the agency name; then without the kind filter for pages that quote someone about the drones.
2. `get_account` shows the contacts we hold and their status (Champion, Decision maker, Drone advocate).
3. If nobody is held: ask for `radar_news_search` `"<agency name>" <native drone word>` with a quote word ("said", "sagt", "zegt", "sier"), or `radar_web_search` `site:<agency domain> <native drone word>` for the responsible unit, or a conference page where someone from the agency spoke about drones.
4. Give each person with the page's words for their role and a link; say when the role is only implied.
