# Poland: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. Laws came through the Sejm's ELI API as PDFs (api.sejm.gov.pl), which answers plain fetches. sejm.gov.pl and isap.sejm.gov.pl answer plain fetches with a bot-check page that only says "Loading"; we never solve it. The Sejm's own API (api.sejm.gov.pl/sejm/term10/interpellations) does answer, with titles, bodies and replies.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **TOPR dock test** (three DJI Dock 3, one DJI Dock 4) | Only trade news, a DJI release and a local portal describe it. Ask TOPR or INNPRO whether the docks were bought or stay on loan, and who paid. Is there a TOPR tender or a ministry grant page? |
| 2 | **Beskidy towns** (Węgierska Górka, Lipowa, Rajcza) | The TED award says "bezzałogowy statek powietrzny z bazą dokującą"; only Lipowa's local news names DJI Dock 3. Get the delivery protocol or the town's BIP note naming the model, so the lead can reach Confirmed. Rajcza's award was not found. |
| 3 | **KW PSP Gdańsk** | Its page shows training on a DJI Dock 3. Owned, or a dealer demo? Ask the regional drone coordinator. |
| 4 | **Polish word list** (country map, block H) | Approve it, and replace `stacja dronów`, `dok` and `pierwsza pomoc` in the app's `pl` list with words seen on pages (stacja dokująca, baza dokująca, BSP, bezzałogowy statek powietrzny)? |
| 5 | **TED connector for PL** | Add it? 16 drone notices were saved in Phase 0 through the TED API. |
| 6 | **Sejm API as a saved search** | Read interpellations and written questions by title words (dron, bezzałogow, DJI) every month? |
| 7 | **e-Zamówienia / BZP** | National notices below the EU thresholds (most police, PSP and town drone buys). Not checked; it may need a JavaScript-capable fetch. Add it as a tender source? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | sejm.gov.pl interpellation pages (e.g. InterpelacjaTresc.xsp?key=DNRESH) | Bot-check "Loading" page (`403` to plain fetch) | Any question or answer on DJI or Chinese drones in the police, PSP or Border Guard; use the Sejm API bodies instead |
| 2 | isap.sejm.gov.pl | Bot-check "Loading" page | Nothing extra: the ELI API serves the same acts |
| 3 | info.policja.pl/inf/jednostki [`3d1de23b`] | Saved, but the cleaner dropped the list of regional commands | The regional police commands (KWP) and the KSP with addresses |
| 4 | gov.pl/web/kas/zasieg-terytorialny-ias-us-ucs-kis [`24981356`] | Saved with cookie text only | The izby administracji skarbowej and the urzędy celno-skarbowe |
| 5 | gov.pl/web/kgpsp/ksrg list of OSP in KSRG [`d37229c0`] | The list is a separate file or script; the saved page has only the intro | OSP in the national rescue system, per powiat |
| 6 | lasy.gov.pl regional directorates [`fa2a32a4`] | Paged list; only the first 12 RDLP were saved; robots.txt answered `502` | All RDLP and the nadleśnictwa |
| 7 | wopr.pl/struktura-wopr [`60f6c8ef`] | Menu only, no unit list | WOPR units per województwo |
| 8 | wiadomosci.onet.pl, "Polskie służby kupują chińskie drony" [`f4f0fb0d`] | Consent wall, 827 characters kept | The Dec 2024 report on services buying DJI; the RCB 2022 warning |
| 9 | Rządowe Centrum Bezpieczeństwa 2022 note on popular drones | Not public (reported by WP Tech) | The exact words on DJI |
| 10 | orzeczenia.uzp.gov.pl (KIO rulings) | Not searched | Appeals on drone or dock tenders |
| 11 | COAR (Centrum Obsługi Administracji Rządowej) central purchasing | Not found in searches | Any central drone or dock framework open to other buyers |
| 12 | topr.pl tenders and reports | Not reached | The dock test terms; next sites (Kasprowy Wierch, Kościeliska, Chochołowska) |
| 13 | Gmina Olesno project pages for the other partners (OSP Główczyce, Gorzów Śląski, Zębowice, Radłów, Rudniki) | Not searched | More DJI Dock 3 sets from the same EU project |
| 14 | Europoltech, Defence24 Days, MSPO programmes | Not searched | Police and PSP drone speakers; dock exhibitors |
| 15 | Facebook posts (AeroMind "DJI Dock 3 i Matrice 4TD dla straży pożarnej", a fire station "na dachu remizy") | Facebook; not collected | Which fire station has a dock on its roof |
| 16 | Job ads (Policja, PSP, SG drone pilots) | Not searched | Drone coordinator and pilot posts |
