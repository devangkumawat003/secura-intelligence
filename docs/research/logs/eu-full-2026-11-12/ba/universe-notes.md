# Bosnia and Herzegovina (BA): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done for this pass. 159 accounts imported (every batch row decided), parents linked at import plus 2 set afterwards, worklist written (161 ids: 159 new + FMUP and Ministarstvo sigurnosti, already listed). Cantonal MUPs, cantonal civil protection, RS police units, airports, forestry and parks are gaps (see below). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 7 BA accounts from `ba-leads.json`: Ministarstvo sigurnosti BiH, Granična policija BiH, MUP RS, FMUP, MUP Tuzlanskog kantona, MUP Zeničko-dobojskog kantona, FUCZ.

## Levels kept apart (map §A2)
- **State:** SIPA and the Direkcija za koordinaciju policijskih tijela (parent Ministarstvo sigurnosti BiH).
- **Entity FBiH:** Uprava policije FMUP-a (parent FMUP). **Entity RS:** Republička uprava civilne zaštite RS.
- **Cantons (FBiH only):** the 10 cantons; FBiH municipalities sit under their canton.
- **Brčko:** Brčko distrikt BiH (regional), with its Odjel za javnu sigurnost as child.
- **RS local:** 12 gradovi and 52 opštine, no parent (RS has no cantons).

## Sources (feed `ba-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| Federalni zavod za statistiku, "Šifarnik JLS i naseljenih mjesta u FBiH, stanje 31.12.2025." (xlsx) | 79 FBiH JLS with matični broj and canton | `a99e8e44-cb9c-47ee-b60e-5097958c6dc0` (extract, pasted text at the file address) |
| Republički zavod za statistiku RS, "Градови и општине Републике Српске, 2025" (PDF) | "52 општине и дванаест (12) градова", each named | `32d612ed-1b2b-48d0-99b4-5d8ef49f607d` |
| Vlada FBiH "Korisni linkovi" | The 10 cantons with their government sites; "Uprava policije FMUP-a" | `a4ae9db3-3546-41e4-ab84-77ccf1b6289b` |
| Ministarstvo sigurnosti BiH "O ministarstvu" (Phase 0) | SIPA, Direkcija za koordinaciju policijskih tijela | `b6d99bd3` |
| Ministarstvo sigurnosti BiH, protection and rescue page (Phase 0) | RUCZ RS, Odjel za javnu sigurnost Brčko Distrikta | `1f381890` |

Register numbers: the FZS matični broj JLS for every FBiH municipality. RS municipalities and the other rows have none on a saved page.

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `ba-regional.json` | 11 | `64b46b0a-84fa-47e6-960c-330c0bf8b2de` | 10 cantons + Brčko distrikt BiH |
| `ba-national.json` | 5 | `a1bd7619-8fc5-46d5-8927-7abc2783d3b3` | SIPA, Direkcija za koordinaciju policijskih tijela BiH, Uprava policije FMUP-a, RUCZ RS, Odjel za javnu sigurnost Brčko distrikta |
| `ba-municipalities.json` | 143 | `a061a600-1b19-436b-9d63-43313ce0036f` | 79 FBiH (parent: canton) + 12 RS gradovi + 52 RS opštine |
| **Total** | **159** | | |

BA now has 166 accounts, 86 with a parent.

### Cuts and choices
- **Municipalities: all 143 JLS, no cut** (map §A2: towns and municipalities have their own budget and buy).
- **Native names:** FBiH "Grad X" / "Općina X" from the FZS capitals, case fixed ("Općina Gornji Vakuf-Uskoplje"); RS "Grad X" / "Opština X" in Latin script, as the existing RS accounts (Cyrillic is equally official). Cantons as the FBiH government writes them. Uprava policije FMUP-a as written on the FBiH links page.
- **English names:** five places exist in both entities (Foča, Pale, Trnovo, Kupres; also Petrovac / Bosanski Petrovac differ). Duplicates carry "(FBiH)" or "(Republika Srpska)".
- **Region:** blank (no register address read).
- **Not included:** `scripts/seed/universe/eu/ba-not-included.json` (7 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (56 rows): municipalities ~ each other (highest Čelinac ~ Čelić 0.769, Pale (RS) ~ Kupres (RS) 0.744, Petrovac ~ Bosanski Petrovac 0.735); cantons ~ each other 0.50; state/entity bodies ~ existing ministries up to 0.558.
- **Left for the owner:** nothing.

## Parent fixes
| Account | Parent | Source |
| --- | --- | --- |
| Ministarstvo unutrašnjih poslova Tuzlanskog kantona | Tuzlanski kanton | Cantonal ministry; FBiH constitution art. III.4 a (cantons set up their police), page c843eca1 |
| Ministarstvo unutrašnjih poslova Zeničko-dobojskog kantona | Zeničko-dobojski kanton | same |

## Gaps (to do)
- 8 cantonal MUPs and 10 cantonal civil protection administrations: save each body's own page for the full native name (Croatian-language cantons use "Ministarstvo unutarnjih poslova" and "Županija").
- MUP RS police administrations (mup.vladars.rs timed out), Policija Brčko distrikta.
- Grad Sarajevo, UIO (customs), MO BiH, airports, forestry companies, national parks, EMS, fire units, GSS BiH.
- e-Nabavke (ejn.gov.ba) did not answer from here; its buyer list would cover most gaps.
