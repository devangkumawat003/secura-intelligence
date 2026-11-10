# Module: evidence

**Purpose:** the evidence layer's front door. Sources, the immutable `source_item` snapshots every route lands in, origin links between copies, mentions (names as written) and the resolve queue that matches them to records (PRD 10.4, 10.5).

**FR / rules:** FR-SRC-1 to FR-SRC-9, FR-SRC-13 (collectors FR-SRC-10 to 12 live in `collectors/`), 9.1 origin definition, 9.4 URL normalisation and content hash, G.4 "origins always point to the root", "a fetched page is never changed".

**Tables owned:** `source`, `source_item`, `mention`, resolve queue (P3+).
**Rules (pure, P2):** `normalizeUrl` (`rules/url.ts`), `cleanText` / `contentHash` (`rules/content-hash.ts`), `originOf` / `rootOrigin` / `validateOriginLink` (`rules/origin.ts`).

**Allowed imports:** `@/shared/*` and other modules' `index.ts` (e.g. `@/modules/claims`), plus `@/modules/people/server` (`refreshEmploymentLevels` after a person is added in Match names), `@/modules/extraction` (`ReadWithAiButton` in the page masthead, P10a) and `@/modules/collectors` (`CollectedLine`, `TriageButtons` on the To do read-pages card, P9b). Use relative imports inside this module. Others import `@/modules/evidence` (client-safe rules) or `@/modules/evidence/server` (queries, actions, page panels).

**Rules:**
- `source_item` is insert-only. Natural key = (`normalizeUrl(url)`, `contentHash(cleaned main text)`). Same key → return the existing item; same URL, new hash → new item with `supersedes_item_id`.
- The hash is taken from cleaned main text, never raw HTML (FR-SRC-13). HTML → main text is the collector's job (P4); `cleanText` only levels whitespace and Unicode form.
- `origin_item_id` points to the **root** original, never to a copy, with a `derivation` (copy, translation, summary). `validateOriginLink` and the SQL trigger must agree (parity test in P3).
- An AI copy suggestion stays a proposal until the owner confirms it (FR-SIG-11, S-1); only then does it count for 9.1.
- Mentions before records: nothing here writes `account`, `person` or `event_edition` (FR-SRC-9).
- Changing the tracking-param list or the cleaning steps changes keys and hashes: treat it as a rule change and note it.

**Verify:** `npx vitest run src/modules/evidence`, then (P3+) paste the same URL twice with `?utm_source=x` → one source item.

## P4 resolve (`/resolve`, PRD 6.6 steps 3–5)
- Code: `server/resolve/` (queries, `"use server"` actions, pure `context.ts` + test), `ui/resolve/`, barrel `public-resolve.ts`. Generic `@/shared/ui/confirm-with-reason-modal.tsx`.
- Queue = `v_resolve_queue`, oldest first, 25 per page, grouped by source page; top-3 candidates per mention from `top_account_matches` / `top_person_matches` (boosted by the one organisation linked on the same page) / `top_event_matches` (year from context or the text). Below 0.4 is not suggested; `SUGGEST_MIN` / `STRONG_MATCH` mirror the SQL.
- Records are created only through the RPCs from the mention: `link_mention`, `dismiss_mention` (audited reason), `create_account` (+ `set_dfr_profile`), `create_person` (+ `add_employment`), `create_event_series` + `create_edition` (an existing edition for the year is linked instead). Creating while a candidate scores > 0.6 asks for a reason (confirm-with-reason modal; server hint `strong_match` also triggers it).

## P4 pages (`/review`, `/pages/[id]`, PRD 6.6 steps 1–2, FR-AIC-1 manual twin)
- Code: `server/pages/` (`fetch-page.ts` server-only fetch, pure `extract.ts` + `ip-ranges.ts` with tests, `queries.ts`, `"use server"` `actions.ts`, plain `types.ts`), `ui/pages/` (pure `segments.ts` + test), barrel `public-pages.ts`. Generic `@/shared/ui/text-selection-toolbar.tsx`.
- **Fetch (SSRF-safe):** http/https only, ports 80/443/8080/8443, no credentials; every DNS answer checked against loopback/private/link-local (metadata)/CGNAT/ULA/multicast/documentation ranges, both before connecting and inside the socket `lookup` (DNS rebinding); redirects by hand (max 5, each hop re-checked); 15 s deadline; 5 MB cap; text/html + text/plain only (PDF → clear "later" error); UA `SecuraIntelligence/0.1 (manual research)`. Live checks: `RUN_NET_TESTS=1 npx vitest run src/modules/evidence/server/pages`.
- **Clean:** linkedom + Readability main text, block elements → blank lines, then `cleanText`. Metadata: og:title/title, og:site_name → host, article:published_time/meta date/time[datetime], html lang. Stored `url` = final URL after redirects; key = `normalizeUrl(final)` + `contentHash(text)`. Changing `extract.ts` changes hashes: treat as a rule change.
- **Save:** snapshot uploaded with the user client to `snapshots/items/<content_hash>.txt` ("already exists" = same content, fine), then `add_source_item`. `created=false` → "Already saved — opened the existing page". The client navigates to `/pages/<id>?saved=new|existing`.
- **Viewer:** snapshot downloaded with the user client and re-hashed (mismatch → notice). Rendered as paragraphs of spans carrying `data-start` offsets, so a DOM selection maps to exact snapshot offsets; mentions are located with `checkQuote` (raw text + prefix/suffix) and highlighted by kind (organisation = information, person = lime, event = cloud; solid underline = linked/auto-linked/created, dashed = review/new, struck = dismissed).
- **Mark a mention:** select text (mouse, or Shift+arrows then release Shift) → toolbar: Organisation / Person / Event + optional context (country ISO-2 / work email / year) → `add_mention` with ~30-char prefix/suffix from the snapshot. Result inline: "Linked to …" / "Sent to Resolve (score 0.52)" / "New … — resolve it".
- **Mark as copy:** search saved pages (title/URL ilike, ≤ 20, excludes self) → derivation → `set_item_origin`; `validateOriginLink` gives instant feedback, trigger errors (copy of a copy, root with copies) are shown as returned. A page that others copy can't itself be marked. "Clear origin" passes null.
- **Unread:** `/review` tab from `v_unread_pages`, newest first, 100 per page (`?page=`). AI proposals tab is an empty state until P10.

## P5b (30 Oct 2026): flow simplified — this supersedes the P4/P5 UI notes above
- The `/review`, `/resolve` and `/signals` screens are gone from the menu and redirect into **To do** (`/todo`, module `todo`). This module now renders its part of To do through `ui/todo/sections.tsx` (① Read new pages / ② Match names for evidence; ③ Check facts for claims), exported from the `/server` entry.
- All screen words come from `src/shared/ui/words.ts` and `factSentence` / `proofExplanation` (`@/modules/claims`): fact, proof, name, match, follow-up; Proven / Probably true / Not proven yet / Sources disagree. No rule numbers, FR ids, phase names, hashes or raw scores on screen; technical words only under a collapsed "Technical details".
- Selecting text asks "What is this?" (organisation / person / event / **a fact**); the guided fact form offers an existing same fact first ("Add this as proof"). Saving a page asks "Who published this?" (`PUBLISHER_CHOICES`). After every action call `requestNavCountsRefresh()`.

## P6a+ (30 Oct 2026): sources that are not web pages (S-local-11)
- `source_item.capture_kind`: web | pasted_text | file | team_note. Non-web items use `secura://<kind>/<content_hash>` as url and normalized_url (`rules/capture.ts`: `internalSourceAddress`, `mentionContext`), so the natural key and dedupe still work. Team notes are forced Weak, not primary, signed with `written_by` (DB).
- `server/pages/save-web.ts` (`saveWebSource`) and `server/capture/sources.ts` (`saveTextSource`) are the two save paths; `savePage` (To do › Add a page) uses both ("What are you adding?" web / pasted text / team note).
- `server/capture/event.ts` (`addEventFromSource`): quote-check the event name in the saved text → `add_mention` (event) → auto-link, or link to a strong same-year match, or `create_event_series` + `create_edition` from the mention. Exported via `public-capture.ts` for the events module.
- The viewer and evidence cards show "Pasted text · from …", "Our team's note · written by …" instead of a link (`internalSourceLabel` in `words.ts`).

## P6a+ files (30 Oct 2026): "A file" as a fourth way in (no AI yet)
- `server/capture/file.ts` › `saveFileSource({ file, capturedFrom, tier, isPrimaryPublisher, title? })` (server-only, exported via `public-capture.ts`). Size ≤ 15 MB; type from the first bytes (`rules/file-text.ts` › `detectFileType`: %PDF, zip with `word/document.xml` = DOCX, PNG, JPEG, UTF-8 text), never the name alone.
- Original kept with the user's client at `snapshots/files/<sha256 of bytes>.<ext>` ("already exists" is fine), text pulled out (unpdf for PDF, mammoth raw text for DOCX, text as is), tidied (`tidyExtractedText`: joined hyphenated line breaks, page-number lines dropped), then `saveTextSource({ kind: "file", file: { path, type } })`. Title defaults to the file name.
- Images and PDFs with no text (scans) are **not saved**: "This file has no readable text (it may be a scan or a photo). Paste the text instead, or wait for AI reading (coming next)." AI reading is a later step.
- To do › Add a page: fourth choice "A file" (Blade `FileUpload`, controlled; the form action injects the File into FormData) → `savePage` › `saveFileFromForm`. Upload limits: `next.config.ts` sets `serverActions.bodySizeLimit` and `proxyClientMaxBodySize` to 16 MB.
- Not done: a "Download the original" link on the page view (`ui/pages/page-view.tsx`).

## P6b (30 Oct 2026): blocking placements (owner decision 6; module `blocking`)
- Match names card (`ui/resolve/match-cards.tsx`): "Never show this name again" (dismiss_mention, then `blockAction` name spelling, strength never, reason not_relevant) and More › "Block this name" (soft). Done-in-place with `BLOCK_DONE_WORDS`.
- Add a name (`server/pages/actions.ts` › `addMention`): when `add_mention` returns `dismissed` it was blocked; `mention.blocked_by_id` → `getBlockById` → "This name is blocked (Never). It was not added to Match names." / "This name is blocked. It waits in To do › Came back." The page view shows it as a notice.
- Saving a web page (`server/pages/save-web.ts`): hint `website_never` → "This website is set to Never. Unblock it on the Blocked page to save pages from it."
- Saved page masthead (`ui/pages/page-view.tsx`): `BlockButton` for the website (web pages only; it looks its own state up).

**P9a:** `addMention` (and `AddMentionInput`) is exported from `@/modules/evidence/server` for the research import, which marks an agency's or person's name on a page it just saved. Same RPC, same checks as the page viewer.

**P9b (feeds):** `saveWebSource` takes an optional `db` (a feed passes the service-role client; same RPC, same checks); `saveRenderedWebSource` stores a page whose text came from an API record (a TED notice) at its public address. Both exported from `@/modules/evidence/server`. `rules/readability.ts` (`readability`: too short, or a cookie / JavaScript / paywall marker on a short page → "may not have saved properly"). `v_unread_pages` carries the collected columns (feed, agency hint, word sort, judge hint, readable) and hides noise and decided pages; `listHiddenPages` reads `v_hidden_pages`. `UnreadPageRow.collected` is null for a page a person added.

**P10c (1 Nov 2026):**
- **Parked suggestions (S-local-16):** `research_answer.mention_id`. `link_mention` / `create_account` re-point them; `dismiss_mention` rejects them; `adopt_pending_mentions` makes the same spelling on other pages follow. `server/resolve/actions.ts` › `createAccountsFromPendingNamesAction` (RPC `create_accounts_from_mentions`, strong matches come back `needs_review`) and `dismissPendingNameAction`. `ui/todo/match-review-strip.tsx` (`MatchReviewStrip`, `PendingName`) is the Inbox strip, exported from the server barrel (its actions stay relative, never through `index.ts`).
- **Live highlight (R1):** `server/pages/suggestions.ts` › `getPageAi` (every suggestion for a page with located offsets, the reader run's refused rows, the "Processed by AI on …" line) and `resolveFocus` (`?answer=` / `?evidence=` / `?s=&e=` → the words). `SavedPagePanel` takes `searchParams`; `PageWorkspaceWithAi` (`ui/pages/ai-suggestions-aside.tsx`) wraps the workspace with the **AI suggestions** card (`ai-suggestions-card.tsx`: status, verification, Show in text, failed validation) and merges the link focus with "Show in text". The viewer (`page-view.tsx`): `QuoteHighlight.stance` gains `suggestion` (a tint), `focus` prop → outlined and scrolled into view, `data-quotes` / `data-focus` on spans; the masthead shows the accounts the page is about and the AI line.
- Proof links everywhere carry `?evidence=<claim_evidence id>` (fact page, account Facts card); review group links carry `?answer=<id>`; accepting a suggestion stores the quote's prefix/suffix from the snapshot.

**P10d (1 Nov 2026):** `getPageTranslation` (`server/pages/suggestions.ts`) and `ui/pages/translation-card.tsx` (In English, folded after 600 characters) in the page aside, and "Translate to English" on the masthead, for pages not in English; the AI card shows "In English" under the words. `PageSuggestion.wordsEnglish`. The Match review strip only adds names with a public-safety type ("Add all shown" / "Approve selected" skip the rest; a row without a type gets a type picker). `getPageAi`, `getPageTranslation`, `createAccountsFromPendingNamesAction`, `dismissPendingNameAction`, `linkMentionAction` are exported from the server entry for the Researcher. Name blocks from Match names carry the mention's country.

**1 Nov 2026:** `linkPendingNameAction({ mentionIds, accountId })` (`server/resolve/actions.ts`, server entry): a person links every mention of one pending name to an account; each `link_mention` moves that mention's parked suggestions, the first adds the spelling as an `as_written` alias. Used by the account page's Research card.
