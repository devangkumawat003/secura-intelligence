# Major events batch 4, 23 Nov 2026

Series: Danish Security Fair, Sectech Norge, FinnSec, Skydd, Securex (with PROTEGA). Method: `docs/research/major-events/BRIEF.md`. Every row below is from a page saved in the app; page ids are the first 8 characters. Presences and appearances are written Pending review; sessions are kept.

Files: inputs and logs in `load/` (`*-dry.txt`, `*-write.txt`), saved page texts in `text/`, pick lists and save logs at the top level, matcher output in `match-*.txt|json`.

## In the app before this batch

- Securex (PL, annual) `66bdc7b6`: 2026 (14 to 16 Apr 2026, Poznań).
- PROTEGA (PL, annual) `5b0b3018`: 2025 (24 to 25 Nov 2025).
- Totalförsvarsmässan (SE) `4ea52350`: 2026 (20 to 22 Oct 2026), 2027 (26 to 28 Oct 2027). Co-located with Skydd.
- Turvallisuus (FI, biennial) `966a1660`: 2025 (8 to 9 Oct 2025), 2027. Held alongside FinnSec in 2025.
- No series for Danish Security Fair, Sectech Norge, FinnSec or Skydd.

## 1. Danish Security Fair (Fonden MESSE C, with SikkerhedsBranchen), new series "Danish Security Fair"

Cadence: biennial, set from the organiser's words "Hvert andet år i august" (`799c31ef`). The fair has run every other year since 2017 (`b2839555`), so there is no 2024 or 2026 edition.

| Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- |
| 2025 | 27 to 28 Aug 2025 | Fredericia, MESSE C | `6d442039` (dates), `f99afdc4`, recap `b2839555`; exhibitor list (Wayback, 12 Aug 2025) saved as page text `61b79249` (128 stands) |
| 2027 | 25 to 26 Aug 2027 | Fredericia, MESSE C | `799c31ef`, `4a67ecee`; exhibitor list so far `eb999a3a` (79 stands) |

- The organiser's exhibitor list and stage programme are accordion pages: our reader drops the names and titles, so both were saved again as the organiser page's text (`save-pasted.mts`): `61b79249` (2025 list), `eb999a3a` (2027 list), `9abb91c9` (2025 programme with every session opened).
- Details (venue, website, organiser "Fonden MESSE C") loaded for both editions, Pending review.

Our accounts and partners:

- 2025: Johnson Controls (D-3004; group account), Securitas (E-4228, plus outdoor stand U-500; group account Securitas AB; the programme names "Securitas Danmark", which we do not hold), Danish Agency for Civil Security (presenter: a representative joins the CER session, `9abb91c9`); partners Genetec (E-4128), Milestone Systems (D-3100), DJI (E-4118, and presenter of the drone session "v./ DJI/Boston Group").
- 2027 (list still filling): partner Milestone Systems A/S (1100). No SSP account yet.
- People: Peter Damm, "direktør i Milestone Systems i afdelingen for Data og Analyse", speaker (new contact at Milestone Systems). Eddie Dieckmann Christoffersen, Key Account Manager at Securitas, is quoted in the recap as staff of an exhibitor (`b2839555`); not loaded, because the page gives the Danish company only as "Securitas" and he is not a speaker.

Agenda 2025 (`9abb91c9`, read in full; agenda check set, 1 drone session):
- drones, docked_drones, drone_autonomy, security_drones, perimeter_critical_infrastructure: "Automatiseret overvågning med droner – Et nyt værktøj mod terror" (Mødescenen 1, 27 and 28 Aug; DJI Dock for routine inspection of fences and perimeters; Toke Suhr, Droner.dk (Droner ApS); "v./ DJI/Boston Group").
- ai_video_analytics: "Hvad må man med elektroniske data og AI?" (Peter Damm, Milestone; Anders Kjærulff, SikkerhedsBranchen). The talk is about the EU AI Act and data in security systems.
- perimeter_critical_infrastructure: "CER – fra EU-direktiv til danske beredskabsplaner" (Jesper Hylstrup, DBI); "Opdateret indsigt i CER – fra krav til praksis" (Kasper Skov-Mikkelsen, SikkerhedsBranchen og SAMSIK); "Åbent medlemsmøde, Netværk for dansk højsikkerhed og -sikring" (CER in practice; Andreas Norstedt, Maiken Skriver Poulsen, Jesper Florin).
- Not loaded: the "Live Video Event" camera demos (Hikvision, i-PRO, Dahua, AXIS, PROVISION ISR, Bosch; no AI words) and the panel "Mød eksperterne: Hvordan sikrer vi fremtidens byrum?" (Jarl Vagn Hansen, Danske Beredskaber; Henrik Færch, Damasec), whose text does not name perimeter or critical infrastructure.

Competitors and others: no Skydio, BRINC, Flock Safety or Axon. DJI resellers that are not our partners: Boston Group ("BOSTON", E-4026, co-presenter with DJI) and Droner.dk (Droner ApS, speaker). Also seen: Verkada (D-3134), Spotter Global (E-4232, radar), Reconeyez (E-4312). Falck Global Assistance (E-4216) and Den Jyske Kontrolcentral (D-3110, alarm centre) are not accounts we hold.

Loader results: events 2 editions, 3 presences; partners 5 presences, 1 new person, 1 appearance; 5 sessions, 8 speakers; 6 details; cadence and agenda set. 0 skips.

## 2. Sectech (AR Media International, with Stockholmsmässan in Sweden): new series "Sectech Norge" and "Sectech Sweden"

AR Media runs Sectech in Norway and Sweden in turn (`54498092`, AR Media's fair list). Sectech Sweden is a separately named regional show, so it is its own series. AR Media's Danish show is SecurityUser Expo (same page); not loaded in this batch (not on the list). The site securityworldmarket.com answers our own fetch with a Cloudflare block; the local Firecrawl renders it.

| Series | Edition | Dates | City, venue | Pages |
| --- | --- | --- | --- | --- |
| Sectech Norge | 2025 | 5 to 6 Mar 2025 | Lillestrøm, Nova Spektrum | `cddb6286` (organiser news, dates), programme `3781e2ea`, exhibitor list (Wayback 11 Oct 2024, "5-6 March 2025", 49 of the final 67 exhibitors) `cde6b11c`, recap `83693e0d`, `28f2462f` |
| Sectech Norge | 2027 | 17 to 18 Mar 2027 | Lillestrøm, NOVA Spektrum | `4eb87366`, `9b23bbb2`, `729832c1`; exhibitor list `d385ca46` (75) |
| Sectech Sweden | 2025 | 14 to 15 Oct 2025 | Stockholm, Stockholmsmässan | programme `cee8986f`, exhibitor list `fdcce804` (98, headed "Sectech Sverige • 14–15 oktober 2025"), `728d250b` (Stockholmsmässan calendar, organisers) |
| Sectech Sweden | 2027 | 26 to 27 Oct 2027 | Stockholm, Stockholmsmässan | `c4e371a2`, `54498092` |

- Cadence: Sectech Norge biennial from "Sectech Norge arrangeres egentlig annethvert år" (`0bcc6b5b`, 2022). Sectech Sweden: "Sectech, som arrangeras udda år" (`b0da5e43`), set below. No 2024 or 2026 edition of either; in 2026 the Sectech seminar series ran on the Teknikscenen at Skydd 2026 (see Skydd).

Our accounts and partners:
- Sectech Norge 2025: partners Genetec and Milestone Systems A/S (exhibitors, `cde6b11c`); Milestone panellists Kaare Røvig ("Åpne eller proprietære sikkerhetssystemer", new contact) and Mats Ståhl ("Beyond Security", existing contact) (`3781e2ea`).
- Sectech Norge 2027: Genetec, Milestone Systems (`d385ca46`; booths B53 and B102 show only on the live page's link text, not in the saved text).
- Sectech Sweden 2025: Genetec (exhibitor; Andreas Silvede panellist, new contact) and Milestone Systems A/S (exhibitor; Mats Ståhl panellist).
- No SSP account. Dropped: "Securitas Technology Norge AS" / "Securitas Technology" (Norwegian and Swedish companies; we hold Securitas Technology only for the US and Belgium, and Securitas is not Securitas Technology), "Garda Group" (Swedish, not GardaWorld), Bravida.

Agenda sessions (both programmes read in full; agenda checks set, 0 drone sessions):
- Sectech Norge 2025: ai_video_analytics "AI og intelligent kameraovervåking – muligheter og utfordringer" (Bosch Building Technologies, Westec, Axis, Semaphore; moderator Markus Lahtinen, Lunds universitet); perimeter_critical_infrastructure, ai_video_analytics "Mange teknikkalternativ – Hvordan oppnå effektiv perimeterovervåking?" (Bosch, Focus Security, Zenitel, Heatsec).
- Sectech Sweden 2025: ai_video_analytics "AI-drivna säkerhetssystem – nyttan och kompetenskraven" (Keenfinity, Open Eye, Axis) and "Intelligent kamerabevakning via edge, molnet eller lokal server?" (Keenfinity, Securitas Technology, TP-Link, Axis); perimeter_critical_infrastructure, ai_video_analytics "Vilka teknikalternativ finns för effektiv perimeterövervakning?" (Securitas Technology, Gallagher, Garda Group, I-Pro).

Competitors: none on either list (no drone maker or DJI reseller).

## 3. Skydd (Stockholmsmässan), new series "SKYDD"

Biennial (editions 2024, 2026, 2028; set by editions, with the 2026 and 2028 words on `fc9c794e`). Co-located with Totalförsvarsmässan from 2026 (already in the app; not changed). In 2026 the Sectech seminar series ran on Skydd's Teknikscenen.

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2024 | 22 to 24 Oct 2024 | Stockholmsmässan, Älvsjö | `388ca3cb` (Wayback skydd.net, 24 Sep 2024, "START- SKYDD 22-24 oktober 2024"); exhibitor list `484234da` (222) |
| 2026 | 20 to 22 Oct 2026 | Stockholmsmässan | `893f5da3` (Stockholmsmässan calendar), `b0da5e43`; exhibitor list `4cabf8db` (409, Skydd and Totalförsvarsmässan together); stage programme `9af428d8`, `ba96218c` (Skyddscenen), `a6ab488c` (Teknikscenen), `1dc60c17`, `52135b55` (Totalförsvarscenen) |
| 2028 | 24 to 26 Oct 2028 | Stockholmsmässan | `fc9c794e`, `54498092` |

- The exhibitor lists are a JavaScript app (exhibit.stockholmsmassan.se, events 12388 and 12390, linked from skydd.net). They were saved from the organiser's own data feed (`/api/exhibitors?eventId=…`) as page text at the list's address (`save-pasted.mts` with FEED_TEXT): name, stand and website per exhibitor, nothing added. The 2024 event id comes from the skydd.net 2024 page's link. The stage programme (invitepeople.com, linked from skydd.net) was saved per stage as page text.

Our accounts and partners:
- 2024: Swedish Police Authority ("Polismyndigheten (Polisens IT)", A15:30; also "Polismyndigheten Bilplats", A15:22); partners Genetec (A04:08), Milestone Systems (A10:12), Dedrone (A16:25).
- 2026: Swedish Police Authority (A25:53), Swedish Civil Defence Agency ("Myndigheten för civilt försvar", A36:08), Securitas ("Securitas/Securitas Technology", A12:20, www.securitas.se; group account Securitas AB); partners Genetec (A06:12), Milestone Systems ("Milestone Systems Sweden AB", A03:30, milestonesys.com).
- People: Peter Arnevall, "Avdelningschef för Räddningstjänstavdelningen", Swedish Civil Defence Agency, speaker "Brandsäkerhet för ett starkt totalförsvar" (21 Oct 2026; new contact).
- Not loaded: "DJI Enterprise" (2026, A28:31) gives www.also.se, the address of ALSO, a distributor, so the stand is the distributor's; noted only. "Securitas Direct Sverige AB" (2024; Verisure's Swedish company, not an account we hold). Avarn Security AB, Försvarsmakten, Sahlgrenska's drone project (not accounts we hold).

Agenda 2026 (about 90 stage sessions read; agenda check set, 2 drone sessions):
- drones, perimeter_critical_infrastructure: "Who Controls the Airspace of Tomorrow? - Understanding U-space, USSP and What They Mean for Critical Infrastructure" (Giulio Segurini).
- drones: "Hur mår den svenska drönarbranschen?" (Victoria Barrsäter; Svenska Drönarnätverket's survey).
- ai_video_analytics: "Programpunkt 8: Nyttan med AI i intelligent kamerabevakning" (Sectech panel; Markus Lahtinen and five others); "From Plate to Fingerprint: The Next Level of AI-Based Vehicle Identification" (Filip Kachnic).
- perimeter_critical_infrastructure: "Programpunkt 11: How can technologies be combined to achieve optimal perimeter surveillance?" (also ai_video_analytics); "Att förstå innan det händer - AI, sensorfusion och framtidens skydd av kritisk infrastruktur" (Jaime Rico); "Säkerhet i kritisk infrastruktur – komplex hotbild kräver proaktivt säkerhetsarbete" (Markus Ekström); "Bygger vi teoretisk säkerhet eller verklig motståndskraft? Erfarenheter från samhällskritisk infrastruktur" (Elin Bäck).
- The programme lists speakers by name only; organisations are on each session's own page, not saved.
- 2024: the programme survives only as a Wayback copy of its first page (`cc230d08`); not read in full, so no agenda check was set.

Competitors: Axon Public Safety B.V. (2026, A23:41). DJI distributor ALSO ("DJI Enterprise", 2026). Drone firms: XO Drone (2026, A40:50, also a stage session on civil-military cooperation in Ukraine), SKYSENSE (2024), Skygaard Defense Solutions (2026). Motorola Solutions exhibited both years.

## 4. FinnSec (Messukeskus, for Finnsecurity ry), new series "FinnSec"

Biennial: "FinnSec, the Nordic security industry’s largest gathering, is held every two years" (`3e3c9769`). 2025 was the 15th edition, 2027 the 16th; no 2024 or 2026 edition. In 2025 it ran alongside Turvallisuus (already in the app; not changed).

| Edition | Dates | Venue | Pages |
| --- | --- | --- | --- |
| 2025 | 8 to 9 Oct 2025 | Helsingin Messukeskus | `3e3c9769` (organiser article), `12db6a28` (Wayback home, 1 Oct 2025); exhibitor list "Yritykset 2025" `f7f08ce7` (86) |
| 2027 | 6 to 7 Oct 2027 | Helsingin Messukeskus | `9eacdfc4` |

Our accounts and partners:
- 2025: partner Milestone Systems A/S (booth 6b71). No SSP or DFR account. Dropped: "Securitas Oy" (6a50) and "Verisure Oy" (6b39), Finnish companies we do not hold (the group accounts are not used when the page names a country company); matcher noise "High Security" (a phrase in Rohde & Schwarz's text) and "Signal" (Kauko's "Signal Partners Group").

Agenda: not proven. The 2025 programme lived in the site's programme feed, which now holds one 2026 item only; the Wayback copies of the programme page are an empty script shell and no programme item page was archived. No agenda check set.

Competitors and others: Boston Group Oy (6a78; the DJI reseller seen at Danish Security Fair), Rohde & Schwarz (6d70; showed ARDRONIS counter-drone), Verkada, Motorola Solutions, Hikvision, Hanwha Vision. No Skydio, BRINC, Flock or Axon.

## 5. Securex (Grupa MTP) with PROTEGA, series "Securex" and "PROTEGA" (both already in the app)

Securex was biennial and becomes annual from 2027, held together with PROTEGA (civil protection and civil defence fair): "Dotychczas odbywające się w cyklu dwuletnim wydarzenie będzie miało miejsce co roku" (`5746cf94`); cadence set to annual from those words. PROTEGA's first edition was 24 to 25 Nov 2025 (already in the app), its second 20 to 21 May 2026, and the first joint edition with Securex is 19 to 20 May 2027.

| Series | Edition | Dates | Venue | Pages |
| --- | --- | --- | --- | --- |
| Securex | 2024 (new) | 23 to 25 Apr 2024 | Poznań, MTP | `0b2da719` (Wayback securex.pl, 15 Apr 2024) |
| Securex | 2026 (in app) | 14 to 16 Apr 2026 | Poznań, MTP | exhibitor list `246b4235` (about 110), recap `d782fd3b`, visitors `785d2b70`, congress agenda `f0206c3e` |
| Securex | 2027 (new) | 19 to 20 May 2027 | Poznań, MTP pavilions 7, 7A, 8, 8A | `5746cf94`, `d83b09ff`. One organiser page (`785d2b70`) says "18–20 maja 2027"; the 19 to 20 May dates are on the announcement and the home page. |
| PROTEGA | 2026 (new) | 20 to 21 May 2026 | Poznań | `7f6767bc` (Wayback targiprotega.pl, 14 May 2026, "II EDYCJA TARGÓW PROTEGA"). A calendar site gives 16 to 17 Nov 2026; not used. |
| PROTEGA | 2027 (new) | 19 to 20 May 2027 | Poznań | `fd9d307d`, `61abd362` |

Our accounts and partners:
- Securex 2026: Johnson Controls ("JOHNSON CONTROLS", 8 30; group account); partners Milestone Systems (8A 8) and DJI ("DJI ENTERPRISE", 8A 25).
- Not loaded: "KOMENDA WOJEWÓDZKA POLICJI" (8 32): the list does not say which voivodeship. The 2026 visitor report names police, border guard and fire service visitors only as groups (`785d2b70`).
- PROTEGA: no row loaded. The exhibitor list (`61d970f7`, with partner NaviGate "drony") and the speakers page (`a529153f`, with the Polish State Fire Service's chief) carry no edition; flagged in manual-sources.

Agenda:
- Securex 2026, II Międzynarodowy Kongres Zabezpieczeń Technicznych (from the organiser's agenda announcement `f0206c3e`; speakers not tied to sessions there): ai_video_analytics "Czy można zaufać AI w bezpieczeństwie?" (the recap `d782fd3b` names AI in image analysis among the panels); perimeter_critical_infrastructure "Nowe zagrożenia dla infrastruktury krytycznej – doświadczenia europejskie i wnioski dla Polski". No drone session. Agenda check set (0 drone sessions).
- Securex 2024 and PROTEGA 2026: programmes not read.

Competitors and others: DJI Enterprise stand at Securex 2026 (partner, loaded); drone firms AEROMIND (Securex 2026, 8 3A); NaviGate and Partner Systems ("dronojeździk") on the PROTEGA list; Verkada, Hanwha Vision, Honeywell. No Skydio, BRINC, Flock or Axon.

## Priority partners checked by name

On every saved list and programme: Genetec and Milestone Systems are loaded where found (above). Titan Protection, Walross Tech, ExoDrone, LUGN Security, Groupe Protec, DroneDivision, Martin Fablet, AISC, Adesco, Eurocash1, MSS Security, FS Systems, Fusion Integrated Solutions: none found. Short partner names the matcher skips (DJI, IDS, SCG, TPI, UVT) were searched by hand; DJI is loaded at Danish Security Fair 2025 and Securex 2026. Dedrone is loaded at Skydd 2024.

## Loader results (all dry runs clean before writing; 0 skips on write)

- Events: 15 new editions (DSF 2025, 2027; Sectech Norge 2025, 2027; Sectech Sweden 2025, 2027; SKYDD 2024, 2026, 2028; FinnSec 2025, 2027; Securex 2024, 2027; PROTEGA 2026, 2027), 5 new series.
- Account presences: 8 (Johnson Controls International plc 2, Securitas AB 2, Swedish Police Authority 2, Swedish Civil Defence Agency 1, Danish Agency for Civil Security 1 as presenter). The 3 DSF rows are Pending review; the later rows were written kept (loader change, see progress log).
- Partner presences: 19 (Genetec 6, Milestone Systems 9, DJI 3 including the DSF 2025 presenter row, Dedrone 1).
- People: 4 new contacts (Peter Damm, Kaare Røvig at Milestone; Andreas Silvede at Genetec; Peter Arnevall at the Swedish Civil Defence Agency), 1 linked (Mats Ståhl); 6 appearances.
- Sessions: 20 sessions, 47 speakers. Edition details: 27 (Pending review). Cadence set: 6 series. Agenda checks: 5.
- Skips fixed in dry runs: two detail rows whose value was not inside the words (Skydd 2024 organiser dropped, Skydd 2026 venue moved to `b0da5e43`), Securex 2027 name case ("SECUREX"), Securex session track words, a Securex venue row dropped.

## Progress log

- All five series done.
- Loader change during the batch: from the Skydd load on, `load-events-people.mts` writes presences and appearances kept (owner, 23 Nov 2026); the DSF rows written earlier are Pending review.
