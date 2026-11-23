/**
 * How to add the MCP server to an agent (S-local-111). Pure: the commands each client documents, with the server
 * address and the key filled in. Claude Code `claude mcp add --transport http`, Cursor `mcp.json` `url` + `headers`,
 * Claude Desktop through `mcp-remote` (its own connectors need OAuth, phase 2).
 */
export type Snippet = { client: string; where: string; text: string };

export function connectSnippets(serverUrl: string, key: string): Snippet[] {
  const auth = `Authorization: Bearer ${key}`;
  return [
    {
      client: "Claude Code",
      where: "Run in a terminal",
      text: `claude mcp add --transport http --scope user secura ${serverUrl} --header "${auth}"`,
    },
    {
      client: "Cursor",
      where: "~/.cursor/mcp.json",
      text: JSON.stringify({ mcpServers: { secura: { url: serverUrl, headers: { Authorization: `Bearer ${key}` } } } }, null, 2),
    },
    {
      client: "Claude Desktop",
      where: "Settings › Developer › Edit config (claude_desktop_config.json)",
      text: JSON.stringify(
        { mcpServers: { secura: { command: "npx", args: ["-y", "mcp-remote", serverUrl, "--header", `Authorization:Bearer ${key}`] } } },
        null,
        2,
      ),
    },
  ];
}

/**
 * A prompt a person pastes into their own agent (Claude Code, Cursor, Claude Desktop, Codex…) so the agent adds the
 * MCP server itself. Without a key it carries a placeholder the person replaces.
 */
export const KEY_PLACEHOLDER = "<YOUR_API_KEY>";

export function setupPrompt(serverUrl: string, key: string = KEY_PLACEHOLDER): string {
  return [
    "Set up the Secura Marketing Intelligence MCP server for me.",
    "",
    `- Server name: secura`,
    `- Address: ${serverUrl}`,
    "- Transport: Streamable HTTP",
    `- Header: Authorization: Bearer ${key}`,
    "",
    "Steps:",
    "1. Work out which app you are running in and add the server to your own MCP configuration, for my user (not a project file that gets committed):",
    `   - Claude Code: run \`claude mcp add --transport http --scope user secura ${serverUrl} --header "Authorization: Bearer ${key}"\`.`,
    `   - Cursor: add "secura" to ~/.cursor/mcp.json under "mcpServers" with "url": "${serverUrl}" and "headers": { "Authorization": "Bearer ${key}" }.`,
    `   - Claude Desktop: add "secura" to claude_desktop_config.json under "mcpServers" with "command": "npx" and "args": ["-y", "mcp-remote", "${serverUrl}", "--header", "Authorization:Bearer ${key}"].`,
    "   - Any other client: use its own way to add a remote MCP server with this address and header.",
    "2. Keep every MCP server that is already configured; only add or update \"secura\".",
    "3. Never write the key into a file that is committed to git, and don't repeat it back to me.",
    "4. Reload the MCP servers (or tell me if I need to restart the app), then list the secura tools and call count_accounts with {\"country\": \"BE\", \"hasDock\": \"verified_dji\"} to check that it works.",
    "5. Tell me what you changed and the result of the test call.",
    "",
    "The server is read only: it answers questions about accounts, DJI docks, contacts, signals, tenders, events and markets, and can't change anything.",
  ].join("\n");
}
