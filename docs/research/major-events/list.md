# Major events: the Phase 1 list (draft for the owner's approval, 23 Nov 2026)

Plan: `~/.claude/plans/major-events-coverage.md`, Phase 1. **List only: nothing here is loaded.** The owner approves the list, then batches of 5 series run Phases 2 to 4 (`BRIEF.md`).

How this list was made:

- **Websites.** Each row gives the official website I found. The **Checked** note says how far I got:
  - *read*: I opened the organiser's own page and took the dates, place and cadence from it.
  - *own site in search*: the organiser's own page came up in search with its dates in the title or text, but I did not open it.
  - *not confirmed*: I could not open or find the organiser's own page; the row rests on trade press or calendar listings, which are not proof. The batch must confirm it first.
- **Cadence** is the site's own words where it gives them; otherwise "not stated", with the editions seen.
- **SSP / DFR / both**: SSP for shows aimed at the security industry (guarding, monitoring, integrators, video, access); DFR for police, fire, rescue, civil protection and drone shows; both when the show serves both.
- **In the app** is the existing `event_series` name and its edition years (read-only query of 23 Nov 2026), else "no".
- **Search tools.** Local Firecrawl search (`web-search.mts`) timed out on most queries on 23 Nov, so most searching was WebSearch and WebFetch. Nothing was saved; the batches save the evidence pages.

**One finding from the app data:** none of the 589 event series has an SSP account at any edition (0 of 159 SSP accounts appear in `v_event_accounts`). Every "accounts" count below is DFR accounts. SSP presence will come only from the batches' exhibitor and speaker lists.

## 1. Security flagships

| Show | Organiser | Official website | Country/city | Cadence | SSP / DFR / both | In the app | Why on the list |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ISC West | RX (with SIA) | https://www.discoverisc.com/west | US, Las Vegas | annual (ISC pass) | SSP | ISC West 2024-2027 | Largest US security show; Genetec, Milestone. **Done in the ISC pass.** |
| ISC East | RX (with SIA) | https://www.discoverisc.com/east | US, New York (Javits Center) | annual (ISC pass) | SSP | ISC East 2024-2027 | Northeast US security and public safety show. **Done in the ISC pass.** |
| GSX (Global Security Exchange) | ASIS International | https://www.gsx.org | US, Atlanta in 2026 (moves city) | not stated | SSP | GSX 2024-2027 | ASIS flagship for corporate and private security; Genetec, Milestone. Checked: own site in search (gsx.org FAQ, asisonline.org press: 14-16 Sep 2026, Georgia World Congress Center); gsx.org refused WebFetch (403). **Batch 1, running.** |
| IFSEC International | Informa Markets | https://www.ifsecglobal.com/event (now redirects) | GB, London (ExCeL) | not stated | SSP | no | UK's best-known security show. **Not confirmed:** the event address redirects to the Anticipate page, which Informa marks "Retired" (Feb 2025); a calendar site lists IFSEC 2025 as cancelled. The batch must settle from Wayback whether 2025 and 2026 editions ran. **Batch 1, running.** |
| International Security Expo | Nineteen Group | https://www.internationalsecurityexpo.com | GB, London (Olympia) | not stated (next: "24 - 25 Nov 2027") | both | International Security Expo 2026, 2027 (12 accounts) | UK government, policing and private security buyers; co-located International Cyber Expo. Checked: read. **Batch 1, running.** |
| The Security Event | Nineteen Group | https://www.thesecurityevent.co.uk | GB, Birmingham (NEC) | not stated (next: "27-29 April 2027") | SSP | no | UK installers, integrators and guarding firms; part of "The Safety & Security Event Series" with The Fire Safety Event. Checked: read. **Batch 1, running.** |
| Intersec (now "Intersec Global") | Messe Frankfurt Middle East | https://intersec.ae.messefrankfurt.com/dubai/en.html | AE, Dubai (World Trade Centre) | not stated (2026 and 2027 editions) | both | Intersec 2024, 2026, 2027 | Largest security, safety and fire show in the Middle East; Genetec, Milestone. Checked: read (press release, Jan 2026). |
| Milipol Paris | Comexposium (Milipol network) | https://www.milipol.com/en | FR, Paris-Nord Villepinte | not stated on a page I read | both | Milipol 2025, 2027 (8 accounts); Milipol Forum 2026 | Homeland security show for police, gendarmerie, civil protection and private security. **Not confirmed:** milipol.com refused WebFetch (403); 2027 dates (16-19 Nov 2027) seen only in search. |
| Security Essen | Messe Essen | https://www.security-essen.de | DE, Essen | not stated (2026, then "19.09. - 22.09.2028") | both | Security Essen 2024, 2026, 2028 | German security trade fair with European Drone Conference and Blaulicht Forum; Genetec, Milestone. Co-located EUDEX (defence) from 2026. Checked: read. |
| SICUR | IFEMA MADRID | https://www.ifema.es/sicur | ES, Madrid | "Cada dos años" | both | SICUR 2026 (3 accounts) | Spain's security, safety and fire fair (24-27 Feb 2026). Checked: read. |
| Expoprotection | RX France | https://www.expoprotection.com | FR, Paris (Porte de Versailles) | "le salon biennal de référence" | SSP | no | French risk prevention and security fair (2026, next "7 - 9 Nov. 2028"). Checked: read. |
| Skydd | Stockholmsmässan | https://www.skydd.net | SE, Stockholm (Älvsjö) | not stated (2026, then "24–26 oktober 2028") | both | no | Nordic security fair; co-located Totalförsvarsmässan (total defence). Checked: read. |
| Securex | Grupa MTP | https://www.securex.pl | PL, Poznań | "przechodzi na cykl coroczny" (annual from 2027) | both | Securex 2026 (0 accounts); PROTEGA 2025 (4 accounts) | Poland's security fair, held jointly with PROTEGA (crisis management, civil protection); next "19-20 maja 2027". Checked: read. |
| Secutech | Messe Frankfurt New Era Business Media | https://secutech.tw.messefrankfurt.com/taipei/en.html | TW, Taipei (Nangang) | not stated (next "21–23 April 2027") | SSP | no | Asia's security, fire and smart building fair; outside our countries, kept because the plan names it. Checked: read. |
| Expo Seguridad México | RX | https://www.exposeguridadmexico.com | MX, Mexico City (Centro Banamex) | not stated (next "22 al 24 de junio, 2027") | SSP | Expo Seguridad México 2025-2027 | Largest security show in Latin America; Milestone. Checked: read. |
| Security Exhibition & Conference | Diversified Communications Australia | https://www.securityexpo.com.au | AU, Sydney (ICC) | not stated (next "25-27 August 2027") | SSP | Security Exhibition & Conference 2025-2027 | Australia's security show with ASIAL; co-located Fire Security Expo; Milestone, MSS Security. Checked: read. |
| FireSafety & Security Event | not confirmed | https://www.fssevents.nl (did not answer) | NL, 's-Hertogenbosch (Brabanthallen) | not stated | SSP | FireSafety & Security Event 2026, 2028; FireSafety & Security Congres 2025, 2027 | Dutch security and fire fair (15-16 Apr 2026, about 160 exhibitors per trade press); LUGN Security. **Not confirmed:** fssevents.nl refused the connection; the organiser's own page was not reached. |

## 2. Regional editions and sister shows (from each organiser's own list)

| Show | Organiser | Official website | Country/city | Cadence | SSP / DFR / both | In the app | Why on the list |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ISC Brasil | RX | from the ISC pass (`docs/research/logs/isc-2026-11-23/`) | BR, São Paulo | annual (ISC pass) | SSP | ISC Brasil 2024, 2025 | RX's third ISC show. **Done in the ISC pass.** |
| Expo Seguridad Monterrey | RX | https://www.exposeguridadmexico.com | MX, Monterrey (Cintermex) | first edition "6 y 7 de octubre de 2027" | SSP | no | New RX regional edition of Expo Seguridad México. Checked: read. |
| APS | RX France | https://www.salon-aps.com | FR, Paris (Porte de Versailles) | not stated (2025, next "28 - 30 Septembre 2027") | SSP | no | "Le salon des professionnels de la sûreté et de la sécurité": the French private security show; promoted on the Expoprotection site. Checked: read. |
| ASIS Europe | ASIS International | https://asiseurope.org | BE, Antwerp in 2026; GB, Liverpool in 2027 (moves city) | not stated | SSP | no | ASIS's European conference; the 2026 edition was in Belgium, an SSP country. Checked: own site in search (23-25 Mar 2026 Antwerp; 3-5 Mar 2027 Liverpool). **Batch 1, with GSX.** |
| Intersec Saudi Arabia | Messe Frankfurt Middle East | https://intersec-saudiarabia.ksa.messefrankfurt.com/ksa/en.html | SA, Riyadh | not stated | both | Intersec Saudi Arabia 2025-2027 | Intersec regional edition; Genetec, Milestone. Checked: listed on Messe Frankfurt's sector page (read). |
| Intersec Europe | Messe Frankfurt | https://intersec-europe.messefrankfurt.com/frankfurt/en.html | DE, Frankfurt | new show (first edition 6-8 April 2027) | both | no | New European Intersec, in a DFR target country. Checked: read. |
| Intersec Buenos Aires | Messe Frankfurt Argentina | https://intersec-buenos-aires.ar.messefrankfurt.com/buenos-aires/en.html | AR, Buenos Aires | not stated | both | no | Intersec regional edition; outside our countries. Checked: listed on Messe Frankfurt's sector page (read); dates not read. |
| Intersec Shanghai | Messe Frankfurt (HK) with CCPIT Shanghai | https://intersec-shanghai.hk.messefrankfurt.com/shanghai/en.html | CN, Shanghai | not stated (first edition 2025) | both | no | Intersec regional edition; outside our countries. Checked: listed on Messe Frankfurt's sector page (read); dates not read. |
| Secutech India | Messe Frankfurt India | https://secutechexpo.com/index | IN, Mumbai | not stated | SSP | no | Secutech regional edition; outside our countries. Checked: listed on Messe Frankfurt's sector page (read); dates not read. |
| Secutech Vietnam | Messe Frankfurt New Era Business Media | https://secutechvietnam.tw.messefrankfurt.com/hochiminhcity/en.html | VN, Ho Chi Minh City / Hanoi | not stated | SSP | no | Secutech regional edition; outside our countries. Checked: listed on Messe Frankfurt's sector page (read); dates not read. |
| Secutech Thailand | Messe Frankfurt New Era Business Media | https://secutechthailand.tw.messefrankfurt.com/bangkok/en.html | TH, Bangkok | not stated | SSP | no | Secutech regional edition; outside our countries. Checked: listed on Messe Frankfurt's sector page (read); dates not read. |
| Adria Security Summit | Messe Frankfurt partner event | https://adriasecuritysummit.com | HR (Western Balkans) | annual (app) | both | Adria Security Summit 2024-2027 (5 accounts) | In the Intersec Global portfolio. Checked: listed on Messe Frankfurt's sector page (read). |
| Bulgarian Security Summit | Messe Frankfurt partner event | https://bulgariansecuritysummit.com | BG | biennial (app) | both | Bulgarian Security Summit 2026 | In the Messe Frankfurt portfolio; Milestone. Checked: listed on Messe Frankfurt's sector page (read). |
| Romanian Security Summit | Messe Frankfurt partner event | https://romaniansecuritysummit.com | RO | annual (app) | both | Romanian Security Summit 2025 (3 accounts) | In the Messe Frankfurt portfolio. Checked: listed on Messe Frankfurt's sector page (read). |
| Milipol Qatar | Comexposium (Milipol network) | https://www.milipolqatar.com | QA, Doha | biennial (app) | both | Milipol Qatar 2024, 2026, 2028 | Milipol regional edition; Fusion Integrated Solutions. **Not confirmed** on its own site in this pass (search only: 20-22 Oct 2026). |
| Milipol TechX (MTX), formerly Milipol Asia-Pacific | Comexposium with HTX | https://www.milipolasiapacific.com | SG, Singapore | not stated | both | no | Milipol regional edition. **Not confirmed:** the Milipol network page refused WebFetch (403); search only. |
| Milipol India | Comexposium (Milipol network) | not found | IN | not stated | both | no | Named in the Milipol network in search results. **Not confirmed.** |
| Perimeter Protection | NürnbergMesse | https://www.perimeter-protection.de/en | DE, Nuremberg | not stated (next "19 – 21 January 2027") | SSP | Perimeter Protection 2025, 2027 | Perimeter, fencing and outdoor security: the agenda topic "perimeter / critical infrastructure". In NürnbergMesse's security portfolio. Checked: read. |
| FIREX International | Informa Markets | not found (listed with IFSEC on the retired Anticipate page) | GB, London (ExCeL) | not stated | DFR | no | IFSEC's co-located fire show. **Not confirmed:** no own page found; only 2025 seen in calendars. Decide with IFSEC in batch 1. |
| IFSEC India | Informa Markets in India | not found | IN, New Delhi | not stated | SSP | no | IFSEC regional edition. **Not confirmed**; outside our countries. |

Sister shows seen but **not proposed** (outside scope, or co-located without their own exhibitor list): International Cyber Expo (Nineteen, cyber), The Fire Safety Event (Nineteen, building fire safety, co-located with The Security Event; the batch can note its exhibitors), EUDEX (Messe Essen, defence), Totalförsvarsmässan (co-located with Skydd), it-sa (NürnbergMesse, IT security), Intertraffic (RAI, traffic; in the app with 5 accounts).

## 3. Country shows (SSP countries and DFR target countries)

| Show | Organiser | Official website | Country/city | Cadence | SSP / DFR / both | In the app | Why on the list |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ESX (Electronic Security Expo) | Electronic Security Association | not read (esaweb.org press found) | US, Irving TX in 2026 | not stated | SSP | no | US alarm and integrator show (1-4 Jun 2026). **Not confirmed** on its own site. |
| TMA Annual Meeting | The Monitoring Association | https://tma.us | US (2026 venue changed; Cancún per tma.us) | not stated | SSP | no | Remote monitoring and central stations: the agenda topic "remote monitoring / RSOC". Checked: own site in search. |
| Securing New Ground | Security Industry Association | https://www.securityindustry.org/siaevents/securing-new-ground-2026/ | US, New York | not stated | SSP | no | Security industry executives' conference (20-21 Oct 2026). Checked: own site in search. |
| NRF Protect | National Retail Federation | from the app | US | annual (app) | SSP | NRF Protect 2026, 2027 | Retail loss prevention; Genetec. Already in the app. |
| Security TWENTY | Professional Security Magazine | https://professionalsecurity.co.uk/security-twenty-home/sts26/ | GB and IE, several cities (Belfast, Dublin, Cumbernauld, Manchester, London) | not stated | SSP | no | Regional one-day UK security shows, one series with a city per edition. Checked: own site in search; dates not read. |
| Security & Policing | UK Home Office (JSaRC), with ADS | https://www.adsgroup.org.uk/events/security-and-policing-2026/ | GB, Farnborough | not stated | both | no | Official UK government security and policing show, vetted entry (10-12 Mar 2026). Checked: own site in search (ADS, gov.uk). |
| Infopol Xpo | Infopol | https://www.infopol-xpo112.be/nl/ | BE | biennial (app) | both | Infopol Xpo 2026, 2028 (14 accounts) | Belgian police and emergency services fair; Genetec, Milestone. Already in the app. |
| BEDEX (Brussels European Defence Exhibition & Conference) | not confirmed | not confirmed (bedex.brussels per a listing) | BE, Brussels (Brussels Expo) | per press: 2027, then biennial from 2029 | both | BEDEX 2026, 2027 (1 account) | New Belgian defence and security fair (12-14 Mar 2026). **Not confirmed** on its own site. |
| Dronevision | Province of Liège | https://dronevision-gouverneur-liege.be/ | BE, Liège | annual (app) | DFR | Dronevision 2025, 2026 (8 accounts) | Belgian public-safety drone day. Already in the app. |
| eRIC (Expo Rampenbestrijding, Incidentmanagement & Crisisbeheersing) | not confirmed | https://www.exporic.nl/ | NL (moved Enschede to Amsterdam) | biennial (app) | DFR | **Two series:** "eRIC" 2026, 2028 (11 accounts) and "eRIC: Expo Rampenbestrijding, Incidentmanagement & Crisisbeheersing" 2026, 2028 | Dutch crisis and emergency services expo; Genetec, LUGN Security. The batch must join the two series (`joinSeries`). |
| Danish Security Fair (Sikringsbranchens Fagmesse) | Messe C | https://www.danishsecurityfair.dk | DK, Fredericia | "Hvert andet år i august" | SSP | no | Denmark's security industry fair (next "25.-26. august 2027"). Checked: read. |
| Sectech Norge | Securityworldmarket (Armedia; not stated on the page) | https://www.securityworldmarket.com/sectechexpo/norway/en | NO, Lillestrøm (NOVA Spektrum) | not stated (next "17-18 March 2027") | SSP | no | Norway's security trade show. Checked: own site in search. |
| FinnSec | Messukeskus, for Finnsecurity ry | https://finnsec.messukeskus.com | FI, Helsinki (Messukeskus) | not stated (2025, then 6-7 Oct 2027) | SSP | no | Finland's security fair; in 2025 alongside Turvallisuus (Safety & Rescue Expo). Checked: own site in search. |
| Sikringskonferansen | Forsvarsbygg and NKSB | https://www.forsvarsbygg.no/en/sikringskonferansen-2026 | NO, Oslo | not stated | both | no | Norwegian protective security conference (20-21 Oct 2026). Checked: own site in search. |
| Sikkerhedsdagen | Dansk Industri (Sikkerhedsbranchen, VSI) | https://www.danskindustri.dk/brancher/di-service/arrangementer-og-netvaerk/arrangementer/vsi/sikkerhedsdagen/ | DK, Copenhagen | not stated | SSP | no | Danish guarding and security industry conference (10 Nov 2026). Checked: own site in search. |
| SICUREZZA | Fiera Milano | https://www.sicurezza.it | IT, Milan (Rho) | biennial per Fiera Milano press (not read) | both | no | Italy's security and fire fair (2025; 17-19 Nov 2027 per listings). **Not confirmed:** sicurezza.it returned an empty page. |
| PMRExpo | Koelnmesse with PMeV | https://www.pmrexpo.com | DE, Cologne | "das jährliche Programm" (annual) | DFR | no | Critical communications for police, fire and rescue (24-26 Nov 2026). Checked: read. |
| RETTmobil International | Messe RETTmobil International GmbH | https://www.rettmobil-international.com | DE, Fulda | not stated (next "12.-14. Mai 2027") | DFR | no | Germany's rescue and EMS fair. Checked: read. |

Shows found in the app for these countries are in group 5 (for example Trygg & Säker, SäkerhetsDagen, POLSECURE, UNVEX, SEDEXPO, REAS, Dronitaly, European Police Congress, congres crisisbeheersing, Brandweerevent). Searches that found nothing new: a Belgian or Dutch physical security fair beyond the ones above, an Irish or Baltic security fair, Europoltech (Poland) and FLORIAN (Dresden): none confirmed, so not listed.

## 4. Public safety and drones

| Show | Organiser | Official website | Country/city | Cadence | SSP / DFR / both | In the app | Why on the list |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IACP Annual Conference and Exposition | IACP | https://www.theiacp.org/events/conference/iacp-annual-conference-and-exposition | US, Philadelphia in 2027 (moves city) | "Annual" | DFR | International Association of Chiefs of Police (IACP) Conference 2024-2027 (19 accounts) | Largest police leadership show; Genetec, Milestone. Checked: read. |
| IACP Technology Conference | IACP | https://www.theiacp.org (named on the conference page) | US, Fort Worth 2026; Charlotte 2027 | not stated | DFR | no | IACP's police technology conference. Checked: name read on theiacp.org; dates from search. |
| APCO Annual Conference & Expo | APCO International | https://www.apco2027.org | US, Anaheim in 2027 (moves city) | not stated | DFR | no (only APCO Canada is in the app) | Public safety communications and dispatch (next "July 25-28, 2027"). Checked: read (apcointl.org events page). |
| FDIC International | Clarion Events (Clarion Fire & Rescue) | https://www.fdic.com | US, Indianapolis | not stated (2026, 2027) | DFR | no | Largest fire service conference and expo. Checked: read; 2027 dates are in an image only. |
| Fire-Rescue International | IAFC | not read | US, Kansas City in 2026 | not stated | DFR | no | Fire chiefs' conference (12-14 Aug 2026). **Not confirmed** on its own site. |
| GPEC | EMW Exhibition & Media Wehrstedt | https://www.gpec.de | DE, Leipzig | not stated (in person 2026, 2028, 2030) | DFR | GPEC 2026, 2028 (3 accounts) | Europe's police equipment fair; Milestone. Checked: read. |
| GPEC digital | EMW Exhibition & Media Wehrstedt | https://www.gpecdigital.com | online | not stated (2027 "14. + 15. April", 2029) | DFR | no | GPEC's online edition in odd years, with its own site. Checked: read on gpec.de. Proposed as part of the GPEC batch, own series only if it has its own exhibitor list. |
| INTERSCHUTZ | Deutsche Messe | https://www.interschutz.de | DE, Hanover | not stated on the page read | DFR | INTERSCHUTZ 2026, 2030 (12 accounts) | World's largest fire, rescue and civil protection fair. Checked: read (no dates in the page text). |
| Eurosatory | COGES Events | https://www.eurosatory.com | FR, Paris-Nord Villepinte | not stated (2026, 2028) | both | Eurosatory 2024, 2026, 2028 (7 accounts) | Defence and security fair with homeland security and drone areas. Checked: read. |
| Enforce Tac | NürnbergMesse | https://www.enforcetac.com/en | DE, Nuremberg | not stated (next "March 1 to 3, 2027") | DFR | Enforce Tac 2026, 2027 (1 account) | Law enforcement and security forces fair, restricted entry. Checked: read. |
| Critical Communications World | MA Exhibitions (Mark Allen Group), for TCCA | https://www.critical-communications-world.com | NL, Amsterdam RAI in 2027 (moves city: Helsinki, Dubai, Brussels, London) | not stated | DFR | Critical Communications World 2025 (BE) | Critical communications for police, fire and EMS (next "11-13 May 2027"). Checked: read. |
| BAPCO | not checked | https://www.bapco-show.co.uk | GB | annual (app) | DFR | BAPCO 2026, 2027 (12 accounts) | UK public safety communications show. Already in the app. |
| Emergency Services Show | not checked | https://www.emergencyuk.com | GB, Birmingham (NEC) | annual (app) | DFR | Emergency Services Show 2024-2027 (31 accounts) | UK's largest emergency services show. Already in the app. |
| The Emergency Tech Show | not checked | not in the app | GB | annual (app) | DFR | The Emergency Tech Show 2024-2027 (43 accounts) | UK emergency services technology show. Already in the app. |
| World Police Summit | Dubai Police | https://worldpolicesummit.com/ | AE, Dubai | annual (app) | DFR | World Police Summit 2025, 2026 (18 accounts) | Police technology summit; Genetec. Already in the app. |
| XPONENTIAL | AUVSI | https://www.xponential.org | US, Miami in 2027 (moves city) | not stated (next exhibits "May 18-20, 2027") | DFR | AUVSI Xponential 2024-2027 | Largest uncrewed systems show; Titan Protection; DRONERESPONDERS co-located. Checked: read. |
| XPONENTIAL Europe | Messe Düsseldorf (with AUVSI) | https://www.xponential-europe.com | DE, Düsseldorf | not stated (next "16 -18 March 2027") | DFR | XPONENTIAL Europe 2025-2027 | European drone and autonomy fair. Checked: read. |
| Commercial UAV Expo | Diversified Communications | https://www.expouav.com | US, Las Vegas (Caesars Forum) | not stated (1-3 Sep 2026; 7-9 Sep 2027) | DFR | Commercial UAV Expo 2024-2027 | Commercial drone show with the DRONERESPONDERS Public Safety Summit inside it; ExoDrone. Checked: own site in search (expouav.com refused WebFetch). |
| Amsterdam Drone Week | RAI Amsterdam | https://www.amsterdamdroneweek.com (redirects to intertraffic.com/amsterdam/adw) | NL, Amsterdam (RAI) | **discontinued**: the organiser's page says ADW "is no longer being organised" | DFR | Amsterdam Drone Week 2026 (1 account) | Europe's drone week; only past editions (2024, 2025 if held) are left to record. The 2026 edition in the app needs checking. Checked: read. |
| DRONERESPONDERS National Public Safety UAS Conference (NACON) | DRONERESPONDERS | not read | US, Williamsburg VA in 2026 | not stated | DFR | no | US public-safety drone programme conference (10-11 Mar 2026). **Not confirmed** on its own site. |

## 5. Already in the app (4 or more accounts, or a priority partner)

From the read-only query of 23 Nov 2026: **224 series** qualify (accounts counted from `v_event_accounts`, priority partners from `v_event_partners` with `partner.is_priority`). The ones already placed in groups 1 to 4 are not repeated here, which leaves the rows below. The website is the newest edition URL stored in the app (not re-checked in this pass); the organiser was not checked. Cadence is the app's value. SSP / DFR follows who was seen there: DFR accounts give DFR; a security-vendor partner only gives SSP.

These series already have editions and evidence pages. **They are not in the batch order below** unless the owner picks some: most are national police, fire and civil protection conferences, which the plan's DFR side already covers.

### 5a. Events with 4 or more accounts

| Show | Organiser | Official website | Country/city | Cadence | SSP / DFR / both | In the app | Why on the list |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Future Forces Forum | not checked | https://www.fff.global/en/ | CZ | biennial (app) | DFR | Future Forces Forum 2026, 2028 | 90 accounts |
| Portugal Smart Cities Summit | not checked | none in the app | PT | annual (app) | DFR | Portugal Smart Cities Summit 2025, 2026, 2027 | 36 accounts |
| ΕΤΗΣΙΟ ΤΑΚΤΙΚΟ ΣΥΝΕΔΡΙΟ Κ.Ε.Δ.Ε. | not checked | none in the app | GR | annual (app) | DFR | ΕΤΗΣΙΟ ΤΑΚΤΙΚΟ ΣΥΝΕΔΡΙΟ Κ.Ε.Δ.Ε. 2025, 2026 | 32 accounts |
| European Police Congress | not checked | https://www.europaeischer-polizeikongress.de/ | DE | annual (app) | DFR | European Police Congress 2026, 2027 | 27 accounts |
| Dronitaly | not checked | none in the app | IT | annual (app) | DFR | Dronitaly 2024, 2026, 2027 | 21 accounts |
| REAS | not checked | https://www.reasonline.it/2025/ | IT | annual (app) | DFR | REAS 2025, 2026, 2027 | 21 accounts |
| Κλιματική Κρίση και Πολιτική Προστασία | not checked | none in the app | GR | annual (app) | DFR | Κλιματική Κρίση και Πολιτική Προστασία 2026 | 21 accounts |
| ISAF International | not checked | https://www.asadria.com/en/isaf-2025-istanbul-once-again-becomes-the-hub-of-the-security-and-technology-industry/ | TR | annual (app) | DFR | ISAF International 2025, 2026, 2027 | 20 accounts |
| LE GIORNATE DI POLIZIA LOCALE E SICUREZZA URBANA | not checked | none in the app | IT | annual (app) | DFR | LE GIORNATE DI POLIZIA LOCALE E SICUREZZA URBANA 2026 | 19 accounts |
| Belügyi Drón Kupa | not checked | none in the app | HU | annual (app) | DFR | Belügyi Drón Kupa 2025, 2026 | 18 accounts |
| ICAR Congress | not checked | https://www.alpine-rescue.org/articles/1902--icar-2027-conference | US | annual (app) | DFR | ICAR Congress 2025, 2026, 2027 | 18 accounts |
| congres crisisbeheersing | not checked | https://nipv.nl/evenement/congres-crisisbeheersing-2026/ | NL | annual (app) | DFR | congres crisisbeheersing 2025, 2026, 2027 | 18 accounts |
| Civilna zaštita i sigurnost gradova | not checked | none in the app | HR | annual (app) | DFR | Civilna zaštita i sigurnost gradova 2025, 2026, 2027 | 16 accounts |
| Kongres Bezpieczeństwo Polski | not checked | none in the app | PL | annual (app) | DFR | Kongres Bezpieczeństwo Polski 2025, 2026, 2027 | 16 accounts |
| Congresul Primarilor și Administrației Locale din România | not checked | https://congresulprimarilor.ro/ | RO | annual (app) | DFR | Congresul Primarilor și Administrației Locale din România 2025, 2026, 2027 | 15 accounts |
| SeguCITY | not checked | none in the app | ES | annual (app) | DFR | SeguCITY 2025 | 15 accounts |
| Palopäällystöpäivät | not checked | none in the app | FI | annual (app) | DFR | Palopäällystöpäivät 2026, 2027 | 14 accounts |
| Räddningstjänst Södertälje | not checked | none in the app | SE | annual (app) | DFR | Räddningstjänst Södertälje 2026, 2027 | 14 accounts |
| Chief Fire Officers’ Association Annual Conference | not checked | none in the app | IE | annual (app) | DFR | Chief Fire Officers’ Association Annual Conference 2024, 2025, 2026 | 13 accounts |
| IV Jornadas Técnicas de Seguridad y Gestión de Emergencias en el Ámbito Portuario | not checked | https://tarragonaport.com/el-port-reunira-a-mas-de-30-expertos-para-abordar-la-seguridad-y-las-emergencias-portuarias/ | ES | biennial (app) | DFR | IV Jornadas Técnicas de Seguridad y Gestión de Emergencias en el Ámbito Portuario 2026 | 13 accounts |
| Reagimi ndaj zjarreve masivë në pyje | not checked | none in the app | AL | annual (app) | DFR | Reagimi ndaj zjarreve masivë në pyje 2025 | 13 accounts |
| conferencia anual del FEPSU | not checked | https://fepsu.es/conferencia2026/ | ES | annual (app) | DFR | conferencia anual del FEPSU 2025, 2026 | 13 accounts |
| Almedalen | not checked | https://almedalsveckan.info/rg/almedalsveckan/officiellt-program/program-2026 | SE | annual (app) | DFR | Almedalen 2025, 2026, 2027 | 12 accounts |
| BRANNVESENKONFERANSEN | not checked | none in the app | NO | annual (app) | DFR | BRANNVESENKONFERANSEN 2025, 2026, 2027 | 12 accounts |
| EXPÒL | not checked | none in the app | IT | annual (app) | DFR | EXPÒL 2026 | 12 accounts |
| Pelastustoimen tutkimuspäivät | not checked | none in the app | FI | annual (app) | DFR | Pelastustoimen tutkimuspäivät 2024, 2025, 2026 | 12 accounts |
| Redningskonferansen | not checked | none in the app | NO | annual (app) | DFR | Redningskonferansen 2024, 2025, 2026 | 12 accounts |
| SPIK | not checked | https://swisspoliceict.ch/agenda-2026/ | CH | annual (app) | DFR | SPIK 2024, 2025, 2026, 2027 | 12 accounts |
| Stati Generali della protezione civile | not checked | none in the app | IT | annual (app) | DFR | Stati Generali della protezione civile 2025 | 12 accounts |
| Aerial Cities | not checked | none in the app | not recorded | annual (app) | DFR | Aerial Cities 2025, 2026 | 11 accounts |
| Congreso Nacional sobre Aeronáutica Policial y Gestión del Espacio Aéreo | not checked | none in the app | ES | annual (app) | DFR | Congreso Nacional sobre Aeronáutica Policial y Gestión del Espacio Aéreo 2025 | 11 accounts |
| Journées nationales de la résilience | not checked | none in the app | LU | annual (app) | DFR | Journées nationales de la résilience 2026 | 11 accounts |
| Pelastuspalveluseminaari | not checked | none in the app | FI | annual (app) | DFR | Pelastuspalveluseminaari 2025, 2026 | 11 accounts |
| Björgun | not checked | none in the app | IS | biennial (app) | DFR | Björgun 2026, 2028 | 10 accounts |
| Conférence nationale des Chefs de corps | not checked | none in the app | BE | irregular (app) | DFR | Conférence nationale des Chefs de corps 2025 | 10 accounts |
| Fagforbundets årlige brannkonferanse | not checked | none in the app | NO | annual (app) | DFR | Fagforbundets årlige brannkonferanse 2025, 2026 | 10 accounts |
| NADMEX Afet Yönetimi Fuarı ve Zirvesi | not checked | https://nadmex.com/ | TR | annual (app) | DFR | NADMEX Afet Yönetimi Fuarı ve Zirvesi 2024, 2025, 2026 | 10 accounts |
| SEDEXPO | not checked | https://www.sedexpo.com/ | ES | biennial (app) | DFR | SEDEXPO 2025, 2027 | 10 accounts |
| SEGUREX | not checked | none in the app | PT | annual (app) | DFR | SEGUREX 2025, 2026, 2027 | 10 accounts |
| Trygg & Säker | not checked | none in the app | SE | annual (app) | DFR | Trygg & Säker 2025, 2026 | 10 accounts; priority partner: Milestone Systems |
| jornada especializada en el uso de las nuevas tecnologías aplicadas a los ámbitos de la seguridad y las emergencias | not checked | none in the app | ES | annual (app) | DFR | jornada especializada en el uso de las nuevas tecnologías aplicadas a los ámbitos de la seguridad y las emergencias 2026 | 10 accounts |
| Bogatajevi dnevi zaščite in reševanja | not checked | none in the app | SI | biennial (app) | DFR | Bogatajevi dnevi zaščite in reševanja 2024, 2026 | 9 accounts |
| Celostátní odborná konference ředitelů a zástupců městské a obecní policie | not checked | https://www.magnusregio.cz/poradame/celostatni-odborna-konference-reditelu-a-zastupcu-mestske-a-obecni-policie-2026/ | CZ | annual (app) | DFR | Celostátní odborná konference ředitelů a zástupců městské a obecní policie 2025, 2026 | 9 accounts; priority partner: Genetec |
| Konferencija o upravljanju rizicima od klizišta u Bosni i Hercegovini | not checked | none in the app | BA | annual (app) | DFR | Konferencija o upravljanju rizicima od klizišta u Bosni i Hercegovini 2025 | 9 accounts |
| LocalDrone | not checked | https://lasrozasinnova.es/wp-content/uploads/2026/06/20260610_LASROZAS_NP_JORNADA-LOCAL-DRONE.pdf | ES | annual (app) | DFR | LocalDrone 2026 | 9 accounts |
| Counter UAS Homeland Security Europe | not checked | none in the app | not recorded | annual (app) | DFR | Counter UAS Homeland Security Europe 2024, 2026, 2027 | 8 accounts |
| Security and Defence Day | not checked | none in the app | CZ | annual (app) | DFR | Security and Defence Day 2026, 2027 | 8 accounts |
| UNVEX | not checked | none in the app | ES | biennial (app) | DFR | UNVEX 2026 | 8 accounts |
| jesenski stručni skup Hrvatske vatrogasne zajednice | not checked | none in the app | HR | annual (app) | DFR | jesenski stručni skup Hrvatske vatrogasne zajednice 2025, 2026 | 8 accounts |
| Azyl EXPO | not checked | none in the app | PL | one_off (app) | DFR | Azyl EXPO 2026 | 7 accounts |
| EENA Conference & Exhibition | not checked | none in the app | FI | annual (app) | DFR | EENA Conference & Exhibition 2025, 2026, 2027 | 7 accounts |
| EMS Europe Congress | not checked | none in the app | IE | biennial (app) | DFR | EMS Europe Congress 2025, 2027 | 7 accounts |
| Löggæsla og samfélagið | not checked | none in the app | IS | annual (app) | DFR | Löggæsla og samfélagið 2024, 2025, 2026 | 7 accounts |
| Mission Critical Communications Expo | not checked | none in the app | SE | annual (app) | DFR | Mission Critical Communications Expo 2026 | 7 accounts |
| RIKSKONFERENSEN | not checked | none in the app | SE | annual (app) | DFR | RIKSKONFERENSEN 2026, 2027 | 7 accounts |
| Österreichische Städtetag | not checked | none in the app | AT | annual (app) | DFR | Österreichische Städtetag 2025, 2026, 2027 | 7 accounts |
| Bari SecurCity | not checked | none in the app | IT | annual (app) | DFR | Bari SecurCity 2026 | 6 accounts |
| Beredskabskonferencen | not checked | none in the app | DK | annual (app) | DFR | Beredskabskonferencen 2024, 2026, 2027 | 6 accounts |
| Black Sea Defense and Aerospace | not checked | none in the app | RO | biennial (app) | DFR | Black Sea Defense and Aerospace 2026 | 6 accounts; priority partner: Genetec |
| Dronedge | not checked | https://dronedge.uava.cz/ | CZ | annual (app) | DFR | Dronedge 2025, 2026 | 6 accounts |
| Framtidens skadeplats | not checked | none in the app | SE | annual (app) | DFR | Framtidens skadeplats 2026 | 6 accounts |
| Harjumaa Omavalitsuspäev | not checked | none in the app | EE | annual (app) | DFR | Harjumaa Omavalitsuspäev 2025, 2026 | 6 accounts |
| IDET | not checked | https://www.bvv.cz/idet | CZ | biennial (app) | DFR | IDET 2023, 2025, 2027 | 6 accounts |
| III Congreso Andaluz de Drones en Operaciones Policiales | not checked | none in the app | ES | annual (app) | DFR | III Congreso Andaluz de Drones en Operaciones Policiales 2024, 2025 | 6 accounts |
| Kongres Obrony Cywilnej | not checked | none in the app | PL | annual (app) | DFR | Kongres Obrony Cywilnej 2025, 2026 | 6 accounts |
| North America/Europe Airport Issues Conference | not checked | none in the app | CZ | annual (app) | DFR | North America/Europe Airport Issues Conference 2026, 2027 | 6 accounts; priority partner: Genetec |
| Robežu drošība un pārvaldība | not checked | none in the app | LV | biennial (app) | DFR | Robežu drošība un pārvaldība 2024, 2026 | 6 accounts |
| Tecnosec DRONExpo | not checked | none in the app | ES | annual (app) | DFR | Tecnosec DRONExpo 2025, 2026 | 6 accounts |
| UAS i Civilt Försvar | not checked | none in the app | SE | one_off (app) | DFR | UAS i Civilt Försvar 2026 | 6 accounts |
| V&VN Congres Ambulancezorg | not checked | none in the app | NL | annual (app) | DFR | V&VN Congres Ambulancezorg 2026 | 6 accounts |
| jornada sobre el uso de drones en el sistema portuario | not checked | https://www.ineco.com/ineco/comunicacion/noticias/ineco-participa-en-el-puerto-de-tarragona-en-una-jornada-dedicada-al-uso-de | ES | one_off (app) | DFR | jornada sobre el uso de drones en el sistema portuario 2025 | 6 accounts |
| İHA Destekli Arama-Kurtarma Yarışması | not checked | https://www.iha.com.tr/samsun-haberleri/samsunda-afadin-iha-destekli-arama-kurtarma-yarismasi-basladi-471097117 | TR | annual (app) | DFR | İHA Destekli Arama-Kurtarma Yarışması 2026 | 6 accounts |
| 20 rokov s vami | not checked | none in the app | SK | annual (app) | DFR | 20 rokov s vami 2025 | 5 accounts |
| Air Rescue Forum | not checked | none in the app | PL | one_off (app) | DFR | Air Rescue Forum 2026 | 5 accounts |
| BELÜGYI INNOVÁCIÓS KÉPESSÉGEK SZAKMAI BEMUTATÓ | not checked | none in the app | HU | annual (app) | DFR | BELÜGYI INNOVÁCIÓS KÉPESSÉGEK SZAKMAI BEMUTATÓ 2025 | 5 accounts |
| Bevölkerungsschutzkonferenz | not checked | none in the app | CH | annual (app) | DFR | Bevölkerungsschutzkonferenz 2025 | 5 accounts |
| COLLARIS’ Second Plenary Meeting | not checked | none in the app | SE | annual (app) | DFR | COLLARIS’ Second Plenary Meeting 2024 | 5 accounts |
| Civil Defence Officers Association Conference | not checked | none in the app | IE | annual (app) | DFR | Civil Defence Officers Association Conference 2024, 2025, 2026 | 5 accounts |
| Collaris Network Sweden | not checked | none in the app | SE | annual (app) | DFR | Collaris Network Sweden 2025 | 5 accounts |
| Congreso Nacional de Bomberos | not checked | none in the app | ES | annual (app) | DFR | Congreso Nacional de Bomberos 2025 | 5 accounts |
| Defence24 Days | not checked | none in the app | PL | annual (app) | DFR | Defence24 Days 2025, 2026, 2027 | 5 accounts |
| Droni e aeromobilità: ENEA Brasimone come infrastruttura per affrontare le sfide tecnologiche, regolamentari e operative | not checked | none in the app | IT | annual (app) | DFR | Droni e aeromobilità: ENEA Brasimone come infrastruttura per affrontare le sfide tecnologiche, regolamentari e operative 2026 | 5 accounts |
| Drony ve službách integrovaného záchranného systému | not checked | none in the app | CZ | annual (app) | DFR | Drony ve službách integrovaného záchranného systému 2025 | 5 accounts |
| Erdőtüzek elleni védekezés a Kiskunságon konferencia | not checked | none in the app | HU | annual (app) | DFR | Erdőtüzek elleni védekezés a Kiskunságon konferencia 2025 | 5 accounts |
| Fireforum Congres | not checked | none in the app | BE | biennial (app) | DFR | Fireforum Congres 2024, 2026 | 5 accounts |
| Führungsseminare der Österreichischen Feuerwehr- und Katastrophenschutzakademie (ÖFKAD) | not checked | https://www.bundesfeuerwehrverband.at/oefkad/oefkad-kalender/ | AT | annual (app) | DFR | Führungsseminare der Österreichischen Feuerwehr- und Katastrophenschutzakademie (ÖFKAD) 2026 | 5 accounts |
| Hätäkeskusseminaari | not checked | none in the app | FI | annual (app) | DFR | Hätäkeskusseminaari 2024 | 5 accounts |
| InfoSecurity24 Day | not checked | none in the app | PL | annual (app) | DFR | InfoSecurity24 Day 2025, 2026 | 5 accounts |
| Intertraffic | not checked | https://www.intertraffic.com/amsterdam | NL | biennial (app) | DFR | Intertraffic 2024, 2026, 2028 | 5 accounts |
| Jauno tehnoloģiju risinājumi kā resurss iekšējās drošības stiprināšanai | not checked | none in the app | LV | one_off (app) | DFR | Jauno tehnoloģiju risinājumi kā resurss iekšējās drošības stiprināšanai 2025 | 5 accounts |
| KIELCE IFRE EXPO | not checked | none in the app | PL | annual (app) | DFR | KIELCE IFRE EXPO 2025 | 5 accounts |
| NL Drone Dag | not checked | none in the app | NL | irregular (app) | DFR | NL Drone Dag 2024, 2026 | 5 accounts |
| Netzwerk Symposium BergRETTUNG | not checked | none in the app | AT | annual (app) | DFR | Netzwerk Symposium BergRETTUNG 2025 | 5 accounts |
| SOBRA | not checked | https://www.sejem-sobra.si/za-obiskovalce/odpiralni-cas-in-vstopnice/ | SI | biennial (app) | DFR | SOBRA 2023, 2025, 2027 | 5 accounts |
| Security Forum | not checked | none in the app | ES | annual (app) | DFR | Security Forum 2026 | 5 accounts; priority partner: Genetec |
| Sicherheitstag Liechtenstein | not checked | none in the app | LI | annual (app) | DFR | Sicherheitstag Liechtenstein 2026 | 5 accounts |
| Tilanne- ja johtokeskus- seminaari | not checked | none in the app | FI | annual (app) | DFR | Tilanne- ja johtokeskus- seminaari 2025 | 5 accounts |
| Türkiye İtfaiye Eğitim Akademisi Kuruluş ve Gelecek Vizyonu Çalıştayı | not checked | none in the app | TR | annual (app) | DFR | Türkiye İtfaiye Eğitim Akademisi Kuruluş ve Gelecek Vizyonu Çalıştayı 2026 | 5 accounts |
| Сигурност и безопасност на Черно море | not checked | none in the app | BG | annual (app) | DFR | Сигурност и безопасност на Черно море 2026 | 5 accounts |
| Цивільний захист в умовах війни | not checked | none in the app | UA | annual (app) | DFR | Цивільний захист в умовах війни 2026 | 5 accounts |
| 13. Bundesfachkongress | not checked | none in the app | DE | annual (app) | DFR | 13. Bundesfachkongress 2025, 2026 | 4 accounts |
| All Island Disaster Risk Reduction Conference | not checked | none in the app | IE | annual (app) | DFR | All Island Disaster Risk Reduction Conference 2024, 2026 | 4 accounts |
| Athens Defence Summit | not checked | https://www.grland.com/de/aktuelles/athens-defence-summit-0526/ | GR | annual (app) | DFR | Athens Defence Summit 2026, 2027 | 4 accounts |
| Baltic Sea Region Border Control Cooperation | not checked | none in the app | LV | annual (app) | DFR | Baltic Sea Region Border Control Cooperation 2026 | 4 accounts |
| Brandweerevent | not checked | none in the app | NL | annual (app) | DFR | Brandweerevent 2025, 2026, 2027 | 4 accounts |
| Conference of Directors of Prison and Probation Services | not checked | none in the app | BG | annual (app) | DFR | Conference of Directors of Prison and Probation Services 2024, 2026 | 4 accounts |
| Dan z gasilci | not checked | none in the app | SI | annual (app) | DFR | Dan z gasilci 2025, 2026 | 4 accounts |
| Dani kriznog upravljanja | not checked | none in the app | HR | annual (app) | DFR | Dani kriznog upravljanja 2026 | 4 accounts |
| Dnevi nacionalne varnosti | not checked | none in the app | SI | annual (app) | DFR | Dnevi nacionalne varnosti 2025 | 4 accounts |
| Dni Ministerstva vnútra SR | not checked | none in the app | SK | annual (app) | DFR | Dni Ministerstva vnútra SR 2025, 2026 | 4 accounts |
| Droner som trussel eller mulighet | not checked | none in the app | NO | one_off (app) | DFR | Droner som trussel eller mulighet 2026 | 4 accounts |
| Droniada Future Forum | not checked | none in the app | PL | annual (app) | DFR | Droniada Future Forum 2024 | 4 accounts |
| Feuerwehrkongress speziell für Führungskräfte der Feuerwehren | not checked | none in the app | DE | annual (app) | DFR | Feuerwehrkongress speziell für Führungskräfte der Feuerwehren 2026 | 4 accounts |
| Forum Brandsäkerhet | not checked | https://www.brandskyddsforeningen.se/forum-brandsakerhet-2026/ | SE | annual (app) | DFR | Forum Brandsäkerhet 2025, 2026 | 4 accounts |
| Fuerteventura Drone Summit | not checked | none in the app | ES | annual (app) | DFR | Fuerteventura Drone Summit 2026 | 4 accounts |
| LAT-dagene | not checked | none in the app | NO | annual (app) | DFR | LAT-dagene 2025 | 4 accounts |
| Mezinárodní konference městských policií | not checked | none in the app | CZ | annual (app) | DFR | Mezinárodní konference městských policií 2025 | 4 accounts |
| Nacionalna konferenca o varnosti v lokalnih skupnostih | not checked | none in the app | SI | annual (app) | DFR | Nacionalna konferenca o varnosti v lokalnih skupnostih 2025, 2026 | 4 accounts |
| Národné fórum o C-UAS, obrane a ochrane štátnych hraníc | not checked | none in the app | SK | one_off (app) | DFR | Národné fórum o C-UAS, obrane a ochrane štátnych hraníc 2026 | 4 accounts |
| Ochrana obyvatelstva | not checked | https://www.spbi.cz/konference/ochrana-obyvatelstva/ | CZ | annual (app) | DFR | Ochrana obyvatelstva 2024, 2025, 2026, 2027 | 4 accounts |
| Odborná konferencia mestských a obecných polícií Slovenskej republiky | not checked | https://www.seredonline.sk/2025/10/03/odborna-konferencia-mestskych-a-obecnych-policii-sr/ | SK | annual (app) | DFR | Odborná konferencia mestských a obecných polícií Slovenskej republiky 2025, 2026 | 4 accounts |
| POLSECURE | not checked | none in the app | PL | biennial (app) | DFR | POLSECURE 2024, 2026 | 4 accounts |
| Pelastustoimen ajankohtaispäivät | not checked | none in the app | FI | annual (app) | DFR | Pelastustoimen ajankohtaispäivät 2025, 2026 | 4 accounts |
| Rallye Rejvíz | not checked | none in the app | CZ | annual (app) | DFR | Rallye Rejvíz 2025 | 4 accounts |
| Razvoj operativnih sposobnosti za velike nesreće i katastrofe | not checked | none in the app | HR | one_off (app) | DFR | Razvoj operativnih sposobnosti za velike nesreće i katastrofe 2026 | 4 accounts |
| Salon des maires | not checked | none in the app | FR | annual (app) | DFR | Salon des maires 2024, 2025, 2026 | 4 accounts |
| Samfunnssikkerhetskonferansen | not checked | none in the app | NO | annual (app) | DFR | Samfunnssikkerhetskonferansen 2025 | 4 accounts |
| Skogsbrand | not checked | none in the app | SE | annual (app) | DFR | Skogsbrand 2026 | 4 accounts |
| SäkerhetsDagen | not checked | https://sakerhetsbranschen.confetti.events/arets-stora-sakerhetshandelse-sakerhetsdagen-2026 | SE | annual (app) | DFR | SäkerhetsDagen 2025, 2026, 2027 | 4 accounts |
| Taktiskais pārspēks | not checked | none in the app | LV | annual (app) | DFR | Taktiskais pārspēks 2026 | 4 accounts |
| UAS Forum Sweden | not checked | none in the app | SE | annual (app) | DFR | UAS Forum Sweden 2025, 2026, 2027 | 4 accounts |
| Viranomaispäivät | not checked | https://www.esri.fi/fi-fi/tietoa-meista/tapahtumat/intro | FI | annual (app) | DFR | Viranomaispäivät 2026, 2027 | 4 accounts |
| Vnitřní bezpečnost a odolnost státu | not checked | none in the app | CZ | annual (app) | DFR | Vnitřní bezpečnost a odolnost státu 2024 | 4 accounts |
| XCity Balkans | not checked | none in the app | BG | annual (app) | DFR | XCity Balkans 2026 | 4 accounts |
| congrès national des sapeurs-pompiers | not checked | https://mondialsp2027.pompiers.fr/ | FR | annual (app) | DFR | congrès national des sapeurs-pompiers 2024, 2025, 2026, 2027 | 4 accounts |
| Červený kohout | not checked | none in the app | CZ | annual (app) | DFR | Červený kohout 2025, 2026, 2027 | 4 accounts |
| семинар за тактическо наблюдение на границата чрез използване на безпилотни летателни системи | not checked | none in the app | BG | annual (app) | DFR | семинар за тактическо наблюдение на границата чрез използване на безпилотни летателни системи 2025 | 4 accounts |

### 5b. Events with a priority partner (fewer than 4 accounts)

| Show | Organiser | Official website | Country/city | Cadence | SSP / DFR / both | In the app | Why on the list |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AAA National Conference | not checked | https://airports.asn.au/national-conference/ | AU | annual (app) | SSP | AAA National Conference 2025, 2026 | priority partner: MSS Security |
| AAAE Annual Conference | not checked | none in the app | US | annual (app) | SSP | AAAE Annual Conference 2026, 2027 | priority partner: Genetec |
| ACA Winter Conference | not checked | none in the app | US | annual (app) | SSP | ACA Winter Conference 2026, 2027 | priority partner: Genetec |
| AI in Critical Infrastructure | not checked | none in the app | GB | annual (app) | SSP | AI in Critical Infrastructure 2026 | priority partner: Milestone Systems |
| APCO Canada | not checked | https://apco.ca/ | CA | annual (app) | SSP | APCO Canada 2026, 2027 | priority partner: Genetec |
| AfricaCom | not checked | https://africatechfestival.com/ | ZA | annual (app) | SSP | AfricaCom 2024, 2027 | priority partner: FS Systems |
| Annual CITE Conference | not checked | https://events.cite.org/exhibitor-prospectus-2027.cfm | US | annual (app) | SSP | Annual CITE Conference 2026, 2027 | priority partner: Genetec |
| Autonomous Vehicle Tech Expo | not checked | none in the app | DE | annual (app) | SSP | Autonomous Vehicle Tech Expo 2026, 2027 | priority partner: Milestone Systems |
| Brightlands Symposium | not checked | none in the app | NL | annual (app) | SSP | Brightlands Symposium 2026 | priority partner: LUGN Security |
| CAMPROSA | not checked | https://camprosa.co.za/ | ZA | annual (app) | SSP | CAMPROSA 2024, 2025, 2026 | priority partner: FS Systems |
| CIN Leadership Forum | not checked | none in the app | GB | irregular (app) | SSP | CIN Leadership Forum 2026 | priority partner: Milestone Systems |
| Canasa Central | not checked | https://securitycanada.com/ | CA | annual (app) | SSP | Canasa Central 2027 | priority partner: Genetec |
| Canasa East | not checked | https://securitycanada.com/ | CA | annual (app) | SSP | Canasa East 2026, 2027 | priority partner: Genetec |
| Canasa West | not checked | https://securitycanada.com/ | CA | annual (app) | SSP | Canasa West 2027 | priority partner: Genetec |
| Client & Supplier Event | not checked | none in the app | ZA | annual (app) | SSP | Client & Supplier Event 2024, 2025 | priority partner: FS Systems |
| Criminaliteit in transport en logistiek | not checked | none in the app | NL | annual (app) | SSP | Criminaliteit in transport en logistiek 2026 | priority partner: LUGN Security |
| EIT Urban Mobility North Summit | not checked | none in the app | NO | annual (app) | SSP | EIT Urban Mobility North Summit 2026 | priority partner: Milestone Systems |
| ENERGIA.TEC | not checked | none in the app | GR | annual (app) | SSP | ENERGIA.TEC 2026, 2028 | priority partner: Adesco |
| FETC Conference | not checked | https://www.fetc.org/2026-press-releases/fetc-2026-draws-education-decision-makers-sets-new-standard-student-engagement | US | annual (app) | SSP | FETC Conference 2026, 2027 | priority partner: Genetec |
| GAMEIS Conference | not checked | none in the app | US | annual (app) | SSP | GAMEIS Conference 2026, 2027 | priority partner: Genetec |
| GTC Berlin | not checked | none in the app | DE | annual (app) | SSP | GTC Berlin 2026 | priority partner: Milestone Systems |
| HEFMA Conference | not checked | none in the app | ZA | annual (app) | SSP | HEFMA Conference 2024, 2026 | priority partner: FS Systems |
| IPMI Conference & Expo | not checked | none in the app | US | annual (app) | SSP | IPMI Conference & Expo 2026, 2027 | priority partner: Genetec |
| InCabin.Sensing Europe | not checked | none in the app | DE | annual (app) | SSP | InCabin.Sensing Europe 2026, 2027 | priority partner: Milestone Systems |
| NACCU Annual Conference | not checked | none in the app | US | annual (app) | SSP | NACCU Annual Conference 2026, 2027 | priority partner: Genetec |
| National Intercollegiate Athletics Safety and Security Forum | not checked | https://ncs4.usm.edu/2024/08/04/national-intercollegiate-athletics-safety-and-security-forum-2/ | US | biennial (app) | SSP | National Intercollegiate Athletics Safety and Security Forum 2025, 2027 | priority partner: Genetec |
| National Sports Safety and Security Conference & Exhibition | not checked | none in the app | US | annual (app) | SSP | National Sports Safety and Security Conference & Exhibition 2026, 2027 | priority partner: Genetec |
| Open Dag van Securitas Technology | not checked | none in the app | NL | annual (app) | SSP | Open Dag van Securitas Technology 2026 | priority partner: LUGN Security |
| PDAC Convention | not checked | none in the app | CA | annual (app) | SSP | PDAC Convention 2025, 2027 | priority partner: ExoDrone |
| Police Summit : A 360° View on the Future of Policing | not checked | none in the app | BE | irregular (app) | DFR | Police Summit : A 360° View on the Future of Policing 2025 | 1 accounts; priority partner: Milestone Systems |
| RILA Retail Asset Protection Conference | not checked | none in the app | US | annual (app) | SSP | RILA Retail Asset Protection Conference 2026, 2027 | priority partner: Genetec |
| SCEWC | not checked | https://www.smartcityexpo.com/ | ES | annual (app) | DFR | SCEWC 2025, 2026, 2027 | 3 accounts; priority partner: Milestone Systems, Genetec |
| TACUPA Annual Conference | not checked | none in the app | US | annual (app) | SSP | TACUPA Annual Conference 2025, 2026 | priority partner: Genetec |
| TEFMA conference | not checked | none in the app | AU | annual (app) | SSP | TEFMA conference 2024, 2027 | priority partner: MSS Security |
| Western Cape Cluster Seminar | not checked | none in the app | ZA | annual (app) | SSP | Western Cape Cluster Seminar 2025, 2026 | priority partner: FS Systems |
| World Defense Show | not checked | https://www.worlddefenseshow.com/en | SA | annual (app) | SSP | World Defense Show 2024, 2026, 2028 | priority partner: AISC |
| World Game Protection Conference | not checked | none in the app | US | annual (app) | SSP | World Game Protection Conference 2026, 2027 | priority partner: Genetec |
| workshop and demonstration at Twente Airport | not checked | none in the app | NL | annual (app) | SSP | workshop and demonstration at Twente Airport 2025 | priority partner: LUGN Security |

### 5c. A priority partner's own events

Milestone Systems organises these itself (partner days, developer summits). They are listed because the query returns them; I suggest they stay out of the major-events batches.

| Show | Organiser | Official website | Country/city | Cadence | SSP / DFR / both | In the app | Why on the list |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MILESTONE TECHNOLOGY DAY BENELUX | not checked | none in the app | NL | annual (app) | SSP | MILESTONE TECHNOLOGY DAY BENELUX 2025, 2026 | priority partner: Milestone Systems |
| MILESTONE TECHNOLOGY DAY EGYPT | not checked | none in the app | EG | one_off (app) | SSP | MILESTONE TECHNOLOGY DAY EGYPT 2025 | priority partner: Milestone Systems |
| MILESTONE TECHNOLOGY DAY POLAND | not checked | none in the app | PL | annual (app) | SSP | MILESTONE TECHNOLOGY DAY POLAND 2025, 2026 | priority partner: Milestone Systems |
| MILESTONE TECHNOLOGY DAY QATAR | not checked | none in the app | QA | annual (app) | SSP | MILESTONE TECHNOLOGY DAY QATAR 2025 | priority partner: Milestone Systems |
| MILESTONE TECHNOLOGY DAY ROMANIA | not checked | none in the app | RO | annual (app) | SSP | MILESTONE TECHNOLOGY DAY ROMANIA 2025 | priority partner: Milestone Systems |
| MILESTONE XPERIENCE DAYS Benelux | not checked | none in the app | NL | annual (app) | SSP | MILESTONE XPERIENCE DAYS Benelux 2024 | priority partner: Milestone Systems |
| MILESTONE XPERIENCE DAYS DACH | not checked | none in the app | DE | annual (app) | SSP | MILESTONE XPERIENCE DAYS DACH 2024, 2025 | priority partner: Milestone Systems |
| MILESTONE XPERIENCE DAYS Egypt | not checked | none in the app | EG | annual (app) | SSP | MILESTONE XPERIENCE DAYS Egypt 2024 | priority partner: Milestone Systems |
| MILESTONE XPERIENCE DAYS France | not checked | none in the app | FR | annual (app) | SSP | MILESTONE XPERIENCE DAYS France 2024 | priority partner: Milestone Systems |
| MILESTONE XPERIENCE DAYS Italia | not checked | none in the app | IT | annual (app) | SSP | MILESTONE XPERIENCE DAYS Italia 2024 | priority partner: Milestone Systems |
| MILESTONE XPERIENCE DAYS Middle East in Dubai | not checked | none in the app | AE | annual (app) | SSP | MILESTONE XPERIENCE DAYS Middle East in Dubai 2024, 2025 | priority partner: Milestone Systems |
| MILESTONE XPERIENCE DAYS Nordics | not checked | none in the app | SE | annual (app) | SSP | MILESTONE XPERIENCE DAYS Nordics 2024, 2025 | priority partner: Milestone Systems |
| MILESTONE XPERIENCE DAYS SOUTH PACIFIC | not checked | none in the app | AU | annual (app) | SSP | MILESTONE XPERIENCE DAYS SOUTH PACIFIC 2026 | priority partner: Milestone Systems |
| MILESTONE XPERIENCE DAYS Saudi Arabia | not checked | none in the app | SA | annual (app) | SSP | MILESTONE XPERIENCE DAYS Saudi Arabia 2024, 2025 | priority partner: Milestone Systems |
| MILESTONE XPERIENCE DAYS United Kingdom | not checked | none in the app | GB | annual (app) | SSP | MILESTONE XPERIENCE DAYS United Kingdom 2024, 2025 | priority partner: Milestone Systems |
| Milestone Developer Summit | not checked | none in the app | DK | annual (app) | SSP | Milestone Developer Summit 2025, 2026 | priority partner: Milestone Systems |
| Milestone XPerience Days Asia and SPAC | not checked | none in the app | ID | annual (app) | SSP | Milestone XPerience Days Asia and SPAC 2024 | priority partner: Milestone Systems |
| Milestone XPerience Days USA | not checked | https://milestone-events.captello.com/ | US | annual (app) | SSP | Milestone XPerience Days USA 2026, 2027 | priority partner: Milestone Systems |

## Proposed batch order (5 series a batch, SSP-heavy first)

ISC West, ISC East and ISC Brasil are done (ISC pass). Rows marked "not confirmed" start with the organiser's own site or a Wayback copy of it; if that fails, the series is dropped and noted.

| Batch | Series | Note |
| --- | --- | --- |
| 1 (running) | GSX, ASIS Europe, IFSEC International (with FIREX), International Security Expo, The Security Event | UK and ASIS. IFSEC first settles whether 2025 and 2026 ran. |
| 2 | Intersec, Intersec Saudi Arabia, Intersec Europe, Security Essen, Perimeter Protection | Messe Frankfurt, Messe Essen, NürnbergMesse; Genetec and Milestone at most. |
| 3 | Expoprotection, APS, Milipol Paris, FireSafety & Security Event (with its Congres), Infopol Xpo | France, Netherlands and Belgium (SSP countries). |
| 4 | Danish Security Fair, Sectech Norge, FinnSec, Skydd, Securex (with PROTEGA) | Nordic and Polish security fairs. |
| 5 | ESX, TMA Annual Meeting, Securing New Ground, NRF Protect, Security TWENTY | US and UK security industry, remote monitoring topic. |
| 6 | SICUR, SICUREZZA, Expo Seguridad México (with Monterrey), Security Exhibition & Conference, Secutech | Remaining flagships. |
| 7 | IACP Annual Conference and Exposition, IACP Technology Conference, APCO Annual Conference & Expo, FDIC International, Fire-Rescue International | US public safety. |
| 8 | GPEC (with GPEC digital), INTERSCHUTZ, Eurosatory, Enforce Tac, Security & Policing | European public safety. |
| 9 | XPONENTIAL, XPONENTIAL Europe, Commercial UAV Expo, Amsterdam Drone Week (past editions only), DRONERESPONDERS NACON | Drones. |
| 10 | Critical Communications World, BAPCO, PMRExpo, Emergency Services Show, The Emergency Tech Show | Critical communications and UK emergency services. |
| 11 | eRIC (join the two series), BEDEX, Dronevision, RETTmobil International, World Police Summit | Benelux, German and Gulf public safety. |
| 12 | Milipol Qatar, Milipol TechX (MTX), Milipol India, Sikringskonferansen, Sikkerhedsdagen | Milipol network and Nordic conferences. |
| 13 (owner to decide) | Intersec Buenos Aires, Intersec Shanghai, Secutech India, Secutech Vietnam, Secutech Thailand | Outside our countries; listed because they are in the organisers' portfolios. |
| 14 (owner to decide) | Adria Security Summit, Bulgarian Security Summit, Romanian Security Summit, IFSEC India | Messe Frankfurt partner summits and IFSEC India. |

Group 5 (already in the app) is not batched; the owner can move any of its series into a batch.

## Needs the owner's decision

1. **Approve the list** (groups 1 to 4) and the batch order.
2. **Batches 13 and 14:** keep or drop the shows outside our countries.
3. **Group 5:** whether any in-app series gets the full treatment (for example European Police Congress, REAS, Dronitaly, Trygg & Säker, POLSECURE, UNVEX, congres crisisbeheersing).
4. **Group 5c:** confirm Milestone's own events stay out.
