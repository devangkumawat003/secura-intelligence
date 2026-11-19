#!/bin/zsh
# usage: rescore.sh <out dir>: scores the saved raw outputs of v1, v7 (phase7-eval/raw) and v9 (reader-v8/raw)
# on the current gold/cases.json with --from-raw (no model call, nothing recorded); one log per run.
R=/Users/flytbasemacbookm5-1/Git/secura-intelligence/docs/research/logs/remediation-2026-11-19
out=$1; mkdir -p $out
cd /Users/flytbasemacbookm5-1/Git/secura-intelligence
run() { npm run eval -- --prompt $2 --from-raw $3 > $out/eval-$1.log 2>&1; echo "$1: $(grep -A10 '^Score:' $out/eval-$1.log | tr -s ' \n' ' ')"; }
for t in 1 2 3; do
  run v1-try$t 1a9b80e6-4761-4a99-ac62-034ba9f854fa $R/phase7-eval/raw/v1-try$t
  run v7-try$t 3a46a5b6-cc98-4dca-8414-f55068c557b2 $R/phase7-eval/raw/v7-try$t
  run v9-try$t f8dc54a2-0d3b-4acb-a2a4-410a06617f7f $R/reader-v8/raw/v9-try$t
done
