# admin — spec (from PRD v0.3.1)

> **Role names:** where the PRD text below says "lead" as a *role* (e.g. "a lead or admin"), read **approver**. Renamed by owner decision, 29 Oct 2026.

## Roles and permissions (4.1, G.6)

| Action | member | approver | admin |
| --- | --- | --- | --- |
| Add source items, claims, evidence, people, candidate champions | ✅ | ✅ | ✅ |
| Accept, edit or reject AI proposals | ✅ | ✅ | ✅ |
| Qualify or disqualify a lead | ✅ | ✅ | ✅ |
| Switch a collector on or off; change its budget | ❌ | ✅ | ✅ |
| Override a computed confidence to Confirmed | Suggest only | ✅ | ✅ |
| Promote a candidate to Champion | Suggest only | ✅ | ✅ |
| Mark a brief Ready and assign an owner | ❌ | ✅ | ✅ |
| Mark a hand-off Used or Not useful [V2] | ✅ | ✅ | ✅ |
| Change source tiers, stage rules, keywords or score weights | ❌ | ❌ | ✅ |

Permission keys in `role_permission`: `evidence.write`, `proposal.review`, `lead.qualify`, `handoff.mark`, `collector.manage`, `ai.switch`, `confidence.override`, `champion.promote`, `brief.ready`, `audit.read`, `rules.manage`, `prompt.golive`, `user.manage`.

## Security (NFR-9, G.6)

- Auth is required on every page. Sign-in is restricted to the company domain (`allowed_email_domain()`, currently `flytbase.com`).
- RLS is on for every table. No table is readable with `anon`. All writes go through RPCs.
- The role is copied into the JWT by the custom access token hook. Policies and RPCs call `authorize('<permission>')`. A role change applies at the next token refresh (up to 1 hour). `app_user.active = false` revokes access immediately.
- Bootstrap: the first user to sign in becomes `admin` (audited). Everyone after starts as `member`.

## Acceptance (P1)

- A company Google account signs in. Any other account is refused.
- A signed-out request to any page redirects to `/sign-in`.
- The anon key reads no rows from any table.
- An admin can change a role; the change is in `audit_log`. A non-admin cannot.
