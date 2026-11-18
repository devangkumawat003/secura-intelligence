# Drone permit sources: Central and Eastern Europe, Balkans, Türkiye

Checked 18 Nov 2026 for 22 countries: PL, BG, GR, RO, TR, HR, CZ, SI, RS, BA, SK, UA, LV, HU, EE, AL, LT, MK, XK, CY, ME, MD. One file per country: `docs/research/<cc>/permit-sources.json`. Nothing was loaded into the database and no feeds were created. The owner reviews first.

Method: searched each aviation authority's site in its own language and script (Firecrawl search plus the authority's own drone menu), then opened every list once. A list that was only mentioned is under `notFound`. Plain fetch was tried first and Firecrawl was used when the site refused it. The state-operations rules come from each country's Phase 0 map (section F), and the saved page ids are cited.

## Summary

| Country | Sources found | Usable now with list_page | Needs a new connector | Public-safety bodies visible | State operations: what is published |
| --- | --- | --- | --- | --- | --- |
| PL | 1 (ULC training operators, PDF) | none | PDF (122 pages) | no (first 20 pages) | nothing; each service keeps its own register (art. 44 ust. 2) |
| CZ | 2 (ÚCL zone measures; DroneMap) | zone table (html_table) | PDF step to read the zone manager; DroneMap not usable (encrypted) | no; the GEO1 zone rule mentions police and rescue flights | zone measures only; operator register not public |
| SK | 3 (temporary and permanent zone decisions; one exemption) | none | PDF decisions | no (event bans) | zone decisions; registers not public by law (§ 45a) |
| HU | 1 (police drone flight list) | none | yes: session portlet, Firecrawl label blocks | **yes: every row is a police unit** | **police publish every drone flight**; the military register of state operators is not public |
| SI | 2 (authorisation holders; public-powers declarations) | none | PDF | **yes: Gasilska zveza Krško, Luka Koper, Ministry of Defence, Forest Service** | list of public-powers declarations (1 row, heritage institute); police and civil protection not in it |
| HR | 2 (specific-category operator list; registration lookup) | none | xlsx | yes, one ministry (agriculture/forestry); 29 of 75 rows BVLOS | nothing found for police or army |
| CY | 2 (licensed operators on data.gov.cy; geo-zones JSON) | CSV (stale, 3 rows, pre-EU licences) | ED-269 JSON | zones only: police HQ, police stations, central prisons | nothing found |
| RO | 1 (registered UAS economic operators) | html_table via Firecrawl | none | no: all 19 rows are dealers | nothing; the military authority (AAMN) register is not public |
| GR | 1 (Diavgeia decisions, subject "drone") | none | Diavgeia JSON API | yes: civil protection, forest services, towns | every public drone purchase or use decision is a Diavgeia decision |
| LV | 1 (recognised training entities) | none (not permits) | none | no | nothing |
| EE | 1 (EANS UAS zones GeoJSON) | none | ED-269 GeoJSON | no (zone codes only) | nothing |
| MK | 2 (flight statistics; live flight map) | none | not tested | not shown | nothing |
| LT | 0 | none | none | no | nothing; LUC holders approve their own flights |
| BG | 0 | none | none | no | nothing |
| TR | 0 | none | none | no | nothing |
| RS | 0 (the menu's "Листа овлашћених оператера" returns 404) | none | none | no | nothing |
| BA | 0 | none | none | no | nothing; state drones must still go in the BHDCA record |
| ME | 0 | none | none | no | nothing |
| AL | 0 | none | none | no | nothing |
| XK | 0 | none | none | no | KFOR institutional UAS regulation and form (2017) on the AAC site |
| UA | 0 | none | none | no | nothing (wartime) |
| MD | 0 (caa.md answered HTTP 508) | none | none | no | nothing |

## The most useful sources

1. **Hungary: police drone flight list** (`adatvedelem.police.hu/dron`, "Egyedi közzétételi lista pilóta nélküli légi jármű alkalmazására"). 51 records on the default view. Each gives the police unit, the time window, the area, the state-drone category (B2 ×41, A1 ×9, B1 ×1) and the purpose. Example: Készenléti Rendőrség, Miskolci Rendészeti Technikum, 2026.11.11 – 2029.11.11. No models or docks are named.
2. **Slovenia: CAA list of specific-category authorisation and STS holders** (PDF, "Posodobljeno 01.09.2026", 71 holders). Names Gasilska zveza Krško, Luka Koper d.d., the Ministry of Defence and Zavod za gozdove Slovenije.
3. **Croatia: HACZ "Lista operatora u posebnoj kategoriji"** (xlsx, 5 Oct 2026, 75 rows). Gives the approval number, VLOS/BVLOS, the height limit and the area type. AIR-RMLD, which builds its own DroneBox, holds a BVLOS approval.
4. **Greece: Diavgeia decisions** (open JSON API; 188 decisions with "drone" in the subject). Every public drone purchase, contract or acceptance committee. Example: civil-protection drone flight services for the North Aegean region.
5. **Czechia: ÚCL zone measures, section "Prostory dle čl. 15 odst. 2 nařízení (EU) 2019/947"**. One row (GEO1). Each such measure names the zone manager and its BVLOS conditions. This is the legal form a fixed dock site outside the open category would most likely take, so new rows are worth watching.

## Patterns across countries

- **Almost no country publishes who holds a specific-category authorisation.** Only Slovenia and Croatia do among these 22 (Cyprus has a stale pre-EU list). The EU rules do not require publication, and LUC holders approve their own flights (Lithuania says so in plain words), so a dock programme under a LUC leaves no public permit trace.
- **State operations are outside the civil lists everywhere.** Police, border guard and customs drones are state aircraft in most of these countries (PL, HU, SK, RO, LV, LT, EE, MD, AL, UA, TR, RS, BA, ME, XK). Some keep their own registers: the service chiefs in Poland, the military aviation authority in Hungary and Romania, the BHDCA record in Bosnia. **Hungary is the only country where the police publish flight-by-flight records.** Czechia is the exception the other way: its police and fire drones fall under the EU civil rules (§ 54s (2)).
- **Fire services sit in between.** Where fire is not a state-aircraft purpose (AL, TR municipal fire, SI volunteer associations, PL OSP), fire bodies fly under civil rules and can appear in civil lists. Slovenia's list shows this (Gasilska zveza Krško).
- **Zone files list protected sites, not operators.** The Cyprus, Estonia and Czech zone data name police HQs, prisons and sensitive sites. Only the Czech Art. 15(2) zones name an operator, so zone data is a weak dock signal except there.
- **Format gap in the connector.** `list_page` reads csv, html_table and label_blocks. The two best new lists are xlsx (HR) and PDF (SI), and the Hungarian list needs a session or Firecrawl rendering.
- **Access.** ulc.gov.pl (Incapsula) and caa.ro (bot-check page) refuse plain fetches but Firecrawl reads them. tka.lt answers 403 to plain fetches. dane.gov.pl and drone.gov.mk refused connections from this host, and caa.md answered 508. No login or paywall was needed for any source recorded.

## Owner questions

1. Build a connector for the Hungarian police flight list (Firecrawl, label blocks)? Should each row be stored as a register record (a state-operation notice, not a permit)? And should a multi-year window at one site count as a fixed-site signal? It is not proof of a dock.
2. Add `xlsx` and `pdf` formats to `list_page`, so Croatia's and Slovenia's lists become configuration?
3. Add Greece's Diavgeia API as a connector, or does the tenders layer already cover it?
4. Should the radar watch the Czech Art. 15(2) zone section for new GEO rows (each is a fixed BVLOS site with a named manager)?
5. Send access-to-information requests where a register exists but is not published? Poland (ULC authorisations; the services' own registers), Bosnia (BHDCA record of state drones), Lithuania (TKA LUC list), Cyprus (EU-era DCA list), Türkiye (SHGM certified control-station software).
6. Slovenia's list names Gasilska zveza Krško and Luka Koper. Add them to account research now?
7. Test whether North Macedonia's live flight map (`drone.gov.mk/app/public_map.php`) exposes flight positions and operators? Repeated flights at one point would reveal a fixed site.
8. Retry dane.gov.pl (KSID counts) and caa.md from Railway, or drop them?
