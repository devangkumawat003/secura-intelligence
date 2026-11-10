# Norway: sources for each step a public body takes to buy and fly a drone or dock

Saved search `norway-sources` ("Research NO · Norway's own sources for each buying step"). Checked 5 Nov 2026. Page ids in brackets are saved `source_item`s (first 8 characters). Ids in backticks come from earlier Norway work (`buying-tracks.md`, `evidence.md`).


How robots.txt was read: one plain request per host, with a generic user agent. "All bots" means the `User-agent: *` group. "Blocks AI bots" means the file names ClaudeBot, GPTBot and others, but not `*`.

## 1. The table

| Step | Source | What it gives | Publisher | Free and public | robots.txt and terms | API or download | Goes back to | Drone example (saved page) |
|---|---|---|---|---|---|---|---|---|
| Tender | **Doffin** search | Every Norwegian notice from NOK 1.3M (FOA § 8-17): intent, competition, award, cancellation, RFI | DFØ | Yes | `Disallow:` (empty), so everything is allowed | The site's own JSON calls work without a key: `api.doffin.no/webclient/api/v2/search-api/search` and `…/notices-api/notices/<id>`. The documented API `api.doffin.no/public/v2` answers "missing subscription key" | 2017 (oldest "drone" hit is 2017-293634) | Bergen brannvesen "Drone for VBR", thermal drone with "ladestasjon", NOK 300,000 [a90c8139]; Fredrikstad brann- og redningskorps "Beredskapsdrone-løsning", 36-month pilot with Andøya Space [5dd44233]; PFT "Dronesystemer" [23ff7880] |
| Tender | Doffin `competitionDocsUrl` field | Names the tender platform where the documents sit, for each notice | DFØ | Yes | As above | In the notice JSON | Same | See the platform map below |
| Tender documents | **Mercell** (permalink.mercell.com, KGV) | Specifications, Q&A, award letters | Mercell | Login for documents | robots.txt and permalink pages answer a Cloudflare check (HTTP 403) | No public API | — | Bergen brannvesen notice points to `permalink.mercell.com/271248945.aspx` [a90c8139] |
| Tender documents | **EU-Supply** (eu.eu-supply.com) | Same, for PFT and Statens vegvesen | Visma (EU-Supply) | Login for documents | robots.txt answers HTTP 202 with an empty body (bot check) | No | — | PFT "dronetilhengere" points to `eu.eu-supply.com/app/rfq/rwlentrance_s.asp?PID=410425` [f08a2707] |
| Tender documents | **Visma TendSign** (tendsign.no / tendsign.com) | Same, for Avinor, Bane NOR, Levanger, Ålesund, NMBU, UiO | Visma | Login for documents | `User-agent: * Disallow: /` on both hosts | No | — | Levanger kommune "drone - fotokite på vegne av IHBR" [cf7c7dae] |
| Tender | **TED**, Norway | EEA-threshold notices (state ≥ 1.63M, others ≥ 2.5M) | EU Publications Office | Yes | robots.txt answers HTTP 202 (bot check); the search API is open | `api.ted.europa.eu/v3/notices/search`, no key. `buyer-country=NOR AND classification-cpv=35613000` gives 54 notices | 2017 | PFT "Drone systems" 769513-2025 `f6c80c10` |
| Tender | Achilles (UNCE) | Supplier qualification system for utilities | Achilles | Login | Not checked | No | 2021 | 18 Doffin "drone" hits are UNCE qualification notices (noise) |
| Decisions | **eInnsyn** | Public journals of state bodies and many municipalities: letters, contracts, case numbers | Digdir with Oslo kommune | Yes, on screen | `Disallow: /sok`, `/saksmappe`, `/moetemappe`, `/api/`. api.einnsyn.no: `Disallow: /` | Documented API, but robots forbids it | About 2014 | Nothing saved (robots). Lead to check by hand: case "Drone som første respons" 2026/217117 (`manual-sources.md` #1) |
| Decisions | Municipal meeting systems: **Elements / Sikri** (`prod01.elementscloud.no`, "publikum"), **Public 360 / Tieto** (`opengov.360online.com`), **Acos** (`innsyn.onacos.no`), **Framsikt** (`framsikt.net`) | Notices of meetings, case papers, minutes, budget documents | Each municipality, on a vendor host | Yes, on screen | **All four shared vendor hosts say `User-agent: * Disallow: /`.** Some councils run the same software on their own domain, for example `publikum.trondheim.kommune.no` (Elements), which had no robots rule | No public API | Varies, often 2010 on | Not read on vendor hosts. What can be read is the PDFs that councils put on their own site, e.g. Bindal's budget case paper: "I forbindelse med viltettersøk er det ønske om å investere i drone" [b9ec8878] |
| Decisions | **IKS representantskap papers** | Board minutes, plans and budgets of fire IKS | Each IKS on its own site (WordPress for GBR, Konsek) | Yes | gbr.no and konsek.no allow everything | Sitemap only | About 2021 on the sites seen | No drone decision found in GBR's 2021–2025 minutes. KBR's papers are still on the manual list |
| Complaints | **KOFA** (klagenemndssekretariatet.no) | Every procurement complaint and fine, with buyer, complainant and summary | Klagenemndssekretariatet | Yes | Allows everything except wp-admin and wpforms | Site search `/?s=drone`; WordPress REST at `/wp-json/wp/v2/` answers | 2003 | Kystverket's 2018 drone framework "på vegne av fire offentlige etater", fine for an illegal direct award, Nordic Unmanned as complainant [91ad68c6]; same framework, award evaluation [ca88e32d]; Forsvarsbygg 2025/1860 [35821693] |
| Control | **Riksrevisjonen** | Audit reports on agencies | Riksrevisjonen | Yes | robots.txt answers "Request blocked" (403) | No | — | Not fetched. Firecrawl `site:` search found no drone report |
| Control | **Sivilombudet** | Ombud statements | Sivilombudet | Yes | Allows everything | No | — | `site:` search: 0 drone hits |
| Control | **Datatilsynet** | Decisions and guidance on camera drones | Datatilsynet | Yes | robots.txt returns an error page (500) | No | — | Already covered by the `privacy` feed (6 pages) |
| Money | **statsbudsjettet.no / regjeringen.no** (Prop. 1 S, tildelingsbrev, instructions) | State budget lines, allocation letters, tasks | Finansdepartementet, ministries | Yes | statsbudsjettet.no redirects to regjeringen.no, which answers a Cloudflare check (403) even for robots.txt | No | 2000s | Police 2026 tildelingsbrev: "Politiet må videreutvikle dronekapasiteten…" `4d7919f3` (only pages 1–15 saved) |
| Money | **Stortinget data** (data.stortinget.no) | Propositions, questions, votes | Stortinget | Yes | `Allow: /`. stortinget.no has `Crawl-delay: 5` and blocks GPTBot | Open JSON/XML API, e.g. `/eksport/sesjoner?format=json` | 1986 on the API | Already covered by the `parliament` feed (21 pages) |
| Money | **KOSTRA / SSB statbank** | Municipal fire spending and key figures per municipality | SSB | Yes | Only `/a/kostra/stt` is disallowed | PxWeb API `data.ssb.no/api/v0`; table 12058 "Brann- og ulykkesvern" 2015–2025 | 2015 (table 12058) | Table page [ae3ed275]. It has no drone line: it gives money context, not drone proof |
| Money | **Municipal budgets and økonomiplaner** | Investment lines naming drones | Each municipality | Yes | Usually allowed on the council's own site | PDF only | Varies | Bindal [b9ec8878]; earlier `9b2e79d6`, `2b71fa9c` |
| Flight | **Luftfartstilsynet** | Rules, forms, registration guide. The operator register itself is not public | Luftfartstilsynet | Guidance yes, register no | Only `/episerver/CMS/` is disallowed | No | — | "To fly a drone in Norway, you must register at flydrone.no" [86f05774] |
| Flight | **flydrone.no** | Operator registration and courses | Luftfartstilsynet | Login | `Disallow: /`, but `/register` and `/privacy` are allowed | No | — | No operator list. A past flaw that let people pull operator data was closed (tu.no, seen in search), so the data is meant to stay closed |
| Flight | **Avinor** drone pages, **NinoxDrone2**, NOTAM / AIP (ais.avinor.no) | 5 km airport zones, permission requests, drone danger areas | Avinor | Map and AIP yes, app requests no | avinor.no has no disallow rules | No | — | Avinor gets "ca. 600 forespørsler om droneflyvninger via appen Ninox Drone" a month [8c0d38a6]. Note: the English dronemap address we saved is a "page does not exist" page [5e5cf882] |
| Flight | **HemsWX** (Norsk Luftambulanse) | Drone registrations shown to air ambulance, police and rescue helicopters | Stiftelsen Norsk Luftambulanse | Login | — | No | 2023 (the drone module) | "dronevarsler i HemsWx Drops … brukes av blant annet Politiet og redningshelikoptr[e]" [8c0d38a6]; HRS guidance `76c939ed`, `54711d48` |
| Flight | **Lovdata** | Laws and regulations (state drone rule, FOA) | Lovdata | Yes | **lovdata.no: `User-agent: * Disallow: /`** (only named search engines, crawl-delay 5). api.lovdata.no also says `Disallow: /` | Free documented bulk files at `api.lovdata.no/v1/publicData/list` (Norsk Lovtidend, current regulations; updated daily) | 2001 (Lovtidend files) | State drone rule `7f37ef2b`. ⚠ Earlier lovdata pages in `procurement-law` (14 pages) were fetched although robots disallows it |
| People and organisations | **Brønnøysund** (Enhetsregisteret, data.brreg.no) | Every public body, IKS and company: org. no., form, address | Brønnøysundregistrene | Yes (NLOD) | www.brreg.no: `Crawl-delay: 10`. The API is open | `data.brreg.no/enhetsregisteret/api/enheter?navn=…` (tested) plus full download | Current plus history | Already used for the account universe (`org-pages`) |
| People and organisations | **DSB** pages, **BRIS** / brannstatistikk.no | DSB's "Spesialtjenester" page on fire-service drone services; BRIS call-out statistics (login for fire services) | DSB | Pages yes, BRIS login | dsb.no has no disallow rules | No public API for BRIS | 2016 (BRIS) | "Dronetjenester har blitt en viktig del av brann- og redningsvesenets verktøykasse" [35e56cde] |
| People and organisations | **Politiet** | Districts, units, press | Politiet | Yes | Disallows `/api/`, `/sok` and alerts | No | — | National DFR pilot opening, NRK [c71b0bb8]; POD `7ca4cb8a` |
| People and organisations | **FORF** | Volunteer rescue bodies, exercises, seminars | FORF | Yes | Disallows `/admin/` and `/er/` | No | About 2020 | Finnmark exercise: "deltok politiet med egen drone" [2ae72de9] |
| People and organisations | NBLF, UAS Norway | Fire officers' union; operator for KBR | NBLF; UAS Norway | Yes | NBLF `Allow: /`; uasnorway.no allows ordinary crawling (bans training bots) | No | — | UAS Norway "har det flyoperative ansvaret" at KBR `91e4d2c0` |
| People and organisations | Brannsjefforbundet | Fire chiefs' association | — | — | No answer from brannsjefforbundet.no | — | — | Not reached |
| Jobs | **arbeidsplassen.nav.no** | Most public job ads (state and municipal) | NAV | Yes | `Disallow:` (empty) | Public feed API `pam-stilling-feed.nav.no` needs a token (401 without one) | Rolling | Only a defence-industry drone pilot ad found (not saved) |
| Jobs | Jobbnorge | Public-sector job ads | Jobbnorge | Yes | Only PDF listings are disallowed | No | Rolling | No drone pilot or drone coordinator ad found |
| Jobs | Webcruiter | Job ads | Visma | Yes | `*` is `Disallow: /` (only Googlebot gets ad pages) | No | — | Not usable |
| Jobs | finn.no | Job ads | Schibsted | Yes | Long disallow list incl. `/job.html` | No | — | Not used |
| Grants | **Sparebankstiftelsen DNB** | Each grant on its own page (recipient, amount, purpose) | Sparebankstiftelsen DNB | Yes | Allows everything (bans training bots from art pages only) | Sitemap | About 2015 | "EIDANGER JEGER OG FISKERLAG får 50 000 kroner til termisk drone" [5f520073]. Volunteer and rescue groups show up here |
| Grants | **Gjensidigestiftelsen** | Grant lists | Gjensidigestiftelsen | Yes | Allows everything | WordPress RSS, incl. `/search/drone/feed/rss2/` | — | `site:` search: 0 hits |
| Grants | **Forskningsrådet prosjektbanken** | Every RCN-funded project since 2004, plus EU projects with Norwegian partners | Norges forskningsråd | Yes | **Blocks AI bots by name** (ClaudeBot, GPTBot…) | Open dataset on data.norge.no [43cb0225] | 2004 | SINTEF "Droner i brann- og redningstjenesten" / Røros hangars, RCN-funded `d84e4740` |
| Grants | Innovasjon Norge | Customer stories, grants | Innovasjon Norge | Yes | robots.txt is behind a "Security Check" page | No | — | Customer story "Droneteknologi som redder liv" (search hit, not saved) |
| Grants | CORDIS, Kohesio | EU projects with Norwegian partners | European Commission | Yes | CORDIS disallows `/search` and `/data/`; Kohesio robots.txt returns the app page | CORDIS bulk data on data.europa.eu | 1990 (CORDIS) | Already covered by `eu-projects` |
| Media | **NTB Kommunikasjon** | Press releases from agencies, Avinor, DSB, Kystverket | NTB | Yes | Disallows `/data/attachments/` only; `Crawl-delay: 1` | Per-publisher pages | About 2010 | Avinor and Norsk Luftambulanse on drone alerts for air ambulances [8c0d38a6] |
| Media | NRK | National and regional news | NRK | Yes | Disallows `/sok/` and some paths | RSS per section | — | [c71b0bb8] |
| Media | tu.no, Politiforum, Kommunal Rapport | Trade press | — | Mostly | All allow | RSS | — | Dronemagasinet on Politiet's DJI Dock 3 `237579b9`, `4e1afd9b` |
| Media | Dronemagasinet, Brannmannen | Drone and fire trade press | — | — | No answer at dronemagasinet.no or brannmannen.no robots.txt | — | — | Earlier Dronemagasinet pages saved (above) |
| Media | Retriever | News archive | Retriever | **Paid** | `/internal/` only | Paid API | 1945 on | Owner subscription only |
| Media | Amedia papers | Local news | Amedia | Paywall | — | — | — | Wayback only (`manual-sources.md` #4) |

### Tender platform map (from Doffin `competitionDocsUrl`, all 140 notices that match "drone")

| Platform | Notices | Buyers seen |
|---|---|---|
| Mercell | 28 | Bergen brannvesen, Forsvarsmateriell, Forsvaret (FLO), Forsvarsbygg, Kystverket, Sykehusinnkjøp [3186baac], Nasjonalt kommunesamarbeid for 110-sentralene [7cfad6d4], Finnmark [19221654] and Innlandet county councils, Alver [41ee6d7d], Ringsaker, Tønsberg, Kartverket |
| TendSign (Visma) | 11 | Avinor, Bane NOR, Levanger (for IHBR), Ålesund, NMBU, UiO, Andøya Space |
| EU-Supply (Visma) | 7 | Politiets fellestjenester, Statens vegvesen, Statsforvalteren i Innlandet |
| Achilles | 18 | Utility qualification notices |
| Own portals | 4 | Miljødirektoratet (tilbudsportal), Statnett (Ivalua), Oslobygg (Artifik) |
| None given | 32 | Mostly older or intent notices |

So PFT uses EU-Supply. Forsvarsmateriell, Sykehusinnkjøp, Bergen and most municipalities and counties use Mercell. Kystvakten's RPAS buy went through FLO on Mercell [f48c77ee].

Search words: the five words were tried on Doffin. "dronehangar", "drone i boks", "droneboks" and "dronestasjon" give **0** hits. "drone som første respons" gives 2 (both PFT "Dronesystemer"). "drone" gives 140. Docks are bought inside drone frameworks, not under their own name.

## 2. Can it be added to the app?

| Source | Feed or connector | How |
|---|---|---|
| Doffin | **Yes: connector** (new adapter, like TED) | Short term: the site's own JSON calls at 1 request/s (robots allows). Better: the documented API with a key (owner). Text from Doffin's fields, as done here with a small script modelled on `ted-save.mts`. The notice gives buyer org. no. and CPV, and names the platform |
| TED Norway | Yes: already a connector | Add `buyer-country=NOR`, CPV 35613000 and 35000000 to the register feed |
| KOFA | **Yes: saved search or list-page feed** | Robots allows; WordPress REST and search. A monthly check for "drone", "UAS", "RPAS" |
| Stortinget | Yes: already a feed | Open API |
| SSB KOSTRA | Yes, as reference data (not a lead source) | PxWeb API, table 12058 |
| Brønnøysund | Yes: already used | Open API |
| NTB Kommunikasjon | **Yes: newsroom feed** | Per-publisher pages for Politiet, DSB, Avinor, Kystverket, fire IKS. Keep drone-word titles only (decision 16) |
| Sparebankstiftelsen DNB | Yes: saved search | Grant pages; sitemap |
| Gjensidigestiftelsen | Yes: RSS feed | `/search/drone/feed/rss2/` |
| Prosjektbanken | Yes: data download | Use the data.norge.no dataset, not the site (robots bans AI bots) |
| Lovdata | Download only | Use the free `publicData` files. ⚠ Stop fetching lovdata.no pages |
| Council PDFs on own domains | Yes: saved searches per council | Firecrawl `site:<kommune>.kommune.no drone` |
| NRK, tu.no, Politiforum | Yes: RSS / Google News | Already in `news` |
| NAV job feed | Connector, after a token (owner) | `pam-stilling-feed.nav.no` |
| DSB pages, Luftfartstilsynet, Avinor, FORF | Pages only | Watch a few fixed pages for changes |
| eInnsyn | **No** (robots) | Manual, or written permission from Digdir |
| Elements, Public 360, Acos, Framsikt vendor hosts | **No** (robots `Disallow: /`) | Manual; or the council's own-domain copy where robots allows |
| Mercell, EU-Supply, TendSign | **No** (bot check, login, TendSign robots) | Only the Doffin/TED notice; documents by hand |
| Riksrevisjonen, regjeringen.no | No (blocked) | Manual PDFs; or Stortinget's copy of the proposition |
| flydrone.no, BRIS, HemsWX, NinoxDrone2 | No (login, closed data) | News and press releases only |
| Retriever, Amedia | No | Paid / Wayback |

## 3. Only the owner can unlock

1. **Doffin API subscription key** (DFØ, Azure API Management sign-up). Needed for a proper Doffin connector. The terms of the search API are not yet read.
2. **eInnsyn**: written permission or API access from Digdir. Its robots.txt forbids search, case folders and the API.
3. **Mercell, EU-Supply and TendSign supplier accounts**, to read tender documents (e.g. PFT lot 3 "drone as first response" specification).
4. **NAV job-feed token** (pam-stilling-feed).
5. **Retriever subscription** for paywalled local news.
6. **Municipal meeting systems**: a decision whether to ask the vendors (Sikri, Tieto, Acos, Framsikt) or single councils for permission, since their shared hosts disallow all bots.
7. **regjeringen.no and Riksrevisjonen** block plain fetches. Firecrawl may get through, but that should be the owner's call, as with politie.be.
8. **Luftfartstilsynet**: an offentleglova request for which public bodies hold BVLOS (specific category) permits. Only a person can send it.

## 4. Pages saved in this run

Doffin: a90c8139 (Bergen brannvesen), 5dd44233 (Fredrikstad FBRK), cf7c7dae (Levanger/IHBR), 7cfad6d4 (110-sentralene video), f08a2707 (PFT drone trailers), 3186baac (Sykehusinnkjøp drone market dialogue), f48c77ee (Kystvakten RPAS), 19221654 (Finnmark), 41ee6d7d (Alver), 23ff7880 (PFT Dronesystemer 2025-117490).
Others: 91ad68c6, ca88e32d, 35821693 (KOFA); 5f520073 (Sparebankstiftelsen); 8c0d38a6 (NTB/Avinor); 2ae72de9 (FORF); ae3ed275 (SSB 12058); 43cb0225 (Prosjektbanken dataset); 86f05774 (Luftfartstilsynet); b9ec8878 (Bindal budget); db7c7631 (Tana budget 2026; ⚠ the drone line seen in search is not in the saved text); 5e5cf882 (Avinor, a "page does not exist" copy: ignore). Already saved: 35e56cde (DSB), c71b0bb8 (NRK).
