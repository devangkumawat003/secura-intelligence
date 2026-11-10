# Netherlands: sources the tools could not fetch (for the owner)

Phase 0 · 5 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, teaser or short copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Caribbean Netherlands** (KPCN police, the island fire corps, the prison in Caribisch Nederland) | They are separate buyers outside the EU and outside the national Politie. Keep them out of the account list for now, or add them? |
| 2 | **Veenendaal dock hardware** (Veiligheidsregio Utrecht pilot on the Dronebotics network) | Dronebotics says in general it works with DJI Docks, but no pilot page names the hardware. If it is DJI, the Utrecht region is a lead candidate. Should we ask Dronebotics or the region directly? |
| 3 | **Police noodhulpdrone hardware** (Nijverdal) | The police pages name no aircraft or dock; Avy says it works with "a Dutch regional police force" on DFR. Ask the police, or file a Woo request (Wet open overheid)? |
| 4 | **ILT exemption records** | The 2024 Twente BVLOS exemption and any dock exemptions after 2019 are not in the Staatscourant. Should we file a Woo request to ILT for the list of state and dock exemptions? |
| 5 | **politie.nl** | Answers 403 to plain fetches, robots.txt included; some pages were saved anyway. Should we spend Firecrawl credits on the police organisation, unit and news pages? |
| 6 | **Tender connectors for NL** | TenderNed notices were saved one by one as PDFs and TED notices with `ted-save.mts`. Should we add TenderNed and TED connectors for NL in Settings › Data sources? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | IenW decision on the ROABL after Q3 2024 | Not found in the Staatscourant or the Tweede Kamer | Whether police, fire and customs moved to the EU drone rules, and from when |
| 2 | ILT exemption for the police Twente BVLOS tests (2024) | Not published in the Staatscourant; the date is from search snippets only | Exemption date, conditions, aircraft |
| 3 | Breda's own words on the DJI Dock 2 (council paper or city page) | Not found; the claim rests on Dronewatch | Dock model, operator, permit, current status |
| 4 | Dronebotics customer list and contract terms with the business club and the Utrecht region | Not public | Hardware, who pays, end date |
| 5 | Tweede Kamer amendment 2026D51279 (medical drone network, 15 million) | A .docx file; not saved | Who gets the money and for what |
| 6 | schiphol.nl shareholder page | HTTP 403 | Schiphol's shareholders (State, Amsterdam, Rotterdam) |
| 7 | unievanwaterschappen.nl | HTTP 403 | The water board list (the register list was used instead) |
| 8 | kustwacht.nl and the defensie.nl Kustwacht page | HTTP 404 or JavaScript only | Kustwacht fleet and drone use |
| 9 | reddingsbrigade.nl about pages | HTTP 404 | Number of local brigades |
| 10 | knrm.nl 2025 annual accounts with directors' report (PDF) | Returned HTML, not the PDF | KNRM legal form and fleet |
| 11 | knrm.nl stations page [136aa7bf] | The cleaner dropped the station list | Station list (the annual reports were used) |
| 12 | Nationaal Programma ISF (PDF on uitvoeringvanbeleidszw.nl) | Returned an HTML page, not the PDF | Drone or equipment lines in the Dutch ISF programme |
| 13 | EUR-Lex delegated regulations 2025/2150 to 2025/2152 | Empty response to a plain fetch (bot check) | The threshold regulations (the Council copies were used) |
| 14 | raad.hardinxveld-giessendam.nl, raad.dordrecht.nl, denhaag.nl PDFs | Returned HTML, likely a bot check; not solved | A zienswijze on a safety region budget, a council proposal, a donation mandate |
| 15 | Commissie van Aanbestedingsexperts advice register; rechtspraak.nl rulings | Not reached | Complaints about drone tenders |
| 16 | VNG model purchasing policy (model inkoop- en aanbestedingsbeleid) | Not reached | The default municipal single-quote and several-quote limits |
| 17 | PIANOo threshold page | Guessed address returned 404 | The national threshold summary (the Rijk circular was used) |
| 18 | politie.nl drones page | Question list only, no fleet figures | Current police fleet size |
| 19 | TED notice pages and PDFs (ted.europa.eu …/pdf, /xml) | Bot check (HTTP 202); old notices lack winner and value in TED's API | Winners and values of 2019 to 2022 police drone notices |
| 20 | Google News article links | Google answered 429 when resolving; addresses found by web search | Original article addresses |
| 21 | Intertraffic "NL Drone Dag" programme | The save printed no result | Speakers and exhibitors |
| 22 | DroneHorizon (Rotterdam, Sep 2025) | Not saved | Speakers and exhibitors |
| 23 | Amsterdam police drone team news page | Did not save | Team size and equipment |
| 24 | twente.com [2aef7c9b]; nhnieuws.nl Kooysluis follow-up [f92752ec] | Saved text unreadable | Brandweer Twente dock; the Den Helder trial results |
| 25 | Invoeringswet BES, official text | Seen only on a non-official copy | Papiamentu and English with government in Caribbean Netherlands |
| 26 | Rijkswaterstaat Drone2Go overview page [8b3af672] | Landing page only | The full Drone2Go partner list |
| 27 | Job ads (werkenbijdepolitie.nl, werkenvoornederland.nl) | Not searched | Drone pilot and drone coordinator posts |
