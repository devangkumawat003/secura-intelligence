# evidence — spec (from PRD v0.3.1)

> **Role names:** where the PRD text below says "lead" as a *role* (e.g. "a lead or admin"), read **approver**. Renamed by owner decision, 29 Oct 2026.

## Sources and collection (8.2)

| ID | Requirement |
| --- | --- |
| FR-SRC-1 | A source catalogue records each source's name, type, default tier, region, language, cadence, owner, last run and kill switch. [V1] |
| FR-SRC-2 | V1 sources: DJI partner and dealer lists and their public safety case studies; saved native-language searches; pasted URLs; existing tender and waiver radars. [V1] [v0.3] |
| FR-SRC-3 | V2 sources: grants, government initiatives, GCC and US procurement portals, native-language news. [V2] |
| FR-SRC-4 | Keywords are kept per language in one place, built from real headlines, never machine-translated. Every change is logged in `rule_version`. [V1] |
| FR-SRC-5 | Every fetched page becomes one `source_item` with its normalised URL, publish date, language, content hash and a saved text snapshot. A source item is never edited. Fetching the same URL again with the same content returns the existing item; with changed content it creates a new item that points to the old one (`supersedes_item_id`). Nothing collected skips the signal queue. [V1] [v0.2] |
| FR-SRC-6 | A source item that copies, translates or summarises another is linked to the **root** original through `origin_item_id`, with its `derivation` (copy, translation, summary). A page published by the agency itself is marked `is_primary_publisher`. [V1 by hand, V2 assisted by content hash and semantic match] [v0.2] |
| FR-SRC-7 | A new source or collector is switched on only while triage coverage and review coverage (3.3) are both 100%. [V1] [v0.2] [v0.3] |
| FR-SRC-8 | A CSV upload (agency list, speaker list, exhibitor list) creates an `import_batch` and one raw `import_row` per line. A column-mapping step lets the owner map columns to fields. A preview shows each row as matched, review or new before anything is written. [V1] [v0.2] |
| FR-SRC-9 | Every route into the app (10.4) produces mentions before it produces records. No collector, import or agent writes directly to `account`, `person` or `event_edition`. [V1] [v0.2] |
| FR-SRC-10 | **Collectors.** [V1] [v0.3] Firecrawl crawls each listed DJI partner site (limited to the paths set on the source) and returns clean page text, which becomes the saved snapshot. ScraperAPI runs each saved search (query, language, country) and fetches result pages that block plain requests. Every fetched page enters through the same path as a pasted URL (FR-SRC-5). A collector writes only `source_item` rows and its `job_run` row. [S-10 pending] |
| FR-SRC-11 | **Yield and switch-off.** [V1] [v0.3] For each collector, the Sources page shows pages fetched, pages reviewed, pages that produced at least one accepted claim (yield), AI acceptance rate and cost. A collector whose yield stays under the threshold for four runs is flagged for switch-off. [threshold OPEN, PROPOSED 5%] |
| FR-SRC-12 | **Cost caps.** [V1] [v0.3] Each collector and the AI worker have a per-run and a monthly budget. A run stops when it reaches its cap and records why in `job_run`. [amounts OPEN] [S-10 pending] |
| FR-SRC-13 | **Content hash on cleaned text.** [V1] [v0.3] The content hash used for "same page, same content" is taken from the cleaned main text, not the raw HTML, so timestamps and page furniture do not create new versions. [S-11 pending] |

*Acceptance:* ten articles copying one press release produce ten source items with one shared origin, and count as one independent source. A collector run that hits its budget stops and records `stopped: budget`. [v0.3]

Collectors (FR-SRC-10 to 12) are built in `collectors/`; they enter through the same path as a pasted URL (FR-SRC-5).

## How data enters the app (10.4, summary)

Every piece of data takes the same five steps, whatever route it arrives by. This is the land → clean and match → publish pattern (often called bronze → silver → gold): raw input is stored untouched, matching happens in a middle step, and only matched records reach the tables the app uses.

1. **Land.** The raw input is stored and never edited. A URL becomes one `source_item`, unique on the normalised URL, with a text snapshot. A CSV becomes one `import_batch` with one `import_row` per line, stored as raw JSON.
2. **Mention.** Every organisation, person and event in the input is recorded **as written**, with its context: country, title, role, year. In V1 the AI worker proposes them from each saved page, and each proposal needs its text to appear in the snapshot; the owner reviews them and adds any that were missed, or maps CSV columns. [v0.3]
3. **Resolve.** Each mention is matched (G.5):
   - accounts by exact domain, then alias similarity within the country;
   - people by email, then LinkedIn URL, then name + organisation;
   - events by series alias, then edition year.

   An exact match links automatically. A score between 0.4 and 0.6 goes to the review list. No match is shown as "propose new".
4. **Record.** New records are created only by the create functions, from a mention or approved import row (FR-ACCT-7). The mention keeps the id it resolved to, so the path from source to record is always traceable.
5. **Claim.** The owner writes the facts the input supports as claims with quoted evidence. Confidence is recomputed. The views update.

Webhooks skip steps 2–5. They match by email to an existing person. If the email matches nobody, the event waits in `activity_quarantine` until someone links it or dismisses it.

## Deduplication (9.4)

- Copies of the same news are handled at the source-item level (`origin_item_id`), not by the claim key.
- Before the key check, URL normalisation and content hash catch exact duplicates: the same URL with the same hash is the same item. Semantic (pgvector) matching is [V2].

## Rules enforced in the database (G.4, this module's rows)

| Rule | How |
| --- | --- |
| Origins always point to the root original | Trigger on `source_item` rejects an `origin_item_id` whose row has its own origin |
| A fetched page is never changed | No UPDATE grant on `source_item`; changed content is a new row with `supersedes_item_id` |
