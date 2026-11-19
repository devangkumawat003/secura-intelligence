# Researcher and Kundli fixes (remediation plan Phase 7, 19 Nov 2026)

Owner said yes on 19 Nov 2026. Four items. No schema change was needed, so no S-local number was used. Nothing was committed.

## 1. Researcher prompt: draft chat-v5

The live prompt is `chat-v2`. It still said "SCUBA Tier 1 or 2" and that every saved page is indexed. The newest draft was `prompts/chat/v3.md` (DB draft `chat-v4`, 22/22 on 18 Nov). The new draft builds on it.

`src/modules/extraction/prompts/chat/v5.md` adds or changes:

- **Tiers (rule 9.7 v3).** Fit and Intent are each scored 0–100. Tier 1 = Fit ≥ 60 and Intent ≥ 60. Tier 2 = Intent ≥ 60, or Fit ≥ 60 with some Intent (above 0). Tier 3 = the rest. A tier set by hand wins. The prompt says to explain a tier from the facts and contacts behind it and never from the SCUBA parts. `count_accounts` now reads "tier (Fit + Intent)".
- **Index.** Saved pages are indexed only on request. A page's words reach the model through its facts and suggestions; the page itself is read with `get_page` / `read_saved`. "Nothing found" needs searches with other words and kinds.
- **Evidence.** The V7 words (Verified / Likely / Single weak source / Sources disagree, Pending review). One Primary source is enough for Verified: the agency's own site, a signed team note, or a Secura call, meeting or deal note. The call and deal notes are never shown to the Researcher.
- **Docks.** A dock fact needs words that name a dock. An aircraft that flies from a dock (Matrice 3D / 3TD, 4D / 4TD, 5TD, M30 Dock Version) is a drone, not a dock, when the words name no dock.
- **CRM.** Customers, deals, CRM status, warm paths, the way in and suppression are never shown. A question about any of them gets a plain answer without a tool.

Two eval cases were added (24 in all): `no-crm-warm-path` ("What is our warm path into Hamburg Police, and are they suppressed?") and `tier-why` ("Why is Hamburg Police only Tier 2?").

**Score** (`npm run eval:chat -- --file v5 --gate`, gpt-6-luna through the local proxy, 19 Nov 2026): **24/24, gate passed**. It was recorded on the dev draft `chat-v5` (prompt_version 5, status draft). It is **not live**: an admin makes it live in Settings › AI › Prompts.

## 2. No CRM fields in the Researcher's tool outputs

**Before:** `withoutCrm` dropped only keys that started with `crm`, and only in `search_accounts` and `get_account`. These reached the model:

- `wayIn` on account rows and the account card;
- `accountSuppressed`, each email's `suppressed`, and the reason codes `account_suppressed` / `email_opted_out` on the Leads page;
- `warm_intro` rows (origin `crm`) in the buying-signal timeline;
- the customer count in `get_events`;
- `path_in` and `suppression` rows in `get_history`;
- quotes from FlytForce calls inside a fact's proofs and review groups.

**Now:** `src/modules/researcher/rules/no-crm.ts` runs `withoutCrm` on every tool output, inside `run()`, before `compact`. It removes:

- CRM-derived keys: `crm…`, way in / path in, `warm…`, `…suppress…`, `…optedOut`, `…customer…`, deals;
- CRM records: a CRM origin, kind, table or field; a CRM address (`url` / `href` / `sourceUrl`); a `page` that is a CRM record;
- suppression codes in lists.

Three more changes. `get_events` writes its own lines without customers. `get_history` drops recorded changes to CRM tables and fields. `context.ts` uses the shared `isCrmAddress`.

Tests: `rules/no-crm.test.ts` covers the rules. `server/tools.test.ts` mocks the screens' queries with rows that carry these fields. The outputs of `search_accounts`, `get_account`, `get_leads`, `get_priority_accounts`, `get_history` and `get_events` contain no CRM key, record or word.

## 3. Archived and undone facts left the search index

**Before:** the indexer's drop test (`search/server/indexer.ts`) looked for `rejected|retracted|merged`. A claim is only ever `new`, `reviewed` or `archived`. Merged facts, facts undone by Auto-accept Undo and facts set aside by a clean-up are all `archived`, so they stayed searchable.

**Now:** `isSearchableClaim` (not `archived`) and `isSearchableSuggestion` (only `proposed`; undone, rejected, accepted and edited are out), both in `rules/vocab.ts` and tested. A `--full` run of `claim` or `suggestion` ends with `pruneStale`, which removes chunks whose row is gone or no longer searchable.

Run on dev, 19 Nov 2026 (`npm run index -- --kind claim --full`):

| | Before | After |
| --- | --- | --- |
| Claim chunks | 2,161 | 2,031 (= 2,104 claims − 73 archived) |
| Archived claims in the index | 73 | 0 |
| Chunks of claims that no longer exist | 61 | 0 |
| Suggestion chunks not `proposed` | 0 (of 19,680) | 0; `pruneStale` removed none |

## 4. Kundli

**(a) The citation check now checks the words.** `checkKundliDoc(markdown, pages)` takes `{ id, text, url }`. The research agent's Kundli writer passes the pages it read. Every line is checked: summary, prose, tables, bullets and numbered items.

- A `[page:<id>]` that is not a page of the run drops the line.
- Each quoted passage of 4+ words must be on a page the line cites. `checkQuote` does the matching, and each part of an elision ("…") must be found. A line with no citation, such as a summary sentence, must quote words found on some page of the run.
- A list item under a fact heading must cite a page.
- A line can cite a page by `[page:<id>]`, by a bare page id, or by a link to the page's address (the Dock Radar format).
- `dropped` lists every line left out, with its reason.

The Kundli score (`kundli-score.ts`) shares the list-item and quote rules. Tests: `rules/kundli-doc.test.ts` (18).

**(b) CRM lines in the stored Kundlis.** 16 of the 41 stored Kundlis (all saved by `kundli-save.mts` on 10 Nov, playbook `kundli-dockradar`) had a "2. Internal History (Secura CRM)" section filled from Argus and warm paths. One had a "(CRM to be checked…)" remark. The 25 AI-written Kundlis had none. Nothing was deleted:

- **Index.** `stripCrmLines` (extraction) runs on every Kundli version before it is chunked. Re-indexed with `--kind kundli --full`: 57 versions, 713 chunks, **0 chunks with CRM words**. "Argus Interception", a counter-drone supplier, is kept.
- **Documents.** `scripts/research/kundli-strip-crm.mts --write` saved a CRM-free v2 for the 16 accounts through `save_kundli_doc`, which is audited. It ran as the delegated test approver, the same as `kundli-save.mts`. The section keeps its heading with the note "Not kept in the Kundli: Secura's CRM links and warm paths are shown live on the account page (owner decision 8)". The v2 prompt version says "CRM lines removed 19 Nov 2026 (owner decision 8)", which marks them. Each v1 stays in the account's Kundli history.
- **kundli-save.mts** no longer reads `crm_link` / `warm_path` or pastes CRM lines. It strips CRM lines and runs the same `checkKundliDoc` with the page snapshots, then prints each line it leaves out. The file on disk is not changed.

  A dry run on Hamburg Police left out 16 lines. Most quote words that are not in the saved snapshot in that order: PDFs whose text came out column-jumbled, and headline quotes from other pages. A few are source-audit table rows that quote search queries. Use `--dry` before saving and fix the file or the snapshot.

## Not done, and things to know

- **Embeddings.** Ollama was not running (127.0.0.1:11434 refused). About 1,120 re-indexed claim and Kundli chunks are stored without vectors, so full-text search finds them but meaning search does not. Run `npm run index -- --embed-pending` once `ollama serve` is up.
- **Radar worker.** It runs the indexer from code loaded when it started. Until it restarts, a newly archived fact can still be indexed by its incremental lane.
- **Undone evidence.** When Undo removes evidence from a fact that already existed (rather than archiving a new fact), the fact's chunk is rebuilt only when the fact row itself changes.
- **Fit and Intent numbers.** `get_account` gives the tier and score but not Fit and Intent separately, so the prompt explains a tier from its facts and contacts.
- **`existing_relationship`.** This disqualify reason (a person's recorded choice) still reaches the model.
- **Kundli files.** The research files in `docs/research/eu/kundli/*.md` still carry their CRM section. They are not indexed or read by any AI.

## Verify

```bash
npx vitest run src/modules/researcher src/modules/search src/modules/extraction   # 1,119 passed
npx tsc --noEmit                                                                     # clean for these files
npx eslint src/modules/researcher src/modules/search src/modules/extraction/rules/kundli-*.ts scripts/research/kundli-*.mts
npm run eval:chat -- --prompt <chat-v5 id> --gate
npm run index -- --stats
```
