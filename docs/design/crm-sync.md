# CRM sync and warm paths (P6c, S-local-15) — design and field maps

Owner decision 8 (30 Oct 2026) and the 31 Oct 2026 decisions (FlytForce as a second CRM; CRM names never go to To do; per-CRM lead policy; hide in every list). Schema S-local-10 and S-local-15. Module `src/modules/crm`.

**Goal.** Show "Warm path available" on an agency or person when someone who already trusts Secura (a live customer or partner in our own CRM, **Argus**) is provably linked to them. A suggestion only; a person decides. Nothing here books meetings or changes a lead.

## What is read, and from where

| Mode | Set by | What it reads |
| --- | --- | --- |
| `api` | `ARGUS_API_URL` + `ARGUS_API_KEY` (server env only) | the Argus **MCP** server (`https://<project>.supabase.co/functions/v1/argus-mcp`, a Supabase edge function): JSON-RPC 2.0 over HTTP, `Authorization: Bearer <key>`, answers as SSE `data:` lines; `initialize` → `tools/list` → `tools/call` on `list_accounts` and `list_contacts`, paged with `limit` / `offset` (200 per page, ≤ 50 pages) |
| `fixture` | `ARGUS_FIXTURE_FILE` (a local JSON file in the normalised shape below) | the file; for dogfood and tests. **Wins over `api` when set** (never set in production) |
| `off` | neither | nothing; Settings says "Sync is off"; the app works as before |

The key never reaches a client bundle (`src/shared/server-env.ts`). Nothing writes to Argus.

### Step 0 findings (30 Oct 2026, explored read-only with the key)

- The URL the owner gave is an **MCP server** (`argus-mcp`, protocol 2025-03-26, tools only). The bearer key works directly; no OAuth needed for the sync.
- It exposes **27 tools**, all about support: issues (`get_issue`, `get_account_issues`, SLA, FAQ matching, devices, flights, resolutions), feature-request groups (`get_feature_requests`, `get_feature_group_evidence`, …), product releases, My Space notes, and the SE Helper bug tracker (`list_tracked_bugs`). Tools answer **prose text**, not JSON.
- **No tool lists accounts or contacts.** Account names only appear inside bug and issue lines (e.g. "… | Terabase Energy | …"), and `get_account_issues` needs an account UUID we do not have. So the sync cannot build the customer list from Argus as it stands.
- **Ask of the Argus owner:** add two read-only tools, `list_accounts({ limit, offset })` and `list_contacts({ limit, offset })`, returning JSON rows (as `structuredContent` or a JSON text block) with the fields in the map below. Until then the sync in `api` mode fails with the message "Argus does not expose list_accounts and list_contacts yet …" (visible in Settings › CRM sync › Last run), and dogfood runs on `ARGUS_FIXTURE_FILE`.
- The client (`server/argus-client.ts` › `McpClient`) already speaks the transport; only the two tools are missing.

## Field map (Argus → Secura)

Only work fields are kept (NFR-4). Several spellings are accepted; the first present wins.

**Company → `crm_link` (kind customer / partner / prospect)**

| Secura | Argus (provisional) | Notes |
| --- | --- | --- |
| `crm_id` | `id` · `_id` · `company_id` | text; unique with `crm_system` + `kind` |
| `crm_name` | `name` · `company_name` | the name that goes to To do › Match names |
| `kind` | `relationship` · `type` · `segment` | customer/client/account → **customer**; partner/reseller/integrator/distributor/dsp → **partner**; prospect/lead/target → **prospect**; unknown → prospect (or customer when the status says "won") |
| `crm_status` | `status` · `lifecycle_stage` · `stage` | active/live/customer/closed won → **live**; open/opportunity/negotiation/proposal/pilot/trial → **open_deal**; churned/former/inactive/cancelled → **churned**; lost/closed lost → **lost**; else **other** |
| `details.domain` | `website` · `domain` | host only, `www.` stripped; used for exact-domain matching |
| `details.country` | `country_code` · `country` | ISO-2; a few country names are mapped |
| `details.region` | `region` · `state` · `province` | for "Nearby customer" |
| `account_manager` | `account_manager` · `owner_name` · `owner` | shown on the account page |

**Contact → `crm_link` (kind contact)**

| Secura | Argus (provisional) | Notes |
| --- | --- | --- |
| `crm_id` | `id` · `_id` · `contact_id` | |
| `crm_name` | `full_name` · `name` · `first_name` + `last_name` | |
| `company_crm_id` | `company_id` · `account_id` · `organisation_id` | joins to the company's row; `crm_status` copies the company's |
| `details.email` | `work_email` · `email` | work email only; the only match key for contacts |
| `details.title` | `job_title` · `title` · `role` | |

**Fixture shape** (`ARGUS_FIXTURE_FILE`, see `scripts/seed/crm-fixture.example.json`):

```json
{ "companies": [{ "crmId": "42", "name": "Bremen Police", "kind": "customer", "status": "live",
                  "domain": "polizei.bremen.de", "country": "DE", "region": "Bremen", "accountManager": "Priya" }],
  "contacts":  [{ "crmId": "7", "companyCrmId": "42", "fullName": "Jonas Falk", "email": "j.falk@bremen.de", "title": "Chief" }] }
```

## FlytForce (second CRM, 31 Oct 2026)

FlytBase's sales CRM, read the same way. Env `FLYTFORCE_MCP_URL` (`https://<project>.supabase.co/functions/v1/flytforce-mcp`) + `FLYTFORCE_API_KEY` (bearer), or `FLYTFORCE_FIXTURE_FILE`. Explored read-only on 31 Oct 2026: 200 MCP tools, plain JSON answers (a prose line, then the JSON array), `limit` / `offset` paging capped at 1,000 per call. The vendor key also has write tools (create deal, delete company, merge partners): **production must use a `vendor_readonly` token**, and the pasted key must be rotated. Live volume on 31 Oct 2026: 7,129 companies, 18,682 live contacts, 136 partners, 1,000+ deals.

**Field map (`rules/flytforce-map.ts`, tested)**

| Secura | FlytForce tool · fields |
| --- | --- |
| company (kind customer / prospect) | `list_companies` (fields all): `id`, `name`, `primary_domain` / `website`, `industry`, `country`, `region`, `pod` |
| … its status | `list_deals` (fields all) grouped by `company_id` (fallback `end_customer` name): best of the deal stages via `FLYTFORCE_STAGE_MAP` (`closed_won` / `contracted` → live; `contact_made` … `negotiation` → open_deal; `prospect` → prospect; `closed_lost` / `disqualified` → lost); no deal → none. The deal's `pod` (e.g. `secura`) and `industry` are kept. |
| partner (kind partner) | `list_partners`: `id`, `partner_code`, `name`, `website`, `country`, `region`, `status`, `category`, `partner_type`, `pod`, `ae_name`; live while status is active / accepted / invited and category not churned |
| inbound lead (kind prospect, status inbound) | `list_inbound_leads`: **only** `company_name`, `website`, `country`, `region`, `industry`; `crm_id = lead:<id>`; dismissed / converted leads skipped; personal emails and phones are never read (NFR-4) |
| contact | `list_contacts` (fields all), `record_state = live` only: `id`, names, `email`, `job_title` / `title`, `company_id`; phone and LinkedIn never read |

## Matching (S-local-15: CRM names never go to To do)

`match_crm_links(system)` runs after every upsert, over every live, unmatched company / partner row:
1. exact website → linked (`crm_link.account_id`, audited "exact match");
2. exact name or alias, same country when known (`f_unaccent(lower())`, as `add_mention`) → linked;
3. `top_account_matches(name, country, 1)` ≥ 0.6 and not in `rejected_account_ids` → **candidate** (`candidate_account_id`, `candidate_score`), shown on that agency's page as "Is this agency *X* in FlytForce? Yes, same / Not the same" (`confirm_crm_link` / `reject_crm_link`, audited; a person's answer is final for automation);
4. else nothing. Contacts link only by exact work email (`upsert_crm_links`). **Nothing is ever created from a CRM** (FR-ACCT-8), and no `source_item` or `mention` is written any more (the P6c `secura://crm` path is retired; its columns stay).

## Lead policy and hiding (S-local-15)

`crm_system` (Settings › CRM sync, `set_crm_policy`, approver/admin, audited):

| `suppress_policy` | live (won) | open_deal | prospect / inbound | none / churned / lost / other |
| --- | --- | --- | --- | --- |
| `won_and_open` (Argus default) | customer | open_deal | – | – |
| `deals_and_leads` (FlytForce default) | customer | open_deal | other_crm | – |
| `all` | customer | open_deal | other_crm | other_crm |

Partners and contacts never suppress. Rows go through `sync_crm_suppression('crm:<system>', …)` with the new reason `other_crm` and flow into `v_suppression_effective`, so rule 9.12 approachability and brief readiness block them without further code. `hide_by_default` keeps those agencies out of the accounts list, the champions list and To do › Agencies with changes; each list says "N hidden because they are in FlytForce · Show" (`?showCrm=1`), and the accounts list also filters **In CRM** (`?crm=any|argus|flytforce|none`). Account pages and lists show an "In FlytForce" chip.

## The sync (`runCrmSync({ system })`, jobs `crm_sync_argus`, `crm_sync_flytforce`)

Nightly: `POST /api/jobs/crm-sync[?system=argus|flytforce]` with `Authorization: Bearer $JOB_SECRET` (without `system`, every configured CRM runs in turn) (Railway cron or any scheduler; the route refuses when `JOB_SECRET` is unset). On demand: Settings › CRM sync › **Sync now** (approver or admin).

Job rules: kill switch `job_switch('crm_sync')` (Settings, audited), one run at a time (`job_begin`: transaction advisory lock + a `running` row; stale runs > 60 min are failed first), a `job_run` row per run, 3 fetch retries with backoff, no transaction held while Argus is read.

1. **Fetch** companies and contacts, normalised by the map.
2. **`upsert_crm_links`**: name, status, manager, details, `last_synced_at`; `account_id` / `person_id` / `mention_id` are never overwritten (a person's match is final). A contact whose work email matches exactly one person is linked by the RPC. **Nobody is created** (FR-ACCT-8).
3. **`match_crm_links(system)`**: silent exact links, candidates for similar names (see Matching).
4. **`mark_crm_links_gone`**: rows not refreshed by this (complete) fetch get `gone_at`; a row that comes back is cleared.
5. **`sync_crm_suppression('crm:<system>', …)`** per the CRM's policy (see Lead policy): `verified_at` now, `expires_at` +90 days; rows the CRM no longer lists, or the policy no longer covers, expire at once.
6. **Warm paths** are recomputed for every agency (`refreshAllWarmPaths`).

## The rule (`rules/warm-paths.ts`, pure, table-tested)

One step only. Params in `rule_version warm_path_weights` v1.

| Link | Strength | Needs |
| --- | --- | --- |
| Worked at a customer (`former_colleague`) | strong | a person in a current job at the target (checked ≤ 12 months) who had a job at a **live customer that is happy to give references** |
| Already in our CRM (`crm_contact`) | strong | that person is an Argus contact (matched by work email) |
| Partner already there (`partner_selling`) | strong | an open `account_relationship` with a live partner |
| Linked to a customer (`formal_tie`) | strong | an open relationship, or a parent/child link, with a reference customer |
| Same group (`same_community`) | medium | open memberships shared by a target person and a person at a reference customer (both checked ≤ 12 months) |
| Spoke on the same panel (`same_panel`) | medium | both spoke (speaker / panellist) at the same edition |
| Same event (`same_event`) | weak | both appeared at the same edition |
| Nearby customer (`nearby_customer`) | nearby | a live customer in the same country **and** region (no references gate) — a peer to mention, nobody to introduce us |

"Happy to give references" is `account_dfr_profile.reference_ok`, marked in Secura on the customer's page (audited, "Set by hand by X on date"), never read from the CRM.

## Writing and deciding (`warm_path`)

- `refresh_warm_paths(target, paths, rule_version)`: upserts suggestions (unique per target × connector × link type), re-opens `gone` ones that come back, marks suggestions the rule no longer produces `gone`, never touches `used` / `not_useful`.
- **Use as way in** → `use_warm_path(id, words?)`: fills `account_dfr_profile.path_in` (the person's words, else the suggestion) and marks the path `used`. The only route from a warm path to `path_in`; automation never writes it.
- **Not useful** → `dismiss_warm_path(id, reason)`: `not_useful` for good; never suggested again.
- The way in never adds SCUBA points. CRM data never goes into an AI prompt. No LinkedIn.

## Screens

- Account page: **Warm path available** / **Nearby customer** / **Way in set** chip in the standing strip (`WayInChip`); **Ways in** card (CRM line + "Happy to give references" switch for customers; each path with strength, link type, words, people/agency links, Found date, Use as way in / Not useful; used paths stay with "Set by hand by …").
- Person page: **Who can introduce them** (paths naming that person).
- Accounts list: **Way in** column and filter (`?wayIn=any|warm|nearby|set|none`, from `v_dfr_account_profile.way_in`).
- Settings › **CRM sync**: mode, switch, last run, counts, Sync now, Re-check ways in.

## Dogfood checklist (docs/build-phases.md › P6c)

- [ ] An agency whose champion once worked at a customer shows "Warm path available" with its proof.
- [ ] Use as way in fills the path in; Not useful hides it for good.
- [ ] A live Argus customer cannot be qualified as a lead (it is in `v_suppression_effective`, source `crm:argus`).
- [ ] With the Argus key removed, the app still works and Settings says sync is off.
