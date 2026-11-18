# Finland: sources the sweep could not fetch (12 Nov 2026)

Add any of these by hand as pasted text or an uploaded file (Add source › Pasted text / Upload file), with the address as "where it came from". The older list in `docs/research/fi/manual-sources.md` still stands; this adds what the 12 Nov sweep hit.

| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | **Google News RSS** (news.google.com/rss, fi-FI edition) | HTTP 503 on every query from 02:1x to the end of the run (also a plain curl). No per-account Google News search ran for FI (feed `fi-full-gn`, 0 successful runs). | Re-run `gnews.mts fi fi-full-gn` for the 401-account worklist when Google answers again (not an owner task, a re-run) |
| 2 | viranhaltija.fi search (`/haku/?q=drooni`) | HTTP 403, Firecrawl "all engines failed" | Office-holder decisions (viranhaltijapäätökset) from municipalities and counties that name drone purchases |
| 3 | lvv.fi Satakunta rescue assessment 2025 (Julkaisu 316, PDF) | HTTP 403, Firecrawl failed | Whether Satakunnan pelastuslaitos runs drones or plans docks; the same series exists for every county |
| 4 | HILMA below-threshold notices | Search engines index only the TED-mirrored notices; the open API needs a subscription key (owner decision 4 in `fi/manual-sources.md`) | County rescue drone buys (the Vantaa-Kerava and Lapland buys found in minutes and a procurement calendar are below the EU threshold) |
| 5 | Vantaa-Kerava decision 7.1.2026 § 1 (VAKEDno-2025-3846), drones from Fotonordic Oy | Cited in `698a5334`, the decision itself not found by search | What was bought (model, count, any dock), price |
| 6 | Vantaa-Kerava decision 21.05.2026 § 16 attachments (offer, "Pos 1 lämpökameradrooni") | Marked secret (Julkisuuslaki § 24) | Models: a records request would be needed |
| 7 | Lapin hyvinvointialue tender "UAS Droonit 4-5kpl" and the planned "UAS Droonit DPS" | Only the procurement calendar line (`c6bcc72e`) | The notice in HILMA (needs the key) or tarjouspalvelu.fi |
| 8 | Insplan Oy "droonitelakka" posts (utility dock, LinkedIn / Instagram / Facebook) | Social platforms, not collected (NFR-6) | Not public safety; only a sign of DJI-style docks at Finnish grid operators |
