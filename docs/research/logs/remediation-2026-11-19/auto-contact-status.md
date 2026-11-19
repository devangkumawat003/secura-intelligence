# Contact status from accepted facts (19 Nov 2026)

Owner: "Yes, build it". No reader prompt proposes a contact status, so the Auto-accept contact lane set nobody. A code rule now suggests Champion or Decision maker from facts already on the account, and the Auto-accept job can set it with the same RPCs, signed in as the Auto-accept user, inside the account's batch (Keep / Undo, decision 23). Schema change **S-local-96**, applied to dev.

**Nothing was switched on.** `auto_accept_contacts` is still off. The radar and the proxy were not touched. Nothing was committed.

## 1. What the rule does

`suggestContactStatus` in `src/modules/extraction/rules/contact-status-rule.ts` (pure, 96 table tests):

- **Champion** needs a live, Verified (`coalesce(confidence_override, confidence)`) fact about this person at this account, plus a current job there. The fact is either:
  - a `person_role` with `championRole: running` whose words show drone work: a supporting quote, the fact's title, the job title, or another fact of the person at the account names drones, BVLOS or DFR (added after the spot-check, see § 4), or
  - an `appearance` where the person spoke (speaker, panellist, keynote) at a drone event within 24 months (the owner's 18 Nov thought-leadership rule).

  The DB guard `contact_has_proof` passes by construction.
- **Decision maker** needs a live `person_role` fact (Verified or Likely) whose own title (`roleTitle`, the words from the saved page) names the head or deputy head of the agency, plus a current job there.
- **Never:** over a status a person set (origin manual), over one a person kept or undid, for a blocked person, over Not relevant, or a status equal to or lower than the current one. The rule never sets Not relevant or Drone advocate.
- **Job check:** when the job has never been checked, or was last checked over 12 months ago, the job calls `verify_employment` from the person's newest dated proof fact (page date, S-local-61), but only if that date is within 12 months. Otherwise it leaves the job alone, so the MQL does not pass.

**My choice on the title proof:** a Decision maker needs a `person_role` fact at the account (Likely or better) that carries the head title in its own words. A title that sits only on the job record, with no fact behind it, never sets a status. The rule reads the fact's `roleTitle`, not the job title, so the title we match is always the one on a saved page.

### Head-title list

The list is `src/shared/agency-head-titles.ts`, kept like `@/shared/drone-words`: one list, per language, extended only by a person. It covers en, nl, fr, de, no, da, sv, fi, is, pl, cs/sk, es/ca, it, pt, tr, hu, hr/sr/sl, ro, lt/lv/et, sq, el and bg.

Entries can be narrowed in four ways:

- **`exact`:** the word must be the whole title. A bare "commandant" counts only at a fire agency.
- **`agencyTypes`:** a mayor counts only at a municipality, a director-general never at a ministry or a regional government.
- **`accountNameHas`:** a Polish *prezes* or *naczelnik* counts only at an OSP, a Norwegian *politidirektør* only at Politidirektoratet.
- **`countries`:** a Danish *politidirektør* counts at any Danish police district.

Deputies count: either a deputy entry, or a deputy word right before a head title (deputy, adjunct, stellvertretende, vara-, assisterende, zastępca, waarnemend, acting …).

These are refused anywhere in the title: former / ancien / tidligere …, assistant, duty / vagthavende, station, watch, vice questore. Bare "Director", "Commander", "Branddirektor" and "Leitender Branddirektor" are left out because they are ranks or department heads.

## 2. Where it runs

- **Planner:** `planContactStatuses` in `src/modules/extraction/server/contact-status-plan.ts`. It loads every person × account with a live person_role or appearance fact, together with their jobs, contact rows, Keep/Undo reviews, blocks, proof quotes and page dates. It orders the accounts like this:
  1. accounts this run touched
  2. Verified DJI dock
  3. open DJI dock suggestions
  4. the rest, in a rotation that moves every 10 minutes
- **Job:** `runAutoAcceptJob` contact lane, step 3b, after the AI suggestions. It handles at most `maxAccounts` accounts per run (100 in the radar lane) and calls `add_contact` / `set_contact_status` with `p_basis_claim_id`, then the job check. Each account it touches gets a score refresh and the existing `qualify_lead` step (`auto_qualify` is on).
- **Schema (S-local-96):**
  - `champion.contact_status_origin` gains `rule`.
  - `set_contact_status` and `add_contact` take `p_basis_claim_id`. They accept it only inside an Auto-accept batch, only for Champion or Decision maker, and only when the fact is a live Verified or Likely person fact about this person at this account. They refuse it over a person's status or Not relevant, and for the same or a lower status.
  - The audit reason names the fact. Undo restores the earlier status through the S-local-51 trigger.
- **Screen:** the Contact record shows "Added automatically" (the existing Auto-accept words) for origin `rule`. Before this, an unknown origin would have shown "Set by hand".

## 3. Dry run (19 Nov 2026, dev; nothing written)

`npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/auto-contact-status-dry.mts --out …/auto-contact-status/dry-run.json`

| | |
| --- | --- |
| person × account pairs with a live person fact | 262 |
| **would set Champion** | **5** |
| **would set Decision maker** | **39** |
| accounts | 44 (one person each) |
| left alone: no fact that qualifies | 177 |
| left alone: a person set the status | 32 |
| left alone: no current job | 9 |
| job checks it would make (a proof dated ≤ 12 months) | 10 |
| jobs it cannot check (no proof dated within 12 months) | 32 |

**Accounts with a Verified DJI dock (3):**

| Account | Person | Status | Words it read | MQL? |
| --- | --- | --- | --- | --- |
| State Fire Service Headquarters (PL) | Wojciech Kruczek | Decision maker | "komendant główny Państwowej Straży Pożarnej" (Verified) | No: the dock's newest proof is too old (`dji_dock_too_old`) |
| Metropolitan Police Service (GB) | Laurence Taylor | Champion | running, "the national lead for drones" (Verified) | Already a lead |
| Police zone CARMA (BE) | Frank Mulleners | Decision maker | "korpschef" (Likely) | No: with sales in FlytForce |

**Accounts with an open DJI dock suggestion (4):** Police zone Wavre (chef de corps), Police Commissioner for Northeast Iceland (lögreglustjóri), Hamburg Police (Polizeipräsident) and Belgian Federal Police (commissaire général). Each would become a Decision maker, and each would still need a Verified DJI dock to be an MQL.

**Titles matched:** korpschef 9, commandant 3 (fire only), brannsjef 2, and 1 each of:

- **Belgium, Netherlands:** chef de corps, chef de zone, korpsoverste, zonecommandant, commandant van brandweer, directeur veiligheidsregio, commissaire général
- **Germany, Austria:** Polizeipräsident, Oberbranddirektor, Amtsleiter der Berufsfeuerwehr, stellvertretende Leiter der Feuerwehr (deputy), Flughafen-Geschäftsführer, Geschäftsführer (Bergrettung)
- **Nordics and Iceland:** varabrannsjef (deputy), daglig leder og brannsjef, ordfører, beredskabschef, förbundsdirektör, lögreglustjóri
- **UK, Luxembourg:** chief constable, chief fire officer, Director General
- **Central and Eastern Europe:** komendant główny, policijos generalinis komisaras, minister vnútra

The Champions are Laurence Taylor (Met), Taryn Evans (NPCC), Chris Stagg (Hampshire), Remco Aagtjes (Netherlands Police) and Filip Rasschaert (Police zone Gent), all from Verified "running" facts.

**MQLs: none would be created.** Of the 44 accounts:

- 36 lack a live, recent Verified DJI dock.
- 4 are not on the lead board at all.
- 2 are with sales in FlytForce (CARMA, NPCC).
- 1 is already a lead (Met).
- 1 has a dock proof that is too old (PSP HQ).

In short, the rule mostly finds heads of agencies that have no Verified DJI dock yet.

## 4. Spot-check (I read the proof words of all 45 first-run suggestions)

Wrong, now fixed:

1. **Christian Schnepf, Feuerwehr München → Decision maker (wrong).** The proof says "Leitender Branddirektor bei der Feuerwehr München". That is a rank in Germany; the head is the Oberbranddirektor (Wolfgang Schäuble, also suggested, correct). "Branddirektor" and "Leitender Branddirektor" are removed from the list.
2. **Bert Michielsen, Brandweerzone Rivierenland → Champion (wrong basis).** The only quote of his "running" fact is about the fire zone in general; no drone word. The Champion check now needs drone words. He now becomes a Decision maker (zonecommandant, which is correct).

Two more list fixes came from the head titles on job records:

3. **"Regionpolischef Polisregion Nord"** at the national Swedish Police Authority would have matched. Regionpolischef now counts only at a police region account.
4. **"direttore generale PC di Regione Calabria"** at a regional government would have matched. Director-general and CEO words no longer count at ministries or regional governments.

Each fix has a test row built from the real case.

**Uncertain, left in:** Benoit Filippi, "commandant", Zone de Secours Hainaut Centre (BE). In Dutch, "commandant" of a fire zone is its head (Noord-Limburg and Midden- en West-Brabant are both right), but in French it can be a rank. Please confirm, or I restrict bare "commandant" to Dutch-speaking regions.

**Correct but possibly out of date:** the title comes from an old page (2016–2023), so the person may have moved on:

- Twente 2022
- Midden- en West-Brabant 2018
- Northumbria 2023
- Norfolk 2018
- Nordjylland 2018
- Gauldal 2018
- Salten 2017
- Seraing 2016
- VR Noord-Holland Noord 2021
- Paderborn 2023
- Ålesund 2022

None of these can become an MQL, because the job check needs a proof dated within 12 months. If you want, I can also require the title's page to be from the last 24 months before setting the status.

Everything else I read is right. That includes the deputy rows (Essen's stellvertretende Leiter, Ålesund's varabrannsjef) and the Slovak Minister of the Interior at the ministry account.

## 5. Where the gap is (for the owner)

- **Facts, not titles, are the limit.** Of 3,202 current jobs, only 232 have a Likely-or-better person fact behind them.
  - 552 more jobs carry a head title with no fact behind them.
  - 9 of those are at Verified DJI dock accounts, and 4 of those have a job checked in the last 12 months: the Swedish rikspolischef, the Swedish deputy national police commissioner, a deputy komendant główny at PSP HQ, and the alcalde of Sant Josep.
  - These jobs came from the events research, so the title is in an accepted event appearance's own words on a saved page, but not in a fact. Allowing "the title in an accepted event appearance's words" as the proof would turn them into Decision makers. That is your call; I did not build it.
- **Event speakers.** 1,732 people are kept speakers or panellists at events, and 65 of their current jobs are at Verified DJI dock accounts (14 accounts). None of these talks is an `appearance` fact: 0 of 2,470 event appearances link to a claim, including the 2,045 kept speaker and panellist rows. So the Champion guard cannot pass for them.
  - On 18 Nov you approved the events loader saving each appearance as an `appearance` fact. Once that is done, this rule makes those people Champions with no further change.

## 6. Verification

- Rule tests: `npx vitest run src/modules/extraction/rules/contact-status-rule.test.ts`, 96 passed.
- `npx vitest run src/modules/extraction src/modules/champions src/shared`: 1,458 passed.
- `npx tsc --noEmit`: no errors in src, scripts or tests. The only errors are in other sessions' scripts under `docs/` and in a scratchpad.
- `eslint` on every touched file (with the repo's suppressions): clean.
- DB tests: `RUN_DB_TESTS=1 npx vitest run tests/db/s-local-96-contact-status-rule.test.ts tests/db/s-local-33-contact-status.test.ts tests/db/s-local-51-auto-accept.test.ts tests/db/s-local-61-job-checks.test.ts`, 24 passed. The new test covers:
  - anon refused, and a person outside a batch refused
  - the bot sets Decision maker with origin rule and the fact named in the audit; Undo restores Not checked yet
  - Champion from a Likely fact refused by the guard; Champion from a Verified running fact accepted
  - same or lower refused, a person's status refused, another person's fact refused
- Job dry path: `scripts/dev/auto-accept.mts --preview --contacts --accounts 5 --names 0` lists 5 contact statuses with the DJI accounts first.

## 7. Files

- `src/shared/agency-head-titles.ts` (new): the word list
- `src/modules/extraction/rules/contact-status-rule.ts` and `.test.ts` (new); exports in `src/modules/extraction/index.ts`
- `src/modules/extraction/server/contact-status-plan.ts` (new); export in `src/modules/extraction/server.ts`
- `src/modules/extraction/server/auto-accept.ts`: contact lane step 3b, `previewContacts`, `contactStatuses` report lines
- `supabase/migrations/20261120120000_s_local_96_contact_status_rule.sql`, `tests/db/s-local-96-contact-status-rule.test.ts`, `src/shared/db/types.ts` (regenerated: the two new parameters only)
- `src/modules/champions/rules/vocab.ts`, `rules/contacts.ts`, `server/contacts.ts`, `server/contact-panels.tsx`: origin `rule`, shown as "Added automatically"
- `scripts/dev/auto-contact-status-dry.mts` (new), `scripts/dev/auto-accept.mts` (`--contacts`)
- Docs: `docs/schema-changes.md` (S-local-96), `src/modules/extraction/CLAUDE.md`, `src/modules/champions/CLAUDE.md`
- Dry-run data: `docs/research/logs/remediation-2026-11-19/auto-contact-status/dry-run.json`

**To switch it on (the main session or the owner):** turn on `auto_accept_contacts`. The next radar `accepting` run then sets these 44 statuses in each account's batch, and each one appears under Added automatically with Keep / Undo.

---

## 8. Addendum (19 Nov 2026, later): kept event talks become facts; event pages as title proof

The owner approved all three:

- **(a)** The main session switched `auto_accept_contacts` on and restarted the radar. Since then the contact lane has set **44** statuses live (origin `rule`, each under Added automatically).
- **(b)** Turn kept event talks into facts.
- **(c)** Event pages count as title proof for Decision maker.

(b) and (c) are built as code the Auto-accept job runs. **Nothing is switched on:** the new switch `auto_accept_events` (Settings › Auto-accept, label "Speakers", the standard event-marketing term) was created **off**. Nothing was committed, and the radar and proxy were not restarted.

### What the job does (schema S-local-97, applied to dev)

For each kept speaker or panellist row it checks:

- the row has its organiser page and words, and no proof fact yet;
- the person has **one** current job, at an **agency** account, that started before the talk;
- the edition is within 24 months back or 12 months ahead (a published programme);
- the words are on the saved page (`checkQuote`) and name the person.

Then:

- **(b) Talk fact** (`appearance`): written when the words, the topic or the event's name name drones, a dock, BVLOS or DFR. It is not written when the talk is only about counter-drone or drone detection, a light show, delivery or underwater drones, unless the text also names a dock, DFR / BVLOS or the agency's own drone team.
  - The summary reads like the existing facts: `Speaker at DroneTech World Meeting 2025 (Toruń, 2025-10-28): "…"`.
  - It is dated from the words only when they state a date. Otherwise the contact rule uses the edition's date.
- **(c) Title fact** (`person_role`, proof type speaking): written when the words right next to the name carry an agency-head title of that account. Same `matchHeadTitle` list and limits. The words after the name win over the words before it, which can belong to the previous person in a list.
  - The rule reads these title facts exactly like a page's person_role fact. So (c) works without a new kind of proof: the title is a fact on a saved page.

**Write path** (no new one). As the Auto-accept user in the account's batch:

1. `propose_answer` (origin import; group key `event:<appearance>:talk|title`)
2. `createFactFromProofWith` (`create_claim` → `add_evidence` → `set_claim_date`)
3. `decide_answer` accepted
4. `link_appearance_proof` (new RPC; sets `event_appearance.evidence_claim_id`)

Each fact is a batch item with Keep / Undo. Undo archives the fact and marks the answer undone, and the talk is never proposed again. The DB test proves this.

**How a talk fact becomes Verified:** I used the **audited override** (`set_confidence_override('verified')`) with the reason "Thought leadership (owner, 18 Nov 2026): a talk named on the organiser's programme proves the person's drone work on its own". It is applied only to a Likely talk fact the write itself created.

I picked it because it already exists and touches one fact. A tier rule for organiser pages would have changed every fact on those pages, including dock and stage facts. The cost: the fact page shows the label as set by hand, with the Auto-accept user's name and that reason.

Title facts keep their page's tier (Strong → Likely), which is enough for Decision maker.

**Order and cap:** Verified DJI dock accounts first, then open DJI dock suggestions, then the rest in a 10-minute rotation; at most `maxAccounts` accounts per run (100 in the radar). The contact lane then runs in the same job run and sees the new facts.

### Dry run (nothing written)

Command: `scripts/dev/auto-contact-status-dry.mts` (no cap, so the whole set). Data: `docs/research/logs/remediation-2026-11-19/auto-contact-status/dry-run-events.json`.

| | |
| --- | --- |
| kept speaker / panellist rows looked at | 2,044 |
| **would become facts** | **432 rows → 253 talk facts (217 Verified by the override, 36 by a Primary page) + 187 title facts**, at 274 accounts |
| of which at a Verified DJI dock account / open DJI dock suggestion | 25 / 26 |
| left out | nothing to prove 1,280 · edition over 24 months ago 199 · company account 99 · name not in the words 16 · jobs at two accounts 15 · no current job 3 |
| **contact statuses then** | **211 Champions, 156 Decision makers** at 265 accounts, all resting on the new facts (16 at a Verified DJI dock account, 18 with an open DJI dock suggestion) |
| left alone | no basis 174 · a person set it 34 · already set (the 44 live ones) 44 · no current job 14 |

The 65 jobs at Verified DJI dock accounts become 25 rows. The rest fail the checks: no drone topic and no head title, an edition too old, or a talk at a company.

**MQLs: still none.** The DJI dock accounts that gain contacts are:

| Account | Contacts gained | Why no MQL |
| --- | --- | --- |
| Swedish Police Authority | 4 Champions (Polisens drönargrupp, Drone in a Box / DFR talks) and 2 Decision makers (rikspolischef, Deputy National Police Commissioner) | the dock's newest proof page is too old |
| State Fire Service HQ (PL) | 1 Champion and 2 deputy komendant główny | dock too old |
| Tatra Volunteer Mountain Rescue | 3 Champions | already a lead |
| Rijkswaterstaat | 4 Champions | already a lead |
| Port of Barcelona | 1 Champion | with sales in FlytForce |
| Sant Josep | none (both speakers were already set by hand) | already a qualified lead |

Every other account lacks a live, recent Verified DJI dock: 252 are not on the lead board at all, and 97 still miss a confirmed DJI dock.

The shortest path to new MQLs is a fresh dock proof (a page from the last 24 months) for the Swedish Police Authority and PSP HQ.

### Spot-check (two rounds, 22 proofs each; words read on the saved pages)

**Round 1** found four problems; all are fixed and each has a test row:

1. The title words picked up text before the name ("El encuentro contará con la participación de alcalde …"), and once the previous person's title. Galway: "Deputy Chief Executive of Galway County Council Mr. [Leonard Cleary], Chief Executive of Galway City Council" made Cleary a deputy. Now the words after the name come first, then before, cleaned of markdown and cut at a list separator, a second comma or a sentence end.
2. **Companies** got talk facts: Securiton (drone detection), Yarra Drones, DroneBase. Event facts and contact statuses now count only at accounts of kind `agency`; 99 talks are left out for this.
3. **Counter-drone talks** were read as drone advocacy: a Belgian Defence lieutenant on "la lutte anti-drones", Securiton on drone detection. They are now refused unless a dock, DFR or the agency's own drone team is named too.
4. **Underwater drones** (Avon Fire & Rescue, ROVs) are no longer a drone talk.

**Round 2:** all 22 statuses are right. Among them:

- Sant Josep's mayor, now titled "alcalde de Sant Josep de sa Talaia"
- PSP's deputies and its Komendant Główny (markdown removed)
- the Swedish police drone group's talks
- the Italian Minister of the Interior on drones for territorial control
- Bari's Comandante Polizia Locale
- Brussels North's chef de corps (the neighbour's title before it ignored)
- the Mayor of Essen, London Fire Brigade's Commissioner, the Bedfordshire Chief Constable and Portuguese Presidentes da Câmara

Left for the owner:

- **Two Champions from defence events:** Austrian Bundesheer generals at DroneVation & Defence and Enforce Tac, both at the Federal Ministry of Defence. Correct by the rule; the owner may want military-only drone talks excluded.
- **Cosmetic tails on some titles** ("minister za obrambo mag.", "Komendant Wojewódzki PSP, który wskazał"). These have no effect on the status.

### Checks

- Rule tests: `event-fact-rule.test.ts` 36 and `contact-status-rule.test.ts` 96, all pass.
- Vitest on extraction, champions, admin and shared: 1,519 passed.
- tsc: clean (same unrelated `docs/` and scratchpad errors as before). Lint clean on every touched file.
- DB tests `s-local-96` and `s-local-97`: 6 passed. The S-local-97 test covers:
  - anon refused, another person's fact refused, linking once
  - the bot's propose → claim → decide → override → link in a batch, with the fact listed as a batch item
  - Undo archives the fact and marks the answer undone; proposing again returns nothing

### Files (addendum)

- `src/modules/extraction/rules/event-fact-rule.ts` and `.test.ts` (new)
- `src/modules/extraction/server/event-facts.ts` (new)
- `src/modules/extraction/server/contact-status-plan.ts`: agencies only, talk dates, simulated facts
- `src/modules/extraction/server/auto-accept.ts`: step 2b, switch `auto_accept_events`
- `src/modules/extraction/rules/contact-status-rule.ts`: `namesDroneWork` exported, programme up to 12 months ahead, quotes count
- `src/modules/extraction/rules/stage-guard.ts`: `COUNTER` exported
- exports in `src/modules/extraction/server.ts`
- `supabase/migrations/20261120130000_s_local_97_event_talk_facts.sql`, `tests/db/s-local-97-event-talk-facts.test.ts`, `src/shared/db/types.ts` (regenerated; `link_appearance_proof` only)
- Settings: `src/modules/admin/ui/auto-accept-switches.tsx`, `src/modules/admin/ui/settings-v7.tsx`, `src/shared/ui/words.ts` ("Speakers" row)
- `scripts/dev/auto-contact-status-dry.mts` (events first, `--no-events`)
- Docs: `docs/schema-changes.md` (S-local-97), `src/modules/extraction/CLAUDE.md`

**To switch it on:** turn on `auto_accept_events` (Settings › Auto-accept › Speakers) and restart the radar so it loads the new code. The first runs take the DJI dock accounts first, at 100 accounts a run.
