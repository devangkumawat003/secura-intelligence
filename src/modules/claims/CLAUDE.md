# Module: claims

**Purpose:** what we believe is true and why. Claims, their quoted evidence, computed confidence, the DFR stage ladder, claim keys and the signal queue.

**FR / rules:** FR-SIG-1..7, FR-SIG-12 (claim value schemas, P5), rules 9.1–9.5, 10.5 (evidence layer).

**Tables owned:** `claim`, `claim_evidence`. **Views:** `v_signal_queue`. **DB functions (P3):** `recompute_confidence()`, `add_evidence()`.

**Allowed imports:** `@/shared/*`, `@/modules/evidence` (index; origins of source items). Other modules use `@/modules/claims` (`index.ts`): vocab, `computeConfidence`, `currentStage`, `claimKey`, `isStaleStage`, `tierRank`.

**Rules:**
- Closed vocabularies live in `rules/vocab.ts`. DB CHECK lists must match them.
- `claim.confidence` is written only by the recompute function. Overrides are stored separately and shown as manual.
- An origin counts once, at its best item's tier. Contradiction wins only from an equal or higher tier; lower is `disputed`.
- Stage v2 (S-local-45, 11 Nov 2026): the stage only goes up = highest Verified stage after the newest dated Ended; order key = stated date, else publish date (an undated Ended is held, `heldEndedIds`); a lower fact in a later month after live = Expansion. `dockStage` = the rule over `value.scope = "dock"` facts. Scope from the quote: `rules/stage-scope.ts` (`stageScopeFromWords`, `withStageScope`; dock words in `@/shared/dock-words`), set on create / added proof (`set_stage_scope`, code never overrides a person). SQL parity: `v_dfr_account_profile`, `tests/db/s-local-45-stage-v2.test.ts`.
- Thresholds are parameters (`DEFAULT_*_PARAMS`), later read from `rule_version.params`. Never hard-code them in callers.
- Any change to `computeConfidence` needs the SQL parity test updated (P3).

**Verify:** `npx vitest run src/modules/claims`.

## P5 claim page & signals

- **Read side** (`server/read/`, exported via `public-read.ts`): `getClaimPage` (claim, evidence + source items, copy roots, `rule_version`, same-`claim_key` duplicates, team, viewer role), `listSignals` / `parseSignalParams` (`v_signal_queue`, oldest first, ≤ 100 per page, filters type / confidence / unassigned / disputed). Server actions in `server/read/actions.ts`: `removeEvidenceAction` (`remove_evidence`), `setConfidenceOverrideAction` (`set_confidence_override`, null clears; 42501 → "only an approver or admin"), `updateTriageAction` / `assignToMeAction` (`update_claim_triage`; assign keeps next action, due date and status), `mergeClaimAction` (`merge_claim`, never automatic). Also imports `@/modules/admin/server` (`listAppUsers`, `getCurrentAppUser`) for owner names and the override role check.
- **"Why this confidence"** re-runs `computeConfidence` on the shown evidence with `strongOriginsToConfirm` from the claim's `rule_version.params`; a mismatch with the stored label is flagged, never written.
- **UI:** `ui/claim/*` (`/claims/[id]`: masthead, Why, Evidence two columns + SourcesDisagree, Triage, Override, Possible duplicates), `ui/signals/*` (`/signals`). Menu badges come from `nav_counts()` via `src/shared/nav-counts.ts`.
- **Queue semantics:** `v_signal_queue` keeps a claim while `status = 'new'` OR it has no owner, so "Assign to me" alone does not remove it; marking it Reviewed (triage) does.

## P5 quote → claim

- **Write side** (`server/write/`, exported via `public-write.ts`): `"use server"` `actions.ts` — `createClaimFromQuote` (Zod → `availableFrom: "P5"` only → `validateClaimDraft`, all problems returned per field → same-`claim_key` suggestion via `claimKey` (9.4; returns `kind: "duplicate"`, the person picks "add my quote to it" or "create anyway" = `allowDuplicate`) → `create_claim` → `add_evidence` supports/manual → reads back `confidence`/override/`disputed`). If `add_evidence` fails after the claim exists, the empty claim is archived via `update_claim_triage` and the reply says so (or that archiving failed too). `addQuoteToClaim` (stance supports/contradicts, refuses archived claims). `searchQuoteSubjects` / `searchQuoteClaims` (≤ 20). DB errors in plain words (`errors.ts`: 42501, 23505 "already on that claim", …). `queries.ts`: `getPageQuoteContext` (accounts/people from this page's linked/created/auto_linked mentions, their non-archived claims newest first, `claim_evidence` rows of this item located with `checkQuote` from `@/modules/extraction`), `evidenceHighlights`.
- **UI** (`ui/quote/`): `QuoteWorkbench` wraps the evidence module's `PageWorkspace` and adds "Use as quote" to its selection toolbar through `SelectionActionsProvider` (`@/shared/ui/text-selection-toolbar`); Modal with tabs New claim / Add to existing claim; live 9.3 stage-word alert; result shows `ConfidenceBadge` + link to `/claims/<id>`. `PageEvidenceCard` lists this page's evidence. Pure `form-model.ts` (value fields per type, `buildValue`, `normalizeEventDate` accepting YYYY / YYYY-MM, `describeClaim`) is unit-tested. Evidence quotes are underlined in the snapshot: lime solid = supports, red wavy = contradicts.

## P5b (30 Oct 2026): flow simplified — this supersedes the P4/P5 UI notes above
- The `/review`, `/resolve` and `/signals` screens are gone from the menu and redirect into **To do** (`/todo`, module `todo`). This module now renders its part of To do through `ui/todo/sections.tsx` (① Read new pages / ② Match names for evidence; ③ Check facts for claims), exported from the `/server` entry.
- All screen words come from `src/shared/ui/words.ts` and `factSentence` / `proofExplanation` (`@/modules/claims`): fact, proof, name, match, follow-up; Proven / Probably true / Not proven yet / Sources disagree. No rule numbers, FR ids, phase names, hashes or raw scores on screen; technical words only under a collapsed "Technical details".
- Selecting text asks "What is this?" (organisation / person / event / **a fact**); the guided fact form offers an existing same fact first ("Add this as proof"). Saving a page asks "Who published this?" (`PUBLISHER_CHOICES`). After every action call `requestNavCountsRefresh()`.

## P6b (30 Oct 2026)
- After a fact changes in a way that can move the agency's SCUBA score (new fact or proof, proof removed, status set by hand, set aside, combined), the action calls `rescoreAgencies(refreshScuba, …)` (`@/shared/rescore` + `@/modules/accounts/server`). Best effort: a failed re-check never fails the action.

## P6d (30 Oct 2026): dates true to the sources (S-local-12)
- **A fact has an event date only with the words that state it.** `claim.event_date` exists only with `date_quote` + `date_source_item_id` (a page that is proof for the fact) + `date_precision` (DB CHECK). Otherwise screens show when it was **seen**: `v_claim_dates.seen_date` = earliest supporting page's publish date, else the day it was saved. `known_date` = stated, else seen.
- **Words on screen:** always `factWhen` (`rules/fact-when.ts`, client-safe): "since 18 Jun 2026" (stage) / "on 18 Jun 2026", "in Jun 2026" (other facts), "seen in an article from 9 Feb 2026", "seen on a page saved 30 Oct 2026", "date not given". Never "since" from a publish date. Claims screens build `factSentence` with `eventDate: null` and print `when` on its own line (fact page masthead, signals rows, To do ③ cards via `CheckFactCard.when`). Queries read `v_claim_dates`.
- **Quote or nothing (30 Oct 2026, review H8):** `quoteOnPage` (`server/write/steps.ts`; pure `judgeQuote` + `steps.test.ts`) reads the page's saved text and checks the selection the browser sent with `checkQuote` before `add_evidence`. Used by `createClaimFromQuote` (problem on field `quote`) and `addQuoteToClaim`. An unreadable snapshot refuses, never passes. `createFactFromProof` (review Accept) does not call it yet (deferred until P9a import data exists).
- **Write path** (`server/write/steps.ts`): `create_claim` is NEVER given a date → `add_evidence` → `set_claim_date` (words + page + precision; `origin` manual|import|ai; a manual date is locked and automation gets `false`). `readDateFromWords` uses `parseStatedDate` from `@/modules/extraction` (the person may make it less exact than the words, never more or different); `wordsOnPage` checks the words with `checkQuote` against the highlighted proof or the page's saved text (Storage bucket `snapshots`, read directly to avoid a cycle with `@/modules/evidence/server`).
- **`createClaimFromQuote`**: input `date: { words, precision|null } | null` replaces `eventDate`/`datePrecision`. Same-fact suggestion: no stated date → an existing non-archived fact with same agency + kind (+ stage, + person); stated date → claim key (9.4). Problems on `dateWords`.
- **`createFactFromProof`** (`server/write/from-proof.ts`, `/server`): Zod → `validateClaimDraft` → no date: add the proof to an undated twin (`createdNew: false`; 23505 = already proof → ok) → else `create_claim` → `add_evidence` (`captured_via` `ai_extract` for origin ai, else `manual`; the column allows only those two) → archive on failure → `set_claim_date` when `date` is given (must satisfy `statedDateMatches`). With a stated date it always creates; the claim key then suggests "Combine" on the fact page. A failed date step returns `ok: true` with `warning`.
- **Fact form** (`ui/quote/date-choice.tsx`, `form-model.ts` `previewStatedDate` / `dateWordsIn` / `DATE_CHOICE_WORDS`): "When did this happen?" → **The page doesn't say** (default; "We'll show when it was seen: the page's date.") or **The page says when** (copy the page's words; one-click "Use … from the sentence you selected"; "How exact?" offers only same-or-coarser precisions). `validateClaimDraft` no longer requires a date for stage facts.
- **Fact page Edit** (`ui/claim/edit-fact.tsx`, `server/write/edit.ts` `editFactAction`): guided value fields, stage (refused when every supporting quote is future intent), date (same two choices + which proof page), required reason → `update_claim_fields` / `set_claim_date`. Locked fields show "Set by hand by X on date" from `audit_log` (`field` `fields` / `event_date`, `actor_source` ui). Proof lines use `PageTitleLink` (`@/shared/ui/page-title-link`).
- **DB test:** `RUN_DB_TESTS=1 npx vitest run tests/db/p6d-dates.test.ts`.

## Dock vendor (3 Nov 2026, S-local-26)
- `rules/dock-vendor.ts` (client-safe, tested): `DOCK_VENDOR_UNKNOWN` ("Unknown"), `isUnknownDockVendor`, `KNOWN_DOCK_VENDORS`, `vendorMentions(text)` (each vendor a page names with the sentence that names it). `factSentence` says "… has a dock (vendor unknown)." / "… has 4 docks at Affligem (vendor unknown).".
- `findUndatedTwins` for docks also matches the vendor (`sameDockVendor`, tested): a DJI dock fact never takes the proof of a dock with another or an unknown vendor.
- `addProofToFact({ claimId, proof, origin })` (`server/write/from-proof.ts`, `/server`): a second proof on a fact just created (same `add_evidence`; 23505 is fine).

## Owner decision 25 (17 Nov 2026)
- One future-intent list for the app: `DEFAULT_FUTURE_INTENT_PHRASES` (no bare "plans", "proposed", "plant", "compte"; adds nl, no/da/sv and German future markers). `stageWordingViolation` covers Expanded too; `stageForWords` re-tags Deployed / Expanded on future words as Intent (the review screen's `draftFromGroup` uses the same re-tag).
- `createFactFromProofWith`: a dated dock or stage proof joins `findDatedTwin` (same account, person, type, stage, stated month or year; docks: `sameDockVendor` + `sameDockSite`) instead of creating a twin (rule 9.4 v2). Backfill `scripts/dev/combine-twins.mts` (dry run by default).
