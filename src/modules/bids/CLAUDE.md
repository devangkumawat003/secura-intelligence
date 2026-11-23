# Module: bids

**Purpose:** Secura's own bid on a tender (P9c, S-local-21, owner decision 13: "full bid tracking"; everything runs here, **nothing is written to Argus or FlytForce**, owner 1 Nov 2026).

**Tables owned:** `bid` (one per tender `register_record` + program), `bid_document` (private Storage bucket `bid_documents`, our own work, never a `source_item`, never sent to AI). RPCs: `create_bid` (idempotent, copies the notice deadline), `advance_bid`, `set_bid_details` (every field; one left out is cleared), `attach_bid_document`, `bid_can_move` (SQL twin of `canMove`). Permissions: `bid.write` (all roles), `bid.close` (approver, admin: Won / Lost / Withdrawn).

**Allowed imports:** `@/shared/*`, `@/modules/admin/server` (user names). Others import `@/modules/bids` (rules + Server Actions, client-safe like `blocking`) or `@/modules/bids/server` (`getBidBoard`, `BidsPanel`, `AccountBidsPanel`).

**Rules (never break):**
- People set every stage. AI and the Researcher may only propose a bid decision (`decide_bid` approval card → `createBidAction` + `advanceBidAction`).
- Moves (`rules/stage.ts` = `bid_can_move`): Undecided → No bid | Bid; Bid → Preparing | Submitted | Withdrawn; Preparing → Submitted | Withdrawn; Submitted → Won | Lost | Withdrawn. No bid, Won, Lost, Withdrawn are final. No bid / Lost / Withdrawn need a reason (`BID_REASONS`; Other needs a note). A partner bid needs the partner's name.
- When the public award arrives it is shown next to our result (supplier names on the card); it never changes the bid.
- The bid value never reaches a prompt.

**Rules (pure, tested):** `rules/stage.ts`, `rules/stats.ts` (`bidStats`: win rate from Won/Lost only, by bidder and country, loss reasons, due within 14 days for bids in work), `rules/doc-type.ts` (`detectBidDoc` by bytes: PDF, PNG, JPEG, Word, Excel, PowerPoint; 15 MB).

**UI** (`ui/bids-view.tsx`), words only from `BID_WORDS` (Shipley, Salesforce, win/loss analysis): `/tenders?tab=bids`: Submission deadline: next 14 days, Win rate, Bid/No-Bid decided; Open bids, Win/loss, Closed bids; each bid: stage (Bid/No-Bid pending, Bid, No bid, Proposal, Submitted, Closed won, Closed lost, Withdrawn), Due in N days, owner / bidder, buttons named by target stage (closing stages only for approver/admin), Edit (Owner, Bidder, Partner, Clarification deadline, Submission deadline, Bid amount, Currency, Note), Files. Account page › Bids (`AccountBidsPanel`). Internal stage values (`undecided`, `preparing`, `won`, `lost`) are unchanged.

**Verify:** `npx vitest run src/modules/bids`; DB `tests/db/p9c-tenders-bids.test.ts` (moves, closer permission, reasons, details, parity, anon).

**Decision 30 (23 Nov 2026):** Open and Closed bids (and Account page › Bids) are kit `DataTable`s: Notice (frozen; note under) · Account (country under) · Dock (`/tenders` only) · Stage (due and reason under) · Owner (bidder under) · Submission deadline (clarification deadline under) · Bid amount · Awarded supplier · Actions (stage buttons, Edit, Files, result line; `BidActions`). Headers `BID_WORDS.columns`. `BidsPanel` reads `getDockSummaries` and renders `DockAtAccountCell` (new import: `@/modules/accounts/server`).
