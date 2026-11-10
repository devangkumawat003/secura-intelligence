# Liechtenstein: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show LI <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage (the annual reports are two-column PDFs, so some sentences come out in pieces).

Laws are saved from the official consolidated PDFs on gesetze.li (`gesetze.li/konso/pdf/<LGBl year><nr>000`); the "Fassung" date printed on each PDF is the version in force. Amounts are CHF or EUR as printed; no saved page says whether the procurement amounts include VAT ⚠. Liechtenstein is small, so this map is short on purpose.

## Summary
- **No public-safety drone or dock found in Liechtenstein.** The Landespolizei annual reports for 2024 and 2025 have no drone words `300ea30f`, `466d007e`; the police drone page is about rules for the public, not police drones `6a8ec3f0`. A TED API search on 6 Nov 2026 found no Liechtenstein notice with "Drohne", "Drohnen" or "UAV" ⚠ (search result, not a saved page).
- **Counter-drone is kept secret, and it is not DFR:** "Zur Erkennung oder Abwehr von Drohnen machen die Behörden aus Sicherheitsgründen keine detaillierten öffentlichen Angaben" (government answer to a Landtag question, Sep 2026) `eb34bd0b`.
- **Chinese-drone policy line: none found.** No saved page states a rule or a statement on DJI or Chinese drones in Liechtenstein ⚠.
- **Small buys need no tender:** "Bau-, Liefer- und Dienstleistungsaufträge können bis zu einem Auftragswert von 100 000 Franken direkt vergeben werden" (ÖAWV Art. 26) `35d5fd05`. A single dock would most likely fall under this limit ⚠ (no dock price on a saved LI page).
- **Recommendation: about five accounts on news watch, not a research wave.** The buyers are the Landespolizei (one national police, "Sollbestand von 160" posts) `300ea30f`, the 11 Gemeinden as fire-service buyers `bd9d88c9`, `53c0c121`, and the Land for the Stützpunktfeuerwehr and the state rescue units `53c0c121`, `0cd6f2ee`. Customs and the border are Swiss and belong with the Swiss accounts `793417e0`. Watch Google News and revisit only on a signal.

## A. Country basics
1. **Language:** German: "Die deutsche Sprache ist die Staats- und Amtssprache" (Verfassung Art. 6) `bd9d88c9`.
2. **Levels of government:**
   - State (Land): Landtag, Regierung and the Landesverwaltung with its Ämter `d9c59404`, `a1f64a61`.
   - "Das Fürstentum Liechtenstein ist ein Staatsverband von zwei Landschaften mit elf Gemeinden" `bd9d88c9`. Whether the two Landschaften have budgets of their own ⚠ (not found; they do not appear as buyers anywhere).
   - 11 Gemeinden: Oberland = Vaduz, Balzers, Planken, Schaan, Triesen, Triesenberg; Unterland = Eschen, Gamprin, Mauren, Ruggell, Schellenberg (Verfassung Art. 1) `bd9d88c9`. Each buys on its own: TED fire-truck notices by Gemeinde Balzers, Mauren and Planken `68f0afe0`, `3a436867`, `06f5385e`.
3. **Reforms in the last 5 years:**
   - New aviation law: "Luftfahrtgesetz (LFG) vom 11. April 2024", in force "am 1. Juni 2024" `a1f64a61`.
   - Landespolizei reorganised in 2025: "Neu hat ... die Landespolizei damit vier Hauptabteilungen", one of them "Polizeitechnik & Infrastruktur" `466d007e`.
   - New procurement thresholds from 21 Mar 2026 (LGBl. 2026 Nr. 105) `d9c59404`.
4. **EEA, not EU; Swiss customs union.** Thresholds are set "nach dem EWRA und dem WTO-Übereinkommen" `d9c59404`. Aviation follows both the EEA rules and Swiss law `a1f64a61`. The customs territory is Swiss under the 1923 treaty `793417e0`.

## B. The accounts, per segment
| Segment | Bodies | Buyer | Proof |
| --- | --- | --- | --- |
| Police | Landespolizei (one national force; also runs the "Sanitätsnotruf 144") | Yes: own TED notices as "Landespolizei (LIE), Vaduz" | `6bebed3f`, `040d4c1f` |
| Fire | 11 Gemeindefeuerwehren; the Regierung names one of them Stützpunktfeuerwehr | The Gemeinde pays its own; the Land pays the Stützpunkt | `53c0c121` |
| Fire association | Liechtensteinischer Feuerwehrverband | Not a buyer ⚠ | `53c0c121` |
| Works fire brigades | "Betriebsfeuerwehren", paid by the firms | Private | `53c0c121` |
| Civil protection | Amt für Bevölkerungsschutz; Landesführungsstab (crisis staff) | State | `0cd6f2ee` |
| Search and rescue | "insbesondere die Bergrettung, die Rettungshundegruppe und die Wasserrettung" | State, or private bodies under contract (BSchG Art. 20); who signs ⚠ | `0cd6f2ee` |
| Ambulance / EMS | "Rettungsdienst des Roten Kreuzes"; the police take the 144 calls | Liechtensteinisches Rotes Kreuz ⚠ (its annual report link returns 404) | `226db75b`, `6bebed3f` |
| Air rescue | Operators need an AOC from the Swiss BAZL | Private operators | `226db75b` |
| Customs and border | Swiss customs and Swiss border guards work in Liechtenstein | Swiss buyer (BAZG), not LI | `793417e0` |
| Military / gendarmerie | None ⚠ (no army; not on a saved page) | n/a | ⚠ |
| Prison | Landesgefängnis, a unit inside the Landespolizei (in its organigram) | Landespolizei | `466d007e` |
| Airport | None; Heliport Balzers is a no-fly area for drones | n/a | `eb34bd0b` |
| Municipalities | 11 Gemeinden | Yes | `bd9d88c9` |

- **Official lists:** the 11 Gemeinden are in the constitution `bd9d88c9`. No official list of fire brigades was saved: the llv.li fire page answers HTTP 403 ⚠.
- **Customs:** "Der Zollschutz der liechtensteinisch-österreichischen Grenze wird durch die schweizerische Zollverwaltung ... übernommen" (Zollvertrag 1923, Art. 11) `793417e0`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
1. **Fire (Gemeinde):** the Gemeinderat elects a Feuerwehrkommission, which handles "die Begutachtung der Anschaffung von Feuerwehrgeräten"; the Kommandant handles "die Durchführung der beschlossenen Neuanschaffungen" (FWG Art. 13 to 15) `53c0c121`. Equipment must meet technical rules set by the Regierung (Art. 18a) `53c0c121`.
2. **Stützpunktfeuerwehr:** "Die Regierung bestimmt eine Gemeindefeuerwehr als Stützpunktfeuerwehr" (FWG Art. 18), and the Land pays its costs (Art. 37) `53c0c121`. Which Gemeinde holds it ⚠ (not on a saved page).
3. **Police:** the Landespolizei buys in its own name `040d4c1f`; who signs at which amount ⚠ (not found).
4. **Civil protection and rescue:** the Amt für Bevölkerungsschutz carries out the law; the Regierung may contract private bodies as "Vertraglich verpflichtete Rettungs- und Hilfsdienste des Landes" (BSchG Art. 14, 20) `0cd6f2ee`.
5. **Approval:** below the thresholds, a negotiated procedure in other special cases needs the Regierung's "Genehmigung" when the contract "132 849 Franken übersteigt" (ÖAWV Art. 25 Abs. 2) `35d5fd05`.
6. **A real drone purchase chain:** none found ⚠.
7. **Native names:** Gemeinderat, Feuerwehrkommission, Feuerwehrkommandant, Stützpunktfeuerwehr `53c0c121`; Landesführungsstab, Amt für Bevölkerungsschutz `0cd6f2ee`; Direktvergabe, Verhandlungsverfahren `35d5fd05`.
8. **Champions:** the Feuerwehrkommandant in each Gemeinde `53c0c121`; Polizeichef Jules Hoch `466d007e`. "Der Polizeichef hat Einsitz in der «Konferenz der Kantonalen Polizeikommandanten der Schweiz (KKPKS)»" `466d007e`, so Swiss police events are where Liechtenstein police meet peers.

## D. How the money flows
1. "Die Kosten für den Betrieb und die Investitionen der Gemeindefeuerwehren sind von den Gemeinden, diejenigen der Stützpunktfeuerwehr vom Land zu tragen" (FWG Art. 37) `53c0c121`.
2. Budget calendar, grants, EU funds, provider-funded models: not researched ⚠.
3. **Price markers** (fire vehicles, not drones; VAT not stated ⚠): Balzers Rüstwagen estimated "500000 CHF" `68f0afe0`; Mauren Rüstwagen awarded "532500 CHF" to Vogt Schweiz AG `3a436867`; Planken RLF estimated "650000 CHF" `06f5385e`; Landespolizei KVMA network awarded "330398 CHF" to WEY Technology AG `040d4c1f`.

## E. Buying routes and money bands
- **Law:** Gesetz über das Öffentliche Auftragswesen (ÖAWG), LGBl. 1998 Nr. 135, Fassung 01.02.2025 `0eb7a823`; Verordnung (ÖAWV), LGBl. 1998 Nr. 189, Fassung 21.03.2026 `35d5fd05`. Utilities have their own law (ÖAWSG) `0eb7a823`; its text and thresholds were not saved ⚠.
- **EEA thresholds from 21 Mar 2026** `d9c59404`:
  - Regierung, goods and services: "140 000 Euro (132 849 CHF)".
  - Gemeinden and public bodies: "216 000 Euro (204 967 CHF)".
  - Works: "5 404 000 Euro (5 127 994 CHF)".
  - WTO: Regierung "130 000 SZR" "(230 000 CHF)"; Gemeinden "200 000 SZR" "(350 000 CHF)".
- **Below the thresholds:** Direktvergabe up to CHF 100 000 (ÖAWV Art. 26); under "weniger als 132 849 Franken" the Verhandlungsverfahren may be chosen and "Es hat keine vorgängige Bekanntmachung zu erfolgen" (Art. 25 Abs. 3) `35d5fd05`.
- **Publication:** notices above the thresholds also go "im Amtsblatt der Europäischen Union und in der Datenbank TED" `35d5fd05`. Gemeinden publish fire-truck tenders on TED `68f0afe0`, `06f5385e`.
- Frameworks, central purchasing, leasing, gifts, complaints, security exclusions: not found ⚠.

## F. Permissions to fly drones and docks
1. **Rules:** "die europäischen Drohnenvorschriften" apply `eb34bd0b`; the police page says drone use "richtet sich in Liechtenstein nach dem schweizerischen Luftfahrtrecht sowie dem liechtensteinischen Datenschutzrecht" `6a8ec3f0`. Both fit: the LFG applies Swiss aviation law and the EEA rules `a1f64a61`.
2. **Who permits:** the LFG gives the work to "das schweizerische Bundesamt für Zivilluftfahrt (BAZL)" and "das Amt für Hochbau und Raumplanung (AHR)" `a1f64a61`; for drones "der Bereich Zivilluftfahrt beim Amt für Hochbau und Raumplanung" is in charge `eb34bd0b`.
3. **No-fly areas** include Heliport Balzers and the government quarter in Vaduz `eb34bd0b`.
4. **State aircraft:** whether police or fire drones are exempt as state flights ⚠ (not found).
5. **Privacy:** "für Datenschutzfragen die Datenschutzstelle" `eb34bd0b`. Drones over 250 g need liability cover of "mindestens 1 Mio. Franken" `6a8ec3f0`.
6. **BVLOS and docks:** no rule names docks ⚠.
7. **Chinese drones:** no policy found ⚠.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts, rules | gesetze.li | Land Liechtenstein ⚠ | Consolidated laws as PDF | Free | No robots file (`404`) | PDF per law | `a1f64a61`, `53c0c121` (no drone use) | Proof pages | None |
| 2 | Parliament | landtag.li | Landtag | Kleine Anfragen and answers | Free | Blocks SemrushBot and AhrefsBot only | Print page per question | `eb34bd0b` | Saved search ⚠ | None |
| 3 | Tenders | TED, buyer country LIE | EU Publications Office | EEA notices | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | No drone notice; `040d4c1f` | Tender connector | None |
| 4 | Agency reports | landespolizei.li | Landespolizei | Drone rules page, annual reports | Free | Blocks system folders (`/application/...`) and ia_archiver | PDF | `6a8ec3f0` | Proof pages; yearly report | None |
| 5 | Accounts, office pages | llv.li | Landesverwaltung | Office pages, fire brigade list, eAmtsblatt | Free | robots.txt itself answers `403` | ⚠ | none | Manual only | ⚠ Paste by hand |
| 6 | Government news | regierung.li | Regierung | Press releases | Free | Names ClaudeBot, GPTBot, CCBot and others with `Crawl-delay: 10`; blocks only `/notfound` | ⚠ | none | Newsroom feed ⚠ | None |
| 7 | EMS | roteskreuz.li | Liechtensteinisches Rotes Kreuz | Annual report | Free | Allows all | ⚠ | none (report link 404) | Manual | None |
| 8 | Municipalities | vaduz.li (one of 11 Gemeinde sites) | Gemeinde Vaduz | News, council papers ⚠ | Free | Blocks system folders only | ⚠ | none saved | Saved search ⚠ | None |
| 9 | News | Google News (Vaterland, Volksblatt ⚠) | Press | Drone news | Free ⚠ | Not checked ⚠ | Google News RSS | none | Saved search | None |
| 10 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | No robots file (`404`) | Wayback API | none used | Fallback in the collectors | None |

Families not covered: grants, privacy oversight, training bodies, events, dealers, competitors, job ads ⚠.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** German only.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): `LI` is not in `COUNTRY_LANGUAGE`, and `languageForAgency` only splits languages for BE, CH and LU, so Liechtenstein agencies fall back to the English list. Adding `LI: "de"` would give them the German list (Drohne, Drohnen, UAV, unbemannte; Drohnenstation, Drohnenhangar...; Polizei, Feuerwehr, Rettungsdienst).

1. **Drone:** Drohne, Drohnen, Multikopter, "unbemannte, ferngesteuerte Luftfahrzeuge" `6a8ec3f0`; "unbemannte Luftfahrzeuge" `a1f64a61`. Not in the German list today: Multikopter.
2. **Dock:** no LI page uses a dock word ⚠; use the German list.
3. **DFR:** not seen ⚠.
4. **Agencies:** Landespolizei `466d007e`; Gemeindefeuerwehr, Stützpunktfeuerwehr, Feuerwehrkommandant `53c0c121`; Bergrettung, Rettungshundegruppe, Wasserrettung, Landesführungsstab `0cd6f2ee`.
5. **Procurement:** Direktvergabe, Verhandlungsverfahren, Schwellenwerte `35d5fd05`; Rüstwagen, "Rüst- Löschfahrzeug" (examples of notice titles) `68f0afe0`, `06f5385e`.
6. **Counter-drone (keep apart):** "Erkennung oder Abwehr von Drohnen" `eb34bd0b`.

## I. Market context
1. **Users:** none found (police reports `300ea30f`, `466d007e`). A drone flight in Vaduz on 13 Aug 2025 by the OST university for the Gemeinde was seen on vaduz.li but not saved ⚠.
2. **DJI dealers, competitors, dock networks:** none found in Liechtenstein ⚠; likely served from Switzerland or Austria ⚠.
3. **Events and peers:** the Swiss police commanders' conference (KKPKS) `466d007e`.
4. **Parliament:** Kleine Anfrage "Schutz vor unzulässigen Drohnen" (Sep 2026), about private drones; the government sees "noch keinen Handlungsbedarf" `eb34bd0b`.
5. **Prices:** no drone or dock price; vehicle prices in D3.

## J. Gaps and owner decisions
1. **Approve the recommendation:** about five Liechtenstein accounts (Landespolizei, the Stützpunktfeuerwehr through the Land, the Gemeinden, Amt für Bevölkerungsschutz) on Google News watch, with no Phase 1 wave unless a signal appears.
2. **Approve the word list** in H and add `LI: "de"` to `COUNTRY_LANGUAGE`, plus "Multikopter".
3. **llv.li answers `403`** to plain fetch and to WebFetch (the procurement office page, the fire brigade list, the eAmtsblatt). Decide: paste by hand or let Firecrawl fetch it.
4. **Customs:** keep the Swiss BAZG as a Swiss account only, not a Liechtenstein one.
5. **Gaps (not reached):** police drone fleet (if any), signing limits inside the Landespolizei and the Gemeinden, the Gemeinde holding the Stützpunktfeuerwehr, budget calendar, utilities law (ÖAWSG), state-aircraft rule for police or fire drones, any DJI dealer, any line on Chinese drones, regierung.li press releases.
6. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `cc3c7617` landtag.li air rescue question (address without `&v=2`): holds another PDF's text (pdf-save clash, 6 Nov 2026). It holds a French SDIS du Tarn board decision. Use `226db75b`.

## Full page ids
Every id cited above, in full (sorted):
```
040d4c1f-654b-414f-924f-5cc8c0baae8f 06f5385e-1a8f-4b9a-9390-21fa87a4f3a6
0cd6f2ee-aaaf-4944-8e48-dc9f0973b0dc 0eb7a823-2b2b-4c9e-9358-d23329d46a68
226db75b-f0e0-4095-a518-43b4eb510912 300ea30f-e91c-4075-86fa-ed184957c61a
35d5fd05-6d53-4e0d-b17c-cffd2c799a0a 3a436867-8faf-48a2-8a63-30e62d6b21d1
466d007e-e694-459e-8cb1-e564e85bd401 53c0c121-05a7-4fa9-b6bf-31835b64bbdf
68f0afe0-24b1-450d-bb17-50a6daf2a393 6a8ec3f0-2999-4018-9ff9-07f9b2239d51
6bebed3f-badd-4693-ba2a-78aa7d44ffcc 793417e0-0c84-46c6-8b81-001960398b2f
a1f64a61-cce2-47b0-861e-662faaadbafd bd9d88c9-9297-480d-a9c9-d79b6bf156bc
cc3c7617-3146-41ab-94d6-bc613f068acd d9c59404-e706-4719-8d8c-8e11c953671e
eb34bd0b-a800-400b-8901-59114bdf0faa
```
