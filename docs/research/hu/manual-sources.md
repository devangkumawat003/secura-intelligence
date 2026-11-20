# Hungary: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. parlament.hu answers every plain request (robots.txt included) with a "CAPTCHA Ellen" page; we never solve it. ekr.gov.hu procedure pages are a script application; only its public notice PDFs (`/api/publikus/kozbeszerzesi-hirdetmenyek/<id>/dokumentum-letoltes`) were read.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **ORFK tethered-dock vehicles** (TED 129773-2026, "Korszerű mobil hőképfelderítő rendszerek") | Who won, and which dock and drone maker? Read the EKR procedure documents (may need an EKR login) or wait for the award notice on TED? |
| 2 | **DKÜ DRON23** (drone dynamic purchasing system) | Does its product list include docks? The call is on EKR only. Ask a DRON23 dealer, or get an EKR login? |
| 3 | **parlament.hu behind a CAPTCHA** | Paste written questions and answers on police and fire drones by hand, or let Firecrawl fetch them (about 1 credit a page)? |
| 4 | **Police drone flight list** (adatvedelem.police.hu/dron) | Each police drone flight is published (area, time, category). Read it by Firecrawl, by hand, or as a feed? |
| 5 | **Hungarian word list** (country map, block H) | Approve it, and add a Hungarian (`hu`) list and `HU` to the country languages? Today Hungarian pages sort as noise. |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | adatvedelem.police.hu/dron | Script page; our save kept only the frame [`bbc9134e`] | Per-flight police drone list: which units fly, how often, which categories |
| 2 | parlament.hu: written questions (írásbeli kérdések), naplók, budget chapters | CAPTCHA page [`53f6f624`] | Police and fire drone fleets and budgets; any line on DJI or Chinese drones |
| 3 | ekr.gov.hu procedure pages (EKR001590632026, EKR001825442026 and the ORFK and DRON23 procedures) | Script application, `Disallow: /` | Technical specs, makes, award values |
| 4 | BRFK annual procurement plan 2022 (police.hu PDF) | Scanned PDF, no text | The planned "Drón beszerzés" line |
| 5 | Magyarország Drón Stratégiája 2023-2030 (neum.hu PDF) | `403` on plain fetch; Firecrawl read the first 15 of 130 pages [`15988a8e`, cited for those pages] | Whether the government adopted it; police, fire and dock chapters |
| 6 | net.jogtar.hu | Not tried: robots.txt forbids Claude agents; njt.jog.gov.hu used instead | None needed |
| 7 | ORFK utasítás 47/2013 (kötelezettségvállalás) | Not reached | Who signs police purchases at which amount |
| 8 | Közbeszerzési Döntőbizottság decisions (kozbeszerzes.hu) | Not searched | Complaints on drone tenders |
| 9 | County ÖTE and ÖTP lists (bacs., baranya., bekes.katasztrofavedelem.hu and others) | Seen in search only | Names of the 60 municipal fire brigades and 763 volunteer associations |
| 10 | Budapest Airport (bud.hu) | `403` to curl | Airport drone use, counter-drone |
| 11 | tek.gov.hu, kef.gov.hu, dku.hu | No answer to curl | TEK drones; central purchasing lists |
| 12 | Katonai Rendészeti Központ, state forestry companies, HUNOR and other rescue groups | Not reached | Account lists and drone use |
| 13 | Job ads (karrier pages of the police and BM OKF) | Not searched | Drone pilot and drone coordinator posts |

## Events research (18 Nov 2026)

| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 14 | katasztrofavedelem.hu "Sikeres bemutatkozás az I. Belügyi Drón Kupán" (7 Oct 2024) | Saved [`c17b3ed9`], but the cup is named only in the accusative ("Belügyi Drón Kupát"), so the 2024 edition could not be loaded | Load the 2024 edition by hand: Vaskó László tű. alezredes (Szabolcs-Szatmár Vármegyei Katasztrófavédelmi Igazgatóság) was best drone pilot; BM OKF teams placed 3rd and 5th of 15 |
| 15 | katasztrofavedelem.hu "Szakmai konferencia az erdőtüzek megelőzéséről" (Sopron, 5 Nov 2025) | Saved [`2c144164`]; the event name is only in the address, not in the text | Speakers Lakatár Gábor (Vas VMKI), Sallai Péter (Győr-Moson-Sopron VMKI igazgató), Barta-Vámos László (BM OKF) |
| 16 | NKE drone conference "Unmanned Aircraft Systems and the Evolving Regulatory Environment" (12 Sept 2025) summary page (en.ejkk.uni-nke.hu) | Not saved; the programme PDF [`bf3e4ee9`] names no police speaker | The Készenléti Rendőrség aircraft shown at the demonstration |
| 17 | Belügyi Drón Kupa team rosters of the police HQs (police.hu, vármegyei pages) and the BDK recap video | Not found on a fetchable page | Names of the police drone pilots, e.g. the winning Békés Vármegyei Rendőr-főkapitányság team (2026) |
| 18 | X/Twitter account HU_Disaster_Man and Facebook pages of BM OKF and the vármegyei directorates | Social media | Named officers at Interschutz 2026 and drone events |
| 19 | TMKE XVII Tűzvédelmi Konferencia 2026 and Szilvay Kornél 2025 programmes | Saved [`35b0f1ee`, `4837ccd1`, `5350d50f`], but the saved text holds no agency speakers | Disaster management speakers, if any |
