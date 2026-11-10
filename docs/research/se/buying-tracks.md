# Sweden: every way an agency can get a drone or dock, and how to track each

Sweden · 6 Nov 2026 · Companion to `buying-process.md`. Each route names the paper it leaves, where it is published and the research source (`feed`, `research:se:<slug>`) that watches it. Ids are saved pages; ⚠ = not yet checked.

## Buying routes
| # | Route | Typical case | Paper trail | Where published | Research source |
| --- | --- | --- | --- | --- | --- |
| 1 | Direct award (< 100 000 kr, no documentation duty) | One drone for a fire service | Invoice; budget line | Not published; open on request (offentlighetsprincipen) ⚠ | `se-l3-decisions` |
| 2 | Direct award 100 000 – 700 000 kr (LOU 19 a kap.) | A few drones, a single dock ⚠ | Documented purchase; buyer's riktlinjer (Ragunda `a4ccffaf`) | Buyer's archive; on request | `se-l3-decisions` |
| 3 | National advertised procedure (700 000 kr up to 1 589 140 / 2 451 816 kr) | Fire association drone system plus service | Notice and award in a registered annonsdatabas (e-Avrop, Mercell/TendSign, Visma ⚠) | Annonsdatabaser; not TED | `se-l3-tenders` ⚠ (portals behind login, see manual-sources.md) |
| 4 | EU tender (above the threshold; LUF/LUFS 4 903 632 kr) | Police UAS frameworks `02f3f9f5`, `2ca6e126`; Sjöfartsverket dock framework `a4afcc26`; Region Stockholm AED drone service `bc146940` | TED notice and award | TED | `p0-b-ted`, `se-l3-ted` |
| 5 | Call-off from a framework | Tullverket from the police Nano/Micro framework `096add9d`; state buyers from Kammarkollegiet's security services incl. "Drönare och fjärrpilot" `bca31183` | Call-off order; no award notice ⚠ | Buyer's archive | `se-l3-ted`, `se-l3-decisions` |
| 6 | Joint or central buying | Police frameworks "för Polismyndighetens och övriga myndigheters behov" `02f3f9f5`; kommunalförbund buying for member kommuner `b532b8c9` | One notice naming the buyer(s) | TED / annonsdatabas | `se-l3-ted` |
| 7 | Drone as a service | Everdrone for AISAB, 3 000 000 SEK `bc146940`; VGR RFI `cc255c70` | Service contract (valued at 48 × monthly value if open-ended) `4a749e27` | TED above threshold | `se-l3-ted`, `se-l4-news` |
| 8 | Innovation, pilot, research money | Vinnova drone projects (17 million, 15 projects, 2020) `6096bb8d`; Drone swarm challenge 2025 `b1f337a9`; RSG–Everdrone project `45f570b0`; police–LFV trial in Norrköping `0bc16161` | Project decisions, grant pages | vinnova.se; agency news | `se-l4-market`, `se-l4-news` |
| 9 | Defence and security route (LUFS) | Försvarsmakten unmanned systems "över fyra miljarder kronor" `6867b908`; security exemptions up to 200 000 000 kr `870d0697` | Often none when exempted | TED when announced | `se-l3-ted` |
| 10 | Exception / add-on (single supplier, compatible add-on) | Adding docks to the police dock network (LOU 6 kap. 14 §, 17 §) `4a749e27` | Reason recorded; voluntary transparency notice ⚠ | TED when a notice is used | `se-l3-ted` |
| 11 | City co-funding of state assets | Stockholm city money for police drone stations on roofs `0bc16161`, `1857919a` (a member's statement ⚠) | City budget line | Stadshuset budget papers ⚠ | `se-l3-decisions` |

## Traces whatever the route
| Step | Trace | Where | Research source |
| --- | --- | --- | --- |
| Capability plan | Handlingsprogram för räddningstjänst (LSO 3 kap. 8 §) `73c2d4c5` | Kommun / förbund sites; sent to länsstyrelse and MCF | `se-l3-decisions` |
| Decision | Tjänsteskrivelse / tjänsteutlåtande, protokoll of the direktion `1278080b`, `99650b10` | Förbund sites (PDF) | `se-l3-decisions` |
| Airspace for a dock | Transportstyrelsen decision: D-område + geografisk UAS-zon `f97ec986`; LFV Drönarkarta `6d7f04df` | transportstyrelsen.se press; LFV app | `se-l3-permits` |
| Camera assessment | Police "Nytt drönarbeslut" `574000ae`; IMY supervision `f35c4b92` | polisen.se; imy.se | `se-l3-permits` |
| Parliament | Questions, answers, debates `0bc16161`, `027d18f2` | data.riksdagen.se | `p0-c-riksdag` |
| State money | Budget bill, committee report `9d850553`; regleringsbrev ⚠ (esv.se not reached) | riksdagen.se, esv.se | `p0-b-state` |
