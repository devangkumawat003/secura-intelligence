# Italy: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show IT <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Laws were read article by article from Normattiva's consolidated text ("vigente"). Amounts are EUR as printed; a line says when VAT is included or excluded. Italian pages write thousands with a dot (140.000) and decimals with a comma; TED records print plain digits (2446937.44 EUR). Normattiva article views need a session cookie, so several articles were saved as pasted text from a plain fetch with a cookie jar. quadricottero.com (a Blogger site) keeps only its tag cloud on a plain save, so its articles were saved as pasted text.

## Summary
- **Regione Calabria flies a DJI drone-in-a-box for wildfire work (antincendio boschivo, AIB), and the official ENAC register proves the permit.** ENAC's list of authorised operators shows "ITA-OAT-00174/000", issued 18/07/2025 to the "Regione Calabria - Dip. Politiche della Montagna, Foreste, Forestazione e Difesa del Suolo", for a "DJI Matrice 3DT", BVLOS marked yes, expiring 31/07/2026 `ef257baf`. The Matrice 3DT flies only from a dock, and the operating partner's own page shows "DJI DOCK" for the "Operazione Tolleranza Zero" `26710186`. The Regione holds the permit itself; flying is contracted. Dron-e (Easy City Srls) "ha lavorato al fianco della Regione Calabria" and calls itself "partner operativo della Regione Calabria per le attività UAS in ambito AIB" `26710186`, `f2d3eb1c`. Since 10 Mar 2026 the Regione's "servizio tutto incluso attraverso l'utilizzo dei DRONI" has been awarded to Mer Mec Engineering Srl, 2446937.44 EUR `4b92c7b8`. **Renewal:** the register has no later version of ITA-OAT-00174 (its newest entry is dated 03/11/2026), so we found no renewal after 31 Jul 2026 ⚠ `ef257baf`. Next step: a 5 M euro EU-funded plan for "stazioni autonome per droni (hub)", with "circa 50 droni" installed by 2027 `4a8a55d2`, `711c93e5`.
- **Monfalcone (Gorizia): three DJI Dock 3 tested, adoption not confirmed.** In the "Guardian Eye Project", SkyDroneSolutions showed "droni DJI Matrice 4TD, integrati in tre stazioni automatiche DJI Dock 3" (30 Jul 2025). The town was to "valutarne l'adozione operativa a partire dall'estate 2026" `876f5901`, `6d9622fd`. By 6 Nov 2026 we found no adoption: nothing on the comune's police and safety pages ⚠, no news after Aug 2025 ⚠, and no Monfalcone or SkyDroneSolutions entry in the ENAC register `ef257baf`.
- **Civil DJI docks are already running.** Milano Serravalle Milano Tangenziali (A7 motorway) is running a six-month test with "DJI Dock 3" and "DJI Matrice 4DT" `20ff0be8`. On the A15, SALT has three "droni in a box" for an "investimento di 600.000 euro"; the maker is not named `7dcc33c9`. The ENAC register lists private DJI dock operators, for example "DJI DOCK 2 - M3TD" (Golden Lady Company) and "DJI Dock 3 - Matrice 4TD" (Sertecav, 03/11/2026) `ef257baf`.
- **The Italian dock competitor is Dronus (Trieste).** It raised "15 milioni di euro" for its "Nest" docking station `9c724a57`. The ENAC register lists Dronus aircraft for Dronus itself ("Dronus K3"), for SMA Campania S.p.A. ("Dronus K250") and for Telespazio ("Dronus Radon X") `ef257baf`. No police, fire or rescue customer is named ⚠.
- **State aircraft versus Polizia Locale.** Police forces of the State, customs, the Vigili del Fuoco and the civil protection department fly "aeromobili di Stato" (Codice della navigazione art. 744) `9b135df0`. Their flights follow "le speciali regolamentazioni adottate dalle competenti Amministrazioni dello Stato" (art. 748) `0b95d025`. For the State police forces that rule is the Decreto 13 giugno 2022 `56344782`; for the Vigili del Fuoco it is their own SAPR decrees and circular `e65498db`. A Polizia Locale is a civil operator unless the MIT grants "equiparazione ad aeromobile di Stato ai sensi dell'articolo 746", aircraft by aircraft (La Spezia, decree of 17-07-2024) `b10032df`. In Feb 2026 the Prefettura di Lecce, citing the Interior ministry, wrote that the Polizia Locale "non sarebbe legittimata a svolgere in via autonoma attività di controllo del territorio mediante l'impiego di droni" (news report) `d3120650`. The circular itself is not public ⚠.
- **No policy against Chinese drones was found, and public bodies buy DJI.** Golden power was used on a drone company, not on purchases: the government kept Alpi Aviation from going back to a Hong Kong owner `ce928e5e`. Recent DJI buys: the Polizia di Stato ordered "nr. 1 Drone DJI Matrice 30T" on MePA `7f33ea38`; ARPAE bought a "DJI Matrice 350" `19872b62`; Regione Calabria flies the DJI dock above `ef257baf`. The parliament search was blocked by a bot check, so this is a gap, not a clean answer ⚠.
- **Small purchases: direct award under 140,000 EUR.** Supplies and services below 140.000 euro may be awarded directly, "anche senza consultazione di più operatori economici" (d.lgs. 36/2023 art. 50) `430c3f9e`. From 5,000 EUR state bodies must buy through Consip's MePA or similar tools; the limit was raised from 1,000 EUR by L. 145/2018 art. 1 c.130 `393723cc`. EU thresholds from 1 Jan 2026: 140 000 EUR for central government and 216 000 EUR for other buyers `bb4e46aa`. One dock set fits a direct award ⚠ (no Italian dock price found).
- **Recommendation:** Italy is open to DJI, and one public body, Regione Calabria, already flies a DJI dock under a public ENAC permit `ef257baf`. Start there:
  - find out whether ITA-OAT-00174 was renewed or replaced after 31 Jul 2026 ⚠;
  - find out whether Mer Mec Engineering (the 2026 contractor) or Dron-e will fly the planned hub network `4b92c7b8`, `26710186`;
  - find out who will win the hub tender for "circa 50 droni" `711c93e5` ⚠.
  Then ask Monfalcone and SkyDroneSolutions where the Guardian Eye evaluation stands `876f5901`. Watch the Carabinieri 120-drone award: its "€ 1.000,00" ceiling per drone points to small hand-flown drones, not docks `ecebd711`. For any Polizia Locale lead, check first how the Lecce dispute ends `d3120650`.

## A. Country basics

### A1. Languages
- Italian is the state's official language. In Trentino-Alto Adige "la lingua tedesca è parificata a quella italiana che è la lingua ufficiale dello Stato" (art. 99 Statuto, DPR 670/1972) `9a6fcda8`.
- Aosta Valley: "Nella Valle d'Aosta la lingua francese è parificata a quella italiana" (art. 38 Statuto, L. cost. 4/1948) `820ec1b4`.
- Protected minority languages, among them "germaniche, ... slovene ... il francese, il franco-provenzale, il friulano, il ladino ... il sardo" (art. 2 L. 482/1999) `6ff40ced`.
- For search: Italian everywhere; German for the Provincia autonoma di Bolzano; French for Aosta ⚠ (our judgement).

### A2. Levels of government
- "La Repubblica è costituita dai Comuni, dalle Province, dalle Città metropolitane, dalle Regioni e dallo Stato" (art. 114 Cost.) `fb0162cb`.
- Five special regions: "Il Friuli Venezia Giulia, la Sardegna, la Sicilia, il Trentino-Alto Adige/Südtirol e la Valle d'Aosta". Trentino-Alto Adige "è costituita dalle Province autonome di Trento e di Bolzano" (art. 116) `3dbdb3ab`.
- Laws are split between the state and the regions. The state alone makes law on "difesa e Forze armate; sicurezza dello Stato" (art. 117) `b73f2d11`.
- Administrative functions sit with the Comuni first (art. 118) `3d3c8634`.
- Comuni, Province, Città metropolitane and Regioni have "autonomia finanziaria di entrata e di spesa". They may borrow "solo per finanziare spese di investimento" (art. 119) `2e882865`.
- Joint bodies of municipalities:
  - convenzioni, which may set up "uffici comuni" (art. 30 TUEL) `370c4758`;
  - the "unione di comuni", "l'ente locale costituito da due o più comuni ... finalizzato all'esercizio associato di funzioni e servizi" (art. 32 TUEL) `9fd562be`.
- Counts: "dal 21 febbraio 2026 il numero dei Comuni scende a 7.894" (ISTAT) `cbec51b2`. 20 regions and 107 provinces and metropolitan cities ⚠ (not on a saved page).

### A3. Reforms in the last 5 years
- Procurement code d.lgs. 36/2023: "entra in vigore ... il 1° aprile 2023" and "acquistano efficacia il 1° luglio 2023" (art. 229) `7b80168a`.
- The 2024 correction, d.lgs. 31 Dec 2024 n. 209 `6c1691d8`. Its entry-into-force date is not on the saved page ⚠ (only the preamble was saved). The Carabinieri's 2026 tender also cites a "D. Lgs. n. 209/2025" `ecebd711` ⚠ (not read).
- Differentiated autonomy law, L. 86/2024, under art. 116 c.3 Cost. `e0cf9a13`. The Constitutional Court ruling on it was not read ⚠.
- State budget calendar: the deadline for the Nota di aggiornamento was changed to "27 settembre" (L. 196/2009 art. 7) `cbdcfe4a`. The 2025 EU-governance changes (DFP replacing DEF) were not checked ⚠.
- Background, older than 5 years: "Il Corpo forestale dello Stato è assorbito nell'Arma dei carabinieri" (art. 7 d.lgs. 177/2016) `fdf3859a`.
- New port authority: the list now ends with "q-bis) dello Stretto" (art. 6 L. 84/1994) `4bca0a10`. Its date is not on the page ⚠.
- Fusions keep cutting the number of comuni (Castegnero Nanto, 21 Feb 2026) `cbec51b2`.

### A4. EU
- Italy is an EU member. The code applies the EU thresholds, which are "periodicamente rideterminate con provvedimento della Commissione europea" (art. 14 c.3) `67e51c51`. For 2026 and 2027 they are set by Commission Delegated Regulation (EU) 2025/2152, applying "a decorrere dal 1o gennaio 2026" `bb4e46aa`. TED carries Italian notices `395212d8`.
- Civil drones follow EU 2019/947 through ENAC's Regolamento UAS-IT `b264f167`; State drones sit outside it (block F) `0b95d025`.

## B. The accounts, per segment
| Segment | Bodies | Count | Legal buyer? | Proof |
| --- | --- | --- | --- | --- |
| Police (state) | Polizia di Stato, with the Arma dei carabinieri "quale forza armata in servizio permanente di pubblica sicurezza" and the Guardia di finanza as forze di polizia (art. 16 L. 121/1981) | 106 questure (our count of the Polizia di Stato's list ⚠) | Ministry of the Interior ⚠; the Carabinieri buy centrally ("Comando Generale dell'Arma dei Carabinieri - Direzione Approvvigionamenti") | `aaf8862d`, `32273762`, `395212d8` |
| Police, local | "I comuni svolgono le funzioni di polizia locale", also "nelle forme associative" (art. 1 L. 65/1986) | One per comune or unione ⚠ | The Comune or the Unione di comuni (the Unione Colli Mantovani owns the Colline Moreniche drone) | `f6db137f`, `25efd74c` |
| Prisons | Corpo di polizia penitenziaria (L. 395/1990 art. 5) | | DAP and its Provveditorati regionali (counter-drone tenders) | `a4a7c5c7`, `7e9c652c`, `e77eabd8` |
| Fire | Corpo nazionale dei vigili del fuoco, "una struttura dello Stato ad ordinamento civile, incardinata nel Ministero dell'interno - Dipartimento dei vigili del fuoco" (art. 1 d.lgs. 139/2006). Field structure: "direzioni regionali" (or interregional), "comandi", "distretti, distaccamenti permanenti e volontari" (art. 2) | "Totale elementi: 103" comandi on the VVF list | The Department buys centrally `6fe8edf6`; whether each Comando buys was not read ⚠ | `40762b3e`, `eec3965d`, `bf356038` |
| Fire, special regions | Trento has its own "PAT Nucleo SAPR VVF" in the ENAC register; Bolzano and Aosta ⚠ | | The Provincia autonoma ⚠ | `ef257baf` |
| Civil protection | National service: the Prime Minister, the region presidents, the mayors (art. 3 d.lgs. 1/2018); the Dipartimento della protezione civile, the Regioni, the Comuni | | Regions and Comuni buy ⚠ | `3e3835b8` |
| Operational structures | VVF, Forze armate, Forze di polizia, the health service, volunteers, "la Croce rossa italiana e il Corpo nazionale del soccorso alpino e speleologico" (art. 13) | | | `12c7dd45` |
| Mountain rescue | CNSAS of the CAI (art. 1 L. 74/2001), now an "Ente del Terzo Settore": "21 Servizi regionali e provinciali", "242 Stazioni alpine e 27 Stazioni speleologiche", "poco più di 7000 tecnici" | 21 services | CNSAS and its regional services ⚠ | `3b937d58`, `61bdf071` |
| Coast guard | "Corpo delle capitanerie di porto - Guardia costiera", which "dipende dalla Marina militare" (art. 132 d.lgs. 66/2010) | ⚠ | Defence and MIT ⚠ | `006755e3` |
| Ports | Autorità di sistema portuale (art. 6 L. 84/1994), list a) to q) plus q-bis). The text says "quindici", but the list has 16 entries ⚠ | 16 ⚠ | Yes: the AdSP Tirreno meridionale e Ionio (Gioia Tauro) bought drones (award notice 2024) | `4bca0a10`, `45b04b16` |
| Forestry and environment | Carabinieri forestali, who handle among other things "incendi boschivi" offences (art. 7 d.lgs. 177/2016); regions run AIB (Calabria); regional environment agencies (ARPA Lombardia and Città Metropolitana di Firenze hold ENAC permits) | | Yes, each region or agency | `fdf3859a`, `711c93e5`, `ef257baf` |
| Customs and financial police | Guardia di finanza `aaf8862d`; its "Centro di Aviazione" holds ENAC authorisations for "Shield AI V-BAT" drones `ef257baf`; Agenzia delle Dogane ⚠ | | State | `aaf8862d`, `ef257baf` |
| Ambulance (118) | Organised per region ⚠ (not read) | ⚠ | ⚠ | ⚠ |
| Airports, ENAC, ENAV | ENAC's airport pages hold no count ⚠; Techno Sky S.r.l. holds many ENAC drone permits ("DJI Matrice 4/4D series") `ef257baf`; that it belongs to the ENAV group is not on a saved page ⚠ | ⚠ | ⚠ | `ef257baf` |
| Utilities | Enel runs a qualification system for "Fornitura, Noleggio a freddo o Leasing di Sistemi UAS (Droni)" (Aug 2026) | | Utilities rules | `5a4e04d5` |

- **Official lists:**
  - ISTAT: the list of comuni as a download, "Elenco dei comuni italiani [aggiornato al 21 febbraio 2026]" (xlsx) `cbec51b2`;
  - IndicePA (AgID): "Dati anagrafici delle pubbliche amministrazioni", downloadable as "EntiXLSX", with a separate list of "Stazioni appaltanti" `15be677b`;
  - Vigili del Fuoco: the comandi provinciali, 103 entries in 11 pages `bf356038`;
  - Polizia di Stato: "Le Questure sul web" `32273762`;
  - CNSAS structure `61bdf071`;
  - ENAC: the list of authorised drone operators `ef257baf`.
- Not yet saved: Guardia Costiera compartimenti, 118 centres per region, airport list, Polizia Locale counts ⚠.
- **Bodies outside the state:** CNSAS (Ente del Terzo Settore) `61bdf071`; volunteer civil protection with drones, such as the Nucleo ANC Alba `3aac904a`; regional in-house companies, such as SMA Campania S.p.A. (a Dronus K250 permit) `ef257baf`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought

### Comuni (Polizia Locale, civil protection)
1. **Programme and budget:** the Giunta presents the "Documento unico di programmazione" by 31 July and its update by 15 November with the draft budget (art. 170 TUEL) `4f3c1444`. The council adopts the "bilancio di previsione finanziario entro il 31 dicembre" (art. 151) `4c5b9725`. The council's powers include "bilanci annuali e pluriennali e relative variazioni" and "programmi triennali" (art. 42) `9e23bcd4`.
2. **Purchase plan:** purchases of 140,000 EUR or more must be in the "programma triennale degli acquisti di beni e servizi", published on the body's own site and in the national contracts database (art. 37 d.lgs. 36/2023, pointing to the art. 50 limit) `5e7c7670`, `430c3f9e`.
3. **Who signs:** managers (dirigenti) run the spending "mediante autonomi poteri di spesa", including the acts that bind the body (art. 107 TUEL) `3583a3bc`. The Giunta does whatever is not reserved to the council or mayor (art. 48) `67b16096`.
4. **The document:** the "determinazione del responsabile del procedimento di spesa" before every contract (art. 192 TUEL) `75253876`. Under the code it is the "decisione di contrarre"; for a direct award it names "l'oggetto, l'importo e il contraente" (art. 17) `9a5970ee`. A RUP (the official responsible for the procedure) is named for every procedure (art. 15) `d0a3e828`. A real "Determina a contrarre" (Università di Palermo, 2022) shows the form `393723cc`.
5. **Example:** the Colline Moreniche local police BVLOS drone, owned by the Unione Colli Mantovani, with a one-year authorisation for 2025 (news) `25efd74c`.
6. **Signing limits (C9):** by law the dirigente signs; the TUEL sets no euro limit `3583a3bc`. One municipal rule was read:
   - Comune di San Mauro Torinese, "Regolamento per la disciplina dei contratti" (approved by "Deliberazione CC n. 58 del 3.04.2023", changed in 2024): up to "euro 5.000,00 IVA esclusa, il Responsabile del Procedimento, può essere delegato dal Dirigente agli impegni di spesa"; up to "40.000 euro" the contract may be a simple exchange of letters `9a1d7f51`.
   - One rule is not enough for a range ⚠. Regolamenti of more comuni and regional delegation decrees still need to be sampled.

### State bodies (Police, Carabinieri, VVF, prisons)
- Political bodies set goals and share resources among the general directorates; managers run the spending (art. 4 d.lgs. 165/2001) `18513feb`.
- Central buying offices seen on TED:
  - Carabinieri: Comando Generale, Direzione Approvvigionamenti `395212d8`. The 120-drone tender ran on Consip's platform (acquistinretepa.it, "numero/codice iniziativa: 6227985") `ecebd711`.
  - VVF: the Department in Rome `6fe8edf6`.
  - Prisons: DAP Direzione Generale, and the Provveditorato Toscana e Umbria `e77eabd8`, `7e9c652c`.
- Police drone pilots train at the "Centro Addestramento Standardizzazione al Volo della Polizia di Stato" at Pratica di Mare; the drone sits with the U.P.G.S.P. of the Questura `27f3589f`.
- **National drone plans (C10):**
  - Carabinieri: "N. 120 sistemi aeromobili a pilotaggio remoto (SAPR)" for "€ 120.000,00" and training of 240 operators for "€ 288.000,00", VAT-exempt (2026) `ecebd711`. Earlier "Unmanned aerial vehicles" notices of the "Centro Unico Contrattuale" ran in 2019, 2021 (three) and 2023 (two); the old-format TED records hold the title and buyer only `9e991bc7`, `02be8cae`, `cc247048`, `1f236fa9`, `0e34fd0e`, `6b790904`.
  - Prisons: counter-drone systems (5 systems, 610,000 EUR, 2024; a mobile system, 1,300,000 EUR, 2025) `7e9c652c`, `e77eabd8`. Counter-drone is not DFR.
  - VVF: "Nuclei SAPR regionali" with "SAPR Mini / Micro" for "VLOS/EVLOS/BVLOS", and provincial nuclei with micro drones (circular EM17/2017) `e65498db`.
- **Champion titles (C11):** Comandante of a Polizia Locale (e.g. Colline Moreniche) `25efd74c`; the Regione Calabria forestry department and its Control Room `711c93e5`, `26710186`; VVF "Operatori APR" and regional SAPR nuclei `15a1b8aa`, `cf73d2d1`. Other titles ⚠.

### Regions
- **Regione Calabria** (the best-documented chain):
  - The dock permit is held by the region itself: "Regione Calabria - Dip. Politiche della Montagna, Foreste, Forestazione e Difesa del Suolo" `ef257baf`.
  - The drone work is bought as a service. The Settore 3 tender, run with the "SUA - Provincia di Crotone", was estimated at 9550893.31 EUR and includes a lot for the "servizio tutto incluso attraverso l'utilizzo dei DRONI" `4ea884c6`. That lot went to Mer Mec Engineering Srl for 2446937.44 EUR on 10 Mar 2026 `4b92c7b8`.
  - The next step is a strategic EU-funded operation (OIS) of the PR Calabria FESR FSE+ 2021-2027, "Azione 2.4.2". It runs from analysis to "GARA ESECUTIVA" to the hub installation, 2025 to 2027 `711c93e5`, with a "Budget: 5 M euro" `4a8a55d2`.
  - The region also lends drones to State police ("in comodato d'uso gratuito") `27f3589f`.
- **Regione Lazio and Regione Lombardia** pay part of Polizia Locale drone kit through grants (block D) `a85948e7`, `8597ffb8`.

## D. How the money flows
1. **State:** the Houses approve the budget by law every year; provisional budget at most four months (art. 81 Cost.) `db43677a`. The budget bill goes to Parliament "entro il 20 ottobre", the adjustment bill by 30 June, and the DEF by 10 April (L. 196/2009 art. 7) `cbdcfe4a`.
2. **Local bodies:** own taxes, tax shares and an equalisation fund, plus extra state money "in favore di determinati Comuni ..." (art. 119 Cost.) `2e882865`. Borrowing is allowed only for investment, so a dock could be bought from the investment budget with a loan ⚠ (our reading) `2e882865`.
3. **Budget calendar for Comuni:** DUP 31 Jul, update and draft budget 15 Nov, budget 31 Dec `4f3c1444`, `4c5b9725`. These are the buying moments.
4. **Grants and outside money:**
   - **EU cohesion funds:** Regione Calabria's drone hubs are an "Operazione di Importanza Strategica" of the "PR Calabria FESR FSE+ 2021-2027" `711c93e5`, with a "Budget: 5 M euro" `4a8a55d2`.
   - **PNRR:** used for drone buys (an Invitalia "|PNRR|" tender for ISPRA's DJI Matrice) `f2b7f2e0`.
   - **Regione Lazio, "Polizia Locale 4.0":** "155 i Comuni del Lazio finanziati" for equipment, vehicles and a drone pilot course; "53 i Comuni" got money for equipment (Dec 2024) `a85948e7`. A vendor says the grant pays for "acquisto di droni" and training of "168 agenti" `8070d495` (vendor page, weak).
   - **Regione Lombardia:** co-funded the Sesto San Giovanni police kit that includes a drone, "cofinanziato da Regione Lombardia" `8597ffb8`.
   - **ISF, PN Sicurezza per la legalità 2021-2027 and Interreg:** not read; the Interior's fund pages hold no drone text ⚠.
5. **Free or lent drones:** Regione Calabria lent a drone to the Questura di Catanzaro "in comodato d'uso gratuito" `27f3589f`. A foundation (Fondazione CRC) paid for the Nucleo ANC Alba's DJI Matrice 30T `3aac904a`.
6. **Where it is published:** the programma triennale on the body's site and in the BDNCP (art. 37) `5e7c7670`; EU-funded operations on calabriaeuropa.regione.calabria.it `4a8a55d2`; budgets and DUP on each Comune's site ⚠.

## E. Buying routes and money bands
1. **Law:** Codice dei contratti pubblici, d.lgs. 31 Mar 2023 n. 36, on Normattiva `430c3f9e`, corrected by d.lgs. 209/2024 `6c1691d8`.
2. **Small purchases:**
   - "affidamento diretto dei servizi e forniture ... di importo inferiore a 140.000 euro, anche senza consultazione di più operatori economici" (art. 50 c.1 b) `430c3f9e`;
   - works under 150,000 EUR (art. 50 c.1 a) `430c3f9e`;
   - rotation rule: the outgoing contractor may not get two awards in a row in the same sector, except in motivated cases; waived "per gli affidamenti diretti di importo inferiore a 5.000 euro" (art. 49) `731f3e31`;
   - **Consip and MePA duty:** contracts made against the duty to use Consip tools "sono nulli" (art. 1 c.1 DL 95/2012), which points to art. 1 c.449 and 450 L. 296/2006 `8e8f7609`. The MePA duty starts at 5,000 EUR: L. 145/2018 art. 1 c.130 replaced 1,000 EUR in L. 296/2006 with 5,000 EUR ("ovunque ricorrono, sono sostituite dalle seguenti"), as quoted in a 2022 determina of the Università di Palermo `393723cc`. The law text itself is not saved (Normattiva cuts art. 1 of L. 296/2006 before comma 450) ⚠.
3. **Bands above it:**
   - 140,000 EUR to the EU threshold: "procedura negoziata senza bando, previa consultazione di almeno cinque operatori economici" (art. 50 c.1 e) `430c3f9e`. The start of the consultation is published on the buyer's site (c.2-bis), and below-threshold notices are published only nationally (c.8) `430c3f9e`.
   - **EU thresholds from 1 Jan 2026** (excluding VAT; the value counts net of VAT, options and renewals included, art. 14 c.4 `67e51c51`):
     - central government supplies and services: "«143 000 EUR» è sostituito da «140 000 EUR»" `bb4e46aa`;
     - other buyers: "«221 000 EUR» è sostituito da «216 000 EUR»" `bb4e46aa`;
     - works: 5 404 000 EUR `bb4e46aa`.
   - Normattiva's art. 14 c.1 still prints the 2024-25 figures (140,000, 215,000 and 5,382,000 EUR) `67e51c51` ⚠.
   - **Qualification:** a buyer may buy goods and services on its own only up to the direct-award limits; above that it must be qualified, or ANAC gives no CIG (art. 62 c.1-2) `186b8b12`.
4. **Utilities and defence:**
   - Utilities (settori speciali): from 1 Jan 2026, "«443 000 EUR» è sostituito da «432 000 EUR»" for supplies and services `becd1871`; scope in art. 141 `e11496b6`.
   - Defence and security contracts follow d.lgs. 208/2011 and annex II.20 (art. 136) `8585f0c9`. The Carabinieri drone tender is "IVA esente ai sensi dell'art. 8-bis del D.P.R. 26.10.1972, n. 633" `ecebd711`.
5. **Frameworks:**
   - Rules: an "accordo quadro" runs at most four years and names the buyers that may use it (art. 59 c.1-2) `ab745ee0`.
   - Consip: no drone framework found. The acquistinretepa.it catalogue is a script app that plain fetch cannot read ⚠ (manual source).
   - The Carabinieri tender was an open procedure on Consip's platform, not a framework call-off `ecebd711`.
   - Regional buyers (ARIA, SCR, Intercent-ER): not searched ⚠. Ministero della Difesa (DAAA) SAPR notices: not saved ⚠.
6. **Joint buying:** convenzioni and uffici comuni (art. 30 TUEL) `370c4758`; unioni di comuni (art. 32) `9fd562be`; centrali di committenza and soggetti aggregatori (art. 62) `186b8b12`. Regione Calabria's drone tender ran through the "SUA - Provincia di Crotone" (a provincial joint buying office) `4ea884c6`.
7. **Rental, leasing and drone-as-a-service:**
   - Counting: for leasing, rental or hire-purchase of supplies, the value is the total for contracts up to 12 months; for open-ended contracts, the monthly value "moltiplicato per quarantotto" (art. 14 c.13) `67e51c51`.
   - Enel's qualification system covers "Noleggio a freddo o Leasing" of drones `5a4e04d5`.
   - **Drone service in practice:** Regione Calabria buys an all-in drone service (Mer Mec Engineering, 2026) `4b92c7b8` while holding the ENAC permit in its own name `ef257baf`. The legal rule on who may fly for a public buyer was not read ⚠.
8. **Innovation:** "appalti pubblici pre-commerciali" where needs cannot be met "ricorrendo a soluzioni già disponibili sul mercato" (art. 135 c.2) `bd04f8e0`; partenariato per l'innovazione (art. 75) `53f4aba0` (not read in detail ⚠).
9. **Gifts:** sponsorship contracts above 40,000 EUR have their own rule (art. 134 c.4) `eb3d4829`. A regional loan "in comodato d'uso gratuito" was used for a police drone `27f3589f`. Who accepts a donation ⚠.
10. **Urgency and single supplier:** negotiated procedure without a notice when only one operator can supply "per motivi tecnici", for "estrema urgenza", or for "consegne complementari" from the original supplier, normally for no more than three years (art. 76 c.2 and c.4 b) `33449489`. This route can add docks to an existing network.
11. **Changes in the last 24 months:** the correttivo d.lgs. 209/2024 `6c1691d8`; the 2026 EU thresholds `bb4e46aa`. Other pending bills ⚠.
12. **Complaints:** ANAC "Pareri di precontenzioso" within thirty days (art. 220 c.1) `731afe25`; TAR and Consiglio di Stato (art. 120 c.p.a.; saved page unusable) ⚠.

## F. Permissions to fly drones and docks
1. **State aircraft: State police forces, Vigili del Fuoco, customs and civil protection yes; Polizia Locale only after an MIT decree.**
   - Codice della navigazione art. 744 (text in force): "Sono aeromobili di Stato gli aeromobili militari e quelli, di proprietà dello Stato, impiegati in servizi istituzionali delle Forze di polizia dello Stato, della Dogana, del Corpo nazionale dei vigili del fuoco, del Dipartimento della protezione civile o in altro servizio di Stato." `9b135df0`
   - Art. 748: the Code does not apply to "aeromobili militari, di dogana, delle Forze di polizia dello Stato e del Corpo nazionale dei vigili del fuoco"; their flights follow "le speciali regolamentazioni adottate dalle competenti Amministrazioni dello Stato" `0b95d025`.
   - ENAC's Regolamento UAS-IT (Edizione 1 del 04/01/2021) covers "UAS privati o di Stato" doing Art. 2 (3) (a) work of EU 2018/1139 only where the State bodies "non abbiano emesso speciali regolamentazioni di cui all'articolo 748" (Art. 2 and 3) `b264f167`, `b45287a7`. The Guardia di Finanza's "Centro di Aviazione" holds such ENAC permits ("2026/IT-1139/AO/002/Rev.3") `ef257baf`.
   - **State police forces (Polizia di Stato, Carabinieri, Guardia di Finanza):**
     - The rule is the Decreto 13 giugno 2022 on the "modalità di utilizzo, da parte delle Forze di polizia" of remotely piloted aircraft (GU Serie generale n. 192 of 18-8-2022). It covers "le Forze di polizia di cui all'art. 16 della legge 1° aprile 1981, n. 121" (Art. 1) and is in force from the day after publication; "il decreto 29 aprile 2016 è abrogato" (Art. 11) `56344782`.
     - Use is governed by a "protocollo tecnico-operativo adottato dal Capo" of the Polizia, and by a "protocollo tecnico-operativo adottato da ciascuna Forza di polizia con ENAC" (Art. 4 (1), (4)) `56344782`.
     - Patrol use is planned in the prefect's "piani coordinati di controllo del territorio"; public-order use "è disposto dal questore" (Art. 4 (2), (3)) `56344782`.
     - The protocols themselves were not found ⚠ (one more search on 6 Nov 2026 found only the decree and copies of it).
   - **Vigili del Fuoco:**
     - Their drones are state aircraft by art. 744 `9b135df0`. The VVF circular EM17/2017 says SAPR "devono essere considerati aeromobili di Stato e, come tali, operati secondo speciale regolamentazione VVF, ai sensi dell'art. 748" `e65498db`.
     - The rules are "decreti del Capo Dipartimento n. 51, 52, 53 del 22.10.2015, n. 25 del 23.02.17" and a decree of the Capo del Corpo "n.135 del 28.10. 2015" `e65498db`.
     - SAPR fly "in modalità di volo “automatico” e non “autonomo”", and the pilot must always be able to take control `e65498db`. This matters for docks.
     - The saved copy is marked "BOZZA" and comes from a trade union's site, not the VVF ⚠. The decrees themselves were not saved ⚠.
     - The fleet is "sistemi APR ... in dotazione al Corpo Nazionale dei Vigili del Fuoco", flown by trained "Operatori APR" `15a1b8aa`.
   - **Polizia Locale (municipal):**
     - Not in art. 744, so by default a civil operator under EU 2019/947 and UAS-IT `9b135df0`, `b264f167`.
     - A town can ask the MIT for "equiparazione ad aeromobile di Stato ai sensi dell'articolo 746 del Codice della navigazione", aircraft by aircraft. Example: MIT decree R.0000036 of 17-07-2024 for the "Corpo di Polizia Locale - Comune della Spezia", four DJI drones listed by serial and D-Flight plate, "dal 20 maggio 2024", for police, public safety ("ai sensi della L. 65/ 86"), search and rescue and traffic tasks `b10032df`.
     - The press reports the same for Magenta (decree of 19 Jan 2026, a DJI Mini 4 Pro) and "decine di decreti direttoriali del MIT" `d3120650`. Also for Monfalcone and Borgo San Dalmazzo (headlines only, bodies paywalled) `7a7c5b22`, `6188b20b`, and for a volunteer civil-protection unit (Nucleo ANC Alba, August 2025) `3aac904a`.
     - Art. 746 itself could not be fetched ⚠.
   - **Live dispute (Feb 2026):**
     - The Prefettura di Lecce's circular "Prot. 0024109" cites an Interior ministry opinion and art. 5 of DL 7/2015. It holds that "la Polizia Locale non sarebbe legittimata a svolgere in via autonoma attività di controllo del territorio mediante l'impiego di droni" (Quadricottero, 13 Feb 2026, news report) `d3120650`.
     - The circular and the Interior opinion are not public on any site we reached ⚠ (a 6 Nov 2026 search found only press and association reports).
     - **So:** in 2026 it is contested whether a Polizia Locale may run patrol or DFR-style flights on its own. The MIT decree lets it fly as a state aircraft; the Interior reading limits the police function.
2. **Registration:**
   - Civil and art. 2 (3) (a) operators "hanno l'obbligo di registrarsi sul portale D-Flight" and fix the QR code (UAS-IT Art. 6 and 9); SAIL V or higher needs the ENAC "Registro degli UAS" (Art. 12) `b264f167`.
   - State police drones go in the military register, "nei registri istituiti da ciascuna Forza di polizia", or the ENAC register (DM 13/6/2022 Art. 5) `56344782`. These registers are not public ⚠.
   - **Public:** the MIT equiparazione decrees list maker, model, serial and D-Flight plate `b10032df`. ENAC's "Report Dichiarazioni/Autorizzazioni Operatori APR" gives, for each operational authorisation, the "Numero Autorizzazione", operator, maker and model, serial, "BVLOS" and "Data Scadenza" `ef257baf`.
3. **Operator approval and training:**
   - State police pilots of drones under 25 kg are trained by the "Centro di eccellenza APR dell'Aeronautica militare" or an ENAC-certified training centre (DM 13/6/2022 Art. 7) `56344782`.
   - Polizia di Stato pilots train at the "Centro Addestramento Standardizzazione al Volo della Polizia di Stato" of Pratica di Mare (press) `27f3589f`.
   - Vigili del Fuoco: "6° corso nazionale operativo SAPR" at L'Aquila (12 Mar 2021), leading to the "qualifica di Operatori APR" `15a1b8aa`.
   - Civil: ENAC attestati A1-A3 and A2, and competence certificates by SAIL (UAS-IT Art. 18 to 22) `b264f167`. The Carabinieri tender buys "attestati OPEN: A1/A3 e A2" and the standard scenarios "STS-01 e STS-02" for its 240 operators `ecebd711`.
4. **BVLOS and docks:**
   - No Italian rule found that names docks, drone in a box, hangars or docking stations ⚠. UAS-IT sends SAIL V and higher through an ENAC "Permesso di Volo" based on a SORA risk analysis (Art. 13, 15) `b264f167`.
   - **The one public-body dock permit found:** ENAC's register lists "ITA-OAT-00174/000" for Regione Calabria, "DJI Matrice 3DT", BVLOS marked yes, issued 18/07/2025, expiry 31/07/2026 `ef257baf`. It is "un'autorizzazione operativa di tipo Generic", so the dock can move between sites once each site is checked, and per Dron-e "la Regione Calabria è la prima Regione italiana" with such a permit for a "Drone-in-a-Box" `26710186`. Unifly Consulting worked on the risk analysis `26710186`, `f2d3eb1c`.
   - **Private dock permits in the same register (DJI unless said):** "DJI DOCK 2 - M3TD" (Golden Lady Company, 16/01/2026), "M3DT DOCK2/M4TD-DOCK3" (Vedetta 2 Mondialpol), "DJI M3DT Dock" (Cardtech), "MATRICE 4TD e sistema DOCK 3" (Galeeleo), "DJI Dock 3 - Matrice 4TD" (Sertecav, 03/11/2026), DL Droni "nest_generic_dock2" and "nest_generic_dock3" `ef257baf`.
   - **Civil dock trials:**
     - SALT A15: Fase 1 in VLOS, then remote pilots with observers `7dcc33c9`.
     - Milano Serravalle A7: BVLOS from a "Drone Control Center", "nel pieno rispetto della normativa EASA-ENAC" `20ff0be8`.
     - Neither company is in the ENAC register `ef257baf` ⚠.
5. **Airspace:** D-Flight (Gruppo ENAV, with Leonardo and Telespazio) gives registration, declarations, geo-awareness, remote ID and geozone information `194540fa`, `b264f167`. State police drones under 25 kg on planned services "decollano e atterrano, di massima, nella medesima località"; for "pronto intervento" they may take off "da qualunque area o superficie ritenuta" ... "idonea ai fini della sicurezza" (DM 13/6/2022 Art. 8) `56344782`.
6. **Camera and privacy:** UAS-IT Art. 29: data processing must be stated in the authorisation file and follow GDPR and D.Lgs. 196/2003, "con particolare riguardo al ... principio di minimizzazione" `b264f167`. The Garante's drone page lists EU and ENAC texts only; no Garante decision on police drones was found `12927f9c` ⚠. Local camera permission rules: not found ⚠.
7. **Local permits for a dock site:** not found ⚠. Regione Calabria's plan puts weather sensors "Presso i siti dove verranno installati i tralicci di supporto" `711c93e5`.
8. **Civil operators (motorways, ports, contractors):** ENAC under EU 2019/947 and UAS-IT `b264f167`. Examples: SALT `7dcc33c9`, Milano Serravalle `20ff0be8`, Mondialpol (BVLOS-certified guards) `575b91f0`, which also holds an ENAC dock permit `ef257baf`.
9. **Public records:**
   - The ENAC list of authorised operators (all operational authorisations, with expiry dates) `ef257baf`;
   - MIT equiparazione decrees (PDFs on mit.gov.it) `b10032df`;
   - the GU for ministerial decrees `56344782`;
   - TED for drone service awards `4b92c7b8`.
10. **Dock permit time in practice:**
    - Calabria's authorisation ran 18/07/2025 to 31/07/2026, about one year; the application date is not given `ef257baf` ⚠.
    - La Spezia: the MIT received the request on 20 May 2024 and the decree followed on 17 Jul 2024, about two months `b10032df`.
    - A Polizia Locale moving to a dock would need a new equiparazione for each aircraft (the decree lists serials) `b10032df` (our reading ⚠), plus an ENAC BVLOS authorisation ⚠.
11. **Policy on Chinese drones (DJI): none found.**
    - No law, guidance, procurement rule or parliamentary answer against DJI was found on a saved page ⚠. The parliament search was blocked (dati.camera.it bot check), so this is a gap, not a clean answer (block J).
    - The Carabinieri drone tender rules (first 15 of 52 pages saved) contain no origin or brand clause; prices were estimated from "siti web dei principali produttori e concessionari" `ecebd711`. The technical specification was not saved ⚠.
    - Golden power has been used on drone companies, not on buying: the government (DPCM 11 Sep 2023) kept Alpi Aviation, a military drone maker, from returning to Hong Kong's Mars Information Technology `ce928e5e`.
    - Public bodies buy DJI today:
      - Polizia di Stato (DIA): "ODA su MEPA n. 335687 per la fornitura di nr. 1 Drone DJI Matrice 30T" (06/12/2023) `7f33ea38`;
      - Polizia di Stato Catanzaro: a DJI Mini 4 Pro lent by Regione Calabria (2026) `27f3589f`;
      - Polizia Locale La Spezia: four DJI drones made state aircraft `b10032df`;
      - ARPAE: a DJI Matrice 350 (2023) `19872b62`;
      - Regione Calabria: a dock permit for a "DJI Matrice 3DT" `ef257baf`;
      - Trento's fire service ("PAT Nucleo SAPR VVF"): "DJI Mavic 2 Enterprise Advanced" `ef257baf`.
    - **So a DJI lead is possible in Italy today.** Recheck parliament (Camera and Senato atti) by hand.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "HTTP `404`" means the host has no robots file; `000` means no answer; "HTML" means the host answered robots.txt with a web page.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | istat.it, codici dei comuni | ISTAT | Comuni, province, regioni, changes since 1991 | Free | `User-agent: *` with no rules (allows all) | xlsx and csv permalink | `cbec51b2` (no drone) | Universe import | None |
| 1 | Accounts | indicepa.gov.it open data | AgID | Every public body and contracting station | Free | HTML page, no robots file | XLSX, JSON (CKAN) | `15be677b` (no drone) | Universe import | None |
| 1 | Accounts | vigilfuoco.it comandi; questure.poliziadistato.it; cnsas.it | VVF; Polizia di Stato; CNSAS | Fire comandi, questure, CNSAS services | Free | vigilfuoco Drupal default; poliziadistato blocks a few articles, mail and search; cnsas WordPress shop paths | None | `bf356038`, `32273762`, `61bdf071` | Universe import | None |
| 2 | Decisions | Albo pretorio and amministrazione trasparente of each comune or region | Each body | Determine, delibere, regolamenti | Free | Varies (comune.sanmaurotorinese.to.it: WordPress default; comune.monfalcone.go.it: no robots file, `404`) | PDF | `9a1d7f51` (rules, no drone) | Saved search per body ⚠ | None |
| 2 | Decisions | apps.arpae.it | ARPAE | Determine dirigenziali | Free | No robots file (`404`) | None | `19872b62` | Saved search | None |
| 3 | Tenders | TED, buyer country ITA | EU Publications Office | EU notices and awards | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `395212d8`, `4ea884c6`, `4b92c7b8`, `f2b7f2e0` | Tender connector | None |
| 3 | Tenders | carabinieri.it gare | Arma dei Carabinieri | Tender documents | Free | No answer (`000`); pages do not answer plain fetch | PDF | `ecebd711` (saved through the app's Firecrawl fallback) | Proof pages | None |
| 3 | Frameworks | acquistinretepa.it (MePA, Consip) | Consip | Catalogue, frameworks, tender platform | Free to read; login to buy | Disallows `/` but allows `/opencms/opencms/` and downloads | None (script app) | none saved | Manual | Paste by hand |
| 3 | Law and thresholds | normattiva.it | IPZS | Consolidated laws | Free | `Allow: /`; disallows `/ricerca/` and `/mfr/ricerca/` | Session cookie for article views | `430c3f9e`, `67e51c51`, `9b135df0`, `0b95d025` | Proof pages | None |
| 3 | Thresholds | eur-lex.europa.eu | EU Publications Office | Delegated regulations | Free | Answered `202` (bot check); pages too | Cellar API ⚠ | `bb4e46aa`, `becd1871` (through the app's Firecrawl fallback) | Proof pages | None |
| 4 | Budget and EU funds | calabriaeuropa.regione.calabria.it | Regione Calabria | PR FESR FSE+ operations, AIB plan | Free | **Forbids ClaudeBot, anthropic-ai and Claude-Web** (`Disallow: /`); allows others | PDF | `711c93e5`, `4a8a55d2` | Proof pages; saved search | None |
| 5 | Grants | regione.lazio.it | Regione Lazio | Grant notices and rankings | Free | Drupal default | PDF | `a85948e7` | Saved search | None |
| 5 | Grants | fondieuropeisicurezza.interno.gov.it; ponlegalita.interno.gov.it | Ministero dell'Interno | ISF, BMVI, PN Sicurezza | Free | not fetched; interno.gov.it answers `403` | ⚠ | none saved | Saved search ⚠ | ⚠ |
| 6 | Flight rules and permits | enac.gov.it; moduliweb.enac.gov.it | ENAC | UAS-IT, **register of authorised operators** | Free | enac.gov.it disallows `/documenti/` and `/repository/`; moduliweb has no robots file (`404`) | None (one HTML table) | `b264f167`, `ef257baf` | **Monthly saved page of the register** (new dock permits, renewals) | None |
| 6 | Permits | mit.gov.it decrees | MIT | Art. 746 equiparazione decrees (aircraft, serials, D-Flight plates) | Free | Drupal default | PDF per decree; listing is a script search | `b10032df` | **Register source:** read each new decree ⚠ | None |
| 6 | Airspace | d-flight.it | D-Flight (ENAV group) | Registration, geozones, an opt-in list of PRO operators | Free | No robots file (`404`) | None | `194540fa` | Lead only | None |
| 7 | Privacy | garanteprivacy.it | Garante | Drone page, decisions | Free | Blocks PDFs and print views | None | `12927f9c` | Saved search | None |
| 8 | Parliament | camera.it; senato.it | Parliament | Questions, hearings | Free | dati.camera.it and documenti.camera.it answer robots.txt with an HTML bot-check page; senato.it blocks search paths | SPARQL (bot check) | `bd24da50` (hearing, no drone text in the saved part) | Manual | Paste by hand |
| 9 | Training | vigilfuoco.it news | VVF | SAPR courses | Free | As row 1 | None | `15a1b8aa` | Saved search | None |
| 10 | Events | avionews.it | Avionews | Roma Drone Conference, REAS | Free | `Allow: /` | None | `193f4e30`, `b28060a5` | Event pages | None |
| 11 | Trade media | quadricottero.com; dronezine.it | Private | Drone news | Free | quadricottero allows all; dronezine blocks `/wp-content/` and admin paths | RSS ⚠ | `f2d3eb1c`, `d3120650`, `cf73d2d1` | Newsroom feed (quadricottero as pasted text only) | None |
| 11 | Local media | ilgoriziano.it; ilpiacenza.it; pordenonetoday.it; sestonotizie.it; gazzettadalba.it; tg24.sky.it; ilnordest.it; ilpiccolo.it; laguida.it | Private | Local drone stories | Free; ilpiccolo and laguida paywalled | **ilpiacenza.it and pordenonetoday.it forbid anthropic-ai, ClaudeBot and Claude-Web**; others allow all or block admin paths | Google News RSS | `876f5901`, `072f32d3`, `ce928e5e`, `8597ffb8`, `3aac904a`, `575b91f0`, `9c724a57` | Saved search; Google News | Wayback for paywalls |
| 12 | Dealers and integrators | dron-e.it; shop.dronebase.it; heliworld.it | Private | Dock projects, MePA offers | Free | WordPress defaults (dron-e also blocks feeds) | None | `26710186`, `33789028`, `8070d495` | Lead only | None |
| 13 | Competitors | ilnordest.it (Dronus); ENAC register | Press; ENAC | Dronus, other dock operators | Free | As above | None | `9c724a57`, `ef257baf` | Saved search | None |
| 14 | Job ads | **not searched** ⚠ (candidates: inPA, concorsi of VVF and regions) | | | | ⚠ | ⚠ | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of paywalled pages | Free | not fetched | Wayback API | none used | Fallback in the collectors | None |

Other hosts: www.interno.gov.it answered robots.txt with `403` and www.giustizia.it gave no answer (`000`).

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Italian pages only.

**Compared with the app's list today** (`src/modules/collectors/rules/keywords.ts`, `it`): drone words `drone`, `droni`, `UAV`, `a pilotaggio remoto`; dock words `stazione droni`, `dock`, `primo intervento`, `primo soccorso`; agency words `polizia`, `carabinieri`, `vigili del fuoco`, `polizia locale`, `protezione civile`. `stazione droni` was not seen on any saved Italian page ⚠; Italian pages say "stazioni autonome per droni" `711c93e5` and "stazioni automatiche DJI Dock 3" `876f5901`. `primo intervento` was not seen on a dock page ⚠.

**Owner decision: dock-only aircraft written with the letters swapped.** Italian pages write "Matrice 3DT" `f2d3eb1c`, `ef257baf` and "Matrice 4DT" `20ff0be8`; the ENAC register also writes "M3DT" `ef257baf`. The app's `DOCK_ONLY_AIRCRAFT` list has `Matrice 3TD`, `M3TD`, `Matrice 4TD`, `M4TD` (and `Matrice 3D`, `M3D`), but not `Matrice 3DT`, `M3DT`, `Matrice 4DT` or `M4DT`. A whole-word match would miss the Calabria and Milano Serravalle pages. Add the swapped forms (and, by the same pattern, `Matrice 5DT` ⚠ not seen)?

1. **Drone:** drone, droni `cf73d2d1`; SAPR, "Sistema Aeromobili a Pilotaggio Remoto" `cf73d2d1`; APR, "Aeromobili a Pilotaggio Remoto" `15a1b8aa`; UAS, UA, "aeromobile senza equipaggio" `56344782`; "Nucleo SAPR", "Nucleo Regionale SAPR" `cf73d2d1`; "Nuclei SAPR regionali" `e65498db`; "Nucleo Droni" `b10032df`; "Unità SAPR" `3aac904a`; "Operatori APR" `15a1b8aa`; "velivoli a pilotaggio remoto" `b10032df`.
2. **Dock:**
   - "Drone-in-a-Box", DiaB, DIaB, "base station" `f2d3eb1c`;
   - "Drone-in-a-Box", "docking station", "hub territoriali per droni" `26710186`;
   - "stazioni autonome per droni", hub `711c93e5`; "hub per droni autonomi" `4a8a55d2`;
   - "droni in a box", "nidi" automatizzati, "Docking station" `7dcc33c9`;
   - "Drone in a box", "nidi" `20ff0be8`;
   - "stazioni automatiche DJI Dock 3", "docking station" `876f5901`, `6d9622fd`;
   - "docking station", "scatolone" `575b91f0`;
   - "nido", "docking station", Nest `9c724a57`;
   - ENAC register: "DJI Dock 3 - Matrice 4TD", "DJI M3DT Dock", "DJI DOCK 2 - M3TD", "M4TD-DOCK3" `ef257baf`.
   - ⚠ "stazione di ricarica" on the Sesto page is a battery charger, not a dock `8597ffb8`, while the Calabria plan uses "stazioni di ricarica per droni (hub)" for docks `711c93e5`. Do not use it alone.
3. **DFR:** no Italian public-safety DFR page found ⚠. "pronto intervento" is the State police rule's word for urgent flights `56344782`; the Calabria plan speaks of "operazioni di pronto intervento" `711c93e5`.
4. **DJI as written:**
   - Dock-only aircraft: "DJI Matrice 3DT" `f2d3eb1c`; "DJI Dock 3", "DJI Matrice 4DT" `20ff0be8`; "DJI Matrice 4TD", "DJI Dock 3" `876f5901`; "Matrice 3TD", "Matrice 4/4D series" `ef257baf`.
   - Hand-flown: "Drone DJI Matrice 30T" `7f33ea38`; "DJI Matrice 30T" `3aac904a`; "DJI Matrice 350", "Matrice 300" `19872b62`; "DJI Mini 4 Pro" `27f3589f`; "MAVIC 2 ENTERPRISE" `b10032df`; "DJI Terra" (software) `8597ffb8`.
   - Dock 4 and Matrice 5TD on an Italian public-body page: not seen ⚠.
5. **Competitors and dock players:**
   - Dronus (Trieste, Nest docking station) `9c724a57`; Dronus K3, K250, Radon X in the ENAC register `ef257baf`; Dronavia "Kronos AD" (Trento roads service) `ef257baf` (whether Kronos is a dock is not on the page ⚠).
   - Integrators and service firms: Aermatica 3D (Mondialpol's dock partner) `575b91f0`; Sinelec (ASTM group, SALT A15 dock system) `7dcc33c9`; SkyDroneSolutions (DJI docks) `876f5901`; Unifly Consulting and Dron-e (Easy City Srls) `26710186`, `f2d3eb1c`; Mer Mec Engineering Srl (Calabria drone service) `4b92c7b8`.
   - Others: Shield AI V-BAT (Guardia di Finanza) `ef257baf`; Axon (bodycams, Sesto) `8597ffb8`.
   - ⚠ No Skydio, Nokia, Citymesh, BRINC or Flock on any Italian page.
6. **Agencies:** "Forze di polizia dello Stato", "Dogana", "Corpo nazionale dei vigili del fuoco", "Dipartimento della protezione civile" `9b135df0`; Polizia di Stato, "Arma dei carabinieri", "Corpo della guardia di finanza", prefetto, questore `56344782`; "capitanerie di porto - Guardia costiera" `006755e3`; "Corpo di Polizia Locale", Comune, "Procura della Repubblica" `b10032df`; "Polizia Locale", "Centrale Operativa" `8597ffb8`; "Comando provinciale dei vigili del fuoco" `072f32d3`; "Regione Calabria", AIB, "antincendio boschivo" `f2d3eb1c`, `711c93e5`; "Carabinieri Forestali" `711c93e5`; "Protezione Civile", "Nucleo Provinciale di Volontariato e Protezione Civile O.D.V." `3aac904a`; Questura `27f3589f`; "Control Room" `711c93e5`.
7. **Procurement:** "ODA su MEPA", CIG `7f33ea38`; "Affidamento diretto", "Trattativa diretta", "Bando Beni", Consip, "IVA esclusa" `19872b62`; "ODA diretto", RdO, MePa, SINTEL, ANAC `33789028`; "comodato d'uso gratuito" `27f3589f`; investimento `7dcc33c9`; "Procedura aperta", "offerta economicamente più vantaggiosa", "IVA esente" `ecebd711`; "Determina a contrarre" `393723cc`; Avviso volontario per la trasparenza ex ante ⚠ (TED title seen, not saved).
8. **Decision and budget:** "delibera di Giunta comunale", "cofinanziato da Regione Lombardia", bando `8597ffb8`; "Determinazione dirigenziale" `19872b62`; "decreto direttoriale" `d3120650`; DECRETA, istanza `b10032df`; circolare `d3120650`; "Operazione di Importanza Strategica", "cronoprogramma" `711c93e5`; graduatoria `a85948e7`.
9. **Permission:** "Autorizzazione Generica ENAC", BVLOS, ConOps `f2d3eb1c`; "Autorizzazione Operativa" `26710186`; "Data Scadenza" `ef257baf`; "equiparazione ad aeromobile di Stato" `b10032df`; "Permesso di Volo", SORA, SAIL, dichiarazione, "scenari standard", immatricolazione, "Attestato di Pilota" `b264f167`; VLOS `7dcc33c9`; "protocollo tecnico-operativo" `56344782`; "speciale regolamentazione" `e65498db`.
10. **Counter-drone (keep apart, not DFR):** not collected; no Italian counter-drone page saved besides the prison TED notices ⚠ `7e9c652c`, `e77eabd8`.
11. **Events:** "Roma Drone Conference" `193f4e30`; "Salone internazionale dell'emergenza", "tavola rotonda AIB" `b28060a5`; "Sea Drone Tech Summit" `37dda667`; "incontro informativo" `072f32d3`.

Suggested additions for `it` (owner to approve):
- dock: `drone-in-a-box`, `drone in a box`, `docking station`, `stazioni autonome per droni`, `hub per droni`, `nido`, `nidi`, `base station`;
- drone: `SAPR`, `APR`, `Nucleo SAPR`;
- dock-only aircraft: `Matrice 3DT`, `M3DT`, `Matrice 4DT`.

## I. Market context
1. **Drone and dock users** (a dock only where the page has dock words or a dock-only aircraft):

   | Body | What | Dock? maker | Who flies | Confidence | Page |
   | --- | --- | --- | --- | --- | --- |
   | Regione Calabria (AIB, wildfire) | ENAC BVLOS permit ITA-OAT-00174/000 for a "DJI Matrice 3DT", 18/07/2025 to 31/07/2026; renewal not found; plan for "circa 50 droni" in hubs by 2027, "Budget: 5 M euro" | **Dock, DJI** (Matrice 3DT is a dock-only aircraft; "DJI DOCK" on the partner's page) | Region holds the permit. Contractors: Dron-e (2024, "impegnando i propri mezzi e piloti"); Mer Mec Engineering Srl, drone service from 10 Mar 2026 | **Official** (ENAC register, TED award); partner page | `ef257baf`, `4b92c7b8`, `26710186`, `711c93e5`, `4a8a55d2`, `f2d3eb1c` |
   | Comune di Monfalcone area (Gorizia, Monfalcone, Sistiana) | "Guardian Eye Project": three DJI Dock 3 with Matrice 4TD, demo 30 Jul 2025; the town to "valutarne l'adozione operativa a partire dall'estate 2026" | **Dock, DJI** | Contractor: SkyDroneSolutions; kit from PersonalDrones (Rome, DJI Enterprise Gold dealer) | News (two outlets); adoption not found ⚠ | `876f5901`, `6d9622fd` |
   | Milano Serravalle Milano Tangenziali (A7 motorway, civil) | Six-month test, Dock 3 at Barriera di Milano Ovest and Bereguardo-Pavia, BVLOS; full service from Q1 2027 with two more drones | **Dock, DJI** | Company's Drone Control Center | News report | `20ff0be8` |
   | SALT (A15 Parma-La Spezia, civil) | Three "droni in a box", two docking stations, 600,000 euro, Phase 1 VLOS (Feb 2026) | Dock; maker not named ⚠ | Company, with Sinelec | News report | `7dcc33c9` |
   | Vedetta 2 Mondialpol (private security) | Dock-based patrol service at clients, run from Como; ENAC permit "M3DT DOCK2/M4TD-DOCK3" | **Dock, DJI** | Company | ENAC register; news (Sky TG24) | `575b91f0`, `ef257baf` |
   | Other private DJI dock permits | Golden Lady Company (Dock 2), Sertecav, Galeeleo (Dock 3), Cardtech (M3DT Dock), DL Droni | **Dock, DJI** | Each company | Official (ENAC register) | `ef257baf` |
   | SMA Campania S.p.A. (regional company) | ENAC BVLOS permit for a "Dronus K250" (2023, renewed 2025, expiry 23/07/2026) | Dronus aircraft; dock words not on the page ⚠ | Company | Official (ENAC register) | `ef257baf` |
   | Polizia di Stato (DIA) | One DJI Matrice 30T via MePA ODA (6 Dec 2023) | DJI, no dock | Agency | Official | `7f33ea38` |
   | Polizia di Stato, Catanzaro | DJI Mini 4 Pro lent by Regione Calabria (signed 25 Mar) | DJI, no dock | Agency | News | `27f3589f` |
   | Carabinieri | Tender for 120 SAPR at 1,000 EUR each plus 240 operators trained (2026); award not on TED by 6 Nov 2026 ⚠ | Not a dock (price) | Agency | Official (TED, tender rules) | `395212d8`, `ecebd711` |
   | Guardia di Finanza (Centro di Aviazione) | ENAC permits for "Shield AI V-BAT" drones, BVLOS | Not a dock | Agency | Official (ENAC register) | `ef257baf` |
   | Polizia Locale La Spezia | "Nucleo Droni" since April 2022; four DJI Mavic drones made state aircraft from 20 May 2024 | DJI, no dock | Agency | Official (MIT) | `b10032df` |
   | Polizia Locale Sesto San Giovanni | One drone (DJI Terra licence) in a 37,576 euro kit, Regione Lombardia pays 18,018 (May 2026) | DJI (by the software), no dock | Agency | News | `8597ffb8` |
   | Polizia Locale, Lazio | 168 agents trained as drone pilots with Regione Lazio money (2024) | No dock | Agency | Region (155 comuni); vendor (168 agents) | `a85948e7`, `8070d495` |
   | Vigili del Fuoco, Friuli Venezia Giulia | Nucleo Regionale SAPR at Trieste, "6 piloti e 5 droni" (Apr 2025) | Maker ⚠, no dock | Agency | News quoting a VVF release | `cf73d2d1` |
   | Vigili del Fuoco, Piacenza | SAPR nucleus, search and wildfire work (May 2024); region not named on the page ⚠ | Maker ⚠, no dock | Agency | News | `072f32d3` |
   | Vigili del Fuoco, Trento (PAT Nucleo SAPR VVF) | ENAC BVLOS permit for a "DJI Mavic 2 Enterprise Advanced" (to 26/09/2026) | DJI, no dock | Agency | Official (ENAC register) | `ef257baf` |
   | Nucleo ANC Alba (volunteer civil protection) | DJI Matrice 30T, state aircraft from August 2025, Fondazione CRC paid | DJI, no dock | Volunteers | News | `3aac904a` |
   | ARPAE Emilia-Romagna (environment agency) | DJI Matrice 350 replacing a Matrice 300 (Sep 2023) | DJI, no dock | Agency | Official | `19872b62` |

   **One public-body DJI dock proven by an official record: Regione Calabria (permit held by the region, flying contracted). One likely: Monfalcone (evaluation, adoption not found).** No Polizia Locale or Vigili del Fuoco dock found ⚠.
2. **DJI dealers and integrators:** Horus Dynamics S.r.l. (sold ARPAE the Matrice 350 on MePA) `19872b62`; PersonalDrones, Rome, "DJI Enterprise GOLD Dealer" (Monfalcone dock kit) `6d9622fd`; DroneBase, on MePa, SINTEL and ANAC, offering ODA, RdO and rental `33789028`; Heli World (Lazio police drones and ENAC courses) `8070d495`; Dron-e (Calabria dock integration) `26710186`. Who sold the Polizia di Stato M30T is not on the page ⚠.
3. **Competitors and dock networks:**
   - Dronus (Trieste) raised 15 million euro; 2024 revenue "circa 726 mila euro"; Nest docking station on lamp posts; active with HTX Singapore and Ericsson; lists "protezione civile" and Smart City uses; no Italian public-safety customer named `9c724a57`. ENAC permits for Dronus aircraft: Dronus S.p.A., SMA Campania and Telespazio `ef257baf`.
   - Aermatica 3D runs docks for Mondialpol `575b91f0`; Sinelec for SALT `7dcc33c9`.
   - **Switching windows:** Calabria's dock permit ran to 31/07/2026 `ef257baf`; SMA Campania's Dronus permit to 23/07/2026 `ef257baf`; the Calabria drone service contract started 10 Mar 2026 (length not on the notice ⚠) `4b92c7b8`.
4. **Bodies, events, media:**
   - Rules and training: ENAC, D-Flight `b264f167`, `194540fa`; Aeronautica militare APR centre `56344782`; VVF national SAPR courses `15a1b8aa`.
   - Events: Roma Drone Conference 2026, 12th edition, Monday 14 Dec 2026, CNR Rome, with ENAC, AOPA Italia and CIRA `193f4e30`, `37dda667`; REAS 2026, Centro Fiera Montichiari, 8 to 10 Oct 2026, 303 exhibitors, drones and an AIB round table `b28060a5`; Sea Drone Tech Summit (Ostia, maritime) `37dda667`. Expo Aerea: not found ⚠.
   - Media: Quadricottero `d3120650`, DronEzine `cf73d2d1`, Avionews `193f4e30`.
5. **Parliament:** no question or answer on drones saved ⚠. dati.camera.it is behind a bot check; a GdF hearing memo was saved, but its first 15 pages hold no drone text `bd24da50`. The Interior ministry opinion behind the Lecce circular is the policy text to find ⚠ `d3120650`.
6. **Price benchmarks:**
   - Carabinieri: base price "€ 1.000,00" per SAPR and "€ 1.200,00" per trained operator, VAT-exempt, purchase (2026) `ecebd711`.
   - Regione Calabria all-in drone service: 2446937.44 EUR awarded (Mer Mec Engineering, 2026); VAT and length not on the notice ⚠ `4b92c7b8`.
   - DJI Matrice 350 + Care Refresh 5,471.91 euro; full kit with Micasense camera 17,439.00 euro, "IVA esclusa", purchase (ARPAE, 8 Sep 2023) `19872b62`.
   - Polizia Locale Sesto: 37,576 euro for bodycams, dash cams, a camera, two safes and one drone; VAT not stated; purchase `8597ffb8`.
   - SALT A15 dock trial: "investimento di 600.000 euro" for three docked drones and the system; VAT not stated `7dcc33c9`.
   - No price for a DJI Dock at an Italian public body found ⚠.
7. **Dealer channel:** public bodies buy DJI on MePA by ODA or Trattativa diretta (Polizia di Stato, ARPAE) `7f33ea38`, `19872b62`. Regional grants pay part of Polizia Locale kit (Lombardia, Lazio) `8597ffb8`, `a85948e7`. No Consip framework for drones or docks found ⚠.

## J. Gaps and owner decisions
1. **Regione Calabria, the first Italian DJI dock lead.**
   - Was ITA-OAT-00174 renewed, replaced by a new number, or moved under another rule after 31/07/2026? The ENAC register's newest entry is dated 03/11/2026 and shows only "/000" `ef257baf`.
   - Who will fly the hub network: Mer Mec Engineering `4b92c7b8` or Dron-e `26710186`?
   - When is the hub tender ("GARA ESECUTIVA") `711c93e5`?
   - Approach through the region's forestry department (pec on the ENAC register) or through the integrators?
2. **Monfalcone Guardian Eye.** No adoption found. Ask SkyDroneSolutions or the comune, or look in the comune's albo pretorio (not reached) ⚠ `876f5901`.
3. **Approve the dock-only aircraft spellings** (block H): add "Matrice 3DT", "M3DT" and "Matrice 4DT" to `DOCK_ONLY_AIRCRAFT`?
4. **Approve the word list** in block H.
5. **Monthly read of the ENAC register** (`moduliweb.enac.gov.it/applicazioni/SAPR/APR_Lista_Unificata.asp`) as a saved search: it shows every new dock permit and renewal in Italy `ef257baf`. Also the MIT art. 746 decrees, as a register source for Polizia Locale drones `b10032df`.
6. **Parliament and Interior behind blocks.** dati.camera.it (bot check), interno.gov.it (`403`). Paste Camera and Senato questions on drones and DJI by hand, and the Interior opinion behind the Lecce circular?
7. **Gaps (not reached):**
   - accounts: 118 per region, airports, Guardia Costiera, Polizia Locale counts;
   - procurement: the law text of L. 296/2006 art. 1 c.450, the entry into force of d.lgs. 209/2024, more signing-limit samples, Consip and regional drone frameworks;
   - money: ISF and PN Sicurezza drone money;
   - rules: the police "protocollo tecnico-operativo" with ENAC, the VVF decrees of 2015 and 2017, art. 746 of the Codice della navigazione;
   - market: the Carabinieri 120-SAPR award, job ads, who sold the State police their DJI drones.
8. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not usable (do not cite):
- `df65c105`, `cb215ea0`, `a70abb7e`, `6dfabbb6`, `acab3ec5`, `86a541b9`, `09a656cc`: quadricottero.com pages saved with a plain save, which kept only the blog's tag cloud (the pasted-text copies are cited).
- `f4532c59`, `01a108ed`, `6e8d4563`, `b1855d9e`, `539c1e94`: Normattiva index or preamble only (pasted copies cited where needed).
- `7648622f`: the questure page saved with a plain save; the cleaner dropped the list (use `32273762`).
- `66a5bdda`: EU delegated regulation 2025/2151 (concession thresholds), not needed.
- `dfb0b250` (TED 350033-2025, Invitalia award): readable, not needed.
- Partial but cited: `6c1691d8` (preamble only); `ecebd711` (first 15 of 52 pages); `e65498db` (first 6 pages of a 28-page draft copy); `7a7c5b22` and `6188b20b` (titles only, paywall); `bd24da50` (Camera hearing memo of the GdF commander, first 15 of 47 pages, no drone text; cited in G and I5 only as a source example).

## Full page ids
Every id cited above, in full (sorted):
```
006755e3-6440-4af3-aea0-a16cf5c75175 02be8cae-326c-4e15-89d6-86e3ba8cc82c
072f32d3-2aef-4721-bcb3-72f2431eb117 0b95d025-af73-477c-a6e1-02acb57c4371
0e34fd0e-3fda-4fee-9d34-8d161d9dead2 12927f9c-86fe-49a6-99ef-30f2ec2afb6b
12c7dd45-8fcb-4fee-b45e-8dce775bff17 15a1b8aa-5505-4a0a-9372-9ab5d14e7dee
15be677b-8bac-4ebf-b625-28afd8dae666 18513feb-a7d0-452a-9455-e0221893973f
186b8b12-a337-40af-85bd-e7019d30b727 193f4e30-1071-4e27-a756-93a3eb55a562
194540fa-69d2-4530-8b8d-b49ddb619a9b 19872b62-f631-455d-9e6f-d6873459df05
1f236fa9-feee-448b-9f64-1aee4146bcd4 20ff0be8-8eb6-4de7-86d8-9af55efb90a9
25efd74c-09ab-4dda-adaf-2354e4778fb2 26710186-c586-46cd-8f77-adfeb0f52101
27f3589f-b808-4b8d-84ce-8d472b72f578 2e882865-30b6-4b69-9863-935e2a498a3a
32273762-db5a-4b6a-911c-5fbb16c20f70 33449489-d973-4333-ba60-297075f81365
33789028-0b9c-480c-92f5-8a17de6db121 3583a3bc-39a4-4fa5-8dec-1b00711e33b8
370c4758-17eb-4269-b095-cda6add5aa59 37dda667-37f2-4eb6-abb6-bc24f6c5e8a0
393723cc-16bf-4216-b5f5-6bfa31cc1850 395212d8-88b7-46e3-9392-8896ad425661
3aac904a-1a0d-4a0c-bedb-da7cbd57a690 3b937d58-5e7d-497b-903b-9909223adae8
3d3c8634-5b2e-49eb-80fc-3f193a96adfe 3dbdb3ab-75d9-415a-a944-c978efe33d8a
3e3835b8-25b5-495e-9ddf-0a03ed7d6c30 40762b3e-f30c-4d89-83b7-cebbdb5807b9
430c3f9e-74f1-447d-b303-c8804e417470 45b04b16-ba91-4758-b482-29dab6946310
4a8a55d2-bba4-4b3c-932a-57360942c721 4b92c7b8-73d3-4614-8961-8fad35d9f64b
4bca0a10-f42f-4c3f-82d5-2c4dd20cfb99 4c5b9725-ebbc-4f25-b32c-7d39ce048386
4ea884c6-22b3-4fd6-8a9a-de3e1426ee96 4f3c1444-f7bb-4757-902a-6b704dee7cd2
53f4aba0-ce63-48ed-bf02-c7f2f59110db 56344782-cee5-4691-9a99-eb8bffbf70e0
575b91f0-b0f3-4b6c-a7d7-a0dbe7f49132 5a4e04d5-1876-4c91-bbe4-8ad6ad0d85bd
5e7c7670-d80e-4e53-a167-6b8cfad28182 6188b20b-8337-48eb-826c-2807aee79d9d
61bdf071-7286-4fef-b6e4-feab4a1ce0e5 67b16096-1cf3-48a4-b9b5-a03a74510298
67e51c51-4963-46d3-97aa-6c6e88cbfccd 6b790904-195d-4472-a357-9a383381a452
6c1691d8-247f-4ac6-85ab-7e4e44d9ba0a 6d9622fd-b119-4444-a4f0-a8233d8f28df
6fe8edf6-3998-45a1-86f8-d8a9cec37c20 6ff40ced-c521-448b-be9b-4cf341272224
711c93e5-7f82-4968-9c9b-919becea5c7b 731afe25-5b9f-4f20-8ca6-260370720d5e
731f3e31-e862-4c87-acb5-f258ed24522d 75253876-fb91-487e-9810-95e859b7838f
7a7c5b22-02e2-4c11-a12e-874a8f26569b 7b80168a-0771-4e97-80c9-d4e35900c75c
7dcc33c9-d484-4e90-a136-7545c7bcfa27 7e9c652c-93c5-4658-b0e2-ed2b3e916a00
7f33ea38-8983-401a-b96b-d0ef1feeb6d5 8070d495-1bc4-43ed-a62d-41ee5dff010e
820ec1b4-c3ab-4af7-9f35-baa0eb3581fb 8585f0c9-5b0a-41a8-808f-9972343aa5f2
8597ffb8-cfa2-4e1a-bac3-860d050fa551 876f5901-1c01-43de-87b6-74a12f7ec6bc
8e8f7609-1b14-4b5a-bc1c-e8d821c8d95a 9a1d7f51-3d16-4237-852d-fbe07aa09aaa
9a5970ee-a79c-4c95-ac78-a324667f0746 9a6fcda8-1873-4c8c-8906-4e018652922f
9b135df0-ab52-4e35-9264-391822d87a88 9c724a57-b2da-4bda-825e-a072b3cd9f9f
9e23bcd4-055e-416d-8abc-05ca7a7ad814 9e991bc7-b505-4733-b049-5f8b03987c69
9fd562be-2cf5-4d0e-9ce6-a04ea1776055 a4a7c5c7-675d-44d5-8c9a-0b9e446b8059
a85948e7-d0c1-44db-8d3f-9efb05d99b1c aaf8862d-71da-41bd-a077-90649a9a403b
ab745ee0-5407-4bfc-aefd-bb9d28d51164 b10032df-1643-4a33-b972-4d93a680db08
b264f167-ac63-492c-b39b-df23259bb62b b28060a5-6ab9-4c1a-85ff-9d7302790b31
b45287a7-34c2-420d-9b48-94cec2d423e8 b73f2d11-c7de-4300-b413-73235568ff64
bb4e46aa-4b75-4588-bd35-f4dd7d6a2dd0 bd04f8e0-bd2d-47c1-b5c5-835686e43834
bd24da50-8786-4569-b100-f7a7add87901 becd1871-aef2-41ce-b8ea-91fc9610b57d
bf356038-4e0b-41b8-8e23-2a3a45c59cb5 cbdcfe4a-acc6-4809-b9b0-a2c7eb05b895
cbec51b2-6899-412a-ab4b-9df1efc75996 cc247048-ebf3-4552-829e-713465d7ce78
ce928e5e-1617-436b-8291-cad5ecda78d1 cf73d2d1-04ff-49b0-92a9-32aea9006ac6
d0a3e828-0f6f-4ab9-860e-81e356010b84 d3120650-b70e-4826-89c9-ffb3d0277f09
db43677a-fe07-464e-ad84-d1d402d2f305 e0cf9a13-203c-4088-9a5f-fa6bd7b081e1
e11496b6-98ff-4454-8f07-e93a95f26018 e65498db-ee57-4363-9ce1-a6ae75143d53
e77eabd8-1494-4b96-923d-bcac8fe48ba8 eb3d4829-1ea5-413b-9d95-ba142b2069f4
ecebd711-54f9-47c3-8928-59aeb6f23fab eec3965d-0287-4ce2-a098-58e0290c90c0
ef257baf-2505-4ad0-94b3-7547b2d916d4 f2b7f2e0-ebfb-4199-8671-81686f8606ba
f2d3eb1c-8313-4e40-8d86-2108a0c42493 f6db137f-aaa3-4572-a82c-bd955a760ee4
fb0162cb-4902-47bc-89f7-331c91eb60ae fdf3859a-edd7-47e7-8b82-5ab5b00b9669
```
