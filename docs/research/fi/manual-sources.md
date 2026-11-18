# Finland: sources the tools could not fetch (for the owner)

Phase 0 · 5 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. Most Finnish government sites (poliisi.fi, raja.fi, polamk.fi, 112.fi, valtioneuvosto.fi, vm.fi, intermin.fi, pelastustoimi.fi, tulli.fi, puolustusvoimat.fi, maavoimat.fi, tietosuoja.fi) answer plain fetches with a Cloudflare bot check; we never solve it, so those pages were saved through Firecrawl or a Wayback copy, or not at all.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Police dock maker** (Polamk Tampere and Kouvola) | Official pages say "telakointiasema" and "Drone in a box" but name no maker. Ask the Polamk project team, or send a records request (tietopyyntö) to Poliisihallitus? |
| 2 | **Skydata Oy** (Skybox, DJI Dock 3 on FlytBase) | Ask through our partner channel whether Skybox is the police system, and which rescue services have tried it? |
| 3 | **Åland** | Keep it out of Phase 1 (own police, own rescue law, two tiny rescue authorities)? |
| 4 | **HILMA API key** (hankintailmoitukset.fi) | County and rescue drone buys below the EU threshold are published only in HILMA, and its open API needs a subscription key. Get one? Also add TED and Eduskunta connectors for FI in Settings › Data sources? |
| 5 | **Finnish and Swedish word list** (country map, block H) | Approve it: drop "ensivaste" (EMS sense), use "telakka" only next to drooni, replace "drooniasema" with telakointiasema, add droonilaatikot, Drone in a box, DIB, ensipartiona; and should FI also search Swedish words (dockningsstation, räddningsverk, polisinrättning, drönare)? |
| 6 | **HS, 2 Oct 2023, "Puolustusvoimat hyllytti kiinalaiset droonit"** | The original of the Defence DJI story is paywalled; only the Kaleva retelling is saved. Add it by hand as pasted text (needs a subscription), or leave it out? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | hankintailmoitukset.fi (HILMA) | Script app; open API needs a subscription key | County, rescue and municipal drone and dock buys below the EU threshold |
| 2 | Poliisihallitus order "Poliisin miehittämätön ilmailu" and its 28-page manual | Not found online | Police rules for automatic and BVLOS flight; dock use |
| 3 | pelastustoimi.fi and 112.fi home pages | HTTP 403 (bot check), Firecrawl timed out, no Wayback copy; the rescue list was saved from a Wayback copy | Rescue service and emergency centre pages |
| 4 | raja.fi news (meripelastus, 2022); raja.fi hallintoyksiköt | Bot check, Firecrawl timeout, no Wayback copy; the saved units page is only a stub [`ae4d6718`] | Border guard SAR drone news; unit list |
| 5 | logistiikkalaitos.fi procurement page | 403, Firecrawl timeout, no Wayback copy | The Defence logistics agency's buying role and its 60 000 euro line |
| 6 | valtioneuvosto.fi releases on the BMVI counter-drone application (9 and 23 Apr 2026), the ISF call, the second supplementary budget | 403, Firecrawl timeout, Wayback API rate-limited (`429`) | Border guard drone money (counter-drone, not DFR) |
| 7 | vm.fi and budjetti.vm.fi | 403 (bot check) | State budget lines for police and border guard; county funding 2026 |
| 8 | edilex.fi (HE 2/2026, TaVM 16/2026); verkkouutiset.fi | 403 (Cloudflare) | The procurement reform papers; the police UAS coordinator story |
| 9 | eur-lex.europa.eu | Bot check (HTTP 202) | EU thresholds (taken from the Council register copy instead) |
| 10 | doria.fi (Pelastusopisto report on drones in rescue; Lupa- ja valvontavirasto rescue assessments per county) | Cloudflare check | National rescue drone findings; county rescue service reviews |
| 11 | Finlex consolidated HTML pages (Kielilaki 423/2003, Saamen kielilaki 1086/2003, Self-Government Act 1144/1991, Aviation Act 864/2014 consolidated) | Script app; no PDF for older statutes; the consolidated Aviation Act path answered 404 on open data [`10e2d111`, `e5290b1c`]; statute numbers from Finlex search ⚠ | Language rules; current state aviation wording |
| 12 | stat.fi municipality list | Loads by script [`d2d8d1ae`]; the JSON API was read but not saved | The 308 municipalities with their county (count from `49cca161`) |
| 13 | rikosseuraamus.fi prisons page | 289 characters [`c20f378c`] | None; the centres page has the list |
| 14 | polisen.ax, raddning.ax, puolustusvoimat.fi, lvv.fi, intermin.fi | 403 to plain fetch; not tried with Firecrawl (budget) | Åland police and rescue; Defence; the new Lupa- ja valvontavirasto; the interior ministry |
| 15 | YTJ and PRH business register | Search app, not fetched | Business ids of counties, police, ports |
| 16 | Vihti viranhaltijapäätös on a municipal drone mini-tender (Skydata Oy, Geotrim Oy, Apr 2026) | oncloudos returned HTML, then 404 | A municipal drone purchase and its winners |
| 17 | Pirkanmaa hankintaohje 2026; Pohde hallintosääntö procurement limits | CloudNC download empty; Pohde document not located | Small-purchase limits; the rescue chief's signing limit in Pohjois-Pohjanmaa |
| 18 | Finlex Swedish consolidated hankintalaki | 404 on open data | Swedish procurement words |
| 19 | Eduskunta full-text search | eduskunta.fi PDFs answered 403; the open data API filters only by document number | Questions on DJI, police and rescue drone fleets and budgets |
| 20 | tietosuoja.fi, droneinfo.fi, Fintraffic airspace pages, consolidated poliisilaki camera sections | Not reached (tietosuoja.fi bot check; droneinfo.fi redirects to traficom.fi) | Camera and privacy rules for police and rescue drones; geozones |
| 21 | Kouvolan Sanomat, Tamperelainen, Åbo Underrättelser | Login wall or paywall [`0afc6bb4`, `721cbbbb`]; Åbo Underrättelser saved only its free opening lines (`24700409`, cited for two words) | Local stories on the police and rescue drones |
| 22 | Skydata Facebook post on DJI Dock 4; a LinkedIn post on a Pyhtää drone-in-a-box test | Platform pages; no Facebook, no LinkedIn (NFR-6) | Whether a DJI Dock was tested at a Finnish public body |
| 23 | Supo, Kyberturvallisuuskeskus, Puolustusvoimat own pages on DJI | None found | An official line on Chinese drones |
| 24 | Skydata reference list before the letter K | The saved page (`b3e6121c`, cited) starts at K | Other public-sector customers of the likely dock supplier |
| 25 | Contract end dates for the police, Customs and border guard drone frameworks | Not on the saved TED notices | Switching windows |
| 26 | Job ads (poliisi.fi jobs, Työmarkkinatori, county career pages) | Not searched | Drone pilot and drone coordinator posts |
| 27 | Smart Urban eFly seminar (Haaga-Helia, 2025): Sami Hätönen, Poliisi, on drone-in-the-box | Only a LinkedIn post names the speakers (NFR-6); no Haaga-Helia programme page found | Date, programme, Polamk's role |
| 28 | Maanpuolustuskorkeakoulu Drooniseminaari 28.10.2026 (Santahamina) programme | maanpuolustuskorkeakoulu.fi answered 403; the Wayback copy (`568c1578`) has no programme | Police, Border Guard and rescue speakers |
| 29 | Pelastustoimen ajankohtaispäivät 2025 (Mikkeli) and 2026 (Pori) programme PDFs on pelastustoimi.fi and intermin.fi | 403 and Firecrawl timeout; the 2026 programme was saved from sata.cloudnc.fi instead (`1e5b0549`); no 2025 programme found | 2025 speakers |
| 30 | Palopäällystöpäivät 2025 programme (8 to 10 Apr 2025, Tampere-talo) | Only a Facebook post and an issuu magazine (Palopäällystö-lehti 2/2025) carry it | 2025 speakers |
| 31 | Turvallisuus 2025 fair stage programme (Messukeskus, 8 to 9 Oct 2025) | Not on the saved pages; LinkedIn post only | Rescue department speakers |
| 32 | SecD-Day 2025 (29 to 30 Jan 2025, Helsinki): Defence Forces presence | valtioneuvosto.fi answered 403 and Firecrawl timed out | Exhibitor and speaker list |
| 33 | Teemu Veneskari's role: valtioneuvosto.fi names him "erityisasiantuntija" at the Ministry of the Interior (working group on authorities' drone use) | Not saved (403); our roster has him at Kymenlaakso Rescue Department | Whether he moved jobs (a mover, still a drone champion) |
