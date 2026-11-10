# Sweden: champion check (6 Nov 2026)

**Who was checked:** 87 people.
- 80 from the Apollo search (80 credits; names and titles only). Loaded into the app from one weak pasted-text source [2918e045], every job "not verified".
- 7 named on saved pages or in the country map (Johan Dahlén, Jimmy Lindin, Rickard Henningsson, Jonas Nylén, Fredrik Falkman, and two Home Guard names).

**How:**
- Each person was searched in Google News with their exact name and the Swedish drone words (feed `research:se:people-voice`). Google News answered every query; no 503 this time.
- The top 30 were also searched on the web (Firecrawl). Firecrawl answered HTTP 429 (per-minute limit) after 10 people, so 20 of the 30 got Google News only.
- 26 new pages were saved and read by the reader (19 news, 7 web). One was already saved.
- Every saved Sweden page was then scanned for each name next to a drone word (`people-on-pages.mts`).
- People-directory pages (hitta.se and the like, which show home addresses) and social media were dropped and never saved.

**The two tests**, the same as Norway's:
1. Does the person speak about drones in their own words, on a saved page?
2. Do they have buying power or run the drone work?

This check accepted nothing. The people suggestions from these pages wait for the owner. Every quote below was checked by code against the saved page (NFKC, collapsed whitespace): all found.

## Champion (6)

| Name | Account | Role | Drones quote (saved page) | Power | Missing / note |
|---|---|---|---|---|---|
| Jimmy Lindin | Polisregion Syd (Polismyndigheten) | "chef för sektionen för kamerabevakning och analys" | "Drönarna tar sig fram obehindrat i stadsmiljö och ger oss snabbt en god överblick över stora ytor" (polisen.se [a34ac663], 5 Mar 2026); also Ny Teknik [2d0c82c6] and Sydsvenskan [f05a13be], Mar 2024 | Runs the Malmö DFR roof-drone work, the first in Sweden | **The strongest police champion.** Job confirmed Mar 2026. Not in Apollo. |
| Johan Dahlén | Polisregion Syd | "gruppchef för användningen av UAS" (BLT [31fe2ac2], 8 Dec 2024); "flygsamordningsansvarig och gruppchef, regionala UAS-gruppen" ([193cb7d5]) | Spoke at the Green Flyway "Drone in a box" workshop ([4cca00d4], [193cb7d5]); "polisens drönare täcker Malmö" (Sydsvenskan [e27e3ddf], Feb 2025) | Runs the regional UAS group; user and trainer | Talks about drone in a box at events. Newest dated page Feb 2025: needs a 2026 page. Not in Apollo. |
| Tobias Stenström | Polismyndigheten (Polisregion Väst) | "sektionschef för polisens kamerasektion" (GP [67170671], 15 Aug 2026); Apollo: "Sektionschef - Camera Surveillance, UAS and Analytics" | "Vi kommer vara där betydligt fortare än en radiobil" (GP [67170671], about blue-light drones in Göteborg); "komissarien Tobias Stenström" on police drones (SVT [84f550ac], 2020) | Runs the camera and UAS section in Region Väst | **New DFR signal: Göteborg.** The GP body is paywalled (teaser only). Also called "chef för drönarskydd i polisregion Väst" on a Kaliber page ([5ad8f3ab], Apr 2026): that part is counter-drone, kept apart. |
| Mikael Aspelin | Storstockholms brandförsvar | Apollo: "Flight System Manager (UAS)"; "flygsystemsansvarig på Storstockholms brandförsvar" (brandbefal.se [018211b1]) | "Mikael Aspelin på Storstockholms Brandförsvar som ansvarar för just drönare/UAS" (Ledarna podcast page [69c27a26], May 2021); runs a drone workshop for rescue services (Swedron [27a6c9bd]) | Runs SSBF's drones, the largest Swedish fire service | **The best fire champion.** The brandbefal page has no date on the saved copy (the search listing says Sep 2026). |
| Fredrik Falkman | Sjöräddningssällskapet | "innovationsansvarig på Sjöräddningen" (GP [abf59ac6], 9 Apr 2026); "head of innovation" ([cff7a6da], Nov 2024) | "i sommar planerar vi för skarpa insatser på Långedrag" ([abf59ac6]); SSRS filed a SORA 2.5 BVLOS application ([cff7a6da]) | Designs and runs the SSRS drone project | SSRS is an association, not a public buyer. The GP piece calls the drone launch site "en liten låda i Långedrag": an own design, not a bought dock (no vendor named). |
| Rickard Henningsson | Polismyndigheten (NOA) | "processledare för polisens UAS-arbete" (Ny Teknik [5bc34d2b], Mar 2023); "Polisinspektör på NOA" ([fc8a9c63]) | Police drone surveillance pages from 2019–2023 ([5bc34d2b], [c3f3b9e3]) | The national UAS process owner, where the national DFR decision sits ("upp till den nationella operativa avdelningen", SVT [c6fd9370]) | Newest dated page Mar 2023: needs a 2026 page. Not in Apollo. |

## Candidate (8): power, or a drone mention, but no own drone words yet

| Name | Account | Note |
|---|---|---|
| Susanne Hagström Rosenqvist | Polisregion Syd | "regionpolischef är susanne hagström rosenqvist" (polisen.se [ceb588ab], Mar 2026). Economic buyer for Syd's DFR. Apollo lists her as "Susanne Rosenqvist". |
| Mattias Sigfridsson | Polismyndigheten (PO Nordvästra Skåne, Helsingborg) | As "kommenderingschef": "Drönarna kommer i första hand användas för att få en bra överblick" (polisen.se [9959800c], 18 May 2026, NATO meeting). Helsingborg has DFR. |
| Cecilia Uneram | Södertörns brandförsvarsförbund | "förbundsdirektör på Södertörns brandförsvarsförbund" ([0b3774d7], 5 Oct 2026). SBFF hosts "Kompetenscenter Obemannade Farkoster" ([a24129e6]). She has no drone quote; the drone lead at SBFF is still unnamed. |
| Robert Karlsson | Räddningstjänsten Storgöteborg | "robert karlsson förbundsdirektör" in the RSG minutes ([99650b10], 27 May 2026), with "linda lorentsson upphandlingschef" and "anders ekberg räddningschef". Signs up to 20 million kr. No drone words. |
| Jonas Nylén | Räddningstjänsten Skåne Nordväst | "Med autonoma drönare kan vi se omfattningen och dimensionera insatsen väldigt snabbt" ([e816366e], Apr 2022). Autonomous drones, 2022: needs a newer page. |
| Annika Hovberg | Norrköpings kommun | Apollo: "Drönaroperatör"; on SKR's steering group for "Drönare i kommunal verksamhet" ([6d8c6fdb], 2022). Municipal survey drones, not DFR. Norrköping is a police DFR city. |
| Håkan Finnkvist | Räddningstjänsten Hagfors | Räddningschef in the SVT piece: "därför har vi nu skaffat en drönare" ([c2edb0df], Jul 2019). Old. |
| Felix Lanestrand | Kustbevakningen | Apollo: "Tekniskt ansvarig fjärrpilot/flyginstruktör UAS". The coast guard UAS lead (Ramavtal UAS). No public page found. |

## Not a champion

- **Counter-drone or military only (kept apart by rule):**
  - Tobias Stenström's "drönarskydd" role ([5ad8f3ab]); Åsa Evrensel, "samordnare för polisens nationella drönarskydd" (same page, new name).
  - Peter Wilhelmsson (FMV) and Jan-Åke Andersson (Försvarsmakten): Parrot drones for the Home Guard. Defence, not DFR.
- **Not public safety:** Örjan Laneborg (Skogsstyrelsen): forestry survey drones (elm disease, 2021). Thomas Lambing (Frivilliga Flygkåren): his other job is a private safety firm.
- **The other 66 Apollo people:** no saved page ties them to drones. Most are fire chiefs of small municipal rescue services. Google News hits for common names (Robert Karlsson, Mattias Larsson, Fredrik Johnsson) were other people.

## Job check

**Confirmed on a page dated within 12 months (8):** Lindin (Mar 2026), Stenström (Aug 2026), Hagström Rosenqvist (Mar 2026), Micael Säll Lindahl (regionpolischef Nord, Mar 2026, [ceb588ab]), Sigfridsson (May 2026, as kommenderingschef), Uneram (Oct 2026), Falkman (Apr 2026), Robert Karlsson (May 2026).

**Undated page only (1):** Aspelin.

**Nothing newer than 12 months (5):** Dahlén (Feb 2025), Henningsson (2023), Nylén (2022), Hovberg (2022), Finnkvist (2019).

**Apollo names that differ from the pages:** "Susanne Rosenqvist" is Susanne Hagström Rosenqvist; "Micael Lindahl" is Micael Säll Lindahl ([ceb588ab]). Apollo drops å, ä and ö in some names (Stal, Akerlund, Faelth, Ost). The owner should fix these in review, not us.

**Out-of-date Apollo record:** Lars Klevensparr is listed as RSG förbundsdirektör, but the May 2026 minutes name Robert Karlsson ([99650b10]). His job should be ended in review.

## People who moved jobs (Apollo history; keep as warm-path assets)

- Johan Szymanski: förbundsdirektör and räddningschef at Nerikes brandkår (Jun 2024 to Jan 2025), now brandchef at Uppsala brandförsvar; also station lead at SSRS Dalarö.
- Christer Ängehov: förbundsdirektör at Räddningstjänsten Skåne Nordväst (2015–2020), now Räddningstjänsten Mälardalen.
- Annelie Silvander: from RSG (avdelningschef samhällsskydd) to förbundsdirektör at Räddningstjänsten Väst.
- Thomas Olsson: from RSG to räddningschef Öckerö (Nov 2024).
- Victor Hermansson: from Tranås to räddningschef Ydre (Aug 2026).
- Karl-Johan Daleen: räddningschef Kalmar, then förbundsdirektör Räddningstjänsten Sydost (2023).

## What this means

- **No path to a lead yet.** Sweden has no Confirmed DJI dock claim. The only DJI dock words are on a UK dealer's blog ([ce55efaf]). No new page names the maker of the police docks.
- **Best path, once a DJI dock is confirmed:** Polismyndigheten.
  - Region Syd: Lindin (champion), Dahlén (drone lead), Hagström Rosenqvist (economic buyer).
  - Region Väst: Stenström (Göteborg blue-light drones, Aug 2026).
  - National: Henningsson (NOA process owner, needs a 2026 page).
- **Fire:** Aspelin at Storstockholms brandförsvar is the clearest fire drone lead; SBFF's drone centre lead is still unnamed.

## New buying signals

- **Göteborg police DFR:** "Drönare med blåljus, fallskärm och mörkerkamera ska kunna rycka ut på några minuter" (GP [67170671], 15 Aug 2026). The reader proposed it as Intent. No dock or vendor words on the saved teaser.
- **Malmö pilot formally ended (Jan 2025):** "Försöket i Malmö är nu formellt avslutat och ska nu analyseras på riksnivå" (SVT [c6fd9370]). The national roll-out decision followed (country map C, police).
- **SSRS drone station at Långedrag:** live operations planned for summer 2026 ([abf59ac6]); SORA 2.5 BVLOS application ([cff7a6da]). An own design, no dock vendor named.

## Owner decisions

1. Review the people suggestions on the 26 new pages (Lindin, Dahlén, Stenström, Aspelin, Falkman, Henningsson, Sigfridsson, Uneram).
2. End Lars Klevensparr's RSG job and fix the two police chiefs' full names.
3. The GP Göteborg article is paywalled; only the teaser is saved. A Wayback copy or the police's own page would show more.
4. The police dock maker is still unconfirmed: ask whether to try a direct source (police press office, a TED award notice) before any DJI claim.
5. Firecrawl's per-minute limit stopped the web search after 10 people. The other 20 can be rerun later.
