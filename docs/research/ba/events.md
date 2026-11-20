# Bosnia and Herzegovina: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/ba-roster.json` (166 accounts, 0 current people at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:ba:events`, pages saved with AUTO_READ=0. Files in `docs/research/logs/events-2026-11-18/`: loader data `ba-events.json`; picks `ba-picks-1..3.tsv` with `ba-save-1..3.txt`; searches `ba-search-1..3.txt`; dry run and write in `ba-load.txt` (also `ba-load-dry.txt`, `ba-load-write.txt`).

**Totals loaded:** 18 event editions (15 new series, plus new or existing editions in 3 series already in the app: Adria Security Summit, jesenski stručni skup Hrvatske vatrogasne zajednice, Konferencija o bezbednosti dece); 19 people (all new contacts, created from the event pages); 24 appearances (9 speaker, 2 panellist, 13 attendee); 18 account presences (3 organiser, 7 presenter, 7 delegation, 1 sponsor); **20 of our accounts present**.

Load notes:
- Nothing was skipped in the write. One CHECK in the dry run: "Mostar Security Forum" would have joined an existing series called just "Security Forum" (score 0.68, a different event loaded by another run). It was renamed to the page's words "Mostar Security Foruma" (genitive form, as on the page).
- **Duplicate series to merge (owner):** IACP 2026 was loaded with `"join": true` under the page's words "Međunarodnog udruženja šefova policije (IACP)". The app did not find the existing series "International Association of Chiefs of Police (IACP) Conference" (the score was below its 0.6 join line), so it created a second series with that name and a 2026 edition. Nothing was deleted; the two series should be merged by a person.
- After the write every saved series name was read back from the database: all match the loader file ("SiZco 2026" and "eCommerce Day 2024" are stored with the year as the edition).
- Some series names are in the page's grammatical case because the page has no nominative form ("Konferenciji menadžerskog nivoa ...", "Kick-off konferenciji projekta INEREP", "Mostar Security Foruma").

Bosnian state and entity bodies publish their staff at events on their own sites (granpol.gov.ba, sipa.gov.ba, fucz.gov.ba, ruczrs.org, dkpt.gov.ba, vladars.rs, cantonal government sites). Organiser programmes of the large conferences (Sarajevo Security Conference 2025 and 2026, Cyber Security Summit, AmCham) name diplomats, NATO and EU staff and think tanks, not our agencies. The civil protection platform conferences (UN and Swiss funded) are where the civil protection administrations, cantons and municipalities meet.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Adria Security Summit | a&s Adria (Global Security d.o.o. Sarajevo) | Yearly, October, city changes | Sarajevo (2024) | Security industry, 3,000+ | 2024 (9 to 10 Oct) | `fb8df881`, `ab430a9f` |
| Konferencija Platforme za smanjenje rizika od katastrofa Federacije BiH | Federalna uprava civilne zaštite with the UN | Yearly | Sarajevo | Civil protection at all levels | 2025 (7 Oct) | `2afff628`, `6d26546c`, `6b4e21b1`; 2nd conference `c13b0080` (no date on the page, not loaded) |
| Konferencija o upravljanju rizicima od klizišta u BiH (BiH disaster risk reduction platform) | Ministarstvo sigurnosti BiH with the UN and Switzerland | Yearly | Sarajevo (Hotel Hills) | State, entity, canton and municipal bodies | 2025 (13 to 14 Oct) | `f02ec195`, `08daa1ca` |
| Konferencija platforme Republike Srpske za smanjenje rizika od katastrofa | RUCZ RS | Yearly | Istočno Sarajevo | RS institutions | 2024 (12 Dec, 3rd conference) | `0648d955` |
| Konferencija menadžerskog nivoa o centrima za policijsku saradnju (PCC) | Regional police cooperation | One-off | Tirana, AL | Police agencies of the region | 2026 (March) | `187b12f5` |
| Ceremonija primopredaje opreme za obuku pilota dronova | Granična policija BiH, EU, France, IOM | One-off | Mostar (AEPTM) | Border police | 2026 (Feb) | `91a55a3b` |
| European Police Chiefs Convention | Europol | Yearly, September | The Hague, NL | Police chiefs | 2025 (23 to 24 Sept) | `dd419066` |
| IACP conference and exposition | IACP, with INL for the BiH delegation | Yearly, October | Florida, US (2026) | Police chiefs | 2026 | `1d329938`, `f38fc52f` |
| Rizici povezani s ratom u Ukrajini | GI-TOC | One-off | Warsaw, PL | Police and security agencies | 2026 (18 to 19 March) | `fdc4d1ee`, `d060bad8` |
| INEREP project kick-off conference | Splitsko-dalmatinska županija (lead partner) | One-off | Vučevica, Split, HR | Civil protection and fire services, HR, BA, ME | 2025 (16 Oct) | `b12c8d85` |
| Jesenski stručni skup Hrvatske vatrogasne zajednice | Hrvatska vatrogasna zajednica | Yearly, October | Vučevica, Split, HR | Firefighters, 1,000+ | 2026 (22 to 24 Oct, 16th) | `0a7b9400` |
| Konferencija o bezbednosti dece | Centar za nestalu i zlostavljanu decu | Yearly | Belgrade, RS | Police, child protection | 2025 (10 Oct) | `23cd6081` |
| Mostar Security Forum | Institut za istraživanje hibridnih sukoba, Sveučilište u Mostaru | Yearly (1st 2024) | Mostar | Security, ministers, NATO | 2026 (8 May, 2nd) | `7b96ce71`, `edb61013` |
| SiZco (conference on safety at work and fire protection) | Fakultet za tehničke studije, NUMBER 1 | Yearly (3rd in 2026) | Travnik area | Safety and fire protection | 2026 | `ab29cc4a` |
| RMUS Balkans drone presentation | Naučno-tehnološki park RS, Kosmos | One-off | Banja Luka | RS government, MUP | 2026 (4 Feb) | `d1ec93d0`, `443fc8b7` |
| Србија – наша породица (SerbiaFAM2025) | Serbian government | One-off | Belgrade, RS | Demography policy | 2025 (16 Dec) | `69391252` |
| Smart City Impact | GIZ, Bit Alijansa (closing conference of the smart cities project) | One-off | Sarajevo | Cities | 2024 (April) | `251a1723` |
| eCommerce Day | Organiser not named | Yearly | Sarajevo (Gradska vijećnica) | Business, public bodies | 2024 (Nov) | `c599f8e7` |

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Border Police of Bosnia and Herzegovina | Mirko Kuprešaković | Direktor Granične policije Bosne i Hercegovine | PCC conference 2026; drone training handover 2026; EPCC 2025; IACP 2026; Warsaw 2026 | speaker (PCC, drone handover); panellist (EPCC); attendee (IACP, Warsaw) | `187b12f5`, `91a55a3b`, `dd419066`, `1d329938`, `fdc4d1ee` |
| Border Police of Bosnia and Herzegovina | Veljko Lazić | pomoćnik direktora za organizaciju i operacije | PCC conference 2026 | attendee | `187b12f5` |
| Border Police of Bosnia and Herzegovina | (account) | | PCC conference 2026 | delegation | `187b12f5` |
| Directorate for Coordination of Police Bodies of Bosnia and Herzegovina | Enes Karić | direktor Direkcije za koordinaciju policijskih tijela BiH | Adria Security Summit 2024; IACP 2026 | attendee (both) | `ab430a9f`, `f38fc52f` |
| State Investigation and Protection Agency | Darko Ćulum | Direktor Državne agencije za istrage i zaštitu | Warsaw 2026 | attendee | `d060bad8` |
| Ministry of Interior of Republika Srpska | Dejan Mitrić | predstavnik Ministarstva unutrašnjih poslova Republike Srpske | Warsaw 2026 | attendee | `d060bad8` |
| Ministry of Interior of Republika Srpska | Olivije Zimonja | Ministarstvo unutrašnjih poslova Republike Srpske (BIH) | Konferencija o bezbednosti dece 2025 | speaker | `23cd6081` |
| Ministry of Interior of Republika Srpska | Željko Budimir | Minister of the Interior of the Republic of Srpska | RMUS Balkans 2026 | attendee | `d1ec93d0` |
| Ministry of Interior of Republika Srpska | Siniša Kostrešević | Director of the Police of the Republic of Srpska | RMUS Balkans 2026 | attendee | `d1ec93d0` |
| Federal Civil Protection Administration | Aldin Brašnjić | privremeno postavljeni direktor Federalne uprave civilne zaštite | FBiH platform conference 2025 | speaker (opened it) | `2afff628` |
| Federal Civil Protection Administration | (account) | | FBiH platform 2025; landslide conference 2025; INEREP 2025 | organiser; presenter; delegation | `2afff628`, `f02ec195`, `b12c8d85` |
| Sarajevo Canton | Dženan Brkanić | direktor Kantonalne uprave civilne zaštite Sarajevo | FBiH platform conference 2025 | speaker | `6b4e21b1` |
| Republic Civil Protection Administration of Republika Srpska | Boris Trninić | direktor RUCZ RS | RS platform conference 2024 | speaker (welcome) | `0648d955` |
| Republic Civil Protection Administration of Republika Srpska | (account) | | RS platform 2024; landslide conference 2025; INEREP 2025 | organiser; presenter; delegation | `0648d955`, `f02ec195`, `b12c8d85` |
| Ministry of Security of Bosnia and Herzegovina | (account) | | Landslide conference 2025; SiZco 2026 | organiser; sponsor (conference partner: "Sektor za zaštitu i spašavanje") | `f02ec195`, `ab29cc4a` |
| Public Safety Department of Brčko District | (account) | | Landslide conference 2025 | presenter | `f02ec195` |
| Municipality of Stari Grad Sarajevo, Municipality of Jablanica, City of Banja Luka, City of Tuzla | (accounts) | | Landslide conference 2025 (session on local communities) | presenter | `f02ec195` |
| Municipality of Centar Sarajevo | Faruk Efendić | Pomoćnik načelnika iz Službe za civilnu zaštitu Općine Centar | Landslide conference 2025 | attendee | `08daa1ca` |
| Municipality of Centar Sarajevo | Srđan Mandić | načelnik Općine Centar | eCommerce Day 2024 | panellist | `c599f8e7` |
| West Herzegovina Canton | Predrag Čović | predsjednik Vlade Županije Zapadnohercegovačke | Mostar Security Forum 2026 | attendee (opening) | `7b96ce71` |
| West Herzegovina Canton | Mladen Bebek | ministar unutarnjih poslova | Mostar Security Forum 2026 | attendee (opening) | `7b96ce71` |
| West Herzegovina Canton | (account) | | Mostar Security Forum 2026; HVZ autumn conference 2026 | delegation (both) | `7b96ce71`, `0a7b9400` |
| Herzegovina-Neretva Canton, Canton 10 | (accounts) | | HVZ autumn conference 2026 (firefighters in the forest fire demonstration) | delegation | `0a7b9400` |
| Central Bosnia Canton | Tahir Lendo | premijer Vlade Srednjobosanskog kantona | SiZco 2026 | speaker (opened it) | `ab29cc4a` |
| Municipality of Travnik | Kenan Dautović | načelnik Općine Travnik | SiZco 2026 | speaker | `ab29cc4a` |
| City of Banja Luka | Драшко Станивуковић | Градоначелник | Србија – наша породица 2025 | attendee | `69391252` |
| City of Zenica | Amra Mehmedić | pomoćnica Gradonačelnika Zenice za privredu, gradsku imovinu i upravljanje razvojem | Smart City Impact 2024 | speaker | `251a1723` |

Top events by our accounts present: Konferencija o upravljanju rizicima od klizišta 2025 (9 accounts: Ministry of Security, RUCZ RS, FUCZ, Brčko Public Safety Department, Stari Grad Sarajevo, Jablanica, Banja Luka, Tuzla, Centar Sarajevo), jesenski stručni skup HVZ 2026 (3 cantons), Rizici povezani s ratom u Ukrajini 2026 (3: Border Police, SIPA, MUP RS), SiZco 2026 (3: Central Bosnia Canton, Travnik, Ministry of Security), FBiH platform conference 2025 (2), INEREP 2025 (2), IACP 2026 (2: Border Police, DKPT).

People seen at the most events: Mirko Kuprešaković (5), Enes Karić (2).

## Drone people

- **Mirko Kuprešaković**, Direktor (Ravnatelj) Granične policije BiH, at the drone pilot training equipment handover, Mostar, Feb 2026 (`91a55a3b`): "Ova vrsta dronova koju smo dobili služit će samo za obuku instruktora pilota dronova ovdje u AEPTM-u. Granična policija BiH bit će nositelj svih aktivnosti kada je riječ o obuci pilota dronova i jedina smo agencija koja će imati certificirane instruktore pilota dronova".
- Not a drone role, noted for context: Željko Budimir (Minister of the Interior of RS) and Siniša Kostrešević (Director of the Police of RS) attended the RMUS Balkans drone production presentation on 4 Feb 2026 (`d1ec93d0`).

## Not found

- **Accounts searched, no event found:** Federal Police Administration (fmup.gov.ba news list saved, `a34b80d9`; the Kotor chiefs of police conference item is dated 2020), Federal Ministry of Interior (minister Ramo Isak at ceremonies only), MUP Tuzla Canton and MUP Zenica-Doboj Canton (Police Day ceremonies only), Brčko District (the 2026 Brčko security conference is run by Policija Brčko distrikta, not in our roster; no names, `4eac5748`), the other 8 cantons and 130 of the 143 municipalities.
- **Events checked with no account of ours named:** Sarajevo Security Conference 2025 and 2026 (`7cf901b6`, `62b998ef`, `ea1b9c50`), Cyber Security Summit 2025 and 2026 (`6a1dd105`, `7b1da261`), EU-WB forum Sarajevo 2025 (`58af39f7`), FBiH Police Academy with EUPA4BiH (`54d84c42`), GI-TOC conference in the Parliamentary Assembly 25 June 2026 (`0b4d5fd5`) and the MUP KS report on it (`e9b802a7`: minister Admir Katica of MUP Kantona Sarajevo spoke; the page states no date and MUP KS is not one of our accounts, so not loaded), women police leadership conference Sarajevo 22 April 2026 (`d9ceb5ad`: page text holds no names), 6th conference "Савремени изазови и пријетње безбједности" Banja Luka March 2026 (`1ad4d3a7`: "Министар Жељко Будимир" spoke, but the page does not name his ministry, so not loaded), conference "Bezbjednost saobraćaja u lokalnoj zajednici" (`df31ec3f`: Budimir spoke, no date on the page).
- **Outside 2024 to 2026, not loaded:** SIPA in Tirana 2014 (`24a67915`), FUCZ at DRONEfest Zagreb 2016 (`7db8bf5f`), FUCZ at the 2016 terrorism consequences conference (`3f328787`), RUCZ RS 2022 items (`3f283398`).
- **Events abroad:** no Bosnian agency person appears in `docs/research/eu/events.md` or the other countries' events files. The Croatia run loaded jesenski stručni skup HVZ 2026; the Bosnian cantonal firefighters were added to it here. Milestone's partner file has Adria Security Summit 2025 (Skopje) with Milestone staff only.

## Competitors exhibiting

None found on a saved page. The Adria Security Summit 2024 pages name exhibitors such as Hikvision, Dahua, Bosch, Hanwha Vision (camera makers, not dock competitors).

## Manual sources

Added to `docs/research/ba/manual-sources.md`: dkpt.ba news items 7700 (women police leadership conference) and 7687 (21st annual conference of chiefs, April 2026), both timed out; the DKPT page on the first conference "Sigurnost historijskih gradova" (error page saved, `232ee52a`); the date of the second FBiH platform conference; the women police network gallery page text; X (Twitter) and Instagram posts for the Sarajevo Security Conference.

## Searches run

Firecrawl `web-search.mts`: 32 queries in 3 batches (`ba-search-1..3.txt`), in Bosnian, Croatian and Serbian (Latin), a few in English. WebSearch: 3. WebFetch: 1 page check. Pages saved: 48 new, 1 already known, 2 failed (dkpt.ba, both timed out).
