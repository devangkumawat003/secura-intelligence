# Czechia: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are mismatched or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. e-Sbírka (e-sbirka.gov.cz) is a JavaScript app: every law in the country map was read from its own data feed and saved as the publisher's text at the official ELI address. senat.cz says `Disallow: /`, zakonyprolidi.cz and dronpro.cz forbid Claude bots (recorded only).

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **SecuDrone project** (Telink, ŘLP, ČVUT, Vězeňská služba; DJI Dock 3 at Dukovany, Matrice 4TD at Věznice Pardubice) | Contact the partners to learn who owns the docks and whether a public-safety body keeps one after the project? Who makes the contact? |
| 2 | **Prison Service Matrice 4TD** (country map, block I) | The page names a dock-only aircraft but no dock. Count it as a dock signal? |
| 3 | **Czech word list** (country map, block H) | Approve it, add a Czech (`cs`) list and `CZ: "cs"` to the country languages? Today Czechia is searched with the English words. |
| 4 | **NEN and Věstník veřejných zakázek** | Add a TED connector for CZ (works), and decide whether to read NEN or the Věstník (NEN gave no answer to curl) for notices below the EU threshold? |
| 5 | **NÚKIB China warning** | Watch NÚKIB and the Interior ministry for a drone-specific rule; treat bodies under the cyber law as weaker DJI dock leads? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | nen.nipez.cz (NEN, state e-tender system) | No answer to curl in 15 s; not tried through Firecrawl | Drone and dock tenders below the EU threshold, MV and HZS call-offs |
| 2 | vvz.nipez.cz (Věstník veřejných zakázek) | Not searched (search runs in the browser) | Podlimitní drone notices, award notices |
| 3 | NÚKIB news page of 3 Sep 2025 | Saved copy holds a sidebar article on cooling systems [`43ae59f2`]; the warning PDF was saved instead | None; the PDF is saved |
| 4 | mmr.gov.cz model directive and mesto-podebrady.cz directive (PDF) | The PDF tool got "fetch failed"; the MMR file was saved through the app instead, Poděbrady was not | Poděbrady signing bands |
| 5 | policie.gov.cz and hzscr.gov.cz unit lists | Saved copies hold only the menu [`dea6c3bb`, `b914266b`] | The 14 krajská ředitelství and 14 HZS krajů with addresses (also in the annexes to the police and HZS acts) |
| 6 | Annexes to zákon 273/2008 and 320/2015 (names and seats of the regional bodies) | Not pulled from the e-Sbírka feed | Official names of the 14 police and 14 HZS regional bodies |
| 7 | psp.cz interpelace and answers on drones or DJI | Not found with web search; psp.cz search not tried | Fleet counts, budgets, any line on Chinese drones |
| 8 | senat.cz | robots.txt `Disallow: /` (recorded only); not tried | Senate questions on drones |
| 9 | Horská služba ČR structure; ČČK mountain rescue page | Home page only; ČČK copy is a menu [`62f75c7e`] | Legal form, IZS status, drone use |
| 10 | Letiště Praha, Lesy ČR, ports | Not reached | Drone or dock use, counter-drone |
| 11 | ÚOOÚ (data protection) guidance on drones; ÚOHS decisions | Not searched | Camera rules for city police drones; complaints on drone buys |
| 12 | IDET (bvv.cz) and the Future Forces programme PDF | Not saved | Exhibitors with drones and docks; police and HZS speakers |
| 13 | Novinky's source on army and police DJI buying; Týdeník Policie Kladno article | Not saved | Fleet details |
| 14 | ISF, BMVI and UCPM project lists for Czech police and HZS | Not searched | EU-funded drone or dock projects |
| 15 | Job ads (police, HZS, city police drone pilots) | Not searched | Drone pilot and drone coordinator posts |
| 16 | Facebook and YouTube posts (Městská policie Most, Havířov, Pardubice; DJI Telink "ochrana kritické infrastruktury pomocí dji dock 2") | Social media, not fetched | Further city police drones; a DJI Dock 2 critical infrastructure video |
