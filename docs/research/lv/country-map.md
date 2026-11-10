# Latvia: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show LV <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are EUR as printed. Latvian pages write thousands with a space (10 000 euro) and decimals with a comma; this file writes 10,000 EUR. VAT (PVN) is stated only where the page states it. Laws are cited from **likumi.lv** (the official legal acts portal of Latvijas Vēstnesis). Each article was read from the version in force on 6 Nov 2026 (`doc.php?id=<id>&version_date=06.11.2026`) and saved as the publisher's text at the act's address with an article anchor (e.g. `https://likumi.lv/ta/id/287760#p9`); a Cabinet regulation's points are saved the same way and titled "pants" by our script, but they are points (punkts).

## Summary
- **No police, border, fire or municipal body in Latvia runs a dock** (no DJI Dock and no competitor dock found) ⚠. Docks are sold to companies: dealer pages offer "DJI Dock 3 dokstacija" and explain the permit path for docks with the Civil Aviation Agency (CAA) `f2eea9db`, `a47da54b`, `f417a36d`.
- **Public safety buys drones in small, open tenders, often from Baltic Drone Group.** Valsts policija bought drones from A-GEO and Baltic Drone Group for 114,610.36 EUR (Jun 2025) `c66cd7f5`; Jelgava city police bought one drone from Baltic Drone Group for 4,375.00 EUR (Aug 2026) `b949e378`; the state forest company bought drones from Baltic Drone Group for 519,000.00 EUR (Mar 2026) `88cb15cf`; the border guard bought from BELSS (2024) `156c1ca7`, `06344978`. Makers are not named on these notices ⚠.
- **The fire and rescue service (VUGD) has flown drones since 2019** with 43 drones bought through an Interreg Latvia and Lithuania project (EMERG_TECH, LLI-267), VUGD's share 322,833.00 EUR `412232ee`, `e1211e91`. Police use drones for traffic watch `3b2ee307`, `5671ea17`.
- **Police, border, fire and prison drones are state drones with their own rules.** The aviation law defines a "valsts bezpilota gaisa kuģis" used for "muitas, policijas, valsts drošības, meklēšanas un glābšanas, ugunsdzēsības, civilās aizsardzības" and other tasks `448f1901`; such flights may depart from the law where special rules allow (art. 117.8) `01413791`, and the Cabinet drone rules exempt state flights in the specific category from declarations and from most geographical-zone limits (points 66, 67) `126e285c`, `0be6f4f8`. If a state body hires a non-state operator, the exemptions do not apply (point 62.1) `bc78d1ad`. No Latvian rule names docks ⚠.
- **The Chinese-drone line: no state decision found** ⚠. The only saved line is a Latvian maker (Atlas) saying that in North America police and fire are moving away from "Ķīnas produkcijas, tā paša DJI ražojumiem" (LSM, Feb 2024) `de0cf9aa`. The security service warned against Hikvision and Dahua cameras in 2020, not drones ⚠ (search snippet only).
- **Small purchases: the procurement law's own procedure starts at 10,000 EUR** for supplies and services and the simplified article 9 procedure runs up to 42,000 EUR `45195bf1`; values count without VAT `425cbf32`. The amendments in force 9 Jun 2026 raise this from 2028: small purchases up to 20,000 EUR and simplified purchases from 20,000 to 140,000 EUR `3be5c0b9`. EU threshold from 1 Jan 2026: 140,000 EUR for supplies and services `cf45d82e`. Towns sample: Talsi asks for a small price survey from 1,000 EUR `2c41fe9a`; Krāslava from 3,000 or 7,000 EUR `aac27ac1`.
- **Recommendation: treat Latvia as an open DJI market with no dock buyer yet, and start with Valsts policija and VUGD through the dealers who win their tenders.** Police and VUGD fly drones and buy in small lots `c66cd7f5`, `412232ee`; a dock set fits under the 42,000 EUR article 9 band `45195bf1`; dealers already sell DJI Dock 3 in Latvia `f2eea9db`. Counter-drone work dominates the public debate (police may down drones since 2025) `34866a28`, `6f1d0c30`. Today there is no Confirmed DJI dock lead in Latvia.

## A. Country basics
### A1. Languages
- "Latvijas Republikā valsts valoda ir latviešu valoda" (Valsts valodas likums, art. 3 (1)); the state also protects the Latgalian written language (art. 3 (4)) `8ca3cde4`.
- Russian: widely spoken, especially in Riga and Latgale ⚠ (not on a saved page). For search: Latvian first, Russian as a second language for Latgale and Riga ⚠ (our judgement).
- The app has no Latvian (`lv`) word list and `LV` is not in `COUNTRY_LANGUAGE`, so Latvia falls back to the English list today (block H).

### A2. Levels of government
| Level | Latvian word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | valsts; ministries and their institutions (iestāde) | 1 | Yes | `95f6d297`, `dbcd4620` |
| Municipalities | valstspilsētu pašvaldības (state cities) and novadu pašvaldības (counties) | 42: "35 novadu pašvaldības un septiņas valstspilsētu pašvaldības" after the 2025 elections | Yes: only the dome adopts the budget regulation (Pašvaldību likums, art. 10 (1) 1)) | `d8d4ff64`, `85d14156` |
| Inside a novads | pilsētas and pagasti | ⚠ count | No (territorial units) | `1fc9d7de` |

- "Latvijas Republiku iedala šādās administratīvajās teritorijās: 1) valstspilsētu pašvaldību teritorijās; 2) novadu pašvaldību ... teritorijās" (ATAVL art. 4 (1)) `1fc9d7de`.

### A3. Reforms in the last 5 years (since Nov 2021)
- Municipalities: 43 from 1 Jul 2021 to the 2025 elections; then 42, as Varakļāni novads merged into Madona novads `d8d4ff64`.
- Procurement: amendments to the procurement law in force 9 Jun 2026; higher national thresholds from 1 Jan 2028 `3be5c0b9`, `45195bf1`.
- Drones: the Cabinet's "Bezpilota gaisa kuģu lidojumu noteikumi" (likumi.lv id 351478) govern flights today `e754e8eb`; the old 2021 rules are no longer in force ⚠ (search snippet).
- Counter-drone: police may down drones; the amendment to the police law was passed in third reading on 27 Mar 2025, 76 votes for and 6 against, in force on adoption `34866a28`, `7c055db1`.

### A4. EU, EEA or neither, and which EU rules apply
- EU member. EU drone rules apply through Regulation (EU) 2019/947, which the Cabinet rules cite `126e285c`; EU procurement thresholds apply `cf45d82e`.

## B. The accounts, per segment
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | "Policija sastāv no Valsts policijas, pašvaldības policijas un ostas policijas"; "Valsts policija ir iekšlietu ministra pārraudzībā esoša iestāde" (Par policiju, art. 15); regional units such as the "Kurzemes reģiona pārvalde" | Valsts policija buys on TED | `95f6d297`, `3b2ee307`, `c66cd7f5` |
| Municipal police | pašvaldības policija, set up by a municipality or jointly (art. 19) | The municipality buys (Jelgava) | `87ede446`, `b949e378` |
| Border guard | Valsts robežsardze | Yes, buys on TED | `156c1ca7`, `6f1d0c30` |
| Fire and rescue | Valsts ugunsdzēsības un glābšanas dienests (VUGD); "92 VUGD struktūrvienības, ieskaitot posteņus" (2019) | Yes | `412232ee`, `e1211e91` |
| Ambulance (EMS) | Neatliekamās medicīniskās palīdzības dienests (NMPD) ⚠ (no drone page saved) | ⚠ | |
| Prisons | Ieslodzījuma vietu pārvalde, may stop drone flights (drone rules point 3) | ⚠ | `e754e8eb` |
| Customs | VID muitas pārvalde ⚠ (no drone page saved) | ⚠ | |
| National Guard | Zemessardze; may stop drone flights when guarding objects (point 3) | Out of scope (military) | `e754e8eb` |
| Forestry, nature | Valsts meža dienests, Dabas aizsardzības pārvalde (point 3); AS "Latvijas valsts meži" (state forest company) | LVM buys on TED | `e754e8eb`, `88cb15cf` |
| Interior purchasing | Nodrošinājuma valsts aģentūra (NVA), "iekšlietu ministra pakļautībā esoša tiešās pārvaldes iestāde" | Buys for the interior sector ⚠ (scope below) | `dbcd4620` |
| Air navigation | VAS "Latvijas gaisa satiksme" (LGS), runs the drone zone map | | `eff51b09`, `7998bf7b` |
| Municipalities | 42 | Yes | `d8d4ff64` |

### What counts as an account
- Valsts policija (with its regional units), Valsts robežsardze, VUGD, Ieslodzījuma vietu pārvalde, NMPD ⚠, VID customs ⚠, NVA `95f6d297`, `156c1ca7`, `412232ee`, `e754e8eb`, `dbcd4620`.
- The 42 municipalities and their municipal police (e.g. Jelgava) `d8d4ff64`, `b949e378`.
- State companies with drone fleets: AS "Latvijas valsts meži" `88cb15cf`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Police (Valsts policija, state)
1. Need: regional units fly drones for traffic watch, e.g. the "Ziemeļkurzemes iecirkņa Reaģēšanas nodaļa" `3b2ee307`; the police college sees drones becoming part of daily police work `adbdbca3`.
2. Buying: Valsts policija tenders itself ("Dronu iegāde", 2025, two awards) `20754f42`, `c66cd7f5`, `6411a5aa`.
3. Money: EU Internal Security Fund: project VP/IDF/2024/5 (police training centre, drone contest) total 10 598 882 EUR, of which ISF 7 949 162 EUR `adbdbca3`.
4. Champion titles (no names kept here): "Tehniskā atbalsta vadības nodaļas priekšnieks" in the Galvenā kārtības policijas pārvalde `adbdbca3`; "Valsts policijas koledž..." staff speak at the drone conference `adbdbca3`.
5. Own dock or DFR plans: none found ⚠.

### Fire and rescue (VUGD, state)
1. Need and programme: drones at two levels, "reģionālajā un nacionālajā"; regional drones on units and fire tenders, national drones on a special vehicle with video link and mapping `412232ee`.
2. Money: Interreg V-A Latvia and Lithuania, EMERG_TECH (LLI-267), VUGD share 322 833.00 EUR `412232ee`.
3. Before that, VUGD "ir izmantojis nodarbināto privātos dronus" `412232ee`.
4. Champion title: VUGD prevention and public information staff spoke for the project ⚠ (no drone lead title on a saved page) `e1211e91`.

### Municipalities
1. Budget: only the dome adopts the budget regulation (art. 10 (1) 1)) `85d14156`.
2. Procurement rules: each municipality sets internal rules. **Three samples:**

   | Municipality | Lowest band | Next band | Proof |
   | --- | --- | --- | --- |
   | Talsu novads (rules Nr. 5, amended 2021) | "Mazo cenu aptauju ... no 1000,00 EUR līdz 4 999,99 EUR bez PVN" | price survey for goods and services from 5,000 to 9,999.99 EUR excl. VAT; article 9 purchase from 10,000 to 41,999.99 EUR | `2c41fe9a` |
   | Krāslavas novads (dome decision Nr. 299, 28 Mar 2024) | price survey for an institution from 3,000 to 9,999.99 EUR excl. VAT; for the municipality from 7,000 | the executive director (izpilddirektors) approves starting a procurement | `aac27ac1` |
   | Bauskas novads (2024) | price survey from 1,000 to 9,999.99 EUR ⚠ (table text broken in the PDF) | central purchases set by the izpilddirektors' order | `090b75aa` |

   - So a dock set under 10,000 EUR is a price survey decided inside the administration; up to 42,000 EUR an article 9 purchase run by a procurement commission ⚠ (our reading of three samples).
3. Real example: Jelgava city police drone, 4,375.00 EUR, Baltic Drone Group (2026) `b949e378`.

## D. How the money flows
1. **Sources.** State bodies from the state budget; EU funds for drones (Interreg for VUGD, ISF for police) `412232ee`, `adbdbca3`. Municipalities from their own budget `85d14156`.
2. **Budget calendar.** Talsi asks departments for their procurement plans within seven working days after the budget is adopted `2c41fe9a`. State budget calendar ⚠ not read.
3. **Budget line.** ⚠.
4. **Grants.** Interreg Latvia and Lithuania (EMERG_TECH) `412232ee`; ISF 2021 to 2027 `adbdbca3`. Foreign gifts: the United States handed "20 bezpilota gaisa kuģu" and three thermal optics to the border guard (agreement signed 31 Aug) `b0432448`.
5. **Free or provider-funded models.** None found ⚠.
6. **Where published.** TED and the IUB publication system `c66cd7f5`, `3be5c0b9`; municipal rules on municipal sites `2c41fe9a`.

## E. Buying routes and money bands
1. **Law.** Publisko iepirkumu likums (PIL), version in force 6 Nov 2026 `45195bf1`. The estimated price counts all taxes "izņemot pievienotās vērtības nodokli" (art. 11 (2)) `425cbf32`.
2. **Small-purchase limit.** "Ja publiska piegādes līguma vai publiska pakalpojuma līguma paredzamā līgumcena ir 10 000 euro vai lielāka, bet mazāka par 42 000 euro" the buyer follows article 9 (art. 9 (1)) `45195bf1`. Below 10,000 EUR the law's procedures do not apply and the municipality's own rules decide `2c41fe9a`, `aac27ac1`.
3. **Bands above.**

   | Band (supplies, services) | Procedure | Publication | Proof |
   | --- | --- | --- | --- |
   | Below 10,000 EUR | Own rules (price survey) | Own rules | `2c41fe9a` |
   | 10,000 EUR to below 42,000 EUR | Article 9 purchase, with a procurement commission (art. 9 (3)) | IUB | `45195bf1` |
   | From 42,000 EUR | Procedures of art. 8: atklāts konkurss, slēgts konkurss, sarunu procedūra and others | IUB | `4fbb2582` |
   | From 140,000 EUR (from 1 Jan 2026) | EU procedures | TED | `cf45d82e` |
   | From 1 Jan 2028 | Small purchases up to 20,000 EUR; simplified purchases 20,000 to 140,000 EUR; full procedures from 140,000 EUR | IUB | `3be5c0b9` |

4. **Utilities and defence.** Utilities supplies from 432,000 EUR (from 1 Jan 2026) `cf45d82e`; defence and security under their own law ⚠.
5. **Frameworks and central purchasing.**
   - "Centralizēto iepirkumu institūcija var iepirkt preces un pakalpojumus ... citu pasūtītāju ... vajadzībām" (art. 17 (1)) `9a41aba3`.
   - The interior ministry's NVA supports interior bodies; whether it buys drones for police, VUGD or the border guard ⚠ (its own drone tenders not found; the police and border guard tender drones themselves) `dbcd4620`, `c66cd7f5`, `156c1ca7`.
   - The national e-procurement system EIS and its e-shop ⚠ not read.
   - **No drone framework was found** ⚠.
6. **Contract changes:** art. 61 `978d68ad`.
7. **Rental, leasing, drone as a service:** a state body may hire a non-state operator, but then loses the state-flight exemptions (point 62.1) `bc78d1ad`.
8. **Innovation procurement:** "inovācijas partnerības procedūra" (art. 8 (1) 5)) `4fbb2582`.
9. **Gifts:** the US gift of 20 drones to the border guard `b0432448`.
10. **Urgency and single supplier:** "sarunu procedūra" (art. 8 (1) 6)) `4fbb2582`; exceptions in art. 5 `91625ea4`.
11. **Changes in the last 24 months:** the 2026 amendments `3be5c0b9`.
12. **Complaints:** the "Iepirkumu uzraudzības birojs ir Finanšu ministrijas padotībā esoša tiešās valsts pārvaldes iestāde" (art. 65 (1)) and its "iesniegumu izskatīšanas komisija" hears complaints (art. 67 (1)) `a89b759e`, `fced4b98`.

## F. Permissions to fly drones and docks
1. **State drones?** Yes. A "Valsts bezpilota gaisa kuģis" is a drone "(izņemot militāro bezpilota gaisa kuģi), kuru attiecīgā lidojuma laikā valsts institūcija izmanto dienesta (darba) uzdevumu izpildei" in customs, police, state security, search and rescue, firefighting, civil protection, prisons, border control and coast guard (Par aviāciju, art. 1) `448f1901`. "Valsts bezpilota gaisa kuģu lidojumu laikā var neievērot šā likuma prasības, ciktāl to paredz attiecīgo jomu regulējošās speciālās tiesību normas", but the operator must keep a comparable level of safety (art. 117.8) `01413791`. Municipal police are not a "valsts institūcija" ⚠ (our reading: they fly as civil operators).
2. **Cabinet drone rules for state flights:** state bodies may depart from the chapter's rules (point 61) `b2d8660c`; may fly without markings and remote ID in set cases (point 63) `358c5d2d`; need no declaration for a standard scenario in the specific category (point 66) `126e285c`; may ignore geographical-zone limits except near aerodromes and set points (point 67) `0be6f4f8`; CAA grants other airspace exemptions on request (point 68) `d36deba4`.
3. **Operator approval and training:** EU categories through CAA ⚠ (droni.caa.gov.lv not saved). Dealers say a DJI Dock 2 needs a PDRA or SORA permit while a Dock 3 can use an STS-02 declaration with its C6 label ⚠ (dealer's claim) `a47da54b`.
4. **BVLOS and docks:** no Latvian rule names docks ⚠. The dealer page: "STS-02 līdz 1 km vai 2 km ar novērotāju" ⚠ (dealer's claim) `a47da54b`.
5. **Airspace:** zones on "www.airspace.lv/drones/lv"; coordination in zones through the CAA system "CAA BGKIS" `eff51b09`. Who may propose a zone: municipalities, municipal police, the interior bodies and others (point 21) `56756bad`. LGS plans to modernise the zone database (prior notice, Oct 2026) `7998bf7b`. Officials of the police, municipal police, border guard, prisons, VUGD and others may order a pilot to land (point 3) `e754e8eb`.
6. **Camera and privacy:** the ombudsman (Tiesībsarga birojs) spoke on privacy at the 2025 police drone conference `adbdbca3`. Data State Inspectorate guidance ⚠ not saved.
7. **Local permits for a dock site:** not found ⚠.
8. **Civil operators:** CAA; dealers offer the permit process as part of a dock project `f417a36d`.
9. **Public records:** TED and IUB for buys `c66cd7f5`; flight applications are kept for at least two years in the portal ⚠ (point 60, seen in the script output, not saved).
10. **Dock permit time:** unknown ⚠.
11. **Policy on Chinese drones (DJI): nothing official found.**
    - No law, Cabinet decision or security service guidance naming DJI or Chinese drones was found ⚠.
    - Market view only: a Latvian drone maker says police and fire in North America are dropping "Ķīnas produkcijas, tā paša DJI ražojumiem" `de0cf9aa`.
    - **So a DJI lead is possible in Latvia today** ⚠ (no restriction found).

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Law, accounts | likumi.lv | Latvijas Vēstnesis | All acts, every version | Free | Blocks script, cache, `/rss/` and `search.php` paths | Version by date (`doc.php?id=&version_date=`) | `45195bf1`, `448f1901` | Proof pages (publisher's text) | None |
| 1 | Accounts | varam.gov.lv; vp.gov.lv; vugd.gov.lv; rs.gov.lv; nva.iem.gov.lv | Ministries and agencies | Municipality count, drone news | Free | Drupal default (assets allowed) | None seen | `d8d4ff64`, `3b2ee307`, `412232ee`, `b0432448` | Universe import; newsroom feed ⚠ | None |
| 2 | Decisions | Municipal sites (rules, dome decisions) | Municipalities | Procurement rules | Free | not checked ⚠ | PDF | `2c41fe9a`, `aac27ac1`, `090b75aa` | Saved search ⚠ | None |
| 3 | Tenders | TED (buyer country LVA) | EU Publications Office | EU-level notices; 59 Latvian drone hits since 2018 | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `c66cd7f5`, `b949e378`, `88cb15cf` | Tender connector | None |
| 3 | Tenders | info.iub.gov.lv (publication system); eis.gov.lv (e-procurement) | IUB; VRAA ⚠ | All notices incl. article 9 purchases | Free | iub.gov.lv: Drupal default; eis.gov.lv: no robots file (404) | ⚠ | none saved | Tender connector ⚠ | ⚠ |
| 3 | Complaints | iub.gov.lv | IUB | Complaint decisions | Free | Drupal default | ⚠ | none | ⚠ | None |
| 4 | Budget | Municipal sites | Municipalities | Budgets | Free | ⚠ | | | ⚠ | None |
| 5 | Grants | vp.gov.lv; vugd.gov.lv | Agencies | ISF and Interreg projects | Free | Drupal default | None | `adbdbca3`, `412232ee` | Saved search | None |
| 6 | Permission | droni.caa.gov.lv; lgs.lv; airspace.lv | CAA; LGS | Rules, zones | Free | droni.caa: blocks `/wp-admin/` only; lgs.lv: same | Zone data as JSON (LGS) | `eff51b09` | Proof pages | None |
| 7 | Privacy | dvi.gov.lv | Data State Inspectorate | Guidance | Free | Drupal default | | none | ⚠ | None |
| 8 | Parliament | saeima.lv; titania.saeima.lv | Saeima | News, bills, questions | Free | saeima.lv blocks `/api/` paths; **titania.saeima.lv `Disallow: /`** | ⚠ | `7c055db1` | Saved search ⚠ | None |
| 9 | Training | Valsts policijas koledža | VP | Drone training, contest | Free | Drupal default | | `adbdbca3` | Lead only | None |
| 10 | Events | VP drone conference and contest (Oct 2025) | VP | Speakers | Free | as row 1 | | `adbdbca3` | Event pages | None |
| 11 | News | lsm.lv; apollo.lv; tvnet.lv; delfi.lv; nra.lv; lvportals.lv; Google News | Media | Police, VUGD, drone policy | Free; lsm.lv answered `403` to curl but saved through the app | lsm.lv robots: `403`; tvnet: crawl-delay 60 and a Claude group (rules cut) ⚠; delfi: blocks search and comments, has an anthropic group ⚠; nra.lv: blocks `/ext/` only; lvportals: crawl-delay 1 | Google News RSS | `34866a28`, `5671ea17`, `de0cf9aa`, `3be5c0b9` | Saved search; Google News | None |
| 12 | Dealers | droni.lv; dokstacija.lv; geonovus.lv; specifiskakategorija.lv | Companies | DJI Dock pages, permit advice | Free | not checked ⚠ | None | `f2eea9db`, `f417a36d`, `d1454ba6`, `a47da54b` | Lead only | None |
| 13 | Competitors | Atlas Dynamics (Latvian maker) | | | Free | | | `de0cf9aa` | Lead only | None |
| 14 | Job ads | **not searched** ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies | Free | not needed | Wayback API | none used | Fallback | None |

Other hosts checked: iem.gov.lv, zs.mil.lv, vid.gov.lv, ievp.gov.lv, nmpd.gov.lv, csp.gov.lv, mk.gov.lv and vmd.gov.lv use the Drupal default file; **lvm.lv forbids ClaudeBot, anthropic-ai and Claude-Web**.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Latvian, Latvian pages only.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): there is no Latvian (`lv`) list and `LV` is not in `COUNTRY_LANGUAGE`, so Latvian agencies are searched with the English list (drone, drones, UAV, UAS, unmanned aircraft; dock, drone-in-a-box, DFR, drone station, nest, ...). Of those, none of the dock words appears on a saved Latvian page ⚠ (a dealer snippet said Drone in a Box, the saved page does not); only Dock 2, Dock 3 and Matrice 4D from `VENDOR_WORDS` `f2eea9db`, `d1454ba6`. The Latvian words are different: drons with its case forms, and the dock word dokstacija (below).

1. **Drone:** drons, droni, dronus, dronu `412232ee`, `3b2ee307`; bezpilota gaisa kuģis `448f1901`; bezpilota lidaparāts `3b2ee307`; bezpilota lidaparātu `156c1ca7`; valsts bezpilota gaisa kuģis `448f1901`; tālvadības pilots `e754e8eb`.
2. **Dock:** dokstacija (page title) `f2eea9db`; dokstacijas `f417a36d`; dronu stacija (as "automatizēta dronu stacija") `d1454ba6`; doks (as "Autonoms doks") `f417a36d`.
3. **DFR:** no Latvian phrase found ⚠.
4. **DJI as written:** "DJI Dock 3", "Matrice 4D un 4TD" `f2eea9db`; "DJI Dock 2", "DJI Matrice 3D un Matrice 3TD" `d1454ba6`.
5. **Competitors and other drone players:** Baltic Drone Group, A-GEO (police, Jelgava, LVM winners) `c66cd7f5`, `b949e378`, `88cb15cf`; BELSS (border guard) `156c1ca7`; UAB "NT Service" (counter-drone) `6f1d0c30`; Atlas (Latvian maker) `de0cf9aa`. No Skydio, Flock, BRINC, Nokia or Citymesh customer seen in Latvia ⚠.
6. **Agencies:** Valsts policija, pašvaldības policija, ostas policija `95f6d297`; Valsts robežsardze `156c1ca7`; Valsts ugunsdzēsības un glābšanas dienests, VUGD `412232ee`; Ieslodzījuma vietu pārvalde `e754e8eb`; Nodrošinājuma valsts aģentūra `dbcd4620`; novads, valstspilsēta `d8d4ff64`.
7. **Procurement:** publiskais iepirkums, paredzamā līgumcena `45195bf1`; atklāts konkurss, slēgts konkurss, sarunu procedūra, inovācijas partnerības procedūra `4fbb2582`; centralizēto iepirkumu institūcija `9a41aba3`; cenu aptauja `2c41fe9a`; iepirkuma komisija `45195bf1`; vienkāršotie iepirkumi, mazie iepirkumi `3be5c0b9`.
8. **Decision and budget:** dome, saistošie noteikumi, pašvaldības budžets `85d14156`; izpilddirektors `aac27ac1`.
9. **Permission:** UAS ģeogrāfiskā zona `56756bad`; specifiskā kategorija (as "specifiskajā kategorijā") `126e285c`; deklarācija `126e285c`.
10. **Counter-drone (keep apart, not DFR):** notriekt dronus `34866a28`; pretdronu sistēmas (as "Pārnēsājamo pretdronu sistēmu") `6f1d0c30`; nosēdināt `7c055db1`.
11. **Events:** "dronu sacensības" (police drone contest) `adbdbca3`.

Suggested Latvian list ⚠ (owner to approve): drone: drons, droni, dronu, dronus, bezpilota gaisa kuģis, bezpilota lidaparāts; dock: dokstacija, dronu stacija, doks; agency: Valsts policija, pašvaldības policija, VUGD, robežsardze. And add `LV: "lv"` to `COUNTRY_LANGUAGE`.

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words):

   | Body | What | Dock? maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Valsts policija | Drones from A-GEO and Baltic Drone Group, 114,610.36 EUR (2025); a further 3,698.26 EUR (A-GEO) | No dock; maker ⚠ | Official (TED) | `c66cd7f5`, `6411a5aa` |
   | Valsts policija, Kurzeme | Traffic watch by drone, 18 offences in a week (Sep 2025) | No dock | Official (VP) | `3b2ee307` |
   | Jelgava city police | One drone, 4,375.00 EUR, Baltic Drone Group (2026) | No dock | Official (TED) | `b949e378` |
   | Valsts robežsardze | Drones from BELSS, 15,893.60 EUR and 11,372.31 EUR (2024); 20 drones given by the US; counter-drone kit from UAB "NT Service", 351,000.00 EUR (2023) | No dock | Official (TED, RS) | `156c1ca7`, `06344978`, `b0432448`, `6f1d0c30` |
   | VUGD | 43 drones of three types (2019, 2020) under EMERG_TECH | No dock | Official (VUGD) | `412232ee`, `e1211e91` |
   | AS "Latvijas valsts meži" | Drones from Baltic Drone Group, 519,000.00 EUR (2026) | No dock; maker ⚠ | Official (TED) | `88cb15cf` |

   **No public-safety dock was found in Latvia** ⚠.
2. **DJI dealers and integrators:** Droni.lv (DJI Dock 3) `f2eea9db`; GeoNovus Latvija (DJI Dock 2) `d1454ba6`; Dokstacija.lv (dock projects for companies) `f417a36d`; specifiskakategorija.lv (training, permits) `a47da54b`. Whether Baltic Drone Group or A-GEO sell DJI ⚠.
3. **Competitors and dock networks:** none with a Latvian public-safety contract ⚠. Atlas (Latvian maker) targets police and fire abroad `de0cf9aa`.
4. **Bodies, events, media:** the Valsts policija drone conference and first police drone contest, Riga, 8 Oct 2025, won by the border guard team `adbdbca3`. Media: LSM `34866a28`, Apollo `5671ea17`, LV portāls `3be5c0b9`.
5. **Parliament:** the police-law amendment on downing drones (first reading 23 Jan 2025) `7c055db1`. Questions on drone fleets ⚠ not read.
6. **Price benchmarks:**
   - Jelgava city police: one drone 4,375.00 EUR `b949e378`. Border guard: 15,893.60 EUR and 11,372.31 EUR lots `156c1ca7`, `06344978`.
   - No Latvian DJI Dock price on a saved page ⚠. VAT not stated on TED pages ⚠.
7. **Dealer channel:** Baltic Drone Group wins police, municipal and state-forest drone tenders `c66cd7f5`, `b949e378`, `88cb15cf`.

## J. Gaps and owner decisions
1. **Which makes did Baltic Drone Group and A-GEO deliver** to Valsts policija and Jelgava `c66cd7f5`, `b949e378`? Read the EIS tender documents.
2. **Chinese-drone policy:** no Latvian decision found; confirm with the interior ministry or the security services before a DJI campaign.
3. **Approve the Latvian word list** in H, and add `LV: "lv"` to `COUNTRY_LANGUAGE`. Decide on Russian words.
4. **Tender sources:** add a TED connector for LV (works; 59 drone hits); find a way to read the IUB publication system for article 9 purchases (10,000 to 42,000 EUR), where most drone buys sit.
5. **Gaps (not reached):** Valsts policija and VUGD fleet counts and drone leads; NMPD, VID customs and prison drone use; NVA's own drone purchases; Saeima questions on drones; the Data State Inspectorate's drone guidance; CAA permits and its drone portal; ports (Riga, Ventspils, Liepāja) and Riga airport; job ads; the 2028 thresholds in the law text.
6. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not cited (do not cite):
- `8a9a646d` TED 58901-2023 (Jelgava drone award, 2023): title and buyer only, no winner or value.
- `b5a2cf5d` TED 286506-2019 (Valsts policija video and drone equipment, 2019): CPV codes only.
- Every LV page's text was checked against its address and title; no mismatch found (the two lsm.lv pages answered `403` to curl but the saved text is the article, with a site menu around it).

## Full page ids
Every id in this file, in full, with its address (law paragraphs saved as the publisher's text show their likumi.lv address with an article anchor; pasted texts keep the address they came from in their first lines):
```
01413791-ae3f-4b16-bc6f-b03e1ecac0f7 secura://pasted_text/e5ee01a7b9422ace376ebd13ac36e784f18026501d61eeccbdb9f456da14d82c
06344978-fbf6-4a10-93ff-2e8fd63e7381 https://ted.europa.eu/en/notice/-/detail/362701-2024
090b75aa-1c37-4894-b55e-3f315b2ff9e4 https://www.bauskasnovads.lv/lv/media/31161/download?attachment
0be6f4f8-f743-4d3d-aa2f-91f0da562c1e secura://pasted_text/1b11511e096f5edf13aea1a322dce50481a08408d3faa5f97e504cc87a462584
126e285c-34d1-423b-9642-f6771e1c3454 secura://pasted_text/bbd2da33237dfe0b4f69d03b92f0320820d90be2f8003da7e77c02a28fcdeebf
156c1ca7-b753-48a0-8d59-4b5d0315c6c6 https://ted.europa.eu/en/notice/-/detail/341250-2024
1fc9d7de-e553-4b6f-9be9-4c44aee78bc9 secura://pasted_text/b36fda9671acc816e763b04fc5326d31c85d52ffaeccce416d637def59ef8f56
20754f42-19b5-497a-a8ec-bf2be6af4173 https://ted.europa.eu/en/notice/-/detail/248140-2025
2c41fe9a-aff8-445e-99b1-dfdb70035c29 https://www.talsunovads.lv/lv/media/409/download?attachment
34866a28-ae1a-4ca8-a1b1-b528d537301c https://www.lsm.lv/raksts/zinas/latvija/27.03.2025-policija-turpmak-vares-notriekt-dronus-atlauts-izmantot-ari-spragstvielas.a593058/
358c5d2d-6205-4e73-a626-7c2362d5e275 secura://pasted_text/b6f7f82c85e3df50110767a0f4ffb27782acdab384d12910108ffe5fd0821645
3b2ee307-5395-499b-b8e9-7880c6de162a https://www.vp.gov.lv/lv/jaunums/veicot-satiksmes-uzraudzibu-ar-dronu-konstateti-18-parkapumi
3be5c0b9-9c4a-4bff-8997-58ef9172ea4f https://lvportals.lv/skaidrojumi/390826-stajas-speka-izmainas-publisko-iepirkumu-sistema-lielaka-atklatiba-mazak-birokratijas-un-no-2028-gada-augstakas-ligumcenu-robezvertibas-2026
412232ee-1f1b-4d96-89db-0119ac42a0dc https://www.vugd.gov.lv/lv/jaunums/ugunsdzeseji-glabeji-turpmak-izsaukumos-vares-izmantot-dronus
425cbf32-5ca3-4d09-8050-b56494614f90 secura://pasted_text/83a6da7708a0d21ba1b88b835787c9dbe84d39902c4794814bdef99fccf16869
448f1901-a753-4dc9-8446-cd7bd86a3437 secura://pasted_text/34c466b98dd383fe3ba93b6df908b7fe6bd6c55b22f05304590f8ca243319f98
45195bf1-c4b7-42a6-bf8a-2579d1d0234f secura://pasted_text/843267d96c62cac9b49448a4097baeda2840e66098504b290e85df174796da3a
4fbb2582-5b99-4626-bf6e-786823aeaf78 secura://pasted_text/24b285c933c1c6c3f0bc5ca7f200d725967cabedcc3b48d595902c67161d1b3f
5671ea17-e7f8-428f-8560-2bb576344813 https://www.apollo.lv/7857077/policijas-droni-ker-parkapejus-ari-mazpilsetas-autovaditaji-parsteigti
56756bad-1641-4df7-a2d8-3940d7e24b1b secura://pasted_text/8ca1feee784fb4d76732b7f44eed29941fceb0d12c6a65d52022c67163de465a
6411a5aa-07f3-4083-8ada-c91a5bd176f9 https://ted.europa.eu/en/notice/-/detail/578785-2025
6f1d0c30-c972-4889-9370-925bfc98e05f https://ted.europa.eu/en/notice/-/detail/773233-2023
7998bf7b-5e1a-4410-9267-053b23d7ae75 https://ted.europa.eu/en/notice/-/detail/733237-2026
7c055db1-b99d-44ae-a714-05f33f779bc2 https://www.saeima.lv/lv/aktualitates/34272-policijai-paredz-tiesibas-nosedinat-vai-notriekt-dronus-ari-iespejama-apdraudejuma-gadijuma/
85d14156-f1d9-42a4-8f3b-14fe11c6d679 secura://pasted_text/a3bd11dcdd7482163667d2490c99a8a28d63f10ee86b779edd7d2992fef83124
87ede446-5446-41ba-a233-d70eb254fd64 secura://pasted_text/7b42d2567c674c72d3788a228a47c23ba9e6c487b02dcbcd8ae137ec81b914f9
88cb15cf-07c3-42da-9d77-32df38039a09 https://ted.europa.eu/en/notice/-/detail/185129-2026
8a9a646d-c6a5-453d-a2cd-7874bf00ed76 https://ted.europa.eu/en/notice/-/detail/58901-2023
8ca3cde4-ca67-4087-971a-855f7e4c90c8 secura://pasted_text/7dcafac076dccb4c917f29b929de2e743f7215bf48fea2d6291ad0c3fb221889
91625ea4-434a-44fe-9a1b-0f79f49baaa6 secura://pasted_text/0fee79dafddc573ef632057a8c0f2e5d105d5d018a9d104b0bac294180375596
95f6d297-c81c-4130-8b9e-89d364f69299 secura://pasted_text/018a564d7c7ffc5a2f58f748d98a56c5085e78336cc71e43e4146468101ea3de
978d68ad-5ade-404f-a73d-1890df06a1b9 secura://pasted_text/3a8bf711d0669aad83922207039558c308abfecf5ce7626ab7a8db408315ba46
9a41aba3-35a3-430b-a310-3d33aa7b0728 secura://pasted_text/5fa5c150e6335f59e6c6026330c84e3b3fc2b464305e1679e07cfcb75fb20cc7
a47da54b-b2ca-439e-9196-d3e1175efa56 https://specifiskakategorija.lv/dji-dock-3-un-dock-2-atskiribas
a89b759e-14ee-4f5e-a920-71da9c1dfa0d secura://pasted_text/3c9746e48d5f28fcbe79a4530ca65de583671623418077ba8c8fc7c646f84167
aac27ac1-8424-4001-9caa-7d6049922757 https://www.kraslava.lv/lv/media/11202/download?attachment
adbdbca3-b511-427d-ad8e-207d73016094 https://www.vp.gov.lv/lv/jaunums/riga-aizvadita-starptautiska-konference-ar-pirmajam-valsts-policijas-dronu-sacensibam
b0432448-8d0f-4430-8cd9-f42e6ee55f32 https://www.rs.gov.lv/lv/jaunums/latvija-un-asv-stiprina-austrumu-robezas-drosibu-nosledzot-ligumu-par-dronu-un-termiskas-optikas-nodosanu
b2d8660c-03da-49fe-ba29-9e3006c218b9 secura://pasted_text/120889313c84964f59c797ecd6db0a68cdf20ba1865b84935474a7f14d26a5be
b5a2cf5d-5588-4e97-aea9-89ffcdb3c71f https://ted.europa.eu/en/notice/-/detail/286506-2019
b949e378-ea41-4838-94a0-5adb70d06538 https://ted.europa.eu/en/notice/-/detail/571235-2026
bc78d1ad-0f53-4a07-8959-9318415999f3 secura://pasted_text/22b03794b39c6438371e834a46244c03996f189ed5f9e13377c430c1983e983e
c66cd7f5-757b-4a8c-9cf7-4470dcc13329 https://ted.europa.eu/en/notice/-/detail/445920-2025
cf45d82e-94d7-40b7-ade5-35704b06cc69 https://www.iub.gov.lv/lv/jaunums/ES_ligumcenas_2026.gads
d1454ba6-49cc-4f0b-a125-2a0ca3541b58 https://www.geonovus.lv/geo/bezpilota-lidaparati-droni-sensori/fotogrammetrijas-droni/bezpilota-lidaparati/1320/dji-dock-2
d36deba4-f0e4-4c0f-a368-1c4c2a8c5e72 secura://pasted_text/bd766851d749d6222dd08aef0a56a2e83010992bd3f78fb00006017f49b57fa6
d8d4ff64-280a-4310-bca3-5710a99569c8 https://www.varam.gov.lv/lv/pasvaldibas
dbcd4620-f082-4ce8-b152-74f234faa7b9 https://www.nva.iem.gov.lv/lv/par-mums
de0cf9aa-88c2-4a1c-b14c-4d3ad397aa81 https://www.lsm.lv/raksts/zinas/latvija/06.02.2024-strauji-augsup-latvijas-droni-pacelas-kara-ukrainas-debesis.a541543/
e1211e91-294b-41be-8227-af858f7cebaf https://bauskasdzive.lv/arhivs/valsts-ugunsdzesibas-un-glabsanas-dienesta-riciba-bus-droni-2/
e754e8eb-3152-4534-ab60-45d23d609cad secura://pasted_text/cc5ea185cda6a1fe2ffd4018e5ec76b084dfc93430d3407c3bf20ac85cb7d72c
eff51b09-cf2d-42f4-8691-4eee6070d89e https://www.lgs.lv/home/droni/
f2eea9db-aec3-4723-804f-2d6657bb1773 https://droni.lv/produkts/dji-dock-3-dokstacija-lv/
f417a36d-7e8e-4fd0-a0bc-146df86edc8d https://www.dokstacija.lv/post/dji-dock-3-uz%C5%86%C4%93mumiem-latvij%C4%81
fced4b98-060e-4f5f-9f10-ecd038c1ef0d secura://pasted_text/1b453da6504d97fa167005de11c4889f5c5282ee86b102ecd0d6ba8e5e9614ce
```
