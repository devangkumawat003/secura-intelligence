# Researcher search errors (19 Nov 2026)

The owner asked the Researcher "Gdańsk Regional State Fire Service HQ — find a contact for this" (thread `ac7d4d9d-ca9f-4486-b0cd-b5e353f1e642`). Two `search_database` steps failed:

1. `AI_InvalidToolInputError: Invalid input for tool search_database … {"query":"Gdańsk Regional State Fire Service HQ","kinds":["person","account","p…`
2. `search_database failed: Search failed: canceling statement due to statement timeout`

The turn did go on (the model then called `search_accounts`, `get_account`, `get_contacts` and two more searches), but both errors were shown, and the two later searches found nothing.

## 1. Invalid tool input

**Cause.** The kinds were valid (`person`, `account`, `page` are all index kinds). The stored step input is `{"k": "10", "kinds": [...], "query": ...}`: the model sent `k` as the string `"10"`, and the schema wanted a number. The SDK refused the call before it ran; the model retried with `k: 10`.

**Fix.**
- `src/modules/researcher/rules/tool-inputs.ts` (new, pure, tested): `looseInt(min, max)` reads a numeric string as its number, cuts a fraction and moves a number outside the range to the nearest end (k 50 → 25). Not a number still fails. The JSON schema the model sees is still a number. Used for `search_database.k`, `read_search_result.chunk`, `read_saved.from` / `chars`, `get_signals.sinceDays`.
- `searchKindsInput`: kinds are any words, described with the exact kind names. `search_database` maps them with `normalizeSearchKinds` (search module `rules/vocab.ts`, new): person / people / contact(s) / champion → `person`; page(s) / saved page / article / news → `page`; fact(s) / claim(s) / evidence → `claim`; agency / organisation → `account`; tender(s) / waiver(s) / notice → `tender`; country fact(s) / market / rules → `country_fact`; proposal / AI suggestion → `suggestion`; event / conference → `event`; dossier → `kundli`. Unknown words are dropped and named back in the summary ("Ignored kinds "email" (the kinds are …)"); when every word is unknown the search covers every kind. `read_search_result.kind` goes through the same map (an unknown kind is a plain failure).
- `server/agent.ts`: an invalid tool input (or an unknown tool) is shown on its step as "This step was sent with input the tool does not take; the Researcher tries again." instead of "The Researcher hit an error. AI_InvalidToolInputError …". The model still gets the validation message and retries in the same turn.
- Prompts: `prompts/chat/v5.md` (the draft) now lists the exact kinds, says `k` is a number, and says to search narrower after a slow search. It had told the model to use "`kinds` such as fact, suggestion or account" ("fact" is not a kind; the map now accepts it anyway). The live prompt `chat-v2` is unchanged: a live prompt changes only through the gate. The exact kinds reach the live prompt through the tool's own input description, which is sent with every turn. The DB draft row `chat-v5` still holds the old text; re-seed it from the file and re-run `npm run eval:chat -- --file v5 --gate` before an admin makes it live.

## 2. Statement timeout

**Measured before** (dev, 126,141 chunks of which 85,029 pages; `EXPLAIN ANALYZE` as the database owner, so without RLS):

| Query | Filter | Before |
|---|---|---|
| Gdańsk Regional State Fire Service HQ | kinds person, account, page | 10.3–14.1 s |
| Gdańsk Regional State Fire Service HQ | none | 11.8 s |
| drone | kinds person, account, page | 11.6 s |
| drone | none | 13.3 s |
| Gdańsk Regional State Fire Service HQ | country PL | 0.8 s |
| drone | country PL | did not finish in 2 minutes |
| either | account / kinds person | 0.6–0.9 s |

The signed-in limit is 8 s (`authenticated` statement_timeout).

**Causes** (two, found one after the other):
1. `search_chunks()` (S-local-50) put the filters in a `candidates` CTE that both the keyword and the meaning branch read, so Postgres materialised it: a sequential scan of every chunk, about 100,000 rows with their toasted tsvectors written to temp, then `tsv @@ query` tested row by row. The GIN index on `tsv` was never used.
2. With that fixed, it was fast as the owner (10–95 ms) but signed in it still timed out: `@@` (`ts_match_vq`) is not leakproof, so under the row-level policy Postgres may not use it as an index condition and tests it on every row after the policy.

Also found: in a narrow search the meaning branch's HNSW post-filter returned **0** of 40 neighbours for kinds = person (ef_search 40), and pgvector's iterative scan took 7.7–8.2 s.

**Fix** (S-local-98, 98b, 98c, pre-approved, applied to dev; entry in `docs/schema-changes.md`):
- **98:** `search_chunks` is plpgsql with dynamic SQL holding only the filters that are set, so the GIN, account and country indexes are used with a plan for these values. Keyword ranking reads a pool of matching chunks. Meaning branch: HNSW only for wide searches (no country, no account, kinds unset or including pages); a narrow filter sorts the exact distance over the filtered rows. Same signature, columns and RRF scoring.
- **98b:** `security definer`, with the table's only read check done once at the top: `authorize('evidence.write')` (exactly the `search_chunk_read` policy, a table-wide permission with no per-row condition) or the service role. Nobody reads more than before; anon still has no execute (checked: "permission denied for function search_chunks").
- **98c:** the ranking pool is `p_filters.rank_pool`, passed by the app from `rule_version 'search'` (`rankPool`, default 2,000, clamped 100–10,000). With 5,000, "drone" took 2.1–2.8 s signed in, all of it reading toasted tsvectors from disk.

**App side** (`src/modules/search/server/search.ts`):
- A statement timeout never throws: when the meaning branch was on, the search is run again with keywords only ("Meaning search took too long; keyword matches only."); otherwise the result is `slow: true` with `SEARCH_TOO_SLOW` ("The search took too long. Try a narrower search: fewer, more specific words, a country or account filter, or kinds (account, person, claim…)."). The tool returns that as `ok: false` plus "To read one account, use search_accounts then get_account." The database's words never reach the model or the screen.
- When no chunk has every word (keywords only), the search runs again with any of the words (`anyWordQuery`, websearch `or`) and says so: "No match has every word; these matches have some of the words." The two later searches in the owner's thread ("Komenda Wojewódzka Państwowej Straży Pożarnej w Gdańsku contact officer drone group", "Gdańsk straż pożarna grupa dronowa dowódca kierownik") found nothing for that reason.
- The query embedding uses `maxRetries: 0` and a 5 s timeout. With Ollama stopped (as now: `ECONNREFUSED 127.0.0.1:11434`), each search waited for the SDK's 2 s + 4 s retries before going to keywords.

**Measured after** (signed in as the DB-test approver through PostgREST, round 1 / round 2, the radar running):

| Query | Filter | After |
|---|---|---|
| Gdańsk Regional State Fire Service HQ | kinds person, account, page | 256 / 233 ms |
| Gdańsk Regional State Fire Service HQ | none | 238 / 189 ms |
| Gdańsk Regional State Fire Service HQ | account | 260 / 237 ms |
| drone | none | 1.7 / 1.0 s |
| drone | kinds person, account, page | 8.3 s (timeout) / 3.0 s; then 1.0–1.4 s in three more runs |
| drone | country PL | 416 / 424 ms |
| drone | kinds person | 277 / 255 ms |
| any of 7 Polish words | kinds page, person; PL | 410 / 703 ms |
| hybrid (a stored vector) | none / PL / kinds person | 0.3–1.8 s |
| hybrid | kinds person + account | 8.4 s (timeout) / 7.2 s |

As the owner, after: 9–95 ms for every case above (one cold 3.8 s).

**Still slow, left open:** a meaning search narrowed to small kinds without a country or account (person + account) sorts about 16,000 vectors of 4 KB each; on a cold cache that reaches the 8 s limit. It only matters once Ollama runs again, and the app then falls back to keywords. Options for the owner: a partial HNSW index for chunks that are not pages (about 41,000), or `halfvec` storage to halve the reads. The first one-word page search after a quiet spell can also be slow (cold disk); the pool keeps it under the limit except for one cold run seen.

## 3. The turn continues

`scripts/dev/try-researcher.ts` with the owner's words, on the dev server (localhost:3000, new code loaded), as the DB-test approver:

```
→ load_skill {"name":"find-who-leads"}
→ search_accounts {"query":"Gdańsk Regional State Fire Service HQ"}            ← 1 account match.
→ search_database {"query":"Gdańsk Regional State Fire Service HQ","country":"PL","kinds":["person"],"k":10}
→ search_database {"query":"Gdańsk fire service drone programme officer","country":"PL","k":10}
→ get_account {"accountId":"8821cb74-9635-4312-ad8a-35ede10c5e55"}               ← The account.
← 10 matches (words only). No match has every word; these matches have some of the words. Meaning search is unavailable (…ECONNREFUSED 127.0.0.1:11434); keyword matches only.
I don't see a contact recorded for the Gdańsk HQ, and the contact search didn't identify anyone tied to it. The account has a Verified DJI Dock 3 fact, so a useful next step is to search for the person responsible for its drone group … Would you like me to run a Polish-language web search for the drone group's coordinator or leader?
```

No error; the agent read the account and proposed the next step (a radar search, which waits for Approve). The any-word hits for kind person were people elsewhere matching "fire" or "service": the note tells the model they are partial, and it said none were tied to the account. The account has no contact on record (`get_contacts`: 0).

## 4. Apollo (not built; the owner decides)

The Researcher has no Apollo tool, by design: decision 22 limits its outside reach to the radar's own sources (Google News, Firecrawl, TED, our saved sources). So for "find a contact" it can only search our data and propose a radar search for public pages. An Apollo people search tool would take:

- **Owner decision first:** reopen decision 22's "outside reach is only the radar's sources" for this one tool.
- **Approval per call:** a tool in `rules/approval-policy.ts` that always waits for Approve, never covered by "Auto-approve radar searches" (it costs credits and reaches a third-party people database). The card shows the account, the titles searched and the expected credit cost; the result shows credits used and the balance.
- **Credits shown and capped:** search is free in Apollo; enrichment costs credits. A per-turn and monthly credit cap like the AI budgets (`ai_budget`), refusing above it.
- **Names and titles only:** no emails, phones or personal details unless the owner allows emails (NFR-4). Titles from the buying-process roles per country (`docs/research/<cc>/buying-process.md`), not a broad pull (owner, 3 Nov 2026: "not everyone is relevant").
- **Saved as a source, never as records:** the results land as one pasted-text `source_item` (capture kind pasted, origin Apollo, the search date) with each name marked as a person mention, as `scripts/research/load-apollo-people.mts` does; a person is created only through `create_person` from that mention by a person (or Match review), the job **not verified** until a public page confirms it. The Apollo memory says tier Weak; since 19 Nov 2026 nothing is Weak by default, so the owner sets the tier (Weak or Strong) for Apollo.
- **Known pitfalls** to handle: generic employers ("Belgische politie") hide local zones; Norwegian fire chiefs sit under the *kommune*; particles dropped, names reversed or cut; old chiefs still listed: match against existing people (`merge_person`) before trusting a row.
- **CRM rule unchanged:** Apollo is not our CRM, but nothing from Argus or FlytForce goes into the call.

## Files

- `src/modules/search/rules/vocab.ts` (+ test): `toSearchKind`, `normalizeSearchKinds`, `anyWordQuery`, `rankPool`.
- `src/modules/search/server/search.ts` (+ new `search.test.ts`): timeout and any-word fallbacks, `SEARCH_TOO_SLOW`, `rank_pool`.
- `src/modules/search/server/embed.ts`: `embedTexts(…, { maxRetries, timeoutMs })`.
- `src/modules/researcher/rules/tool-inputs.ts` (+ test), `server/tools.ts` (+ tests in `tools.test.ts`), `server/app-reads.ts`, `server/agent.ts`.
- `src/modules/extraction/prompts/chat/v5.md`.
- `supabase/migrations/20261120140000_s_local_98_search_chunks_speed.sql`, `20261120141000_s_local_98b_search_chunks_definer.sql`, `20261120155000_s_local_98c_search_rank_pool.sql`.
- `docs/schema-changes.md` (S-local-98), `src/modules/search/CLAUDE.md`, `src/modules/researcher/CLAUDE.md`.

## Checks

- `npx vitest run src/modules/researcher src/modules/search`: 11 files, 216 tests pass.
- `RUN_DB_TESTS=1 npx vitest run tests/db/s-local-50-search-skills.test.ts`: 4 pass.
- `npx tsc --noEmit`: clean. `npx eslint` on the touched files: clean.
- `npm run db:types` not needed (same function signature).
