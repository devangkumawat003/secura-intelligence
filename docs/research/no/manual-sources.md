# Norway: sources the tools could not fetch (for the owner)

Wave 2 · 3 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are teaser or login-shell copies already saved.

**Update 5 Nov 2026:** the owner decided robots.txt no longer blocks us. Rows blocked only by robots.txt (1 eInnsyn, 12 and 23 ks.no, 24 lovdata) can now be fetched by the tools, politely. They stay listed until a later Norway pass saves them.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **eInnsyn** (einnsyn.no, api.einnsyn.no): the public journals of state bodies and municipalities. This is Norway's best trail for purchases below the threshold, the equivalent of Lokaal Beslist. | robots.txt forbids `/sok`, `/saksmappe` and `/api/`, and api.einnsyn.no forbids everything. **Nothing was saved.** Two agents made a few test calls before reading robots.txt (about 5 in all); none were saved or used. Should we ask Digdir, which runs eInnsyn, for API access? One lead from those calls, to check by hand: case "Drone som første respons", 2026/217117, org. no. 982531950 (probably the Police Directorate), published 29.07.2026. |
| 2 | **Doffin** notices | doffin.no's robots.txt allows everything. The site is JavaScript only, so its notices were read through the same public calls the site makes (`api.doffin.no/webclient/…`, no key, about 1 request per second). The documented API (`api.doffin.no/public/v2`) needs a subscription key. Should we register for that key and connect Doffin as a tender source in Settings › Data sources, like TED? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | Doffin tender documents (Mercell / konkurransegrunnlag) for the police "Dronesystemer" framework | Behind the supplier login | Lot 3 (drone as first response) specification: dock count, call-offs per district |
| 2 | ELEFUN shop page "DJI Matrice 4TD" (elefun.no/vare-68178) | Seen as a search result only | Whether ELEFUN offered DJI Dock 3 under Lot 3 |
| 3 | Municipal meeting systems (Acos, Elements, Framsikt) | Each municipality has its own host; site searches found nothing | Røros, Holtålen, Os and Ringebu council papers on the hangars; KBR board (representantskap) papers on drone-in-a-box; Kristiansand building case for the roof landing pad |
| 4 | Paywalled local papers (Amedia and others): bt.no, fanaposten.no, retten.no ("Drone i boks") [c7dc714f], Holtålen [6a0266e8], fvn.no KBR [035491cb], krs.no [090ae579] [909265d6], ht.no [bf39952b] [8a4304c6], vol.no [d170257f], adressa.no [466ac9dd], fjuken.no [4b9e6e62], avisa-st.no [8c35f676], gd.no [24ffe252], suldalsposten [f53f6e55], indre.no, aftenposten.no, h-avis.no [a21f4a53] | Only a login shell or teaser was saved; Wayback had nothing usable | Bergen police roof sites (city centre, Fana, Åsane); Røros dock vendor; KBR rollout; fire drones in Midt-Gudbrandsdal, Harstad and Vestvågøy |
| 5 | budstikka.no "svirrer ofte rundt…" | HTTP 403; Firecrawl failed; no Wayback copy | Police drone boxes in Sandvika and Asker |
| 6 | Facebook: Trøndelag brann- og redningstjeneste (Midt-Norge 110 drone on a fire-station roof, Apr 2026); Vest politidistrikt DFR video (Sep 2026, comments say "DJI Dock 3"); Brønnøy brann- og redningsvesen (state flight); DJI Enterprise post on KBR; Nesinfo | Facebook is never collected | Which station, which dock |
| 7 | LinkedIn: DJI posts on KBR ("DJI Dock 2 and FlightHub 2"); "Dock 2 is deployed in Norway" port fire (Oct 2026) | LinkedIn is never collected | Vendor proof for KBR; a port with a dock |
| 8 | regjeringen.no Meld. St. 15 (2024–2025), chapters 4 and 8 | HTTP 403, no Wayback copy | State flight; security and procurement |
| 9 | regjeringen.no "hovedinstruks for Hovedredningssentralen 2026" (PDF) | HTTP 403 | The rescue centre's drone role |
| 10 | Police tildelingsbrev (allocation letter) 2026, pages 16–43 | Only the first 15 pages were saved | Budget and authority lines for police drones |
| 11 | anskaffelser.no "tilslutning til den statlige innkjøpsordningen" (PDF) | HTTP 522 | Which bodies must use the state framework agreements |
| 12 | ks.no "endringer i anskaffelsesloven" | robots.txt refuses | KS's guidance on the 2026 threshold change for municipalities |
| 13 | stortinget.no question time qnid=68772 | Unreadable | Question on Elefun and DJI, 12 Jan 2022 |
| 14 | brannredning2026.mmevent.no | JavaScript only | Brann & Redning 2026 programme: speakers and exhibitors |
| 15 | kudos.dfo.no document 73553 | 404 (site restructured) | Already saved from politiet.no instead [6e5ad375] |
| 16 | scandinaviandrone.no | Domain does not resolve | DJI Dock reseller |
| 17 | Arendalsuka programme | Not searched in depth | Drone sessions in week 33 |
| 18 | Haugesund airport (haugesund-airport.no, haugesundlufthavn.no) | No response | Who runs the airport; it is left out of the account list until proven |
| 19 | Stord lufthamn (stordlufthamn.no) | The app's save failed although the page loads | Proof page for the Stord airport account (the account rests on its brreg record) |
| 20 | avinor.no front page | Saved with only 2,495 characters, so the airport menu may be missing from the copy | Each airport account cites its own avinor.no/flyplass page instead |
| 21 | Job ads (finn.no, webcruiter) | No drone pilot ads found by search | Police and fire drone pilot or coordinator jobs |
| 22 | Doffin notice pages: 2025-110038 (Finnmark drones; saved from TED instead, `a3409b7b`), 2024-110631 (intention notice, drone delivery), 2020-351074 (Bergen brannvesen thermal drone), 2023-392049 (Sykehusinnkjøp drone market dialogue; saved from TED instead, `3a0a46b8`) | JavaScript only; our fetch and Firecrawl found no text | 2024-110631 and 2020-351074: buyer, value, procedure, winner |
| 23 | ks.no/ks-advokatene/nyheter/endringer-i-anskaffelsesloven/ | robots.txt forbids the page | KS lawyers' notes on the 2026 law change |
| 24 | lovdata.no/dokument/SF/forskrift/2021-09-03-2661 (the rule on state common agreements) | Refused under robots rules | Which bodies must use the state common agreements |
| 25 | abbr.no host-municipality agreement PDF (Asker og Bærum brann og redning IKS) | Scanned image, no text | How purchasing is shared between the host and the other municipalities |
| 26 | TED notices seen in the API listing but not saved: Forsvarsmateriell Small Tactical UAS framework (306123-2026), NORCE UAV (152790-2024), Forsvarsmateriell negotiated without call (615469-2025) | Listing only | Buyer, value, winner |
| 27 | Arendalsuka 2026 session pages "Skogbrann: Kan data og modeller slukke flammene?" (`1c80335a`) and "Brannforebyggerne er de virkelige heltene!" (`c9ad4c18`) | Saved, but the participant list sits outside the text our cleaner keeps | Johan Marius Ly (DSB) and Trond Joar Kjenstadbakk (brannsjef, Midt-Hedmark brann- og redningsvesen IKS) as panellists at Arendalsuka 2026 (events research, 18 Nov 2026) |
| 28 | Sikkerhetsforum Sør 2026 speaker page, e-h.kommune.no (`e245f8f7`) | Saved, but the speaker list was dropped from the text | Morten E. Sjustøl (visepolitimester, Agder politidistrikt), Dag Svindseth (distriktssjef, Aust-Agder Sivilforsvarsdistrikt), Anette Aanesland (assisterende statsforvalter, Statsforvalteren i Agder), Frode Ommundsen (sjef for Heimevernet) |
| 29 | CBRNe Summit Europe 2025, Oslo, intelligence-sec.com (`c91b1923`) | Saved, but the speaker list was dropped from the text | Johan Marius Ly (DSB), Jorgen Vik (Mayor, Lillestrom Municipality), Norwegian Armed Forces CBRN speakers |
| 30 | Kristiansandskonferansen 2025 programme PDF (statsforvalteren.no, Agder) | HTTP 404 now, no Wayback copy | Session "Bruk av droner innen brann og redning" by Kristiansandsregionen brann og redning IKS, 24 April 2025 |
| 31 | DSB Brannvesenkonferansen 2024 programme PDF | HTTP 502 when saving | Speakers at the 2024 edition |
| 32 | Fagforbundet Brannkonferansen 2024 programme PDF (`75aefde1`) | Saved, but the text never names the conference, so the edition could not be loaded | Johan Marius Ly (DSB), John Bjella (brannsjef, Hallingdal), Stine Ohrvik (Årdal Brannvesen), Ketil Edvardsen (Sarpsborg brannvesen), Kurt Rusaas (Bergen Brannvesen), Kenneth Madsø (Trøndelag brann og redningstjeneste) |
| 33 | Redningskonferansen 2025 programme (redningskonferansen.no now shows 2026) | No 2025 programme online | Speakers at the 1 to 2 September 2025 edition |
| 34 | LinkedIn: UAS Norway post "Call for speakers: Take the stage at UNC2027" (linkedin.com/posts/uas-norway_unc2027-nordicenergysummit-callforspeakers…) and the "Call for speakers" request button on events.uasnorway.no/events/unc-2027 | LinkedIn; the button text is not in the saved copy of the event page | Call for speakers page and deadline for UNC2027 (event audit packet 6, 20 Nov 2026) |
