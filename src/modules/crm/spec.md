# crm — spec

> The PRD v0.3.1 has no CRM section ("No Voyager link (Option B)", 9.9). This module exists by **owner decision 8 (30 Oct 2026)**, recorded in CLAUDE.md › Owner decisions and docs/build-phases.md › P6c. Schema: S-local-10 (docs/schema-changes.md). Design and field map: docs/design/crm-sync.md.

### Owner decision 8 (verbatim)

**Warm paths from Argus (30 Oct 2026).** Secura's own CRM (Argus) is read **read-only**, nightly, to find live customers and partners linked to a target agency or champion (former colleague, partner already selling, same community, same panel or event, same region). Shown as **"Warm path available"** / "Nearby customer" suggestions; a person clicks Use as way in (fills `path_in`) or Not useful. Automation never sets `path_in`; the way in never adds SCUBA points; CRM data never goes into an AI prompt; the key lives only in server env. "Happy to give references" is marked in Secura. Phase **P6c**, after P6b (S-local-10).

### P6c build note (docs/build-phases.md)

- Step 0: explore Argus read-only; write the field mapping in `docs/design/crm-sync.md`. **Open: the map is provisional; the API mode must not go live before it is confirmed.**
- Read-only nightly sync + "Sync now" (job rules: kill switch, advisory lock, `job_run`, retries). Key only in server env (`ARGUS_API_URL`, `ARGUS_API_KEY`). CRM companies arrive as names and go through To do › Match names; matched CRM ids are remembered.
- Live customers / open deals write CRM-sourced `suppression` rows (refreshed each sync), so customers never become leads.
- Pure rule `rules/warm-paths.ts`: former colleague at a customer, partner already selling there, already a CRM contact, formal tie (strong); same community, same panel (medium); same event (weak); customer in the same region ("Nearby customer", not a warm intro). One step only. Gated on a live customer, a contact checked in role ≤ 12 months and "Happy to give references" (marked in Secura).
- Account page: "Warm path available" chip + "Ways in" card ([Use as way in] fills `path_in`; [Not useful] with a reason, never suggested again). Person page: "Who can introduce them". Accounts/Leads: "Way in" column and filter. Settings: CRM sync status.
- Never: LinkedIn connections, CRM data in AI prompts, automatic `path_in`, SCUBA points for the way in.

### Related PRD rules

- **9.9 Suppression:** no brief is Ready for an agency that is an existing Secura or FlytBase customer or has an open deal. CRM-sourced rows carry `source = 'crm:argus'`, a `verified_at` and expire after 90 days [PROPOSED] unless refreshed.
- **9.10 Q5 (path in):** the Champion Brief's "path in" is a person's answer. A warm path pre-fills it only when a person clicks Use as way in.
- **FR-ACCT-8:** webhooks and scheduled jobs never create accounts or people.
- **FR-CHAMP-6 / NFR-3:** a person's employment counts only when `last_verified_at` ≤ 12 months.
- **NFR-4 / NFR-6:** work information only; no LinkedIn collection.
