---
name: country-sweep
description: Get the picture of one country: which agencies we hold, which have drones or docks, open tenders, the rules, and what is missing. Use when asked about a country or where to start in it.
---
# Country sweep

1. `search_database` with `country` set: "drone dock" (and the native dock words), then "drone police", "drone fire", then "tender drone". Group the hits by account.
2. `search_database` with `kinds: ["country_fact"]` for the rules, the buying process and who decides.
3. `get_tenders` for the country (open and closing soon first).
4. `get_priority_accounts` for the ranked accounts; note which ones are in this country.
5. Answer: agencies with a Verified DJI dock; with another maker's dock (prospects, not leads); with drones but no dock; open tenders; the rules that matter; then the gaps.
6. Offer next steps: a radar search for one named gap, or `start_discovery` for the country if few agencies are held (a person approves).
