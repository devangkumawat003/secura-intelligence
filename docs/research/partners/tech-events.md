# Technology partners: events 2024 to 2027 (18 Nov 2026)

Scope: the 19 technology partners added on 18 Nov 2026 from secura.flytbase.com/integrations (software) and /supported-hardware (drones, docks, ground robots). Milestone Systems was done earlier (`milestone-events.md`). Method: `docs/research/method/partner-events-research.md`. Focus, as the owner asked: public safety, security, drone and emergency services shows, Europe first.

How this was done:
- Partner names are the app's own (`partner` joined to `account`): Avigilon, ASTRID, Hexagon, Genetec, Dedrone, Aloft, Skeydrone, uAvionix, SafeSky, Involi, Senhive, Dronavia, Airdata, DataFromSky, DJI, Hextronics, Heisha, Hollyway, Starling, Unitree.
- Each partner's own events, news and press pages were checked first, then organisers' exhibitor lists and trade press, then the events already in the app (`docs/research/*/events.md`).
- Every row comes from a page saved in the app (feed `research:<cc>:partner-events`, AUTO_READ=0). Two exhibitor pages whose stand lines our normal fetch dropped (Security Essen for Genetec, BEDEX for Senhive) were saved again as the page's own text with `save-pasted.mts`. Four pages saved by country runs were reused (IACP 2025 exhibitor list, DroneVision 2025, DroneHorizon 2026).
- Status "announced" means the only proof is a page written before the event; "held" means a recap or a page written during or after it.
- Loaded with `scripts/research/load-partner-events.mts` (dry run, then `--write`). Output: `tech-load.txt`. Work files: `docs/research/logs/partners-2026-11-18/tech/` (picks, save outputs, saved text in `text/<id>.txt`, `events_data.py` and `build.py` that write the JSON files, dry runs, writes, `overlap.txt`, `partners-per-edition.txt`).

## Summary

- 11 of 19 partners have at least one event with proof: Genetec, ASTRID, DJI, Aloft, Avigilon, Hexagon, uAvionix, Skeydrone, Dedrone, DataFromSky, Senhive.
- 27 rows in the files, all loaded (DJI's exhibitor and sponsor rows share one edition). They cover 23 different editions.
- Presences loaded: exhibitor 20, organiser 3, presenter 1, sponsor 1 (25). Skeydrone and Dedrone are loaded through their speakers only.
- People: 10 new contacts at partners (Genetec 3, ASTRID 2, Aloft 1, Avigilon 1, uAvionix 1, Skeydrone 1, Dedrone 1). Appearances: speaker 3 (Salvator Vella, Jean-Pierre De Muyt, Jürgen Wirtgen), panellist 2 (Phil Malencsik as moderator, Jon Hegranes). The rest are contacts quoted in the announcements.
- Series: every join is named in the file. Joined existing series: ISC West, Intersec, International Association of Chiefs of Police (IACP) Conference, Security Essen, Commercial UAV Expo, Infopol Xpo, FireSafety & Security Event, Dronevision, DroneHorizon, Intertraffic, BEDEX. New series: AUVSI Xponential, APCO Canada, Critical Communications World, ASTRID User Days, BAPCO, Securex. After each write the saved series name was checked against the event name or the intended join: all match.
- 8 partners: no event found with proof (below).

## Events

Page ids are the first 8 characters of the `source_item` id. The JSON files have the full ids and second pages.

### Genetec · `genetec-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ISC West | 2024 | US | exhibitor | 13062 | Phil Malencsik (Genetec Account Executive, Public Sector), panellist: moderator of "RTCCs: What is real time and how can it impact operations?" | announced | `080d44e9` |
| ISC West 2025 | 2025 | US | exhibitor | 13062 | Jason de Souza (director general para Latinoamérica), quoted | announced | `f1378d6b` |
| IACP 2025 | 2025 | US | exhibitor | 1085 | Phil Malencsik (Vertical Account Manager), quoted | held | `cce00d7a`, `b6224b34`, `1e5fd520` |
| Intersec 2026 | 2026 (12 to 14 Jan) | Dubai, AE | exhibitor | Sheikh Saeed Hall, S1-D18 | Firas Jadalla (Regional Director, Middle East, Turkey and Africa), quoted | announced | `7982bc7f` |
| security essen | 2026 | Essen, DE | exhibitor | Hall 8, Stand 8C13 | none named | announced | `b7cedfc8` |
| APCO Canada | 2026 (16 to 19 Nov) | Halifax, CA | exhibitor | 601 | none named | announced | `73856f65` |
| ISC West | 2027 (7 to 9 Apr) | Las Vegas, US | exhibitor | 13062 | none named | announced | `73856f65` |
<!-- /table -->

Genetec clearly has more: its events page lists about 25 upcoming shows, mostly US campus, retail, gaming and airport conferences. Listed there without a booth (so not loaded): Intersec Saudi Arabia 2026, GSX 2027, IACP 2027.

**19 Nov 2026 (owner pasted genetec.com/events):** the other 19 events on that saved page (`73856f65`, saved 18 Nov) are loaded, Pending review: `genetec-events-page-2026-11-19.json`, log `genetec-events-page-2026-11-19-load.txt`. Booth listed → exhibitor (CITE 2026 #826, ACA Winter 2027 #1312, FETC 2027 #2750); no booth → delegation (the page lists them under "Connect with the Genetec team worldwide"). 16 new series; Intersec Saudi Arabia, GSX and IACP joined their series. CITE, TACUPA, AAAE and NACCU scored as matches to other series (MIT Annual Tax Conference, CITE) and were kept as their own series. The live page is rendered by JavaScript, so a plain fetch shows no events; the 18 Nov Firecrawl copy was used.

### ASTRID (Belgian public authority for emergency communications) · `astrid-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Critical Communications World | 2025 (17 to 19 Jun) | Brussels, BE | organiser (with TCCA) | - | Salvator Vella (CEO), speaker at the plenary opening session | announced | `9837e0a1` |
| ASTRID User Days | 2025 (17 to 19 Jun) | Bruxelles, BE | organiser | - | Daniël Haché (Directeur général adjoint), quoted | announced | `53711145` |
| Infopol / XPO 112 | 2026 (28 to 30 Apr) | Kortrijk, BE | exhibitor | Hall 2, stand 238 | none named (first names only on the page) | announced | `0b1126a7` |
| ASTRID User Days | 2027 (13 to 14 Oct) | Leuven, BE | organiser | - | Daniel Haché (Director External Relations ASTRID), quoted | announced | `c3821d43` |
<!-- /table -->

### DJI · `dji-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Securex 2026 | 2026 (14 to 16 Apr) | Poznań, PL | exhibitor | Pavilion 8A, Booth 25 | none named | announced | `83c664ee` |
| FireSafety & Security EVENT 2026 | 2026 (15 to 16 Apr) | Den Bosch, NL | exhibitor | Hall 6, Booth J.45 | none named | announced | `83c664ee` |
| Commercial UAV Expo | 2026 | Las Vegas, US | exhibitor, sponsor (Silver) | 903 | none named | held | `b8beacec` |
<!-- /table -->

DJI clearly has more. Its own events page (`83c664ee`) also lists, as in-person public safety events but without a booth or role, so not loaded: Intersec Dubai 2026, Sicur 2026 (IFEMA), INTERSCHUTZ 2026 (written "Intershutz 2026", Hannover), Interpol Unmanned Expert Summit 2026 (Mongstad / Bergen), UKERRO 2026, Expo Seguridad Mexico 2026, Securex South Africa 2026, ExpoSec 2026, Security Exhibition + Conference 2026 (ICC Sydney), AFAC 26, Intersec Buenos Aires, World Police Summit 2026. Their exhibitor lists did not name DJI itself, see Notes.

### Aloft · `aloft-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AUVSI Xponential | 2024 (22 to 25 Apr) | San Diego, US | exhibitor | 3637 (New York Pavillion) | Jon Hegranes (Aloft, Founder and CEO), panellist: "Elevating AAM Integration: The Vital Role of UTM Solutions" | announced | `c036de69` |
| Commercial UAV Expo | 2024 | US | presenter (product launch: "Aloft will introduce its latest advancements in UTM technology") | - | none named | announced | `d2af267f` |
| AUVSI Xponential 2025 | 2025 | Houston, US | exhibitor (joint demo with uAvionix) | number not given ("booths xxxx") | Jon Hegranes (Founder & CEO), quoted | announced | `756b8526` |
<!-- /table -->

### Avigilon (Motorola Solutions) · `avigilon-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Intersec 2026 | 2026 (12 to 14 Jan) | Dubai, AE | exhibitor | SA-C11 (Motorola Solutions stand) | none named | announced | `55323017` |
| ISC West 2026 | 2026 | US | exhibitor | 14059 (Motorola Solutions booth) | John Kim (Senior Director of Product and Design), quoted | announced | `4a6d701f` |
<!-- /table -->

Avigilon shows at Motorola Solutions' booth at most shows (GSX, IACP); the pages for those name Motorola Solutions, not Avigilon, so they are not loaded.

### Hexagon (Safety, Infrastructure & Geospatial, now Octave) · `hexagon-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IACP 2025 | 2025 | US | exhibitor ("Hexagon and Leica Geosystems" on the exhibitor list) | - | none named | announced | `1e5fd520` |
| BAPCO 2026 | 2026 | GB | exhibitor | F15 | none named | announced | `a7f42b13` |
<!-- /table -->

Right company check: the BAPCO page is the exhibitor page "exhibitors/hexagon", address "Hexagon", and says "Hexagon Safety, Infrastructure & Geospatial is now Octave". Octave is the 2026 spin-off of Hexagon's public safety division (HxGN OnCall dispatch). Later events will be under the Octave name; the owner may want to add Octave as an alias of the partner.

### uAvionix · `uavionix-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AUVSI XPONENTIAL 2025 | 2025 (19 to 22 May) | Houston, US | exhibitor | 3033 | Cyriel Kronenburg (VP of UAS and Aviation Networks), quoted (page `756b8526`) | announced | `39b70940` |
<!-- /table -->

### Skeydrone · `skeydrone-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Dronevision | 2025 | BE | speaker | - | Jean-Pierre De Muyt (Head of Regulatory Affairs), speaker: "Les défis de la gestion du trafic non habité" and "La voie vers un tout nouveau cadre réglementaire : l’U-space" | held | `3bb55819`, `5038aa71` |
<!-- /table -->

### Dedrone (Dedrone by Axon) · `dedrone-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DroneHorizon | 2026 (15 Sep) | Antwerp, BE | speaker | - | Jürgen Wirtgen (Regional Director Dedrone, Axon Fusus), speaker | announced | `5a38a685`, `ea89374d` |
<!-- /table -->

dedrone.com/resources/events now redirects to axon.com and its archived copy lists no events. Dedrone's own page on DSEI 2025 (`7de581e8`) says it secured the venue with a counter-drone trailer; that is a service to the organiser, not a stand, so it is a note. The DSEI 2025 booth S9-217 is only on LinkedIn.

### DataFromSky · `datafromsky-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Intertraffic Amsterdam | 2024 | Amsterdam, NL | exhibitor | Hall 1, 01.511 | none named | announced | `ed5d109a` |
<!-- /table -->

Traffic show, not public safety, but Intertraffic is already in the app with our Dutch accounts at the 2026 edition. DataFromSky's other events (InnoTrans 2024, ITS America, TRB, Smart City Expo) are transport shows and were left out.

### Senhive · `senhive-events.json`

<!-- table -->
| Event (page words) | Edition | City, country | Role | Booth | People | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Bedex | 2027 (12 to 14 Apr) | Brussels, BE | exhibitor | not given | none named | announced | `4dec073d` |
<!-- /table -->

## Partners with no event found

| Partner | What was checked |
| --- | --- |
| SafeSky | safesky.app blog and drone pages; searches for Amsterdam Drone Week, AERO, DroneVision, XPONENTIAL Europe. Only a DJI webinar with SafeSky (online, not an event). |
| Involi | involi.com (news page returns 404) and its blog; searches for booths at Amsterdam Drone Week, AIRSPACE World, XPONENTIAL. Only a 2023 session at the FlytBase booth (before 2024). |
| Dronavia | dronavia.com blog; searches in French and English for salons and stands. None. |
| Airdata | airdata.com blog; searches for Commercial UAV Expo and XPONENTIAL booths. Listed as an exhibitor in the Commercial UAV Expo 2025 post-show report on issuu (not saveable; no booth). |
| Hextronics | hextronics.com; searches for XPONENTIAL, Commercial UAV Expo and IACP booths. Only 2022 XPONENTIAL items (joint stand with FlytBase), before the 2024 scope. |
| Heisha | heishatech.com; searches for dock exhibitions. Only a 2021 sponsored article on the Commercial UAV Expo site (`cbf11188`), no event. |
| Hollyway | hollywaytec.com; the Security Event Asia exhibitor page (`eaab66d2`) has no year or date, so it was not loaded; Enlit Asia (energy) left out. |
| Starling | The hardware page names only "Starling · Starling dock". The likeliest match is Starling Inc. (starling-systems.com, Starling Hub), but the page does not say so; no event was loaded until the owner confirms the company. |
| Unitree | Only consumer and robotics trade shows (CES, IFA, Automate), low priority by the brief; no public safety or security show found. |

## Overlap with our accounts

Editions loaded in this batch that already have our accounts (from `v_event_accounts`, which leaves partners out):

| Event | Partners present (this batch) | Our accounts there | Page |
| --- | --- | --- | --- |
| Infopol Xpo 2026, Kortrijk | ASTRID (exhibitor, Hall 2, stand 238); Milestone Systems was already there | 14 (BE): Belgian Federal Police, Civil Protection, Belgian Defence, 112 emergency centres, FPS Home Affairs, police zones Antwerpen, VLAS and Damme/Knokke-Heist, Brandweer Fluvia, Brandweerzone Midwest, Hulpverleningszone 1 and Westhoek, Governor of West Flanders, FPS Public Health | `0b1126a7` |
| Dronevision 2025, Liège | Skeydrone (Jean-Pierre De Muyt, speaker) | 5 (BE): Civil Protection, Civil Protection operational unit Crisnée, Zone de secours Liège Zone 2 IILE-SRI, Zone de Secours Vesdre-Hoëgne & Plateau, Governor of Liège | `3bb55819` |
| DroneHorizon 2026, Antwerp | Dedrone (Jürgen Wirtgen, speaker) | 2: Port of Antwerp-Bruges, Port of Rotterdam Authority | `5a38a685` |

The other editions have none of our accounts yet. Intertraffic (Amsterdam) and FireSafety & Security Event (Den Bosch) have our accounts at other editions in `docs/research/nl/events.md`; Security Essen 2026 has partners but no account of ours loaded.

## Top events by number of partners present (all partners in the app)

From the app after this batch (presences plus appearances of partner people):

| Edition | Partners |
| --- | --- |
| Security Essen 2026 | 4: Genetec, Milestone Systems, Securiton, Droniq |
| IACP 2025 | 3: Genetec, Hexagon, Milestone Systems |
| Intersec 2026 | 3: Genetec, Avigilon, Milestone Systems |
| Infopol Xpo 2026 | 2: ASTRID, Milestone Systems |
| ISC West 2025 | 2: Genetec, Milestone Systems |
| ISC West 2026 | 2: Avigilon, Milestone Systems |
| AUVSI Xponential 2025 | 2: Aloft, uAvionix |
| Commercial UAV Expo 2026 | 2: DJI, Drone Nerds |
| FireSafety & Security Event 2026 | 2: DJI, LUGN Security |

(NestGen 2024 to 2026, FlytBase's own event, tops the list with 5 to 13 partners from earlier batches.)

## Notes (not loaded)

- DJI at shows through resellers: AERONEX (DJI Enterprise sales platform in the Middle East) had the DJI Enterprise booth at World Police Summit 2025 (`a71248ed`) and exhibits at Intersec; Copter-Expert presents DJI Dock 3 and Matrice 4 at INTERSCHUTZ 2026 (interschutz.de news, not saved); DJI Enterprise – MCR (Spanish distributor) spoke at LocalDrone 2026 (`8224ff61`, `9ecbf89e`). Alcobendas' first drone study day (9 Apr 2026) was held "con la colaboración de la empresa DJI Enterprise" (`9065f95f`); collaboration is not a stored role.
- "DJI Creative Studio, LLC" is on the IACP 2025 exhibitor list (`1e5fd520`). It is not DJI's legal name, so it was not linked to the partner.
- ASTRID also hosted CCW 2025 as host country authority; the CCR article (`9837e0a1`) says the event is organised with TCCA and ASTRID, which is what was loaded.
- Avigilon and Dedrone are now inside larger groups (Motorola Solutions, Axon). Their stands are often listed under the parent name: Axon Public Safety Limited shows DedroneTracker.AI at International Security Expo; Motorola Solutions has the booths at GSX and IACP.
- Competitors seen on the same pages: Skydio and Axon on the IACP 2025 exhibitor list.
- DJI Enterprise is said to be a Gold Sponsor of Adria Security Summit 2026 (Zagreb), but only a LinkedIn post says so; not loaded.

## Left out and why

- Pages that list an event with no stated role (DJI events page, Genetec events page entries without a booth): role not on the page.
- Consumer and non public safety shows (DJI product launches, Unitree at CES and IFA, DataFromSky transport shows, Hexagon mining and geospatial events, DJI Intergeo and BAUMA).
- Social-only proof (LinkedIn, Facebook, Instagram): Dedrone DSEI 2025 booth S9-217, Hexagon at EENA 2025 (stand 5) and APCO Canada 2025 (booth 312), DJI at Security Exhibition + Conference 2026 (booth H46) and Intersec Dubai 2026, Genetec IFSEC. Added to the manual-sources note below.
- Old editions (before 2024): Genetec IFSEC 2017, Milipol 2021 and 2023; Hextronics XPONENTIAL 2022; Dedrone IACP 2022.

## Manual sources (social only)

Not saved (LinkedIn and Facebook are out of scope for collection); the owner can add them by hand as pasted text:
- Dedrone by Axon, DSEI 2025 booth S9-217 (LinkedIn post by Dedrone).
- Hexagon Safety, Infrastructure & Geospatial at EENA 2025 (stand 5) and APCO Canada 2025 (booth 312), IACP 2025 (booth 553) (LinkedIn posts by hexagon-sig).
- DJI at Security Exhibition + Conference 2026, Sydney (booth H46), and DJI at Intersec Dubai 2026 (LinkedIn posts by DJI).
- DJI Enterprise Gold Sponsor of Adria Security Summit 2026 (LinkedIn).

## Searches run

Firecrawl (`web-search.mts`, logs `search-01.txt` to `search-04.txt`) and the session's web search, all in English:
- Avigilon: booth ISC West 2025, GSX 2025, IACP, Intersec 2026, GSX 2024, IFSEC stand.
- Genetec: booth ISC West 2026, Security Essen 2026 stand, IFSEC 2025 stand, Milipol 2025, IACP 2025 booth, Intersec 2026 stand, Milipol Paris / Security & Policing.
- Dedrone: booth IACP, Security Essen, Milipol, Enforce Tac, Security & Policing, DSEI 2025 booth, Security Essen 2024, Milipol 2024, Intersec 2025, GSX / ISC West / Commercial UAV Expo.
- Hexagon: public safety booth IACP, APCO, Critical Communications World, booth 2025 conference, NENA, EENA, Octave IACP 2026.
- DJI: booth Commercial UAV Expo, Intersec, Security Essen / INTERSCHUTZ / GPEC 2026, Milipol 2025, Amsterdam Drone Week / XPONENTIAL Europe / EENA, Security Exhibition & Conference Sydney, IFSEC, World Police Summit 2026, Adria Security Summit 2026, INTERSCHUTZ and Intersec exhibitor search.
- Smaller partners: site:aloft.ai booth; site:uavionix.com booth 2025 and 2026; site:involi.com exhibition; INVOLI booth; site:safesky.app event stand; SafeSky speaker 2025; site:senhive.com event; Senhive stand; site:skeydrone.aero event; Skeydrone stand; site:dronavia.com salon; Dronavia stand salon 2025; site:airdata.com booth; Airdata booth 2025; site:datafromsky.com booth; DataFromSky Intertraffic; site:hextronics.com booth; Hextronics booth 2025; Heisha dock exhibition; Hollyway dock exhibition; Starling dock exhibition and company; Unitree security exhibition; site:astrid.be beurs OR salon; ASTRID INFOPOL / CCW.

## Loader notes

No loader bug found. One ordering point: a file that joins a series created by another partner's file (uAvionix joining "AUVSI Xponential", created by Aloft) skips in a dry run until the other file is written; writing Aloft first fixed it.
