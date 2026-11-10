#!/bin/sh
exec npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/gnews.mts "$@"
