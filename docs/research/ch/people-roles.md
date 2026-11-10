# Switzerland: which people to find (roles from the buying process)

6 Nov 2026. Built from `country-map.md` block C (how a drone is asked for, approved and bought) and `buying-process.md`. The owner's rules apply:
- **Pages first, Apollo for the gaps.**
- **Names and titles only**, never contact details.
- **Apollo is a weak source:** every job stays "not verified" until a public page confirms it.
- **Apollo cap for CH: 60 credits** (owner approved, 7 Nov 2026).

Three languages: German (de), French (fr), Italian (it). The title is searched in the language of the canton.

| Segment | Role (native title) | Why they matter | Where public pages name them |
| --- | --- | --- | --- |
| Cantonal and city police | **Polizeikommandant / Kommandant Kantonspolizei**; fr: commandant de la police cantonale; it: comandante della polizia cantonale | Signs the corps' budget request; the Kapo BE commander talks about drone plans (`44b68aab`) | Corps site, press, cantonal parliament papers |
| Police | Stv. Kommandant, **Chef Einsatz / Chef Operationen**; fr: chef des opérations, commandant remplaçant | Owns operations, where the drone group sits | Same |
| Police | **Fachspezialist Drohnen, Drohnenverantwortlicher, Leiter Drohnengruppe / Drohnenkoordinator**; fr: chef / responsable drones; it: coordinatore dei droni | The real champion (Kapo BE: Patrik Fahrni; Kapo GR: Cuno G. Berther) | Press, SRF/RSI/RTS, KKPKS drone working group |
| Police | Chef Spezialeinheiten / Sonderdienste, Chef Verkehrspolizei, Chef Luftunterstützung | Units that fly drones (Kapo SG traffic police: Philipp Sennhauser) | Press |
| Police | Chef Logistik / Beschaffung | Owns the simap tender (Kapo ZH "Drohnen" 47056-01, Kapo AG Drone-ports) | simap notice contact (role only) |
| Police | Mediensprecher (spokesperson) | Not a buyer; names the drone work in public (Petschen BE, Frey SG, Yerguz BS) | Press |
| Cantonal government | Regierungsrat / Sicherheitsdirektor (fr: conseiller d'Etat, chef du département de la sécurité) | Approves spending from CHF 300,000 to 2 m (C2) | Canton site |
| Fire (communes, career brigades) | **Feuerwehrkommandant, Kommandant Berufsfeuerwehr**; fr: commandant du SIS / du service du feu; it: comandante dei pompieri | Proposes the drone | Brigade site, press |
| Fire | Chef Einsatz, Drohnenpilot, Drohnenverantwortlicher Feuerwehr | Runs the drone work | Same |
| Building insurers | **Direktor Gebäudeversicherung**, Leiter Feuerwehrinspektorat / Feuerwehrinspektor; fr: directeur ECA, inspecteur cantonal du feu | Funds fire-service equipment ("jährlich CHF 260 Millionen" `b7668e64`) | Insurer site, annual report |
| Civil protection | **Chef Amt für Bevölkerungsschutz / Militär und Zivilschutz**, Kommandant Zivilschutz; fr: chef du service de la sécurité civile; it: capo sezione protezione della popolazione | Cantonal emergency lead; civil-protection drones | Canton site |
| City | Direktor Schutz und Rettung (SRZ, SRB), Kommandant Stadtpolizei | Runs police/fire/rescue in the big cities | City site |
| National bodies | fedpol, BAZG (drone or air-surveillance lead), BABS (head of the national alarm centre), armasuisse (Taskforce Drohnen, MUAS project lead), Kommando Militärpolizei | National drone plans and frameworks | admin.ch, Sicherheitsforum Drohnen Thun |
| Rescue | Rega (drone project lead), Alpine Rettung Schweiz, REDOG, SLRG, OCVS | Rescue drones; Rega flies its own drone | Their sites |
| Airports, ports | Flughafen Zürich / Genève drone or security lead | Airport drone rules | Their sites |

**Apollo searches (7 Nov 2026):** title search in CH (de/fr/it titles above, `include_similar_titles: false`), drone keyword searches (drone, Drohne, UAS, RPAS) with similar titles, and a search by the domains of the key agencies. Results and the match are in `/Users/flytbasemacbookm5-1/.claude/jobs/e1bab5da/tmp/ch/apollo/`.

**Order:**
1. Public pages for the drone leads (already: Fahrni, Brenzikofer, Berther, Sennhauser, Petschen, Frey, Yerguz, Weidmann, Simmen).
2. Apollo enrichment, at most 60 credits: drone titles first, then people at accounts with a drone or tender fact (Kapo ZH, AG, BE, TG, SG), then commanders and heads of operations.
3. Load with `COUNTRY=ch scripts/research/load-apollo-people.mts`.
