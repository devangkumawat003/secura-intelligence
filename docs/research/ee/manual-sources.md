# Estonia: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. riigiteataja.ee is now a JavaScript app; its laws were read through Riigi Teataja's own public data feed (`/public-api/api/v1/akt/<id>/blob-html`) and saved as the publisher's text. The riigihangete register (riigihanked.riik.ee) is also a JavaScript app: single notices open at `/rhr/api/public/v1/notice/<id>/html`, but we found no public search.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Päästeamet drone contract** (TED 665805-2025 and 42204-2026, Market Group OÜ, 600,000 EUR estimate) | Ask Päästeamet or read the procurement documents in the riigihangete register: which makes, and can a dock be called off under it? |
| 2 | **Dock pilot op-ed** (ERR, 30 Jun 2026, Veiko Randlaine) | Find whom the writer represents and whether PPA or Päästeamet answered; is this a way in? |
| 3 | **Estonian word list** (country map, block H) | Approve it, add an Estonian (`et`) list and `EE: "et"` to the country languages? Add Russian words for Ida-Virumaa? |
| 4 | **TED and the riigihangete register** | Add a TED connector for EE (71 drone notices since 2017)? Get the register's open-data export for tenders below the EU threshold? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | riigihanked.riik.ee search | JavaScript app; the public API answered `500` to search guesses | Drone and dock tenders below 50,000 and below the EU threshold; Päästeamet and PPA contract documents |
| 2 | politsei.ee structure page (/et/struktuur) | `404` error page [`edb40aac`] | The four prefectures and the national units that fly drones |
| 3 | Vabariigi Valitsuse korraldus on the voluntary central buyer (RT akt 305072016010) | The data feed gives the act without paragraph anchors; not saved | Which bodies use RTK as central buyer |
| 4 | Haldusüksuste nimistu (list of municipalities) in Riigi Teataja | Not reached | The official list of the 78 municipalities and the 15 counties |
| 5 | Riigikogu written questions and answers on drones (riigikogu.ee, dokumendiregister) | Not reached; a third-party mirror listed KK 571 (8 Jul 2026) to the interior minister | Police and rescue drone fleets, any line on DJI or Chinese drones |
| 6 | Riigihangete vaidlustuskomisjon decisions | Not searched | Complaints on drone tenders |
| 7 | droon.ee home page and GPS Eesti, Droonimaailm.ee | Seen in search results only | Who is the DJI distributor; public-sector references |
| 8 | sonaveeb.ee | Saved [`b00f1fc4`]; the page is a dictionary app, check the copy before citing more | Dock words |
| 9 | Kiirabi (ambulance) providers, Terviseamet and Tervisekassa pages | Not reached | Who runs ambulances; any drone use |
| 10 | MTA (customs) and prison drone use | Not found | Drones at customs or prisons |
| 11 | Ports and airports (Tallinna Sadam, Tallinna Lennujaam) | Not reached | Civil dock users |
| 12 | Job ads (PPA, Päästeamet, cv.ee) | Not searched | Drone pilot and drone coordinator posts |
| 13 | Events (drone and security fairs in Estonia) | Not searched | Where PPA and Päästeamet drone leads speak |

## Events research (18 Nov 2026)

Row 13 above is now covered by `docs/research/ee/events.md`; these are the pages that work could not read.

| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 14 | "Piirideta Piirihaldus" 2025 and 2026 programmes (sisekaitse.ee registration page) and the PPA photo galleries | The programme is behind the registration link; not saved | PPA, Päästeamet and Siseministeerium speakers and panellists, the drone and counter-drone sessions |
| 15 | "Kriiside ja sõdade ajastu" 2025 programme (sisekaitse.ee) | Programme not on the event page [`2f32b002`] | Päästeamet, Häirekeskus and municipal speakers |
| 16 | "Maksud ja toll muutuvas maailmas" (XVIII Finantskolledž conference) programme | Only the short event notice saved [`0e8a496d`]; no date | Maksu- ja Tolliamet speakers on drones |
| 17 | VUGD (Latvia) visit to Päästeamet, 11 to 12 Nov 2026 (Latvian fire service Facebook post) | Facebook, not collected | Päästeamet hosts and the topics |
| 18 | Eesti Lennuakadeemia 5th drone seminar (28 Aug 2026) speaker list and photos | The programme page has no date [`3c0b249a`]; the date is on maainfo.ee [`ff9a0ba5`] | Confirm Kert Kotkas (PPA) and Hannus Vard (Tallinna Lennujaam) spoke as listed |
| 19 | LinkedIn posts on Smart Skies seminars and the Tartu drone seminar (3 Dec 2025) | LinkedIn, not collected | Speakers from PPA, Päästeamet and Tartu |
