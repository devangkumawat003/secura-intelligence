# Luxembourg: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are wrong or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. Parliament PDFs (wdocs-pub.chd.lu), the procurement portal, government and agency pages saved with plain fetch or the free PDF and TED tools. Legilux is a JavaScript app: every law address returns the same short shell. Firecrawl was used for two searches only (about 4 credits).

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Luxembourg as a whole** | Two national accounts (Police grand-ducale, CGDIS) on Google News watch plus the yearly reports, and no DJI dock lead today. Agree? |
| 2 | **French and Luxembourgish word list** (country map, block H) | Approve it, and set LU to French, add "grand-ducale" and "incendie et de secours" to the French name patterns, "aéronefs sans équipage à bord" to the French drone list, and a small Luxembourgish list? Today both national buyers are searched in English. |
| 3 | **Legilux (JavaScript app)** | Read laws from data.public.lu open data, from Wayback copies, or paste them by hand? |
| 4 | **CGDIS fleet and dock plans** | Read newer Honnertzwielef112 issues, or ask CGDIS directly? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | legilux.public.lu: loi du 8 avril 2018 sur les marchés publics, its règlement grand-ducal, the CGDIS law of 27 March 2018, Mémorial A517 of 28/11/2025 | JavaScript shell to plain fetch; data.legilux.public.lu address guesses gave `404` | Procurement articles, CGDIS governance and funding, the 2026/2027 thresholds as published |
| 2 | uni.lu copy of the procurement law PDF | HTTP `202` bot check (not solved) | Same as row 1 |
| 3 | pmp.lu / pmp.b2g.etat.lu | Search app; not tried for drone notices | National drone or dock tenders below the EU thresholds |
| 4 | 112.public.lu GATO magazine PDF (first save) | Saved copy holds another PDF's text [`f7501043`]; the correct copy is `60b60710` | None; use `60b60710` |
| 5 | TED API detail pages 165384-2023, 396278-2023, 664104-2023 | Titles and CPV only [`f2a014a7`, `70c88ee9`, `89b8ded4`]; the PDF copies `a2689f60`, `e25ac1a3` are cited | The 165384-2023 notice in full (PDF) |
| 6 | Newer Honnertzwielef112 issues; CGDIS annual reports after 2023 | Not searched | GATO fleet, any dock project |
| 7 | virgule.lu story (Nov 2026) on Luxembourg researchers finding DJI security flaws | Seen only as a Facebook snippet in search results; virgule.lu robots.txt forbids ClaudeBot (recorded only) | Any official reaction on DJI |
| 8 | Parrot newsroom on Army ANAFI USA purchases | Not saved | Army drone brand |
| 9 | Answers to QP 3005 (Oct 2025) and QP 4604 (Aug 2026) | Not found | Government lines on drones and counter-drone |
| 10 | CNPD drone guidance | Not saved | Privacy rules for police and CGDIS drones |
| 11 | LinkedIn posts by CGDIS GATO staff | Seen in search results; not collected (NFR-6) | Owner may paste public posts by hand |
| 12 | Commune council minutes (100 commune sites) | Not searched | Communal drone purchases or CGDIS station plans |

## Events research (18 Nov 2026)

Seen in search results while looking for events; not collected (LinkedIn, Facebook, Instagram, X). The owner may paste the public posts by hand.

| # | Source | What it shows | Why not collected |
| --- | --- | --- | --- |
| E1 | Léon Gloden LinkedIn post and Ministry of Internal Affairs Facebook and Instagram posts (#cpforum2026) | Léon Gloden and Paul Schroeder (CGDIS) attended the European Civil Protection Forum 2026 in Brussels | LinkedIn and social posts (NFR-6); no gouvernement.lu or 112.public.lu page found |
| E2 | CGDIS Facebook post and Instagram post "World Fire Congress à Washington DC" (May 2024); fnsp.lu magazine 2024-03 | Paul Schroeder, Colonel Tom Barnig and the FNSP president represented Luxembourg at the first World Fire Congress | Social posts; the magazine PDF was not checked |
| E3 | Yves Damy LinkedIn post "First FEU Fire Officers Council Meeting as a delegate for CGDIS" | Yves Damy (CGDIS Rescue Zone Centre) at an FEU council meeting | LinkedIn (NFR-6) |
| E4 | Lloyd Hurst Instagram post (30 Sep 2026) | "Great honour to represent Aeronautical Search and Rescue from CGDIS" at an unnamed event | Instagram; event not named in the snippet |
| E5 | Instagram post by CTIF Women in Fire and Rescue | Commission meeting in Luxembourg, 3 to 5 March 2026, thanks to "Luxembourg Fire Department" | Instagram; ctif.org pages name no Luxembourg person |
| E6 | 112.public.lu news list pages (actualites.html?b=…) | The CGDIS news archive | Plain fetch returns a captcha page ("Vérification de sécurité"); not solved. Single news pages fetched through Firecrawl work |
