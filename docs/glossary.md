# Secura Intelligence — Glossary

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
| **Confidence** | Confirmed, Likely, Unverified or Contradicted, computed from evidence (9.2) |
| **DFR stage** | Intent, Pilot, Procurement, Deployed, Expanded, Ended (9.3) |
| **Person** [v0.2] | A human, once, whatever organisation they work for today |
| **Employment** [v0.2] | A person in a job at an organisation, with start date, end date and last-verified date |
| **Champion** | A person in a DFR role at one agency (person × agency). Status Candidate → Engaged → Champion → Lost |
| **Champion role** | Researching, Evaluating or Running: the person's relation to the DFR program |
| **Buying role** | Champion, Coach, Influencer, Economic buyer or User (9.6) |
| **Proof of involvement** | Evidence that a person worked on DFR: quoted, filmed, tagged, speaking, signing |
| **Kundali** | A profile of one champion, built from claims. Not the same as Voyager's **Kundli**, which profiles a company |
| **Champion brief** | A one-page answer to the five brief questions for one champion (9.10) |
| **Watchlist** | Agencies or people not ready for outreach, re-checked on a schedule |
| **Hand-off** | A record sent to another Secura channel [V2] |
| **Suppression list** | Customers, open deals, do-not-contact and opted-out addresses. Never cold-emailed |
| **Lead** [v0.3] | An agency with a Confirmed DJI Dock claim and at least one approachable champion (9.12). Created when the owner qualifies it |
| **Approachable** [v0.3] | A champion with status Candidate or higher, a valid email, employment verified within 12 months, and neither the agency nor the email suppressed |
| **Pipeline entry** [v0.3] | A lead that showed interest and entered the left of the CRM pipeline. What the marketing plan calls a lead |
| **Collector** [v0.3] | A scheduled job that fetches pages for one source: a Firecrawl crawl, a ScraperAPI search, or a public API |
| **AI proposal** [v0.3] | A mention, claim, quote, copy link or kundali claim written by AI and waiting for review. It counts for nothing until accepted |
| **Review queue** [v0.3] | The page where the owner accepts, edits or rejects AI proposals, grouped by source page |
| **Yield** [v0.3] | The share of a collector's pages that produced at least one accepted claim |

