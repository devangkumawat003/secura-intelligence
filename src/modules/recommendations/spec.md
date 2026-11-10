# recommendations — spec

Source: owner decision 14 (CLAUDE.md, 2 Nov 2026) and plan `~/.claude/plans/replicated-drifting-seahorse.md` › P11b; PRD 2.3 principle 4, 9.5, 9.12, FR-CHAMP-6, journey 6.4, FR-LOOP-6.

- **Buying signals** (`v_account_timeline`): every lane writes nothing new; the view reads accepted facts, AI suggestions pending review, tender notices, warm introductions, research runs and stale records. Rows not accepted never count as proof (screen: "Pending review", "Source: Integration").
- **Priority (High / Medium / Low):** SCUBA tier + qualification criteria met + recency of buying signals; cut-offs in `rule_version 'priority'`.
- **Next best action:** a fixed mapping from the missing criterion or a stale record to one existing screen.
- **Stale records:** `rule_version 'recheck'` (`employmentMonths` 12, `stageMonths` 12); `lead_gate` refuses a champion whose job ended or was not verified within `employmentMonths` (parity with `checkApproachable`).
- **Lead re-check (FR-LOOP-6, leads module):** an open lead shows **Flagged** when its dock fact is no longer Proven, its champion is lost, or the champion's job is stale.
- Screens: Inbox › Priority accounts (first section), Inbox › Stale records, account page › Buying signals, Leads › Flagged, Researcher read tool `get_priority_accounts`.
