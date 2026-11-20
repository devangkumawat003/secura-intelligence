# Ukraine: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. zakon.rada.gov.ua did not answer from this laptop and Firecrawl timed out or hit a proxy error, so the laws in the country map are Wayback Machine copies (each copy's date is in its title). npu.gov.ua, mvs.gov.ua, mod.gov.ua, avia.gov.ua, customs.gov.ua, dsns.gov.ua and suspilne.media answer plain fetches with `403`; some pages came through the app's Firecrawl fallback, others did not. Ukraine is at war: military and combat drone buyers are out of scope and are not listed here.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Prozorro tender connector** (prozorro.gov.ua search API, public-api.prozorro.gov.ua) | Every Ukrainian public purchase is open, with an OCDS-like API. Add a UA tender connector on CPV 34711200 and 35613000 and the words дрон, БпЛА, квадрокоптер, "DJI Dock", with military buyers (військова частина, National Guard brigades, the police assault brigade) filtered out? |
| 2 | **Scope in wartime** | Keep only the National Police, ДСНС, civil border guard detachments, customs, municipal guards and ports as accounts, and leave military units out? |
| 3 | **Ukrainian word list** (country map, block H) | Approve it, and add a Ukrainian (`uk`) list and `UA` to the country languages? Today Ukraine is searched with the English words only. "док-станція" alone also means laptop docks on Prozorro. |
| 4 | **zakon.rada.gov.ua** | Paste the current laws by hand (or read them from another network), since the saved Air Code copy is from Jul 2023? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | zakon.rada.gov.ua: law 580-VIII (National Police) | Timed out; Wayback copy saved empty [`dfc8e69d`] | Police structure, drone use, data rules |
| 2 | zakon.rada.gov.ua: laws 876-VII (National Guard), 661-XIV (border guard), 5403-VI (Civil Protection Code), 807-IX (districts), 2713-IV (prisons), the state language law | Timed out; Firecrawl `408` or proxy error | Which bodies are law enforcement and which are military; the 136 districts |
| 3 | zakon.rada.gov.ua: розпорядження 1120-2026-р (procurement strategy) | Timed out; Firecrawl `408` | The procurement reform plan to 2030 |
| 4 | avia.gov.ua (Державіаслужба) current drone rules and wartime notices | `403` to the app and Firecrawl; only a Dec 2023 Wayback copy saved | Who issues drone flight permits in wartime; any rule naming docks |
| 5 | Ukraerorukh (uksatse.ua) airspace closure notice of 24 Feb 2022 | Not tried | The official text of the airspace closure for drones |
| 6 | npu.gov.ua news and structure (incl. the Vyhivskyi drone detection article) | `403`; Firecrawl `408` | The list of oblast police directorates; police drone units |
| 7 | dsns.gov.ua structure page | Not found; dsns.gov.ua `403` to curl (news pages came through Firecrawl) | The 24 regional directorates and the drone directorate |
| 8 | kvs.gov.ua (prisons) | Timed out; Firecrawl gave an unexpected answer | Prison drone use |
| 9 | customs.gov.ua | `403` | Customs drone use (a state aircraft user under the Air Code) |
| 10 | Prozorro tender UA-2024-07-24-002853-a (the failed first DJI Dock tender of the Zbarazh college) | Firecrawl `429` (per-minute limit) | The first estimate (1 150 000 UAH) and why it failed |
| 11 | Prozorro tender UA-2026-10-30-009575-a | The save holds only the Prozorro home page [`d57861f7`] | A laptop dock for the Kyiv police (shows the "док-станція" word trap) |
| 12 | Facebook pages of ДСНС, the National Police and dealers (e.g. magro.ukraine on "дрон у коробці") | Facebook, not collected | Drone and dock posts by public bodies and dealers |
| 13 | Dealer price lists for DJI Dock 3 (meryl.com.ua, store.quadro.ua) | Prices load in a script; not in the saved text [`57bb5347`, `b0b6b216`] | Dock prices in UAH |
| 14 | Job ads (work.ua, robota.ua, police and ДСНС pages) | Not searched | Drone pilot and drone coordinator posts |

## Events research (18 Nov 2026)

| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 15 | npu.gov.ua news "Українські поліцейські долучилися до зустрічі керівників контактних пунктів Європолу" | Save failed (no answer) | Named police officers at the Europol meeting |
| 16 | customs.gov.ua "V конференція з митного права" (Lviv) | Save failed (no answer) | Customs officials who spoke |
| 17 | European Police Chiefs Convention (Europol, The Hague): the National Police press release | Only the Ukrinform copy found; it gives no event name or date [`61ec477e`] | Date of the convention; Максим Цуцкірідзе (т.в.о. голови НПУ) spoke at the opening |
| 18 | kmu.gov.ua: DSNS at the 8th European Civil Protection Forum (Brussels) and at the UCPM communications seminar in Warsaw | Pages give no year [`a087d0bc`, `d7a91620`] | Year of each; Роман Примуш spoke at the Forum; Світлана Водолага and Олексій Йосипенко at the Warsaw seminar |
| 19 | Brave1 Defense Tech Valley 2025 and 2026 speakers (defensevalley.tech) | Speaker list is a script app; press pages name no police, DSNS or border guard speaker [`d36a01a8`, `15757381`] | Any DSNS, police or border guard speaker |
| 20 | 1st National Congress "Екстрена медична допомога 2025" programme (emd2025.org) | Firecrawl search answered 429; the saved pages are invitations [`633ed2be`, `2a5d2149`, `86ef844e`] | Speakers from the oblast emergency medical care centres |
| 21 | Telegram and Facebook channels of ДСНС, the National Police and the oblast administrations | Social media | Named officers at events abroad (Interschutz 2026, Milipol 2025) |
