# Slice 1: FlytForce companies tagged Secura, create or link (24 Nov 2026)

Owner, 24 Nov 2026: create accounts for the Secura customers and open deals that are not linked yet, so their events can be tracked. Plan step 4: `~/.claude/plans/merry-weaving-planet-of-bf74d2df-b966-4a3f-8e99-9402da4aec67.md`.

Input: `create-slice-1.json` (85 rows).

| Result | Rows |
| --- | --- |
| Linked to an existing account | 5 |
| Created and linked | 9 (4 enterprise, 5 agency) |
| Not created | 70 |
| Left for the owner | 1 |

## Method

- **Accounts:** `scripts/research/load-ssp-accounts.mts`, with the input in `load/slice-1-accounts.json` and reason "Owner, 24 Nov 2026: FlytForce company tagged Secura, create the account to track its events". The flow was a dry run (`load/slice-1-dry.txt`), then `--write` (`load/slice-1-write.txt`), with local Firecrawl (`FIRECRAWL_BASE_URL=http://127.0.0.1:3012`).
- **Proof:** each account has its proof page saved, the name quote-checked on that page, a mention, and `create_account()` run from that mention. No revenue fact was written: none of the saved pages states a revenue figure.
- **CRM links:** `confirm_crm_link` ran as the delegated approver (`p3-test-approver`), using `scripts/research/.tmp-slice1-link.mts` (dry run, then `--write`). All 14 calls returned ok (`load/slice-1-links-write.txt`).
- **Read-only helpers:** `scripts/research/.tmp-slice1-{details,check,pages,ports,crm,proof}.mts`.
- **CRM data:** no CRM data went into any AI prompt.
- **Slice overlap:** before the write, I checked that none of these names is in slice 2 or 3.

## Linked to an existing account (5)

| CRM row | Account | Why it is the same |
| --- | --- | --- |
| Aspropirgos Municipality | Municipality of Aspropyrgou [GR] `264cb871` | Held, score 0.61. Same town, a different spelling of Ασπρόπυργος. |
| City of Terni | Terni [IT] `8793d18f` (alias "Comune di Terni", comune.terni.it) | Held. "Comune di Terni" is the City of Terni. |
| Border Customs Netherlands | Netherlands Customs (Directorate-General) [NL] `26a766b4`, douane.nl | Held, score 0.43. The Dutch customs administration is one body. Live customer. |
| Bauwatch2 | BauWatch Group [NL, parent_body] `5cfc207b` | Held, score 0.47. BauWatch is the only BauWatch account, and the CRM row gives no country. If a BauWatch country company is added later, the link may need to move to it. |
| DV&O Minjus | Transport and Support Service (DV&O) [NL, corrections, parent DJI] `815c17c2` | The dry run found it, score 0.91. This is the Ministry of Justice's Dienst Vervoer en Ondersteuning. Live customer. The second CRM row of the same name is gone and was left alone. |

## Created (9), each linked to its CRM row

| CRM row | Account (id) | Country | Kind, type | Parent | Proof page (tier) |
| --- | --- | --- | --- | --- | --- |
| 24/7 DroneForce | 24/7 Drone Force `76abf6e1-f87a-4e89-a444-1cfe266665bc` | ZA | enterprise, Drone security operator | none | `6390d58d` own site, Our Story (primary) |
| Blue Security | Blue Security `f9622e82-bc78-4f6d-8fee-6f291930c150` | ZA | enterprise, Remote monitoring / ARC | none | `1d086935` own site home (primary) |
| DSI Security Services | DSI Security Services `455bf129-4e4d-4248-84ff-b0fb92c1dadb` | US | enterprise, Guarding | none | `1dbcbfce` own site home (primary) |
| Dronesecurity | Drone Security `e204eb6c-4ef5-4931-bfca-0597946c52de` | NL | enterprise, Drone security operator | none | `b5c7231e` own site home (primary) |
| BRW Glanerbrug | Brandweer Glanerbrug `23963e82-2f0d-4b58-9f1a-37519be76612` | NL | agency, Fire | Safety Region Twente `be6aecca` | `2a382278` Staatscourant 2019-55488 (strong) |
| Chula Vista | Chula Vista Police Department `67d085e6-6a61-43cd-9c83-ae99d328b0df` | US | agency, Local police | none | westerncity.com article (strong) |
| Bedfordheights | City of Bedford Heights `bea91728-2e1d-486e-83a8-c896a8b9ee29` | US | agency, Municipality | none | `dbd370a3` Wayback copy of bedfordheights.gov, 28 Oct 2026 (strong) |
| ENB PT | Escola Nacional de Bombeiros `8ceea947-c787-4956-ab3f-df506dbfe150` | PT | agency, Fire | none | `457dd13b` own site home (primary) |
| APM Terminals Peru | APM Terminals Callao `700d2dcd-6d2e-462e-8c43-2eb8dd959803` | PE | agency, Port authority | none | `28bea4dd` own site, Callao page (primary) |

### Notes on the created accounts

- **24/7 Drone Force:** its own site says "Agridrone (Pty) Ltd t/a 24/7 Drone Force". The account keeps the trading name, which is the one events use, and the legal name is recorded here. The firm runs DJI Docks for security from a 24/7 command centre. Its backer, "24/7 Security Services", is not an account; another FlytForce row for it, "24/7 Security Service" (ZA, no status), is not in any slice.
- **Blue Security:** armed response, alarm monitoring and a surveillance centre. No group is named; a "CI-Johmelia-Group" logo appears only among the accreditations.
- **DSI Security Services:** Dothan, Alabama, founded 1969, does uniformed guarding. The nearest existing name was St. Moritz Security Services (0.57), a different firm; the audited reason names it.
- **Drone Security (Rijswijk):** drone security and inspections. The nearest existing name was D&B Security (0.56), a different firm. The site gives no legal name or KvK number.
- **Brandweer Glanerbrug:** the volunteer fire post at Glanerbrug (Enschede), part of Brandweer Twente. I created it as a child of Safety Region Twente, so the Secura customer link stays on the post and does not cover the whole region. The gazette page reads "kazerne voor de Vrijwillige Brandweer Glanerbrug".
- **Chula Vista Police Department:**
  - The CRM row says only "Chula Vista". Other FlytForce rows for the same deal say "Chula Vista PD" (chulavistaca.gov), so this is the police department.
  - chulavistaca.gov sits behind a bot check, so the name was proven on a League of California Cities (Western City) article. The domain chulavistaca.gov is set on the account.
  - As soon as the account existed, the app's name linking attached older saved mentions to it (scps.virginia.edu, verticalmag.com, nestgen.org).
  - The app had no Chula Vista account before this.
- **City of Bedford Heights:**
  - bedfordheights.gov answers 403 to the plain fetch and to Firecrawl, so the name was proven on its Wayback Machine copy.
  - The CRM row gives the city's website and "Public Safety". If the deal is with the police department, a person can create that account as a child.
- **Escola Nacional de Bombeiros:**
  - Portugal's national fire school, in Sintra. It trains fire services and civil protection.
  - After creation, the app linked two older mentions to it: an ENB news page about its drone seminar at SEGUREX 2025, and the SEGUREX 2025 conferences page (Wayback copy).
- **APM Terminals Callao:**
  - The CRM says "APM Terminals Peru". Callao is APM Terminals' only terminal in Peru, and its page heads "APM Terminals Callao".
  - It is a private terminal concession of the Maersk group. Decision 17 counts ports as accounts, so it got the only port type the app has, Port authority, with kind agency, as the Irish port companies have.
  - The domain apmterminals.com is global; this account is scoped to PE.

## Left for the owner (1)

- **Aerodyne_BPHB** (customer, live):
  - The held candidate is Aerodyne [MY, si] `53f3e90c`. Three other Aerodyne CRM rows already link to it.
  - The suffix reads as a project for BPHB, most likely Bintulu Port Holdings Berhad (Malaysia). So the Secura customer may be the port rather than Aerodyne.
  - Two choices: link to Aerodyne, or create Bintulu Port as a port account and link there. I did neither.

## Not created (70)

**Utilities and energy (10):**
- Aboitiz Power
- Ameren
- Axpo, AXPO
- Denver Water, Denverwater
- DESRI (solar)
- Eletrobras
- ENBW, EnBW AG

**Oil and gas, mining (4):**
- Akersolutions (held candidates "Aerial Solutions" and "CBX Solutions" are other firms)
- Angloamerican
- Austral Resources (held candidate Natural Resources Wales is another body)
- Black Royalty Minerals

**Rail, motorways, road transport (6).** None of these is a decision 17 segment:
- ASPI_Highway (Autostrade per l'Italia)
- BreBeMi Highway
- BNSF ×2
- CSX
- Dept of Transport & Main Roads (Queensland)

**Other industries (18):**
- Airbus (aerospace)
- BASF ×2 (chemicals)
- BYD Brazil (automotive)
- Beeline (telecom, KZ)
- Clayco (construction)
- Balticovo (egg producer)
- Ecthrosby (E C Throsby, a beef processor, NSW)
- El Cortes Ingles (retail)
- Chanel ×2 (luxury)
- Adaremanor (hotel)
- Discovery Land, DLC-Maverick, DLC-Summit, DLC-Troubadour (private clubs, real estate)
- Beverly Hills Unified School District (a school district, not a public-safety segment)
- Dsproperty (DS PROPERTY, a.s., a Slovak facility and property services company; its site lists no security service)

**Drone makers, resellers, drone service providers, training, aviation (19):**
- Aermatica3d (drone maker)
- Aerohelicópteros, C.A. (drone services, VE)
- Aerovant (DJI distributor and drone services, MX)
- Africa Drone Kings (drone services)
- Agrodrons ×2 (agricultural drones)
- Air Lloyd Flight Services GmbH (flight services)
- Astral Aerial Solutions (drone services; not the held "Aerial Solutions" [IT])
- Avisum (drone survey arm of PS Survey groep, BE)
- Candrone (reseller)
- Drohne112 (DJI public-safety reseller)
- Drone Doctor (drone sales and repair)
- Drone Solutions (ZW)
- Drone-lions (pilot academy)
- Droneflight (RO; not the held Drone Flight Academy)
- Dronipro (DJI reseller and operator; not the held DronPro)
- DronPro.CZ Highway Monitoring
- Dronydlafirmy (reseller)
- DYESA (D&E Agtech, agricultural technology, AR)

**IT and cyber vendors (2):**
- AISCT: Atheeb Integrated Solutions Company for Technologies, a Saudi technology firm. It is not the held AISC [AE], and its site lists no security services.
- Cyber Arista PTY Limited: cyber security and IT infrastructure.

**Could not identify with confidence (11).** No account was created for these. Each needs a person who knows the deal:
- Aerotyne (AR; the CRM domain is the typo "likedin.com")
- AIV-Mobile Ops
- ATS (atsecurity.ai refuses connections)
- Axia (BR; possibly Axia Energia, a utility, but not confirmed)
- buettenr (DE)
- CPPSARP (BR)
- DanYomtobian (a person's name)
- DECASA
- Eimsys (eimsys.com sits behind a bot check)
- EuroShield
- EVOR AB (SE)

## Anything odd

- **Accounts that were missing:**
  - Chula Vista PD, the best-known DFR programme, had no account.
  - DV&O already existed as "Transport and Support Service (DV&O)". The link-step name match missed it because the CRM writes "DV&O Minjus".
- **Industry field:** the CRM industry "Security" is unreliable. Adare Manor, Balticovo, BASF, Chanel and DS Property carry it.
