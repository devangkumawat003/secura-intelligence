#!/bin/zsh
# Keeps the radar running on this Mac (owner, 18 Nov 2026), until it moves to Railway (owner decision 20).
#   scripts/radar/install-launchd.sh            install and start: AI proxy, radar worker, daily summary at 09:00,
#                                               and a check every 6 hours that posts only when something is wrong
#   scripts/radar/install-launchd.sh --remove   stop and remove all four
# The radar runs under caffeinate -i (no idle sleep while it runs); a closed lid on battery still sleeps the Mac.
# Lanes are listed explicitly, so a lane added to worker.mts runs only once it is added here.
# Logs: ~/Library/Logs/secura/<name>.log
set -euo pipefail
REPO=${0:A:h:h:h}
AGENTS=~/Library/LaunchAgents
LOGS=~/Library/Logs/secura
TEMPLATE=$REPO/scripts/radar/launchd/agent.plist.template
# changes, aitext, aiquality, aidrift: the scheduled jobs (remediation plan Phase 2, S-local-66).
# accepting: Auto-accept (decision 23; its own auto_accept switches still decide what it does).
# translating: English for non-English texts (S-local-70).
LANES=${RADAR_LANES:-news,web,registers,reading,accepting,indexing,scoring,crm,changes,aitext,aiquality,aidrift,checks,translating,crmcalls,events}
uid=$(id -u)

names=(com.secura.ai-proxy com.secura.radar com.secura.radar-summary com.secura.radar-check)

for n in $names; do
  launchctl bootout gui/$uid/$n 2>/dev/null || true
  rm -f $AGENTS/$n.plist
done
# launchd needs a moment after bootout; an immediate bootstrap of the same label fails with "5: Input/output error".
sleep 3
if [[ ${1:-} == --remove ]]; then echo "removed: $names"; exit 0; fi

mkdir -p $AGENTS $LOGS
keepalive='<key>RunAtLoad</key><true/><key>KeepAlive</key><true/><key>ThrottleInterval</key><integer>60</integer>'
every6h='<key>StartInterval</key><integer>21600</integer>'
daily='<key>StartCalendarInterval</key><dict><key>Hour</key><integer>9</integer><key>Minute</key><integer>0</integer></dict>'

render() { # label command log schedule
  local out=$AGENTS/$1.plist
  python3 -I - "$TEMPLATE" "$out" "$1" "$REPO" "$2" "$3" "$4" <<'PY'
import sys, html
src, out, label, repo, cmd, log, sched = sys.argv[1:]
t = open(src).read()
for k, v in (("__LABEL__", label), ("__REPO__", repo), ("__COMMAND__", html.escape(cmd)), ("__LOG__", log), ("__SCHEDULE__", sched)):
    t = t.replace(k, v)
open(out, "w").write(t)
PY
  plutil -lint $out >/dev/null
  launchctl bootstrap gui/$uid $out
}

render com.secura.ai-proxy "npm run -s ai:proxy" $LOGS/ai-proxy.log $keepalive
render com.secura.radar "sleep 15; exec /usr/bin/caffeinate -i npm run -s radar -- --lanes $LANES" $LOGS/radar.log $keepalive
render com.secura.radar-summary "npm run -s radar:summary" $LOGS/radar-summary.log $daily
render com.secura.radar-check "npm run -s radar:summary -- --hours 6 --warn-only" $LOGS/radar-check.log $every6h
echo "installed: $names (lanes: $LANES)"
echo "logs: $LOGS"
