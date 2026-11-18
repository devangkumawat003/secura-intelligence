# dashboard — spec (V7-9)

Route `/dashboard` (board V7_Dashboard).

- **KPIs:** MQLs (`lead_state = mql`) → `/leads?view=mql`; One step from qualified → `/leads?view=one_step_away` (note: what they miss); Priority signals (reviewed, rule 9.15 cap) → `/signals?view=priority`; Open dock tenders (sum of `v_country_market.open_dock_tenders`) → `/signals?view=money`.
- **Headline:** "No MQL yet. N accounts miss only a champion, and N signals need action this week." computed from the KPIs.
- **Priority:** up to 5 reviewed Priority signals: type, account (or "(not matched)" → signal drawer), country, What happened, Why it matters (`AiText`, "Not written yet" until V7-10), Source; one button (Open tender for Money, else the next best action).
- **By country:** top 5 countries with a dock in Markets order; Country, Priority, Accounts, DJI docks, Open tenders → `/markets`.
- **Right rail:** Leads one step away (≤ 5) → `/leads?view=one_step_away`; Waiting for you (AI suggestions, names to match, processing errors, blocked items came back) → `/review`; Upcoming editions (≤ 5, Go/No-Go, champions attending) → `/events`; Kundlis (ready, changed since, Tier 1–2 with a DJI dock and none; ≤ 5 changed accounts) → `/accounts`.
- Scope country applies to every widget (processing errors and came-back items have no country: counted for all).
