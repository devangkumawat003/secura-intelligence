# Finland review, 12 Nov 2026

**Inputs:**
- reader run over the new pages (`read-1.log`)
- dump of every waiting fact on accounts with new suggestions (`dump-fi.txt`, 138 facts)
- the facts the second reader marked ok (`ok-fi.txt`, 78)

**Rules:** `docs/research/logs/review-2026-11-06/RULES.md`, including the owner's 11 Nov dock-maker decisions. Accepted as `p3-test-approver` through the app's accept action (`accept-fi.tsv` / `.log`). Nothing was rejected.

**Totals:**
- 27 facts accepted.
- 6 refused by the app: a tender amount without a tender title in the words. These are left waiting for the owner.
- 45 facts with an ok second reader were left (reasons below).
- 60 facts with a second reader "wrong" or "not supported" were left (rule 7).

## Accepted
| Account | Fact | Page |
|---|---|---|
| Poliisihallitus | Deployed: drones in operational use every day | poliisi.fi (Wayback) |
| Poliisihallitus | Procurement: first camera drone bought in 2015 | same |
| Rajavartiolaitos | Procurement: UAS I2 tender; UAS <2 kg awarded to Skydata (contract 2024-03-25); portable UAS tender; first project drones bought | TED 356814-2024, 214436-2024, 695934-2023; Kainuun liitto |
| Rajavartiolaitos | Intent: planning to procure UAS | TED 730928-2023 |
| Rajavartiolaitos | Tender 695934-2023: title, reference, deadline 2024-01-15, value 400,000 EUR | TED |
| Rajavartiolaitos | Grant programme BMVI | Kainuun liitto |
| Rajavartiolaitos | Person: Mika Kiiskinen, director of the border surveillance technology sector (quoted) | Kainuun liitto 2026-04-13 |
| Hämeen poliisilaitos, Lounais-Suomen poliisilaitos, Sisä-Suomen poliisilaitos, Lapin rajavartiosto | Deployed (drones in use) | local press |
| Kaakkois-Suomen poliisilaitos | Intent: remote-drone testing in its area | poliisi.fi |
| Poliisiammattikorkeakoulu | **Dock: weather-protected docking station on the Polamk roof, vendor "Unknown" (maker not named)**; Intent: practical testing planned | poliisi.fi |
| Vantaan ja Keravan hyvinvointialue | Procurement: drones from Mikkelin Valokuvausliike (21.05.2026) and Fotonordic (decision 7.1.2026) | vakehyva cloudnc decisions |
| Kymenlaakson hyvinvointialue | Deployed (rescue department drone); person: Teemu Veneskari, kehittämispäällikkö (quoted) | kymenhva.fi |
| Lapin hyvinvointialue | Procurement: UAS drones 4–5, active Q2/2026 | lapha.fi procurement calendar |
| Huoltovarmuuskeskus | Tender 763892-2026: UGV/UAV radiation platforms, 11,000,000 EUR, deadline 2027-01-15 | TED |
| Etelä-Savon pelastuslaitos | Deployed: drone carried on the Savonlinna fire engine (2 pages) | rantasalmi.fi, tarkeissatoissa.fi |
| Pirkanmaan pelastuslaitos | Deployed: six DJI Phantom 4 (a plain drone, not a dock); Intent (2019) | lentoposti.fi, yle.fi |

## Left waiting (second reader ok), by rule
- **Rule 9, counter-drone, 9 facts:**
  - Police UAS detection system and its 6.06 M EUR award
  - Border Guard Sensofusion anti-drone (twice)
  - the €32 M BMVI counter-drone grant (stage and amount)
  - 112 app drone warnings (4)
  - prison detection systems
- **Military, not public-safety DFR, 12 facts:** all Puolustusvoimat and Logistics Command facts (FPV, NSPA, DJI phase-out, Parrot). Their "dock" facts are plain drones (rule 5).
- **Rule 1, agency not certain from the words, 11 facts:**
  - the Oulu police release filed at Poliisihallitus
  - Hervanta and Kouvola articles that say "the police" but are filed at Sisä-Suomi, Kaakkois-Suomi or Polamk
  - the Helsinki Interreg pilot (a place, not the city body)
  - the Ministry of the Interior's harmonisation recommendations
- **Rule 5, 6 facts:** Sisä-Suomi dock facts whose "site" is the control room, not the dock site; Polamk "other drone in Tampere" (no dock word); Pirkanmaa DJI Phantom 4 as a dock (plain drone).
- **Rule 4, dates, 7 facts:** date-only rows that hold a page or publish date, not an event date, or a "planned" year.
- **NESA stage, 1 fact:** "is preparing the procurement" is not yet procurement.
- **App refused, 6 facts:** tender amounts or deadlines without a title: Poliisihallitus framework deadline, Border Guard Micro-UAS 450,000 €, UAS I1 2,000,000 €, two values of 214436-2024, Vantaa-Kerava ~34,000 €. **Owner:** accept these on the Review page with the notice title.

## For the owner
- **The only dock in Finland in this pass:** the Polamk / Sisä-Suomi police docking station on the Polamk roof in Tampere ("sääsuojattu telakointiasema"), maker not named. Finland's Phase 1 also found the Kouvola police box, vendor unknown.
- **No DJI dock at any Finnish public body.**
