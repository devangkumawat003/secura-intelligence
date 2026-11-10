# Luxembourg: champion check (6 Nov 2026)

**Who was checked:** 23 people.
- 20 from the Apollo search (20 credits, the owner's cap; names and titles only). Loaded through `COUNTRY=lu load-apollo-people.mts` onto the weak source `cb69cdec`. All 20 were new people.
- 3 named on saved pages: Georges Comes, Cédric Gantzer and général Steve Thull.

**How:**
- Each person was searched in Google News with the French or German drone words (feed `research:lu:people-voice`).
- The top 8 were also searched on the web (Firecrawl, 16 credits).
- 7 new pages were saved and read by the reader: `d0639dbb`, `2989b7aa`, `ef5795d8`, `14d80d1d`, `18170315`, `43bfefc1` and `6eb0c613`. Two more picks were pages we already had (`fc82fee2`, `3fe3db67`).
- Then every saved Luxembourg page was scanned for each name next to a drone word.

**The two tests**, the same as Norway's:
1. Does the person speak about drones in their own words, on a saved page?
2. Do they have buying power or run the drone work?

This check wrote nothing else to the app. People suggestions wait for the owner. Every Apollo job stays "not verified" until a public page confirms it. Key quotes were checked by code against the saved pages; misses are marked ⚠.

## Champion (0)

No one passes both tests yet. No saved page has a Luxembourg official speaking in their own words about the drones their agency flies, and none has someone with buying power doing so.

## Candidate (6): drone work or drone words, but one test missing

| Name | Account | Role | Drones quote (saved page) | Power | Missing / note |
|---|---|---|---|---|---|
| Michel Buschmann | Grand Ducal Police Air Support (SUPA) | Police drone operator; "Unit Executive Officer" in the Police Air Support Unit (Apollo) | "Michel Buschmann, a member of the unit, explained that their missions are diverse" (RTL Today, Police Day, 9 Jun 2025 `589e43d7`). He spoke about the helicopters; the page also shows the drones. | Runs drone missions. No budget. | **Has moved jobs:** Apollo lists him as a CGDIS drone pilot from 2019 to 2023, then police. So he knows both drone teams ([[movers-stay-assets]]). The page is 17 months old; no page from the last 12 months. |
| Mike Simon | Grand Ducal Police Air Support (SUPA) | Police drone operator since Feb 2024; tactical flight officer, Police Air Support Unit (Apollo) | None. Google News and the web found only other people with the same name. | User | Apollo only. Common name. |
| Georges Comes | Grand Ducal Fire and Rescue Corps (CGDIS) | "le capitaine Georges Comes, sapeur-pompier en charge du projet au sein du CGDIS" (Le Quotidien `3fe3db67`, undated, about 2015–16) | «Notre intérêt pour les drones n'est pas si récent» (`3fe3db67`); "Dix-neuf pompiers disposent de la compétence nécessaire pour piloter ces engins" (Républicain Lorrain, 1 Sep 2019 `d0639dbb`) | Ran the first drone project | The records are 7 to 10 years old. Not in Apollo. Current job unknown. |
| Cédric Gantzer | CGDIS GATO | CGDIS spokesman | Gives the GATO flood numbers: "Vingt-huit missions de reconnaissance aérienne, ce qui a représenté un total de 42 vols" (Virgule, Jul 2021 `fc82fee2`) | Spokesman, not a buyer | A good source of public numbers. 2025 pages name him on other topics. |
| Paul Schroeder | Grand Ducal Fire and Rescue Corps (CGDIS) | Directeur général (Apollo; "le directeur général Paul Schroeder a expliqué", Virgule, Jun 2025 `18170315`) | None. The saved pages name him only on the annual report and first responders. | Economic buyer: the board adopts the budget and investment plan `ae0aca63` | No drone words of his own yet. |
| Pascal Peters | Grand Ducal Police | Directeur général (since 2024 per Apollo; "assure le directeur général de la police, Pascal Peters", Paperjam, 24 Sep 2026 `ef5795d8`) | About *hostile* drones over Findel: "Ce qui n'est pas le cas pour les drones" (`ef5795d8`); "a renchéri Pascal Peters" (`43bfefc1`). Counter-drone, not DFR. | Economic buyer for the police drone programme ("Ce projet, initié en 2023", activity report `0e0e8092`) | His drone quotes are counter-drone (kept apart by rule). Use them for the "why now", not as DFR proof. |

## Not a champion

- **Counter-drone or military (kept apart by rule):**
  - Général Steve Thull: Army chief of staff until 28 Sep 2026, when "il a passé le relais au général Claude Robinet" (RTL `14d80d1d`). Military drones. **Moved jobs** (retired from the Army).
  - Pascal Peters's Findel statements, above.
- **No drone page** (job only, from Apollo):
  - CGDIS: Steve Meyer (directeur de la stratégie opérationnelle, since Oct 2025), Jan Niebelschuetz (conduite opérationnelle), Gilles Hubert (organisation opérationnelle), Benoit Vaillant (doctrine et évaluation opérationnelle; LinkedIn-style name "Le Vaillant" in Apollo's data, check the spelling), Alain Weisgerber (chef de zone), Christian Schmitz (charroi & logistique), Jacques Nilles (vehicle procurement), Lloyd Hurst (aeronautical SAR coordinator).
  - Zones: Christopher Schuh (Zone de secours Sud, since Dec 2024) and Yves Damy (Zone de secours Centre since Oct 2026; chef de centre CIS Nordstad).
  - 112: Jérôme Gloden, head of service CSU-112/CGO. His job is confirmed: "explique Jérôme Gloden de la direction de la coordination" (RTL, 11 Feb 2026 `2989b7aa`). The 112 centre is the one that alarms the GATO drone section `60b60710`.
  - Police: Bob Leesch (director of operations), Serge Schmit (chef du service opérations), Daniel Agostini (director of logistics), Ricardo Barros (director of UGAO), Tom Didlinger (directeur central stratégie et performance).
  - Apollo lists both Agostini (since 2018) and Barros (since Jul 2024) as UGAO director. Barros is probably the current one; check on a page.
  - Many search hits were other people with the same name (Mike Simon, Paul Schroeder, Steve Meyer, Christopher Schuh, Christian Schmitz), or Facebook posts, which are not collected.

## Job check

- **Confirmed on a page dated within 12 months:**
  - Pascal Peters: DG of the police (Sep 2026 `ef5795d8`, `43bfefc1`).
  - Jérôme Gloden: direction de la coordination (Feb 2026 `2989b7aa`).
  - Steve Thull: left the Army (Sep 2026 `14d80d1d`).
- **Older than 12 months:**
  - Paul Schroeder (Jun 2025 `18170315`). Google News also lists a Jul 2026 RTL story on the 2025 numbers, not saved.
  - Michel Buschmann (Jun 2025 `589e43d7`).
  - Georges Comes (2019 and older).
- **Apollo only:** the other 17.

## Code check of the quotes

All key quotes were found on their saved pages, except one ⚠:
- **Police activity report 2024 `0e0e8092`:** "L'objectif est d'étendre progressivement" was found ✓. The rest of the sentence, "le champ d'application des drones dans les opérations de sécurité publique", is broken across PDF columns ⚠. It is the police's stated plan to widen drone use, so it is a buying signal, but not a stage fact.

## What this means

- **No path to a lead today.** Luxembourg has no dock at any public body (evidence.md: 0 dock facts), so there is no Confirmed DJI dock. CGDIS's 2015 drones were DJI ("fabriqués par le chinois DJI" `3fe3db67`), but those are hand-flown drones, not a dock.
- **Best future paths** if a dock appears:
  1. **CGDIS / GATO.** The drone section is alarmed by the 112 centre (Gloden), and the board adopts the investment plan (Schroeder). The missing piece is the GATO section chief: the 112 magazine names the role ("Sektiounschef vum GATO" `60b60710`) but not the person. Apollo has no one there.
  2. **Police / SUPA.** The force has flown drones since early 2024 and plans to widen their use (`0e0e8092`). Users: Buschmann and Simon. Economic buyer: Peters. The SUPA head is still unnamed.
- **New buying signals:**
  - The police plan to widen drone use (above).
  - Drone flights over Findel in Sep 2026 led to a government "plan drones" and talk of detection suppliers ("en fonction de ce que les fournisseurs pourront nous mettre à disposition" `6eb0c613`). This is counter-drone, not DFR.
- **No new docks.**
- **Owner decisions:**
  1. The GATO section chief and the SUPA head are the two missing champions, and no public page or Apollo record names them. Should the owner add them by hand, as a team note or pasted text?
  2. Proposed people rows for Gantzer and Thull (from `fc82fee2` and `9bba0308`) are waiting in review.
