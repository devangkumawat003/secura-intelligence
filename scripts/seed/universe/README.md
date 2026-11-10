# Agency universe files (owner decision 10; owner direction 1 Nov 2026)

The universe is built from scratch. Every row is proven by an official page (`proof_url`, `checked_on`) in `eu/<file>.json`. Anything that could not be proven goes in `eu/<cc>-not-included.json` with the reason.

```bash
npx tsx scripts/seed/universe/make-universe-eu.ts            # all files
npx tsx scripts/seed/universe/make-universe-eu.ts be nl de   # some
```

This writes `universe-<file>.csv`, which a person uploads at `/imports/universe`. The script never writes to the database.

| File | Rows | Status |
| --- | --- | --- |
| `eu/be.json` | 211: 175 police zones, Federal Police, 35 fire zones | imported 1 Nov 2026 (3 zones added after the audit via `eu/be-added-2026-11-01.json`) |
| `eu/nl.json` | 28: Politie, KMar, Kustwacht, 25 safety regions | imported 1 Nov 2026 |
| `eu/de.json` | 134: 14 state police forces + Bremerhaven, Bundespolizei, BKA, THW, 116 Berufsfeuerwehren | imported 1 Nov 2026 |
| `eu/de-police-units.json` | 121 regional police headquarters and central units, each with a `parent` | imported 1 Nov 2026, all 121 linked to their state police |
| `eu/no.json` | 215: Politiet + 12 districts and 7 special units (children), Hovedredningssentralen, DSB, 193 fire services | imported 2 Nov 2026 |
| `eu/se.json` | 141: Polismyndigheten + 7 police regions (children, internal), 131 rescue services, MCF, Sjöfartsverket | imported 2 Nov 2026 |
| `eu/dk.json` | 44: Rigspolitiet + 12 districts and NSK (children, internal), 29 fire services, Beredskabsstyrelsen | imported 2 Nov 2026 |
| `eu/fi.json` | 36: Poliisihallitus + 11 police departments and KRP (children), 21 rescue departments, Rajavartiolaitos, others | imported 2 Nov 2026 |
| `eu/is.json` | 44: Ríkislögreglustjóri + 9 police districts and Almannavarnadeild (children), Landhelgisgæslan, 31 fire services | imported 2 Nov 2026 |
| `eu/be-prisons.json`, `be-civil-protection.json`, `be-crisis.json`, `be-sar-coast.json`, `be-ems.json` | 24: DG EPI + 3 prisons, 2 Civil Protection units (parent: the existing Civil Protection account), NCCN + 10 governors, MRCC, Shipping Police (child of the Federal Police), IKWV, 112 centres, 2 Red Cross bodies | imported 3 Nov 2026 through the app's actions as p3-test-approver (`scripts/research/import-universe.mts`) |
| `eu/be-customs.json`, `be-ports.json`, `be-airports.json`, `be-regional.json`, `be-municipalities.json` | 18: AAD&A, 4 ports + MDK, 2 airports, safe.brussels, ANB, De Vlaamse Waterweg, SPW, FPS Health, 4 municipalities, Province of West Flanders (S-local-27 types) | imported 3 Nov 2026, same way |
| `eu/held/be-infrastructure.json` | 1: Infrabel | **held**: no agency type yet (S-local-28 draft). `held/` is not read by `make-universe-eu.ts` |

## Parent accounts in the universe import (done 1 Nov 2026)

Built: migrations `20261101193000_universe_parent.sql` + `20261101194000_fix_set_account_parent.sql` (`import_find_parent`, `decide_import_row` passes the parent, `v_import_row` parent columns, `set_account_parent`), the `parent` CSV column and the preview line "Parent account: X". **Account page (2 Nov 2026):** Relationships › "Part of" › Change / Set parent account (approver or admin) calls `set_account_parent`; see `src/modules/accounts/CLAUDE.md`.

Original request:

Example: "Polizeipräsidium Mittelfranken" must be a child of "Bayerische Polizei". The schema already has this (`account.parent_account_id`, Appendix G, FR-ACCT-2, cycle trigger), and the account page shows the parent and the children. What's missing:

1. **The universe import reads a `parent` column.** It is optional and holds the parent's name as written.
   - `rules/universe-row.ts`: add `parent` to `UNIVERSE_COLUMNS` (optional, max 300).
   - `import_match_row` / preview: resolve the parent within the row's country, by exact canonical name, native name or alias, from existing accounts or rows approved earlier in the same batch.
   - The preview shows "Child of X", or "Parent not found". If the parent is not found, the row still imports, just without a parent, and says so.
   - `decide_import_row` 'new' passes `p_parent_account_id` to `create_account` (it already accepts it).
   - Rows in a file are approved in file order, so a parent listed earlier in the same file exists by the time its child is approved.
2. **Set or change a parent afterwards.** Add `set_account_parent(p_account_id, p_parent_id | null, p_reason)` as a `security definer` RPC:
   - approver or admin only; audited
   - reuses the cycle trigger
   - same country, or the parent is a `parent_body`
   - a person's choice locks the field (`locked_fields`)

   On the account page, add a "Parent body" field with an account picker.

No S-n proposal is needed, because the column is already in Appendix G. This is one migration plus the import and account-page changes.

**Lesson (1 Nov 2026):** bulk "approve all new and matches" links rows scored ≥ 60% alike. A unit such as "Landeskriminalamt NRW" matched its state police and was linked by mistake (corrected, audited). Review the Matches before bulk approving.

## Corrections after the 1 Nov 2026 audit

`update_account_fields` (migrations `20261101220000` + `20261101221000`, test `tests/db/update-account-fields.test.ts`) corrects name / native name / website / region; the old name becomes a `former` alias, the field locks, audited. Applied: 18 NRW Polizeipräsidien, Zentrale Polizeidirektion Niedersachsen, 4 fire websites cleared (Hannover, Lübeck, Gotha, Ulm), 5 Belgian names. Belgium: 3 zones the first scan missed (5287, 5292, 5456 — their pages answered 503/401/403, and the scan counted only 200) were added.

## Name check and upload, 2 Nov 2026

- **Name check:** every proof page was re-fetched and the official name looked for on it (normalised: NFKC, accents, quotes, hyphenation). 977 rows: 974 found exactly, 3 partly found and explained in their notes (IILE-SRI; two Norwegian names that follow brreg rather than BRIS), 0 not found.
- **Fixes from the check:** Iceland's 9 police districts now cite Lögreglulög nr. 90/1996 (which writes the formal "Lögreglustjórinn á …"; their island.is pages use "Lögreglan á …", noted for an alias). Vesturbyggð now cites the HMS list. The 18 NRW Polizeipräsidien cite their imprints. Saxony's unit is "Präsidium der Bereitschaftspolizei" (no "Sachsen"), and the SH unit carries "Schleswig-Holstein" as its own page writes it. Hamm's website was cleared (503 for two days). All of these were corrected in the app with `update_account_fields`.
- **Nordic upload, in two passes:** first the rows without a parent, then, after the look-alikes were reviewed, the child rows, so every parent exists before its children. Every look-alike was a sibling from the same file (two different places listed separately in the register) and was decided as New with its own reason. No row was linked to an existing account, and all 61 child rows are linked to their parent.

## Notes

- **Website column:** the website is left blank when the page sits on a shared or city host (politie.be/<zone>, dortmund.de/feuerwehr). Exact-website matching would otherwise link every page on that host to one agency.
- **Fetching:** politie.be blocks plain fetches. The owner allowed Firecrawl for it (1 Nov 2026). That exception is not yet recorded in CLAUDE.md.
- **Look-alike holds:** names that look alike ("Veiligheidsregio …", "Berufsfeuerwehr …") are held as Needs a decision. They are different agencies, so the decision is New, with the zone number or website as the reason.
