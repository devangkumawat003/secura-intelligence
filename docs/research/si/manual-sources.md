# Slovenia: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. pisrs.si (laws) is a JavaScript app whose data calls carry a proof-of-work check; we never solve it ourselves, and every law in the country map came through the app's Firecrawl fallback, which renders the page. policija.si gives no answer to plain fetches; one page came through Firecrawl, another timed out.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Luka Koper, TED 736414-2025** (drones with automatic take-off and landing from a fixed platform, OneDrone, 130,830 EUR) | Ask Luka Koper or OneDrone which dock and software it is. If DJI, it is the first Slovenian lead (a port, not public safety). |
| 2 | **OneDrone** (DJI dealer: GZS drone, Luka Koper, HITRO 2) | Is it a FlytBase partner, and does it sell to the police (MNZ)? Who makes the contact? |
| 3 | **Delo, 28 Jul 2025, "Ima kitajska država dostop do podatkov, ki jih zbira slovenska policija?"** | Paywalled; only the lede was saved [`71026e56`]. Paste the full text: police fleet size (about 80 per the search snippet) and the ministry's view on DJI. |
| 4 | **Slovenian word list** (country map, block H) | Approve it, and add a Slovenian (`sl`) list and `SI: "sl"`? Today Slovenia is searched with the English words only. |
| 5 | **pisrs.si** | Keep using Firecrawl for law pages (about 1 credit each), or paste law texts by hand? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | policija.si "Policijske uprave" | No answer to plain fetch; Firecrawl timed out (`408`) | The 8 police directorates; police drone units |
| 2 | sos112.si news "Sprejet je bil pravilnik o uporabi in upravljanju dronov ..." | TLS handshake failure | URSZR's own account of the 2023 drone rule; the list of ZRP operators |
| 3 | delo.si Luka Koper drones (13 Jan 2021) | Paywall; lede only [`229ab1eb`] | How the port flew drones before the 2025 dock system |
| 4 | gasilec.net "Pravilnik o uporabi in upravljanju sistemov brezpilotnih zrakoplovov ZRP" (PDF) | Scanned PDF, no text (the PIS RS copy is saved instead) | None |
| 5 | enarocanje.si notices and award documents for the MNZ drone tenders (2020 to 2022) | Not tried; the TED records hold only titles | Winners, values, models, whether docks are included |
| 6 | dz-rs.si questions on drones | No answer to plain fetch; search found none on drones | Police and civil protection drone fleets; any line on DJI |
| 7 | Municipal small-purchase rules (Hrastnik, Nazarje) | Scanned PDFs, no text | More signing limits |
| 8 | DKOM (Državna revizijska komisija) rulings | Not reached | Complaints on drone buys |
| 9 | URSIKS, Vojaška policija, FURS, NMP, Fraport Slovenija | Not reached | Drone use in prisons, military police, customs, EMS, Ljubljana airport |
| 10 | onedrone.com DJI Dock 3 webinar | Page saved with no text [`0e1e6177`] | Dock references and customers |
| 11 | Job ads (gov.si careers, police) | Not searched | Drone pilot and drone coordinator posts |
