# Luxembourg: evidence from the database

6 Nov 2026 · Tables from `scripts/research/evidence-country.mts lu` (read-only, straight from the database). Words around them are ours. Page ids: first 8 characters; `./scripts/research/sweep.sh show LU <full id>`.

## Short version
- **No dock at any Luxembourg public body.** 0 dock facts. The only dock words on a saved page are a Belgian dealer's DJI Dock 3 marketing for "Belgium and Luxembourg" `81a90bf9`. So there is no DJI dock lead in Luxembourg today.
- **The two buyers that matter already fly drones by hand.** CGDIS (fire and rescue, and its drone group GATO) and the Police grand-ducale (Support aérien, SUPA) both have accepted Deployed facts. CGDIS's drones were made by DJI ("fabriqués par le chinois DJI", 2015) `3fe3db67`, a plain-drone fact, not a dock; it waits for the owner.
- **The Army** has the most facts, all military drones (micro and mini UAS); it is not a DFR buyer.

## Per agency type

| Agency type | Accounts | With an accepted fact | With a drone stage | With a dock fact | Suggestions waiting |
| --- | --- | --- | --- | --- | --- |
| airport_operator | 2 | 0 | 0 | 0 | 0 |
| corrections | 4 | 0 | 0 | 0 | 1 |
| customs | 1 | 0 | 0 | 0 | 0 |
| emergency_management | 2 | 0 | 0 | 0 | 0 |
| ems | 1 | 0 | 0 | 0 | 0 |
| environment_agency | 2 | 0 | 0 | 0 | 0 |
| fire | 6 | 2 | 2 | 0 | 6 |
| forestry | 1 | 0 | 0 | 0 | 0 |
| ministry_of_defence | 2 | 2 | 2 | 0 | 41 |
| ministry_of_interior | 1 | 0 | 0 | 0 | 0 |
| municipality | 100 | 0 | 0 | 0 | 0 |
| police_local | 4 | 0 | 0 | 0 | 0 |
| police_national | 4 | 1 | 1 | 0 | 5 |
| port_authority | 1 | 0 | 0 | 0 | 0 |
| **Total** | 131 | 5 | 5 | 0 | 53 |

**Dock facts:** none.

**Accepted facts by type:** stage 7 (11 accepts merged into 7 facts by the claim key).

## Accounts with accepted facts

| Account | Stage (label, month) | Words and page |
| --- | --- | --- |
| Police grand-ducale | Deployed · Confirmed (2024-01) | "Les drones complètent depuis 2024 ces capacités pour des missions ciblées ou nécessitant une observation prolongée." `3ec3d4fb` |
| CGDIS | Deployed · Confirmed | "le CGDIS a notamment déployé un drone pour observer le toit du bâtiment" `3d22cc45`; "les drones des sapeurs-pompiers … du Corps grand-ducal d'incendie et de secours étaient en action" `3fe3db67`; "Haut ass dëst scho méiglech mat den Dronen" `60b60710` |
| CGDIS GATO | Deployed · Likely | "Et le groupe d'appui technologique opérationnel du CGDIS n'a pas manqué d'en faire usage" (July 2021 floods: "Vingt-huit missions de reconnaissance aérienne … 42 vols") `fc82fee2` |
| Direction de la défense | Procurement · Likely (2023-06) | TED award 396278-2023, "Date de conclusion du marché 19/06/2023" `a2689f60` |
| Armée luxembourgeoise | Procurement · Confirmed; Expanded · Likely; Intent · Confirmed | TED 462816-2026 micro UAS `4d2672f7`; "La flotte de drones de l'armée luxembourgeoise s'est étoffée" `c50743d8`; ATLAS Pro and PUMA systems `c50743d8`; armed drones considered `150466fa`; "Quatre drones vont être mis en service" `9bba0308` |

## Left for the owner (not accepted)
- CGDIS: "vendor = DJI" and "vendor = Ziegler" proposed as dock facts from `3fe3db67`; the words are about plain drones, not a dock (rule 5). The procurement line "nous avons acheté un drone pour la caserne de Luxembourg" and a lone 2016 date row.
- Police: counter-drone (USP jammers, drone detection) `ec49f032`, `64694eac`; body-camera "stations d'accueil" `b2c128fe` (not drones); a police-dog cost.
- Army and Défense: every counter-drone fact (MC2 Technologies Nerod RF jammers, 524 890,00 EUR) `3c9c9a31`, `e25ac1a3`; tender rows where the buyer of record is MAEE-Direction de la Défense, not the Army; the Tworx award value (the notice shows both 258 620,69 EUR total and 218 124,00 EUR for the lot) `a2689f60`.
- Prisons: jammers `ec49f032` (counter-drone).
- People: Cédric Gantzer (CGDIS spokesman) `fc82fee2`; général Steve Thull (Army) `9bba0308`.
- Google News per account brought in wrong-entity pages for accounts whose English name is generic: "Environment Agency" (UK, Abu Dhabi), "CGDIS Rescue Zone North" (Nord, France; North Bay, Canada), "Ministry of Internal Affairs" (Moldova), "Prison Administration" (French prisons). None was accepted.
