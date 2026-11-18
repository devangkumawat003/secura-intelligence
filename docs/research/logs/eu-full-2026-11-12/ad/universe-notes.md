# Andorra (AD): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 8 accounts imported (every row decided), one parent fix, worklist written (9 ids: 8 new + Policia d'Andorra, already listed). Next step: the sweep on `worklist.txt`. Open: Comú de Canillo (no page could be saved).

## Before this run
- 2 AD accounts (`ad-leads.json`): Cos de Bombers, Policia d'Andorra.

## Sources (feed `ad-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Cos de Bombers memòria 2024 (Phase 0) | Bombers = department of the Ministeri de Justícia i Interior | `be87bdc5` |
| saas.ad | Servei Andorrà d'Atenció Sanitària, "SUM 116 Servei d'Urgències" | `a0da1cba-480e-4a5f-a695-851fa2a0d472` |
| guiajove.ad (Govern d'Andorra youth guide) | Comú d'Encamp, Comú d'Andorra la Vella, Comú de Sant Julià de Lòria | `6f325e41`, `ed9e17f1`, `26ae340c` |
| ordino.ad, lamassana.ad, e-e.ad | Comú d'Ordino, Comú de la Massana, Comú Escaldes-Engordany | `47489a10`, `530aff6f`, `07e8d7c4` |

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `ad-national.json` | 2 | `96264484-b268-46f6-ac3f-106f1e13ffa6` | Ministeri de Justícia i Interior, SAAS (EMS) |
| `ad-municipalities.json` | 6 | `2a41f8a3-f049-4d49-a4e5-341a01d24122` | 6 of the 7 comuns |
| **Total** | **8** | | |

## Look-alikes and exact matches
- None exact. Decided New: Andorran Health Care Service ~ Andorra Fire Service 0.471. Left for the owner: nothing.

## Parent fixes
- Cos de Bombers → Ministeri de Justícia i Interior (set-parents.mts).

## Gaps
- Comú de Canillo: comucanillo.ad timed out (also via Firecrawl), guiajove answered 403.
- Protecció Civil, Duana, Centre Penitenciari: no saved page (`ad-not-included.json`).
