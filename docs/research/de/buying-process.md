# How a German public-safety body buys a drone or a dock (process map)

Germany · 6 Nov 2026. Every line cites a page saved in the app (`source_item` id, first 8 characters; full ids in `thresholds.json` and at the end). Open one with `./scripts/research/sweep.sh show DE <full id>`. ⚠ = not confirmed on an official saved page. Money is EUR without VAT. Saved searches: `de-p1-law-bund`, `de-p1-law-laender`, `de-p1-law-intern`, `de-p1-law-frame` (plus Phase 0 pages from `country-map.md` block E).

## Status (6 Nov 2026)
All 22 bands in `thresholds.json` pass the code quote check (`scripts/research/quote-check.mts`, 22/22). Open: SN (no current official text saved), TH (official site behind a CAPTCHA; owner to add the ThürVVöA of 27 Mar 2025 by hand), BE (supplies band not on a saved page), SL Land bodies, and who may call off from the Kaufhaus des Bundes and LZN frameworks. Routes are tracked in `buying-tracks.md`.

## The money bands (in force 6 Nov 2026)

### EU thresholds from 1 Jan 2026 (BAnz AT 18.12.2025 B4) `b23d3b19`; tied to the directives by GWB § 106 `465a79de`
| Buyer | Supplies and services | Works |
| --- | --- | --- |
| Top and upper federal authorities | 140,000 | 5,404,000 |
| All other buyers (Länder, municipalities, Land police) | 216,000 | 5,404,000 |
| Utilities (SektVO) and defence/security (VSVgV) | 432,000 | 5,404,000 |

Before 2026: 143,000 / 221,000 / 443,000 / 5,538,000 (RP ministry table) `a93fc76a`.

### Below the EU threshold: Direktauftrag (no procedure) per buyer, supplies and services
| Buyer | Direktauftrag up to | Next band | In force | Page |
| --- | --- | --- | --- | --- |
| Bund | 50,000 (§ 55 (2) BHO) | | 1 Jul 2026 | `7761ff8c`, `5cd89cec` |
| Bund grant recipients | 15,000 | | to end-2027 at the latest | `4816c955` |
| BW Land | 100,000 (VwV Beschaffung) | up to 216,000 ⚠ KOINNO sheet | 1 Oct 2024 | `e51a5969`, `a3f86fb5` |
| BY municipalities | 100,000 | below EU threshold | Stand 1 Jan 2026 | `99a45b78` |
| BE | ⚠ 75,000 per trade blogs; AV text not saved | | Sep 2026 ⚠ | `60828fd0` (works only) |
| BB Land and municipalities | 100,000 | up to EU threshold | 17/18 Jun 2025 | `5482264b` |
| HB | 100,000 (works 500,000) | | 2 Oct 2026, to 31 Dec 2029 | `d9da7046` |
| HH | 5,000; vereinfachtes Beschaffungsverfahren below 100,000 | UVgO from 100,000 | Stand 07/2024 ⚠ | `b806284d` |
| HE | 100,000 (works 750,000) | | Vergabeerlass 12 Jun 2026 ⚠ unofficial copy | `e6fb6345`, `1d1522a8` |
| MV | 100,000 (works 150,000) | | 3 Mar 2026 | `386ff2f7` |
| NI | 20,000 | 100,000 restricted / negotiated | 27 May 2025 | `3c92f6c9` |
| NW Land bodies | 50,000 (works 100,000) | 100,000 | 1 Feb 2026 | `fdf836ed`, `8929448f` |
| NW municipalities | no Land limit (§ 75a GO NRW) | council bylaw | 1 Jan 2026 | `f72bfeea` |
| RP | 10,000 | 100,000 restricted / negotiated | Rundschreiben 31 Dec 2024 | `a93fc76a` |
| SL municipalities | 100,000 | up to EU threshold | 1 Jul 2025 | `9009fcde` |
| SN | ⚠ not found on an official page | | | |
| ST | 100,000 | below EU threshold | 7 Nov 2025 | `400d60c9`, `ae760f54` |
| SH | 50,000 (works 100,000) | 150,000 restricted / negotiated | 16 May 2026 | `5ed8bd6a` |
| TH | ⚠ blocked (CAPTCHA) | | ThürVVöA 27 Mar 2025 | |

So one dock set (DJI Dock 3 kits from about 20,000 retail, `fed6f248`) fits under a Direktauftrag almost everywhere; a dock network with service (VgV § 3: up to 48 months counted `b0cc7980`) usually goes above 216,000 and to TED.

### Changes in the last 24 months
NI 27 May 2025; BB 17–18 Jun 2025; SL 1 Jul 2025; ST 7 Nov 2025; EU thresholds and NW municipal freedom 1 Jan 2026; NW Land 1 Feb 2026; MV 3 Mar 2026; SH 16 May 2026; HE 12 Jun 2026; Bund 1 Jul 2026; HB 2 Oct 2026; BE Sep 2026 ⚠. Ending: BW limits 1 Oct 2027 ⚠; Bund grant recipients 31 Dec 2027; HB 31 Dec 2029.

## Every way to buy
1. **Direktauftrag** (bands above). Rotate suppliers ("Der Auftraggeber soll zwischen den beauftragen Unternehmen wechseln", § 55 BHO) `7761ff8c`.
2. **National procedures below the EU threshold** (UVgO; restricted or negotiated bands above). Notices on service.bund.de and Land platforms ⚠ (login for documents).
3. **EU procedures** (VgV) from 140,000 / 216,000, on TED.
4. **Utilities** (airports, ports): GWB § 102 (5) "Flughäfen, See- oder Binnenhäfen" `385d95b3`; sector buyers § 100 `fdafb062`; SektVO § 13 free choice of procedure `76563600`; threshold 432,000.
5. **Defence and security** (VSVgV): GWB § 104 incl. "Verschlusssachenauftrag … der nicht-militärischen Sicherheit" `40e59373`; restricted or negotiated with call (§ 11) `b0314f12`, without call in listed cases (§ 12) `d3211549`; Hessen police named DJI under § 15 VSVgV `10744958`.
6. **Frameworks and central buyers:** at most four years (VgV § 21 (6)) `da1a87dc`; central purchasing body allowed (GWB § 120 (4)) `33c42874`. Kaufhaus des Bundes: frameworks "um die Einkäufe der Bundesbehörden zu bündeln", tenders on evergabe-online.de `9f0eb6ae`, `8acf8ad3`; BeschA drone framework 0405/22/VV, up to 67 systems `0b9a399c`. Niedersachsen: the LZN buys for "alle Dienststellen der unmittelbaren Landesverwaltung" `0fc45298`; municipalities ⚠. BW police: PTLS Pol framework for DJI Matrice 4 TD `8598a8cf`. Who may call off: only buyers named in the notice ⚠ (VgV § 21 page).
7. **Joint and in-house** (GWB § 108) `21c25e52`.
8. **Rental / drone as a service**: valued over the term, up to 48 months (VgV § 3) `b0cc7980`; contractor needs its own flight permit `220f001c`.
9. **Innovation partnership** (GWB § 119) `4cac3142`; Bonn's Drohnenport `1ea885ae`.
10. **Exceptions**: negotiated without notice for compatible add-ons (VgV § 14) `897e25e2`.
11. **Complaints**: notice duty before signing (GWB § 134) `87f33b3a`; contract void without it (§ 135) `0c2c0382`; chambers § 156 `376306a6`, appeal § 171 `65329e0f`.

## Internal signing limits (samples)
| Body | Land | Alone | Page |
| --- | --- | --- | --- |
| Landkreis Barnim | BB | Landrat: supplies up to 200,000, works up to 400,000 | `aeace6fd` |
| Landkreis Bautzen | SN | Landrat: supplies up to 1 Mio. € | `038bc4c7` |
| Landkreis Reutlingen | BW | committees from over 150,000 to 1.5M | `ef6fd1b9` |
| Stadt Gütersloh | NW | committee decides awards above 30,000 (outside bound decisions) | `f788d684` |
| Stadt Moers | NW | Bürgermeister awards "in unbeschränkter Höhe" within the budget | `192bcd99` |
| Phase 0 samples | BW, BY, NW | Hermaringen 12,000; Weingarten 100,000; Neckarsulm 125,000; LK Ludwigsburg 350,000; LK Würzburg 100,000 ⚠ | `86b2500b`, `140ae26f`, `5d1a58bb`, `b1e6908d`, `65eb86b7` |
