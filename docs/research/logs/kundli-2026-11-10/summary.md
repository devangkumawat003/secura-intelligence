# Kundlis for the 16 Europe top leads (10 Nov 2026)

Owner: Kundli for each of the 16 top leads in the Europe report (DJI dock named on a saved page, not in FlytForce), Dock Radar's method, targeted search, every page saved in the app and moved through read → Match review → review.
Method: `docs/research/eu/kundli/_brief.md` (Dock Radar `kundli-creation-process.md`, 9 sections; country source map §G searched first and in full, then open web; no Firecrawl cap; full PDFs).
Each Kundli is a file in `docs/research/eu/kundli/` and a `kundli_doc` version on the account in the app (`save.log`).

| Agency | Country | Dock found | Stage the sources show | First contact |
|---|---|---|---|---|
| [British Transport Police](../../eu/kundli/british-transport-police.md) | GB | DJI Dock 3 + M4TD, 10+, 7 sites, owned, own pilots | Expanded (app said Procurement) | Simon Bachelor, Head of Drones Programme |
| [Police Commissioner NE Iceland](../../eu/kundli/police-northeast-iceland.md) | IS | DJI Dock 3 ×8, owned, own pilots (commissioner's letter) | Deployed in a 2-year trial (app said Pilot) | Bergur Jónsson; buyer Páley Borgþórsdóttir |
| [Tatra Volunteer Mountain Rescue](../../eu/kundli/tatra-volunteer-mountain-rescue.md) | PL | DJI Dock 3 + M4TD ×1 owned (PZU-funded); 4 docks lent for a 6-month test | Deployed (1); Intent for more sites | Marcin Józefowicz |
| [Lipowa Municipality](../../eu/kundli/lipowa-municipality.md) | PL | DJI Dock 3 (council page), SNH Group, owned, OSP pilots | Delivered, not yet shown in use | SNH Group; Jan Binda |
| [OSP Bodzanowice](../../eu/kundli/osp-bodzanowice.md) | PL | DJI Dock 3 + 2 M4TD, gmina Olesno bought (TED, EU 95%) | Delivered, not yet shown in use | Michał Junik (SNH); Wojciech Wiecha |
| [Bohemian Switzerland NP](../../eu/kundli/bohemian-switzerland-national-park.md) | CZ | DJI dock ×2, owned, own staff; model only from a dealer post | Deployed; 3rd dock funded | Jaroslav Hocko |
| [Kristiansandsregionen brann og redning](../../eu/kundli/kristiansandsregionen-brann-og-redning.md) | NO | DJI Dock 2 (DJI's own material); 1 roof box; UAS Norway holds the permit | Pilot (app said Intent) | Glenn Lunden |
| [Hamburg Police](../../eu/kundli/hamburg-police.md) | DE | 2 DJI Dock 3 on a trailer (press only) | Pilot; rooftop network Intent | Sebastian Krause |
| [Sant Josep de sa Talaia](../../eu/kundli/sant-josep-de-sa-talaia.md) | ES | 6 bases by Wolf Avionic; DJI only in press | Deployed (app said Procurement) | José Antonio Granados |
| [Rijkswaterstaat](../../eu/kundli/rijkswaterstaat.md) | NL | DJI dock at Kooysluis (Dock 2 or 3, sources differ), Dronebotics; 2nd box Stellendam | Pilot to Apr/May 2027 | Ariea Vermeulen |
| [Province of Noord-Holland](../../eu/kundli/province-of-noord-holland.md) | NL | Same trial; RWS runs the box, province gives the site | Pilot; evaluation end 2026 | A. Hulshof-Diederich; buyer Jeroen Olthof |
| [Croatian Mountain Rescue](../../eu/kundli/croatian-mountain-rescue.md) | HR | DJI Dock 4 prototype tested for DJI | Pilot (dock); drones Deployed | Filip Biočić |
| [Calabria Region](../../eu/kundli/calabria-region.md) | IT | DJI M3DT permit (forestry) expired 31 Jul 2026; no dock model or site | Hub network Intent | Marco Angilletti |
| [Municipality of Breda](../../eu/kundli/municipality-of-breda.md) | NL | DJI Dock 2, supplier Mapture's test | Ended Dec 2024; not a lead | Hans Nouwens |
| [Fire and Rescue Corps](../../eu/kundli/fire-and-rescue-corps-sk.md) | SK | Dealer TELINK's one-day demo, 21 May 2024 | No dock; not a lead | Milan Bartoš |
| [Sant Antoni de Portmany](../../eu/kundli/sant-antoni-de-portmany.md) | ES | None found | Intent; not a lead | Tomás Monzó |

## Pipeline totals
- Pages saved for the 16 agencies: 542 (all read by the app's reader; `read-*.log`).
- Firecrawl: 553 searches (894 credits), 549 saves, 24 full PDFs (`docs/research/be/kundli/_firecrawl-credits.log` from line 759).
- Match review: 81 names linked. Review: 192 facts accepted (58 + 35 + 57 + 42). People: 8 added, 5 matched. Nothing rejected, dismissed or blocked; no accounts created. Reports: `review/report-batch1.md`, `report-batch2.md`, `3a-report.md`, `3b-report.md`.
- CRM: none of the 16 is in Argus (crm_link, 25,741 rows, synced 2 Nov 2026). warm_path is empty (0 rows): warm paths have not been computed.

## Tool changes made in this run
- `kundli-dr.sh`: Firecrawl PDFs up to 40 pages; new `pdf` command saves every page of a long PDF (pdftotext).
- `read-ids.mts` (new): reader on an agency set's pages; re-signs in before the session expires; checks "already read" in chunks and stops on error.
- `names-dump.mts`: `ACCOUNTS`/`SINCE` filter. `kundli-save.mts` (new): fills §2 from crm_link/warm_path and saves via `save_kundli_doc`.
- Faults found: the first read pass ran with the AI proxy down (re-run); a read pass hit the session expiry (fixed); one pass re-read 4 pages and left 3 duplicate suggestions (`duplicates-to-dismiss.md`).
