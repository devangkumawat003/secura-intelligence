#!/bin/zsh
# usage: run-evals.sh <label> [npm run eval args…]; three counted runs (a run with a failed page is not counted and is
# run again, at most 9 tries). Raw model outputs: raw/<label>-try<n>/<case>.json (re-score with --from-raw). Logs: eval-<label>-try<n>.log next to this script.
label=$1; shift
L=/Users/flytbasemacbookm5-1/Git/secura-intelligence/docs/research/logs/remediation-2026-11-19/phase7-eval
cd /Users/flytbasemacbookm5-1/Git/secura-intelligence
good=0; try=0
while [ $good -lt 3 ] && [ $try -lt 9 ]; do
  try=$((try+1))
  log=$L/eval-$label-try$try.log
  npm run eval -- "$@" --save-raw $L/raw/$label-try$try > $log 2>&1
  if grep -q "^  ! " $log || ! grep -q "^Score:" $log; then
    echo "$label try $try FAILED (not counted): $(grep -c '^  ! ' $log) failed pages"; sleep 120
  else
    good=$((good+1)); echo "$label try $try counted as run $good: $(grep -A10 '^Score:' $log | tr -s ' \n' ' ')"
  fi
done
echo "$label finished"
