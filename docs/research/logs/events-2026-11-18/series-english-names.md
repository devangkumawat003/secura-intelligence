# English names for event series (18 Nov 2026)

Owner: "english names i prefer … yes do all 1,2,3". Plan change the same day: the series keep their original names.
The English goes into the S-local-70 English cache (`text_translation`), so screens show the English first and the
original under it.

- List: `series-english-names.tsv` (series_id, current name, proposed English name, source, country, note). It has 546 rows: every series that was in the database when the list was made.
- Cache loader: `scripts/research/series-english-to-cache.mts` (dry run by default, `--write` saves through `save_text_translations` as the delegated approver, model `research-names-v1 (official name or translation, 18 Nov 2026)`). Dry run: `series-english-cache-dry.txt` (539 rows: 274 with an English name, 265 already English; nothing saved).
- `scripts/research/rename-series-english.mts` was written before the plan change. It was **never run with `--write`**: only its dry run ran (`series-english-names-dry.txt`). It should not be used.

## Counts

| Source | Series |
| --- | --- |
| official (English name seen on a saved page or the event's site) | 13 |
| translation | 262 |
| already English | 181 |
| proper name, kept (the event's own name, used as is in English: SICUR, IDET, Rallye Rejvíz…) | 83 |
| merge duplicate (removed by merge-event-series.mts; the keeper carries the name) | 7 |
| **total** | **546** |

11 of the names are marked **unsure** (see below). The 4 other merge duplicates (IACP ×2 and INTERPOL ×2) had already gone from the database when the list was made.

## Rules used

- An official English name wins. Its page id (`source_item`) or URL is in the source column.
- Otherwise the name is a plain translation: acronyms and proper names are kept, and there are no marketing words.
- Edition numbers ("13.", "71.", "III", "IV", "93rd") are dropped from the series name, because they belong to an edition.
- A name is not bracketed with its original: the screens show the original under the English anyway. The owner's example "National Fire Officers' Days (Palopäällystöpäivät)" is therefore "National Fire Officers' Days".
- Some English names are shared by two series (for example, "Crisis Management Congress" for the Dutch and the Czech event). That is fine in the cache, because the original under the English tells them apart.

## Merge candidates (same event saved twice)

- `019b1267` "konferenciji na visokom nivou direktora carinskih uprava Zapadnog Balkana i država članica Evropske unije" and `e3e017d9` "конференција директора царинских служби Западног Балкана и држава чланица ЕУ". Both are the Western Balkans and EU customs directors' conference, so both get the same English name.
- Related but not the same: `8eb46899` (the BSRBCC heads' conference) and `bab497cd` "Baltic Sea Region Border Control Cooperation" (a BSRBCC sea-border experts' meeting).

## Unsure

| series | current | proposed | why |
| --- | --- | --- | --- |
| 6d41406b | Brandweerevent | Fire Service Event | may be the event's brand name |
| ceab15bb | FO-Fachtagung | FO Conference | what "FO" stands for is not on the page |
| 6720e13f | Inovujeme NEXT LEVEL | We Innovate NEXT LEVEL | reads as a brand line |
| b04412ed | Jouluseminaari | Christmas Seminar | generic; the organiser is not in the name |
| 84f4205c | Konferenciji globalnog foruma o saradnji u oblasti javne bezbednosti | Global Public Security Cooperation Forum | usual English name, not checked on a page |
| e1673af0 | Ochrana obyvatelstva | Population Protection | "Civil Protection" is also common |
| 5dd94dce | Räddningstjänst Södertälje | Rescue Services Södertälje | the fair is "Räddningstjänst <year>", held in Södertälje |
| 9a63e6f8 | Samverkanskongressen | Cooperation Congress | generic |
| debf81d2 | Skogsbrand | Forest Fire Conference | the event is "Skogsbrand <year>" |
| d634d23a | Österreichische Städtetag | Austrian Cities and Towns Congress | the annual congress of the Austrian Association of Cities and Towns |
| 9995c847 | Červený kohout | Red Rooster | a festival of fire-protection films; the brand name may be preferred |

These names follow common English use but were not confirmed on a page, so their source is "translation": Almedalen Week, INTERPOL General Assembly, World Customs Organization Council, PARTNER (transliteration).

## Fixed on the way

- `f18ec1ea` "ly to Rescue”" is a cut-off name. The page (9e933b7a) gives "Fly to Rescue".
- `d8b5350f` "Меѓународна научна конференција" is only "International Scientific Conference". From its pages it becomes "International Scientific Conference of the Faculty of Security – Skopje".
- `1c82f881` "20 rokov s vami" was the motto. The page's English text names the event: "Specialised Conference of the Operations Centre of the Slovak Emergency Medical Service".
