# Denmark: sources the tools could not fetch (for the owner)

Phase 0 · 5 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are error, short or thin copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Faroe Islands and Greenland** (Færøernes Politi, Grønlands Politi, Grønlands Fængsler, local fire services) | Both are outside the EU and outside the Danish rescue law; their police and prison units are reached through Rigspolitiet and Danmarks Fængsler. Keep them out of the account list, as recommended, or add them? |
| 2 | **Who buys for Beredskabsstyrelsen** | FMI's page still names Beredskabsstyrelsen among its customers, and its 2024 UAVs came through DALO; but the agency now sits under the new Ministeriet for Samfundssikkerhed og Beredskab, which is building its own buying function in 2026. Should we ask BRS or the ministry who signs drone purchases now? |
| 3 | **Ingeniøren paywall story** (ing.dk, pro.ing.dk, 1 Sep 2026 and Aug 2026) | It reports that two agencies bought more DJI drones despite PET and CFCS warnings, and how authorities manage their Chinese drones. It may name DJI buyers. Add it by hand as pasted text (you need a subscription), or leave it out? |
| 4 | **Tender and parliament connectors for DK** | udbud.dk's public search answers JSON; Folketinget's ODA API (oda.ft.dk) works without the Cloudflare check that blocks ft.dk; TED works through its API. Should we add udbud.dk, ft.dk ODA and TED connectors for DK in Settings › Data sources? |
| 5 | **Danish word list** (country map, block H) | Approve it; drop "dronestation", "dok", "førsterespons" and "first responder" from the app list unless a Danish page shows them; add dronen, dronerne, droneberedskab, fjernpilot, statsluftfartøjer, DJI Dock, drone-dockingstation? |
| 6 | **politi.dk** | Did not answer plain curl from this machine on 5 Nov 2026 (robots.txt included); some pages were saved earlier the same day. Should we spend Firecrawl credits on the police news and unit pages? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | ft.dk (Folketinget) pages and PDFs | Cloudflare check ("Just a moment...") on every plain fetch, robots.txt included; only reachable through Firecrawl | Questions and answers on police, fire and DJI drones (e.g. the Justice Ministry answer on the justice opt-out, S 863, Apr 2024) |
| 2 | eu.dk | HTTP 403, Cloudflare check | EU notes on Danish opt-outs |
| 3 | ing.dk and pro.ing.dk (Ingeniøren); tu.no copy | Paywall | "Sådan holder danske myndigheder styr på deres kinesiske droner" (Aug 2026); "Akutberedskab opgiver at fragte hjertestartere med droner" (28 Apr 2023); "Nordjysk beredskab gør klar til droner" |
| 4 | Altinget (23 Feb 2026) | Paywall; news lead only | The minister's plan for fewer than 32 fire services |
| 5 | datacvr.virk.dk (CVR register) | Search app; not fetched | Legal form and CVR number of the 19 shared fire services and of Danmarks Fængsler |
| 6 | danmarksfængsler.dk/om-os/steder-og-kontakt | Filtered, paged list | Count of prisons and arrests |
| 7 | udbud.dk notice pages | Script app; the JSON search was read but no notice saved as a page | The 42 "drone" notices (Defence, Naviair, roads, insurance, surveying) |
| 8 | ski.dk | Script app | Any SKI or Statens Indkøb drone framework |
| 9 | klfu.naevneneshus.dk search | Script app; only single decision PDFs saved | Complaints about drone tenders |
| 10 | ted.europa.eu notice pages, PDF and XML | HTTP 202 bot check; the API works but old notices carry only buyer, date and CPV [`b08554b7`, `d4c4307a`, `1099150f`, `440384bd`] | Winner and value of the 2021 Rigspolitiet drone tender and the 2022 FMI UAV tender |
| 11 | droner.dk | Anubis proof-of-work check on plain fetch; saved through Firecrawl | Public customers of the DJI Dock dealer |
| 12 | hjv.dk (Hjemmeværnet) | Search redirects to a Microsoft login; robots.txt is `Disallow: /` | The Home Guard's own press release on drone pilots |
| 13 | brs.dk normal saves [`2e63116a`, `6b535701`] | The page's main text is dropped by the cleaner; replaced by text saves | Use pasted text for brs.dk pages |
| 14 | forsvaret.dk | No Militærpolitiet page found; JRCC page address returned 404 | Military police structure and any drone use |
| 15 | mssb.dk and hoeringsportalen.dk | The 2026 beredskabslov bill text not found | What the bill does to the municipal fire structure |
| 16 | regioner.dk, kl.dk | No page with counts found (regioner.dk/om-danske-regioner returned 404) | Region and municipality facts from the associations |
| 17 | Danske Havne member list | Seen in search results only | Current list of ports |
| 18 | Trafikstyrelsen list of certified airports; airport owners | Not found; the Naviair AIP was used for the list | Owners of each airport |
| 19 | admin.ism.dk letter on the health reform laws | HTTP 404 | How the 2027 merger handles ambulance contracts |
| 20 | Tønder Kommune purchasing policy PDF | HTTP 404 at the address search engines give | A third municipal purchasing rule |
| 21 | politi.dk procurement plan PDFs (udbudsplan 2025 and 2026) | HTTP 404 at the old address | Planned police drone tenders |
| 22 | droneregler.dk "Overblik over den specifikke kategori" | Content loads by JavaScript | Specific category permits |
| 23 | Rigspolitiets dronevejledning | Not found online | Police drone rules on safety and data |
| 24 | Google News RSS | Returned nothing from this machine; Google News searches on the news feed found no Danish dock hits | Danish news on drones and docks |
| 25 | Beredskab Øst direktionsinstruks (beros.dk, 2016) | Not reached | Signing limit and leasing through KommuneKredit |
| 26 | HBR director instruction | Not public on hbr.dk | The director's signing limit at Hovedstadens Beredskab |
| 27 | Interreg Deutschland-Danmark project list; UCPM; Horizon | Not reached | Any fire or police drone project with Danish partners |
| 28 | Regional ambulance contracts; the other two private ambulance operators | Not reached | Who runs ambulances besides Falck and the regions |
| 29 | Job ads (politi.dk jobs, jobnet.dk, the fire services' own sites) | Not searched | Drone pilot and drone coordinator posts |
| 30 | International Drone Show programme and speaker pages 2025 and 2026 (internationaldroneshow.com/all-speakers-2026, /programme-full, /all-speakers-2025) | Speaker lists load by JavaScript; our saved copies hold only the footer (`80f2dcd5`, `dd9b2116`) | Which Danish police, fire, DEMA, Home Guard and airport people spoke at IDS 2025 (18 to 19 June) and IDS 2026 (3 to 4 June) in Odense |
| 31 | KL's Totalberedskabskonference 2026 programme (tilmeld.kl.dk/totalberedskabskonference2026/program, 4 Nov 2026, Scandic Falkoner) | Programme loads by JavaScript; no Wayback copy | Speakers from municipal fire services, police and DEMA |
| 32 | Kritisk Infrastruktur 2025 speaker list (relevent.dk, 22 Oct 2025, København) | Our text cleaner dropped the speaker list (`49e450ed`) | Speakers incl. Lisbet Zilmer-Johns (Ministeriet for Samfundssikkerhed og Beredskab) and Torben Rønne (Arktisk Kommando) seen on the live page |
| 33 | Danske Beredskaber Beredskabskonferencen 2026 programme (conferencemanager.dk/danskeberedskabersaarsmoede2026/program-for-faglige-oplaeg) and Årsmøde 2025 programme | Programme loads by JavaScript; Årsmøde 2025 programme page not found | Speakers at the yearly fire service conference, 2025 and 2026 |
| 34 | Beredskabsstyrelsen Center for Uddannelse "Droner til eftersøgning" seminar and webinar (Facebook post) | Facebook | DEMA drone seminar speakers and guests |
| 35 | DI Dronekonference 2026 panel lists (Christiansborg, 24 Aug 2026) | The PDF programme names only industry panellists; the parliamentary panel is unnamed | Whether any Danish police or fire people sat on the panels |
| 36 | LinkedIn posts on Danske Beredskaber Årsmøde 2025 and Dronekonference 2026 | LinkedIn | Who from our accounts attended |
| 37 | International Drone Show 2026 programme for 3 June and speaker gallery (internationaldroneshow.com/programme-full) | Loads by script; only the 4 June programme was readable | Danish police, beredskab and defence speakers on day 1 (packet-b, 19 Nov 2026) |
| 38 | International Drone Show 2026 speakers and full programme (internationaldroneshow.com/programme, all-speakers-2026) | Loads by script; saved text holds one session (U-Space Berlin) | Drone session speakers for IDS 2026 (event profiles packet 2, 20 Nov 2026) |
| 39 | International Drone Show 2026 and 2027 exhibitor lists (internationaldroneshow.com/exhibitors, 'Meet the 2027 exhibitors') | Loads by script; saved text has no company names | Partners (Milestone, Genetec, DJI dealers) at IDS 2026 and 2027 (event audit packet 3, 20 Nov 2026) |
