# collectors — spec (from PRD v0.3.1)

> **Role names:** where the PRD text below says "lead" as a *role* (e.g. "a lead or admin"), read **approver**. Renamed by owner decision, 29 Oct 2026.

## Sources and collection (8.2) — collector rows

| ID | Requirement |
| --- | --- |
| FR-SRC-10 | **Collectors.** [V1] [v0.3] Firecrawl crawls each listed DJI partner site (limited to the paths set on the source) and returns clean page text, which becomes the saved snapshot. ScraperAPI runs each saved search (query, language, country) and fetches result pages that block plain requests. Every fetched page enters through the same path as a pasted URL (FR-SRC-5). A collector writes only `source_item` rows and its `job_run` row. [S-10 pending] |
| FR-SRC-11 | **Yield and switch-off.** [V1] [v0.3] For each collector, the Sources page shows pages fetched, pages reviewed, pages that produced at least one accepted claim (yield), AI acceptance rate and cost. A collector whose yield stays under the threshold for four runs is flagged for switch-off. [threshold OPEN, PROPOSED 5%] |
| FR-SRC-12 | **Cost caps.** [V1] [v0.3] Each collector and the AI worker have a per-run and a monthly budget. A run stops when it reaches its cap and records why in `job_run`. [amounts OPEN] [S-10 pending] |

*Acceptance:* ten articles copying one press release produce ten source items with one shared origin, and count as one independent source. A collector run that hits its budget stops and records `stopped: budget`. [v0.3]

## Related

| ID | Requirement |
| --- | --- |
| NFR-6 | **Platform terms.** No automated scraping of sites whose terms forbid it. Firecrawl and ScraperAPI run only on listed sources and saved searches. robots.txt is not obeyed (owner, 5 Nov 2026). No LinkedIn collection unless the platform's terms allow it. [v0.3] **[OPEN: confirm Voyager's LinkedIn approach]** |
