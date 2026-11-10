# tenders — spec (owner decision 13, 1 Nov 2026)

Source: owner request "a Waiver & Tender page like Dock Radar … actionable insights, not raw data" and the plan `~/.claude/plans/just-like-dockradar-i-reactive-metcalfe.md`. Schema: S-local-20.

| Event | What it tells us | What the page pushes |
| --- | --- | --- |
| Early notice (prior information, market consultation, RFI) | The spec is not written yet | Shape the spec: find the champion |
| Open | Buying now (Procurement; quiet period) | Bid / no-bid decision before the deadline (module `bids`) |
| Closing soon (open, ≤ 14 days) | Deadline close | Decide or prepare now |
| Awarded | Who won (supplier) and what was bought | DJI dock named → review the dock fact (lead candidate); competitor → renewal window |
| Cancelled | Money and intent exist | Re-approach |

Every row shows whether the buyer is one of our accounts (matched by a person) or not; "not in your accounts" is a first-class filter. Registers are added in Settings › Registers (module `collectors`) by adapter: `ted`, `ocds`, `rss_atom` built; `list_page`, `faa_part107` with the Waivers phase (P9d).
