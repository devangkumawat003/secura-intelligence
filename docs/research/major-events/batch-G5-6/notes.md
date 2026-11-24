# Major events batch G5-6, 23 Nov 2026

Series (already in the app, list.md group 5a): Congreso Nacional sobre Aeronáutica Policial y Gestión del Espacio Aéreo, Journées nationales de la résilience, Pelastuspalveluseminaari, Björgun, Conférence nationale des Chefs de corps, Fagforbundets årlige brannkonferanse. Method: `docs/research/major-events/BRIEF.md` and `G5-BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`, searches in `search-*.txt`. App state before the batch: `app-before.txt` and `app-before-pages.txt`.

## In the app before this batch (read 23 Nov 2026)

- Congreso Nacional sobre Aeronáutica Policial y Gestión del Espacio Aéreo (ES, annual, Valladolid) `3f730cdd`: 2025 only (5 to 6 Jun 2025, Valladolid; website = SeguCITY 2025 programme PDF; Gijón City Council delegation; 10 appearances; 5 drone sessions). No venue, no agenda check.
- Journées nationales de la résilience (LU, annual) `4247ab92`: 2026 only (5 to 10 Oct 2026; Lëtz Prepare page; Ministry of Internal Affairs and 10 municipalities as presenters). No appearances, no sessions, no agenda check.
- Pelastuspalveluseminaari (FI, annual, Saariselkä) `75b50cce`: 2025 (22 to 25 Oct 2025; 7 appearances), 2026 (21 to 24 Oct 2026, Hotelli Riekonlinna; 15 appearances; 2 drone sessions; agenda check). No presences.
- Björgun (IS, biennial, Reykjavík) `283d261b`: 2026 (16 to 18 Oct 2026, Harpa; ICE-SAR and Hjálparsveit skáta Garðabæ presenters; 15 appearances; 4 drone sessions; agenda check), 2028 (12 to 15 Oct 2028; agenda "not published"). No 2024 edition.
- Conférence nationale des Chefs de corps (BE, irregular, Middelkerke) `11822bb5`: 2025 (16 Oct 2025, SILT de Middelkerke; 11 appearances). No presences, no agenda check.
- Fagforbundets årlige brannkonferanse (NO, annual, Gardermoen) `edbf36e6`: 2025 (24 to 26 Mar 2025, Harstad; 6 appearances), 2026 (17 to 19 Mar 2026, Quality Airport Hotell Gardermoen; organiser Fagforbundet; 9 appearances; agenda "published, 0 drone"). No presences, no 2024 or 2027 edition.

## 1. Congreso Nacional sobre Aeronáutica Policial y Gestión del Espacio Aéreo (Unijepol-Aeporse, inside SeguCITY), series `3f730cdd`

The 1st edition ran "En un programa paralelo, conjuntamente con el VIII Encuentro Nacional de la Seguridad Local" (SeguCITY 2025 programme PDF `3171774b`); batch G5-3 recorded SeguCITY itself (series `0941a018`) and set it biennial ("que ahora se celebra cada dos años", `84bba38b`). Searches in Spanish for a 2nd edition, a 2026 or 2027 date and the II Galardones found nothing (search-01.txt, search-02.txt). **So the series has one edition (2025); no 2024 edition exists (it was the first), and no next edition is announced.** The cadence stays as the app has it (annual); no page states one. For the owner: the congress may return with SeguCITY 2027, but no page says so.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (I, in app) | 5 to 6 Jun 2025 (in app) | Valladolid, Museo de la Ciencia (venue added) | organiser news `a02cff03`, programme PDF `3171774b`, awards jury news `0fea1c17` (new), awards ceremony news `5e73d652` (new), AESA news `57bfefd7` (new), ENAIRE news `5da292ac` (new), Telde news `2298cff3` (new) |

Our accounts (written kept): 2025 presenters Mossos d'Esquadra (Miquel Tripiana Gonzalo, "El control administrativo de operaciones aéreas"), Civil Guard (Antonio Conde Moya, presents that session), Regional Government of Castile and León (Juan Carlos Suárez-Quiñones Fernández at the joint opening). Gijón City Council delegation was already there.

- Not loaded: the medal and award winners on the jury page (Ertzaintza, Policía Foral de Navarra and Policía Nacional officers, 16 local police officers, the Canary Islands training directorate, Madrid Municipal Police, Casa Real UAS unit): an award is not proof of being present, and the page names no presence role. AESA, ENAIRE and Aena staff are not Tier 1-2 accounts.
- Companies given diplomas as "Empresas Colaboradoras de las Policías Locales": System Drone España, ETRAIR, Sousa Consultores, Tecnitop ("distribuidor oficial de Flyability para España y Portugal"). None is our partner or account. The SeguCITY commercial exhibition names no company (batch G5-3).
- No partner, priority partner or SSP account on any page.

Agenda: check set for 2025 (published, 5 drone sessions, all already in the app). No session on the other topics.

Competitors: none named (no Skydio, BRINC, Flock Safety, Axon; no page calls a diploma company a DJI reseller).

Loader results: 1 detail (venue), 3 presences, 1 agenda check. 0 skips.

## 2. Journées nationales de la résilience (Luxembourg; Ministère des Affaires intérieures, Lëtz Prepare), series `4247ab92` (annual)

The series is Luxembourg's (the app has LU; searched in French). France's "Journée nationale de la résilience" (13 October, georisques.gouv.fr) is a different event and was not touched. The ministry's circular of 13 Jul 2026 says it "lance la deuxième édition des Journées nationales de la résilience au Luxembourg, qui se tiendront du 5 au 10 octobre 2026" and refers back to "l’organisation des Journées de la résilience en octobre 2025" (`d36d0017`). The 2025 edition was a one-day "JOURNÉE NATIONALE DE LA RÉSILIENCE" (enlarged meeting of the "Communes résilientes" working group with an exhibition). **So 2025 is the first edition, there is no 2024 edition, and no 2027 date is published yet.**

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (new, 1st) | 10 Oct 2025 ("Date : 10 octobre 2025 de 09h00 à 15h00") | Hesperange, Centre Joseph Altmann (venue, organiser added) | invitation circular 2025-066 `a4241edc`, programme circular 2025-069 `11fed025`, programme annex `a9bc4d14` (all new) |
| 2026 (in app, 2nd) | 5 to 10 Oct 2026 | local actions in the municipalities (no venue) | Lëtz Prepare `73851610`, gouvernement.lu `353d971d`, circular 2026-061 `d36d0017` (new; organiser added) |

Our accounts (written kept):
- 2025: organiser Ministry of Internal Affairs (LU); presenters Grand Ducal Fire and Rescue Corps (CGDIS) (Laurent Massard, "Chef du département prévention", access guide for rescue services), High Commission for National Protection (HCPN) (Myriam Heirendt, national resilience strategy), Municipality of Hesperange (Diane Adehm, Bourgmestre, welcome). Speaker appearances for those three plus Alain Becker (Directeur général de la sécurité civile, ministry); all four are new contacts, not verified (the PDFs are undated).
- 2026: organiser Ministry of Internal Affairs (LU) added (it was already a presenter, with 10 municipalities).
- Not loaded: HCPN for 2026 ("en concertation avec": no presence role on the page). No partner, priority partner or SSP account (the matcher's "Corps Security" and "CIS Security" hits are words in "Corps grand-ducal" and "Centre d’incendie et de secours (CIS)", namesakes).

Agenda (checks set): 2025 published, 0 sessions on the ten topics; 2026 the list of local actions, 0 sessions on the topics. No drone content.

Competitors: none.

Loader results: 1 new edition (2025) with dates and city; 5 details; 5 presences; 4 new contacts, 4 appearances; 2 agenda checks. 0 skips.

## 3. Pelastuspalveluseminaari (Vapaaehtoinen pelastuspalvelu, Vapepa Lappi, with the authorities), series `75b50cce` (annual, Saariselkä)

The seminars are "Vapaaehtoisen pelastuspalvelun ja eri viranomaisten yhdessä järjestämiä koulutus- ja informaatio tilaisuuksia, joita on järjestetty vuodesta 1988 alkaen" (home page). Numbered: 2024 is "PELASTUSPALVELUSEMINAARI 32", 2025 is "Pelastuspalveluseminaari 33". The home page (updated 26 May 2026) names only the 2026 seminar; **no 2027 date is published.** The site's 2024 materials page is a JavaScript page, saved rendered; the 2024 dates come from Wayback copies of the organiser's own pages.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new, 32nd) | 23 to 26 Oct 2024 ("Aika: 23. - 26.10.2024", pre-seminar 23 Oct) | Saariselkä, Hotelli Riekonlinna (venue added) | programme (Wayback, 15 Oct 2024) `4cc0b6c5`, home page (Wayback, 6 Sep 2024) `44cbb8e5`, materials 2024 (rendered) `361f7cca` |
| 2025 (in app, 33rd) | 22 to 25 Oct 2025 | Saariselkä | materials 2025 `c6cd23bb` |
| 2026 (in app) | 21 to 24 Oct 2026 | Saariselkä, Hotelli Riekonlinna | home `1faeec1c`, programme `ec7a22f2`, materials 2026 `8923eec2` (new) |

Our accounts (written kept):
- 2024: organiser Voluntary Rescue Service (Vapepa); presenters Finnish Border Guard (Vesa Arffman, "Ivalon vartioseman päällikkö", Itäraja 23), Lapland Rescue Department (Katja Ronkainen; Matti Salmi), South Karelia Rescue Department (Tommi Martikainen, wildfires in Portugal), Ministry of the Interior (FI) (Kimmo Kohvakka; Tommi Luhtaniemi). Seven speaker appearances: four new contacts (Arffman, Salmi, Ronkainen, Martikainen) and three existing (Kohvakka, Luhtaniemi, Hannu Harri of Vapepa).
- 2025: presenters Ministry of the Interior (FI) (Tommi Luhtaniemi), Vapepa (Hannu Harri). The 2025 appearances were already in the app.
- 2026: organiser Vapepa; presenters Ministry of the Interior (FI) (Ira Pasi), Lapland Rescue Department (Eveliina Impiö), National Emergency Supply Agency (Roope Siirtola), Lapland Border Guard District (Miro Palola, "Lapin Rajavartiosto, Ivalon rajavartioasema"), Vapepa (Seppo Kolehmainen). Appearances were already in the app.
- Not loaded: Lapland Police Department (speakers in 2024, 2025 and 2026; an account we hold but not Tier 1-2, so the matcher did not list it; same rule as batch G5-3), Lapin hyvinvointialue, Jääkäriprikaati (no account), Lapin aluehallintovirasto, SPR, SPEK, Huoltovarmuuskeskus in 2024 (not on the page). Jani Kareinen (2024) is "Etelä-Karjalan hyvinvointialue", the wellbeing county, so he was not put on the rescue department account.
- No exhibitor or sponsor list on the site. No partner, priority partner or SSP account.

Agenda (checks set for 2024 and 2025): 2024 published, 0 sessions on the ten topics; 2025 published, 0. 2026 (check already in the app): 2 drone sessions already stored ("Dronecase kevät 26 havainnot, LVV"; "Dronehavaintoja kriisitilanteessa - uhkat, tunnistaminen ja suojautuminen, JPR").

Competitors: none.

Loader results: 1 new edition (2024) with dates; 3 details; 13 presences; 4 new contacts, 7 appearances; 2 agenda checks. 0 skips.

## 4. Björgun (Rescue; ICE-SAR, Slysavarnafélagið Landsbjörg, rescue.is), series `283d261b` (biennial, Reykjavík, Harpa)

"Alþjóðlega ráðstefnan Björgun hefur verið haldin á tveggja ára fresti frá árinu 1990" (organiser). The 2024 edition was missing; its pages are only on the Wayback Machine (rescue.is now carries 2026). The organiser counts 2024 as the "15 skiptið" and 2026 as the "18. skiptið" (both pages say so; not reconciled here). No 2025 edition (biennial). Next: 2028 (already in the app).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 11 to 13 Oct 2024 ("Ráðstefnan verður í Hörpu, dagana 11.-13. október", page titled Rescue 2024) | Reykjavík, Harpa ("Hörpu", as the 2026 row) | conference page (Wayback, 19 Jul 2024) `5e594def`, speakers 2024 (Wayback) `1e8fa47e`, schedule 2024 (Wayback, 10 Oct 2024) `8d9e817c`, two session pages `f731b7a4`, `74ad321a`, expo page (Wayback) `7459249f` |
| 2026 (in app) | 16 to 18 Oct 2026 | Harpa | home pages `8cf24dea`, `48f91bdb`, expo `06fa5dea` (new) |
| 2028 (in app) | 12 to 15 Oct 2028 | Harpa | `8cf24dea` ("Björgun 2028 fer fram í Hörpu dagana 12.-15. október 2028") |

- The 2024 website detail was not loaded: the only copy is a Wayback address (`other_site`).

Our accounts (written kept):
- 2024: presenters National Commissioner of the Icelandic Police (Arnar Þór Egilsson, drone session), Icelandic Coast Guard (Auðunn Friðrik Kristinsson, "Framkvæmdastjóri og forstöðumaður siglingasviðs Landhelgisgæslunnar", mass rescue at sea), Danish Emergency Management Agency (Peter Hwan Lajgaard, Greenland tsunami response). Three new contacts with speaker appearances (not verified). The police and coast guard accounts are not Tier 1-2; they were loaded because the police talk is a drone session (the matcher only lists Tier 1-2).
- 2026: presenter Royal National Lifeboat Institution (Ross MacLeod, key speaker, `1f1e871f`). ICE-SAR and Hjálparsveit skáta Garðabæ were already there.
- Not loaded: Hjálparsveit skáta í Reykjavík (a 2024 speaker is a member of it; she spoke for the association, so no presence), King County Search and Rescue (not an account; kept as the session speaker's organisation), Neyðarlínan (no account).
- **Exhibitors:** the 2024 expo pages list no companies. The 2026 floor plan is an image only (rescue.is/asset/7132/harpa-bjorgun-2026-1.pdf.png, read by eye, not saved as proof): Dronefly ehf (NB-32, NB-33), **DJI Reykjavik (NB-44, NB-45)**, Advania Ísland, Hansen Protection, W.L. Gore, Söhngen, Hefring Marine and others. None is our account or partner (account lookup: no account). Sponsors 2026 on the home page: Taiga, Gore-Tex, Landsvirkjun, Hansen Protection; main sponsors Icelandair, Vodafone, Olís, Sjóvá, Eimskip, Origo. No partner, priority partner or SSP account.

Agenda: 2024 check set (published, 2 drone sessions loaded):
- drones, public_safety_drones: "Use of drones in volcanic eruption and crisis situation" (12 Oct 2024; Arnar Þór Egilsson, "embætti ríkislögreglustjóra", linked to our account and contact).
- drones, public_safety_drones: "UAS Usage in SAR - Challenges and the next level in getting more productive" (12 Oct 2024; Jerome Boss, King County Search and Rescue Organization).
- "The Search Intelligence Process Using Artificial Intelligence" is search planning, not video analytics: not loaded.
- 2026: 4 drone sessions already in the app. 2028: not published.

Competitors: DJI Reykjavik, a DJI distributor stand on the 2026 floor plan (the distributor, not DJI); Dronefly ehf (drone company; the plan does not say which brand). No Skydio, BRINC, Flock Safety or Axon.

Loader results: 1 new edition (2024) with dates; 1 detail; 4 presences; 3 new contacts, 3 appearances; 2 sessions, 2 speakers; 1 agenda check. Skips fixed in dry runs: the Wayback website row (dropped) and two session titles that were only in the page title (moved to the schedule page).

## 5. Conférence nationale des Chefs de corps (Commission Permanente de la Police Locale, CPPL / VCLP), series `11822bb5` (now annual, moves city)

The organiser's news list calls it "la Conférence annuelle des Chefs de corps organisée par la Commission Permanente de la Police Locale" (`e735f76c`), so the cadence was set to annual (was irregular). police.be refuses plain fetches from this network (HTTP 403, maintenance page); the pages were saved through Firecrawl.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 (in app) | 16 Oct 2025 | Middelkerke, SILT (organiser CPPL added) | FR report `aa853011`, NL report `606cead7` (new), news list `e735f76c` (new) |

- **2024: not proven.** LinkedIn posts by two chiefs say "Conférence des Chefs de corps 2024 à #Eupen ce 17/10" (search-06.txt); the CPPL news list has no 2024 item, and LinkedIn is not collected. Flagged in `docs/research/partners/manual-sources.md`.
- **2026: not announced.** The CPPL news list ends with the 2025 conference (read 23 Nov 2026). Older items: a "Congrès national des chefs de corps" in Namur on 15 Feb 2019 and a 2022 seminar (before scope).

Our accounts (written kept), 2025 presenters: Belgian Federal Police (Eric Snoeck, strategic plan), Police zone Wavre (5271) (Bernard De Maertelaere, financing norm), Police zone Brussel HOOFDSTAD Elsene (5339) (Hans Hillewaert; Michel Goovaerts, closing), Police zone Deinze-Zulte-Lievegem (5911) (Benny Van Wabeke, mergers), Province of West Flanders (governor Carl De Caluwé, panel). The 11 appearances were already in the app.

- Not loaded (not Tier 1-2, the matcher did not list them): police zones Bruxelles Nord and Voorkempen, Province of Antwerp (governor Cathy Berx), FPS Interior DG Security and Prevention, Middelkerke. No partner, priority partner or SSP account (the matcher's "Corps Security" hit is the word "corps").

Agenda: 2025 check set from the organiser's report (no separate programme): financing norm, Federal Police strategic plan, zone mergers; 0 sessions on the ten topics.

Competitors: none.

Loader results: 1 detail (organiser); 5 presences; 1 cadence; 1 agenda check. One dry-run skip fixed (the event name was not on the report page; the news list page was used).

## 6. Fagforbundets årlige brannkonferanse (Brannkonferansen; Fagforbundet with Norsk Brann- og Redningsforum), series `edbf36e6` (annual)

"Fagforbundets årlige brannkonferanse har blitt en sentral møteplass for våre medlemmer innen brann- og redningstjenesten" (`ca134e51`). The organiser's article list (`e7c91b5d`) runs from 2019 to "Brannkonferansen 2026" (22 Jan 2026); **no 2027 article yet.** Searched as "Brannkonferansen", never joined to DSB's BRANNVESENKONFERANSEN (the events were pinned to this series by its own name).

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 20 to 21 Mar 2024 ("Brannkonferansen 2024 blir holdt på Scandic Oslo Airport 20-21 mars"; NBRF annual meeting 19 Mar) | Gardermoen, Scandic Oslo Airport (venue, website, organiser added) | registration article `c805a4e0`, programme PDF `75aefde1` (both new) |
| 2025 (in app) | 24 to 26 Mar 2025 | Harstad, Quality Hotel Harstad | programme PDF `65e08427` |
| 2026 (in app) | 17 to 19 Mar 2026 | Gardermoen, Quality Airport Hotell Gardermoen | programme PDF `32d47306`, article `342201e3` |

- **For the owner:** the 2026 edition's dates include the NBRF annual meeting day ("Brannkonferansen 2026 avholdes på Gardermoen 18-19 mars. Årsmøtet i NBRF avholdes samme sted 17 mars"); the 2025 edition's website detail is the 2026 article. Both were already in the app; left as they are.

Our accounts (written kept):
- 2024: presenter Bergen brannvesen (Kurt Rusaas, "Solceller på tak og Litium-ionbatterier"; new contact, no title on the page, speaker appearance).
- 2025: presenters Bergen brannvesen (Hans Petter Nilsen, train accident at Arna), Værnesregionen brann- og redningstjeneste (Bjørn Rønning, "Brannsjef", new smoke-diving test).
- 2026: presenter Kristiansandsregionen brann og redning IKS (Johnny Flæte and Tor Geir Bue, the Kristiansand centre fire).
- Not loaded (not Tier 1-2, the matcher did not list them): DSB (2024, 2025 speakers), Trøndelag brann- og redningstjeneste (2024, 2025), Årdal brannvesen, Hallingdal, Sarpsborg, NKS 110, Oslo Brannkorpsforening, Forsvarets sanitet.
- Exhibitors: each programme has "presentasjon av utstillerne" and exhibition walks, but no exhibitor list is published. No partner, priority partner or SSP account.

Agenda (checks set for 2024 and 2025): 0 sessions on the ten topics. "Nytt system for filming av øvelser" (2024) is filming of exercises, not video analytics; "KI i brannforebygging" (2026, check already in the app) is AI in fire prevention, not video analytics.

Competitors: none.

Loader results: 1 new edition (2024) with dates; 3 details; 4 presences; 1 new contact, 1 appearance; 2 agenda checks. 0 skips.

## What could not be proven

- Aeronáutica Policial: a 2nd edition (none announced); exhibitors (none named).
- Journées nationales de la résilience: 2027 dates (not published).
- Pelastuspalveluseminaari: 2027 date (not published); exhibitors (none listed).
- Björgun: the 2026 exhibitors are on a floor-plan image only (not saved as proof; no account or partner among them); 2024 exhibitors not listed.
- Conférence nationale des Chefs de corps: the 2024 Eupen edition (LinkedIn only); a 2026 edition (no news).
- Fagforbundets brannkonferanse: 2027 (no article yet); exhibitor lists (not published).

## Progress log

- Batch started; app state read.
- Congreso Nacional sobre Aeronáutica Policial done.
- Journées nationales de la résilience done.
- Pelastuspalveluseminaari done.
- Björgun done.
- Conférence nationale des Chefs de corps done.
- Fagforbundets årlige brannkonferanse done; batch complete, QUEUE marked done.
