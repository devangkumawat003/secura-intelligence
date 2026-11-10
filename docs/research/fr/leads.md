# France: leads-first pass (7 Nov 2026)

Owner: "do it fast find the stronges accounts fist and find its evidence first". Method: `LEADS-FIRST.md`. Accounts from `country-map.md` (Phase 0), imported through the app's universe import (`scripts/seed/universe/eu/fr-leads.json`, batch `6ecfaad1`, 15 accounts, SIREN from recherche-entreprises.api.gouv.fr). Feeds: `fr-leads` (Google News), `fr-leads-web` (web search). Page ids are the first 8 characters of saved pages.

Coverage before: 88 pages never read by the AI reader. `read-unread.mts fr` read 60 pages; then 24 facts were accepted as the delegated approver (no rejections, no people rows).

**No Confirmed DJI dock in France.** Two public-safety docks are proven, both competitors:
- BSPP: Azur Drones "Skeyetech" (Confirmed, 2022 trial).
- SDMIS du Rhône: a Parrot drone run by Uavia from a box on a fire-station roof (trial since 4 Jul 2026; the dock fact is waiting because the vendor is not in its words).

The Évry DJI Dock 3 lead is on Instagram and Facebook only.

## Ranked accounts

| # | Account (native name) | Best evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Brigade de sapeurs-pompiers de Paris | Competitor dock: Azur Drones Skeyetech, trial 30 Nov 2022 | dock_deployment **Confirmed** (Azur Drones / Skeyetech); stage pilot Likely | Find out whether Skeyetech is still flying after Azur Drones' 2026 sale (Drone Volt, then Tonner Drones, `04a74b87`). A switching window if it stopped |
| 2 | Service départemental-métropolitain d'incendie et de secours (SDMIS) | Competitor dock: "drones Parrot Uavia Inside", BVLOS from the Corneille station roof, trial for two years from 4 Jul 2026 | stage pilot **Confirmed**; dock fact waiting (vendor not in its words) | Watch the two-year trial (ends about Jul 2028). Champion candidate Lt-Col Sébastien Pontet |
| 3 | Commune / Police municipale d'Évry-Courcouronnes | DJI Dock 3 being installed by Take Off Formation (Instagram post, Sep 2025) | **None** (no collectable page) | Owner: paste the Instagram post (`instagram.com/p/DOZAwZNDNeA`) as pasted text, or ask the commune. Municipal police may not fly camera drones today (`d93b857c`) |
| 4 | Service départemental d'incendie et de secours du Gard | Drone award, 100 000 EUR (TED, 2024); lifting drone first used on 21 Jun 2026; second lifting drone planned for 2027 | procurement **Confirmed**; deployed Likely (21 Jun 2026); intent Likely | Champion candidate: Fabrice Voland, "référent départemental de l'unité opérationnelle spécialisée du SDIS 30" |
| 5 | Préfecture de police | "drones de capacité nationale" framework, SNT2, concluded 12 Jun 2024 | procurement **Confirmed**; tender Confirmed; deployed Likely | Framework maximum 230 000 EUR HT over four years (`b42cdee5`); ends mid-2028 |
| 6 | Service d'incendie et de secours de la Haute-Corse | LARGO heavy-lift drone, innovation partnership, 513402 EUR (TED) | procurement **Confirmed** | Not a dock buyer; watch for the drone's delivery |
| 7 | Gendarmerie nationale | 1 350 drones (May 2026); 21 030 flight hours in 2025 | deployed **Confirmed** (plain drones) | No dock seen. Purchasing service unknown |
| 8 | Police nationale | 830 drones; DJI micro-drones in use | deployed **Confirmed** (plain drones) | No dock seen |
| 9 | Ministère de l'Intérieur | 650-drone tender (2020); seaports market call (2026) | procurement **Confirmed**; intent Confirmed | Track SAILMI and BAM calls |
| 10 | Grand port maritime de Dunkerque | Port drone surveillance service (EAMUS CORK SECURITY) | tender **Confirmed** | Ask whether the service uses a dock |
| 11 | Service départemental d'incendie et de secours de la Nièvre | Prefect's permanent drone camera order, withdrawn 19 Jan 2026 | nothing accepted (the stage "ended" is about the order, not the drones) | The permit brake on any dock |
| 12 | Service départemental d'incendie et de secours de Maine-et-Loire | 10 pilots, 3 drones | nothing accepted | — |
| 13 | Bataillon de marins-pompiers de Marseille | Drone teams (blog, 2023) | nothing accepted | — |
| 14 | Direction générale de la sécurité civile et de la gestion des crises | 29 drones; "autorité d'emploi" for SIS drones from 2026 | no suggestions on its own account | Watch for a rule on automatic flights (`e6f9361c`) |

## Evidence, with exact words

**BSPP (Skeyetech, competitor)**
- `3194a942` (defense.gouv.fr, 1 Dec 2022): "La brigade de sapeurs-pompiers de Paris a expérimenté, le 30 novembre 2022, le largage d'une bouée de sauvetage par le drone Skeyetech" (BSPP tested dropping a lifebuoy from the Skeyetech drone on 30 Nov 2022). Also: "Cette solution innovante a été réalisée par la société française Azur Drones". Also: "Le drone positionné sur son socle" (the drone on its base).
- `806ed444` (opex360, 30 Nov 2022): "en se dotant de drones autonomes Skeyetech auprès du constructeur Azur Drones" (acquiring Skeyetech autonomous drones from the maker Azur Drones).
- People seen: commandant Mathieu Giroir, "coordinateur de ce projet au sein du Bureau Etudes & Prospective de la BSPP" (`806ed444`). He is left for the owner.

**SDMIS (Uavia / Parrot, competitor)**
- `7a9d5437` (uavia.eu, 13 Mar 2026): "ces drones Parrot Uavia Inside peuvent être déclenchés en quelques instants et supervisés (BVLOS, sans télépilote) depuis le Centre de Traitement des Appels (CTA), décoller depuis la caserne" (these Parrot Uavia Inside drones can be launched and supervised BVLOS from the call centre and take off from the station). Also: the DSAC granted "l'autorisation d'opérer des drones autonomes en milieu urbain".
- `0f816c32` (Le Progrès, 6 Jul 2026): "Un drone, protégé par un boîtier climatisé en été et chauffé en hiver, peut désormais décoller du toit de la caserne de Corneille (Lyon 3e)" (a drone in a box, cooled in summer and heated in winter, takes off from the roof of the Corneille station). Accepting the dock fact failed: the app needs the vendor in the words.
- `6cee72d0` (mesinfos): "Le déclenchement du drone sans télépilote, stationné sur le toit de la caserne Corneille (Lyon 3e), est assuré par le centre de traitement de l'alerte". A search snippet on this page gives the cost as "350 000 euros", about a quarter from the fonds vert 2024. That part is not in the saved text ⚠.
- `860ef8fc` (actu.fr): "les pompiers du Rhône testent un drone autonome" (Pilot, accepted).
- `70fddc01` (Atraksis): R&D project "avec la société UAVIA", about 3 years.
- People seen: Lt-Col Sébastien Pontet, "directeur opérationnel du SDMIS" (`860ef8fc`, `7a9d5437`), and David Briollet (Uavia). Both are left for the owner.

**Évry-Courcouronnes (DJI Dock 3, not collectable)**
- Search snippets only (Instagram `DOZAwZNDNeA`, `DOgpxHjDAOu`; Take Off Formation on Facebook): "Nous sommes aux côtés de la Police Municipale d'Évry ... Notre équipe est en train de mettre en place le DJI Dock 3". A LinkedIn profile of a municipal police officer says "télépilote Drone". Nothing is saved, so there is no fact.
- The town and police web pages were not reached: evrycourcouronnes.fr answers 403.

**SDIS du Gard**
- `5e3f6249` (TED 188099-2024): "ACQUISITION DE DRONES ET ACCESSOIRES", "Awarded value: 100000 EUR".
- `0822420c` (France 3): "Nous avons pu mettre en œuvre ce drone de levage, pour la première fois de façon opérationnelle" (we used the lifting drone operationally for the first time), at the Nant fire, "dimanche 21 juin 2026". Also: "Les pompiers du Gard envisagent d'acquérir un second drone de levage en 2027".

**Préfecture de police**
- `3832c8c5` (TED 550978-2024): "Fourniture de drones de capacité nationale ...", "Contract concluded: 2024-06-12".
- `0fc881b7` (Senate report 812): "ainsi que la préfecture de police, s'appuient également sur des drones".

**Gendarmerie / Police nationale / Ministère**
- `0fc881b7`: "les drones de la gendarmerie ont représenté 21 030 heures de vol en 2025".
- `ba8ee010`: "La police nationale dispose pour sa part d'un parc de 257 drones" (2021).
- `8d0e2608` / `0320d404`: "le ministère de l'Intérieur a débuté une procédure d'appel d'offres portant sur l'acquisition de 650 drones".
- `67ec2a19`: the seaports market call (Intent).

## Gaps
- **SDMIS dock vendor.** Uavia's page names the drone ("Parrot Uavia Inside") but not the box. To record the dock, the vendor must be in the same words. Owner: accept the dock fact with vendor "Uavia", or leave it?
- **Évry DJI Dock 3.** Only on social media (no collection). Owner: paste the post, or ask the commune.
- **BSPP Skeyetech today.** No page after 2023 says it still flies.
- **Le Parisien (16 Jul 2026) on SDMIS.** The fetch failed with 403, and Firecrawl and Wayback had nothing.
- 28 Phase 0 pages are still never read: pasted texts and PDFs the reader skipped. Check `coverage.mts fr`.
- Not imported yet: the other 94 SDIS, municipal police services, ports and airports. The full list comes later.
