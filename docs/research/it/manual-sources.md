# Italy: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. Three hosts forbid Claude agents in robots.txt (calabriaeuropa.regione.calabria.it, ilpiacenza.it, pordenonetoday.it); this is recorded in the country map, block G. Normattiva article views need a session cookie, so laws were saved as pasted text. quadricottero.com keeps only its tag cloud on a plain save, so its articles were saved as pasted text. carabinieri.it, eur-lex.europa.eu and documenti.camera.it do not answer plain fetches; their pages were saved through the app's Firecrawl fallback.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Regione Calabria dock permit** (ENAC ITA-OAT-00174/000, DJI Matrice 3DT, expired 31/07/2026) | The ENAC register shows no renewal. Ask the region's forestry department (the pec address is on the register), Dron-e or Unifly Consulting whether it was renewed or replaced, and who flies the planned hub network? |
| 2 | **Regione Calabria drone service** (Mer Mec Engineering Srl, TED 177764-2026) | The award notice gives no length and no dock words. Get the contract or the tender documents from the SUA Provincia di Crotone platform? |
| 3 | **Monfalcone Guardian Eye** (three DJI Dock 3) | No adoption found. Ask the comune or SkyDroneSolutions, or read the comune's albo pretorio by hand? |
| 4 | **Dock-only aircraft spellings** | Add "Matrice 3DT", "M3DT" and "Matrice 4DT" to `DOCK_ONLY_AIRCRAFT` (country map, block H)? |
| 5 | **Italian word list** (country map, block H) | Approve it? The app already searches Italy in Italian (`IT: "it"`). |
| 6 | **ENAC register as a saved search** | Read moduliweb.enac.gov.it/applicazioni/SAPR/APR_Lista_Unificata.asp monthly (one HTML table, no robots file), to catch every new dock permit and renewal? |
| 7 | **MIT art. 746 decrees** | The decree list on mit.gov.it is a script search; single PDFs fetch with curl but fail with the app's fetch. Add them by hand when a Polizia Locale lead appears, or build a register source? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | dati.camera.it (parliament open data, SPARQL) and camera.it pages | JavaScript bot check; we never solve it. A hearing memo came through Firecrawl, first 15 of 47 pages only [`bd24da50`] | Questions and answers on police drones, DJI or Chinese drones, fleet counts |
| 2 | senato.it questions | Not tried (search paths blocked in robots.txt, recorded only) | Same |
| 3 | interno.gov.it (Interior ministry, Dipartimento VVF pages) | HTTP `403` to plain fetch | The Interior opinion behind the Lecce circular; VVF drone decrees |
| 4 | Prefettura di Lecce circular Prot. 0024109 (12 Feb 2026) | Not published on any site we reached; only press and associations report it | The exact text and the Interior opinion it cites |
| 5 | Police "protocollo tecnico-operativo" with ENAC (DM 13 giugno 2022, art. 4) | Not found on any public page | How State police may fly BVLOS and from fixed sites |
| 6 | VVF decrees n. 51, 52, 53 of 22.10.2015, n. 25 of 23.02.2017 and n. 135 of 28.10.2015; circular EM17/2017 | Only a draft copy on a union site was found [`e65498db`, first 6 of 28 pages] | The VVF drone rules in force; whether automatic dock flights are allowed |
| 7 | Codice della navigazione art. 746 (Normattiva) | Article view needs a session cookie; not fetched in time | The equiparazione rule for Polizia Locale drones |
| 8 | L. 296/2006 art. 1 c.450 (Normattiva) | The page cuts art. 1 before comma 450 | The MePA duty text (5,000 EUR from L. 145/2018) |
| 9 | d.lgs. 209/2024 in the Gazzetta Ufficiale | Only the preamble was saved [`6c1691d8`] | Entry into force of the 2024 correction |
| 10 | acquistinretepa.it (Consip, MePA catalogue and frameworks) | Script app; the text is not in the page | A Consip drone or dock framework; DJI Dock listings on MePA |
| 11 | Carabinieri 120-SAPR tender: technical specification and award | Only the tender rules were saved (first 15 of 52 pages) [`ecebd711`]; no award on TED by 6 Nov 2026 | Winner, brand, any origin clause |
| 12 | Regione Calabria hub tender ("GARA ESECUTIVA") | Not found on TED or calabriaeuropa.regione.calabria.it | Dock maker, number of hubs, value |
| 13 | Comune di Monfalcone albo pretorio | Not reached; the police and safety pages have no drone text | A decision on the Guardian Eye docks |
| 14 | ilpiccolo.it (Monfalcone) and laguida.it (Borgo San Dalmazzo) | Bodies paywalled; only titles saved [`7a7c5b22`, `6188b20b`] | The MIT decree details for those police drones |
| 15 | agronotizie.imagelinenetwork.com "Droni, gli Usa mettono al bando DJI. E l'Europa?" (22 May 2026) | HTTP `403`; the Wayback copy is the 403 page too | Any Italian position on DJI |
| 16 | lapostadelsindaco.it (Polizia Locale drone rules, 4 Mar 2026) | Connection refused | The Lecce circular text, as reported |
| 17 | alessioporcu.it (Polizia Locale del Lazio drones, 10 Nov 2025) | HTTP `403` | Which Lazio comuni fly drones |
| 18 | anvusicilia.it and dirittoegiustizia.it on the Lecce circular | HTTP `403` | The circular text |
| 19 | lombardianotizie.online (Regione Lombardia police grants) and droneblog.news | HTTP `403` | Yearly Polizia Locale grants for drones |
| 20 | giustizia.it (DAP prisons) | No answer (timeout) | Prison drone and counter-drone buys |
| 21 | ENAC airports list | The airports pages hold no list in plain text | Airport operators as accounts |
| 22 | 118 centres per region; Guardia Costiera compartimenti | Not reached | Ambulance and coast guard accounts |
| 23 | Ministero della Difesa (DAAA) SAPR notices on TED (856453-2025, 128654-2026 and others) | Not saved | Defence drone frameworks open to police |
| 24 | Job ads (inPA, VVF and regional concorsi) | Not searched | Drone pilot and drone coordinator posts |
| 25 | quadricottero.com plain saves | Tag cloud only [`df65c105`, `cb215ea0`, `a70abb7e`, `6dfabbb6`, `acab3ec5`, `86a541b9`, `09a656cc`] | None; pasted copies are saved |
| 26 | questure.poliziadistato.it plain save | The cleaner dropped the list [`7648622f`] | None; the list is saved as pasted text |

## Events research, 18 Nov 2026
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| E1 | instagram.com/reel/DTaBMiLk2yh (Ministero dell'Interno, Corpo Nazionale dei Vigili del Fuoco at INTERSCHUTZ 2026) | Instagram, not collected | Who from the CNVVF went to Hannover, 1 to 6 June 2026 |
| E2 | instagram.com/p/DeOsHmdMIKv ("Droni e ambiente: la Sardegna protagonista al convegno") | Instagram, not collected | Which Sardinian officials spoke, at which event |
| E3 | Roma Drone Conference 2025 programme (romadrone.it/programma.html, Nov 2025) | The page now shows 2026; no Wayback copy after Dec 2024 | Speakers of 6 Nov 2025, "Droni salvavita" session (118 and health agencies) |
| E4 | Dronitaly 2024 session programmes (PDF per session on dronitaly.it) | Not fetched (links behind the programme script) | Police, fire and civil protection speakers, 9 to 11 Oct 2024 |
| E5 | Le Giornate di Polizia Locale 2025 speakers | Names render by script in a pop-up | City police commanders, 18 to 20 Sept 2025 |
| E6 | Programma_sett_2026-del-27-agosto.pdf (Giornate di Polizia Locale 2026) | Our reader kept pages 1 to 15 of 40 [`ff079266`] | The remaining sessions and speakers |
| E7 | LinkedIn post of Osservatori Digital Innovation on the Osservatorio Droni 2025 conference | LinkedIn, not collected | Public-safety speakers named |
| E8 | EXPÒL 2027 / URBAN TECH 2027 dates | Only on Facebook, Instagram and TikTok posts, which disagree (10-11 or 11-12 November 2027); urbantech.show/expol [`3e0d3df0`] names no dates | The 2027 edition dates for the EXPÒL series (event profiles packet 4, 20 Nov 2026) |
