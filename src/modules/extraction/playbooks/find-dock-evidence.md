# Playbook: find dock evidence

Goal: a page in which the agency, or a trusted outlet, states that the agency uses or is buying a drone dock / drone station (DJI Dock, Skydio Dock, Flock, BRINC, "drone as first responder" from a fixed site), with the maker, the model, the count and the site if stated.

Order of queries (stop when the goal is met):
1. `"<agency name>" (<native drone words>) (<native dock words>)` — the hook.
2. `"<agency name>" (DJI OR "Dock 2" OR "Dock 3")` — the vendor.
3. `site:<agency domain> <native drone word>` — the agency's own announcement (primary evidence).
4. If an article names a contract, a tender or a budget: `tender_search` with `drone`.
5. If a page names the programme and a site, open the agency's own page for it.

Save: the agency's own page first, then the most detailed press page. Skip copies of the same press release.
