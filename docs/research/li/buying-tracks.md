# Liechtenstein: every way an agency can get a drone or dock, and how to track each

Liechtenstein · 6 Nov 2026 · Companion to `buying-process.md`, with the same route numbers. Research sources are the feeds `research:li:<slug>`. Ids are saved pages. ⚠ = not yet checked.

## Buying routes
| # | Route | Typical case | Paper trail | Where published | Research source |
| --- | --- | --- | --- | --- | --- |
| 1 | Direktvergabe ≤ CHF 100 000 (ÖAWV Art. 26) `16577c4e` | One drone, or likely one dock ⚠, for a Gemeinde brigade or the Landespolizei | Budget line (Voranschlag), Gemeinderat minutes, invoice | Gemeinde sites (minutes ⚠ not mapped); Landesvoranschlag ⚠ | `li-rec`, `li-gnews` |
| 2 | Negotiated procedure < CHF 132 849, no notice (Art. 25 Abs. 3) | Drones plus training | Offers on file | Not published | `li-rec` (minutes) |
| 3 | National notice, Gemeinden CHF 132 849–204 967 | A brigade's thermal drone set | Notice in the official organs | eAmtsblatt on llv.li ⚠ (403 to plain fetch) | `li-ted` ⚠ |
| 4 | EEA tender on TED (Land ≥ 132 849; Gemeinden ≥ 204 967) | Fire vehicles `68f0afe0`, `3a436867`, `06f5385e`; Landespolizei KVMA `040d4c1f` | TED notice and award | TED (buyer country LIE) | `li-ted` |
| 5 | Framework / central purchasing / joint buy (ÖAWG Art. 2a, 2b, 5b) `0eb7a823` | ⚠ none found. Check Swiss frameworks naming LI bodies | Framework notice naming the buyers | TED / simap.ch ⚠ | `li-ted` |
| 6 | Rental, leasing, service | ⚠ none found | Service contract | As route 1–4 by value | `li-gnews` |
| 7 | Gifts, foundations, sponsors | Stiftung AP3 supports rescue bodies `3db3d4d0` | Annual reports, foundation news | Organisation sites, press | `li-media`, `li-gnews` |
| 8 | Security exception (ÖAWG Art. 5) | Counter-drone (secret, not DFR) `eb34bd0b` | None | None | — |

## Traces that appear whatever the route
| Step | Trace | Where | Research source |
| --- | --- | --- | --- |
| Drone permit | BAZL / Amt für Hochbau und Raumplanung (LFG) `a1f64a61` | Not public; news may report it | `li-media` |
| Parliament | Kleine Anfragen and answers (drones: `eb34bd0b`) | landtag.li | `li-rec` |
| Annual reports | Landespolizei Jahresbericht (2024 `300ea30f`, 2025 `466d007e`); LRK annual report (link 404, see manual-sources) | landespolizei.li, roteskreuz.li | `li-rec` |
| Government news | Medienmitteilungen of the Regierung | regierung.li, llv.li | `li-rec` |
| Gemeinde news and minutes | Gemeinderatsprotokolle | the 11 Gemeinde sites | `li-rec` |
| Press | Vaterland, Volksblatt, Landesspiegel, 1FLTV | Google News | `li-gnews`, `li-media` |

## How to track one agency
For a Gemeinde brigade, watch:
1. its Gemeinde's council minutes and budget (Drohne, Drohnen, Multikopter, Wärmebildkamera);
2. TED with buyer country LIE;
3. Google News in German.

For the Landespolizei, watch its annual report and its Medienmitteilungen.
