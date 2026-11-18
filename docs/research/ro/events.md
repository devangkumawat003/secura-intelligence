# Romania: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/ro-roster.json` (386 accounts, 0 people at the start). One pass on 18 Nov 2026, through the app's own actions as the delegated approver; feed `research:ro:events`, pages saved with AUTO_READ=0. All files are in `docs/research/logs/events-2026-11-18/`.

- Loader data: `ro-events.json` and `ro-events-2.json` (Romanian Security Fair, see below).
- Picks: `ro-picks-1.tsv` to `ro-picks-6.tsv`, with `ro-save-1.txt` to `ro-save-6.txt`.
- Searches: `ro-search-1.txt` to `ro-search-6.txt`.
- Dry runs and writes: `ro-load.txt` (also `ro-load-dry.txt`, `ro-load-write.txt`, `ro-load-dry-2.txt`, `ro-load-write-2.txt`).

**Totals loaded:** 14 event editions in 13 series (12 new series, Congresul Primarilor with 2 editions, and 1 new edition joined to the existing INTERSCHUTZ series); 25 people rows, which made **22 new contacts** (Raed Arafat, Ionuț-Florin Pucheanu and Laurențiu-Dan Leoreanu each appear at two events and were linked the second time); 25 appearances (4 speaker, 18 panellist, 3 attendee); 17 account presences (7 exhibitor, 7 delegation, 1 organiser, 2 sponsor); **27 of our accounts present** at one or more events.

After the write the saved series names were read back from the database: every name equals the name in the loader files. One write was stopped by the guard: "Romanian Security Fair" would have joined "Romanian Security Summit" (score 0.62). They are different events (the Fair is run by ARTS every two years, the Summit is a separate show at Romexpo), so the Fair was loaded under the page's fuller name "Romanian Security Fair (RSF)" from `ro-events-2.json`.

Romanian public-safety agencies report events in short press notes on igsu.ro, isu*.igsu.ro, dsu.mai.gov.ro and anp.gov.ro: who attended, rarely who spoke. Most named speakers come from organisers' own pages: the Congresul Primarilor programmes, Smart City Highlights, the Black Sea and Balkans Security Forum programme and the RMT conference speaker list. The police, gendarmerie and border police sites (politiaromana.ro, jandarmeriaromana.ro, politiadefrontiera.ro) and the Police Academy site timed out or returned errors, which is where most missing rows would be (see Manual sources).

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| Black Sea Defense and Aerospace (BSDA) | TNT Productions Romania | Every two years, May (next 17 to 19 May 2028, Romexpo) | București (Romaero Băneasa in 2026) | Defence, MAI structures, industry | 2026 (13 to 15 May, 10th edition); 2024 (22 to 24 May) seen, no account named | `2b8c94ce` (IGSU note), `a1892df7` (exhibitor list), `c82f501c`, `6aca936a` |
| Romanian Security Summit | ARTS with a&s Adria | First edition 2025, November; next 3 to 4 Nov 2027 | București (Romexpo) | Security industry, IGSU | 2025 (5 to 6 Nov) | `62f11ca1`, `772e0a1e`, `b5f08ae3`, `789049f7` |
| Romanian Security Fair (RSF) | Asociația Română pentru Tehnică de Securitate (ARTS) with ROMEXPO | Every two years, October | București | Security industry, IGSU | 2026 (14 to 16 Oct, 8th edition) | `65ec07cc`, `1973137b` |
| Black Sea and Balkans Security Forum | New Strategy Center | Yearly | București (InterContinental Athénée Palace) | Government, defence, MAI | 2026 | `685a9ccd`, `dd0abba3` (programme) |
| Congresul Primarilor și Administrației Locale din România | Asociația Română pentru Smart City (ARSC), in Green Energy Expo & Romenvirotec | Yearly, March or April; 3rd edition 23 March 2027 | București (Romexpo) | Mayors, county councils, MAI directorates | 2025 (10 April); 2026 (3 March) | `7c98f95f`, `e7a58828`, `28043fc4`, `a4d601ae` |
| Smart City Highlights | UNSTPB with UNCJR, AMR, ACoR, AOR and CITI Cluster | Yearly, October (2nd edition in 2026) | București (POLITEHNICA) | Municipalities, county councils | 2026 (7 Oct) | `396fe680` |
| INTERSCHUTZ (existing series) | Deutsche Messe | Every five years, June | Hannover (DE) | Fire and rescue | 2026 (1 to 6 June): ISU Mureș team in the Holmatro Rescue Challenge | `d147fc65` |
| European Civil Protection Forum | European Commission (DG ECHO) | Every two years | Brussels (BE) | European civil protection | 2026 (3 to 4 Nov, 9th edition) | `5cd7700f`, `20046700` (DSU note), `d233ae94` |
| conferința de lansare a proiectului FIPRO RO-UA | ISU "DELTA" Tulcea (Interreg NEXT România-Ucraina) | One-off, project launch | Tulcea | ISU, IGSU, Odesa emergency service | 2025 (19 Sept) | `f1579fbf` |
| FRONTLINERS | Asociația Frontliners with the Border Police school in Iași | Yearly, autumn (3rd edition in 2026) | Iași | Border police, police, document fraud experts | 2026 (29 Sept to 2 Oct) | `6a3e11e9`, `c685f29b`, `48eec957` |
| Conferință Digitalizare Sistem Penitenciar (FDSP) | IPA Regiunea 20 București | First edition 2026, September | Not stated | ANP and prison units, IGPR invited | 2026 (14 to 17 Sept) | `fc538a73` |
| Conferința Națională Militară de Științe Comportamentale | Military (Cercul Militar Național) | Yearly | București | Military and MAI psychologists, ANP | 2026 (21 to 22 May) | `156a458b` |
| Romanian Military Thinking Conference (RMT) | Defence Staff, MoND | Yearly, November (7th in 2025) | București | Defence, MAI structures listed as contributors | 2025 (13 to 14 Nov) | `af1f3f8e`, `3aa7de07` |

## Our accounts at events

Moderators and chairs would be loaded as panellist with topic "moderator: ...". Partners named "partener instituțional" are loaded as **sponsor** (the nearest presence role the app has); the words on the page say "partener instituțional". Verified means the page is dated within the last 12 months. Page ids are the first 8 characters of the `source_item` id.

### Black Sea Defense and Aerospace 2026 (5 accounts)

| Account | Person | Title (page words) | Role | Page |
| --- | --- | --- | --- | --- |
| General Inspectorate for Emergency Situations | Constantin Florea | general de brigadă dr. ing. | attendee (13 May 2026) | `2b8c94ce` |
| General Inspectorate for Emergency Situations | (account) | "MAI - General Inspectorate for Emergency Situations (IGSU)" | exhibitor, stand D436 | `a1892df7` |
| General Inspectorate of Romanian Police | (account) | "MAI - General Inspectorate of the Romanian Police" | exhibitor, stand D436 | `a1892df7` |
| General Inspectorate of the Romanian Gendarmerie | (account) | "MAI - Romanian Gendarmerie" | exhibitor, stand D436 | `a1892df7` |
| Ministry of Internal Affairs | (account) | "Ministry of Internal Affairs - MAI D436" | exhibitor | `a1892df7` |
| Ministry of National Defence | (account) | "Ministry of National Defense - MoND B219" | exhibitor | `a1892df7` |

### Romanian Security Summit 2025 (3 accounts)

IGSU showed two unmanned aerial systems (UAS) on its stand.

| Account | Person | Title (page words) | Role | Page |
| --- | --- | --- | --- | --- |
| General Inspectorate for Emergency Situations | Benone-Gabriel Duduc | adjunctul inspectorului general al IGSU | attendee (5 Nov 2025) | `62f11ca1` |
| General Inspectorate for Emergency Situations | (account) | "În cadrul standului IGSU au fost prezentate două sisteme aeriane fără pilot" | exhibitor | `772e0a1e` |
| Bucharest-Ilfov Emergency Situations Inspectorate | (account) | "personal al ISU București-Ilfov" | delegation | `772e0a1e` |
| Special Emergency Intervention Unit | (account) | "Unității Speciale de Intervenție în Situații de Urgență" | delegation | `772e0a1e` |

### Romanian Security Fair (RSF) 2026 (2 accounts)

| Account | Person | Title (page words) | Role | Page |
| --- | --- | --- | --- | --- |
| General Inspectorate for Emergency Situations | (account) | "sunt prezenți cu un stand de informare preventivă" | exhibitor | `1973137b` |
| Bucharest-Ilfov Emergency Situations Inspectorate | (account) | ISU "Dealul Spirii" București-Ilfov staff on the IGSU stand | delegation | `1973137b` |

### Congresul Primarilor și Administrației Locale din România 2026 (10 accounts)

| Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- |
| Craiova Municipality | Lia Olguța Vasilescu | Primarul Municipiului Craiova, Președintele Asociației Municipiilor din România | speaker: official opening | `e7a58828` |
| Brăila County | Iulian Francisk-Chiriac | Președinte, Consiliul Județean Brăila | panellist: Panel 1 | `e7a58828` |
| Ploiești Municipality | Mihai Polițeanu | Primar, Municipiul Ploiești | panellist: Panel 2 | `e7a58828` |
| Roman Municipality | Laurențiu-Dan Leoreanu | Primar, Municipiul Roman | panellist: Panel 2 | `e7a58828` |
| Sighișoara Municipality | Ioan-Iulian Sîrbu | Primar, Municipiul Sighișoara | panellist: Panel 2 | `e7a58828` |
| Alexandria Municipality | Augustin Ioan | Viceprimar, Municipiul Alexandria | panellist: Panel 2 | `e7a58828` |
| Ministry of Internal Affairs | Cătălin Giulescu | Chestor de poliție, Director General, Direcția Generală pentru Evidența Persoanelor - MAI | panellist: Panel 2 | `e7a58828` |
| Ministry of Internal Affairs | Răzvan Jiga | Chestor de poliție, Director General, Direcția Generală pentru Comunicații și Tehnologia Informației - MAI | panellist: Panel 2 | `e7a58828` |
| Mehedinți County | Aladin Georgescu | Președinte, Consiliul Județean Mehedinți | panellist: Panel 3 | `e7a58828` |
| Orșova Municipality | Adrian Cican | Primar, Municipiul Orșova | panellist: Panel 3 | `e7a58828` |
| Argeș County | Marius Florinel Nicolaescu | Vicepreședinte, Consiliul Județean Argeș | panellist: Panel 3 | `e7a58828` |

### Congresul Primarilor și Administrației Locale din România 2025 (6 accounts)

| Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- |
| Galați Municipality | Ionuț Pucheanu | Primarul Municipiului Galați | panellist: Panel 1 | `7c98f95f` |
| Botoșani Municipality | Cosmin Ionuț Andrei | Primarul Municipiului Botoșani | panellist: Panel 2 | `7c98f95f` |
| Roman Municipality | Laurențiu-Dan Leoreanu | Primarul Municipiului Roman | panellist: Panel 2 | `7c98f95f` |
| Moinești Municipality | Valentin Vieru | Primarul Orașului Moinești | panellist: session with the European Commission (SCN) | `7c98f95f` |
| Călărași Municipality | Stoian Gheorghe | Viceprimarul Municipiului Călărași | panellist: same session | `7c98f95f` |
| Râmnicu Vâlcea Municipality | Andreea Iordache | Administrator Public, Râmnicu Vâlcea | panellist: same session | `7c98f95f` |

### Other editions

| Event | Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- | --- |
| Smart City Highlights 2026 | Botoșani County | Valeriu Iftime | Președinte al CJ Botoșani | speaker: official opening, for UNCJR | `396fe680` |
| Smart City Highlights 2026 | Galați Municipality | Ionuț-Florin Pucheanu | Primar al Municipiului Galați | speaker: official opening, for AMR | `396fe680` |
| Black Sea and Balkans Security Forum 2026 | Ministry of Internal Affairs | Raed Arafat | State Secretary & Head of the Emergency Situations Department, Ministry of Interior, Romania | panellist: Panel IXb, societal resilience | `dd0abba3` |
| Black Sea and Balkans Security Forum 2026 | Ministry of National Defence | Sorin Moldovan | State Secretary for Policy Planning, Ministry of National Defence, Romania | panellist: Panel XVIb | `dd0abba3` |
| European Civil Protection Forum 2026 | Ministry of Internal Affairs | Raed Arafat | secretarul de stat în MAI, șef al DSU | attendee: led the DSU delegation | `20046700` |
| INTERSCHUTZ 2026 | Mureș County Emergency Situations Inspectorate | (account) | "Mureș Extrication Team, lotul de descarcerare al ISU Mureș"; won "Best Technical Team" | delegation | `d147fc65` |
| conferința de lansare a proiectului FIPRO RO-UA 2025 | Tulcea County Emergency Situations Inspectorate | (account) | ISU "DELTA" Tulcea organised it | organiser | `f1579fbf` |
| conferința de lansare a proiectului FIPRO RO-UA 2025 | General Inspectorate for Emergency Situations | (account) | "în calitate de partener asociat" | delegation | `f1579fbf` |
| FRONTLINERS 2026 | Iași County Police Inspectorate | (account) | "Partener instituțional" | sponsor | `6a3e11e9` |
| FRONTLINERS 2026 | Border Police Territorial Inspectorate Iași | (account) | "în calitate de partener instituțional" | sponsor | `c685f29b` |
| Conferință Digitalizare Sistem Penitenciar 2026 | National Administration of Penitentiaries | (account) | director general, deputies, directors and ICT staff listed as participants | delegation | `fc538a73` |
| Conferința Națională Militară de Științe Comportamentale 2026 | National Administration of Penitentiaries | (account) | psychologists from the central office and units | delegation | `156a458b` |
| Romanian Military Thinking Conference 2025 | Ministry of National Defence | Simona Cojocaru | Defence Policy Director, Ministry of National Defense | speaker: Ukraine session, 13 Nov | `3aa7de07` |

### Top events by our accounts present

1. Congresul Primarilor și Administrației Locale din România: 15 accounts over 2025 and 2026 (10 in 2026, 6 in 2025; Roman in both).
2. Black Sea Defense and Aerospace 2026: 5 accounts (IGSU, IGPR, Gendarmerie, MAI, MoND).
3. Romanian Security Summit 2025: 3 accounts (IGSU, ISU București-Ilfov, the Special Emergency Intervention Unit).
4. Romanian Security Fair (RSF) 2026, Black Sea and Balkans Security Forum 2026, Smart City Highlights 2026, FRONTLINERS 2026, the FIPRO RO-UA launch: 2 accounts each.

## Not loaded, with the reason

| What | Why |
| --- | --- |
| Unmanned Systems Forum 2025 (Raed Arafat, panellist, Panel III, `80102944`, `aa3ca2f7`) and 2024 (Lt. Gen. Teodor Incicaș, MoND, `ccb96e38`, `ada6fd8e`) | The forum's name is only in the page titles. The 2024 body spells it "Umnaned Systems Forum". The loader needs the event name in the body, so neither edition was loaded. Rows are ready if a page with the name in its text is found. |
| SIGSEC 2026 (Safety, Public Order, Emergency Services & Homeland Security Conference, 17 Nov 2026, Police Academy, by TNT Productions) | Saved (`75742d16`), no names or agencies yet. A strong fit for Secura: MAI structures, emergency services, outdoor display and live demonstrations. |
| Romanian Security Summit and the Romanian Security Fair: IGSU and Poliția Română as "Parteneri instituționali" | The partner list on `b5f08ae3` does not say which edition; not loaded. |
| Congresul Primarilor speaker page (`28043fc4`) | Mixes recent editions; the edition pages were used instead. |
| Mayors of Bucharest sectors and of towns or communes (Sector 2, Sector 6, Beclean, Vulcana-Băi, Călinești) | Not accounts in the roster. |
| Salvamont România (ICAR 2025 talk in the US, delegation to CISA-ICAR 2026 in Innsbruck, host of the CISA-ICAR congress in Romania in 2027; Salvamont Brașov at the European Civil Protection Forum 2026, `d233ae94`) | Salvamont is not an account. Salvamont Brașov is a county service, but the page does not name Brașov County. Worth adding Salvamont România as an account: 200+ drones and a world congress at home in 2027. |
| Conferința Națională a Societății de Medicină de Urgență și Catastrofă 2026 (Iași, 1 to 4 July, `0f9dfde8`) and CongrEMs 2026 (Târgu Mureș, `aa931ddd`) | Named people are from UPU-SMURD hospital units, which are not accounts; no county ambulance service named. |
| Bucharest Science Festival 2026, "Știința în acțiune" (MAI headquarters, 24 Sept, `5f337458`) | An MAI equipment show for pupils with two fire drones; no unit named on the page. |
| CROSSFLOOD final coordination conference (Vienna, June 2026, `0498667c`) | A project meeting, not an event series. |

## Not found

- **Events checked with no account of ours named:** Cluj Drone Industry Forum 2026 (`ed100eab`), FAST Forum 2026 (`9a164a4f`), Smart Communities Forum 2026 (`a60016dd`), SCoR Conference 2026 (`8ea790a3`), SEESOF 2025 (Târgu Mureș, `fb46bcd1`, `f895a404`, `41824817`), CyberCon Romania 2025 (`5a64ddfc`), EUROGENDFOR drones workshop 2025 (`04cd6d06`, no gendarmerie named), ENIS project launch (Galați, 9 Dec 2025, `f34faa96`, no Romanian unit named), Consiliul Județean Cluj drone awareness action (`c36f0864`, no event name), BSDA 2024 conference (`c82f501c`).
- **Searched with no page found:** Drone Days Romania (none exists; the German Drone Days came up), AeroDrone, ANRCTI, AMR congress (only AMR general assemblies), Securitas Expo, Milipol 2025 Romanian delegation, EENA 2025 Romanian speakers, Poliția Locală conferences, county police (IPJ) drone conferences, airport and port security conferences, Romsilva and Coast Guard events, EuroPris.
- **Accounts with no event found:** the 41 county ambulance services, 35 prisons (except ANP itself), 16 airports, 4 port administrations, the forestry and environment agencies, the Coast Guard, Customs, General Aviation Inspectorate (IGAv; Drobeta Fly-In 2026 and BIAS seen on Facebook only), 41 of 42 county emergency inspectorates by name (only Tulcea, Mureș and București-Ilfov found) and all county police and gendarmerie inspectorates except Iași police. 359 of 386 accounts have no event row.

## Competitors and dealers exhibiting

BSDA 2026 exhibitor list (`a1892df7`), notes only: DroneShield, Delair, Quantum-Systems, SKY-WATCH, Shield AI, Kratos, General Atomics, IAI, Aeronautics, MSP Intech, La Orizont UAV (Romanian drone seller and school). No DJI dealer, Skydio, Parrot, BRINC, Flock Safety or Axon listed. The partners Dronshop Romania and SkylineDrones Romania were not found at any event (as in `docs/research/partners/europe-2-events.md`).

## Manual sources

Added to `docs/research/ro/manual-sources.md`, rows 19 to 25: the Police Academy conference programmes (Jandarmeria Română, tradiții și perspective, 13th edition 2026; Provocări și strategii în ordinea și siguranța publică, 11th edition 2025), politiadefrontiera.ro FRONTLINERS 2025 and 2026 notes, Facebook posts (Border Police and ISU București-Ilfov at BSDA 2026, Poliția Română at SIAS-BIAS 2026, IGAv at Drobeta Fly-In 2026), the DSU note 1174, the SIGSEC 2026 speakers when published, and the Scribd copy of the 2025 international gendarmerie conference.

## Searches run

**58 Firecrawl web searches** in 6 batches (`ro-search-1.txt` to `ro-search-6.txt`, country `ro`): 53 in Romanian, 5 in English. 8 WebSearch queries (4 Romanian, 4 English) and about 12 WebFetch page reads to check pages before saving. Pages saved: 60 new, 1 already in the app; 3 failed (two politiadefrontiera.ro notes timed out, dsu.mai.gov.ro note 1174 had no text). Two Police Academy addresses saved as the site's home page (`eb594418`) and are not cited.
