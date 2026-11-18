# Drone permit sources: western Europe and the EU level

Checked on 18 Nov 2026 for 23 countries and the EU level. One file per country: `docs/research/<cc>/permit-sources.json`, with `docs/research/eu/permit-sources.json` for the EU level. Each file lists the official published sources that show which organisations may fly drones or drone docks. Every source listed was opened once, and its rows, columns and dates were noted. A source only seen mentioned is in `notFound` or in a source's notes, never counted as found. Nothing was loaded into the database and no feed was created. The owner reviews first.

## Summary table

"Usable now with list_page" means an `html_table` or `csv` list that the existing `permit-list.ts` connector can read with a config. "Needs a new connector" covers PDF lists, a list row whose details sit in a PDF, JSON search APIs, JavaScript portals and scanned PDFs.

| Country | Sources found | Usable now with list_page | Needs a new connector | Public-safety visible | State operations: what is published |
| --- | --- | --- | --- | --- | --- |
| EU (EASA) | 2 | 0 (the Drones for EU Operations CSV is aircraft reference data, not a permit list) | 0 | No | Nothing: EASA holds no operator data |
| FR | 2 | 1: SUP AIP METROPOLE list | 2: the operator ("GESTIONNAIRES") is only in each SUP PDF; prefecture camera orders are scanned PDFs | Yes (SAMU 76 drone zone; police and gendarmerie camera orders) | Prefect's camera orders (L. 242-5 CSI) on each prefecture site; SUP AIP zones for state drones |
| DE | 2 | 0 | 1: NfL (no list page found) | Yes, only in parliamentary answers | Nothing official beyond Landtag/Bundestag answers (BOS need no permit) |
| ES | 4 | 0 | 2: AESA STS declaration list (PDF), AESA authorisation list (PDF) | Yes: 8 Policía Local units, a Protección Civil service, a fire consortium and a cabildo in the STS list | None (bodies authorise themselves); municipal police show up only when they file EU STS declarations |
| IT | 3 | 2: ENAC unified list (built), D-Flight Elenco Operatori | 1: MIT equiparazione decrees (paged list, then decree PDFs) | Yes (Guardia di Finanza, PAT VVF, Regione Calabria; Polizia Locale on D-Flight and in MIT decrees) | MIT decrees making Polizia Locale drones state aircraft, aircraft by aircraft |
| GB | 2 | 1: NATS AIP Supplements | 1: CAA Airspace change portal (JavaScript) | Yes: Metropolitan Police DFR Temporary Danger Area EGD180 | AIP Supplements for police TDAs; airspace change proposals by sponsor |
| NL | 2 | 1: ILT CSV (built) | 1: Staatscourant via the KOOP SRU API | Yes: 33 "State Operator: Yes (EU opt-in)" rows | ROABL exemptions and TGB area decisions in the Staatscourant |
| SE | 2 | 1: Transportstyrelsen news archive (possible) | 1: police drone camera decisions (news pages per region) | Yes | Police camera decisions per area (two-year, 24/7 decisions = standing cover); airspace decisions as press releases |
| NO | 1 | 0 | 1: eInnsyn JSON API | Yes: fire IKS state-flight declarations, Sunnfjord brann og redning permit, a Dock 3 SORA case | Case titles in Luftfartstilsynet's public postjournal |
| FI | 2 | 1: Fintraffic AIP SUP list | 0 (OPS M1-29 is a yearly regulation, read by hand) | Weak: rescue services asked for UAS zones over fire stations | Nothing on OPS M1-35 state operators |
| DK | 1 | 0 | 1: Naviair SUP (JavaScript list) | No | Nothing |
| PT | 2 | 1: CNPD pareceres list | 1: Diário da República despachos (403 without Firecrawl) | Yes (GNR, PSP) | CNPD opinions and the minister's despachos on police drone cameras |
| BE | 2 | 0 | 0 (Lokaal Beslist already read by the app; the open-data CSV is counts only) | Yes, via municipal decisions | Council camera permissions and dock site decisions (Waivers page); the state register is not public |
| IS | 0 | 0 | 0 | No | Nothing |
| CH | 0 | 0 | 0 | No | Nothing (state flights exempt pending the StLFV) |
| LU | 0 | 0 | 0 | No | Nothing |
| IE | 1 | 1: IAA consent-based authorisation list (33 civil rows) | 0 | No | Nothing (Garda drones outside the civil order) |
| AT | 0 | 0 | 0 | No | Fleet totals in the BMI magazine and parliamentary answers only |
| MT | 1 | 0 (LUC holders: 2 rows, not worth a connector) | 0 | No | Nothing found |
| LI, AD, MC, SM, VA | 0 | 0 | 0 | No | Nothing found |

## The five most valuable sources

These are the sources that name public-safety operators or docks.

1. **GB: NATS AIP Supplements** (`nats-uk.ead-it.com/.../aip-supplements/`, an HTML table). SUP 119/2026 is the "TEMPORARY DANGER AREA EGD180 (LONDON), METROPOLITAN POLICE SERVICE DRONE AS FIRST RESPONDER, BVLOS UAS OPERATIONS". Its PDF says the TDA "has been established over multiple DFR sites in London" and that "EGD180B applies to Stratford only". This is the clearest public trace of a police dock network found in this check. It works with list_page now.
2. **NO: eInnsyn, Luftfartstilsynet's postjournal** (`api.einnsyn.no/search`, JSON). It has 33 "Deklarert kategori - Statsluftfart (Drone)" entries from fire services (e.g. Rogaland, Grenland, Hallingdal and Vestfold brann og redning IKS). It also shows "Fornying av operasjonstillatelse drone - Sunnfjord brann og redning" and "Spørsmål vedr. SORA for Matrice 4D og 4TD på Dock 3". It needs a new JSON connector. The same API covers every Norwegian public body's journal.
3. **ES: AESA, "Listado de operadores que han presentado una declaración operacional para un escenario estándar europeo"** (a PDF, 420 operators, dated 6 Nov 2026). It names Policía Local Málaga, Santander, Burgos, Calvià, Águilas, Gáldar and Sant Feliu de Llobregat, Protección Civil Murcia and the Tenerife fire consortium. The earlier AESA check found 0 public-safety rows because it used the authorisation list. STS-02 means C6-class drones, and EASA lists "DJI Dock 3 and Matrice 4D Series" as C6 (STS 02), so these declarants are dock candidates, never proof of a dock.
4. **IT: MIT "Equiparazione ad aeromobile di Stato" decrees** (mit.gov.it normativa list: 91 decrees across 45 pages) **plus D-Flight "Elenco Operatori"** (5,338 rows, 45 police, fire, civil protection or rescue rows). Each MIT decree names the Comune's Polizia Locale and, in its PDF, each drone by maker, model and serial. A decree naming a Matrice 3TD or 4TD would be dock evidence. The ENAC unified list (already built) remains the only list naming docks: 19 dock rows, all private except Regione Calabria's Matrice 3DT.
5. **SE: Polisen's drone camera decisions** ("UAS-beslut" / "Beslut om kamerabevakning med drönare"). Examples: Helsingborg "från och med den 19 februari 2026 till och med den 19 februari 2028", "dygnets alla timmar alla dagar i veckan", plus Gävle, Umeå, Borlänge and Kristianstad. A two-year 24/7 decision over a district marks a standing police drone programme. It needs a new connector, or Google News on these exact titles.

Already built and re-checked: ENAC Italy (453 rows, 19 dock rows) and ILT Netherlands (export of 4 Nov 2026, 33 state opt-in rows including Veiligheidsregio Twente and Gemeente Breda, which flies a DJI Dock 2).

## Patterns across countries

- **Police and fire are almost never in civil permit lists.** Every country treats them as outside the EU drone rules (Basic Regulation Art. 2(3)(a)), or lets them authorise themselves. Public safety reaches a civil list only when a body chooses to fly under civil rules: the "EU opt-in" in the Netherlands, municipal police filing EU STS declarations in Spain, and Italian municipalities on D-Flight.
- **Most aviation authorities publish no operator list at all.** Lists were found only in Italy, the Netherlands and Spain. Ireland publishes a consent-based list and Malta lists 2 LUC holders. France, Germany, Belgium, Denmark, Sweden, Norway, Finland, Austria, Switzerland, Portugal, Luxembourg and Iceland publish none. Belgium publishes monthly counts only (22 PDRA and 93 SORA authorisations in Oct 2026).
- **A dock shows up in airspace notices.** A fixed BVLOS site needs segregated airspace, which is published as an AIP Supplement: GB TDAs, French ZRTs, Finnish and Danish TDAs, and Swedish D-områden with UAS zones. The UK and France name the operator. Finland names it in the title, while Denmark's one SUP read did not.
- **Camera authorisations show which police forces have drone programmes.** Where police drones fly outside aviation law, the camera or privacy authorisation is what gets published. Examples: French prefects' orders, Swedish police decisions, Portuguese CNPD opinions with ministerial despachos, and Belgian council permissions. They name the force and the area, rarely the aircraft.
- **Public case journals are a Nordic advantage.** Norway's eInnsyn shows permit cases by title within days. No equivalent online journal was found for Transportstyrelsen, Traficom or Trafikstyrelsen.
- **STS-02 can point to a dock.** DJI Dock 3 / Matrice 4D series carry the C6 (STS 02) class mark, so national STS declaration lists can hold dock operators. Only Spain publishes one (Italy marks declarants on D-Flight).
- **Formats call for three connector types beyond list_page:**
  - a PDF list reader (AESA);
  - a list row followed by its PDF (SUP AIP in France and the UK, MIT decrees, CNPD opinions);
  - JSON search APIs (eInnsyn, KOOP SRU for the Staatscourant; Lokaal Beslist is already built).

  French prefecture orders are scans and would need OCR.
- **Privacy.** D-Flight and the IAA list include private individuals with personal e-mail addresses and phone numbers. Any connector must keep organisation rows only (NFR-4).

## Questions for the owner

1. Build an eInnsyn connector for Norway (titles only, from the Luftfartstilsynet and Politidirektoratet journals)? The same API would also catch municipal dock purchases and site decisions.
2. Add NATS AIP Supplements (GB) as a list_page source, filtered on UAS, BVLOS and police? Also read the drone SUP PDFs in France (34 in force) to get the operator name?
3. Build a PDF-list connector for AESA's STS declaration list? It gives operator names only, because the STS-01/02 marks are images.
4. Use the EASA "Drones for EU Operations" CSV as reference data, so that an STS-02 declarant is flagged as a possible DJI Dock 3 operator (to check, never counted as a dock)?
5. Italy: read D-Flight's Elenco Operatori (organisation rows only), and build a connector for MIT equiparazione decrees (list filtered on "Equiparazione", then the decree PDF)?
6. Sweden and Portugal: read police drone camera decisions (polisen.se regional pages) and CNPD opinions as state-operations sources?
7. France: prefecture camera orders sit on about 100 sites as scanned PDFs. Should we build an OCR connector, cover only departments with dock interest, or skip them?
8. Netherlands: add the Staatscourant (KOOP SRU API) for TGB designations and ROABL exemptions?
9. Germany, Austria and Switzerland publish no permit data, and BOS need no permit. Should parliamentary answers (already in layer 4) count as the permit layer there?
10. Low value, yearly manual check only: Ireland's consent list (33 civil rows), Malta's LUC holders (2), Finland's OPS M1-29 zone memo, and the Fintraffic and Naviair SUP lists. Agree?
