# Belgium review pass, 4 Nov 2026 (summary)

Four reviewers worked the Belgian accounts' waiting AI suggestions through the app's own review code, signed in as the delegated test approver. They accepted only facts that are 100% correct, under the rules in `docs/research/review-prompt-be-champions.md`. Nothing was rejected or dismissed. Full lists: `report-part1.md` to `report-part4.md` in this folder.

Coverage at start: 121 pages never read by the AI. At the end: 102. The local AI proxy had stopped when Claude Code restarted. It was restarted, and those pages are being read now.

## Totals

| | Part 1 | Part 2 | Part 3 | Part 4 | All |
|---|---|---|---|---|---|
| Accounts | 26 | 26 | 26 | 25 | 103 |
| Facts waiting at start | 160 | 165 | 154 | 150 | 629 |
| Facts accepted | 20 | 11 | 25 | 25 | **81** |
| People accepted | 3 | 3 | 4 | 3 | **13** |
| Correct, but the app refused the accept | 1 (accepted on a second try) | 7 | 2 | 14 | 24 |

The 629 counts facts as the reviewers grouped them. The list of 871 waiting rows counts each field separately.

The most common reasons a fact was left:
- **Counter-drone work, not DFR:** about 100.
- **A plain drone filed as a dock:** about 100.
- **Stage words that don't fit:** about 90.
- **A person fact that didn't pass the people test:** about 50.
- **A different agency:** about 50.

## People accepted (13)

| Name | Agency | Role |
|---|---|---|
| Philip Pirard | PZ Limburg Regio Hoofdstad | korpschef |
| Dorien Baens | PZ Limburg Regio Hoofdstad | woordvoerder |
| Geert Verheyen | PZ CARMA | korpschef |
| Fabrice Curto | PZ Sint-Truiden/Gingelom/Nieuwerkerken | korpschef a.i. (Apr 2026) |
| Patrice De Mets | PZ Geraardsbergen/Lierde | korpschef (Jun 2026) |
| Karin Vanhooren | PZ Bredene/De Haan | korpschef (Mar 2025) |
| Jean-Yves Schul | PZ Gaume | chef de corps (pages from 2021; still listed as chef de corps in the council minutes of 15 Dec 2025) |
| Philippe Borza | PZ Aiseau-Presles/Châtelet/Farciennes | chef de corps |
| Marjorie Higuera Y Vidal | PZ Lesse et Lhomme | commissaire divisionnaire |
| Arnaud Capelle | PZ Lesse et Lhomme | commissaire |
| Eric Snoeck | Federal Police | commissaire général |
| Dirk Van de Sande | PZ Rivierenland | woordvoerder |
| Jonathan Jouret | Brandweer Vlaamse Ardennen | woordvoerder |

## Needs the owner

1. **Match the person first.** These people passed every test, but their names aren't linked to a person in the app:
   - Hans Merckx (drone team, Schelde-Leie)
   - Colonel Bert Swijsen (Zuid-West Limburg)
   - Nathalie Balcaen (MDK)
   - Kurt Ryon (KASTZE)
   - Christoph D'Haese (mayor, Aalst)
   - Guy D'Haeseleer (mayor, Ninove)
   - Theo Francken (Minister of Defence)
   - Jonathan Jouret (a quote)

   Link the names in Match review, then accept the facts.
2. **Correct dock or tender facts that the app refused** because a required field isn't in the words:
   - **Westhoek, Citymesh DIAB, Poperinge:** the page spells it "Citymesch".
   - **Elsene, 3 drone-in-a-box:** no vendor named.
   - **Westkust, drone-in-a-box on trial:** no vendor named.
   - **9 tender deadlines and amounts** (FPS Justice and Liège): no tender title.
   - **2 grant amounts:** no programme.
3. **Possible docks with no dock word in the text:**
   - CARMA: "tweede dronebox" (second drone box) on the Essers roof, and an automatic drone flying from the roof.
   - LRH: a charging station on a port roof.
   - HEMECO: Wanze sports hall.
   - Oost Vlaams-Brabant: "Plaatsing drones door CityMesh".
   - Sint-Truiden: a DJI Matrice 4TD.
4. **A strong buying signal left only because of who the buyer is:**
   - Antwerp: "First response drone-in-a-box oplossing voor Politiezone Antwerpen", €5,000,000, TED 111602-2026.
   - The notice's buyer is AG Digipolis Antwerpen, buying for the zone.
5. **People at a shared or different agency:**
   - Michael Panken and Bram Schoors: the drone team shared by Heist, Berlaar-Nijlen, BoDuKaP and Lier.
   - Jan Maertens: filed under Stad Blankenberge.
   - Pascal Neyman: filed under FPS Justice.
   - Björn Prasse: filed under Hulpverleningszone 1.
   - Nicolas Tuts: the Crisnée Civil Protection unit, filed under the national body.
6. **Possibly no longer in post** (pages too old):
   - Herman Peeters
   - Hans Hoskens
   - Christiaan De Ridder (undated page)
   - Stijn Samyn (2023)
   - Filip Rasschaert (2023)
   - Alain Mathot and Yves Hendrix (2016)
   - Christian Beaupère and Willy Demeyer (2021)
7. **Merger history:** Klein-Brabant pages from before 2023 sit under Rivierenland. Decide whether a predecessor zone's facts count.
8. **Duplicates:** 19 copies of one Lesse et Lhomme page, with different tracking links.

## Champion shortlist after the pass

`scripts/research/be-champions.mts`, before and after this pass:
- People with 3 or more separate drone stories: 1 before, 2 after.
- People with at least 1 record: 64 before, 65 after.
- Nobody yet passes every test. Only 4 people have a job confirmed in the last 12 months, and there are no LinkedIn URLs or work emails on file.
