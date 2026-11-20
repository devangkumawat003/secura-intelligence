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

## Events (added 18 Nov 2026, events run)
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 17 | carpathiandrone.pl/agenda (Gridaly app) | Renders by script; saved page is empty | Carpathian Drone Summit 2026 speakers from police, PSP, LPR and the voivodeship; who signed the drone pilot letter of intent |
| 18 | dronetechpoland.com/program PDF and speaker cards | Speaker names for most slots dropped by the cleaner; only Marcin Klecz (KG PSP) and the panels kept | DroneTech World Meeting 2025 speakers from PSP, police and SG; the 2024 and 2026 programmes |
| 19 | defence24days.pl/agenda | Names dropped by the cleaner; panel texts only | Defence24 Days 2026 panel on Policja, PSP and Straż Graniczna (Sala 6) speakers |
| 20 | dronesecurityexpo.pl conference programme and dse.exposupport.pl exhibitor list | Programme not on the saved pages | Drone Security EXPO 2026 speakers; police, SG, PSP stands |
| 21 | droneworldexpo.pl/konferencje-2026 | Saved text is one vendor talk only | Drone World Expo 2026 panels with PSP (KW PSP Gdańsk posted about it on Facebook) |
| 22 | Facebook posts: PSP "Odprawa koordynatorów ds. BSP" (Nov 2025), KW PSP Gdańsk at Drone World Expo 2026, Akademia Pożarnicza at DroneTech 2025, fly2rescue AquaFortis 15 March 2025, TOPR ICAR workshop 2025, SG Komendant Główny at InfoSecurity24 Day | Facebook; not collected | Named people and units at these events |
| 23 | ptklubuskie.com "Drony w służbach mundurowych i sytuacjach kryzysowych" (Zielona Góra, 11 April 2025) [`927bd5c9`] | Programme names services only, no people | Who spoke for Policja, PSP, SG, KAS |
| 24 | ksp.policja.gov.pl, I Warszawskie Targi Obronne 2026 [`e9af16fe`] | The event name is only in the genitive on the page, so the quote check cannot use it | A page with "Warszawskie Targi Obronne" to load KSP's drone stand and its two speakers |

## Events, second pass (18 Nov 2026)
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 25 | Facebook: KG PSP post on the II Kongres Obrony Cywilnej (12 March 2026, Wojciech Kruczek attended); KG PSP post on MSPO 2024 (Mariusz Feltynowski); wopr.wz "Nurt Bezpieczeństwa 2026" | Facebook; not collected | Speakers and attendees from PSP and WOPR; the slaskiewopr.pl page for Nurt Bezpieczeństwa 2026 now returns 404 |
| 26 | Instagram and LinkedIn: Krzysztof Gołąb (TOPR Cybertech) at HackYeah 2026 (Kraków, 28 to 30 Sept 2026); Marcin Klecz on CoSky; Kraków Airport at Airport Counter Drone Exchange (Dallas, Nov 2026) | Instagram, LinkedIn and Facebook; not collected | Confirm role and edition |
| 27 | polska.dlawas.info, Konferencja Końcowa Inicjatywy CoSky (18 Feb 2025, Centrum Nauki Kopernik) [`6ee66cc7`] | The event name is only in the genitive on the page | Marcin Klecz (KG PSP) spoke on drone flight coordination; load it from a page with the name in the nominative |
| 28 | swiatdronow.pl, ULC Briefing Dronowy #4 (10 July 2025, online) [`8ffa72d7`] | The name is only in the genitive on the page | Adrian Słowikowski (KGP) was the guest speaker |
| 29 | azylexpo.pl speakers [`e3c88814`]: insp. Mariusz Siejka | His title is only in the photo file name, without Polish letters | Zastępca Komendanta Wojewódzkiego Policji w Łodzi at Azyl EXPO 2026 |
| 30 | warsawsecurityforum.org WSF 2026 agenda ("Game of Drones"), ctif.org 2nd international Fire and Rescue conference (Ostrava) | Not saved: long agenda pages, no Polish agency seen in the results | Polish police, SG or PSP speakers |

## People at two near-MQL accounts (19 Nov 2026)
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 31 | Facebook: OSP Bodzanowice-KSRG page (facebook.com/p/OSP-Bodzanowice-KSRG-100064382301656), post with the new board ("Prezes - Jan Bensz ▫Wiceprezes-naczelnik - Robert Roj ▫Zastępca naczelnika - Artur Kik …") and the 10 June 2026 drone post ("dwa drony DJI Matrice!") | Facebook; Firecrawl does not support the site | Who flies the DJI Dock 3 and Matrice 4TD at OSP Bodzanowice; the naczelnik's own words about the drones |
| 32 | Facebook: Gmina Lipowa posts "Kolejny ważny krok w stronę większego bezpieczeństwa naszej gminy…" and "Nowy sprzęt dla powiatu żywieckiego zaprezentowany w Lipowej" (Wójt Bogusław Wyleciał and dh Grzegorz Habdas named); OSP Wydarzenia Gmina Lipowa post "Supernowoczesne drony w służbie strażaków z naszej gminy!" | Facebook; Firecrawl does not support the site | Who received the DJI Dock 3 and who are the four STS-trained staff ("czterech pracowników") |
| 33 | Facebook: On Duty Gdynia page (facebook.com/OnDutyGdynia), post "Program ogólny konferencji On Duty 2026" | Facebook; the organiser has no own site with the programme | Lecture titles and speakers of On Duty 2026 (water rescue), any drone talks; also the 2027 date when announced (event profiles packet 5, 20 Nov 2026) |
| 34 | Kongres Bezpieczeństwo Polski home page (bezpieczenstwopolskie.pl) | Two saves (Polish and English) hold a speaker biography instead of the banner | The 2027 date "17-18 MAJA 2027 RZESZÓW - JASIONKA" as a saved page; programme for 2027 when out (event audit packet 6, 20 Nov 2026) |
