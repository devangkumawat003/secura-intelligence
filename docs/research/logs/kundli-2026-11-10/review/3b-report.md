# Review batch 3b (10 Nov 2026): HGSS (HR), Lipowa (PL), HaZZ (SK), Sant Antoni de Portmany (ES)

Done through the app's own actions as the delegated test approver. Nothing rejected, dismissed or blocked; no accounts created; no Dutch names or batch 3a accounts touched (Santa Eulària got one name with no facts behind it; its facts were not reviewed here).
Files: 3b-map-{hr,pl,sk,es}.json, 3b-link-*.log, 3b-dump.txt, 3b-accept.tsv/.log, 3b-accept2.tsv/.log.

**Totals:** 27 names linked (32 mentions), 42 facts accepted, 1 person added.

## Names

| Country | Linked | Left | Notes |
|---|---|---|---|
| HR | 10 (12 mentions) | 9 | 6 HGSS spellings → HGSS; 4 "Ravnateljstvo civilne zaštite" mentions (incl. its intervention units, "RCZ-a: Državne intervencijske postrojbe") → Civil Protection Directorate. Left: border police "(MUP – Marko Đulić)" (MUP or Police Directorate?), HZJZ+HGSS (two bodies), Croatia Control, MORH, HCPI, Red Cross, "policija" (generic), Istria public health institute (no account) |
| PL | 3 | 26 | Lipowa: "Nasza gmina zyskała…" (gmina's own page), "dla Gminy Lipowa: a) 2 bezzałogowe…", "Urząd Gminy w Lipowej". Left: OSP units (separate bodies), "strażakom z terenu Gminy Lipowa", three-gmina agreement, Węgierska Górka dateline, Gmina Olesno, GOPR, police HQs, PAŻP, MSPiR (no accounts) |
| SK | 11 (12 mentions) | 6 | HaZZ ×7 (incl. regional/district directorates, Malacky brigade, Presidium); MV SR ×3; "policajného zboru" → Police Force. Left: sentences naming two bodies (MV SR + HaZZ; police + HaZZ), Obec Skalité, Obec Oščadnica, VLM, DHZ Sekule (no accounts) |
| ES | 3 (5 mentions) | 33 | "Policía Local de Sant Antoni" ×3 and "municipio de Sant Antoni" → Sant Antoni council (same practice as batch 2 for Sant Josep); "AJUNTAMENT DE SANTA EULARIA" → Santa Eulària. Left: AESA-list councils with no account, Roca Llisa, Grupo Secon, Wolf Avionic, Govern bodies, generic "Policía Local" |

## Facts accepted

| Agency | Accepted | Left | What |
|---|---|---|---|
| HGSS | 16 | 29 | Pilot ×2 = Dock 4 prototype test (d52ec79d, 1ad58661); Deployed drones ×7 (3 dated 2013); Procurement ×2 (Zadar drone 48c5b706, five drones 6114c5ac, no date); Intent 2026 (8acce694); tenders 35-2026 79.840 EUR (7036adee), "Nabava opreme bespilotnog sustava" (33f7e9ff), lot 5 461 312 HRK (b639a586); Biočić role (f432bd9c) |
| Lipowa | 2 | 12 | DJI Dock 3, count 1 (gmina page 4ad1f0a9); Interreg PL–SK programme (6fcd244e) |
| HaZZ | 7 | 24 | Deployed ×2, Procurement ×2 (2019–23 drones), Expanded ×2 (3 FlyCart 30), Kočárik pilot quoted (eeb4edf7) |
| Sant Antoni | 2 | 13 | Deployed: Unitat de Drons all year (17bba38f), police drone in woodland (8b8aef99) |
| Police Force SK | 1 | 3 | Deployed: police drone at Prešov (fad60518) |
| MV SR | 14 | 14 | Procurement ×6 with dates (CRZ FlyCart contract 14 Apr 2026, drone DNS awards); 8 drone tender titles/refs |
| Civil Protection Directorate HR | 0 | 3 | all flagged wrong by the second reader |

Left by rule: 1 (wrong account/buyer not this account, e.g. Węgierska Górka is sole buyer on TED 298121-2026; ÚVO list with no buyer) · 3 (outdated intent, stage words not about drones, training ≠ use, possession ≠ use) · 5 (Mavic, FlyCart, cars, mission counts as docks; Dock 4 test and Dock 2 plan as dock facts) · 6 (non-drone tenders: HGSS rescue-team equipment, Sant Antoni camera system; project names given as grant programme; mixed values) · 7 (second reader wrong/not_supported) · 8 (former heads Brozičević, Mikulášek; Kravec rank only; two people in one fact) · 10 (FlyCart demo as Pilot, Kundli says vendor demo). Refused by the app: Lipowa grant 600 000 zł (050eb9ed, no programme); MV SR value 548882.44 EUR (4756c436, no title); Biočić speaking (3e7348d7, no role in the words).

## People added
Filip Biočić (HGSS, 58743d2e) and Peter Kočárik (HaZZ).

## For the owner
1. HGSS DJI Dock 4 dock facts (01d3d4e3/bb5b35c6 on d52ec79d; f43907e4/bdb97b3a on 1ad58661) left: a prototype test for DJI, not an owned dock. Accepted as Pilot only.
2. HaZZ: the FlyCart demo Pilot fact (91a5e58d, 7a696491) is left; the Kundli calls it the importer's demo. No DJI Dock 2 fact was waiting. Pages 91ea8639 (mountain rescue order) and 60b0c33e (DHZ Sekule) had no waiting facts here, but still need relinking/unlinking.
3. Lipowa: TED 298121-2026 (3d28404e) names only Gmina Węgierska Górka as buyer, so its procurement and tender facts stay off Lipowa. Stage stays Procurement (dock delivered, not shown in use).
4. Sant Antoni: no dock fact waiting. Policía Local linked to the council, same as Sant Josep. Decide whether local police should be their own accounts.
5. Possibly missing accounts: VLM (SK, a FlytBase dock customer), Gmina Olesno, GOPR, Obec Skalité/Oščadnica, HCPI.
