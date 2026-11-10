# Italy: leads-first pass (7 Nov 2026)

Method: `LEADS-FIRST.md`. Accounts from `country-map.md`, imported through the universe import (`scripts/seed/universe/eu/it-leads.json`, batch `2800ed16`, 14 accounts, codes from IndicePA). Feeds: `it-leads`, `it-leads-web`.

Coverage before: 128 pages never read by the AI reader. `read-unread.mts it` then read 55 pages. Accepted 22 facts as the delegated approver. No rejections. People rows are left for the owner.

**Italy has the study's first Confirmed DJI dock at a public body.** Regione Calabria flies a "sistema DIaB basato sul drone DJI Matrice 3DT" for wildfire watch, under ENAC permit ITA-OAT-00174/000 (18 Jul 2025 to 31 Jul 2026). Two Strong origins back it: the Quadricottero article and the operating partner Dron-e's own page. The lead still needs an approachable champion and a SCUBA tier, and the permit renewal after 31 Jul 2026 is not proven.

## Ranked accounts

| # | Account | Best evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Regione Calabria | DJI dock (DIaB, Matrice 3DT), BVLOS across the region; drones since 2022; planned hubs with "stazioni autonome per droni" | dock_deployment **Confirmed** (DJI, Matrice 3DT); deployed Confirmed (2024); deployed Likely (2022, 18 Jul 2025, 28 Aug 2026); intent Confirmed (hubs) | Champion: Raffaele Mangiardi, "dirigente settore 3 Uoa Forestazione" (quoted on `0ff64bde`); left for the owner. Check that the ENAC permit was renewed after 31 Jul 2026 (`ef257baf`) and who will run the hub network (Mer Mec Engineering or Dron-e) |
| 2 | Comune di Monfalcone | Three DJI Dock 3 and Matrice 4TD shown in a demo (Guardian Eye, 30 Jul 2025); the town would "valutarne l'adozione operativa a partire dall'estate 2026" | intent **Likely**; no dock fact (it was a vendor demo, not the town's) | Ask SkyDroneSolutions or PersonalDrones about the evaluation. Mayor Luca Fasan is named on `876f5901` (left for the owner) |
| 3 | Corpo nazionale dei vigili del fuoco | Drones since 2016; plans to expand | deployed **Likely** (2016); intent Likely | No dock. Regional SAPR nuclei (FVG, Piacenza, Trento) are not imported yet |
| 4 | Polizia di Stato | DJI Matrice 30T by MePA ODA (CIG Z3D3BE5D7D) | procurement **Confirmed** | Hand-flown. Questura di Catanzaro DJI Mini 4 Pro (not imported) |
| 5 | Arma dei Carabinieri | Tender for 120 SAPR plus 240 operators trained, 408 000 EUR, decision of 9 Apr 2026 | procurement **Confirmed** | Small drones at 1 000 EUR each, not docks |
| 6 | Polizia Locale della Spezia | Four DJI Mavic made state aircraft from 20 May 2024 (MIT decree) | nothing accepted (Mavics are not docks; the stage words are about the decree) | A first Polizia Locale with state-aircraft status |
| 7 | SMA Campania S.p.A. | ENAC BVLOS permit for a "Dronus K250" (competitor maker) | no suggestions read on its account | Check whether a Dronus Nest dock is used |
| 8 | Ministero dell'Interno, Ministero della Difesa, Guardia di Finanza, Dipartimento della Protezione Civile, Comando provinciale VVF Roma, Comune della Spezia, ARPAE | Parents and national bodies | — | Full list later |

## Evidence, with exact words

**Regione Calabria (DJI dock)**
- `6e58f204` (Quadricottero, 30 Sep 2026, saved as pasted text because the plain save kept only the tag cloud): "Unifly Consulting e Dron-e hanno accompagnato la Regione Calabria nell'attivazione di un sistema Drone-in-a-Box". The accepted words: "ha abilitato ai voli BVLOS un sistema DIaB basato sul drone DJI Matrice 3DT al monitoraggio e risposta alle emergenze sull'intera regione" (it enabled a drone-in-a-box system based on the DJI Matrice 3DT for BVLOS flights across the whole region). Also: "dal 18 luglio 2025 fino al 31 luglio 2026".
- `26710186` (dron-e.it, 19 Oct 2026): "DJI DOCK – Operazione Tolleranza Zero – Calabria". Also: "Nel 2024 ... il sistema ha prodotto 394 segnalazioni relative a presunti incendiari" (Deployed, 2024).
- `ef257baf` (ENAC register, Phase 0): permit ITA-OAT-00174/000 for "DJI Matrice 3DT", BVLOS. It is not accepted here: no suggestion was waiting on the account.
- `fa077d3d` (calabriaeuropa.regione.calabria.it): "avviato dal 2022 e finalizzato al monitoraggio del territorio regionale con l'utilizzo dei droni" (Deployed, 2022). Also: "L'OIS ... prevede un ulteriore step: l'installazione di stazioni autonome per droni" (Intent).
- `401f2664` (regione.calabria.it, 23 May 2026): "prevede la realizzazione su tutto il territorio regionale di hub per droni che voleranno in modo automatico e autonomo" (Intent).
- `dfbb46c7` (ENAV, 12 Sep 2026): "Tra il 28 giugno e il 28 agosto 2026, i 24 equipaggi impiegati nel servizio hanno effettuato 4.899 voli". These are ENAV's hand-flown crews, not the dock.
- `d728423c`: Regione decree N. 14223 (Oct 2025) naming MERMEC ENGINEERING. The reader proposed nothing from it.
- People seen: Raffaele Mangiardi (Regione, Forestazione); Unifly Consulting and Dron-e staff (vendors).

**Comune di Monfalcone**
- `876f5901` (Il Goriziano, 30 Jul 2025): "L'amministrazione comunale ha espresso interesse per l'iniziativa, annunciando l'intenzione di valutarne l'adozione operativa a partire dall'estate 2026" (Intent).
- `6d9622fd`: "droni DJI Matrice 4TD, integrati in tre stazioni automatiche DJI Dock 3". This is the vendor's demo, so no dock fact is recorded for the town.

**Polizia di Stato / Carabinieri / VVF**
- `7f33ea38`: "ODA su MEPA n. 335687 per la fornitura di nr. 1 Drone DJI Matrice 30T con termocamera integrata".
- `ecebd711`: "Gara a procedura aperta per la fornitura di n. 120 sistemi aeromobili a pilotaggio remoto (SAPR)". Also: "decisione di contrarre n. 105 R.D. del 9 aprile 2026".
- `39fbe53e` (DJI story, English): "Since 2016 they have used their drones in disaster areas".

## Gaps
- **Permit renewal.** No ENAC register entry after ITA-OAT-00174/000 (ended 31 Jul 2026). The dock may have stopped or moved under the hub contract.
- **Hub tender** for "circa 50 droni" (`711c93e5`): the award was not found.
- **Duplicate pasted copy.** Another session saved a second pasted copy of the same Quadricottero article (`ca552726…`). Its facts are left waiting so they are not counted twice.
- Not imported: Questura di Catanzaro, VVF regional directorates, Polizia Locale Colline Moreniche (the first PDRA-G03 BVLOS permit for a Polizia Locale, page `25efd74c`), Milano Serravalle and SALT (civil DJI docks).
