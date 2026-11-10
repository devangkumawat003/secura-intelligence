# PDF save audit, 6 Nov 2026

## The bug

Until 6 Nov 2026, `scripts/research/pdf-save.mts` wrote every downloaded PDF to one shared temp file (`$CLAUDE_JOB_DIR/tmp/p.pdf`, by default `/tmp/tmp/p.pdf`) and then ran `pdftotext` on it. From about 15:30 local time on 5 Nov 2026, several agents ran the script at the same time. When two runs overlapped, one run could read the PDF the other run had just written, so a page could be saved under one address while holding the text of a different PDF.

The script now writes each download to its own file (process id, time and a random part in the name), so new saves are not affected.

## Method

1. Listed every `source_item` whose title ends with "(PDF)" and that was created on or after 5 Nov 2026 00:00 local time, in every country. That gave 440 pages (two more were saved while the audit ran). The earliest was created at 07:44 UTC on 5 Nov and the latest at 19:01 UTC.
2. For each page: downloaded the stored snapshot, then downloaded the page's own address again with a plain fetch, about one per second, and ran `pdftotext -layout -l 40` on it into a file named after the page id.
3. Normalised both texts (Unicode NFKC, lower case, punctuation and runs of whitespace turned into single spaces).
4. Took 5 sample lines of 40 or more characters, spread evenly through the stored text, and checked each one appears in the fresh text. Also checked the other way round: four 60-character pieces from the first 500 characters of the fresh text, looked for in the stored text.
5. Match: at least 4 of 5 samples found (or at least 3). Mismatch: no sample found either way.
6. Three pages found only 2 of 5 samples but all 4 pieces of the fresh start. Each was a long document saved with more than 40 pages, so the later samples fell past page 40. I downloaded those three again and read every page. All 5 samples were then found, so they count as matches.
7. For each mismatch, I compared its stored samples with every other fresh download to find which PDF the text really came from. I also looked up the saved search (`feed`) each page came from through `feed_hit`.
8. Nothing in the database was changed. Source items are never edited or deleted.

## Counts

| Result | Pages |
| --- | --- |
| Checked | 440 |
| Match | 435 |
| Mismatch | 3 |
| Could not re-download | 2 |

Pages per country (by saved search): NO 71, NL 70, DE 61, AT 52, DK 47, FI 34, CH 22, SE 20, LU 16, FR 14, LI 14, GB 9, IE 6, IS 4.

All three mismatches were saved within eight minutes of each other, between 18:45 and 18:53 UTC on 5 Nov 2026 (00:15 to 00:23 local time on 6 Nov), when the FR, LI, LU, AT and CH runs overlapped.

## Mismatches

| Page id | Saved address | What it really holds | Real source page | Country and saved search | Cited in a country map |
| --- | --- | --- | --- | --- | --- |
| `cc3c7617-3146-41ab-94d6-bc613f068acd` | https://www.landtag.li/kleineanfragenprint.aspx?id=14839 | SDIS du Tarn (SDIS 81) board decision of 5 Dec 2025 on delegations to the president ("Envoyé en préfecture le 14/12/2025") | `436cdc4d` https://www.sdis81.fr/wp-content/uploads/2025/12/2025-N%C2%B0064-CA-Delegations-au-president-%E2%80%93-validation-dune-exception-temporaire.pdf (FR, `research:fr:p0-a-sdis`) | LI, `research:li:p0-a-gov` | Yes, `li/country-map.md`, already marked as not usable. Correct copy `226db75b` (address with `&v=2`) matches. |
| `f7501043-b457-4faa-8faa-60cd28ce5fa8` | https://112.public.lu/content/dam/112/pictures/groupes/gato/article-magasinn112/honnertzwielef112-avril2021-02-gis-gato.pdf | Landespolizei Liechtenstein annual report 2025 ("Jahresbericht") | `466d007e` https://www.landespolizei.li/download_file/view/e067e7e4-0e1e-4c2a-9ef2-5673c3252a82/1 (LI, `research:li:p0-a-gov`) | LU, `research:lu:p0-a-agencies` | Yes, `lu/country-map.md`, already marked as not usable. Correct copy `60b60710` (same address) matches. |
| `faf43098-54f9-4223-9134-d2bc079b32a9` | https://bs.lexwork.naz.ch/de/dta/610.110.pdf | Austrian Bundesvergabegesetz 2018, § 214 (utilities direct award with prior notice), from the RIS | `82cbf7ba` https://ogd.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40276096/NOR40276096.pdf (AT, `research:at:p0-a-ris`) | CH, `research:ch:p0-a-buying` | Yes, `ch/country-map.md`, already marked as not usable. No correct copy of the Basel-Stadt Finanzhaushaltverordnung 610.110 is saved yet. |

The three real source pages (`436cdc4d`, `466d007e`, `82cbf7ba`) were checked too. Each holds its own correct text, so the facts cited from them in the FR, LI and AT maps are sound.

## Could not re-download

| Page id | Address | Why | Stored text |
| --- | --- | --- | --- |
| `5cd89cec-1f2e-4295-ad6d-4d862934862a` | https://www.recht.bund.de/bgbl/1/2026/137/regelungstext.pdf?__blob=publicationFile&v=1 | Fetch failed; the site now answers with a 303 redirect to an HTML page | Bundesgesetzblatt Teil I 2026 Nr. 137, "Gesetz zur Beschleunigung der Vergabe öffentlicher Aufträge" of 12 May 2026. This fits the address. No other download holds it. |
| `4816c955-8912-4672-9de5-8f1c1d45138b` | https://www.bundesamtsozialesicherung.de/fileadmin/redaktion/Vergabe/20260108BAnz_AT_29.12.2025_B1.pdf | Fetch failed | Bundesanzeiger "BAnz AT 29.12.2025 B1", the BMWE notice on simpler low-value procurement of 17 Dec 2025. This fits the file name. No other download holds it. |

Both were saved for DE (`research:de:p0-b-procurement-law`) at 10:08 and 10:40 UTC on 5 Nov. Their text fits their addresses, and none of the 438 fresh downloads contains it, so there is no sign of a mix-up. They could not be confirmed byte for byte.

## Where the mismatched ids appear in the country maps

Each country map already flags its mismatched page under "Saved but not cited" and does not use it as evidence. The only other place the id appears is the "Full page ids" list, whose heading says "Every id cited above". No fact in any country map rests on a mismatched page.

- `docs/research/li/country-map.md` line 127: "`cc3c7617` landtag.li air rescue question (address without `&v=2`): holds another PDF's text ... Use `226db75b`."
- `docs/research/li/country-map.md` line 140: full id list row `cc3c7617-3146-41ab-94d6-bc613f068acd d9c59404-...`
- `docs/research/lu/country-map.md` line 162: "`f7501043` 112.public.lu GATO magazine PDF: holds another PDF's text ... Use `60b60710`."
- `docs/research/lu/country-map.md` line 182: full id list row `f2a014a7-... f7501043-b457-4faa-8faa-60cd28ce5fa8`
- `docs/research/ch/country-map.md` line 322: "`faf43098` addressed to the BS Finanzhaushaltverordnung 610.110 ... The BS department limit and investment line that the draft took from it are dropped."
- `docs/research/ch/country-map.md` line 364: full id list row `faf43098-54f9-4223-9134-d2bc079b32a9`

The same ids are also noted in `docs/research/research-log.md` (lines 181, 192, 231) and in `li/manual-sources.md` line 22, `lu/manual-sources.md` line 21 and `ch/manual-sources.md` lines 15 and 20.

## Still to do

- CH: save the Basel-Stadt Finanzhaushaltverordnung again from https://bs.lexwork.naz.ch/de/dta/610.110.pdf with the fixed `pdf-save.mts`, then add back the department signing limit (FHV § 25) and the investment line from the new page.
- None of the three mismatched pages has any `research_answer`, `mention` or `claim_evidence` row (checked 6 Nov 2026), so no suggestion or fact in the app rests on the wrong text. If the reader runs on them later, reject what it proposes as "wrong entity".
