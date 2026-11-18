# Partner events research (owner, 18 Nov 2026)

Owner's ask: "for all the events we are finding we also have to find if our partners are also there", "where do our partners go, which events", partners "present or have a booth or exhibiting or speaker panels". Partner-led marketing: Secura goes to market at events with its partners. Milestone was done first (`docs/research/partners/milestone-events.md`, the worked example). The owner: "be very careful and we have to be sure that the data is true."

Partners live in the app (S-local-58): `/partners`, table `partner`, list exported in `docs/research/partners/partner-list.tsv`, batches `docs/research/partners/batch-*.tsv`.

## Rules that never bend

- **Evidence or nothing.** Every row comes from a page saved with `COUNTRY=<event cc, or XX> FEED=partner-events AUTO_READ=0 $R scripts/research/save-web-picks.mts <picks.tsv>` (TSV: url<TAB><empty><TAB>lang). Read the saved text with `page-text.mts <id>`; every name, role, booth, title and date is quoted exactly from it. A page only looked at is not evidence.
- **Right company.** Same legal name or website as the partner. A namesake is not a match. A partner's reseller or distributor on its stand is the reseller, recorded as a note.
- **Role only as the page states it:** exhibitor (booth / stand), sponsor, organiser, presenter (the company itself presents), delegation. A named partner person speaking is an appearance (speaker / panellist, moderators as panellist with topic "moderator: …"). "Participant", award winner and logo-only pages are notes, not rows.
- **Dates only when the page states them.** "We will be at …" before the event = status `announced`; a recap = `held`.
- **No LinkedIn, logins, paywalls, bot-check solving.** Social-only events go to `docs/research/partners/manual-sources.md`.
- Plain words, standard labels only, no em or en dashes in prose (CLAUDE.md).

## Sources, in order

1. The partner's own website: events / news / blog / press pages, "meet us at", "visit our booth", webinars with a physical venue, their own customer or partner days.
2. Organisers' exhibitor lists, floor plans, sponsor pages and programmes that name the partner.
3. Press and trade press recaps; the event's own news.
4. The events already in the app (`docs/research/*/events.md`, `milestone-events.md`): check whether the partner is on those saved exhibitor or sponsor pages.

Editions 2024, 2025, 2026 and announced 2027, worldwide. Search with `$R scripts/research/web-search.mts <cc|-> "<query>" …` (Firecrawl, owner approved) in the partner's own language first, then English; batch and pace for the per-minute limit.

## Output (one file per partner with at least one event)

`docs/research/partners/<slug>-events.json`, the loader shape (`scripts/research/load-partner-events.mts`):
`{ "partner": "<canonical name exactly as in partner-list.tsv>", "events": [{ "key", "item" (36-char page id), "otherItems"?, "name" (exact page words), "year", "start", "end", "city", "country", "role", "words" (the page words that show the role), "booth", "people": [{ "fullName", "title", "titleWords", "role", "topic", "item"?, "words"? }], "status": "held|announced" }] }`.

**Appearance proof and Pending review (S-local-63):** a speaker's or panellist's `words` are the exact page words that **name the person and show the role or session** ("Keynote: Jan Jansen, Milestone Systems"), on the person's `item` or one of the event's pages. The loader quote-checks them; with no `words` it uses the words around the name on the page that names them, and skips the appearance when the role cannot be shown that way. Every presence and appearance is written Pending review; a person keeps or undoes it on the event or partner page, and an undone row is never written again.

Per batch, `docs/research/partners/<batch>-events.md`: per partner the events table (event, edition, city/country, role, people, page id), partners with no event found (and what was checked), overlap with our accounts (events already in the app with our accounts present), notes (resellers on stands, competitors seen), manual sources, searches run.

Load: `$R scripts/research/load-partner-events.mts <file>` (dry run) then `--write`. Never write past a CHECK; `"join": true` only for the same event already in the app. After each write check that every saved series name equals the event name.

## RAM and tools

As in `events-research.md`: one script at a time, foreground, long timeout, no background jobs, AUTO_READ=0. `R="npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs"`. If a script fails to start on another session's TypeScript error, wait and retry; never edit app code.

## Which partners count (owner, 18 Nov 2026)

Owner's words: "websites partner page and the software integrations page those are our partners also from the hardware page on website only the drones, docks, ground robots count as partners". This replaces the earlier note of the same day that the integrations page did not count.

Partners are:

1. **Every company on secura.flytbase.com/partners.**
2. **The software integrations on secura.flytbase.com/integrations**, read from the page's hover labels ("Name · Category", saved as pasted text `80747be7-7cf4-48fe-a819-176f7200c677`). Software = the categories Live streaming, Dispatch (CAD), Alarms, UTMs, Detect and avoid, Flight safety, Flight logs, Data processing. Not partners: CCTV cameras, Motion sensors, Fire and smoke, Gate and fence, Acoustic sensing, Gunshot detection (the hardware page lists gunshot detection under Security Sensors). **AVSS** is left out: the strip says "Flight safety", but the hardware page lists it under Payloads (parachutes).
3. **From secura.flytbase.com/supported-hardware, only the makers in the Drones, Docks and Ground Robots lists** (DJI; DJI, Heisha, Hextronics, Hollyway, Starling; Unitree). The lists come from the page's embedded data, saved as pasted text `8975cdc1-1a1d-4e6c-820f-9c5615aeba12`. Payloads, cameras and sensors are not partners.
4. **The CRM partner list.**

Never FlytBase itself (FlytBase Flex is ours). A company in two lists has one partner row. Held for the owner, not linked: Avigilon Alta (vs Avigilon, 0.69) and uAvionix Iris (vs uAvionix, 0.64). Intake: `scripts/research/partners-from-site-lists.mts`, log in `docs/research/partners/intake-load.txt`.
