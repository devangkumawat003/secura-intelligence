# Poland: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show PL <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Laws were read from the consolidated texts (tekst jednolity) published as PDFs by the Sejm's ELI API (`api.sejm.gov.pl/eli/acts/DU/<year>/<position>/text.pdf`), the same files ISAP serves. Amounts are PLN (zł) as printed; Polish pages write thousands with a space (170 000 zł) and decimals with a comma; TED records print plain digits (545596.03 PLN). TED records do not say whether an amount includes VAT ⚠. No AI reading: every page was saved with the reader off.

## Summary
- **Poland already has DJI docks in public-safety hands, but mostly at volunteer and municipal level, bought with EU money.** OSP Bodzanowice (a volunteer fire brigade in Gmina Olesno) received on 10 June 2026 "dwa bezzałogowe statki powietrzne DJI Enterprise Matrice 4TD wraz ze stacją dokującą DJI Dock 3", worth 117 095,84 zł, 95,19% paid by the regional EU programme (the town's own page) `8344053a`. In the Beskidy, Gmina Węgierska Górka bought for itself and Gmina Lipowa, among other kit, "1 bezzałogowy statek powietrzny z bazą dokującą" each, awarded to SNH GROUP Sp. z o.o. (TED 615950-2026, 441261.7 PLN for the notice) `e6152c18`; Lipowa's set is "wyposażono w stację dokującą DJI Dock 3" (local news) `66c2b787`. Gmina Rajcza tendered the same set in June 2026 `2743e3e8`; no award was found ⚠.
- **The strongest named user is TOPR (Tatra mountain rescue): a six-month test of three DJI Dock 3 and one DJI Dock 4.** The stations stood at the TOPR headquarters in Zakopane and two mountain huts; "drony DJI Matrice 4TD i 5TD" flew from them, supplied for the test by the dealer INNPRO (trade news) `6e4dc7a0`, `de4ba1b8`. DJI's own release says TOPR "rozpoczął niedawno program pilotażowy" with the Dock 4 `2d4265a8`. TOPR names next sites, "rejon IMGW na Kasprowym Wierchu" and two more huts, "być może już w przyszłym roku" `6e4dc7a0`. Bought or lent after the test is not on any page ⚠.
- **The State Fire Service (PSP) is training on DJI docks and building drone groups in every county.** KW PSP Gdańsk trained its drone teams on "stacji dokującej DJI Dock 3 wraz z dronem DJI Matrice 4TD oraz systemem zarządzania lotami DJI FlightHub 2" (24.02.2026, official page) `a1f5375e`. On 29.08.2025 the PSP chief approved drone groups "Grup Dronowych KSRG (GD KSRG) na poziomie powiatowym" `4ae31e00`. Whether any PSP unit owns a dock is not on a page ⚠. No police dock and no police DFR pilot in Poland were found ⚠; Polish DFR pages are vendor and sponsored texts `9a2398b8`, `ee00872a`.
- **No Polish ban on DJI or Chinese drones was found, and public bodies keep buying DJI.** The police bought DJI Matrice 200 v2 in 2019 and DJI again in 2020 through Dilectro (news) `0138e3c4`. Since 2026 the cybersecurity law lets the digital minister declare a "dostawcy sprzętu lub oprogramowania za dostawcę wysokiego ryzyka" for key and important entities, which must then stop and phase out that vendor's ICT products (art. 67b, 67c; act of 23 Jan 2026) `8ba66e58`. No decision naming DJI was found ⚠. The government security centre RCB warned officials about DJI drones in 2022, per news; the document is not public ⚠ `10a8182f`.
- **Police, Border Guard and PSP drones are state aircraft under new rules in force since 1 Oct 2026, with BVLOS through an agreement with PAŻP.** A Polish state aircraft includes aircraft of "Policji i Straży Granicznej oraz bezzałogowy statek powietrzny używany przez jednostki organizacyjne Państwowej Straży Pożarnej" (Prawo lotnicze art. 2 pkt 2 lit. b, version in force from 1 Oct 2026) `0e5e9489`. BVLOS flights of the police, Border Guard, PSP, customs (KAS), forest guard and water and mountain rescue follow a ministerial regulation and are flown "na podstawie porozumienia z Polską Agencją Żeglugi Powietrznej" (art. 156g ust. 5) `0e5e9489`. OSP and towns are civil operators under EU 2019/947 and ULC permits `4bf11fad`, `6d99080b`. No rule names a dock ⚠.
- **Money bands: the national floor rose to 170,000 PLN on 1 Jan 2026.** The law replaced "„130 000 złotych”" with "„170 000 złotych”" in art. 2 of the procurement law (Prawo zamówień publicznych, Pzp) `94bef233`, in force "z dniem 1 stycznia 2026 r." `94bef233`. EU thresholds for 2026 and 2027: 603 400 zł for central government supplies and 930 960 zł for other buyers, at "4,31" PLN per euro `27881f0f`. Under the floor, towns write their own rules; three samples ask for no procedure up to 20 000 to 80 000 zł and a request for offers to "co najmniej dwóch Wykonawców" above 80 000 zł `4c621ff8`, `9f51dae2`, `9e9b4d7a`. One dock set (117 095,84 zł) fits under the floor `8344053a`.
- **Recommendation:** Start with the bodies that already fly or tested DJI docks, reached through the DJI dealers that supplied them (INNPRO, SNH Group):
  - TOPR (three Dock 3, one Dock 4, INNPRO) for the next Tatra sites `6e4dc7a0`;
  - the Beskidy towns Węgierska Górka, Lipowa and Rajcza, and OSP Bodzanowice with its Olesno project partners (SNH Group) `e6152c18`, `2743e3e8`, `8344053a`;
  - KW PSP Gdańsk, whose drone teams trained on Dock 3 `a1f5375e`.
  Then watch PSP's county drone groups (GD KSRG) and the 13 000 000 tys. zł modernisation programme for 2026 to 2029 for the first PSP or police dock buy `4ae31e00`, `27d3cc6a`. The national police and Border Guard buy hand-flown drones in lots through NAVIGATE and DILECTRO `d5d15bb3`, `031d5a3c`; no dock appears in their notices ⚠.

## A. Country basics

### A1. Languages
- "W Rzeczypospolitej Polskiej językiem urzędowym jest język polski" (Konstytucja art. 27) `0bb1bb22`. The language law makes Polish the official language of constitutional bodies and local government bodies (art. 4) `64f23266`.
- Kashubian is the one regional language: "Językiem regionalnym w rozumieniu ustawy jest język kaszubski" (minorities law, art. 19) `70818f57`.
- A minority language may be an auxiliary language (język pomocniczy) before a gmina's bodies only where that minority is "nie mniejsza niż 20 % ogólnej liczby" of residents (art. 9) `70818f57`.
- For search: Polish everywhere ⚠ (our judgement; no German or Kashubian agency page was looked for).

### A2. Levels of government
- "Podstawową jednostką samorządu terytorialnego jest gmina" (Konstytucja art. 164) `0bb1bb22`.
- Counts on 1 January 2025 (GUS): "16 województw, 314 powiatów i 66 miast na prawach powiatu, 2479 gmin" `1ea40a53`.
- **Gmina:** the council (rada gminy) adopts the budget: "uchwalanie budżetu gminy" (art. 18) `8c08fb6b`. The executive (wójt, burmistrz or prezydent miasta) carries out the council's resolutions and the budget: "wykonywanie budżetu" (art. 30) `8c08fb6b`.
- **Joint bodies:** "gminy mogą tworzyć związki międzygminne" (art. 64) and may sign agreements to entrust a task to one of them (porozumienia międzygminne, art. 74) `8c08fb6b`. Example: the Lęborski Związek Powiatowo-Gminny buys under its own name on TED ⚠ (seen in the TED listing, notice not saved).
- **Powiat:** "Powiat wykonuje określone ustawami zadania publiczne o charakterze ponadgminnym" (art. 4) `d4b99a60`. **Województwo:** sets "strategię rozwoju województwa" (art. 11) `a7c202f4` and runs the regional EU programmes, for example the "Fundusze Europejskie dla Opolskiego" programme `8344053a`.
- **State in the region:** the voivode (wojewoda) is the government's arm; the regional police chief acts "w jego imieniu" in many matters (Police law art. 6) `a48f2d0e`.

### A3. Reforms in the last 5 years
- **Procurement floor 130 000 zł to 170 000 zł** from 1 Jan 2026 (ustawa z dnia 25 lipca 2025 r., Dz. U. 2025 poz. 1173) `94bef233`, `25717da1`.
- **Civil protection law:** the ustawa o ochronie ludności i obronie cywilnej of 5 Dec 2024 "wchodzi w życie z dniem 1 stycznia 2025 r." (with exceptions) `22addf12`. It sets aside every year "nie niższej niż 0,3 % produktu krajowego brutto" for civil protection and civil defence (art. 155) `22addf12`. Voivodes now buy drones under it: Mazowiecki Urząd Wojewódzki tendered "4 bezzałogowych statków powietrznych" for "zadań z zakresu ochrony ludności i obrony cywilnej" (TED 517232-2026) `b91c5121`.
- **Volunteer fire law:** OSP now have their own act, the ustawa z dnia 17 grudnia 2021 r. o ochotniczych strażach pożarnych `f8910b71`. OSP "są podmiotami ochrony ludności i obrony cywilnej" (art. 1) `f8910b71`.
- **Border Guard branches redrawn** by the regulation of 16 June 2026: nine oddziały, and the area around Siedlce moved to the Nadbużański Oddział (§ 1, § 2) `32e9fcc5`.
- **State aviation of the police and Border Guard:** the ustawa z dnia 29 maja 2026 r. "o zmianie niektórych ustaw w związku z uregulowaniem funkcjonowania lotnictwa służb porządku publicznego" `78b05a75`; the Prawo lotnicze text says it "wejdzie w życie z dniem 1 października 2026 r." `0e5e9489`. It gives the national police and Border Guard chiefs the supervision of their own aviation (art. 1 ust. 6a) `0e5e9489`.
- **High-risk vendors:** the cybersecurity amendment of 23 Jan 2026 (published 2 Mar 2026) adds the procedure to name a "dostawcę wysokiego ryzyka" (art. 67b) `8ba66e58`; it "wchodzi w życie po upływie miesiąca od dnia ogłoszenia" `8ba66e58`.
- **Modernisation programme 2026 to 2029** for the police, Border Guard, PSP and the state protection service (SOP), in force "z dniem 1 stycznia 2026 r." `27d3cc6a`.

### A4. EU
- Poland is an EU member. The procurement law implements "dyrektywę Parlamentu Europejskiego i Rady 2014/24/UE" and the utilities and defence directives `25717da1`. The EU thresholds in PLN are published by the UZP president in Monitor Polski (art. 3 ust. 3) `25717da1`; for 2026 and 2027 see block E `27881f0f`.
- Civil drones follow EU 2019/947, which Prawo lotnicze cites directly (art. 2 pkt 1b) `0e5e9489`.

## B. The accounts, per segment
| Segment | Bodies | Count | Legal buyer? | Proof |
| --- | --- | --- | --- | --- |
| Police | Komenda Główna Policji (KGP), komendy wojewódzkie, the Komenda Stołeczna Policji (Warsaw), komendy powiatowe (miejskie) (Police law art. 6, 6b, 6c) | 16 KWP plus KSP ⚠ (the saved list page lost its entries) | Yes: KGP, KSP and KWP each tender on TED (KGP 849007-2025, KSP 472966-2026, KWP Poznań 659232-2026, KWP Lublin 678765-2025) | `a48f2d0e`, `d5d15bb3`, `526befb2`, `94e87213`, `1804a698` |
| Police aviation | Lotnictwo Policji: "pięcioma wielozadaniowymi śmigłowcami S-70i Black Hawk" and other helicopters; sections at the KWP | One | KGP ⚠ | `5aea6216` |
| Fire, state | Komenda Główna PSP, one komenda wojewódzka PSP per województwo (list with chiefs), komendy powiatowe and miejskie | 16 KW PSP (our count of the list ⚠); county commands ⚠ | KW PSP and KM PSP buy (KM PSP Stołeczna on TED; NIK audited procurement in the kujawsko-pomorskie PSP) | `5f83387c`, `b8ec9250` |
| Fire, volunteer | Ochotnicze straże pożarne: "jednostki ochrony przeciwpożarowej będące stowarzyszeniami" (OSP law art. 1); some are in the national rescue system KSRG | ⚠ (the KSRG list page was saved without its list) | Yes, an OSP can buy itself (OSP Mścice, TED 706036-2025), but the gmina usually provides equipment (art. 10) | `f8910b71`, `94fb4caf`, `d37229c0` |
| Civil protection | "organami ochrony ludności" at state, voivode, powiat and gmina level (civil protection law) | ⚠ | Voivodes buy (Mazowiecki Urząd Wojewódzki) | `22addf12`, `b91c5121` |
| Mountain rescue | GOPR, an association with "siedmiu Grup Regionalnych"; TOPR in the Tatras, both named in the mountain safety law | 7 GOPR groups plus TOPR | Yes (associations) | `6f72a009`, `b642b5b5` |
| Water rescue | Bodies with the interior minister's consent ("zgodę ministra właściwego do spraw wewnętrznych", art. 12), for example WOPR with units per województwo | ⚠ | Yes (associations) ⚠ | `23d05c63`, `60f6c8ef` |
| Air ambulance | Lotnicze Pogotowie Ratunkowe (LPR), "w dwudziestu jeden bazach stałych" | 21 bases | LPR (state body under the health ministry) ⚠ | `c0187c3b` |
| Border guard | Komenda Główna SG and nine oddziały (regulation of 16 June 2026) | 9 | Yes (Podlaski Oddział SG on TED, 611180-2025) | `32e9fcc5`, `718031f5`, `031d5a3c` |
| Customs | Krajowa Administracja Skarbowa (KAS): organs listed in art. 11; izby administracji skarbowej and urzędy celno-skarbowe | ⚠ (the saved list page held only cookie text) | Yes (Izba Administracji Skarbowej w Warszawie, TED 606069-2025, for the Mazowiecki Urząd Celno-Skarbowy) | `1357bb0d`, `c2688d65` |
| Prisons | Służba Więzienna: Centralny Zarząd, okręgowe inspektoraty, zakłady karne and areszty śledcze (structure page) | ⚠ | ⚠ | `e8554a94`, `1ba2dc95` |
| Military police | Żandarmeria Wojskowa (own law, art. 4 tasks); its own drone register (Prawo lotnicze art. 43) | One | Oddział Zabezpieczenia ŻW tenders on TED ⚠ (seen in the listing, not saved) | `ad5b62f0`, `0e5e9489` |
| Municipal guards | "straż gminna"; where the executive is a burmistrz or prezydent the guard is called "straż miejska" (art. 1, 2) | ⚠ | Yes: Straż Miejska Miasta Krakowa bought a drone command vehicle with two drones (TED 617526-2026) | `56f37cd7`, `d49ef19c` |
| Ports | Ports of basic importance: "porty morskie w Gdańsku, Gdyni, Szczecinie i Świnoujściu" (ports law) | 4 ports | Port authorities ⚠ | `a4c9a16c` |
| Airspace and airports | PAŻP runs drone airspace (DroneTower, PansaUTM); PAŻP bought drones in 13 parts (TED 336129-2026) | One | Yes | `e2bc44ad`, `600291b3` |
| Forestry | Lasy Państwowe: Dyrekcja Generalna, "regionalne dyrekcje Lasów Państwowych", "nadleśnictwa" (forest law art. 32); ZUP LP in Łódź buys drones for all units | 12 RDLP on the first page of the list ⚠ (list paged) | ZUP LP (TED 669480-2026) | `3d09eddd`, `fa2a32a4`, `4c46a467` |
| Municipalities | Gminy, powiaty, województwa | 2479; 380 powiaty (314 plus 66 cities with powiat rights, our sum ⚠); 16 | Yes | `1ea40a53` |

## C. The buying hierarchy: how a drone gets asked for, approved and bought

### Gminy (and the OSP they equip)
1. **Who pays for OSP kit:** the gmina provides OSP with "obiekty, tereny, pojazdy i sprzęt specjalistyczny" as its own task (OSP law art. 10) `f8910b71`. The state budget shares costs of KSRG units (fire law art. 33) `1e2f849c`.
2. **Budget:** the executive (zarząd) alone proposes the budget resolution (finance law art. 233) and sends the draft to the council and the regional audit chamber (regionalna izba obrachunkowa) "do dnia 15 listopada" (art. 238) `1ce0e6f7`. The council adopts it before the year starts, at the latest "do dnia 31 stycznia" (art. 239) `1ce0e6f7`.
3. **Purchase plan:** within 30 days of the budget, public buyers publish a "plan postępowań o udzielenie zamówień" in the BZP and on their site (Pzp art. 23) `25717da1`.
4. **Who signs:** the wójt signs alone, but a deal creating money obligations needs the "kontrasygnata skarbnika gminy" (gmina law art. 46) `8c08fb6b`.
5. **Example:** OSP Bodzanowice's DJI Dock 3 set came through a project led by Gmina Olesno with the Powiat Oleski and several OSP as partners, paid by the regional EU programme (umowa FEOP.02.03-IZ.00-0003/24) `8344053a`.
6. **Signing limits (C9), three town rules sampled (all 2026, under the 170 000 zł floor, net of VAT):**
   - Mszczonów: up to 80 000,00 zł "bez dodatkowych procedur"; above 80 000,00 zł a request for offers "kierowanego do co najmniej dwóch Wykonawców" `4c621ff8`;
   - Adamów: up to 30 000 zł a simple order; 30 000 to 80 000 zł a price check "wśród co najmniej 2 Wykonawców"; 80 000 to 170 000,00 zł a further band `9f51dae2`;
   - Górno: bands below 20 000 zł, 20 000 to 80 000 zł and above 80 000 zł `9e9b4d7a`.
   The range is a free hand up to 20 000 to 80 000 zł, then a two-offer check up to 170 000 zł ⚠ (three samples, all small towns).

### State services (Police, PSP, Border Guard)
1. **Money:** "Koszty związane z funkcjonowaniem Policji są pokrywane z budżetu państwa" (Police law art. 13) `a48f2d0e`.
2. **Local money for the police:** local governments, state bodies, associations and others "mogą uczestniczyć w pokrywaniu wydatków inwestycyjnych" and purchases of police units (art. 13 ust. 3) `a48f2d0e`. Such money flows into the "Fundusz Wsparcia Policji", a state earmarked fund with central and regional parts (art. 13 ust. 4c, 4d) `a48f2d0e`. PSP has the same: "Fundusz Wsparcia Państwowej Straży Pożarnej" (PSP law art. 19e) `36089d9e`.
3. **Who signs inside KGP (2022 rule, still written for the old 130 000 zł floor):** up to 5 000,00 zł the head of unit's documented consent; 5 000,00 to 10 000,00 zł a market check; 10 000,00 to 30 000,00 zł a written request approved by the head of unit (Zarządzenie nr 82 KGP, § 57) `85e234b6`. Requests are approved by the unit head below 130 000 zł and by the "Zastępca Komendanta Głównego Policji" above (same order) `85e234b6`.
4. **National buys in lots:** KGP bought drones "z podziałem na 5 zadań", from FPV to tactical class, awarded to NAVIGATE Sp. z o.o. and DILECTRO Sp. z o.o. for 545596.03 PLN (TED 849007-2025) `d5d15bb3`.
5. **National drone plans:**
   - PSP: drone groups at county level (GD KSRG) and specialist groups (SGD PSP) at regional and national level, approved 29.08.2025 `4ae31e00`. In March 2025 the PSP chief said "Każda komenda miejska i powiatowa PSP będzie realizowała zadania w zakresie podstawowym" `31ebf9c0`.
   - Border Guard: about 50 drones in 2024, and branches asked for "około setki wirnikowców i ośmiu płatowców" (Sejm subcommittee, per news) `dac593f5`.
   - Police: no national DFR or dock plan found ⚠.
6. **Champion titles:** PSP has a national coordinator for drone systems and "16 koordynatorów wojewódzkich" (news) `31ebf9c0`. TOPR's drone lead is the "kierownik zespołu Cybertech" `2d4265a8`. KW PSP Gdańsk names a deputy regional chief at its dock training `a1f5375e`.

### Volunteer rescue (TOPR, GOPR, WOPR)
- They are associations; GOPR is registered in the court register (KRS) and works under the 2011 mountain safety law `6f72a009`. Who signs at TOPR and how its dock test was paid for are not on a page ⚠ `6e4dc7a0`.

## D. How the money flows
1. **State services:** state budget (Police law art. 13) `a48f2d0e`, plus the modernisation programme: "Ogólna kwota wydatków na realizację Programu wyniesie 13 000 000 tys. zł" for 2026 to 2029 `27d3cc6a`. Its annex splits it: Policja 7 336 434, Straż Graniczna 2 746 755, PSP 2 434 702 (tys. zł) `27d3cc6a`. Drones are not a named line; the closest is "sprzętu: a) transportowego, b) uzbrojenia i techniki specjalnej, c) informatyki i łączności" (art. 2) `27d3cc6a`.
2. **Civil protection:** at least 0,3% of GDP a year (art. 155) `22addf12`.
3. **Volunteer fire:** grants from the PSP chief: "Dotacja KSRG", "Dotacja MSWiA", "Dofinansowanie OSP" (KG PSP page) `7a7d275f`, under OSP law art. 32 and fire law art. 33 `7a7d275f`, `1e2f849c`. Gminy also co-fund: OSP Baszków's DJI Matrice 4TD (36 792,73 zł) was paid by "dotacji Gminy Zduny" and the "Związku OSP RP" `1f4742d4`.
4. **EU money, seen on drone buys:**
   - regional programmes (FEO 2021 to 2027 for Olesno's dock set) `8344053a`;
   - Interreg Lithuania Poland for the Border Guard's eight drones `031d5a3c`; Interreg Poland Slovakia for Gmina Zagórz's OSP kit `4fe976c6`;
   - the Beskidy project "Ochrona klimatu z użyciem nowych technologii", "współfinansowanego przez Unię Europejską" `66c2b787`;
   - Pomoc Techniczna (Białystok functional area) `bc12696f`.
   ISF and BMVI drone money: not found ⚠.
5. **Budget calendar:** draft by 15 November, adoption before 1 January (finance law art. 238, 239) `1ce0e6f7`; the purchase plan within 30 days of the budget `25717da1`. These are the buying moments for towns and OSP.
6. **Provider-funded models:** none found ⚠.

## E. Buying routes and money bands
1. **Law:** Prawo zamówień publicznych of 11 Sep 2019, consolidated text Dz. U. 2026 poz. 793 `25717da1`.
2. **Small purchases:** the law applies to classic contracts "których wartość jest równa lub przekracza kwotę 170 000 złotych" (art. 2 ust. 1 pkt 1) `25717da1`. Below it, each buyer's own rules apply (samples in C9) `4c621ff8`, `9f51dae2`, `9e9b4d7a`, `85e234b6`.
3. **Bands above it:**
   - 170 000 zł to the EU threshold: the basic procedure (tryb podstawowy), open to all, with or without negotiation (art. 275) `25717da1`; notices in the Biuletyn Zamówień Publicznych (BZP) (art. 267) `25717da1`;
   - **EU thresholds 1 Jan 2026 to 31 Dec 2027**, net of VAT: central government supplies and services "140 000 euro, co stanowi równowartość kwoty 603 400 zł"; other buyers "216 000 euro, co stanowi równowartość kwoty 930 960 zł"; works "5 404 000 euro, co stanowi równowartość kwoty 23 291 240 zł"; rate "4,31" `27881f0f`.
4. **Utilities and defence:** sector supplies and services "432 000 euro, co stanowi równowartość kwoty 1 861 920 zł"; defence and security supplies and services, the same 432 000 euro `27881f0f`.
5. **Frameworks (umowa ramowa)** for up to four years: "na okres niedłuższy niż 4 lata" (art. 311) `25717da1`. Drone frameworks seen:
   - KSP: "zawarcie umowy ramowej na dostawy bezzałogowych statków powietrznych (BSP)", three lots, observation and reconnaissance drones (TED 472966-2026) `526befb2`;
   - ZUP LP: "sukcesywna dostawa bezzałogowych statków powietrznych" for all Lasy Państwowe units, 30 type 1 drones (TED 669480-2026) `4c46a467`;
   - PAŻP: "zakup BSP w podziale na 13 części", awarded to six firms including TPI, SNH GROUP, DILECTRO and AEROMIND, 4500000 PLN (TED 336129-2026) `600291b3`.
   None names a dock ⚠. A national central buyer (COAR) or police framework open to other buyers was not found ⚠.
6. **Joint purchases:** one gmina buys for another: Węgierska Górka's notice covers equipment "dla Gminy Węgierska Górka i Gminy Lipowa" `e6152c18`.
7. **Rental and drone-as-a-service:** not found ⚠.
8. **Innovation procurement:** not looked at ⚠.
9. **Gifts:** the police may receive money for purchases from local governments, associations and others (Police law art. 13 ust. 3) `a48f2d0e`; physical gifts of drones ⚠.
10. **Single supplier (zamówienie z wolnej ręki):** allowed when only one supplier can deliver "z przyczyn: a) technicznych o obiektywnym charakterze" (art. 214) `25717da1`.
11. **Changes in the last 24 months:** the 170 000 zł floor (in force 1 Jan 2026) `94bef233`; the 2026 to 2027 thresholds `27881f0f`. Bills still pending: not checked ⚠.
12. **Complaints:** appeals (odwołanie) against a buyer's act or omission (art. 513) go to the Krajowa Izba Odwoławcza (KIO) ⚠ (the KIO's name not on the saved part); rulings at `orzeczenia.uzp.gov.pl`, not saved ⚠.

## F. Permissions to fly drones and docks
1. **State aircraft:** civil aviation covers all aviation "z wyjątkiem lotnictwa państwowego" (Prawo lotnicze art. 1 ust. 3) `0e5e9489`. From 1 Oct 2026 the state aircraft of the public-order services are aircraft of the police and Border Guard and the unmanned aircraft of the PSP and SOP (art. 2 pkt 2 lit. b) `0e5e9489`, `78b05a75`. The drone chapter (art. 156a to 156ze) still applies to them (art. 1 ust. 4 pkt 2) `0e5e9489`.
2. **Registers:** the chiefs of the police, Border Guard, PSP and SOP "prowadzą odrębnie dla każdej ze służb rejestry" of their unmanned aircraft (art. 44 ust. 2) `0e5e9489`. The ŻW keeps its own (art. 43 ust. 3) `0e5e9489`. These registers are not public ⚠. Civil operators register in the Krajowy System Informacji Dronowej (KSID, drony.gov.pl) `11e4f7d1`; OSP Bodzanowice did so `8344053a`.
3. **Every flight is notified to PAŻP** through its system (art. 156a ust. 2) `0e5e9489`, that is the DroneTower app `e2bc44ad`. PAŻP may exempt public-safety, border, rescue and firefighting flights (art. 156a ust. 3) `0e5e9489`. The police, Border Guard, PSP, KAS, prison service and others fly in segregated airspace without these rules when on statutory tasks (art. 156a ust. 4) `0e5e9489`.
4. **BVLOS and docks:** VLOS flights of the police, Border Guard, PSP, KAS and prison service follow only a transport-minister regulation (art. 156g ust. 3) `0e5e9489`. BVLOS flights in controlled airspace by those services, the forest guard, water rescue and mountain rescue follow a regulation and run "na podstawie porozumienia z Polską Agencją Żeglugi Powietrznej" (art. 156g ust. 5) `0e5e9489`. Civil operators (OSP, towns) fly under STS declarations or a ULC authorisation in the "kategorii „szczególnej”" `4bf11fad`, `6d99080b`. No rule names a dock (stacja dokująca) ⚠; whether the art. 156g regulations are issued was not checked ⚠.
5. **Airspace:** geographical zones under EU 2019/947 art. 15 `759e32a3`; PansaUTM gives digital approvals in controlled airport zones (CTR) `c2494f47`. National parks need their own permit: TOPR flew "zgodnie z Zezwoleniem TPN" `6e4dc7a0`.
6. **Camera and privacy:** the data protection office (UODO) treats live viewing of camera images as processing of personal data, in its opinion on a gmina sharing monitoring with the police `b6ec6533`. No drone-specific UODO rule found ⚠.
7. **Dock site permits** (roof, building): not found ⚠.
8. **Civil operators:** ULC (Urząd Lotnictwa Cywilnego) issues specific-category authorisations where no STS or NSTS covers the flight `6d99080b`.
9. **Public records:** TED and BZP notices; the KSID registration; town news and BIP pages. The state services' drone registers are internal ⚠.
10. **Time for a dock permit:** not found ⚠.
11. **Chinese drones:**
    - No law, guidance or decision banning DJI was found ⚠.
    - The cybersecurity law's high-risk vendor procedure (art. 67b) covers "podmioty kluczowe lub podmioty ważne" and others; a decision forces them to stop using and phase out that vendor's ICT products within "7 lat" (art. 67c) `8ba66e58`. Whether police or fire services count as such entities, and whether any decision names a drone maker, is not on a page ⚠.
    - In 2017 the police answered a tabloid's DJI spying story; it called the drones ones that "prawdopodobnie nieraz uratują ludzkie życie" (news) `c0bece26`.
    - In Dec 2024 the press reported that the RCB warned in 2022 against "dronami marki DJI" `10a8182f`.
    - Sejm: the API title search found no interpellation on DJI or Chinese drones ⚠; the Sejm website answers plain fetches with a bot-check page (block G).

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "HTTP `404`" means no robots file; `000` no answer; "Loading page" a bot-check page.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | stat.gov.pl, administrative division; TERYT | GUS | Gminy, powiaty, województwa | Free | `Allow: /*` | TERYT files (eteryt.stat.gov.pl, no robots file `404`) | `1ea40a53` (no drone) | Universe import | None |
| 1 | Accounts | gov.pl/web/kgpsp (KW PSP, KSRG, OSP grants) | KG PSP | Fire commands, KSRG, grants | Free | www.gov.pl: `Allow: /` | None | `5f83387c`, `d37229c0`, `7a7d275f` | Universe import | None |
| 1 | Accounts | info.policja.pl/inf/jednostki; strazgraniczna.pl | Police; Border Guard | Police units; SG branches | Free | policja: `Disallow: /ftp/` only; strazgraniczna: no rule groups | None | `718031f5` | Universe import (police list needs a manual paste) | None |
| 1 | Accounts | gopr.pl, wopr.pl, topr.pl, sw.gov.pl, lasy.gov.pl | Rescue bodies; prison service; Lasy Państwowe | Units | Free | gopr: allows ClaudeBot and Anthropic-AI except `/api/`, `/panel/`; wopr, topr, sw: CMS defaults; lasy.gov.pl: no answer (`000`) | None | `6f72a009`, `e8554a94`, `fa2a32a4` | Universe import | None |
| 2 | Decisions | BIP of each town (zarządzenia, uchwały) | Each body | Rules, budgets | Free | bip.mszczonow.pl: `Allow: /` | PDF | `4c621ff8` (rules, no drone) | Saved search per body ⚠ | None |
| 2 | Decisions | Town news pages (olesno.pl, zduny.pl) | Towns | Equipment handovers | Free | olesno.pl: `Allow: /` | None | `8344053a`, `1f4742d4` | Newsroom feed ⚠ | None |
| 3 | Tenders | TED, buyer country POL | EU Publications Office | EU notices and awards | Free | Answered `202` (bot check) | Search API | `e6152c18`, `d5d15bb3`, `031d5a3c`, `600291b3` | Tender connector | None |
| 3 | Tenders | ezamowienia.gov.pl (BZP, e-Zamówienia) | UZP | National notices below EU thresholds | Free | No rule groups | ⚠ not checked | none saved | Manual ⚠ | ⚠ |
| 3 | Complaints | orzeczenia.uzp.gov.pl | UZP (KIO) | Rulings | Free | No robots file (`404`) | None | none saved ⚠ | Manual | None |
| 3 | Law | api.sejm.gov.pl/eli (same texts as isap.sejm.gov.pl and dziennikustaw.gov.pl) | Sejm Chancellery | Acts, consolidated texts | Free | api: HTML page; isap.sejm.gov.pl: redirect to a bot-check page; dziennikustaw.gov.pl: `Disallow: /`; eli.gov.pl: empty `Disallow:` | ELI API (JSON, PDF) | `0e5e9489`, `25717da1` | Proof pages | None |
| 3 | Thresholds | Monitor Polski via the ELI API | UZP president | EU thresholds in PLN | Free | as above | PDF | `27881f0f` | Proof pages | None |
| 4 | Budgets and programmes | Dziennik Ustaw (modernisation programme) | Sejm | Multi-year amounts | Free | as above | PDF | `27d3cc6a` | Proof pages | None |
| 5 | Grants | gov.pl/web/kgpsp/dotacje-osp | KG PSP | OSP grant rules and lists | Free | `Allow: /` | Lists as files ⚠ | `7a7d275f` | Manual | None |
| 6 | Flight rules | pansa.pl; ulc.gov.pl | PAŻP; ULC | Drone rules, zones, apps | Free | pansa: no robots file (`404`); ulc: Joomla defaults (`/administrator/`, `/api/`…) | DroneMap ⚠ | `e2bc44ad`, `4bf11fad`, `6d99080b` | Proof pages | None |
| 7 | Privacy | uodo.gov.pl | UODO | Opinions, decisions | Free | empty `Disallow:` | None | `b6ec6533` | Proof pages | None |
| 7 | Police internal rules | edziennik.policja.gov.pl | KGP | Orders of the police chief | Free | No robots file (`404`) | PDF | `85e234b6` | Proof pages | None |
| 8 | Parliament | api.sejm.gov.pl/sejm/term10/interpellations | Sejm | Interpellations, written questions, replies | Free | sejm.gov.pl: bot-check page that only says Loading | Sejm API (JSON, HTML bodies) | none on DJI | Saved search on the API ⚠ | None |
| 9 | Audits | nik.gov.pl | NIK | Audit reports | Free | Disallows `/szukaj/`, `/p/`, `/logowanie/` and others | PDF | `b8ec9250` (PSP procurement) | Proof pages | None |
| 10 | Events | droneworldexpo.pl, dronesecurityexpo.pl | Organisers | Exhibitors, talks | Free | not fetched ⚠ | None | `47a675d2`, `6a4be7b9` | Manual | None |
| 11 | Trade media | infosecurity24.pl, dlapilota.pl, portaltatrzanski.pl, ppoz.pl | Publishers | Drone and service news | Free | infosecurity24: `Allow: /`; dlapilota: Drupal defaults; portaltatrzanski: robots `403`; ppoz: `Allow: /` | RSS ⚠ | `9a2398b8`, `6e4dc7a0`, `de4ba1b8` | Newsroom feeds | None |
| 12 | DJI dealers | navigate.pl, dji-tpi.com.pl, enterprise.innpro.pl, snhdrones.pl | Dealers | Products, public-sector pages | Free | navigate, dji-tpi: WooCommerce defaults; innpro: no answer (`000`) | None | `0841d095`, `ae999063`, `8b28643a` | Manual | None |
| 13 | Competitors | rcse.pl (Dronehub); westconcomstor.com (Nokia) | Vendors | Dock products | Free | rcse: disallows `*.pdf` and `/download/` | None | `7c508077`, `4adbf8a9` | Manual | None |
| 14 | Job ads | not searched ⚠ | | | | | | | | |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | not fetched ⚠ | | none used | Fallback | None |

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Polish pages only.

**Compared with the app's list today** (`src/modules/collectors/rules/keywords.ts`, `pl`): drone words `dron`, `drony`, `bezzałogowy`; dock words `stacja dronów`, `dok`, `pierwsza pomoc`; agency words `policja`, `straż pożarna`, `straż miejska`. `stacja dronów` and `pierwsza pomoc` were not seen on any saved Polish dock page ⚠; pages use forms of stacja dokująca and baza dokująca (item 2). `dok` alone was not seen ⚠. `bezzałogowy` appears mostly inside the phrase for an unmanned aircraft and its short form BSP (item 1). The app's `DOCK_ONLY_AIRCRAFT` list already holds the forms Polish pages use: "Matrice 4TD" `8344053a`, "Matrice 3TD" `0841d095`, "Matrice 4TD i 5TD" `de4ba1b8`.

1. **Drone:** dron, drony `8344053a`, `1f4742d4`; drona, dronów `0841d095`, `2d4265a8`; "bezzałogowy statek powietrzny" `e6152c18`; "bezzałogowe statki powietrzne" `8344053a`; BSP `526befb2`, `4ae31e00`; bezzałogowiec `31ebf9c0`; "Grup Dronowych KSRG" `4ae31e00`; "grupy dronowej" `a1f5375e`; wirnikowców, płatowców `dac593f5`.
2. **Dock:** "stacją dokującą DJI Dock 3" `8344053a`; "stacji dokującej DJI Dock 3" `a1f5375e`; "stację dokującą DJI Dock 3" `66c2b787`; "bazą dokującą" `e6152c18`, `2743e3e8`; "stacji dokujących" `6e4dc7a0`; "stacje dokujące" `de4ba1b8`; "drone-in-a-box" `9a2398b8`; "drone in a box" `0d9b4968`; "automatyczna stacja dokująca" `7c508077`; "dron automatyczny" `ee00872a`.
3. **DFR:** "Drone as First Responder" `9a2398b8`; "Dron jako pierwszy na miejscu" `9a2398b8`; "Dron pierwszy na miejscu" `9331969c`; DFR `ee00872a`.
4. **DJI and models as written:** "DJI Dock 3", "Matrice 4TD" `8344053a`; "DJI Matrice 4TD" `a1f5375e`; "DJI DOCK3", "DJI DOCK4" `6e4dc7a0`; "DJI Dock 4", "DJI Matrice 5TD" `2d4265a8`; "Matrice 3D", "Matrice 3TD", "DJI Dock 2" `0841d095`; "DJI FlightHub 2" `a1f5375e`; "DJI Matrice 200 v2" `0138e3c4`.
5. **Competitors and others active in Poland:** Dronehub `7c508077`, `0d9b4968`; "Nokia Drone Networks" `4adbf8a9`; "Quantum-Systems Trinity Pro" (fixed-wing VTOL, not a dock) `a1f5375e`.
6. **Agency words:** Policja, "Komenda Główna Policji" `d5d15bb3`; "Komenda Wojewódzka Policji" `94e87213`; "Komenda Stołeczna Policji" `526befb2`; "Państwowa Straż Pożarna" `31ebf9c0`; "Ochotnicza Straż Pożarna" `94fb4caf`; OSP `8344053a`; KSRG `4ae31e00`; "Straży Granicznej" `32e9fcc5`; "straż miejska", "straż gminna" `56f37cd7`; "Izba Administracji Skarbowej" `c2688d65`; "Urzędu Celno-Skarbowego" `c2688d65`; "Służba Więzienna" `e8554a94`; "Żandarmerii Wojskowej" `ad5b62f0`; GOPR `6f72a009`; TOPR `6e4dc7a0`; "ochrony ludności i obrony cywilnej" `b91c5121`; gmina `4c621ff8`; powiat, województwo `1ea40a53`.
7. **Procurement words:** "tryb podstawowy" (in the form "trybie podstawowym") `25717da1`; "umowa ramowa" `25717da1`; "umowy ramowej" `526befb2`; "zamówienia z wolnej ręki" `25717da1`; "odwołanie" `25717da1`; "zapytania ofertowego" `4c621ff8`; "rozeznania rynku" `4c621ff8`; "sukcesywna dostawa" `4c46a467`; "plan postępowań" `25717da1`; "Biuletynie Zamówień Publicznych" `25717da1`.
8. **Decision and budget words:** "uchwała budżetowa" (as "Uchwałę budżetową") `1ce0e6f7`; "projekt uchwały budżetowej" `1ce0e6f7`; "kontrasygnata skarbnika" `8c08fb6b`; zarządzenie `4c621ff8`; "umowy o dofinansowanie" `8344053a`; dotacja `7a7d275f`.
9. **Permission words:** "kategorii „szczególnej”" `0e5e9489`; "zezwolenia na operację" `6d99080b`; BVLOS, VLOS `0e5e9489`; "strefy geograficzne" `759e32a3`; DroneTower, PansaUTM `e2bc44ad`; "Krajowym Systemie Informacji Dronowej" `8344053a`; "porozumienia z Polską Agencją Żeglugi Powietrznej" `0e5e9489`; "kurs pilota STS" (as "kursów pilota STS") `e6152c18`.
10. **Counter-drone words** (to keep apart): "systemy antydronowe", "systemów antydronowych" ⚠ (seen in Sejm API titles, not on a saved page); "obrony przeciwdronowej" ⚠ (same).
11. **Event words:** targi, "Drone World Expo" `47a675d2`; "Drone Security EXPO 2026" `6a4be7b9`; szkolenie `a1f5375e`.

## I. Market context
1. **Known drone and dock users (dock facts only with dock words or a dock-only aircraft on the page):**
   - **DJI dock, official page:** OSP Bodzanowice, DJI Dock 3 with two Matrice 4TD, 10 June 2026 `8344053a`.
   - **DJI dock training, official page:** KW PSP Gdańsk, DJI Dock 3 and Matrice 4TD, Feb 2026 `a1f5375e`; also in the press `ae46bffb`.
   - **Dock award, official notice:** Węgierska Górka and Lipowa, one drone "z bazą dokującą" each, SNH GROUP `e6152c18`; Lipowa's set is a DJI Dock 3 per news `66c2b787`; training reported, delivery date not given `886786e1`. Rajcza tendered the same `2743e3e8`.
   - **DJI dock test, news and DJI release:** TOPR, three Dock 3 and one Dock 4, six months `6e4dc7a0`, `de4ba1b8`, `2d4265a8`, `0cdd274d`.
   - **Plain drones (no dock):** OSP Baszków, DJI Matrice 4TD (hand-flown; a dock-only aircraft is named, but the page names no dock ⚠) `1f4742d4`; police (KGP lots) `d5d15bb3`; Border Guard Podlaski, "8 dronów wraz z kamerami termowizyjnymi" `031d5a3c`; KAS Warsaw, one C2 drone `c2688d65`; KWP Lublin, a drone vehicle `1804a698`; Straż Miejska Kraków, a drone command vehicle `d49ef19c`.
   Note: OSP Baszków's Matrice 4TD is listed by DJI as a dock aircraft; the page does not mention a dock, so it is not counted as one ⚠.
2. **DJI dealers selling to public bodies:**
   - NAVIGATE Sp. z o.o.: KGP lots `d5d15bb3`, Border Guard 808130.08 PLN `031d5a3c`, KAS 32328 PLN `c2688d65`; sells the DJI Dock 2 `0841d095`.
   - DILECTRO Sp. z o.o.: KGP lots `d5d15bb3`, PAŻP framework `600291b3`, OSP Mścice `94fb4caf`; earlier police DJI buys (news) `0138e3c4`.
   - SNH GROUP Sp. z o.o.: delivered the OSP Bodzanowice dock set `8344053a`; won Węgierska Górka `e6152c18` and a PAŻP lot `600291b3`.
   - TPI Sp. z o.o. (dji-tpi.com.pl): PAŻP lot `600291b3`, Białystok area drone `bc12696f`; a police and Border Guard sales page `ae999063`.
   - INNPRO (DJI Enterprise): TOPR dock test `6e4dc7a0`.
   - AEROMIND: PAŻP lot `600291b3`; its head is vice-chair of the Polish chamber of unmanned systems (news) `10a8182f`.
3. **Competitors and dock networks:**
   - Dronehub (Warsaw, formerly Cervi Robotics), "drone in a box" maker `0d9b4968`; sold with RCS Engineering for perimeter security `7c508077`. No public-safety customer named ⚠.
   - Nokia Drone Networks, sold through Westcon-Comstor Polska `4adbf8a9`. No Polish public-safety customer named ⚠.
   - Skydio, Flock, BRINC, Axon: not seen on a Polish public buyer's page ⚠.
4. **Training, associations, events, media:** Drone World Expo 2026 (first edition, many PSP, OSP and police visitors) `47a675d2`; Drone Security EXPO 2026 `6a4be7b9`; trade media infosecurity24.pl, dlapilota.pl, ppoz.pl (PSP's Przegląd Pożarniczy) `31ebf9c0`, `6e4dc7a0`, `c00b26b9`. Europoltech, Defence24 Days and MSPO were not looked at ⚠.
5. **Parliament:** Border Guard drone counts came from a Sejm subcommittee (news) `dac593f5`. API title search: many questions on counter-drone systems and the army, none on police or fire docks ⚠.
6. **Price benchmarks:**
   - Two DJI Matrice 4TD plus a DJI Dock 3: 117 095,84 zł, purchase (VAT not stated ⚠) `8344053a`;
   - one DJI Matrice 4TD: 36 792,73 zł, purchase `1f4742d4`;
   - one C2 drone with training: 32328 PLN (TED) `c2688d65`;
   - eight thermal drones: 808130.08 PLN `031d5a3c`;
   - a drone vehicle platform: 164100 PLN against an estimate of 394725.48 PLN `1804a698`;
   - the Beskidy kit (drones, a docked drone, GPS, phones, rescue gear): 441261.7 PLN for the notice `e6152c18`.
   No dock rental or drone-as-a-service price found ⚠.
7. **The dealer channel:** the same handful of firms win the national and local drone lots (NAVIGATE, DILECTRO, SNH GROUP, TPI, AEROMIND) `d5d15bb3`, `600291b3`, `e6152c18`. Which of them is a DJI dock-certified partner is not on a page ⚠.

## J. Gaps and owner decisions
1. **TOPR.** Bought or lent after the six-month test? Who pays (TOPR, the Tatra park, a ministry)? Ask INNPRO or TOPR; look in TOPR's tenders (topr.pl, not reached) `6e4dc7a0`.
2. **Beskidy towns and Olesno.** Get the delivery records: model of the "bezzałogowy statek powietrzny z bazą dokującą" in the Węgierska Górka award (DJI per Lipowa news only) `e6152c18`, `66c2b787`; the Rajcza award `2743e3e8`; the other Olesno project partners (OSP Główczyce, Gorzów Śląski, Zębowice, Radłów, Rudniki) `8344053a`.
3. **PSP docks.** Does KW PSP Gdańsk own the Dock 3 it trained on, or was it a dealer demo? `a1f5375e`
4. **Chinese drones.** Paste by hand any Sejm reply on DJI (sejm.gov.pl blocks plain fetches), and the RCB 2022 note if public. Watch Monitor Polski for any art. 67b decision `8ba66e58`.
5. **Approve the word list** in block H, and replace `stacja dronów`, `dok` and `pierwsza pomoc` in `keywords.ts` with words seen on pages (owner decision) ⚠.
6. **Add sources:** a PL TED connector (16 drone notices saved in Phase 0) ⚠; the Sejm interpellations API as a saved search; BZP / e-Zamówienia (not checked).
7. **Gaps (not reached):** police unit list, KSRG OSP list, KAS and prison counts, port authorities; COAR and any central drone framework; KIO rulings; ISF/BMVI drone money; the art. 156g regulations; dock site permits; Europoltech; job ads ⚠.
8. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not cited above (do not cite without reading):
- `f4f0fb0d`: Onet article on Polish services buying Chinese drones; only 827 characters kept (consent wall). The WP Tech copy `10a8182f` is cited instead.
- `3d1de23b`: police units list; the cleaner dropped the regional commands (manual paste needed).
- `24981356`: KAS territorial list; only cookie text was kept.
- `8897e4b4`: police budget page with 2014 and 2015 figures only (outdated).
- `71dbca88`: TED 59267-2026, a second copy of the KGP award `d5d15bb3` (same numbers).
- `0020b591` (Border Guard law, consolidated 2026), `7ae3cd78` (MSWiA regulation of 1 Aug 2025 on the register of public-order aircraft), `7d9125b9` (medical rescue law), `b2dae91c` (PAŻP law): read for context, not quoted.
- `851aaad3` (news on the 2026 aviation reform), `a6ac1aff` (Border Guard aviation page, 2021 fleet), `9c7c21a7` (2023 KGP drone tender, news): context only.
- Mismatches: none found. Every PDF's first lines were checked against its address (act, date and position match).

## Full page ids
Every id saved in Phase 0, in full (sorted):
```
0020b591-1e1b-4787-832c-634fccd59779 0138e3c4-ca61-4d6c-afda-6edeaf93dc81
031d5a3c-e9ae-4afa-903c-be2ad5147e90 0841d095-70ba-4908-b04c-8461a74425ba
0bb1bb22-ca71-4ba2-8d65-cafa594e5edf 0cdd274d-e6b9-493f-8804-45021f7b2fc8
0d9b4968-fff4-414b-aaf6-7e5198983294 0e5e9489-c9b0-4381-8213-72e158a00cf4
10a8182f-79fd-43fd-a73e-d2f164d5bb43 11e4f7d1-f323-4e36-ba76-3b9a7fae455b
1357bb0d-bf3a-4499-81e4-bad72312872b 1804a698-9c22-472b-9448-9ee6a21242bd
1ba2dc95-5245-4bb8-8f6f-53131671aa58 1ce0e6f7-99f5-4938-8e93-fc0b8f5b3dfa
1e2f849c-6cfd-4c6f-ac1a-2c4b7a2a7bc5 1ea40a53-3140-46e7-82c9-a9c0e33b0c4d
1f4742d4-cd3e-4cb9-9902-f995d3efb22b 22addf12-f5d8-4405-870b-7da36732f7b2
23d05c63-0892-4a95-9df0-4f33198c93a0 24981356-57b9-4375-b8ba-5450855a886a
25717da1-2792-45f5-a2e2-c0e7f4aa10a4 2743e3e8-f694-48d8-abd7-e2fc8444e15a
27881f0f-ba34-4a56-8d48-db0655dd06c4 27d3cc6a-5a08-488b-8cdc-2b559de00b9b
2d4265a8-4f0d-49b8-aed2-f2c60d02f596 31ebf9c0-12eb-43f1-8015-3db65f191e64
32e9fcc5-ac51-4247-add6-b143854c67a7 36089d9e-9302-47c0-9417-4c8bac8589f2
3d09eddd-9265-4ae9-9d0e-b2c84d60da7d 3d1de23b-0c38-4fd6-964c-36db19793638
47a675d2-c482-4e32-9463-ed60d6f177ab 4adbf8a9-41bc-4953-ac24-861804c88a2c
4ae31e00-eeaa-4ea5-8813-8479256e5c74 4bf11fad-8866-450c-bf59-4ca21bce57ea
4c46a467-ddb9-4c19-8d1b-73eb14320609 4c621ff8-d774-4bf3-a30e-6c786cd29d80
4fe976c6-2c49-4567-b5ac-333a85a6fbb5 526befb2-1927-4365-8e6e-cdc623de98bd
56f37cd7-cc39-4b30-bb7f-7bb29b990e85 5aea6216-3740-4ada-82e3-33b557bc3071
5f83387c-d07b-4501-bd03-00559b7c98b6 600291b3-7a34-4576-b49c-27013d8eb4e2
60f6c8ef-ec55-49d1-8201-284cd56903e1 64f23266-21a9-40df-a5a6-3cda6540f899
66c2b787-f30e-439c-96c2-7daadaf0b882 6a4be7b9-c559-4ac2-be10-91915362092b
6d99080b-fd17-4490-b4f5-2de9e17e3e8e 6e4dc7a0-1d93-42f5-a78e-3a4c1b921278
6f72a009-7186-4f16-9ddf-b76ab9c07ca7 70818f57-c536-40a4-8896-17fb05d73b14
718031f5-2396-4177-af30-5e0c31359a12 71dbca88-5e67-478a-82d8-3735564684cc
759e32a3-fb13-4a04-87af-32a7a244fa9a 78b05a75-8f2c-4fcf-9e61-7401ec0e42c1
7a7d275f-1d42-4a2f-9e64-a5f9dacd4cb0 7ae3cd78-d116-4f40-aab6-9fb4757dc0db
7c508077-0b95-4ded-8cff-b125ef1715dc 7d9125b9-43ed-4bae-857a-98f8caf19bb0
8344053a-b22b-444b-b76b-7396e383369b 851aaad3-a18b-4ebc-a03a-17e138763d93
85e234b6-e23d-4874-b695-7a3979500be6 886786e1-7794-40ac-8cf0-e4579e91c72d
8897e4b4-e93d-499b-860c-75352232a84b 8b28643a-2f1e-4b83-b3a5-9f0906a42502
8ba66e58-6a3e-4ddf-bc1f-2a307920d934 8c08fb6b-0c5f-49ea-9684-dfb987eecd93
9331969c-150f-40e7-a976-72e1ce309feb 94bef233-9344-463e-a073-6a48f5a19c75
94e87213-1890-4b57-8645-42ee936af7ee 94fb4caf-2d9b-40bd-a960-b4853014dfc6
9a2398b8-448b-4801-8962-cd960ce1dcce 9c7c21a7-2632-4ba4-80d1-0b99e07dbb23
9e9b4d7a-f2d4-40dc-9f4a-63306fccf482 9f51dae2-8e19-4464-b414-0eac05c54203
a1f5375e-8871-4cac-ad23-f6addc3c63bd a48f2d0e-9707-4eff-8933-3d011e45b88d
a4c9a16c-a22c-40b7-9ba6-069ea333246b a6ac1aff-d68b-4083-a7b0-ddbfcb3175fb
a7c202f4-28b9-420b-977c-7c3246ab57bf ad5b62f0-96f2-422a-a881-1c430a38d05a
ae46bffb-cc5b-4ad3-84cb-32ed0dbcd19f ae999063-32bc-4bdf-98bd-65e51e589270
b2dae91c-b2d6-4fad-b431-a84c8324a8f3 b642b5b5-6158-4224-9c62-ec1634eaeac7
b6ec6533-6077-4800-b6cf-366eb49ad107 b8ec9250-5881-41ae-80a4-6821e81b611e
b91c5121-8d27-4f68-b469-bb42719d8683 bc12696f-579a-47b8-9603-d31276a26783
c00b26b9-319e-4bfb-a904-0e6bc6ed7cff c0187c3b-07cb-4aee-b84e-b2133f968b99
c0bece26-38ce-4685-8f99-353e93fa13d7 c2494f47-732a-48bf-bbf9-13db56b28e6b
c2688d65-4bb8-4996-afbe-7f2497c9f7c3 d37229c0-5389-4363-b490-5feb8222df30
d49ef19c-fa03-4c48-acab-aac268afc8c4 d4b99a60-e12b-4ee7-b86a-a55f11972408
d5d15bb3-654a-4836-8fa1-af2f68be49a1 dac593f5-8743-45f3-a600-c97b85229f97
de4ba1b8-2b9a-4f87-97f3-d8030999e9ed e2bc44ad-8554-4aca-8c74-f4dc9adeadbb
e6152c18-f3a2-4eea-ab82-6bd5119173e3 e8554a94-9926-4de8-be5d-3f3e76dc127b
ee00872a-824e-444e-96a4-90c4eba95640 f4f0fb0d-723e-4621-9fb9-81faa83222d0
f8910b71-cb99-40dc-b990-57d4bc944c7c fa2a32a4-f10c-4fb1-bdb8-7cfc5ed0f555
```
