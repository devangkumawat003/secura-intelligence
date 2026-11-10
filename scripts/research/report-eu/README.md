# Europe brief

The short Europe report (artifact https://claude.ai/artifact/593raqSde4U5zjqMih5bVC). The format stays fixed; the numbers and lists grow as research is reviewed in the app.

Rebuild: `sh scripts/research/report-eu/run.sh`, then publish the printed file to the same artifact URL.

- `core.py`: leads, FlytForce dedupe (add hand-checked matches to `FF_HAND`), dock groups, notices, the DJI-dock paperwork list.
- `build_brief.py`: the page. `brief.css`: its layout.
- `build_data.py`: turns the database export into per-country, per-agency-type tables.
- Text from the country research files: `docs/research/europe-report/market.json` (Market overview), `qual.json` (resellers, events, talk tracks), `china.json` (Chinese drone policy). Refresh these when a country's research files change.

Writing rules: plain words, no em or en dashes, no coined labels, English first and the page's own words after. Only accepted facts count.
