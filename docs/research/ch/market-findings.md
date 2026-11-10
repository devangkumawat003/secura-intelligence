# Switzerland: market and media (layer 4)

6 Nov 2026. This builds on country map blocks F, I and J. The new pages are in feed `ch-d-media` (Google News, free, in DE, FR and IT, then saved through the app's own path). Ids are saved pages; ⚠ = not confirmed. Names of people come from public pages only, with name and title, and are left for the owner to review.

## Docks: DJI, competitor or vendor not stated
| Who | What the page says | Class | Page |
| --- | --- | --- | --- |
| Swisscom Broadcast (Härkingen, SO) | "Drohnen-Station in Härkingen soll Einsatzkräfte unterstützen und Industrieareale schützen"; "Eine Tochtergesellschaft der Swisscom baut am Jurasüdfuss ein Netzwerk für automatisierte Drohnenflüge" (4 Aug 2026; paywall, lead only) | **Competitor** (Swisscom Broadcast) | `26434d1b` |
| Swisscom (national) | "Unbeachtet von der Öffentlichkeit hat die Swisscom 3000 automatisierte Flüge mit Drohnen durchgeführt"; the data protection officer says requests were missing (Tages-Anzeiger, 18 Aug 2024) | Competitor | `1bef74df`; also the FDPIC on the missing impact study (ICTjournal, FR) `3abb85a9` |
| Kantonspolizei Aargau | Field test of "eine gemeinsam mit ausländischen Sicherheitsbehörden entwickelte Starrflügeldrohne", "Vom niederländischen Hersteller eng begleitet", "Von einem Operator ferngelenkt", as part of the running procurement (police release, Jul 2026) | **Not DJI** (fixed-wing VTOL, Dutch maker not named ⚠). Dock not stated on this page | `39c11bf0`, `88180f7c` |
| An unnamed Kantonspolizei | DJI Dock 2 in operation (dealer, 2024) | DJI, weak | `f5325e4b` (Phase 0) |

**No Confirmed DJI dock in Switzerland.**

## DJI users (plain drones, no dock)
- **Kantonspolizei Thurgau:** a court decision names a drone "vom Typ «DJI Matric 300»" with a DJI camera, used against speeders (NZZ, 19 Apr 2025) `7a52c63a`. A DJI fleet user, so a natural DJI dock prospect.
- **Schutz & Rettung Zürich:** "DJI Matrice 210 V2" (2020) `20563b7f` (Phase 0).

## Police, fire, rescue and civil protection use (no dock)
- **Kantonspolizei Bern** "gilt in der Schweiz als Pionierin im Einsatz von Drohnen. Über 1000 Einsätze allein 2025". It plans "die Beschaffung von rund 60 Drohnen in den kommenden fünf Jahren", and "Langfristig wolle man mit einem einheitlichen Drohnensystem arbeiten" (Plattform J, 4 Nov 2025) `44b68aab`. Also 20 Minuten `13edb214`.
- **Kantonspolizei St. Gallen** measures speed with drones; criticised by the public and in the cantonal parliament `b6a0414f`, `e098b021`, `48555d67`.
- **Spreitenbach (AG) regional police** tested a drone against fleeing e-scooter riders (Oct 2026; paywall) `94d04b9d`.
- **Basel police** want to keep flying drones; the cantonal data protection officer holds back `c8f615c8`. The ordinance runs to 2029 (Phase 0 `df2fe377`).
- **Zürich fire service** extinguished an attic fire using a drone (Tages-Anzeiger, 23 Sep 2026) `85a20e52`.
- **Zivilschutz Glarus**: first drone deployment had positive results (canton, 2023) `2ea5fc7c`.
- **Rega drone** used in the Monte Gambarogno (TI) forest fires `45e66fe1`.
- **Empa "drone pompiere"** for high-risk work (RSI, 26 Jan 2026) `fe98c9a9`.

## Drone rules, privacy and parliament
- State flights: BAZL exemption; draft StLFV `6b555316`, `605081fb` (Phase 0).
- Geneva: one digital desk for drone permits, with the cantonal police and Skyguide (La Télé, 27 Apr 2026) `8e91e60f`; Phase 0 `849c0691`.
- Privacy: the FDPIC (PFPDT) on the Swisscom network `3abb85a9`, `1bef74df`. Basel's DPO `c8f615c8`.
- Parliament: St. Gallen cantonal MPs question the legal basis for police drones (Radio Central, 19 Oct 2026) `e098b021`. Federal and cantonal items are in Phase 0 (`e647fce8`, `ed9434bf`, `8f8d34ae`, `f7880094`).

## Events, training, research
- **Sicherheitsforum Drohnen, Thun (Oct 2026):** about 300 experts from army, research and industry; organised around the VBS Taskforce Drohnen `90fe4e0e`. This is the national drone security event to target. Named speakers ⚠ (none taken from the page yet).
- **Uri alpine drone test zones** (SRF, 15 Feb 2026) `43221319`.
- Training bodies (Schweizerisches Polizei-Institut) and job ads: ⚠ searched in Google News, no saved page. Job portals need a separate pass.

## Champion candidates (names and titles from public pages; for the owner)
| Name | Title | Body | Page |
| --- | --- | --- | --- |
| Patrik Fahrni | "Fachspezialist Drohnen bei der Kantonspolizei" | Kantonspolizei Bern | `44b68aab` |
| Christian Brenzikofer | "Polizeikommandant" | Kantonspolizei Bern | `44b68aab` |
| Philippe Müller | "Regierungsrat", Sicherheitsdirektor | Kanton Bern | `44b68aab` |

## Flags for the owner (sources we cannot fetch in full)
- Paywalled articles, with lead text only (Wayback copy is the fallback):
  - Solothurner Zeitung on the Härkingen station `26434d1b`
  - Badener Tagblatt on Spreitenbach `94d04b9d`
  - Tages-Anzeiger on the Swisscom network `1bef74df`
- simap tender documents for Kapo ZH "Drohnen" come only after a signed non-disclosure agreement `ba46a30f`. **Owner decision:** sign it, through a dealer partner or directly.
