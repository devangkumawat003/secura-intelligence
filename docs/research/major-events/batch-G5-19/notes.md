# Major events batch G5-19, 24 Nov 2026

Series (already in the app, list.md group 5b): Dnevi nacionalne varnosti (SI), Dni Ministerstva vnútra SR (SK), Droner som trussel eller mulighet (NO), Droniada Future Forum (PL), Feuerwehrkongress speziell für Führungskräfte der Feuerwehren (DE), Forum Brandsäkerhet (SE). Method: `G5-BRIEF.md` and `BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders write quote-checked presences and appearances kept; sessions are kept. The matcher ran with `--all` (every account, any tier).

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists, search and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt` and `app-before-pages.txt`.

Search: the self-hosted Firecrawl search returned no results for any query this session (`search-dnv-1.txt`), so pages were found with WebSearch and WebFetch and saved through `save-web-picks.mts` (local Firecrawl fetch).

## In the app before this batch (read 24 Nov 2026)

- Dnevi nacionalne varnosti (SI, annual) `f743a17f`: 2025 only (11 to 12 Nov 2025, Ljubljana; organiser, venue, website; 5 appearances). No presences, sessions or agenda check.
- Dni Ministerstva vnútra SR (SK, annual) `e91fe09e`: 2025 (19 to 20 Sep 2025, Bratislava; 4 presences), 2026 (11 to 12 Sep 2026, Nitra; venue, website, 4 presences, 1 appearance; agenda published, 0 drone).
- Droner som trussel eller mulighet (NO, one_off) `a7601adc`: 2026 (8 Jan 2026, Trondheim; NTNU fagdag page; 3 appearances, 9 drone sessions, agenda checked).
- Droniada Future Forum (PL, annual) `ec4c8f8c`: 2024 only (24 May 2024, Warszawa; website, organiser; 4 appearances).
- Feuerwehrkongress speziell für Führungskräfte der Feuerwehren (DE, annual) `54b9280f`: 2026 only (21 Mar 2026, Lauf an der Pegnitz; flyer; 5 appearances).
- Forum Brandsäkerhet (SE, annual) `9fc84a55`: 2025 (26 to 27 Nov 2025, no page), 2026 (25 to 26 Nov 2026; website, 4 appearances, agenda published 0 drone).

## 1. Dnevi nacionalne varnosti (IVK Inštitut za varnostno kulturo with FVV UM, FDV UL and Slovensko združenje za varen svet), series `f743a17f` (annual)

A two-day national security conference in Ljubljana, run since 2016 ("1. DNV 2016" to "10. DNV 2026"; no 2020 edition in the organiser's archive list). Cadence set to annual from "Dnevi nacionalne varnosti že osmo leto potekajo" (URSIKS news `e3ec78f0`). The programmes are on varensvet.si (IVK).

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (8., new) | 12 to 13 Nov 2024 ("bodo 12. in 13. novembra 2024 potekali 8. Dnevi nacionalne varnosti") | Fakulteta za varnostne vede Univerze v Mariboru, Kotnikova ulica 8, Ljubljana | FVV event page `9cb3dfb5`, IVK programme report `fdb1639d`, gov.si `1a5a53ab`, `c945e750`, `e3ec78f0` |
| 2025 (9., in app) | 11 to 12 Nov 2025 (in app) | Avditorij Ministrstva za obrambo (in app) | IVK programme report `c4db6161` (new), FVV `4d9f65de`, gov.si `9512332c`, `a5d46026` |
| 2026 (10., new) | 4 to 5 Nov 2026 ("Dne 4. novembra 2026 ...", "so se nadaljevali 5. novembra 2026") | "Izobraževalnem centru URSIKS v Dobrunjah" (the page's own locative form; day 2 hosted by FDV UL) | IVK programme report `b97d5723`, gov.si `80e7bf9f`, `68c26283` |

- No 11th edition (2027) is announced on varensvet.si (home page `e8f1dbe4`, read 24 Nov 2026).
- The 2026 venue detail keeps the page's words ("Izobraževalnem centru URSIKS v Dobrunjah", the URSIKS training centre in Dobrunje), because the value must be written in the words.

Our accounts (written kept):
- 2024: presenters Ministry of Defence (SI) (minister Borut Sajovic, opening; Aljoša Selan, deputy director general of the Defence Policy Directorate, round table panellist; new contact), Ministry of the Interior (SI) (state secretary Helga Dobrin, opening; Maja Kumer, "podsekretarka v Sektorju za pritožbe", lecture; new contacts), Prison Administration of the Republic of Slovenia (Gašper Tramte, lecture on radicalisation detection; new contact; URSIKS: "se dvodnevnega dogodka aktivno udeležujemo"). 5 appearances.
- 2025: presenters Ministry of Defence (Sajovic), Ministry of the Interior (Tina Heferle), Prison Administration (Denis Perše, round table; Emanuel Banutai, "sekretar", lecture, new contact); delegation Slovenian Police (award to "policist Matej Pogačar iz Policijske postaje Ljubljana Šiška"). 1 new appearance (the others were in the app).
- 2026: presenters Ministry of Defence (state secretary Erik Kopač, opening; lieutenant colonel Urška Brodnik, Direktorat za obrambne zadeve, lecture "Vesolje in vesoljske zmogljivosti", new contact), Ministry of the Interior (state secretary Franc Kangler, opening), Prison Administration (Denis Perše, round table; the host venue is URSIKS's training centre); delegation Slovenian Police (award to Katrina Pogorevc, Policijska postaja Ljubljana Center). 4 appearances.
- **Ministry name:** in 2026 the ministry is "Ministrstvo za notranje zadeve in javno upravo" (interior and public administration). It was loaded on our Ministry of the Interior (SI) account, whose alias is "Ministrstvo za notranje zadeve". **For the owner:** add the new name as an alias if the account should follow it.
- The matcher caught only nominative forms (Ministrstvo za obrambo / notranje zadeve, Policija); the inflected names and URSIKS were confirmed by name with `account-lookup.mts`.
- Not loaded: Policijska akademija (Džemal Durić, Jona J. Vene, Matjaž Mravlja) and Generalštab Slovenske vojske / Slovenska vojska (Danijel Kovač): no account for either, and the pages do not tie them to an account we hold. Ministrstvo za pravosodje, Ministrstvo za zunanje in evropske zadeve, DARS, Agencija za okolje, Uprava za probacijo, PGD Markovci, the faculties, RTV Slovenija and the foreign central banks are not accounts we hold. Polkovnica Alenka Petek and mag. Ivo Holc (2026 round table) have no organisation on the page.
- No partner, priority partner or SSP account on any page (Next Sight, the 2024 critical infrastructure speaker, is not one of ours).

Agenda (sessions kept; checks set for 2024, 2025, 2026, all published):
- 2024: perimeter_critical_infrastructure "Zakaj so sistemi za varno komunikacijo v kritični infrastrukturi nujno potrebni" (13 Nov 2024, Zvonko Cvetko Damnjanović, CEO, Next Sight). 0 drone sessions.
- 2025: drones, counter_drone "Porast groženj z droni" (12 Nov 2025, SEKCIJA SPLOŠNA, Cleopatra Petcu, Romania); perimeter_critical_infrastructure "Kritična infrastruktura" (12 Nov 2025, Bernarda Tominc, FVV UM). 1 drone session.
- 2026: no session on the ten topics (police integrity, space capabilities, cyber security and AI, the financial sector's role in national security).

Competitors: none.

Loader results: 2 new editions (2024, 2026) with dates; 10 details; 11 presences; 6 new contacts, 10 appearances; 3 sessions, 3 speakers; 1 cadence; 3 agenda checks. 0 skips.

## 2. Dni Ministerstva vnútra SR (Ministerstvo vnútra SR), series `e91fe09e` (annual, started 2025)

A two-day public open day of the Slovak Ministry of the Interior: police, fire and rescue, mountain rescue and other units show their work, with awards and the national vehicle-extrication championship. It replaced the separate Police Day and other shows in 2025 ("namiesto niekoľkých samostatných podujatí uskutočnia 19. a 20. septembra 2025 v Bratislave centrálne Dni Ministerstva vnútra SR", `54c5d3e8`); 2026 is "druhý ročník" (`e084ff0a`). Cadence set to annual from those words. **No 2024 edition** (the series starts in 2025) and **no 2027 edition announced** yet.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2025 (1st, in app) | 19 to 20 Sep 2025 (in app) | Incheba Expo Bratislava (only in the page title; not loaded, the detail needs the words in the body) | press release `54c5d3e8` (website added), programme PDF `fe6170d6` (new) |
| 2026 (2nd, in app) | 11 to 12 Sep 2026 (in app) | Národné výstavisko / Výstavisko Agrokomplex, Nitra (in app) | minv.sk/?dnimvsr `e084ff0a` |

Our accounts: the 2025 and 2026 presences already in the app are the right ones (organiser Ministry of Interior of the Slovak Republic; presenters Police Force, Fire and Rescue Corps, Mountain Rescue Service). The matcher (`--all`) found no other candidate. Not accounts we hold: Letecký útvar MV SR, Úrad pre ochranu ústavných činiteľov a diplomatických misií, Kriminalistický a expertízny ústav PZ, Pohotovostný policajný útvar, Lynx Commando, Slovenský národný archív (units of the ministry or the police; not added as separate accounts). No partner, priority partner or SSP account (this is a public show with no exhibitor list).

Agenda (2025 check set: published, 0 drone sessions; 2026 check was already in the app): demonstrations, awards and concerts only. The 2025 press release lists "statické ukážky ... dronov" (a static display of drones) among the equipment shown; that is not a session.

- The 2026 appearance of minister Matúš Šutaj Eštok cites the C-UAS forum news (`1995fb42`, a different event in Častá-Papiernička), with the note "awarded the Slovak rescue team (Venezuela)". **For the owner:** the proof page does not show him at the Days; check or undo that row.

Competitors: none.

Loader results: 1 detail (2025 website); 1 cadence; 1 agenda check. 0 skips.

## 3. Droner som trussel eller mulighet (NTNU Samfunnssikkerhet fagdag, Trondheim), series `a7601adc` (**one-off**)

NTNU's strategic area for societal security (NTNU Samfunnssikkerhet) held a one-day "fagdag" on drones: "Arrangementet ble avholdt 8. januar 2026" (`0ca25f4d`). The series is named after this fagdag's theme. Searches (NTNU fagdag 2024, 2025, 2027) found no other NTNU Samfunnssikkerhet fagdag, so the series stays **one-off** with no invented editions and was **not renamed** (the organiser's page names only this one day). The cadence row was left as it was (one_off, not proven): no page says it is a single event.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2026 (in app) | 8 Jan 2026 (end date and organiser added) | NTNU, Trondheim (no building on the page) | NTNU fagdag page `0ca25f4d` |

Our accounts (written kept, presenters): Midt-Norge 110 Emergency Centre (Sverre Hogstad, "leder fag og utvikling i Trøndelag brann- og redningstjeneste, funksjon som basesjefspilot ved Midt-Norge 110-sentral"), Avinor (Nikola Tufekcic, "leder for ubemannet luftfart og Counter-UAS i Avinors Droneprogram"), Norwegian Defence Materiel Agency and Norwegian Armed Forces (Anders Bjørånesset Åsheim, "kategorileder droner, Forsvarsmateriell (FMA), og implementering av dronestrategi, Forsvaret"). The three speaker appearances and nine drone sessions were already in the app.

- Not loaded: Trøndelag brann- og redningstjeneste (no account in the app; **for the owner:** Hogstad's own employer is not an account we hold), Danish Defence (a "forsvaret" namesake), Forsvarets høgskole / Luftkrigsskolen (Lars Peder Haga; part of the Armed Forces, which is already present through Åsheim), Statnett, Forsvarsbygg (NKSB), Equinor, Norsk maritimt senter for KI (not accounts we hold). No partner, priority partner or SSP account.

Agenda: already checked in the app (published, 9 drone sessions). Nothing added.

Competitors: none named.

Loader results: 4 presences; 2 details (end date, organiser). 0 skips.

## 4. Droniada Future Forum (Łukasiewicz – Instytut Lotnictwa with Fundacja Instytut Mikromakro, Warszawa), series `ec4c8f8c` (annual)

A drone conference at the Łukasiewicz Institute of Aviation (ILOT), co-organised by the Fundacja Instytut Mikromakro, the organiser of the Droniada GZM competition; each forum closes that year's Droniada. "Droniada Future Forum odbywa się od 2024 roku" (organiser report `f05c5bb0`), so there are editions 2024, 2025, 2026. Cadence set to annual (basis: editions 2024 to 2026). **No 2027 forum is announced** (droniada.eu home `6a50ec85` announces only the Droniada Challenge 2027 rules presentation). Not the same series: Droniada GZM / Droniada Challenge (the competition, Katowice/GZM).

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | 24 May 2024 (in app) | Łukasiewicz – Instytut Lotnictwa, Warszawa | PISB announcement `31f8f21f`, Świat Dronów report `4007d8aa`, SAR online seminar `e99da825` |
| 2025 (new) | 25 to 26 Sep 2025 | "Łukasiewicz – ILOT w Warszawie" | organiser summary `7b6e795b` |
| 2026 (new) | 28 to 29 Oct 2026 | auditorium of the Łukasiewicz – Institute of Aviation in Warsaw | organiser report `f05c5bb0`, ILOT event page (Wayback copy of 12 Jun 2026) `add92cbd` |

- **For the owner:** the 2024 website detail in the app is https://droniada.eu/droniada-future-forum/ (`7b6e795b`), which now holds the **2025** summary. The same page is now the 2025 website; the 2024 detail was left as it is.
- The ILOT event pages (with the full agendas) return HTTP 404 to our fetch, so the 2025 and 2026 agendas come from the organiser's own droniada.eu summary and report pages.

Our accounts (written kept):
- 2024: presenters Police General Headquarters (Adrian Słowikowski, "koordynator krajowy do spraw bezzałogowych statków powietrznych w Policji, Główny Sztab Policji KGP"), State Fire Service Headquarters (Marcin Klecz, "ekspert ds. BSP w Komendzie Głównej Państwowej Straży Pożarnej") and Tatra Volunteer Mountain Rescue (Marcin Józefowicz, TOPR). Klecz and Józefowicz spoke at the online SAR seminar of 16 Apr 2024, which the page calls part of the Droniada Future Forum cycle ("w ramach Droniada Future Forum"); the app already had their appearances on the 2024 edition, so the presences follow them there.
- 2025 and 2026: no account we hold. ULC (Civil Aviation Authority), PAŻP (air navigation agency), Ministerstwo Cyfryzacji, MAP, NASK, AMW (Naval Academy), Metropolia GZM, Wojsko Polskie (płk Krzysztof Tarnowski), the European Defence Agency and Tramwaje Warszawskie are not accounts in the app (checked with `account-lookup.mts`). **For the owner:** ULC and PAŻP speak at every edition; they are regulators, not prospects, but could be added as accounts if wanted.
- Not loaded: "Droniq" (partner hit on "droniq.pl", Konrad Czarnecki's Polish site; the partner Droniq is the German DFS/Telekom company, a namesake). Morska Służba Poszukiwawczo-Ratownicza (no account). No priority partner or SSP account. The 2026 partner logos have no text on the saved page.

Agenda (sessions kept; checks set: 2024 published, 4 drone sessions; 2025 published, 5; 2026 published, 7):
- 2024: drones, public_safety_drones "Drony w akcjach poszukiwawczo-ratowniczych" (online seminar, 16 Apr 2024; speakers Klecz and Józefowicz linked to our accounts, Maciej Dziubich, Michał Staniewski of PAŻP); drones, public_safety_drones, security_drones "Co widać z 500 metrów?" (foresight for monitoring, inspection and protection and for emergency services); drones "Co widać z 10 000 metrów?" and "Co widać ze 120 m?" (24 May 2024).
- 2025: the five main themes in the organiser's summary: drones "Wpływ dyrektywy NIS2 na branżę dronową", "Bezpieczeństwo misji BSP w czasach cyfrowych", "Ochrona transmisji danych"; drones, perimeter_critical_infrastructure "Integracja systemów BSP z infrastrukturą"; drones, drone_autonomy "Nowoczesne technologie dronowe" (AI navigation). No dates or speakers per theme on the page.
- 2026: drones: Panel I "Kuzyni, nie bliźniacy – drony i kosmos", Panel II "Nowy wymiar przestrzeni powietrznej: od usług dronowych do monitoringu i bezpieczeństwa" (ULC, PAŻP, EMITEL, Polish Drone Alliance), Panel III "Kupić usługę czy zbudować załogę? Kompetencje dronowe dla samorządu, biznesu i wojska" (28 Oct); "Różne oblicza dronów" interviews (4 speakers), Samorządowy Sejmik Dronowy (2 sessions) and the education panel (29 Oct).

Competitors: none named (no Skydio, BRINC, Flock, Axon or DJI reseller on the saved pages).

Loader results: 2 new editions (2025, 2026) with dates; 10 details; 3 presences; 16 sessions, 8 speakers (2 linked to our accounts and people); 1 cadence; 3 agenda checks. 0 skips.

## 5. INFEUER (was "Feuerwehrkongress speziell für Führungskräfte der Feuerwehren"; Freiwillige Feuerwehr Lauf an der Pegnitz e.V.), series `54b9280f` (annual in the app, not proven)

**Renamed** to "INFEUER" with `rename_event_series` (`scripts/research/_tmp_g519_rename.mts`, same pattern as `rename-series-batch.mts`; log `load/ifk-rename-*.txt`). The organiser's site (`5c13a8f7`) says "INFEUER ist die Plattform für praxisnahe Weiterbildung ... in Feuerwehr und Gefahrenabwehr" and "Eindrücke von unserem ersten Feuerwehrkongress im März 2026"; the old name was the 2026 flyer's description of that first congress and stays as the alias. It is a German event (Bavaria), not Austrian.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2026 (1st, "Feuerwehrkongress", in app) | 21 Mar 2026 (in app) | Lauf an der Pegnitz (no venue on the flyer) | LFV Bayern flyer `7878e9c7`, infeuer.de `5c13a8f7` (website added) |
| 2027 (new, "Sondersymposium Personensuche") | 5 Mar 2027 ("Freitag, 5. März 2027 I Einlass ab 16 Uhr I Laufer Wenzelburg") | Laufer Wenzelburg | infeuer.de `5c13a8f7`, programme PDF `1e1f78cf` (Stand 17.11.2026) |

- **No 2024 or 2025 edition:** 2026 was the first ("unserem ersten Feuerwehrkongress").
- The 2027 event is a special symposium on missing-person searches, which the organiser calls an interim format: "nach dem erfolgreichen Auftakt mit dem Feuerwehrkongress 2026 setzt das Sondersymposium als Zwischenformat gezielt einen aktuellen fachlichen Schwerpunkt". It was loaded as the series' 2027 edition because it is the next INFEUER event. The cadence was not set: the pages do not say the congress is yearly. **For the owner:** decide whether the Sondersymposium should be its own series.
- Organiser detail not loaded: the 2026 flyer writes "**FREIWILLIGE FEUERWEHR** **LAUF AN DER PEGNITZ**" with markup between the words, and the 2027 PDF only the inflected "der Freiwilligen Feuerwehr Lauf an der Pegnitz e.V.". Not an account we hold.

Our accounts (2026, written kept, presenters): München Fire Department (Berufsfeuerwehr) (Sebastian Stahn, "BF München"), Nürnberg Fire Department (Berufsfeuerwehr) (Marc Gistrichovsky "BF/ILS Nürnberg", Thomas Schertel "BF Nürnberg"), Police Headquarters Mittelfranken (Arne Sommer, "Polizeipräsidium Mfr."). The five speaker appearances were already in the app. The matcher found nothing (the flyer abbreviates every name); all three were confirmed by name with `account-lookup.mts`.

- Not loaded: LFV Bayern (Jürgen Weiß), Deutscher Wetterdienst (Reik Schaab), Malteser Hilfsdienst Nürnberg (Tim Loose): not accounts we hold. The 2026 trade show ("Gewerbeausstellung mit innovativen Produkten") has no exhibitor list on any saved page. No partner, priority partner or SSP account. The 2027 programme names no speakers yet.

Agenda (session kept; checks set: 2026 not published, 2027 published with 1 drone session):
- 2027: drones, public_safety_drones "Einsatz spezieller Suchmittel und weiterer Fachdienste" (5 Mar 2027; expert talk with mountain rescue, water rescue, rescue dogs, the "Drohnengruppe" and the police helicopter squadron).
- 2026: the flyer gives the theme (major events between extreme weather and attack risk) and the speakers, no session titles.

Competitors: none.

Loader results: 1 rename; 1 new edition (2027) with date; 5 details; 3 presences; 1 session; 2 agenda checks. 0 skips.

## 6. Forum Brandsäkerhet (Brandskyddsföreningen, Stockholm), series `9fc84a55` (annual)

The Swedish Fire Protection Association's two-day conference for people responsible for fire safety in private and public organisations, at Quality Hotel Globe, Stockholm. Until 2023 it was called Brandskyddsledardagarna: "OBS! Denna konferens hette tidigare Brandskyddsledardagarna. Från 2024 ändras namnet till Forum Brandsäkerhet." (booking page, Wayback copy of 11 Nov 2024, `e664f6ca`). No Brandskyddsledardagarna series is in the app. Cadence set to annual (basis: editions 2024 to 2026). **No 2027 edition announced** yet.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 13 to 14 Nov 2024 ("Datum: 13–14 november 2024 (lunch till lunch)") | Quality Hotel Globe, Stockholm | booking page, Wayback copy of 11 Nov 2024 `e664f6ca` |
| 2025 (in app) | 26 to 27 Nov 2025 (now with its page) | Quality Hotel Globe, Arenaslingan 7, 121 77 Stockholm (added) | booking page, Wayback copy of 15 Oct 2025 `0401e881` |
| 2026 (in app) | 25 to 26 Nov 2026 | Quality Hotel Globe, Arenaslingan 7, 121 77 Stockholm (added) | programme `d0884a72`, booking page `3e8e2243` (new) |

- City set to Stockholm on all three editions (`set-edition-dates.mts`, the page's date words; the dates were unchanged).
- The 2024 and 2025 programme pages (forum-brandsakerhet-2024/-2025) are gone (HTTP 404) and have no Wayback copy; only the booking pages' programme excerpts were saved.
- Organiser detail not loaded: no saved page body says "Brandskyddsföreningen arrangerar"; the pages are on the association's own site.

Our accounts (written kept, presenters):
- 2024: Region Skåne (Marika Håkander, "Regional brandskyddsstrateg"; new contact, speaker appearance).
- 2025: none named on the saved page (programme in brief, no speakers).
- 2026: Brandkåren Attunda (Christian Lindström), Storstockholms brandförsvar (Anders From), Region Jönköpings län (Roland Strandberg), Region Skåne (Sanel Basic). The four speaker appearances were already in the app.
- Not loaded: "Martin" (a first name, namesake), Haverikommissionen, Boverket, Brandkonsulten AB, LF Dalarnas, Migrationsverket, Ragnsells, Boliden, Christina Haugsöen AB (not accounts we hold). No partner, priority partner or SSP account.

Agenda (checks set for 2024 and 2025: published, 0 drone sessions; 2026 already checked): fire alarm and sprinkler rules, fire investigations, building rules, batteries, systematic fire safety work. "AI i säkerhetsarbetet" (2025) has only its title on the page, so it was not tagged ai_video_analytics. No session on the ten topics.

Competitors: none.

Loader results: 1 new edition (2024) with dates; 5 details; 3 date-and-city rows; 5 presences; 1 new contact, 1 appearance; 1 cadence; 2 agenda checks. 0 skips.

## Priority partners checked by name (all six series)

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none on any saved page of this batch (the matcher checks every partner, priority first, and 3-letter names). A grep of every saved text for Skydio, BRINC, Flock, Axon, DJI, Autel and Parrot found nothing (the one "dji" hit was inside the Slovenian word "Osredji").

## Not proven (summary)

- Dnevi nacionalne varnosti: 2027 edition (not announced).
- Dni Ministerstva vnútra SR: 2025 venue (Incheba Expo Bratislava is only in the page title); 2027 edition.
- Droner som trussel eller mulighet: nothing further (one-off fagdag); venue building.
- Droniada Future Forum: full 2025 and 2026 agendas with speakers (ILOT pages HTTP 404); 2027 forum.
- INFEUER: organiser detail (markup or inflected form on the pages); 2026 exhibitors; cadence.
- Forum Brandsäkerhet: full 2024 and 2025 programmes (pages gone, no Wayback copy); 2025 speakers; 2027 edition.

## For the owner (summary)

- Add "Ministrstvo za notranje zadeve in javno upravo" as an alias of Ministry of the Interior (SI) if wanted.
- Dni MV SR 2026: the minister's attendee appearance cites a C-UAS forum page, not the Days.
- Droniada Future Forum 2024 website detail points at a page that now shows the 2025 summary.
- ULC and PAŻP (Poland) speak at every Droniada Future Forum; no account in the app.
- INFEUER 2027 Sondersymposium Personensuche: keep as the 2027 edition or make it its own series.
- Trøndelag brann- og redningstjeneste (Sverre Hogstad's employer) is not an account we hold.

## Progress log

- Batch started; app state read. Local Firecrawl search returned nothing; WebSearch and WebFetch used to find pages, all evidence saved through `save-web-picks.mts`.
- Dnevi nacionalne varnosti done.
- Dni Ministerstva vnútra SR done.
- Droner som trussel eller mulighet done.
- Droniada Future Forum done.
- INFEUER (renamed) done.
- Forum Brandsäkerhet done; batch complete, QUEUE marked done. App state after: `app-after.txt`.
