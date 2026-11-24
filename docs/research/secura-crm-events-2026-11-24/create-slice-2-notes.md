# Secura CRM companies, create slice 2 (24 Nov 2026)

The owner approved this on 24 Nov 2026: "create accounts for the remaining Secura customers and open deals so their events can be tracked". The plan is Step 4 of `merry-weaving-planet-…`. The input is `create-slice-2.json`, which lists 85 FlytForce companies.

Method:
- **Accounts:** made with `scripts/research/load-ssp-accounts.mts`, using the input `load/create-slice-2-accounts.json` and the reason "Owner, 24 Nov 2026: FlytForce company tagged Secura, create the account to track its events".
  - The dry run is `load/create-slice-2-dry.txt` and the write is `load/create-slice-2-write.txt`.
  - Each account went through the same steps: exact name and alias check, similarity check, proof page saved, quote-checked mention, then `create_account()`.
- **Links:** made with `confirm_crm_link`, signed in as the delegated approver. The script is `scripts/research/_tmp_cs2_link.mts` and the log is `load/create-slice-2-links.txt`.
- **Read-only helpers:** `scripts/research/_tmp_cs2_acc.mts`, `_tmp_cs2_alias.mts`, `_tmp_cs2_types.mts` and `_tmp_cs2_proof.mts`.
- **How each company was identified:** from its own site, read through the local Firecrawl. Where the site blocks fetches, a Wayback Machine copy was read instead. No CRM status or deal data went into any prompt.
- **Revenue:** no revenue fact was written, because no saved proof page states a revenue figure.

## Totals

| Outcome | Rows |
| --- | --- |
| Linked to an existing account | 4 |
| Account created and CRM row linked | 10 rows, 10 accounts: 5 enterprise (SSP), 5 agency (DFR) |
| Left for the owner | 3 |
| Not identified, skipped | 19 |
| Not created: not a security firm or public-safety body | 49 |
| **Total** | **85** |

The second Permarsecurity row belongs to slice 3 (`eb66fbab`). It was already on the new Per Mar account when the links ran, so it was not linked twice.

## Linked to an existing account (4)

| CRM row | Account | Why it is the same organisation |
| --- | --- | --- |
| GPMLM (`3a38c106`, martinique.port.fr) | Port of Martinique `a779b0eb` (FR, port_authority) | The site martinique.port.fr calls itself "Grand Port Maritime de la Martinique" and uses "GPMLM". The account already carries the alias "Grand port maritime de la Martinique". |
| Harbour of Amsterdam (`3c601106`) | Port of Amsterdam `c6f03026` (NL, port_authority) | It is the port authority of Amsterdam. The account carries the alias "Havenbedrijf Amsterdam N.V.". This was the only candidate (0.50). |
| Greek Police (`64f6777d`) | Hellenic Police `5efb18eb` (GR, police_national, astynomia.gr) | Hellenic Police is the English name of Ελληνική Αστυνομία, the national police of Greece. The similarity check had missed it: its candidates were Gwent, Met and Zug. |
| Norfolk PD (`3fd5d14e`, GB, customer) | Norfolk Constabulary `b281171e` (GB, police_local) | The CRM row is in GB, and Norfolk Constabulary is the only police force in Norfolk, England. It is an NPCC DFR trial force. The account already holds two other FlytForce rows for the force. |

## Created (10)

| CRM row | Account (id) | Country | Kind / type | Parent | Proof page (tier) |
| --- | --- | --- | --- | --- | --- |
| G4S (`46f1181e`, cl.g4s.com) | G4S Chile `5f03415f-7a21-4442-ad9b-0de977ed316c` | CL | enterprise, Guarding | Allied Universal `e59434ec` (already set as parent) | `4661df57`, a Wayback copy (5 Jul 2026) of g4s.com/es-cl: "G4S Chile es la empresa líder en seguridad privada en Chile" (primary). cl.g4s.com does not resolve, and g4s.com refuses fetches. Its domain is g4s.com, shared with the other G4S country companies. |
| Georgia Ports Authority (`8070acd4`) | Georgia Ports Authority `3b8c6bb7-7ccf-4b87-a4f6-965fa24a8155` | US | agency, Port authority | none | `3e71824e`, a Wayback copy (16 Nov 2026) of gaports.com, which answers a bot check (strong). Its domain is gaports.com. |
| KARAKITSOS GROUP MON IKE (`e7b62baf`) | Karakitsos Security `e18d6c99-962f-4394-b744-99d44f6db1c4` | GR | enterprise, Remote monitoring / ARC | none (we do not hold the group) | `2c911892`, its own home page (primary). The page shows an alarm receiving centre ("Κέντρο Λήψεως Σημάτων") and guarding. The legal form "ΜΟΝ ΙΚΕ" is on no page, so the account takes the site's name. Aliases: "Karakitsos", "Karakitsos Security". |
| Kingdom Security (`9719c09a`, kingdom.co.uk) | Kingdom Services Group Ltd `8904fbfd-b904-4aaf-9d57-df9497902c10` | GB | enterprise, Guarding | none | `a344b352`, its own privacy notice: "Kingdom Services Group Ltd is …" (primary). The link from kingdom.co.uk/privacy-policy leads to a PDF on HubSpot. The site offers security, cleaning, recruitment and training. The held candidate, FGH Security (0.43), is another company. |
| Odinsystems (`8b013488`) | Odin Systems Inc. `c30a1aa7-c9c8-49e8-8771-29c992c3d957` | US | enterprise, Security systems integrator | none | `ec12da4b`, its own home page (primary): "© 2026 Odin Systems Inc." The page describes mobile video security trailers and integrated video security with 24/7 remote monitoring in California. |
| Permarsecurity (`8378c986`, plus slice 3 `eb66fbab`) | Per Mar Security Services `82003b9d-2647-4f4d-b723-ab79865df74c` | US | enterprise, Remote monitoring / ARC | none | `379b1003`, its own home page (primary). The page describes security systems, fire alarms and monitored cameras for homes and businesses since 1953. Alias: "Per Mar". The nearest name, DSI Security Services (0.57), is another company. |
| Mexican Navy (`11a11bbe`) | Secretaría de Marina `ee5afdcb-d2a3-40cb-a7a6-b21a5850f470` | MX | agency, Ministry of defence | none | `a9fa8b64`, gob.mx/semar (strong). No domain was set, because gob.mx is the whole federal government. The type follows the other defence ministries (SEMAR runs the Armada de México). |
| MOI Qatar (`24c78673`, moi.gov.qa, customer) | Ministry of Interior `3fe53d74-71b2-4ba0-a255-597bf8b18d0d` | QA | agency, Ministry of interior | none | `d41ea8e7`, its English portal: "Welcome to the Ministry of Interior - Qatar" (strong; the portal host is not the website host). Its domain is moi.gov.qa. |
| MOI Uruguay (`5c9875b2`) | Ministerio del Interior `75a38b95-69bc-4af5-b424-2490a6235c90` | UY | agency, Ministry of interior | none | `495b01b3`, a gub.uy/ministerio-interior page (strong). No domain was set, because gub.uy is the whole national government. |
| La Plata County (`2fbdb1f2`) | La Plata County `f95cf5ff-ddc0-45e4-8866-2c820973e871` | US | agency, Regional government (like Oswego County) | none | `82582027`, a Wayback copy (11 Nov 2026) of lpcgov.org, "La Plata County Colorado Home Page" (strong). lpcgov.org answers 403. The only La Plata County is the one in Colorado. The held candidates were Polish counties. |

**Linked automatically on creation.** As soon as Ministerio del Interior (UY) existed, the app's country-scoped name linking attached two older saved gub.uy news pages to it. One of them is about drone training and a "nido" (dock): "CCU capacitó funcionarios para manejo de drones con nido…". That is worth a look in Review.

## Left for the owner (3)

- **G4S (`c2b0c6e4`, eu.g4s.com):** a G4S Europe regional address with no country. No G4S country company can be named from it, so it was neither linked nor created. It is not the same company as the Chile row.
- **IBN Firnas (`bc964d88`, customer, no domain or country):** probably the existing account Ibn Firnas Drone Center `3ce0736e` (kind other, no country; score 0.46). Ibn Firnas Drone Center is Oman's DJI distributor and a FlytBase case study. Nothing in the row confirms the match, and either way it is a reseller, not an agency or a security firm.
- **Gav Drones (`788b1ffd`, EU, no domain):** no organisation by this name was found on the web. The held candidates (Drones Plus, Agro Drones, Yarra Drones) are other companies.

## Not identified, skipped (19)

| CRM row | Why |
| --- | --- |
| Eye Watch Security (ZA, amakhala.co.za) | The domain belongs to Amakhala, a private game reserve. No security firm by this name was found. |
| Fire department training school portugal | The name is generic. It may be the Escola Nacional de Bombeiros, but nothing confirms that. |
| French Military (customer) | Which body is meant (the ministry, the army or the air force) cannot be told. Ministère des Armées is not held. |
| Geosystem | No domain or country. The CRM industry is wholesale. |
| Green Power Development | No domain or country. The name reads as an energy developer. |
| Grupo Exseg (BR) | No organisation found under this name. |
| Grupo OWC (MX, grupoowc.com) | The site returns errors, and no other source was found. |
| Hermes Demo | No domain. It reads as a demo record. |
| Horus Dynamics (IT) | No organisation found under this name. Horus Technologies is a different name. |
| ICT Cube (DroniPro) | No organisation found. |
| Ill Notturno | No organisation found. |
| Infratech cc (NA, infratechnamibia.com) | The site shows only "InfraTech", and no other source was found. |
| Ireland Gov | Too generic. |
| ISF Qatar | Possibly the Internal Security Force (Lekhwiya), but not confirmed. MOI Qatar is now an account. |
| JDI | Too generic. |
| Mlink (mlink.gr) | The site is behind a Cloudflare bot check, and no other source was found. |
| Moduskin (moduskin.com) | The site is unreachable, and no other source was found. |
| Morganprotection (morganprotection.com, customer) | The site refuses connections, and no other source was found. Worth asking the owner, as it is a live customer. |
| One Resource Group | No domain or country. |

## Not created: not a security firm or public-safety body (49)

**Drone and dock makers (4):**
- Harvion (2 rows: harvion.eu, whatitmatter.com): defence unmanned systems maker.
- NxtQube (2 rows): maker of automated drone docks for perimeter security.

**Resellers and distributors (9):**
- Geocom (2 rows, geocom.cl): geospatial and UAS distributor in Chile.
- Globe Flight GmbH: DJI Enterprise dealer in Germany.
- Gohobby: DJI distributor in Brazil.
- GoThermal: FLIR distributor.
- Grupo QTC: DJI and Xiaomi retail shop in Peru.
- HP Drones: DJI dealer. It was held with candidates Yarra Drones and Dijital Drones, which are other companies.
- Ironsky: drone shop and training in Poland.
- Murciadrones: official DJI distributor in Murcia.

**Drone service providers, not security (7):**
- Flightgroup: inspection, mapping and drone-in-a-box services.
- Haiko AS: sets up and runs autonomous drone units for Norwegian municipalities and emergency services. It is a service provider, not an agency.
- Instadrone: drone services in France.
- Midwest Drones LLC dba AcreWatch: dock-based farm and job-site monitoring.
- Octocam Maps: mapping and inspection.
- Overlay Aerials: enterprise and entertainment drone services.
- MINA: construction documentation in Saudi Arabia.

**Software, IT and technology vendors (6):**
- Eyerod: solar project platform.
- Metis Foundry: AI verification and autonomy software.
- KJR: software quality engineering.
- Jellyfish.services GmbH: IT systems house.
- ieSmartSystems: AV, cabling and technology integrator, with security as one line.
- Helper Tecnologia: vendor of surveillance totems to police.

**Energy, utilities, oil, mining, chemicals and telecoms (10):**
- FIBRAVIP: internet provider.
- Grange Resources and Mineralridgegold: mining.
- Hydro Quebec, Ontario Power, Latvenergo and LEDE: power and grid.
- LINDE: industrial gases.
- Lyondellbasell: chemicals.
- Nqnpetrol: oil production.

**Transport operators, no agency type fits (3):**
- LA Metro: transit authority, customer.
- latvian railway (customer) and LDZ: both are Latvijas dzelzceļš.

**Other industries (10):**
- Festa de São João: a festival.
- Firestone Liberia: rubber plantation.
- GP CAPITAL / Grupo Pais: conglomerate.
- Hermes (hermes.com): Hermès, luxury goods. The held candidate, Hermes Airports (CY), is another organisation.
- Jan De Nul: dredging.
- JLR: automotive.
- Lloyds Banking Group: bank.
- MGM Resorts: hospitality.
- Midfield: meat processor, customer.
- OcyonBio: biomanufacturing.
