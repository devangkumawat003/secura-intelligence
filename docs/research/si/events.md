# Slovenia: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/si-roster.json` (270 accounts, 0 current people at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:si:events`, pages saved with AUTO_READ=0. All files are in `docs/research/logs/events-2026-11-18/`: loader data `si-events.json`; picks `si-picks-1..3.tsv` with `si-save-1..3.txt`; searches `si-search-1..3.txt`; dry run and write in `si-load.txt` (also `si-load-dry.txt`, `si-load-write.txt`).

**Totals loaded:** 18 event editions in 14 series; 28 people (all new contacts created from the event pages); 37 appearances (29 speaker, 4 panellist, 3 organiser, 1 attendee); 35 account presences (18 presenter, 11 organiser, 4 delegation, 2 exhibitor); **18 of our accounts present** at one or more events.

Nothing was skipped in the write. One event failed the first dry run: the 2025 crime-investigation seminar of FVV and Društvo kriminalistov has bold markup inside its series wording, so it was loaded under the page's own title "GOLJUFIJE: KRIMINALISTIČNI IN KAZENSKOPRAVNI VIDIKI". INTERSCHUTZ 2026 joined the existing series and edition from the German run (same name). "ICAR Congress" 2025 (Jackson Hole) was created as its own series; the Swiss run holds the 2026 congress under the German name "Kongress der Internationalen Kommission für Alpines Rettungswesen (ICAR)", so the two may need joining by hand. The saved series names were read back from the database after the write: all match the loader file.

Slovenian event pages name the leaders of the civil protection system (URSZR, the Civil Protection commander, GZS) and the ministers, but rarely police or fire officers below that level. The Bogatajevi dnevi programme names the URSZR drone group ("Skupina za brezpilotne letalnike" inside the national rapid-response unit EHI), and GZS ran a seminar on drones in the fire service at SOBRA 2025.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Bogatajevi dnevi zaščite in reševanja | URSZR with the host municipality | Every two years, late May | Kranj (2024), Nova Gorica (2026) | Whole civil protection system, fire, mountain rescue, police, army, foreign delegations | 2024 (30 May to 1 Jun), 2026 (21 to 23 May) | `0db66e43`, `df922c24`, `a8afd907`, `6264256a`, `04ca4de1`, `69b883b0`, `4ae8499f`, `b4acb45e`, `bc08e219`, `9a382e0d`, `6e0b284a` |
| SOBRA (sejem obrambe, varnosti, zaščite in reševanja) | Ministry of Defence and Pomurski sejem | Every two years, September | Gornja Radgona | Army, police, URSZR, GZS, public | 2025 (25 to 27 Sep) | `0b348a90`, `78c7b3fd`, `b4121f2b`, `edb770ab`, `da165838` |
| BREZPILOTNI ZRAKOPLOVI (DRONI) V GASILSKI SLUŽBI (GZS seminar at SOBRA) | Gasilska zveza Slovenije | One-off, 140 places | Gornja Radgona | Fire associations, drone pilots | 2025 (27 Sep) | `1fe4e101` |
| Posvet predsednikov in poveljnikov gasilskih zvez | Gasilska zveza Slovenije | Yearly, January | Rogaška Slatina (2026) | Presidents and commanders of all fire associations (about 250) | 2026 (9 to 10 Jan) | `0590c12a`, `9a382e0d` |
| Dan z gasilci | Gasilska brigada Ljubljana | Yearly, autumn | Ljubljana, Kongresni trg | Children, schools; fire, police, mountain rescue | 2025 (3 Oct), 2026 (24 Sep) | `79122ce0`, `4223edf8` |
| Dnevi varstvoslovja | Fakulteta za varnostne vede UM | Yearly, June | Zreče (2025), Bohinjska Bistrica (2026) | Police, ministries, customs, security | 2025 (4 to 5 Jun), 2026 (4 to 5 Jun) | `66c0f9ba`, `b66cc7b7`, `b6213354`, `2030930c` |
| Dnevi nacionalne varnosti | IVK, Slovensko združenje za varen svet, FVV UM, FDV UL | Yearly, November | Ljubljana | National security, prisons, police | 2025 (11 to 12 Nov) | `a5d46026`, `9512332c`, `4d9f65de` |
| Nacionalna konferenca o varnosti v lokalnih skupnostih | FVV UM with a host municipality and the police | Yearly, autumn | Maribor (2025), Slovenj Gradec (2026) | Municipalities, police, municipal wardens | 2025 (25 Nov), 2026 (29 Sep) | `359c26d6`, `18e882eb`, `ef3eb50a` |
| GORE IN VARNOST (strokovni posvet) | Odbor Gore in varnost of PZS and GRZS | Yearly, November | Radomlje | Mountain rescue, mountaineering, media | 2025 (29 Nov) | `875145ba` |
| GOLJUFIJE: KRIMINALISTIČNI IN KAZENSKOPRAVNI VIDIKI (20th crime-investigation seminar) | FVV UM and Društvo kriminalistov Slovenije | Yearly, April | Ljubljana | Criminal police, prosecutors, judges | 2025 (16 Apr) | `e20135db` |
| SIDEC | Grozd obrambne industrije Slovenije and MORS | Yearly, November | not stated | Defence industry, army, drones | 2026 (10 Nov) | `97e3b858` |
| Dual-Use Slovenija | Government with MORS | 2026 | not stated | Dual-use industry, ministries | 2026 | `25b64ce8` |
| ICAR Congress (abroad) | International Commission for Alpine Rescue | Yearly, October | Jackson Hole, US (2025) | Mountain and air rescue | 2025 | `f52ac2cf` |
| INTERSCHUTZ (abroad) | Deutsche Messe | Every five years, June | Hannover | Fire, rescue, civil protection | 2026 (1 to 6 Jun) | `3edf34fc`, `817c1f4b` |

Events found and saved with no account of ours named, or not loaded: Konferenca o letalski varnosti 2026 of the CAA in Zreče (a police helicopter pilot, Primož Škufca of the Letalska policijska enota, received an award; the saved article has only case forms of the event name, `6d418539`), the SZUM urgent-medicine conferences 2025 and 2026 (authors without units, `bb6f154a`, `5ddef952`), the GZS flood seminar of the GZS command in Sežana, October 2025 (no names, `13a697cd`), the MNZ meeting on municipal wardens, May 2025 (a meeting, not an event, `acabc2ff`), the EENA webinar with two URSZR 112 officials (2021, outside the window, `2c71b3ba`), a 2018 drone lecture at FKPV (`54c14460`), Dnevi varstvoslovja 2024 programme (no units, `bf80fb0b`), the 12th local security conference announcement on gov.si (`ef3eb50a`, used for the state secretary).

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Administration for Civil Protection and Disaster Relief | (account) | organiser with the host city; drone group shown | Bogatajevi dnevi 2024; 2026 | organiser; presenter ("Skupina za brezpilotne letalnike") | `a8afd907`, `bc08e219`, `04ca4de1` |
| Administration for Civil Protection and Disaster Relief | Leon Behin | generalni direktor URSZR | Bogatajevi dnevi 2026; Posvet predsednikov in poveljnikov 2026 | speaker | `bc08e219`, `0590c12a` |
| Administration for Civil Protection and Disaster Relief | Srečko Šestan | poveljnik Civilne zaščite Republike Slovenije | Bogatajevi dnevi 2026 | speaker (opening) | `69b883b0` |
| Administration for Civil Protection and Disaster Relief | Martin Smodiš; Branko Sojer | direktor Urada za regijsko delovanje; vodja Sektorja za operativo | Bogatajevi dnevi 2026 | speaker (seminars) | `69b883b0`, `9a382e0d` |
| Administration for Civil Protection and Disaster Relief | (account) | | SOBRA 2025 | presenter | `0b348a90` |
| Firefighting Association of Slovenia | Zvonko Glažar | Gasilska zveza Slovenije, poveljnik | GZS drone seminar 2025; Bogatajevi dnevi 2026; Posvet predsednikov in poveljnikov 2026 | speaker | `1fe4e101`, `9a382e0d`, `0590c12a` |
| Firefighting Association of Slovenia | Dušan Vižintin | svetovalec za operativo na Gasilski zvezi Slovenije | GZS drone seminar 2025 (contact person); Bogatajevi dnevi 2026; Posvet 2026 | organiser; speaker | `1fe4e101`, `9a382e0d`, `0590c12a` |
| Firefighting Association of Slovenia | Janko Cerkvenik; Klemen Repovš; Janja Kramer Stajnko | predsednik GZS; podpoveljnik GZS; namestnica predsednika GZS | Posvet predsednikov in poveljnikov 2026 | speaker | `0590c12a` |
| Firefighting Association of Slovenia | (account) | | GZS drone seminar 2025; SOBRA 2025; Bogatajevi dnevi 2026 | organiser; presenter; exhibitor | `1fe4e101`, `78c7b3fd`, `9a382e0d` |
| Ministry of Defence | Borut Sajovic | minister za obrambo | SOBRA 2025; Dnevi nacionalne varnosti 2025; Posvet predsednikov in poveljnikov 2026; Bogatajevi dnevi 2026; Dual-Use Slovenija 2026 | speaker; panellist (Dual-Use) | `0b348a90`, `a5d46026`, `0590c12a`, `bc08e219`, `25b64ce8` |
| Ministry of Defence | Valentin Hajdinjak, Boštjan Močnik, Uroš Korošec, Erik Kopač, Blaž Planinc | minister za obrambo; načelnik Generalštaba; v. d. generalnega direktorja Direktorata za logistiko; državni sekretar; Generalštab Slovenske vojske (UAS training) | SIDEC 2026 | speaker | `97e3b858` |
| Ministry of Defence | Boštjan Pavlin | državni sekretar na Ministrstvu za obrambo | Dual-Use Slovenija 2026 | panellist (moderator) | `25b64ce8` |
| Ministry of Defence | (account) | | SOBRA 2025; Bogatajevi dnevi 2024, 2026; Dnevi varstvoslovja 2026 | organiser; presenter; delegation | `0b348a90`, `0db66e43`, `04ca4de1`, `2030930c` |
| Slovenian Police | (account) | | Bogatajevi dnevi 2024, 2026 (police helicopter AW 169); SOBRA 2025; Dnevi varstvoslovja 2026 | presenter; delegation | `0db66e43`, `04ca4de1`, `78c7b3fd`, `2030930c` |
| Slovenian Police | David Gracer | višji kriminalistični inšpektor specialist (Uprava kriminalistične policije) | GOLJUFIJE seminar 2025 | speaker | `e20135db` |
| Slovenian Police | Matej Pogačar | policist, Policijska postaja Ljubljana Šiška | Dnevi nacionalne varnosti 2025 | attendee (award) | `9512332c` |
| Ministry of the Interior | Tina Heferle; Franc Kangler; (account) | državna sekretarka; državni sekretar | Dnevi nacionalne varnosti 2025; local security conference 2026; SOBRA 2025 | speaker; exhibitor | `a5d46026`, `ef3eb50a`, `b4121f2b` |
| Prison Administration of the Republic of Slovenia | Denis Perše; Zoran Remic | generalni direktor URSIKS; direktor ZPKZ Dob pri Mirni | Dnevi nacionalne varnosti 2025 | panellist | `a5d46026` |
| Mountain Rescue Association of Slovenia | Gregor Dolinar; Miha Kenda | GRZS | ICAR Congress 2025 (Jackson Hole) | speaker | `f52ac2cf` |
| Mountain Rescue Association of Slovenia | (account) | | GORE IN VARNOST 2025; Bogatajevi dnevi 2026; Dan z gasilci 2026 | organiser and presenter; presenter | `875145ba`, `04ca4de1`, `4223edf8` |
| City Municipality of Nova Gorica | Samo Turel; (account) | župan Mestne občine Nova Gorica | Bogatajevi dnevi 2026 | speaker; organiser | `69b883b0`, `bc08e219` |
| City Municipality of Kranj | (account) | | Bogatajevi dnevi 2024 | organiser (host) | `a8afd907` |
| Nova Gorica Fire Unit | (account) | | Bogatajevi dnevi 2026 | presenter (technical rescue) | `04ca4de1` |
| Slovenia Forest Service | (account) | | Bogatajevi dnevi 2026 (wildfire round table) | presenter | `4ae8499f` |
| City Municipality of Maribor; Maribor Police Directorate | Srečko Vilar; Rafael Viltužnik | Mestna občina Maribor; Policijska uprava Maribor | local security conference 2025 | organiser (programme committee); presenter | `359c26d6` |
| City Municipality of Slovenj Gradec | (account) | | local security conference 2026 | organiser (host) | `359c26d6` |
| Municipality of Zreče | Boris Podvršnik | župan občine Zreče | Dnevi varstvoslovja 2025 | speaker (opening) | `b66cc7b7` |
| Ljubljana Fire Brigade | (account) | twelve staff | Dan z gasilci 2025, 2026; INTERSCHUTZ 2026 | organiser; delegation | `79122ce0`, `4223edf8`, `817c1f4b` |
| Fire Association Ljubljana | (account) | leadership and commissions | Dan z gasilci 2025, 2026; INTERSCHUTZ 2026 | presenter; delegation | `79122ce0`, `4223edf8`, `3edf34fc` |
| Ljubljana Police Directorate | (account) | | Dan z gasilci 2025, 2026 | presenter | `79122ce0`, `4223edf8` |

Top events by our accounts present: Bogatajevi dnevi zaščite in reševanja 2026 (8 accounts), SOBRA 2025 (5), Bogatajevi dnevi 2024 (4), Dnevi nacionalne varnosti 2025 (4), Dan z gasilci 2026 (4).

Drone people worth noting: Zvonko Glažar and Dušan Vižintin (GZS) ran the 2025 seminar on drones in the fire service, with the IRBS operator manual and pilot training; URSZR shows its drone group at Bogatajevi dnevi; Major Blaž Planinc (Generalštab) leads Slovenian Army UAS training and sits in the EDA working group. For DFR the strongest Slovenian rooms are Bogatajevi dnevi (every two years, next in 2028), SOBRA (every two years, next in 2027) and the GZS January seminar of all fire association commanders.

## Not found

- **Accounts searched, no event found:** the 29 fire accounts outside Ljubljana, GZS and Nova Gorica (Gasilska brigada Maribor news only), the police directorates other than Ljubljana and Maribor (PU Koper's new drone on Facebook only), Fraport Slovenija, Aerodrom Portorož, Luka Koper and the Maritime Administration (port fire-safety pages only), Financial Administration, Carinthia Health and Rescue Centre, Triglav National Park and the landscape parks, Slovenian State Forests, 205 municipalities outside the list above.
- **Events checked with no account of ours named:** see the list under Events. Bled Strategic Forum 2025 and 2026 were checked; no police or civil protection speaker found.
- **Events abroad:** no Slovenian person or agency appears in `docs/research/eu/events.md` or the other countries' events files; the partner event files have none for Slovenia. Rallye Rejvíz 2025 in Czechia was won in the international PARA class by "Team Abcde (SLO)" (Tadej Beguš, David Gale, Andrej Šubic, Simon Jurjevec, `adf46835`), but the page does not name their service, so nothing was loaded. DroneDays Zagreb and DRONTEX Piešťany were checked: no Slovenian agency named.

## Competitors exhibiting

- Flycom (Slovenian drone services) and Rosenbauer (RDS connected drones) were among the exhibitors at Bogatajevi dnevi 2026 (`04ca4de1`), with FLIR. C-Astral (Slovenian drone maker) spoke at SIDEC 2026 (`97e3b858`). Notes only.

## Manual sources

Added to `docs/research/si/manual-sources.md` (events section): the Dnevi varstvoslovja programme and abstracts PDFs, the SOBRA 2025 programme and GZS annex, the Dnevi nacionalne varnosti programme, Facebook posts of URSZR, GZS, GE Nova Gorica and PU Koper, the SZUM books, the CAA aviation safety conference programme, the Bled Strategic Forum panel lists.

## Searches run

Firecrawl `web-search.mts`: 30 queries in 3 batches (`si-search-1..3.txt`), 27 in Slovenian and 3 in English. WebSearch: 9 (7 Slovenian, 2 English). Pages saved: 45 new, none failed.
