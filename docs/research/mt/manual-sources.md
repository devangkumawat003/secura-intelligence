# Malta: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are wrong or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. legislation.mt, eTenders, TED, Times of Malta and fondi.eu saved with plain fetch or the free TED tool. Every gov.mt host (police, Transport Malta, Department of Contracts, Home Affairs, parliament) answers plain fetches with a Cloudflare block page (HTTP `403`); the pages we have from them came through the app's Firecrawl fallback in `sweep.sh save` or from Wayback copies. Firecrawl was used for 4 searches by the agent and 8 searches plus 10 saves during the merge.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Malta as a whole** | Three national accounts (Malta Police Force, Civil Protection Department, Armed Forces of Malta) on Google News and TED watch, and no DJI dock lead today. Agree? |
| 2 | **English word list** (country map, block H) | Keep the English list, add `MT: "en"` and "tethered"; is a small Maltese list worth adding? |
| 3 | **Parliament (pqs.parlament.mt) behind Cloudflare** | Let Firecrawl save PQ answers one by one, or paste them by hand? |
| 4 | **Ataria (Gozo)** | Its site is a JavaScript app. Ask a person to check whether its DJI Dock 3 service works for any public body. |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | parlament.mt, pqs.parlament.mt | Cloudflare `403` to plain fetch; the PQ site is a search app | PQs on police, CPD or AFM drones, fleet counts, any DJI line |
| 2 | pulizija.gov.mt Blue Lives 2023 PDF, pages 16 to 40 | Only the first 15 pages saved [`ecb810af` is the partial copy]; plain fetch `403`. A University of Malta copy exists (um.edu.mt/library/oar/handle/123456789/111929), not tried | The police UAV: brand, unit, use |
| 3 | ataria.mt (use cases, home) | JavaScript shell, 211 characters [`b40fa796`] | Its DJI Dock 3 service and clients |
| 4 | eTenders workspace CT2021/2026 (resourceId 13468254) | Title only [`9a1684be`] | The award notice of the health drone framework |
| 5 | Times of Malta, police drone demo (2014) | Login and comments shell [`1561deed`]; MaltaToday copy `403` | Police drone history |
| 6 | maltatoday.com.mt, independent.com.mt | HTTP `403` | Drone news |
| 7 | newsbook.com.mt, tvmnews.mt | No answer to plain fetch | Maltese-language drone news |
| 8 | Facebook and Instagram posts (Malta Police Force, Malta Aviation Outlook, Transport Malta News, AFM) | Login wall; seen only as search snippets: police Special Intervention Unit drone post (Apr 2025), TM-CAD and police drone awareness session (Jun and Aug 2026) | Police drone unit and training |
| 9 | Transport Malta "Provisions (Exemptions)" and the Civil Aviation Act | Not saved | Whether police, CPD and AFM drones are state aircraft |
| 10 | IDPC guidance on drones | Not saved | Privacy rules for police drones |
| 11 | ICAO State Plan for Aviation Safety in Malta 2026 (icao.int) | Seen in search, not saved | National drone policy |
| 12 | Local Government Procurement Regulations, S.L. 363.186 | Not saved | Local Council bands |

## Events research (18 Nov 2026)

| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 13 | Facebook and Instagram posts of the Malta Police Force (Public Service Expo 2025, Police Week 2024 and 2026, US-Malta Law Enforcement Working Group talks) and of Civil Protection Malta (Public Service Expo 2025 demonstration days) | Facebook and Instagram | Named police and CPD officers on the stands and in the drills |
| 14 | Armed Forces of Malta Facebook posts (Conference for Defence Attachés, 11 to 13 Dec 2025; 5+5 Cyber Commanders meeting; Malta International Airshow 2025) | Facebook and Instagram | AFM officers and their roles |
| 15 | CDPPS 2026 "List of participants" and "Programme" PDFs (coe.int) | Links on the page, not opened | Every Maltese and other delegate at the Valletta conference |
| 16 | Maltese Emergency Nurses' Association conference, 26 Nov 2025 (LinkedIn post naming Mater Dei Hospital speakers) | LinkedIn | Mater Dei Hospital emergency department speakers |
| 17 | Heart Smart Malta 2026 full programme (resus.org.mt) | The saved page lists no names [`117fa32f`] | Mater Dei Hospital speakers |
| 18 | Malta Show 2026 opening speakers (maritime.world) | Search snippet named Brigadier Clinton J O'Neill, Commander Armed Forces of Malta; our saved copy has "Speaker To be confirmed" [`49013e2f`] | Whether the AFM Commander spoke |
