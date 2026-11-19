# Module: search

**Purpose:** the Researcher's RAG index (owner decision 22, 12 Nov 2026): everything the database knows as text chunks with a full-text vector and a local embedding, and hybrid search over them. Derived data only: a chunk is never a fact or proof.

**Tables owned (S-local-50):** `search_chunk`, `search_index_state`; RPCs `search_chunk_replace`, `search_chunk_replace_many`, `search_chunk_set_embeddings`, `search_index_set_cursor` (service role), `search_chunks` (runs as the caller); job switch `search_index`; `rule_version 'search'`.

**Allowed imports:** `@/shared/*`; `@/modules/extraction/server` (`readSnapshot`). Others import `@/modules/search` (pure rules) or `@/modules/search/server` (indexer, search).

**Files**
- `rules/vocab.ts`: `SEARCH_KINDS` (= the DB CHECK), `entityPath` (the screen for each kind), `searchParamsSchema` / `parseSearchParams` (defaults = Supabase hybrid search: rrfK 50, weights 1/1). `rules/chunk-text.ts`: `chunkText` (windows with overlap, cut at a paragraph or sentence end) and one text builder per kind in the app's words (`accountText`, `claimText`, `personText`, `eventText`, `tenderText`, `countryFactText`, `suggestionText`). Pure, tested.
- `server/embed.ts`: `embedConfig` (`EMBED_BASE_URL`, `EMBED_MODEL`, optional `EMBED_API_KEY`), `embedTexts` (AI SDK `embedMany`, batches of 32, checks 1024 dimensions). Local Ollama by default; a local address is allowed in production because it is our own model.
- `server/indexer.ts`: `runSearchIndex({ kinds, country, full, maxBatches, log })`: `job_begin('search_index')`, per kind a loader (keyset on time + id from the kind's cursor, batches of 100), one hash per entity (unchanged entities are skipped), one embed call per batch (on failure chunks are stored without vectors), `search_chunk_replace_many` per 25 entities, cursor saved per batch (not on a one-country run). Pages: snapshots read 10 at a time; CRM pages (`capture_kind 'crm'`) are excluded; the account comes from the page's matched names, else its AI suggestions. Claims: rejected ones are removed; suggestions: only open ones are kept. `embedPending` fills vectors later.
- `server/search.ts`: `searchDatabase(db, query, filters, k)` (embeds the query; falls back to keywords with a note), `getChunk`, `indexStats`, `snippetFor`.

**Run:** `npm run index` (incremental), `-- --kind page,claim`, `-- --country BE`, `-- --full`, `-- --batches 1`, `-- --embed-pending`, `-- --stats`; the radar worker's `indexing` lane runs it every 10 minutes. Setup: `brew install ollama`, `ollama serve`, `ollama pull bge-m3`, then `EMBED_BASE_URL=http://127.0.0.1:11434/v1` and `EMBED_MODEL=bge-m3` in `.env.local`.

**Measured (12 Nov 2026, M-series laptop, dev DB):** about 30 s per 100 pages (read 11 s, embed 11–19 s, save 5–8 s); a batch of 32 page-sized chunks embeds in about 2 s; 256 accounts in about 17 s.

**Never:** a chunk proves nothing; Pending review stays labelled; CRM pages are never indexed; vectors from two models are never mixed (re-index with `--full` after a model change).

**Verify:** `npx vitest run src/modules/search`; `RUN_DB_TESTS=1 npx vitest run tests/db/s-local-50-search-skills.test.ts`; `npm run index -- --stats`.
- **Default kinds (owner, 18 Nov 2026):** a run with no `kinds` covers `DEFAULT_INDEX_KINDS` (every kind but `page`); saved pages are indexed only when named (`npm run index -- --kind page`). Page chunks already stored stay searchable.

- **S-local-82 (19 Nov 2026):** CRM items of every kind (`crm`, `crm_call`, `crm_note`) are never indexed: pages are filtered by kind, a fact's quotes from them are left out, suggestions read from them are not indexed (`crmItemIds`). The Researcher's `get_page` / `read_saved` and its page context refuse CRM records.

- **Remediation plan Phase 7 (19 Nov 2026):** `isSearchableClaim` / `isSearchableSuggestion` (`rules/vocab.ts`, tested): a claim with status `archived` (merged, undone by Auto-accept Undo, set aside) leaves the index; a suggestion stays only while `proposed`. Before, the drop test looked for `rejected|retracted|merged`, statuses a claim never takes. A `--full` run of `claim` or `suggestion` ends with `pruneStale` (chunks whose row is gone or no longer searchable). Kundlis are indexed through `stripCrmLines` (extraction), so a Kundli's CRM section and lines never reach the index. Allowed import added: `@/modules/extraction` (client-safe rules).
