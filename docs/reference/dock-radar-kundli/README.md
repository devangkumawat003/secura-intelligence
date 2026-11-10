# Dock Radar Kundli: reference copy

Copied 29 Oct 2026 from `~/Git/dock-radar` (`.claude/commands/kundli.md`, `docs/kundli-creation-process.md`). This is a **read-only reference**. Secura's own Kundli prompt is derived from it and versioned separately (see `docs/design/intelligence-artifacts.md`).

How Dock Radar does it: a person triggers a Kundli per company. An agent with web search writes a 9-section research document (executive summary, internal history, organisation deep dive with dock-capability table and key-person deep dives, budget signals, ownership signals, account status, people to contact, strategic assessment, country presence). Every claim has an inline source link. The document is uploaded to Google Drive and registered in `kundli_jobs`. New contacts it finds land in "Discovered in Kundli" with a Promote button.

Differences Secura must apply: public-safety agencies (not FlytBase commercial personas), proposals go through the Review queue (never auto-written), sources are saved as `source_item`, and there is no Drive/FlytForce/Apollo dependency in V1.
