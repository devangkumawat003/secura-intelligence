# Vatican City: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show VA <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words, in Italian. Amounts are EUR; no saved page says whether they include VAT ⚠. The state is tiny, so this map is short on purpose.

## Summary
- **No drone, dock or DJI use by a Vatican body found.** The drones over the 2025 papal funeral were Italian ("droni di ultimissima generazione"; "sistemi anti-drone Rcd in dotazione all'Esercito e all'Aeronautica") `033e2b0f`. Counter-drone, and not Vatican, so not DFR.
- **Drone overflight is a crime:** whoever "senza autorizzazione, anche attraverso mezzi aerei a pilotaggio remoto manovrati dall'estero, sorvola il territorio" faces "la reclusione da sei mesi a tre anni o con la multa da euro 10.000,00 a euro 25.000,00" (decree N. DCCX of 19 Dec 2024, art. 3) `9f01a334`; converted into law on 15 Mar 2025 `e2f5fd7d`.
- **One buyer for police and fire:** the "Direzione dei Servizi di Sicurezza e Protezione Civile" "comprende il Corpo della Gendarmeria ed il Corpo dei Vigili del Fuoco" `64457825`.
- **Chinese-drone policy line: none found** ⚠.
- **Recommendation: one account, the Direzione dei Servizi di Sicurezza e Protezione Civile, on Google News watch, low priority; no DJI dock lead.** A dock would not fit the catalogue route: it excludes goods "di notevole contenuto tecnologico o che hanno un carattere innovativo" `0f1f8308`.

## A. Country basics
1. **Language:** Italian on every saved page `64457825`, `0f1f8308`.
2. **Levels:** one. The Governatorato provides, among other things, "alla sicurezza, all'ordine pubblico e alla protezione civile" `824ab11a`. No local buyers ⚠ (implied, not stated).
3. **Reforms:** "Legge Fondamentale dello Stato della Città del Vaticano, del 13 maggio 2023" `e2f5fd7d`; procurement regulation: "Il presente decreto entra in vigore il 1° gennaio 2021" `0f1f8308`.
4. **EU status:** not on a saved page ⚠.

## B. The accounts, per segment
- **Parent body:** Direzione dei Servizi di Sicurezza e Protezione Civile; "Alla Direzione è preposto il Comandante del Corpo della Gendarmeria"; it works "in collaborazione con la Guardia Svizzera Pontificia" `64457825`.
- **Police:** Corpo della Gendarmeria: "compiti istituzionali di polizia, compresi quelli di frontiera, nonché di polizia giudiziaria e tributaria" `fed05724`.
- **Fire and civil protection:** Corpo dei Vigili del Fuoco: "l'organico è composto da 30 Vigili, diretti da un Ufficiale Coordinatore" `dcce68e3`.
- **Swiss Guard:** a Holy See body, not saved ⚠.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
1. **Direct award:** the unit sends "una relazione ... al Segretario Generale per la successiva autorizzazione del Cardinale Presidente", then picks the supplier "valutando almeno tre offerte" (art. 33) `0f1f8308`.
2. **Unplanned buys:** "Il Cardinale Presidente ... può concedere l'autorizzazione per gli acquisti non previsti nei Piani singolari" (art. 37) `0f1f8308`.
3. Champion: the Gendarmeria Commander as head of the Direzione `64457825`; name ⚠.

## D. How the money flows
- Purchases follow yearly plans ("Piani singolari") and a "voce di spesa" `0f1f8308`. Budget: ⚠.

## E. Buying routes and money bands
- **Rule:** N. CCCLXXXVII, regulation implementing the "Norme sulla trasparenza, controllo e concorrenza dei contratti pubblici" of 1 Jun 2020 `0f1f8308`.
- **Small:** "Sono da intendersi di modico valore tutti gli acquisti di valore pari ad Euro 5.000,00" (art. 36) `0f1f8308`.
- **Catalogue:** standard goods "di importo inferiore ad Euro 40.000,00", not high-tech ones `0f1f8308`.
- **Auction:** "Per le gare sotto gli Euro 150.000,00" an invitation in the "Albo" to bid down (art. 34) `0f1f8308`.
- **Suppliers' register:** "Registrazione all'albo fornitori" on the tender portal `d5fd10f9`.

## F. Permissions to fly drones and docks
1. **Overflight:** see Summary (decree DCCX, art. 3) `9f01a334`, `e2f5fd7d`.
2. Who authorises flights, airspace shared with Italy (ENAC, ENAV), state drones: ⚠.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Law, agencies | vaticanstate.va | Governatorato | Laws as PDF, agency pages | Free | Blocks system folders (Joomla default) | PDF per act | `9f01a334` | PDF save | None |
| 2 | Procurement rules | ulsa.va | Holy See labour office ⚠ | Regulation text | Free | No robots file (`404`) | None | `0f1f8308` | Proof pages | None |
| 3 | Tenders | bandipubblicigovernatorato.va | Governatorato | Notices, supplier register | Login for suppliers | No robots file (`404`) | None | none | Manual | ⚠ Login |
| 4 | Media | vaticannews.va | Holy See | News | Free | **Forbids ClaudeBot, anthropic-ai and Claude-Web** (`Disallow: /`) | Google News | `033e2b0f` | Saved search | None |
| 5 | Media | ewtn.it | EWTN | News | Free | **Forbids ClaudeBot, anthropic-ai and Claude-Web** (`Disallow: /`) | Google News | `3760faef` | Saved search | None |
| 6 | Press office | press.vatican.va | Holy See | Bulletins | Free | Allows all, `Crawl-delay: 2` | ⚠ | none | Saved search ⚠ | None |

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Italian only. **Compared with the app's lists:** `VA` is not in `COUNTRY_LANGUAGE`, so the Vatican falls back to English; `VA: "it"` would give the Italian list, which has "vigili del fuoco" but not "Gendarmeria".

1. **Drone:** droni `033e2b0f`; "mezzi aerei a pilotaggio remoto" `9f01a334`; "sorvola" (overflies) `9f01a334`.
2. **Dock, DFR:** none seen ⚠.
3. **Agencies:** "Corpo della Gendarmeria", "Corpo dei Vigili del Fuoco", "Direzione dei Servizi di Sicurezza e Protezione Civile" `64457825`.
4. **Procurement:** "Affidamento diretto", "Albo Informatico", "modico valore" `0f1f8308`.
5. **Counter-drone (keep apart):** "anti-drone", jammer `033e2b0f`.

## I. Market context
- No drone or dock use by the Gendarmeria or Vigili del Fuoco found ⚠. Drones and counter-drone at papal events are Italian `033e2b0f`.

## J. Gaps and owner decisions
1. **Approve the recommendation:** one account on Google News watch, low priority.
2. **Approve** `VA: "it"` and "Gendarmeria" as an agency word.
3. **Gaps:** EU status; airspace rules with Italy; the tender portal (supplier login); the Swiss Guard.
4. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
- `1a409ff3` vaticanstate.va "Normativa generale": menu only.
- `3760faef` EWTN report on the 2024 decree: the decree itself `9f01a334` is cited (EWTN is cited only in block G).

## Full page ids
Every id cited above, in full (sorted):
```
033e2b0f-be5d-4f56-b471-4afb87e63dfd 0f1f8308-fd66-4f26-bd8e-e0cda4d6bae6
1a409ff3-7971-4c6e-8b41-54eadaa02554 3760faef-b9e6-4581-9ad5-9565a7476dd6
64457825-5fab-4af0-bb4b-7a0c87c0418d 824ab11a-b821-4031-b7e9-91ee675fc0f7
9f01a334-c750-44b4-a15f-ca8566d0658a d5fd10f9-5a44-48c5-bb11-ec490f0be6c9
dcce68e3-69dd-40c3-86aa-ae3dba7c9843 e2f5fd7d-8c42-4a49-9f75-516e66810ab3
fed05724-a3aa-4948-bdac-e091db031fad
```
