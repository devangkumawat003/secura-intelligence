# Denmark: money-band check (layer 6)

6 Nov 2026. Script: `/Users/flytbasemacbookm5-1/.claude/jobs/e1bab5da/tmp/dk/b-check.mts` (run with `npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs <script> docs/research/dk/thresholds.json`). For every band in `thresholds.json` it loads the saved page's text from the database and looks for the quote after normalising both sides (Unicode NFKC, soft hyphens removed, straight quotes and dashes, joined line-end hyphenation, collapsed whitespace, lower case). A second, looser pass (letters and digits only) is used only if the strict pass fails, for two-column PDFs; it was not needed. The script writes the result into each band's `checked` field.

Result: pass 22, loose 0, miss 0. No band is marked ⚠.

Two-column PDFs (udbudsloven LBK 116/2025, BEK 1572/2016, BEK 1077/1078) are saved with their columns interleaved, so every quote was chosen from words that sit together in the saved text. Sentences split across columns are paraphrased in `buying-process.md` and not quoted.

| Band | Amount (DKK) | Page | Result |
| --- | --- | --- | --- |
| all public buyers (no procurement-law procedure below this) | 500000 | e3ab4202 | PASS |
| all public buyers, supplies and services without clear cross-border interest (Afsnit V) | 500000 | 47a34b0d | PASS |
| all public buyers, Afsnit V: how to show market terms | 500000 | 47a34b0d | PASS |
| all public buyers, supplies and services below the EU threshold with clear cross-border interest (Afsnit IV) |  | 47a34b0d | PASS |
| Afsnit IV advert channel |  | 878d2315 | PASS |
| all buyers: thresholds are the ones currently in force (the LBK still prints the 2022–23 values 998.019 / 1.541.715 kr.) |  | 47a34b0d | PASS |
| state buyers (police, customs, prisons, Beredskabsstyrelsen, Naturstyrelsen, Miljøstyrelsen), supplies and services | 1044400 | e25ec32e | PASS |
| regions, municipalities, joint fire services (§ 60), other bodies governed by public law, supplies and services | 1611360 | e25ec32e | PASS |
| defence-area buyers, goods listed in annex III of directive 2014/24 (classic directive, not 2009/81) | 1044400 | e25ec32e | PASS |
| lots (delkontrakter) exempt from EU rules, up to 20 % of the total value | 596800 | e25ec32e | PASS |
| works, all buyers (e.g. a dock site's building works if bought as works) | 40313840 | e25ec32e | PASS |
| utilities (ports, airports and other entities under the utilities directive), supplies and services | 3222720 | e25ec32e | PASS |
| defence and security contracts (directive 2009/81: military equipment, sensitive security purchases; e.g. the DALO and police UAS DPS) | 3222720 | e25ec32e | PASS |
| 2024–2025 values (superseded 1 Jan 2026): state / non-state supplies | 1064177 | 75e2471b | PASS |
| 2024–2025 values (superseded 1 Jan 2026): utilities and defence, supplies and services | 3296717 | 75e2471b | PASS |
| works below the EU threshold, public buyers (tilbudsloven, afsnit I): two private bids | 300000 | 715797a5 | PASS |
| works below the EU threshold, public buyers (tilbudsloven, afsnit I): tender | 3000000 | 715797a5 | PASS |
| PROPOSED (bill L 11, fremsat 7 Oct 2026): works without cross-border interest | 5000000 | 4d983948 | PASS |
| ADOPTED IN EU, NOT YET IN DANISH LAW: defence and security directive, supplies and services |  | 0c9570c5 | PASS |
| Albertslund Kommune (internal rule, Oct 2024) | 100000 | fc3db650 | PASS |
| Beredskab Fyn (§ 60 joint fire service): beredskabschef's limit | 2000000 | deb262e6 | PASS |
| Hovedstadens Beredskab (§ 60 joint fire service): beredskabsdirektør's limit | 5000000 | c16ff26d | PASS |
