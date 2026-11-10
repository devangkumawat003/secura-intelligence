# Geographic layering playbook

How to go from one city to worldwide research without ending up with disconnected surveys.

## Contents
1. The geography hierarchy
2. Layer 0: Blueprint
3. Layer 1: Beachhead pilot
4. Layer 2: Regional baseline
5. Layer 3: Depth cuts (countries, then cities)
6. Layer 4: Expansion to new regions
7. Layer 5: Global composite
8. Pulses between waves
9. Gates: when to move to the next layer
10. Choosing which geography comes next

---

## 1. The geography hierarchy

Define the hierarchy once, in the blueprint, and never change the codes afterwards. Every respondent gets tagged at every level so any cut can be rebuilt later.

```
World
└── Region / continent      (e.g. APAC, EMEA, North America, LATAM)
    └── Sub-region          (optional: DACH, Nordics, ANZ, Southeast Asia)
        └── Country         (ISO 3166 code: DE, IN, BR)
            └── Metro / city (e.g. Pune, Bengaluru, Berlin)
```

Use sales territories if they differ from textbook continents. If your sales org calls it "EMEA", the report should too, because reps will match findings to their patch.

## 2. Layer 0: Blueprint (no fielding)

Goal: a plan that every later wave plugs into.

Produce:
- **ICP definition**: roles, seniority, company size bands, industries. Keep these bands fixed across countries (convert currency revenue bands to one currency, or use employee counts, which travel better).
- **Geography map**: the full hierarchy you eventually want, with each node marked: beachhead, next, later, never.
- **Core question module**: 8-15 questions every geography will answer identically. These carry trends and roll up into global numbers. See `question-design.md`.
- **Roll-up rules**: how regional and global numbers will be calculated (weighting). See `sampling-and-rollup.md`.
- **Research log**: started, with the blueprint as entry zero.

Ask the sales team: what do buyers push back on, what blockers keep appearing, which regions do they want ammunition for? Their answers feed both the core questions and the geography order.

## 3. Layer 1: Beachhead pilot

Goal: prove the questions produce surprising, usable findings before spending real money.

- **Where**: the market where you have the most customers, fastest sales cycles, or best panel access. Often your home country, or 2-3 key cities in it.
- **Size**: 30-50 respondents. Enough for verbatims and directional numbers, like asking a room at an industry meetup to raise their hands.
- **Mix**: heavier on open-ended (around 50/50). You're hunting for what you didn't know to ask.
- **Output**: a short pulse report or a set of findings reps can test in outbound.

Test in the field: put the 2-3 strongest findings into cold emails and calls for a few weeks. Which ones get replies? Which ones reps actually repeat? This tells you which questions to keep in the core.

Revise the core module after the pilot. This is the last cheap moment to change wording; once Layer 2 fields, the core is frozen.

## 4. Layer 2: Regional baseline

Goal: the first flagship, publishable report.

- **Where**: one continent or sales region, covering the 3-6 countries that matter most.
- **Size**: about 100 per country you plan to quote by name (±10% margin). Countries you won't quote individually can share a pooled "rest of region" cell.
- **Mix**: about 75% quantitative, 25% open-ended.
- **Questions**: frozen core module + an optional regional module (questions only relevant to this region: local regulations, local competitors, local platforms).
- **Output**: full report with 5-7 findings, regional comparisons, enablement kit.

This is the wave that starts the trend line. Run it again in six months with the same core.

## 5. Layer 3: Depth cuts

Goal: local hooks. Reps in a city or country convert better with "your peers here" data.

Go deeper in this order, only where sales demand justifies the cost:
1. **Countries** that were pooled in Layer 2 but now have a sales team.
2. **Segments within countries**: industry, company size, role. Use the same rule: quote a cut only with its own adequate sample.
3. **Cities / metros**: for field events, roadshows, city-level campaigns. Usually as a pulse (30 for qual-led, 100 if you'll quote percentages).

Depth questions go in a **local module** appended to the core. The core still runs so the city rolls up into its country and region.

## 6. Layer 4: Expansion

Goal: add the next region without breaking comparability.

- Reuse the frozen core exactly, translated and localized (see `question-design.md`).
- Start the new region with a mini beachhead (30-50 in its strongest country) if local relevance is uncertain, then scale to a full baseline.
- Field new regions in the same window as the existing ones once possible, so the comparison isn't distorted by six months of change.

## 7. Layer 5: Global composite

Goal: a worldwide headline and region-vs-region comparison.

- Only use **core** questions for global numbers. Regional and local modules stay regional.
- Weight regions so the global figure isn't just "whichever country we sampled most". See `sampling-and-rollup.md`.
- Lead with the global headline, then the most striking regional gap ("APAC leaders are twice as likely as European leaders to..."). Regional contrasts are often the most shareable findings.
- Give every regional sales team its own one-page cut.

## 8. Pulses between waves

Smaller, faster surveys between full waves (full waves every six months is a good default).

Use pulses to:
- test candidate core questions before adding them,
- go deep on one country, city, vertical or partner ecosystem (for example, users of one platform vs. another),
- react to news while it's still timely,
- serve a new growth segment (moving upmarket, a new industry).

If a pulse question keeps landing with reps, promote it into the core at the next full wave and log the change.

## 9. Gates: when to move to the next layer

Move on when most of these are true:
- At least 2 findings from the current layer are being used by reps (visible in call recordings, email templates, or rep feedback).
- The core questions produced at least one surprise.
- No core question needs rewording.
- Sales leadership in the next geography is asking for their own data.
- Budget for the next layer's sample plan is approved.

If findings didn't land, don't expand. Fix the questions in a pulse first; expanding a weak survey just multiplies the cost of weak findings.

## 10. Choosing which geography comes next

Score each candidate (1-5) and pick the highest total:

| Criterion | Question to ask |
| --- | --- |
| Sales priority | Is there a quota, team or growth target there? |
| ICP density | Are there enough target respondents to sample? |
| Panel access | Can you reach them affordably (panels, partners, customer lists)? |
| Story potential | Is there a likely contrast with existing regions? |
| Local activation | Are there events, partners or field teams who'd use local data? |
| Language cost | Does it need new translation and localization work? (lower = better) |
