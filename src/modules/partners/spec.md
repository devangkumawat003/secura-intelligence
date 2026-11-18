# partners — spec (S-local-58, approved by the owner 18 Nov 2026)

Source: `docs/schema-changes.md` › S-local-58: Partners list and partner event presence.

- **Need:** partner-led event marketing: "for all the events we are finding we also have to find if our partners are also there", "where do our partners go", Milestone first (joint marketing). A **Partners** list with its own page in the sidebar.
- **Where partners come from (both):** the public partner list at https://secura.flytbase.com/partners, saved as a `source_item` (the proof of each partnership); and the CRM, read-only, through the nightly CRM sync (`crm_link` kind `partner`, decision 8).
- **Data:** a partner is an `account` (kind `vendor`, `si`, `dsp` or `other`) plus one `partner` row: `account_id` (unique), `partner_type` (`technology`, `reseller`, `integrator`, `distributor`, `other`), `region`, `website_item_id`, `crm_link_id`, `notes`, `created_by`, timestamps; at least one of `website_item_id`, `crm_link_id`. Audited.
- Partner accounts are created with `create_account()` from the saved partners page or a saved CRM row (mentions before records). They are never agencies: no leads, no Fit + Intent score, left out of the account lists by default.
- `event_presence.role` gains `organiser` (exhibitor, presenter, delegation, sponsor, organiser).
- `v_event_partners` (edition, partner account, role, people from `event_appearance` employed at the partner) and a `partners` count on `v_event_reach`.
- **Screens:** `/partners` (list: name, type, region, source, events count, next event), `/partners/[id]` (events attended with role and people, and our accounts at the same edition), and a Partners section on the event edition page. Screen words: Partners, Partner, Exhibitors, Sponsors, Speakers, Organiser.
- **Never:** CRM data never goes into an AI prompt (decision 8). The research agents use public pages only as event evidence. Partners are never leads (decision 2).
- **RLS / RPC:** RLS on `partner` like `account` (read: signed-in users with `evidence.write`; write only through `add_partner()` / `update_partner()`, `authorize('accounts.write')`, `write_audit`). The presence RPC accepts `organiser`. DB tests for anon and authenticated: `tests/db/s-local-58-partners.test.ts`.

## Built (18 Nov 2026)

- Migration `supabase/migrations/20261118170000_s_local_58_partners.sql` (permission `accounts.write` for member, approver, admin; table, RLS, RPCs, merge trigger, organiser, `v_event_partners`, `v_event_reach.partners`).
- Intake: 89 partners from the website page, 109 from the CRM (43 in both), 155 partner rows; 16 CRM names held for the owner (`docs/research/partners/intake-load.txt`).
