#!/bin/sh
# Rebuilds the Europe brief from the live database. Read-only: nothing is written to the app or to FlytForce.
#   sh scripts/research/report-eu/run.sh            (from the repo root)
# Raw exports hold FlytForce contacts, so they stay outside the repo, in $REPORT_WORK (default: $TMPDIR/secura-report-eu).
set -e
cd "$(dirname "$0")/../../.."
WORK="${REPORT_WORK:-${TMPDIR:-/tmp}/secura-report-eu}"; export REPORT_WORK="$WORK"; mkdir -p "$WORK"
TSX="npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs"
echo "1/5 database export";  $TSX scripts/research/report-eu.mts "$WORK/eu-raw.json"
echo "2/5 FlytForce";        $TSX scripts/research/ff-dump.mts "$WORK/ff.json"
echo "3/5 saved pages";      npx tsx --env-file=.env.local scripts/research/source-index.mts "$WORK/allsrc.json"
echo "4/5 report data";      python3 -I scripts/research/report-eu/build_data.py "$WORK/eu-raw.json" "$WORK/eu-data.json" > /dev/null
echo "5/5 brief";            python3 -I scripts/research/report-eu/build_brief.py
echo "Publish $WORK/europe-leads.html to https://claude.ai/artifact/593raqSde4U5zjqMih5bVC"
