# Wrong event rows: fixes (24 Nov 2026)

Owner, 24 Nov 2026, on "Rows that look wrong" in `../OPEN-QUESTIONS.md`: "Fix them". Every change went through the app's own audited RPCs and loaders, signed in as the delegated approver `p3-test-approver@flytbase.com`. No direct table writes. Page ids are the first 8 characters.

Script for the undos: `scripts/research/fix-wrong-event-rows-2026-11-24.mts` (dry run by default, `--write` to apply). It undoes sessions with `undo_event_sessions`, and appearances, presences and edition details with `undo_event_rows` / `undo_edition_details`. Logs: `load/undo-dry-1.txt`, `load/undo-write.txt`.

## What stops most of the undos

`undo_event_rows` and `undo_edition_details` change only rows that are still Pending review. Every wrong appearance, presence and website detail below was kept by a person on 18 to 22 Nov (`keep_event_rows` / `keep_edition_details`). The app treats that Keep as final (S-local-63, S-local-93). No RPC undoes a kept event row, changes a row's proof page or topic, or renames a person. `undo_event_sessions` is the only one that undoes kept rows. So 22 rows are **left for the owner**. Undoing them needs a schema change: an RPC that lets an approver undo a kept event row or detail, with a reason and audit. That would be a new S-local entry for the owner to approve. Nothing was worked around.

Where the edition already holds the right page as a newer kept website detail, the screen shows the right website. `v_edition_details` shows kept rows first, then the newest. This covers EMS 2025, Löggæsla 2024 and 2025, and Bogatajevi 2024. The wrong row is still in the table.

## Per item

### TEFMA 2024 (G5-29)
- Wrong: presence `f5a9af24` (MSS Security, sponsor, page `a3f6af2d`, MSS's post on a TEFMA event at La Trobe University, Bundoora). The edition's city was Bundoora, taken from that post.
- Done: **corrected the edition** from the organiser's TEFMA24 page `6d110b3a` ("TEFMA24 Annual Conference in Auckland, New Zealand from Sunday 15 September to Wednesday 18 September 2024"). Dates 15 to 18 Sep 2024 and city Auckland were set with `set-edition-dates.mts`. Website detail `388a3ffd` (tefma.com/events/tefma24-conference) was added with `load-edition-details.mts`. Logs: `load/tefma24-*`.
- **Left:** the MSS row `f5a9af24` is kept, so it could not be undone. No TEFMA24 sponsor list names MSS.

### Two Fuerteventura appearances (G5-20)
- Wrong: appearances `c6407c47` (David de Vera) and `68186eb2` (Lola García) on the 2026 summit. Their proof is `99792b26`, the Cabildo news on Aerial Cities 2026 (another event).
- The right page exists: the summit page `ab61c73c` names both at the opening.
- **Left:** both rows are kept. No RPC repoints a row's proof, and an undone row cannot be added again for the same person, edition and role.

### Proof from the wrong page (G5-9, G5-21, G5-19, G5-7)
| Row | Wrong | Right page in the app | Result |
| --- | --- | --- | --- |
| detail `9caf96c1`, EMS Europe Congress 2025 | website is the 2027 site (`d69e475c`) | `983e8ae2` emscongress2025.org (newer, shown) | left (kept) |
| detail `3f053bc7`, Löggæsla 2024 | website is the 2026 page (`8b22fe89`) | `18c506b1` …-2024 (newer, shown) | left (kept) |
| detail `0902b0cb`, Löggæsla 2025 | website is the 2026 page | `ffc69c47` …-2025 (newer, shown) | left (kept) |
| detail `2c830646`, Slovak municipal police conference 2025 | website is the 2026 programme PDF `31a5c37b` | none: no 2025 programme or organiser page (only ZNOMPS's invitation `72777b85` and Sereď Online `a3a1f8bb`) | left (kept) |
| appearance `a18741ef`, Miroslav Antal, same edition | proof is the 2026 programme `31a5c37b` | none | left (kept) |
| detail `414dabe4`, Pelastustoimen ajankohtaispäivät 2025 (Mikkeli) | website is the 2026 Pori page `23488437` | none: no 2025 page on pelastustoimi.fi or in the Wayback Machine | left (kept) |
| appearance `330c6319`, Marijana Klanac, Razvoj operativnih sposobnosti 2026 | proof `0801b587` is the "Vatrodojava i zaštita od požara" conference | not checked: no RPC can repoint it | left (kept) |
| detail `1bfe6a6b`, Droniada Future Forum 2024 | page `7b6e795b` holds the 2025 summary | none: the Wayback Machine has only a Nov 2025 copy; `4007d8aa` is a third-party report | left (kept) |
| detail `d60742f3`, Bogatajevi dnevi 2024 | website is the 2026 event page `04ca4de1` | `c87debe1` …-2024 (newer, shown) | left (kept) |

Same problem, noted in G5-9 but not in the open-questions list. All left (kept):
- Löggæsla appearances `2a3c1927`, `ac5eb133`, `ef26387a` and `52739157` cite `c35cbb4b`. That page covers the civil protection department's own conference, another event.
- EENA 2025 appearance `18170eaa` (Kimmo Kohvakka) cites the Palopäällystöpäivät 2026 brochure `088ae4b2`. The Ministry of the Interior (FI) presence `5661f725` on EENA 2025 uses the right programme.

### Wrong organisation or topic (G5-4, G5-5, G5-19)
- **Almedalen 2026, two speakers: fixed.**
  - The two event entries were saved as pasted text with `save-pasted.mts`:
    - `0adc437a` (search "low altitude economy")
    - `66314cdf` (search "lägsta pris")
  - The two sessions were reloaded from these pages with `load-event-sessions.mts` (`load/alm-sessions-fix.json`):
    - `ea3c36b1`: Peter Bryntesson, title "VD", organisation **FKG** ("Peter Bryntesson, VD, FKG")
    - `433b35bc`: Lars Sjöberg, title "Senior Advisor, expert upphandling", organisation **BYA** ("Lars Sjöberg, Senior Advisor, expert upphandling, BYA")
  - The old copies `49d06646` and `f74273a8` (page `6dd73825`, organisations "VD" and "expert upphandling") were undone with `undo_event_sessions`, reason naming the replacement page.
  - Speakers can only be fixed this way: `event_session_speaker` is unique per session and name, and no RPC updates one.
  - The first save attempt (`save-web-picks.mts`) kept the speakers but dropped the session titles, so those pages (`2c5d92a4`, `1864b40a`) were not used.
- Pelastustoimen tutkimuspäivät 2024 ("one Finnish 2024"): appearance `4f167b20` (Mika Kiiskinen) cites the Drone Seminar agenda `ea7c3d1e`. **Left** (kept). The Finnish Border Guard presence `556c45e7` uses the right page `86944768`.
- SPIK 2024: appearance `9c0987dd` (Peter Huber) has the topic "Gefahr aus der Luft …". The agenda `a1760298` puts him on "Nicht einfach eine ELS-Migration", and the drone talk is Hansjürg Inniger's. **Left** (kept; no RPC edits a topic). The wrong drone topic could count as drone work for him if event-talk auto-accept (S-local-97) is turned on.
- Stati Generali 2025: appearance `7f69f2b6` (Matteo Piantedosi) cites the FSP Firenze drone convegno `ffaacf84`. **Left** (kept).
- Dni Ministerstva vnútra SR 2026: attendee appearance `c3382557` (minister Matúš Šutaj Eštok) cites the C-UAS forum news `1995fb42`, another event. **Left** (kept).

### FETC (G5-26): undone
- 8 classroom and student STEM drone sessions on FETC 2026 were undone with `undo_event_sessions`. Each reason says it is a school drone session, not about public safety or security drones. Session ids:
  - `998451dd`, `83f5e46d`, `7925d130`, `45ba89e0`
  - `48d2198f`, `2578de0a`, `0bdee922`, `474bd2aa`
- The FETC 2026 programme check was reset to "published, 0 drone sessions" (`load-cadence-agenda.mts`, `load/fetc-agenda.json`), with a note.

### Senhive at BEDEX 2027 (batch 11)
- Presence `de86a413` (exhibitor, pasted profile `4dec073d` from the live list, which still holds the 2026 exhibitors). The 2026 row `b73f9099` (page `c1ff77df`) is right.
- **Left:** `de86a413` is kept, so it could not be undone. No 2027 booking was found.

### Dirk Bekke at FireSafety & Security Congres 2025: checked, the row is right
- Appearance `938d1371` cites BeveiligingNieuws `02848569`: "Dirk Bekke, voormalig lector mechatronica aan Saxion … de oprichting van NIMO Drone Security, samen met compagnon Alex Hermans".
- LUGN's own pages name the same two founders:
  - home page: "Twee oprichters … Alex Hermans … Dirk Bekke"
  - about page, saved `4fd938d2` (lugnsecurity.com/over-lugn/): "Als voormalig lector mechatronica richt Dirk zich binnen LUGN op …"
- It is the same person, and he is at LUGN, so the row stays.
- The LUGN sponsor presence `5dd3b336` on that edition has its own proof (`00c38549`, the sponsor page).
- No saved page says that NIMO Drone Security was renamed LUGN.

### EPK 2024 contact with "Prof Dr" in the name (rescan G5-1 to G5-6)
- Person `32839624`, "Prof Dr Thomas-Gabriel Rüdiger" (Brandenburg Police, title "Professor of"), appearance `7c7e034d` on European Police Congress 2024 (page `fac5da37`).
- **Left:** no RPC renames a person. The only app path is to create a second person and merge, and that was not done.

## For the owner
- 22 kept rows above need an approver undo for kept event rows and details (a new S-local RPC: reason, audit, never the Auto-accept user). The script lists them, and can be re-run once such an RPC exists.
- A person name edit RPC (or the merge route) for `32839624`.
