# Partner events, priority partners in the Middle East, Africa and Australia (22 Nov 2026)

Scope: the four partners the owner flagged priority on 22 Nov 2026 outside Europe: AISC (AE), FS Systems (ZA), Fusion Integrated Solutions (Qatar) and MSS Security (AU). The question for each: where is it an exhibitor, sponsor, organiser, presenter or speaker, for editions 2024, 2025, 2026 and announced 2027. NestGen was already loaded (AISC and FS Systems speakers at NestGen 2026) and is not repeated. Method: `docs/research/method/partner-events-research.md`.

How this was done:
- Each partner's own site first (news feed or sitemap, every post from 2024 on), then organiser pages and press.
- Every loaded row comes from a page saved in the app (feed `research:<cc>:partner-events`, AUTO_READ=0), quoted from the saved text and checked by the loader's quote check (0 misses).
- Files: `fs-systems-events-2026-11-22.json`, `mss-security-events-2026-11-22.json`, `fusion-integrated-solutions-events-2026-11-22.json`. Loader output: `priority-mea-2026-11-22-load.txt`.

## Summary

- 3 of 4 partners have new events with proof: 9 presences on 9 editions (2 editions already in the app, 7 new editions in 5 new series).
- Presences: exhibitor 3, sponsor 3, organiser 2, presenter 1. All written Pending review.
- People: 1 new contact at FS Systems (Francois De Wit, Head of Technology). No speaker appearances.
- Years: 2024: 5 rows, 2025: 3, 2026: 2. No 2027 edition with one of these partners named was found.
- AISC: nothing new found.

## Events by partner

Page ids are the first 8 characters of the `source_item` id; the JSON files have the full ids.

<!-- table -->
| Partner | Event (page words) | Edition | City, country | Role | Booth | People named | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FS Systems | HEFMA Conference | 2024 (14 to 17 Oct) | University of Mpumalanga, ZA | exhibitor ("FS exhibited at this year's conference") | - | none | held | `d1b60e53` |
| FS Systems | CAMPROSA | 2024 (6 Oct) | Bloemfontein, ZA | exhibitor ("The technology showcased at out stand included the DJI Dock 2") | - | Francois De Wit, Head of Technology, "presented solutions" (contact only, see notes) | held | `88c952c1` |
| FS Systems | AfricaCom | 2024 (12 to 14 Nov) | Cape Town, ZA | exhibitor (on the Canadian Pavilion, for Sera4) | Canadian Pavilion | none | held | `dd317569` |
| FS Systems | Client & Supplier Event (its own customer event) | 2024 | Cape Town, ZA (a second one in Johannesburg) | organiser | - | none | held | `be2faec6`, `48be4721` |
| FS Systems | Client & Supplier Event (its own customer event) | 2025 | Cape Town, ZA (a second one in Johannesburg) | organiser | - | none | held | `131f9502`, `340a907d` |
| FS Systems | HEFMA Conference | 2026 (12 to 15 Oct) | Gaborone, BW | presenter ("Dorian's presentation, delivered alongside Tarryn Fortune from Gallagher Security") | - | Dorian (no surname on the page, not added) | held | `b045ac52` |
| MSS Security | TEFMA conference | 2024 | Bundoora (La Trobe University), AU | sponsor ("As proud sponsors of the Security Stream") | - | none | held | `a3f6af2d` |
| MSS Security | Security Exhibition & Conference (ASIAL) | 2025 | AU | sponsor (Gala Dinner sponsor) | - | none | announced | `ceccf350` |
| Fusion Integrated Solutions | Milipol Qatar | 2026 (20 to 22 Oct, in the app) | Doha, QA | sponsor ("as a Diamond Sponsor", group presence of Fusion Technology and Fusion Integrated Solutions) | - | none | held | `c9dc691b` |
<!-- /table -->

## Partners with no event found

| Partner | Website | What was checked |
| --- | --- | --- |
| AISC | aisct.sa (Atheeb Integrated Solutions Company for Technologies, part of Atheeb Group, Saudi Arabia; the app has the account under AE) | Its News and Gallery pages load by script and show only the menu to our fetch (manual sources). Web search in English and Arabic for AISC, Atheeb Integrated Solutions and Arshad Bari with Intersec, Intersec Saudi Arabia, World Defense Show, ISNR, LEAP, NEOM: no page names it as exhibitor, sponsor or speaker. The only Atheeb hit is Atheeb Group as a sponsor of Gulf Research Meeting 2027, a research meeting run by another Atheeb company, not this partner. Many namesakes (American Institute of Steel Construction, aisc.sa construction start-up, Arabian Industrial Solutions Company, aisc.ae which redirects to Advanced Supply Chain) are not matches. |

## Overlap with our accounts

- **Milipol Qatar 2026** (Fusion Integrated Solutions, sponsor): 1 of our accounts present, the Cyprus Ministry of Justice and Public Order (delegation, Constantinos Fytiris attending).
- **Security Exhibition & Conference 2025** (MSS Security, sponsor): no account of ours; Milestone Systems (partner) exhibited.
- The 7 new editions (HEFMA, CAMPROSA, AfricaCom, FS Systems' Client & Supplier Event, TEFMA) have no account of ours. They are higher-education, telecoms and customer events in southern Africa and Australia.

## Notes

- **FS Systems and FS Systems International:** the Mining Indaba exhibitor entry is "FS Systems International Ltd" (www.fsi-systems.com), which calls itself "FS Systems ... a leading Systems Integrator in Africa" and names the same partners (Motorola Solutions, Gallagher Security) as fs-systems.co.za. It is the same group, but the saved copy has no year, so it is not loaded (manual sources).
- **FS Systems shows the DJI Dock 2 at events:** at CAMPROSA 2024 on its stand, and live at both 2024 Client & Supplier Events ("live demonstration of our DJI Drone Dock 2 solution"). Its July 2026 news post describes a FlytBase-powered dock deployment at Kansanshi (Zambia), the subject of its NestGen 2026 talk.
- **Francois De Wit (CAMPROSA 2024):** the page says he "presented solutions that can proactively protect people and assets on campuses", which may be a talk or a stand demo. Loaded as a contact at FS Systems, not as a speaker.
- **CAMPROSA date:** the page gives "the 6th of October" with no year; it was published 17 Oct 2024 and says "16th year", so it is read as 2024.
- **Client & Supplier Event:** FS Systems runs it twice a year, Cape Town then Johannesburg. One edition per year is loaded (city Cape Town); the Johannesburg posts are attached as second pages. Sponsors named in 2024 include Avigilon, Gallagher Security, Kenai, Sera4, Technoswitch, Turnstar Systems, Carrier and Oculus Innovations.
- **HEFMA 2026:** the presenter "Dorian" has no surname on the page, so no contact was made. The co-presenter Tarryn Fortune is from Gallagher Security, not a partner.
- **AfricaCom 2024:** FS Systems was on the Canadian Pavilion as Sera4's master distributor; Grace Sibeko (FS Systems) is in a photo caption with no title or role, not added.
- **Milipol Qatar 2026:** the sponsor is Fusion Group Holding, with Fusion Integrated Solutions named as part of the "one group presence". Loaded under Fusion Integrated Solutions on those words. The 2024 exhibitor entry (stands E009 and J019) is still only in manual sources.
- **MSS Security, Security Exhibition & Conference 2025:** the sponsorship is of the Gala Dinner, "a highlight in the ASIAL Security Exhibition & Conference". The post is dated 27 Aug 2025 and says "this year's", so status is announced. MSS's 2023 and 2022 posts are out of range. Its David Cheatham joined the ASIAL board (1 Jul 2025), a board seat, not an event.
- **Seen, not loaded (role not stated or not a target event):**
  - FS Systems at ISC West 2024: its CEO visited (`e5602625`), attendance only.
  - MSS Security at the Aviation Careers Expo 2024, Ballina Byron Gateway Airport (`de9c0c0b`): Adam Motum (Business Manager) on a panel and Lisa Blackburn (General Manager for Queensland) presenting, to Year 10 to 12 students. A school careers day, not an event for Secura; note only.
  - MSS Security at Canberra Airport Open Day 2026 (security contractor with a marquee), Beef Australia 2024, Australian Open, Melbourne Cup and the Australian Grand Prix (security contractor), and the 2026 Australian OSPAs (award only): notes.
  - Habitat Security, MSS's Indigenous joint venture, exhibited at Supply Nation Connect 2024 and attended Connect 2025: a different company, note only.
  - Fusion Technology at DIMDEX 2026 (`430f92d3`): "participating", a sister company.
- **Competitors seen:** none on these pages.

## Manual sources

Under "Priority partners pass of 22 Nov 2026 (Middle East, Africa, Australia)" in `manual-sources.md`: AISC news page (loaded by script), FS Systems International at Mining Indaba (year not shown), Fusion Technology at DIMDEX 2026, MSS Security social channels.

## Searches run

- Partner sites read in full from their feeds or sitemaps: msssecurity.com.au (every post 2024 to Nov 2026), fs-systems.co.za (blog feed, 20 posts 2024 to 2026), fusiongroupholding.com (media pages 1 to 4, Jan 2025 to Nov 2026), aisct.sa (home, news, gallery, partners; script-loaded).
- Session web search: 17 queries (AISC, Arshad Bari, Atheeb Integrated Solutions in English and Arabic, NEOM, Intersec, World Defense Show, ISNR; FS Systems with Securex, Mining Indaba, Electra Mining; Fusion Integrated Solutions and Milipol Qatar 2026 sponsors; MSS Security with ASIAL Security Exhibition & Conference and conferences).
- Firecrawl (`web-search.mts`): 1 run, stopped; Firecrawl answered "no credits left" on the first query.
- Pages saved this pass: 15 (ZA 9, BW 1, AU 3, QA 2). One is a Wayback copy (Mining Indaba) because the live page answers 404.

## Pass 2 (local Firecrawl)

Same rules and method, with the owner's self-hosted Firecrawl (SearXNG search, `FIRECRAWL_BASE_URL=http://127.0.0.1:3012`) for search and for saving. New files: `fs-systems-events-2026-11-22-pass2.json`, `mss-security-events-2026-11-22-pass2.json`, `aisc-events-2026-11-22-pass2.json`, `fusion-integrated-solutions-events-2026-11-22-pass2.json`. Dry runs and writes are appended to `priority-mea-2026-11-22-load.txt` (0 skips, 0 failures). Every series name was checked after the write.

### New rows

<!-- table -->
| Partner | Event (page words) | Edition | City, country | Role | Booth | People named | Status | Page |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AISC | World Defense Show | 2024 (4 to 8 Feb) | Riyadh, SA | exhibitor (in Atheeb Group's booth, "represented by its subsidiaries Pannesma Company Limited and Atheeb Intergraph Saudi Company (AISC)") | Atheeb Group booth | none | held | `ea6950f7` |
| AISC | World Defense Show | 2026 (8 to 12 Feb) | Malham, SA | exhibitor (Atheeb Group pavilion, "Atheeb Group and its subsidiaries demonstrated their expertise through interactive exhibits ... drone systems") | Atheeb Group pavilion | none | held | `75fe707d` |
| FS Systems | Western Cape Cluster Seminar (CAMPROSA Western Cape cluster) | 2025 (14 May) | Hazendal Wine Estate, Western Cape, ZA | speaker | - | Alistair Witbooi: "Drone Technology & Digital Support Services" | held | `546400ef` |
| FS Systems | CAMPROSA | 2025 (5 to 9 Oct) | George, ZA | sponsor and presenter ("Sponsor Presentation: FS- Systems- "Smart Campuses, Safer Students: Real-World AI in Action"") | - | none | announced | `7aa8f068` |
| FS Systems | WESTERN CAPE CAMPROSA CLUSTER MEETING (joined to Western Cape Cluster Seminar) | 2026 (20 May) | Lentelus, ZA | speaker | - | Alistair Witbooi and Robert Peacock: "Drone technology and operational functionality" | held | `0b386cb0` |
| MSS Security | AAA National Conference (Australian Airports Association, with Industry Expo) | 2025 (1 to 4 Dec) | Gold Coast, AU | speaker | - | Gregory Neyland, Head of Aviation and Emerging Technologies: "Securing the airport perimeter using drone technology" (Aviation Security Stream, 2 Dec, with Delfina Lanzilli of Lower Eyre Council) | announced | `94f09157` |
| MSS Security | Security Exhibition & Conference (ASIAL) | 2026 (Gala Dinner 3 Sep) | Sydney, AU | sponsor ("The 40th Gala Dinner, proudly sponsored by MSS Security") | - | none | announced | `f0f59830` |
| Fusion Integrated Solutions | Milipol Qatar | 2026 (20 to 22 Oct) | Doha, QA | exhibitor (organiser's exhibitor page, listed as "Fusion Integrated Solutions/ Fusion Q Technology.") | H042 | none | held | `2044dfaa` |
<!-- /table -->

Totals for pass 2: 8 table rows on 8 editions, written as 6 presences (exhibitor 3, sponsor 2, presenter 1) and 4 speaker appearances on 3 editions; 3 new series (World Defense Show, Western Cape Cluster Seminar, AAA National Conference; CAMPROSA and the ASIAL and Milipol series already existed); 2 new contacts (Alistair Witbooi at FS Systems, Gregory Neyland at MSS Security); Robert Peacock linked as an existing contact.

### Notes for pass 2

- **AISC now has events.** Atheeb Group's own news pages name AISC at the World Defense Show 2024 and 2026 ("third consecutive participation"). The 2024 page calls it "Atheeb Intergraph Saudi Company (AISC)"; aisct.sa's About page is titled "عذيب انترجراف" (Atheeb Intergraph), so this reads as the earlier name of the same company. The stand is the Atheeb Group booth or pavilion shared with PANNESMA, not an AISC stand of its own. AISC also announced its cybersecurity services at WDS 2026 (`atheeb.sa` news, not saved; same edition).
- **The pass 1 note for AISC ("nothing found") is replaced by these two rows.** Atheeb Holding and Atheeb Intergraph attended LEAP 2024 (attendance only, note), and Atheeb Holding's CEO visited a stand at World Police Summit 2024 (visit only, note).
- **Gregory Neyland (MSS Security)** speaks on drone perimeter security for airports, the closest fit to Secura's use case found for MSS. The page's columns are interleaved in the saved text, so the proof words are his name and title; the session title and "MSS Security" sit in the next column lines of the same programme block.
- **Alistair Witbooi (FS Systems)** spoke at the CAMPROSA Western Cape cluster in 2025 and 2026, both times on drones; in 2026 with Robert Peacock (FS Systems' NestGen 2026 speaker). He also sits on the Western Cape cluster sub-committee (a committee seat, not an event role). An older HEFMA 2019 programme names him too (out of range).
- **CAMPROSA 2025:** FS Systems held a "Sponsor Presentation", so both sponsor and presenter are loaded from the same programme line.
- **Milipol Qatar 2026:** Fusion Integrated Solutions now has two rows on the edition: sponsor (group page, pass 1) and exhibitor, stand H042 (organiser page). The exhibitor entry is shared with sister company Fusion Q Technology.
- **MSS Security, ASIAL Gala Dinner:** the organiser's 2025 page (`8f01bc7d`, already in the app) confirms the 2025 sponsorship loaded in pass 1. "MSS Security to sponsor the 6th Annual Campus and Student Security Conference" (msssecurity.com.au) is dated 27 May 2014, out of range.
- **Seen, not loaded:** MSS Security at Canberra CareersXpo (careers fair exhibitor) and an "MSS Security ACT & Defence Open Day" (recruitment day): not target events. Fusion Technology (sister company) exhibited at Milipol Qatar 2024 with its own booth and a drone-in-a-box (fusion-qtechnology.com), with no Fusion Integrated Solutions role on that page. Securex South Africa award lists name FS-Systems among finalists (award only).
- **Pages saved that are not evidence (block or empty pages):** `d03122a1` (World Defense Show exhibitor page AC-009259: footer only, the entry loads by script), `4b5efb58` and `1b8a4bce` (aisct.sa news and gallery: menu only, even through the local Firecrawl). `www.aisct.sa/AboutUs` failed to save (HTTP 404). The AAA programme PDF (55 MB) was too large for save-web-picks and was saved with `pdf-save.mts` (text from the file itself).
- **Overlap with our accounts:** none of the new editions has an account of ours yet (World Defense Show, AAA National Conference and the CAMPROSA events are new to the app).

### Searches run in pass 2

- Local Firecrawl (`web-search.mts`): 45 queries in 5 runs. MSS Security (12: exhibitor, sponsor, speaker, booth, panel, ASIS Australia, Safeguarding Australia, ASIAL, Security Exhibition & Conference 2024 and 2026, Avalon), FS Systems (21: exhibitor, Securex, Mining Indaba 2025 and 2026, Electra Mining, stand, sponsor, speaker, DJI Dock, CAMPROSA, HEFMA, AAD, FS Systems International; then CAMPROSA, Mining Indaba, Securex and HEFMA lists), Fusion Integrated Solutions (10, English and Arabic: Milipol, DIMDEX, sponsor, booth, drones), AISC (12, English and Arabic: Atheeb Integrated Solutions, aisct.sa, Arshad Bari, Intersec Saudi Arabia, World Defense Show, GITEX, LEAP).
- Pages saved in pass 2: 13 (AU 1 new PDF plus 2 already in the app, ZA 3, SA 5, QA 1); 3 of them are empty or script shells (above).
