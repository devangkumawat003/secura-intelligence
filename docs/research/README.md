# Research

Europe public-safety drone and DJI Dock research (owner decisions 16 and 17 in `CLAUDE.md`).

| Folder | What it holds |
| --- | --- |
| [method/](method/) | How we research any country: [blueprint](method/blueprint.md), [country playbook](method/country-playbook.md), [Phase 0 groundwork](method/phase0-country-groundwork.md), [review rules](method/review-rules.md), shared prompts |
| [be/](be/) | Belgium: Phase 0 [country map](be/country-map.md) (blocks A to J, compiled from the other Belgian files), buying process, buying tracks, evidence, fact-check, other authorities, people at events, manual sources, prompts, and `kundli/` (one Kundli per agency, Dock Radar format, with `_context/` packs) |
| [no/](no/) | Norway: country map, buying process, buying tracks, money flows, sources, evidence, thresholds, manual sources |
| [de/](de/) | Germany: Phase 0 country map (blocks A to J) and manual sources |
| [nl/](nl/) | Netherlands: Phase 0 country map (blocks A to J) and manual sources |
| [dk/](dk/) | Denmark: Phase 0 country map (blocks A to J) and manual sources |
| [se/](se/) | Sweden: Phase 0 country map (blocks A to J) and manual sources |
| [fi/](fi/) | Finland: Phase 0 country map (blocks A to J) and manual sources |
| [fr/](fr/) | France: Phase 0 country map (blocks A to J) and manual sources |
| [it/](it/) | Italy: Phase 0 country map (blocks A to J) and manual sources |
| [is/](is/) | Iceland: Phase 0 country map (blocks A to J) and manual sources |
| [gb/](gb/) | United Kingdom: Phase 0 country map (blocks A to J) and manual sources |
| [ie/](ie/) | Ireland: Phase 0 country map (blocks A to J) and manual sources |
| [li/](li/) | Liechtenstein: Phase 0 country map (blocks A to J, short) and manual sources |
| [lu/](lu/) | Luxembourg: Phase 0 country map (blocks A to J) and manual sources |
| [ch/](ch/) | Switzerland: Phase 0 country map (blocks A to J, per-canton table) and manual sources |
| [at/](at/) | Austria: Phase 0 country map (blocks A to J) and manual sources |
| [mt/](mt/) | Malta: Phase 0 country map (blocks A to J, short) and manual sources |
| [ad/](ad/) | Andorra: Phase 0 country map (blocks A to J, short) and manual sources |
| [mc/](mc/) | Monaco: Phase 0 country map (blocks A to J, short) and manual sources |
| [sm/](sm/) | San Marino: Phase 0 country map (blocks A to J, short) and manual sources |
| [va/](va/) | Vatican City: Phase 0 country map (blocks A to J, short) and manual sources |
| [pt/](pt/) | Portugal: Phase 0 country map (blocks A to J) and manual sources |
| [es/](es/) | Spain: Phase 0 country map (blocks A to J, per-comunidad fire table) and manual sources |
| [pl/](pl/) | Poland: Phase 0 country map (blocks A to J) and manual sources |
| [cz/](cz/) | Czechia: Phase 0 country map (blocks A to J) and manual sources |
| [hu/](hu/) | Hungary: Phase 0 country map (blocks A to J) and manual sources |
| [sk/](sk/) | Slovakia: Phase 0 country map (blocks A to J) and manual sources |
| [ee/](ee/) | Estonia: Phase 0 country map (blocks A to J) and manual sources |
| [lv/](lv/) | Latvia: Phase 0 country map (blocks A to J) and manual sources |
| [lt/](lt/) | Lithuania: Phase 0 country map (blocks A to J) and manual sources |
| [hr/](hr/) | Croatia: Phase 0 country map (blocks A to J) and manual sources |
| [ro/](ro/) | Romania: Phase 0 country map (blocks A to J) and manual sources |
| [bg/](bg/) | Bulgaria: Phase 0 country map (blocks A to J) and manual sources |
| [si/](si/) | Slovenia: Phase 0 country map (blocks A to J) and manual sources |
| [gr/](gr/) | Greece: Phase 0 country map (blocks A to J) and manual sources |
| [cy/](cy/) | Cyprus: Phase 0 country map (blocks A to J, government-controlled areas only) and manual sources |
| [ua/](ua/) | Ukraine: Phase 0 country map (blocks A to J, civil public-safety buyers only; military drones kept apart) and manual sources |
| [md/](md/) | Moldova: Phase 0 country map (blocks A to J, government-controlled territory only; Transnistria out of scope) and manual sources |
| [ba/](ba/) | Bosnia and Herzegovina: Phase 0 country map (blocks A to J, state, entity, canton and Brčko levels) and manual sources |
| [me/](me/) | Montenegro: Phase 0 country map (blocks A to J) and manual sources |
| [rs/](rs/) | Serbia: Phase 0 country map (blocks A to J) and manual sources |
| [al/](al/) | Albania: Phase 0 country map (blocks A to J) and manual sources |
| [mk/](mk/) | North Macedonia: Phase 0 country map (blocks A to J) and manual sources |
| [tr/](tr/) | Turkey: Phase 0 country map (blocks A to J) and manual sources |
| [xk/](xk/) | Kosovo: Phase 0 country map (blocks A to J) and manual sources |
| [logs/](logs/) | Raw output from the research scripts (search results, run logs, review passes). Scripts in `scripts/research/` write here, so file names stay as they are |
| [research-log.md](research-log.md) | Dated log of every research session, all countries |

## Adding a country

Create `<cc>/` (ISO code, lower case) and follow [method/country-playbook.md](method/country-playbook.md). Each country folder uses the same file names: `country-map.md`, `buying-process.md`, `buying-tracks.md`, `evidence.md`, `manual-sources.md`, and so on.
