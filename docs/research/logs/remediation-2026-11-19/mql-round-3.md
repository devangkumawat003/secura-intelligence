# MQL round 3 (19 Nov 2026)

Owner, 19 Nov 2026: "lets make MQL now". This round covers three things:

1. Gdańsk Regional State Fire Service HQ: find its people.
2. Undated TED notice pages: fix the date and re-check State Fire Service Headquarters.
3. Wrong auto-accepted dock facts: list them for the owner's Undo.

**What was written in this pass:**

- No facts, contacts, leads or undos.
- Two public gov.pl pages were saved through the app's normal save path (`saveWebSource`).
- One schema change (S-local-100) was applied to dev.
- Code was fixed in two places (below).

**The write script** is for the main session to run as the DB-test approver:

`/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/85e8a945-86d2-4156-a6f0-9717408ced82/scratchpad/mql-round-3.mts`

Its `DRY=1` run passed. Every quote and every set of date words was found on its saved snapshot. Every page date comes from the page's own text.

**Result if the script runs cleanly:** 2 new MQLs (Gdańsk, State Fire Service Headquarters). The board shows 10 MQLs today, so it would show 12.

## 1. Gdańsk Regional State Fire Service HQ (KW PSP Gdańsk, PL, Tier 2)

**Account:** `8821cb74`. It has a Verified DJI Dock 3 fact, `7a20104b`, and `lead_dock_problem` = null. The fact's proofs are:

- gov.pl KW PSP Gdańsk, 24.02.2026: "stacji dokującej DJI Dock 3"
- Dziennik Bałtycki, 26 Feb 2026

The account has no people yet. The only missing step is an approachable contact.

**Pages used:**

| Page | Date | Who |
| --- | --- | --- |
| gov.pl/web/kgpsp/narada-roczna-kadry-kierowniczej-psp-wojewodztwa-pomorskiego (`8be4ffe0`, saved today, Strong) | 04.03.2026 (now dated by the fix) | "Naradę otworzył pomorski komendant wojewódzki PSP nadbryg. Jacek Niewęgłowski, …" and "… zastępca pomorskiego komendanta wojewódzkiego PSP st. bryg. Błażej Chamier - Cieminski przedstawił …" |
| gov.pl/web/kwpsp-gdansk/szkolenie-specjalistyczne-dla-grupy-dronowej (`a1f5375e`, the dock proof page) | 24.02.2026 (dated by Part A) | "W szkoleniu również brał udział Zastępca Pomorskiego Komendanta Wojewódzkiego PSP st. bryg. Błażej Chamier Cieminski …" (the DJI Dock 3 training) |

**What the script does (Part B):**

1. **Nadbryg. Jacek Niewęgłowski**, pomorski komendant wojewódzki PSP (the head of the agency):
   - `add_mention` on `8be4ffe0`, then `create_person` (PL), then `add_employment` with the title "pomorski komendant wojewódzki PSP"
   - person_role fact, proof type `speaking`, dated 2026-03-04 from the words "4 marca 2026 roku w siedzibie Komendy Wojewódzkiej … odbyła się narada …"
   - one Strong origin, so the fact is Likely
   - `verify_employment` from that fact (page date 2026-03-04)
   - `add_contact` as **Decision maker**
2. **St. bryg. Błażej Chamier-Cieminski**, zastępca pomorskiego komendanta wojewódzkiego PSP (deputy head; technical, quartermaster and IT divisions; took part in the DJI Dock 3 training):
   - the same steps, on the same meeting page
   - plus a second proof from the dock training page, so two Strong origins make the fact **Verified**
   - `add_contact` as **Decision maker**
3. `qualify_lead(Gdańsk, Niewęgłowski, 7a20104b)`. The note cites the dock fact and the KG PSP page.

**Not found:** a named lead for the Pomeranian drone group (grupa dronowa, zespoły BSP, operator BSP, coordinator). I checked:

- the KW PSP Gdańsk news list
- the KG PSP news list, including "Rozwój systemów dronowych w PSP" (18.11.2026) and the BSP coordinators' meeting (07.11.2025), which name no one
- Polish web search

The drone training page credits only the press officer, mł. asp. Dawid Westrych (not a drone role). No Champion is proposed: no page shows a Verified "running" role.

**Not used:** Apollo has nobody at this agency (per the brief). No LinkedIn was used.

## 2. Undated TED notices (and gov.pl articles)

**Why the date was missing:**

- These pages were not saved by the TED collector. The TED API path (`collectors/rules/ted.ts`) always sets `publication-date`.
- They were opened through open-and-save, as plain web pages: research runs, Kundli and the Researcher, mostly rendered by Firecrawl.
- TED's notice pages carry no date in the HTML head (no `article:published_time`, no JSON-LD, no `<time>`). The date is only in the text, in the eForms "Notice information" block: "Data publikacji: 01/09/2026", "Publication date: …", "Datum zveřejnění: …".
- The older notice PDFs have a header instead: "OJ S 206/2021 22/10/2021".
- `extractMetadata` and Firecrawl's `publishedAt` found nothing, so `publish_date` stayed null.

**Same cause on gov.pl:** all 296 saved gov.pl pages are undated. The article's date is a line such as "24.02.2026" at the top of the text. This matters here: Gdańsk's dock training page and the KG PSP pages are gov.pl pages.

### Code fix (new pages)

- **New rule:** `src/modules/evidence/rules/page-date.ts` › `statedPageDate(url, text)`. It is pure and tested (`page-date.test.ts`, 21 cases).
  - **TED notice pages:** reads the line that starts with the eForms "Publication date" label in the page's language. There are 24 labels (`TED_PUBLICATION_DATE_LABELS`). Lines such as "Przewidywana data publikacji…" and "Dato for senere offentliggørelse…" are never read. If there is no label, it reads the older header "OJ S nnn/yyyy dd/mm/yyyy", but only when the issue year matches the date's year. Search-result pages are skipped.
  - **gov.pl `/web/<office>/<article>`:** reads a line that is only a date (dd.mm.yyyy), within the first four lines. News lists and paged or filtered addresses are skipped.
  - Two different dates on one page give no date.
- **Where it runs:** `src/modules/evidence/server/pages/save-web.ts`. `saveWebSource` and `saveRenderedWebSource` use the rule when the metadata gives no date. The text and hash are unchanged. Checked live: the KG PSP meeting page saved today got 2026-03-04.

### Audited path (pages saved before): S-local-100, applied to dev

- **Migration:** `supabase/migrations/20261120160000_s_local_100_page_dates.sql`. The entry is in `docs/schema-changes.md`.
- **RPC:** `set_page_date(item, date, words, reason)`.
  - Needs `confidence.override` or the service role.
  - Works only on an undated page.
  - The words must contain the date as written (hint `page_date_words`), and the caller quote-checks them on the snapshot.
  - Never accepts a future date.
  - Refuses a page that already has another date (hint `page_date_set`).
  - Audited: `source_item.publish_date` from null to the date, with the reason and the words.
- **Guard:** `source_item_guard` lets `publish_date` go from null to a date only inside this RPC. Everything else stays immutable.
- **DB test:** `tests/db/s-local-100-page-dates.test.ts` passes. The member is refused, wrong words and future dates are refused, the date is set once, and a direct update is still refused.

### Backfill (Part A of the script)

| | Pages | Dated from their text | Left undated |
| --- | --- | --- | --- |
| TED notice pages | 65 (+2 search pages) | 57: 48 by the eForms label, 9 by the OJ S header | 8: 2020–2023 notices in the old viewer (414572-2021, 538470-2023, 405908-2022, 601613-2020, 376636-2020, 61917-2020, 240245-2022) and one XML file (426265-2026) |
| gov.pl pages | 296 (+1 saved today) | 179 | 117 with no date line in the saved text: office home pages, contact lists, and articles saved without their header |

After the backfill the script runs `refresh_account_profile()`.

### State Fire Service Headquarters (KG PSP, PL, Tier 1)

**Dock fact `7847b989`** (`{"vendor":"DJI","model":"Dock 3"}`, Verified):

- Its proofs are TED 600834-2026 and 769098-2026: "zabudowę i integrację posiadanej przez Zamawiającego stacji DJI Dock 3" (fitting and integrating the DJI Dock 3 station the buyer already owns).
- After the backfill these pages are dated **01/09/2026** and **05/11/2026**.
- `lead_dock_problem` is `dji_dock_too_old` now and becomes null once the pages are dated. No future words, Dock stage null, not suppressed, no CRM link.

**Contact Wojciech Kruczek** (champion row `633a8a39`, Decision maker set by the rule):

- His job check is from **2025-03-14** (fact `d79bc3fa`). That is over 12 months, so `qualify_lead` would be refused with `not_verified_recently` even after the date fix.
- New proof: gov.pl/web/kgpsp/spotkanie-gfff-z-ministrem (`16ad7a4d`, saved today). "… komendant główny PSP nadbryg. Wojciech Kruczek podziękowali strażakom …"
- The page has no date line, but its text says "29 października 2026 roku w Akademii Pożarniczej odbyło się spotkanie …".
- So the script adds a person_role fact dated 2026-10-29 from those words (Likely, one Strong origin) and runs `verify_employment` from it. The job check becomes 2026-10-29.

**Then:** `qualify_lead(KG PSP, 633a8a39, 7847b989)`, but only if `lead_dock_problem` is null after Part A. Otherwise the script stops and says so.

**Worth the owner's eye:** both TED notices are "Plan zakupu" (purchase plans) for a light reconnaissance vehicle that will carry the HQ's own DJI Dock 3. The dock itself is owned ("posiadanej"), but the notices are plans. The DB gate counts the fact as live because no future words are quoted and Dock stage is not set.

## 3. Wrong auto-accepted dock facts, for the owner's Undo (nothing undone)

**Where to undo:** open the account page (`/accounts/<account id>`) and use the **Added automatically** card: Undo on the item, with a reason, or Undo for the whole batch. The same items are in Review queue › Added automatically.

| Account | What the account is | Fact | Batch | Proof | Undo |
| --- | --- | --- | --- | --- | --- |
| **DJI** (`09ce7228`, no country) | The drone maker. Created 18 Nov 2026 from a mention, already kind `vendor` | `42e40470` dock_deployment `{"vendor":"DJI","model":"DJI Dock"}`, Likely | `7e2e9b58` (1 item) | heise.de, 24 May 2023: "Das System umfasst eine Bodenstation, das DJI Dock" (DJI and Droniq's product launch) | Undo the batch |
| **TPI** (`5c8e508f`, PL) | Polish DJI Enterprise dealer. Created 18 Nov 2026, already kind `vendor` | `a557d61c` dock_deployment `{"vendor":"DJI","model":"DJI Dock 2"}`, Likely | `fa6e7a18` (1 item) | swiatdronow.pl, 13 May 2024: "nowa stacja dokująca DJI Dock 2 …" (TPI's DJI Enterprise Roadshow demo) | Undo the batch |
| **Police General Headquarters** (`a1b4f1d1`, PL, agency) | Komenda Główna Policji | `fc4c64ab` dock_deployment `{"vendor":"DJI","model":"DJI Dock 3"}`, Likely | `7bf27245` (**6 items**) | megadron.pl dealer blog, undated: "DJI Dock 3 automatyzuje ten typ operacji - dron startuje sam …" (generic sales text, not the police's dock) | Undo **this item only**. The batch also holds two drone stage facts, two drone tenders and a person_role (Komendant CBŚP) |

**Should DJI and TPI be blocked or marked as companies?**

- Both are already marked as companies (kind `vendor`), so neither can ever be a lead, and they are not on the lead board.
- Blocking is not needed: vendor accounts are kept on purpose (82 exist).
- The problem was the Auto-accept job, which did not check the account kind. That is now fixed in code (below).

**Today's auto-accepted dock facts:** 8, counting facts created plus evidence added in today's batches.

- 5 are on agencies: Gdańsk, State Fire Service HQ, Police General HQ, Region of Central Macedonia, and Croatian Mountain Rescue (evidence added).
- **3 are on non-agency accounts:** DJI and TPI (above), and **GeoAerospace** (`e3e763ea`, IE, vendor).
  - GeoAerospace's fact is `4e46846e` `{"vendor":"GeoAerospace","site":"near Poolbeg in Dublin"}`, Likely, batch `c5462e40` (1 item).
  - The proof is Maynooth University, undated: "Drone taking off … from the GeoAerospace dockstation near Poolbeg in Dublin". That is the company's own dock at a university exercise.
  - Undo the batch.
- **Also on a non-agency account, not a dock fact:** Citymesh (`ed7521eb`, BE, kind `si`, the integrator) got 2 stage facts today in batch `d90d2fd5`:
  - `9dd5d22a` (scope dock, Verified, from ERR Estonia about Citymesh's SENSE)
  - `f123672d` (scope drones, Likely, itdaily 2023)
  - Undo the batch.
- There are no auto-accepted facts on kind `other` accounts.

**Related, not auto-accepted:** State Fire Service HQ has a stage fact `6869406d` (Deployed, Likely, created 6 Nov) whose only proof is the same megadron.pl dealer blog. It is not in a batch, so it cannot be undone; a person would archive or reject it.

### Code fix: Auto-accept skips non-agency accounts

- `src/modules/extraction/server/auto-accept.ts` (facts step): accounts whose `kind` is not `agency` are skipped. They are reported with the new skip reason `not_an_agency` (`rules/auto-accept.ts`) and recorded as looked at, so the rotation moves on. Their suggestions stay in the Review queue for a person.
- Today 5 vendor accounts, 1 integrator and 4 `other` accounts have open AI suggestions.
- The running radar or Auto-accept process picks this up only after it reloads its code. It was not restarted here.
- **Not changed:** the name-linking step and the contact-status step do not check the account kind.

## Files

- Code:
  - `src/modules/evidence/rules/page-date.ts` and `page-date.test.ts`
  - `src/modules/evidence/server/pages/save-web.ts`
  - `src/modules/evidence/index.ts`
  - `src/modules/evidence/CLAUDE.md`
  - `src/modules/extraction/server/auto-accept.ts`
  - `src/modules/extraction/rules/auto-accept.ts`
- Schema: `supabase/migrations/20261120160000_s_local_100_page_dates.sql` (applied to dev) and `docs/schema-changes.md` › S-local-100
- Test: `tests/db/s-local-100-page-dates.test.ts`
- Checks run: vitest on evidence and extraction (1,393 passed), `tsc --noEmit` clean, eslint clean on the changed files. `npm run db:types` was **not** run, so the script calls `set_page_date` with a cast.
