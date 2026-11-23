# Secura Marketing Intelligence — Glossary

> Extracted verbatim from [PRD.md](./PRD.md) v0.3.1 (section 5). Do not edit here without editing the PRD; the PRD is the source of truth.
>
> **Owner overrides (29 Oct 2026), see CLAUDE.md › Owner decisions:**
> - **Kundli** means the per-account research dossier (Dock Radar meaning), generated on a manual click.
> - The PRD's per-person **Kundali** is called the **Champion profile** in code and UI.
> - **Account Brief** = the auto summary card per account.
> - **Champion brief** = the hand-off pack for a Qualified lead.
> - **Lead** scope ends at Qualified; outreach is on hold.
> - **Screen words** (30 Oct 2026): claim = *fact*, evidence = *proof*, mention = *name*, resolve = *match*, triage = *follow-up*; Confirmed/Likely/Unverified/Contradicted = *Proven / Probably true / Not proven yet / Sources disagree*. Code and docs keep the technical terms (see docs/design.md §7).
> - **Buying roles on screen** (30 Oct 2026, sales names): champion = *Internal advocate*, coach = *Coach*, influencer = *Influencer*, economic_buyer = *Economic buyer*, user = *End user*. "Internal advocate" avoids a clash with the Champion **status**. DB values stay as PRD 9.6.
> - **Access roles** are member / **approver** / admin. The PRD's role "lead" is renamed approver, so "lead" always means the qualified agency.
>
> **V7 overrides (owner, 10 Nov 2026; plan `docs/v7-build-plan.md`). Where these clash with the lines above, these win:**
> - **Evidence words** (screen and data, S-local-41): Verified / Likely / Single weak source / Sources disagree (data `verified` / `likely` / `single_weak_source` / `sources_disagree`). Replace Proven / Probably true / Not proven yet.
> - **Contact status** (9.6, S-local-33): Champion / Decision maker / Drone advocate / Not relevant, one field per person at an account. Replaces the champion ladder (Candidate → Engaged → Champion → Lost) and buying roles. A person who left shows as **Former** from employment.
> - **Contact** = a person at an account (screen word, CRM convention). **Contacts** page replaces People and Champions.
> - **Marketing qualified lead (MQL)** = a qualified lead (9.12). Approachable = a Champion or Decision maker with a valid email, employment verified within 12 months, not suppressed.
> - **Freshness:** Fresh (< 6 months), Ageing (6–12), Stale (> 12) (9.5).
> - **Priority** (High / Medium / Low) for accounts, countries (9.14) and signals (9.15).
> - **Signals** (not Alerts): Dock, Money, Stage, People, Waiver, Event changes in one list. **Waivers** (not Permissions). **Resellers** (not Dealers or Partners). **Competitors** = Skydio, Flock Safety, BRINC, Axon and other non-DJI dock vendors.
> - **Outreach:** **Campaign** (sends one playbook to a list of contacts on a schedule), **Playbook** (a reusable email sequence; `outreach_playbook`, not the research playbooks), **Resource** (one-pager, case study, battlecard). Screens and data only; no sending (owner, 10 Nov 2026).
> - **Kundli** is a generated document opened from the Kundli bar on an account, not a tab.

## 5. Glossary

These words mean exactly the following in code, UI and conversation.

| Term | Meaning |
| --- | --- |
| **DFR** | Drone as First Responder: a drone launched to an incident, often from a dock, ahead of or alongside responders |
| **Agency** | Any public safety body. Stored as an `account` with `kind = agency`, plus an `account_dfr_profile` row [v0.2.1] |
| **Parent body** | The body above an agency that may hold the budget, such as a city or a Ministry of Interior |
| **Account** [v0.2.1] | Any organisation: agency, parent body, SI, DSP, vendor, association, enterprise. One `account` row per real organisation. Replaces "Organisation" (`organization`) from v0.2 |
| **Program** [v0.2.1] | A line of business Secura researches for. Today only `dfr`. Claims and champions carry a program; each program has its own stage ladder, scoring and account profile |
| **Account profile** [v0.2.1] | The program-specific fields of an account, in its own table (`account_dfr_profile` for DFR: agency type, size band, tier, score) |
| **Universe** | The full list of target agencies per region, built before any signal is seen |
| **Claim** [v0.2] | One dated fact about an agency or a person: a DFR stage, a role, a tender, a kundali field. Replaces "signal" in the data model; the UI still calls stage and tender claims "signals" |
| **Signal** | A claim that an agency is moving on DFR (claim types `stage`, `tender`, `grant`, `initiative`, with `program = dfr`) |
| **Anchor claim** | The Confirmed claim that sets an agency's current DFR stage |
| **Source item** [v0.2] | One fetched page or document, with its tier and, if it copies another page, a link to the original |
| **Import batch** [v0.2] | One uploaded CSV file. Its rows are kept raw until a person approves the preview |
| **Mention** [v0.2] | An organisation, person or event exactly as a source wrote it ("GRT", "Cmdr. M. Costa", "IETF 2026"), before it is matched to a record |
| **Resolve** [v0.2] | Matching a mention to an existing record, sending it for review, or proposing a new record |
| **Event series** [v0.2] | A recurring event as a whole, such as "Iberian Emergency Tech Forum". Holds what stays the same every year |
| **Event edition** [v0.2] | One occurrence of a series, such as the 2026 edition: its dates, city and status (expected, confirmed, past) |
| **Evidence** | One quote from one source item supporting or contradicting a claim |
| **Origin** [v0.2] | The earliest source of a piece of news. Copies share an origin and count once |
| **Source tier** | Primary, Strong or Weak (9.1) |
| **Confidence** | Verified, Likely, Single weak source or Sources disagree, computed from evidence (9.2; renamed in V7 from Confirmed, Likely, Unverified, Contradicted) |
| **DFR stage** | Intent, Pilot, Procurement, Deployed, Expanded, Ended (9.3) |
| **Dock stage** [S-local-45] | The stage of the agency's dock or DFR programme, from stage facts about the dock only. Only goes up; only a newer Ended brings it down |
| **Drone stage** [S-local-45] | The stage of any drone use, from all stage facts (the view column `stage`) |
| **Expansion** [S-local-45] | A plan, tender or pilot for more after the stage went live ("Expansion: Intent"). Shown beside the stage, never lowers it (sales: land and expand) |
| **Person** [v0.2] | A human, once, whatever organisation they work for today |
| **Employment** [v0.2] | A person in a job at an organisation, with start date, end date and last-verified date |
| **Champion** | A person in a DFR role at one agency (person × agency). Status Candidate → Engaged → Champion → Lost |
| **Champion role** | Researching, Evaluating or Running: the person's relation to the DFR program |
| **Contact status** [V7] | Champion, Decision maker, Drone advocate or Not relevant (9.6). Replaces Buying role and the champion status ladder |
| **Proof of involvement** | Evidence that a person worked on DFR: quoted, filmed, tagged, speaking, signing |
| **Kundali** | A profile of one champion, built from claims. Not the same as Voyager's **Kundli**, which profiles a company |
| **Champion brief** | A one-page answer to the five brief questions for one champion (9.10) |
| **Watchlist** | Agencies or people not ready for outreach, re-checked on a schedule |
| **Hand-off** | A record sent to another Secura channel [V2] |
| **Suppression list** | Customers, open deals, do-not-contact and opted-out addresses. Never cold-emailed |
| **Lead / MQL** [v0.3, V7] | An agency with a Verified DJI Dock fact and at least one approachable Champion or Decision maker (9.12). Created when the owner qualifies it; shown as Marketing qualified lead (MQL) |
| **Approachable** [v0.3, V7] | A contact with status Champion or Decision maker, a valid email, employment verified within 12 months, and neither the agency nor the email suppressed |
| **Pipeline entry** [v0.3] | A lead that showed interest and entered the left of the CRM pipeline. What the marketing plan calls a lead |
| **Collector** [v0.3] | A scheduled job that fetches pages for one source: a Firecrawl crawl, a ScraperAPI search, or a public API |
| **AI proposal** [v0.3] | A mention, claim, quote, copy link or kundali claim written by AI and waiting for review. It counts for nothing until accepted |
| **Review queue** [v0.3] | The page where the owner accepts, edits or rejects AI proposals, grouped by source page |
| **Yield** [v0.3] | The share of a collector's pages that produced at least one accepted claim |

