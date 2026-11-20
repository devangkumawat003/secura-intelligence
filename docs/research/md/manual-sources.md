# Moldova: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. legis.md and parlament.md answer plain fetches with a Cloudflare bot check; we never solve it. Some legis.md acts came through the app's Firecrawl fallback (Legea 325/2025, Legea 764/2001, HG 870/2020), others did not. politia.md and mai.gov.md did not answer from this laptop. The Transnistrian region is out of scope and is not listed here.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **MTender tender connector** (mtender.gov.md `/search/tenders`, public.mtender.gov.md OCDS API) | Every Moldovan public purchase is open, with an OCDS API and a text search. Add an MD tender connector on CPV 34700000-4 and the words dronă, drone, "aeronave fără pilot"? |
| 2 | **Romanian word list for Moldova** (country map, block H) | Approve it, and add `MD: "ro"` to the country languages (with the Romanian list from `../ro/country-map.md`)? Is a Russian pass needed for Gagauzia? |
| 3 | **legis.md behind Cloudflare** | Paste the blocked acts by hand, or let Firecrawl retry them (about 1 credit a page)? |
| 4 | **Transnistria** | Confirm the left bank of the Nistru stays out of scope. |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | legis.md: Legea 131/2015 privind achizițiile publice (doc_id=113104), in force until 31 Dec 2026 | `403` to the app and Firecrawl; no Wayback copy | The current thresholds and small-purchase rules in the law's own words |
| 2 | legis.md: HG 312/2026 (low-value purchase regulation, downloadpdf/154830) | `403` | The new direct-award limits from Jun 2026 |
| 3 | legis.md: Codul aerian 301/2017; the police law, the IGSU and border police laws | Not tried after the 403s | Which bodies fly state aircraft; drone rules for MAI |
| 4 | legis.md: annex of Legea 764/2001 | The saved copy has the law text but not the unit list | The list of raioane, municipalities and communes |
| 5 | mai.gov.md video page "MAI a fost dotat cu un nou lot de drone de supraveghere și monitorizare" | Connection reset; Firecrawl empty response | The make and number of the MAI drones |
| 6 | politia.md (police) | No answer | Police drone unit, traffic drones, makes |
| 7 | tender.gov.md (Agenția Achiziții Publice) | `403` | Threshold notices, guidance, the WTO thresholds |
| 8 | parlament.md | `403` (bot check) | Questions and bills on drones and on Chinese equipment |
| 9 | MTender award tabs of the IGPF drone tenders (e.g. ocds-b3wdp1-MD-1771242507247) | The saved pages show the contract notice tab only | Winners, makes and prices of border police drones |
| 10 | dse.md (IGSU) drone pages | Not tried | IGSU drone fleet and the new drone service |
| 11 | customs.gov.md, anp.gov.md (prisons) | Not searched for drones | Customs and prison drone use |
| 12 | Facebook pages of MAI, IGSU, IGPF, the police and news channels | Facebook, not collected | Drone handovers and drone patrols |
| 13 | Job ads | Not searched | Drone operator posts at MAI bodies |

## Events research (18 Nov 2026)

| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 14 | SKYWATCH project launch conference, 12 Oct 2026, Iași (politiadefrontiera.ro) | Our fetch and Firecrawl timed out; no Wayback copy | Moldovan Border Police people at the launch of the "Tactical drone surveillance for safer borders" project |
| 15 | IGSU Instagram post on the RESCUE 2026 conference in Iceland (16 to 18 Oct 2026) | Instagram | Names of the IGSU delegation |
| 16 | Moldova Security Forum 2026 full agenda (securityforum.md) | The saved page lists side events, not the speaker list [`7e4330a4`] | MAI, Police, Border Police and IGSU speakers |
| 17 | Black Sea Security Conference, Chișinău, 23 Mar 2026: concept note and agenda (mfa.gov.md links) | Links on the page, not opened [`93bd4c26`] | MAI and Border Police speakers |
| 18 | Facebook posts of the Border Police, IGC, IGSU and MAI (EU project launches, MODEX 2026, the IADLEST conference trip) | Facebook | Named officers at each event |
