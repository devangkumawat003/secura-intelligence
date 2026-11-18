# Ireland: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are short or empty copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. gov.ie answers every plain fetch with HTTP `403` (a CloudFront block page), and the Wayback API answered `429` on 6 Nov, so no gov.ie page is saved; the National Policy Framework came from a third-party copy of the PDF. oireachtas.ie web pages answer with an AWS bot check; we never solve it, and the Oireachtas API and XML on data.oireachtas.ie gave the same Dáil answers. No Firecrawl credits were spent on the gaps below.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Dublin Fire Brigade, Dublin City Council and Maynooth University** (Drone Innovation Partnership) | The 2025 DJI Dock 2 trial was flown by GeoAerospace staff, and the partnership's site shows a Phase 2 (Jul 2026 to Sep 2027) with a dock at DFB HQ, Tara Street. Approach DFB and the council's Drone Unit, and the principal investigator at Maynooth, about what follows the trial and who buys the Tara Street dock? |
| 2 | **FlytBase** (trial software) | The case study names "DJI FlightHub 2 + Flytbase". Check with FlytBase who ran the trial software, whether GeoAerospace is a partner, and whether the Tara Street dock is a DJI dock. |
| 3 | **gov.ie** | Paste the pages by hand (procurement thresholds, Fire Services Capital Programme press release, Coast Guard, NDFEM, the National Policy Framework on gov.ie itself), or try the Wayback copies again later? |
| 4 | **278 Dáil drone questions** (Jan 2023 to Nov 2026) | The list is in this session's scratchpad (`ie-pq-hits.tsv`: date, department, question, XML address). Move it to `logs/ie-pq-hits.tsv` and read the Garda, fire, Civil Defence and Coast Guard answers in Phase 1? |
| 5 | **Word list** (country map, block H) | Approve the additions to the English list: dock words "dockstation", "docking station", "Drone-as-a-First-Responder"; agency words "Garda", "Gardaí", "An Garda Síochána", "Civil Defence", "Coast Guard", "fire service". No Irish (`ga`) list is proposed. |
| 6 | **TED and eTenders** | Add a TED connector for IE? eTenders lists notices for free but keeps documents behind a login: read the list only, or get a login? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | gov.ie pages (procurement thresholds, Fire Services Capital Programme, Coast Guard, NDFEM, the National Policy Framework) | HTTP `403` to every plain fetch; Wayback API `429` | The official copies; fire capital lines; Coast Guard drone use; the NPF publication date |
| 2 | oireachtas.ie web pages | AWS "Human Verification" bot check (HTTP `405`) | None needed: the API and XML give the same answers |
| 3 | maynoothuniversity.ie project pages | HTTP `403` to our fetch | Partnership work packages; the dock maker; Phase 2 plans |
| 4 | garda.ie Garda Air Support Unit page | HTTP `403` | Fleet, unit structure, drone unit start |
| 5 | Irish Times: Garda Drone Unit (31 Mar 2026); Garda drone spend (Mar 2024) | Paywall; not saved | Garda drone budget and plans (Wayback copy only) |
| 6 | Iconic Media papers: leinsterexpress.ie, limerickleader.ie, carlowlive.ie, mayonews.ie | HTTP `403` to our fetch | Carlow and Limerick fire service drones; Civil Defence drone stories |
| 7 | irishexaminer.com, 30 Mar 2026 (counter-drone tech for the EU presidency) | Newsletter text only [`e2dee263`] | Garda counter-drone kit (keep apart from DFR) |
| 8 | civildefence.ie home page | Cookie banner only [`eb4bc02d`] | None; the news page `443d7780` is saved |
| 9 | bable-smartcities.eu, airmedandrescue.com | HTTP `403` | Dublin dock trial write-ups |
| 10 | dataprotection.ie drone guidance | HTTP `404` | Privacy rules for council and fire drones |
| 11 | HSE National Ambulance Service page | HTTP `404` (hse.ie robots.txt also forbids ClaudeBot; recorded only) | Who runs ambulances; any drone use |
| 12 | stotles.com (tender copies) | HTTP `410` | Irish drone tenders and awards |
| 13 | irishdrone.ie | No response | Dealer or association list |
| 14 | Munster Drone Services Facebook post on a DJI Dock 3 dealership | Social media; not collected | Which Irish dealer sells DJI Docks |
| 15 | eTenders notice documents | Login | Specs and award values for drone RFQs |
| 16 | IAA register of operational authorisations | Not found | Which public bodies hold specific-category permits (BVLOS, docks) |
| 17 | Council minutes (Clare, Westmeath, Dublin City) | Not searched | Civil Defence drone votes; any dock decision by Dublin City Council |
| 18 | Job ads (publicjobs.ie, council job pages) | Not searched | Drone pilot and drone coordinator posts |

## Events research (18 Nov 2026)

Found during the events run (`docs/research/ie/events.md`). These pages are social media or event apps, so they were not collected. Paste the text by hand if you want the people in the app.

| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 19 | Facebook posts by Mayo, Galway, Oranmore and Meath Civil Defence on the Civil Defence Officers Association conference 2025 (Galway) and 2026 (Trim, 4 to 5 Nov) | Social media; not collected | The speaker lists ("Paul Davies, Director, Sea Training International Ltd", others) and which Civil Defence Officers presented |
| 20 | Facebook post by Meath Crime Prevention, "Emergency Management Conference Ireland 2025", Knightsbrook Hotel, Trim (22 to 23 Oct 2025, the NDFEM Major Emergency Management conference) | Social media; no programme page found | The programme: Garda, HSE and local authority MEM speakers. The NDFEM board report `91b6b8be` gives only the dates |
| 21 | Facebook post by Waterford Marine Search and Rescue, the first "National Search & Rescue Drone Conference" (speakers Enda Walsh, IAA; Paul Trimble, Sky Watch Northern Ireland; Mark Prendergast, Safe Drone Academy) | Social media; no date on the snippet | Which Coast Guard, Civil Defence and mountain rescue teams attended |
| 22 | Facebook post by Dublin Fire Brigade, "proud to host this year's Chief Fire Officers annual conference" | Social media; year not shown in the snippet | Whether DFB hosts CFOA 2027, and the date |
| 23 | Facebook and X posts by the Irish Coast Guard (European Maritime Day 2025 in Cork; EMSA air surveillance workshop 2026 in Dublin; Niall Ferns presenting to volunteers) | Social media; the gov.ie press release `43d71c89` saved only its cookie banner | Coast Guard speakers at the EMSA workshop (22 Sep 2026) and at European Maritime Day 2025 |
| 24 | Emergency Services & Military Expo 2026 speaker list (emergencyservicesexpo.ie) | Names load by script; the saved copy `3db9403b` has no names | Garda, Defence Forces and DFB speakers at the Dublin and Athlone expos |
| 25 | The CFOA 2024 Meath programme ("Click here to download the conference programme" on `28f66293`) and the CFOA papers pages | Link target not found by search | Speakers and chairs at CFOA 2024 |
| 26 | Irish Times, "Drones that support emergency services could be revolutionary" (9 Nov 2025) | Paywall | Dublin Fire Brigade and Dublin City Council drone people named around Aerial Cities 2025 |
