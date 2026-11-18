# Malta (MT): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 67 accounts imported (every batch row decided), no parents needed, worklist written (67 ids, all new; there was no earlier MT worklist). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 2 MT accounts from `mt-leads.json`: Malta Police Force, Civil Protection Department.

## Sources (feed `mt-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Public Procurement Regulations S.L. 601.03 (legislation.mt, Phase 0) | Contracting authorities: Armed Forces of Malta, Customs Department, Correctional Services Agency, Mater Dei Hospital, Environment and Resources Authority | `8f25d9c2` |
| Local Government Act Cap. 363 (legislation.mt, Phase 0) | Art. 37A "six regions"; Eleventh Schedule: Northern, Eastern, Western, Southern, Port and Gozo Region | `87d86266` |
| TED notice search API v3, buyer-country MLT | Names of the ministry, MTCA, Transport Malta, Malta International Airport plc, Mater Dei, AFM, ERA, Eastern Regional Council and 53 local councils | `9cebdae5-ca01-4306-b2e7-1a5b33ee0a18` (extract, pasted text at the API address) |

Register numbers: where the body's own TED notices give one (MTCA VAT MT30872609, ERA VAT MT23301923, MIA company C12663). Local councils write placeholders ("00001", "N/A") on TED, so none is recorded.

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `mt-national.json` | 8 | `04c9957e-7c10-4463-b434-474ed5400e97` | Ministry for Home Affairs and Security, Armed Forces of Malta, Malta Tax and Customs Administration, Correctional Services Agency, Mater Dei Hospital (ambulance), Environment and Resources Authority, Transport Malta, Malta International Airport plc |
| `mt-regional.json` | 6 | `664c95e1-32fb-4cfc-845b-955cc3bc1bc7` | The 6 Regional Councils |
| `mt-municipalities.json` | 53 | `36d46c90-1735-4209-8b13-2f7690c54cbb` | 53 local councils with TED notices under their own name |
| **Total** | **67** | | |

MT now has 69 accounts, none with a parent.

### Cuts and choices
- **Local councils: the 53 of 68 that are TED buyers.** The Cap. 363 Eleventh Schedule lists every locality by region, but its six-column table is flattened in the saved PDF text and cannot be read as a clean list; the other 15 are a gap.
- **Names:** English, as the bodies write themselves (Malta's laws and TED use English; the leads-first accounts do the same). Local councils keep TED's spelling without Maltese letters ("Birzebbuga Local Council"). Regional councils: the region's name from Cap. 363 plus "Regional Council", as TED writes "Eastern Regional Council".
- **Customs:** the current body is the Malta Tax and Customs Administration (TED, 2026); S.L. 601.03 still lists the former Customs Department.
- **AFM** typed as coast guard: it runs the maritime squadron and sea search and rescue (map §B).
- **Region:** blank (no register address used).
- **Not included:** `scripts/seed/universe/eu/mt-not-included.json` (4 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason: 18 local councils and 3 regional councils that matched each other on shared words (highest: Marsaskala / Marsaxlokk ~ Marsa 0.731; Western ~ Eastern Regional Council 0.724; the two Rabat and two Żebbuġ councils of Malta and Gozo 0.645–0.656).
- **Left for the owner:** nothing.

## Parent fixes
- None.

## Gaps (to do)
- 15 local councils without a TED notice (Valletta, Birgu, Isla, Kalkara, Tarxien, Żejtun, Safi, Mqabba, Ta' Xbiex, Iklin, Kerċem, Fontana, Għasri, Qala, Victoria and others): add from the Local Government Division's council list.
- Parents (Police, Civil Protection, Correctional Services → the ministry) once a page naming them is saved.
