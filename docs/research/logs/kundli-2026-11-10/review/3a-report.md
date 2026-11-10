# Review batch 3a (10 Nov 2026): Rijkswaterstaat, Breda, Noord-Holland; new facts on the first nine

Done through the app's own actions as the delegated test approver. Nothing rejected, dismissed or blocked; no accounts created. Files: 3a-map-nl.json / 3a-link-nl.log, 3a-map-is.json / 3a-link-is.log, 3a-dump.txt, 3a-dump-first9.txt (vs 3a-earlier.txt = dump-batch1 + dump-batch2), 3a-accept*.tsv / .log.

**Totals:** 8 names linked (15 mentions), 57 facts accepted, 1 person added.

## Names
| Country | Linked | Left |
|---|---|---|
| NL | Breda, GEMEENTE BREDA, Bredata (unit, "part of the municipality of Breda") → Breda; Noord-Holland (1 mention, trial partner) → Province; Kustwacht → Netherlands Coastguard; NIPV (Nederlands Instituut Publieke Veiligheid) → NIPV; Waterschap Drents Overijsselse Delta → its water board (alias) | 39: no account (NDW in 4 spellings, NVWA, ILT, Ministerie IenW, ProRail, Dutch Drone Delta, Antea, Trigion, Avy, CHC, PWN, Omgevingsdiensten…); generic (douane, brandweer, Brandweer Nederland, Brandweer \| NIPV, alarmopvolging); unclear region (Zuid-Holland, Overijssel); sentences |
| IS | "erindi frá Lögreglustjóranum á Norðurlandi eystra…" → NE Iceland Police | 2 (Met Office, no account) |
| IT, GB, CZ, NO, DE | none | no account (Calabria Verde, Network Rail, HPA ×4 spellings, Sächsische Schweiz NP admin, DfT, Innovate UK…), separate body (BTP Authority), generic (Protezione Civile, Polizei, Feuerwehren, 110-sentralen), C-UAS sentence (Hamburg) |

## Facts accepted
- **Rijkswaterstaat (26):** dock DJI Dock 3 + Matrice 4 TD near Den Helder ("toestel van Rijkswaterstaat", 20fa0442); dock DJI Dock 2 at Kooy Sluis (fca26628); dock site Kooysluis, vendor Unknown (c9c32fef, "drone box"); deployed ×6 (4a333753, f9ebf9e7, 99b06172, b09da0fe, 159e4206, 1636d076); pilot ×10; intent ×5; Ariea Vermeulen ×2 (Drone2Go 51ca81df; "Trekker" 75a87f04).
- **Breda (14):** dock box on a Hazeldonk roof, vendor Unknown (ed320404); ended ×2 ("December 2024 zijn de lopende pilots afgerond" 72301c90, dated; "De test … is nu afgelopen" 7c409462); pilot ×8; wethouder Carla Kranenborg-van Eerd ×3 (added; b25feed3, ed320404 quote, 2df1f104).
- **Noord-Holland (15):** pilot ×13 (start 8 Jul 2025 dated, 658a1df6 / be0fb286), intent ×2. No dock fact: every page says Rijkswaterstaat runs the box.
- **BTP (2, new pages):** DJI Dock 3 + procurement ("BTP has procured the very latest DJI Dock 3", FOAK PDF ec215c1e).

## Facts left
Rule 7 (second reader wrong / not_supported): 25. Rule 5 (hand-held DJI drones, "op afstand bestuurde drones", no dock words; province dock facts belong to RWS): 12. Rule 3 (deployed during a trial, AirHub software, "base of a team"): 8. Rule 4 (end dates, publication dates, heading years, standalone dates): ~12 date rows. Rule 6 (Smart Patrol not a grant, Focus Smart Mobility amounts, N241 road tender, tenderned with no buyer): 5. Rule 8 (role is only "Rijkswaterstaat"/"van Rijkswaterstaat", value = name, three people in one fact): 4. Rule 1/10 (not drone-specific, SAMLab, Kustwacht/NIPV list sentences): 8. Duplicate f9e128de skipped. Hamburg Tätigkeitsbericht camera facts: second reader wrong.

## For the owner
1. RWS now has two DJI dock models accepted from two pages (Dock 2 Dutch Drone Delta fca26628, Dock 3 Dronebotics 20fa0442 for the follow-up trial to May 2027) plus a vendor-Unknown Kooysluis box (c9c32fef); the claim shows the conflict as evidence.
2. RWS stage: pending "deployed" on c3b9bcdc and fca26628 (dock trial) left as overstated; the Kundli's wrong suggestions (88cb3d06, f28de2ff, 60168207, a1fddf77) all left.
3. Breda: "Ended" now accepted (Dec 2024); deployed suggestions (72301c90, b25feed3, 2df1f104, b7264592) left. Hans Nouwens / Niels Klink (7c409462) are in one fact with Carla: left.
4. Standalone date 2025-07 on RWS (b2d9fbbc, page 20fa0442) refused: "This date has no fact to go with yet."
5. Noord-Holland: Sjoerd van Houten (3ae68fc7) left (second reader; N241 road, no drone link). Kundli people not proposed: Jeroen Olthof, Daan Rus, Huib Kling (RWS, f3dea2a1).
6. Possibly missing accounts: NDW (Nationaal Dataportaal Wegverkeer), NVWA (runs drone-in-a-box for nature monitoring per fca26628), ILT, Directoraat-generaal Douane spelled "douane" (left as a generic word; 9 mentions), Hamburg Port Authority, Network Rail.
