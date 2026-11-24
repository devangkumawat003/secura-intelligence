# G5 batches: series already in the app (owner, 23 Nov 2026: full treatment)

Read `BRIEF.md` first, then the worked examples `batch-4/`, `batch-14/`, `batch-G5-1/`, `batch-G5-2/` and `batch-G5-3/` (`notes.md`).

1. **Know what's there.** Read what the app already holds for each series with a read-only script: editions, dates, presences, appearances, sessions and agenda checks. `list.md` group 5a and 5b gives each series' row.
2. **Fill only the gaps:**
   - missing editions 2024, 2025, 2026 and the next announced edition, with dates from the organiser's own site
   - exhibitors, sponsors and speakers, checked with `scripts/research/match-event-lists.mts --all` (it also matches 3-letter names such as DJI and ADT) against Tier 1-2 DFR accounts, partners (priority partners first) and SSP accounts
   - agenda sessions on the ten topics
   - competitors, as notes
3. **Rules:**
   - A distributor's stand that carries the DJI brand is the distributor, not DJI.
   - A one-off event gets no invented editions; say that it is one-off.
   - Search in the local language first.
4. **Series links:**
   - The loaders can link an edition to a series with a similar name. Check every edition id after a dry run, and pin the right series with `joinSeries` or `newSeries`.
   - Never fix rows with direct table updates. Use the loaders, or note the problem for the owner.
5. **Tools:**
   - The loaders write quote-checked rows as kept.
   - Local Firecrawl runs at http://127.0.0.1:3012. If its search times out, use WebSearch or WebFetch to find pages, but still save the evidence with `save-web-picks` or `save-rendered-picks`.
6. **Output:**
   - Write `batch-<id>/notes.md` as you go, plus the load logs.
   - At the end, mark the batch done in `QUEUE.md`.
   - Final report under 250 words: per series, what was added (editions; accounts and partners per edition; sessions by topic), competitors, what could not be proven, and loader skips.

**Which accounts count (owner, 18 Nov 2026, restated 23 Nov):** every one of our accounts present at the event counts, any tier, scored or not (the tier list keeps changing). Run the matcher with `--all`. Skip only namesakes and companies we do not hold.
