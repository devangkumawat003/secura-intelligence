# Kosovo: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. No rks-gov.net host (the gazette, e-prokurimi, KRPP, AME, the CAA, municipal sites) answered a plain fetch from this laptop; the pages in the country map came through the app's Firecrawl fallback. kuvendikosoves.org, kosovopolice.com, kossev.info and syri.net answered `403` to plain curl.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **KFOR's drone regulation** | The CAA sends police, fire, rescue and emergency drone users to "Rregullores së KFOR-it". Ask KFOR or the CAA for the text before any dock pilot? |
| 2 | **Kosovo Police drone unit** (Njësia për Dronë dhe Antidronë) | Ask who leads it, which makes it flies (US, UK donations; 2022 purchase), and whether a dock is planned? |
| 3 | **GJEO-PROJEKT** (Rahovec, DJI Enterprise distributor on its own social posts) | It delivered Kosovo's first DJI Dock 3 to a solar park. Ask whether a public body is next, and for a public-sector dock price? |
| 4 | **e-prokurimi as a tender connector** | No plain-fetch answer from here; Firecrawl worked. Add it, with prokurimihapur.org for contract data? |
| 5 | **Albanian and Serbian word lists** (country map, block H) | Approve them, and add `XK: "sq"` to the country languages (Serbian for the north)? Today Kosovo drone pages sort as noise. |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | gzk.rks-gov.net LIGJI NR. 08/L-261 PËR MBROJTJE NGA ZJARRI (ActID 95844) | Firecrawl could not find the site on that try; no Wayback copy | The new fire protection law: who buys fire equipment |
| 2 | e-prokurimi contract files: "KONTRATA FURNIZIM ME DRONA.pdf", price lists (2022 police drone lots) | Attachments not opened | Winner, makes and unit prices of the police drones |
| 3 | njoftimetenderi.com "FURNIZIM ME DRONË, POLICIA E KOSOVËS" (budget 99,995 EUR, 2022) | JavaScript page, no text; no Wayback copy | A second police drone tender, larger than the 2022 negotiated one |
| 4 | prokurimihapur.org police buyer page | Saved text has no contract data [`4871be63`] | Police contract list and suppliers |
| 5 | GJEO-PROJEKT Facebook and Instagram posts (DJI Dock 3 and Matrice 4TD delivery) | Social media, not fetched | Who bought the dock, date, price |
| 6 | Instagram and Facebook: Kurti on the police drone and counter-drone unit (2 Jun 2026); "KINESKI DJI NA SEVERU KOSOVA" (union-donated drone) | Social media, not fetched | The unit's founding and fleet; whether the donated drone is DJI |
| 7 | kuvendikosoves.org (laws, questions) | `403` to plain curl, not tried with Firecrawl | Questions on police drones, the new procurement law if any |
| 8 | KRPP site (krpp.rks-gov.net) | No answer | Current thresholds after the amendments; rules for minimal-value buys |
| 9 | EU Office in Kosovo, US and UK embassy pages on drone donations | Not searched directly; only press copies saved | Models and values of donated drones |
| 10 | Correctional service, ambulance, Prishtina airport | Not reached | Drone and counter-drone use |
| 11 | Job ads | Not searched | Drone pilot posts at the police or AME |

## Events research (18 Nov 2026)

| # | Source | Why not fetched | What it would give |
| --- | --- | --- | --- |
| E1 | kosovopolice.com item on the Director General at the IACP conference (2025 or 2026) | HTTP 403, no Wayback copy | Delegation names and the year |
| E2 | aksp-ks.net NewsArticle 885 | Redirect loop; Firecrawl error | Kosovo Academy for Public Safety conference news |
| E3 | x.com/Kosovo_Police, x.com/dogana_e and the Kosovo Police Facebook page | Social media, not collected | Police and customs staff at events (kosovo-online cites Facebook as its source) |
| E4 | AKSP 5th international scientific conference on public safety, 19 to 20 Nov 2026 [`7f50f08f`] | Call for papers only; programme not yet published | Speakers from the police, AME and customs |
