# Kosovo: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/xk-roster.json` (43 accounts: Kosovo Police, Emergency Management Agency (AME), Kosovo Customs, Kosovo Forest Agency, Ministry of Internal Affairs and 38 municipalities; 0 current people at the start). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:xk:events`, pages saved with AUTO_READ=0. Files in `docs/research/logs/events-2026-11-18/`: loader data `xk-events.json`; picks `xk-picks-1..3.tsv` with `xk-save-1..3.txt`; searches `xk-search-1..3.txt`; dry run and write in `xk-load.txt` (also `xk-load-dry.txt`, `xk-load-write.txt`).

**Totals loaded:** 7 event editions: 6 new series plus a 2024 edition in the existing series "IACP"; 6 people (all new contacts, created from the event pages); 8 appearances (1 speaker, 7 attendee); 3 account presences (2 delegation, 1 presenter); **2 of our accounts present** (Kosovo Police, Kosovo Customs).

Load notes:
- Nothing was skipped and the dry run showed no CHECK. After the write every saved series name was read back from the database and equals the loader file's event name.
- **Same event, second series (owner to merge):** "Annual Convention of Police Chiefs" 2025 (the Kosovo Police page's words) is the Europol event loaded by the Bosnia run as "European Police Chiefs Convention"; the fuzzy match stayed below the 0.6 join line, so a new series was created. Nothing was deleted.
- Gazmend Hoxha resigned as Director General later (press, `evropaelire.org`, not saved); his job is not verified.
- Kosovo is not a member of INTERPOL or DPPI SEE, so the regional INTERPOL and DPPI meetings loaded for Albania and North Macedonia do not include it. The Kosovo Police goes mostly to US events (IACP, DEA's IDEC, NIAIA), supported by ICITAP and INL.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| IACP | IACP | Yearly, October | Boston, US (2024) | Police chiefs, 100+ countries | 2024 (18 to 23 Oct) | `6bb0449e` |
| Annual Convention of Police Chiefs (European Police Chiefs Convention) | Europol with the Danish EU Presidency | Yearly, September | The Hague, NL | Police chiefs of EU and partner states | 2025 (23 to 24 Sept) | `6d5831b0` |
| IDEC (39th International Drug Enforcement Conference) | DEA | Yearly | Nashville, US | Drug enforcement officials, 130+ countries | 2025 (26 to 28 Aug) | `a1493193` |
| NIAIA (annual conference) | National Internal Affairs Investigators Association | Yearly | Louisville, US | Internal affairs investigators | 2025 (Aug) | `e7c2ce74` |
| SWIRPO (senior police leaders' conference on human rights rules) | ICRC and the Colombian National Police | One-off | Bogotá, CO | Senior police from Latin America, Africa, Asia | 2025 (6 to 11 Apr) | `9464fad0`, `1b2d0bb8` (Serbian copy) |
| roundtable on gender equality (Association of Women in Kosovo Police) | AWKP with the OSCE Mission in Kosovo | One-off | Prishtina | 48 participants, police and partners from UK, DE, NL, ME, AL | 2026 (June) | `7cf1b708` |
| Këshillit të Organizatës Botërore të Doganave (WCO Council, 147th and 148th sessions) | World Customs Organization | Yearly, June | Brussels, BE | Customs directors general | 2026 (25 to 27 June) | `48f7e6b8` |

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Kosovo Police | Gazmend Hoxha | Drejtori i Përgjithshëm i PK-së | IACP 2024; SWIRPO 2025 | attendee; speaker | `6bb0449e`, `9464fad0` |
| Kosovo Police | Veton Elshani | Nënkolonel | IACP 2024 | attendee | `6bb0449e` |
| Kosovo Police | Bajram Shabani | Kapiten | IACP 2024 | attendee | `6bb0449e` |
| Kosovo Police | Fehmi Hoti | zëvendësdrejtori i përgjithshëm i Policisë së Kosovës | European Police Chiefs Convention 2025; NIAIA 2025 | attendee (led the delegation); attendee | `6d5831b0`, `e7c2ce74` |
| Kosovo Police | Reshat Murseli | Drejtor i Drejtorisë për Hetimin e Trafikimit të Narkotikëve | IDEC 2025 | attendee | `a1493193` |
| Kosovo Police | (account) | | IACP 2024; European Police Chiefs Convention 2025; AWKP roundtable 2026 | delegation; delegation; presenter | `6bb0449e`, `6d5831b0`, `7cf1b708` |
| Kosovo Customs | Agron Llugaliu | Drejtori i Përgjithshëm i Doganës së Kosovës | WCO Council 2026 | attendee | `48f7e6b8` |

Top events by our accounts present: every edition has one account (Kosovo Police in 6, Kosovo Customs in 1).

People seen at the most events: Gazmend Hoxha (2), Fehmi Hoti (2).

## Drone people

None. No person on a saved Kosovo page has a drone title or a drone talk. The police drone news found (US donation of drones, drone road checks) are handovers and patrols, not events.

## Not found

- **Accounts searched, no event found:** Emergency Management Agency (only press conferences, and a 2025 working group on the national response plan with General Director Gent Metaj, `066fec5f`, a working group, not loaded), Ministry of Internal Affairs (minister Xhelal Sveçla at a fire cadet graduation, Jan 2026, `6ad381da`, a ceremony), Kosovo Forest Agency, all 38 municipalities.
- **Events checked with no account of ours named:** OSCE conference on electoral participation, Oct 2026 (`4aeae537`), Cyber Security and Privacy conference, Prishtina, Nov 2026 (`809d9f87`), CEFTA Week 2025 (`a4b2555c`, `079090e5`, no names), HAPE project 2026 trainings (`c145f323`, trainings), POINTPULSE police integrity conference, Belgrade (`7a12b3d4`, civil society only), Washington Western Balkans ministerial conference (`4c4e9ba2`, Kosovo absent), AKSP 5th international conference, Nov 2026 (`7f50f08f`, call for papers).
- **Outside 2024 to 2026, not loaded:** IACP Dallas 2022 (`7f6dc60e`), "Mobilizing Law Enforcement Efforts to Defeat ISIS", Washington 2018 (`5208918a`), regional police directors' conference, Prishtina 2018 (`59d0ea28`), AKSP conferences 2020 to 2022 (`143560c9`), road safety conference 2020 (`fc8d3110`).
- **Events abroad:** no Kosovo agency person appears in the other countries' events files. The North Macedonia run's regional conference on high-risk criminal networks (no date) lists Kosovo among the participants without names.

## Competitors exhibiting

None found on a saved page.

## Manual sources

Added to `docs/research/xk/manual-sources.md` (E1 to E4): the blocked kosovopolice.com IACP item, the AKSP news item with a redirect loop, police and customs social media, the AKSP 2026 conference programme.

## Searches run

Firecrawl `web-search.mts`: 27 queries in 3 batches (`xk-search-1..3.txt`, no country filter), 19 in Albanian, 3 in Serbian and 5 in English. WebSearch: 0. Pages saved: 23 new, 2 failed (kosovopolice.com 403, aksp-ks.net redirect loop).
