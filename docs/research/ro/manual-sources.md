# Romania: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. Most Romanian state hosts did not answer plain requests from this laptop (timeouts on anap.gov.ro, e-licitatie.ro, onac.gov.ro, insse.ro, politiadefrontiera.ro, anp.gov.ro, cnsc.ro, ue.mae.ro, dri.gov.ro; politiaromana.ro did not resolve). legislatie.just.ro also timed out but saved through the app's Firecrawl fallback; for the others Firecrawl failed too or no Wayback copy was usable. They may load from a Romanian network.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Poliția Locală Suceava dock** (budget amendment, council meeting 28 Aug 2026) | Did the council approve the 250,000 lei "platformă de andocare" system, and which dock? Paste the council decision (hotărâre) and its annex from primariasv.ro, or ask the local police. |
| 2 | **SEAP/SICAP (e-licitatie.ro)** | The national tender and direct-purchase portal timed out and Firecrawl failed. Use its open data on data.gov.ro, read it from a Romanian network, or paste notices by hand? Direct purchases under 270,120 lei are where single docks would be bought. |
| 3 | **Romanian word list** (country map, block H) | Approve it, and add a Romanian (`ro`) list and `RO: "ro"`? Today Romania is searched with the English words. Hungarian pages from Harghita and Covasna fit the existing `hu` list. |
| 4 | **IGAv drone frameworks** | IGAv is the Interior Ministry's central drone buyer (OUG 110/2023). Ask IGAv whether a framework for docks is planned, or wait for TED notices? |
| 5 | **TED connector for RO** | TED holds about 180 Romanian drone notices since 2017 (buyer country ROU). Add a TED connector for Romania? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | anap.gov.ro threshold notice (Dec 2025) | Timeout; no Wayback copy | 2026 thresholds (the law text on legislatie.just.ro carries them and was used) |
| 2 | e-licitatie.ro notices CN1089782 (IGSU, Feb 2026) and CN1083530 (Jul 2025) | Timeout; Firecrawl HTTP 500 | IGSU drone specs; the counter-terrorism drone system |
| 3 | onac.gov.ro list of central frameworks | Timeout; no Wayback copy | Any drone or dock framework of the national central buyer |
| 4 | insse.ro SIRUTA register | Timeout; no Wayback copy | The official list of 41 counties, 103 municipalities, 216 towns, 2,862 communes |
| 5 | politiadefrontiera.ro (38 drones, counter-UAS project BV1A6_04) | Timeout; Firecrawl failed | Fleet, models, project values (a Profit.ro copy of the press release was used) |
| 6 | politiaromana.ro unit lists | Host did not resolve | The county police inspectorates and DGPMB units |
| 7 | anp.gov.ro list of subordinate units | Timeout; no Wayback copy | Prisons as accounts |
| 8 | customs.ro (Autoritatea Vamală Română) | HTTP error; robots.txt forbids ClaudeBot, anthropic-ai, Claude-Web | Customs drone use |
| 9 | caa.ro and uas.caa.ro (AACR) | A code check page ("What code is in the image?"); never solved | Civil drone rules, geographic zones, specific-category permits |
| 10 | libertatea.ro article on MApN, DNA and IGSU DJI drones | "Distinct Captcha" page [`583e5f33`] | The official answers (G4Media's original is saved and used) |
| 11 | cdep.ro and senat.ro questions on drones and DJI | Search found none; the two saved cdep.ro pages are off topic [`1541eb9f`, `239d3187`] | Police, gendarmerie and IGSU drone fleets, any line on Chinese drones |
| 12 | The 2021 emergency ordinance on third-country bidders | Not saved; only a Radio România news copy | Its number and text; whether it applies to a Romanian DJI dealer |
| 13 | cnsc.ro and portal.cnsc.ro decisions | Timeout | Complaints on drone tenders |
| 14 | ue.mae.ro (country data), dri.gov.ro (minority languages) | Timeout | Commune count; the 20% minority language rule |
| 15 | Legea 273/2006 (local public finance), Codul administrativ | Not saved | Budget calendar; minority language rule |
| 16 | ANSPDCP (data protection authority) | Not tried | Opinions on police and local police drones |
| 17 | Ambulance services (SAJ, SABIF), military police, CNAB airports, ports | Seen in search only | Account lists and drone or counter-drone use |
| 18 | Job ads (MAI, local police) | Not searched | Drone pilot and drone coordinator posts |
| 19 | academiadepolitie.ro conference pages: "Jandarmeria Română, tradiții și perspective" (13th edition, 2026, programme PDF) and "Provocări și strategii în ordinea și siguranța publică" (11th edition, 20 to 21 Nov 2025) | HTTP 502; both addresses saved as the home page [`eb594418`] (events research, 18 Nov 2026) | Speakers from the Gendarmerie, police and ISU inspectorates; paste the programmes |
| 20 | politiadefrontiera.ro notes on FRONTLINERS 2025 and FRONTLINERS 2026 | Timeout; Firecrawl timeout; no Wayback copy | Which Border Police officers spoke or attended |
| 21 | Facebook: Poliția de Frontieră and ISU București-Ilfov posts on BSDA 2026; Poliția Română on SIAS-BIAS 2026; IGAv on Drobeta Fly-In 2026; DSU post on the European Civil Protection Forum 2026; Salvamont post on hosting CISA-ICAR 2027 | Facebook (login wall) | Stands, delegations and names for those events |
| 22 | dsu.mai.gov.ro/comunicate-oficiale/1174 | No text (JavaScript); Firecrawl 408 | The DSU note on the European Civil Protection Forum 2026 |
| 23 | SIGSEC 2026 speakers (tntexpo.ro, 17 Nov 2026, Police Academy) | Not published when checked [`75742d16`] | MAI, IGSU, police and gendarmerie speakers; re-check after the event |
| 24 | Scribd: "Conferinta Stiintifica Internationala 2025" (gendarmerie) | Scribd (login for full text) | Speakers from the gendarmerie inspectorates |
| 25 | newstrategycenter.ro Unmanned Systems Forum 2024 and 2025 | Saved, but the forum name is only in the page title [`80102944`, `aa3ca2f7`, `ccb96e38`, `ada6fd8e`] | A page with "Unmanned Systems Forum" in its text, so Raed Arafat (2025) and Teodor Incicaș (2024) can be loaded |
| 26 | Facebook: Romexpo post "Welcome home, BSDA 2028!" | Facebook (login wall); bsda.ro does not name the 2028 dates yet | The official BSDA 2028 dates (listings say 17-19 May 2028) (event profiles packet 5, 20 Nov 2026) |
