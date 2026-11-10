# Phase 1 country runs: what is running, paused or stopped

Started 6 Nov 2026 (owner: "start these now"): one agent per country. Shared rules: `/Users/flytbasemacbookm5-1/.claude/jobs/e1bab5da/tmp/eu/COMMON.md`.

**Why the runs were paused (6 Nov 2026):** the owner said "use memory properly i only have 16 gn ram these many agnets make it lag badly". There were 11 country agents plus helper agents, and the Phase 0 session's agents on top. That was about 120 node/npm processes, with 0.1 GB free and 7.6 GB compressed.

**The rule now:** at most about 3 agents at once, each running one script at a time. When one finishes, the next paused country is resumed by a message to its agent. Each paused agent keeps its context, and its status file says where it stopped.

**Update this file** whenever a run is paused, resumed, stopped or finished.

## Status per country

| Country | State | Paused or stopped at | Where it stopped | Next on resume | Agent id (for resuming) |
|---|---|---|---|---|---|
| Iceland (is) | **Finished (first pass)** | 6 Nov | Layers 1, 2 and 6 done; layers 3, 4, 5 and 7 partly done. 229 accounts; 12 money bands, all quotes found; **DJI Dock 3 at Lögreglustjórinn á Norðurlandi eystra** (Likely, Vísir b3725c6c; a second origin, Útvarp Saga 84390bf6, is waiting because the second reader marked it wrong). Capital-area police DFR docks: maker not stated. | Owner decisions (see below); then council minutes, utbodsvefur, Fjársýslan, Alþingi, about 73 unread Phase 0 pages | ad35d892943672bad |
| Luxembourg (lu) | **Finished (first pass)** | 6 Nov | All 7 layers done. 131 accounts; money bands, all 11 quotes found (negotiated below €79,000 since 11 Jun 2024; up to €144,986.80 with 3 candidates; EU thresholds 140k/216k/432k). **No dock of any vendor**; CGDIS/GATO and the Police (SUPA) fly drones by hand; Army micro-UAS tenders are military. 11 facts accepted, 53 waiting. | Defence threshold page; budgets; CGDIS reports; communes; Google News rerun with French names | a08ba7f03f27b719b |
| Liechtenstein (li) | **Finished (first pass)** | 6 Nov | Layers 1–3 and 5–7 done; layer 4 partly done. 35 accounts; 18 money bands and 9 rules, all quotes found; no dock of any vendor (TED: 0 drone notices among 1,099; police releases: drone group only). Landespolizei Deployed (plain drones), Confirmed. 13 suggestions waiting. | Google News for 2 accounts (the feed is locked until about 03:45 IST; command in its status file); layer 4 dealers, competitors, jobs and EU projects | a31df2f9662149ea4 |
| Germany (de) | **Finished (first pass)** | 7 Nov | Layers 1, 2 and 6 done; 3, 4 and 7 partly done; **layer 5 not run (Google News HTTP 503)**. 881 accounts (401 Kreise and kreisfreie Städte, 80 prisons in 9 Länder, 27 airports, customs, SAR, EMS). 22 money bands, all quotes found (Bund direct award to 50,000 since 1 Jul 2026; Länder 5,000–100,000). **DJI accepted:** Polizei Hamburg "Dock 3" pilot; Berufsfeuerwehr Kiel 2 × "DJI Dock 2" (Droniq). **Competitor-run, hardware not named:** Skyflow docks at München city and county, Wiesbaden, Essen (Bonn and Gladbeck on Skyflow's site). Berliner Feuerwehr: Globe UAV award. Gladbeck: DJI Matrice 4TD on the fire-station roof (not an account). 17 facts accepted, 245 waiting. | Layer 5 batches when Google News works; prisons in 7 Länder; Bayern ZRF; 214 unread pages | a049d1dcf210e7698 |
| Netherlands (nl) | **Finished (first pass)** | 7 Nov | Layers 1, 2, 6 and 7 done; 3–4 first pass; **layer 5 only 9 accounts (Google News HTTP 503)**. 490 accounts; 31 bands and rules, 42 of 42 quotes found. **DJI Dock 2, unverified:** Gemeente Breda (Hazeldonk), Rijkswaterstaat + Noord-Holland (Kooy Sluis, trial since Dec 2025); both from trade press only. **Competitor:** Politie noodhulpdrone, Avy Aera 4 from a docking station (Nijverdal). Vendor not stated: VR Twente (Glanerbrug roof), Meppel permit, VR Utrecht with Dronebotics (Dronebotics says DJI). 35 facts accepted, 91 waiting. | Google News rerun with SKIP_LOGS (127 non-municipal + 342 municipalities); 5 notubiz papers that timed out | a23372216672bfa17 |
| Sweden (se) | **Finished (first pass)** | 7 Nov | Layers 1, 2 and 6 done; 3, 4 and 7 partly done; **layer 5 not run (Google News HTTP 503 all session)**. 505 accounts (364 new); 10 money bands, all 57 quotes found. **Police "Drone in a box"** in Malmö, Helsingborg, Norrköping, Södertälje and "nio drönarstationer": maker not stated by the police; DJI only on a UK dealer blog (unverified). **Sjöfartsverket dock tender** (6M SEK, deadline 6 Nov 2026). Competitor: Everdrone AED bases at VGR and Region Stockholm. 31 facts accepted, 76 waiting. | Layer 5 when Google News works (`gnews.mts se se-gnews-a 0 9999`); prisons list; JRCC; more ports | a6cecb83073d28904 |
| Denmark (dk) | **Finished (first pass)** | 7 Nov | All layers done except Google News for the 98 municipalities. 224 accounts; 22 money bands and 15 dock quotes, all found. **No dock of any vendor at a Danish public body.** Everdrone AED dock pilot in Aalborg ended Apr 2023. DJI flown by hand (Hovedstadens Beredskab M30T, Rigspolitiet, Aarhus). The fire services' drone manual says "BVLOS bør som udgangspunkt undgås". 18 facts accepted, 93 waiting. | Google News for the municipalities; fire services' risk plans; finanslov § 11.23 | a1efce45dcd3049b1 |
| Finland (fi) | **Finished (first pass)** | 7 Nov | 6 of 7 layers done; Google News ran for 146 non-municipal accounts, not the 292 municipalities. 438 accounts; 16 money bands, all quotes found (national 60,000 €; EU 140k/216k). **No DJI dock confirmed:** Polamk roof dock in Tampere (vendor unknown, accepted), Kouvola police box. Competitor RumbleTools: Imatra city docks, Port of Hanko Skynest. Skydata offers DJI Dock 3 + FlytBase and holds the police and border guard contracts. 14 facts accepted, 91 waiting. | Google News for the municipalities (~2 h); HILMA; the police dock maker | ae642543754240eae |
| UK (gb) | **Finished (first pass)** | 7 Nov | All layers done except **layer 5 (Google News HTTP 503)**. 528 accounts (51 police, 48 fire, 13 ambulance, 145 prisons, 218 councils, 15 combined authorities, airports, ports). 31 money bands, 47/47 quotes found (Procurement Act 2023: £135,018 central and £207,720 sub-central, incl. VAT). **DJI: BTP Project Falcon "DJI Dock 3 + M4TD"** (iRed, £286,587, 7 sites live): Likely; a second origin (f3f1a85f) waits for the owner. Met/NPCC dock bundles (Colena; only a dealer says DJI); West Midlands PCC "drones in a box" (iRed, £59,306); Cleveland, Norfolk, Hampshire, Thames Valley rooftop boxes. YPO 1356 £600m framework with docking stations. 19 facts accepted, 535 waiting. | Layer 5 rerun; Find a Tender scan; Cheshire C21158 notice; PCS and Sell2Wales; 13 ports and airports behind bot checks | a551a0b819466b982 |
| Ireland (ie) | **Finished (first pass)** | 7 Nov | All layers done except **layer 5 (Google News HTTP 503)**. 175 accounts (31 councils, 27 fire, 28 Civil Defence units, 30 Garda, 14 prisons, SAR, ports, airports). 13 money bands, all found (3 quotes €5k–50k; eTenders from €50k; EU 140k/216k/432k). **DJI Dock 2 trial at Dublin Fire Brigade (2025, GeoAerospace, "DJI FlightHub 2 + Flytbase"):** accepted, Unverified (vendor case study only). Tara Street HQ dock planned Jul 2026 – Sep 2027 (vendor not stated). Coast Guard drones at 18 stations (Confirmed). 19 facts accepted, 122 waiting. | Layer 5 rerun (`gnews.mts ie ie-gnews 0 175`, create the feed first); St John Ambulance; fire comms centres; eTenders documents | a9ac992acefc93a1c |
| Switzerland (ch) | **Finished (first pass)** | 7 Nov | 6 of 7 layers done; layer 4 partly done. 149 accounts (26 cantons, 9 cities, 34 police, 33 fire incl. 19 building insurers, 24 civil protection, SAR, airports). 37 money bands and rules, all quotes found (direct award under CHF 150,000; tender from 250,000). **No Confirmed DJI dock:** a dealer claim of a DJI Dock 2 at an unnamed Kantonspolizei; Kapo Aargau "Drone-ports" tender (field test is a fixed-wing VTOL); competitor Swisscom Broadcast + Nokia docks. **Kapo Zürich "Drohnen" framework tender (simap 47056-01): bids due 18 Dec 2026, questions by 23 Nov, NDA for documents.** 33 facts accepted, 163 waiting. | French and Italian Google News rerun; ambulance and 144 centres; prisons; layer 4 training, jobs, events | a48d01475c39fc886 |

## Helper agents started by the country agents (told to pause, 6 Nov)
- aa8688cc296a2868e
- a58f049e49ceb1188
- a870472f0b4b8912f
- af4d056550f211e1b

Each writes where it stopped at the top of its own findings file. Their parent country agent picks the work back up when resumed.

## Other stops
- **7 Nov: Google News answered HTTP 503** for the whole Sweden run, even to plain curl. Layer 5 is skipped where that happens and rerun later.
- **6 Nov: Firecrawl is out of credits** (0 of 5,000 left in the plan period 4 Nov – 4 Dec 2026). Since then, every Firecrawl search fails, and so does every page our own fetch can't read ("no credits left (payment required)"), unless Wayback has a copy. Google News and our own fetch still work. Owner to add credits or a new key.
- **6 Nov, later: Firecrawl is back with a new key** (owner: "firecrawl api chnaged credits are not too many"). The API reported 192,457 remaining credits (plan period 17 Oct – 17 Nov 2026). Use it sparingly: free paths first, Firecrawl only when they can't answer. Retry the items each agent listed under "Retry when Firecrawl is back".
- **6 Nov, Denmark layer 3 helper (a870472f0b4b8912f):** paused. Where it stopped is at the top of `docs/research/dk/records-findings.md`. First step on resume: save the Trafikstyrelsen state-flight template agreement. Three temporary scripts to delete when done: `scripts/research/.dk-udbud-save.tmp.mts`, `.dk-text-save.tmp.mts`, `.dk-acc.tmp.mts`.
- **6 Nov:** the coordinator killed a stuck UK save (gb-d-media, 12 min).
- **Phase 0 session (europe-phase0-country-groundwork):** on 6 Nov it cut to 2 agents (ES and IT), one script at a time. A Malta `sweep.sh show` (pid 63418) was stuck for 20 min; that process belongs to the Phase 0 session.

## Owner decisions waiting (from the paused runs)
- **DE:** Kreise and kreisfreie Städte (401) instead of all ~10,700 Gemeinden? (Recommended: yes; fire and EMS are run at that level.)
- **DE:**
  - Add Gemeinde fire services as accounts (Gladbeck, Haltern, Reutlingen, Münsingen)?
  - Find Skyflow's dock maker (ask Skyflow, or a records request to Munich for TED 452385-2025). If DJI: Munich city and county, Wiesbaden, Essen, Bonn and Gladbeck become lead candidates.
  - Get Kiel's own words on its 2 DJI Dock 2.
  - Thüringen's ThürVVöA by hand (CAPTCHA site).
  - Layer 5: wait for Google News, or allow a Firecrawl news search?
- **FI:**
  - Kaartin jääkärirykmentti typed as military police?
  - A HILMA API key?
  - Approve the FI word list (map § H)?
  - Run Google News for the 292 municipalities (~2 h)?
  - Link "Imatran kaupunki" in Match review, so the Imatra (RumbleTools) dock suggestions can be accepted.
  - Ask Skydata or Polamk who made the police docks.
  - Leave out Åland?
  - Parent of Keski-Uudenmaan pelastuslaitos?
  - Add the ~700 contract fire brigades and 54 sea-rescue associations?
- **IE:**
  - Approach Dublin Fire Brigade, the council's Drone Unit and Maynooth about the Tara Street dock. An official page or award naming a DJI dock makes it Confirmed: the first IE lead.
  - eTenders login for tender documents, or the free list only?
  - The company register (CRO) is behind a bot check: give an API key, or import without register numbers?
  - One Irish account for the RNLI?
  - Fire services as children of their councils?
- **SE:**
  - Sjöfartsverket dock tender: Bid/No-Bid? (The deadline was 6 Nov 2026.)
  - Confirm the police dock maker through a records request (allmän handling) or the tender documents.
  - Did Ds 2025:29 (excluding third-country suppliers) go further?
  - Approve the SE word list.
  - Regions typed as regional government? Kriminalvården as one account? Only 8 ports?
- **DK:**
  - Accept the Google News US edition with Danish words? (The Danish edition redirects to the Norwegian one.)
  - More Firecrawl credits for the remaining CVR register blanks?
  - Who buys for Beredskabsstyrelsen now: FMI/DALO or the new ministry?
  - Type Søværnet as coast guard?
  - Leave out arrester and departure centres?
  - Add an udbud.dk connector?
- **CH:**
  - **Kapo Zürich "Drohnen" tender: Bid/No-Bid before 18 Dec 2026 (questions by 23 Nov). Sign the NDA directly or through a DJI dealer partner?**
  - Ask Dronesolutions which canton runs the DJI Dock 2.
  - Watch simap for the Kapo Aargau award.
  - Cantons plus 9 cities enough for municipalities?
  - A partial prisons list OK?
  - Building insurers (Gebäudeversicherungen) typed as fire?
- **GB:**
  - Accept the second BTP Project Falcon origin (f3f1a85f; the page gives "10+" docks). That makes BTP the first GB Confirmed DJI dock.
  - People: Bachelor (BTP), Evans (NPCC), Turton (West Midlands), Richardson (Cleveland), Hall (Thames Valley and Hampshire).
  - Airports over 1m passengers only, major ports plus Dover, GLA left out?
  - PCCs matched to their force rather than made accounts?
  - Councils at county and unitary level only (no shire districts)?
  - No civil protection accounts (resilience forums are partnerships, not buyers)?
- **IS:**
  - Approve the Icelandic word list? (Without it, saved IS pages are sorted as noise and the reader runs only when asked.)
  - Accept the second DJI Dock 3 origin (84390bf6)? That would make it Confirmed: the first IS lead candidate (champions: Páley Borgþórsdóttir, Bergur Jónsson).
  - Region from the first digit of the municipality number, or blank?
  - Keep all 93 rescue teams?
- **LI:**
  - Add `LI: "de"` and "Multikopter" to the app word list (`keywords.ts`)?
  - Is the police drone group worth a closer look? It is not a lead.
- **LU:**
  - Agree: watch CGDIS and the Police, no dock lead today?
  - Approve the LU word list (map block H)?
  - Reject or leave the CGDIS "vendor DJI" dock suggestions? (They are about plain drones.)
- **NL:**
  - Get a Primary page (council paper, RWS or province page, or a Woo request) for Breda and Kooysluis DJI Dock 2: either would make a Confirmed claim and a lead.
  - Ask VR Utrecht or Dronebotics, and VR Twente, which dock they use.
  - Accept the Avy competitor dock fact?
- **NL (earlier):** Caribbean Netherlands, youth institutions and local reddingsbrigades are left out. OK?

## Resume message (for every paused country)
Owner, 6 Nov 2026: "the structure of contries are done you dont have to start agains". Every resume message must say:
- reuse `docs/research/<cc>/country-map.md`: B for accounts, C/D/E for buying, G/H/I/J for sources, words, market and gaps (COMMON.md, "Reuse Phase 0, don't redo it")
- one script at a time
- Firecrawl sparingly

## Belgium (not yet queued)
Open as of 7 Nov:
1. The 5 Nov verification fixes, not applied (buying-process.md and evidence.md are older than verify-2026-11-05.md).
2. Thin segments: 4 of 581 municipalities, 5 of ~35 prisons, 3 EMS, 2 of ~5 airports.
3. Steps 3–7 for the new segments.
4. 1,053 suggestions waiting; no account set to researched.

Waiting for the owner's yes to add Belgium to the queue.

## Queue state (7 Nov)
All 11 countries have finished a first pass. Belgium is not queued (waiting for the owner's yes).

## Resume order (planned, now done)
When Iceland, Luxembourg or Liechtenstein finishes, resume the next country in this order, keeping about 3 running at once:
1. Netherlands
2. Finland
3. Denmark
4. Sweden
5. Germany
6. UK
7. Ireland
8. Switzerland

## People search (Apollo) and champion check (owner: "Go ahead", 7 Nov 2026)

Instructions: `/Users/flytbasemacbookm5-1/.claude/jobs/e1bab5da/tmp/eu/CHAMPIONS.md`. The rules:
- names and titles only
- Apollo is a weak source; every job stays not verified until a public page confirms it
- the owner reviews the people rows
- one script at a time, at most 3 agents

The Apollo balance before the run was about 7,132 lead credits. Planned total: about 650. **All 11 done on 7 Nov 2026: about 642 credits used; about 6,545 left.**

| Country | Credit cap | State | Agent id |
|---|---|---|---|
| UK (gb) | 100 | **Done** 7 Nov: 100 credits used; 87 people loaded; 13 champions (BTP: Simon Bachelor and CC Lucy D'Orsi; NPCC DFR: Supt Taryn Evans; Met: AC Laurence Taylor; West Midlands: Sgt Chris Turton; Cleveland: Supt Paul Richardson; Hall, Stagg and others). A second strong source for BTP's DJI dock (7365213f). `gb/champion-check-2026-11-06.md` | a9353202c43556300 |
| Germany (de) | 100 | **Done** 7 Nov: 91 credits used; 85 people loaded; 10 champions (Christian Schnepf, München drone project; Schäuble; Stoiber and Göbel, LK München; Sammüller; Wenderhold and Mende, Wiesbaden; Keil, Essen; Röder, Frankfurt; Schnabel, Polizeipräsident Hamburg). New: Hamburg police wants a city-wide drone network on station roofs; Gladbeck rents an automated DJI M4TD (~€120k/yr). `de/champion-check-2026-11-06.md` | a01afd6196f950693 |
| Iceland (is) | 30 | **Done** 7 Nov: 15 credits used; 14 people loaded; 6 champions (Bergur Jónsson and Páley Borgþórsdóttir at Northeast police, which ordered 6 × DJI Dock 3; Arnar Þór Egilsson at the National Commissioner; Rafn Hilmar Guðmundsson and Ásgeir Þór Ásgeirsson at Capital Region police). `is/champion-check-2026-11-06.md` | a8d2599d8a1032b15 |
| Netherlands (nl) | 80 | **Done** 7 Nov: 64 credits used; 61 people loaded; 7 champions (Remco Aagtjes, police DFR (Avy, competitor); Stephan Wevers and Martijn Zagwijn, VR Twente; Bram Seen, NIPV national drone team; Ariea Vermeulen, Rijkswaterstaat drone coordinator; Gerben Booij, VR Utrecht; Aad van den Burg, RWS). Twente's dock is Mapture.ai (modified DJI Mavic), not a DJI Dock. SBBF Flevoland plans 8 droneboxes with DJI M4TD. `nl/champion-check-2026-11-06.md` | a34a93708acb01649 |
| Ireland (ie) | 50 | **Done** 7 Nov: 50 credits used; 47 people loaded; 6 champions (Teresa Hudson, DFB Organisational Intelligence: "Drone dockstation technology…"; Rob Howell, DFB; Jamie Cudden, DCC Drone Unit; Damien Dollard, Laois Civil Defence; Garda Commissioner Justin Kelly; Derek Flanagan, Coast Guard (moved)). Way in: Prof Tim McCarthy, Maynooth. `ie/champion-check-2026-11-06.md` | acd018eb19ac47b7d |
| Sweden (se) | 80 | **Done** 7 Nov: 80 credits used; 80 people loaded; 6 champions (Jimmy Lindin and Johan Dahlén, Polisregion Syd (Malmö drone-in-a-box); Tobias Stenström, Region Väst (Göteborg blue-light drones); Mikael Aspelin, Storstockholms brandförsvar UAS; Fredrik Falkman, SSRS Långedrag drone station; Rickard Henningsson, NOA). The Malmö pilot formally ended Jan 2025; next step with NOA. `se/champion-check-2026-11-06.md` | a4c7ee243c5eff26d |
| Finland (fi) | 60 | **Done** 7 Nov: 52 credits used; 52 people loaded; 6 champions (Sami Hätönen, Timo Petman and Asko Sartanen, Polamk dock pilot; Jukka Lankinen, Kaakkois-Suomi police (Kouvola dock); Teemu Veneskari, Kymenlaakso rescue; Eemu Hyvönen, Varsinais-Suomi rescue). New: Samuli Ketola, Pirkanmaa rescue UAS coordinator. `fi/champion-check-2026-11-06.md` | a7b214d721c1ef670 |
| Switzerland (ch) | 60 | **Done** 7 Nov: 40 credits used; 39 people loaded; 5 champions (Patrik Fahrni, Kapo Bern drone specialist; Christian Brenzikofer, Kapo Bern commander; Philippe Müller, Bern security director; Philipp Sennhauser, Kapo St.Gallen; Cuno G. Berther, Kapo Graubünden). Kapo Bern plans ~60 drones over 5 years (conflicting page). `ch/champion-check-2026-11-06.md` | a04df1379cde64338 |
| Denmark (dk) | 60 | **Done** 7 Nov: 60 credits used; 54 people loaded; 4 champions (Frits Kjeldsen, politidirektør (moved to Østjylland 1 Aug 2026; bought the Globe fixed-wing); Fredrik Folke, Region H AED drone trial; Martin Rostgaard-Knudsen, Region Nordjylland; Per Vedsted, Nordjyllands Beredskab). No dock in Denmark. `dk/champion-check-2026-11-06.md` | a09135c1657075861 |
| Luxembourg (lu) | 20 | **Done** 7 Nov: 20 credits used; 20 people loaded; 0 champions, 6 candidates (Michel Buschmann and Mike Simon, SUPA drone operators; Georges Comes; Cédric Gantzer; Paul Schroeder and Pascal Peters, buyers). Général Steve Thull handed over Army command on 28 Sep 2026. `lu/champion-check-2026-11-06.md` | ada275170bf0dc8f2 |
| Liechtenstein (li) | 10 | **Done** 7 Nov: 5 credits used; 5 people loaded; 0 champions, 1 candidate (Polizeichef Jules Hoch). `li/champion-check-2026-11-06.md` | ada275170bf0dc8f2 |

## Leads-first pass for the 32 Phase 0-only countries (owner, 7 Nov 2026)
Owner: "Start this also use multi agents keep memeory in mind but do it fast find the stronges accounts fist and difnd its evidence first". Instructions: `/Users/flytbasemacbookm5-1/.claude/jobs/e1bab5da/tmp/eu/LEADS-FIRST.md`.

Per country:
- at most 15 strongest accounts imported, with their dock evidence saved and reviewed
- `docs/research/<cc>/leads.md`, plus a row in `docs/research/leads-first-runs.md`

The full account list comes later. Two batch agents work one country after another. A third starts when a people-search agent finishes (RAM).

| Batch | Countries, in order | State | Agent id |
|---|---|---|---|
| A | fr, it, pl, at, cz, ro, gr, hr, si | **Done** 7 Nov. Confirmed DJI docks: Regione Calabria (IT), TOPR (PL), Czech Bohemian Switzerland national park (CZ; sponsored DJI texts, treat as Likely). North Aegean (GR) DJI Dock 3 in an open tender (€341,880); HGSS (HR) Dock 4 prototype test; Luka Koper (SI) fixed-platform drones from ONEDRONE (€130,830); Suceava (RO) docking platform plan | abe5557d50df1fcfe |
| B | es, pt, tr, ua, hu, sk, bg, rs, ba | **Done** 7 Nov: 83 accounts, about 85 facts; best: Port of Barcelona DJI Dock 3 (Confirmed-level, Pilot) | a052d132d64b0d95d |
| C | ee, lv, lt, me, mk, al | **Done** 7 Nov: 30 accounts, 72 facts; no DJI dock. Vilnius (ID Vilnius) rents 12 + 24 drone base stations (€1.9M, IT logika; DBOX = competitor). Riga municipal police drone-boxes (5G4LIVES, maker not named). Lithuania's untrusted-country rule likely bars DJI for state buyers. The agent killed its own 25 stuck wait loops. | a6bfca23e466f5e45 |
| D | cy, mt, xk, md, mc, sm, ad, va | **Done** 7 Nov: 24 accounts, 27 facts; no dock at any public body. Monaco fire brigade "Autodrone" (automatic launch on alert, conditional, maker not named); Cyprus police "base station" tender (€43k) | a9742cd452109d98c |

## Pages-only champion check for the new DJI dock accounts (7 Nov 2026, no Apollo)
- **PL, TOPR** (3 × DJI Dock 3 + Dock 4): Marcin Józefowicz (head of the Cybertech section; job confirmed 4 Nov 2026) and Jan Krzysztof (naczelnik, economic buyer). PZU donated 7 drones and a docking station; more docks are planned at Kasprowy Wierch and Kościeliska.
- **IT, Regione Calabria** (DJI M3DT dock): Marco Angilletti (forestry officer, runs the hub project) and Raffaele Mangiardi (sector head; his renewal is at risk, per a weak blog). Still needed: the ENAC permit renewed after 31 Jul 2026.
- **ES, Port de Barcelona** (DJI Dock 3 pilot): Sergi Ruiz (head of UAS operations) and Bernat Baró (director of security). **ES, Sant Josep:** José Antonio Granados (police chief); Diario de Ibiza "Los drones son de la marca DJI" [4b118a0b] is a second origin.
- Files: `pl/`, `it/`, `es/` champion-check-2026-11-06.md. An optional Apollo top-up of about 15 credits is not recommended.


## Round complete (7 Nov 2026, about 13:20)
All 32 leads-first countries, the 11 people-search countries and the pages-only champion checks are done. No agents are running. The next steps wait for the owner (see the decisions above).
