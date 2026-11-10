# Change feed: how new information reaches the user (v2 ideation)

Status: ideation, 5 Nov 2026. Not an approved spec. Canvas: https://claude.ai/artifact/22Br7oVPGsFNJkLVfcneb8 (page "v3 Simple").

Collectors and AI agents will fetch sources all the time. The user should never have to read a big report to learn what changed. Every new piece of information lands in one place, gets tied to an account and a geography, and shows up as a small card that says what happened, why it matters and what to do. The full report, the sources and the market overview are always one click behind the card.

## Decisions so far (owner, 5 Nov 2026)

- **Follow everything by default.** Every country and every account feeds Home. No opt-in list.
- **Date warnings come about 90 days before** the date (expiry, deadline, contract end, event).
- **Show each change on its own by default.** Group only when it stops information overload, and only by the rules in "Grouping" below.
- **Home holds about ten cards a day**: what changed in the market, then outreach ideas. Content ideas and events are part of it.
- **Same Home for the owner and the marketer.**
- **A card has one button** that opens the place where you act. The action itself is not inside the card.
- **Dismissing a card does not change what you see later.**
- **Every card has Keep and Dismiss** (see "Triage" below). Each person triages their own Home.
- **Ideas can be about one account or a bigger move** (a webinar for all fire zones). The AI suggests the channel.
- **"Mark as used" records what you did and any reply.** It tells you which kinds of outreach work. It never changes ranking.
- **Each day starts fresh.** Cards you did not act on stay under the Earlier tab.

## How a change is made

1. **Sources run on a schedule.** Council records, tenders, flight approvals, budgets, permits, news, newsrooms, dealer and event sites. Each run saves new pages and logs its hit count, zero included.
2. **Code compares the new pages with what we already know** and records a change of a known type (list below). A page that only repeats a known fact creates no change.
3. **Every change is tied to an account**, and every account sits in the geography tree: province, country, region, world. One change therefore belongs to every level above its account.
4. **Some changes come from the calendar, not from new pages.** Expiry dates, deadlines, contract end dates and event dates are stored with their facts. A daily job raises a card 90 days before the date.
5. **The AI writes the card**: one headline sentence, why it matters, what to do, the channel for outreach ideas. Code checks every number in the card against the database. A card that fails the check is not shown.
6. **Each card keeps its proof**: confidence (Verified, Likely, Unverified, Conflicting), the source and its date, and whether AI or a person set the fact.

## Where a change shows up

| Level | What lands there |
| --- | --- |
| Account | Every change, in date order. The full timeline. |
| Country | Every change in that country, at the top of the country page under Latest. The country overview (buying process, who buys, docks, competitors) sits below it and changes slowly. |
| Region (Europe, Nordics, DACH) | Only what matters across countries: first-time competitors, a pattern seen in two or more countries, comparisons between countries. |
| World | Headline patterns and a country-by-country comparison. |
| Home | The top ten across everything, ranked by how close each brings an account to a lead, then outreach ideas. |

## Country page tabs (owner, 5 Nov 2026)

Every country has the same 14 tabs, in the order of the approved Belgium report. The report becomes an export of these tabs.

| # | Tab | From the report |
| --- | --- | --- |
| 1 | Overview | 00 Executive summary, 01 Key findings |
| 2 | Latest | The change feed |
| 3 | Market | 02 Market overview, 06 Other public authorities |
| 4 | Buying process | `docs/research/<cc>/buying-process.md` |
| 5 | Buying tracks | `docs/research/<cc>/buying-tracks.md` |
| 6 | Docks | 03 Docks, 04 Planned deployments (docks) |
| 7 | Drone programs | 05 Drone programs, 04 Planned deployments (drones) |
| 8 | Buying signals | 08 Buying signals |
| 9 | Accounts | 06 Other public authorities, 12 Fractal map (geography) |
| 10 | Contacts | 09 Contacts, 10 Champions |
| 11 | Events | 11 Events |
| 12 | Competitors | 07 Competitive landscape |
| 13 | Talk tracks | 13 Talk tracks |
| 14 | Sources | 12 Fractal map (research), 14 Methodology, 15 Glossary, 16 Appendix |

Home groups its new cards by category: Kept, Leads, Buying signals, Docks, People, Competitors, Market and rules, Dates coming up, Outreach, Events, Content. An empty category doesn't show.

## Targeted research on Buying process and Buying tracks (owner, 5 Nov 2026)

A **Research** button sits only on rows where an automated, targeted search can find something new. It opens a panel with what it looks for (native-language words), where (the data sources that watch that trace), which accounts, how far back, and "search saved pages first". Run research starts a workflow; results land on Latest and Home like any other change.

| Page | Has Research | No button, and why |
| --- | --- | --- |
| Buying process | Steps 1 to 3, 5 to 9, 11; layers Need, Proposal, Decision, Shortcut (finds named people); each other-authority group; each "not confirmed" gap; Money bands get **Check for changes** (law and the pending bill) | The organisations, fire zones and 2026 changes (static explanation); step 4 who may decide (procedural); step 10 drone register (not public); step 12 control (rarely names a purchase); layers Money, Permission, Rules (many people or already known) |
| Buying tracks | Routes 1, 2, 4 to 10; every trace | Route 3 BOSA while its source fails (shows "Source failing, add by hand"); "How to track one agency" (research one agency from its account page) |

## Change types

Marked **(date)** when the change comes from a stored date, not from a new page.

### 1. An agency moving along the buying process

The path the Belgium research found: plan, budget, camera permission, purchase or tender, in use, then grow or end. Source: `docs/research/be/buying-tracks.md`.

| Change | Where we spot it |
| --- | --- |
| Drones named in a safety plan | Zonal safety plans 2026 to 2031 |
| Drone budget line approved | Zone and municipal budgets, multi-year plans |
| Camera permission granted | Municipal council decisions |
| Small purchase under €30,000, supplier named | Police college awards, council "taken note" items |
| Negotiated procedure started, invited firms named | Decision adopting the specification |
| Tender published | TED, BOSA, Doffin |
| Tender awarded, winner named | TED award notice |
| Joined a framework, or ordered under one | The joining agency's council decision |
| Joint purchase by several zones | Press, each zone's decision |
| Rental or drone-as-a-service contract | Council decisions, TED |
| Roof lease or planning permit for a docking station. Often shows a dock before any press does | Municipal decisions, permit notices |
| Pilot, demo or loan started | Council items, press, events |
| Drone insurance bought | TED, college decisions |
| Tender for drone operations software | TED, council decisions |
| Airspace agreement | skeyes, SkeyDrone |
| Grant or subsidy awarded | Kohesio, the Official Gazette, regional drone programmes, the Interior ministry |
| First operational use reported | News |
| More sites or drones added | News, council decisions |
| Program or agreement ended | Council decisions, news |

### 2. Docks

| Change | Where we spot it |
| --- | --- |
| New dock at an account. DJI means a lead check; another vendor means a competitor | Any source above |
| Dock vendor confirmed or changed ("not stated" becomes DJI) | Dealer pages, council text, tenders |
| A dock drone bought (Matrice 4TD, 3TD), so a dock may follow | Zone sites, news, dealer pages |

### 3. People

| Change | Where we spot it |
| --- | --- |
| New champion candidate: quoted on drones and holds a buying role | News, council minutes, events |
| A champion moved to another agency | Agency pages, Apollo, then a public page to confirm |
| New chief or commander, so the economic buyer changed | Council decisions, news |
| Job posting for a drone pilot or coordinator | Agency job pages, Jobpol |
| A contact is on an event agenda | Event pages |
| A contact posted about drones | The owner's manual LinkedIn reads |
| A contact's evidence is over 12 months old **(date)** | Last-checked date |

### 4. Competitors and partners

| Change | Where we spot it |
| --- | --- |
| A competitor named in a country for the first time | Any source |
| A competitor won a tender or framework | Award notices |
| A competitor's contract or framework is ending **(date)** | Stored end dates |
| An agency left a provider | Council decisions |
| A provider grew its network | Provider press, news |
| A DJI dealer case study names an agency | Dealer sites |
| A new DJI Enterprise dealer, or a dealer that starts selling docks | Dealer maps and sites |

### 5. Market and rules

| Change | Where we spot it |
| --- | --- |
| Rule change for state drones | Ministries, aviation authorities |
| Procurement thresholds change (Belgium's bill to raise €30,000 to €75,000; Norway's floor raised to NOK 500,000) | Law sites, parliament |
| Privacy or watchdog ruling | Supervisory bodies, news |
| Parliament question that names drones or agencies | National and regional parliaments |
| Agencies merge or reorganise (Regio West-Limburg, 1 Jul 2026; Brussels' six zones, 2028) | Official gazettes, council decisions |
| New national program (Norway's police dock pilot) | Ministries, news |

### 6. Events

| Change | Where we spot it |
| --- | --- |
| New edition announced or dated | Event sites |
| Agenda or speakers published, with our contacts on it | Event pages |
| Call for speakers open **(date)** | Event sites |
| Event coming up with champions or leads attending **(date)** | Stored event dates |

An event is worth going to because of champions attending, leads attending, the country, and a speaking slot. Travel cost is not a factor.

### 7. Dates coming up (all 90 days ahead)

- Waiver or flight approval expiring
- Camera permission expiring, where it was granted for a fixed period
- Tender deadline
- Framework ending
- Pilot end date
- Budget season (councils vote budgets in December)

### 8. Our own pipeline

| Change | Why it matters |
| --- | --- |
| An account is one item away from being a lead | Ranks first on Home |
| A reply came in to something you sent | From "Mark as used" |
| A warm path appeared (a Secura customer near a target, from Argus) | An easier way in |
| An account went quiet (no signal for 6 months) | Check whether the plan died or moved |

### 9. Research health (status line, not cards)

- A source failed or got blocked
- A coverage gap is too big (under 20% of a country's accounts answered on one core question)
- The spot-check score dropped
- The AI suggests a new source it keeps seeing cited

### New change types

When the AI sees something important that fits no type above, it proposes a new type. The owner approves it once and it is tracked like the rest from then on. The list stays fixed enough for cards to be consistent, and still grows.

## Ranking

1. Closer to a lead ranks higher. DJI dock evidence, a reachable champion and a buying moment beat general market news.
2. Then newer before older.
3. Date cards rank by how soon the date is, inside their group.

## Grouping

Default: one change, one card. Grouping exists only to stop overload, and it never hides anything.

- **Group only when the same change type hits the same place often.** For example, more than three camera permissions in one province in one week become one card: "4 municipalities in Limburg approved drone cameras this week."
- **The grouped card lists every item.** Click it and each change opens with its own source. Nothing is dropped.
- **Never group** changes about a DJI dock, a champion, a lead, a competitor's first appearance, or anything with a date inside 90 days.
- **Home never shows more than about ten cards.** If more qualify, they wait under Earlier, ranked.

## Layout rules

From the UI/UX Pro Max skill:
- **Progressive disclosure** (`progressive-disclosure`): the card shows the headline and why. The source, the full report and the market view are one click away, never on the card.
- **Limit density** (`data-density`): one point per card. No tables or charts on Home.
- **Whitespace groups things** (`whitespace-balance`): sections are What changed, then Outreach ideas. No other dividers.
- **Meaningful empty states** (`empty-data-state`): "Nothing new in Belgium since Monday. 3 sources ran, 0 changes." Never a blank area.
- **Deep links** (`deep-linking`): every card opens a real URL for its account, source or report section, so a card can be shared.
- **Status never relies on colour alone**: confidence and fit always carry a word.

From the global-original-research skill:
- **Lead with the finding.** The headline is the change, in one sentence with one number where there is one.
- **Every number carries its base**: n= on any share or comparison.
- **Local beats global.** Country pages lead with that country's changes. Region and world pages show patterns and gaps between countries, built only from the core questions so they compare.
- **Hold the core steady.** The five core questions never change wording, so monthly numbers can show their trend.
- **Waves.** Daily cards, a weekly note per country (five lines at most), and a monthly snapshot. The full report for each country and region is regenerated from the monthly snapshot.
- **Feedback loop.** Track which insights and ideas were used and which got replies. That decides which change types and talk tracks matter, not what is shown.

## Triage (owner, 5 Nov 2026)

Every card has two buttons next to its action button: **Keep** (tick) and **Dismiss** (cross).

| You do | Where the card goes | Comes back? |
| --- | --- | --- |
| Nothing | Stays on Today for the day, then moves to Earlier. Never deleted. | Open it from Earlier any time. |
| Keep | Top of Today, marked "Kept 5 Nov". Stays on Today every day until you mark it done. | It never drops off on its own. |
| Mark as done (on a kept card) | Done, with the date. Replaces "Mark as used" and feeds the record of what was used. | No. Locked. |
| Dismiss | Dismissed, with the date. | No. Locked. Does not change what you see later. |

Rules:
1. **Locked means final.** After Keep or Dismiss, an Undo shows for about 10 seconds. After that the decision is recorded and the card does not move again.
2. **A lock applies to that card, not to the account.** A new change on the same account makes a new card.
3. **Kept cards sit above the ten new ones** and do not count toward them. Past about ten kept cards, Home shows "You have 14 kept cards".
4. **Opening a card's action does not mark it done.** The kept card shows Mark as done for one click when you come back.
5. **A kept card is flagged after 7 days**: "Kept 7 days ago, not done yet."
6. **Each person triages their own Home.** Shared cards show what the other person did ("Kept by [teammate]", "Dismissed by [teammate]") so you don't both chase the same lead.
7. **Keyboard:** Y keeps, X dismisses, D marks done, on the card in focus.

Tabs on Home: **Today** (kept, then new) · **Earlier** · **Done** · **Dismissed**.

## Card format

```
[TYPE]                                             [Button]
Headline: what happened, one sentence.
Why it matters, and what to do, two sentences at most.
Confidence · source and date · Source · In the report     [Keep] [Dismiss]
```

Examples (Belgium data):
- Buying signal: "Antwerp police closed bids on a €5M drone-in-a-box framework in March, and there is still no award." Button: Open tender.
- Champion moved: "The Bredene/De Haan chief may now work at Lokale Politie Gent." Button: Open contact.
- Date: "Zone Y's flight approval expires in 90 days. Renewal is when they review their setup." Button: Open account.

## Open questions

1. The exact grouping threshold: more than three of one type, in one province, in one week?
2. Should the weekly country note go to Slack or email, or stay in the app?
3. Which camera permissions in Belgium carry an end date, and where is it written?
