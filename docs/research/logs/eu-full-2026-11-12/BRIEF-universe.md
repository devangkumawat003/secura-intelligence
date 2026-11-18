# Brief: build the full account list for a leads-first country (owner, 12 Nov 2026)

Owner (12 Nov 2026): full research on all European accounts, and **"yes, build them too"**: the countries that only have their leads-first accounts (2–16) get their full account list now. After that, the sweep (`BRIEF-sweep.md`) runs on the new accounts.

You build the account list for the country (or countries) named in your task. This is **agent-rules Layer 1**, nothing more.

## Read first
1. `CLAUDE.md`: Hard constraints, Data rules ("Mentions before records", matching), owner decision 17.
2. `docs/research/method/agent-rules.md`: Reuse Phase 0, Scope, Layer 1, Tools, Hard rules. **Follow its Hard rules exactly.**
3. The worked example, Norway:
   - `scripts/seed/universe/eu/no-*.json` (the format)
   - `scripts/seed/make-universe-eu.ts` (read it; it makes the CSVs)
   - `scripts/research/import-universe.mts` (upload / approve)
   - `scripts/research/set-parents.mts`
4. Your country's Phase 0 map `docs/research/<cc>/country-map.md`:
   - **§B, the accounts.** It lists the bodies per segment with saved proof pages.
   - §C, who buys. It tells you the buying level.
   
   Also read `<cc>/leads.md` and `scripts/seed/universe/eu/<cc>-leads*.json` (already imported). **Do not edit country-map.md, manual-sources.md or leads.md.**
5. Agency types: `src/modules/accounts/rules/agency-type.ts` (read only).

## Scope: every public-safety segment (decision 17)
- police (national, regional, local)
- fire
- civil protection and emergency management
- search and rescue (mountain, water)
- EMS and ambulance
- coast guard and border guard
- customs
- prisons
- military police and gendarmerie
- ports and airports
- regions and provinces
- municipalities and cities
- forestry and environment

## Steps
1. **Check what already exists.** Query the accounts already in the app for your country:
   ```
   npx supabase db query --linked -o csv "select id, canonical_name, native_name from account where country_code='<CC>' and merged_into_id is null"
   ```
   Also check `scripts/seed/universe/eu/<cc>*.json`.
2. **Build each missing segment** as `scripts/seed/universe/eu/<cc>-<segment>.json`, plus `<cc>-not-included.json` for bodies you deliberately leave out (with the reason). Every row needs:
   - the exact native name
   - an official proof page (save it with `./scripts/research/sweep.sh save <CC> <cc>-full-uni <url> --lang xx` if §B's page id is missing)
   - the national register number where one exists
   - the parent where one exists
   - the region only from a register address, otherwise blank
   
   Never invent a value.
3. **Very large lists:** take the buying level the map names. Write the choice and the count you left out in your notes. Examples:
   - France: SDIS (~97), DDSP / police nationale structures, gendarmerie regional bodies, préfectures (~101), polices municipales of the larger communes (cut ≥ 20,000 inhabitants or the list §B gives), ports and airports, prisons (DAP list)
   - Italy: Vigili del Fuoco comandi provinciali, questure, prefetture, regioni, Protezione civile regionale, polizia locale of capoluoghi
   - Spain: comunidades, diputaciones/consorcios de bomberos, policías autonómicas, policía local of larger municipios, Salvamento Marítimo, puertos (Puertos del Estado), AENA airports
   - Poland: KW PSP + KM/KP PSP, KWP police, voivodeships, powiats as the map says
   
   Keep the order: national bodies, then regional, then local.
4. Make the CSVs with `make-universe-eu.ts`. Import with:
   ```
   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/import-universe.mts upload <csv…>
   ```
   then `approve <batchId…>`. Parents first.
   - Look-alikes: add as New with a written reason.
   - **Exact same-name matches stay for the owner** (list them).
   - Fix missing parents with `set-parents.mts` as Norway did.
5. **After the import, write `docs/research/logs/eu-full-2026-11-12/<cc>/worklist.txt` and `worklist.csv`.** They hold the new accounts with no research yet, in the same format as the existing worklists (`id,agency_type,name`), sorted police → fire → civil protection / SAR → border / customs → ports and airports → EMS → prisons → environment → regional → municipalities. The sweep agent picks them up from there.

## Rules
- Your own feed slug: `<cc>-full-uni`.
- **ONE script at a time, in the foreground.**
  - No background jobs.
  - No `until pgrep` loops.
  - No helper agents.
  
  Ten agents share a 16 GB laptop.
- Firecrawl: no cap. Prefer the official list pages (registers, ministry lists, open-data CSVs) because one page proves many rows.
- No LinkedIn, Facebook, Instagram or X. No logins. Never solve a bot check. No Apollo.
- No edits under `src/`, no migrations, no commits. Don't touch other countries.
- You create accounts only through the universe import, never by direct writes.

## Output (in `docs/research/logs/eu-full-2026-11-12/<cc>/`)
- **`universe-notes.md`, with a "Where I stopped" line at the top:**
  - per segment: the source list, count imported, count left out and why
  - batch ids
  - look-alikes and exact matches left for the owner
  - parent fixes
- `worklist.txt` and `worklist.csv` for the sweep.
- **Your final reply:** accounts imported per segment, batch ids, cuts made, owner decisions.
