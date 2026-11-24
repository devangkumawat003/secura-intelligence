# Major events batch G5-10, 23 Nov 2026

Series (already in the app, list.md group 5a): RIKSKONFERENSEN (SE), Österreichische Städtetag (AT), Bari SecurCity (IT), Beredskabskonferencen (DK), Black Sea Defense and Aerospace (RO), Dronedge (CZ). Method: `G5-BRIEF.md` and `BRIEF.md`; matcher run with `--all` (every account, any tier). Every row below is from a page saved in the app; page ids are the first 8 characters. The loaders wrote quote-checked presences, appearances and sessions as kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`. App state before the batch: `app-before.txt` and `app-before-pages.txt`.

## 1. RIKSKONFERENSEN (Folk och Försvar), series `290e5fa1` (annual, January, Sälen)

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 7 to 9 Jan 2024 | Sälen, Högfjällshotellet | editions list (pasted text of the organiser's page) `7b3ace46`, programme PDF `ca3eea89` |
| 2025 (new) | 12 to 14 Jan 2025 | Sälen, Högfjällshotellet | `7b3ace46`, programme PDF `7d8b25b1` (found through the Wayback index of folkochforsvar.se uploads) |
| 2026 (in app) | 11 to 13 Jan 2026 | city Sälen and venue added | `7b3ace46`, programme PDF `ff26fb78` |
| 2027 (in app) | 10 to 12 Jan 2027 | city Sälen and venue added | `1d3b7956` |

- Venue from "arrangeras sedan 1993 på Högfjällshotellet i Sälen" (`1d3b7956`); organiser Folk och Försvar on every edition.
- No exhibitors or sponsors: "Det finns inte möjlighet att ställa ut material under Rikskonferensen" and "finansieras helt av deltagaravgifter" (`82f028be`).

Our accounts (presenters, written kept):
- 2024: Swedish Security Service, Swedish Armed Forces, Swedish Civil Defence Agency (as MSB), Luleå Municipality, Region Jämtland Härjedalen, Swedish Police Authority, Swedish Coast Guard.
- 2025: Swedish Armed Forces, Swedish Civil Defence Agency (as MSB), Region Uppsala, Swedish Police Authority, Swedish Security Service.
- 2026: Helsingborg Municipality, Region Värmland, Swedish Armed Forces, Swedish Civil Defence Agency, Swedish Defence Materiel Administration, Swedish Police Authority, Swedish Security Service.
- **For the owner:** MSB (Myndigheten för samhällsskydd och beredskap) became Myndigheten för civilt försvar on 1 Jan 2026. The 2024 and 2025 rows quote "MSB" and sit on the Swedish Civil Defence Agency account (mcf.se). Undo them if the two should be kept apart.
- People: 20 speaker appearances. New contacts: Micael Bydén, Camilla Asp, Anna Lindh Wikblad, Sara Lewerentz, Claes Ivgren, Johan von Knorring, Michael Claesson. **Duplicate for the owner:** two contacts exist for Ewa Skoog Haslum / Ewa Skoog-Haslum; this batch linked the unhyphenated one.
- Not loaded: FOI, Försvarshögskolan, Socialstyrelsen, Tillväxtverket, Trafikverket, MPF, FRA (we hold no account for them). "Martin" (SK) and the Norwegian and Danish "Forsvaret" hits are namesakes. Luay Mohageb is a former police investigator.

Agenda (checks set for 2024, 2025, 2026):
- 2024: perimeter_critical_infrastructure "Att säkra samhällets livsnerv – hot mot infrastruktur" (Block 5, 8 Jan). The PDF layout does not tie panellists to the session, so no speakers were loaded.
- 2025 and 2026: 0 sessions on the ten topics.

Competitors: none. Loader results: 2 new editions; 10 details; 4 dates and cities; 19 presences; 7 new contacts; 20 appearances; 1 session; 3 agenda checks. 0 skips on write.

## 2. Österreichische Städtetag (Österreichischer Städtebund), series `d634d23a` (annual, moves city)

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (new, 73rd) | 5 to 7 Jun 2024 | Wiener Neustadt, ARENA NOVA | archive `6af890fa`, programme `2dc4da1c` and full 3-day text `841c4070` |
| 2025 (in app, 74th) | 21 to 23 May 2025 | Eisenstadt, Kultur Kongress Zentrum Eisenstadt (venue added) | programme `636905ab` / `ec17dc12` |
| 2026 (in app, 75th) | 10 to 12 Jun 2026 | Leoben, Montanuniversität Leoben (venue and website added) | programme `9f7e2a7e` / `a3354d77`, archive `f7f5b62f` |
| 2027 (in app, 76th) | 19 to 21 May 2027 | Salzburg | not changed |

- The 2024 edition first took the series city (Eisenstadt); I corrected it to Wiener Neustadt with set-edition-dates.
- **For the owner:** for 2027 the exhibition site says both "19. – 21. Mai 2027" and "19. bis 20. Mai 2027" (`4d1978b1`). I left the app's 19 to 21 May as it is.
- Exhibitors (Fachausstellung): the thank-you logo PDFs for 2024, 2025 and 2026 and the exhibition site show logos only. **Not proven.**

Our accounts (presenters, written kept; mayors and officials from the opening, the talk rounds and the working groups):
- 2024: City of Wiener Neustadt, City of St. Pölten, State of Lower Austria, City of Innsbruck, City of Graz, City of Wels.
- 2025: City of Waidhofen an der Ybbs, City of Schwechat, City of Klagenfurt am Wörthersee, City of Villach, City of Linz, City of Graz, State of Carinthia, State of Burgenland. City of Eisenstadt (organiser) was already in the app.
- 2026: City of Leoben, State of Styria, Federal Ministry of the Interior (AT), City of Innsbruck, City of Salzburg, City of Leonding, State of Carinthia.
- People: 18 new contacts with speaker or panellist appearances. The City of Wels row quotes "Daniela Richter Leiterin Direktion" (the next line on the page is "Wels").
- The matcher does not hit bare Austrian city names. I matched the "City of X" accounts by name against the saved texts and checked each one by hand.
- Not loaded: Andrea Kaufmann (Dornbirn, "Bgm.in a.D.", a former mayor), the invitation to the 2027 Salzburg edition, ASTRID (a person's first name, not the partner), "Martin" (SK).

Agenda (checks set for 2024 and 2025; the 2026 check was already in the app): 0 sessions on the ten topics. The working groups cover procurement, housing, climate, energy, finance, freedom of information and digital violence.

Competitors: none. Loader results: 1 new edition; 7 details; 1 city fix; 21 presences; 18 new contacts; 18 appearances; 2 agenda checks. 0 skips.

## 3. Bari SecurCity (Gruppo Maggioli), series `83cb3baf` (annual, November, Nicolaus Hotel)

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new, 11th) | 12 to 13 Nov 2024 | Nicolaus Hotel | Wayback copy of the home page (12 Jan 2025) `005f10cb`, programme PDF `56474aa3` |
| 2025 (new, 12th) | 18 to 19 Nov 2025 | Nicolaus Hotel | Wayback copy (18 Nov 2025) `a4ae6d5e`, programme PDF `7b263f0d` |
| 2026 (in app, 13th) | 17 to 18 Nov 2026 | venue and organiser Gruppo Maggioli added | `ac8e63a0`, `16b85e05`, `71936107` |

- Exhibitors: the floor plans (Piantina 2024, 2025) show stand numbers only, and the exhibitor page has no names (live page and Wayback copies). **Not proven.**
- 2027: not announced.

Our accounts (presenters, written kept):
- 2024: Bari (Michele Palumbo, Comandante Corpo PM Bari), Rome (Giuseppe Napolitano), Brindisi (Antonio Orefice), Metropolitan City of Naples (Gaetano Alborino).
- 2025: Bari, Metropolitan City of Naples, Matera (Paolo Milillo), Rome, Ravenna (Andrea Giacomini, holder of the 2024 Alvaro Pollice prize).
- 2026: presenters Bari, Rome, Brindisi, Lecce, Foggia, Financial Guard (Andrea Girella, Scuola GdF Orvieto). The Bari sponsor row was already in the app.
- People: 11 appearances; 1 new contact (Massimiliano Mineccia, PL Bari); the others linked to existing contacts.
- Not loaded: "Civil Protection" (SM), a namesake. The Apulia Region patronage was only "Richiesto" (requested) in 2024. Monopoli, Sulmona, Grumo Appula and Molfetta are not accounts we hold.

Agenda (checks set for 2024, 2025 and 2026): 0 sessions. The 2025 session "I sistemi di Videosorveglianza urbana e le novità del D.L. 8 agosto 2025 n. 116" (ANCI) has no AI or analytics words, so it was not loaded as ai_video_analytics.

Competitors: none. Loader results: 2 new editions; 8 details; 15 presences; 1 new contact; 11 appearances; 3 agenda checks. 0 skips.

## 4. Beredskabskonferencen (Danske Beredskaber; called "Årsmødet" until January 2026), series `491c701d`

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2024 (in app) | 10 to 11 Sep 2024 | Aalborg (harbour, with the World Firefighters Games) | programme `b7feb44c`, `4c168f54`, `2ceaac5f` |
| 2025 (new) | 3 to 4 Jun 2025 | Odense, Odense Congress Center | `0e3e5e87`, programme titles `2de36bd6` |
| 2026 (in app) | 16 to 17 Sep 2026 | venue added | `80396ed0`, session recaps |
| 2027 (in app) | 9 to 10 Jun 2027 | Odense Congress Center | not changed |

- The organiser's English page also lists 7 to 8 June 2028. I did not add it, because 2027 is the next edition.
- Exhibitor lists ("mere end 80 messestande" in 2026, "Rekordmange udstillere" in 2025) are not published on danskeberedskaber.dk or on the conferencemanager.dk booking pages. **Not proven.**

Our accounts (written kept):
- 2024: presenter Ministry of Civil Protection and Emergency Management (the new minister's gala speech). Delegation rows for Danish Emergency Management Agency and Danish National Police, from "både Beredskabsstyrelsen, Falck, Beredskabsforbundet, Rigspolitiet … en aktiv del af Årsmødet, både som udstillere, oplægsholdere og med mange deltagere" (the page does not say which role each one had). North Jutland Emergency Services and Greater Copenhagen Fire Department were already in the app.
- 2025: presenters Ministry of Civil Protection and Emergency Management, Danish Emergency Management Agency (Christine Engel Christensen), Middelfart Municipality (Johannes Lundsfryd Jensen), Greater Copenhagen Fire Department (Jakob Vedsted Andersen), Beredskab Øst (Rasmus Storgaard, car park fire talk).
- 2026: presenters Danish Emergency Management Agency, East Jutland Fire Service, Frederiksborg Fire & Rescue, Vejle Municipality, Copenhagen Municipality, Aarhus Municipality (Lone Kibsgaard), Bornholm Regional Municipality (Louise Lyng Bojesen), the Ministry (minister Lisbeth Bech-Nielsen), Beredskab Øst, Berlin Fire Department (DE, Per Kleist) and Drammensregionens Brannvesen IKS (NO, Inge Harald Wergeland; the page says "Drammensregionens Brannvesen", which the matcher missed).
- People: 9 appearances; 3 new contacts (Johannes Lundsfryd Jensen, Lone Kibsgaard, Inge Harald Wergeland). I left out Torsten Schack Pedersen as a contact: he is no longer the minister, and the loader would have given him a current job.
- Not loaded: Falck (we hold no account), Port of Aalborg and Port of Skagen (a venue and a talk subject), Aalborg Municipality (co-organiser of the World Firefighters Games, not of the conference), Jose Miguel Basset (fire chief in Valencia city; we hold no account for the city fire service), the Norwegian and Danish "Forsvaret" and Ås and Stod hits (namesakes).

Agenda (checks set for 2024 and 2025; 2026 unchanged): 0 sessions loaded on the ten topics. **For the owner:** in 2024 the Børsen fire talk showed drone footage (recap `414f5eeb`), and the hybrid-war talk discussed drone spying (recap `c535f4fa`). Neither talk is about drones in its title or description, and the recaps do not carry the session titles, so neither is counted.

Competitors: none named. Loader results: 1 new edition; 3 details; 1 date; 19 presences; 3 new contacts; 9 appearances; 2 agenda checks. 0 skips.

## 5. Black Sea Defense and Aerospace (BSDA, TNT Productions), series `19808deb` (biennial)

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new) | 22 to 24 May 2024 | ROMAERO S.A. (Băneasa) | Wayback home page (19 Apr 2024) `f183009c`, Wayback exhibitor list (15 Jun 2024) `aff48165` |
| 2026 (in app) | 12 to 15 May 2026 | venue ROMEXPO Exhibition Centre added | `0200523a`, exhibitor list `a1892df7` |

- "takes place every two years" (`0200523a`); the next edition (2028) has no date on the organiser's site.
- 2024 exhibitors (written kept): Ministry of National Defence (RO), Ministry of Internal Affairs (RO), General Inspectorate for Emergency Situations, General Inspectorate of Romanian Police and General Inspectorate of the Romanian Gendarmerie (the MAI stand C660; the MoND stand B219).
- 2026: the matcher with `--all` found no new account beyond the 7 rows already in the app (6 Romanian and Moldovan agencies plus the priority partner Genetec, B1529).
- Not loaded: Axis, Hanwha, Honeywell and Senstar (vendor accounts, not targets), the MoND Military Police (we hold no Romanian account for it), DroneShield, and Axon Cable (not Axon). The 2024 catalogue (12.5 MB PDF, not saved) thanks the National Administration of Penitentiaries as a partner; it is not on the exhibitor list, so it was not loaded.

Agenda (checks set): 2024 and 2026 not published. The organiser lists only the themes of its two November 2024 conferences (Cyber and Homeland Security) and gives the agenda on request.

Competitors: none of Skydio, BRINC, Flock or Axon. The 2024 catalogue names a distributor of Parrot ("Dynitech, Parrot a.s.o."), and Elistair (tethered drones) exhibited in 2024. Loader results: 1 new edition; 2 venues; 1 date; 5 presences; 2 agenda checks. 0 skips on write.

## 6. Dronedge (Aliance pro bezpilotní letecký průmysl, UAVA), series `42b8c216` (annual, Prague)

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 (new, 9th) | 11 Sep 2024 | kino Dlabačov, Praha 6 (organiser added) | invitation `295a68f0`, recap with the presentation list `5053c463` |
| 2025 (in app, 10th) | 1 to 2 Oct 2025 | Fantova budova | programme `34d0da76` (Zeměměřič; the organiser's PDF is image-only), recap `82fcf05c` |
| 2026 (in app, 11th) | 7 to 8 Oct 2026 | venue Fantova budova added | `ebdfac9e` |

- The 2024 programme page (uava.cz/konference, Sep 2024) is not archived; the recap lists the presentations by organisation only.
- 2027: not announced.

Our accounts (written kept): 2024 presenter Ministry of Defence (CZ) ("13 ARMY ČR", following the 2025 Armáda ČR row) and delegation Prague Airport; 2025 sponsor Prague Airport ("hlavním partnerům … Prague Airport – Letiště Praha"); 2026 presenter Ministry of Defence (CZ) (MO ČR, brig. gen. Petr Šnajdárek). The other 2025 and 2026 rows were already in the app: Moravské Budějovice, Prague Airport, Fire Rescue Service, Plzeň, Ústí nad Labem, and the partner Coptrz.

Agenda: 9 track blocks added as sessions, and checks set (2025 published with 6 drone sessions; 2026 updated from 3 to 6). Each block's topics come from its words:
- 2025: Regulace, státní správa (drones, public_safety_drones: "Hasičský záchranný sbor – využití dronů v HZS"); Senzory, SW, inkubace (drones); Věda a výzkum (drones, drone_autonomy); Aplikace dronů v praxi & bezpečnost, defence (drones, counter_drone, security_drones: "Retia – detekce dronů"); Testovací prostory pro drony v ČR (drones); Technologie & inovace (drones, perimeter_critical_infrastructure: "Telink – ochrana kritické infrastruktury").
- 2026: Testování, polygony; Využití, usecases; Technologie & inovace (drones).
- No speakers: the agenda names organisations only.
- 2024: no agenda check (no programme page).

Competitors: 2025 Pramacom, "Skydio, Parrot a Lockheed Martin drony" (Skydio reseller), and Pramacom was also a 2025 main partner. Loader results: 1 new edition; 5 details; 4 presences; 9 sessions; 2 agenda checks. 0 skips.

## Priority partners checked by name (all six series)

Of Genetec, Milestone Systems, Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems and Fusion Integrated Solutions, only Genetec appears (BSDA 2026, already in the app). No SSP account appears on any saved page of this batch.

## Not proven (summary)

- RIKSKONFERENSEN: no exhibition by design; the 2024 panel speakers are not tied to sessions in the PDF.
- Städtetag: exhibitors and sponsors (logos only); the 2027 end date conflicts between two of the organiser's pages.
- Bari SecurCity: exhibitors (stand numbers only); 2027 not announced.
- Beredskabskonferencen: exhibitor lists for every year; the 2024 roles of the delegation rows.
- BSDA: programmes; 2028 dates; the National Administration of Penitentiaries partner row (in the catalogue only).
- Dronedge: the 2024 programme and 2027 date; speakers by name for 2025.

## Helper scripts (read-only)

`scripts/research/_tmp_g510_*.mts` (series, editions, accounts, people, matcher checks); none writes to the database.

## Progress log

- Batch started; app state read.
- RIKSKONFERENSEN, Österreichische Städtetag, Bari SecurCity, Beredskabskonferencen, Black Sea Defense and Aerospace and Dronedge done; QUEUE marked done.
