# Packet 6 findings: event audit (NL NO PL PT), 20 Nov 2026

30 series. Every value comes from a saved page (ids in `p6-verdicts.json`). Not loaded here (main session loads them): `p6-cadence.json` (29 rows), `p6-agenda.json` (51 rows), `p6-verdicts.json` (30), `p6-sessions.json` (12). Loaded: `p6-nl-events.json`, `p6-no-events.json`, `p6-pl-events.json`, `p6-details.json`, `p6-dates.json`, `p6-figures.json` (output in `p6-load.txt`). App state before the run: `p6-app-state.txt`, `p6-app-accounts.txt`.

## One line per series

- Brandweerevent (NL): target. 2027 added: 3 to 4 Nov 2027, Leeuwarden, WTC Expo (Brandweer Nederland). Annual ("het jaarlijkse BrandweerEvent"). Website in app was the 2025 host region page; event pages added. No call for speakers. 2026 programme not saved.
- Drone2Go Sensordag (NL): target. 2025 dated 30 Sep 2025 (Arnhem, NIPV). No 2026 or 2027 day found. 2025 programme read: whole day on drone sensors, 1 drone-titled talk.
- European Police Chiefs Convention (NL): target, doubtful fit (police chiefs, invitation in practice). Annual ("Europol’s flagship annual event"). 2027 not announced. City stored as "Hag".
- Intertraffic (NL): target. Biennial (organiser's words); next is 7 to 10 Mar 2028 (in app), none in 2027.
- MILESTONE TECHNOLOGY DAY BENELUX (NL): target. 2027 not announced. 2026 agenda has one drone session, given by FlytBase (us, no row). Milestone speaker rows: 4 at 2026 cite pages of other events, 2 at 2025 do not hold up.
- NL Drone Dag (NL): target. 2024 (3rd edition, 18 Apr, at ADW) added. 2026 programme: 2 drone sessions, one on Drone-in-a-Box sites. Website added. Next not announced (ADW joins Intertraffic, next in 2028).
- eRIC (NL): target. Biennial ("tweejaarlijkse"); next 17 to 18 May 2028, which the app stores in Enschede although the organiser moves to EXPO Greater Amsterdam. Genetec exhibitor row rests on a yearless page.
- congres crisisbeheersing (NL): target. 2027 (19 May) matches the NIPV page. 2026 programme read, 0 drone sessions.
- BRANNVESENKONFERANSEN (NO): target. 2027 added (named on a DSB page, no date or city). 2026 programme read, 0 drone.
- Droner som trussel eller mulighet (NO): one_off (the 2026 theme of NTNU's fagdag). 9 drone talks written as sessions.
- EIT Urban Mobility North Summit (NO): closed ("this event is invitation-only"). Milestone rows hold.
- Fagforbundets årlige brannkonferanse (NO): target. Annual ("årlige"). 2027 not announced. 2026 start date off by one day (17 Mar is the NBRF annual meeting).
- Redningskonferansen (NO): target. 2025 edition was missing and added (1 to 2 Sep 2025), so annual, not biennial. 2026 programme read, 0 drone.
- Unmanned Nordic Conference (NO): target. 2027 (16 to 17 Feb, Oslo) matches; venue Microsoft added. Call for speakers seen only on LinkedIn and as a button (manual sources NO 34).
- Air Rescue Forum (PL): one_off on present evidence ("I Ogólnopolska", 2026). Whole conference on drones (BSP), no talk titles.
- Azyl EXPO (PL): one_off on present evidence ("pierwsza edycja", 2026).
- Bezpieczeństwo Nowych Technologii (PL): target. V (Sep 2025), VI (Mar 2026), VII (25 Sep 2026, Katowice; not in the app). VII agenda read, 0 drone. Next not announced. A Police General HQ organiser row cites a Defence24 Days page.
- InfoSecurity24 Day (PL): target. Annual ("jak co roku"), beside Defence24 Days. 2025 edition added. Website corrected to infosecurity24day.pl. 2026 panels read, 0 drone.
- Kongres Obrony Cywilnej (PL): target. 2027 not announced. No organiser site found. Fire service "organiser" row is a programme council seat.
- MILESTONE TECHNOLOGY DAY POLAND (PL): target. 2027 not announced. 2026 agenda read, 0 drone. Michal Hillel 2026 row does not hold up; 7 other rows cite the wrong page.
- POLSECURE (PL): target. Biennial; next is 2028 ("kolejna edycja ... w 2028 roku").
- SAWO (PL): target. 2026 edition was missing: added (14 to 16 Apr 2026, 285 exhibitors, 30 countries), with the Poznań fire service stand and one State Fire Service HQ attendee. Biennial; next spring 2028.
- BALTEXPO (PL): target, low fit. 2027 (5 to 7 Oct) matches. Biennial.
- Defence24 Days (PL): target. 2027 (28 to 29 Apr) matches. Annual (9th edition in 2027).
- EXPO-GAS (PL): target, low fit (gas industry). 2027 (21 to 22 Apr) matches. Biennial.
- Kongres Bezpieczeństwo Polski (PL): target. 2027 (17 to 18 May) seen on the live site only; saved copies are speaker bios (manual sources PL 34). 2026 agenda: 4 drone and counter-drone panels, already in the app.
- MSPO (PL): target, low fit. 2027 (31 Aug to 3 Sep) matches. Annual (35th edition).
- FALEX (PT): target, low fit (cliff rescue exercise, 3rd edition 2026). No website; cadence not proven.
- Portugal Smart Cities Summit (PT): target. 2027 (4 to 6 May) matches. Website rows on 2025/2026 are a PDF.
- SEGUREX (PT): target. 2027 (26 to 28 Oct) matches. Website added on 2027. 2026 programme read, 0 drone.

## Searches and loads

- Firecrawl searches: 41 queries (`p6-search-1.txt` to `p6-search-6.txt`). WebSearch: 3. WebFetch looks: 8. Save batches: 9 (`p6-save-*.txt`), 23 new pages.
- Loads (dry runs clean before write): 6 editions added (Brandweerevent 2027, NL Drone Dag 2024, Brannvesenkonferansen 2027, Redningskonferansen 2025, SAWO 2026, InfoSecurity24Day 2025), 5 of them with dates; 1 date set (Drone2Go 2025); 11 details (8 websites, 3 venues); 4 figures; 1 new contact (Grzegorz Cap, State Fire Service Headquarters) with 1 attendee appearance; 1 exhibitor presence (Poznań Regional State Fire Service HQ at SAWO 2026). Everything Pending review.
- No partner files: no new Milestone or Genetec rows found on the pages read.

## Odd things for the owner

- Milestone speaker rows reuse proof pages across events (Police Summit 2025, Technology Day Romania 2025, Benelux 2025). At Benelux 2025, Paul Dortmans and Barry Norton, and at Poland 2026, Michal Hillel, are not on that edition's page.
- New editions took the series city although the page has none: Brannvesenkonferansen 2027 (685b4bab) and Redningskonferansen 2025 (9c434063) got Gardermoen.
- eRIC 2028 is stored in Enschede; the organiser says EXPO Greater Amsterdam.
- Cadence in the app was wrong for Intertraffic, eRIC, POLSECURE, SAWO, BALTEXPO, EXPO-GAS (biennial) and Redningskonferansen (annual; the 2025 edition was missing).
- Kongres Bezpieczeństwo Polski has a second, autumn edition (Total Security, Warsaw, 21 to 22 Oct 2026) that the app does not hold.
- Bezpieczeństwo Nowych Technologii ran twice in 2026 (VI March, VII September); only VI is in the app.
- A WebFetch look at the NIPV crisis congress page read 26 May 2027; the saved text and Firecrawl say 19 May. Kept 19 May; worth one recheck.
