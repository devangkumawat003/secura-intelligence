---
name: find-dock-evidence
description: Find proof that an agency uses or is buying a drone dock (DJI Dock or another maker), with the maker, model, count and site in the page's own words. Use when asked about an agency's docks or whether it can be a lead.
---
# Find dock evidence

Goal: a page in which the agency, or a trusted outlet, says the agency uses or is buying a drone dock / drone-in-a-box / drone station, with the maker, model, count and site when stated.

1. Database first: `search_database` with the agency's name and "dock" (and the native dock words: dronebox, Drohnenstation, station d'accueil, dokstasjon…), then with the maker ("DJI Dock 2", "Dock 3"). Filter `accountId` once you know it.
2. `get_account`: is there already a Verified dock fact? If so, answer from it.
3. Only if the database has nothing: ask for radar searches, one at a time:
   - `radar_news_search` `"<agency name>" <native drone word> <native dock word>`
   - `radar_web_search` `site:<agency domain> <native drone word>` (the agency's own announcement is the best proof)
   - `radar_tender_search` for the country with `drone` when an article names a contract or a budget.
4. Save the agency's own page first, then the most detailed press page (`radar_open_and_save`). Skip copies of the same press release.
5. Say what the words prove: a dock named and in use, a pilot, a purchase decision, or only a plan ("will", "plans to" never mean Deployed). No maker named means the maker is Unknown, never guessed.
