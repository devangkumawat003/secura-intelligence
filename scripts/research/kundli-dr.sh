#!/bin/sh
# Wrapper for kundli-dr.mts (Dock Radar-format Kundli tools). Usage: scripts/research/kundli-dr.sh <context|search|save|pdf|page> ...
# Firecrawl reads up to 40 PDF pages here (owner, 10 Nov 2026: no Firecrawl cap); `pdf` saves every page of a longer PDF.
cd "$(dirname "$0")/../.." && FIRECRAWL_PDF_MAX_PAGES=40 exec npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/kundli-dr.mts "$@" 2>&1 | grep -v "deprecated"
