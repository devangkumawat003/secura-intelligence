# Spain: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. interior.gob.es (and its fund site) answers plain fetches with a bot check, and its robots.txt names ClaudeBot and anthropic-ai with `Disallow: /`; we never solve the check. PLACSP (contrataciondelestado.es) works with Node's fetch, but plain curl fails on its certificate chain and the tender detail pages need a browser session. Laws were read through BOE's open data API, so no law page is missing for that reason.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Port de Barcelona DJI Dock 3** (Protección Portuaria, since 2 Oct 2025) | The port's page says the dock came through "una colaboración con la empresa INSTOP" for "pruebas operativas"; INSTOP says it supplied it. Was it bought or lent? Ask INSTOP or the port's Seguridad Corporativa, or check the port's contract profile on PLACSP, before calling the lead Confirmed. |
| 2 | **Sant Josep de sa Talaia award** (file 5865/2025, TED 147332-2026) | The press says DJI Dock 3 and names three bidders (Precisión Aérea, UTE Invicsa Airtech y Dronics, Wolf Avionic). Read the award on PLACSP (monthly open-data zip files) or ask the town, to get the winner and the dock make on an official page. |
| 3 | **PLACSP as a tender connector for ES** | robots.txt says `Disallow: /` (recorded only). The ATOM feeds hold 180 notices per page, newest first, plus monthly zip files. Add it as a connector, or rely on TED (which misses everything under the EU thresholds)? |
| 4 | **interior.gob.es behind a bot check** | Paste the Interior pages by hand (Anuario Estadístico police and fire counts, ISF calls and projects, the Fondo de Seguridad Interior page), or let Firecrawl fetch them (about 1 credit a page)? |
| 5 | **Congreso and Senado** | Both answer `403` to plain fetch and their searches are JavaScript. Paste written questions and answers on police drones, fleet counts and DJI by hand? |
| 6 | **Word lists** (country map, block H) | Approve the Spanish additions, and add Catalan (`ca`), Basque (`eu`) and Galician (`gl`) lists? Today Spain is searched with the Spanish list only, while Port de Barcelona, the Mossos and the Xunta publish in their own language. |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | PLACSP tender detail for Sant Josep (contrataciondelestado.es deeplink from TED) | The page asks for search criteria (session); plain curl fails on the certificate chain | Award, winner, dock make, price per base |
| 2 | Sant Antoni de Portmany project page or Govern de les Illes Balears ITS 2025 decision | Not found in two searches (santantoni.net, caib.es) | The "dron autónomo DJI Dock 2" line on an official page |
| 3 | interior.gob.es (Anuario Estadístico, fire and police statistics, ISF pages at fondoseuropeosparaseguridad.interior.gob.es) | Bot check (`403`); the fund site gave no answer (`000`) | Local police and fire counts; ISF calls; drone projects |
| 4 | govern.cat press note "La Policia Aèria de Mossos d'Esquadra inicia el desplegament territorial aeri" (21 Feb 2024) | `403` to plain fetch and to robots.txt | The official Mossos drone count and investment (a press copy is saved) |
| 5 | Congreso and Senado questions | `403`; JavaScript search | Police and Guardia Civil drone fleets; any question on DJI |
| 6 | contratacioncentralizada.gob.es framework catalogue (AM 08/2021) | Loaded by JavaScript | Whether a lot covers drones or docks; end date |
| 7 | Ley 24/2011 (defence and security contracts) on BOE | The page saved under that name holds another law [`544ab1a5`]; the right BOE id was not found | Thresholds for defence and security contracts |
| 8 | Arrecife delegation decree of 14 Oct 2025 (arrecife.es PDF) | Fetch failed (address with a special space) | Another town's signing limits |
| 9 | Santa Brígida delegation decree 2023-0872 and Castelló consolidated delegations (2025) | `403` | More town signing limits; a large city's rules |
| 10 | drones.enaire.es | JavaScript app | Geozones near docks |
| 11 | diariodeibiza.es | `406` | Ibiza drone and dock stories (Santa Eulària 2024) |
| 12 | theobjective.com, seguritecnia.es | `403` in drafting | Port de Barcelona 5G drone tests with Orange (2025) |
| 13 | Facebook and Instagram posts (INSTOP on the port dock; Collado Villalba police with "DJI Dock 3 junto al DJI Matrice 4TD"; Casmar on Santa Eulària's "4 patrullas aereas policiales"; Wolf Avionic in Sant Josep) | Login walls; social media is manual only | Collado Villalba and Santa Eulària dock makes |
| 14 | LinkedIn posts (DJI Enterprise Spain, Casmar at DRONExpo) | No LinkedIn collection (NFR-6) | Same leads as row 13 |
| 15 | Universidad de Alicante CoProSeg page | Saved copy cut short [`c3bb2f22`] | San Vicente del Raspeig police dock demo (21 May 2026) |
| 16 | Ertzaintza Basque-language drone page | Saved copy holds the title only [`e19d1421`] | Basque dock and drone words |
| 17 | Idescat local police table | The table loads as data, not text [`c3d63338`] | Local police staff per comarca in Cataluña |
| 18 | Regional health services (061, SUMMA 112, SEM, EPES 061, SAMU) | Not reached | Who runs EMS per community; drone use |
| 19 | AENA, Cruz Roja, prisons buyer, Policía Foral law | Not reached | The remaining segments in block B |
| 20 | DJI dealers selling to local police (Aeromedia, Aicor UAS, Grupo Acre local police cases) | Seen in search results only, not saved | Which dealer sells docks to which town |
| 21 | Job ads (police drone pilots, drone coordinators) | Not searched | Champions and new drone units |

## Events research (18 Nov 2026)

Pages for the events research (`docs/research/es/events.md`) that the tools could not read, or that sit behind a login. Add them by hand as pasted text with the address, if wanted.

| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | Facebook post, Policía Local de La Oliva at Fuerteventura Drone Summit 2026 (facebook.com/PoliciaLocalLaOliva) | Social media is manual only | The unit's talk and the officers named |
| 2 | Facebook and Instagram posts on SICUR 2026, CADOP 2025 opening, Bomberos de Madrid drone group (GED), Mossos "I Jornada de drons policials" video | Social media is manual only | Speaker names and units |
| 3 | LinkedIn post by Infodron on Drone City Connect 2025 ("Policía Municipal de Madrid y Asemerpas profundizarán…") and Las Rozas Innova on LocalDrone | No LinkedIn collection (NFR-6) | Names of the Policía Municipal de Madrid speakers at Drone City Connect 2025 |
| 4 | congresoseguridadclm.es programme page | "Could not find the site" on save (Firecrawl and Wayback too) | Congreso de Seguridad Integral CLM 2026 speakers (a Guardia Civil captain was seen) |
| 5 | sedexpo.com/actividades/ (web page; the PDF was saved) | "Could not find the site" on save | Days of SEDEXPO 2025 after page 15 of the PDF |
| 6 | arkauteakademia.euskadi.eus news list | "Could not find the site" on save | Arkaute (Ertzaintza academy) drone study days 2025 and 2026 |
| 7 | canariasenpleno.com, Gobierno de Canarias drone study day (30 Sep) | `403`, then Firecrawl queue timeout | Speakers from the Canary Islands emergency services |
| 8 | UNVEX 2024 programme (Barcelona, 4 to 5 June 2024) | Only press pages found; no speaker list saved | Mossos, Guardia Civil, Policía Nacional and UME speakers at UNVEX 2024 |
| 9 | Interpol Drone Expert Summit 2025 (Ávila) speaker list | The saved Interior page names no speakers | Policía Nacional Unidad Aérea and ASPA speakers |
| 10 | Smart City Expo World Congress 2026 final figures (Instagram @smartcityexpo: 29,721 attendees, 668 speakers, 1,276 exhibitors, 140 countries) and the drone stage session "From Pilot to Practice: Drones, 5G and AI in Urban Public Safety" (5 Nov 2026) | Instagram post; the session page is not in the saved stage-sessions text | Reported 2026 figures and drone session speakers (event profiles packet 2, 20 Nov 2026) |
| 11 | Genetec at Smart City Expo World Congress 2026 (genetec.com/events listed Fira Barcelona, Hall 2, #131) | Page has rolled over to later events; Wayback copy of 24 Sep 2026 is empty | Genetec exhibitor proof for SCEWC 2026 (event profiles packet 2) |
| 12 | Tecnosec DRONExpo 2026 exhibitor list (tecnosec.es/expositores) | Saved text is the cookie banner only | Partners and our accounts exhibiting at Tecnosec 2026 (event audit packet 3, 20 Nov 2026) |
