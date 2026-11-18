# NL sweep notes (12 Nov 2026)

**Where I stopped:** done (12 Nov 2026). Part 1 and Part 2 complete; Google News 435/436 (Vlieland timed out after 10 results, not re-run). Nothing left to resume.

Worklist: 436 accounts (police 9, fire 8, crisis 1, SAR 1, ports 3, airports 6, EMS 20, prisons 31, environment 19, defence 1, provinces 11, municipalities 326).

## Part 1: official records (feed nl-full-rec)
Words used everywhere (§H plus dock aliases and dock-only aircraft): dronebox, droneboxen, drone-in-a-box, dockingstation, docking station, drone dock, dronedock, dronestation, dronehangar, DJI Dock, Matrice 3TD/4TD, BVLOS, noodhulpdrone, autonome drone, automatische drone, first responder, droneteam, drone(s), onbemande luchtvaartuigen, UAS.

| §G row | What I searched | Outcome |
| --- | --- | --- |
| 3 TenderNed | Public API `/papi/tenderned-rs-tns/v2/publicaties?search=` for every word above (dronebox, droneboxen, dronedock, dronehangar, RPAS: 0 hits; "DJI Dock" hits are all the prison service DJI; Matrice 4TD/3TD hits are false matches). 181 drone notices listed, already-saved ones skipped | **found**: saved as PDFs `3c7ba6fa` (DJI prison service UAS award 2026), `b249329b` (UAS notice 2025), `1e5c2679` (Rijnland drones detect water plant), `45d78fa5` (Noorderzijlvest GIS + drones), `cdf70aaa` (Port of Rotterdam DronePort award), `90c92ec1` (RWS MOL 2030), ILT Onbemande Luchtvaart 2024-2028 award, `83d54582` (NVWA trailer for two drone-in-the-box systems). **No dock or DFR tender** by a public-safety body |
| 3 TED | TED search API, buyer NLD, FT~ drone/drones/BVLOS/Matrice/onbemande, dock+drone, docking+drone (0) | **found**: `cd09d8e7` (VR Zuid-Holland Zuid ROV market consultation, underwater), `2a35e816` (Westland inspection services, drones), `addeffc8` (Rijn en IJssel framework), `87ef0a12`/`da4a8423` (DJI UAS, known), `93985b53`, `0fb4df0c` (police RPAS 2020/2022). No dock notice |
| 2 Council papers (openraadsinformatie) | API api.openraadsinformatie.nl timed out (75 s, three tries) | **blocked** (API down today); covered partly by Firecrawl searches on council hosts (notubiz, ibabs: 0 results) |
| 2/6 Gemeenteblad, Staatscourant, Waterschapsblad, Provinciaal blad (SRU repository.overheid.nl) | full text: every dock word since 2023; titles: drone, drones, dronebox, droneteam, drone-inzet since 2023 | **found**: **Hellendoorn dronebox permit**, Anders Celsiusstraat 13, Nijverdal: application 5 Dec 2025 `3743d2d3`, granted 3 Mar 2026 `e2c664bd` (applicant and maker not named); West Betuwe drone policy `b312b2b4`; Hunze en Aa's drone procedure/protocol `d1e8bace`, `8b83fddd`; Meppel docking station (known). DJI Dock, Matrice, dronedock, dronestation, dronehangar: 0 |
| 8 Parliament (officielebekendmakingen Kamerstukken) | SRU titles drone(s) since 2025; full text "automatische drone", BVLOS | **found**: answer on police drone use, 9 Nov 2026 `fedbf53e` (PDF), questions `09bfd565`; police budget 2024-2028 "proeftuin voor de automatische drone" `4b56b4e5`; police annual report 2024 (BVLOS permission) `c4644b27` |
| 2 Council papers via web (notubiz, ibabs, raadsinformatie) | Firecrawl "dronebox gemeenteraad raadsvoorstel", site:notubiz.nl / site:ibabs.eu with dock words | nothing new (0 results on site: queries; generic raadsvoorstel pages only) |
| 3 Complaints (Commissie van Aanbestedingsexperts, rechtspraak) | covered by TenderNed/TED: no dock tender exists, so no complaint to find | not applicable |
| 4 Budgets (safety-region budgets, rijksfinancien) | Firecrawl "veiligheidsregio begroting 2026 dronebox", "… 2027 drone automatische"; downloaded and grepped VRBZO 2026/2027, VRZHZ 2026 (VRHM and VRZHZ 2027 returned HTML) | nothing new: VRBZO 2026 only "Denk hierbij aan blusrobots en drones" (not saved); police budget/annual report (row 8) saved |
| 5 Grants (Interreg DE-NL, ISF) | Firecrawl "Interreg drone brandweer Nederland", "subsidie dronebox gemeente" | **found**: Interreg "Innovatieve drone-toepassingen voor brandweer en hulpdiensten" `3479f3db`; Emergency Drone test at Twente Airport `350a8160` (no dock words) |
| 6 Permits (ILT, Staatscourant) | SRU (above); Firecrawl "ILT ontheffing BVLOS politie brandweer 2025" | **found**: ILT state-aircraft exemptions page `da3b416a`; "ILT geeft toestemming aan politie om automatische drone te testen" `ec4d6f86`; stcrt-2025-26171 **blocked** (HTTP 504, no Wayback copy) |
| 7 Privacy (AP) | no dock trace expected | not applicable |
| 9 Training (NIPV) | Firecrawl "dronebox brandweer veiligheidsregio" | **found**: Smart Patrol 2 Aug 2024 `31121c20`: NIPV tests "twee automatische drones … vertrekken zelfstandig vanuit een dronebox" (Veluwe/Otterlo and Schoorl); Brandweer Twente automatische drone `54644870`, Drone Argus `34fe6667` |
| 10 Events (VNG) | covered in Phase 0/1; "droneboxen gemeente" returned VNG whitepaper (not saved) | nothing new |
| 11 News | Google News per account (Part 2); Dronewatch tag pages dronebox / DJI Dock 2 / DJI Dock 3 saved `f2d006cd`, `5f40d59a` | no new NL public-body dock beyond Breda, Veenendaal, Flevoland (private) |
| 12 Dealers | "DJI Dock" + gemeente/brandweer/politie, "Matrice 4TD/3TD Nederland" | shops only (Geocentrum, DroneLand, Drone Class, EmdelinTech); no public-body customer named; "nationaaldroneteam" CP with DJI Dock 3 is on Facebook (not collected) |
| 13 Competitors | "Dronebotics veiligheidsregio dronebox 2026" | known Veenendaal pages only |
| 14 Job ads | "vacature dronepiloot politie", "vacature drone coördinator veiligheidsregio" | nothing (job portals, Defence sailor post) |
| 16 RWS programmes | TenderNed RWS MOL 2030 `90c92ec1` | found (no dock words) |

## Part 2: per account
- **Google News** (feed nl-full-gn, `gnews.mts`): 436 accounts in three runs (`gnews-1.log` all 503, `gnews-2.log` 180 accounts until a 503 streak at Maassluis, `gnews-3.log` the remaining 256). 435 searched cleanly, Vlieland timed out. **212 new pages** saved.
- **Web search** (feed nl-full-web, Firecrawl, one search per account, `"<native name>" (drone OR drones OR dronebox OR dock)`; for municipalities `… OR droneteam` and one save at most): **436 of 436 accounts searched**, 13 with 0 results, **265 pages saved** (log `web-1.tsv`, save output `web-1.log`). Firecrawl answered 429 (plan per-minute limit, shared) often; the loop waited and retried, no account skipped.
- Failures: none left. Some saves were noise (address and "dock" homonyms such as "laaddock" and "Business Docks"); the municipality filter was tightened after account 255.

## Dock and drone accounts found
**No new DJI dock at a public body in the Netherlands.** Known DJI Dock 2 sites stay as in Phase 1 (Breda `55ec3582`, Rijkswaterstaat Kooysluis `c3b9bcdc`, both trade press).
- **Dock, maker not named — Gemeente Hellendoorn (Nijverdal):** permit "Het plaatsen van een platform met trappenhuis t.b.v. een dronebox", Anders Celsiusstraat 13, Nijverdal (a platform with stairwell for a drone box), application received 5 Dec 2025 `3743d2d3`, "De vergunning is verleend" 3 Mar 2026 `e2c664bd`. No applicant named; Nijverdal is the police noodhulpdrone town (Avy, Phase 1 `2bc5f867`).
- **Competitor dock (Avy) — VGGM, VNOG, NIPV (Veluwe wildfire test):** "een automatische drone … vliegt vanaf brandweerkazerne Otterlo" `2b562a10`; "De drones … ontwikkeld door de Nederlandse vliegtuigbouwer Avy" `12591d4f`; "De autonome drones vertrekken zelfstandig vanuit een dronebox … De tweede dronebox staat in de duinen bij Schoorl" `31121c20` (2024).
- **DFR trial — Politie (national):** "proeftuin voor de automatische drone. Deze drone kan zelfstandig naar een opgegeven locatie vliegen" `4b56b4e5`; "toestemming om buiten zichtafstand van de piloot te mogen vliegen" `c4644b27`; answer to Kamer questions on police drone use, 9 Nov 2026 `fedbf53e` (plain drones: traffic, forensics, public order).
- **Drone-in-the-box, no account — NVWA:** market consultation for a trailer "t.b.v. … twee drone-in-the-box systemen" (2025) `83d54582`.
- **Drone units (plain drones):** VR Zeeland, "drie drones gekocht en zes boa's opgeleid" `df4d0e89`; prison service DV&O "eigen droneteam" `3c7ba6fa`; municipal drone use for oversight (toezicht) seen at Alkmaar, Landgraaf, Gulpen-Wittem, Texel, Achtkarspelen, Vlaardingen, Rijswijk, Hilversum, Gouda (Google News and web logs), with no dock words.
- **Drone tenders:** Rijnland "Drones detecteren Waternavel" `1e5c2679`; VR Zuid-Holland Zuid underwater ROV consultation `cd09d8e7`; Westland inspection services awarded to H20-Drones `2a35e816`; Port of Rotterdam DronePort `cdf70aaa`; RWS MOL 2030 `90c92ec1`.
- **Private docks (not accounts):** SBB Flevoland with Trigion, "drones worden permanent op vaste locaties geplaatst" in Dronten, Lelystad, Urk and Noordoostpolder `7ad4af7b` (DJI Matrice 4TD per Phase 0 `c393dc14`).

## Bodies with no account
- NVWA (Nederlandse Voedsel- en Warenautoriteit): two drone-in-the-box systems `83d54582`.
- ILT (Inspectie Leefomgeving en Transport): tender "Onbemande Luchtvaart ILT 2024-2028" (saved in nl-full-rec, AGO 346937).
- Stichting het Veluws Bosbrandweer Comité (VBC): commissioned the Avy wildfire drone test `12591d4f`.
- SBB Flevoland (private security foundation): fixed drone locations with Trigion `7ad4af7b`.

## Firecrawl count
- Web searches: 485 (about 30 in Part 1 on nl-full-rec, 455 in Part 2 on nl-full-web, retries after 429 not counted).
- Saves: 265 web saves plus about 25 Part 1 saves, each through our own fetch first, Firecrawl only as fallback (count not split by the tool).
- Free paths used in Part 1: TenderNed API, TED API, overheid.nl SRU, repository PDFs.
