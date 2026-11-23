# mcp: spec

- **MCP-1** A person (active, flytbase.com) creates an API key with a name and an Expiration (30 / 90 / 365 days or No expiration). The key (`smi_` + 32 random bytes) is shown once; only its sha256 and prefix are stored. At most 10 working keys per person. Audited.
- **MCP-2** The owner or an admin revokes a key; it stops working on the next call. Audited.
- **MCP-3** `/api/mcp` answers only a key that is not revoked or expired and whose owner is active on the allowed domain; otherwise 401. Switch `mcp` off → 503. Over 60 calls a minute per key → 429.
- **MCP-4** Every tool runs as the key's owner under RLS through the screens' own queries. Read only: no record change, no radar search, no AI job, no skill write.
- **MCP-5** No CRM data in any output (`withoutCrm`), outputs capped (`compact`), app links as full addresses.
- **MCP-6** Every tool call is logged (`mcp_request`: key, person, tool, input ≤ 500 chars, rows, ms, ok); a person reads their own, `audit.read` reads all.
- **MCP-7** Settings › API keys shows each key's prefix, owner (admins), created, last used, expires (Never), status and calls in 30 days, and gives a setup prompt and the Claude Code / Cursor / Claude Desktop setup with the server address.
