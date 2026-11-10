# Belgium report fact-check, 3 Nov 2026

Two outside reviews (ChatGPT deep research, Gemini deep research) checked the Belgium report. Every point was tested against our own sources and the web. The report artifact already applies these as report-level corrections (`build.py`, "Fact-check corrections"). The database still needs them, through the app's own actions.

## Database fixes to apply

1. **Police zone Brasschaat (5352):** the dock is a 3-month trial ("proefproject van 3 maanden", politie.be/5352, Sep 2024) with no follow-up. Mark it as an ended pilot.
2. **Brandweerzone Oost-Limburg:** Genk did not continue the Citymesh trial (Dominic Knapen, VRT 18 Feb 2026: "waarom we het project niet hebben voortgezet"). It is the same Genk roof as PZ CARMA's Citymesh Safety Drone (hbvl). Mark it ended, and don't count the roof twice.
3. **Missing dock claims:**
   - Hulpverleningszone Westhoek: Poperinge college, 13 Oct 2025 (lokaalbeslist d567122e…), approved a Citymesh DIAB on the fire station roof at Doornstraat 45. Poperinge.be names Ieper as the first base.
   - Hulpverleningszone Oost Vlaams-Brabant: zone council, "Plaatsing drones door CityMesh: Goedkeuring" (placement of Citymesh drones approved).
   - Zone de secours HEMECO: Wanze approved a drone at the sports hall (Sudinfo, 4 Jun 2025). Planned.
   - Lead, pending review: PZ Limburg Regio Hoofdstad, "Hier in de haven staat er al eentje op het dak" (there's already one on a roof here in the port; hbvl).
4. **Dock site counts:**
   - Fluvia: 5 (Menen, Kuurne, Waregem, Sint-Eloois-Winkel, Moen; brandweerfluvia.be/nieuws/drones).
   - Midwest: 4 (Koolskamp, Tielt, Roeselare, Ingelmunster).
5. **Hilfeleistungszone der DG:** keep its dock as Likely ("fest installierte Drohne auf dem Dach der Feuerwache in Eupen", a permanently installed drone on the fire station roof in Eupen; brf 1952206). Gemini's "mistranslation" claim is wrong.
6. **Waivers:** the 63 register records are about 50 distinct decisions. A college and a council often record the same decision, and some pages were saved twice (Gent: 15 rows, 4 decisions). Dedupe by municipality plus dossier number.
7. **Tenders:**
   - Antwerp 111602-2026 (deadline 19 Mar 2026) and Brussels 380788-2026 (deadline 6 Jul 2026) have no `deadline_at` stored. Both are closed, with no award yet.
   - Port of Antwerp-Bruges 189101-2026: €3M is the ceiling, not the estimate. The tender was relaunched as 426265-2026.
8. **Events:**
   - World Police Summit 2025 (13–15 May 2025) and Milipol Qatar 2026 (20–22 Oct 2026) took place. Their status should be held, not expected.
   - The "x Benelux" series is NGx Benelux '26 (4 May 2026, DronePort Sint-Truiden).
   - NestGen '26 was online, 29–30 Sep 2026.
9. **Save as sources:**
   - Police watchdog (COC) report DIO25002, https://www.controleorgaan.be/files/DIO25002_N_Public.pdf. Using civilian Citymesh pilots on PolBru police flights was ruled illegal. The flights stopped, and the zone is training its own pilots.
   - vlaanderen.be procurement guide (Draaiboek drempelbedragen).

## Kept after checking
- **175 police zones:** there were 176 on 1 Jan 2026. Regio West-Limburg merged two zones on 1 Jul 2026. ChatGPT's 178 is out of date.
- **Fire:** 34 rescue zones plus the Brussels Fire Brigade. One Chamber document counts Brussels among the 34, so check the official list.
- **Westkust:** the dock brand is unconfirmed. FlytBase's blog names neither the software nor the dock.

## Notes corrected in this folder
- `buying-tracks.md`: the negotiated procedure without publication applies under €140,000, not €216,000.
- `buying-process.md`: added the €140,000 row and the status of bill 56-1785.
