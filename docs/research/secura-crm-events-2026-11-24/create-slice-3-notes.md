# Secura CRM events, step 4, slice 3 (24 Nov 2026)

Owner, 24 Nov 2026: "FlytForce company tagged Secura, create the account to track its events". This slice holds 83 FlytForce rows (`create-slice-3.json`), Permarsecurity to Wayback-Machine order.

## How it was done

- **Identity.** Each company was identified from its own website, or from an official register where the site gave no name. Pages were read with plain fetches, the local Firecrawl (`127.0.0.1:3012`) and web search. No CRM data went into any AI prompt.
- **Duplicate check.** Before creating anything, the app was checked for an existing account by:
  - exact domain;
  - alias (`ilike`);
  - `top_account_matches` in the country.
- **Creation.** Accounts were made with `scripts/research/load-ssp-accounts.mts`:
  - input file: `create-slice-3-load.json`;
  - logs: `create-slice-3-dry.txt` (plus `-dry-au.txt`) for the dry run, then `create-slice-3-write.txt` for the write;
  - path: the proof page is saved, the name is quote-checked on it, a mention is added, then `create_account()` runs;
  - every account carries the audited reason above.
- **CRM links.** Each pair was confirmed with `confirm_crm_link` as the delegated approver (`p3-test-approver`). The log is `create-slice-3-links.txt`, and the helper is `scripts/research/_tmp_s3_confirm.mts`.
- **Read-only helpers.** `scripts/research/_tmp_s3_*.mts`.
- **Revenue.** No revenue fact was written: none of the saved pages states a revenue figure.

Counts:

| Outcome | CRM rows | Accounts |
| --- | --- | --- |
| Linked to an existing account | 6 | 6 |
| Created and linked | 10 | 9 |
| Not created | 51 | none |
| Left for the owner | 6 | none |
| Skipped, organisation not identified | 9 | none |
| Permarsecurity, linked to slice 2's account | 1 | (slice 2) |
| **Total** | **83** | |

Seguritech has two CRM rows on one account, which is why 10 rows give 9 accounts.

## Linked to an existing account (6)

| CRM row | Account | Why it is the same organisation |
| --- | --- | --- |
| Port of Martinqueue (customer) | Port of Martinique `a779b0eb` [FR, port] | Misspelling. The only Martinique port: Grand port maritime de la Martinique |
| Riga City Council | Riga City Municipality `d7d3e11b` [LV, riga.lv] | Rīgas dome is the council of Rīgas valstspilsētas pašvaldība |
| Suffolk Police | Suffolk Constabulary `219317a7` [GB, suffolk.police.uk] | "Suffolk Police" is the force's own short name. The link-step candidates (Sussex, Surrey) were wrong; this account was found by domain and alias |
| Valenciaport | Port Authority of Valencia `294cd053` [ES] | valenciaport.com is the site of the Autoridad Portuaria de Valencia |
| Titan Protection and Consulting (customer, tpcsecurity.com) | Titan Protection `3e1ac94e` [US, kind si] | Same company: Kansas City security firm with drone security. secura.flytbase.com lists it as a partner and in a customer story. The account kind is `si`, not `enterprise`, and was left as it is |
| Seiler GeoDrones (customer) | Seiler `ba4bb4d7` [US, other, seilerinst.com] | GeoDrones is a business unit of Seiler Instrument & Mfg. Co. (a DJI drone distributor) |

## Created and linked (9 accounts, 10 CRM rows)

| CRM row(s) | Account (id) | Country | Kind, type | Parent | Proof page (tier) |
| --- | --- | --- | --- | --- | --- |
| RYENT (customer) | Ryent Security `ec079130-3252-4a34-a860-984e024b8b81` | US | enterprise, Drone security operator | none | `3a737f3a` ryent.us home (primary). Name found as "RYENT"; the site offers drone overwatch and mobile surveillance units |
| SEC (sec.vision) | Security Vision Networks `594dbb74-3d3d-4ce4-b75d-b273268d0bba` | AU | enterprise, Security systems integrator | none | `d1ee2c6f` secvision.com.au privacy policy (primary): "Security Vision Networks (ABN: 67 616 054 034)". sec.vision redirects to secvision.com.au; the brand is "secVision". ABN register entity: SECURITY VISION NETWORKS PTY LTD |
| Seguritech ×2 | Seguritech `2f315c4f-2f94-4bfc-bf7d-454839d9f6c3` | MX | enterprise, Security systems integrator | none | `7afb1e6a` seguritech.com/es (primary) |
| securitas germany | Securitas Deutschland `10ac51c8-7d21-4b6f-b1fc-4ef46355cca0` | DE | enterprise, Guarding | Securitas AB | `188f5186` securitas.de Impressum (primary). The name is as the site writes it, like Securitas Spain |
| Trigion EU (customer) | Trigion `9ec8217a-991e-42eb-8a62-03e805356931` | NL | enterprise, Guarding | none | `ae67c93b` facilicom.nl/trigion-beveiliging (trigion.nl redirects there; primary). Trigion is part of Facilicom Groep, which we do not hold, so no parent is set |
| Varel Security | Varel Security `43af1db1-436e-4473-a85c-8a93fa55f1fc` | BE | enterprise, Security systems integrator | none | `ece22ed0` varelsecurity.be (primary). Nearest existing names (TND Security, SERIS Security, 0.47) are other firms |
| SOS Alarmtech | SOS Alarmtech Security (Pvt) Ltd `9313c28d-4b42-44a3-b960-238acf2daf36` | ZW | enterprise, Security systems integrator | none | `848096ba` sosalarmtech.odoo.com (strong). The firm's own Odoo site; sosalarmtech.co.zw resolves to a private address and cannot be fetched |
| Royal Thai Police | Royal Thai Police `5e2b84e7-9e31-40f8-a5f0-0abfeec55808` | TH | agency, National police | none | `766aa3e4` royalthaipolice.go.th (primary) |
| Phil Church, Oswego County Adm. | Oswego County `2b8803ac-91f4-4324-86c1-55e859c1905d` | US | agency, Regional government | none | `ac153140` NYSAC news page on County Administrator Phil Church (strong). oswegocounty.com answers 403 |

## Not created (51 rows): not a public-safety agency or a private security firm

| Reason | CRM rows |
| --- | --- |
| Oil, gas, refining, chemicals | Petróleos Sudamericanos SA; UEG (United Energy Group, uegl.com.hk); Zeeland Refinery; Westlake; VALKIRIAS DRONEWORKS (drone services, oil and gas) |
| Mining, coal, steel, cement, industry | Riotinto; Warrior Met Coal; Seritiza (Seriti Holdings, coal and energy); Tata Steel; Schwenk (cement); Sinarmas (conglomerate) |
| Utilities and energy | Power Capital (renewables investor); Powercor AU; Sarawak Energy; Sarawakenergy; Riga Water (Rīgas ūdens); Solclef (solar thermal); Voltagrid (customer); Utilitypower (customer); Waste Management |
| Drone makers, drone or dock products, drone service companies, resellers | Prodrones (survey drone services); Robinradar (radar maker); Romvesen ×2 (drone and radar data for construction, energy, farming); SkyDock ApS (dock maker); Swedron ×2 (drone shop); Tex-Air Drone; UNB GROUP (agri-spraying, inspection); smart aircraft services (aviation services); Starfarer Enterprise (unmanned consultancy); UASolutions / Uasolutions (drone regulation consultancy); Rivolier (equipment distributor) |
| Software and robotics vendors | Skyvisor (inspection software); Sensyn Robotics; TWINNIR Systems (spatial software); VoltVision AI; VuSpex; Portall (smart-port software); Service Robot Co. (robot leasing); Synergy Corporation (software, IN) |
| Real estate, hospitality, resorts | Red Sea Global (developer); Sani ikos group (resorts); Wadi Safar (customer; Saudi development); Val Thorens Ski Service (ski resort; the CRM name does not say which body, resort or lift company) |
| Consulting, which decision 27 keeps out | Sling and Stone Security Solutions (physical-security management consulting) |
| Channel | Smart Technologies Latvia (reseller) |
| Education | Stellenbosch University |
| Public body outside the decision-17 segments | **Transport NSW** (customer, live): a transport department, not a port, airport or other listed segment. **POM WVL** (customer, live): POM West-Vlaanderen, the province's economic development agency, which runs drone test infrastructure (Drone West, Ostend). Both are live Secura customers; the owner may want them anyway |

## Left for the owner (6 rows): no account created

| CRM row | Why |
| --- | --- |
| Riga Police Department | Likely Riga Municipal Police (`677075fe`, rpp.riga.lv), but it could be the State Police Riga Region. Not linked |
| Riga transport Police | No Latvian body by this name was found. Possibly a unit of the Riga Municipal Police or the State Police |
| Vidzemes Municipality | Vidzeme is a region of Latvia (and "Vidzemes priekšpilsēta" is a Riga district). Not a single municipality. The link-step candidates (Vidin, Vik) are wrong |
| ZK Opole | ZK = Zakład Karny (prison). Opole city has only a remand centre: Areszt Śledczy w Opolu `14853460`. The likely match is Zakład Karny w Opolu Lubelskim `819b0e80` ("ZK Opole Lubelskie"). The link-step candidate City of Opole is wrong |
| Wisematetech | Site does not load (TLS error); nothing found by web search. An account "Wisemate" `45517f49` (kind other, a FlytForce partner, region ME) exists, but nothing shows it is the same firm |
| SEC (no domain) | Same CRM name as the sec.vision row, which is linked to Security Vision Networks. With no domain, it could not be confirmed to be the same company |

## Skipped: organisation not identified (9 rows, no website or name found)

PGB - Fulcrum (customer, live), UAV-KPB (customer, live), Santacristina, Schalk, Taipans, Smart Aerial Systems (ZA), and Security CY / Securitycy / SecurityCY (3 rows). For the last three, securitycy.com shows only a landing image (no text, and no Wayback text), and web search finds no firm by this name. The link-step candidates (D&B Security, MSS Security, Securitas) are wrong.

## Permarsecurity

Slice 2 created Per Mar Security Services (`82003b9d-2647-4f4d-b723-ab79865df74c`, US, enterprise, permarsecurity.com). The CRM row `eb66fbab` was linked to it with `confirm_crm_link` at the end of this slice.
