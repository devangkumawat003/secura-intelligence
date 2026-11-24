# Major events batch G5-22, 24 Nov 2026

Series (already in the app, list.md group 5): Samfunnssikkerhetskonferansen (NO), Skogsbrand (SE), SäkerhetsDagen (SE), Taktiskais pārspēks (LV), UAS Forum Sweden (SE), Viranomaispäivät (FI). Method: `G5-BRIEF.md` and `BRIEF.md`; local language first; matcher run with `--all`. Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders wrote quote-checked details, presences, sessions and agenda checks kept.

Files: `app-before.txt` and `app-before-pages.txt` (state before), `app-after.txt` (state after), pick lists `picks-*.tsv` and save logs `save-*.txt`, matcher output `match-*.txt|json`, page texts in `text/`, loader inputs and logs in `load/` (`g522-details`, `g522-dates`, `g522-events`, `g522-sessions`, `g522-agenda`, each with `-dry.txt` and `-write.txt`). Read-only helpers: `scripts/research/_tmp_g522_*.mts`.

Search: the self-hosted Firecrawl search was not used (empty results this session). Pages were found with WebSearch, the Wayback Machine index (CDX) and SearXNG (one query worked late in the session), and saved through `save-web-picks.mts` (local Firecrawl fetch, Wayback copies where the live page is gone or blocked).

Loader totals: 5 new editions (Samfunnssikkerhetskonferansen 2024 and 2026, SäkerhetsDagen 2024, Taktiskais pārspēks 2025, Viranomaispäivät 2025), 32 details, 4 date sets, 55 presences, 4 sessions with 5 speakers (4 linked to our account and an existing person), 9 agenda checks. 0 skips on write. Every new edition joined its own series (checked in `app-after.txt`); no new series, no rename.

## In the app before this batch (read 24 Nov 2026)

- Samfunnssikkerhetskonferansen `4adf9b9d`: 2025 only (7 Jan 2025, Stavanger; 5 appearances; no presences).
- Skogsbrand `debf81d2`: 2026 only (16 Apr 2026; 6 appearances). One appearance (Mikael Aspelin) cites the SäkerhetsDagen 2026 page `d1bf6cdf` as proof (see "For the owner").
- SäkerhetsDagen `680e53f1`: 2025, 2026, 2027 (dates; 4 appearances; 2027 agenda check).
- Taktiskais pārspēks `0d6f8f46`: 2026 only (6 Nov 2026, Rīga; 4 presences; agenda check).
- UAS Forum Sweden `06a88378`: 2025, 2026, 2027 (dates, Gränsö Slott venue for 2026, 5 appearances, 2027 agenda check).
- Viranomaispäivät `0f58bb9f`: 2026 (29 Oct 2026, Helsinki; 4 appearances; agenda check 0) and 2027 (30 Sep 2027, Espoo).

## 1. Samfunnssikkerhetskonferansen (NO; Universitetet i Stavanger), series `4adf9b9d`

Held at UiS every January since 2004, with Statsforvalteren i Rogaland, Sør-Vest politidistrikt, Forsvaret HV-08 and Stavanger universitetssjukehus ("Om konferansen", `03639d53`).

| Edition | Date | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 4 Jan 2024 | Tjodhallen, UiS (organiser, venue, website added) | programme PDF `8dae1a74`, event page (Wayback) `1f35dfb3` |
| 2025 (in app) | 7 Jan 2025 | Tjodhallen (venue, organiser added) | programme PDF `dfaa3244` |
| 2026 (new) | 8 Jan 2026 | Elise Ottesen-Jensens hus, UiS (organiser, venue, website added) | event page (Wayback, 15 Dec 2025) `03639d53`, programme PDF `184b14a8` |

- No 2027 edition announced on a page we could save (uis.no answers 403 to our fetch; the Wayback index has 2024 to 2026 only).
- Our accounts (written kept):
  - 2024: organisers County Governor of Rogaland, Stavanger Health Trust, Sør-Vest Police District, Norwegian Home Guard ("Forsvaret HV-08"); presenters Stavanger Municipality (beredskapssjef), Norwegian Directorate for Civil Protection (DSB, Elisabeth Aarsæther), County Governor of Vestland, Norwegian Armed Forces (panel), Sør-Vest Police District (politimester Hans Vik).
  - 2025: the same four organisers; presenters Civil Defence District Rogaland, National Criminal Investigation Service (Kripos, NC3), Stavanger Health Trust, County Governor of Rogaland (Bent Høie).
  - 2026: the same four organisers; presenters Norwegian Armed Forces (Forsvarsstaben), DSB (Elisabeth Longva), Stavanger Health Trust (SUS), County Governor of Rogaland (Bent Høie).
- Not loaded: Helse Vest, Utenriksdepartementet, Forsvarets høgskole, Hybrid CoE, NHO, IKM Gruppen, OpenHorizon (no accounts or not ours); "kommune" hit on Ås Municipality and "Forsvaret" on Danish Defence (namesakes); the 2026 Wayback page also carries older news teasers (Haugesund, JRCC, Viking Sky), not 2026 rows.
- Agenda: 2024, 2025 and 2026 published, 0 sessions on the ten topics (the 2025 AI talks are on crime fighting and health, not video analytics).
- **Same name, different event:** DSB runs its own national "Samfunnssikkerhetskonferansen" in Oslo (20 to 21 Nov 2023, The Hub, `9864de3c`; 9 Feb 2026, programme PDFs on dsb.no, which answered 502). Not loaded; for the owner (manual-sources.md).
- Competitors: none.

## 2. Skogsbrand (SE; Informationsbolaget), series `debf81d2`

**Is it recurring?** The app's 2026 edition is Informationsbolaget's webinar "Skogsbrand 2026", broadcast on 16 Apr 2026 ("ett webbinarium som sändes 16 april 2026", `d74529d9`; site skogsbrand2026.se `91ee934c`, programme `96a14c7b`). Informationsbolaget's past webinars page lists Skogsbrand 2020 and 2021; no 2024 or 2025 webinar and no 2027 webinar was found. So the series is an online webinar held in some years, not an annual conference; cadence left as is for the owner.

- Separately, "Skogsbrand 2024" was "den andra nationella skogsbrandskonferensen", at Frösön 20 to 21 Mar 2024, organised by Räddningstjänsten i Jämtland with MSB (SVT `f6889435`). Different organiser and format; not joined to this series (manual-sources.md).
- 2026 details added: organiser Informationsbolaget, website skogsbrand2026.se, start and end date.
- Our accounts (2026, presenters, kept): Swedish Civil Defence Agency (Jenny Sander), Luleå Rescue Service (page spelling "Räddninstjänsten Luleå"), Storstockholms brandförsvar (Mikael Aspelin), Halmstad Rescue Service (Tina Nordlund).
- Not loaded: "Räddningstjänsten Piteå" (our account is Piteå-Älvsbyn Rescue Service; the page does not say Piteå-Älvsbyn), "Räddningstjänsten Trøndelag" (Trøndelag has more than one fire service; not guessed), RISE, Hylte kommun (place of a fire, not present).
- Sessions (kept): "Nya lagar och regler kring drönare" and "Insats vid Järvafältet Juli 2025" (drones, public_safety_drones; Mikael Aspelin, Storstockholms brandförsvar). Agenda check: published, 2.
- Competitors: none.

## 3. SäkerhetsDagen (SE; Säkerhetsbranschen), series `680e53f1`

| Edition | Date | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 16 May 2024 | Münchenbryggeriet (venue added) | event page (Wayback) `19ab7618`, speaker news `f6a931cd`, `2d66338a`, `af4332f8`, `91cdd80e`, `94d9c145` |
| 2025 (in app) | 22 May 2025 | Münchenbryggeriet, Mälarsalen (venue, organiser added) | confetti page `478cdb4e`, news `212139dc` |
| 2026 (in app) | 21 May 2026 | Münchenbryggeriet (venue, organiser added) | confetti page `d1bf6cdf`, programme `856aacfd`, news `bec117b2`, `37a3c999` |
| 2027 (in app) | 20 Apr 2027 | Münchenbryggeriet, Mässhallen (venue, website, start date added) | confetti 2027 page `7ae0275b`, partner news `a286cf38` |

- Our accounts (written kept): 2025 presenters Swedish Security Service (Säpo chief Charlotte von Essen), Swedish Armed Forces (GD Mikael Granholm); 2026 presenters Swedish Police Authority (rikspolischef Petra Lundh), Storstockholms brandförsvar (Mikael Aspelin). 2024: no speaker from our accounts (Myndigheten för psykologiskt försvar, CVE, RISE, Totalförsvarsstiftelsen, Försvarshögskolan are not accounts).
- Not loaded: Securitas Technology (2026 "utställande partners" and 2025 panel; the Swedish company is not one of our accounts; Securitas AB and the US and BE Securitas Technology companies are different companies); Mikael Frisell (MCF GD) was announced in Feb 2026 (`bec117b2`) but is not on the final programme; Valmyndigheten, Ekobrottsmyndigheten, Truesec, 7 Security, OneMore Secure, Scania, SRI, Recway, PAAM Systems, Seriline, Verifiera (no accounts or not ours).
- Sessions (kept): 2026 "Drönare i insatser – vad krävs för att maximera effekten av samspelet mellan människa och teknik?" (drones, public_safety_drones; Mikael Aspelin and Göran Svensson, Storstockholms brandförsvar). Agenda checks: 2025 published 0, 2026 published 1; 2024 programme not saved (no check set); 2027 check unchanged.
- Competitors: none.

## 4. Taktiskais pārspēks (LV; Valsts policija), series `0d6f8f46`

The State Police drone competition. The 2026 page calls it "nu jau otrās Valsts policijas organizētās ... dronu sacensības “Taktiskais pārspēks”" (`39a7d1a0`), so the first one is the 2025 competition.

- 2025 (new): 9 Oct 2025, Biķernieki Complex Sports Base, Rīga; the second day of the State Police international conference on new technologies (State Police page `abd02e2d`: "October 9, the first drone competition organised by the State Police"; the year from LSM `7fac7d41`, published 9 Oct 2025, and the State Police 2025 review `a50347c8`). Venue and organiser added. The 2025 pages do not use the name "Taktiskais pārspēks".
- 2026 (in app): organiser detail added ("Valsts policijas organizētās").
- Our accounts (2025, kept): organiser State Police; delegations State Fire and Rescue Service, State Border Guard (winner). The National Guard team has no account. LSM says seven teams, the State Police page eight.
- No 2024 edition (the competition started in 2025); no 2027 edition announced.
- Agenda: 2025 not published (a competition, six tasks). The conference on 8 Oct 2025 (drone deployment, C-UAS talks; 11 foreign experts) is a separate event, not in the app.
- Competitors: none. Drone House (2026 infrastructure partner) is not ours.

## 5. UAS Forum Sweden (SE; Västervik Drone Science Park), series `06a88378`

Founded 2015 by Urban Wahlberg; run by Västervik Drone Science Park (VDSP) since 2025 and moved from autumn to spring (Wayback home pages `115b68fa`, `47bd122e`; about page `016f5f8c`).

- **No 2024 edition:** the 2023 forum was 5 to 6 Sep 2023; the Aug 2024 home page says "2024 ”drar vi av plåstret” för att fullt ut satsa på 2025". A "2024" speaker page (`bd3c5fd7`) exists but gives no date or place; no edition added.
- 2025 (in app, 20 to 21 May 2025): venue Gränsö Slott and organiser Västervik Drone Science Park added (`47bd122e`). 2026 (in app, 6 to 7 May 2026): organiser "Västervik Drone Science Park AB" added (`488f630e`). 2027 (in app): unchanged.
- Our accounts (written kept): 2025 presenters Swedish Police Authority (Åsa Evrensel, C-UAS, NOA), Swedish Defence Materiel Administration (FMV, Johan Pakarinen); 2026 presenters Swedish Armed Forces (Magnus Frykvall), Swedish Civil Defence Agency (Åke Holmgren), Swedish Defence Materiel Administration (Johan Gullman-Strand), Västervik Municipality (Harald Hjalmarson).
- Not loaded: FOI, LEAD, Dufour Aerospace, Oscilion and Scandinavian Astor Group (C-UAS vendor, 2025 partner), SAAB Barracuda, Agtech Sweden, NCC, Försvarshögskolan, Försvarsdepartementet and the minister (no Swedish ministry account), NATO SHAPE, Ukrainian embassy, WARA PS; **Rapid Säkerhet AB** (2026 speaker Mats B. Adman, private security and alarm monitoring) is not one of our 159 SSP accounts.
- Sessions (kept): 2025 "Polismyndighetens arbete med C-UAS. Behov och utmaningar på området." (counter_drone, public_safety_drones; Åsa Evrensel, Polismyndigheten). The programme pages list speakers with talk descriptions but no session titles or times, so other talks (FOI and Oscilion C-UAS, FMV UAS, Fedorchak drone warfare, NCC drone operations) are not loaded as sessions. Agenda checks: 2025 published 1 (note says the whole forum is on drones); 2026 not set (no titled sessions; a 0 would be false); 2027 unchanged.
- Competitors: none named (no Skydio, BRINC, Flock, Axon or DJI reseller).

## 6. Viranomaispäivät (FI; Professio), series `0f58bb9f`

| Edition | Date | Venue | Pages |
| --- | --- | --- | --- |
| 2025 (new) | 30 Sep 2025, Helsinki | Clarion Hotel Helsinki Jätkäsaari (hybrid; venue, dates, website added) | Professio page (Wayback, 13 Sep 2025) `43e25bd5`, Jan 2025 copy `7e46a253` |
| 2026 (in app) | 29 Oct 2026, Helsinki | Kulttuurikasarmi is on the page, but the page now also says "2027 ohjelma julkaistaan pian", so no venue was set | professio.fi `98c650c4` / `196e5bb4` |

- 2024: a search result "Viranomaispäivät 2024 - Medidyne.fi" suggests an edition, but no organiser page was found (manual-sources.md); no edition added.
- Our accounts (written kept):
  - 2025 presenters: Ministry of the Interior (FI) (minister Mari Rantanen), National Bureau of Investigation (KRP), Pohjois-Pohjanmaan hyvinvointialue, Finnish Border Guard, National Police Board, Finnish Customs, Finnish Lifeboat Institution, Vantaan ja Keravan hyvinvointialue, Helsinki City Rescue Department.
  - 2026 presenters: Päijät-Häme Rescue Department (pelastusjohtaja Mira Leinonen), Finnish Customs, Criminal Sanctions Agency, FinnHEMS (FinnHEMS60).
- Not loaded: Suojelupoliisi, Traficom, Maahanmuuttovirasto, STM, Etelä-Suomen aluehallintovirasto, Lupa- ja valvontavirasto (no accounts); National Defence University speaker (Tuomo Kuosa) not put on Finnish Defence Forces; "Pohjanmaan hyvinvointialue" (namesake hit); Kauko Oy (2025 exhibitor, `0e516be6`), Diktamen, Esri Finland (vendors, not ours).
- Agenda: 2025 published, 0 drone sessions; 2026 check unchanged (0).
- Competitors: none.

## Priority partners checked by name (all six series)

Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none at any of these events (Genetec only in securityworldmarket.com side-bar news). No partner or SSP account is present at any edition. No Skydio, BRINC, Flock Safety, Axon or DJI stand on any saved page.

## For the owner

- Skogsbrand 2026: the existing appearance of Mikael Aspelin cites the SäkerhetsDagen 2026 page (`d1bf6cdf`) as proof, a different event. The Skogsbrand programme (`96a14c7b`) names him too, so the row is true; not changed (no direct table edits).
- Viranomaispäivät 2026: the edition's website is the Esri Finland events page, which now shows a different Esri event; the organiser is Professio.
- Two same-name events not loaded: DSB's Samfunnssikkerhetskonferansen (Oslo) and the national forest fire conference Skogsbrand 2024 (Räddningstjänsten Jämtland and MSB).
- Rapid Säkerhet AB (UAS Forum Sweden 2026 speaker) may be an SSP candidate.

## Not proven (summary; details in `docs/research/partners/manual-sources.md`)

- Samfunnssikkerhetskonferansen 2027; DSB's same-name conference.
- Skogsbrand 2024 and 2025 (Informationsbolaget), 2027.
- SäkerhetsDagen 2024 programme.
- UAS Forum Sweden 2024 (no forum held, by the organiser's words); exhibitor and partner lists (logos).
- Viranomaispäivät 2024.
