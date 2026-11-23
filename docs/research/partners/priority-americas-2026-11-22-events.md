# Priority partners in the Americas: events (pass of 22 Nov 2026)

Partners: Titan Protection (US), Walross Tech (MX), ExoDrone (CA), Martin Fablet (UY). All four are flagged priority in the app. Method: `docs/research/method/partner-events-research.md`. Editions 2024, 2025, 2026 and announced 2027. NestGen was already loaded on 18 Nov (`americas-events.md`): Ryan Smith (2025 and 2026), Rodrigo Mendoza, Jean-Francois Pominville and Federico De Hoyos (2026). This pass looked for other events.

Load file: `exodrone-events-2026-11-22.json`. Dry run and write: `priority-americas-2026-11-22-load.txt`. Everything was written Pending review.

## Events found and loaded

| Partner | Event | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ExoDrone | Commercial UAV Expo | 2025 (2 to 4 Sep) | Las Vegas, US | delegation ("nous sommes présents au plus grand salon nord-américain dédié aux drones professionnels") | not stated | none named | announced | `63fe88d9` |
| ExoDrone | PDAC Convention | 2025 (dates not on the pages) | Toronto, CA | exhibitor, on another company's stand ("Venez nous rencontrer ... au kiosque d’Abitibi Géophysique") | Abitibi Géophysique's stand | none named | announced | `0ab7ff94` (presence), `1bbcb9cb` (event name, Wayback copy of pdac.ca/convention-2025) |

Notes on the rows:

- Commercial UAV Expo joined the existing series "Commercial UAV Expo" (the 2025 edition was new). Exo Drone's page says "Pour la 4e année consécutive, nous sommes présents" but gives no booth, so the role is delegation, as with Genetec's event list rows without a booth. The earlier editions (2022 to 2024) are only implied by that sentence and were not loaded.
- PDAC Convention is a new series. Exo Drone's page is titled "ACPE 2025" (ACPE is PDAC's French name) and links to pdac.ca/convention-2025; the event name comes from PDAC's own page ("The annual award winning PDAC Convention in Toronto"). It is a mining show, not a public safety show; it is loaded because the owner asked where partners go. Exo Drone was on Abitibi Géophysique's stand, the same way Multicopter Warehouse was loaded as exhibitor with FlytBase on 18 Nov.
- The saved series names equal the event names: "Commercial UAV Expo" and "PDAC Convention".

## Seen but not evidence

| Partner | What | Why not loaded |
| --- | --- | --- |
| ExoDrone | XPRIZE Wildfire final, Alaska, summer 2026, as a member of team FireSwarm (`b8d7679b`) | A competition team, not a presence role. |
| ExoDrone | Jean-Francois Pominville on the CIO Peer Forum speaker page (ciocan.ca) | "No sessions scheduled yet", as on 18 Nov. |
| ExoDrone | Benoit Germain on Aéro Montréal's UAV working group roster | A working group, not an event. |
| Titan Protection | "Titan Protection Show" episode with Skydio's Dylan Brown, "live from ISC West" (`67afa8dd`) | No year, and no Titan booth or role at ISC West; Skydio is a competitor. |
| Titan Protection | Ryan Smith on webinars and podcasts: FlytBase webinar on blended security, SecurityInfoWatch webinar "The future is now", Trackforce webinar, Drone Radio Show (18 Jun 2026), Security Today podcast (Aug 2025), Commercial UAV News "Uncrewed Views" | Online only, no venue. Not saved. |
| Martin Fablet | Federico De Hoyos is quoted as "Federico De Hoyos of Timerix" in DroneDJ (`74cde72f`, 25 Jun 2026); the NestGen 2026 page names him with "Martín Fablet y Cía." | Not an event. The owner may want to confirm which company he works for. |

## Partners with nothing new

| Partner | What was checked | Result |
| --- | --- | --- |
| Titan Protection (US) | tpcsecurity.com home; blog press releases (9 posts, Jun 2025 to Sep 2026) and "In the News" (8 posts, 2026); Dronelife tag page; searches for ISC West, GSX, ASIS chapter, Commercial UAV Expo, XPONENTIAL, Energy Drone and Robotics Summit, DRONERESPONDERS, sponsor and exhibitor listings for "Titan Protection and Consulting" | No booth, sponsorship or talk outside NestGen. Only online webinars and podcasts. |
| Walross Tech (MX) | walross.mx (no news or events page); Spanish and English searches for Expo Seguridad México 2024 to 2026, Tijuana forums and congresses, stand, ponente, conferencia; "Rodrigo Mendoza" with Walross | Nothing. The only Walross pages are about the 2019 Tijuana drone contract and a DJI case study (no date). No official Expo Seguridad México exhibitor directory was reachable. |
| Martin Fablet (UY) | martinfablet.com ("Novedades": Furukawa 2022 and FlytBase 2026, no events); searches for "Martín Fablet", "Fablet y Cía", Uruguayan expos (Expo Segura, Expo Prado), Federico De Hoyos as speaker; the Interior Ministry presentation of 3 Jun 2025 | Nothing. The company is a networking, fibre and survey equipment distributor that represents FlytBase; no event names it. |
| ExoDrone (CA), other events | exodrone.com "Nouvelles" (50 posts, 2019 to 2026); Québec civil security colloquium 2025 drone session (not named); Québec Mines + Énergie 2025 exhibitor list (not named); GardaWorld's ISC West 2025 page (not named); searches for salon, kiosque, congrès, exposant, commanditaire | Only the two rows above. EXO Tactik (a different company) appears at the SDG Advanced Air Mobility Forum; not a match. |

## Overlap with our accounts

Not checked account by account. Commercial UAV Expo is already in the app as a series (Drone Nerds exhibited in 2026, FlytBase lists it). PDAC Convention is new and has no other partner or account yet.

## Other notes

- Competitors seen: Skydio (ISC West video with Titan), Flock Safety (an ISC West 2026 video title pairs it with Titan Protection; not saved).
- Titan Protection's dealership deployment in Aug 2025 used a DJI Dock 3 (press caption), which fits the DFR and SSP profile.
- FlytBase's own 2026 events (NestGen Forum '26 in Detroit, 11 May 2026; Drone Autonomy Leadership Camp in Las Vegas) list no speakers, so no partner can be placed there.

## Searches run

- Firecrawl (`web-search.mts`): 1 run, stopped. Firecrawl answered "no credits left (payment required)", so the rest used the session's web search.
- Web search: 31 queries (Spanish 9, French 4, English 18).
- Pages fetched to look at: 17. Exhibitor list files checked: 2 (expocaptive Expo Seguridad México pages, QME 2025 list). Pages saved: 5 (`63fe88d9`, `0ab7ff94`, `b8d7679b`, `67afa8dd`, `1bbcb9cb`).

## Pass 2 (local Firecrawl)

Same four partners, same rules, with the owner's self-hosted Firecrawl (SearXNG search, no credit limit). Load file: `titan-protection-events-2026-11-22-pass2.json`. Dry run and write appended to `priority-americas-2026-11-22-load.txt`. Written Pending review.

### Loaded

| Partner | Event | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Titan Protection | AUVSI XPONENTIAL 2025 (joined the series "AUVSI Xponential") | 2025 (19 to 22 May) | Houston, US | exhibitor ("2605 Titan Protection & Consulting [New Exhibitor]") | 2605 | none named | announced | `e03ce92d` (exhibitor list), `39b70940` (event name, dates and city) |

- The exhibitor list names "Titan Protection & Consulting", the partner's legal name. The list page shows "XPONENTIAL 2025" only in its title, so the event name and dates come from the uAvionix page already in the app ("AUVSI XPONENTIAL 2025", "Houston, TX", 19 to 22 May). The 2025 edition was already in the app with these dates.
- The 2026 and 2027 XPONENTIAL exhibitor lists do not name any of the four partners (2027 has "Titan Batteries", a different company). There is no 2024 list at the same address (HTTP 404).

### Seen but not evidence (pass 2)

| Partner | What | Why not loaded |
| --- | --- | --- |
| Walross Tech | Expo Seguridad México 2023 official directory: "WALROSS Stand: 1541" | Before this range (April 2023). The 2022 directory and the current directory pages do not name Walross; no 2024 to 2026 directory was found. |
| Walross Tech | NestGen Retreat '26, Jaipur: "Business Excellence: Rodrigo Mendoza, Walross" | Award only (nestgen.org and the FlytBase recap). |
| Walross Tech | Expo Seguridad México 2024, Intersolar Mexico stand 722, Expo Seguridad Industrial exhibitor profile | LinkedIn, or a page that now answers 404 (manual sources). |
| Titan Protection | Greater Kansas City ASIS chapter newsletter: Titan Protection Gold Sponsor, May 2023 chapter meeting sponsor with a presentation by Ryan Smith, Caleb Morris on the social and networking committee | All in 2023 posts, before this range. The 2024 posts do not name Titan. |
| Titan Protection | ISC West posts tagged #iscwest2026 | LinkedIn only (manual sources). |
| ExoDrone | "Jeunes en Vol" project plan (COPA, Saint-Jean-sur-Richelieu): "Exo Drone - François Boucher", drone demo, under "Exposants Potentiels" | Dated 10 Apr 2020 and only "potential" exhibitors. |
| Martin Fablet | Sokkia dealer page "Martin Fablet y Cia"; Facebook, Instagram, X and YouTube accounts | No event named. |

### Checked with no result (pass 2)

- Commercial UAV Expo: expouav.com exhibitor list addresses answer 404; the 2025 post-show report on issuu and the exhibit hall preview page name none of the four partners. Exo Drone's booth number is still not known.
- Expo Seguridad México and Expo Seguridad Industrial: the current directory pages show only the 2027 sales page; no partner named.
- ExoDrone: Aéro Montréal 2024 activity report (the PDF did not convert to text); searches for exposant, kiosque, conférencier, commanditaire, exhibitor, booth, sponsor.
- Martin Fablet: searches for expositor, stand, drones, Montevideo expo, "Martín Fablet y Cía", Federico De Hoyos as ponente.
- Block pages: none saved. The one page saved in pass 2 (`e03ce92d`) has the full exhibitor list text.

### Searches run (pass 2)

- Local Firecrawl (`web-search.mts` with FIRECRAWL_BASE_URL): 42 queries (Spanish 12, French 5, English 25). The last 6 queries (Commercial UAV Expo directory) returned no results at all.
- Local Firecrawl page reads: 9. Direct downloads of exhibitor lists and PDFs: 11. Pages saved: 1.
