# extraction — spec (from PRD v0.3.1)

> **Role names:** where the PRD text below says "lead" as a *role* (e.g. "a lead or admin"), read **approver**. Renamed by owner decision, 29 Oct 2026.

## Claims and verification: AI rows (8.3)

| ID | Requirement |
| --- | --- |
| FR-SIG-6 | AI-extracted evidence is kept only if its quote appears in the source item's saved snapshot. Both sides are normalised first (Unicode NFKC, collapsed whitespace, straight quote marks, hyphenation joined). A quote that still does not match is rejected and logged with the run. Port the pattern of Voyager's `quoteInDoc` and `acceptFact`. [V1] [v0.3] |
| FR-SIG-8 | **Review queue.** [V1] [v0.3] Every AI proposal (mention, claim, evidence quote, copy link, kundali claim) waits in the Review queue, grouped by source page, with its quote highlighted in the saved text. The owner accepts, edits or rejects it. A rejection takes a reason code (wrong entity, not in text, overstated, outdated, irrelevant, duplicate). [S-8, S-9 pending] |
| FR-SIG-9 | **What AI may never do.** [V1] [v0.3] AI never sets or overrides confidence, never marks a copy link as final, never creates an account, person or edition, never changes champion status, brief status or lead status, and never sends anything. It writes proposals only. |
| FR-SIG-10 | **AI provenance.** [V1] [v0.3] Every AI proposal records the run, model and prompt version that produced it, so acceptance rates can be compared across prompts and models. [S-8 pending] |
| FR-SIG-11 | **Copy suggestions.** [V1] [v0.3] AI suggests when a page copies, translates or summarises an earlier page, naming the root. The owner confirms before the origin link counts for rule 9.1. [S-1 pending] |
| FR-SIG-12 | **Structured claim values.** [V1] [v0.3] Each claim type has a fixed set of fields for its `value` (for example `dock_deployment`: vendor, model, count, site). AI output that does not fit the claim type's fields is rejected before it reaches the queue. [S-7, S-12 pending] |

*Acceptance:* a claim cannot reach Confirmed without at least one evidence row that has a quote. An AI quote that is not in the saved page never reaches the Review queue. An AI proposal cannot change confidence until a person accepts it. [v0.3]

## AI control and alignment (8.11)

| ID | Requirement |
| --- | --- |
| FR-AIC-1 | **Manual parity.** Every step AI performs (find names, propose claims and quotes, suggest copies, suggest matches, draft kundali claims) has a manual way to do it on the same screen, producing the same rows. [V1] |
| FR-AIC-2 | **Works with AI off.** With every AI switch off, journeys 6.2 and 6.6 complete end to end: pages land, the owner marks names and quotes, claims get confidence, champions, leads and briefs are created. New pages wait in the Unread pages tab. [V1] |
| FR-AIC-3 | **One write path.** AI and people write through the same RPC functions and the same rules. Rows differ only in `captured_via` (manual or ai_extract) and their AI run reference. There is no write function that only AI can call. [V1] [S-8 pending] |
| FR-AIC-4 | **No auto-accept.** No setting, job or role makes an AI proposal count without a person's accept or edit. Bulk accept is allowed only as an explicit action on proposals the owner has on screen, and each accepted row records who accepted it. [V1] [S-9 pending] |
| FR-AIC-5 | **Off switches.** Three levels: all AI; each AI step (names, claims, copies, matches, kundali drafts); each source. Switching off stops new proposals; existing proposals stay reviewable. Changing a switch is audited. [V1] |
| FR-AIC-6 | **Visible origin.** Every claim, evidence row, mention and kundali claim shows whether a person or AI wrote it, and who accepted it. Every list can be filtered by origin. [V1] |
| FR-AIC-7 | **Test set.** About 50 saved pages from the dry run, each with the owner's correct answers (names, claims, stages, quotes), kept in the repo under `src/modules/extraction/evals/`. Every interesting rejection from the Review queue can be added as a new case. [V1] |
| FR-AIC-8 | **Go-live gate.** A new prompt version or model becomes live only if it scores at least as well as the live version on the test set (10.7). The check runs in the build pipeline; a change that scores lower cannot be merged as live. The model version is pinned, never "latest". [V1] |
| FR-AIC-9 | **One prompt, one job.** Each AI step has its own prompt with a version label (for example `names-v1`, `claims-v1`, `copies-v1`, `kundali-v1`). No prompt both judges relevance and extracts facts. [V1] |
| FR-AIC-10 | **Auto-pause.** A source or prompt version whose acceptance rate stays under the threshold for two weeks is paused automatically, with a Slack alert; the owner can resume it. [V1] [threshold PROPOSED 70%] |
| FR-AIC-11 | **Graceful failure.** If the model is down, slow or over budget, pages still land and move to Unread pages. No AI failure blocks a manual action. [V1] |

*Acceptance:* with all AI switched off, the owner takes one DJI partner case study from paste to a Ready brief. A prompt change that scores lower on the test set fails the build. No AI proposal changes a confidence, status or lead until a person accepts it.

## AI proposals (9.13)

| Rule | Detail |
| --- | --- |
| Proposals, not facts | Every AI output is a proposal until a person accepts or edits it. Rejected proposals are kept, with their reason, for the acceptance metrics |
| Quote or nothing | An AI claim or evidence row needs a quote that appears in the saved page after normalisation (FR-SIG-6). No quote, no proposal |
| Closed vocabularies | AI picks claim types, stages, roles and stances only from the lists in this PRD; a value outside the list is rejected before review |
| One page at a time | AI reads one saved page per call and proposes only what that page states. It never combines pages into a fact |
| Stage words | "Will", "plans to", "aims to" and their equivalents in other languages never produce Deployed (9.3); the prompt and the review screen both show this rule |
| Measured | Acceptance rate per source, claim type and prompt version, weekly (NFR-14). A prompt change is a new prompt version |
| Same path as people [v0.3.1] | AI writes through the same functions and rules as a person (FR-AIC-3). A rule that applies to people applies to AI |
| No auto-accept [v0.3.1] | AI output never counts without a person's accept or edit (FR-AIC-4) |
| Gated changes [v0.3.1] | A new prompt or model goes live only through the test-set gate (FR-AIC-8) |

## Quote check (20.3, G.4)

> [v0.3] "Read PRD sections 9.13 and FR-SIG-6. Implement `src/modules/extraction/rules/quoteCheck.ts`: given a saved page's text and a proposed quote with prefix and suffix, normalise both (NFKC, collapsed whitespace, straight quotes, joined hyphenation) and return found or not found with the match position. Port the idea of Voyager's `quoteInDoc`. Write table-driven tests with real cases: line breaks inside a quote, smart quotes, a Portuguese quote with accents, and a paraphrase that must fail."

| Rule | How |
| --- | --- |
| AI-extracted quotes exist in the page | `add_evidence()` RPC checks that prefix + quote + suffix occur in the snapshot when `captured_via = ai_extract` |

## V7-10 AI text fields (docs/v7-build-plan.md › AI features in scope; S-local-43)

| Step | Output | Rules |
| --- | --- | --- |
| `account_brief` | `account_brief.fields`: summary, why_now, what_to_say (+ playbook), open_questions | Summary ≤ 30 words; Why now cites a fact < 12 months; Open questions ≤ 3, each from a code-detected gap |
| `signal_summary` | `signal_summary.text` (Why it matters) | ≤ 2 sentences, a cited fact < 12 months; reviewed, matched signals only |
| `contact_summary` | `contact_summary.text` | ≤ 2 sentences, the person's professional facts only |
| `country_summary` | `country_summary.fields`: summary, procurement | cites accepted `country_fact` ids only |
| `event_why_go` | `event_why_go.text` | cites `event_presence` / `event_appearance` ids |
| `event_synopsis` | `event_synopsis.text` | cites the edition, partner, `event_presence` / `event_appearance` ids (S-local-91) |
| `personal_fields` | `campaign_contact.opening_line`, `why_now` | proposed by AI, **approved by a person** before the contact is Ready |
| reader v4 | `research_answer` field `contact_status` | gated on the reader gold set; confirmed on the Contact record |

Every sentence cites ≥ 1 input given to the call or is dropped; the text is a cache, never a fact, marked AI, rebuilt when its input hash changes (job `ai_text`); with AI off at any level every screen shows "Not written yet".

## S-local-51: Auto-accept with Undo (owner decision 23, 18 Nov 2026)

| Step | Switch | Writes (same RPCs as a person) | Undo restores |
| --- | --- | --- | --- |
| Names | `auto_accept_names` | `link_mention` (no alias) when exactly one account ≥ 0.6 in the same country, not blocked, never decided by a person | earlier resolution; moved suggestions back under the name |
| Facts | `auto_accept_facts` | `create_claim` / `add_evidence` / `set_claim_date` / `decide_answer` via accounts `acceptGroupWith` | batch's evidence removed; a fact left with no proof archived; answers `undone` |
| Role verified | `auto_accept_facts` | `verify_employment` from a person fact on a page published ≤ 12 months ago | previous `last_verified_at` / proof fact |
| Contact status | `auto_accept_contacts` (off) | `set_contact_status` / `add_contact` with the answer | previous status, origin, set by / at (unless a person changed it since) |
| MQL | `auto_qualify` | `qualify_lead` with "Qualified automatically" | lead closed, reason `undone` |

An undone suggestion is never proposed again; a person's Keep or Undo is final. Master switch `auto_accept`; pause when more than 30% of reviewed batches are undone over 14 days.
