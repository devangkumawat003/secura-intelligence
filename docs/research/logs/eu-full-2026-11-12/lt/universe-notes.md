# Lithuania (LT): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 82 accounts imported (every batch row decided), all parents linked at import, worklist written (82 ids, all new; the six leads-first accounts had no worklist). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 6 LT accounts from `lt-leads.json`: Vilniaus miesto savivaldybė, UAB "ID Vilnius", Policijos departamentas, VSAT, VST, PAGD.

## Sources (feed `lt-full-uni`, tier primary)
The Registrų centras open data (JAR) answers with a Cloudflare bot check and get.data.gov.lt with a block page, so (as for Romania) the legal names and codes come from TED.

| Page | What | Saved id |
| --- | --- | --- |
| TED notice search API v3, buyer-country LTU, words: policijos komisariatas, gelbėjimo valdyba, rinktinė, Muitinė, Kalėjimų, greitosios medicinos, uosto direkcija, oro uostai, miškų urėdija, Aplinkos apsaugos, saugomų teritorijų, Policijos departamentas, savivaldybės administracija, savivaldyb (all years and again from 1 Aug 2025), Sienos apsaugos, Priešgaisrinės apsaugos, Viešojo saugumo, Karo policija, Kriminalinės policijos (122 buyer names) | Buyer name as on notices, the 9-digit code, latest notice | `7234ce0f-9038-42e6-a771-261eb4812d3b` |
| Lietuvos policija home page, "Policijos įstaigos12" | The 12 police institutions: Lietuvos kriminalinės policijos biuras, Lietuvos policijos mokykla, 10 apskričių VPK | `febf69aa-368b-4222-b6a3-275aa8f6ccca` |

Register numbers: each TED row's notes give the code on its notices (e.g. Kauno miesto savivaldybės administracija 188764867).

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `lt-municipalities.json` | 59 | `830d43ee-c151-403d-a86c-59342a82f124` | 60 savivaldybių administracijos minus Vilnius city (existing) |
| `lt-national.json` | 5 | `d2327523-d6f1-45eb-8926-a4f5a5895e90` | Muitinės departamentas, Muitinės kriminalinė tarnyba (parent: the department), Lietuvos kalėjimų tarnyba, Greitosios medicinos pagalbos tarnyba, Lietuvos kariuomenės Karo policija |
| `lt-police.json` | 12 | `8c892574-3238-49f7-9a24-abff2acf39bf` | 10 apskričių vyriausieji policijos komisariatai, Lietuvos kriminalinės policijos biuras, Lietuvos policijos mokykla (parent: Policijos departamentas) |
| `lt-environment.json` | 3 | `86a9259d-df71-47b9-8f1d-7078a45c3218` | VĮ Valstybinių miškų urėdija, Aplinkos apsaugos departamentas, Valstybinė saugomų teritorijų tarnyba |
| `lt-ports-airports.json` | 3 | `bd9d21d9-d1d0-4aab-97d3-285640949e30` | AB Klaipėdos valstybinio jūrų uosto direkcija, AB Lietuvos oro uostai, SĮ Šiaulių oro uostas |
| **Total** | **82** | | |

LT now has 88 accounts, 14 with a parent.

### Cuts and choices
- **Municipalities: all 60.** Native name is the buyer on TED, the "… savivaldybės administracija" (the existing Vilnius account keeps its "Vilniaus miesto savivaldybė" form). 2026 notices still use the administracija names.
- **Police:** the 10 AVPK and two national institutions. Telšių AVPK is not on TED; its row cites the police home page ("Telšių apskr. VPK"), with the abbreviation written out in the form the other nine use.
- **Fire, border:** PAGD and VSAT buy centrally; county fire boards, municipal fire services and VSAT rinktinės (incl. the Pakrančių apsaugos rinktinė) not split.
- **Region:** blank everywhere (TED gives a town only).
- **Not included:** `scripts/seed/universe/eu/lt-not-included.json` (8 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (63 rows): 53 municipality administrations ~ each other (highest Alytus District ~ Alytus City 0.773, Ukmergė ~ Akmenė 0.75; Vilnius District ~ Vilnius City Municipality 0.457); 9 county commissariats ~ Alytus County Chief Police Commissariat 0.64–0.71; Lithuanian Police School ~ Lithuanian Prison Service 0.417.
- **Left for the owner:** nothing.

## Parent fixes
- None needed: all parents linked at import.

## Gaps (to do)
- Bendrasis pagalbos centras (112): not on TED, no page saved.
- Municipal fire services (savivaldybių priešgaisrinės tarnybos), about one per municipality, if the owner wants them.
- Lietuvos Respublikos vidaus reikalų ministerija not added (no TED name found); PD, VSAT, VST and PAGD stay without a parent.
