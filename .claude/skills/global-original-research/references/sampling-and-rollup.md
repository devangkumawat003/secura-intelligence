# Sampling, roll-up and fielding

## Contents
1. Sample size rules of thumb
2. Margin of error and comparing two geographies
3. Cell planning: the cost of every cut
4. Rolling up: country to region to world
5. Fielding across countries
6. Reporting rules for small cuts

Run `scripts/sample_planner.py` for exact numbers instead of estimating by hand.

---

## 1. Sample size rules of thumb

Margins below are at 95% confidence for a percentage near 50% (the worst case).

| Respondents per cut | Margin of error | Good for |
| --- | --- | --- |
| 30 | about ±18% | Qual-led pulse: themes, verbatims, directional numbers only |
| 50 | about ±14% | Pilot, small pulse; quote percentages with care |
| 100 | about ±10% | Practical B2B standard for a quoted cut |
| 200 | about ±7% | Strong country cut; supports segment splits within it |
| 400 | about ±5% | Survey-research gold standard; expensive for B2B |

Senior B2B respondents are costly, so most programs use 100 per quoted cut. Plenty of credible published studies use 50-100. What matters most is that the sample matches the ICP and that methodology is disclosed honestly.

Start smaller than you think, prove value, then scale. A 30-person pulse that sparks conversations is how you earn budget for a 1,000-person wave.

## 2. Comparing two geographies

The margin of error on a **difference** between two groups is larger than on either group alone. With 100 respondents in each of two countries, a gap needs to be roughly **14 points or more** before you can confidently say the countries differ. With 200 each, about 10 points.

So:
- Don't headline "Germany leads France" on a 6-point gap at n=100 each.
- For a planned head-to-head comparison, size both cells for the gap you expect to find (the script does this).
- Changes over time within one geography are usually more trustworthy than level differences between geographies, because cultural response styles cancel out.

## 3. Cell planning

Every cut you want to quote is a "cell" that needs its own sample, and cells multiply.

Example: 5 countries × 100 = 500 respondents. Add a split by two company-size bands within each country and you need 5 × 2 × 100 = 1,000 to quote every cell.

To keep cost sane:
- Decide in advance which cuts you will quote by name. Pool everything else ("Rest of APAC").
- Quote segment splits (industry, size) at the region level rather than inside every country.
- Use qual-led pulses (n≈30) for city depth, rather than full quant samples.
- Treat cuts you'd like but can't afford as candidates for a future pulse.

Write the cell plan as a table (template in `templates.md`): cell, target n, minimum acceptable n, margin of error, quoted by name yes/no.

## 4. Rolling up

When you combine countries into a region, or regions into a global figure, a simple pooled average lets whichever country you sampled most dominate. Choose a weighting rule in the blueprint and keep it every wave:

- **Equal weight per country (or region)**: every market counts the same. Simple and easy to explain. Good default when the story is "the average market".
- **Weighted by market importance**: weight by ICP population, your addressable market, or revenue target. Better reflects "the world as your buyers live in it", but needs a defensible source for the weights.

Weighted figure = Σ (country percentage × country weight), where the weights add to 1.

Rules:
- Only roll up **core** questions; modules differ by region.
- Only roll up geographies fielded in the same window, or flag the gap.
- State the weighting method in the methodology section.

## 5. Fielding across countries

- **Sources**: research panels, partner audiences, customer and community lists, or survey tools with built-in B2B panels. Mixing sources is fine; record the source per respondent so you can check for differences.
- **Quotas**: set quotas per cell (country, role, size band) so one easy-to-reach group doesn't swamp the sample.
- **Timing**: field all countries in a wave within the same few weeks. Avoid major local holidays and fiscal year-end crunches.
- **Quality checks**: remove speeders (completing far faster than median), straight-liners (same answer down a grid), and nonsense open-ended answers. Add one attention-check question.
- **Soft launch**: release to about 10% of the target, check data, then open fully.
- **Incentives** should be comparable in value across countries.

## 6. Reporting rules for small cuts

- Below 30 respondents: don't report percentages for that cut. Use quotes and themes only, or pool it.
- 30-99: report percentages with the base shown ("n=45") and avoid fine comparisons.
- 100+: quote freely; show the base in footnotes or the methodology.
- Always show "n=" beside any regional or city chart.
- Round to whole percentages. Spurious decimals imply false precision.
