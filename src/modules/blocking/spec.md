# blocking — spec

Source: owner decision 6 (30 Oct 2026) in `CLAUDE.md`, S-local-8 in `docs/schema-changes.md` (approved with changes), PRD FR-SRC-8, FR-SRC-9, FR-SIG-8/9, FR-AIC-4, precedence ladder rule 4 ("rejections stay rejected").

| ID | Requirement |
| --- | --- |
| BLK-1 | A person can block a person, an organisation, a name spelling (of an organisation, person or event) or a website, with a reason (wrong one, not relevant, duplicate, competitor, no longer at this agency, other) and an optional note. |
| BLK-2 | Two strengths. **Block**: when the thing comes back (new page, import, AI) it is kept out and waits in To do › Came back. **Never**: it is dropped silently and only counted. |
| BLK-3 | One active block per thing. Blocking it again changes the strength (audited). |
| BLK-4 | Anyone can unblock. Unblocking stamps who and when (never deletes) and lets every waiting Came back card through. |
| BLK-5 | Came back card: Keep blocked · Let it through (this once; a name goes to Match names) · Unblock. |
| BLK-6 | A blocked name is never auto-linked and never reaches Match names; the person adding it is told why ("This name is blocked (Never). It was not added to Match names." / "… It waits in To do › Came back."). |
| BLK-7 | A Never website refuses new pages ("This website is set to Never. Unblock it on the Blocked page to save pages from it."); a Block website saves them and raises a Came back card. Subdomains count as the same website. |
| BLK-8 | A blocked person cannot be made a possible champion (unblock first). |
| BLK-9 | The Blocked page lists every block (what, strength, reason, note, who, when, times it came back and last time, Unblock), filtered by kind and strength, searchable, with an unblocked history toggle, 100 per page. |
| BLK-10 | Every block, strength change, unblock and Came back decision is written to `audit_log`. |

*Acceptance:* `tests/db/p6b-blocking.test.ts` (RLS, Never/Block on names, let through / keep blocked / unblock, re-block, websites incl. subdomains, person → champion refused, account block via alias, audit) and `rules/normalise.test.ts`.
