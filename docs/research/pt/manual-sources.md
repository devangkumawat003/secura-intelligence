# Portugal: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. The Diário da República (diariodarepublica.pt) answers `403` to a plain fetch and to Firecrawl, so laws were saved from official copies elsewhere (ANAC, IMPIC, CNPD, parliament). anac.pt, aan.pt, emfa.pt, psp.pt, amn.pt, parlamento.pt, pgdlisboa.pt and hpdrones.pt do not answer from this machine; the ANAC, AAN and Air Force pages in the country map were saved through Firecrawl. The Portal BASE (base.gov.pt) was read through its own data endpoint, slowly, because it rate-limits fast use.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **GNR DJI Dock 2** (Unidade de Intervenção, GIOP) | Only DJI's webinar shows a GNR lieutenant using a DJI Dock 2 on the unit's perimeter. Ask GNR or HPDrones for an official page, contract or loan agreement so the lead can reach Confirmed? Contact the named lieutenant through GNR? |
| 2 | **Vila do Bispo "vigilância aérea autónoma"** | The contract (46.665,90 € + IVA, Hanner & Hanniel) points to a caderno de encargos that is not on BASE. Ask the município, or read the procedure on its tender platform, to see whether it is a DJI Dock? Same question for Portimão, Lagos and Albufeira. |
| 3 | **Municípia frameworks** (forest surveillance by drones, AQ/144/2026; civil protection equipment with a "Drone" lot) | Read the framework documents on Municípia's platform (may need a supplier login) to see if docks are covered and which municipalities may call off? |
| 4 | **Diário da República blocked** | Paste Lei n.º 95/2021, Decreto-Lei n.º 2/2023, Despacho n.º 9693/2025 and DL 197/99 (arts. 17 and 18) by hand, or allow another route? |
| 5 | **Portuguese word list** (country map, block H) | Approve the additions and drop `guarda municipal` from the `pt` list? |
| 6 | **BASE as a tender connector** | BASE has an undocumented JSON endpoint that answers a plain fetch; build a BASE connector for Portugal, or keep it manual? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | diariodarepublica.pt: Despacho n.º 9693/2025 (GNR drone cameras), Lei n.º 95/2021, Decreto-Lei n.º 2/2023, DL 197/99, Lei n.º 25-A/2025, Lamego's Despacho n.º 10067/2026 | HTTP `403` to plain fetch and Firecrawl [`30c17ea2`, 235 characters] | Camera authorisations, spending limits of state bodies and mayors |
| 2 | Instagram: HPDrones "Demonstração DJI Dock 3 com a GNR" (4 Jul 2025); Câmara Municipal de Moura post on "Vigilância Aérea Autónoma" (30 Sep 2026); Região Metropolitana de Coimbra post on the Matrice 4TD training | Login wall; `Disallow: /` | Dock make, unit, dates |
| 3 | Facebook: Municípia post saying the Matrice 4TD is a drone-in-a-box system; HPDrones post on a DJI Dock with a GNR territorial command (27 Mar 2026); GNR drone videos | Login wall; `Disallow: /` | Dock offers to municipalities; GNR commands with docks |
| 4 | LinkedIn: DR1 group post that a dock technology "está a ser validada com a GNR" (6 Jul 2026) | No LinkedIn collection (NFR-6) | Which dock, which GNR unit |
| 5 | Vila do Bispo, Portimão, Lagos and Albufeira procedure documents (caderno de encargos) | Not on BASE; Portimão's contract PDF is a scan | Whether the systems are DJI Docks |
| 6 | Municipal delegation PDFs: Mondim de Basto, Funchal, Fafe (scans); Santo Tirso, Sernancelhe (fetch failed) | No text layer or connection failure | More signing limits (C9) |
| 7 | anac.pt, voanaboa.pt, aan.pt | Connection times out from this machine (pages saved through Firecrawl) | State drone and BVLOS rules |
| 8 | psp.pt | Connection times out | PSP drone units and fleet |
| 9 | inem.pt | HTTP `403` | INEM drone use |
| 10 | espap.gov.pt | Redirect (`302`) not followed; not searched | State drone frameworks |
| 11 | parlamento.pt (questions and answers on drones) | Pages time out from here | Fleet counts, budgets, any line on Chinese drones |
| 12 | pgdlisboa.pt (consolidated laws) | Connection times out | Consolidated DL 58/2018 and Lei 95/2021 |
| 13 | hpdrones.pt | Connection times out | Public-sector references, dock offers |
| 14 | ANEPC data pages saved by sweep | Counters dropped by our cleaner [`127e256b`, `98307a04`]; re-saved as pasted text | None (pasted copies are cited) |
| 15 | AirHub "live operations" page | The saved text has no civil protection claim [`a4ba289c`] | AirHub's Portuguese civil protection customers |
| 16 | CNPD decision 121749 (PSP drones) | The download had no text layer | CNPD view on PSP drone cameras |
| 17 | RNBP fire brigade register (linked from prociv.gov.pt) | Not downloaded | The 434 brigades by name, for the account list |
| 18 | Job ads, events, Escola Nacional de Bombeiros | Not searched | Drone pilot posts; champions who speak in public |
| 19 | SEGUREX exhibitor list (LXFCE.ungerboeck.com app linked from segurex.fil.pt) | JavaScript app; only "Show Map" came back (events research, 18 Nov 2026) | Which agencies and drone makers had stands at SEGUREX 2025 and 2026 |
| 20 | YouTube: ENB seminar "Utilização de Drones em Missões de Proteção e Socorro" (SEGUREX 2025, youtube.com/watch?v=FUZZ02I_iTE) | Video; speakers not on any saved page | Names of the RSBL, GNR, PSP and FEPC drone speakers |
| 21 | Facebook and Instagram: ANEPC at SEGUREX 2025 and ALGARSAFE'25 (drone demonstrations by the FEPC); PSP at SEGUREX 2025; Proteção Civil de Lisboa at SEGUREX 2026 and the Smart Cities Summit; Bombeiros de Portimão "I Jornadas Técnicas de Busca e Salvamento com recurso a UAV"; GNR Unidade de Intervenção at "Protection of Public Spaces" (Vienna, 5 to 6 Nov 2026); Seminário do Dia da Polícia Marítima 2025 (Sines, 12 Sept) | Login wall | Names, roles and dates for those events |
| 22 | portugalsmartcities.fil.pt speaker bios 2026 | The saved speakers page [`95b8b95a`] lacks the bios | Susana Gonçalves's title (Diretora Municipal da Proteção Civil, Matosinhos) on a saved page |
| 23 | dronetechportugal.pt (DroneTech Portugal 2026, Viseu) | Site removed (404) [`0d2b8184`] | Speakers and institutions |
| 24 | inem.pt congress page (Fafe, 17 Jan 2026, "Regresso ao Futuro da Emergência Pré-Hospitalar") | Menu text only [`2cd16e3f`] | INEM speakers |
| 25 | XII Jornadas Novos Paradigmas da Proteção Civil (PROCIV26) programme (ulusofona.pt) | Programme is a separate download, not saved [`f484be41`] | ANEPC, GNR and Armed Forces speakers |
