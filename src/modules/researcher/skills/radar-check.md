---
name: radar-check
description: Check whether the radar is covering an account or a country (its sources, when they last ran, what they found) and run one source now if it is behind. Use when asked if we are watching someone or why nothing new came in.
---
# Radar check

1. `list_radar_sources` with the account id (or the country): each source's name, kind, whether it is on and when it last ran.
2. `search_database` with the account id and `kinds: ["page"]`: the newest pages we saved for it and their dates.
3. Say plainly: watched or not, how often (priority accounts daily, Tier 3 weekly, others every two weeks), last run, last page found.
4. If a source is behind or has never run, ask to `run_radar_feed` it (a person approves, unless radar searches are auto-approved in this conversation). If the account has no source at all, say so: the daily radar upkeep adds one for every account.
