// Client-safe entry of the mcp module (S-local-111): key rules and the tool list.
export { bearerKey, keyPrefixOf, keyStatus, expiresAtFor, EXPIRATIONS, EXPIRATION_LABELS, DEFAULT_EXPIRATION, KEY_PREFIX, KEY_STATUS_LABELS, type Expiration, type KeyStatus } from "./rules/key";
export { MCP_TOOLS, MCP_RESEARCHER_TOOLS, MCP_OWN_TOOLS, MCP_INSTRUCTIONS, absoluteLinks, type McpToolName } from "./rules/tools";
export { takeCall, MCP_CALLS_PER_MINUTE } from "./rules/rate-limit";
