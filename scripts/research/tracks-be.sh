#!/bin/sh
# Free tracks on the Flemish portal (Lokaal Beslist), one research source per track (owner, 3 Nov 2026).
# KEEP must match the decision title: drone words AND the track's own words, so film permits and event bans stay out.
R="npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/lblod-save.mts"
KEEP='(dron|safety drone|in-a-box).*(dak|dock|box|plaats|terbeschikking|gebruiksovereenkomst|citymesh|pad|locatie)|(dak|dock|box|plaats|terbeschikking|gebruiksovereenkomst|citymesh|pad|locatie).*(dron|safety drone|in-a-box)' $R rooftops "dronebox" "dockingstation" "drone dak" "dronepad" "Safety Drone" "plaatsing drone"
KEEP='dron.*(verzeker|polis)|(verzeker|polis).*dron' $R insurance "verzekering drone" "polis drone" "BA luchtvaart"
KEEP='dron.*(software|streaming|platform|licentie)|(software|streaming|platform|licentie).*dron' $R software "software drones" "dronesoftware" "streaming drone"
KEEP='dron.*(begroting|budget|meerjarenplan|investering|krediet)|(begroting|budget|meerjarenplan|investering|krediet).*dron' $R budgets-plans "begroting drone" "meerjarenplan drone" "budgetwijziging drone" "investering drone"
KEEP='dron.*(subsidie|efro|toelage|project)|(subsidie|efro|toelage).*dron' $R funding "subsidie drone" "EFRO drone" "projectsubsidie drone"
