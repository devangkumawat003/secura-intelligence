# Montenegro (ME): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done for this pass. 30 accounts imported (every batch row decided), worklist written (31 ids: 30 new + Glavni grad Podgorica, already listed). Airports, Luka Bar, national parks and EMS are gaps (gov.me unreachable). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 4 ME accounts from `me-leads.json`: MUP, Uprava policije, Direktorat za zaštitu i spašavanje, Glavni grad Podgorica.

## Sources (feed `me-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Zakon o teritorijalnoj organizaciji Crne Gore (consolidated text on me.propisi.net, a private publisher; cited as such) | Glavni grad, Prijestonica Cetinje and the 23 opštine with seats | `d7de84ba-33fa-41a2-9a3e-987c7249a908` |
| Uredba o organizaciji i načinu rada državne uprave, consolidated text ("Katalog propisa 2025", published on the Zavod za metrologiju site), full PDF text | Ministries (Ministarstvo odbrane) and član 22 "Organi uprave" | `9321f44a-5c29-4807-9dfc-4f2990c98623` (PDF text as pasted text at the PDF address; the plain save `88fe6e21` kept only 15 of 33 pages) |

gov.me, wapi.gov.me and data.gov.me did not answer, directly or through Firecrawl (timeouts), so the official gov.me copies could not be saved. No register numbers on a saved page.

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `me-municipalities.json` | 24 | `33bd278c-4d33-4311-a618-b6d003dace75` | Prijestonica Cetinje + 23 opštine (Glavni grad Podgorica existed) |
| `me-national.json` | 6 | `674fa0f4-4912-432a-8f9e-37ef83f20f93` | Ministarstvo odbrane, Uprava carina, Uprava za izvršenje krivičnih sankcija, Uprava pomorske sigurnosti i upravljanja lukama, Agencija za zaštitu životne sredine, Uprava za gazdovanje šumama i lovištima |
| **Total** | **30** | | |

ME now has 34 accounts.

### Cuts and choices
- **Municipalities: all 25 local units, no cut** (map §A2: each is a buyer under the procurement law).
- **Native names:** as the law and the decree write them.
- **No parents:** the new state bodies are organs of the government, not of an imported body.
- **Region:** blank.
- **Not included:** `scripts/seed/universe/eu/me-not-included.json` (4 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (8 rows): 7 municipalities ~ Municipality of Bar on the shared English word (highest 0.680); one state body ~ an existing body 0.500.
- **Left for the owner:** nothing.

## Parent fixes
- None.

## Gaps (to do)
- Aerodromi Crne Gore, Luka Bar, JP Nacionalni parkovi Crne Gore, Zavod za hitnu medicinsku pomoć: no saved list page (gov.me unreachable).
