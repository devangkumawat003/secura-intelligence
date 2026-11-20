# France: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. Légifrance, economie.gouv.fr and every interieur.gouv.fr site (police, gendarmerie, DGSCGC) answer a plain fetch with `403`; the Wayback copies of Légifrance tried during drafting were `403` captures too, and the Wayback API answered `429`. During the merge, 8 Légifrance pages were saved through the app's Firecrawl fallback (8 credits); 6 are usable, 2 came back as Légifrance landing pages.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Légifrance API (PISTE key)** | Get a PISTE key so the consolidated codes (CCP, CSI, CGCT) and JORF notices can be read through the official API, instead of Firecrawl at about 1 credit a page? |
| 2 | **Le Progrès article on the Lyon SDMIS dock** (6 Jul 2026) | The saved copy stops after three paragraphs [`0f816c32`, cited for those]. Paste the full article to get the dock maker and whether the trial runs, or ask the SDMIS? |
| 3 | **Évry municipal police, DJI Dock 3** (Instagram post https://www.instagram.com/p/DOZAwZNDNeA/) | Seen only as a Firecrawl search snippet; Instagram is a login wall. Paste the post, or look for Évry council papers? Municipal police may not fly camera drones today, so this may be a test or a pending project. |
| 4 | **ugap.fr catalogue** | No answer to plain fetch (`000`). Check by hand whether UGAP sells a DJI Dock or a dock service ("Drones et robots - Incendie et Secours", "Prestation de drone"), and the drone framework's end date. |
| 5 | **interieur.gouv.fr blocked** | Paste the pages by hand (DGSCGC SIS statistics, police and gendarmerie organisation, the 2023 camera decree news), or let Firecrawl fetch them (about 1 credit a page)? |
| 6 | **French word list** (country map, block H) | Approve the words seen on French pages and add them to the existing French (`fr`) list? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | Légifrance consolidated articles: CCP R. 2122-8 and the band articles; CSI L. 242-1 to L. 242-8; CGCT L. 1424-30, L. 1424-35, L. 2122-22, L. 1612-2 | `403` to plain fetch; article addresses (LEGIARTI ids) not found by search | Current wording of the floor, the camera rules and the delegation rules |
| 2 | Légifrance: avis of 13 Jan 2026 on procurement thresholds (JORF n°0010, texte 69) | Listed in the JORF summary [`73b8b8f7`]; the text address returned a codes landing page [`c7d1069a`] | The 2026 to 2027 EU thresholds in euros |
| 3 | Légifrance: loi n° 2022-52 by ELI | Returned the Légifrance home page [`7a016f7f`]; the JORFTEXT address worked (`7959ad62`) | None; use `7959ad62` |
| 4 | Légifrance: law of 30 Apr 2025 (state aviation), arrêté "Espace" change of 23 Dec 2025, arrêté of 22 Oct 2026 on counter-drones | Not tried (credit cap) | The legal basis for SDIS drones under state rules; airspace changes |
| 5 | economie.gouv.fr (DAJ thresholds page, guides) | `403` | Thresholds, small-purchase guidance |
| 6 | interieur.gouv.fr, gendarmerie.interieur.gouv.fr, police-nationale.interieur.gouv.fr | `403` | DGSCGC SIS statistics; drone units; organisation |
| 7 | ugap.fr | No answer (`000`); WebFetch reset | Drone and dock catalogue |
| 8 | affairesjuridiques.aphp.fr (copy of décret 2025-1386) | No answer | None; the official text is saved (`d2cb6525`) |
| 9 | SDIS 42 and SDIS 70 delegation PDFs | Scanned images, no text | Internal signing tiers (40 000 €, 90 000 € per search snippet) |
| 10 | SDIS 12 delegation (2020) | Search snippet only | Tier "Marchés inférieurs à 5 000 € H.T." |
| 11 | vienne.gouv.fr pacte capacitaire PDF | No answer | Which equipment the pactes fund; any drone |
| 12 | Le Monde (2020, the DJI tender story) | `402` paywall | The 2020 ministry framework and DJI |
| 13 | maire-info.com (2025 fleet figures) | `403` | AFP fleet figures for gendarmerie and police |
| 14 | milipol.com; usine-digitale.fr; aeromorning.com; abcbourse.com; mfe-is.com (DJI dealer) | `403` | Events, competitor and dealer news |
| 15 | next.ink gendarmerie drone strategy | Paywall ("Connexion Premium") | Gendarmerie drone plans |
| 16 | LinkedIn post on SIS drones and the 24 Apr 2026 decree | LinkedIn is out of scope | None |
| 17 | defense.gouv.fr DSAÉ news on the 24 Apr 2026 change to décret 2013-367 | `503` to WebFetch | The state aviation change in plain words |
| 18 | Helicomicro Mediapart summary (2021) | Cookie banner only [`c4c75c1c`] | The 2021 ministry drone choice |
| 19 | pompiers.fr (Congrès national des sapeurs-pompiers) | Home page only, no congress text [`9fc9a290`] | Congress dates, drone exhibitors and speakers |
| 20 | TED 175835-2020 and 215294-2021 | Title and CPV only [`fc9675a2`, `e17ec01a`] | The 2020 and 2021 ministry drone notices |
| 21 | BOAMP and PLACE (marches-publics.gouv.fr) | Not searched | National drone and dock notices below the EU threshold |
| 22 | Job ads (Place de l'emploi public, SDIS sites) | Not searched | Drone pilot and drone coordinator posts |
| 23 | ENSOSP PNRS: Rencontres nationales du RETEX 2025 synthesis and SDIS 44 round table PDFs (events run, 18 Nov 2026) | Time-out for our fetcher, Firecrawl and Wayback | SDIS speakers at the 2025 RETEX meetings |
| 24 | congres2024.pompiers.fr (Mâcon 2024 programme PDFs) | Host gone ("Site not installed") | 2024 congress round tables and speakers |
| 25 | milipol.com speakers page; interschutz.de session pages | JavaScript, empty saved text [`b0fc3de8`] | Milipol 2025 French speakers; Interschutz 2026 French wildfire lecture speakers |
| 26 | DGSCGC, SDIS 74, SDIS 83, Paris Police Prefecture posts on Mondial Secours et Protection 2026, Eurosatory 2026, Journées Drones | Facebook and Instagram, not collected | Conference speakers and stand teams |
| 27 | ATLAS21 (SDIS 21 drone team) journée technique, Dijon | Announced on X only | SDIS drone pilots' technical day |
| 28 | Entente Valabre Facebook posts on Mondial Secours et Protection 2026 (colonel hors classe Ludovic Ines at the round table "Feux de forêt, comment mieux protéger la ...") and the full 2026 congress conference list (mondialsp2026.pompiers.fr/programme shows only demonstrations) | Facebook not collected; the official programme page names no conference speakers | SDIS and Valabre speakers at the 132nd congress round tables (packet-a, 20 Nov 2026) |
| 29 | Milipol Paris LinkedIn posts on the 2025 conference days and the Milipol Forum 2026 programme post | LinkedIn is out of scope for collection | Session-by-session roles for the 2025 speakers already loaded (packet-a, 20 Nov 2026) |
| 30 | Milipol Paris 2025 conference programme (milipol.com/en/highlights/2025-conferences) | Cloudflare bot check to our fetch; saved copy 2a0b6c43 is an empty shell | Drone and counter-drone session titles and speakers at Milipol 2025 (p3, 20 Nov 2026) |
| 31 | Eurosatory 2026 conference programme (eurosatory.com/en/conferences-2026/) | The session list loads by script; saved copy 81768e24 holds only the menu | Session titles of the "Tactical drones, UAS & counter-UAS" talks and their speakers (p3, 20 Nov 2026) |
