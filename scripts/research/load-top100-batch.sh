#!/bin/bash
# Load one top-100 research batch (owner, 19 Nov 2026): details, figures, partner exhibitors, speakers at our accounts.
# Usage: bash scripts/research/load-top100-batch.sh <n>   (writes; every loader quote-checks and skips misses)
set -u
n="$1"; D=docs/research/logs/event-scale-2026-11-19
run() { npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs "$@"; }
echo "== details"; run scripts/research/load-edition-details.mts "$D/top100-b$n-details.json" --write 2>&1 | grep -E "^(SKIP|FAIL|NOTE|CONFLICT|DATES)|details ·|Dates:"
echo "== figures"; [ -f "$D/top100-b$n-figures.json" ] && run scripts/research/load-edition-figures.mts "$D/top100-b$n-figures.json" --write 2>&1 | grep -E "^(SKIP|FAIL)|figures ·"
for f in "$D"/top100-b$n-partner-*.json; do [ -f "$f" ] || continue; echo "== $f"; run scripts/research/load-partner-events.mts "$f" --write 2>&1 | grep -E "^(SKIP|FAIL|HOLD|CHECK)|SUMMARY|summary|written|presence" | tail -8; done
for f in "$D"/top100-b$n-people-*.json; do [ -f "$f" ] || continue; cc=$(basename "$f" .json | sed 's/.*-//'); echo "== $f ($cc)"; COUNTRY=$cc run scripts/research/load-events-people.mts "$f" --write 2>&1 | grep -vE "^\s*$" | tail -4; done
