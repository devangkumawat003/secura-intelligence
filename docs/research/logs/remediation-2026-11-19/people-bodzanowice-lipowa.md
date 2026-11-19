# People at Bodzanowice Volunteer Fire Brigade and Lipowa Municipality (19 Nov 2026)

Owner-approved task (19 Nov 2026). Both accounts have a Verified DJI dock fact and no contacts, so each is one step from MQL. The aim was to find who runs the drone and dock programme and who decides, using public pages only.

**Nothing was set or qualified.** No contact status was set, no person was created, no account was qualified and no app code changed. Pages went through the app's save path (`openAndSave` / `saveRendered` → `add_source_item`, feed `research:pl:people-voice`, with the account as hint). They were read with the app's reader action (`readPageWithAiAction`, signed in as the DB-test approver). The temp scripts are deleted.

## Result in one line

People who decide were found at both accounts, all on the agency's own pages or a public registry. **No page names a person running the drone or dock programme at either account.** The reader proposed no people rows: its rule is "people the page names with a role at this agency in the drone programme" (reader v7). The pages that name these people are board or office pages with no drone words. So any contact here has to be added by a person (manual twin, `add_contact`), quoting the saved pages below.

## Bodzanowice Volunteer Fire Brigade (OSP Bodzanowice, `b86e62bc`)

The dock buyer is Gmina Olesno. The handover pages say "Liderem projektu jest Gmina Olesno"; the OSP is a project partner. Gmina Olesno is not an account (its name waits in Match review).

| Person | Title (Polish → English) | Page (saved item) | Quote (from the saved text) | Date | Looks like |
| --- | --- | --- | --- | --- | --- |
| Jan Józef Bensz | Prezes → President (of the OSP board) | rejestr.io KRS 0000032308 [`58551f90`] | "- Jan Józef Bensz … Od 7 października 2021 r. … PREZES" | Register entry valid from 17 Jun 2026 ("Dane aktualne, po dokonaniu wpisu nr 8, obowiązujące od 17 czerwca 2026 r."); in the role since 7 Oct 2021 | **Decision maker.** Signs for the OSP together with the treasurer ("współdziałanie prezesa i skarbnika") |
| Robert Józef Roj | Naczelnik → Chief (operational head of the unit) | same [`58551f90`] | "- Robert Józef Roj … Od 7 października 2021 r. … NACZELNIK" | as above | **Decision maker** (commands the unit that holds the Dock 3). The most likely drone programme owner, but no page shows him speaking about the drones, so he is not a Champion yet |
| Artur Józef Kik | Zastępca naczelnika → Deputy chief | same [`58551f90`] | "- Artur Józef Kik … Od 17 czerwca 2026 r. … ZASTĘPCA NACZELNIKA" | In the role from 17 Jun 2026, one week after the drones arrived (10 Jun 2026) | Neither yet; worth checking as the possible drone lead |
| Piotr Gręda | Burmistrz Olesna → Mayor of Olesno (Gmina Olesno, the project leader and buyer) | olesno.pl/13215 [`c759612d`]; platformazakupowa.pl award notice for the drone lot [`628bae9e`] | "Burmistrz Olesna Piotr Gręda podpisał umowy na dostawę specjalistycznego sprzętu…" (c759612d); award notice for "zadania częściowego nr 4" (the two drones for OSP Bodzanowice), signed "Burmistrz Olesna … Piotr Gręda" (628bae9e) | Award notice dated "Olesno, dnia 18.05.2026 r."; contracts 19–28 May 2026 | **Decision maker for the buyer**, but he works at Gmina Olesno, not the OSP. He only counts for this account if the owner decides the buyer's mayor counts. The reader already proposed him on 10 Nov ("Burmistrz Olesna", proof `signing`), parked under the name "Gmina Olesno" (mention `272fbd56`, person name `3dc6e5d1`) in Match review |

Also on the pages, but not proposed:
- **Michał Junik**, "prezes" of SNH Group sp. z o.o., trained the firefighters at the handover. He is vendor staff, never an agency contact. The reader's attempts to propose him were dropped.
- **Gizela Pakuła** (secretary, sekretarz) and **Leonard Bensz** (treasurer, skarbnik) are on the KRS board. They are not drone roles.
- **Lidia Konieczko** is the Olesno procurement contact. Only her email address is on the TED notices.

## Lipowa Municipality (Gmina Lipowa, `b4051ce6`)

The Dock 3 set belongs to the gmina itself: "1 zestaw ze stacją dokującą DJI Dock 3", and "Cztery osoby ukończyły specjalistyczny kurs pilota STS", which SzczyrkInfo (8 Oct 2026) calls "czterech pracowników". The four trained staff are not named anywhere we can fetch. The tender was run by the lead partner, Gmina Węgierska Górka.

| Person | Title (Polish → English) | Page (saved item) | Quote (from the saved text) | Date | Looks like |
| --- | --- | --- | --- | --- | --- |
| dr Bogusław Wyleciał | Wójt Gminy Lipowa → Head (mayor) of Lipowa Municipality | lipowa.pl/kierownictwo-urzedu [`d0807122`]; bip.lipowa.pl/item/1843 [`abd6cb0c`]; lipowa.pl ZOSP RP page [`f0b4f56e`] | "**Wójt Gminy Lipowa** … **dr Bogusław Wyleciał**" (d0807122); BIP notice created 2026-11-03 by "Bogusław Wyleciał" (abd6cb0c) | Office page undated; BIP notice 3 Nov 2026 | **Decision maker** |
| mgr inż. Marcin Zyzak | Zastępca Wójta Gminy Lipowa → Deputy mayor | lipowa.pl/kierownictwo-urzedu [`d0807122`] | "**Zastępca Wójta Gminy Lipowa** … **mgr inż. Marcin Zyzak**" | undated | Decision maker (deputy) |
| Mariusz Gruszka | Inspektor, Sprawy Obrony Cywilnej, Zarządzania Kryzysowego i Spraw Obronnych → Inspector for civil defence and crisis management | lipowa.pl/samodzielne-stanowiska [`83c9084e`]; ZOSP RP page [`f0b4f56e`] ("Sekretarz: Mariusz Gruszka") | "Mariusz Gruszka – Inspektor" under "Sprawy Obrony Cywilnej, Zarządzania Kryzysowego i Spraw Obronnych" | undated | Possible **Champion** (crisis management is where a gmina dock usually sits), but no page links him to the drones. **Caution:** on 3 Nov 2026 the Wójt advertised the post "Inspektor/Inspektorka ds. obrony cywilnej i zarządzania kryzysowego" (abd6cb0c), so this job may be changing hands |
| Jan Binda | Komendant Gminny (ZOSP RP, Lipowa) → Municipal fire commander (volunteer brigades) | lipowa.pl ZOSP RP page [`f0b4f56e`] | "Komendant Gminny: Jan Binda" | Meeting "16 maja" (year not stated on the page; the page has no publish date) | Decision maker for the OSP side. The firefighters ("druhowie") are training on the drones |
| Grzegorz Habdas | Prezes Oddziału Gminnego ZOSP RP → President of the municipal volunteer fire association | same [`f0b4f56e`] | "Prezes: Grzegorz Habdas" | as above | Decision maker (association), not a drone role |

Also on the ZOSP page: "Wojciech Góra – kierownik Zespołu Zarządzania Kryzysowego". The page does not say which body he works for (probably the county), so he is not listed as a Lipowa contact.

## What the app now holds

- **New saved pages:**
  - `58551f90`: KRS board, re-rendered. The 10 Nov copy `92a6e1a1` had lost every name.
  - `d0807122` and `83c9084e`: the Lipowa office pages, re-rendered. The earlier copies `f923d2f4` and a 19 Nov copy `ca8a6a4e` held only the accessibility menu.
  - All three went through `saveRendered`, the same path as `openAndSave`'s Firecrawl fallback, at the page's own address, so they are new versions. The other pages were already saved on 10 Nov.
- **Reader runs (19 Nov):**
  - 0 suggestions on `c759612d`, `92a6e1a1`, `f0b4f56e`, `f923d2f4`, `ca8a6a4e`, `58551f90`, `d0807122` and `83c9084e` (no drone role on these pages).
  - `628bae9e` (drone award notice) gave 3 new account rows (tender reference, tender title, date "2026-05-18"), all Pending review. No new people rows: Gręda's 10 Nov rows were already there.
- **Not fetchable:** Facebook posts that may name the drone operators. They are flagged in `docs/research/pl/manual-sources.md` rows 31–32:
  - the OSP Bodzanowice-KSRG page, whose board post reads "Wiceprezes-naczelnik - Robert Roj";
  - the Gmina Lipowa drone posts.

  Firecrawl refuses facebook.com. The owner can paste them in.

## For the owner

1. **Bodzanowice:** add **Robert Roj** (Naczelnik) and/or **Jan Bensz** (Prezes) as contacts from `58551f90`. This needs a job check: the register entry is valid from 17 Jun 2026, within 12 months. Either can be a Decision maker for rule 9.12.
2. **Lipowa:** add **dr Bogusław Wyleciał** (Wójt) from `d0807122` as Decision maker. The BIP notice of 3 Nov 2026 is the newest dated page naming him in office.
3. **Champions:** for a real Champion at either account, the drone operator is needed. That is the OSP naczelnik's team, or Lipowa's four STS-trained staff, possibly Mariusz Gruszka. Only the Facebook posts in manual-sources rows 31–32 might name them.

## Follow-up: add the two Decision makers and qualify (19 Nov 2026), NOT DONE

The coordinator passed on the owner's approval: add Robert Józef Roj and dr Bogusław Wyleciał as Decision makers through the manual twin, then qualify both accounts. **The write run was blocked by the session's permission check before it started, so nothing was written.**
- No mention, person, job, fact, contact or lead was created.
- **MQL count is unchanged at 7** (`v_lead_board`, `lead_state` 'mql', checked before the attempt).

### Checked before the write (dry run, no writes)

**Saved snapshots:** every quote and date phrase below is on its page. `checkQuote` finds each one exactly once, and `statedDateMatches` accepts both dates.

**Gate inputs:**

| Account | Tier | Dock fact | `v_lead_board` missing | Suppressed |
| --- | --- | --- | --- | --- |
| Bodzanowice | 1 | `faae163e` | only `approachable_champion` | no |
| Lipowa | 2 | `f293e8ad` | only `approachable_champion` | no |

`lead_dock_problem` returned nothing for either dock fact.

### Prepared plan, as the DB-test approver, all audited RPCs

The script is kept outside the repo at `/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/85e8a945-86d2-4156-a6f0-9717408ced82/scratchpad/dm-bl.mts`. With `DRY=1` it only runs the checks.

**Robert Józef Roj** (Bodzanowice Volunteer Fire Brigade):
1. `add_mention` (person) on `58551f90`, then `create_person` from that mention. Country PL; reason "Owner 19 Nov 2026: Naczelnik (Chief (head of operations) of OSP Bodzanowice), named on KRS 0000032308 board on rejestr.io …".
2. `add_employment`: title "Naczelnik", start 2021-10-07 ("Od 7 października 2021 r.").
3. `person_role` fact through `createFactFromProofWith` (create_claim → add_evidence → set_claim_date).
   - Value: roleTitle "Naczelnik", proofType `signing`.
   - Quote: "- Robert Józef Roj / Od 7 października 2021 r. / NACZELNIK".
   - Date: 2026-06-17, from the words "obowiązujące od **17 czerwca 2026 r.**".
   - Its only origin is rejestr.io (Strong), so the fact will be **Likely**. That is enough for a job check and a Decision maker.
4. `verify_employment` from that fact. The proof page has no publish date, so the job check takes the stated date, 17 Jun 2026: within 12 months.
5. `add_contact` as `decision_maker`.
6. `qualify_lead` with the dock fact `faae163e`.

**dr Bogusław Wyleciał** (Lipowa Municipality):
1. `add_mention` on `d0807122` ("dr Bogusław Wyleciał"), then `create_person` (full name "Bogusław Wyleciał").
2. `add_employment`: title "Wójt Gminy Lipowa", no start date (none on a saved page).
3. `person_role` fact, value roleTitle "Wójt Gminy Lipowa", proofType `signing`. Proofs:
   - abd6cb0c: "Lipowa, dnia 03.11.2026 r. / Wójt Gminy Lipowa ogłasza nabór na stanowisko urzędnicze"
   - abd6cb0c: "2026-11-03 Bogusław Wyleciał" (the notice's author)
   - d0807122: "**Wójt Gminy Lipowa** / **dr Bogusław Wyleciał**"
   - f0b4f56e: "Obecny na zjeździe Wójt Gminy Lipowa, Bogusław Wyleciał, …"

   Date 2026-11-03 from "Lipowa, dnia 03.11.2026 r.". The pages are on two hosts (bip.lipowa.pl, lipowa.pl), so the fact should be **Verified**.
4. `verify_employment`: job check 3 Nov 2026.
5. `add_contact` as `decision_maker`.
6. `qualify_lead` with the dock fact `f293e8ad`.

Reasons and the note are as the owner asked:
- contact: "Owner 19 Nov 2026: <title> (<English>), from <page>"
- qualification: "Decision maker confirmed from public register/municipality pages, owner 19 Nov 2026"

### Open points for the owner

- **No proof type fits a register or office listing.** The closed list is quoted / named_in_case_study / speaking / filmed / posting / signing; the plan uses `signing`.
  - It fits Wyleciał: he issued the BIP notice.
  - It is a stretch for Roj, who is listed on the KRS board. Under KRS the OSP is represented by the prezes and skarbnik together, not the naczelnik.
  - If you prefer, use Jan Józef Bensz (Prezes) for Bodzanowice instead: he is one of the people who sign for the OSP.
- **To run it:** allow the run, then execute the script as written. Afterwards, check the MQL count on `v_lead_board`.
