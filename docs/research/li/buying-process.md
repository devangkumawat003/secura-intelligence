# How a Liechtenstein public-safety body buys a drone or a dock

Liechtenstein · 6 Nov 2026 · Built on the Phase 0 map (`country-map.md`, sections C, D and E) and the law pages saved in `research:li:p0-a-law` and `research:li:li-law`. The money bands are in `thresholds.json`, and every quote there was checked by code against its saved page (27 of 27 found, `scripts/research/quote-check.mts`). Page ids are the first 8 characters. ⚠ = not confirmed on a saved page.

Amounts are CHF as printed. No saved page says whether they include VAT ⚠.

## The organisations in one picture
- **Land (state).** The Regierung and the Ämter of the Landesverwaltung. The Ministerium für Inneres, Wirtschaft und Sport is "für das Sicherheitswesen des Landes und der Gemeinden sowie für den Bevölkerungsschutz und für das Rettungswesen zuständig" `13f29a46`.
  - **Landespolizei:** one national force. It buys in its own name (TED: "Landespolizei (LIE), Vaduz") `040d4c1f`, and it runs the 144 ambulance call line `6bebed3f`.
  - **Landesgefängnis Vaduz:** "dem Ministerium für Justiz unterstellt und organisatorisch bei der Landespolizei angegliedert" `4b067d5b`.
  - **Amt für Bevölkerungsschutz (ABS):** carries out the Bevölkerungsschutzgesetz `0cd6f2ee`, `75214057`.
  - **Landesführungsstab:** the crisis staff, appointed by the Regierung. Its members come from the Landespolizei, the ABS, the Amt für Tiefbau und Geoinformation, the Amt für Gesundheit and the Gemeinden `6da7126e`.
  - **Amt für Wald, Natur und Landwirtschaft** and **Amt für Umweltschutz:** the former Amt für Umwelt, split on 1 Aug 2026 `a41c70e3`.
- **11 Gemeinden** (Verfassung Art. 1) `bd9d88c9`. Each keeps a Gemeindefeuerwehr and pays for it (FWG Art. 2 and 37) `53c0c121`.
- **Stützpunktfeuerwehr:** "Die Feuerwehr Vaduz erfüllt zusätzlich noch die Aufgaben als Stützpunkt für ganz Liechtenstein", and "Die Investitionen und Betriebskosten des Stützpunkts gehen aber zu Lasten des Landes" `5bd1a9ce`.
- **Rescue organisations** are private associations or companies, recognised by the state:
  - Bergrettung Liechtenstein
  - Wasserrettung Liechtenstein
  - Rettungshunde Liechtenstein
  - Liechtensteinisches Rotes Kreuz (Rettungsdienst)
  - AP3 - Luftrettung Liechtenstein AG
  - Verband Liechtensteiner Samariter
  
  Source: the Landespolizei list `fdb55580`. The Regierung may contract them as "Vertraglich verpflichtete Rettungs- und Hilfsdienste des Landes" (BSchG Art. 20) `0cd6f2ee`.
- **Not Liechtenstein buyers:** customs and the border are Swiss (BAZG, 1923 customs treaty) `793417e0`. There is no army, no airport and no port.

## The money bands (in force 6 Nov 2026, CHF)
| Band | Who | What it means | Law | Page |
| --- | --- | --- | --- | --- |
| up to 100 000 | every public buyer | Direktvergabe at market terms, no notice | ÖAWV Art. 26 | `16577c4e` |
| below 132 849 | every public buyer | Verhandlungsverfahren with no notice and no special case needed | ÖAWV Art. 25 Abs. 3 | `16577c4e` |
| above 132 849, below the EEA threshold, "other special cases" | every public buyer | negotiated procedure only with the Regierung's prior approval | ÖAWV Art. 25 Abs. 2 | `c072a61e` |
| 132 849 up to the EEA threshold | Gemeinden and public-law bodies | open or non-open procedure, national notice in German in the official organs | ÖAWV Art. 15, 17 Abs. 1 | `16577c4e` |
| from 132 849 (EUR 140 000) | Regierung (Land), goods and services | EEA procedures, TED | Kundmachung LGBl. 2026 Nr. 105, Anhang 1 | `d9c59404` |
| from 204 967 (EUR 216 000) | Gemeinden and public-law bodies, goods and services | EEA procedures, TED | same | `d9c59404` |
| from 5 127 994 (EUR 5 404 000) | everyone, works | EEA procedures | same | `d9c59404` |
| from 409 935 (EUR 432 000) | utilities (water, energy, transport, post) | ÖAWSG EEA procedures | LGBl. 2026 Nr. 106, Anhang 1 | `8cf43958` |

- **WTO GPA:** CHF 230 000 for the Regierung and CHF 350 000 for Gemeinden `d9c59404`.
- **For the Land there is no national band:** its EEA threshold (CHF 132 849) equals the negotiated-procedure limit. Above CHF 100 000, a state body either negotiates below CHF 132 849 or goes straight to TED. This is our reading of Art. 25 with Anhang 1 ⚠; no page states it as one rule.
- **Subsidised private bodies,** such as a rescue association buying with state money, must follow the below-threshold rules when "mindestens zu 30 % vom Land Liechtenstein, den Gemeinden oder Einrichtungen des öffentlichen Rechts subventioniert werden, wobei die Subvention mindestens 300 000 Franken betragen muss", or when the subsidy is more than 50 % (ÖAWV Art. 4) `16577c4e`. Below that, a rescue association buys as it likes ⚠ (its own statutes were not read).

### Internal signing limits in a Gemeinde (Gemeindegesetz)
- The Gemeindevorsteher may spend "im Einzelfall bis zu 10 000 Franken", or up to CHF 30 000 if the Gemeindeordnung says so (Art. 52 Abs. 3) `c20379de`.
- Above that, the Gemeinderat decides. Its spending decisions above the cap in the Gemeindeordnung, which lies "von 100 000 Franken bis 300 000 Franken", can be put to a referendum by one sixth of voters (Art. 41) `c20379de`. Each Gemeinde's own cap was not read ⚠.
- One-off spending above 35 % of operating income goes to the Gemeindeversammlung (Art. 40 Abs. 4) `c20379de`. No drone purchase comes near this.
- Fire: the Feuerwehrkommission handles "die Begutachtung der Anschaffung von Feuerwehrgeräten", and the Kommandant handles "die Durchführung der beschlossenen Neuanschaffungen" (FWG Art. 13 to 15) `53c0c121`.

### Internal limits in the Landesverwaltung
Not found ⚠. The Finanzhaushaltsgesetz was not saved. Who signs inside the Landespolizei, and at what amount, is a gap (country map J).

### What changed in the last 24 months
- **EEA thresholds, 21 Mar 2026** (LGBl. 2026 Nr. 105, replacing LGBl. 2024 Nr. 52):
  - Regierung: EUR 143 000 / CHF 143 923 → EUR 140 000 / CHF 132 849 `425ee180`, `d9c59404`.
  - Gemeinden: EUR 221 000 / CHF 222 427 → EUR 216 000 / CHF 204 967.
  - The CHF values fell more than the euro values, because of the exchange rate.
- **ÖAWV Art. 25 Abs. 2 and 3, 21 Mar 2026** (LGBl. 2026 Nr. 107): the negotiated-procedure limit fell from CHF 143 923 (LGBl. 2024 Nr. 54) `ba2074a2` to CHF 132 849 `c072a61e`. It follows the state's EEA threshold.
- **Utilities thresholds, 21 Mar 2026** (LGBl. 2026 Nr. 106): EUR 443 000 / CHF 445 861 → EUR 432 000 / CHF 409 935 `03394c18`, `8cf43958`.
- **Unchanged:** the Direktvergabe limit of CHF 100 000 (since LGBl. 2008 Nr. 232; footnote 157 of the ÖAWV) `16577c4e`.

## Every way to buy

### 1. Direct award, up to CHF 100 000
**The likely route for a drone, and probably for one dock** ⚠ (no dock price on a saved Liechtenstein page). There is no notice. The only trace is a budget line, a Gemeinderat decision or an invoice.
- A Gemeinde fire brigade's request goes Kommandant → Feuerwehrkommission → Gemeinderat (budget), and the Vorsteher signs small amounts.
- For the Stützpunktfeuerwehr Vaduz, the Land pays, so the money is in the state budget ⚠ (budget not read).

### 2. Negotiated procedure without notice, below CHF 132 849
Several offers are asked for, and there is no publication. Contracts of this size leave no public trace beyond council minutes.

### 3. National tender (Gemeinden and public-law bodies, CHF 132 849 to 204 967)
Published in German in the "liechtensteinischen amtlichen Publikationsorganen" (ÖAWV Art. 17 Abs. 1) `16577c4e`, which is the eAmtsblatt on llv.li ⚠ (not saved; llv.li answers 403 to our plain fetch).

### 4. EEA tender on TED
Gemeinden publish fire-vehicle tenders on TED:
- Balzers Rüstwagen, estimated "500000 CHF" `68f0afe0`
- Mauren Rüstwagen, awarded "532500 CHF" `3a436867`
- Planken RLF, "650000 CHF" `06f5385e`

The Landespolizei bought a KVMA network for "330398 CHF" `040d4c1f`. A multi-dock network or a drone service contract would land here.

### 5. Frameworks and central purchasing
- Allowed: "Auftraggeber können Bau-, Liefer- oder Dienstleistungsaufträge aufgrund einer Rahmenvereinbarung vergeben" (ÖAWG Art. 5b) `0eb7a823`.
- Call-offs only by "jenen Auftraggebern, die in der Aufforderung zur Offertstellung eindeutig bezeichnet worden sind" (ÖAWV Art. 22a Abs. 2) `16577c4e`.
- Central purchasing bodies may be used (ÖAWG Art. 2a), and joint buys are allowed (Art. 2b) `0eb7a823`.
- No Liechtenstein framework for drones and no central purchasing body was found ⚠. One thing to check: whether Liechtenstein bodies are named buyers in Swiss frameworks, since the Landespolizei sits in the Swiss police commanders' conference (KKPKS) `466d007e`.

### 6. Rental, leasing or a service
These are services under the same bands. No example found ⚠.

### 7. Gifts, sponsors and foundations
- The Stiftung AP3 Luftrettung Liechtenstein funds rescue equipment and training ("Einrichtungen und Organisationen des Landes unterstützen, welche sich ebenfalls der Rettung von Menschenleben widmen") `3db3d4d0`.
- The rescue associations live on donations and members (Wasserrettung `6eee6cf0`, Rettungshunde `44028a1d`).

This is a realistic route for a SAR drone, with no tender at all.

### 8. Security exception
The law does not apply when "der Schutz wesentlicher Sicherheitsinteressen des Landes Liechtenstein nicht durch weniger einschneidende Massnahmen ... gewährleistet werden kann" (ÖAWG Art. 5 Abs. 1 Bst. b) `0eb7a823`. There is no separate defence and security procurement law (not found ⚠). Counter-drone is kept secret `eb34bd0b`, and it is not DFR anyway.

### 9. Complaints
Not researched ⚠.

## Step by step: a Gemeinde fire brigade gets a drone
1. The Kommandant and the Feuerwehrkommission ask for it (FWG Art. 13–15) `53c0c121`. The equipment must meet the Regierung's technical rules (Art. 18a) `53c0c121`.
2. The Gemeinderat puts it in the Voranschlag (budget). Council minutes are public on most Gemeinde sites ⚠ (not mapped).
3. If it costs CHF 100 000 or less, it is a direct award. The Vorsteher signs up to CHF 10 000 (or 30 000), and above that a Gemeinderat decision covers it.
4. The pilots need permission from the Swiss BAZL and the Amt für Hochbau und Raumplanung (LFG) `a1f64a61`, `eb34bd0b`.

## Police and state offices
- The Landespolizei and the ABS buy as the Land: Direktvergabe up to CHF 100 000, negotiated up to CHF 132 849, then TED.
- The Landespolizei's unit "Polizeitechnik & Infrastruktur" (2025 reorganisation) `466d007e` is the likely owner of a drone purchase ⚠.

## Rescue organisations and EMS
- They are private bodies and outside procurement law unless subsidised as above.
- The LRK's Rettungsdienst works under a government mandate (country map B) `226db75b`. Its funding terms were not read ⚠.

## Who to know (public titles only)
- **Police:** Polizeichef Jules Hoch `466d007e`, also deputy chair of the Landesführungsstab `6da7126e`.
- **Civil protection:** the head of the ABS, Emanuel Banzer `6da7126e`. Günther Hoch, the ABS fire contact on llv.li `5bd1a9ce`.
- **Fire:** each Gemeinde's Feuerwehrkommandant (FWG Art. 15) `53c0c121`. The Kommandant of Feuerwehr Vaduz matters most, because of the Stützpunkt ⚠ (name not on a saved page).
- **Champions with drones:** none found.
