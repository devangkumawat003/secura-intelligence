# Event size research, batch 2 (19 Nov 2026)

Batch: 183 series, 228 editions (`batch-2.json`). Stopped early when the owner moved priority to the top 100 events.

Files:
- `batch-2-figures.json`: 153 figures for 51 series. Dry run: 153 of 153 pass, 0 skipped.
- `batch-2-details.json`: 303 details. Dry run: 303 of 303 pass, 0 skipped, 3 organisers linked to an account. 150 website rows cover 121 of 183 series. There are also 54 venue, 30 organiser, 39 start_date and 30 end_date rows. 13 rows use `event` (2026 or 2027 editions not in the batch).
- Raw output: `batch-2-search-1..12.txt`, `batch-2-picks-<round>-<cc>.tsv`, `batch-2-save-<round>-<cc>.txt`.

## Found

51 series have at least one figure. The ten largest by attendees:

| Event | Attendees | Basis |
| --- | --- | --- |
| INTERSCHUTZ 2026 | about 140,000 | reported (organiser after-show report) |
| congrès national des sapeurs-pompiers 2025 | 80,000 | expected (organiser in Ouest-France); 2024: more than 63,000 reported |
| Salon des maires 2025 | 65,672 | reported (Ministère de l'Intérieur) |
| Almedalen 2025 | up to 40,000 unique visitors | reported (Region Gotland) |
| SAHA Expo 2026 | more than 30,000 | expected (TRT Afrika); 1,700+ exhibitors |
| ISC West 2026 | more than 29,000 | reported (SIA); 2024 and 2025: more than 19,000 |
| ISAF International 2025 | more than 25,000 | reported (a&s Adria), filed as `event` 2025 |
| Milipol Qatar 2026 | more than 16,000 | reported (official press release); 2024: 14,500 |
| RETTER Messe 2025 | 15,500 | reported (organiser) |
| Future Forces Forum 2026 | more than 12,500 | reported (organiser) |

Also found: HUSUM WIND 2025, Perimeter Protection 2025, Tecnosec 2025, SEDEXPO 2025, Commercial UAV Expo 2024 and 2026, Adria Security Summit 2024, 2025 and 2026, POLSECURE 2026, BALTEXPO 2025, Bulgarian Security Summit 2026, International Drone Show 2023 to 2026, MASS 2026, AIRMED 2026, DronTech Asia 2026, Carpathian Drone Summit 2026, Kongres Obrony Cywilnej 2025 and 2026, DroneVation & Defence 2025 and 2026, Infopol Xpo 2026 and 2028, EMS Europe Congress 2025, CEU 2025, Roma Drone Conference 2024, MACE 2025, ICAR 2025 and others.

## Dates (owner priority, late in the run)

- I added 2026 and 2027 dates where a saved page states them in a form the loader can read.
- Some 2027 editions were announced and are filed as `event` rows: SEDEXPO, Turvallisuus Expo, Combined Naval Event and Congresul Primarilor. Salon des maires 2026 and DRONETECX 2026 are `event` rows too.
- The loader's date reader (`events/rules/details.ts` `datesIn`) cannot read some forms that pages do write, so I dropped those rows:
  - "3 et 4 mars 2027"
  - "9. in 10. januarja 2026"
  - "21. 5. 2026"
  - Greek "5 – 7 Νοεμβρίου 2026"
  - Latvian "2026. gada 5. novembrī"
  - Estonian "5.-6. märtsil"
  - dates with no year ("29 i 30 września br.", "17.–18. apríl", "30.6. – 2.7.")
- I also dropped words that were only an article's publish date ("Objavljeno: 8.5.2026.", "18.03.2026." and others).
- About 65 dated 2026 editions still have no date row (list in this session's `autodates.log`). Examples: ISC West 2026, Commercial UAV Expo 2026, Červený kohout 2026, Adria 2026 and Dani kriznog upravljanja 2026.

## Websites still missing (62 series)

- Single-day agency seminars, project kick-offs or vendor days with no page of their own: DJI MAVIC 4 PRO Product Launch, the four Milestone Xperience/Technology Days, DJI Dock 2 Demo Day, Xperience Day GeoAerospace x FlytBase, Lund workshop, Celmlauzis, MD-ALERT and FIPRO launch conferences, INEREP kick-off, Strategic Forecasting for the Western Balkans, EMPACT THB, and others.
- Where only third-party news was saved, I did not use it as the website: Konferencija o klizištima, Mostar Security Forum, Smart City Impact, the Albanian events, Carpathian Drone Summit (police and border guard reports), KOC, Rizici povezani s ratom, Nacionalna konferencija ETS, Ibn Firnas Summit, MACE, CEU and congrès national des sapeurs-pompiers.
- Security Exhibition & Conference (Sydney), Trygg & Säker and NL Drone Dag: the saved official pages do not write the event name in their body text (title only).
- Search round 12 (Milestone, Piirideta Piirihaldus, sapeurs-pompiers, UKERRO, CEU 2026, MACE 2026, Ibn Firnas, KOC 2026, RE+, SEC Sydney, Mostar, Vilnius kyla) ran, but I did not save or read its results before the stop.

## Not found (sizes)

132 series have no figure. Most are single-day seminars, agency conferences or workshops that publish no numbers. I searched each named mid-size event once or twice. The organiser publishes no total, or only an aggregator does, for: Critical Communications World 2025, European Police Congress 2026, Security Exhibition & Conference 2025/2026, Dronevision, Wiener Sicherheitsfest, EU MODEX Denmark 2026, Turvallisuus 2025, KEDE 2025/2026, Skopje Air Fair, DroneTECX, eRIC 2026, NL Drone Dag, LocalDrone, Fuerteventura Drone Summit, Trygg & Säker, Totalförsvarskonferens, Drone International Expo Sweden, Fireco, Jarná ITAPA, Total Security, InfoSecurity24 Day, ПожТех 2025, RE+, Combined Naval Event 2024 and Highways 2025.

## Left out

- The aggregators' numbers were all left out: expocaptive, visitorslist, exposale, aktual.be, vendelux, defenseadvancement, rocketsdr, expointurkey, messen.de, purpleexhibits, backdropsource, expofinder, the Wikipedia figures and the unmannedsystemstechnology "previous edition" lines.
- Pearls in Policing 2025: the report counts countries (17) but gives no attendee total.
- Future Forces Forum: "more than 70 official delegates" is the Future of Civil Security Conference inside the forum.
- 13. Bundesfachkongress: "aus 17 Nationen" is about a fire brigade competition.
- Hätäkeskusseminaari 2024: the 112.fi line is about the EENA 2025 conference.
- Jauno tehnoloģiju risinājumi 2025: "150 dalībnieku klātienē un attālināti" mixes people in the room with online participants.
- Seminário Proteção e Resiliência: "60 participantes" is the MAGPIE workshop.
- AvCon 2025: "over 50 speakers and exhibitors" counts the two together.
- ICAR 2026: 150 organisations from 41 nations is membership, not attendance.
- ISC West 2026: the theboringlab blog is not the organiser.
- Turvallisuus 2025: "yli 7 500 kävijää" is the whole co-located event (Kiinteistömessut + FinnSec + Turvallisuus).
- Rallye Rejvíz and Belügyi Drón Kupa count crews and teams, not people.
- CCW 2025: the 5,200 visitors figure appears only on aggregators. The SmartViser blog (an exhibitor) was not used. The CCW news page's "4,700 visitors from 97 countries" is the 2024 edition and is not clearly dated.
- Congresul Primarilor and eRIC: "peste 500 de participanți" and "meer dan 250 exposanten" are written on 2027/2028 pages with no edition named.
- EU MODEX Tinglev "146 participants" is the 2023 exercise, not 2026.
- Emergency Robotics Summit: "over 100 attendees registered" counts registrations made before the event.
- The loader refused these, so I removed them:
  - CEU 2025 "2000 partecipanti": written with no thousands separator, the loader reads it as a year.
  - PARTNER 2025 "Око две стотине": a number in words.
  - POLSECURE 2026 "6 tysięcy": a number in words.
  - SPI-Tagung "sechs Referate": a number in words.
- Červený kohout 2025 (373 visitors) comes from David Hartmann's blog, which quotes the organiser's closing assessment. It is the only figure from a blog.

## Searches run and pages saved

- Firecrawl searches: about 125 queries in 12 rounds (`batch-2-search-1..12.txt`). Round 3 had one 429 rate-limit miss, round 5 another.
- Pages saved: 117 new pages, plus 26 that were already in the app ("known").
- One page would not save: defensehere.com (HTTP 403, Firecrawl proxy error, no Wayback copy). The official Milipol Qatar press release was saved instead.
