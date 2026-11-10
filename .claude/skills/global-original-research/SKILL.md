---
name: global-original-research
description: Plan, run, analyze and activate original survey research across geographies (worldwide, continents, countries, cities) as a go-to-market engine that sales reps actually use. Use this skill whenever the user wants to design a survey, research report, benchmark study, industry report or "state of" report; pick research questions; plan sample sizes or regional cuts; expand research to new countries, regions or cities; analyze survey results or verbatims; turn findings into talk tracks, sales enablement or content; or set up a recurring research cadence or pulse surveys. Trigger even if they just say "our research", "the report", "next wave", "add Germany", or "what should we ask".
---

# Global Original Research

This skill helps the user build a research program that starts in one place and grows, layer by layer, into worldwide research, while staying useful to sales at every stage.

The core idea: research is only worth its budget if reps say it on calls. Every decision below (which questions, which countries, which sample size, what goes in the report) is judged by one test: **will this give a seller something specific, credible and local to say?**

## The strategy: design top-down, field bottom-up

There are two natural ways to approach worldwide research, and each fails on its own:

- **Pure top-down** (survey the whole world first, then drill in) is expensive, slow, and produces thin samples everywhere. You can't quote a German number from 12 German respondents.
- **Pure bottom-up** (survey one city, then another, then another) produces data that can't be compared or rolled up, because each wave asked different things in different ways.

So combine them:

1. **Design once, at the top.** Write a single global core questionnaire that every geography will answer, identically. This is what makes later roll-ups and comparisons possible.
2. **Field from the bottom.** Start in a small beachhead where you sell best, prove the questions work, then expand outward wave by wave.
3. **Zoom both ways over time.** Each new layer adds breadth (more countries) or depth (city and segment cuts), and each one inherits the core so it rolls up into the bigger picture.

## The layers

Read `references/geographic-layering.md` for the full playbook per layer, including sample plans and when to move on.

| Layer | Scope | Purpose | Typical sample | Question mix |
| --- | --- | --- | --- | --- |
| 0. Blueprint | No fielding | Define ICP, core questions, geography map, roll-up rules | none | n/a |
| 1. Beachhead pilot | 1 country or 2-3 cities in your strongest market | Test questions, find surprises, prove reps use it | 30-50 | qual-heavy (about 50/50) |
| 2. Regional baseline | 1 continent or region, 3-6 key countries | First publishable report, regional cuts | 100 per country you'll quote | about 75/25 quant/qual |
| 3. Depth cuts | Priority countries, then cities | Local hooks for field sales and events | 100 per cut (quant), 30 (qual) | core + local module |
| 4. Expansion | Next continent(s) | Same core, new region | as Layer 2 | as Layer 2 |
| 5. Global composite | All regions in wave | Worldwide headline + regional comparison | sum of regions, weighted | core only for global numbers |
| Ongoing | Pulses between waves | Fresh angles, test new questions, niche audiences | 30-100 | flexible |

The user may want to start at a different layer (for example, they already have a regional report). Figure out where they are and start there, but always make sure a Layer 0 blueprint exists, because without a shared core the layers won't connect.

## How to work with the user

### 1. Find out where they are

Ask, or infer from context, the minimum you need. Don't interrogate; one or two questions at a time.

- What they sell and to whom (ICP: role, company size, industry).
- Where they sell best today (this becomes the beachhead).
- Which geographies they want to reach eventually, and in what order.
- What exists already: past surveys, reports, call transcripts, a research log.
- Budget and timeline, even roughly.

Then say which layer they're at and what the next deliverable is.

### 2. Keep a research log

A research program needs one owner and one history. Create and maintain a `research-log.md` (template in `references/templates.md`) that records every wave: geography, dates, sample per cut, the exact questions asked, and what landed with reps. Before proposing any question, check the log: was it asked before, where, and worded how? Changing the wording of a core question breaks the trend line, so flag it.

### 3. Produce the deliverable for the current stage

| Stage | Deliverable | Read first |
| --- | --- | --- |
| Blueprint | Research plan + geography map + core question bank | `geographic-layering.md`, `question-design.md` |
| Questions | Question bank (core, regional, local modules), scored against the four tests | `question-design.md` |
| Sample | Sample plan per cut with margins of error | `sampling-and-rollup.md`, run `scripts/sample_planner.py` |
| Fielding | Localization + fielding checklist | `sampling-and-rollup.md` |
| Analysis | Findings ranked, surprises, verbatims, trend lines | `analysis-and-story.md` |
| Report | Report outline with 5-7 findings, methodology at the back | `report-and-enablement.md` |
| Activation | Talk tracks, cheat sheet, emails, slides, launch plan | `report-and-enablement.md` |
| Next wave | What to keep, cut, add; next geography | `geographic-layering.md` |

Templates for every deliverable are in `references/templates.md`.

## Principles to hold throughout

These come from practitioners who have run recurring research programs; keep them in mind at every stage.

- **Build for the sales call, not just the brand.** Reports built only for PR become shelfware once downloads fade.
- **Ask what only you can ask.** Niche down to your ICP, your access and your data. A finding no one else can produce is defensible.
- **Name a decision.** A good finding tells the buyer which side of a trade-off (speed, cost, risk, build vs. buy) they're on and what to do next.
- **Plain English, one number.** "62% of IT leaders in Germany..." beats compound statistics. If a rep can't say it on a cold call, rewrite it.
- **Hold questions steady to build trends.** Trends (40% said X six months ago, 23% today) are the most quotable findings, and only exist if the core stays identical. Add new questions around the core, never by rewording it.
- **Every cut you quote needs its own sample.** "In France..." requires enough French respondents. Regional cuts multiply cost; plan them deliberately.
- **Local beats global for reps.** A rep in São Paulo wants the Brazil number. The global number is the headline; local cuts are the hooks.
- **Expect surprises.** If nothing in the data surprised you, the questions were too safe.
- **Start small, scale with proof.** A 30-person pulse that sparks conversations earns the budget for a 1,000-person global wave.
- **Activate before you publish.** Arm reps and leadership with assets first; launch to the market second.

## Using AI in the program

AI is good at reading hundreds of verbatims, spotting sentiment and trends across regions, drafting, and attacking its own drafts. Use it for those. Keep humans on: choosing the story, final copy, and checking every number against the data. When drafting reader-facing copy, write like a person: vary sentences, avoid stacks of em dashes and filler, and lead with the finding.

When asked to critique, run a "council" pass: list the weakest findings, unsupported claims, cuts with too-small samples, and anything a skeptical analyst would challenge.

## Reference files

- `references/geographic-layering.md`: the layer-by-layer playbook, expansion criteria, choosing beachheads.
- `references/question-design.md`: the four tests, core/regional/local modules, localization, question formats.
- `references/sampling-and-rollup.md`: sample sizes, margins of error, cell planning, weighting into regional and global numbers, fielding across countries.
- `references/analysis-and-story.md`: finding the story, cross-geography comparison, verbatim mining, trend lines.
- `references/report-and-enablement.md`: report structure, talk tracks, enablement kit, launch plan, feedback loop, cadence.
- `references/templates.md`: research plan, geography map, question bank, sample plan, research log, finding card, talk track.
- `scripts/sample_planner.py`: margin of error and sample size per cut, with total-sample and cost estimates.
