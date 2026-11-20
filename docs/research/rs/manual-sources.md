# Serbia: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are thin or cut copies already saved; do not cite them for more than they hold.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. mup.gov.rs and tangosix.rs name Claude agents in their robots.txt (recorded only). pravno-informacioni-sistem.rs (the official law portal) answers plain fetches with a script page and no text, so laws were saved from the parliament's adopted-law PDFs and the regulator's PDFs instead.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **MUP drone fleet and buys** | BIRN found almost no MUP drone purchases on the Portal javnih nabavki. Send an information request (zahtev za pristup informacijama od javnog značaja) to the MUP for drone makes, counts and the Sektor za vanredne situacije's plans? |
| 2 | **The MUP's own drone flight rule** (air law čl. 10d) | Not found online. Ask the MUP or the DCV whether it exists; it decides how a police or fire dock would fly. |
| 3 | **Portal javnih nabavki** (jnportal.ujn.gov.rs) | Its robots.txt allows only the home page (recorded only). Add it as a Serbian tender connector, or search it by hand for "dron" and "bespilotn"? |
| 4 | **pravno-informacioni-sistem.rs** | Let Firecrawl fetch official consolidated laws (about 1 credit a page), or keep using parliament PDFs plus private consolidated texts (lexarhiva.rs, paragraf.rs) as leads? |
| 5 | **Serbian word list** (country map, block H) | Approve it in Latin and Cyrillic, and add `RS: "sr"`? Today Serbia is searched with the English words only. |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | pravno-informacioni-sistem.rs (Zakon o javnim nabavkama 91/19 and 92/23, Zakon o vazdušnom saobraćaju, Zakon o policiji, Zakon o smanjenju rizika od katastrofa i upravljanju vanrednim situacijama, Zakon o budžetskom sistemu) | Script page, 135 characters of text to curl | Consolidated texts; the gazette number of the drone amendment to the air law |
| 2 | ZJN 2019 from page 76 on (parlament.gov.rs PDF) | Saved copy holds pages 1 to 75 [`6ace0c9f`] | Commission rule up to 3,000,000 RSD (čl. 92), the 5,000,000 RSD publication rule, the entry-into-force article |
| 3 | lexarhiva.rs ZJN čl. 27 | Saved copy holds only item 2 [`52f68b4d`] | None; the parliament PDF has the full article |
| 4 | Buyers' own rules below 1,000,000 RSD (pravilnik o nabavkama na koje se zakon ne primenjuje) | rsz.gov.rs `404`; zcnegotin.rs PDF is a scan; mionica.rs download gave no answer | Three-quote rules, signing limits |
| 5 | TED notices 404845-2023, 419314-2023, 517392-2023, 112386-2024 ("Police equipment") and 312042-2018, 538654-2018 (IPA forest fires) | TED's API returns titles only for these old notices [`182b9589`, `972c33e2`, `9a7bad32`, `bb891786`, `e24679f5`, `b0315eac`] | Whether they bought drones; lots, values, winners |
| 6 | prezentacije.mup.gov.rs/svs Regioni page | The regions are an image | The regional Uprave za vanredne situacije |
| 7 | UZZPRO lists of central goods for 2026 and 2027 | Not opened (PDF links on `0023370f`) | Whether drones or cameras are bought centrally |
| 8 | Energy Community membership page | Saved page holds statistics only [`259601d2`] | Contracting party wording and date |
| 9 | Parliament questions on drones (parlament.gov.rs) | Only the list of question days saved [`372ff579`] | Fleet counts, budgets, any line on DJI |
| 10 | Poverenik za informacije od javnog značaja i zaštitu podataka o ličnosti | Not reached | Opinions on police drones |
| 11 | DCV drone register | Not public on a saved page | Which bodies registered drones |
| 12 | Euronews and ozon.rs dates | The Euronews page date (2 Oct 2026) may be the save date, not the story date [`c8f0971b`] | The MUP's own release on traffic drones |
| 13 | mup.gov.rs press releases on drones (e.g. the Pirot traffic release) | Long session addresses; not saved | Official wording on drone use |
| 14 | Job ads | Not searched | Drone pilot posts in the MUP or towns |

## Events research (18 Nov 2026)

| # | Source | Why not fetched | What it would give |
| --- | --- | --- | --- |
| 15 | SKGO "Dnevni red - Mreza za upravljanje rizikom.pdf" (9th meeting, 11 June 2026) on `cf8d37ef` | PDF link not opened | Speakers from the Sector for Emergency Management and municipalities |
| 16 | mup.rs page "Konferencija Globalnog foruma o saradnji u oblasti javne bezbednosti Lianjungang 2026" | Save failed (session address) | The 2026 MUP delegation |
| 17 | Facebook and Instagram: Agrodron "Dronovi u zaštiti bilja" conference, MUP Srbije, Adria Security Summit | Social media, not collected | Photo captions naming agency staff |
| 18 | AEPC annual conference in Belgrade (mup.gov.rs `1a167acf`) | The page states no date | The year of Dačić's attendance (search snippet says 23.09.2025) |
| 19 | mzp.rs (Mreža žena u policiji) 4th conference page, 2025 | Not opened | Named MUP officers as speakers |
