---
name: answer-from-database
description: How to answer any question from what we already hold, with sources and how sure each fact is. Use for every question about agencies, docks, people, tenders or countries, including counts and comparisons, before thinking of a radar search.
---
# Answer from the database

1. Counting, comparing or listing ("how many", "which country has most", "list the champions in…")? Do not use text search. Use the tool that reads the screen's own numbers: `count_accounts` (accounts by country, agency type, dock: any / known DJI / Verified DJI / competitor, Dock stage, tier, MQL, Champion, Added automatically), `get_markets` (countries side by side), `get_contacts` (people by country, status, account, email), `get_signals` (new docks, money, bids, competitors, waivers; `sinceDays: 7` for this week), `get_leads`, `get_tenders`, `get_outreach`, `get_jobs` (is the radar running), `get_history` (who changed an account). Give the number with the definition the tool returned. If no tool counts exactly what was asked, say so and give the nearest count you can name; never guess a number.
2. For words, names and topics in pages and facts, search with `search_database`: a short query with the names, the place and the topic words (dock, drone, tender, the maker). Meaning search works across languages, so English is fine; add the local word too when you know it (politie, brandweer, Polizei, Feuerwehr, politi, pompiers…).
3. Narrow with filters when the question names them: `country` (two letters), `accountId` (after `search_accounts`), `kinds` (account, claim, page, person, tender, event, country_fact, kundli, suggestion).
4. Read before answering: `read_search_result` for the hit (next part with chunk + 1), `get_account` for an account's accepted facts, `get_page` for a page and what the AI found on it.
5. Try two or three different wordings before saying nothing is held. Then say so plainly and offer one radar search, naming the query and the country.
6. In the answer, every fact has its link and its evidence word: Verified, Likely, Single weak source, Sources disagree. An AI suggestion is Pending review, never proof. A saved page is a source; quote its words briefly when they matter.
