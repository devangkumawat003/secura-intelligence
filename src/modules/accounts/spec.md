# accounts — spec (verbatim from PRD v0.3.1)

> **Role names:** where the PRD text below says "lead" as a *role* (e.g. "a lead or admin"), read **approver**. Renamed by owner decision, 29 Oct 2026.

### 8.1 Universe (UNIV)

| ID | Requirement |
| --- | --- |
| FR-UNIV-1 | One `account` row per target agency, with type, region, country, size band and parent body. [V1] |
| FR-UNIV-2 | Agency types: police (local, national), ministry of interior, fire, ministry of defence, plus emergency management and SAR, corrections, campus public safety, EMS. [V1] |
| FR-UNIV-3 | Each agency shows its DFR stage, the confidence of that stage, the number of candidate champions and the date of its last claim (from `v_dfr_account_profile`). [V1] |
| FR-UNIV-4 | Import a regional list of agencies (CSV), resolving each through names, aliases and domain, with no duplicates. [V2] |
| FR-UNIV-5 | Agencies with no claim for 180 days move to the watchlist view. [V2, threshold OPEN] |

*Acceptance:* importing the same agency twice, once with its native-language name and once in English, yields one organisation with two aliases.

### 8.4 Account resolution and classification (ACCT) [v0.2.1]

| ID | Requirement |
| --- | --- |
| FR-ACCT-1 | Resolve every agency to one account by domain, then by alias match (`pg_trgm` similarity on `unaccent`ed names, within country). Matches below a threshold go to a review list, never auto-merged. [V1] [v0.2] |
| FR-ACCT-2 | Link an agency to its parent body through `parent_account_id`, the only place hierarchy is stored. `account_relationship` holds the other links (integrator, DSP, vendor, case-study partner), each with `since` and `until`. [V1] [v0.2.2] **Account page (2 Nov 2026):** Relationships › "Part of" has **Change** / **Set parent account** (approver/admin): a search over same-country accounts (or parent bodies, never the account itself or its units), a required reason, and Save / Remove. It writes through `set_account_parent` (locks the field, audited `set_parent`) and shows "Set by hand by X on date". |
| FR-ACCT-3 | Suggest an agency's `agency_type` from its name in any language ("Polícia", "Feuerwehr", "Guarda Nacional", "Bomberos", …), using one pattern list owned by the `accounts` module. The owner confirms it. [V1] [v0.2.2] |
| FR-ACCT-4 | Check every agency and email against `v_suppression_effective` before a brief can be marked Ready. That view combines manual suppression rows that have not expired with every account that has an open Secura lead in the same program. Customer and open-deal rows need a source and a verified date, and expire after 90 days [PROPOSED] so they are re-checked. [V1] [v0.2.2] |
| FR-ACCT-5 | Score each agency 0–15 and assign a tier (9.7), stored on `account_dfr_profile` with the per-dimension breakdown and the `rule_version` that computed it. A lead or admin may set `fit_override`; it is stored separately, shown as manual, and audited. [V1] [v0.2.2] |
| FR-ACCT-6 | Merging two accounts sets `merged_into_id` on the loser. Every reference still resolves through it. Nothing is deleted. [V1] [v0.2] |
| FR-ACCT-10 | When sources disagree on an account or person field, the value is chosen by one survivorship rule: a manual edit wins and locks the field; otherwise a Primary source beats Strong and Weak; otherwise the most recent wins. Every field change is audited with the source item it came from. [V1] [v0.2.2] |
| FR-ACCT-7 | An account is created only by `create_account()`, called from an unmatched mention or an approved import row. The text as written becomes its first alias, and `created_from_item_id` / `created_from_import_row_id` records the source. [V1] [v0.2] |
| FR-ACCT-8 | Webhooks and scheduled jobs never create accounts or people. An activity whose email matches no person goes to `activity_quarantine` for review. [V1] [v0.2] |
| FR-ACCT-9 | Before creating, the owner sees the top three candidate matches with their scores. Creating a record while a candidate scores above 0.6 needs a reason, which is audited. [V1] [v0.2] |

*Acceptance:* every account row has a non-null `created_from_item_id` or `created_from_import_row_id`, or was created by an admin with an audited reason.

### 9.7 Agency score and tier — REPLACED by SCUBA

> **Owner decision 7 (30 Oct 2026, S-local-9):** the five PRD dimensions below are replaced by **SCUBA**: Scale, Clarity, Urgency, Budget, Authority, each High / Med-High / Med / Low = 3 / 2 / 1 / 0, total 0–15, Tier 1 = 11–15, Tier 2 = 7–10, Tier 3 = 0–6. Each part is suggested from proven facts with its reason (`suggestScuba`, saved by `refreshScuba`); a person can set any part with a reason and the hand value always wins. `path_in` and a one-line `next_step` are kept as fields. Only Tier 1 or 2 agencies can be qualified as leads (P7). FR-ACCT-5's `fit_override` is superseded by per-part hand values. Rubric: see CLAUDE.md › SCUBA score. The original PRD text is kept below for reference.

#### PRD v0.3.1 text (superseded)

Five dimensions, each scored 0–3 with a cited claim, total out of 15. Weights are a [DECISION] after the dry run, and every change is logged in `rule_version`.

| Dimension | 0 | 3 |
| --- | --- | --- |
| DFR stage | No signal | Pilot or Procurement |
| Evidence strength | Weak only | Primary source |
| Scale | Single small unit | National agency or ministry |
| Champion found | None | Confirmed champion with kundali |
| Path in | Cold only | Warm intro, shared event or partner |

**Tiers:** Tier 1 = 11–15 (full kundali, personal outreach). Tier 2 = 7–10 (light research). Tier 3 = 0–6 (watchlist).

### 9.8 Champion promotion

1. **Candidate:** at least one Confirmed proof-of-involvement claim. **DB**
2. **Engaged:** a genuine reply or a held meeting (from activity). Set automatically.
3. **Champion:** has influence, a personal win, and has acted for Secura internally, as judged by the BD owner (lead or admin only).
4. **Lost:** left the role (employment closed) or said no.

### 9.9 Suppression

No brief is Ready for an agency that is an existing Secura or FlytBase customer, has an open deal, has an open Secura lead in the same program, or carries do-not-contact, or for an email that has opted out. **DB** (checked against `v_suppression_effective` in the RPC that sets Ready) [v0.2.2]

With no Voyager link (Option B), customer and open-deal rows are entered by hand. Each needs a source and a verified date, and expires after 90 days [PROPOSED] so it must be re-checked. Opt-outs keep a one-way hash of the email, so they survive a GDPR erasure. **[OPEN: legal sign-off and privacy-notice wording]**
