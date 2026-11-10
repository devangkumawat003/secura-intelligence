# Lithuania: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are thin or wrong copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. Most Lithuanian government hosts (e-tar.lt, e-seimas.lrs.lt, the lrv.lt sites of VPT, PAGD, police, VSAT, LTSA, kam.lt, vilnius.lt, osp.stat.gov.lt) answer plain fetches with a Cloudflare bot check (`403`). We never solve it: their pages were saved through the app's Firecrawl fallback, and their robots.txt files could not be read. lrt.lt, delfi.lt, idvilnius.lt and ores.lt forbid ClaudeBot in robots.txt (recorded only).

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **ID Vilnius base-station rental** (TED 855103-2025, award 129378-2026, IT logika) | Read the tender documents in CVP IS: which station and aircraft (DBOX, with which drone), term, and whether the police pilot uses them? Is a non-DJI dock city a target at all (owner decision 2)? |
| 2 | **Government resolution Nr. 280 (30 Mar 2022) and its annexes** | Paste the CPV list and the untrusted-state list, and find the Safe Network user list, to see whether police, VSAT, PAGD and municipalities are covered by VPĮ art. 37 (9). |
| 3 | **Police drone kit from UAB Promaksa** (TED 567919-2026, 120,000 EUR) | Which maker? Promaksa sells DJI. |
| 4 | **Bot checks on government sites** | Keep using Firecrawl for e-tar, e-seimas and lrv.lt pages (about 1 credit a page), or paste them by hand? |
| 5 | **Lithuanian word list** (country map, block H) | Approve it, add a Lithuanian (`lt`) list and `LT: "lt"` to the country languages? Add Polish or Russian words? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | LTSA order Nr. 2BE-188 (15 Oct 2024) on state drones, on e-tar.lt | Bot check; only a copy of the title and first points on infolex.lt was saved [`3d5528b7`, cited for the title and dates] | How police, VSAT and PAGD may fly state drones; any dock or BVLOS rule |
| 2 | CVP IS (pirkimai.eviesiejipirkimai.lt) notices and documents | Not read | Small drone purchases; ID Vilnius and police tender documents |
| 3 | CPO LT catalogue (katalogas.cpo.lt) | The saved page is a cookie banner [`20120f84`] | Any drone or dock item, call-off rules |
| 4 | lnk.lt police pilot story | Saved text is an ad-block notice [`7e33e8a0`] | None; LRT and BNS copies are saved |
| 5 | BPC (112), GMP, Muitinė, Kalėjimų departamentas pages | Not reached; lrv.lt bot check | Drone use at these bodies |
| 6 | PAGD structure and current drone fleet | Not reached | Fire and rescue drone units, any dock plan |
| 7 | Seimas questions on drones and DJI (lrs.lt, e-seimas) | Not searched; e-seimas bot check | Fleet counts, the China line |
| 8 | State Data Protection Inspectorate drone guidance | Not searched | Privacy rules for police drones |
| 9 | Language law (Valstybinės kalbos įstatymas) | Not saved | Language rule for block A |
| 10 | Ports (Klaipėda), airports, events, job ads | Not searched | Civil dock users; drone lead speakers; drone pilot posts |
