import { handleMcpRequest } from "@/modules/mcp/server";

/**
 * The MCP server (S-local-111): Streamable HTTP, stateless, read only. Authorization: Bearer <API key from
 * Settings › API keys>; every tool runs as the key's owner under RLS. Not behind the session proxy (src/shared/supabase/proxy.ts).
 */
export const maxDuration = 60;

export async function POST(request: Request) {
  return handleMcpRequest(request);
}

export async function GET(request: Request) {
  return handleMcpRequest(request);
}

export async function DELETE(request: Request) {
  return handleMcpRequest(request);
}
