# Intelligence artifacts: Kundli, Account Brief, Champion Brief

**Status:** approved by the owner, 29 Oct 2026. **Method:** Dock Radar's `system-design` skill loop (clarify → estimate → design → trade-offs → failure → weakest point).
**Scope context:** the app's job ends at a **Qualified lead**, and outbound aims to create inbound (see CLAUDE.md › Owner decisions).

## Requirements
- A deep research dossier per account (**Kundli**), generated **on a manual click** to control token cost, with a prompt the owner can keep changing.
- A short auto summary per account (**Account Brief**), as in Dock Radar.
- A per-champion **hand-off pack** for a qualified lead (**Champion Brief**).
- The three must never silently disagree, and nothing AI writes counts until a person accepts it (FR-SIG-9, FR-AIC-4).

## Reference: how Dock Radar does it
Findings from Dock Radar (`~/Git/dock-radar`):
- **Kundli** = `.claude/commands/kundli.md` + `docs/kundli-creation-process.md`. A manually triggered agent does real web research (≥2 searches), writes a 9-section document in which every fact has an inline source link, and uploads it to Drive (`kundli_jobs`). New people it finds go to "Discovered in Kundli" with a **Promote** button.
  - Its runner is a Claude Code chat ("Mode B"); the app only enqueues the job.
  - The reference copy is already saved in `docs/reference/dock-radar-kundli/`.
- **Account Brief** = `src/lib/ai/brief.ts` (`brief-v4`) + `pack.ts`.
  - The model sees only a "context pack" of facts already in the database.
  - Every bullet must cite pack ids. `validateBrief` drops uncited bullets and any contradiction that doesn't cite both sides.
  - It's cached by pack hash + prompt version, and marked "a suggestion, nothing saved".
- **Naming clash:** the PRD's "Kundali" (glossary) is a **per-champion profile**, while Dock Radar's "Kundli" is a **per-company dossier**.

The method follows Dock Radar's `system-design` skill (`~/Git/dock-radar/.claude/skills/system-design/SKILL.md`): clarify → estimate → design → trade-offs → failure → weakest point.


## The design: one fact layer, three readers

**Core idea:** facts live in exactly one place, the **claims + evidence** layer (accepted by a person, with quotes, with computed confidence). The three artifacts are **not** sources of truth. Each has a fixed relationship to the fact layer, so they can't silently disagree.

```
             (manual click, Tier 1 / lead candidates only, token-capped)
 [Account] ──► KUNDLI RUN ──► web pages fetched ──► source_item (immutable)
                   │                                      │
                   │ writes                               ▼
                   ▼                               PROPOSALS (claims+quotes,
          Kundli document (narrative,              people, roles, dock facts)
          versioned, dated, every line                    │
          cites source_item ids)                          ▼
                                                   REVIEW QUEUE (person accepts)
 collectors / pasted URLs ──► source_item ──► proposals ──┘        │
                                                                   ▼
                                    ┌──────── FACT LAYER: claims + claim_evidence ────────┐
                                    │  confidence, stage, champions, dock claims, people  │
                                    └─────┬──────────────────────┬───────────────────────┘
                                          ▼                      ▼
                     ACCOUNT BRIEF (auto, cheap)        CHAMPION BRIEF (person-written)
                     regenerated when facts change      pre-filled from accepted claims,
                     cites claim ids; never saved       owner edits; frozen at Ready
                     as fact                            = hand-off pack to sales
```

### Role of each artifact

| Artifact | Unit | Made by | When | Feeds into | Is it truth? |
| --- | --- | --- | --- | --- | --- |
| **Kundli** (research dossier) | Account | AI agent + web search; prompt `kundli-vN`, editable | **Manual click** (token-heavy), mainly for lead candidates / Tier 1 | Produces **proposals** into the Review queue, and saves every page it read as `source_item` | **No.** The document is a dated research snapshot; only *accepted* proposals become facts |
| **Account Brief** (summary card) | Account | AI; prompt `account-brief-vN` | Automatic, regenerated when accepted facts change (cache = facts hash + prompt version) | Nothing; read-only | **No.** A view over accepted claims; every bullet cites claim ids, uncited bullets dropped (port `validateBrief`) |
| **Champion Brief** (hand-off pack) | Person × agency | A **person**, pre-filled from accepted claims (+ links to Kundli sections) | After the champion is Confirmed and the lead is Qualified | Hand-off to sales/marketing | Its answers are a person's judgment, each linked to claim ids; **frozen at Ready** |

**The Kundli is not a prerequisite (verified against PRD journey 6.2).** Facts enter through five routes: collectors, pasted URLs, CSV imports, manual entry, and Kundli runs. In the PRD's main journey, the DJI case study collector produces the Confirmed dock claim and the named champion (steps 1–5) *before* any kundali, which comes at step 6 and only for Tier 1.
- The Account Brief works from whatever accepted facts exist. With zero facts it shows "Not enough facts yet. Add a source or run Kundli."
- The Champion Brief needs only a Confirmed champion and a qualified lead.
- The Kundli *deepens* an account; running it early (Kundli-first, like Dock Radar's country batches) is optional, a cost/timing choice that the design supports unchanged.

**Order:**
1. Dock claim Confirmed (lead candidate).
2. Run the **Kundli** (optional, recommended).
3. Review its proposals; the champion is Confirmed.
4. The owner **qualifies** the lead.
5. The **Champion Brief** is drafted from facts, edited and marked Ready, then handed off.

The Account Brief is always there in the background as the quick summary. The Kundli isn't mandatory: with AI off, the owner can still find and confirm champions by hand (manual parity, FR-AIC-1/2).

### What happens when they disagree

| Disagreement | Handled by |
| --- | --- |
| Two **sources** disagree (Kundli's web page vs the agency site) | Not an artifact problem. Both quotes become evidence on the **same claim**; rule 9.2 decides (Contradicted / disputed). All three artifacts show "Sources disagree" from that one place |
| Kundli doc is **older** than current facts | It's a dated snapshot. The UI shows "Generated 12 Oct · kundli-v2 · 7 facts changed since" and offers "Re-run" (manual, costs tokens) |
| Account Brief vs facts | Can't drift: it regenerates when the facts hash changes |
| Champion Brief vs newer facts | It's frozen at Ready with the claim ids it used. If any cited claim later changes confidence/stage, or the champion stops being approachable, it's flagged **"stale — re-check"** (re-check, never auto-edit) |
| Kundli says X but the owner rejected X | The rejection (with reason code) wins. The Kundli document keeps its text; the fact layer doesn't contain X, so briefs never repeat it |

### Editable prompts (owner requirement)

- Prompts live as versioned files: `src/modules/extraction/prompts/<step>/v<N>.md`, starting with `kundli/v1.md` (adapted from the Dock Radar reference to public safety).
- Mirror them into a DB table `prompt_version`: step, version, body, model id, status `draft|live|retired`, eval/review result, created_by. An admin edits a prompt in **Settings → Prompts**: "New version" → edit → "Try on account X" (side-by-side with live) → "Make live".
- Every proposal and document records the prompt version (FR-SIG-10).
- **Go-live gate:**
  - Extraction prompts keep the test-set gate (FR-AIC-8).
  - The Kundli is research, not extraction, so its gate is owner review of a trial run plus automatic checks: every line cites a saved source_item, every quote is found, no "will/plans" → Deployed. That's the extended `validateBrief` pattern.

### Naming (recommendation)

- **Kundli** = Dock Radar meaning: the account research dossier. The team already uses the word.
- The PRD's per-person "Kundali" becomes the **Champion profile**: a view of a champion's accepted claims (statements, past work, talks, communities). It's what FR-KUND-1..3 describe. FR-KUND-5 ("AI drafts kundali claims") is delivered by the Kundli run's proposals.
- Update `docs/glossary.md` notes and CLAUDE.md accordingly.

### Scale estimate

- Lead candidates or Tier-1 accounts ≈ 50–300 in year one. Kundli runs ≈ 5–20 a week.
- Each run ≈ 10–25 pages fetched, ≈ 100–200k tokens. Cost per run is capped (FR-SRC-12), so monthly Kundli spend is bounded.
- Account Brief: ≈ 2–5k tokens, regenerated only on fact change (≈ tens a week).

## Decisions

| Decision | Solves | Worsens | Change it when… |
| --- | --- | --- | --- |
| One fact layer; all three artifacts read from or propose into it | They can't silently disagree; one place to resolve conflicts (rule 9.2) | Kundli insights need review before they appear in briefs | Review backlog > 7 days for Kundli proposals → add "accept all from this run" bulk action (still a person, FR-AIC-4) |
| Kundli = manual click, token-capped, mainly lead candidates / Tier 1 | Cost control (owner requirement); depth where it pays | Accounts without a Kundli have thinner context | Monthly AI spend < 50% of cap for 2 months → allow scheduled re-runs for stale Tier-1 Kundlis |
| Kundli output = dated document + source_items + proposals (not direct writes) | Keeps "AI proposes, people decide"; evidence points at real pages, not AI prose | One more review step than Dock Radar's Promote button | Acceptance rate of Kundli proposals > 90% for a month → offer pre-selected bulk accept |
| Account Brief auto-regenerates from accepted claims, citing claim ids | Always current, cheap, can't contradict facts | Can't mention unreviewed Kundli insights | Owners keep opening the Kundli for basics → add a "from latest Kundli (unreviewed)" section, clearly labelled |
| Champion Brief person-written, pre-filled, frozen at Ready, stale flag | Clear hand-off accountability; sales gets a stable document | Manual effort per qualified lead | > 20 qualified leads/week → AI drafts the answers (V2, FR-BRIEF-5 pattern) for a person to edit |
| Prompts versioned in files + `prompt_version` table, edited in Settings, gated go-live | The owner can change the Kundli prompt any time, safely | A small admin UI + table to build | — |

**Weakest point:** owner review capacity. One Kundli run can produce 30–60 proposals, and if reviews lag, nothing reaches the briefs. Mitigations: per-run proposal caps, grouping by Kundli section in the Review queue, and the AI worker pause above the queue limit (12). If backlog persists, the next move is a second reviewer (member role) with lead sampling (NFR-1).

