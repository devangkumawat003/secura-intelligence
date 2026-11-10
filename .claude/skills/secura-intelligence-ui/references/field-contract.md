# Field contract

Owner: CODE = computed from accepted facts · AI = written from accepted facts, marked AI · HUMAN = entered/approved by a person · FACT = verified fact shown as is.

| Label | On | Means | Values | Owner | Rule |
|---|---|---|---|---|---|
| Dock stage | Account | How far the agency has got with a dock (plain drones never count) | Intent, Pilot, Procurement, Deployed | CODE | Latest accepted stage fact. Trial = Pilot, plan = Intent |
| Dock maker | Account | Whose dock, as a source writes it | DJI, competitor name, Not named | FACT | Only words that name the dock |
| Evidence strength | Account, Fact | How sure we are | Verified, Likely, Single weak source | CODE | Verified = official record or 2 independent sources |
| Evidence line | Everywhere | Plain trust line instead of ids | "Official record, 2 sources, checked 4 Nov" | CODE | Styled apart from AI text |
| Tier | Account | Who to work on first | 1, 2, 3 | CODE | Weights in Rules; change creates a signal |
| Freshness | Account, Person | Age of newest fact | Fresh <6 mo, Ageing 6–12, Stale >12 | CODE | Stale proposes a check |
| Summary | Account | What they run, where they stand | ≤30 words | AI | Hidden if no accepted facts |
| Champion status | Person | Will they help us inside | Champion, Decision-maker, Supporter, Not tested | HUMAN | AI proposes. Champion = pro-drone in own words + can decide/steer |
| Role last confirmed | Person | When a page last showed the role | Month year | CODE | >12 months: re-check |
| Contactability | Person | Can we reach them today | Reachable, Name only, Nobody named | CODE | Reachable = verified email or phone |
| Why now | Account, Signal | Reason to reach out this week | ≤2 sentences | AI | Needs ≥1 fact <12 months, else "Not enough evidence yet" |
| What to say | Account | Angle for first message | ≤2 sentences + one-pager | AI | One-pager picked by code from agency-type map |
| Draft message | Next step | Editable first message | Text | AI | Never sent by the app |
| Where to meet | Account, Person | Next event to meet them | Event + date, or "No event known" | CODE | Person × event, date ≥ today |
| Open questions | Account | What the first call must learn | ≤3 | AI | From gaps code detects: maker, model, software, budget, person |
| Signal type | Signal | Kind of change | Stage moved, Money, New dock, People, Event, Competitor, Check needed | CODE | Set by the rule |
| Act this week | Signal | Needs action within 7 days | shown / not | CODE | Rule priority |
| Next step kind | Next step | Type of action | Write, Meet, Ask, Research, Wait | CODE | AI words it |

## Must / should / never (Level 1)

Account: must = name, type, country, dock stage, evidence, tier, freshness, top person + contactability, next step · should = why now, what to say, where to meet, ≤3 open questions · never = ids, review trail, pending suggestions, data-cleaning notes, more than 2 named people.

Signal: must = type, account, what changed, evidence line, one next step, rule that fired · should = why it matters, act-this-week · never = more than one primary button, unaccepted facts, unmarked AI text.
