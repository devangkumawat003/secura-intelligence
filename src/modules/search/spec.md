# search — spec

Owner decision 22 (12 Nov 2026): the Researcher answers from the database. Schema S-local-50.

| Requirement | Where |
| --- | --- |
| Index every kind of record the Researcher may cite: saved pages, facts with quotes, accounts, contacts, events, tenders and waivers, country facts, Kundlis, open AI suggestions | `server/indexer.ts` loaders, `rules/chunk-text.ts` |
| CRM data never reaches the model (owner decisions 8, 12) | pages with `capture_kind 'crm'` are not indexed; the Researcher's account tools drop CRM fields |
| Meaning search across languages, locally | `server/embed.ts` (Ollama bge-m3, 1024 dims) |
| Keywords still work when the embedder is down | `search_chunks` full-text side; `searchDatabase` note |
| Hybrid ranking | `search_chunks` (reciprocal rank fusion; `rule_version 'search'`) |
| Writes only through RPCs; RLS on every table; anon reads nothing | migration `20261112160000…`; DB test |
| Incremental, idempotent, one run at a time | cursor per kind + content hash; `job_begin('search_index')` |
| Evidence words kept on every hit (Verified / Likely / Single weak source / Sources disagree / Pending review) | `status` column, `search_database` output |
