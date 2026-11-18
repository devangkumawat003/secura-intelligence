# Italy sweep (12 Nov 2026): sources the tools could not fetch

To add one, open the page, copy the text (or download the file), and use **Add source › Pasted text** (or **Upload file**) with the address as "where it came from". The Phase 0 list in `docs/research/it/manual-sources.md` still stands; only new items are here.

| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | acquistinretepa.it (Consip) "Scheda Altri Bandi" pages found by a drone search (idBando b1c1dfd331582cd1, a51ddd96ece3e4bb, a1611975d1ff5a40, 044b4360fb5d067b) | Script app: the saved copies hold no notice text (`863363ad`, `b8c6ef6b`, `3d67bbde`, `4a74c404`) | Which buyer, what drone or dock, value |
| 2 | Carabinieri CUFA "N. 35 DRONI CCTASE" (cufaa_7_50_2025, ANAC B9A940F6F9) | Saved page holds only the title (`30732f86`); the attached act was not reached | Drone model and price for the Carabinieri forestali |
| 3 | quadricottero.com tag pages "dock per droni", "DJI Dock 3", "Italia" | A plain save keeps only the tag cloud (as in Phase 0) | Any Italian public body with a dock |
| 4 | lombardianotizie.online "Bando Polizia locale 2026" | HTTP 403 (as Phase 0); the Regione Lombardia bando pages saved as noise (`fde7076d`, `c0f5d0c2`) | Whether drones are an eligible item and which comuni were funded |
| 5 | poliziadistato.it/statics/10/3-gara-drone-capitolato-tecnico.pdf (Polizia di Stato drone tender, technical specification) | Scanned PDF, no text layer (pdf-save); the app's save refuses PDFs and Firecrawl answered 429 | Drone type, quantity, any dock or BVLOS requirement |
| 6 | vigilfuoco.it "Taranto, i Vigili del fuoco alla manifestazione MAM" | Our fetch failed ("Invalid character in chunk size"), Firecrawl answered 429 | VVF Taranto SAPR nucleus demo (low value) |
| 7 | Google News for the worklist | Google News answered HTTP 503 (unusual-traffic block) for long stretches on 12 Nov; see `sweep-notes.md` for how far it got | Re-run `gnews.mts it it-full-gn` with SKIP_LOGS=gnews-1.log when the block lifts |
| 8 | quadricottero.com/2026/11/il-drone-esce-dalla-scatola-sul-molo-lo.html ("Il drone esce dalla scatola sul molo: lo U-space di D-Flight alla prova nel porto di Bari", 10 Nov 2026) | Plain save kept only the tag cloud (`8d32463f`) | Who runs the box drone in the port of Bari (AdSP Mare Adriatico Meridionale?), the dock maker, BVLOS permit |
| 9 | quadricottero.com/2026/11/medicine-ustica-e-pacchi-alle-navi-in.html (Palermo port drones, U-space) | Same: tag cloud only (`4676c3eb`) | Port authority role, drone or dock maker |
