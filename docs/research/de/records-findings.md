# Germany: layer 3 findings (official records)

**Status (6 Nov 2026, resumed):** the pending news batch was worked: saved on `de-p1-rec-docks` Paderborn (nw.de `0122fd83`; westfalen-blatt matched `81d7a4ab`), Feuerwehr Reutlingen pilot `e4aec2ed`, Taufkirchen town-hall drone (SZ) `fad6f39e`, DRK Aalen rescue drone `3f0f3cdd`; Euronews `0846f406`, presseportal Essen `780be537` and hamburg-business `aa8b1d78` were already saved. Still open: Kiel's own words, a "Dock" word for Gladbeck, Polizei Hamburg's own page, the Bonn award, Berlin URSA hardware, budget lines (gaps for the owner, below).

Feeds (all `research:de:`): `de-p1-rec-ted` (primary), `de-p1-rec-docks` (strong), `de-p1-rec-council` (primary), `de-p1-rec-budget` (primary, unused so far). Page ids: 8 characters in the text, full ids at the end. Nothing below is accepted; every fact is still a suggestion for review.

## Dock facts, sorted
### DJI (dock named with "DJI" in the words)
No new one this pass. Phase 0 still stands: Polizei Hamburg "Dock 3" trial `fed6f248`; Kiel "DJI Dock 2" (Droniq blog `37e4b323`, Euronews `0846f406`; Kiel's own words still not found ⚠).

### DJI drone at a roof station, dock model not in the words ⚠
- **Feuerwehr Gladbeck:** "dreimonatige Testphase für den Einsatz der automatisierten Drohne DJI Matrice 4TD"; "Das System ist auf dem Dach der Feuerwache stationiert und wird nach einer Freigabe durch einen Fernpiloten für autonome Flüge eingesetzt" `7ccd69a0` (ad-hoc-news). WAZ teaser `66c7c393` (paywall, 350 chars). The Matrice 4TD is the drone of the DJI Dock 3, but no saved page says "Dock" for Gladbeck, so by the review rules this is **not a dock fact yet**. Strongest new DJI lead candidate.

### Competitor or operator named, dock hardware not stated
| Account | What the words say | Operator / winner | Page |
| --- | --- | --- | --- |
| Berliner Feuerwehr | TED award: "automatisierte unbemanntes Flugsystem mit mindestens SAIL III Zertifizierung für einen BVLOS Betrieb über bewohntem Gebiet … aus stationären und mobilen Komponenten" (project URSA). Estimate 404,957; award value 624,665; contract 28 Sep 2026 | **Globe UAV GmbH** | `802165f2` (notice), `89290cbb` (award) |
| Feuerwehr München | "An zwei Drohnenstandorten, auf der Feuerwache 4 - Schwabing und der Feuerwache 5 - Ramersdorf, stehen die automatisierten Drohnen in Dockingstationen bereit"; six-month trial then "umfassende Auswertung" | Skyflow | `3fc2fbcb` (ru.muenchen.de), FAQ PDF `d646612a` ("Unternehmen Skyflow setzt den Drohnenbetrieb im Auftrag der Branddirektion technisch um") |
| Landkreis München (Kirchheim; Taufkirchen) | "Die neu in der Gemeinde Kirchheim stationierte Drohne startet … automatisiert aus dem Einsatzleitrechner"; Skyflow pilots watch | Skyflow | `7b3af95a`, `01b5a292`, `12a3664c` |
| Feuerwehr Wiesbaden | "auf dem Dach der Feuerwache Wiesbaden-Igstadt öffnen sich die beiden Dachhälften einer Drohnen-Dockingstation"; Skyflow: "Startbereit in unter 25 Sekunden aus der vollautonomen Dockingstation" | Skyflow | `d6c4d77f` (dpa, Wayback copy), `06b268b8` (city), `a6afa055` |
| Feuerwehr Essen | "Die Drohne der Firma Skyflow ist auf dem Dach der Haupt­feuerwache … stationiert"; three months from Sep 2026, Mon–Fri 8–17 h; "aus städtischen Haushaltsmitteln finanziert" | Skyflow | `4b75e03f` (essen.de), `780be537`, `de1fdece` |
| Kreis Paderborn (with Flughafen Paderborn/Lippstadt) | Demo: "Bei einem Einsatzbefehl öffnet sich die wetterfeste Station"; Droniq flew, Eviden ran the control desk; next steps planned only | Droniq (DJI integrator), Eviden | `c47c8ba5`; also `81d7a4ab` ("die Box öffnet", "auf dem Dach des Paderborner Kreishauses") |
| Polizeiinspektion Harburg (PD Lüneburg) | "Über die große Fläche im Landkreis Harburg werden mehrere Stationen mit Drohnen verteilt" (idea for the future); "Die Technik ist herstellerunabhängig" | DroneResponseNet research | `1d10e996` (Abendblatt), Phase 0 `23f40710` |

- Skyflow's own site: "Drohne und Dockingstation liefern und installieren wir"; "Drone-as-a-Service: ein monatlicher Festpreis" `4f9a4e91`. **No page names the dock maker** ⚠ (the key open fact, unchanged from Phase 0).
- Munich costs: project lead Schnepf "mittleren fünfstelligen Betrag" for two drones; Landkreis share "etwa 24 000 Euro" (Kreisbrandrat Harald Stoiber) `868fd2b9`. Funding: "städtischen Haushaltsmitteln und, wenn zukünftig verfügbar, aus Förderprogrammen des Freistaats Bayern" `d646612a`.

### Vendor not stated, plan or fundraising only (Intent, not Deployed)
- **Baden-Baden:** fire service plans an autonomous drone; the Stadtfeuerwehrverband raises "50.000 Euro" by donations `d60d23d2`; BNN teasers `975759c5`, `d7c5bf48` (paywall); Freundeskreis Lichtentaler Allee support `lichtentalerallee.de` (saved, id in the save log), Sandweier `f243b1aa…` (id truncated in the log ⚠).
- **Schwentinental (SH):** Beschlussvorlage 207/2026 (1 Oct 2026), "Dislozierung einer Einsatzdrohne bei der Freiwilligen Feuerwehr"; drone bought "aus Spenden und eigenen Mitteln"; costs to go into the budget. A plain drone, not a dock `a4a4447c`.
- **Bonn:** stationary drone ("fest im Stadtgebiet stationiert") `887a8282`; Phase 0 `1ea885ae` (Drohnenport, Innovationspartnerschaft). Maker not named ⚠.

## Tender and framework records (TED, saved through `ted-save.mts`, COUNTRY=de)
New this pass (Phase 0 already had most police notices):
- Berliner Feuerwehr URSA: `802165f2`, `89290cbb` (above).
- Landkreis Spree-Neiße: "Erarbeitung eines genehmigungsfähigen Betriebs- und Betreiberkonzeptes" for BVLOS drone flights (2024) `d0d22579`, `38cfbf90`; drone search for wild boar (ASP) `c73ec48c`, `4312bf89`. Environment/veterinary use, not DFR.
- Ostalbkreis aerial services, BVLOS in the text (2023) `bd17fe74`, `aa50352d` ⚠ purpose not read.
- ELEVATE-Reallabor (nexus Institut): "Drohnen-Operations", Drohnenport in the text; logistics, not public safety `29dcaeef`, `edb54319`.
- Fire/disaster vehicles with a drone lot: Kreis Stormarn `32205273`, `bd27ebaa`; Landkreis Neustadt a.d. Waldnaab ELW `ad87013f`, `a1031a74`; Greiz `bb1de105`; Saerbeck `8ce05c05`.
- Police: PI Zentrale Dienste Sachsen-Anhalt (2023) `8467b154`; Thüringer Polizei special vehicle (2023) `68dc1a3e`; PTLS Pol BW 2023 `2a1130a0`; GZD customs 2023 `21baccaa`; BeschA UAV 2023 `351c671f`; Brandenburg fire school LSTE 2023 `a9588c0b`.
- Other: Stadt Konstanz UAV `25c51099`; Werra-Meißner `7d8006ee`; MLR BW Kormoran drones (environment) `12ce291b`.
- **No TED notice in Germany has the words Drohnenstation, Drohnen-Dock, Dockingstation + Drohne, "Drone in a Box" or DJI Dock** (TED full-text search, 2023 to 6 Nov 2026). Dock buying runs below threshold or as a service.

## Council and city records
- Munich RIS Sitzungsvorlage 20-26 / V 19015 saved but came back as "noise" (0 suggestions) `e3f0470a` ⚠ read it by hand. Munich procurement platform page `9bda0cc4` (306 chars, no award text).
- Bremerhaven RIS agenda item: error page only `d45b70b5`.
- Eurasburg council backs a drone for its fire service `0c4ee10f`.
- Baden-Baden Gefahrenabwehrzentrum page `f82e15d3` (noise).

## Flight permits
None public (as Phase 0). The Berlin notice asks for "SAIL III" (SORA) for BVLOS over populated areas `802165f2`.

## Could not be fetched
- Paywalled bodies: BNN Baden-Baden (2 articles), Halterner Zeitung `e6f2f677`, WAZ Gladbeck `66c7c393` (teasers only; Wayback had no full copy).
- zeit.de dpa pieces: HTTP 403, no Wayback (Sachsen police 2024; Frankfurt fire 2025).
- globe-uav.de: the address did not resolve.

## Full page ids
```
802165f2-4c98-494a-899f-78eaac55699e 89290cbb-9240-47ce-98b3-d0aeaf3fde5e 29dcaeef-a280-439b-83e6-c0bfcb4bce01
edb54319-f224-4783-adc8-2e5bbe972b32 d0d22579-0c0a-4b28-bf33-3f2ea9002a17 38cfbf90-d6a4-4234-901a-0d87d8ff8935
c73ec48c-98ce-4ea0-a588-e3ac6c986b78 4312bf89-e973-437f-9211-443f5d28480a bd17fe74-5955-406b-842a-c3dd449ef027
aa50352d-6848-42c0-b05c-401e9d222946 a2d7bd72-51ce-475e-a5c7-ec6dc4ac8722 32205273-2a9d-4669-b0dd-6934047fd5be
bd27ebaa-94e5-49d9-b08d-501a23026c30 ad87013f-41bd-433e-b4fe-c306f88ccd9c a1031a74-104b-4a63-adca-f4ecf28e995e
bb1de105-3e4a-423b-9bea-5b56a243e4db 2a1130a0-39c6-4a34-9462-b2c62036d6fa 8467b154-dba3-45f2-aa16-99523f99f7ba
351c671f-fd2f-4c96-a30b-795c1fefab0c 21baccaa-6e36-40ab-9591-1a23e2b85073 8ce05c05-075b-4e14-9c03-a019fcc43be5
a9588c0b-2e5f-4fe9-9f36-a7d284e1bc11 68dc1a3e-c978-4689-8e7e-da0e0e142a3b 25c51099-09a2-4110-8271-f1ffcb96f602
7d8006ee-81df-4191-af60-72a08273a76d 12ce291b-f02c-423c-bd00-5413442b7128
7ccd69a0-d477-47a1-aee1-31e5de53669c 66c7c393-6f86-4fa0-b11a-e4cf0e419c32 81d7a4ab-d562-4af3-aea0-91e45bd82c4e
003b70f8-401a-481b-a782-4736c66c2665 d6c4d77f-dcc0-46bd-b094-80b7eb59ead9 a6afa055-9271-458c-b13b-acffe4035642
de1fdece-12b9-4b5f-81b0-bc05db49ee9a 975759c5-30ab-410f-85ec-9cf1f9b137b8 d7c5bf48-2011-44bb-bf0a-a72204d98c59
01b5a292-350e-4ac6-80ba-d0e5bdd9d31e fc0a58e8-5e19-4971-87a0-34823ca1b50c d08df91c-4e57-41ef-a0fe-bcd024585407
868fd2b9-23bc-4a62-8012-15a856601600 12a3664c-f5e5-499a-b9cc-2f91e275075d 13fff1a6-ea35-4433-bebd-bac75cac74a2
887a8282-a66c-4762-b64d-731ea0f1b02f 52546358-92db-44e2-ad57-e4bfbe324c5c
e3f0470a-71fa-4608-9245-151b39309cda 3fc2fbcb-0c96-4e55-85a8-c02f6b04cf87 7b3af95a-6806-475c-8e52-1bd912c559d3
9bda0cc4-41be-4114-b38e-e72fddc3bbe9 0c4ee10f-7b79-41ee-a67b-d997ce65e725 06b268b8-eb6b-4e24-8505-220ffbd880f1
4b75e03f-d980-4efb-a3d0-0e5b8a20d8b2 d45b70b5-32e7-46b9-b56c-ebabf58e1092 d60d23d2-d5f1-414d-8aeb-5dc4ee583450
f82e15d3-4350-4ba7-8815-794e51ca1239 a4a4447c-74b7-41d5-a946-4129e22bb17e d646612a-3e64-45fc-9bbc-5e90616f9146
c47c8ba5-0253-436a-9017-188490170c3f 1d10e996-ee55-4aff-8a1d-a656cb751b5c 4f9a4e91-8737-430a-9061-57460e9c513b
780be537-77c9-4c73-a… (truncated in the save log ⚠) f243b1aa-d165-45aa-913b-d7b817e75b… (truncated ⚠)
```
