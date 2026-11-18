# Monaco (MC): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 4 accounts imported (every row decided), parents linked, worklist written (5 ids: 4 new + Corps des Sapeurs-Pompiers, already listed). Next step: the sweep on `worklist.txt`.

## Before this run
- 2 MC accounts (`mc-leads.json`): Corps des Sapeurs-Pompiers de Monaco, Direction de la Sûreté Publique.

## Sources (feed `mc-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| gouv.mc "Département de l'Intérieur" | Missions incl. Sécurité publique, Sécurité civile | `584940a4-3f47-4c16-bd8a-e3940d439b67` |
| L'Observateur de Monaco (Phase 0) | Services under the département: Compagnie des Sapeurs-Pompiers, Compagnie des carabiniers du Prince, Direction de la Sûreté Publique | `d5ff841e` |
| mairie.mc | Mairie de Monaco | `442f483d-91f6-4a09-90fc-1e6af1a49642` |
| ports-monaco.com | Société d’Exploitation des Ports de Monaco (SEPM) | `ef077537-9bda-4111-9c4a-1ecc5d6d0a87` |

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `mc-national.json` | 4 | `614d8689-6bf4-454d-9aa4-a30bb1af8e5c` | Département de l'Intérieur, Compagnie des Carabiniers du Prince (parent: the département), Mairie de Monaco, SEPM |

## Look-alikes and exact matches
- None. Left for the owner: nothing.

## Parent fixes
- Corps des Sapeurs-Pompiers de Monaco and Direction de la Sûreté Publique → Département de l'Intérieur (set-parents.mts).

## Gaps
- Héliport, EMS (CHPG), Maison d'arrêt, customs: not checked (`mc-not-included.json`).
