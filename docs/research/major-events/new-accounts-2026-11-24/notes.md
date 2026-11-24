# New accounts from the events pass (24 Nov 2026)

Owner, 24 Nov 2026, on the companies seen at events that we did not hold (`OPEN-QUESTIONS.md`, "Possible new accounts"): "Add them".

Method:
- Accounts: the SSP intake `scripts/research/load-ssp-accounts.mts`, reused with a new input file (`load/accounts.json`). The script gained `--file`, `--reason` and `--log`, and it now accepts agency rows (kind `agency` with a public-safety type). Path: exact-name and alias check, then a similar-name check (0.4 or more in the country), then the proof page saved, the name quote-checked on it, a mention added, and `create_account()` from that mention, with the type and the parent.
- Two rows were created although an existing name scored 0.65, with `--create-near` and an audited reason: Securitas Sverige AB (vs the group Securitas AB) and Securitas Technology Sverige AB (vs Securitas Sverige AB). Each is a different legal company.
- Presences: `load-events-people.mts` (`load/presences.json`). Dry run 40 of 40 passed, then `--write`. All 34 editions already existed (FOUND), so no edition was added. All rows were written kept.
- Logs: `load/accounts-dry.txt`, `load/accounts-write.txt`, `load/accounts-write-se.txt`, `load/presences-dry.txt`, `load/presences-write.txt`, `load/bcn-undo-write.txt`.
- Read-only helpers: `scripts/research/_tmp_newacc_*.mts`. `_tmp_newacc_undo.mts` makes the Barcelona undo.

Revenue: no `company_revenue` fact was written for any account. None of the saved own-site or register pages states a revenue figure. Revenue was seen only on aggregator sites (companydata.dk, proff.dk, allabolag), which are not a filing or an annual report.

## Accounts

| Account | Created or existing | Id | Country | Kind, type | Parent | Website | Proof page (tier) | Revenue | Event rows loaded |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Securitas Technology Canada Corporation | created | `2a787bf6-f526-4648-90c4-5d9f8ef7fa8b` | CA | enterprise, Security systems integrator | Securitas AB | securitastechnology.com/en-ca | `13f43e6c` own site, Alarm.com partner page (primary) | not found | 6 |
| ISS Facility Services Australia Limited | created | `8cfc2eca-852e-40d0-b958-85a61eef9b18` | AU | enterprise, Aviation security | ISS A/S | au.issworld.com | `c9382362` ABN Lookup, "ISS FACILITY SERVICES AUSTRALIA LIMITED" (strong; the own site says only "ISS Australia") | not found | 5 |
| Rapid Säkerhet AB | created | `42d45e9f-8b04-46d4-9e7b-bb51fb7fcea4` | SE | enterprise, Guarding | none (it is its own group: "VD och koncernchef") | rapidsakerhet.se | `6f4b79a8` Avropa (Kammarkollegiet) supplier page (strong); rapidsakerhet.se cannot be fetched, plain or by Firecrawl | not found | 1 |
| Securitas Sverige AB | created | `3d9dd766-5db5-4bfe-9223-b83eb7a6f58e` | SE | enterprise, Guarding | Securitas AB | securitas.se | `56395618` own site, Om oss: "Om Securitas Sverige" (primary) | not found | 3 |
| Securitas Technology Sverige AB | created | `a3efd090-086e-4cb4-ac0d-04159ada9eb4` | SE | enterprise, Security systems integrator | Securitas AB | securitastechnology.com/sv | `56693884` SBSC certification register (strong); the own site does not give the legal name, and its PDFs sit behind a bot check | not found | 4 |
| Securitas Technology AS | created | `890521cd-7846-40ba-b223-cf740d526cb4` | NO | enterprise, Security systems integrator | Securitas AB | securitastechnology.com/no | `0db904f4` Brønnøysund register, org. no. 983 445 349 (strong). The event lists say "Securitas Technology Norge AS" at the same address, Bøkkerveien 5, Oslo | not found | 3 |
| Securitas Oy | created | `8e24aa6d-b4d9-4e61-9c91-45872ddb2d06` | FI | enterprise, Guarding | Securitas AB | securitas.fi | `e3bf0b1b` own site, privacy policy (primary) | not found | 1 |
| Verisure Oy | created | `171eb81c-3d23-4cdf-a894-6314334b61a8` | FI | enterprise, Remote monitoring / ARC | Verisure Group Topholding AB | verisure.fi | `a5442310` own site home (primary; name found as "Verisure", so the alias "Verisure" is on the Finnish company) | not found | 1 |
| Securitas Spain | existing (partner) | `a7a08a10-f762-4eaa-a0a7-2f62e5fd92c8` | ES | enterprise, Guarding | **Securitas AB, set now** (it had none) | securitas.es | (existing) | not checked | 0 new. Its rows (SICUR 2024 exhibitor, the SICUR 2026 contact) were already on it; no Securitas España row sits on the group account |
| G4S Security Services A/S | created | `a30ea9b9-1c36-47d9-bb91-e758dcfad70f` | DK | enterprise, Guarding | Allied Universal (the G4S group holder in the app) | g4s.com/da-dk | `422becf6` Wayback copy (12 Apr 2026) of its own data ethics policy (primary); g4s.com refuses fetches | not found | 1 |
| Falck A/S | created | `3b641265-02ca-417f-bdbe-a4b029abb2a0` | DK | parent_body, EMS (DFR) | none | falck.com | `302dcab9` own site home (primary) | not looked for (not an SSP firm) | 5 |
| Securitas Thailand | created | `5f3853b9-152e-451e-aac8-548f02ef9f5e` | TH | enterprise, Guarding | Securitas AB | securitas.co.th | `0a3db99a` own site, About us (primary) | not found | 1 |
| Securitas Hrvatska | created | `7d091eb1-4929-4fcb-8cb4-2206a1f577ca` | HR | enterprise, Guarding | Securitas AB | securitas.com.hr | `2ed11d06` own site, Osnovni podaci (primary) | not found (the page gives only share capital) | 3 |
| Guàrdia Urbana de Barcelona | created | `6d77871a-213d-4712-9298-b221f0178773` | ES | agency, Local police | Barcelona City Council | none set (ajuntament.barcelona.cat is the whole council) | `59213219` council site, Guàrdia Urbana "Funcions" page (strong) | n/a | 4 (3 moved from the council, 1 new) |
| Bombers de Barcelona | created | `090e8b9a-f893-4e3b-9928-85fd5317bbf6` | ES | agency, Fire | Barcelona City Council | none set (same reason) | `f2fc6248` council site, Bombers home (strong) | n/a | 0 (see below) |
| Trøndelag brann- og redningstjeneste IKS | **existing** | `efbc4327-756e-4192-a09e-9a8bdd967c81` | NO | agency, Fire | none | tbrt.no | (existing) | n/a | 2 new. It already had 6 speaker rows from the re-scan |

### Choices and notes

**Names.** Each name comes from the firm's own site or an official register:
- Securitas Thailand and Securitas Hrvatska are named as their own sites write them.
- The legal form of Securitas Hrvatska is "SECURITAS HRVATSKA društvo s ograničenom odgovornošću za tjelesnu i tehničku zaštitu osoba i imovine" (OIB 33679708526).
- For Securitas Thailand, the Thai legal entity was seen only on a business-data site ("Securitas Security Guard (Thailand) Limited"), so it was not used.

**Types.**
- **Falck:** its own site says "a global market leader in emergency response and healthcare services", lists ambulance, and offers no security or guarding. So Falck is a public-safety EMS account, not a private security firm.
  - It is kind `parent_body`, since it is the Danish group holder, like ISS A/S.
  - Its type is EMS and its tag is DFR. A company kind would have made it SSP, and the app refuses a public-safety type on a company account.
- **ISS Australia:** Aviation security. Its own pages say "ISS is a leading provider of AVIATION SECURITY SERVICES … across Australia", and it sponsors the AAA aviation security stream.
- **Rapid Säkerhet:** Guarding. Its site title is "Auktoriserat säkerhetsföretag & vaktbolag", and it also runs an alarm centre.

**Shared domain.** securitastechnology.com is now the domain of four accounts: US, CA, SE and NO. Each is country-scoped, as with g4s.com.

**Linked by the app at once.** As soon as the accounts existed, the app's name linking attached one older mention to each of two accounts:
- a dr.dk article ("Falck") to Falck A/S
- a Mossos d'Esquadra private-security bulletin PDF ("Guardia Urbana de Barcelona") to Guàrdia Urbana de Barcelona

**Not created:**
- **ULC** (Urząd Lotnictwa Cywilnego, the Polish civil aviation authority) and **PAŻP** (Polska Agencja Żeglugi Powietrznej, the air navigation services agency): no public-safety segment in S-local-27 fits a civil aviation regulator or an air navigation services provider. "Airport operator" is for airports. They speak at every Droniada Future Forum (G5-19).

## Event rows loaded (40, all kept)

**Securitas Technology Canada Corporation** (exhibitor):
- Security Canada East 2024: Booth 700 (`fa58ef47`)
- Security Canada East 2025: Booth 213 (`c9b74b56`)
- Security Canada East 2026: Booth 213 (`e6a0cc91`)
- Security Canada Central 2024: "Securitas Technology Canada Corporation · Booth 236" (`22fedfd2`)
- Security Canada Central 2025: Booth 630 (`ed68a7b3`)
- Security Canada Central 2026: Booth 323 (`ecbca8d1`)
- The East lists give the global site address. They are taken as the Canadian company, as the Canada pass judged them.

**ISS Facility Services Australia Limited**, AAA National Conference:
- 2024 sponsor and presenter: "Aviation Security Stream Partner Welcome", Phil Brezzo (`d6328891`)
- 2025 presenter: Phil Brezzo (`6570cb93`)
- 2026 sponsor: the 2025 programme advert "WE PROUDLY SUPPORT THE AVIATION SECURITY STREAM PARTNER AT THE 2026 AAA NATIONAL CONFERENCE … au.issworld.com" (`6570cb93`)
- 2026 presenter: speakers page, Phil Brezzo, "ISS Facility Services Australia and New Zealand" (`a15f4613`)

**Rapid Säkerhet AB:**
- UAS Forum Sweden 2026, presenter: Mats B. Adman, "VD och koncernchef" (`67feffb9`)

**Securitas Sverige AB**, Almedalen (presenter):
- 2024: Cristina Petrescu (`91b22bd3`)
- 2025: Cristina Petrescu, "vd, Securitas Sverige" (`012bde93`)
- 2026: Anna Rise, arranger of the close protection seminar (`de6b7ef1`)

**Securitas Technology Sverige AB:**
- SäkerhetsDagen 2025, presenter: Anne Haaber-Bernth, "VD Securitas Technology" (`478cdb4e`)
- SäkerhetsDagen 2026, exhibitor: "Några av våra utställande partners var Securitas Technology". The page `a286cf38` was published 21 Sep 2026 and speaks of "årets upplaga".
- Sectech Sweden 2025, presenter: Gustav Norvik (`cee8986f`)
- Sectech Sweden 2025, exhibitor: the Stockholm address on the list (`fdcce804`)

**Securitas Technology AS:**
- Sectech Norge 2025, exhibitor: "Securitas Technology Norge AS", Bøkkerveien 5 (`cde6b11c`)
- Sectech Norge 2025, presenter: Kim André Dalsaune (`3781e2ea`)
- Sectech Norge 2027, exhibitor (`d385ca46`)

**Securitas Oy:**
- FinnSec 2025, exhibitor: Booth 6a50 (`f7f08ce7`)

**Verisure Oy:**
- FinnSec 2025, exhibitor: Booth 6b39 (`f7f08ce7`)

**G4S Security Services A/S:**
- Sikkerhedsdagen 2024, presenter: Ole Knudsen, "direktør i G4S og formand for SikkerhedsBranchen" (`f57410c3`)

**Falck A/S:**
- Sikkerhedsdagen 2024, presenter: Kim Holst (`f57410c3`)
- Beredskabskonferencen 2024, delegation: "både Beredskabsstyrelsen, Falck, …" (`4c168f54`), the same words the earlier batch used for the other bodies
- Beredskabskonferencen 2025, presenter: Kim Holst, "Virksomhedsberedskabet i Falck" (`2de36bd6`)
- EMS Europe Congress 2025, sponsor: "Sponsor – Gold Falck A/S" (`956ead53`)
- Danish Security Fair 2025, exhibitor: "Falck Global Assistance E-4216" (`61b79249`). This is a Falck business unit, so it is on the group account.

**Securitas Thailand:**
- Secutech Thailand 2026, presenter: Freddie Eriksson, Country President (`933c9b32`)

**Securitas Hrvatska:**
- Civilna zaštita i sigurnost gradova 2024, presenter: Neven Pijanović (`e6a41fe4`)
- Adria Security Summit 2025, presenter: Ivan Funčić, COO (`0e1e058b`)
- Adria Security Summit 2026, exhibitor: "Securitas · https://www.securitas.com.hr" (`c273e017`)

**Guàrdia Urbana de Barcelona** (presenter):
- Security Forum 2024: Sergeant Iván Guerrero (`42727e32`)
- Security Forum 2026: Pedro Velázquez (`fd25d4d6`)
- UNVEX 2024: "Barcelona Local Police" (`54ddd29c`)
- jornada EPSI-UAB 2026: Josep Jordi Guerrero Nievas (`3ea828c9`)

**Trøndelag brann- og redningstjeneste IKS** (presenter):
- BRANNVESENKONFERANSEN 2024: Torbjørn Mæhlumsveen, "brann- og redningssjef" (`01ef91e4`)
- Fagforbundets årlige brannkonferanse 2024: Kenneth Madsø (`75aefde1`)

## Barcelona City Council rows moved

Three council presences named the Guàrdia Urbana alone, and each was loaded on Guàrdia Urbana de Barcelona with the same page and words:
- Security Forum 2024 `645e66db`
- Security Forum 2026 `be2861e8`
- UNVEX 2024 `80d02bf0`, "Barcelona Local Police", which is the Guàrdia Urbana

How the council copies were undone:
1. Each row was put back up for review with `add_event_presence(…, 'pending')`. This works only for a row this approver wrote and no person decided.
2. The rows were then undone with `undo_event_rows`, with the reason "moved: the words name the Guàrdia Urbana de Barcelona alone …".
3. Result: 3 undone.

Left on the council:
- **FEPSU 2026 presence `e578511c`:** Sebastià Massagué, "Director del Servicio de Protección Civil, Prevención, Extinción de Incendios y Salvamento del Ayuntamiento de Barcelona". That service covers civil protection as well as the fire service, so it is not clearly Bombers de Barcelona alone. This is why Bombers de Barcelona has no event row.
- **City services and council-wide rows:** SCEWC, the Security Forum 2025 sponsorship ("Ayuntamiento de Barcelona") and FEPSU 2025.

**For the owner:**
- The contacts Pedro Velázquez ("Intendent Major i Cap de la Guàrdia Urbana") and Josep Jordi Guerrero Nievas ("Intendente mayor de la Guardia Urbana de Barcelona") still have their job on Barcelona City Council. Their speaker rows count for the council through that job. Moving a job needs a person, through the contact's page.
- Sebastià Massagué's job is in the same position.
