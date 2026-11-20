# Slovakia: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. www.slov-lex.sk is a JavaScript app, so every law in the country map was saved as the official PDF from static.slov-lex.sk. nrsr.sk answers plain requests with a bot check page (`403`); we never solve it, so only one parliament news page came through the app.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **DJI Dock 2 demo, May 2024** (TELINK with the police drone unit, HaZZ and HZS pilots) | Ask TELINK or the ministry whether the demo led to a purchase or a pilot? It is the only dock contact found in Slovakia. |
| 2 | **MV SR drone DNS** ("DNS pre bezpilotné lietadlá, príslušenstvo, náhradné diely a pozáručný servis", TED 382700-2024) | Get the DNS documents (Josephine or EVO, may need a login): do the categories allow docks, and may towns or HZS buy through it? |
| 3 | **Police drone unit** | The "Odbor akvizícií a inovácií Prezídia PZ" (2023 gestor) was reportedly abolished; the 2026 unit is the "Oddelenie pokročilých technológií a bezpilotných systémov". Confirm who owns drones and docks now? |
| 4 | **Slovak word list** (country map, block H) | Approve it, and add a Slovak (`sk`) list and `SK: "sk"`? Today Slovakia is searched with the English words only. |
| 5 | **nrsr.sk behind a bot check** | Paste parliament questions on police drones and any line on Chinese drones by hand, or let Firecrawl fetch them? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | ozpsr.sk "Ministerstvo vnútra zrušilo Odbor akvizícií a inovácií Prezídia PZ" | HTTP `403` | Date and reason; who took over the drone gestor role |
| 2 | nrsr.sk interpelácie and written questions on drones | Bot check (`403`) | Police and HaZZ drone fleets, budgets, any line on DJI |
| 3 | slovak.statistics.sk (lexikón obcí, municipality list) | HTTP `403` to plain fetch; one publication page saved through the app | The official count of 2,890 obce |
| 4 | minv.sk "Podlimitné zákazky" list | The saved text is the news list [`f628928b`] | Sub-threshold drone tenders of MV SR |
| 5 | josephine.proebiz.com and evo.gov.sk tender documents | JavaScript apps; documents may need a login | DNS categories, call-off prices, dock items |
| 6 | crz.gov.sk (central contract register) | Not tried | Drone contracts and prices (Primoco border drones, DNS call-offs) |
| 7 | uvo.gov.sk vestník search | robots.txt `Disallow: /` (recorded only); search pages not tried | Sub-threshold drone notices of towns and HZS |
| 8 | Police (krajské riaditeľstvá PZ) and HaZZ directorate lists | Not reached | Counts of directorates |
| 9 | Letisko Bratislava (bts.aero), Letisko Košice, Danube ports | Not reached | Airport and port drone use |
| 10 | dataprotection.gov.sk (ÚOOÚ) | Not reached | Privacy rules for police drones and cameras |
| 11 | uavonic.com, noviny.sk | robots.txt call answered `403`; pages themselves saved | None |
| 12 | Tatra national park drone tender (TED 711862-2026) | Seen in the TED search, not saved | Drone system for a nature body |
| 13 | Job ads (minv.sk careers, HaZZ) | Not searched | Drone pilot and drone coordinator posts |

## Events research (18 Nov 2026)

| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 14 | Facebook posts of Prezídium HaZZ on FIRECO 2025 (15th edition, Družba) | Facebook; the minv.sk copy names no speaker [`f224938f`] | HaZZ officers who spoke at FIRECO 2025, and whether FIRECO 2026 took place |
| 15 | KR HaZZ Trenčín Facebook post on INCOBOZ 2025 | Facebook (the minv.sk copy was saved and loaded [`e00f4d9b`]) | Any other HaZZ speaker |
| 16 | HaZZ Facebook post "Odborná konferencia v meste Turzovka" (24 Feb 2024) | Facebook | Speakers on the flood, forest fire and drone modules |
| 17 | RKS2025 and RKS2026 programme and "Predstavujeme vystupujúcich" posts (fbi.uniza.sk/stranka/program-konferencie, Instagram, Facebook group) | Programme page not reached; speaker list only on Instagram and Facebook | HaZZ, police and civil protection speakers at RKS in Žilina |
| 18 | Dni Ministerstva vnútra SR 2025 programme PDF (minv.sk) | PDF link not opened | Named units and officers on the stands |
| 19 | ZMOS round table "Efektívna civilná ochrana a krízové riadenie" (zmos.sk download) | hCaptcha bot check [`5d3bc3ac`] | Speakers from towns and the interior ministry |
| 20 | Záchranný Systém Slovensko Facebook posts on DRONTEX 2025 and 2026 | Facebook | Names of police or HaZZ officers who visited the stand |
| 21 | 155.sk photo gallery "Konferencia 20 rokov s vami" | The saved copy holds the cookie notice only [`b124c492`] | Photo captions naming attendees |
| 22 | DRONTEX 2026 session titles (drontex.eu agenda) | Most titles show "Coming soon" in the saved text; only descriptions are saved [`706632b9`] | Session titles and speakers for the C-UAS and public safety talks |
